# Feature PRD: Groups & Calendar System
# BroShaLege Platform — Addendum to Main PRD

**Feature Version:** 1.0
**Date:** February 17, 2026
**Status:** Ready for Development
**Builds On:** Existing BroShaLege MVP

---

## 1. Overview

This document specifies two new interconnected features being added to the existing BroShaLege platform:

1. **Auto-Generated Groups** — Institution-scoped groups automatically created from the existing batch/department structure, with a Class Representative (CR) role.
2. **Centralized Calendar System** — A dual-layer calendar (institution-wide + group-level) where institution admins and CRs manage events visible to students in a unified view.

These features directly solve the fragmented communication problem described for Aviation and Aerospace University, where CRs currently use WhatsApp to coordinate class schedules.

---

## 2. Problem Being Solved

**Current pain points:**
- CRs schedule classes via WhatsApp, messages get buried
- Students miss class reschedules or cancellations
- No central place for institution holidays + class schedules together
- CRs from different departments can't easily coordinate
- Institution admin has no visibility into what CRs are scheduling

**After this feature:**
- CRs manage all class events inside BroShaLege
- Students get instant push notifications on changes
- Everyone sees institution + their class schedule in one unified calendar
- CRs across batches can see each other's schedules
- Admin has full oversight

---

## 3. User Roles Involved

| Role | Existing? | Changes |
|------|-----------|---------|
| Institution Admin | ✅ | Can now assign CR, create institution calendar events, see all group calendars |
| Student | ✅ | Sees unified calendar (institution + their group). No new write access |
| CR (Class Representative) | 🆕 NEW | Elevated student. Can create group calendar events, post group announcements, pin messages |

### CR Role Definition
- CR is **still a student** — they remain a member of their group
- They are **assigned by institution admin**, not self-assigned
- They have elevated permissions **only within their assigned group**
- A student can be CR of only one group at a time
- If CR graduates or leaves, admin can reassign

---

## 4. Feature 1: Auto-Generated Groups

### 4.1 How Groups Are Created

Groups are **never created manually**. They are auto-generated from two triggers:

**Trigger A — When institution defines structure:**
When institution admin saves their department/batch structure (e.g., adds "Aerospace Engineering" department + "Batch 6"), the system immediately creates a group: `Aerospace Engineering — Batch 6`.

**Trigger B — When first student with that combination is verified:**
If a student is verified with `department: "Aerospace Engineering"` + `batch: "Batch 6"`, and no group exists yet for that combination, the system auto-creates it and adds the student.

**Auto-naming convention:**
```
{Department Name} — {Batch}
Example: "Aerospace Engineering — Batch 6"
Example: "Computer Science — Fall 2026"
```

### 4.2 Group Membership

- When a student's membership is verified with a `department` + `batch`, they are **automatically added** to the corresponding group
- If the group doesn't exist yet, it is created first
- When a student's membership is revoked or they become alumni, they are **automatically removed** from the active group (alumni keep read-only access to the calendar)
- One student belongs to **one group per institution**

### 4.3 CR Assignment

**Who can assign:** Institution Admin only

**How:**
1. Admin opens group settings
2. Searches for a verified student within that group
3. Assigns them as CR
4. The student's role in the group changes from `MEMBER` to `CR`
5. Student receives notification: *"You have been assigned as Class Representative for Aerospace Engineering — Batch 6"*

**Rules:**
- Only one CR per group at a time
- Assigning a new CR automatically demotes the previous CR to MEMBER
- CR must be a current verified member of that group (not alumni)

### 4.4 What a Group Contains

```
Group: Aerospace Engineering — Batch 6
├── Metadata: name, institution, department, batch
├── Members: ~30 students (auto-synced from memberships)
├── CR: one assigned student
├── Group Calendar (CR-managed)
├── Group Feed (announcements + discussion)
└── Status: ACTIVE / ARCHIVED
```

Groups are **archived** (not deleted) when a batch graduates. Archived groups become read-only. Their calendars remain accessible as history.

---

## 5. Feature 2: Calendar System

### 5.1 Calendar Architecture

There are two types of calendars. Students always see them **merged into one view**:

```
INSTITUTION CALENDAR          GROUP CALENDAR
(Admin-managed)               (CR-managed)
     │                              │
     └──────────┬───────────────────┘
                ▼
       STUDENT'S UNIFIED VIEW
       (filtered to their group)
```

### 5.2 Institution Calendar

**Who manages it:** Institution Admin

**Visibility:** All verified members of the institution (all students, all CRs, all admins, alumni)

**Event types allowed:**
- `HOLIDAY` — University holiday, campus closed
- `EXAM_PERIOD` — Exam week or specific exam dates
- `UNIVERSITY_EVENT` — Convocation, freshers' welcome, sports day
- `DEADLINE` — University-wide submission deadline
- `NOTICE` — Important institutional notice with a date

**Features:**
- Admin can create, edit, delete events
- Events can be all-day or have specific start/end times
- Events can be recurring (e.g., every Friday is a short day)
- Admin can attach a file/notice PDF to an event
- Push notification sent to all institution members on creation

### 5.3 Group Calendar

**Who manages it:** CR of that group

**Visibility rules (strictly enforced):**

| Viewer | Can See? | Can Edit? |
|--------|----------|-----------|
| Students in this group | ✅ Read only | ❌ |
| CR of this group | ✅ Full access | ✅ |
| CRs of other groups (same institution) | ✅ Read only | ❌ |
| Institution Admin | ✅ Read only | ❌ |
| Students from other groups | ❌ | ❌ |
| Alumni of this group | ✅ Read only (historical) | ❌ |

**Event types CR can create:**

| Type | Description | Example |
|------|-------------|---------|
| `CLASS_SCHEDULED` | Regular or newly scheduled class | "Fluid Mechanics, Room 204, 9am" |
| `CLASS_RESCHEDULED` | Class moved to a new time/place | "Math moved from Sun 9am → Tue 11am" |
| `CLASS_CANCELLED` | Class cancelled | "Physics cancelled — Sir is unwell" |
| `ASSIGNMENT_DUE` | Assignment/project deadline | "Thermodynamics report due" |
| `EXAM` | Class test or viva | "Mid-term: Fluid Mechanics" |
| `CUSTOM` | Any personal/social event | "Rahat's birthday 🎂", "Batch iftar party" |

**Custom events rationale:** Allowing birthday/social events makes the app feel personal and builds engagement beyond academics. This differentiates BroShaLege from cold institutional tools.

### 5.4 Student's Unified Calendar View

When a student opens the calendar:
- They see **all institution events** (holidays, exams, university events)
- They see **their group's events** (class schedule, cancellations, deadlines, custom)
- They **do not see** other groups' events
- Events are visually distinguished by source:
  - 🏛️ Institution events: purple/secondary color
  - 📚 Group/CR events: copper/primary color
  - 🎉 Custom events: green

### 5.5 CR Cross-View

CRs get a special **"All Groups"** toggle in the calendar that reveals:
- All group calendars within the same institution
- Read-only access
- Useful for: avoiding scheduling conflicts, coordinating shared rooms, inter-batch coordination

This is the key feature enabling internal CR communication about scheduling.

### 5.6 Notifications

**Immediate push notification sent when:**

| Event | Who gets notified |
|-------|------------------|
| Institution creates calendar event | All institution members |
| CR creates any event | All students in that group |
| CR cancels a class | All students in that group (URGENT priority) |
| CR reschedules a class | All students in that group (URGENT priority) |
| CR assigns deadline | All students in that group |
| 1 day before any event | Relevant viewers (reminder) |
| 1 hour before a class | Relevant viewers (reminder) |

**Notification priority:**
- `CLASS_CANCELLED` and `CLASS_RESCHEDULED` → HIGH priority (sound + banner even on silent mode)
- All others → NORMAL priority

---

## 6. Group Feed

Each group has a **group feed** separate from the institution-wide feed.

### 6.1 Who Can Post

| Role | Can Post | Can Pin | Can Delete |
|------|----------|---------|------------|
| Institution Admin | ✅ | ✅ | ✅ (any post) |
| CR | ✅ | ✅ | ✅ (own posts only) |
| Student (group member) | ✅ | ❌ | ✅ (own posts only) |

### 6.2 Pinned Posts
- CR can pin up to **3 posts** at a time in their group feed
- Pinned posts always appear at top
- Useful for: current week's schedule, important instructions, exam syllabus link

### 6.3 CR Announcements
- CR has a special **"Post as Announcement"** option
- Announcement posts have a distinct visual style (highlighted banner)
- Push notification sent to all group members when CR posts an announcement
- Regular student posts do NOT trigger push notifications (to avoid noise)

---

## 7. CR Inter-Communication Channel

A **CR Lounge** is created automatically per institution — a private space where all current CRs of that institution can communicate.

**Access:** Only users with CR role in any group within the institution

**Features:**
- Group chat (same as regular group chat)
- Can share class schedules
- Can coordinate room bookings
- Admin can view (but it is primarily a CR space)

This replaces the WhatsApp groups CRs currently use for inter-department coordination.

---

## 8. Acceptance Criteria

### Groups
- [ ] Group auto-created when institution adds a department+batch combination
- [ ] Group auto-created when first student verified with that department+batch
- [ ] Student auto-added to group on membership verification
- [ ] Student auto-removed from group on membership revocation
- [ ] Admin can search within group and assign CR
- [ ] Previous CR automatically demoted when new CR assigned
- [ ] CR receives notification on assignment
- [ ] Groups archived when batch graduates (admin-triggered)

### Institution Calendar
- [ ] Admin can create/edit/delete events of all specified types
- [ ] Events visible to all institution members
- [ ] Push notification sent on event creation
- [ ] Events visible in student's unified calendar view
- [ ] File attachment supported on events

### Group Calendar
- [ ] CR can create all 6 event types
- [ ] Students in group can see group events in unified calendar
- [ ] Students cannot see other groups' events
- [ ] CRs can toggle to view all groups' calendars (read only)
- [ ] Admin can view all calendars
- [ ] Cancellation and reschedule events trigger HIGH priority notification
- [ ] 1-day and 1-hour reminders sent automatically

### Group Feed
- [ ] CR can post announcements with push notification to group
- [ ] CR can pin up to 3 posts
- [ ] Students can post to group (no push notification)
- [ ] Pinned posts always appear at top

### CR Lounge
- [ ] Auto-created per institution
- [ ] Only CRs of that institution can access
- [ ] Admin can view

---

## 9. Out of Scope (for this feature)

- Students requesting to be CR (admin-only assignment)
- Multiple CRs per group (only one active CR at a time)
- Students creating calendar events (CR and admin only)
- Cross-institution calendar sharing
- External calendar sync (Google Calendar, iCal export — Phase 2)
- Public calendar view (institution's calendar is not publicly accessible)

---

## 10. Future Considerations

- **iCal/Google Calendar export** — Students export their unified calendar to Google Calendar
- **Recurring class templates** — CR sets up a semester's recurring schedule in one action
- **Room booking integration** — Calendar events linked to physical room reservations
- **Substitution notices** — CR marks a class as "substitute teacher" with teacher's name
- **Attendance tracking** — CR marks attendance directly from the class event

---

**Document Status:** Final — Ready for Claude Code  
**Last Updated:** February 17, 2026
