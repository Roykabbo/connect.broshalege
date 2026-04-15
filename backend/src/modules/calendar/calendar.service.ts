import { prisma } from '../../shared/database/prisma';
import { getIO } from '../../shared/socket/socket';
import { NotFoundError, ForbiddenError, BadRequestError } from '../../shared/errors';
import { getUserGroup, isUserCRInInstitution } from '../groups/group.service';
import type { CreateInstitutionEventInput, CreateGroupEventInput, UpdateEventInput } from './calendar.validators';

const HIGH_PRIORITY_TYPES = ['CLASS_CANCELLED', 'CLASS_RESCHEDULED'];

class CalendarService {
  async getStudentCalendar(
    userId: string,
    institutionId: string,
    startDate?: Date,
    endDate?: Date,
    viewAllGroups = false
  ) {
    const isCR = await isUserCRInInstitution(userId, institutionId);
    const userGroupMember = await getUserGroup(userId, institutionId);

    const dateFilter: any = {};
    if (startDate) dateFilter.gte = startDate;
    if (endDate) dateFilter.lte = endDate;

    const orClauses: any[] = [{ institution_id: institutionId }];

    if (viewAllGroups && (isCR || await this.isAdminOfInstitution(userId, institutionId))) {
      orClauses.push({ group: { institution_id: institutionId } });
    } else if (userGroupMember) {
      orClauses.push({ group_id: userGroupMember.group_id });
    }

    const where: any = { OR: orClauses };
    if (startDate || endDate) {
      // Overlap logic: event overlaps range if start <= rangeEnd AND (end >= rangeStart OR (no end AND start >= rangeStart))
      const overlapConditions: any[] = [];
      if (endDate) overlapConditions.push({ start_datetime: { lte: endDate } });
      if (startDate) {
        overlapConditions.push({
          OR: [
            { end_datetime: { gte: startDate } },
            { AND: [{ end_datetime: null }, { start_datetime: { gte: startDate } }] },
          ],
        });
      }
      if (overlapConditions.length > 0) {
        where.AND = overlapConditions;
      }
    }

    const events = await prisma.calendarEvent.findMany({
      where,
      include: {
        creator: { select: { id: true, full_name: true } },
        group: { select: { id: true, name: true, department: true, batch: true } },
        institution: { select: { id: true, name: true } },
        original_event: { select: { id: true, title: true, start_datetime: true } },
      },
      orderBy: { start_datetime: 'asc' },
    });

    const institutionEventCount = events.filter(e => e.source === 'INSTITUTION').length;
    const groupEventCount = events.filter(e => e.source === 'GROUP').length;

    return {
      events,
      meta: {
        institution_event_count: institutionEventCount,
        group_event_count: groupEventCount,
        total: events.length,
        user_group: userGroupMember?.group ?? null,
      },
    };
  }

  async createInstitutionEvent(data: CreateInstitutionEventInput, creatorId: string) {
    // Verify admin owns institution
    const institution = await prisma.institution.findUnique({
      where: { id: data.institution_id },
      select: { admin_id: true },
    });
    if (!institution) throw new NotFoundError('Institution');
    if (institution.admin_id !== creatorId) throw new ForbiddenError('Not institution admin');

    const event = await prisma.calendarEvent.create({
      data: {
        ...data,
        start_datetime: new Date(data.start_datetime),
        end_datetime: data.end_datetime ? new Date(data.end_datetime) : undefined,
        recurrence_end: data.recurrence_end ? new Date(data.recurrence_end) : undefined,
        source: 'INSTITUTION',
        created_by: creatorId,
        notification_priority: 'NORMAL',
        group_id: undefined,
      },
    });

    // Notify all institution members (fire-and-forget)
    this.notifyInstitutionMembers(data.institution_id, event).catch(() => {});

    return event;
  }

  async createGroupEvent(data: CreateGroupEventInput, creatorId: string) {
    // Verify user is CR of this group
    const member = await prisma.groupMember.findUnique({
      where: { group_id_user_id: { group_id: data.group_id, user_id: creatorId } },
    });
    if (!member || member.role !== 'CR') {
      throw new ForbiddenError('Only the CR of this group can create group events');
    }

    const isHighPriority = HIGH_PRIORITY_TYPES.includes(data.event_type);

    const event = await prisma.calendarEvent.create({
      data: {
        ...data,
        start_datetime: new Date(data.start_datetime),
        end_datetime: data.end_datetime ? new Date(data.end_datetime) : undefined,
        recurrence_end: data.recurrence_end ? new Date(data.recurrence_end) : undefined,
        source: 'GROUP',
        created_by: creatorId,
        notification_priority: isHighPriority ? 'HIGH' : 'NORMAL',
        institution_id: undefined,
      },
      include: { group: { select: { id: true, name: true } } },
    });

    // Notify group members and emit socket event (fire-and-forget)
    this.notifyGroupMembers(data.group_id, event, isHighPriority).catch(() => {});

    try {
      const io = getIO();
      io.to(`group:${data.group_id}`).emit('calendar:event_created', {
        event,
        target: 'GROUP',
        group_id: data.group_id,
      });
    } catch {
      // Socket not initialized or other error — non-fatal
    }

    return event;
  }

  async updateEvent(eventId: string, updates: UpdateEventInput, userId: string) {
    const event = await prisma.calendarEvent.findUnique({ where: { id: eventId } });
    if (!event) throw new NotFoundError('CalendarEvent');

    if (event.source === 'INSTITUTION') {
      const institution = await prisma.institution.findUnique({
        where: { id: event.institution_id! },
        select: { admin_id: true },
      });
      if (institution?.admin_id !== userId) throw new ForbiddenError('Not institution admin');
    } else {
      const member = await prisma.groupMember.findUnique({
        where: { group_id_user_id: { group_id: event.group_id!, user_id: userId } },
      });
      if (!member || member.role !== 'CR') throw new ForbiddenError('Only the CR can update group events');
    }

    const updated = await prisma.calendarEvent.update({
      where: { id: eventId },
      data: {
        ...updates,
        start_datetime: updates.start_datetime ? new Date(updates.start_datetime) : undefined,
        end_datetime: updates.end_datetime ? new Date(updates.end_datetime) : undefined,
      },
    });

    if (event.group_id) {
      try {
        const io = getIO();
        io.to(`group:${event.group_id}`).emit('calendar:event_updated', {
          event_id: eventId,
          changes: updates,
        });
      } catch { /* non-fatal */ }
    }

    return updated;
  }

  async deleteEvent(eventId: string, userId: string) {
    const event = await prisma.calendarEvent.findUnique({ where: { id: eventId } });
    if (!event) throw new NotFoundError('CalendarEvent');

    if (event.source === 'INSTITUTION') {
      const institution = await prisma.institution.findUnique({
        where: { id: event.institution_id! },
        select: { admin_id: true },
      });
      if (institution?.admin_id !== userId) throw new ForbiddenError('Not institution admin');
    } else {
      const member = await prisma.groupMember.findUnique({
        where: { group_id_user_id: { group_id: event.group_id!, user_id: userId } },
      });
      if (!member || member.role !== 'CR') throw new ForbiddenError('Only the CR can delete group events');
    }

    await prisma.calendarEvent.delete({ where: { id: eventId } });
  }

  async getEventById(eventId: string, userId: string) {
    const event = await prisma.calendarEvent.findUnique({
      where: { id: eventId },
      include: {
        creator: { select: { id: true, full_name: true } },
        group: { select: { id: true, name: true } },
        institution: { select: { id: true, name: true } },
        original_event: { select: { id: true, title: true, start_datetime: true } },
        rescheduled_to: { select: { id: true, title: true, start_datetime: true } },
      },
    });
    if (!event) throw new NotFoundError('CalendarEvent');

    // Visibility check for group events
    if (event.source === 'GROUP' && event.group_id) {
      const groupMember = await prisma.groupMember.findUnique({
        where: { group_id_user_id: { group_id: event.group_id, user_id: userId } },
      });
      const isAdminOfGroup = await this.isAdminOfGroupInstitution(userId, event.group_id);
      if (!groupMember && !isAdminOfGroup) {
        const groupInfo = await prisma.group.findUnique({
          where: { id: event.group_id },
          select: { institution_id: true },
        });
        const crInSameInstitution = groupInfo
          ? await isUserCRInInstitution(userId, groupInfo.institution_id)
          : false;
        if (!crInSameInstitution) throw new ForbiddenError('Access denied');
      }
    }

    return event;
  }

  private async notifyGroupMembers(groupId: string, event: any, isHighPriority: boolean) {
    const members = await prisma.groupMember.findMany({
      where: { group_id: groupId },
      select: { user_id: true },
    });

    const type = isHighPriority
      ? event.event_type === 'CLASS_CANCELLED'
        ? 'CLASS_CANCELLED'
        : 'CLASS_RESCHEDULED'
      : 'CALENDAR_EVENT_CREATED';

    await prisma.notification.createMany({
      data: members.map(m => ({
        user_id: m.user_id,
        type,
        title: isHighPriority ? `⚠️ ${event.title}` : `📅 New event: ${event.title}`,
        content: event.description || '',
        related_id: event.id,
        related_type: 'CALENDAR_EVENT',
      })),
      skipDuplicates: true,
    });
  }

  private async notifyInstitutionMembers(institutionId: string, event: any) {
    const members = await prisma.institutionMembership.findMany({
      where: { institution_id: institutionId, status: 'VERIFIED' },
      select: { user_id: true },
    });

    await prisma.notification.createMany({
      data: members.map(m => ({
        user_id: m.user_id,
        type: 'CALENDAR_EVENT_CREATED' as const,
        title: `📅 ${event.title}`,
        content: event.description || '',
        related_id: event.id,
        related_type: 'CALENDAR_EVENT',
      })),
      skipDuplicates: true,
    });
  }

  private async isAdminOfInstitution(userId: string, institutionId: string) {
    const inst = await prisma.institution.findUnique({
      where: { id: institutionId },
      select: { admin_id: true },
    });
    return inst?.admin_id === userId;
  }

  private async isAdminOfGroupInstitution(userId: string, groupId: string) {
    const group = await prisma.group.findUnique({
      where: { id: groupId },
      include: { institution: { select: { admin_id: true } } },
    });
    return group?.institution.admin_id === userId;
  }
}

export const calendarService = new CalendarService();
