import { Request, Response, NextFunction } from 'express';
import { userService } from './user.service';
import { sendSuccess } from '../../shared/utils/api-response';

class UserController {
  async getMe(req: Request, res: Response, next: NextFunction) {
    try {
      const user = await userService.getProfile(req.user!.sub);
      sendSuccess(res, user);
    } catch (error) {
      next(error);
    }
  }

  async updateMe(req: Request, res: Response, next: NextFunction) {
    try {
      const user = await userService.updateProfile(req.user!.sub, req.body);
      sendSuccess(res, user);
    } catch (error) {
      next(error);
    }
  }

  async updateProfilePicture(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await userService.updateProfilePicture(req.user!.sub, req.file!);
      sendSuccess(res, result);
    } catch (error) {
      next(error);
    }
  }

  async changePassword(req: Request, res: Response, next: NextFunction) {
    try {
      await userService.changePassword(req.user!.sub, req.body);
      sendSuccess(res, null);
    } catch (error) {
      next(error);
    }
  }

  async getUser(req: Request, res: Response, next: NextFunction) {
    try {
      const user = await userService.getPublicProfile(req.params.userId as string);
      sendSuccess(res, user);
    } catch (error) {
      next(error);
    }
  }
}

export const userController = new UserController();
