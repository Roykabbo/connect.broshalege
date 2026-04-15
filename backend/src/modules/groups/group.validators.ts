import { z } from 'zod';

export const AssignCRSchema = z.object({
  user_id: z.string().uuid(),
});

export const GroupsQuerySchema = z.object({
  status: z.enum(['ACTIVE', 'ARCHIVED']).default('ACTIVE'),
  department: z.string().optional(),
});

export const GroupMembersQuerySchema = z.object({
  role: z.enum(['MEMBER', 'CR']).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(200).default(50),
});

export type AssignCRInput = z.infer<typeof AssignCRSchema>;
export type GroupsQuery = z.infer<typeof GroupsQuerySchema>;
export type GroupMembersQuery = z.infer<typeof GroupMembersQuerySchema>;
