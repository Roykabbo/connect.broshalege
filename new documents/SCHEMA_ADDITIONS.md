# Database Schema — Groups & Calendar Feature
# BroShaLege Platform — Schema Additions Only

**Version:** 1.0
**Date:** February 17, 2026
**Type:** ADDENDUM — Add to existing schema.prisma, do NOT replace it

---

## Instructions for Claude Code

1. Open your existing `backend/prisma/schema.prisma`
2. Add the new models below **without removing any existing models**
3. Update the existing `InstitutionMembership` model (add `group_memberships` relation)
4. Update the existing `User` model (add new relations)
5. Update the `MembershipRole` enum (add CR)
6. Run `npx prisma migrate dev --name add_groups_and_calendar`
7. Run `npx prisma generate`

---

## Step 1: Update Existing Enum

Find the existing `MembershipRole` enum and add `CR`:

```prisma
// BEFORE (existing)
enum MembershipRole {
  STUDENT
  ALUMNI
  FACULTY
  STAFF
  ADMIN
}

// AFTER (updated — add CR)
enum MembershipRole {
  STUDENT
  ALUMNI
  FACULTY
  STAFF
  ADMIN
  CR          // ← ADD THIS
}
```

---

## Step 2: Add New Enums

Add these new enums anywhere in schema.prisma:

```prisma
enum GroupMemberRole {
  MEMBER
  CR
}

enum GroupStatus {
  ACTIVE
  ARCHIVED
}

enum CalendarEventType {
  // Institution calendar types
  HOLIDAY
  EXAM_PERIOD
  UNIVERSITY_EVENT
  DEADLINE
  NOTICE

  // Group/CR calendar types
  CLASS_SCHEDULED
  CLASS_RESCHEDULED
  CLASS_CANCELLED
  ASSIGNMENT_DUE
  EXAM
  CUSTOM
}

enum CalendarEventSource {
  INSTITUTION
  GROUP
}

enum NotificationPriority {
  NORMAL
  HIGH
}
```

---

## Step 3: Add New Models

Add all of the following models to schema.prisma:

```prisma
// ============================================
// GROUPS
// ============================================

model Group {
  id             String      @id @default(uuid())
  institution_id String
  name           String      // e.g., "Aerospace Engineering — Batch 6"
  department     String      // e.g., "Aerospace Engineering"
  batch          String      // e.g., "Batch 6"
  status         GroupStatus @default(ACTIVE)
  cr_user_id     String?     // nullable — group may not have a CR yet
  created_at     DateTime    @default(now())
  updated_at     DateTime    @updatedAt

  // Relations
  institution    Institution       @relation(fields: [institution_id], references: [id], onDelete: Cascade)
  cr_user        User?             @relation("GroupCR", fields: [cr_user_id], references: [id], onDelete: SetNull)
  members        GroupMember[]
  calendar_events CalendarEvent[]
  posts          GroupPost[]

  // A group is unique per institution + department + batch combination
  @@unique([institution_id, department, batch])
  @@index([institution_id])
  @@index([institution_id, status])
  @@map("groups")
}

model GroupMember {
  id         String          @id @default(uuid())
  group_id   String
  user_id    String
  role       GroupMemberRole @default(MEMBER)
  joined_at  DateTime        @default(now())

  // Relations
  group Group @relation(fields: [group_id], references: [id], onDelete: Cascade)
  user  User  @relation(fields: [user_id], references: [id], onDelete: Cascade)

  @@unique([group_id, user_id])
  @@index([group_id])
  @@index([user_id])
  @@index([group_id, role])
  @@map("group_members")
}

// ============================================
// CALENDAR
// ============================================

model CalendarEvent {
  id             String              @id @default(uuid())
  title          String
  description    String?             @db.Text
  event_type     CalendarEventType
  source         CalendarEventSource

  // Source references (one will be set, other null)
  institution_id String?
  group_id       String?

  // Creator
  created_by     String

  // Timing
  start_datetime DateTime
  end_datetime   DateTime?           // null = all-day event
  is_all_day     Boolean             @default(false)

  // Recurrence
  is_recurring   Boolean             @default(false)
  recurrence_rule String?            // e.g., "FREQ=WEEKLY;BYDAY=SU" (iCal format)
  recurrence_end DateTime?

  // For rescheduled classes — reference to original event
  original_event_id String?

  // Attachments
  attachment_url String?
  attachment_name String?

  // Metadata for class events
  room_number    String?
  teacher_name   String?
  subject_name   String?

  // Notification flag
  notification_sent Boolean          @default(false)
  notification_priority NotificationPriority @default(NORMAL)

  created_at     DateTime            @default(now())
  updated_at     DateTime            @updatedAt

  // Relations
  institution    Institution?   @relation(fields: [institution_id], references: [id], onDelete: Cascade)
  group          Group?         @relation(fields: [group_id], references: [id], onDelete: Cascade)
  creator        User           @relation("EventCreator", fields: [created_by], references: [id], onDelete: Cascade)
  original_event CalendarEvent? @relation("RescheduledFrom", fields: [original_event_id], references: [id], onDelete: SetNull)
  rescheduled_to CalendarEvent[] @relation("RescheduledFrom")

  @@index([institution_id, start_datetime])
  @@index([group_id, start_datetime])
  @@index([created_by])
  @@index([start_datetime])
  @@index([event_type])
  @@map("calendar_events")
}

// ============================================
// GROUP POSTS & ANNOUNCEMENTS
// ============================================

model GroupPost {
  id              String   @id @default(uuid())
  group_id        String
  author_id       String
  content         String   @db.Text
  is_announcement Boolean  @default(false)  // CR-only announcement flag
  is_pinned       Boolean  @default(false)
  pin_order       Int?     // 1, 2, or 3 — ordering of pinned posts
  attachments     String[]
  created_at      DateTime @default(now())
  updated_at      DateTime @updatedAt

  // Relations
  group    Group          @relation(fields: [group_id], references: [id], onDelete: Cascade)
  author   User           @relation(fields: [author_id], references: [id], onDelete: Cascade)
  comments GroupComment[]
  likes    GroupPostLike[]

  @@index([group_id])
  @@index([group_id, is_pinned])
  @@index([group_id, created_at(sort: Desc)])
  @@map("group_posts")
}

model GroupComment {
  id         String   @id @default(uuid())
  post_id    String
  user_id    String
  content    String   @db.Text
  created_at DateTime @default(now())
  updated_at DateTime @updatedAt

  // Relations
  post GroupPost @relation(fields: [post_id], references: [id], onDelete: Cascade)
  user User      @relation(fields: [user_id], references: [id], onDelete: Cascade)

  @@index([post_id])
  @@map("group_comments")
}

model GroupPostLike {
  id         String   @id @default(uuid())
  post_id    String
  user_id    String
  created_at DateTime @default(now())

  // Relations
  post GroupPost @relation(fields: [post_id], references: [id], onDelete: Cascade)
  user User      @relation(fields: [user_id], references: [id], onDelete: Cascade)

  @@unique([post_id, user_id])
  @@index([post_id])
  @@map("group_post_likes")
}

// ============================================
// CR LOUNGE (Inter-CR Communication)
// ============================================

model CRLounge {
  id             String   @id @default(uuid())
  institution_id String   @unique  // one lounge per institution
  created_at     DateTime @default(now())

  // Relations
  institution Institution  @relation(fields: [institution_id], references: [id], onDelete: Cascade)
  messages    CRLoungeMessage[]

  @@map("cr_lounges")
}

model CRLoungeMessage {
  id         String   @id @default(uuid())
  lounge_id  String
  sender_id  String
  content    String   @db.Text
  created_at DateTime @default(now())

  // Relations
  lounge CRLounge @relation(fields: [lounge_id], references: [id], onDelete: Cascade)
  sender User     @relation(fields: [sender_id], references: [id], onDelete: Cascade)

  @@index([lounge_id])
  @@index([lounge_id, created_at(sort: Desc)])
  @@map("cr_lounge_messages")
}
```

---

## Step 4: Update Existing Models

Find and update these existing models by adding the new relations:

### Update `Institution` model — add new relations at the bottom of the model:
```prisma
// ADD these relation fields inside the Institution model
groups          Group[]
calendar_events CalendarEvent[]
cr_lounge       CRLounge?
```

### Update `User` model — add new relations at the bottom of the model:
```prisma
// ADD these relation fields inside the User model
group_memberships     GroupMember[]
cr_of_groups          Group[]          @relation("GroupCR")
calendar_events_created CalendarEvent[] @relation("EventCreator")
group_posts           GroupPost[]
group_comments        GroupComment[]
group_post_likes      GroupPostLike[]
cr_lounge_messages    CRLoungeMessage[]
```

---

## Step 5: New Database Indexes (Raw SQL)

Run this after migration for performance:

```sql
-- Fast lookup for student's calendar
-- (fetch all events visible to a student: institution events + their group events)
CREATE INDEX idx_calendar_institution_date
  ON calendar_events(institution_id, start_datetime)
  WHERE institution_id IS NOT NULL;

CREATE INDEX idx_calendar_group_date
  ON calendar_events(group_id, start_datetime)
  WHERE group_id IS NOT NULL;

-- Fast lookup for upcoming events (notification scheduler)
CREATE INDEX idx_calendar_upcoming
  ON calendar_events(start_datetime)
  WHERE notification_sent = false;

-- Fast group lookup by institution+department+batch
CREATE INDEX idx_groups_institution_dept_batch
  ON groups(institution_id, department, batch);

-- Pinned posts quick fetch
CREATE INDEX idx_group_posts_pinned
  ON group_posts(group_id, is_pinned, pin_order)
  WHERE is_pinned = true;
```

---

## Step 6: Migration Command

```bash
# Run this in your backend directory
npx prisma migrate dev --name add_groups_and_calendar

# Regenerate Prisma client
npx prisma generate
```

---

## Key Queries Reference

### Get a student's unified calendar for a date range
```typescript
async function getStudentCalendar(
  userId: string,
  institutionId: string,
  startDate: Date,
  endDate: Date
) {
  // Find the student's group in this institution
  const groupMember = await prisma.groupMember.findFirst({
    where: { user_id: userId, group: { institution_id: institutionId } },
    select: { group_id: true },
  });

  return prisma.calendarEvent.findMany({
    where: {
      start_datetime: { gte: startDate, lte: endDate },
      OR: [
        // Institution-wide events
        { institution_id: institutionId },
        // Their group's events (if they have a group)
        ...(groupMember ? [{ group_id: groupMember.group_id }] : []),
      ],
    },
    include: {
      creator: { select: { id: true, full_name: true } },
      group: { select: { id: true, name: true } },
    },
    orderBy: { start_datetime: 'asc' },
  });
}
```

### Get all calendars for a CR (cross-group view)
```typescript
async function getCRCalendarView(
  userId: string,
  institutionId: string,
  startDate: Date,
  endDate: Date
) {
  // Verify user is a CR in this institution
  const crMembership = await prisma.groupMember.findFirst({
    where: {
      user_id: userId,
      role: 'CR',
      group: { institution_id: institutionId },
    },
  });

  if (!crMembership) throw new Error('User is not a CR in this institution');

  return prisma.calendarEvent.findMany({
    where: {
      start_datetime: { gte: startDate, lte: endDate },
      OR: [
        { institution_id: institutionId },
        { group: { institution_id: institutionId } },  // ALL groups
      ],
    },
    include: {
      group: { select: { id: true, name: true, department: true, batch: true } },
    },
    orderBy: { start_datetime: 'asc' },
  });
}
```

### Auto-create group when student is verified
```typescript
async function autoCreateGroupAndAddStudent(
  userId: string,
  institutionId: string,
  department: string,
  batch: string
) {
  // Upsert the group (create if not exists)
  const group = await prisma.group.upsert({
    where: {
      institution_id_department_batch: {
        institution_id: institutionId,
        department,
        batch,
      },
    },
    create: {
      institution_id: institutionId,
      department,
      batch,
      name: `${department} — ${batch}`,
      status: 'ACTIVE',
    },
    update: {}, // Don't update if already exists
  });

  // Add student to group if not already a member
  await prisma.groupMember.upsert({
    where: {
      group_id_user_id: {
        group_id: group.id,
        user_id: userId,
      },
    },
    create: {
      group_id: group.id,
      user_id: userId,
      role: 'MEMBER',
    },
    update: {},
  });

  return group;
}
```

### Assign CR to group
```typescript
async function assignCR(
  groupId: string,
  newCrUserId: string,
  adminId: string
) {
  return prisma.$transaction(async (tx) => {
    // Demote current CR to MEMBER (if exists)
    const group = await tx.group.findUnique({ where: { id: groupId } });
    if (group?.cr_user_id) {
      await tx.groupMember.updateMany({
        where: { group_id: groupId, role: 'CR' },
        data: { role: 'MEMBER' },
      });
    }

    // Elevate new CR
    await tx.groupMember.update({
      where: {
        group_id_user_id: { group_id: groupId, user_id: newCrUserId },
      },
      data: { role: 'CR' },
    });

    // Update group's cr_user_id
    await tx.group.update({
      where: { id: groupId },
      data: { cr_user_id: newCrUserId },
    });

    // Send notification to new CR
    await tx.notification.create({
      data: {
        user_id: newCrUserId,
        type: 'SYSTEM',
        title: 'You are now a Class Representative',
        content: `You have been assigned as CR for your class.`,
        related_id: groupId,
        related_type: 'GROUP',
      },
    });
  });
}
```

---

## Updated NotificationType Enum

Find the existing `NotificationType` enum and add the new types:

```prisma
enum NotificationType {
  // Existing types (keep all of these)
  MEMBERSHIP_APPROVED
  MEMBERSHIP_REJECTED
  MEMBERSHIP_REQUEST
  NEW_MESSAGE
  POST_LIKE
  POST_COMMENT
  COMMENT_REPLY
  MENTION
  ANNOUNCEMENT
  SYSTEM

  // NEW types to add
  CR_ASSIGNED            // You were made a CR
  CALENDAR_EVENT_CREATED // New calendar event
  CLASS_CANCELLED        // Class cancelled (high priority)
  CLASS_RESCHEDULED      // Class rescheduled (high priority)
  GROUP_ANNOUNCEMENT     // CR posted an announcement
  EVENT_REMINDER         // 1-day or 1-hour reminder
}
```

---

**Document Status:** Final — Add to existing schema  
**Migration Name:** `add_groups_and_calendar`  
**Last Updated:** February 17, 2026
