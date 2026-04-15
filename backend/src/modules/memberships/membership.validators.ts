import { z } from 'zod';

export const CreateMembershipSchema = z
  .object({
    institution_id: z.string().uuid(),
    role: z.enum(['STUDENT', 'ALUMNI', 'FACULTY', 'STAFF']),
    batch: z.string().max(50).optional(),
    department: z.string().max(200).optional(),
    program: z.string().max(200).optional(),
    student_id: z.string().max(50).optional(),
    enrollment_year: z.number().int().min(1900).max(2100).optional(),
    graduation_year: z.number().int().min(1900).max(2100).optional(),
  })
  .refine(
    (data) => !['STUDENT', 'ALUMNI'].includes(data.role) || (data.student_id && data.student_id.length > 0),
    { message: 'Student ID is required for students and alumni', path: ['student_id'] }
  )
  .refine(
    (data) => !['STUDENT', 'ALUMNI'].includes(data.role) || (data.enrollment_year !== undefined),
    { message: 'Enrollment year is required for students and alumni', path: ['enrollment_year'] }
  );

export const MembershipActionSchema = z
  .object({
    action: z.enum(['APPROVE', 'REJECT']),
    rejection_reason: z.string().max(500).optional(),
  })
  .refine(
    (data) => data.action !== 'REJECT' || (data.rejection_reason && data.rejection_reason.length > 0),
    { message: 'Rejection reason is required when rejecting', path: ['rejection_reason'] }
  );

export const MembershipIdParamSchema = z.object({
  membershipId: z.string().uuid(),
});

export const UserMembershipsQuerySchema = z.object({
  status: z.enum(['PENDING', 'VERIFIED', 'REJECTED', 'ALUMNI', 'REVOKED']).optional(),
});

export const InstitutionMembershipsQuerySchema = z.object({
  status: z.enum(['PENDING', 'VERIFIED', 'REJECTED', 'ALUMNI', 'REVOKED']).default('PENDING'),
  batch: z.string().optional(),
  department: z.string().optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(20),
});

export type CreateMembershipInput = z.infer<typeof CreateMembershipSchema>;
export type MembershipActionInput = z.infer<typeof MembershipActionSchema>;
export type InstitutionMembershipsQuery = z.infer<typeof InstitutionMembershipsQuerySchema>;
