import { z } from 'zod';

export const CreateConversationSchema = z.object({
  participant_id: z.string().uuid(),
});

export const ConversationListQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(20),
});

export const ConversationIdParamSchema = z.object({
  conversationId: z.string().uuid(),
});

export const SendMessageSchema = z.object({
  content: z.string().min(1).max(5000),
});

export const MessageIdParamSchema = z.object({
  messageId: z.string().uuid(),
});

export const MessagesQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(30),
});

export type CreateConversationInput = z.infer<typeof CreateConversationSchema>;
export type ConversationListQuery = z.infer<typeof ConversationListQuerySchema>;
export type SendMessageInput = z.infer<typeof SendMessageSchema>;
export type MessagesQuery = z.infer<typeof MessagesQuerySchema>;
