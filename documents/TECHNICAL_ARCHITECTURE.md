# Technical Architecture Document
# BroShaLege Platform

**Version:** 1.0  
**Date:** February 10, 2026  
**Author:** Kabbo  
**Status:** Final

---

## Table of Contents
1. [Architecture Overview](#1-architecture-overview)
2. [Technology Stack](#2-technology-stack)
3. [System Architecture](#3-system-architecture)
4. [Database Design](#4-database-design)
5. [API Design](#5-api-design)
6. [Security Architecture](#6-security-architecture)
7. [Deployment Architecture](#7-deployment-architecture)
8. [Scalability Strategy](#8-scalability-strategy)

---

## 1. Architecture Overview

### 1.1 Architecture Pattern
**Microservices-Lite Architecture**

BroShaLege uses a modular monolith approach that can scale into microservices:
- Single backend API with clear module boundaries
- Separate real-time messaging service
- Shared database with clear schema boundaries
- Independent frontend applications (Web, iOS, Android)

### 1.2 High-Level Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                        CLIENT LAYER                          │
├─────────────────────────────────────────────────────────────┤
│  Web App          │    iOS App       │    Android App        │
│  (React/Next.js)  │  (React Native)  │  (React Native)      │
└────────┬──────────┴────────┬─────────┴────────┬──────────────┘
         │                   │                  │
         └──────────┬────────┴──────────────────┘
                    │
         ┌──────────▼──────────────────┐
         │      API Gateway/CDN        │
         │    (Cloudflare/Nginx)       │
         └──────────┬──────────────────┘
                    │
         ┌──────────▼──────────────────────────────────────┐
         │              APPLICATION LAYER                   │
         ├─────────────────────────────────────────────────┤
         │                                                  │
         │  ┌────────────────┐      ┌─────────────────┐   │
         │  │   REST API     │      │  WebSocket      │   │
         │  │   (Express.js) │      │  Server         │   │
         │  └────────┬───────┘      └────────┬────────┘   │
         │           │                       │             │
         │  ┌────────▼───────────────────────▼────────┐   │
         │  │        Business Logic Layer             │   │
         │  │  (Auth, Users, Institutions, Posts)     │   │
         │  └────────┬────────────────────────────────┘   │
         │           │                                     │
         └───────────┼─────────────────────────────────────┘
                     │
         ┌───────────▼─────────────────────────────────────┐
         │              DATA LAYER                         │
         ├─────────────────────────────────────────────────┤
         │  ┌────────────┐  ┌──────────┐  ┌────────────┐  │
         │  │ PostgreSQL │  │  Redis   │  │   S3/R2    │  │
         │  │ (Primary)  │  │  (Cache) │  │  (Storage) │  │
         │  └────────────┘  └──────────┘  └────────────┘  │
         └─────────────────────────────────────────────────┘
```

### 1.3 Design Principles
1. **API-First Design**: All client applications communicate via REST/GraphQL APIs
2. **Separation of Concerns**: Clear module boundaries
3. **Stateless Services**: Horizontal scaling capability
4. **Database-Centric**: Single source of truth in PostgreSQL
5. **Eventual Consistency**: For non-critical operations
6. **Security by Default**: Authentication/authorization at every layer
7. **Performance-First**: Caching, CDN, optimized queries

---

## 2. Technology Stack

### 2.1 Frontend Stack

#### Web Application
```yaml
Framework: Next.js 14 (React 18)
Reason: 
  - SSR for better SEO and initial load
  - API routes for backend proxying
  - File-based routing
  - Excellent developer experience

UI Library: React 18 with TypeScript
State Management: Zustand + React Query
Styling: Tailwind CSS + shadcn/ui components
Real-time: Socket.io-client
Forms: React Hook Form + Zod validation
Rich Text Editor: Tiptap (for posts/comments)
File Upload: UploadThing or direct S3 upload
Icons: Lucide React
Charts/Analytics: Recharts
```

#### Mobile Applications
```yaml
Framework: React Native 0.73+ with Expo
Reason:
  - Code sharing with web (90%+ shared logic)
  - Fast iteration with Expo
  - Native performance with Expo modules

Navigation: Expo Router (file-based)
State Management: Zustand + React Query (shared with web)
Styling: NativeWind (Tailwind for React Native)
Real-time: Socket.io-client
Push Notifications: Expo Notifications + FCM
Image Handling: Expo Image Picker
Camera: Expo Camera
Local Storage: Expo SecureStore
```

### 2.2 Backend Stack

#### Primary API Server
```yaml
Runtime: Node.js 20 LTS
Framework: Express.js 4.x
Language: TypeScript 5.x
Reason:
  - JavaScript/TypeScript ecosystem matches frontend
  - Massive npm ecosystem
  - Excellent async I/O performance
  - Easy to deploy and scale

API Style: RESTful + GraphQL (optional for complex queries)
Validation: Zod (shared schemas with frontend)
Authentication: JWT + Passport.js
File Upload: Multer + Sharp (image processing)
Email: Nodemailer + SendGrid/Postmark
Task Queue: Bull (Redis-based)
Logging: Winston + Morgan
Process Manager: PM2
```

#### Real-time Server
```yaml
Framework: Socket.io 4.x
Reason: 
  - Bidirectional real-time communication
  - Automatic reconnection
  - Room-based messaging
  - Fallback to long polling

Adapter: Socket.io-redis (for multi-server scaling)
Authentication: JWT verification on connection
```

### 2.3 Database Stack

#### Primary Database
```yaml
Database: PostgreSQL 16
Reason:
  - ACID compliance for critical data
  - Excellent JSON support
  - Full-text search capabilities
  - Mature, reliable, open-source
  - Great performance at scale

ORM: Prisma 5.x
Reason:
  - Type-safe database access
  - Automatic migrations
  - Introspection and schema management
  - Great TypeScript integration

Connection Pooling: PgBouncer
Backup Strategy: Daily automated backups + PITR
```

#### Cache Layer
```yaml
Cache: Redis 7.x
Usage:
  - Session storage
  - Real-time presence (online users)
  - Socket.io adapter
  - API response caching
  - Rate limiting
  - Message queue (Bull)

Client: ioredis
```

#### Search Engine (Optional for Phase 2)
```yaml
Engine: Elasticsearch 8.x or MeiliSearch
Usage:
  - Full-text search across posts, users, institutions
  - Autocomplete for institution search
  - Advanced filtering
```

### 2.4 Storage & CDN

#### Object Storage
```yaml
Service: Cloudflare R2 or AWS S3
Usage:
  - User profile pictures
  - Institution logos
  - Post images/attachments
  - Resource files

Bucket Structure:
  - broshalege-users/
  - broshalege-institutions/
  - broshalege-posts/
  - broshalege-resources/

Image Processing: Sharp (resize, optimize)
```

#### CDN
```yaml
Service: Cloudflare CDN
Reason:
  - Global edge network
  - DDoS protection
  - SSL/TLS termination
  - Caching static assets
  - Web Application Firewall
```

### 2.5 DevOps & Infrastructure

#### Hosting
```yaml
Option 1: VPS (Your Existing)
  - Provider: DigitalOcean/Hetzner/Vultr
  - Server: 4 CPU, 8GB RAM, 160GB SSD
  - OS: Ubuntu 22.04 LTS
  - Docker + Docker Compose

Option 2: Platform-as-a-Service (Easier)
  - Frontend: Vercel (Next.js optimized)
  - Backend: Railway.app or Render.com
  - Database: Supabase (managed Postgres)
  - Redis: Upstash (serverless Redis)
```

#### Containerization
```yaml
Container: Docker 24.x
Orchestration: Docker Compose (MVP) → Kubernetes (scale)
Registry: Docker Hub or GitHub Container Registry
```

#### CI/CD Pipeline
```yaml
Platform: GitHub Actions
Pipeline:
  1. Code push → GitHub
  2. Run linting (ESLint, Prettier)
  3. Run tests (Jest, Playwright)
  4. Build Docker images
  5. Push to container registry
  6. Deploy to production
  7. Run smoke tests
  8. Notify on Slack/Discord
```

#### Monitoring & Logging
```yaml
Application Monitoring: Sentry (error tracking)
Infrastructure Monitoring: Grafana + Prometheus
Logging: Loki or ELK Stack
Uptime Monitoring: UptimeRobot or Better Uptime
Analytics: Plausible (privacy-friendly) or Mixpanel
```

### 2.6 Development Tools

```yaml
Version Control: Git + GitHub
Package Manager: pnpm (faster than npm)
Code Quality: ESLint + Prettier
Testing:
  - Unit: Jest + Testing Library
  - E2E: Playwright
  - API: Supertest
Documentation: Swagger/OpenAPI
Database GUI: DBeaver or Prisma Studio
API Testing: Bruno or Postman
Design: Figma
Project Management: Linear or GitHub Projects
```

---

## 3. System Architecture

### 3.1 Module Architecture

```
backend/
├── src/
│   ├── modules/
│   │   ├── auth/              # Authentication & authorization
│   │   │   ├── auth.controller.ts
│   │   │   ├── auth.service.ts
│   │   │   ├── auth.routes.ts
│   │   │   └── auth.middleware.ts
│   │   │
│   │   ├── users/             # User management
│   │   │   ├── user.controller.ts
│   │   │   ├── user.service.ts
│   │   │   ├── user.routes.ts
│   │   │   └── user.model.ts
│   │   │
│   │   ├── institutions/      # Institution management
│   │   │   ├── institution.controller.ts
│   │   │   ├── institution.service.ts
│   │   │   ├── institution.routes.ts
│   │   │   └── institution.model.ts
│   │   │
│   │   ├── memberships/       # Institution memberships
│   │   │   ├── membership.controller.ts
│   │   │   ├── membership.service.ts
│   │   │   └── membership.routes.ts
│   │   │
│   │   ├── posts/             # Feed & posts
│   │   │   ├── post.controller.ts
│   │   │   ├── post.service.ts
│   │   │   ├── post.routes.ts
│   │   │   └── post.model.ts
│   │   │
│   │   ├── messages/          # Direct messaging
│   │   │   ├── message.controller.ts
│   │   │   ├── message.service.ts
│   │   │   ├── message.routes.ts
│   │   │   └── message.socket.ts
│   │   │
│   │   ├── notifications/     # Notification system
│   │   │   ├── notification.controller.ts
│   │   │   ├── notification.service.ts
│   │   │   └── notification.socket.ts
│   │   │
│   │   ├── files/             # File upload & storage
│   │   │   ├── file.controller.ts
│   │   │   ├── file.service.ts
│   │   │   └── file.routes.ts
│   │   │
│   │   └── analytics/         # Analytics & metrics
│   │       ├── analytics.controller.ts
│   │       └── analytics.service.ts
│   │
│   ├── shared/
│   │   ├── database/          # Prisma client
│   │   ├── cache/             # Redis client
│   │   ├── storage/           # S3/R2 client
│   │   ├── email/             # Email service
│   │   ├── validators/        # Zod schemas
│   │   ├── utils/             # Helper functions
│   │   └── constants/         # App constants
│   │
│   ├── config/
│   │   ├── database.ts
│   │   ├── redis.ts
│   │   ├── storage.ts
│   │   └── environment.ts
│   │
│   ├── types/                 # TypeScript types
│   ├── middleware/            # Global middleware
│   │   ├── auth.middleware.ts
│   │   ├── error.middleware.ts
│   │   ├── rate-limit.middleware.ts
│   │   └── validation.middleware.ts
│   │
│   ├── app.ts                 # Express app setup
│   ├── server.ts              # HTTP server
│   └── socket.ts              # WebSocket server
│
├── prisma/
│   ├── schema.prisma
│   ├── migrations/
│   └── seed.ts
│
├── tests/
│   ├── unit/
│   ├── integration/
│   └── e2e/
│
├── docker/
│   ├── Dockerfile
│   ├── docker-compose.yml
│   └── nginx.conf
│
└── docs/
    └── api/
```

### 3.2 Request Flow

#### Standard API Request Flow
```
1. Client sends HTTP request
   ↓
2. Cloudflare CDN (SSL termination, caching)
   ↓
3. Nginx (reverse proxy, load balancing)
   ↓
4. Express.js middleware chain:
   - CORS middleware
   - Body parser
   - Rate limiting (Redis)
   - Authentication (JWT verification)
   - Authorization (role check)
   - Request validation (Zod)
   ↓
5. Route handler → Controller
   ↓
6. Service layer (business logic)
   ↓
7. Data access layer (Prisma)
   ↓
8. PostgreSQL database
   ↓
9. Response formatting
   ↓
10. Cache response (Redis, if applicable)
    ↓
11. Send response to client
```

#### WebSocket Request Flow
```
1. Client initiates WebSocket connection
   ↓
2. Socket.io handshake
   ↓
3. JWT verification in handshake data
   ↓
4. User joins relevant rooms (institution IDs)
   ↓
5. Real-time event emitted by client
   ↓
6. Event handler on server
   ↓
7. Business logic + DB operations
   ↓
8. Emit event to specific room/user
   ↓
9. All connected clients in room receive event
   ↓
10. Client updates UI reactively
```

### 3.3 Authentication Flow

```
┌─────────────────────────────────────────────────────┐
│              Registration Flow                      │
└─────────────────────────────────────────────────────┘

1. User submits registration form
   ↓
2. Backend validates input (email unique, password strong)
   ↓
3. Hash password (bcrypt, 10 rounds)
   ↓
4. Create user record in database
   ↓
5. Generate email verification token (JWT, 24h expiry)
   ↓
6. Send verification email
   ↓
7. Return success response (no sensitive data)

┌─────────────────────────────────────────────────────┐
│              Login Flow                             │
└─────────────────────────────────────────────────────┘

1. User submits login credentials
   ↓
2. Find user by email
   ↓
3. Compare password hash
   ↓
4. If invalid: increment failed attempts counter
   ↓
5. If locked: return error
   ↓
6. If valid:
   - Generate access token (JWT, 15min expiry)
   - Generate refresh token (JWT, 30 days expiry)
   - Store refresh token hash in database
   - Return both tokens
   ↓
7. Client stores:
   - Access token in memory (React state)
   - Refresh token in HttpOnly cookie

┌─────────────────────────────────────────────────────┐
│              Token Refresh Flow                     │
└─────────────────────────────────────────────────────┘

1. Access token expires (15 min)
   ↓
2. Client intercepts 401 response
   ↓
3. Client sends refresh token to /auth/refresh
   ↓
4. Backend validates refresh token:
   - Check signature
   - Check expiry
   - Verify hash exists in database
   ↓
5. Generate new access token
   ↓
6. Optionally rotate refresh token (for security)
   ↓
7. Return new access token
   ↓
8. Client retries original failed request
```

### 3.4 Real-time Messaging Architecture

```
┌─────────────────────────────────────────────────────┐
│         Socket.io Multi-Server Setup                │
└─────────────────────────────────────────────────────┘

        Client A              Client B
            │                     │
            │  WebSocket          │  WebSocket
            ▼                     ▼
    ┌─────────────┐       ┌─────────────┐
    │ Socket.io   │       │ Socket.io   │
    │ Server 1    │◄─────►│ Server 2    │
    └──────┬──────┘ Redis └──────┬──────┘
           │       Adapter        │
           └──────────┬───────────┘
                      │
                ┌─────▼─────┐
                │   Redis   │
                │  (PubSub) │
                └───────────┘

Message Flow:
1. Client A sends message to Client B
2. Message arrives at Socket.io Server 1
3. Server 1 saves message to PostgreSQL
4. Server 1 publishes event to Redis
5. Redis broadcasts to all Socket.io servers
6. Server 2 (where Client B is connected) receives event
7. Server 2 emits message to Client B
8. Client B receives message in real-time
```

### 3.5 File Upload Architecture

```
┌─────────────────────────────────────────────────────┐
│         Direct Upload to S3/R2 (Recommended)        │
└─────────────────────────────────────────────────────┘

1. Client requests presigned URL from backend
   POST /api/files/upload-url
   Body: { fileName: "profile.jpg", fileType: "image/jpeg" }
   ↓
2. Backend generates presigned URL (expires in 5 min)
   AWS SDK: s3.getSignedUrl('putObject', params)
   ↓
3. Backend returns presigned URL + file metadata
   Response: { 
     uploadUrl: "https://s3.../...",
     fileId: "uuid",
     publicUrl: "https://cdn.../..."
   }
   ↓
4. Client uploads directly to S3/R2 using presigned URL
   PUT request to uploadUrl with file binary
   ↓
5. S3/R2 stores file and returns success
   ↓
6. Client notifies backend of successful upload
   POST /api/files/confirm-upload
   Body: { fileId: "uuid" }
   ↓
7. Backend updates file record as "uploaded"
   ↓
8. File accessible via CDN URL

Benefits:
- No backend bandwidth usage
- Faster uploads (direct to storage)
- Scalable (no server bottleneck)
- Presigned URL provides security
```

---

## 4. Database Design

### 4.1 Schema Overview

**See `DATABASE_SCHEMA.md` for complete schema**

Key tables:
- `users`: User accounts
- `institutions`: Educational institutions
- `institution_memberships`: User-institution relationships
- `posts`: Feed posts and announcements
- `comments`: Post comments
- `likes`: Post/comment likes
- `messages`: Direct messages
- `conversations`: Message threads
- `notifications`: User notifications
- `work_experiences`: User work history
- `files`: Uploaded files metadata

### 4.2 Key Relationships

```sql
users
  ├── 1:N → institution_memberships
  ├── 1:N → posts (as author)
  ├── 1:N → comments
  ├── 1:N → likes
  ├── 1:N → messages (as sender/receiver)
  ├── 1:N → work_experiences
  └── 1:N → notifications

institutions
  ├── 1:N → institution_memberships
  ├── 1:N → posts (institutional announcements)
  └── 1:1 → users (admin)

posts
  ├── N:1 → users (author)
  ├── N:1 → institutions (context)
  ├── 1:N → comments
  └── 1:N → likes

conversations
  ├── N:1 → users (participant1)
  ├── N:1 → users (participant2)
  └── 1:N → messages
```

### 4.3 Indexing Strategy

```sql
-- Performance-critical indexes
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_memberships_user_institution ON institution_memberships(user_id, institution_id);
CREATE INDEX idx_memberships_institution_status ON institution_memberships(institution_id, status);
CREATE INDEX idx_posts_institution_created ON posts(institution_id, created_at DESC);
CREATE INDEX idx_messages_conversation_created ON messages(conversation_id, created_at DESC);
CREATE INDEX idx_notifications_user_read ON notifications(user_id, is_read, created_at DESC);

-- Full-text search indexes
CREATE INDEX idx_posts_content_fts ON posts USING GIN(to_tsvector('english', content));
CREATE INDEX idx_users_name_fts ON users USING GIN(to_tsvector('english', full_name));
CREATE INDEX idx_institutions_name_fts ON institutions USING GIN(to_tsvector('english', name));
```

### 4.4 Data Migration Strategy

```
Phase 1: MVP Tables
- users, institutions, institution_memberships
- posts, comments, likes
- messages, conversations
- notifications

Phase 2: Enhancement Tables
- work_experiences, education_history
- groups, group_memberships
- events, event_attendees

Phase 3: Advanced Features
- job_postings, job_applications
- mentorship_programs, mentor_matches
- donations, transactions
```

---

## 5. API Design

### 5.1 API Structure

**Base URL:** `https://api.broshalege.com/v1`

**Authentication:** Bearer token in `Authorization` header

```
Authorization: Bearer <JWT_ACCESS_TOKEN>
```

### 5.2 RESTful Endpoints

**See `API_SPECIFICATION.md` for complete API documentation**

Core endpoint groups:
- `/auth/*` - Authentication
- `/users/*` - User management
- `/institutions/*` - Institution management
- `/memberships/*` - Membership management
- `/posts/*` - Post/feed management
- `/messages/*` - Direct messaging
- `/notifications/*` - Notifications
- `/files/*` - File upload

### 5.3 API Response Format

**Success Response:**
```json
{
  "success": true,
  "data": {
    // Response data
  },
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
    "code": "INVALID_INPUT",
    "message": "Email is already registered",
    "details": {
      "field": "email",
      "value": "user@example.com"
    }
  }
}
```

### 5.4 Rate Limiting

```
General API: 100 requests/minute per user
Authentication: 5 requests/minute per IP
File Upload: 10 requests/minute per user
Search: 20 requests/minute per user
WebSocket: 200 events/minute per connection
```

### 5.5 Pagination

```
Query Parameters:
- page: Page number (default: 1)
- limit: Items per page (default: 20, max: 100)
- sort: Sort field (e.g., "created_at")
- order: Sort direction ("asc" or "desc")

Response Meta:
{
  "meta": {
    "page": 1,
    "limit": 20,
    "total": 156,
    "totalPages": 8,
    "hasNext": true,
    "hasPrev": false
  }
}
```

---

## 6. Security Architecture

### 6.1 Authentication Security

```typescript
// JWT Payload
{
  sub: "user_id",           // Subject (user ID)
  email: "user@example.com",
  role: "student",
  iat: 1709218800,          // Issued at
  exp: 1709219700           // Expires (15 min for access token)
}

// JWT Secret: 256-bit random key stored in environment
// Algorithm: HS256 (HMAC-SHA256)
```

### 6.2 Password Security

```typescript
// Password Requirements
- Minimum 8 characters
- At least 1 uppercase letter
- At least 1 lowercase letter
- At least 1 number
- At least 1 special character

// Hashing
- Algorithm: bcrypt
- Salt rounds: 10 (2^10 iterations)
- Timing: ~100ms per hash (prevents brute force)
```

### 6.3 Data Encryption

```yaml
In Transit:
  - TLS 1.3 for all HTTP connections
  - WSS (WebSocket Secure) for real-time connections
  - Certificate: Let's Encrypt or Cloudflare

At Rest:
  - Database: Encrypted volumes (AES-256)
  - Backups: Encrypted with separate key
  - File Storage: Server-side encryption (S3/R2)
  - Sensitive fields: Application-level encryption for PII
```

### 6.4 CORS Configuration

```typescript
const corsOptions = {
  origin: [
    'https://broshalege.com',
    'https://www.broshalege.com',
    'https://app.broshalege.com',
    // Development
    'http://localhost:3000',
    'http://localhost:19006' // Expo
  ],
  credentials: true,
  maxAge: 86400 // 24 hours
};
```

### 6.5 Security Headers

```typescript
// Helmet.js configuration
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      scriptSrc: ["'self'"],
      imgSrc: ["'self'", "data:", "https://cdn.broshalege.com"],
      connectSrc: ["'self'", "https://api.broshalege.com", "wss://api.broshalege.com"]
    }
  },
  hsts: {
    maxAge: 31536000,
    includeSubDomains: true
  }
}));
```

### 6.6 Input Validation

```typescript
// All input validated with Zod schemas
import { z } from 'zod';

const createPostSchema = z.object({
  content: z.string().min(1).max(3000),
  institution_id: z.string().uuid(),
  attachments: z.array(z.string().url()).max(4).optional(),
  visibility: z.enum(['public', 'institution']),
  poll: z.object({
    question: z.string().max(200),
    options: z.array(z.string().max(100)).min(2).max(4)
  }).optional()
});

// SQL Injection Prevention: Prisma ORM (parameterized queries)
// XSS Prevention: Content sanitization + CSP headers
// CSRF Prevention: SameSite cookies + CSRF tokens
```

---

## 7. Deployment Architecture

### 7.1 Production Environment

```yaml
Infrastructure:
  - Load Balancer: Cloudflare / Nginx
  - Web Servers: 2+ instances (horizontal scaling)
  - Database: PostgreSQL with read replica
  - Cache: Redis cluster (master + 2 replicas)
  - Storage: S3/R2 with CDN
  - Monitoring: Grafana + Prometheus

Server Specs (per instance):
  - CPU: 4 cores
  - RAM: 8 GB
  - Storage: 100 GB SSD
  - Network: 1 Gbps
```

### 7.2 Docker Compose Configuration

```yaml
# docker-compose.yml
version: '3.8'

services:
  nginx:
    image: nginx:alpine
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./nginx.conf:/etc/nginx/nginx.conf
      - ./ssl:/etc/nginx/ssl
    depends_on:
      - api

  api:
    build: ./backend
    environment:
      - NODE_ENV=production
      - DATABASE_URL=${DATABASE_URL}
      - REDIS_URL=${REDIS_URL}
      - JWT_SECRET=${JWT_SECRET}
    ports:
      - "3000:3000"
    depends_on:
      - postgres
      - redis
    restart: unless-stopped

  postgres:
    image: postgres:16-alpine
    environment:
      - POSTGRES_USER=${DB_USER}
      - POSTGRES_PASSWORD=${DB_PASSWORD}
      - POSTGRES_DB=broshalege
    volumes:
      - postgres_data:/var/lib/postgresql/data
    ports:
      - "5432:5432"
    restart: unless-stopped

  redis:
    image: redis:7-alpine
    ports:
      - "6379:6379"
    volumes:
      - redis_data:/data
    restart: unless-stopped

  frontend:
    build: ./frontend
    environment:
      - NEXT_PUBLIC_API_URL=${API_URL}
    ports:
      - "3001:3000"
    depends_on:
      - api
    restart: unless-stopped

volumes:
  postgres_data:
  redis_data:
```

### 7.3 CI/CD Pipeline

```yaml
# .github/workflows/deploy.yml
name: Deploy to Production

on:
  push:
    branches: [main]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: '20'
      - run: npm ci
      - run: npm run lint
      - run: npm test
      - run: npm run test:e2e

  build:
    needs: test
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - name: Build Docker images
        run: docker-compose build
      - name: Push to Registry
        run: |
          docker tag broshalege-api:latest registry/broshalege-api:${{ github.sha }}
          docker push registry/broshalege-api:${{ github.sha }}

  deploy:
    needs: build
    runs-on: ubuntu-latest
    steps:
      - name: Deploy to VPS
        run: |
          ssh ${{ secrets.VPS_HOST }} << 'EOF'
            cd /app/broshalege
            docker-compose pull
            docker-compose up -d
            docker-compose exec api npm run db:migrate
          EOF
      - name: Health Check
        run: curl -f https://api.broshalege.com/health
```

### 7.4 Environment Variables

```bash
# .env.production

# Database
DATABASE_URL="postgresql://user:password@localhost:5432/broshalege"
DATABASE_POOL_SIZE=20

# Redis
REDIS_URL="redis://localhost:6379"

# Authentication
JWT_SECRET="your-256-bit-secret-key"
JWT_ACCESS_EXPIRY="15m"
JWT_REFRESH_EXPIRY="30d"

# Storage
AWS_ACCESS_KEY_ID="your-key"
AWS_SECRET_ACCESS_KEY="your-secret"
AWS_REGION="us-east-1"
AWS_BUCKET_NAME="broshalege-uploads"

# Email
SMTP_HOST="smtp.sendgrid.net"
SMTP_PORT=587
SMTP_USER="apikey"
SMTP_PASSWORD="your-sendgrid-api-key"
EMAIL_FROM="noreply@broshalege.com"

# Application
NODE_ENV="production"
PORT=3000
API_URL="https://api.broshalege.com"
FRONTEND_URL="https://broshalege.com"
CORS_ORIGINS="https://broshalege.com,https://app.broshalege.com"

# Monitoring
SENTRY_DSN="your-sentry-dsn"

# Rate Limiting
RATE_LIMIT_WINDOW_MS=60000
RATE_LIMIT_MAX_REQUESTS=100
```

---

## 8. Scalability Strategy

### 8.1 Horizontal Scaling

```
Stage 1: Single Server (0-10K users)
- Single VPS with all services
- PostgreSQL on same server
- Redis on same server

Stage 2: Separate Database (10K-50K users)
- Multiple API servers behind load balancer
- Dedicated PostgreSQL server
- Dedicated Redis server

Stage 3: Multi-Region (50K-500K users)
- Multiple API servers per region
- PostgreSQL with read replicas
- Redis cluster
- CDN for static assets

Stage 4: Microservices (500K+ users)
- Separate services:
  - Auth Service
  - User Service
  - Messaging Service (high traffic)
  - Feed Service
- Message queue (RabbitMQ/Kafka)
- Service mesh (Istio)
```

### 8.2 Database Scaling

```sql
-- Read Replicas for Heavy Read Operations
Primary (Write):
  - User registration
  - Post creation
  - Message sending

Replica 1 (Read):
  - Feed fetching
  - User profile loading

Replica 2 (Read):
  - Search queries
  - Analytics

-- Partitioning Strategy (if needed)
-- Partition messages table by date
CREATE TABLE messages_2026_01 PARTITION OF messages
  FOR VALUES FROM ('2026-01-01') TO ('2026-02-01');

-- Partition posts table by institution
CREATE TABLE posts_institution_1 PARTITION OF posts
  FOR VALUES IN (1, 2, 3, 4, 5);
```

### 8.3 Caching Strategy

```typescript
// Cache Layers
Layer 1: Browser Cache
  - Static assets (images, CSS, JS): 1 year
  - API responses (GET): 5 minutes (with ETag)

Layer 2: CDN Cache (Cloudflare)
  - Static assets: Permanent (until purge)
  - API responses: 1 minute

Layer 3: Redis Cache
  - User sessions: 30 days
  - API responses: 5 minutes
  - Feed data: 2 minutes
  - Institution data: 1 hour
  - User profiles: 10 minutes

Layer 4: Application Cache
  - In-memory cache (Node.js): 1 minute
  - For frequently accessed config
```

### 8.4 Performance Optimization

```typescript
// Database Query Optimization
- Use indexes on all foreign keys
- Avoid N+1 queries (use Prisma's include/select)
- Implement cursor-based pagination for large datasets
- Use database connection pooling (PgBouncer)

// API Response Optimization
- Compress responses (gzip/brotli)
- Implement ETags for conditional requests
- Use sparse fieldsets (only return requested fields)
- Batch similar requests where possible

// Real-time Optimization
- Use Socket.io rooms for targeted messaging
- Implement message debouncing (typing indicators)
- Limit event frequency (throttle)
- Use binary protocols for large payloads

// Frontend Optimization
- Code splitting (lazy load routes)
- Image optimization (WebP, AVIF)
- Prefetch critical resources
- Virtual scrolling for long lists
- Optimistic UI updates
```

---

## 9. Disaster Recovery

### 9.1 Backup Strategy

```yaml
Database Backups:
  - Frequency: Daily at 2 AM UTC
  - Retention: 30 days
  - Type: Full backup + Point-in-Time Recovery (PITR)
  - Storage: AWS S3 Glacier (encrypted)
  - Test restore: Weekly

File Backups:
  - User uploads: Replicated across 3 availability zones (S3/R2)
  - Retention: Permanent (or until user deletes)

Application Backups:
  - Code: Version controlled in GitHub
  - Configuration: Encrypted in 1Password/Vault
  - Docker images: Tagged and stored in registry

Redis Backups:
  - Frequency: Hourly snapshots
  - Retention: 7 days
  - Note: Redis is cache, not source of truth
```

### 9.2 High Availability

```yaml
Uptime Target: 99.9% (8.76 hours downtime/year)

Strategies:
  - Load balancer with health checks
  - Auto-restart failed containers (Docker restart policy)
  - Database failover to replica (30 second RTO)
  - Multi-AZ deployment for production
  - DDoS protection via Cloudflare
  - Rate limiting to prevent abuse
```

### 9.3 Monitoring Alerts

```yaml
Critical Alerts (PagerDuty/On-call):
  - API downtime (3 consecutive failed health checks)
  - Database connection failure
  - Disk space >90% used
  - CPU >90% for 5 minutes
  - Memory >90% for 5 minutes

Warning Alerts (Slack):
  - API response time >1s (p95)
  - Error rate >1%
  - Failed background jobs
  - Disk space >80%
  - Unusual traffic spike (10x normal)
```

---

## 10. Development Guidelines

### 10.1 Code Organization

```typescript
// Feature-based structure
modules/
  posts/
    post.controller.ts    // HTTP endpoints
    post.service.ts       // Business logic
    post.repository.ts    // Data access
    post.types.ts         // TypeScript types
    post.validator.ts     // Zod schemas
    post.test.ts          // Tests
```

### 10.2 Naming Conventions

```typescript
// Variables: camelCase
const userId = '123';
const institutionMembers = [];

// Functions: camelCase verbs
function createPost() {}
async function fetchUserProfile() {}

// Classes: PascalCase nouns
class UserService {}
class PostController {}

// Constants: UPPER_SNAKE_CASE
const MAX_FILE_SIZE = 5_000_000;
const DEFAULT_PAGE_SIZE = 20;

// Database: snake_case
table: institution_memberships
column: created_at

// API Endpoints: kebab-case
GET /api/user-profiles
POST /api/institution-memberships
```

### 10.3 Error Handling

```typescript
// Custom error classes
class AppError extends Error {
  constructor(
    public code: string,
    public message: string,
    public statusCode: number,
    public details?: any
  ) {
    super(message);
  }
}

class NotFoundError extends AppError {
  constructor(resource: string) {
    super('NOT_FOUND', `${resource} not found`, 404);
  }
}

class UnauthorizedError extends AppError {
  constructor(message = 'Unauthorized') {
    super('UNAUTHORIZED', message, 401);
  }
}

// Global error handler
app.use((err: Error, req, res, next) => {
  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      success: false,
      error: {
        code: err.code,
        message: err.message,
        details: err.details
      }
    });
  }
  
  // Unknown errors
  logger.error('Unhandled error:', err);
  res.status(500).json({
    success: false,
    error: {
      code: 'INTERNAL_ERROR',
      message: 'An unexpected error occurred'
    }
  });
});
```

---

## 11. Testing Strategy

```yaml
Unit Tests (Jest):
  - Coverage target: 80%+
  - Test all service layer functions
  - Test validators (Zod schemas)
  - Mock external dependencies

Integration Tests (Supertest):
  - Test API endpoints end-to-end
  - Use test database
  - Test authentication flows
  - Test file uploads

E2E Tests (Playwright):
  - Critical user journeys:
    - Registration → Verification → Add Institution
    - Login → Create Post → Like Post
    - Send Message → Receive Message
  - Run on staging before production deploy

Performance Tests (k6):
  - Load test: 1000 concurrent users
  - Stress test: Increase until failure
  - Spike test: Sudden traffic increase
  - Soak test: Extended duration (1 hour)
```

---

## Appendices

### A. Glossary

| Term | Definition |
|------|------------|
| **JWT** | JSON Web Token for authentication |
| **RTO** | Recovery Time Objective (downtime) |
| **RPO** | Recovery Point Objective (data loss) |
| **CDN** | Content Delivery Network |
| **ORM** | Object-Relational Mapping (Prisma) |
| **WSS** | WebSocket Secure (encrypted) |

### B. References

- [Prisma Documentation](https://www.prisma.io/docs)
- [Next.js Documentation](https://nextjs.org/docs)
- [Socket.io Documentation](https://socket.io/docs/v4)
- [PostgreSQL Best Practices](https://wiki.postgresql.org/wiki/Don't_Do_This)
- [OWASP Top 10](https://owasp.org/www-project-top-ten/)

---

**Document Version:** 1.0  
**Last Updated:** February 10, 2026  
**Next Review:** March 10, 2026
