import { Request, Response, NextFunction } from 'express';
import { calendarService } from './calendar.service';
import { sendSuccess } from '../../shared/utils/api-response';
import type { CalendarQuery, CreateInstitutionEventInput, CreateGroupEventInput, UpdateEventInput } from './calendar.validators';

export const getCalendar = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = req.user!.sub;
    const { institution_id, start_date, end_date, view } = req.query as unknown as CalendarQuery;
    const viewAllGroups = view === 'all_groups';
    const startDate = start_date ? new Date(start_date) : undefined;
    const endDate = end_date ? new Date(end_date) : undefined;
    const result = await calendarService.getStudentCalendar(userId, institution_id, startDate, endDate, viewAllGroups);
    sendSuccess(res, result);
  } catch (err) {
    next(err);
  }
};

export const createInstitutionEvent = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = req.user!.sub;
    const event = await calendarService.createInstitutionEvent(req.body as CreateInstitutionEventInput, userId);
    sendSuccess(res, event, 201);
  } catch (err) {
    next(err);
  }
};

export const createGroupEvent = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = req.user!.sub;
    const event = await calendarService.createGroupEvent(req.body as CreateGroupEventInput, userId);
    sendSuccess(res, event, 201);
  } catch (err) {
    next(err);
  }
};

export const updateEvent = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = req.user!.sub;
    const { eventId } = req.params as { eventId: string };
    const event = await calendarService.updateEvent(eventId, req.body as UpdateEventInput, userId);
    sendSuccess(res, event);
  } catch (err) {
    next(err);
  }
};

export const deleteEvent = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = req.user!.sub;
    const { eventId } = req.params as { eventId: string };
    await calendarService.deleteEvent(eventId, userId);
    sendSuccess(res, { message: 'Event deleted.' });
  } catch (err) {
    next(err);
  }
};

export const getEvent = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = req.user!.sub;
    const { eventId } = req.params as { eventId: string };
    const event = await calendarService.getEventById(eventId, userId);
    sendSuccess(res, event);
  } catch (err) {
    next(err);
  }
};
