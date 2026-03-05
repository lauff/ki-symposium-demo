# Architecture

## Overview

Repair Café is a monorepo with a single Next.js application in `apps/web`.

```
repair-cafe/
  apps/
    web/           # Next.js 14 App Router application
      app/         # Pages, layouts, and server actions
      components/  # React UI components
      lib/         # Domain logic, DB client, auth, utilities
      prisma/      # Schema, migrations, seed
      tests/       # Vitest tests
  docs/            # Documentation
  docker-compose.yml
  Makefile
```

## Technology Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Next.js 14 App Router (React 18) |
| Styling | Tailwind CSS + shadcn/ui |
| Backend | Next.js Server Actions |
| Database | PostgreSQL 16 |
| ORM | Prisma 5 |
| Auth | Auth.js v5 (NextAuth) with Credentials |
| Validation | Zod |
| Forms | React Hook Form |
| Testing | Vitest + Testing Library |
| Container | Docker + docker-compose |

## Layers

### 1. Presentation Layer (`app/` + `components/`)
- Server Components for read-heavy pages (data fetching directly in component)
- Client Components for interactive elements (forms, buttons with side effects)
- Layouts enforce authentication and role-based navigation

### 2. Application Layer (`app/actions/`)
- Server Actions handle all mutations
- Input validation with Zod
- Authorization checks in every action
- Cache invalidation via `revalidatePath`

### 3. Domain Layer (`lib/domain/`)
- Pure TypeScript types and business rules
- `RepairRequestDomainService` encapsulates status transition logic
- No database dependencies (easily testable)

### 4. Infrastructure Layer (`lib/db.ts`, `lib/auth.ts`, `lib/upload.service.ts`)
- Prisma client singleton for PostgreSQL
- Auth.js configuration with bcrypt
- Upload service abstraction (local FS, swappable to S3)

## Auth Flow

1. User submits credentials via `/auth/login`
2. Auth.js Credentials provider validates email+password via Prisma
3. JWT token is created with `id` and `role`
4. Middleware reads JWT on every request and enforces role-based access
5. Server Components and Actions use `auth()` to get current session

## Data Flow (Read)

```
Browser → Server Component → Prisma → PostgreSQL
                ↓
         HTML rendered on server → sent to browser
```

## Data Flow (Write)

```
Browser → Server Action (validation + auth check) → Prisma → PostgreSQL
                                                          ↓
                                              revalidatePath → cache cleared
                                                          ↓
                                            Next.js re-renders affected pages
```
