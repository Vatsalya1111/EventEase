# Database Design — EventEase AI

## 1. Overview

EventEase AI uses **MongoDB** as its primary persistent database, interfaced through the **Mongoose ODM (Object Data Modeling)** library.

MongoDB's flexible document model allows rich nested subdocuments and high-throughput reads, while Mongoose provides strict schema validation, type casting, middleware lifecycle hooks, and relationship management via document referencing (`ObjectId`).

---

## 2. Entity-Relationship (ER) Diagram

```mermaid
erDiagram
    USER ||--o{ EVENT : "creates (Admin)"
    USER ||--o{ REGISTRATION : "registers for (Student)"
    EVENT ||--o{ REGISTRATION : "has participants"

    USER {
        ObjectId _id PK
        string name "min 2, max 100"
        string email UK "unique, normalized lowercase"
        string passwordHash "bcrypt hashed salt 10"
        string role "student | admin"
        date createdAt
        date updatedAt
    }

    EVENT {
        ObjectId _id PK
        string title "min 3, max 200"
        string description "markdown or plain text"
        string category "Technical, Cultural, Sports, etc."
        date eventDate "UTC timestamp, indexed"
        string startTime "e.g. 10:00 AM"
        string endTime "e.g. 04:00 PM"
        string venue "max 200 chars"
        string organizer "max 150 chars"
        string imageUrl "optional banner url"
        int capacity "min 1, max 10000"
        string status "draft | published | cancelled"
        ObjectId createdBy FK "references User._id"
        date createdAt
        date updatedAt
    }

    REGISTRATION {
        ObjectId _id PK
        ObjectId student FK "references User._id"
        ObjectId event FK "references Event._id"
        string status "registered | cancelled | attended"
        date registeredAt "defaults to Date.now"
        date createdAt
        date updatedAt
    }
```

---

## 3. Collection Specifications

### 3.1 `users` Collection

Stores authenticated account profiles for both students and faculty administrators.

| Field | Type | Required | Unique | Default | Description |
|---|---|---|---|---|---|
| `_id` | `ObjectId` | Yes | Yes | Auto | Unique MongoDB Document ID |
| `name` | `String` | Yes | No | — | Full name of student or administrator (2–100 chars) |
| `email` | `String` | Yes | Yes | — | Normalized lowercase unique email address |
| `passwordHash` | `String` | Yes | No | — | bcrypt hashed password string (never returned in API responses) |
| `role` | `String` | Yes | No | `'student'` | Enum: `['student', 'admin']` |
| `createdAt` | `Date` | Yes | No | Auto | Timestamp of account creation |
| `updatedAt` | `Date` | Yes | No | Auto | Timestamp of last account modification |

**Indexes on `users`:**
- `{ email: 1 }` (Unique): Ensures no duplicate accounts can be created with the same email address.
- `{ role: 1 }`: Accelerated filtering for administrative reports.

---

### 3.2 `events` Collection

Stores all college campus events created and managed by administrators.

| Field | Type | Required | Unique | Default | Description |
|---|---|---|---|---|---|
| `_id` | `ObjectId` | Yes | Yes | Auto | Unique Event ID |
| `title` | `String` | Yes | No | — | Event title (3–200 characters) |
| `description` | `String` | Yes | No | — | Complete event details, agenda, and instructions |
| `category` | `String` | Yes | No | — | Enum: `['Technical', 'Cultural', 'Sports', 'Workshop', 'Seminar', 'Hackathon', 'Other']` |
| `eventDate` | `Date` | Yes | No | — | Scheduled date of event (stored in UTC) |
| `startTime` | `String` | Yes | No | — | Human-readable start time (e.g., `10:00 AM`) |
| `endTime` | `String` | Yes | No | — | Human-readable end time (e.g., `04:30 PM`) |
| `venue` | `String` | Yes | No | — | Campus hall, lab, or auditorium |
| `organizer` | `String` | Yes | No | — | Hosting department, club, or council |
| `imageUrl` | `String` | No | No | `''` | Optional image banner URL |
| `capacity` | `Number` | Yes | No | — | Maximum participant seats allowed (1–10000) |
| `status` | `String` | Yes | No | `'draft'` | Enum: `['draft', 'published', 'cancelled']` |
| `createdBy` | `ObjectId` | Yes | No | — | Reference to `User._id` of the creating administrator |
| `createdAt` | `Date` | Yes | No | Auto | Event creation timestamp |
| `updatedAt` | `Date` | Yes | No | Auto | Event last update timestamp |

**Indexes on `events`:**
- `{ eventDate: 1, status: 1 }`: Optimized for date filtering (upcoming vs past) on published events.
- `{ category: 1, status: 1 }`: Fast category-specific browsing on the events portal.
- `{ title: 'text', description: 'text' }`: MongoDB text index supporting keyword search across title and description.

---

### 3.3 `registrations` Collection

Records student registrations and attendance for events.

| Field | Type | Required | Unique | Default | Description |
|---|---|---|---|---|---|
| `_id` | `ObjectId` | Yes | Yes | Auto | Unique Registration Record ID |
| `student` | `ObjectId` | Yes | No | — | Reference to `User._id` |
| `event` | `ObjectId` | Yes | No | — | Reference to `Event._id` |
| `status` | `String` | Yes | No | `'registered'` | Enum: `['registered', 'cancelled', 'attended']` |
| `registeredAt` | `Date` | Yes | No | `Date.now` | Timestamp when student reserved the seat |
| `createdAt` | `Date` | Yes | No | Auto | Record creation timestamp |
| `updatedAt` | `Date` | Yes | No | Auto | Status update timestamp (e.g., attendance marked) |

**Indexes on `registrations`:**
- `{ event: 1, status: 1 }`: Highly efficient count queries for calculating real-time occupied seats and participant lists.
- `{ student: 1, status: 1 }`: Fast lookup of student active passes.
- **Unique Partial Index:**
  ```javascript
  {
    student: 1,
    event: 1
  },
  {
    unique: true,
    partialFilterExpression: { status: { $in: ['registered', 'attended'] } }
  }
  ```
  *Design Rationale:* This partial unique index guarantees that a student cannot have multiple active registrations for the same event, but still allows re-registering if they previously cancelled their registration.

---

## 4. Business Rules & Registration Integrity

1. **Publication Verification**: Students may only register for events where `status === 'published'`. If an event is draft or cancelled, registration attempts are rejected with HTTP 400.
2. **Future Date Verification**: Events where `eventDate` is before the current day cannot accept registrations.
3. **Capacity Enforcement**:
   - Active registrations are calculated via:
     $$\text{activeCount} = \text{count}(\text{status} \in [\text{'registered'}, \text{'attended'}])$$
   - If $\text{activeCount} \ge \text{capacity}$, registration is blocked with:
     `"Registration closed: This event has reached its maximum capacity."`
4. **Cancellation Rules**:
   - Students can only cancel their own registrations.
   - When cancelled, the registration record is transitioned to `status: 'cancelled'` rather than hard-deleted. This preserves historical telemetry for analytics while immediately releasing the seat for other students.
5. **Attendance Verification**:
   - Only administrators have authorization to update participant status to `attended`.
