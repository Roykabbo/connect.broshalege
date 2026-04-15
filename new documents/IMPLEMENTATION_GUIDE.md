# Implementation Guide — Groups & Calendar Feature
# Claude Code Instructions — Add to Existing BroShaLege MVP

**Date:** February 17, 2026
**Type:** Feature Addition — DO NOT break existing functionality
**Read First:** FEATURE_PRD.md, SCHEMA_ADDITIONS.md, API_ADDITIONS.md

---

## ⚠️ Important Before You Start

1. This adds to an **existing working MVP** — do not modify or delete any existing files unless explicitly told to
2. Run `git commit` on the current codebase before starting
3. Do the database migration **before** writing any code
4. Test existing endpoints still work after each step

---

## Implementation Order

```
Step 1: Database migration
Step 2: Auto-group logic (hook into existing membership approval)
Step 3: Group module (CRUD, CR assignment)
Step 4: Calendar module
Step 5: Group posts module
Step 6: CR Lounge module
Step 7: Notification integration
Step 8: WebSocket events
Step 9: Frontend — Calendar UI
Step 10: Frontend — Group UI
```

---

## Step 1: Database Migration

```bash
# In backend/ directory

# 1. Apply all changes from SCHEMA_ADDITIONS.md to prisma/schema.prisma
# 2. Then run:
npx prisma migrate dev --name add_groups_and_calendar
npx prisma generate
```

**Verify migration worked:**
```bash
npx prisma studio
# Check that these tables exist: groups, group_members, calendar_events,
# group_posts, group_comments, group_post_likes, cr_lounges, cr_lounge_messages
```

---

## Step 2: Auto-Group Logic

This is the most critical integration point. Find the existing membership approval code and add the auto-group trigger.

### Find this existing function in your codebase:
Look in `backend/src/modules/memberships/membership.service.ts` (or wherever you handle membership approval). Find the function that approves a membership and add the auto-group call.

```typescript
// backend/src/modules/memberships/membership.service.ts
// FIND your existing approveMembership function and add the group logic:

import { autoCreateGroupAndAddStudent } from '../groups/group.service';

async approveMembership(membershipId: string, adminId: string) {
  const membership = await prisma.institutionMembership.update({
    where: { id: membershipId },
    data: {
      status: 'VERIFIED',
      verified_at: new Date(),
      verified_by: adminId,
    },
    include: { user: true },
  });

  // ─── NEW: Auto-create group and add student ───────────────────────
  if (membership.department && membership.batch) {
    await autoCreateGroupAndAddStudent(
      membership.user_id,
      membership.institution_id,
      membership.department,
      membership.batch
    );
  }
  // ─────────────────────────────────────────────────────────────────

  // existing notification logic stays here
  await notificationService.create({
    user_id: membership.user_id,
    type: 'MEMBERSHIP_APPROVED',
    title: 'Membership Approved',
    content: `Your request has been approved.`,
  });

  return membership;
}
```

---

## Step 3: Create Group Module

```bash
mkdir -p backend/src/modules/groups
touch backend/src/modules/groups/group.service.ts
touch backend/src/modules/groups/group.controller.ts
touch backend/src/modules/groups/group.routes.ts
touch backend/src/modules/groups/group.validators.ts
```

### group.service.ts

```typescript
// backend/src/modules/groups/group.service.ts
import { prisma } from '../../shared/database/prisma';

export async function autoCreateGroupAndAddStudent(
  userId: string,
  institutionId: string,
  department: string,
  batch: string
) {
  const groupName = `${department} — ${batch}`;

  const group = await prisma.group.upsert({
    where: {
      institution_id_department_batch: { institution_id: institutionId, department, batch },
    },
    create: { institution_id: institutionId, department, batch, name: groupName, status: 'ACTIVE' },
    update: {},
  });

  await prisma.groupMember.upsert({
    where: { group_id_user_id: { group_id: group.id, user_id: userId } },
    create: { group_id: group.id, user_id: userId, role: 'MEMBER' },
    update: {},
  });

  return group;
}

export async function getInstitutionGroups(institutionId: string, status = 'ACTIVE') {
  return prisma.group.findMany({
    where: { institution_id: institutionId, status: status as any },
    include: {
      cr_user: { select: { id: true, full_name: true, profile_picture: true } },
      _count: { select: { members: true } },
    },
    orderBy: [{ department: 'asc' }, { batch: 'asc' }],
  });
}

export async function getGroupById(groupId: string) {
  return prisma.group.findUnique({
    where: { id: groupId },
    include: {
      institution: { select: { id: true, name: true, logo: true } },
      cr_user: { select: { id: true, full_name: true, profile_picture: true } },
      _count: { select: { members: true } },
    },
  });
}

export async function getGroupMembers(groupId: string, page = 1, limit = 50) {
  const skip = (page - 1) * limit;
  const [members, total] = await Promise.all([
    prisma.groupMember.findMany({
      where: { group_id: groupId },
      include: { user: { select: { id: true, full_name: true, profile_picture: true } } },
      skip,
      take: limit,
    }),
    prisma.groupMember.count({ where: { group_id: groupId } }),
  ]);
  return { members, total };
}

export async function assignCR(groupId: string, newCrUserId: string) {
  return prisma.$transaction(async (tx) => {
    // Verify the new CR is a member of this group
    const membership = await tx.groupMember.findUnique({
      where: { group_id_user_id: { group_id: groupId, user_id: newCrUserId } },
    });
    if (!membership) throw new Error('User is not a member of this group');

    // Demote current CR
    await tx.groupMember.updateMany({
      where: { group_id: groupId, role: 'CR' },
      data: { role: 'MEMBER' },
    });

    // Fetch previous CR for response
    const currentGroup = await tx.group.findUnique({
      where: { id: groupId },
      include: { cr_user: { select: { id: true, full_name: true } } },
    });

    // Elevate new CR
    await tx.groupMember.update({
      where: { group_id_user_id: { group_id: groupId, user_id: newCrUserId } },
      data: { role: 'CR' },
    });

    // Update group
    const updatedGroup = await tx.group.update({
      where: { id: groupId },
      data: { cr_user_id: newCrUserId },
      include: { cr_user: { select: { id: true, full_name: true } } },
    });

    // Notify new CR
    await tx.notification.create({
      data: {
        user_id: newCrUserId,
        type: 'CR_ASSIGNED',
        title: 'You are now a Class Representative',
        content: `You have been assigned as CR for ${updatedGroup.name}.`,
        related_id: groupId,
        related_type: 'GROUP',
      },
    });

    return { group: updatedGroup, previous_cr: currentGroup?.cr_user };
  });
}

export async function removeCR(groupId: string) {
  return prisma.$transaction(async (tx) => {
    await tx.groupMember.updateMany({
      where: { group_id: groupId, role: 'CR' },
      data: { role: 'MEMBER' },
    });
    return tx.group.update({
      where: { id: groupId },
      data: { cr_user_id: null },
    });
  });
}

export async function archiveGroup(groupId: string) {
  return prisma.group.update({
    where: { id: groupId },
    data: { status: 'ARCHIVED' },
  });
}

// Check if a user is a CR in a given institution
export async function isUserCRInInstitution(userId: string, institutionId: string) {
  const crMember = await prisma.groupMember.findFirst({
    where: { user_id: userId, role: 'CR', group: { institution_id: institutionId } },
  });
  return !!crMember;
}

// Get user's group in an institution
export async function getUserGroup(userId: string, institutionId: string) {
  return prisma.groupMember.findFirst({
    where: { user_id: userId, group: { institution_id: institutionId } },
    include: { group: true },
  });
}
```

### group.controller.ts

```typescript
// backend/src/modules/groups/group.controller.ts
import { Request, Response } from 'express';
import * as groupService from './group.service';

export async function getInstitutionGroups(req: Request, res: Response) {
  const { institutionId } = req.params;
  const { status } = req.query;
  const groups = await groupService.getInstitutionGroups(institutionId, status as string);
  res.json({ success: true, data: groups.map(g => ({ ...g, member_count: g._count.members })) });
}

export async function getGroup(req: Request, res: Response) {
  const group = await groupService.getGroupById(req.params.groupId);
  if (!group) return res.status(404).json({ success: false, error: { message: 'Group not found' } });
  res.json({ success: true, data: { ...group, member_count: group._count.members } });
}

export async function getGroupMembers(req: Request, res: Response) {
  const { page, limit } = req.query;
  const result = await groupService.getGroupMembers(
    req.params.groupId,
    Number(page) || 1,
    Number(limit) || 50
  );
  res.json({ success: true, data: result.members, meta: { total: result.total } });
}

export async function assignCR(req: Request, res: Response) {
  const { user_id } = req.body;
  const result = await groupService.assignCR(req.params.groupId, user_id);
  res.json({ success: true, data: result });
}

export async function removeCR(req: Request, res: Response) {
  await groupService.removeCR(req.params.groupId);
  res.json({ success: true, data: { message: 'CR role removed.' } });
}

export async function archiveGroup(req: Request, res: Response) {
  await groupService.archiveGroup(req.params.groupId);
  res.json({ success: true, data: { status: 'ARCHIVED' } });
}
```

### group.routes.ts

```typescript
// backend/src/modules/groups/group.routes.ts
import { Router } from 'express';
import { authenticate, authorize } from '../../middleware/auth.middleware';
import * as controller from './group.controller';

const router = Router();

router.get('/institutions/:institutionId/groups', authenticate, controller.getInstitutionGroups);
router.get('/groups/:groupId', authenticate, controller.getGroup);
router.get('/groups/:groupId/members', authenticate, controller.getGroupMembers);
router.patch('/groups/:groupId/assign-cr', authenticate, authorize('ADMIN'), controller.assignCR);
router.patch('/groups/:groupId/remove-cr', authenticate, authorize('ADMIN'), controller.removeCR);
router.patch('/groups/:groupId/archive', authenticate, authorize('ADMIN'), controller.archiveGroup);

export default router;
```

**Register in app.ts:**
```typescript
import groupRoutes from './modules/groups/group.routes';
app.use('/v1', groupRoutes);
```

---

## Step 4: Create Calendar Module

```bash
mkdir -p backend/src/modules/calendar
touch backend/src/modules/calendar/calendar.service.ts
touch backend/src/modules/calendar/calendar.controller.ts
touch backend/src/modules/calendar/calendar.routes.ts
touch backend/src/modules/calendar/calendar.validators.ts
```

### calendar.service.ts

```typescript
// backend/src/modules/calendar/calendar.service.ts
import { prisma } from '../../shared/database/prisma';
import { getUserGroup, isUserCRInInstitution } from '../groups/group.service';
import { notificationService } from '../notifications/notification.service';
import { io } from '../../socket'; // your existing socket instance

const HIGH_PRIORITY_TYPES = ['CLASS_CANCELLED', 'CLASS_RESCHEDULED'];

export async function getStudentCalendar(
  userId: string,
  institutionId: string,
  startDate: Date,
  endDate: Date,
  viewAllGroups = false
) {
  const isCR = await isUserCRInInstitution(userId, institutionId);
  const userGroup = await getUserGroup(userId, institutionId);

  const whereClause: any = {
    start_datetime: { gte: startDate, lte: endDate },
    OR: [{ institution_id: institutionId }],
  };

  if (viewAllGroups && isCR) {
    // CRs can see all groups' calendars
    whereClause.OR.push({ group: { institution_id: institutionId } });
  } else if (userGroup) {
    // Regular students see only their group
    whereClause.OR.push({ group_id: userGroup.group_id });
  }

  const events = await prisma.calendarEvent.findMany({
    where: whereClause,
    include: {
      creator: { select: { id: true, full_name: true } },
      group: { select: { id: true, name: true, department: true, batch: true } },
      institution: { select: { id: true, name: true } },
      original_event: { select: { id: true, title: true, start_datetime: true } },
    },
    orderBy: { start_datetime: 'asc' },
  });

  return { events, user_group: userGroup?.group };
}

export async function createInstitutionEvent(data: any, creatorId: string) {
  const event = await prisma.calendarEvent.create({
    data: {
      ...data,
      source: 'INSTITUTION',
      created_by: creatorId,
      notification_priority: 'NORMAL',
    },
  });

  // Notify all institution members
  await notifyInstitutionMembers(data.institution_id, event);

  return event;
}

export async function createGroupEvent(data: any, creatorId: string) {
  const isHighPriority = HIGH_PRIORITY_TYPES.includes(data.event_type);

  const event = await prisma.calendarEvent.create({
    data: {
      ...data,
      source: 'GROUP',
      created_by: creatorId,
      notification_priority: isHighPriority ? 'HIGH' : 'NORMAL',
    },
    include: { group: true },
  });

  // Notify group members
  await notifyGroupMembers(data.group_id, event, isHighPriority);

  // Emit WebSocket event
  io.to(`group:${data.group_id}`).emit('calendar:event_created', {
    event,
    target: 'GROUP',
    group_id: data.group_id,
  });

  return event;
}

export async function updateCalendarEvent(eventId: string, updates: any) {
  const event = await prisma.calendarEvent.update({
    where: { id: eventId },
    data: { ...updates, updated_at: new Date() },
    include: { group: true },
  });

  // Notify about update
  if (event.group_id) {
    io.to(`group:${event.group_id}`).emit('calendar:event_updated', {
      event_id: eventId,
      changes: updates,
    });
  }

  return event;
}

export async function deleteCalendarEvent(eventId: string) {
  return prisma.calendarEvent.delete({ where: { id: eventId } });
}

async function notifyGroupMembers(groupId: string, event: any, isHighPriority: boolean) {
  const members = await prisma.groupMember.findMany({
    where: { group_id: groupId },
    select: { user_id: true },
  });

  const notifications = members.map(m => ({
    user_id: m.user_id,
    type: isHighPriority
      ? (event.event_type === 'CLASS_CANCELLED' ? 'CLASS_CANCELLED' : 'CLASS_RESCHEDULED')
      : 'CALENDAR_EVENT_CREATED',
    title: isHighPriority
      ? `⚠️ ${event.title}`
      : `📅 New event: ${event.title}`,
    content: event.description || '',
    related_id: event.id,
    related_type: 'CALENDAR_EVENT',
  }));

  await prisma.notification.createMany({ data: notifications });

  // TODO: Send actual push notifications via FCM here
}

async function notifyInstitutionMembers(institutionId: string, event: any) {
  const members = await prisma.institutionMembership.findMany({
    where: { institution_id: institutionId, status: 'VERIFIED' },
    select: { user_id: true },
  });

  const notifications = members.map(m => ({
    user_id: m.user_id,
    type: 'CALENDAR_EVENT_CREATED',
    title: `📅 ${event.title}`,
    content: event.description || '',
    related_id: event.id,
    related_type: 'CALENDAR_EVENT',
  }));

  await prisma.notification.createMany({ data: notifications });
}
```

### calendar.validators.ts

```typescript
// backend/src/modules/calendar/calendar.validators.ts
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
    'CLASS_SCHEDULED', 'CLASS_RESCHEDULED', 'CLASS_CANCELLED',
    'ASSIGNMENT_DUE', 'EXAM', 'CUSTOM'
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
  original_event_id: z.string().uuid().optional(),  // for RESCHEDULED
});
```

### calendar.routes.ts

```typescript
// backend/src/modules/calendar/calendar.routes.ts
import { Router } from 'express';
import { authenticate } from '../../middleware/auth.middleware';
import * as controller from './calendar.controller';

const router = Router();

router.get('/calendar', authenticate, controller.getCalendar);
router.post('/calendar/institution', authenticate, controller.createInstitutionEvent);
router.post('/calendar/group', authenticate, controller.createGroupEvent);
router.patch('/calendar/:eventId', authenticate, controller.updateEvent);
router.delete('/calendar/:eventId', authenticate, controller.deleteEvent);
router.get('/calendar/:eventId', authenticate, controller.getEvent);

export default router;
```

**Register in app.ts:**
```typescript
import calendarRoutes from './modules/calendar/calendar.routes';
app.use('/v1', calendarRoutes);
```

---

## Step 5: Group Posts Module

```bash
mkdir -p backend/src/modules/group-posts
touch backend/src/modules/group-posts/group-post.service.ts
touch backend/src/modules/group-posts/group-post.controller.ts
touch backend/src/modules/group-posts/group-post.routes.ts
```

**Key service functions to implement:**

```typescript
// backend/src/modules/group-posts/group-post.service.ts

// createGroupPost — check if is_announcement, if so user must be CR or admin
// getPinnedPosts — fetch posts where is_pinned=true, order by pin_order
// getGroupPosts — paginated, pinned first
// pinPost — validate pin_order 1-3, unpin current occupant of that slot, pin new
// unpinPost
// deletePost — only author or admin

export async function createGroupPost(
  groupId: string,
  authorId: string,
  data: { content: string; is_announcement: boolean; attachments?: string[] }
) {
  // If is_announcement, verify user is CR of this group or institution admin
  if (data.is_announcement) {
    const member = await prisma.groupMember.findUnique({
      where: { group_id_user_id: { group_id: groupId, user_id: authorId } },
    });
    if (!member || member.role !== 'CR') {
      throw new Error('Only CRs can post announcements');
    }
  }

  const post = await prisma.groupPost.create({
    data: { group_id: groupId, author_id: authorId, ...data },
    include: { author: { select: { id: true, full_name: true, profile_picture: true } } },
  });

  // Notify group if announcement
  if (data.is_announcement) {
    const members = await prisma.groupMember.findMany({
      where: { group_id: groupId, user_id: { not: authorId } },
      select: { user_id: true },
    });
    await prisma.notification.createMany({
      data: members.map(m => ({
        user_id: m.user_id,
        type: 'GROUP_ANNOUNCEMENT',
        title: '📢 New announcement',
        content: data.content.slice(0, 100),
        related_id: post.id,
        related_type: 'GROUP_POST',
      })),
    });

    // Emit WebSocket
    io.to(`group:${groupId}`).emit('group:announcement', { post });
  }

  return post;
}

export async function pinPost(groupId: string, postId: string, pinOrder: number) {
  return prisma.$transaction(async (tx) => {
    // Unpin whoever is currently in that slot
    await tx.groupPost.updateMany({
      where: { group_id: groupId, pin_order: pinOrder },
      data: { is_pinned: false, pin_order: null },
    });

    // Pin the new post
    return tx.groupPost.update({
      where: { id: postId },
      data: { is_pinned: true, pin_order: pinOrder },
    });
  });
}
```

---

## Step 6: CR Lounge Module

```bash
mkdir -p backend/src/modules/cr-lounge
touch backend/src/modules/cr-lounge/cr-lounge.service.ts
touch backend/src/modules/cr-lounge/cr-lounge.controller.ts
touch backend/src/modules/cr-lounge/cr-lounge.routes.ts
```

```typescript
// backend/src/modules/cr-lounge/cr-lounge.service.ts

// Auto-create CR Lounge when institution is created
// (Add this call in institution creation service)
export async function ensureCRLounge(institutionId: string) {
  return prisma.cRLounge.upsert({
    where: { institution_id: institutionId },
    create: { institution_id: institutionId },
    update: {},
  });
}

export async function getActiveCRs(institutionId: string) {
  return prisma.groupMember.findMany({
    where: { role: 'CR', group: { institution_id: institutionId, status: 'ACTIVE' } },
    include: {
      user: { select: { id: true, full_name: true, profile_picture: true } },
      group: { select: { name: true } },
    },
  });
}

export async function getLoungeMessages(loungeId: string, before?: string, limit = 50) {
  return prisma.cRLoungeMessage.findMany({
    where: { lounge_id: loungeId, ...(before && { id: { lt: before } }) },
    include: { sender: { select: { id: true, full_name: true } } },
    orderBy: { created_at: 'desc' },
    take: limit,
  });
}

export async function sendLoungeMessage(loungeId: string, senderId: string, content: string) {
  const message = await prisma.cRLoungeMessage.create({
    data: { lounge_id: loungeId, sender_id: senderId, content },
    include: { sender: { select: { id: true, full_name: true } } },
  });

  // Emit WebSocket event
  io.to(`cr_lounge:${loungeId}`).emit('cr_lounge:message', { lounge_id: loungeId, message });

  return message;
}
```

---

## Step 7: WebSocket Room Setup

Find your existing `socket.ts` and add the new rooms:

```typescript
// backend/src/socket.ts — ADD to existing socket connection handler

socket.on('join_group', async (groupId: string) => {
  // Verify user is a member of this group before joining room
  const member = await prisma.groupMember.findFirst({
    where: { group_id: groupId, user_id: socket.data.userId },
  });
  if (member) {
    socket.join(`group:${groupId}`);
  }
});

socket.on('join_cr_lounge', async (institutionId: string) => {
  // Verify user is a CR in this institution
  const isCR = await isUserCRInInstitution(socket.data.userId, institutionId);
  if (isCR) {
    const lounge = await prisma.cRLounge.findUnique({ where: { institution_id: institutionId } });
    if (lounge) socket.join(`cr_lounge:${lounge.id}`);
  }
});

// On connect, auto-join user's groups
socket.on('connect', async () => {
  const userId = socket.data.userId;
  const userGroups = await prisma.groupMember.findMany({
    where: { user_id: userId },
    select: { group_id: true },
  });
  userGroups.forEach(g => socket.join(`group:${g.group_id}`));
});
```

---

## Step 8: Reminder Background Job

Add a cron job to send event reminders. Use the existing Bull queue:

```typescript
// backend/src/jobs/reminder.job.ts
import Bull from 'bull';
import { redis } from '../shared/cache/redis';
import { prisma } from '../shared/database/prisma';

const reminderQueue = new Bull('event-reminders', { redis });

// Schedule this to run every 15 minutes
export async function scheduleReminders() {
  const now = new Date();
  const in24h = new Date(now.getTime() + 24 * 60 * 60 * 1000);
  const in1h = new Date(now.getTime() + 60 * 60 * 1000);

  // Find events starting in ~24 hours (within 5 minute window)
  const events24h = await prisma.calendarEvent.findMany({
    where: {
      start_datetime: {
        gte: new Date(in24h.getTime() - 5 * 60 * 1000),
        lte: new Date(in24h.getTime() + 5 * 60 * 1000),
      },
    },
  });

  // Find events starting in ~1 hour
  const events1h = await prisma.calendarEvent.findMany({
    where: {
      start_datetime: {
        gte: new Date(in1h.getTime() - 5 * 60 * 1000),
        lte: new Date(in1h.getTime() + 5 * 60 * 1000),
      },
    },
  });

  for (const event of [...events24h, ...events1h]) {
    await reminderQueue.add({ eventId: event.id, type: 'REMINDER' });
  }
}

reminderQueue.process(async (job) => {
  const { eventId } = job.data;
  const event = await prisma.calendarEvent.findUnique({
    where: { id: eventId },
    include: { group: true },
  });

  if (!event) return;

  // Get all users who should be notified
  let userIds: string[] = [];

  if (event.institution_id) {
    const members = await prisma.institutionMembership.findMany({
      where: { institution_id: event.institution_id, status: 'VERIFIED' },
      select: { user_id: true },
    });
    userIds = members.map(m => m.user_id);
  } else if (event.group_id) {
    const members = await prisma.groupMember.findMany({
      where: { group_id: event.group_id },
      select: { user_id: true },
    });
    userIds = members.map(m => m.user_id);
  }

  await prisma.notification.createMany({
    data: userIds.map(uid => ({
      user_id: uid,
      type: 'EVENT_REMINDER',
      title: `⏰ Reminder: ${event.title}`,
      content: `Starting soon`,
      related_id: event.id,
      related_type: 'CALENDAR_EVENT',
    })),
  });
});
```

---

## Step 9: Frontend — Calendar Component

```bash
# In frontend-web/
mkdir -p src/components/calendar
touch src/components/calendar/CalendarView.tsx
touch src/components/calendar/EventCard.tsx
touch src/components/calendar/CreateEventModal.tsx
touch src/hooks/use-calendar.ts
```

### use-calendar.ts

```typescript
// src/hooks/use-calendar.ts
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';
import { format, startOfMonth, endOfMonth } from 'date-fns';

export function useCalendar(institutionId: string, date: Date, viewAllGroups = false) {
  const start = format(startOfMonth(date), "yyyy-MM-dd'T'HH:mm:ss'Z'");
  const end = format(endOfMonth(date), "yyyy-MM-dd'T'HH:mm:ss'Z'");

  return useQuery({
    queryKey: ['calendar', institutionId, start, end, viewAllGroups],
    queryFn: () =>
      api.get('/calendar', {
        params: { institution_id: institutionId, start_date: start, end_date: end,
          ...(viewAllGroups && { view: 'all_groups' }) },
      }).then(r => r.data.data),
    enabled: !!institutionId,
  });
}

export function useCreateGroupEvent() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: any) => api.post('/calendar/group', data).then(r => r.data.data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['calendar'] }),
  });
}
```

### CalendarView.tsx (simplified structure)

```tsx
// src/components/calendar/CalendarView.tsx
'use client';
import { useState } from 'react';
import { useCalendar } from '@/hooks/use-calendar';
import { format, isSameDay } from 'date-fns';

const EVENT_COLORS = {
  INSTITUTION: 'bg-secondary-100 text-secondary-800 border-secondary-300',  // Purple
  GROUP: 'bg-primary-100 text-primary-800 border-primary-300',              // Copper
  CUSTOM: 'bg-green-100 text-green-800 border-green-300',                    // Green
};

const EVENT_TYPE_ICONS = {
  HOLIDAY: '🏖️',
  EXAM_PERIOD: '📝',
  UNIVERSITY_EVENT: '🏛️',
  DEADLINE: '⏰',
  NOTICE: '📢',
  CLASS_SCHEDULED: '📚',
  CLASS_RESCHEDULED: '🔄',
  CLASS_CANCELLED: '❌',
  ASSIGNMENT_DUE: '📋',
  EXAM: '📝',
  CUSTOM: '🎉',
};

export default function CalendarView({ institutionId, userRole }: {
  institutionId: string;
  userRole: 'STUDENT' | 'CR' | 'ADMIN';
}) {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [viewAllGroups, setViewAllGroups] = useState(false);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);

  const { data, isLoading } = useCalendar(institutionId, currentDate, viewAllGroups);

  const eventsOnDate = (date: Date) =>
    data?.events?.filter(e => isSameDay(new Date(e.start_datetime), date)) || [];

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-stone-200 p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-semibold text-stone-900">
          {format(currentDate, 'MMMM yyyy')}
        </h2>
        <div className="flex items-center gap-3">
          {/* CR/Admin toggle for all-groups view */}
          {(userRole === 'CR' || userRole === 'ADMIN') && (
            <button
              onClick={() => setViewAllGroups(!viewAllGroups)}
              className={`px-3 py-1.5 text-sm rounded-lg border transition-colors ${
                viewAllGroups
                  ? 'bg-primary-500 text-white border-primary-500'
                  : 'bg-white text-stone-600 border-stone-300'
              }`}
            >
              {viewAllGroups ? 'All Groups' : 'My Group'}
            </button>
          )}
          {/* Navigation buttons */}
          <button onClick={() => setCurrentDate(d => new Date(d.getFullYear(), d.getMonth() - 1))}>
            ←
          </button>
          <button onClick={() => setCurrentDate(d => new Date(d.getFullYear(), d.getMonth() + 1))}>
            →
          </button>
        </div>
      </div>

      {/* Legend */}
      <div className="flex items-center gap-4 mb-4 text-xs text-stone-500">
        <span className="flex items-center gap-1">
          <span className="w-3 h-3 rounded bg-secondary-300"></span> Institution
        </span>
        <span className="flex items-center gap-1">
          <span className="w-3 h-3 rounded bg-primary-300"></span> My Class
        </span>
        <span className="flex items-center gap-1">
          <span className="w-3 h-3 rounded bg-green-300"></span> Custom
        </span>
      </div>

      {/* Calendar grid — implement day grid */}
      {/* Each day cell shows event dots */}
      {/* Clicking a day shows events for that day */}
    </div>
  );
}
```

---

## Step 10: Frontend — Group Context in Institution Switcher

Update the existing institution switcher to show the user's group and CR:

```tsx
// Find your existing institution switcher component and add:

{activeInstitution && userGroup && (
  <div className="px-3 py-2 bg-stone-50 rounded-lg text-sm">
    <p className="text-stone-500">Your class</p>
    <p className="font-medium text-stone-900">{userGroup.name}</p>
    {userGroup.cr && (
      <p className="text-stone-500 text-xs">CR: {userGroup.cr.full_name}</p>
    )}
  </div>
)}
```

---

## Testing Checklist

After implementation, verify:

```
Groups:
□ Approve a student membership with dept+batch → Group auto-created → Student added
□ Approve second student with same dept+batch → Added to existing group (not new one)
□ Admin assigns CR → Old CR demoted → New CR notified
□ Student cannot see groups they're not a member of

Calendar:
□ Admin creates institution event → All members get notification
□ CR creates CLASS_CANCELLED → HIGH priority notification to group members
□ CR creates CUSTOM event (birthday) → NORMAL notification
□ Student's calendar shows both institution + group events merged
□ Student cannot see other group's events
□ CR with "All Groups" toggle sees all groups' calendars
□ Events filtered correctly by date range

Group Posts:
□ CR posts announcement → All members notified
□ CR pins post → Shows at top
□ CR cannot pin more than 3 posts
□ Student posts normally → No push notification

CR Lounge:
□ Only CRs can access CR lounge
□ Real-time message delivery between CRs
□ Admin can view but cannot be blocked from access
```

---

**Document Status:** Final — Ready for Claude Code  
**Last Updated:** February 17, 2026  
**Integration Type:** Feature Addition to existing MVP
