# API Specification — Groups & Calendar Feature
# BroShaLege Platform — API Additions Only

**Version:** 1.0
**Date:** February 17, 2026
**Type:** ADDENDUM — Add to existing API, do NOT replace existing endpoints
**Base URL:** `https://api.broshalege.com/v1`

---

## New Endpoint Groups

| Group | Prefix | Description |
|-------|--------|-------------|
| Groups | `/groups` | Group management |
| Calendar | `/calendar` | Calendar events |
| Group Posts | `/groups/:id/posts` | Group feed |
| CR Lounge | `/cr-lounge` | Inter-CR messaging |

---

## Groups API

### GET /institutions/:institutionId/groups
Get all groups for an institution.

**Auth:** Required — must be a verified member of the institution

**Query Parameters:**
- `status`: `ACTIVE` | `ARCHIVED` (default: `ACTIVE`)
- `department`: Filter by department name

**Response:** `200 OK`
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "name": "Aerospace Engineering — Batch 6",
      "department": "Aerospace Engineering",
      "batch": "Batch 6",
      "status": "ACTIVE",
      "member_count": 28,
      "cr": {
        "id": "uuid",
        "full_name": "Ahmed Rahman",
        "profile_picture": "https://cdn.../pic.jpg"
      }
    }
  ]
}
```

---

### GET /groups/:groupId
Get group details.

**Auth:** Required — must be a member of this group, OR a CR of any group in the same institution, OR institution admin

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "name": "Aerospace Engineering — Batch 6",
    "department": "Aerospace Engineering",
    "batch": "Batch 6",
    "status": "ACTIVE",
    "institution": {
      "id": "uuid",
      "name": "Aviation and Aerospace University",
      "logo": "https://cdn.../logo.png"
    },
    "cr": {
      "id": "uuid",
      "full_name": "Ahmed Rahman",
      "profile_picture": "https://cdn.../pic.jpg"
    },
    "member_count": 28,
    "created_at": "2026-01-01T00:00:00Z"
  }
}
```

---

### GET /groups/:groupId/members
Get all members of a group.

**Auth:** Required — must be a member, CR, or admin

**Query Parameters:**
- `role`: Filter by `MEMBER` | `CR`
- `page`, `limit`

**Response:** `200 OK`
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "user": {
        "id": "uuid",
        "full_name": "Fatima Khan",
        "profile_picture": "https://cdn.../pic.jpg"
      },
      "role": "MEMBER",
      "joined_at": "2026-01-15T10:00:00Z"
    }
  ],
  "meta": { "total": 28, "page": 1, "limit": 50 }
}
```

---

### PATCH /groups/:groupId/assign-cr
Assign a student as CR of a group.

**Auth:** Required — Institution Admin only

**Request Body:**
```json
{
  "user_id": "uuid"
}
```

**Validation:**
- `user_id` must be a verified member of this group
- `user_id` must have status `STUDENT` (not alumni)

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "group_id": "uuid",
    "new_cr": {
      "id": "uuid",
      "full_name": "Ahmed Rahman"
    },
    "previous_cr": {
      "id": "uuid",
      "full_name": "Sara Hossain"
    },
    "message": "CR assigned. Ahmed Rahman has been notified."
  }
}
```

---

### PATCH /groups/:groupId/remove-cr
Remove CR assignment from a group (CR becomes regular member).

**Auth:** Required — Institution Admin only

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "group_id": "uuid",
    "message": "CR role removed."
  }
}
```

---

### PATCH /groups/:groupId/archive
Archive a group (end of batch cycle).

**Auth:** Required — Institution Admin only

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "group_id": "uuid",
    "status": "ARCHIVED",
    "message": "Group archived. Historical calendar and posts remain accessible read-only."
  }
}
```

---

## Calendar API

### GET /calendar
Get unified calendar events for the authenticated user.

This is the **main endpoint students use** — returns merged institution + their group events.

**Auth:** Required

**Query Parameters:**
- `institution_id`: Required — which institution's calendar to view
- `start_date`: ISO date (e.g., `2026-02-01`)
- `end_date`: ISO date (e.g., `2026-02-28`)
- `view`: `all_groups` — only for CRs and admins, fetches all groups' calendars

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "events": [
      {
        "id": "uuid",
        "title": "Eid Holiday",
        "description": "University closed for Eid-ul-Fitr",
        "event_type": "HOLIDAY",
        "source": "INSTITUTION",
        "start_datetime": "2026-03-30T00:00:00Z",
        "end_datetime": "2026-04-02T00:00:00Z",
        "is_all_day": true,
        "institution": {
          "id": "uuid",
          "name": "Aviation and Aerospace University"
        },
        "group": null
      },
      {
        "id": "uuid",
        "title": "Fluid Mechanics",
        "description": "Weekly class",
        "event_type": "CLASS_SCHEDULED",
        "source": "GROUP",
        "start_datetime": "2026-02-18T09:00:00Z",
        "end_datetime": "2026-02-18T10:30:00Z",
        "is_all_day": false,
        "room_number": "Room 204",
        "teacher_name": "Dr. Karim",
        "subject_name": "Fluid Mechanics",
        "institution": null,
        "group": {
          "id": "uuid",
          "name": "Aerospace Engineering — Batch 6"
        },
        "creator": {
          "id": "uuid",
          "full_name": "Ahmed Rahman"
        }
      }
    ],
    "meta": {
      "institution_event_count": 3,
      "group_event_count": 12,
      "total": 15,
      "user_group": {
        "id": "uuid",
        "name": "Aerospace Engineering — Batch 6",
        "cr": {
          "id": "uuid",
          "full_name": "Ahmed Rahman"
        }
      }
    }
  }
}
```

---

### POST /calendar/institution
Create an institution-wide calendar event.

**Auth:** Required — Institution Admin only

**Request Body:**
```json
{
  "institution_id": "uuid",
  "title": "Final Exam Week",
  "description": "All final examinations for Fall 2026",
  "event_type": "EXAM_PERIOD",
  "start_datetime": "2026-05-10T08:00:00Z",
  "end_datetime": "2026-05-17T18:00:00Z",
  "is_all_day": false,
  "is_recurring": false,
  "attachment_url": "https://cdn.../exam-schedule.pdf",
  "attachment_name": "Exam Schedule Fall 2026.pdf"
}
```

**Validation:**
- `event_type` must be one of: `HOLIDAY`, `EXAM_PERIOD`, `UNIVERSITY_EVENT`, `DEADLINE`, `NOTICE`
- `start_datetime` must be in the future
- `end_datetime` must be after `start_datetime` (if provided)

**Response:** `201 Created`
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "title": "Final Exam Week",
    "event_type": "EXAM_PERIOD",
    "source": "INSTITUTION",
    "start_datetime": "2026-05-10T08:00:00Z",
    "notification_sent": false,
    "created_at": "2026-02-17T10:00:00Z"
  }
}
```

> **Side Effect:** Push notification queued to all institution members.

---

### POST /calendar/group
Create a group calendar event (CR only).

**Auth:** Required — must be CR of the specified group

**Request Body:**
```json
{
  "group_id": "uuid",
  "title": "Thermodynamics",
  "description": "Mid-term exam coverage — chapters 1-5",
  "event_type": "CLASS_SCHEDULED",
  "start_datetime": "2026-02-19T09:00:00Z",
  "end_datetime": "2026-02-19T10:30:00Z",
  "is_all_day": false,
  "room_number": "Block C, Room 12",
  "teacher_name": "Prof. Hossain",
  "subject_name": "Thermodynamics",
  "is_recurring": true,
  "recurrence_rule": "FREQ=WEEKLY;BYDAY=WE",
  "recurrence_end": "2026-05-30T00:00:00Z"
}
```

**For CLASS_RESCHEDULED, include original event:**
```json
{
  "group_id": "uuid",
  "title": "Fluid Mechanics [RESCHEDULED]",
  "event_type": "CLASS_RESCHEDULED",
  "original_event_id": "uuid-of-original-event",
  "start_datetime": "2026-02-20T14:00:00Z",
  "end_datetime": "2026-02-20T15:30:00Z",
  "room_number": "Room 301",
  "teacher_name": "Dr. Karim",
  "subject_name": "Fluid Mechanics",
  "description": "Moved from Wednesday to Friday due to lab availability"
}
```

**For CUSTOM events (birthday, social, etc.):**
```json
{
  "group_id": "uuid",
  "title": "Rahat's Birthday 🎂",
  "event_type": "CUSTOM",
  "start_datetime": "2026-02-25T00:00:00Z",
  "is_all_day": true,
  "description": "Let's surprise him after the afternoon class!"
}
```

**Response:** `201 Created`
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "title": "Thermodynamics",
    "event_type": "CLASS_SCHEDULED",
    "source": "GROUP",
    "group": {
      "id": "uuid",
      "name": "Aerospace Engineering — Batch 6"
    },
    "notification_priority": "NORMAL",
    "created_at": "2026-02-17T10:00:00Z"
  }
}
```

> **Side Effect:**
> - `CLASS_CANCELLED` or `CLASS_RESCHEDULED` → HIGH priority push notification to all group members
> - All other types → NORMAL priority push notification

---

### PATCH /calendar/:eventId
Update a calendar event.

**Auth:**
- Institution event → Institution Admin only
- Group event → CR of that group only

**Request Body (partial update):**
```json
{
  "title": "Thermodynamics [UPDATED]",
  "start_datetime": "2026-02-19T10:00:00Z",
  "room_number": "Block A, Room 5"
}
```

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "title": "Thermodynamics [UPDATED]",
    "updated_at": "2026-02-17T11:00:00Z"
  }
}
```

> **Side Effect:** Push notification sent to all viewers with "Event Updated" message.

---

### DELETE /calendar/:eventId
Delete a calendar event.

**Auth:**
- Institution event → Institution Admin only
- Group event → CR of that group only

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "message": "Event deleted."
  }
}
```

---

### GET /calendar/:eventId
Get a single event's details.

**Auth:** Required — must have visibility access to the event

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "title": "Fluid Mechanics",
    "description": "Weekly class",
    "event_type": "CLASS_SCHEDULED",
    "source": "GROUP",
    "start_datetime": "2026-02-18T09:00:00Z",
    "end_datetime": "2026-02-18T10:30:00Z",
    "is_all_day": false,
    "is_recurring": true,
    "recurrence_rule": "FREQ=WEEKLY;BYDAY=TU",
    "recurrence_end": "2026-05-30T00:00:00Z",
    "room_number": "Room 204",
    "teacher_name": "Dr. Karim",
    "subject_name": "Fluid Mechanics",
    "attachment_url": null,
    "group": {
      "id": "uuid",
      "name": "Aerospace Engineering — Batch 6"
    },
    "creator": {
      "id": "uuid",
      "full_name": "Ahmed Rahman",
      "role": "CR"
    },
    "rescheduled_to": null,
    "original_event": null
  }
}
```

---

## Group Posts API

### GET /groups/:groupId/posts
Get posts in a group feed.

**Auth:** Required — must be a member, CR, or admin of this group

**Query Parameters:**
- `pinned_only`: `true` | `false`
- `page`, `limit`

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "pinned": [
      {
        "id": "uuid",
        "author": {
          "id": "uuid",
          "full_name": "Ahmed Rahman",
          "role": "CR"
        },
        "content": "📅 This week's schedule:\nMon: Thermodynamics 9am Room 12\nWed: Fluid Mech 2pm Room 204\nThu: Math 11am Lab",
        "is_announcement": true,
        "is_pinned": true,
        "pin_order": 1,
        "like_count": 12,
        "comment_count": 3,
        "created_at": "2026-02-17T08:00:00Z"
      }
    ],
    "posts": [
      {
        "id": "uuid",
        "author": {
          "id": "uuid",
          "full_name": "Fatima Khan",
          "role": "MEMBER"
        },
        "content": "Does anyone have last year's Thermo notes?",
        "is_announcement": false,
        "is_pinned": false,
        "like_count": 4,
        "comment_count": 7,
        "created_at": "2026-02-17T10:00:00Z"
      }
    ]
  },
  "meta": { "page": 1, "limit": 20, "total": 45 }
}
```

---

### POST /groups/:groupId/posts
Create a post in a group.

**Auth:** Required — must be a group member, CR, or admin

**Request Body:**
```json
{
  "content": "Room change: Tomorrow's Fluid Mechanics is in Lab 3, not Room 204.",
  "is_announcement": true,
  "attachments": []
}
```

**Validation:**
- `is_announcement: true` → Only CR or admin can set this
- Regular students can post with `is_announcement: false` only

**Response:** `201 Created`
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "content": "Room change: Tomorrow's Fluid Mechanics is in Lab 3, not Room 204.",
    "is_announcement": true,
    "created_at": "2026-02-17T10:00:00Z"
  }
}
```

> **Side Effect:** If `is_announcement: true`, push notification sent to all group members.

---

### PATCH /groups/:groupId/posts/:postId/pin
Pin a post. Unpin if already pinned.

**Auth:** Required — CR or admin of this group only

**Request Body:**
```json
{
  "pin_order": 1
}
```

**Validation:**
- `pin_order` must be 1, 2, or 3
- If `pin_order` slot is taken, the existing post in that slot is unpinned

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "post_id": "uuid",
    "is_pinned": true,
    "pin_order": 1
  }
}
```

---

### DELETE /groups/:groupId/posts/:postId/pin
Unpin a post.

**Auth:** Required — CR or admin only

**Response:** `200 OK`

---

### POST /groups/:groupId/posts/:postId/comments
Comment on a group post.

**Auth:** Required — must be a group member

**Request Body:**
```json
{
  "content": "Thanks for the update!"
}
```

**Response:** `201 Created`

---

## CR Lounge API

### GET /cr-lounge/:institutionId
Get CR lounge for an institution.

**Auth:** Required — must be an active CR in this institution

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "institution": {
      "id": "uuid",
      "name": "Aviation and Aerospace University"
    },
    "active_crs": [
      {
        "id": "uuid",
        "full_name": "Ahmed Rahman",
        "group_name": "Aerospace Engineering — Batch 6",
        "is_online": true
      },
      {
        "id": "uuid",
        "full_name": "Sara Hossain",
        "group_name": "Computer Science — Batch 6",
        "is_online": false
      }
    ]
  }
}
```

---

### GET /cr-lounge/:institutionId/messages
Get messages from CR lounge.

**Auth:** Required — active CR or admin of this institution

**Query Parameters:**
- `before`: cursor (message ID)
- `limit`: default 50

**Response:** `200 OK`
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "sender": {
        "id": "uuid",
        "full_name": "Ahmed Rahman",
        "group_name": "Aerospace Engineering — Batch 6"
      },
      "content": "Hey, is Room 204 free on Thursday afternoon? We need it for makeup class.",
      "created_at": "2026-02-17T09:30:00Z"
    }
  ],
  "meta": { "has_more": false }
}
```

---

### POST /cr-lounge/:institutionId/messages
Send a message to CR lounge.

**Auth:** Required — active CR in this institution

**Request Body:**
```json
{
  "content": "Room 204 is free Thursday 3-5pm, you can use it."
}
```

**Response:** `201 Created`

> **Side Effect:** Real-time delivery to all CRs connected to the lounge via WebSocket.

---

## WebSocket — New Events

Add these to the existing Socket.io server:

### calendar:event_created
**Server → Client:** New calendar event was created

```json
{
  "event": {
    "id": "uuid",
    "title": "Physics CANCELLED",
    "event_type": "CLASS_CANCELLED",
    "source": "GROUP",
    "start_datetime": "2026-02-18T11:00:00Z",
    "group_id": "uuid",
    "notification_priority": "HIGH"
  },
  "target": "GROUP",
  "group_id": "uuid"
}
```

### calendar:event_updated
**Server → Client:** Existing event was updated

```json
{
  "event_id": "uuid",
  "changes": {
    "start_datetime": "2026-02-18T14:00:00Z",
    "room_number": "Room 301"
  }
}
```

### group:announcement
**Server → Client:** CR posted an announcement

```json
{
  "post": {
    "id": "uuid",
    "content": "No class tomorrow — Sir is out of town.",
    "author": { "full_name": "Ahmed Rahman" },
    "group_id": "uuid"
  }
}
```

### cr_lounge:message
**Server → Client:** New message in CR lounge

```json
{
  "lounge_id": "uuid",
  "message": {
    "id": "uuid",
    "sender": {
      "full_name": "Ahmed Rahman",
      "group_name": "Aerospace Engineering — Batch 6"
    },
    "content": "Room 204 is free Thursday.",
    "created_at": "2026-02-17T09:35:00Z"
  }
}
```

---

## Authorization Rules Summary

| Endpoint | Student | CR (own group) | CR (other group) | Admin |
|----------|---------|----------------|------------------|-------|
| GET group details | ✅ (own) | ✅ | ✅ (read) | ✅ |
| GET group members | ✅ (own) | ✅ | ✅ | ✅ |
| Assign CR | ❌ | ❌ | ❌ | ✅ |
| GET unified calendar | ✅ | ✅ | ✅ | ✅ |
| GET all groups calendar | ❌ | ✅ | ✅ | ✅ |
| POST institution event | ❌ | ❌ | ❌ | ✅ |
| POST group event | ❌ | ✅ | ❌ | ❌ |
| POST group announcement | ❌ | ✅ | ❌ | ✅ |
| POST group regular post | ✅ (own) | ✅ | ❌ | ✅ |
| PIN post | ❌ | ✅ | ❌ | ✅ |
| CR Lounge access | ❌ | ✅ | ✅ | ✅ (view) |

---

**Document Status:** Final — Add to existing API  
**Last Updated:** February 17, 2026
