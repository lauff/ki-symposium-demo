# Domain Model

## Entities

### User
| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| name | string | Full name |
| email | string | Unique email address |
| password | string | Bcrypt hash |
| phone | string? | Optional phone number |
| role | CITIZEN \| VOLUNTEER | User role |

**Invariants:**
- Email must be unique across all users
- Password must be bcrypt-hashed before storage
- A user has exactly one role in MVP

### RepairRequest
| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| title | string | Short description of the problem |
| category | RepairCategory | Type of item to repair |
| description | string | Detailed problem description |
| photos | string[] | Array of photo URLs |
| status | RepairStatus | Current lifecycle status |
| notes | string? | Volunteer notes |
| createdByUserId | UUID | The citizen who created it |
| claimedByVolunteerId | UUID? | The volunteer who claimed it |
| scheduledEventId | UUID? | The event it's scheduled for |

**Status Lifecycle:**
```
SUBMITTED → REVIEWED → SCHEDULED → IN_REPAIR → REPAIRED
     ↓           ↓          ↓
  CANCELLED  CANCELLED  CANCELLED
                                  ↓
                          NOT_REPAIRABLE
```

**Invariants:**
- Citizen can cancel only in SUBMITTED, REVIEWED, or SCHEDULED states
- Volunteer can only transition status forward (no backwards)
- IN_REPAIR requires a scheduledEventId to be set
- Scheduling automatically sets status to SCHEDULED

### RepairEvent
| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| title | string | Event name |
| location | string | Physical location |
| startAt | DateTime | Event start time |
| endAt | DateTime | Event end time |
| capacity | int | Maximum number of repair items |
| volunteerOwnerId | UUID | Volunteer who created the event |

**Invariants:**
- endAt must be after startAt
- Cannot schedule more items than capacity (non-CANCELLED count)
- Only the owner can edit or delete an event

## Enumerations

### RepairCategory
- ELECTRONICS
- SMALL_APPLIANCE
- TEXTILE
- BIKE
- WOOD
- OTHER

### RepairStatus
- SUBMITTED – Citizen has submitted the request
- REVIEWED – Volunteer has reviewed and claimed it
- SCHEDULED – Assigned to a specific event
- IN_REPAIR – Currently being repaired at an event
- REPAIRED – Successfully repaired
- NOT_REPAIRABLE – Could not be repaired
- CANCELLED – Request was cancelled
