import bcrypt from 'bcryptjs';
import { prisma } from '../../shared/database/prisma';
import { NotFoundError, BadRequestError } from '../../shared/errors';
import { fileStorage } from '../../shared/utils/file-storage';
import { BCRYPT_SALT_ROUNDS } from '../../shared/constants';
import type { UpdateProfileInput, ChangePasswordInput } from './user.validators';

class UserService {
  async getProfile(userId: string) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        full_name: true,
        profile_picture: true,
        bio: true,
        phone_number: true,
        date_of_birth: true,
        location: true,
        account_type: true,
        is_email_verified: true,
        created_at: true,
      },
    });

    if (!user) {
      throw new NotFoundError('User');
    }

    return user;
  }

  async getPublicProfile(userId: string) {
    const user = await prisma.user.findUnique({
      where: { id: userId, is_active: true },
      select: {
        id: true,
        full_name: true,
        profile_picture: true,
        bio: true,
        location: true,
        account_type: true,
        created_at: true,
        memberships: {
          where: { status: 'VERIFIED' },
          select: {
            id: true,
            role: true,
            batch: true,
            department: true,
            institution: {
              select: {
                id: true,
                name: true,
                logo: true,
              },
            },
          },
        },
        work_experiences: {
          where: { visibility: 'PUBLIC' },
          orderBy: { start_date: 'desc' },
          select: {
            id: true,
            company: true,
            position: true,
            employment_type: true,
            start_date: true,
            end_date: true,
            is_current: true,
          },
        },
      },
    });

    if (!user) {
      throw new NotFoundError('User');
    }

    return user;
  }

  async updateProfilePicture(userId: string, file: Express.Multer.File) {
    if (!file) {
      throw new BadRequestError('No file provided');
    }

    // Get current user to delete old picture
    const currentUser = await prisma.user.findUnique({
      where: { id: userId },
      select: { profile_picture: true },
    });

    // Process and resize the image
    const { publicUrl } = await fileStorage.processProfilePicture(file.path, file.filename);

    // Delete old profile picture from disk
    if (currentUser?.profile_picture) {
      fileStorage.deleteByPublicUrl(currentUser.profile_picture);
    }

    const user = await prisma.user.update({
      where: { id: userId },
      data: { profile_picture: publicUrl },
      select: {
        id: true,
        email: true,
        full_name: true,
        profile_picture: true,
        account_type: true,
      },
    });

    return user;
  }

  async updateProfile(userId: string, data: UpdateProfileInput) {
    const user = await prisma.user.update({
      where: { id: userId },
      data,
      select: {
        id: true,
        email: true,
        full_name: true,
        profile_picture: true,
        bio: true,
        phone_number: true,
        date_of_birth: true,
        location: true,
        updated_at: true,
      },
    });

    return user;
  }

  async changePassword(userId: string, data: ChangePasswordInput) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { password_hash: true },
    });

    if (!user) throw new NotFoundError('User');

    const isValid = await bcrypt.compare(data.current_password, user.password_hash);
    if (!isValid) throw new BadRequestError('Current password is incorrect');

    const newHash = await bcrypt.hash(data.new_password, BCRYPT_SALT_ROUNDS);
    await prisma.user.update({
      where: { id: userId },
      data: { password_hash: newHash },
    });
  }
}

export const userService = new UserService();
