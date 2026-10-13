# Comprehensive Viva Preparation Guide — EventEase AI

This document contains **50 implementation-specific viva questions and detailed answers** structured specifically for your Full Stack Development (FSD) college project evaluation and oral defense.

Every answer follows this pedagogical framework:
1. **Direct Definition** (Clear technical explanation)
2. **Simple Explanation** (Easy to understand conceptual breakdown)
3. **Relation to EventEase AI** (Exact file, model, or route in this codebase)
4. **Concrete Code / System Example**
5. **Expected Follow-up Question & Answer**

---

## Table of Contents
1. [General Project & Architectural Questions (Q1 - Q8)](#1-general-project--architectural-questions)
2. [Frontend Engineering & React Questions (Q9 - Q17)](#2-frontend-engineering--react-questions)
3. [Backend Engineering & Express.js Questions (Q18 - Q26)](#3-backend-engineering--expressjs-questions)
4. [Database & Mongoose Questions (Q27 - Q35)](#4-database--mongoose-questions)
5. [Authentication & Web Security Questions (Q36 - Q42)](#5-authentication--web-security-questions)
6. [Generative AI & LLM Integration Questions (Q43 - Q46)](#6-generative-ai--llm-integration-questions)
7. [Testing, Quality Assurance & Deployment Questions (Q47 - Q50)](#7-testing-quality-assurance--deployment-questions)

---

## 1. General Project & Architectural Questions

### Q1: What is EventEase AI and what core problem does it solve?
- **Definition**: EventEase AI is a full-stack web application designed to centralize college event discovery, student registration, capacity management, and attendance verification.
- **Simple Explanation**: Instead of spreading event notices across physical bulletin boards, flyers, and scattered WhatsApp groups, EventEase AI provides a single digital portal where students explore activities and faculty organizers manage attendees.
- **Relation to EventEase AI**: Built with the MERN stack (MongoDB, Express.js, React, Node.js) and enhanced with Google Gemini for AI event description authoring.
- **Example**: A student logs into `http://localhost:5173/events`, searches for "Hackathon", views remaining seats, and registers with one click.
- **Follow-up**: *Why did you choose a Single Page Application (SPA)?*
  - **Answer**: SPAs deliver instant page transitions without full browser reloads, improving user experience and reducing server bandwidth by transferring only JSON payloads.

---

### Q2: What is the high-level architecture of your project?
- **Definition**: It utilizes a decoupled **Client-Server 3-Tier Architecture**: Presentation Tier (React SPA), Application Tier (Express.js RESTful API), and Data Tier (MongoDB).
- **Simple Explanation**: The user interface runs completely in the student's browser. It communicates with the backend server via HTTP requests exchanging JSON. The backend executes business rules and talks to the MongoDB database.
- **Relation to EventEase AI**: The frontend is in the `client/` folder; the backend server is in `server/src/`; external LLM calls are routed via `server/src/services/aiService.js`.
- **Example**: `React UI (EventDetailsPage)` ➔ `HTTP POST /api/events/:id/register` ➔ `Express Middleware (Auth & Validate)` ➔ `RegistrationController` ➔ `RegistrationService` ➔ `Mongoose (MongoDB)` ➔ `JSON 201 Response` ➔ `React Toast & UI update`.
- **Follow-up**: *What is the advantage of decoupling frontend and backend?*
  - **Answer**: Independent scalability, easier team division, and the backend REST API can later serve mobile apps (Android/iOS) without rewriting server logic.

---

### Q3: What were your primary technical objectives when designing the system?
- **Definition**: To enforce strict database integrity, guarantee atomic capacity control, prevent duplicate registrations, implement role-based access control (RBAC), and integrate real generative AI.
- **Simple Explanation**: We wanted a system that would not allow overbooking in college auditoriums, wouldn't allow a student to register twice, and gave faculty an AI assistant to write promotional descriptions.
- **Relation to EventEase AI**: Realized in `server/src/services/registrationService.js` and `server/src/models/Registration.js`.
- **Follow-up**: *What prevents two students from taking the last seat simultaneously?*
  - **Answer**: Our service checks remaining capacity in real-time before saving, and Mongoose indexes enforce uniqueness.

---

### Q4: What are the distinct user roles in EventEase AI?
- **Definition**: The application implements two distinct roles: `student` and `admin`.
- **Simple Explanation**: Students discover events, register, cancel their own passes, and view attendance history. Administrators create events, edit logistics, manage capacities, generate AI descriptions, and mark attendance.
- **Relation to EventEase AI**: Defined in the `role` enum in `server/src/models/User.js` and verified by `authorize(['admin'])` in `server/src/middleware/auth.js`.
- **Example**: Students accessing `/admin/dashboard` are blocked by the frontend `ProtectedRoute` and rejected with HTTP 403 Forbidden by the Express server.
- **Follow-up**: *Can a public visitor register themselves as an administrator?*
  - **Answer**: No. Public registration (`/api/auth/register`) hardcodes `role: 'student'`. Administrator accounts are provisioned exclusively via the database seed script or administrative invitation.

---

### Q5: What makes EventEase AI different from a basic event listing blog?
- **Definition**: EventEase AI is an interactive transactional state machine with persistent relational modeling, capacity constraints, role-based authorization, and AI integration.
- **Simple Explanation**: A blog simply displays static event text. EventEase AI manages active user sessions, tracks remaining seats in real time, enforces duplicate-registration protection, and calculates dynamic analytics.
- **Relation to EventEase AI**: The live capacity progress meter on `client/src/components/EventCard.jsx` dynamically recalculates whenever registrations or cancellations occur.
- **Follow-up**: *How does cancellation affect the database?*
  - **Answer**: We update registration status to `'cancelled'`, which immediately decrements the occupied seat count and frees the seat for another student while keeping audit logs intact.

---

### Q6: What are the current limitations of the system?
- **Definition**: Current limitations are operational boundaries defined within the project scope: no native payment gateway, no SMS gateway, and no mobile camera QR code scanner.
- **Simple Explanation**: All events are free campus activities, notifications are delivered in-app, and attendance is marked via the admin panel rather than barcode scanners.
- **Relation to EventEase AI**: Documented in `README.md` and `docs/PRESENTATION_OUTLINE.md`.
- **Follow-up**: *How would you add payment support if college fests charge registration fees?*
  - **Answer**: By integrating Razorpay or Stripe webhooks into `server/src/controllers/registrationController.js` to transition status from `'pending_payment'` to `'registered'`.

---

### Q7: What is the role of Artificial Intelligence in EventEase AI?
- **Definition**: An automated generative copywriting service powered by Google Gemini that generates professional, structured event descriptions from brief organizer inputs.
- **Simple Explanation**: Instead of organizers struggling to write engaging event posters, they enter bullet points (e.g. topic, venue, activities, tone) and Gemini outputs a formatted overview, agenda highlights, and call-to-action.
- **Relation to EventEase AI**: Implemented in `server/src/services/aiService.js` and displayed via `client/src/components/AiDescriptionModal.jsx`.
- **Follow-up**: *Does AI automatically publish the event?*
  - **Answer**: No. Human-in-the-loop design ensures the organizer reviews, edits, and explicitly approves the description before saving.

---

### Q8: What are future enhancements for this project?
- **Definition**: Planned extensions include mobile QR ticket generation, email/SMS reminders, automated certificate issuance, and multi-college federation.
- **Simple Explanation**: Generating a digital QR pass for students that volunteers scan at the door using a mobile app to verify attendance in one second.

---

## 2. Frontend Engineering & React Questions

### Q9: What is React and why did you use it?
- **Definition**: React is an open-source JavaScript library developed by Meta for building component-driven user interfaces using a declarative virtual DOM.
- **Simple Explanation**: Instead of manually manipulating HTML elements using `document.getElementById`, React allows us to describe what the UI should look like for a given state, and automatically re-renders only the changed parts.
- **Relation to EventEase AI**: Drives the entire user interface under `client/src/`.
- **Follow-up**: *What is the Virtual DOM?*
  - **Answer**: An in-memory lightweight representation of the real DOM. React compares the previous and updated Virtual DOMs (a process called "reconciliation" or "diffing") and batches only the necessary changes to the real browser DOM.

---

### Q10: What is Vite and why choose it over Create React App (CRA)?
- **Definition**: Vite is a modern frontend build tool that leverages native ES Modules (ESM) in the browser and the lightning-fast Go-based bundler esbuild during development.
- **Simple Explanation**: Create React App relies on Webpack, which bundles the entire application before starting, leading to slow startup times (30–60 seconds). Vite starts instantly (< 1 second) and provides Hot Module Replacement (HMR) without reloading the page.
- **Relation to EventEase AI**: Configured in `client/vite.config.js`.

---

### Q11: What is a React Component?
- **Definition**: A self-contained, reusable block of UI logic and markup that accepts optional inputs called `props` and returns JSX.
- **Simple Explanation**: Like a custom HTML tag. For instance, `<EventCard event={data} />` encapsulates the thumbnail, category badge, title, seat meter, and button into one reusable file.
- **Relation to EventEase AI**: Located in `client/src/components/` (e.g., `EventCard.jsx`, `Navbar.jsx`, `Modal.jsx`).
- **Follow-up**: *What is the difference between props and state?*
  - **Answer**: `props` are read-only inputs passed from a parent component to a child; `state` is internal data managed within the component that can change over time.

---

### Q12: What are React Hooks and which ones did you use?
- **Definition**: Functions that let function components use state and other React features without writing class components.
- **Simple Explanation**: Special helper functions provided by React, starting with `use`.
- **Relation to EventEase AI**:
  - `useState`: Holds component data (e.g., `events`, `searchTerm`, `loading`).
  - `useEffect`: Triggers side effects like fetching events from the API on mount.
  - `useContext`: Shares global state across the tree without prop drilling (used in `AuthContext` and `ToastContext`).
  - `useCallback`: Memoizes API fetch functions to prevent unnecessary re-creations.
  - `useParams` / `useNavigate` / `useSearchParams`: Provided by React Router for routing logic.

---

### Q13: What does the `useEffect` hook do?
- **Definition**: Tells React that your component needs to perform a side effect after rendering (such as data fetching, timers, or subscribing to browser events).
- **Simple Explanation**: It runs code after the component appears on screen, and re-runs only when items in its dependency array change.
- **Relation to EventEase AI**: In `client/src/pages/EventsPage.jsx`:
  ```javascript
  useEffect(() => {
    loadEvents();
  }, [loadEvents]);
  ```
- **Follow-up**: *What happens if the dependency array is empty `[]`?*
  - **Answer**: The effect runs only once when the component mounts and cleans up when it unmounts.

---

### Q14: How does React Router work in your application?
- **Definition**: React Router is a standard client-side routing library that synchronizes the browser URL with rendered component hierarchies without triggering a page reload.
- **Simple Explanation**: When a user clicks a `<Link to="/events" />`, React Router intercepts the click, updates the URL bar via the HTML5 History API, and renders `<EventsPage />` instantly without contacting a web server for new HTML.
- **Relation to EventEase AI**: Routes are mapped inside `client/src/App.jsx`.
- **Follow-up**: *How did you protect private routes?*
  - **Answer**: Using `<ProtectedRoute allowedRoles={['admin']}>` in `client/src/components/ProtectedRoute.jsx` which checks if `isAuthenticated` is true and if `user.role` matches.

---

### Q15: How is form validation handled on the frontend?
- **Definition**: Client-side form validation provides immediate user feedback before sending network requests, checking field length, email formats, and password confirmation.
- **Simple Explanation**: In `RegisterPage.jsx`, if the password is shorter than 6 characters or doesn't match the confirmation, an error message appears immediately without waiting for a server roundtrip.
- **Follow-up**: *Is frontend validation sufficient for security?*
  - **Answer**: No! Anyone can bypass frontend validation using Postman or `curl`. Therefore, strict server-side validation in `server/src/middleware/validate.js` is mandatory.

---

### Q16: How did you implement charts and analytics?
- **Definition**: Using **Recharts**, a composable charting library built on React components and SVG.
- **Simple Explanation**: We feed arrays of database aggregation objects into `<AreaChart />` and `<PieChart />` to display registration trends and event category breakdowns.
- **Relation to EventEase AI**: Implemented in `client/src/pages/AdminDashboard.jsx`.

---

### Q17: What are design tokens and how are they implemented in your CSS?
- **Definition**: Reusable design variables representing colors, typography, border radii, transitions, and shadows stored as CSS Custom Properties (`--variable-name`).
- **Simple Explanation**: Storing our color palette in `variables.css` (e.g. `--color-primary: #4338ca;`) so any UI component can reference standard styling, ensuring a uniform visual identity.
- **Relation to EventEase AI**: Defined in `client/src/styles/variables.css`.

---

## 3. Backend Engineering & Express.js Questions

### Q18: What is Node.js and why is it used?
- **Definition**: Node.js is an open-source, cross-platform JavaScript runtime environment built on Google Chrome's V8 engine that executes JavaScript outside the browser.
- **Simple Explanation**: It allows us to write backend servers and database queries in JavaScript, allowing full-stack developers to use the same language across both frontend and backend.
- **Follow-up**: *What is Node's Event Loop?*
  - **Answer**: A single-threaded, non-blocking asynchronous architecture that offloads I/O operations (like database queries and file reads) to the system kernel and invokes callbacks upon completion.

---

### Q19: What is Express.js?
- **Definition**: Express.js is a minimal, unopinionated web application framework for Node.js designed for building RESTful APIs and web applications.
- **Simple Explanation**: Node.js provides basic HTTP primitives; Express provides convenient routing, middleware support, cookie parsing, and JSON request/response handling.
- **Relation to EventEase AI**: Initialized in `server/src/app.js`.

---

### Q20: What is Middleware in Express?
- **Definition**: A function with access to the Request object (`req`), Response object (`res`), and the `next` function in the application’s request-response cycle.
- **Simple Explanation**: A checkpoint or filter through which incoming requests must pass before reaching the route controller.
- **Relation to EventEase AI**:
  - `authenticate`: Checks if the user is logged in.
  - `authorize(['admin'])`: Verifies user privileges.
  - `validateEventPayload`: Verifies form inputs.
  - `errorHandler`: Catches runtime exceptions.
- **Example**:
  ```javascript
  router.post('/', authenticate, authorize('admin'), validateEventPayload, eventController.createEvent);
  ```

---

### Q21: What is a REST API?
- **Definition**: Representational State Transfer (REST) is an architectural style for networked systems relying on stateless communication and standard HTTP verbs (`GET`, `POST`, `PUT`, `PATCH`, `DELETE`).
- **Simple Explanation**: A standardized way for the frontend to ask the server for data or instruct it to perform actions.
- **Follow-up**: *What is the difference between PUT and PATCH?*
  - **Answer**: `PUT` replaces an entire resource with a new representation; `PATCH` applies partial modifications to specific fields (such as updating only event status in `PATCH /api/events/:id/status`).

---

### Q22: What are Controllers and Services in your backend?
- **Definition**: The **Controller** handles HTTP requests, extracts parameters, and returns HTTP status codes. The **Service** encapsulates the pure business logic, database queries, and computations.
- **Simple Explanation**: Controllers are the "receptionists" who greet the request and send back the letter; Services are the "workers" who execute the actual business calculations.
- **Relation to EventEase AI**: `server/src/controllers/eventController.js` calls `server/src/services/eventService.js`.

---

### Q23: What is the difference between HTTP Status Code 401 and 403?
- **Definition**:
  - **401 Unauthorized**: The user is unauthenticated (missing, expired, or invalid token). They must log in.
  - **403 Forbidden**: The user is authenticated, but lacks sufficient permissions (e.g. a student trying to create or delete an event).
- **Relation to EventEase AI**:
  - Request with no token ➔ `401 {"message": "Authentication required. Please log in."}`
  - Student trying to access `/api/events` POST ➔ `403 {"message": "Forbidden: requires one of the following roles: [admin]"}`

---

### Q24: What is the difference between HTTP 400, 404, 409, and 500?
- **400 Bad Request**: Client sent malformed syntax or failed validation (e.g., event title too short).
- **404 Not Found**: Target resource does not exist (e.g., event ID not found).
- **409 Conflict**: Request conflicts with current database state (e.g., duplicate email address or duplicate active registration).
- **500 Internal Server Error**: Unhandled backend exception or database failure.

---

### Q25: How is centralized error handling implemented?
- **Definition**: An Express error-handling middleware function taking four arguments: `(err, req, res, next)`.
- **Simple Explanation**: Instead of writing `res.status(500).json(...)` in every single route, controllers pass errors via `next(error)`, and one centralized error handler inspects the error type, sets appropriate HTTP status codes, and returns clean JSON.
- **Relation to EventEase AI**: Implemented in `server/src/middleware/errorHandler.js`. Catches Mongoose `ValidationError`, `CastError`, duplicate key errors (code 11000), and JWT errors.

---

### Q26: Why use rate limiting?
- **Definition**: An operational control mechanism that restricts the number of requests a client IP can make within a specified time window.
- **Simple Explanation**: Prevents attackers or automated bots from brute-forcing student passwords or spamming our Gemini AI endpoint.
- **Relation to EventEase AI**: Configured in `server/src/middleware/rateLimiter.js` using `express-rate-limit`.

---

## 4. Database & Mongoose Questions

### Q27: What is MongoDB and why is it categorized as NoSQL?
- **Definition**: MongoDB is a source-available, document-oriented NoSQL database that stores data in flexible, JSON-like BSON (Binary JSON) records instead of relational tables with rigid columns.
- **Simple Explanation**: Instead of storing event data split across multiple normalized SQL tables, MongoDB stores each event as a rich document that can easily evolve over time.

---

### Q28: What is Mongoose and why do we use it with MongoDB?
- **Definition**: Mongoose is an Object Data Modeling (ODM) library for MongoDB and Node.js that provides schema validation, type casting, query building, and lifecycle middleware.
- **Simple Explanation**: Pure MongoDB is schema-less (you could accidentally insert an event without a title or capacity). Mongoose enforces strict rules so only valid data can be saved.
- **Relation to EventEase AI**: Schemas defined in `server/src/models/` (`User.js`, `Event.js`, `Registration.js`).

---

### Q29: What is an ObjectId in MongoDB?
- **Definition**: A 12-byte unique identifier automatically generated for every document's `_id` field.
- **Simple Explanation**: It is the primary key. It consists of:
  - 4-byte timestamp (creation time)
  - 5-byte random value (machine and process identifier)
  - 3-byte incrementing counter
- **Relation to EventEase AI**: Used as references between models (`createdBy` references `User`, `student` references `User`, `event` references `Event`).

---

### Q30: How are relationships modeled in your database?
- **Definition**: We use **Document Referencing (Normalized Data Modeling)** using Mongoose `Schema.Types.ObjectId` with the `ref` option.
- **Simple Explanation**: Instead of embedding all registrations directly inside the Event document (which could exceed MongoDB's 16MB document size limit for large events), each registration is its own document referencing the Student's `_id` and the Event's `_id`.
- **Example**: In `Registration.js`:
  ```javascript
  student: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }
  ```

---

### Q31: How do you prevent duplicate active registrations?
- **Definition**: Through a dual-layer strategy: business-logic querying in the service layer, reinforced by a **Mongoose Unique Partial Compound Index**.
- **Simple Explanation**: At the database level, MongoDB enforces that the combination of `student` and `event` must be unique whenever status is `'registered'` or `'attended'`.
- **Code**: In `server/src/models/Registration.js`:
  ```javascript
  registrationSchema.index(
    { student: 1, event: 1 },
    {
      unique: true,
      partialFilterExpression: { status: { $in: ['registered', 'attended'] } }
    }
  );
  ```

---

### Q32: How is registration capacity calculated and enforced?
- **Definition**: Prior to inserting a registration, the service computes total active registrations via an aggregation count:
  $$\text{activeCount} = \text{count}(\text{event} = \text{id}, \text{status} \in [\text{'registered'}, \text{'attended'}])$$
- **Simple Explanation**: If an auditorium has 100 seats and 100 active registrations exist, any subsequent registration attempt is immediately rejected with HTTP 400.
- **Relation to EventEase AI**: In `server/src/services/registrationService.js` and `eventService.js`.

---

### Q33: Why are database indexes important?
- **Definition**: Data structures (typically B-trees) that store a small portion of the collection's data in an easy-to-traverse form, dramatically accelerating query lookup times from $O(N)$ (collection scan) to $O(\log N)$ (index scan).
- **Simple Explanation**: Without an index, finding an event by date requires MongoDB to inspect every single document in the collection. With an index, it jumps directly to the matching dates.
- **Relation to EventEase AI**:
  - `{ eventDate: 1, status: 1 }` on `events`
  - `{ event: 1, status: 1 }` on `registrations`
  - `{ email: 1 }` (unique) on `users`

---

### Q34: What is the `populate()` method in Mongoose?
- **Definition**: A Mongoose query helper that replaces a referenced `ObjectId` in a document with the actual matching document from the foreign collection (similar to an SQL `JOIN`).
- **Simple Explanation**: When retrieving a student's registrations, `populate('event')` automatically fetches the title, date, venue, and organizer of that event.
- **Example**: In `registrationService.js`:
  ```javascript
  await Registration.find({ student: studentId }).populate('event');
  ```

---

### Q35: How does your application handle MongoDB disconnections?
- **Definition**: Connection lifecycle event listeners monitor ready states (`0 = disconnected`, `1 = connected`, `2 = connecting`, `3 = disconnecting`).
- **Simple Explanation**: `server/src/config/db.js` listens to `error` and `disconnected` events. If the database drops, `GET /api/health` reports status `disconnected` and operations fail gracefully rather than crashing the Node process.

---

## 5. Authentication & Web Security Questions

### Q36: What is the difference between Authentication and Authorization?
- **Definition**:
  - **Authentication (AuthN)**: Verifying *who* you are (identity verification via email and password).
  - **Authorization (AuthZ)**: Verifying *what* you are allowed to do (permissions verification via roles).
- **Relation to EventEase AI**:
  - Logging in with `admin@eventease.edu` authenticates you.
  - The middleware `authorize(['admin'])` permits you to create or delete events.

---

### Q37: What is JWT (JSON Web Token) and how does it work?
- **Definition**: An open, industry-standard (RFC 7519) compact and self-contained method for securely transmitting claims between parties as a JSON object.
- **Simple Explanation**: A digitally signed string consisting of three parts separated by dots: `Header.Payload.Signature`.
  - **Header**: Algorithm used (e.g. `HS256`).
  - **Payload**: User claims (e.g. `{ id: "...", role: "admin" }`).
  - **Signature**: Generated using a private secret key (`JWT_SECRET`) to ensure the token hasn't been tampered with.
- **Relation to EventEase AI**: Signed in `server/src/utils/token.js`.

---

### Q38: Why do we hash passwords with bcrypt instead of storing plain text?
- **Definition**: Hashing is a one-way mathematical cryptographic function. If an unauthorized party gains access to the database, they cannot reverse the hashes into plain-text passwords.
- **Simple Explanation**: Plain-text passwords would expose users. bcrypt incorporates a **Salt** (random string) and an adjustable work factor (salt rounds: 10), protecting against Rainbow Table and dictionary attacks.
- **Relation to EventEase AI**: Executed in `server/src/controllers/authController.js` and verified via `User.comparePassword()`.

---

### Q39: Why are HTTP-only Cookies preferred over localStorage for storing JWTs?
- **Definition**: Cookies with the `HttpOnly` flag cannot be accessed by client-side JavaScript (`document.cookie`), neutralizing **Cross-Site Scripting (XSS)** token theft attacks.
- **Simple Explanation**: If malicious JavaScript is injected into the webpage, it can read everything inside `localStorage`. An HTTP-only cookie is invisible to JavaScript and is sent automatically by the browser with each request.
- **Relation to EventEase AI**: Set via `res.cookie('token', token, { httpOnly: true, secure: ..., sameSite: ... })` in `server/src/utils/token.js`.

---

### Q40: What is CORS (Cross-Origin Resource Sharing)?
- **Definition**: A browser security mechanism that uses HTTP headers to restrict which external domains or origins are permitted to read resources from an API server.
- **Simple Explanation**: Prevents an unauthorized website (e.g. `malicious-site.com`) from making requests to your backend on behalf of an authenticated user.
- **Relation to EventEase AI**: Configured in `server/src/app.js` to whitelist `http://localhost:5173` with `credentials: true`.

---

### Q41: How do you prevent NoSQL Injection attacks?
- **Definition**: Sanitizing and type-checking input parameters before passing them to database query operators.
- **Simple Explanation**: Attackers might send `{ email: { "$gt": "" } }` to bypass password checks. We strictly validate that email and password are primitive strings in `validateLogin` before invoking Mongoose queries.

---

### Q42: Why must API keys never be committed to Git repositories?
- **Definition**: Public repositories are constantly scraped by automated bots. Committing API keys leaks credentials, leading to unauthorized quota usage, service denial, and financial costs.
- **Simple Explanation**: We keep secrets in `server/.env` and add `.env` to `.gitignore`. In source control, we only commit `.env.example` with blank placeholders.

---

## 6. Generative AI & LLM Integration Questions

### Q43: What is the Gemini API and what model is used in this project?
- **Definition**: Google Gemini is a family of highly capable multimodal and language models accessible via the Google GenAI SDK.
- **Simple Explanation**: A cloud AI service that receives natural language prompts and generates coherent, structured text responses.
- **Relation to EventEase AI**: We use the official `@google/genai` SDK targeting model `gemini-2.5-flash` in `server/src/services/aiService.js`.

---

### Q44: What prompt engineering techniques were applied?
- **Definition**: Prompt engineering is the practice of designing structured instructions to elicit optimal, predictable outputs from an LLM.
- **Simple Explanation**: We define a persona ("expert college event marketing specialist"), supply discrete variables (title, category, audience, venue, activities, tone), and mandate structured sections (tagline hook, overview, highlights, logistics, call-to-action).
- **Relation to EventEase AI**: Formatted in `server/src/services/aiService.js`.

---

### Q45: What happens if the Gemini API key is missing or invalid?
- **Definition**: Graceful degradation with explicit diagnostic reporting.
- **Simple Explanation**: The backend intercepts the call before crashing, checks `process.env.GEMINI_API_KEY`, and if empty, returns HTTP 503 with instructions on how to obtain a free key from Google AI Studio.
- **Relation to EventEase AI**: Tested in automated test #14 and displayed as an informational banner in `AiDescriptionModal.jsx`.

---

### Q46: Why is the AI request made from the backend rather than the React frontend?
- **Definition**: Defense-in-depth security: client browsers can never be trusted with private API keys.
- **Simple Explanation**: If the frontend called Gemini directly, the secret API key would be visible in the browser's Network tab and JavaScript source. By calling through the Express backend, the key remains confidential on the server.

---

## 7. Testing, Quality Assurance & Deployment Questions

### Q47: What is the difference between Unit Testing and Integration Testing?
- **Definition**:
  - **Unit Testing**: Tests an individual function in complete isolation.
  - **Integration Testing**: Tests multiple units working together (e.g. Express route ➔ Middleware ➔ Service ➔ Database).
- **Relation to EventEase AI**: Our 15 Vitest tests are **API Integration Tests** verifying end-to-end HTTP requests, database transactions, and status codes.

---

### Q48: How do your tests run without a running MongoDB installation?
- **Definition**: We use `mongodb-memory-server`, which spins up a temporary in-memory MongoDB binary in RAM during test execution.
- **Simple Explanation**: Tests don't require an internet connection or local database service. Each test run begins with a fresh database and is destroyed upon completion.
- **Relation to EventEase AI**: Configured in `server/tests/setup.js`.

---

### Q49: How would you deploy this project to production?
- **Definition**:
  1. **Frontend**: Build static assets via `npm run build` and deploy to a CDN/host like Vercel, Netlify, or Firebase Hosting.
  2. **Backend**: Containerize using Docker or deploy Node.js on Render, Railway, AWS ECS, or Google Cloud Run.
  3. **Database**: Use a managed MongoDB Atlas M0/M10 cluster with automated backups and network IP whitelisting.

---

### Q50: How do you debug an API endpoint that fails in production?
- **Definition**: A systematic diagnostic procedure:
  1. Inspect HTTP status code in browser DevTools Network tab.
  2. Check backend server logs (Node stdout/stderr) for unhandled exceptions.
  3. Query `GET /api/health` to verify database connectivity.
  4. Test the endpoint in Postman with identical authorization headers to isolate frontend vs backend root cause.
