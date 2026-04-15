import { Request, Response, NextFunction } from 'express';
import { crLoungeService } from './cr-lounge.service';
import { sendSuccess } from '../../shared/utils/api-response';

export const getLounge = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = req.user!.sub;
    const { institutionId } = req.params as { institutionId: string };
    const lounge = await crLoungeService.getLoungeForInstitution(institutionId, userId);
    sendSuccess(res, lounge);
  } catch (err) {
    next(err);
  }
};

export const getMessages = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = req.user!.sub;
    const { institutionId } = req.params as { institutionId: string };
    const before = req.query.before as string | undefined;
    const limit = Number(req.query.limit) || 50;
    const result = await crLoungeService.getMessages(institutionId, userId, before, limit);
    sendSuccess(res, result.messages, 200, result.meta as any);
  } catch (err) {
    next(err);
  }
};

export const sendMessage = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = req.user!.sub;
    const { institutionId } = req.params as { institutionId: string };
    const { content } = req.body;
    const message = await crLoungeService.sendMessage(institutionId, userId, content);
    sendSuccess(res, message, 201);
  } catch (err) {
    next(err);
  }
};
