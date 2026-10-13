# REST API Documentation — EventEase AI

## 1. Overview & Base Configuration

- **Base URL (Local)**: `http://localhost:5000/api`
- **Data Format**: `application/json`
- **Authentication**: JWT transmitted via HTTP-only cookie (`token`) or HTTP `Authorization` header (`Bearer <token>`).

---

## 2. API Endpoints Summary

| Method | Endpoint | Auth Required | Role | Description |
|---|---|---|---|---|
| `GET` | `/api/health` | No | Any | System health and database connection status |
| `POST` | `/api/auth/register` | No | Any | Register a new student account |
| `POST` | `/api/auth/login` | No | Any | Authenticate student or admin and receive token |
| `POST` | `/api/auth/logout` | No | Any | Clear authentication cookie |
| `GET` | `/api/auth/me` | Yes | Any | Retrieve authenticated profile |
| `GET` | `/api/events` | Optional | Any | Browse published events with filters & pagination |
| `GET` | `/api/events/:id` | Optional | Any | View full event details and seat counts |
| `POST` | `/api/events/:id/register` | Yes | Student | Register student for an event |
| `POST` | `/api/events` | Yes | Admin | Create a new campus event |
| `PUT` | `/api/events/:id` | Yes | Admin | Edit event details and capacity |
| `PATCH` | `/api/events/:id/status` | Yes | Admin | Change event status (`draft`, `published`, `cancelled`) |
| `DELETE` | `/api/events/:id` | Yes | Admin | Delete event (if no active registrations exist) |
| `GET` | `/api/registrations/my` | Yes | Student | Retrieve student's registrations history |
| `DELETE` | `/api/registrations/:id` | Yes | Student | Cancel student's own registration |
| `GET` | `/api/admin/events/:id/registrations`| Yes | Admin | Retrieve participants for a specific event |
| `GET` | `/api/admin/registrations` | Yes | Admin | Retrieve recent registrations across all events |
| `PATCH` | `/api/admin/registrations/:id/status`| Yes | Admin | Update participant status (`attended`, `cancelled`, etc.) |
| `GET` | `/api/admin/analytics/overview` | Yes | Admin | Retrieve high-level event and attendance metrics |
| `GET` | `/api/admin/analytics/registrations` | Yes | Admin | Retrieve registration progression trends |
| `GET` | `/api/admin/analytics/categories` | Yes | Admin | Retrieve event and registration breakdown by category |
| `POST` | `/api/ai/generate-description` | Yes | Admin | Generate event description using Google Gemini AI |

---

## 3. Endpoint Specifications & Samples

### 3.1 Authentication

#### `POST /api/auth/register`
Creates a student account. Passwords are automatically hashed with bcrypt.

**Request Body:**
```json
{
  "name": "Diya Sengupta",
  "email": "diya@eventease.edu",
  "password": "SecurePassword123"
}
```

**Response (201 Created):**
```json
{
  "success": true,
  "message": "Account created successfully. Welcome to EventEase AI!",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "67ad108f918e1d5e38fa9102",
    "name": "Diya Sengupta",
    "email": "diya@eventease.edu",
    "role": "student"
  }
}
```

---

#### `POST /api/auth/login`
Authenticates a student or admin. Sets HTTP-only cookie and returns user object with token.

**Request Body:**
```json
{
  "email": "admin@eventease.edu",
  "password": "Admin@123"
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Login successful.",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "67ad108f918e1d5e38fa9100",
    "name": "Prof. Vikram Sharma",
    "email": "admin@eventease.edu",
    "role": "admin"
  }
}
```

---

### 3.2 Events

#### `GET /api/events`
Returns paginated list of published events with calculated available seats.

**Query Parameters:**
- `page`: Page number (default: 1)
- `limit`: Items per page (default: 9)
- `search`: Keyword for title, description, venue, or organizer
- `category`: Filter by category (e.g., `Technical`, `Workshop`, `Cultural`)
- `dateFilter`: `upcoming`, `past`, or `all`
- `sort`: `eventDate_asc`, `eventDate_desc`, `newest`

**Response (200 OK):**
```json
{
  "success": true,
  "events": [
    {
      "_id": "67ad108f918e1d5e38fa910a",
      "title": "HackCampus 2026: 24-Hour National Hackathon",
      "description": "Join the most anticipated coding marathon of the year...",
      "category": "Hackathon",
      "eventDate": "2026-11-20T03:30:00.000Z",
      "startTime": "09:00 AM",
      "endTime": "09:00 AM (Next Day)",
      "venue": "Central Computing Labs, Tech Block",
      "organizer": "Department of Computer Science",
      "capacity": 120,
      "status": "published",
      "registeredCount": 42,
      "availableSeats": 78,
      "isFull": false
    }
  ],
  "pagination": {
    "total": 1,
    "page": 1,
    "limit": 9,
    "totalPages": 1,
    "hasMore": false
  }
}
```

---

#### `POST /api/events/:id/register`
Registers the authenticated student for the specified event.

**Response (201 Created):**
```json
{
  "success": true,
  "message": "Registration confirmed! See you at the event.",
  "registration": {
    "_id": "67ad120f918e1d5e38fa9150",
    "student": "67ad108f918e1d5e38fa9102",
    "event": "67ad108f918e1d5e38fa910a",
    "status": "registered",
    "registeredAt": "2026-10-13T16:00:00.000Z"
  }
}
```

**Common Error Responses:**
- `400 Bad Request`: `{"success": false, "message": "Registration closed: This event has reached its maximum capacity."}`
- `409 Conflict`: `{"success": false, "message": "You are already registered for this event."}`

---

### 3.3 Gemini AI Description Generator

#### `POST /api/ai/generate-description`
Generates structured event descriptions from basic organizer inputs using Google Gemini.

**Request Body:**
```json
{
  "title": "AI & Distributed Systems Bootcamp",
  "category": "Workshop",
  "targetAudience": "Computer Science undergraduates & faculty",
  "eventDate": "2026-11-28",
  "venue": "Seminar Hall 2",
  "keyActivities": "Hands-on LLM coding, prompt engineering, agentic architecture, certificates",
  "tone": "Professional & Engaging"
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Event description successfully generated with Gemini AI.",
  "description": "### Unlock the Next Generation of Intelligent Applications!\n\nJoin us for an intensive hands-on bootcamp..."
}
```

**If `GEMINI_API_KEY` is not configured (503 Service Unavailable):**
```json
{
  "success": false,
  "message": "Gemini API key is not configured. Please set GEMINI_API_KEY in your server/.env file. You can obtain a free API key at https://aistudio.google.com/app/apikey."
}
```

---

## 4. Standard HTTP Status Codes

- `200 OK`: Request succeeded.
- `201 Created`: Resource successfully created (User, Event, Registration).
- `400 Bad Request`: Validation failure or business rule violation (e.g. event full, invalid date).
- `401 Unauthorized`: Authentication token missing, expired, or invalid credentials.
- `403 Forbidden`: Insufficient role permissions (e.g., student calling admin route).
- `404 Not Found`: Target resource does not exist.
- `409 Conflict`: Unique constraint violation (duplicate email or duplicate registration).
- `429 Too Many Requests`: Rate limit exceeded.
- `502 Bad Gateway`: AI provider upstream error.
- `503 Service Unavailable`: External AI service unconfigured or temporarily unavailable.
