import { Router, type Router as RouterType } from 'express';
import { authController } from './auth.controller';
import { validate } from '../../middleware/validate.middleware';
import { authenticate } from '../../middleware/auth.middleware';
import { rateLimit } from '../../middleware/rate-limit.middleware';
import {
  RegisterSchema,
  LoginSchema,
  RefreshTokenSchema,
  VerifyEmailSchema,
  ForgotPasswordSchema,
  ResetPasswordSchema,
} from './auth.validators';

const router: RouterType = Router();

// Rate limit auth endpoints: 5 requests/minute per IP
const authRateLimit = rateLimit({ windowMs: 60_000, max: 5, keyPrefix: 'rl:auth' });

router.post('/register', authRateLimit, validate(RegisterSchema), authController.register);
router.post('/login', authRateLimit, validate(LoginSchema), authController.login);
router.post('/refresh', validate(RefreshTokenSchema), authController.refresh);
router.post('/logout', authenticate, authController.logout);
router.post('/verify-email', validate(VerifyEmailSchema), authController.verifyEmail);
router.post('/forgot-password', authRateLimit, validate(ForgotPasswordSchema), authController.forgotPassword);
router.post('/reset-password', authRateLimit, validate(ResetPasswordSchema), authController.resetPassword);

export { router as authRoutes };
