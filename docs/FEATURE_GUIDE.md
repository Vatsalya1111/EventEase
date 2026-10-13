# Feature Guide — EventEase AI

## 1. Feature-to-Code Mapping Matrix

This guide provides a comprehensive mapping between every user-facing feature and the exact frontend components, backend controllers, database models, and API routes.

---

## 2. Student Features

### 2.1 Student Account Registration
- **User Action**: Student visits `/register`, enters name, email, password, and confirms password.
- **Frontend Page**: [`client/src/pages/RegisterPage.jsx`](file:///c:/Users/SANIA/Downloads/eventease-ai/client/src/pages/RegisterPage.jsx)
- **API Client**: `authApi.register()` in [`client/src/services/api.js`](file:///c:/Users/SANIA/Downloads/eventease-ai/client/src/services/api.js)
- **Backend Route**: `POST /api/auth/register` in [`server/src/routes/authRoutes.js`](file:///c:/Users/SANIA/Downloads/eventease-ai/server/src/routes/authRoutes.js)
- **Validation**: `validateRegister` in [`server/src/middleware/validate.js`](file:///c:/Users/SANIA/Downloads/eventease-ai/server/src/middleware/validate.js)
- **Controller & Service**: `register` in [`server/src/controllers/authController.js`](file:///c:/Users/SANIA/Downloads/eventease-ai/server/src/controllers/authController.js)
- **Database Model**: `User` model in [`server/src/models/User.js`](file:///c:/Users/SANIA/Downloads/eventease-ai/server/src/models/User.js) (enforces `role: 'student'`).

---

### 2.2 Student Authentication (Login / Logout / Persistence)
- **User Action**: Student logs in at `/login`, receives session cookie + JWT, and can log out from the navbar.
- **Frontend Page**: [`client/src/pages/LoginPage.jsx`](file:///c:/Users/SANIA/Downloads/eventease-ai/client/src/pages/LoginPage.jsx)
- **Global State**: [`client/src/context/AuthContext.jsx`](file:///c:/Users/SANIA/Downloads/eventease-ai/client/src/context/AuthContext.jsx)
- **Backend Route**: `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me`
- **Security Logic**: `bcrypt.compare` in `User.comparePassword()`, JWT signed via `signToken()`, secure cookie via `setAuthCookie()` in [`server/src/utils/token.js`](file:///c:/Users/SANIA/Downloads/eventease-ai/server/src/utils/token.js).

---

### 2.3 Event Discovery, Keyword Search & Category Filtering
- **User Action**: Browse all published events at `/events`, search by keywords, filter by category tabs, date status (upcoming vs past), and sort.
- **Frontend Page**: [`client/src/pages/EventsPage.jsx`](file:///c:/Users/SANIA/Downloads/eventease-ai/client/src/pages/EventsPage.jsx)
- **UI Components**: [`client/src/components/EventCard.jsx`](file:///c:/Users/SANIA/Downloads/eventease-ai/client/src/components/EventCard.jsx), [`client/src/components/LoadingSkeleton.jsx`](file:///c:/Users/SANIA/Downloads/eventease-ai/client/src/components/LoadingSkeleton.jsx)
- **Backend Route**: `GET /api/events` in [`server/src/routes/eventRoutes.js`](file:///c:/Users/SANIA/Downloads/eventease-ai/server/src/routes/eventRoutes.js)
- **Service Logic**: `listEvents` in [`server/src/services/eventService.js`](file:///c:/Users/SANIA/Downloads/eventease-ai/server/src/services/eventService.js) (aggregates live registration counts and computes `availableSeats`).

---

### 2.4 Event Details & Live Seat Availability
- **User Action**: Click an event card to view full logistics, agenda, organizer, capacity progress bar, and remaining seats at `/events/:id`.
- **Frontend Page**: [`client/src/pages/EventDetailsPage.jsx`](file:///c:/Users/SANIA/Downloads/eventease-ai/client/src/pages/EventDetailsPage.jsx)
- **Backend Route**: `GET /api/events/:id` in [`server/src/routes/eventRoutes.js`](file:///c:/Users/SANIA/Downloads/eventease-ai/server/src/routes/eventRoutes.js)
- **Service Logic**: `getEventDetails` in [`server/src/services/eventService.js`](file:///c:/Users/SANIA/Downloads/eventease-ai/server/src/services/eventService.js).

---

### 2.5 Event Registration & Concurrency Guard
- **User Action**: Student clicks "Register for Event". The button checks live capacity, prevents duplicate active registrations, and confirms the seat.
- **Frontend Page**: [`client/src/pages/EventDetailsPage.jsx`](file:///c:/Users/SANIA/Downloads/eventease-ai/client/src/pages/EventDetailsPage.jsx)
- **Backend Route**: `POST /api/events/:id/register` in [`server/src/routes/eventRoutes.js`](file:///c:/Users/SANIA/Downloads/eventease-ai/server/src/routes/eventRoutes.js)
- **Service Logic**: `registerStudentForEvent` in [`server/src/services/registrationService.js`](file:///c:/Users/SANIA/Downloads/eventease-ai/server/src/services/registrationService.js)
- **Database Model**: `Registration` model with compound partial unique index on `{ student: 1, event: 1 }`.

---

### 2.6 Student Dashboard & Registration History
- **User Action**: Student navigates to `/student/dashboard` to see total active registrations, upcoming registered events, and past attendance.
- **Frontend Page**: [`client/src/pages/StudentDashboard.jsx`](file:///c:/Users/SANIA/Downloads/eventease-ai/client/src/pages/StudentDashboard.jsx)
- **Backend Route**: `GET /api/registrations/my` in [`server/src/routes/registrationRoutes.js`](file:///c:/Users/SANIA/Downloads/eventease-ai/server/src/routes/registrationRoutes.js).

---

### 2.7 Registration Cancellation
- **User Action**: Student clicks "Cancel Registration" either on the event details page or student dashboard, confirms in a modal, and frees up their seat.
- **Frontend UI**: [`client/src/components/ConfirmDialog.jsx`](file:///c:/Users/SANIA/Downloads/eventease-ai/client/src/components/ConfirmDialog.jsx)
- **Backend Route**: `DELETE /api/registrations/:id` in [`server/src/routes/registrationRoutes.js`](file:///c:/Users/SANIA/Downloads/eventease-ai/server/src/routes/registrationRoutes.js)
- **Service Logic**: `cancelStudentRegistration` in [`server/src/services/registrationService.js`](file:///c:/Users/SANIA/Downloads/eventease-ai/server/src/services/registrationService.js).

---

## 3. Administrator Features

### 3.1 Protected Administrator Analytics Dashboard
- **User Action**: Administrator logs in to `/admin/dashboard` to monitor platform statistics, registration trends, and category distribution.
- **Frontend Page**: [`client/src/pages/AdminDashboard.jsx`](file:///c:/Users/SANIA/Downloads/eventease-ai/client/src/pages/AdminDashboard.jsx)
- **Visualizations**: Recharts AreaChart (registration trends) and PieChart (category breakdown).
- **Backend Routes**:
  - `GET /api/admin/analytics/overview`
  - `GET /api/admin/analytics/registrations`
  - `GET /api/admin/analytics/categories`
- **Service Logic**: [`server/src/services/analyticsService.js`](file:///c:/Users/SANIA/Downloads/eventease-ai/server/src/services/analyticsService.js).

---

### 3.2 Event Creation & Editing
- **User Action**: Administrator navigates to `/admin/events`, clicks "Create New Event" or "Edit", fills in validated details, and saves as draft or published.
- **Frontend Page**: [`client/src/pages/AdminEventsPage.jsx`](file:///c:/Users/SANIA/Downloads/eventease-ai/client/src/pages/AdminEventsPage.jsx)
- **Backend Routes**: `POST /api/events`, `PUT /api/events/:id`, `PATCH /api/events/:id/status`, `DELETE /api/events/:id`
- **Service Logic**: [`server/src/services/eventService.js`](file:///c:/Users/SANIA/Downloads/eventease-ai/server/src/services/eventService.js).

---

### 3.3 Gemini AI Event Description Generator
- **User Action**: Inside the event form, administrator clicks "Generate with AI", specifies title, category, tone, target audience, and activities, and receives an engaging markdown description.
- **Frontend Component**: [`client/src/components/AiDescriptionModal.jsx`](file:///c:/Users/SANIA/Downloads/eventease-ai/client/src/components/AiDescriptionModal.jsx)
- **Backend Route**: `POST /api/ai/generate-description` in [`server/src/routes/aiRoutes.js`](file:///c:/Users/SANIA/Downloads/eventease-ai/server/src/routes/aiRoutes.js)
- **Service Logic**: [`server/src/services/aiService.js`](file:///c:/Users/SANIA/Downloads/eventease-ai/server/src/services/aiService.js) (uses official `@google/genai` SDK targeting model `gemini-2.5-flash`).

---

### 3.4 Participant Directory & Attendance Management
- **User Action**: Administrator navigates to `/admin/registrations`, selects an event or searches by student name/email, and toggles attendance status to `attended`.
- **Frontend Page**: [`client/src/pages/AdminRegistrationsPage.jsx`](file:///c:/Users/SANIA/Downloads/eventease-ai/client/src/pages/AdminRegistrationsPage.jsx)
- **Backend Routes**: `GET /api/admin/events/:id/registrations`, `GET /api/admin/registrations`, `PATCH /api/admin/registrations/:id/status`
- **Service Logic**: [`server/src/services/registrationService.js`](file:///c:/Users/SANIA/Downloads/eventease-ai/server/src/services/registrationService.js).
