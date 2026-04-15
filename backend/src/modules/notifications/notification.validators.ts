import { z } from 'zod';

export const NotificationsQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(20),
  unread_only: z.string().optional().transform(v => v === 'true'),
});

export type NotificationsQuery = z.infer<typeof NotificationsQuerySchema>;
