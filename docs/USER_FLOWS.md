# User Flows

## Citizen Flows

### Registration
1. Visit `/auth/register`
2. Select "Besucher" role
3. Enter name, email, password (and optional phone)
4. Submit → redirected to `/auth/login?registered=1`
5. Log in with new credentials
6. Redirected to `/citizen/requests`

### Submit a Repair Request
1. Go to `/citizen/requests`
2. Click "Neue Anfrage"
3. Fill in: title, category, description, optional photos
4. Submit → request created with SUBMITTED status
5. Redirected to requests list

### View Request Status
1. Go to `/citizen/requests`
2. See all your requests with status badges
3. Click "Details" on any request
4. View status timeline, volunteer notes, scheduled event info

### Cancel a Request
1. Open a request detail page
2. If status is SUBMITTED, REVIEWED, or SCHEDULED: "Stornieren" button is visible
3. Click "Stornieren" → confirmation dialog
4. Confirm → status changes to CANCELLED

## Volunteer Flows

### Login
1. Visit `/auth/login`
2. Enter volunteer credentials
3. Redirected to `/volunteer/dashboard`

### View Dashboard
1. See KPIs: counts by status
2. See next upcoming event
3. Quick actions: view new requests or create event

### Create an Event
1. Go to `/volunteer/events/new`
2. Enter: title, location, start/end datetime, capacity
3. Submit → event created, redirected to events list

### Edit/Delete an Event
1. Go to `/volunteer/events/[id]`
2. If you are the owner: "Bearbeiten" button toggles inline edit form
3. Update fields, click "Speichern"
4. Or click "Löschen" to delete (all scheduled items unscheduled first)

### Claim a Repair Request
1. Go to `/volunteer/requests`
2. Filter by status SUBMITTED to see new requests
3. Click "Details" on a request
4. Click "Anfrage übernehmen"
5. Request is now claimed by you, status → REVIEWED

### Schedule a Request
1. Open a claimed request detail page
2. Select an event from dropdown (only events with free capacity shown)
3. Click "Einplanen" → status → SCHEDULED

### Update Status During/After Repair
1. Open a request detail page
2. Optionally add notes
3. Click "→ In Reparatur" button (requires event to be set)
4. After repair: click "→ Repariert" or "→ Nicht reparierbar"

## Route Protection

| Route | Access |
|-------|--------|
| `/` | Public |
| `/auth/login` | Public (redirects if logged in) |
| `/auth/register` | Public (redirects if logged in) |
| `/citizen/*` | CITIZEN role only |
| `/volunteer/*` | VOLUNTEER role only |
