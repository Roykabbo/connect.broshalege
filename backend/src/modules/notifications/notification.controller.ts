import { Request, Response, NextFunction } from 'express';
import { notificationService } from './notification.service';
import { sendSuccess } from '../../shared/utils/api-response';
import type { NotificationsQuery } from './notification.validators';

export const getNotifications = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = req.user!.sub;
    const { page, limit, unread_only } = req.query as unknown as NotificationsQuery;
    const result = await notificationService.getNotifications(userId, page, limit, unread_only);
    sendSuccess(res, result.notifications, 200, result.meta);
  } catch (err) {
    next(err);
  }
};

export const getUnreadCount = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = req.user!.sub;
    const count = await notificationService.getUnreadCount(userId);
    sendSuccess(res, { count });
  } catch (err) {
    next(err);
  }
};

export const markAsRead = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = req.user!.sub;
    const { notificationId } = req.params as { notificationId: string };
    await notificationService.markAsRead(notificationId, userId);
    sendSuccess(res, { message: 'Marked as read' });
  } catch (err) {
    next(err);
  }
};

export const markAllAsRead = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = req.user!.sub;
    const count = await notificationService.markAllAsRead(userId);
    sendSuccess(res, { marked_count: count });
  } catch (err) {
    next(err);
  }
};

export const savePushSubscription = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = req.user!.sub;
    const { endpoint, p256dh, auth } = req.body as { endpoint: string; p256dh: string; auth: string };
    await notificationService.savePushSubscription(userId, { endpoint, p256dh, auth });
    sendSuccess(res, { message: 'Push subscription saved' }, 201);
  } catch (err) {
    next(err);
  }
};

export const deletePushSubscription = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = req.user!.sub;
    const { endpoint } = req.body as { endpoint: string };
    await notificationService.deletePushSubscription(userId, endpoint);
    sendSuccess(res, { message: 'Push subscription removed' });
  } catch (err) {
    next(err);
  }
};
