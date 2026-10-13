# EventEase AI — Smart College Event Management System

> **A Complete Full-Stack Web Application (FSD Mini Project) with Persistent MongoDB Storage and Google Gemini AI Integration.**

[![Automated Tests](https://img.shields.io/badge/Automated%20Tests-15%2F15%20Passing-brightgreen?style=flat-square)](file:///c:/Users/SANIA/Downloads/eventease-ai/docs/TESTING_GUIDE.md)
[![Stack](https://img.shields.io/badge/Stack-MERN%20%2B%20Gemini%20AI-blue?style=flat-square)](#5-technology-stack)
[![Frontend](https://img.shields.io/badge/Frontend-React%2018%20%7C%20Vite%206-61DAFB?style=flat-square)](file:///c:/Users/SANIA/Downloads/eventease-ai/client)
[![Backend](https://img.shields.io/badge/Backend-Node.js%20%7C%20Express%204-68A063?style=flat-square)](file:///c:/Users/SANIA/Downloads/eventease-ai/server)
[![Database](https://img.shields.io/badge/Database-MongoDB%20%7C%20Mongoose-47A248?style=flat-square)](file:///c:/Users/SANIA/Downloads/eventease-ai/docs/DATABASE_DESIGN.md)
[![License](https://img.shields.io/badge/License-MIT-lightgrey?style=flat-square)](#)

---

## Quick Navigation
1. [Project Introduction](#1-project-introduction)
2. [Problem Statement & Objectives](#2-problem-statement--objectives)
3. [Complete Feature Matrix](#3-complete-feature-matrix)
4. [Application Screenshots & UI Tour](#4-application-screenshots--ui-tour)
5. [Technology Stack](#5-technology-stack)
6. [System Architecture & Request Lifecycle](#6-system-architecture--request-lifecycle)
7. [Directory Structure Explanation](#7-directory-structure-explanation)
8. [Installation & Setup from Scratch (Windows & PowerShell)](#8-installation--setup-from-scratch-windows--powershell)
9. [Environment Variables Reference](#9-environment-variables-reference)
10. [Step-by-Step User Guide](#10-step-by-step-user-guide)
11. [REST API Documentation](#11-rest-api-documentation)
12. [Database Design & ER Diagram](#12-database-design--er-diagram)
13. [Google Gemini AI Integration](#13-google-gemini-ai-integration)
14. [Authentication & Security Architecture](#14-authentication--security-architecture)
15. [Automated & Manual Testing Guide](#15-automated--manual-testing-guide)
16. [Troubleshooting & Common Errors](#16-troubleshooting--common-errors)
17. [Viva Examination Quick Reference](#17-viva-examination-quick-reference)
18. [Project Limitations & Future Scope](#18-project-limitations--future-scope)
19. [Verified Implementation Status](#19-verified-implementation-status)

---

## 1. Project Introduction

**EventEase AI** is a centralized, digital college event management and registration platform built to modernize campus activities.

In typical college environments, event notices are scattered across bulletin boards, physical flyers, social media stories, and messaging group chats. Students miss out on hackathons, seminars, and workshops due to uncoordinated deadlines, while student councils and faculty organizers struggle with manual spreadsheet registrations, duplicate entries, overbooked auditoriums, and disorganized attendance records.

EventEase AI solves this by delivering:
- A modern, responsive **Student Portal** for discovering upcoming technical, cultural, sports, and workshop activities, with live seat counts and single-click registration.
- A protected **Administrator & Faculty Dashboard** with real-time Recharts analytics (registration trends, category breakdown) and live participant attendance marking.
- An intelligent **Google Gemini AI Assistant** that authors professional, structured event descriptions from brief organizer bullet points.

---

## 2. Problem Statement & Objectives

### The Problem
Traditional college event management faces several critical challenges:
1. **Information Fragmentation**: Students lack a single trusted repository to view all ongoing campus events.
2. **Manual & Unvalidated Registration**: Google Sheets or paper sign-up sheets lead to duplicate registrations, spelling errors, and unverified participation.
3. **Overbooking**: Inability to enforce strict auditorium or lab seat capacities causes overcrowding and logistics failures.
4. **Attendance Tracking Deficits**: Faculty conveners lack an accessible, real-time method to mark and verify attendance on the day of the event.

### Project Objectives
- **Centralize Information**: Aggregate all departmental events into a unified, searchable web portal.
- **Enforce Database Integrity**: Prevent duplicate registrations at the database schema level using compound partial unique indexes.
- **Capacity Management**: Dynamically calculate remaining seats and block overbooking atomically.
- **Provide Visual Analytics**: Supply faculty organizers with visual graphs of sign-up progression and category interest.
- **Integrate Real Generative AI**: Utilize Google Gemini to assist organizers in drafting captivating promotional copy.
- **Demonstrate Full-Stack Concepts**: Adhere to professional coding standards, clean separation of concerns, JWT security, and automated testing.

---

## 3. Complete Feature Matrix

| Feature | Student Role | Administrator Role | Source Implementation |
|---|:---:|:---:|---|
| **Account Self-Registration** | Yes | Seed / Invite Only | [`RegisterPage.jsx`](file:///c:/Users/SANIA/Downloads/eventease-ai/client/src/pages/RegisterPage.jsx), `POST /api/auth/register` |
| **Authentication (Login/Logout)** | Yes | Yes | [`LoginPage.jsx`](file:///c:/Users/SANIA/Downloads/eventease-ai/client/src/pages/LoginPage.jsx), `POST /api/auth/login` |
| **Browse & Filter Events** | Yes | Yes | [`EventsPage.jsx`](file:///c:/Users/SANIA/Downloads/eventease-ai/client/src/pages/EventsPage.jsx), `GET /api/events` |
| **Search by Keyword** | Yes | Yes | [`EventsPage.jsx`](file:///c:/Users/SANIA/Downloads/eventease-ai/client/src/pages/EventsPage.jsx) |
| **Live Seat Availability Meter** | Yes | Yes | [`EventCard.jsx`](file:///c:/Users/SANIA/Downloads/eventease-ai/client/src/components/EventCard.jsx), [`EventDetailsPage.jsx`](file:///c:/Users/SANIA/Downloads/eventease-ai/client/src/pages/EventDetailsPage.jsx) |
| **One-Click Event Registration** | Yes | No | `POST /api/events/:id/register` |
| **Duplicate Registration Guard** | Yes | N/A | Compound unique partial index on `registrations` |
| **Cancel Own Registration** | Yes | Yes | `DELETE /api/registrations/:id` |
| **Student Dashboard & Passes** | Yes | No | [`StudentDashboard.jsx`](file:///c:/Users/SANIA/Downloads/eventease-ai/client/src/pages/StudentDashboard.jsx) |
| **Analytics Overview Cards** | No | Yes | [`AdminDashboard.jsx`](file:///c:/Users/SANIA/Downloads/eventease-ai/client/src/pages/AdminDashboard.jsx), `GET /api/admin/analytics/overview` |
| **Registration Trends Chart** | No | Yes | Recharts AreaChart in [`AdminDashboard.jsx`](file:///c:/Users/SANIA/Downloads/eventease-ai/client/src/pages/AdminDashboard.jsx) |
| **Category Distribution Chart** | No | Yes | Recharts PieChart in [`AdminDashboard.jsx`](file:///c:/Users/SANIA/Downloads/eventease-ai/client/src/pages/AdminDashboard.jsx) |
| **Event Creation & Drafting** | No | Yes | [`AdminEventsPage.jsx`](file:///c:/Users/SANIA/Downloads/eventease-ai/client/src/pages/AdminEventsPage.jsx), `POST /api/events` |
| **Gemini AI Description Tool** | No | Yes | [`AiDescriptionModal.jsx`](file:///c:/Users/SANIA/Downloads/eventease-ai/client/src/components/AiDescriptionModal.jsx), `POST /api/ai/generate-description` |
| **Publish / Unpublish Toggle** | No | Yes | `PATCH /api/events/:id/status` |
| **Participant Table & Search** | No | Yes | [`AdminRegistrationsPage.jsx`](file:///c:/Users/SANIA/Downloads/eventease-ai/client/src/pages/AdminRegistrationsPage.jsx) |
| **Mark Student Attendance** | No | Yes | `PATCH /api/admin/registrations/:id/status` |
| **Delete Event Protection** | No | Yes | `DELETE /api/events/:id` (blocked if active participants exist) |

---

## 4. Application Screenshots & UI Tour

To capture official screenshots during your local run, follow these steps:

1. **Homepage & Hero Banner**:
   - URL: `http://localhost:5173/`
   - Highlights: Hero heading, live stats ribbon, featured event cards, category tiles.
2. **Events Discovery Portal**:
   - URL: `http://localhost:5173/events`
   - Highlights: Keyword search box, category filter pills, sort options, and seat progress bars.
3. **Event Details Page**:
   - URL: `http://localhost:5173/events/<event_id>`
   - Highlights: Large banner image, logistics breakdown, capacity meter, and single-click register button.
4. **Student Dashboard**:
   - URL: `http://localhost:5173/student/dashboard`
   - Highlights: Personalized greeting, active registration passes, attendance history, and cancellation dialog.
5. **Administrator Analytics**:
   - URL: `http://localhost:5173/admin/dashboard`
   - Highlights: Recharts area chart for registration progression, category pie chart, and recent sign-up table.
6. **Gemini AI Generator Modal**:
   - URL: `http://localhost:5173/admin/events` ➔ Click "Create New Event" ➔ "Generate with AI"
   - Highlights: Prompt parameters, tone selector, and editable generated description preview.

---

## 5. Technology Stack

### Frontend Architecture
- **React 18**: Component-based declarative user interface library.
- **Vite 6**: Fast next-generation frontend build tool and dev server.
- **React Router DOM v6**: Client-side single page routing and nested route management.
- **Recharts**: Modular SVG charting library for responsive analytics visualizations.
- **Lucide React**: Modern, consistent vector icons.
- **Custom CSS Design Tokens**: Custom styling system utilizing CSS custom properties, responsive flexbox/grid, and accessible focus states.

### Backend Architecture
- **Node.js**: Asynchronous, event-driven JavaScript runtime.
- **Express.js 4**: Minimalist web framework for routing, middleware, and REST API controllers.
- **Mongoose ODM 8**: Object Data Modeling library providing schema enforcement, type validation, and query aggregation.
- **JSON Web Tokens (JWT)**: Stateless authentication via digitally signed tokens.
- **bcryptjs**: Adaptive cryptographic password hashing with 10 salt rounds.
- **cookie-parser**: Secure extraction of HTTP-only authentication cookies.
- **express-rate-limit**: Defense-in-depth protection against brute-force and scraping.

### Database
- **MongoDB**: Document-oriented NoSQL database supporting flexible schemas, subdocuments, and high-performance indexing. Compatible with local MongoDB Community Server and cloud MongoDB Atlas.

### Artificial Intelligence
- **Google Gemini API (`@google/genai` SDK)**: Modern Google GenAI SDK targeting `gemini-2.5-flash` for high-throughput, structured event description authoring.

---

## 6. System Architecture & Request Lifecycle

```mermaid
flowchart TB
    subgraph Client ["Client Browser (React 18 SPA)"]
        UI["React Pages & Components"]
        APIClient["API Service Layer (Fetch + Credentials)"]
    end

    subgraph Server ["Express.js Backend Server (Port 5000)"]
        Router["Route Handlers (/api/*)"]
        AuthMid["authenticate & authorize Middleware"]
        Controllers["Controllers (HTTP Status & Formats)"]
        Services["Business Services (Logic & Rules)"]
        ErrorHandler["Centralized Error Handler"]
    end

    subgraph Database ["Persistence Layer"]
        Mongoose["Mongoose ODM Models"]
        MongoDB[(MongoDB Database)]
    end

    subgraph AI ["Google Cloud AI"]
        Gemini["Google Gemini API (gemini-2.5-flash)"]
    end

    UI --> APIClient
    APIClient -->|HTTP / JSON| Router
    Router --> AuthMid
    AuthMid --> Controllers
    Controllers --> Services
    Services --> Mongoose
    Mongoose --> MongoDB
    Services -->|@google/genai| Gemini
    Services -.-> ErrorHandler
    ErrorHandler -.-> Controllers
```

### Complete Request-Response Journey:
1. **User Action**: The student clicks "Register for Event" on `http://localhost:5173/events/:id`.
2. **Client Dispatch**: `client/src/services/api.js` issues a `POST /api/events/:id/register` request including the HTTP-only session cookie.
3. **Route & Middleware**: Express receives the request at `server/src/routes/eventRoutes.js`.
4. **Token Verification**: `authenticate` middleware in `server/src/middleware/auth.js` verifies the JWT signature and attaches the student's profile to `req.user`.
5. **Role Check**: `authorize(['student', 'admin'])` ensures the caller is an authorized student.
6. **Controller & Service**: `registrationController.js` hands the request to `registrationService.registerStudentForEvent()`.
7. **Business Rule Verification**:
   - Confirms the event is published and in the future.
   - Queries MongoDB to ensure the student does not already have an active registration.
   - Computes active registrations vs event capacity.
8. **Persistence**: Creates a new `Registration` document in MongoDB.
9. **Response**: Returns HTTP 201 Created with the saved registration payload.
10. **UI Update**: React context displays a success toast and immediately increments the capacity progress meter.

---

## 7. Directory Structure Explanation

```
eventease-ai/
├── client/                     # Frontend React SPA
│   ├── public/                 # Static assets (favicon.svg)
│   ├── src/
│   │   ├── components/         # Reusable UI components
│   │   │   ├── AiDescriptionModal.jsx   # Gemini AI prompt drawer
│   │   │   ├── ConfirmDialog.jsx        # Confirmation modal for destructive actions
│   │   │   ├── EmptyState.jsx           # Clean zero-data placeholder
│   │   │   ├── EventCard.jsx            # Event card with live seat meters
│   │   │   ├── Footer.jsx               # Campus footer
│   │   │   ├── LoadingSkeleton.jsx      # Shimmer loading placeholders
│   │   │   ├── Modal.jsx                # Accessible dialog overlay
│   │   │   ├── Navbar.jsx               # Navigation bar with role badges
│   │   │   └── ProtectedRoute.jsx       # Route authentication & role guard
│   │   ├── context/            # React Contexts
│   │   │   ├── AuthContext.jsx          # Global user session & login/logout
│   │   │   └── ToastContext.jsx         # Floating alert notification system
│   │   ├── layouts/            # Page layouts
│   │   │   └── RootLayout.jsx           # App layout wrapping Navbar & Footer
│   │   ├── pages/              # Application views
│   │   │   ├── AdminDashboard.jsx       # Recharts analytics overview
│   │   │   ├── AdminEventsPage.jsx      # Event CRUD & status management
│   │   │   ├── AdminRegistrationsPage.jsx # Participant table & attendance marking
│   │   │   ├── EventDetailsPage.jsx     # Full event description & registration
│   │   │   ├── EventsPage.jsx           # Public search, category tabs & filters
│   │   │   ├── HomePage.jsx             # Hero landing page & live stats
│   │   │   ├── LoginPage.jsx            # Sign in with quick-fill demo buttons
│   │   │   ├── NotFoundPage.jsx         # 404 handler
│   │   │   └── RegisterPage.jsx         # Student self-registration
│   │   ├── services/
│   │   │   └── api.js                   # Unified fetch API client
│   │   ├── styles/             # Modular CSS design system
│   │   │   ├── components.css           # Buttons, forms, cards, tables, badges
│   │   │   ├── global.css               # Reset, typography, utility classes
│   │   │   ├── layout.css               # Navbar, hero, footer grids
│   │   │   └── variables.css            # CSS custom properties & design tokens
│   │   ├── App.jsx             # Route definitions
│   │   ├── main.jsx            # React root mount
│   ├── .env.example            # Client env template
│   ├── index.html              # HTML5 entrypoint
│   ├── package.json            # Client dependencies
│   └── vite.config.js          # Vite config & API proxy
│
├── server/                     # Backend Node.js / Express API
│   ├── scripts/
│   │   └── seed.js             # Database seeder (Admin, Students, Events)
│   ├── src/
│   │   ├── config/
│   │   │   ├── db.js           # Mongoose MongoDB connection & event hooks
│   │   │   └── env.js          # Centralized environment variable loader
│   │   ├── controllers/        # Request handling & HTTP response formatting
│   │   │   ├── aiController.js
│   │   │   ├── analyticsController.js
│   │   │   ├── authController.js
│   │   │   ├── eventController.js
│   │   │   └── registrationController.js
│   │   ├── middleware/         # Checkpoints & security filters
│   │   │   ├── auth.js         # JWT verification & role authorization
│   │   │   ├── errorHandler.js # Centralized Mongoose/JWT error handler
│   │   │   ├── rateLimiter.js  # Brute-force & API limiters
│   │   │   └── validate.js     # Request payload & ObjectId validators
│   │   ├── models/             # Mongoose schemas & indexes
│   │   │   ├── Event.js        # Event schema with category enums
│   │   │   ├── Registration.js # Registration schema with unique partial index
│   │   │   └── User.js         # User schema with bcrypt password hashing
│   │   ├── routes/             # Express API endpoint routers
│   │   │   ├── adminRoutes.js
│   │   │   ├── aiRoutes.js
│   │   │   ├── authRoutes.js
│   │   │   ├── eventRoutes.js
│   │   │   ├── healthRoutes.js
│   │   │   └── registrationRoutes.js
│   │   ├── services/           # Core business logic & database queries
│   │   │   ├── aiService.js    # Google Gemini AI SDK integration
│   │   │   ├── analyticsService.js # MongoDB aggregation pipelines
│   │   │   ├── eventService.js # Event queries & seat availability
│   │   │   └── registrationService.js # Capacity enforcement & cancellation
│   │   ├── utils/
│   │   │   └── token.js        # JWT signing & HTTP-only cookie helpers
│   │   ├── app.js              # Express app configuration & middleware pipeline
│   │   └── server.js           # Server listen & graceful shutdown
│   ├── tests/
│   │   ├── api.test.js         # 15 automated integration tests
│   │   └── setup.js            # In-memory MongoDB lifecycle for testing
│   ├── .env.example            # Server env template
│   ├── package.json            # Server dependencies
│   └── vitest.config.js        # Vitest test runner configuration
│
├── docs/                       # Project Documentation & Viva Guides
│   ├── ARCHITECTURE.md         # Detailed Mermaid architectural diagrams
│   ├── DATABASE_DESIGN.md      # Schemas, ER diagram, and constraint logic
│   ├── API_DOCUMENTATION.md    # REST endpoints, sample requests & responses
│   ├── SETUP_GUIDE.md          # Step-by-step installation instructions
│   ├── FEATURE_GUIDE.md        # Feature-to-code mapping matrix
│   ├── TESTING_GUIDE.md        # Automated & manual testing procedures
│   ├── TROUBLESHOOTING.md      # Practical fixes for common errors
│   ├── PRESENTATION_OUTLINE.md # 12-slide presentation structure with speaking notes
│   └── VIVA_PREPARATION.md     # 50 comprehensive viva questions & answers
│
├── .gitignore                  # Git ignore rules
├── package.json                # Root convenience scripts
└── README.md                   # Master project documentation
```

---

## 8. Installation & Setup from Scratch (Windows & PowerShell)

Follow these precise steps on your Windows machine using VS Code and PowerShell:

### Step 1: Verify Prerequisites
Open PowerShell and verify:
```powershell
node -v
# Output should be >= v18.0.0 (e.g. v22.13.0)

npm -v
# Output should be >= 9.0.0
```

### Step 2: Install All Dependencies
From the project root directory (`eventease-ai`):
```powershell
npm run install:all
```
*This installs both backend and frontend dependencies in one automated step.*

### Step 3: Configure Environment Variables
Copy `.env.example` to `.env` in both folders:

In `server/`:
```powershell
Copy-Item server/.env.example server/.env
```
Open `server/.env` and verify the values:
```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://127.0.0.1:27017/eventease
JWT_SECRET=eventease_secret_jwt_key_super_secure_32_characters_long
JWT_EXPIRES_IN=7d
GEMINI_API_KEY=your_actual_gemini_api_key_here
CLIENT_URL=http://localhost:5173
```
*(If using MongoDB Atlas, replace `MONGODB_URI` with your connection string).*

In `client/`:
```powershell
Copy-Item client/.env.example client/.env
```
Ensure it contains:
```env
VITE_API_URL=/api
```

### Step 4: Seed the Database
Populate your database with the faculty Administrator, sample students, realistic events, and initial registrations:
```powershell
npm run seed
```

### Step 5: Run Automated Tests
Execute the automated test suite to verify that all business logic and security rules pass:
```powershell
npm run test:server
```
*(You will see 15 automated integration tests pass 100% against the in-memory database).*

### Step 6: Start the Application Servers
Open **two separate PowerShell terminals** in VS Code:

**Terminal 1 (Backend):**
```powershell
cd server
npm run dev
```
*Server starts on `http://localhost:5000`.*

**Terminal 2 (Frontend):**
```powershell
cd client
npm run dev
```
*Vite frontend starts on `http://localhost:5173`.*

### Step 7: Open the Application
Open your browser and navigate to:
👉 **`http://localhost:5173`**

---

## 9. Environment Variables Reference

### Backend (`server/.env`)
| Variable | Description | Required? | Example Value |
|---|---|:---:|---|
| `PORT` | Local port for Express API | Optional (Default: 5000) | `5000` |
| `NODE_ENV` | Runtime environment (`development`, `production`, `test`) | Optional | `development` |
| `MONGODB_URI` | MongoDB connection string (Local or Atlas) | **Yes** | `mongodb://127.0.0.1:27017/eventease` |
| `JWT_SECRET` | Secret key used to sign and verify JWT tokens | **Yes** | `a_secure_random_string_min_32_chars` |
| `JWT_EXPIRES_IN` | Token validity duration | Optional (Default: 7d) | `7d` |
| `GEMINI_API_KEY` | Google Gemini API key for AI descriptions | Optional | `AIzaSy...` (from Google AI Studio) |
| `CLIENT_URL` | Allowed origin for CORS whitelist | **Yes** | `http://localhost:5173` |

### Frontend (`client/.env`)
| Variable | Description | Required? | Example Value |
|---|---|:---:|---|
| `VITE_API_URL` | Base API path (proxied by Vite in development) | **Yes** | `/api` |

> **Security Note:** Frontend environment variables (prefixed with `VITE_`) are bundled into client-side JavaScript and visible in the browser. **Never place secrets, private keys, or database credentials in the `client/` folder.**

---

## 10. Step-by-Step User Guide

### For Students
1. **Explore Events**: Browse the landing page or click **Explore Events** to filter by Category (Technical, Workshop, Cultural, Sports, etc.) and search keywords.
2. **Account Registration**: Click **Register**, enter your name, college email, and password.
3. **Event Registration**: Open an event details page. Review date, venue, organizer, and available seats. Click **Register for Event**. You will immediately receive a confirmed seat.
4. **View My Passes**: Click **My Registrations** in the top navigation to view all your active event passes and attendance states.
5. **Cancel Registration**: If you cannot attend, click **Cancel Registration** to free your seat for a fellow student.

### For Administrators & Faculty
1. **Login**: Click **Log In**. Use the quick-fill button for **Admin Demo** (`admin@eventease.edu` / `Admin@123`).
2. **Analytics Dashboard**: View live platform metrics (Total Events, Active Registrations, Attendance Rate) and inspect Recharts graphs for registration trends and category breakdowns.
3. **Create an Event**: Click **Manage Events** ➔ **Create New Event**.
4. **Use Gemini AI**: Click **Generate with AI**, enter the event title, category, venue, and tone, and click **Generate with Gemini AI**. Review the formatted description and click **Insert Into Event Form**. Set capacity and save.
5. **Manage Attendance**: Navigate to **Participants**, filter by event, and click **Mark Attended** next to a student's name on the day of the event.

---

## 11. REST API Documentation

Detailed documentation with complete request/response schemas is available in [`docs/API_DOCUMENTATION.md`](file:///c:/Users/SANIA/Downloads/eventease-ai/docs/API_DOCUMENTATION.md).

### Key Endpoints:
- `GET /api/health`: Health status & database connection state.
- `POST /api/auth/register`: Public student account registration.
- `POST /api/auth/login`: Student & Admin login (sets HTTP-only cookie).
- `POST /api/auth/logout`: Clears session cookie.
- `GET /api/events`: Paginated event listings with live available seat counts.
- `GET /api/events/:id`: Complete event logistics and capacity details.
- `POST /api/events/:id/register`: Authenticated student event registration.
- `DELETE /api/registrations/:id`: Student cancellation of their own registration.
- `POST /api/events`: Admin-only event creation.
- `PUT /api/events/:id`: Admin-only event editing.
- `PATCH /api/events/:id/status`: Admin publication status toggle (`draft`, `published`, `cancelled`).
- `GET /api/admin/analytics/overview`: Admin platform overview metrics.
- `GET /api/admin/analytics/registrations`: Admin registration progression trend data.
- `GET /api/admin/analytics/categories`: Admin category distribution data.
- `POST /api/ai/generate-description`: Admin-only Gemini AI event description generation.

---

## 12. Database Design & ER Diagram

```mermaid
erDiagram
    USER ||--o{ EVENT : "creates (Admin)"
    USER ||--o{ REGISTRATION : "registers for (Student)"
    EVENT ||--o{ REGISTRATION : "has participants"

    USER {
        ObjectId _id PK
        string name
        string email UK
        string passwordHash
        string role "student | admin"
        date createdAt
    }

    EVENT {
        ObjectId _id PK
        string title
        string description
        string category
        date eventDate
        string startTime
        string endTime
        string venue
        string organizer
        int capacity
        string status "draft | published | cancelled"
        ObjectId createdBy FK
    }

    REGISTRATION {
        ObjectId _id PK
        ObjectId student FK
        ObjectId event FK
        string status "registered | cancelled | attended"
        date registeredAt
    }
```

Detailed schema definitions, compound indexes, and uniqueness constraints are documented in [`docs/DATABASE_DESIGN.md`](file:///c:/Users/SANIA/Downloads/eventease-ai/docs/DATABASE_DESIGN.md).

---

## 13. Google Gemini AI Integration

### What It Does
The AI assistant enables faculty organizers to quickly generate polished event descriptions. Organizers simply provide basic metadata (e.g. Title: "National Hackathon", Activities: "Coding, AI challenge, prizes", Tone: "High Energy"), and Gemini generates:
1. An engaging marketing tagline / hook.
2. A 2-paragraph overview explaining what the event is and why students should attend.
3. Bullet points covering key highlights and learning gains.
4. Logistics, venue, and eligibility details.
5. A clear Call-To-Action urging students to register before seats fill up.

### How It Works Under the Hood
1. The admin triggers generation from `client/src/components/AiDescriptionModal.jsx`.
2. A request is sent to `POST /api/ai/generate-description`.
3. `server/src/services/aiService.js` reads `process.env.GEMINI_API_KEY`.
4. It calls the official `@google/genai` SDK targeting model `gemini-2.5-flash`.
5. The generated description returns as clean text, which the admin can edit directly before inserting into the event form.
6. The event description is persisted to MongoDB only when the admin clicks **Save Event**.

### Resilient Degradation
If `GEMINI_API_KEY` is not configured in `.env`, the endpoint returns a clear 503 response explaining how to obtain a free key from Google AI Studio. **The rest of the application remains 100% operational.**

---

## 14. Authentication & Security Architecture

1. **Password Hashing**: Stored passwords use bcrypt with an adaptive work factor (10 salt rounds), making brute-force and rainbow table attacks infeasible.
2. **JWT via HTTP-only Cookies**: Authentication tokens are stored in `HttpOnly` cookies, preventing token theft via Cross-Site Scripting (XSS).
3. **Role-Based Access Control (RBAC)**: Express middleware `authorize(['admin'])` strictly blocks non-administrators from creating events, deleting records, or viewing administrative analytics.
4. **CORS Restrictions**: Server allows requests only from whitelisted origins (`CLIENT_URL`).
5. **Rate Limiting**: `express-rate-limit` throttles login attempts and AI generation requests to protect against denial of service and credential stuffing.
6. **NoSQL Injection Prevention**: Primitive type validation in `validate.js` ensures object injection cannot bypass queries.

---

## 15. Automated & Manual Testing Guide

### Automated Test Execution
Run the full test suite with one command:
```powershell
npm run test:server
```

**Results Verified**:
```
 ✓ tests/api.test.js > EventEase AI API Automated Test Suite (15 tests passed)
   - 1. GET /api/health returns 200 with service status and database state
   - 2. POST /api/auth/register creates a student account with hashed password
   - 3. POST /api/auth/login authenticates user with valid credentials
   - 4. POST /api/auth/login rejects invalid credentials with 401
   - 5. GET /api/auth/me rejects unauthenticated requests with 401
   - 6. POST /api/events allows admin to create event and forbids student
   - 7. GET /api/events retrieves published events with available seat counts
   - 8. PUT & PATCH /api/events/:id allows admin to edit event and update status
   - 9. POST /api/events/:id/register prevents duplicate active registrations
   - 10. POST /api/events/:id/register enforces maximum registration capacity
   - 11. DELETE /api/registrations/:id cancels student registration
   - 12. DELETE /api/registrations/:id prevents unauthorized cancellation
   - 13. GET /api/admin/analytics/overview returns calculated platform stats
   - 14. POST /api/ai/generate-description returns helpful error if API key is unconfigured
   - 15. POST /api/auth/register with invalid data returns 400 validation errors

 Test Files  1 passed (1)
      Tests  15 passed (15)
```

For complete manual testing instructions during your evaluation, see [`docs/TESTING_GUIDE.md`](file:///c:/Users/SANIA/Downloads/eventease-ai/docs/TESTING_GUIDE.md).

---

## 16. Troubleshooting & Common Errors

Refer to [`docs/TROUBLESHOOTING.md`](file:///c:/Users/SANIA/Downloads/eventease-ai/docs/TROUBLESHOOTING.md) for detailed solutions to:
- Local MongoDB service connection errors vs MongoDB Atlas setup.
- Port 5000 / 5173 collisions (`EADDRINUSE`) and PowerShell process termination.
- PowerShell script execution policy bypass (`Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass`).
- Gemini API key configuration and rate-limit handling.
- CORS configuration when deploying to different origins.

---

## 17. Viva Examination Quick Reference

A complete set of **50 viva questions and detailed answers** is available in [`docs/VIVA_PREPARATION.md`](file:///c:/Users/SANIA/Downloads/eventease-ai/docs/VIVA_PREPARATION.md).

### High-Yield Questions to Review:
1. *What is the difference between Authentication and Authorization?* (See Q36)
2. *Why use HTTP-only cookies instead of localStorage for JWT?* (See Q39)
3. *How do you prevent duplicate registrations concurrently?* (See Q31)
4. *How does Mongoose calculate remaining capacity?* (See Q32)
5. *Why is the Gemini AI API called from the backend instead of the frontend?* (See Q46)

---

## 18. Project Limitations & Future Scope

### Current Limitations:
- Designed primarily for free campus events (no payment gateway integration).
- In-app notification banners rather than automated SMS/Email gateways.
- Attendance marked manually by administrators rather than optical barcode scanners.

### Future Scope:
- **Digital QR Code Passes**: Generate unique QR tickets on the student dashboard that volunteers scan at the door using a camera.
- **Automated Participation Certificates**: Automatically generate downloadable PDF certificates for students marked `attended`.
- **Inter-College Federation**: Multi-tenant support allowing multiple colleges to share events.

---

## 19. Verified Implementation Status

| Component | Status | Notes |
|---|:---:|---|
| **Frontend UI & Layout** | Verified | Responsive navigation, hero section, card grid, modals, skeletons |
| **Backend Express Server**| Verified | RESTful controllers, rate limiting, centralized error handler |
| **MongoDB Integration** | Verified | Verified with in-memory test runner and local/Atlas configurations |
| **Database Seed Script** | Verified | `server/scripts/seed.js` initializes admin, students, and events |
| **Authentication (JWT)** | Verified | bcrypt hashing, HTTP-only cookie support, role protection |
| **Event CRUD & Filters** | Verified | Search, category filtering, status management, drafting |
| **Atomic Seat Limits** | Verified | Prevents overbooking; verified via automated test #10 |
| **Duplicate Prevention** | Verified | Verified via partial unique index and automated test #9 |
| **Recharts Analytics** | Verified | Real-time trends area chart and category pie chart |
| **Gemini AI Integration**| Verified | `@google/genai` integration with graceful error handling |
| **Automated Tests** | Verified | **15/15 passing** via Vitest test suite |
| **Production Build** | Verified | `vite build` completed in 5.29s with chunk optimization |

---

## Academic Submission & Credits

- **Project Title**: EventEase AI — Smart College Event Management System
- **Subject**: Full Stack Development (FSD) Mini Project
- **Documentation**: All documentation files in `docs/` are synchronized with the codebase.
