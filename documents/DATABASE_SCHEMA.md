# Database Schema Documentation
# BroShaLege Platform

**Version:** 1.0  
**Date:** February 10, 2026  
**Database:** PostgreSQL 16  
**ORM:** Prisma 5.x

---

## Complete Prisma Schema

```prisma
// schema.prisma

generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

// ============================================
// USERS & AUTHENTICATION
// ============================================

model User {
  id                String   @id @default(uuid())
  email             String   @unique
  password_hash     String
  full_name         String
  profile_picture   String?
  bio               String?  @db.Text
  phone_number      String?
  date_of_birth     DateTime?
  location          String?
  is_email_verified Boolean  @default(false)
  email_verified_at DateTime?
  account_type      AccountType
  is_active         Boolean  @default(true)
  last_login_at     DateTime?
  failed_login_attempts Int   @default(0)
  locked_until      DateTime?
  created_at        DateTime @default(now())
  updated_at        DateTime @updatedAt

  // Relations
  memberships           InstitutionMembership[]
  posts_authored        Post[]                  @relation("PostAuthor")
  comments              Comment[]
  likes                 Like[]
  messages_sent         Message[]               @relation("MessageSender")
  messages_received     Message[]               @relation("MessageReceiver")
  conversations_1       Conversation[]          @relation("Participant1")
  conversations_2       Conversation[]          @relation("Participant2")
  notifications         Notification[]
  work_experiences      WorkExperience[]
  admin_of_institutions Institution[]           @relation("InstitutionAdmin")
  blocked_users         UserBlock[]             @relation("Blocker")
  blocked_by_users      UserBlock[]             @relation("Blocked")
  refresh_tokens        RefreshToken[]
  
  @@index([email])
  @@index([created_at])
  @@map("users")
}

enum AccountType {
  STUDENT
  INSTITUTION
  ADMIN
}

model RefreshToken {
  id            String   @id @default(uuid())
  user_id       String
  token_hash    String   @unique
  expires_at    DateTime
  created_at    DateTime @default(now())
  
  user User @relation(fields: [user_id], references: [id], onDelete: Cascade)
  
  @@index([user_id])
  @@index([token_hash])
  @@map("refresh_tokens")
}

model EmailVerification {
  id         String   @id @default(uuid())
  email      String   @unique
  token      String   @unique
  expires_at DateTime
  created_at DateTime @default(now())
  
  @@index([email])
  @@index([token])
  @@map("email_verifications")
}

model PasswordReset {
  id         String   @id @default(uuid())
  user_id    String
  token      String   @unique
  expires_at DateTime
  used_at    DateTime?
  created_at DateTime @default(now())
  
  @@index([user_id])
  @@index([token])
  @@map("password_resets")
}

// ============================================
// INSTITUTIONS
// ============================================

model Institution {
  id            String          @id @default(uuid())
  name          String
  slug          String          @unique
  type          InstitutionType
  logo          String?
  description   String?         @db.Text
  website       String?
  country       String
  city          String
  contact_email String
  is_verified   Boolean         @default(false)
  admin_id      String
  structure     Json?           // Flexible JSON for hierarchy
  created_at    DateTime        @default(now())
  updated_at    DateTime        @updatedAt
  
  // Relations
  admin       User                    @relation("InstitutionAdmin", fields: [admin_id], references: [id], onDelete: Restrict)
  memberships InstitutionMembership[]
  posts       Post[]
  categories  InstitutionCategory[]
  
  @@index([slug])
  @@index([admin_id])
  @@index([name])
  @@map("institutions")
}

enum InstitutionType {
  SCHOOL
  COLLEGE
  UNIVERSITY
  OTHER
}

model InstitutionCategory {
  id             String   @id @default(uuid())
  institution_id String
  name           String   // e.g., "Fall 2026 CS Students", "Dean's List 2025"
  description    String?  @db.Text
  created_at     DateTime @default(now())
  
  institution Institution @relation(fields: [institution_id], references: [id], onDelete: Cascade)
  members     CategoryMember[]
  
  @@index([institution_id])
  @@map("institution_categories")
}

model CategoryMember {
  id          String   @id @default(uuid())
  category_id String
  user_id     String
  added_at    DateTime @default(now())
  
  category InstitutionCategory @relation(fields: [category_id], references: [id], onDelete: Cascade)
  
  @@unique([category_id, user_id])
  @@index([category_id])
  @@index([user_id])
  @@map("category_members")
}

// ============================================
// MEMBERSHIPS
// ============================================

model InstitutionMembership {
  id                String           @id @default(uuid())
  user_id           String
  institution_id    String
  status            MembershipStatus @default(PENDING)
  role              MembershipRole   @default(STUDENT)
  batch             String?          // e.g., "Fall 2026"
  department        String?
  program           String?
  student_id        String?
  enrollment_year   Int?
  graduation_year   Int?
  rejection_reason  String?
  verified_at       DateTime?
  verified_by       String?
  requested_at      DateTime         @default(now())
  updated_at        DateTime         @updatedAt
  
  // Relations
  user        User        @relation(fields: [user_id], references: [id], onDelete: Cascade)
  institution Institution @relation(fields: [institution_id], references: [id], onDelete: Cascade)
  
  @@unique([user_id, institution_id])
  @@index([user_id])
  @@index([institution_id])
  @@index([institution_id, status])
  @@index([institution_id, batch])
  @@map("institution_memberships")
}

enum MembershipStatus {
  PENDING
  VERIFIED
  REJECTED
  ALUMNI
  REVOKED
}

enum MembershipRole {
  STUDENT
  ALUMNI
  FACULTY
  STAFF
  ADMIN
}

// ============================================
// POSTS & FEED
// ============================================

model Post {
  id             String       @id @default(uuid())
  author_id      String
  institution_id String?      // null = public post
  content        String       @db.Text
  attachments    String[]     // Array of file URLs
  visibility     PostVisibility @default(INSTITUTION)
  is_pinned      Boolean      @default(false)
  is_announcement Boolean     @default(false)
  scheduled_at   DateTime?
  published_at   DateTime?
  edited_at      DateTime?
  created_at     DateTime     @default(now())
  updated_at     DateTime     @updatedAt
  
  // Relations
  author      User         @relation("PostAuthor", fields: [author_id], references: [id], onDelete: Cascade)
  institution Institution? @relation(fields: [institution_id], references: [id], onDelete: Cascade)
  comments    Comment[]
  likes       Like[]
  poll        Poll?
  
  @@index([author_id])
  @@index([institution_id])
  @@index([institution_id, created_at(sort: Desc)])
  @@index([created_at(sort: Desc)])
  @@map("posts")
}

enum PostVisibility {
  PUBLIC      // All users
  INSTITUTION // Institution members only
  FOLLOWERS   // Followers only (future)
}

model Comment {
  id         String   @id @default(uuid())
  post_id    String
  user_id    String
  content    String   @db.Text
  created_at DateTime @default(now())
  updated_at DateTime @updatedAt
  
  // Relations
  post  Post   @relation(fields: [post_id], references: [id], onDelete: Cascade)
  user  User   @relation(fields: [user_id], references: [id], onDelete: Cascade)
  likes Like[]
  
  @@index([post_id])
  @@index([user_id])
  @@index([post_id, created_at])
  @@map("comments")
}

model Like {
  id         String    @id @default(uuid())
  user_id    String
  post_id    String?
  comment_id String?
  created_at DateTime  @default(now())
  
  // Relations
  user    User     @relation(fields: [user_id], references: [id], onDelete: Cascade)
  post    Post?    @relation(fields: [post_id], references: [id], onDelete: Cascade)
  comment Comment? @relation(fields: [comment_id], references: [id], onDelete: Cascade)
  
  @@unique([user_id, post_id])
  @@unique([user_id, comment_id])
  @@index([post_id])
  @@index([comment_id])
  @@map("likes")
}

model Poll {
  id         String   @id @default(uuid())
  post_id    String   @unique
  question   String
  options    String[] // Array of option texts
  ends_at    DateTime?
  created_at DateTime @default(now())
  
  // Relations
  post  Post       @relation(fields: [post_id], references: [id], onDelete: Cascade)
  votes PollVote[]
  
  @@map("polls")
}

model PollVote {
  id           String   @id @default(uuid())
  poll_id      String
  user_id      String
  option_index Int      // Index in poll.options array
  created_at   DateTime @default(now())
  
  // Relations
  poll Poll @relation(fields: [poll_id], references: [id], onDelete: Cascade)
  
  @@unique([poll_id, user_id])
  @@index([poll_id])
  @@map("poll_votes")
}

// ============================================
// MESSAGING
// ============================================

model Conversation {
  id              String   @id @default(uuid())
  participant1_id String
  participant2_id String
  last_message_at DateTime @default(now())
  created_at      DateTime @default(now())
  
  // Relations
  participant1 User      @relation("Participant1", fields: [participant1_id], references: [id], onDelete: Cascade)
  participant2 User      @relation("Participant2", fields: [participant2_id], references: [id], onDelete: Cascade)
  messages     Message[]
  
  @@unique([participant1_id, participant2_id])
  @@index([participant1_id])
  @@index([participant2_id])
  @@index([last_message_at(sort: Desc)])
  @@map("conversations")
}

model Message {
  id              String   @id @default(uuid())
  conversation_id String
  sender_id       String
  receiver_id     String
  content         String   @db.Text
  attachments     String[] // Array of file URLs
  is_read         Boolean  @default(false)
  read_at         DateTime?
  created_at      DateTime @default(now())
  
  // Relations
  conversation Conversation @relation(fields: [conversation_id], references: [id], onDelete: Cascade)
  sender       User         @relation("MessageSender", fields: [sender_id], references: [id], onDelete: Cascade)
  receiver     User         @relation("MessageReceiver", fields: [receiver_id], references: [id], onDelete: Cascade)
  
  @@index([conversation_id])
  @@index([conversation_id, created_at(sort: Desc)])
  @@index([sender_id])
  @@index([receiver_id])
  @@index([receiver_id, is_read])
  @@map("messages")
}

model UserBlock {
  id         String   @id @default(uuid())
  blocker_id String
  blocked_id String
  reason     String?  @db.Text
  created_at DateTime @default(now())
  
  // Relations
  blocker User @relation("Blocker", fields: [blocker_id], references: [id], onDelete: Cascade)
  blocked User @relation("Blocked", fields: [blocked_id], references: [id], onDelete: Cascade)
  
  @@unique([blocker_id, blocked_id])
  @@index([blocker_id])
  @@index([blocked_id])
  @@map("user_blocks")
}

// ============================================
// NOTIFICATIONS
// ============================================

model Notification {
  id           String           @id @default(uuid())
  user_id      String
  type         NotificationType
  title        String
  content      String           @db.Text
  related_id   String?          // ID of related entity (post, user, etc.)
  related_type String?          // Type of related entity
  is_read      Boolean          @default(false)
  read_at      DateTime?
  created_at   DateTime         @default(now())
  
  // Relations
  user User @relation(fields: [user_id], references: [id], onDelete: Cascade)
  
  @@index([user_id])
  @@index([user_id, is_read])
  @@index([user_id, created_at(sort: Desc)])
  @@map("notifications")
}

enum NotificationType {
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
}

// ============================================
// WORK EXPERIENCE
// ============================================

model WorkExperience {
  id              String         @id @default(uuid())
  user_id         String
  company         String
  position        String
  employment_type EmploymentType
  location        String?
  is_current      Boolean        @default(false)
  start_date      DateTime
  end_date        DateTime?
  description     String?        @db.Text
  visibility      DataVisibility @default(PUBLIC)
  created_at      DateTime       @default(now())
  updated_at      DateTime       @updatedAt
  
  // Relations
  user User @relation(fields: [user_id], references: [id], onDelete: Cascade)
  
  @@index([user_id])
  @@index([user_id, start_date(sort: Desc)])
  @@map("work_experiences")
}

enum EmploymentType {
  FULL_TIME
  PART_TIME
  INTERNSHIP
  FREELANCE
  CONTRACT
}

enum DataVisibility {
  PUBLIC      // Visible to everyone
  INSTITUTION // Visible to institution members only
  PRIVATE     // Visible to user only
}

// ============================================
// FILES & MEDIA
// ============================================

model File {
  id             String     @id @default(uuid())
  uploader_id    String
  original_name  String
  stored_name    String     @unique
  file_type      String
  file_size      Int        // in bytes
  mime_type      String
  storage_path   String     // S3/R2 path
  public_url     String
  thumbnail_url  String?
  status         FileStatus @default(PENDING)
  uploaded_at    DateTime   @default(now())
  
  @@index([uploader_id])
  @@index([stored_name])
  @@map("files")
}

enum FileStatus {
  PENDING
  UPLOADED
  PROCESSING
  READY
  FAILED
}

// ============================================
// CONTENT MODERATION
// ============================================

model Report {
  id            String       @id @default(uuid())
  reporter_id   String
  reported_type ReportedType
  reported_id   String       // ID of reported entity
  reason        String
  description   String?      @db.Text
  status        ReportStatus @default(PENDING)
  reviewed_by   String?
  reviewed_at   DateTime?
  action_taken  String?
  created_at    DateTime     @default(now())
  
  @@index([reported_type, reported_id])
  @@index([status])
  @@index([created_at(sort: Desc)])
  @@map("reports")
}

enum ReportedType {
  USER
  POST
  COMMENT
  MESSAGE
}

enum ReportStatus {
  PENDING
  REVIEWED
  DISMISSED
  ACTION_TAKEN
}

// ============================================
// ANALYTICS & TRACKING
// ============================================

model UserActivity {
  id         String       @id @default(uuid())
  user_id    String
  action     String       // e.g., "post_created", "message_sent"
  metadata   Json?
  ip_address String?
  user_agent String?
  created_at DateTime     @default(now())
  
  @@index([user_id])
  @@index([action])
  @@index([created_at(sort: Desc)])
  @@map("user_activities")
}

model SessionLog {
  id         String   @id @default(uuid())
  user_id    String
  ip_address String
  user_agent String
  started_at DateTime @default(now())
  ended_at   DateTime?
  
  @@index([user_id])
  @@index([started_at(sort: Desc)])
  @@map("session_logs")
}
```

---

## Migration Files

### Initial Migration

```sql
-- migrations/001_initial_setup.sql

-- Create extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_trgm"; -- For fuzzy text search

-- Users table
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  full_name VARCHAR(255) NOT NULL,
  profile_picture VARCHAR(500),
  bio TEXT,
  phone_number VARCHAR(20),
  date_of_birth DATE,
  location VARCHAR(255),
  is_email_verified BOOLEAN DEFAULT FALSE,
  email_verified_at TIMESTAMP,
  account_type VARCHAR(20) NOT NULL CHECK (account_type IN ('STUDENT', 'INSTITUTION', 'ADMIN')),
  is_active BOOLEAN DEFAULT TRUE,
  last_login_at TIMESTAMP,
  failed_login_attempts INT DEFAULT 0,
  locked_until TIMESTAMP,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Indexes for users
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_created_at ON users(created_at);
CREATE INDEX idx_users_full_name_trgm ON users USING gin(full_name gin_trgm_ops);

-- Institutions table
CREATE TABLE institutions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(255) NOT NULL,
  slug VARCHAR(255) UNIQUE NOT NULL,
  type VARCHAR(20) NOT NULL CHECK (type IN ('SCHOOL', 'COLLEGE', 'UNIVERSITY', 'OTHER')),
  logo VARCHAR(500),
  description TEXT,
  website VARCHAR(500),
  country VARCHAR(100) NOT NULL,
  city VARCHAR(100) NOT NULL,
  contact_email VARCHAR(255) NOT NULL,
  is_verified BOOLEAN DEFAULT FALSE,
  admin_id UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  structure JSONB,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Indexes for institutions
CREATE INDEX idx_institutions_slug ON institutions(slug);
CREATE INDEX idx_institutions_admin_id ON institutions(admin_id);
CREATE INDEX idx_institutions_name_trgm ON institutions USING gin(name gin_trgm_ops);

-- Institution memberships
CREATE TABLE institution_memberships (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  institution_id UUID NOT NULL REFERENCES institutions(id) ON DELETE CASCADE,
  status VARCHAR(20) DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'VERIFIED', 'REJECTED', 'ALUMNI', 'REVOKED')),
  role VARCHAR(20) DEFAULT 'STUDENT' CHECK (role IN ('STUDENT', 'ALUMNI', 'FACULTY', 'STAFF', 'ADMIN')),
  batch VARCHAR(100),
  department VARCHAR(255),
  program VARCHAR(255),
  student_id VARCHAR(100),
  enrollment_year INT,
  graduation_year INT,
  rejection_reason TEXT,
  verified_at TIMESTAMP,
  verified_by UUID,
  requested_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(user_id, institution_id)
);

-- Indexes for memberships
CREATE INDEX idx_memberships_user_id ON institution_memberships(user_id);
CREATE INDEX idx_memberships_institution_id ON institution_memberships(institution_id);
CREATE INDEX idx_memberships_institution_status ON institution_memberships(institution_id, status);
CREATE INDEX idx_memberships_batch ON institution_memberships(institution_id, batch);

-- Posts table
CREATE TABLE posts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  author_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  institution_id UUID REFERENCES institutions(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  attachments TEXT[],
  visibility VARCHAR(20) DEFAULT 'INSTITUTION' CHECK (visibility IN ('PUBLIC', 'INSTITUTION', 'FOLLOWERS')),
  is_pinned BOOLEAN DEFAULT FALSE,
  is_announcement BOOLEAN DEFAULT FALSE,
  scheduled_at TIMESTAMP,
  published_at TIMESTAMP,
  edited_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Indexes for posts
CREATE INDEX idx_posts_author_id ON posts(author_id);
CREATE INDEX idx_posts_institution_id ON posts(institution_id);
CREATE INDEX idx_posts_institution_created ON posts(institution_id, created_at DESC);
CREATE INDEX idx_posts_created_at ON posts(created_at DESC);
CREATE INDEX idx_posts_content_fts ON posts USING gin(to_tsvector('english', content));

-- Comments table
CREATE TABLE comments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  post_id UUID NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Indexes for comments
CREATE INDEX idx_comments_post_id ON comments(post_id);
CREATE INDEX idx_comments_user_id ON comments(user_id);
CREATE INDEX idx_comments_post_created ON comments(post_id, created_at);

-- Likes table
CREATE TABLE likes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  post_id UUID REFERENCES posts(id) ON DELETE CASCADE,
  comment_id UUID REFERENCES comments(id) ON DELETE CASCADE,
  created_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(user_id, post_id),
  UNIQUE(user_id, comment_id)
);

-- Indexes for likes
CREATE INDEX idx_likes_post_id ON likes(post_id);
CREATE INDEX idx_likes_comment_id ON likes(comment_id);

-- Continue with remaining tables...
```

---

## Seed Data

```typescript
// prisma/seed.ts
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  // Create test users
  const hashedPassword = await bcrypt.hash('Test123!', 10);
  
  const adminUser = await prisma.user.create({
    data: {
      email: 'admin@broshalege.com',
      password_hash: hashedPassword,
      full_name: 'Admin User',
      account_type: 'ADMIN',
      is_email_verified: true,
      email_verified_at: new Date(),
    },
  });

  const studentUser = await prisma.user.create({
    data: {
      email: 'student@test.com',
      password_hash: hashedPassword,
      full_name: 'Test Student',
      account_type: 'STUDENT',
      is_email_verified: true,
      email_verified_at: new Date(),
    },
  });

  // Create test institution
  const institution = await prisma.institution.create({
    data: {
      name: 'Test University',
      slug: 'test-university',
      type: 'UNIVERSITY',
      country: 'Bangladesh',
      city: 'Dhaka',
      contact_email: 'info@testuni.edu',
      admin_id: adminUser.id,
      is_verified: true,
      structure: {
        faculties: [
          {
            name: 'Engineering',
            departments: ['Computer Science', 'Electrical Engineering'],
          },
        ],
      },
    },
  });

  // Create membership
  await prisma.institutionMembership.create({
    data: {
      user_id: studentUser.id,
      institution_id: institution.id,
      status: 'VERIFIED',
      role: 'STUDENT',
      batch: 'Fall 2026',
      department: 'Computer Science',
      enrollment_year: 2026,
      verified_at: new Date(),
    },
  });

  // Create sample post
  await prisma.post.create({
    data: {
      author_id: adminUser.id,
      institution_id: institution.id,
      content: 'Welcome to BroShaLege! This is your institutional social network.',
      visibility: 'INSTITUTION',
      is_announcement: true,
      published_at: new Date(),
    },
  });

  console.log('✅ Seed data created successfully');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
```

---

## Common Queries

### User Queries

```typescript
// Get user with memberships
const user = await prisma.user.findUnique({
  where: { id: userId },
  include: {
    memberships: {
      where: { status: 'VERIFIED' },
      include: { institution: true },
    },
    work_experiences: {
      orderBy: { start_date: 'desc' },
    },
  },
});

// Search users by name
const users = await prisma.user.findMany({
  where: {
    full_name: {
      contains: searchQuery,
      mode: 'insensitive',
    },
  },
  take: 20,
});
```

### Institution Queries

```typescript
// Get institution with pending membership requests
const institution = await prisma.institution.findUnique({
  where: { id: institutionId },
  include: {
    memberships: {
      where: { status: 'PENDING' },
      include: { user: true },
      orderBy: { requested_at: 'desc' },
    },
  },
});

// Get institution feed
const posts = await prisma.post.findMany({
  where: {
    institution_id: institutionId,
    published_at: { not: null },
  },
  include: {
    author: true,
    likes: true,
    comments: {
      include: { user: true },
      take: 3,
      orderBy: { created_at: 'desc' },
    },
  },
  orderBy: [
    { is_pinned: 'desc' },
    { created_at: 'desc' },
  ],
  take: 20,
});
```

### Messaging Queries

```typescript
// Get user conversations
const conversations = await prisma.conversation.findMany({
  where: {
    OR: [
      { participant1_id: userId },
      { participant2_id: userId },
    ],
  },
  include: {
    participant1: true,
    participant2: true,
    messages: {
      orderBy: { created_at: 'desc' },
      take: 1,
    },
  },
  orderBy: { last_message_at: 'desc' },
});

// Get conversation messages
const messages = await prisma.message.findMany({
  where: { conversation_id: conversationId },
  include: { sender: true },
  orderBy: { created_at: 'asc' },
  skip: (page - 1) * 50,
  take: 50,
});
```

---

## Performance Optimization

### Query Optimization

```typescript
// ❌ Bad: N+1 query problem
const posts = await prisma.post.findMany();
for (const post of posts) {
  const author = await prisma.user.findUnique({ where: { id: post.author_id } });
}

// ✅ Good: Use include
const posts = await prisma.post.findMany({
  include: { author: true },
});

// ❌ Bad: Fetching unnecessary data
const users = await prisma.user.findMany();

// ✅ Good: Select only needed fields
const users = await prisma.user.findMany({
  select: {
    id: true,
    full_name: true,
    profile_picture: true,
  },
});
```

### Pagination

```typescript
// Offset-based pagination (simple but slower for large datasets)
const posts = await prisma.post.findMany({
  skip: (page - 1) * limit,
  take: limit,
  orderBy: { created_at: 'desc' },
});

// Cursor-based pagination (faster for large datasets)
const posts = await prisma.post.findMany({
  take: limit,
  ...(cursor && { cursor: { id: cursor }, skip: 1 }),
  orderBy: { created_at: 'desc' },
});
```

---

## Backup & Maintenance

```bash
# Backup database
pg_dump -h localhost -U postgres -d broshalege > backup_$(date +%Y%m%d).sql

# Restore database
psql -h localhost -U postgres -d broshalege < backup_20260210.sql

# Vacuum and analyze (maintenance)
psql -d broshalege -c "VACUUM ANALYZE;"

# Check database size
psql -d broshalege -c "SELECT pg_size_pretty(pg_database_size('broshalege'));"
```

---

**Document Status:** Final  
**Last Updated:** February 10, 2026
