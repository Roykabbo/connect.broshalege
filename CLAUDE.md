# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

BroShaLege ("Brother Share Knowledge") is an institutional social networking platform (LinkedIn + Skool for academic communities). Solo-dev project, 6-month MVP target.

**Runtime:** Node.js ≥20 + pnpm ≥9 on Windows 11 (developed on Node 22 + pnpm 10)

## Setup

```bash
# 1. Infrastructure - PostgreSQL 16 + Redis 7
docker-compose up -d

# 2. Environment files
# Copy backend/.env.example → backend/.env (DB, Redis, JWT, SMTP)
# Copy frontend-web/.env.example → frontend-web/.env (just NEXT_PUBLIC_API_URL=http://localhost:3000)

# 3. Install + generate Prisma client
pnpm install && pnpm db:generate

# 4. Run migrations
pnpm db:migrate
```

## Commands

```bash
# Development (run from repo root)
pnpm dev:backend              # ts-node-dev --respawn (port 3000)
pnpm dev:frontend             # next dev --port 3001 --webpack

pnpm build:backend            # tsc
pnpm build:frontend           # next build
pnpm build:shared             # tsc (shared types package — currently unused, src deleted)

# Linting & formatting
pnpm --filter backend lint    # eslint
pnpm --filter backend format  # prettier
pnpm lint                     # lint all workspaces
pnpm format                   # prettier across all workspaces

# Testing
pnpm --filter backend test                              # run all backend tests
pnpm --filter backend test -- --testPathPattern=auth     # run tests matching "auth"
pnpm test                                                # test all workspaces

# Database
pnpm db:generate              # prisma generate
pnpm db:migrate               # prisma migrate dev
pnpm db:seed                  # ts-node prisma/seed.ts
pnpm --filter backend db:studio  # prisma studio GUI
```

## Architecture

### Monorepo Layout

Three pnpm workspaces: `backend` (Express API on port 3000), `shared` (types + Zod validators — workspace stub exists but `src/` is deleted; WIP), `frontend-web` (Next.js 16 on port 3001).

The `shared` workspace package's `src/` directory has been deleted. Backend shared utilities (Prisma client, Redis, error classes, API response helpers, socket setup) now live in `backend/src/shared/`. The frontend still imports via `from "shared/src/types"` / `from "shared/src/validators"` deep imports using `transpilePackages: ['shared']` in `next.config.ts` — this is a known WIP gap.

**`backend/src/shared/` layout:**
- `cache/redis.ts` — ioredis singleton
- `constants/index.ts` — shared constants
- `database/prisma.ts` — PrismaClient singleton (stored on `globalThis`)
- `errors/app-error.ts` + `errors/index.ts` — error class hierarchy
- `socket/socket.ts` — Socket.io server setup and room/event logic
- `utils/api-response.ts` — `sendSuccess`, `sendError`, `buildPaginationMeta`

### Backend Request Flow

```
Request → helmet/cors/cookieParser → morgan → route matching
  → rateLimit (Redis-backed, per-IP) → validate(ZodSchema, source) → authenticate → authorize
  → controller (thin, try/catch → next(error)) → service (business logic, Prisma queries)
  → sendSuccess(res, data, status, meta?)
  → errorHandler catches: AppError → sendError | ZodError → 400 | Prisma P2002 → 409 | Prisma P2025 → 404 | unknown → 500
```

### Frontend Architecture

- **Next.js 16 App Router** with `src/` directory, Tailwind v4, shadcn/ui
- **State:** Zustand stores with `persist` middleware:
  - `auth-store.ts` — user + accessToken (only `user` persisted to localStorage; `accessToken` is ephemeral)
  - `institution-store.ts` — activeInstitutionId + activeInstitutionName (fully persisted to localStorage as `"broshalege-institution"`)
  - `message-store.ts` — activeConversationId, typingUsers map, unreadCount (no persist, ephemeral)
- **Real-time:** Socket.io via `SocketProvider` context. Connects with JWT token. On connect, server auto-joins the user to all their `group:<groupId>` rooms and their personal `user:<userId>` room. Events: `message:new`, `typing:start`, `typing:stop`, `messages:read`, `join_cr_lounge`, `cr_lounge:message`, `calendar:event_created`, `calendar:event_updated`, `group:announcement`.
- **File uploads:** API client interceptor auto-removes `Content-Type` header for FormData requests so axios can set multipart boundary.
- **API:** Axios client (`lib/api-client.ts`) with `withCredentials: true`, Bearer token injection, and 401 → silent refresh → retry interceptor
- **Auth flow:** `SessionProvider` wraps the app — on mount, waits for Zustand hydration (via `setTimeout(0)`), then if user exists but no token, calls refresh endpoint. Uses loading gate (`isReady` state) to block rendering until session is resolved.
- **Route protection:** Next.js middleware (`middleware.ts`) checks `refresh_token` cookie server-side. Public paths: `/login`, `/register`, `/forgot-password`, `/reset-password`. `components/auth-guard.tsx` exists on disk but is dead code — do not use it; it causes blank pages due to Zustand hydration race (returns `null` before persist hydration completes).
- **Data fetching:** React Query hooks per domain (`use-auth.ts`, `use-institutions.ts`, `use-memberships.ts`, `use-posts.ts`, `use-people.ts`, `use-conversations.ts`, `use-messages.ts`, `use-groups.ts`, `use-group-posts.ts`, `use-calendar.ts`)
- **Mobile navigation:** Sheet-based mobile sidebar (`mobile-sidebar.tsx`) triggered by hamburger button in header. Auto-closes on pathname change. Both student and institution layouts use it.
- **Institution switching:** `InstitutionSwitcher` component in sidebar shows verified memberships. Auto-selects first institution if none active. Validates active institution still exists. Dropdown for 2+ institutions, static display for 1, prompt for 0.

### Frontend Key Files (architectural — component files are discoverable via `components/`)

- `middleware.ts` — Route protection: checks `refresh_token` cookie, redirects unauthenticated to `/login`
- `providers/session-provider.tsx` — On mount: hydration wait → silent refresh if needed → loading gate
- `lib/api-client.ts` — Axios with 401 → silent refresh → retry interceptor (queues concurrent requests)
- `stores/auth-store.ts` — Zustand with persist (only `user` to localStorage; `accessToken` ephemeral)
- `stores/institution-store.ts` — Zustand with persist (activeInstitutionId + name to localStorage)
- `stores/message-store.ts` — Zustand (no persist): activeConversationId, typingUsers, unreadCount
- `providers/socket-provider.tsx` — Socket.io context: creates/destroys connection based on auth state
- `app/layout.tsx` — Root: QueryProvider → SessionProvider → Toaster
- `app/(dashboard)/layout.tsx` — Header + Sidebar + MobileSidebar + main content
- `app/(institution)/layout.tsx` — Header + InstitutionSidebar + MobileSidebar + institution admin content
- `services/` — API call wrappers per domain (auth, user, institution, membership, post, conversation, message, group, group-post, calendar)
- `hooks/` — React Query hooks per domain (use-auth, use-institutions, use-memberships, use-posts, use-people, use-conversations, use-messages, use-groups, use-group-posts, use-calendar)
- `components/membership/add-institution-dialog.tsx` — Two-step dialog (search → form with structure dropdowns) for students to request institution membership
- `components/calendar/CalendarView.tsx` — Student-facing calendar grid (institution=purple, group=amber, cancelled=red)

### API Versioning

Most routes mount at `/v1/<name>`: `/v1/auth`, `/v1/users`, `/v1/institutions`, `/v1/memberships`, `/v1/posts`, `/v1/uploads`, `/v1/conversations`, `/v1/notifications`. Health check at `/health`. Static files at `/uploads`.

The groups, calendar, group-posts, and cr-lounge modules mount at `/v1` (bare prefix in `app.use()`) and define their full paths inside the router:
- `/v1/groups/*`, `/v1/institutions/:institutionId/groups`
- `/v1/calendar/*`
- `/v1/cr-lounge/:institutionId/*`

### Backend Modules

Twelve modules implemented: `auth`, `users`, `institutions`, `memberships`, `posts`, `uploads`, `conversations`, `messages`, `groups`, `calendar`, `group-posts`, `cr-lounge`. Each lives in `modules/<name>/` with:
- `<name>.controller.ts` - Thin HTTP handlers. Always wrap in try/catch, call `next(error)`.
- `<name>.service.ts` - Business logic. Exported as singleton instance (`export const fooService = new FooService()`).
- `<name>.routes.ts` - Express Router. **Must** annotate type: `const router: RouterType = Router()` (avoids TS2742 in pnpm monorepo).
- `<name>.validators.ts` - Zod schemas. Export both the schema and its inferred type (`export type RegisterInput = z.infer<typeof RegisterSchema>`).

**Institutions module** — CRUD for institutions. `/me` route must be registered before `/:institutionId` to avoid UUID parsing conflict. Structure is stored as JSON (supports `faculties[]`, `departments[]`, or `grades[]` depending on institution type). Cross-module: institution routes import `membershipController` for `GET /:institutionId/memberships`. Also has `GET /:institutionId/members` for the student-facing people directory (no `authorize('INSTITUTION')` — membership check in service layer).

**Memberships module** — Students request membership to institutions; institution admins approve/reject/remove. Conditional Zod validation (`.refine()`) requires `student_id` and `enrollment_year` for STUDENT/ALUMNI roles. Unique constraint on `[user_id, institution_id]` — if previously rejected, the existing record is updated back to PENDING rather than creating a duplicate. On approval: if the membership includes `department` and `batch`, `autoCreateGroupAndAddStudent()` is called to upsert the group and add the student.

**Posts module** — Institution-scoped posts. `POST /` creates a post with optional file attachments via multipart `files` field (requires VERIFIED membership). `GET /` lists institution posts (ordered by pinned + created_at). `GET /user/:userId` lists a user's posts (scoped to institution if `institution_id` query param, otherwise PUBLIC only). `DELETE /:postId` for author or institution admin (also cleans up attached files from disk). Service batch-checks user likes for `is_liked` field.

**Uploads module** — File upload infrastructure. Uses multer with local disk storage (`./uploads/`). `POST /single` and `POST /multiple` create file records in the `File` table. `DELETE /:fileId` removes file from disk + DB (owner only). Sharp used for image thumbnails (300x300) and profile picture processing (400x400 JPEG). Static serving via `express.static`.

**Conversations module** — 1:1 messaging conversations. `POST /` creates or retrieves existing conversation (normalizes participant order for unique constraint, checks blocks). `GET /` lists conversations with last message, unread count, and other participant info. `GET /unread-count` returns total unread messages. Message routes nested: `GET/POST /:conversationId/messages`, `DELETE /messages/:messageId`.

**Messages** — Not a full module. Only `message.service.ts` exists (no controller, routes, or validators of its own). All message routes are nested in `conversation.routes.ts` and handled by `conversation.controller.ts`, which delegates to `messageService`. `message.service.ts` handles `sendMessage()` (verify participation, check blocks, process attachments, emit via Socket.io), `getMessages()` (paginated, auto-marks received as read), `deleteMessage()` (sender only).

**Groups module** — Class groups auto-created when a membership with `department` + `batch` is approved (`autoCreateGroupAndAddStudent()` upserts on `[institution_id, department, batch]`). Routes: `GET /institutions/:institutionId/groups`, `GET /groups/me`, `GET /groups/:groupId`, `GET /groups/:groupId/members`, `PATCH /groups/:groupId/assign-cr` (INSTITUTION only), `PATCH /groups/:groupId/remove-cr`, `PATCH /groups/:groupId/archive`. CR assignment uses a transaction: demotes current CR → elevates new CR → updates `group.cr_user_id` → creates `CR_ASSIGNED` notification. `verifyGroupAccess()` grants access to group members, CRs in the same institution, and institution admin.

**Calendar module** — Two event sources. `INSTITUTION` events: created by institution admin, visible to all institution members. `GROUP` events: created by the group's CR only. High-priority types (`CLASS_CANCELLED`, `CLASS_RESCHEDULED`) set `notification_priority: 'HIGH'` and create notifications immediately. `GET /calendar` returns merged events for the user's institution + their group (optionally all groups if CR/admin and `view_all_groups=true`). Emits `calendar:event_created` and `calendar:event_updated` to `group:<groupId>` Socket.io rooms.

**Group-Posts module** — Posts scoped to a group (distinct from institution-feed posts). Routes: `GET/POST /groups/:groupId/posts`, `PATCH /groups/:groupId/posts/:postId/pin`, `DELETE /groups/:groupId/posts/:postId/pin`, `DELETE /groups/:groupId/posts/:postId`, `POST /groups/:groupId/posts/:postId/comments`, `POST /groups/:groupId/posts/:postId/like`. Max 3 pinned posts (pin_order 1–3); pinning a slot evicts the current occupant in a transaction. Only CRs and admins can post `is_announcement: true`. Announcements emit `group:announcement` to `group:<groupId>` and create notifications for all members. Comments and likes are fully functional (`GroupComment`, `GroupPostLike`).

**Notifications module** — `GET /v1/notifications` (list, query: `page`, `limit`, `unread_only`). `GET /v1/notifications/unread-count`. `PATCH /v1/notifications/read-all`. `PATCH /v1/notifications/:notificationId/read`. Route ordering: `unread-count` and `read-all` registered before `/:notificationId` to avoid param conflicts. `emitNotification(notification)` is an exported helper in `notification.service.ts` — call it after `prisma.notification.create()` to push real-time updates to `user:<userId>` socket room. Triggered by: membership request (→ admin), membership approved/rejected (→ student), CR assigned (→ student, in group.service.ts via direct prisma + emit), group announcements (→ group members, bulk createMany), calendar events (→ members, bulk createMany). Frontend: `NotificationBell` in header, polls unread count every 30s + listens to `notification:new` socket event to `invalidateQueries(['notifications'])`.

**CR-Lounge module** — One lounge per institution (upserted on first access). Access restricted to active CRs and institution admin. `GET /cr-lounge/:institutionId` — lounge info + list of active CRs with their group name. `GET /cr-lounge/:institutionId/messages` — paginated messages (cursor via `before` timestamp), enriched with sender's group name. `POST /cr-lounge/:institutionId/messages` — CRs only (not admin). Real-time: client emits `join_cr_lounge` (institutionId) to join room; server validates CR/admin access then joins `cr_lounge:<loungeId>`; new messages emitted as `cr_lounge:message`.

### Backend Notable Dependencies (not covered by module docs)

- `bull` — Redis-backed job queue (installed, not yet wired up)
- `node-cron` — Scheduled tasks (installed, not yet wired up)
- `web-push` — Web Push API for browser push notifications (installed, not yet wired up)
- `nodemailer` — SMTP email (used by auth module for verify-email / password-reset)

### Validation Middleware

`validate(schema, source)` where `source` is `'body'` (default), `'query'`, or `'params'`. Replaces `req[source]` with parsed data. On failure, passes `ZodError` to `next()` which the error middleware formats.

### Auth Middleware

`authenticate` extracts Bearer token, verifies JWT, sets `req.user` (globally augmented via `declare global`). Payload shape: `{ sub: string, email: string, role: string }`.

`authorize(...roles)` checks `req.user.role` against allowed roles.

### Cookie-based Auth

- `refresh_token` cookie: `httpOnly`, `sameSite: lax`, `path: /` (changed from `/v1/auth` so Next.js middleware can detect it)
- Frontend refresh uses cookie (body `refresh_token` is optional in `RefreshTokenSchema`)
- Backend controller checks `req.body.refresh_token || req.cookies?.refresh_token`

### API Response Format

All responses use `sendSuccess(res, data, status, meta?)` / `sendError(res, code, message, status, details?)` from `backend/src/shared/utils/api-response.ts`. Shape: `{ success: boolean, data?: T, error?: { code, message, details? }, meta?: PaginationMeta }`. Use `buildPaginationMeta(page, limit, total)` for paginated endpoints.

### Error Hierarchy

`AppError` base class in `backend/src/shared/errors/app-error.ts`. Subclasses: `BadRequestError` (400), `UnauthorizedError` (401), `ForbiddenError` (403), `NotFoundError` (404), `ConflictError` (409), `RateLimitError` (429). Throw these from services; the global error middleware handles serialization.

### Singletons

- `prisma` from `backend/src/shared/database/prisma.ts` - PrismaClient stored on `globalThis` for dev hot-reload
- `redis` from `backend/src/shared/cache/redis.ts` - ioredis instance
- `io` from `backend/src/shared/socket/socket.ts` - Socket.io server instance
- `env` from `backend/src/config/environment.ts` - Zod-validated `process.env`

### Frontend Route Groups

- `(auth)` — Public pages: login, register, forgot-password, reset-password
- `(dashboard)` — Student/user pages: feed, group (class group feed), calendar, people, profile, profile/[userId] (public profile), messages, settings
- `(institution)` — Institution admin pages (all under `(institution)/institution/<page>`): dashboard (with create-institution form for first-time setup), structure, requests, members, groups (CR management), calendar (institution events), posts, settings, profile/[userId]

### Key User Flows

**Institution admin:** Register as INSTITUTION role → create Institution via dashboard (`useMyInstitution()` returns null until created) → configure structure (JSON: faculties/departments/grades) → review membership requests → manage members/posts.

**Student membership:** Search institutions via `AddInstitutionDialog` (two-step: search → form with dropdowns from institution structure JSON) → submit request (STUDENT/ALUMNI need student_id + enrollment_year) → admin approves/rejects → verified members appear in directory. If `department` and `batch` are set on approval, the student is auto-added to their class group.

**Groups & CR:** Institution admin goes to Groups page → sees auto-created groups (one per department+batch combination) → assigns a CR to each group. CR can post announcements, pin posts (up to 3), and create group calendar events. CR Lounge is accessible to all active CRs + the institution admin for cross-group coordination.

**Institution switching:** `InstitutionSwitcher` loads verified memberships → auto-selects first if none active → stores in `institution-store` (Zustand persisted). Feed, People, Group, Calendar, and other scoped pages read `activeInstitutionId`. Logout must call `clearActiveInstitution()`.

**Posts:** Scoped to active institution (VERIFIED membership required). Like/comment counts displayed but interaction on institution feed posts not yet implemented. Group posts have full like/comment/pin support.

**People directory:** Scoped to active institution. Search with 300ms debounce. Cards link to `/profile/[userId]` (public profile with institutions, work experience, posts).

## Known Gotchas

- `@types/jsonwebtoken` v9+ uses branded `StringValue` for `expiresIn` — use numeric seconds (e.g., `900` not `"15m"`)
- Express Router exports need `type Router as RouterType` annotation in pnpm monorepo to avoid TS2742 portability error
- Prisma build scripts need `pnpm.onlyBuiltDependencies` in root package.json (already configured)
- Docker Compose default creds: postgres/password, db name `broshalege`
- Rate limiter silently allows requests if Redis is down (fail-open)
- Backend compiles as CommonJS (`"module": "commonjs"`) with ES2022 target
- Path aliases configured (`@/*` → `src/*`, `@shared/*` → `../shared/src/*`) but not used in current backend code
- **shadcn CLI + pnpm workspace:** shadcn's internal `pnpm add` fails when `workspace:*` deps exist. Workaround: completely remove the `"shared": "workspace:*"` line from `frontend-web/package.json` (do NOT rename it), run `npx shadcn@latest add <components> --cwd frontend-web --yes`, then restore the line and `pnpm install`.
- **Next.js 16 middleware deprecation:** `middleware.ts` still works but shows a warning about migrating to `proxy`. Not blocking.
- **Zustand persist hydration:** `persist` uses `Promise.resolve()` internally even for sync localStorage, so state isn't hydrated until after first microtask. Use `setTimeout(0)` in `useEffect` to read post-hydration state. Do NOT use a client-side AuthGuard that returns `null` before hydration — it causes blank pages.
- **Frontend imports from shared:** Use `from "shared/src/types"` and `from "shared/src/validators"` (deep imports). `transpilePackages: ['shared']` is set in `next.config.ts`.
- **Express `req.params` typing:** In handlers that read params like `req.params.institutionId`, the type is `string | string[]`. Cast with `as string` — this matches the pattern used in `user.controller.ts`.
- **Next.js 16 dynamic params:** In dynamic routes like `[userId]/page.tsx`, `params` is a `Promise`. Use `React.use(params)` in client components to unwrap.
- **Institution store on logout:** Must call `useInstitutionStore.getState().clearActiveInstitution()` when logging out to avoid stale active institution on next login.
- **Express route ordering for institutions:** `GET /me` → `GET /` → `GET /:institutionId` → `GET /:institutionId/members` → `PATCH /:institutionId/structure` → `GET /:institutionId/memberships`. The `/members` route must come before `/memberships` to avoid conflicts.
- **Groups route ordering:** `GET /groups/me` must be registered before `GET /groups/:groupId` to avoid "me" being parsed as a UUID.
- **Socket.io async connection handlers MUST have try/catch:** Any `async` operation inside `io.on('connection', async (socket) => { ... })` that throws an unhandled promise rejection will crash the Node.js process (Node 15+). ts-node-dev --respawn restarts it, socket client reconnects (resetting its reconnection counter on success), creating an infinite crash loop. Always wrap DB queries in the connection handler with try/catch.
- **Prisma DLL lock on Windows:** `prisma generate` can't replace `query_engine-windows.dll.node` if the backend dev server is running. Must STOP backend first, run `pnpm db:generate`, then restart backend. The TS types ARE updated even when DLL is locked, but the runtime engine isn't — new model queries will throw at runtime until DLL is replaced.
- **Windows pnpm symlink watch → constant reloading:** webpack follows pnpm's symlinks to their REAL paths. `**/node_modules/**` ignore does NOT cover symlinked workspace packages. `next.config.ts` explicitly ignores `'**/shared/**'` in `watchOptions.ignored`, and uses `poll: 500` + `aggregateTimeout: 300`. Backend dev script already includes `--ignore-watch ../shared` (and `--transpile-only`) — do not remove these flags.
- **Turbopack crashes on Windows with PostCSS (0xc0000142):** Turbopack spawns a child Node.js process for PostCSS/Tailwind processing; this child crashes with 0xc0000142 (DLL init failure) on Windows. The frontend dev script uses `--webpack` flag (`next dev --port 3001 --webpack`) to avoid this. Do not remove `--webpack` from the dev script.
- **Stale frontend-web/pnpm-lock.yaml:** In a pnpm workspace, only ONE lockfile at the repo root should exist. A `frontend-web/pnpm-lock.yaml` will confuse workspace root detection. Delete it if found.

## Naming Conventions

- **Files:** dot-separated (`auth.service.ts`) or kebab-case (`use-auth.ts`)
- **Variables/functions:** camelCase | **Classes:** PascalCase | **Constants:** UPPER_SNAKE_CASE
- **DB columns:** snake_case | **API endpoints:** kebab-case (`/api/user-profiles`)

## Design System

Primary: Copper `#cc7722` | Secondary: Purple `#a855f7` | Neutrals: Tailwind stone palette. shadcn/ui + Lucide icons. Full spec in `documents/DESIGN_SYSTEM.md`.

## Project Status

**Completed:** Monorepo setup, Docker (Postgres + Redis), Prisma schema + migrations, shared types package, auth module (register/login/refresh/logout/verify-email/password-reset), users module (profile CRUD + profile picture upload), institutions module (create/search/structure/members), memberships module (request/approve/reject/remove), posts module (create/list/delete with file attachments), file upload infrastructure (multer + sharp, local disk storage, 50MB limit, profile pictures, post attachments), real-time messaging (Socket.io, conversations, messages, typing indicators, read receipts, file attachments), groups module (auto-creation from membership approval, CR assignment/removal/archive, group member management), group-posts module (posts/announcements/pin-up-to-3/comments/likes within a group), calendar module (institution and group events, high-priority CLASS_CANCELLED/RESCHEDULED, socket notifications), CR Lounge (CR-only real-time chat per institution), notifications module (list/unread-count/mark-read/mark-all-read, real-time via socket, triggered by membership approve/reject/request + CR assignment + announcements + calendar events), notification bell in header (unread badge, dropdown panel, real-time updates), Next.js 16 frontend with auth pages, student dashboard (feed/group/calendar/people/profile/messages/settings), institution admin dashboard (create/structure/requests/members/groups/calendar/posts), mobile navigation, institution switching, people directory, public profile page, messaging UI (split-pane conversation list + message thread).

**Not yet implemented:** Comments/likes on institution feed posts (counts display but no backend interaction), search & discovery, work experience CRUD, mobile app.

## Reference Docs

All design documents live in `documents/`: PRD, technical architecture, database schema, API specification, development roadmap, getting started guide, design system.

## Production Deployment

**VPS:** `72.61.255.22` (Ubuntu 24.04.3 LTS) — SSH as `root`
**Live URL:** `https://connect.broshalege.com` (SSL via Let's Encrypt, auto-renews)

### Port Layout

| Port | Service | PM2 name |
|------|---------|----------|
| 3001 | Old broshalege.com frontend (`/var/www/broshalege`) | `broshalege-old` |
| 3002 | New connect frontend (`/opt/broshalege/frontend-web`) | `broshalege-frontend` |
| 4000 | New backend API (`/opt/broshalege/backend`) | `broshalege-backend` |
| 5432 | PostgreSQL 16 (Docker) | — |
| 6379 | Redis 7 (Docker) | — |

Nginx at port 80/443 proxies:
- `broshalege.com` → port 3001 (old project, untouched)
- `connect.broshalege.com` → port 3002 (frontend) + `/v1/`, `/health`, `/uploads/`, `/socket.io/` → port 4000 (backend)

### App directory on VPS

```
/opt/broshalege/          ← monorepo root (code lives here)
  backend/                ← compiled to backend/dist/
  frontend-web/           ← built to frontend-web/.next/
  ecosystem.config.js     ← PM2 config
  docker-compose.yml      ← Postgres + Redis
```

### Key production env values

- `backend/.env`: `PORT=4000`, `NODE_ENV=production`, `CORS_ORIGINS=https://connect.broshalege.com`, `DATABASE_URL=postgresql://postgres:password@localhost:5432/broshalege`
- `frontend-web/.env`: `NEXT_PUBLIC_API_URL=https://connect.broshalege.com`

### Deploying updates

```bash
# 1. On local: build archive (from monorepo root)
tar -czf /tmp/broshalege.tar.gz \
  --exclude='./node_modules' --exclude='./backend/node_modules' \
  --exclude='./frontend-web/node_modules' --exclude='./shared/node_modules' \
  --exclude='./.git' --exclude='./backend/dist' \
  --exclude='./frontend-web/.next' --exclude='./backend/uploads' \
  .

# 2. Upload
scp /tmp/broshalege.tar.gz root@72.61.255.22:/tmp/
ssh root@72.61.255.22 "cd /opt/broshalege && tar -xzf /tmp/broshalege.tar.gz"

# 3. On VPS: install, build, restart
ssh root@72.61.255.22
cd /opt/broshalege
pnpm install --frozen-lockfile
pnpm db:generate
npx prisma migrate deploy   # production migrations (not migrate dev)
pnpm build:backend
pnpm build:frontend         # NEXT_PUBLIC_API_URL is read from frontend-web/.env at build time
pm2 restart broshalege-backend broshalege-frontend
```

### PM2 management

```bash
pm2 list                                  # status of all processes
pm2 logs broshalege-backend --lines 50    # backend logs
pm2 logs broshalege-frontend --lines 50   # frontend logs
pm2 restart broshalege-backend            # restart backend only
pm2 restart broshalege-frontend           # restart frontend only
pm2 save                                  # persist process list across reboots
```

### Infrastructure

```bash
# Docker (Postgres + Redis) — started automatically on boot
cd /opt/broshalege && docker compose up -d
docker compose ps       # check containers
docker compose down     # stop containers

# Nginx
nginx -t                # test config
nginx -s reload         # reload without downtime
# Configs: /etc/nginx/sites-available/connect.broshalege.com
#          /etc/nginx/sites-enabled/connect.broshalege.com
```

### next.config.ts production notes

- `turbopack: {}` — required to silence Next.js 16 conflict between webpack dev config and Turbopack build
- `typescript: { ignoreBuildErrors: true }` — shared package types are stubs (`export {}`), causing implicit `any` errors at build time. Runtime is unaffected.
- `eslint` key was removed (not supported in Next.js 16 config)
