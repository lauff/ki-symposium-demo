# Assumptions & Design Decisions

## Authentication
- **Auth.js v5 beta** is used with JWT strategy (no database sessions) for simplicity.
- Password hashing uses bcrypt with 10 rounds.
- A user can only have one role (CITIZEN or VOLUNTEER) in MVP. Multi-role support is noted in ROADMAP.

## File Uploads
- Photos are stored on the local filesystem under `public/uploads/`.
- The upload service is abstracted behind a service module (`lib/upload.service.ts`) so it can be swapped to S3/R2 without changing callers.
- Maximum file size: 4MB per image. Allowed types: JPEG, PNG, WEBP, GIF.

## Server Actions vs. Route Handlers
- **Server Actions** are used exclusively for mutations (create, update, delete, status changes).
- **Server Components** are used for all data reads (no separate API layer needed for UI).
- This avoids a separate REST API layer and keeps the codebase simpler.
- Documented in `docs/API.md`.

## Role Separation
- Citizens and Volunteers have fully separated routes (`/citizen/*` and `/volunteer/*`).
- Middleware enforces role-based access.
- In MVP, a user cannot be both roles simultaneously.

## Language
- The UI is in German (de-DE) to match the Repair Café community in German-speaking countries.
- Error messages and labels are all in German.

## Capacity Enforcement
- Event capacity counts only non-CANCELLED requests.
- Scheduling an already-CANCELLED item into an event resets it to SCHEDULED.

## Scheduling Rules
- An item in SUBMITTED or REVIEWED status can be scheduled directly.
- Scheduling automatically sets the status to SCHEDULED.
- IN_REPAIR requires a scheduled event (cannot skip scheduling step).

## Seed Data
- Passwords for seed users are intentionally simple (citizen123, volunteer123) for demo purposes only.
- These should never be used in production.

## Missing Features (intentionally deferred)
- Email notifications (noted in ROADMAP)
- Volunteer invitation/approval flow
- Multi-café support
- Statistics/reporting dashboards
- Password reset flow
