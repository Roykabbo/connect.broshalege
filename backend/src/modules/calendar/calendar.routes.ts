import { Router, type Router as RouterType } from 'express';
import { authenticate } from '../../middleware/auth.middleware';
import { validate } from '../../middleware/validate.middleware';
import * as controller from './calendar.controller';
import {
  CalendarQuerySchema,
  CreateInstitutionEventSchema,
  CreateGroupEventSchema,
  UpdateEventSchema,
} from './calendar.validators';

const router: RouterType = Router();

router.get('/calendar', authenticate, validate(CalendarQuerySchema, 'query'), controller.getCalendar);
router.post('/calendar/institution', authenticate, validate(CreateInstitutionEventSchema), controller.createInstitutionEvent);
router.post('/calendar/group', authenticate, validate(CreateGroupEventSchema), controller.createGroupEvent);
// Specific routes before parameterized
router.get('/calendar/:eventId', authenticate, controller.getEvent);
router.patch('/calendar/:eventId', authenticate, validate(UpdateEventSchema), controller.updateEvent);
router.delete('/calendar/:eventId', authenticate, controller.deleteEvent);

export { router as calendarRoutes };
