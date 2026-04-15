import { Router, type Router as RouterType } from 'express';
import { conversationController } from './conversation.controller';
import { authenticate } from '../../middleware/auth.middleware';
import { validate } from '../../middleware/validate.middleware';
import { uploadFiles } from '../../middleware/upload.middleware';
import { MAX_ATTACHMENTS } from '../../shared/constants';
import {
  CreateConversationSchema,
  ConversationListQuerySchema,
  ConversationIdParamSchema,
  SendMessageSchema,
  MessageIdParamSchema,
  MessagesQuerySchema,
} from './conversation.validators';

const router: RouterType = Router();

// Conversation routes
router.get(
  '/',
  authenticate,
  validate(ConversationListQuerySchema, 'query'),
  conversationController.getConversations
);

router.post(
  '/',
  authenticate,
  validate(CreateConversationSchema),
  conversationController.createConversation
);

router.get('/unread-count', authenticate, conversationController.getUnreadCount);

// Message routes (nested under conversations)
router.get(
  '/:conversationId/messages',
  authenticate,
  validate(ConversationIdParamSchema, 'params'),
  validate(MessagesQuerySchema, 'query'),
  conversationController.getMessages
);

router.post(
  '/:conversationId/messages',
  authenticate,
  validate(ConversationIdParamSchema, 'params'),
  uploadFiles.array('files', MAX_ATTACHMENTS),
  validate(SendMessageSchema),
  conversationController.sendMessage
);

// Delete message
router.delete(
  '/messages/:messageId',
  authenticate,
  validate(MessageIdParamSchema, 'params'),
  conversationController.deleteMessage
);

export { router as conversationRoutes };
