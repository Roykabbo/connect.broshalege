import { z } from 'zod';

export const CreateInstitutionEventSchema = z.object({
  institution_id: z.string().uuid(),
  title: z.string().min(1).max(200),
  description: z.string().max(2000).optional(),
  event_type: z.enum(['HOLIDAY', 'EXAM_PERIOD', 'UNIVERSITY_EVENT', 'DEADLINE', 'NOTICE']),
  start_datetime: z.string().datetime(),
  end_datetime: z.string().datetime().optional(),
  is_all_day: z.boolean().default(false),
  is_recurring: z.boolean().default(false),
  recurrence_rule: z.string().optional(),
  recurrence_end: z.string().datetime().optional(),
  attachment_url: z.string().url().optional(),
  attachment_name: z.string().max(200).optional(),
});

export const CreateGroupEventSchema = z.object({
  group_id: z.string().uuid(),
  title: z.string().min(1).max(200),
  description: z.string().max(2000).optional(),
  event_type: z.enum([
    'CLASS_SCHEDULED',
    'CLASS_RESCHEDULED',
    'CLASS_CANCELLED',
    'ASSIGNMENT_DUE',
    'EXAM',
    'CUSTOM',
  ]),
  start_datetime: z.string().datetime(),
  end_datetime: z.string().datetime().optional(),
  is_all_day: z.boolean().default(false),
  is_recurring: z.boolean().default(false),
  recurrence_rule: z.string().optional(),
  recurrence_end: z.string().datetime().optional(),
  room_number: z.string().max(100).optional(),
  teacher_name: z.string().max(200).optional(),
  subject_name: z.string().max(200).optional(),
  original_event_id: z.string().uuid().optional(),
});

export const UpdateEventSchema = z.object({
  title: z.string().min(1).max(200).optional(),
  description: z.string().max(2000).optional(),
  start_datetime: z.string().datetime().optional(),
  end_datetime: z.string().datetime().optional(),
  is_all_day: z.boolean().optional(),
  room_number: z.string().max(100).optional(),
  teacher_name: z.string().max(200).optional(),
  subject_name: z.string().max(200).optional(),
  attachment_url: z.string().url().optional(),
  attachment_name: z.string().max(200).optional(),
});

export const CalendarQuerySchema = z.object({
  institution_id: z.string().uuid(),
  start_date: z.string().datetime().optional(),
  end_date: z.string().datetime().optional(),
  view: z.enum(['all_groups']).optional(),
});

export type CreateInstitutionEventInput = z.infer<typeof CreateInstitutionEventSchema>;
export type CreateGroupEventInput = z.infer<typeof CreateGroupEventSchema>;
export type UpdateEventInput = z.infer<typeof UpdateEventSchema>;
export type CalendarQuery = z.infer<typeof CalendarQuerySchema>;
