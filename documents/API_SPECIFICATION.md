# API Specification
# BroShaLege Platform

**Version:** 1.0  
**Base URL:** `https://api.broshalege.com/v1`  
**Protocol:** HTTPS  
**Authentication:** JWT Bearer Token

---

## API Overview

### Base Response Format

**Success Response:**
```json
{
  "success": true,
  "data": { ... },
  "meta": {
    "page": 1,
    "limit": 20,
    "total": 100
  }
}
```

**Error Response:**
```json
{
  "success": false,
  "error": {
    "code": "ERROR_CODE",
    "message": "Human readable error message",
    "details": { ... }
  }
}
```

### Standard Error Codes

| Code | HTTP Status | Description |
|------|-------------|-------------|
| `INVALID_INPUT` | 400 | Request validation failed |
| `UNAUTHORIZED` | 401 | Missing or invalid authentication |
| `FORBIDDEN` | 403 | Insufficient permissions |
| `NOT_FOUND` | 404 | Resource not found |
| `CONFLICT` | 409 | Resource already exists |
| `RATE_LIMIT_EXCEEDED` | 429 | Too many requests |
| `INTERNAL_ERROR` | 500 | Server error |

---

## Authentication Endpoints

### POST /auth/register
Register a new user account.

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "SecurePass123!",
  "full_name": "John Doe",
  "account_type": "STUDENT"
}
```

**Response:** `201 Created`
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "uuid",
      "email": "user@example.com",
      "full_name": "John Doe",
      "account_type": "STUDENT"
    },
    "message": "Verification email sent"
  }
}
```

---

### POST /auth/verify-email
Verify email with token from email.

**Request Body:**
```json
{
  "token": "email-verification-token"
}
```

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "message": "Email verified successfully"
  }
}
```

---

### POST /auth/login
Authenticate user and receive tokens.

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "SecurePass123!"
}
```

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "uuid",
      "email": "user@example.com",
      "full_name": "John Doe",
      "profile_picture": "https://cdn.../profile.jpg"
    },
    "access_token": "eyJhbGciOiJIUzI1NiIs...",
    "refresh_token": "eyJhbGciOiJIUzI1NiIs...",
    "expires_in": 900
  }
}
```

---

### POST /auth/refresh
Refresh access token using refresh token.

**Request Body:**
```json
{
  "refresh_token": "eyJhbGciOiJIUzI1NiIs..."
}
```

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "access_token": "eyJhbGciOiJIUzI1NiIs...",
    "expires_in": 900
  }
}
```

---

### POST /auth/logout
Invalidate refresh token.

**Headers:**
```
Authorization: Bearer <access_token>
```

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "message": "Logged out successfully"
  }
}
```

---

## User Endpoints

### GET /users/me
Get authenticated user's profile.

**Headers:**
```
Authorization: Bearer <access_token>
```

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "email": "user@example.com",
    "full_name": "John Doe",
    "profile_picture": "https://cdn.../profile.jpg",
    "bio": "Software engineer passionate about...",
    "location": "Dhaka, Bangladesh",
    "account_type": "STUDENT",
    "created_at": "2026-02-10T10:00:00Z"
  }
}
```

---

### PATCH /users/me
Update authenticated user's profile.

**Headers:**
```
Authorization: Bearer <access_token>
```

**Request Body:**
```json
{
  "full_name": "John Smith",
  "bio": "Updated bio",
  "location": "New York, USA",
  "phone_number": "+1234567890"
}
```

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "full_name": "John Smith",
    "bio": "Updated bio",
    "updated_at": "2026-02-10T11:00:00Z"
  }
}
```

---

### GET /users/:userId
Get public user profile.

**Headers:**
```
Authorization: Bearer <access_token>
```

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "full_name": "Jane Doe",
    "profile_picture": "https://cdn.../profile.jpg",
    "bio": "Computer science student...",
    "institutions": [
      {
        "id": "uuid",
        "name": "Test University",
        "logo": "https://cdn.../logo.png",
        "role": "STUDENT",
        "batch": "Fall 2026"
      }
    ],
    "work_experiences": [
      {
        "id": "uuid",
        "company": "Tech Corp",
        "position": "Software Engineer",
        "employment_type": "FULL_TIME",
        "start_date": "2025-06-01",
        "is_current": true
      }
    ]
  }
}
```

---

## Institution Endpoints

### POST /institutions
Create a new institution (admin only).

**Headers:**
```
Authorization: Bearer <access_token>
```

**Request Body:**
```json
{
  "name": "Test University",
  "type": "UNIVERSITY",
  "country": "Bangladesh",
  "city": "Dhaka",
  "contact_email": "info@testuni.edu",
  "website": "https://testuni.edu",
  "description": "Leading university in...",
  "structure": {
    "faculties": [
      {
        "name": "Engineering",
        "departments": ["Computer Science", "Electrical Engineering"]
      }
    ]
  }
}
```

**Response:** `201 Created`
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "name": "Test University",
    "slug": "test-university",
    "type": "UNIVERSITY",
    "admin_id": "uuid",
    "is_verified": false,
    "created_at": "2026-02-10T10:00:00Z"
  }
}
```

---

### GET /institutions/:institutionId
Get institution details.

**Headers:**
```
Authorization: Bearer <access_token>
```

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "name": "Test University",
    "slug": "test-university",
    "type": "UNIVERSITY",
    "logo": "https://cdn.../logo.png",
    "description": "Leading university...",
    "country": "Bangladesh",
    "city": "Dhaka",
    "website": "https://testuni.edu",
    "is_verified": true,
    "member_count": 5432,
    "alumni_count": 1200,
    "structure": { ... },
    "created_at": "2026-01-01T00:00:00Z"
  }
}
```

---

### GET /institutions
Search institutions.

**Query Parameters:**
- `q`: Search query (string)
- `type`: Institution type (SCHOOL|COLLEGE|UNIVERSITY)
- `page`: Page number (default: 1)
- `limit`: Items per page (default: 20, max: 50)

**Example:**
```
GET /institutions?q=university&type=UNIVERSITY&page=1&limit=20
```

**Response:** `200 OK`
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "name": "Test University",
      "slug": "test-university",
      "type": "UNIVERSITY",
      "logo": "https://cdn.../logo.png",
      "city": "Dhaka",
      "country": "Bangladesh",
      "member_count": 5432
    }
  ],
  "meta": {
    "page": 1,
    "limit": 20,
    "total": 156,
    "totalPages": 8
  }
}
```

---

## Membership Endpoints

### POST /memberships
Request to join an institution.

**Headers:**
```
Authorization: Bearer <access_token>
```

**Request Body:**
```json
{
  "institution_id": "uuid",
  "role": "STUDENT",
  "batch": "Fall 2026",
  "department": "Computer Science",
  "program": "Bachelor of Science",
  "student_id": "25014025",
  "enrollment_year": 2026,
  "graduation_year": 2030
}
```

**Response:** `201 Created`
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "user_id": "uuid",
    "institution_id": "uuid",
    "status": "PENDING",
    "requested_at": "2026-02-10T10:00:00Z"
  }
}
```

---

### GET /memberships
Get user's institution memberships.

**Headers:**
```
Authorization: Bearer <access_token>
```

**Query Parameters:**
- `status`: Filter by status (PENDING|VERIFIED|REJECTED|ALUMNI)

**Response:** `200 OK`
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "institution": {
        "id": "uuid",
        "name": "Test University",
        "logo": "https://cdn.../logo.png"
      },
      "status": "VERIFIED",
      "role": "STUDENT",
      "batch": "Fall 2026",
      "department": "Computer Science",
      "verified_at": "2026-02-10T12:00:00Z"
    }
  ]
}
```

---

### GET /institutions/:institutionId/memberships
Get institution's membership requests (admin only).

**Headers:**
```
Authorization: Bearer <access_token>
```

**Query Parameters:**
- `status`: Filter by status (default: PENDING)
- `batch`: Filter by batch
- `department`: Filter by department
- `page`: Page number
- `limit`: Items per page

**Response:** `200 OK`
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "user": {
        "id": "uuid",
        "full_name": "John Doe",
        "profile_picture": "https://cdn.../profile.jpg",
        "email": "john@example.com"
      },
      "status": "PENDING",
      "batch": "Fall 2026",
      "department": "Computer Science",
      "student_id": "25014025",
      "requested_at": "2026-02-10T10:00:00Z"
    }
  ],
  "meta": {
    "page": 1,
    "limit": 25,
    "total": 45
  }
}
```

---

### PATCH /memberships/:membershipId
Approve or reject membership (admin only).

**Headers:**
```
Authorization: Bearer <access_token>
```

**Request Body:**
```json
{
  "action": "APPROVE",  // or "REJECT"
  "rejection_reason": "Invalid student ID"  // required if REJECT
}
```

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "status": "VERIFIED",
    "verified_at": "2026-02-10T12:00:00Z"
  }
}
```

---

## Post Endpoints

### POST /posts
Create a new post.

**Headers:**
```
Authorization: Bearer <access_token>
```

**Request Body:**
```json
{
  "content": "Excited to share my first post!",
  "institution_id": "uuid",
  "visibility": "INSTITUTION",
  "attachments": [
    "https://cdn.../image1.jpg",
    "https://cdn.../image2.jpg"
  ],
  "poll": {
    "question": "What's your favorite programming language?",
    "options": ["JavaScript", "Python", "Java", "C++"],
    "ends_at": "2026-02-17T23:59:59Z"
  }
}
```

**Response:** `201 Created`
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "author": {
      "id": "uuid",
      "full_name": "John Doe",
      "profile_picture": "https://cdn.../profile.jpg"
    },
    "content": "Excited to share my first post!",
    "attachments": [ ... ],
    "visibility": "INSTITUTION",
    "like_count": 0,
    "comment_count": 0,
    "created_at": "2026-02-10T10:00:00Z"
  }
}
```

---

### GET /posts
Get feed posts.

**Headers:**
```
Authorization: Bearer <access_token>
```

**Query Parameters:**
- `institution_id`: Filter by institution
- `author_id`: Filter by author
- `page`: Page number
- `limit`: Items per page (default: 20)
- `sort`: Sort by (latest|popular)

**Response:** `200 OK`
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "author": {
        "id": "uuid",
        "full_name": "Jane Doe",
        "profile_picture": "https://cdn.../profile.jpg"
      },
      "institution": {
        "id": "uuid",
        "name": "Test University",
        "logo": "https://cdn.../logo.png"
      },
      "content": "Check out this amazing project!",
      "attachments": [ ... ],
      "like_count": 42,
      "comment_count": 15,
      "is_liked": false,
      "is_pinned": false,
      "created_at": "2026-02-10T09:00:00Z"
    }
  ],
  "meta": {
    "page": 1,
    "limit": 20,
    "total": 234
  }
}
```

---

### POST /posts/:postId/like
Like a post.

**Headers:**
```
Authorization: Bearer <access_token>
```

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "post_id": "uuid",
    "is_liked": true,
    "like_count": 43
  }
}
```

---

### DELETE /posts/:postId/like
Unlike a post.

**Headers:**
```
Authorization: Bearer <access_token>
```

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "post_id": "uuid",
    "is_liked": false,
    "like_count": 42
  }
}
```

---

### POST /posts/:postId/comments
Add a comment to a post.

**Headers:**
```
Authorization: Bearer <access_token>
```

**Request Body:**
```json
{
  "content": "Great post! Thanks for sharing."
}
```

**Response:** `201 Created`
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "user": {
      "id": "uuid",
      "full_name": "John Doe",
      "profile_picture": "https://cdn.../profile.jpg"
    },
    "content": "Great post! Thanks for sharing.",
    "like_count": 0,
    "created_at": "2026-02-10T10:30:00Z"
  }
}
```

---

### GET /posts/:postId/comments
Get post comments.

**Headers:**
```
Authorization: Bearer <access_token>
```

**Query Parameters:**
- `page`: Page number
- `limit`: Items per page (default: 20)

**Response:** `200 OK`
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "user": {
        "id": "uuid",
        "full_name": "Alice Smith",
        "profile_picture": "https://cdn.../profile.jpg"
      },
      "content": "Awesome work!",
      "like_count": 5,
      "is_liked": false,
      "created_at": "2026-02-10T10:15:00Z"
    }
  ],
  "meta": {
    "page": 1,
    "limit": 20,
    "total": 15
  }
}
```

---

## Messaging Endpoints

### GET /conversations
Get user's conversations.

**Headers:**
```
Authorization: Bearer <access_token>
```

**Response:** `200 OK`
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "participant": {
        "id": "uuid",
        "full_name": "Alice Johnson",
        "profile_picture": "https://cdn.../profile.jpg",
        "is_online": true
      },
      "last_message": {
        "content": "See you tomorrow!",
        "created_at": "2026-02-10T09:45:00Z",
        "is_read": true
      },
      "unread_count": 0,
      "last_message_at": "2026-02-10T09:45:00Z"
    }
  ]
}
```

---

### POST /conversations
Create or get existing conversation.

**Headers:**
```
Authorization: Bearer <access_token>
```

**Request Body:**
```json
{
  "participant_id": "uuid"
}
```

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "participant": {
      "id": "uuid",
      "full_name": "Bob Wilson",
      "profile_picture": "https://cdn.../profile.jpg"
    },
    "created_at": "2026-02-10T10:00:00Z"
  }
}
```

---

### GET /conversations/:conversationId/messages
Get conversation messages.

**Headers:**
```
Authorization: Bearer <access_token>
```

**Query Parameters:**
- `before`: Cursor for pagination (message ID)
- `limit`: Items per page (default: 50, max: 100)

**Response:** `200 OK`
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "sender": {
        "id": "uuid",
        "full_name": "Alice Johnson",
        "profile_picture": "https://cdn.../profile.jpg"
      },
      "content": "Hey! How's it going?",
      "attachments": [],
      "is_read": true,
      "created_at": "2026-02-10T09:00:00Z"
    },
    {
      "id": "uuid2",
      "sender": {
        "id": "current_user_uuid",
        "full_name": "You"
      },
      "content": "Great! Working on a project.",
      "is_read": true,
      "created_at": "2026-02-10T09:05:00Z"
    }
  ],
  "meta": {
    "has_more": true,
    "next_cursor": "uuid_of_oldest_message"
  }
}
```

---

### POST /conversations/:conversationId/messages
Send a message.

**Headers:**
```
Authorization: Bearer <access_token>
```

**Request Body:**
```json
{
  "content": "Looking forward to it!",
  "attachments": [
    "https://cdn.../file.pdf"
  ]
}
```

**Response:** `201 Created`
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "sender_id": "uuid",
    "content": "Looking forward to it!",
    "attachments": [ ... ],
    "is_read": false,
    "created_at": "2026-02-10T10:00:00Z"
  }
}
```

---

## File Upload Endpoints

### POST /files/upload-url
Get presigned URL for direct upload to S3.

**Headers:**
```
Authorization: Bearer <access_token>
```

**Request Body:**
```json
{
  "file_name": "profile.jpg",
  "file_type": "image/jpeg",
  "file_size": 2048576,
  "upload_context": "profile_picture"
}
```

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "file_id": "uuid",
    "upload_url": "https://s3.../presigned-url",
    "public_url": "https://cdn.broshalege.com/files/uuid.jpg",
    "expires_in": 300
  }
}
```

---

### POST /files/confirm-upload
Confirm successful file upload.

**Headers:**
```
Authorization: Bearer <access_token>
```

**Request Body:**
```json
{
  "file_id": "uuid"
}
```

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "file_id": "uuid",
    "status": "UPLOADED",
    "public_url": "https://cdn.broshalege.com/files/uuid.jpg"
  }
}
```

---

## Notification Endpoints

### GET /notifications
Get user notifications.

**Headers:**
```
Authorization: Bearer <access_token>
```

**Query Parameters:**
- `is_read`: Filter by read status (true|false)
- `type`: Filter by notification type
- `page`: Page number
- `limit`: Items per page (default: 20)

**Response:** `200 OK`
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "type": "MEMBERSHIP_APPROVED",
      "title": "Membership Approved",
      "content": "Your request to join Test University has been approved.",
      "related_id": "institution_uuid",
      "related_type": "INSTITUTION",
      "is_read": false,
      "created_at": "2026-02-10T10:00:00Z"
    }
  ],
  "meta": {
    "unread_count": 5,
    "page": 1,
    "limit": 20,
    "total": 45
  }
}
```

---

### PATCH /notifications/:notificationId/read
Mark notification as read.

**Headers:**
```
Authorization: Bearer <access_token>
```

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "is_read": true,
    "read_at": "2026-02-10T10:30:00Z"
  }
}
```

---

### POST /notifications/mark-all-read
Mark all notifications as read.

**Headers:**
```
Authorization: Bearer <access_token>
```

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "marked_count": 12
  }
}
```

---

## WebSocket Events

### Connection
```javascript
// Client connects with JWT token
const socket = io('wss://api.broshalege.com', {
  auth: {
    token: 'jwt_access_token'
  }
});

// Server authenticates and assigns to rooms
socket.on('connect', () => {
  console.log('Connected to server');
});
```

### Events

#### message:new
**Server → Client:** New message received

```json
{
  "conversation_id": "uuid",
  "message": {
    "id": "uuid",
    "sender": {
      "id": "uuid",
      "full_name": "Alice Johnson"
    },
    "content": "Hey there!",
    "created_at": "2026-02-10T10:00:00Z"
  }
}
```

#### message:read
**Client → Server:** Mark message as read

```json
{
  "message_id": "uuid"
}
```

#### typing:start
**Client → Server:** User started typing

```json
{
  "conversation_id": "uuid"
}
```

#### typing:end
**Client → Server:** User stopped typing

```json
{
  "conversation_id": "uuid"
}
```

#### notification:new
**Server → Client:** New notification

```json
{
  "id": "uuid",
  "type": "POST_LIKE",
  "title": "New Like",
  "content": "Alice liked your post",
  "created_at": "2026-02-10T10:00:00Z"
}
```

#### presence:online
**Server → Client:** User came online

```json
{
  "user_id": "uuid"
}
```

#### presence:offline
**Server → Client:** User went offline

```json
{
  "user_id": "uuid"
}
```

---

## Rate Limiting

### Limits per Endpoint Group

| Endpoint Group | Rate Limit |
|----------------|------------|
| Authentication | 5 requests/minute per IP |
| User Profile | 60 requests/minute |
| Posts/Feed | 100 requests/minute |
| Messaging | 200 requests/minute |
| File Upload | 10 uploads/minute |
| Search | 30 requests/minute |

### Rate Limit Headers

```
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 87
X-RateLimit-Reset: 1709218920
```

---

## Testing

### Postman Collection
Available at: `/docs/api/BroShaLege.postman_collection.json`

### Test Environment Variables
```
BASE_URL=http://localhost:3000/v1
ACCESS_TOKEN={{access_token}}
TEST_USER_ID={{user_id}}
TEST_INSTITUTION_ID={{institution_id}}
```

---

**Document Status:** Final  
**Last Updated:** February 10, 2026
