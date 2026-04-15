# Getting Started with BroShaLege Development
# Guide for Claude Code

**Project:** BroShaLege - Institutional Social Network  
**Developer:** Kabbo  
**AI Assistant:** Claude Code  
**Target:** 6-month MVP

---

## 🎯 Quick Start Overview

This is a **cross-platform institutional social network** combining LinkedIn's professional networking with Skool's community features. Users (students and institutions) connect in verified academic communities.

**Tech Stack:**
- **Backend:** Node.js + Express + TypeScript + Prisma + PostgreSQL
- **Frontend Web:** Next.js 14 + React + TypeScript + Tailwind CSS
- **Frontend Mobile:** React Native + Expo
- **Real-time:** Socket.io
- **Storage:** S3/Cloudflare R2
- **Cache:** Redis

---

## 📁 Project Structure to Create

```
broshalege/
├── backend/
│   ├── src/
│   │   ├── modules/           # Feature modules
│   │   ├── shared/            # Shared utilities
│   │   ├── config/            # Configuration
│   │   ├── middleware/        # Global middleware
│   │   ├── types/             # TypeScript types
│   │   ├── app.ts             # Express app
│   │   ├── server.ts          # HTTP server
│   │   └── socket.ts          # WebSocket server
│   ├── prisma/
│   │   ├── schema.prisma
│   │   ├── migrations/
│   │   └── seed.ts
│   ├── tests/
│   ├── package.json
│   └── tsconfig.json
│
├── frontend-web/
│   ├── src/
│   │   ├── app/               # Next.js app directory
│   │   ├── components/        # React components
│   │   ├── lib/               # Utilities, API client
│   │   ├── hooks/             # Custom hooks
│   │   ├── stores/            # Zustand stores
│   │   └── types/             # TypeScript types
│   ├── public/
│   ├── package.json
│   └── next.config.js
│
├── frontend-mobile/           # Phase 2
│   ├── src/
│   ├── app.json
│   └── package.json
│
├── shared/                     # Shared code
│   ├── types/                 # Shared TypeScript types
│   └── validators/            # Zod schemas
│
├── docker/
│   ├── Dockerfile.backend
│   ├── Dockerfile.frontend
│   └── docker-compose.yml
│
├── docs/                      # This folder (already created)
│   ├── PRD.md
│   ├── TECHNICAL_ARCHITECTURE.md
│   ├── DATABASE_SCHEMA.md
│   ├── API_SPECIFICATION.md
│   ├── DEVELOPMENT_ROADMAP.md
│   └── GETTING_STARTED.md (this file)
│
├── .github/
│   └── workflows/
│       └── deploy.yml
│
├── README.md
└── package.json               # Root package.json (for pnpm workspace)
```

---

## 🚀 Step-by-Step Implementation Guide

### Phase 1: Week 1 - Project Setup

#### Step 1: Initialize Monorepo
```bash
# Create root directory
mkdir broshalege && cd broshalege

# Initialize pnpm workspace
pnpm init

# Create workspace config
cat > pnpm-workspace.yaml << EOF
packages:
  - 'backend'
  - 'frontend-web'
  - 'shared'
EOF
```

#### Step 2: Set Up Backend
```bash
# Create backend directory
mkdir -p backend/src/{modules,shared,config,middleware,types}
cd backend

# Initialize Node.js project
pnpm init

# Install dependencies
pnpm add express cors helmet morgan bcryptjs jsonwebtoken passport passport-jwt
pnpm add @prisma/client socket.io ioredis bull nodemailer zod
pnpm add -D @types/express @types/cors @types/bcryptjs @types/jsonwebtoken
pnpm add -D @types/node typescript ts-node-dev prisma
pnpm add -D eslint prettier @typescript-eslint/eslint-plugin
pnpm add -D jest @types/jest ts-jest supertest @types/supertest

# Initialize TypeScript
npx tsc --init
```

**tsconfig.json:**
```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "commonjs",
    "lib": ["ES2022"],
    "outDir": "./dist",
    "rootDir": "./src",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true,
    "resolveJsonModule": true,
    "moduleResolution": "node"
  },
  "include": ["src/**/*"],
  "exclude": ["node_modules", "dist", "tests"]
}
```

**package.json scripts:**
```json
{
  "scripts": {
    "dev": "ts-node-dev --respawn --transpile-only src/server.ts",
    "build": "tsc",
    "start": "node dist/server.js",
    "test": "jest",
    "lint": "eslint src --ext .ts",
    "format": "prettier --write src/**/*.ts",
    "db:migrate": "prisma migrate dev",
    "db:generate": "prisma generate",
    "db:seed": "ts-node prisma/seed.ts"
  }
}
```

#### Step 3: Set Up Prisma
```bash
# Initialize Prisma
npx prisma init

# Copy the complete schema from DATABASE_SCHEMA.md
# File: backend/prisma/schema.prisma
```

#### Step 4: Set Up Environment Variables
```bash
# Create .env file
cat > .env << EOF
# Database
DATABASE_URL="postgresql://postgres:password@localhost:5432/broshalege?schema=public"
DATABASE_POOL_SIZE=20

# Redis
REDIS_URL="redis://localhost:6379"

# JWT
JWT_SECRET="your-super-secret-256-bit-key-change-in-production"
JWT_ACCESS_EXPIRY="15m"
JWT_REFRESH_EXPIRY="30d"

# Server
NODE_ENV="development"
PORT=3000
CORS_ORIGINS="http://localhost:3001"

# File Storage
AWS_ACCESS_KEY_ID="your-key"
AWS_SECRET_ACCESS_KEY="your-secret"
AWS_REGION="us-east-1"
AWS_BUCKET_NAME="broshalege-dev"

# Email
SMTP_HOST="smtp.mailtrap.io"
SMTP_PORT=2525
SMTP_USER="your-mailtrap-user"
SMTP_PASSWORD="your-mailtrap-password"
EMAIL_FROM="noreply@broshalege.com"
EOF
```

#### Step 5: Set Up Docker Compose
```bash
# Create docker-compose.yml in root directory
cat > ../docker-compose.yml << EOF
version: '3.8'

services:
  postgres:
    image: postgres:16-alpine
    environment:
      POSTGRES_USER: postgres
      POSTGRES_PASSWORD: password
      POSTGRES_DB: broshalege
    ports:
      - "5432:5432"
    volumes:
      - postgres_data:/var/lib/postgresql/data

  redis:
    image: redis:7-alpine
    ports:
      - "6379:6379"
    volumes:
      - redis_data:/data

volumes:
  postgres_data:
  redis_data:
EOF

# Start databases
cd .. && docker-compose up -d
```

#### Step 6: Initialize Database
```bash
cd backend

# Generate Prisma Client
pnpm db:generate

# Run migrations
pnpm db:migrate

# Seed database (create seed.ts from DATABASE_SCHEMA.md)
pnpm db:seed
```

---

### Phase 1: Week 2 - Authentication Module

#### Step 7: Create Authentication Module Structure
```bash
cd backend/src/modules
mkdir -p auth

# Create files
touch auth/auth.controller.ts
touch auth/auth.service.ts
touch auth/auth.routes.ts
touch auth/auth.middleware.ts
touch auth/auth.types.ts
touch auth/auth.validators.ts
```

#### Step 8: Implement Authentication Service

**File: `backend/src/modules/auth/auth.service.ts`**
```typescript
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { PrismaClient } from '@prisma/client';
import { z } from 'zod';
import { RegisterInput, LoginInput } from './auth.validators';

const prisma = new PrismaClient();

export class AuthService {
  async register(data: z.infer<typeof RegisterInput>) {
    // Check if email exists
    const existingUser = await prisma.user.findUnique({
      where: { email: data.email },
    });

    if (existingUser) {
      throw new Error('Email already registered');
    }

    // Hash password
    const password_hash = await bcrypt.hash(data.password, 10);

    // Create user
    const user = await prisma.user.create({
      data: {
        email: data.email,
        password_hash,
        full_name: data.full_name,
        account_type: data.account_type,
      },
      select: {
        id: true,
        email: true,
        full_name: true,
        account_type: true,
        created_at: true,
      },
    });

    // TODO: Send verification email
    // await emailService.sendVerificationEmail(user.email);

    return user;
  }

  async login(data: z.infer<typeof LoginInput>) {
    // Find user
    const user = await prisma.user.findUnique({
      where: { email: data.email },
    });

    if (!user) {
      throw new Error('Invalid credentials');
    }

    // Check if account is locked
    if (user.locked_until && user.locked_until > new Date()) {
      throw new Error('Account is locked. Try again later.');
    }

    // Verify password
    const isValidPassword = await bcrypt.compare(
      data.password,
      user.password_hash
    );

    if (!isValidPassword) {
      // Increment failed attempts
      await prisma.user.update({
        where: { id: user.id },
        data: {
          failed_login_attempts: user.failed_login_attempts + 1,
          locked_until:
            user.failed_login_attempts >= 4
              ? new Date(Date.now() + 30 * 60 * 1000) // 30 min lock
              : null,
        },
      });
      throw new Error('Invalid credentials');
    }

    // Reset failed attempts
    await prisma.user.update({
      where: { id: user.id },
      data: {
        failed_login_attempts: 0,
        locked_until: null,
        last_login_at: new Date(),
      },
    });

    // Generate tokens
    const accessToken = this.generateAccessToken(user);
    const refreshToken = this.generateRefreshToken(user);

    // Store refresh token hash
    const refreshTokenHash = await bcrypt.hash(refreshToken, 10);
    await prisma.refreshToken.create({
      data: {
        user_id: user.id,
        token_hash: refreshTokenHash,
        expires_at: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days
      },
    });

    return {
      user: {
        id: user.id,
        email: user.email,
        full_name: user.full_name,
        profile_picture: user.profile_picture,
      },
      access_token: accessToken,
      refresh_token: refreshToken,
      expires_in: 900, // 15 minutes
    };
  }

  private generateAccessToken(user: any): string {
    return jwt.sign(
      {
        sub: user.id,
        email: user.email,
        role: user.account_type,
      },
      process.env.JWT_SECRET!,
      { expiresIn: '15m' }
    );
  }

  private generateRefreshToken(user: any): string {
    return jwt.sign(
      { sub: user.id },
      process.env.JWT_SECRET!,
      { expiresIn: '30d' }
    );
  }

  async refreshAccessToken(refreshToken: string) {
    // Verify refresh token
    let decoded: any;
    try {
      decoded = jwt.verify(refreshToken, process.env.JWT_SECRET!);
    } catch (error) {
      throw new Error('Invalid refresh token');
    }

    // Check if token exists in database
    const tokenHash = await bcrypt.hash(refreshToken, 10);
    const storedToken = await prisma.refreshToken.findFirst({
      where: {
        user_id: decoded.sub,
        expires_at: { gt: new Date() },
      },
    });

    if (!storedToken) {
      throw new Error('Refresh token not found or expired');
    }

    // Get user
    const user = await prisma.user.findUnique({
      where: { id: decoded.sub },
    });

    if (!user) {
      throw new Error('User not found');
    }

    // Generate new access token
    const accessToken = this.generateAccessToken(user);

    return {
      access_token: accessToken,
      expires_in: 900,
    };
  }
}

export default new AuthService();
```

**Continue implementing:**
- Controller
- Routes
- Middleware
- Validators (using Zod)

This pattern repeats for all modules. See TECHNICAL_ARCHITECTURE.md for complete module structure.

---

### Key Implementation Principles

#### 1. Module Pattern
Every feature is a self-contained module:
```
modules/
  feature-name/
    feature.controller.ts   # HTTP handlers
    feature.service.ts      # Business logic
    feature.repository.ts   # Data access (if complex)
    feature.routes.ts       # Route definitions
    feature.types.ts        # TypeScript interfaces
    feature.validators.ts   # Zod schemas
    feature.test.ts         # Tests
```

#### 2. Validation with Zod
Always validate input:
```typescript
import { z } from 'zod';

export const CreatePostSchema = z.object({
  content: z.string().min(1).max(3000),
  institution_id: z.string().uuid(),
  visibility: z.enum(['PUBLIC', 'INSTITUTION']),
});

// In controller
const validatedData = CreatePostSchema.parse(req.body);
```

#### 3. Error Handling
Use custom error classes:
```typescript
export class AppError extends Error {
  constructor(
    public code: string,
    public message: string,
    public statusCode: number
  ) {
    super(message);
  }
}

// Usage
throw new AppError('NOT_FOUND', 'Post not found', 404);
```

#### 4. Type Safety
Leverage TypeScript:
```typescript
import { User, Post } from '@prisma/client';

type UserWithPosts = User & {
  posts: Post[];
};

async function getUserWithPosts(id: string): Promise<UserWithPosts> {
  return prisma.user.findUnique({
    where: { id },
    include: { posts: true },
  });
}
```

---

## 🎨 Frontend Setup (Week 3)

### Initialize Next.js Project
```bash
cd ..
npx create-next-app@latest frontend-web --typescript --tailwind --app --no-src-dir

cd frontend-web

# Install additional dependencies
pnpm add @tanstack/react-query zustand
pnpm add zod react-hook-form @hookform/resolvers
pnpm add axios socket.io-client
pnpm add @radix-ui/react-dialog @radix-ui/react-dropdown-menu
pnpm add lucide-react date-fns
pnpm add -D @types/node
```

### Project Structure
```
frontend-web/
├── app/
│   ├── (auth)/
│   │   ├── login/page.tsx
│   │   └── register/page.tsx
│   ├── (dashboard)/
│   │   ├── feed/page.tsx
│   │   ├── institutions/[id]/page.tsx
│   │   ├── profile/[id]/page.tsx
│   │   └── messages/page.tsx
│   ├── layout.tsx
│   └── page.tsx
├── components/
│   ├── ui/              # shadcn/ui components
│   ├── auth/
│   ├── posts/
│   ├── institutions/
│   └── layout/
├── lib/
│   ├── api.ts           # Axios client
│   ├── socket.ts        # Socket.io client
│   └── utils.ts
├── hooks/
│   ├── use-auth.ts
│   ├── use-posts.ts
│   └── use-messages.ts
└── stores/
    ├── auth-store.ts
    └── ui-store.ts
```

---

## 🔑 Critical Implementation Notes

### Database Connection
```typescript
// backend/src/shared/database/prisma.ts
import { PrismaClient } from '@prisma/client';

const globalForPrisma = global as unknown as { prisma: PrismaClient };

export const prisma =
  globalForPrisma.prisma ||
  new PrismaClient({
    log: ['query', 'error', 'warn'],
  });

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma;
```

### Redis Connection
```typescript
// backend/src/shared/cache/redis.ts
import Redis from 'ioredis';

export const redis = new Redis(process.env.REDIS_URL || 'redis://localhost:6379');
```

### API Client (Frontend)
```typescript
// frontend-web/lib/api.ts
import axios from 'axios';

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000/v1',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('access_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Response interceptor for token refresh
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      // Try to refresh token
      const refreshToken = localStorage.getItem('refresh_token');
      if (refreshToken) {
        try {
          const response = await axios.post('/auth/refresh', { refreshToken });
          localStorage.setItem('access_token', response.data.access_token);
          // Retry original request
          return api(error.config);
        } catch {
          // Refresh failed, logout
          localStorage.clear();
          window.location.href = '/login';
        }
      }
    }
    return Promise.reject(error);
  }
);

export default api;
```

---

## ✅ Development Checklist

Use this checklist to track progress:

### Week 1: Foundation
- [ ] Project structure created
- [ ] Backend dependencies installed
- [ ] PostgreSQL + Redis running (Docker)
- [ ] Prisma schema implemented
- [ ] Database migrated and seeded
- [ ] TypeScript configured
- [ ] ESLint + Prettier configured

### Week 2: Authentication
- [ ] User registration API
- [ ] Email verification API (can mock initially)
- [ ] Login API with JWT
- [ ] Refresh token API
- [ ] Logout API
- [ ] Auth middleware
- [ ] Password reset flow
- [ ] Rate limiting on auth endpoints
- [ ] Auth tests written

### Week 3: Frontend Auth
- [ ] Next.js project set up
- [ ] Tailwind CSS configured
- [ ] Login page
- [ ] Register page
- [ ] Password reset page
- [ ] Protected route middleware
- [ ] Auth state management (Zustand)
- [ ] API client with interceptors

### Week 4: User Profiles
- [ ] User profile API endpoints
- [ ] Profile picture upload (S3/R2)
- [ ] Profile page UI
- [ ] Profile edit form
- [ ] Settings page
- [ ] Privacy controls

---

## 🐛 Debugging Tips

### Common Issues

**Issue:** Prisma Client not found
```bash
# Solution
pnpm db:generate
```

**Issue:** Database connection fails
```bash
# Check if PostgreSQL is running
docker ps

# Check DATABASE_URL in .env
echo $DATABASE_URL
```

**Issue:** CORS errors in frontend
```typescript
// Add to backend/src/app.ts
app.use(cors({
  origin: process.env.CORS_ORIGINS?.split(',') || 'http://localhost:3001',
  credentials: true,
}));
```

---

## 📚 Reference Documents

While implementing, constantly refer to:

1. **PRD.md** - For feature requirements and user stories
2. **TECHNICAL_ARCHITECTURE.md** - For architecture decisions
3. **DATABASE_SCHEMA.md** - For database queries and relationships
4. **API_SPECIFICATION.md** - For API contracts
5. **DEVELOPMENT_ROADMAP.md** - For timeline and priorities

---

## 🤝 Collaboration with Claude Code

### When to Ask Claude Code for Help

**Code Generation:**
- "Generate the Post service with CRUD operations following the auth service pattern"
- "Create the institution dashboard UI component with Tailwind CSS"

**Debugging:**
- "This Prisma query is slow, how can I optimize it?"
- "I'm getting a TypeScript error on line 45, what's wrong?"

**Architecture:**
- "Should I implement this as a separate microservice or part of the monolith?"
- "What's the best way to handle file uploads in this context?"

**Testing:**
- "Write unit tests for the AuthService using Jest"
- "Create E2E test for the user registration flow"

### How to Provide Context

Always include:
1. What you're trying to achieve
2. Current code/error
3. Relevant file paths
4. Which document you're following

Example:
```
I'm implementing the membership approval flow from PRD.md section 5.2.2.
Current code in backend/src/modules/memberships/membership.service.ts
is throwing error: "Cannot read property 'id' of undefined"

Here's the code:
[paste code]

I'm following the pattern from auth.service.ts
```

---

## 🚨 Critical Success Factors

1. **Database First:** Get Prisma schema right before writing business logic
2. **Type Safety:** Let TypeScript catch bugs at compile time
3. **Validation:** Never trust client input, always validate with Zod
4. **Testing:** Write tests as you go, not at the end
5. **Documentation:** Update docs when you deviate from plan
6. **Version Control:** Commit frequently with clear messages
7. **Error Handling:** Proper error handling from day one

---

## 📞 Getting Help

### Resources
- **Prisma Docs:** https://www.prisma.io/docs
- **Next.js Docs:** https://nextjs.org/docs
- **Express Docs:** https://expressjs.com
- **Socket.io Docs:** https://socket.io/docs/v4

### When Stuck
1. Check relevant documentation file
2. Review similar implemented feature
3. Search error message
4. Ask Claude Code with context
5. Break problem into smaller steps

---

## 🎉 Ready to Start!

**Next Steps:**
1. Read through PRD.md to understand full scope
2. Set up development environment (Week 1 tasks)
3. Start with authentication module (Week 2 tasks)
4. Follow DEVELOPMENT_ROADMAP.md strictly

**Remember:**
- MVP in 6 months is achievable
- Focus on core features first
- Quality over quantity
- Test as you build
- Document decisions

**Let's build BroShaLege! 🚀**

---

**Document Status:** Ready for Development  
**Last Updated:** February 10, 2026  
**Next Review:** After Week 4
