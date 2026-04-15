import { Router, type Router as RouterType } from 'express';
import { userController } from './user.controller';
import { authenticate } from '../../middleware/auth.middleware';
import { validate } from '../../middleware/validate.middleware';
import { uploadProfilePicture } from '../../middleware/upload.middleware';
import { UpdateProfileSchema, ChangePasswordSchema, UserIdParamSchema } from './user.validators';

const router: RouterType = Router();

router.get('/me', authenticate, userController.getMe);
router.patch('/me', authenticate, validate(UpdateProfileSchema), userController.updateMe);
router.patch(
  '/me/profile-picture',
  authenticate,
  uploadProfilePicture.single('profile_picture'),
  userController.updateProfilePicture
);
router.patch('/me/password', authenticate, validate(ChangePasswordSchema), userController.changePassword);
router.get('/:userId', authenticate, validate(UserIdParamSchema, 'params'), userController.getUser);

export { router as userRoutes };
