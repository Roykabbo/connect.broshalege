import { prisma } from '../../shared/database/prisma';
import { buildPaginationMeta } from '../../shared/utils/api-response';
import { NotFoundError, ForbiddenError } from '../../shared/errors';
import { getIO } from '../../shared/socket/socket';
import { sendPushToUser } from '../../shared/utils/push-sender';

/** Emit a real-time socket notification AND a browser push notification. Non-fatal. */
export function emitNotification(notification: {
  user_id: string;
  title?: string;
  content?: string;
  [key: string]: unknown;
}) {
  // Socket
  try {
    getIO().to(`user:${notification.user_id}`).emit('notification:new', notification);
  } catch { /* socket not initialized — non-fatal */ }

  // Push (fire-and-forget)
  if (notification.title) {
    sendPushToUser(notification.user_id, {
      title: notification.title as string,
      body: (notification.content as string) || '',
      url: '/notifications',
    }).catch(() => {});
  }
}

class NotificationService {
  async getNotifications(userId: string, page = 1, limit = 20, unreadOnly = false) {
    const where: { user_id: string; is_read?: boolean } = { user_id: userId };
    if (unreadOnly) where.is_read = false;

    const [notifications, total] = await Promise.all([
      prisma.notification.findMany({
        where,
        orderBy: { created_at: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.notification.count({ where }),
    ]);

    return { notifications, meta: buildPaginationMeta(page, limit, total) };
  }

  async getUnreadCount(userId: string): Promise<number> {
    return prisma.notification.count({ where: { user_id: userId, is_read: false } });
  }

  async markAsRead(notificationId: string, userId: string) {
    const notification = await prisma.notification.findUnique({ where: { id: notificationId } });
    if (!notification) throw new NotFoundError('Notification');
    if (notification.user_id !== userId) throw new ForbiddenError('Access denied');

    return prisma.notification.update({
      where: { id: notificationId },
      data: { is_read: true, read_at: new Date() },
    });
  }

  async markAllAsRead(userId: string): Promise<number> {
    const { count } = await prisma.notification.updateMany({
      where: { user_id: userId, is_read: false },
      data: { is_read: true, read_at: new Date() },
    });
    return count;
  }

  async savePushSubscription(
    userId: string,
    subscription: { endpoint: string; p256dh: string; auth: string }
  ) {
    return prisma.pushSubscription.upsert({
      where: { endpoint: subscription.endpoint },
      create: { user_id: userId, ...subscription },
      update: { user_id: userId },
    });
  }

  async deletePushSubscription(userId: string, endpoint: string) {
    await prisma.pushSubscription.deleteMany({
      where: { endpoint, user_id: userId },
    });
  }
}

export const notificationService = new NotificationService();
