import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import { env } from '../../config';
import { prisma } from '../../shared/database/prisma';
import {
  ConflictError,
  UnauthorizedError,
  BadRequestError,
  NotFoundError,
} from '../../shared/errors';
import { BCRYPT_SALT_ROUNDS, MAX_FAILED_LOGIN_ATTEMPTS, ACCOUNT_LOCK_DURATION_MS } from '../../shared/constants';
import type { RegisterInput, LoginInput } from './auth.validators';

class AuthService {
  async register(data: RegisterInput) {
    const existingUser = await prisma.user.findUnique({
      where: { email: data.email },
    });

    if (existingUser) {
      throw new ConflictError('Email already registered');
    }

    const passwordHash = await bcrypt.hash(data.password, BCRYPT_SALT_ROUNDS);

    const user = await prisma.user.create({
      data: {
        email: data.email,
        password_hash: passwordHash,
        full_name: data.full_name,
        account_type: data.account_type,
      },
      select: {
        id: true,
        email: true,
        full_name: true,
        account_type: true,
        created_at: true,
      },
    });

    // Generate email verification token
    const verificationToken = crypto.randomBytes(32).toString('hex');
    await prisma.emailVerification.create({
      data: {
        email: data.email,
        token: verificationToken,
        expires_at: new Date(Date.now() + 24 * 60 * 60 * 1000), // 24h
      },
    });

    // TODO: Send verification email
    // await emailService.sendVerificationEmail(user.email, verificationToken);

    return user;
  }

  async login(data: LoginInput) {
    const user = await prisma.user.findUnique({
      where: { email: data.email },
    });

    if (!user) {
      throw new UnauthorizedError('Invalid credentials');
    }

    if (!user.is_active) {
      throw new UnauthorizedError('Account is deactivated');
    }

    // Check lockout
    if (user.locked_until && user.locked_until > new Date()) {
      const minutesLeft = Math.ceil((user.locked_until.getTime() - Date.now()) / 60000);
      throw new UnauthorizedError(`Account locked. Try again in ${minutesLeft} minutes`);
    }

    const isValidPassword = await bcrypt.compare(data.password, user.password_hash);

    if (!isValidPassword) {
      const attempts = user.failed_login_attempts + 1;
      await prisma.user.update({
        where: { id: user.id },
        data: {
          failed_login_attempts: attempts,
          locked_until:
            attempts >= MAX_FAILED_LOGIN_ATTEMPTS
              ? new Date(Date.now() + ACCOUNT_LOCK_DURATION_MS)
              : null,
        },
      });
      throw new UnauthorizedError('Invalid credentials');
    }

    // Reset failed attempts on successful login
    await prisma.user.update({
      where: { id: user.id },
      data: {
        failed_login_attempts: 0,
        locked_until: null,
        last_login_at: new Date(),
      },
    });

    const accessToken = this.generateAccessToken(user.id, user.email, user.account_type);
    const refreshToken = this.generateRefreshToken(user.id);

    // Store refresh token hash
    const refreshTokenHash = await bcrypt.hash(refreshToken, BCRYPT_SALT_ROUNDS);
    await prisma.refreshToken.create({
      data: {
        user_id: user.id,
        token_hash: refreshTokenHash,
        expires_at: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days
      },
    });

    return {
      user: {
        id: user.id,
        email: user.email,
        full_name: user.full_name,
        profile_picture: user.profile_picture,
        account_type: user.account_type,
      },
      access_token: accessToken,
      refresh_token: refreshToken,
      expires_in: 900,
    };
  }

  async refreshAccessToken(refreshToken: string) {
    let decoded: { sub: string };
    try {
      decoded = jwt.verify(refreshToken, env.JWT_SECRET) as { sub: string };
    } catch {
      throw new UnauthorizedError('Invalid refresh token');
    }

    // Find matching stored token
    const storedTokens = await prisma.refreshToken.findMany({
      where: {
        user_id: decoded.sub,
        expires_at: { gt: new Date() },
      },
    });

    let validToken = false;
    for (const stored of storedTokens) {
      if (await bcrypt.compare(refreshToken, stored.token_hash)) {
        validToken = true;
        break;
      }
    }

    if (!validToken) {
      throw new UnauthorizedError('Refresh token not found or expired');
    }

    const user = await prisma.user.findUnique({
      where: { id: decoded.sub },
    });

    if (!user || !user.is_active) {
      throw new UnauthorizedError('User not found or deactivated');
    }

    const accessToken = this.generateAccessToken(user.id, user.email, user.account_type);

    return {
      access_token: accessToken,
      expires_in: 900,
    };
  }

  async logout(userId: string) {
    // Delete all refresh tokens for user
    await prisma.refreshToken.deleteMany({
      where: { user_id: userId },
    });
  }

  async verifyEmail(token: string) {
    const verification = await prisma.emailVerification.findUnique({
      where: { token },
    });

    if (!verification) {
      throw new BadRequestError('Invalid verification token');
    }

    if (verification.expires_at < new Date()) {
      throw new BadRequestError('Verification token expired');
    }

    await prisma.user.update({
      where: { email: verification.email },
      data: {
        is_email_verified: true,
        email_verified_at: new Date(),
      },
    });

    await prisma.emailVerification.delete({
      where: { id: verification.id },
    });
  }

  async forgotPassword(email: string) {
    const user = await prisma.user.findUnique({
      where: { email },
    });

    // Always return success to prevent email enumeration
    if (!user) return;

    const token = crypto.randomBytes(32).toString('hex');

    await prisma.passwordReset.create({
      data: {
        user_id: user.id,
        token,
        expires_at: new Date(Date.now() + 60 * 60 * 1000), // 1 hour
      },
    });

    // TODO: Send password reset email
    // await emailService.sendPasswordResetEmail(user.email, token);
  }

  async resetPassword(token: string, newPassword: string) {
    const resetRecord = await prisma.passwordReset.findUnique({
      where: { token },
    });

    if (!resetRecord) {
      throw new BadRequestError('Invalid reset token');
    }

    if (resetRecord.expires_at < new Date() || resetRecord.used_at) {
      throw new BadRequestError('Reset token expired or already used');
    }

    const passwordHash = await bcrypt.hash(newPassword, BCRYPT_SALT_ROUNDS);

    await prisma.$transaction([
      prisma.user.update({
        where: { id: resetRecord.user_id },
        data: { password_hash: passwordHash },
      }),
      prisma.passwordReset.update({
        where: { id: resetRecord.id },
        data: { used_at: new Date() },
      }),
      // Invalidate all refresh tokens
      prisma.refreshToken.deleteMany({
        where: { user_id: resetRecord.user_id },
      }),
    ]);
  }

  private generateAccessToken(userId: string, email: string, role: string): string {
    return jwt.sign(
      { sub: userId, email, role },
      env.JWT_SECRET,
      { expiresIn: 900 } // 15 minutes
    );
  }

  private generateRefreshToken(userId: string): string {
    return jwt.sign(
      { sub: userId },
      env.JWT_SECRET,
      { expiresIn: 2592000 } // 30 days
    );
  }
}

export const authService = new AuthService();
