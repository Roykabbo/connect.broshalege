import { Request, Response, NextFunction } from 'express';
import { conversationService } from './conversation.service';
import { messageService } from '../messages/message.service';
import { sendSuccess } from '../../shared/utils/api-response';

class ConversationController {
  async getConversations(req: Request, res: Response, next: NextFunction) {
    try {
      const { data, meta } = await conversationService.getConversations(
        req.user!.sub,
        req.query as any
      );
      sendSuccess(res, data, 200, meta);
    } catch (error) {
      next(error);
    }
  }

  async createConversation(req: Request, res: Response, next: NextFunction) {
    try {
      const conversation = await conversationService.getOrCreateConversation(
        req.user!.sub,
        req.body.participant_id
      );
      sendSuccess(res, conversation, 201);
    } catch (error) {
      next(error);
    }
  }

  async getUnreadCount(req: Request, res: Response, next: NextFunction) {
    try {
      const count = await conversationService.getUnreadCount(req.user!.sub);
      sendSuccess(res, { count });
    } catch (error) {
      next(error);
    }
  }

  async getMessages(req: Request, res: Response, next: NextFunction) {
    try {
      const { data, meta } = await messageService.getMessages(
        req.params.conversationId as string,
        req.user!.sub,
        req.query as any
      );
      sendSuccess(res, data, 200, meta);
    } catch (error) {
      next(error);
    }
  }

  async sendMessage(req: Request, res: Response, next: NextFunction) {
    try {
      const files = (req.files as Express.Multer.File[]) || [];
      const message = await messageService.sendMessage(
        req.params.conversationId as string,
        req.user!.sub,
        req.body,
        files
      );
      sendSuccess(res, message, 201);
    } catch (error) {
      next(error);
    }
  }

  async deleteMessage(req: Request, res: Response, next: NextFunction) {
    try {
      await messageService.deleteMessage(
        req.params.messageId as string,
        req.user!.sub
      );
      sendSuccess(res, null, 204);
    } catch (error) {
      next(error);
    }
  }
}

export const conversationController = new ConversationController();
