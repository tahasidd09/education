# EduCore ERP — Backend Foundation (Phase 1)

This is the **foundation layer** of the EduCore ERP multi-tenant school
management SaaS: database schema, authentication, tenant isolation, RBAC,
and one fully-wired vertical slice (Super Admin school provisioning +
tenant-scoped Student module) that establishes the pattern every later
module (Fees, Attendance, Results, Notices, Timetable...) will follow.

Everything here is real, runnable code — not scaffolding stubs. It has been
manually reviewed for internal consistency (import paths, Prisma relation
names, composite unique keys, type flow through the middleware chain), but
**this sandbox has no internet access**, so `npm install` / `prisma generate`
/ `tsc --build` could not be executed here to give you a live compiler
green-light. Run the steps below on your machine as the final check —
if anything doesn't compile, tell me the error and I'll fix it immediately.

## What's implemented

- **Prisma schema** (`backend/prisma/schema.prisma`): School (tenant), User/RBAC,
  AcademicSession, Class/Section, Student/Teacher/Parent, Enrollment,
  Attendance, Fee Structure/Invoice/Payment, ExamResult, Notice, RefreshToken,
  AuditLog. Every tenant-owned table carries `schoolId` and is indexed on it.
- **Auth**: JWT access + refresh tokens, refresh-token rotation, hashed
  refresh-token storage, bcrypt password hashing, login rate limiting.
- **Tenant isolation**: `requireTenant` middleware derives the tenant strictly
  from the verified JWT (never from client input), and every service function
  takes `tenantId` as its first argument and filters every query by it.
- **RBAC**: `requireRole(...)` guard + `requireSuperAdmin` for platform-level
  routes, matching the SUPER_ADMIN / SCHOOL_ADMIN / TEACHER / PARENT roles.
- **Super Admin module**: create/list/get/update/suspend/delete schools —
  school creation atomically provisions the tenant + its first School Admin.
- **Student module**: tenant-scoped CRUD template showing the exact pattern
  (`requireAuth → requireTenant → requireRole → validate → handler → service`)
  to copy for every future module.
- **Docker Compose**: Postgres + API, ready for `docker compose up`.
- **Seed script**: creates the Super Admin (`superadmin@system.com` / `demo123`)
  and a demo school (subdomain `demo123`, admin login `demo123` / `demo123`)
  with a sample session/class/section, matching the spec's demo credentials.

## Run it locally

```bash
cd backend
cp .env.example .env
# Edit .env — JWT_ACCESS_SECRET / JWT_REFRESH_SECRET must each be a random 32+ char string.
# Generate one quickly with: node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"

npm install
npx prisma migrate dev --name init
npm run prisma:seed
npm run dev
```

API will be live at `http://localhost:4000/api/v1/health`.

### Try it

```bash
# Super Admin login (no schoolSubdomain)
curl -X POST http://localhost:4000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"superadmin@system.com","password":"demo123"}'

# School Admin login (schoolSubdomain required)
curl -X POST http://localhost:4000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"schoolSubdomain":"demo123","username":"demo123","password":"demo123"}'
```

Use the returned `accessToken` as `Authorization: Bearer <token>` to call
`/api/v1/superadmin/schools` (Super Admin) or `/api/v1/school/students`
(School Admin/Teacher/Parent).

## Run with Docker

```bash
export JWT_ACCESS_SECRET=$(node -e "console.log(require('crypto').randomBytes(32).toString('hex'))")
export JWT_REFRESH_SECRET=$(node -e "console.log(require('crypto').randomBytes(32).toString('hex'))")
docker compose up --build
```

Then run `npx prisma migrate deploy && npm run prisma:seed` inside the `api`
container (or against the exposed Postgres port) once it's healthy.

## What's next (not yet built)

Frontend (Next.js dashboard), Teacher/Parent modules, Attendance, Fees,
Results, Receipts (PDF), Notices, Timetable, Backup/Restore, WhatsApp/Email
integration, CI/CD, and full test suite. Each should be added as its own
vertical slice following the Student-module pattern — say which one you want
next and I'll build it the same way: schema (if new) → service → controller
→ routes → wired in `app.ts`.
