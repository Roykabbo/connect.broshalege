import { z } from 'zod';

export const CreatePostSchema = z.object({
  institution_id: z.string().uuid(),
  content: z.string().min(1),
  visibility: z.enum(['PUBLIC', 'INSTITUTION']).default('INSTITUTION'),
});

export const InstitutionPostsQuerySchema = z.object({
  institution_id: z.string().uuid(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(20),
});

export const UserPostsQuerySchema = z.object({
  institution_id: z.string().uuid().optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(20),
});

export const PostIdParamSchema = z.object({
  postId: z.string().uuid(),
});

export const UserIdParamSchema = z.object({
  userId: z.string().uuid(),
});

export const VotePostSchema = z.object({
  value: z.enum(['UPVOTE', 'DOWNVOTE']),
});

export const CreateCommentSchema = z.object({
  content: z.string().min(1).max(2000),
  parent_id: z.string().uuid().optional(),
});

export const CommentIdParamSchema = z.object({
  postId: z.string().uuid(),
  commentId: z.string().uuid(),
});

export type CreatePostInput = z.infer<typeof CreatePostSchema>;
export type InstitutionPostsQuery = z.infer<typeof InstitutionPostsQuerySchema>;
export type UserPostsQuery = z.infer<typeof UserPostsQuerySchema>;
export type VotePostInput = z.infer<typeof VotePostSchema>;
export type CreateCommentInput = z.infer<typeof CreateCommentSchema>;
