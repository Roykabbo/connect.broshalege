import { z } from 'zod';

const DepartmentSchema = z.object({
  name: z.string().min(1).max(200),
  programs: z.array(z.string().min(1).max(200)).default([]),
});

const FacultySchema = z.object({
  name: z.string().min(1).max(200),
  departments: z.array(DepartmentSchema).default([]),
});

const GradeSchema = z.object({
  name: z.string().min(1).max(100),
  sections: z.array(z.string().min(1).max(50)).default([]),
});

const InstitutionStructureSchema = z.object({
  faculties: z.array(FacultySchema).optional(),
  departments: z.array(DepartmentSchema).optional(),
  grades: z.array(GradeSchema).optional(),
});

export const CreateInstitutionSchema = z.object({
  name: z.string().min(2).max(200),
  type: z.enum(['SCHOOL', 'COLLEGE', 'UNIVERSITY', 'OTHER']),
  country: z.string().min(2).max(100),
  city: z.string().min(2).max(100),
  contact_email: z.string().email(),
  website: z.string().url().optional(),
  description: z.string().max(2000).optional(),
  structure: InstitutionStructureSchema.optional(),
});

export const UpdateStructureSchema = z.object({
  structure: InstitutionStructureSchema,
});

export const UpdateInstitutionSchema = z.object({
  name: z.string().min(2).max(200).optional(),
  description: z.string().max(2000).optional(),
  website: z.string().url().optional().or(z.literal('')),
  city: z.string().min(2).max(100).optional(),
  country: z.string().min(2).max(100).optional(),
  contact_email: z.string().email().optional(),
});

export type UpdateInstitutionInput = z.infer<typeof UpdateInstitutionSchema>;

export const InstitutionIdParamSchema = z.object({
  institutionId: z.string().uuid(),
});

export const SearchInstitutionsQuerySchema = z.object({
  q: z.string().optional(),
  type: z.enum(['SCHOOL', 'COLLEGE', 'UNIVERSITY', 'OTHER']).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(20),
});

export const InstitutionMembersQuerySchema = z.object({
  search: z.string().optional(),
  department: z.string().optional(),
  role: z.enum(['STUDENT', 'ALUMNI', 'FACULTY', 'STAFF']).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(20),
});

export type CreateInstitutionInput = z.infer<typeof CreateInstitutionSchema>;
export type UpdateStructureInput = z.infer<typeof UpdateStructureSchema>;
export type SearchInstitutionsQuery = z.infer<typeof SearchInstitutionsQuerySchema>;
export type InstitutionMembersQuery = z.infer<typeof InstitutionMembersQuerySchema>;
