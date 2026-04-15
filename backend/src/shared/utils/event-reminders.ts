import cron from 'node-cron';
import { prisma } from '../database/prisma';
import { sendPushToUser } from './push-sender';

const EVENT_ICON: Record<string, string> = {
  HOLIDAY: '🏖️',
  EXAM_PERIOD: '📝',
  EXAM: '📝',
  UNIVERSITY_EVENT: '🏛️',
  DEADLINE: '⏰',
  NOTICE: '📢',
  CLASS_SCHEDULED: '📚',
  CLASS_RESCHEDULED: '🔄',
  CLASS_CANCELLED: '❌',
  ASSIGNMENT_DUE: '📋',
  CUSTOM: '🎉',
};

async function sendEventReminders() {
  const now = new Date();
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0);
  const todayEnd = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59);

  // Events that START today (point-in-time) OR span across today (multi-day)
  const events = await prisma.calendarEvent.findMany({
    where: {
      AND: [
        { start_datetime: { lte: todayEnd } },
        {
          OR: [
            { end_datetime: { gte: todayStart } },
            { AND: [{ end_datetime: null }, { start_datetime: { gte: todayStart } }] },
          ],
        },
      ],
    },
  });

  for (const event of events) {
    const icon = EVENT_ICON[event.event_type] ?? '📅';
    const isStartDay =
      event.start_datetime >= todayStart && event.start_datetime <= todayEnd;
    const timeLabel = isStartDay && !event.is_all_day
      ? `Starts at ${event.start_datetime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`
      : 'All day';

    const pushPayload = {
      title: `${icon} Today: ${event.title}`,
      body: event.description || timeLabel,
      url: '/calendar',
      tag: `event-reminder-${event.id}`,
    };

    if (event.source === 'INSTITUTION' && event.institution_id) {
      const members = await prisma.institutionMembership.findMany({
        where: { institution_id: event.institution_id, status: 'VERIFIED' },
        select: { user_id: true },
      });
      await Promise.allSettled(members.map((m) => sendPushToUser(m.user_id, pushPayload)));
    } else if (event.source === 'GROUP' && event.group_id) {
      const members = await prisma.groupMember.findMany({
        where: { group_id: event.group_id },
        select: { user_id: true },
      });
      await Promise.allSettled(members.map((m) => sendPushToUser(m.user_id, pushPayload)));
    }
  }

  console.log(`[EventReminder] Sent reminders for ${events.length} event(s)`);
}

export function startEventReminderCron() {
  // Run at 8:00 AM every day
  cron.schedule('0 8 * * *', () => {
    sendEventReminders().catch((err) =>
      console.error('[EventReminder] Cron failed:', err)
    );
  });
  console.log('[EventReminder] Daily reminder cron started (08:00 AM)');
}
