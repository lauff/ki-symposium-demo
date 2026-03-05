# API Documentation

## Approach: Server Actions

This application uses **Next.js Server Actions** exclusively for mutations.
Server Components handle all reads directly via Prisma.

**Rationale:**
- Reduces boilerplate compared to REST API routes
- Automatic CSRF protection built into Server Actions
- Type-safe end-to-end without manual API client code
- Simpler error handling with direct return values

## Server Actions

### Auth Actions (`app/actions/auth.actions.ts`)

#### `registerUser(data: RegisterInput)`
Registers a new user.
- Input: `{ name, email, password, phone?, role }`
- Returns: `{ success: true }` or `{ error: string }`
- Hashes password with bcrypt before storing

#### `loginUser(email, password)`
Authenticates a user (delegates to Auth.js signIn).
- Returns: `{ success: true }` or `{ error: string }`

#### `logoutUser()`
Signs out the current user and redirects to home.

### Repair Request Actions (`app/actions/repair-request.actions.ts`)

#### `createRepairRequest(formData: FormData)`
Creates a new repair request. Requires CITIZEN role.
- FormData fields: `title`, `category`, `description`, `photos[]`
- Returns: `{ success: true, id: string }` or `{ error: string }`

#### `cancelRepairRequest(requestId: string)`
Cancels a repair request. Citizen can cancel own requests.
- Validates: Status must be SUBMITTED, REVIEWED, or SCHEDULED
- Returns: `{ success: true }` or `{ error: string }`

#### `claimRepairRequest(requestId: string)`
Volunteer claims a repair request. Requires VOLUNTEER role.
- Sets `claimedByVolunteerId` and transitions to REVIEWED
- Returns: `{ success: true }` or `{ error: string }`

#### `unclaimRepairRequest(requestId: string)`
Volunteer releases a claimed request. Must be claimed by caller.
- Resets to SUBMITTED, clears event assignment
- Returns: `{ success: true }` or `{ error: string }`

#### `scheduleRepairRequest(requestId, eventId)`
Schedules a request to an event. Requires VOLUNTEER role.
- Validates: Event must have remaining capacity
- Transitions request to SCHEDULED
- Returns: `{ success: true }` or `{ error: string }`

#### `updateRepairRequestStatus(requestId, newStatus, notes?)`
Updates request status. Requires VOLUNTEER role.
- Validates: Transition must be allowed by domain rules
- Validates: IN_REPAIR requires a scheduled event
- Returns: `{ success: true }` or `{ error: string }`

### Repair Event Actions (`app/actions/repair-event.actions.ts`)

#### `createRepairEvent(formData: FormData)`
Creates a new repair event. Requires VOLUNTEER role.
- FormData: `title`, `location`, `startAt`, `endAt`, `capacity`
- Validates: endAt must be after startAt
- Returns: `{ success: true, id: string }` or `{ error: string }`

#### `updateRepairEvent(eventId, formData)`
Updates an existing event. Must be event owner.
- Same validation as create
- Returns: `{ success: true }` or `{ error: string }`

#### `deleteRepairEvent(eventId)`
Deletes an event. Must be event owner.
- Unschedules all items before deletion
- Returns: `{ success: true }` or `{ error: string }`
