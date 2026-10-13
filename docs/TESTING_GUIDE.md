# Testing Guide — EventEase AI

## 1. Automated Testing Suite

EventEase AI includes a comprehensive, automated backend test suite powered by **Vitest**, **Supertest**, and **mongodb-memory-server**.

Tests execute against an **in-memory MongoDB instance**, meaning tests are 100% self-contained, do not alter your development database, and require no external services or network connectivity.

### Running Automated Tests:

From the root directory:
```powershell
npm run test:server
```

Or from the `server` directory:
```powershell
cd server
npm test
```

---

## 2. Explanation of the 15 Automated Test Cases

| # | Test Name | Target Route | Expected Result | What It Verifies |
|---|---|---|---|---|
| **1** | Health Endpoint Check | `GET /api/health` | 200 OK | Confirms Express server is responsive and MongoDB connection is healthy. |
| **2** | Student Registration | `POST /api/auth/register` | 201 Created | Verifies password hashing with bcrypt, student role assignment, and JWT token issue. |
| **3** | Valid Login | `POST /api/auth/login` | 200 OK | Confirms valid credentials return token, user data, and HTTP-only cookie. |
| **4** | Invalid Login Rejection | `POST /api/auth/login` | 401 Unauthorized | Ensures bad passwords or non-existent emails are rejected securely. |
| **5** | Protected Route Guard | `GET /api/auth/me` | 401 Unauthorized | Verifies unauthenticated requests without tokens cannot access private data. |
| **6** | Admin-Only Event Creation | `POST /api/events` | 201 (Admin) / 403 (Student) | Verifies role-based authorization: students are strictly forbidden from creating events. |
| **7** | Event Retrieval & Available Seats | `GET /api/events` | 200 OK | Verifies published events calculate `availableSeats` and `registeredCount` accurately. |
| **8** | Event Editing & Status | `PUT & PATCH /api/events/:id` | 200 OK | Ensures administrators can edit details and transition between `draft` and `published`. |
| **9** | Duplicate Registration Guard | `POST /api/events/:id/register` | 409 Conflict | Ensures a student cannot register more than once for the same event. |
| **10**| Capacity Limit Enforcement | `POST /api/events/:id/register` | 400 Bad Request | Verifies that an event with full capacity rejects additional registrations. |
| **11**| Registration Cancellation | `DELETE /api/registrations/:id` | 200 OK | Ensures students can cancel their active registration, freeing their reserved seat. |
| **12**| Unauthorized Cancellation Guard | `DELETE /api/registrations/:id` | 403 Forbidden | Verifies Student B cannot cancel Student A's event registration. |
| **13**| Analytics Aggregation | `GET /api/admin/analytics/overview` | 200 OK | Confirms pipeline calculations for total events, active registrations, and counts. |
| **14**| AI Missing-Key Diagnostics | `POST /api/ai/generate-description` | 503 / 502 Service Unavailable | Verifies graceful error messages with setup instructions when API key is missing. |
| **15**| Payload Validation Handling | `POST /api/auth/register` | 400 Bad Request | Verifies validation errors when fields are empty, malformed, or invalid. |

---

## 3. Manual Live Demonstration QA Checklist

Follow this quick checklist during your project demonstration or evaluation:

- [ ] **Step 1: Check System Health**
  - Open `http://localhost:5000/api/health` in your browser.
  - Confirm `status: "ok"` and `database.status: "connected"`.

- [ ] **Step 2: Browse Public Events Portal**
  - Navigate to `http://localhost:5173/events`.
  - Try searching for "Hackathon" in the search box.
  - Click the "Technical" and "Workshop" category filter pills.
  - Verify that event cards display correct dates, times, venues, and seats left.

- [ ] **Step 3: Student Self-Registration**
  - Click **Register** in the top navigation.
  - Create a new student account (e.g. `teststudent@eventease.edu` / `Test@123`).
  - Confirm immediate login and welcome banner on the Student Dashboard.

- [ ] **Step 4: Register for an Event**
  - Click **Explore Events** and open an available event.
  - Notice the available seat count (e.g., 78 seats left).
  - Click **Register for Event**.
  - Confirm success toast: `"Registration confirmed! See you at the event."`
  - Verify that the button changes to a green `"You Are Registered!"` badge and available seats decrements by 1.

- [ ] **Step 5: Verify Duplicate Registration Prevention**
  - Attempt to click or register again. Notice the system recognizes active registration and prevents duplicates.

- [ ] **Step 6: Cancel Registration**
  - Click **Cancel My Registration** and confirm in the dialog.
  - Notice the seat count instantly increments back by 1.

- [ ] **Step 7: Admin Login**
  - Click **Logout**, then go to **Log In**.
  - Click the **Admin Demo** quick-fill button (`admin@eventease.edu` / `Admin@123`).
  - Click **Sign In** and land on the Administrator Analytics Dashboard.

- [ ] **Step 8: Inspect Admin Analytics & Charts**
  - View the Recharts registration trends and category breakdown charts.
  - View recent participant records.

- [ ] **Step 9: Test AI Description Generator**
  - Go to **Manage Events** ➔ **Create New Event**.
  - Click **Generate with AI**.
  - Type an event title: `"National AI Robotics Conclave 2026"`.
  - Click **Generate with Gemini AI** (or verify the helpful instructions if API key is not yet set in `.env`).
  - Click **Insert Into Event Form**. Notice the description fills in automatically.
  - Set capacity to 50, status to `published`, and click **Save Event**.

- [ ] **Step 10: Attendance Verification**
  - Go to **Participants**.
  - Filter by event or search by student name.
  - Click **Mark Attended**.
  - Confirm status updates immediately to `Attended`.
