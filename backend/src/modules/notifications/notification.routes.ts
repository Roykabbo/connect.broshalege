import { Router, type Router as RouterType } from 'express';
import { authenticate } from '../../middleware/auth.middleware';
import { validate } from '../../middleware/validate.middleware';
import * as controller from './notification.controller';
import { NotificationsQuerySchema } from './notification.validators';

const router: RouterType = Router();

// unread-count and read-all must be registered before /:notificationId to avoid param conflicts
router.get('/unread-count', authenticate, controller.getUnreadCount);
router.patch('/read-all', authenticate, controller.markAllAsRead);

// Push subscription management
router.post('/push-subscription', authenticate, controller.savePushSubscription);
router.delete('/push-subscription', authenticate, controller.deletePushSubscription);

router.get('/', authenticate, validate(NotificationsQuerySchema, 'query'), controller.getNotifications);
router.patch('/:notificationId/read', authenticate, controller.markAsRead);

export { router as notificationRoutes };
