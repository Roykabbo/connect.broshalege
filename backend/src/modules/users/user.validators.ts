import { z } from 'zod';

export const UpdateProfileSchema = z.object({
  full_name: z.string().min(2).max(100).optional(),
  bio: z.string().max(500).optional(),
  phone_number: z.string().max(20).optional(),
  date_of_birth: z.string().datetime().optional(),
  location: z.string().max(100).optional(),
});

export const ChangePasswordSchema = z.object({
  current_password: z.string().min(1),
  new_password: z.string().min(8).max(100),
});

export const UserIdParamSchema = z.object({
  userId: z.string().uuid(),
});

export type UpdateProfileInput = z.infer<typeof UpdateProfileSchema>;
export type ChangePasswordInput = z.infer<typeof ChangePasswordSchema>;
