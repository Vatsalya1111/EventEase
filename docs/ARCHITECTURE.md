# System Architecture — EventEase AI

## 1. High-Level System Architecture

EventEase AI follows a modern, decoupled **Model-View-Controller (MVC) + Service Layer Architecture** structured over the MERN stack (MongoDB, Express.js, React, Node.js) with external intelligence powered by Google Gemini.

```mermaid
flowchart TB
    subgraph ClientLayer ["Client Layer (React 18 + Vite)"]
        UI["React SPA<br/>(JSX, CSS Tokens, React Router)"]
        State["State & Context<br/>(AuthContext, ToastContext)"]
        ClientService["API Service Layer<br/>(Fetch Wrapper, Cookie Handling)"]
        Charts["Analytics Visualizations<br/>(Recharts)"]
    end

    subgraph Gateway ["HTTP / Network Gateway"]
        Proxy["Vite Dev Proxy / Reverse Proxy<br/>Port 5173 ➔ Port 5000"]
        CORS["CORS & Cookie Validation"]
    end

    subgraph ServerLayer ["Backend Application (Node.js + Express)"]
        Middlewares["Middleware Pipeline<br/>(CORS, Rate Limiter, Cookie Parser, Auth JWT)"]
        Routers["Express Routers<br/>(/api/auth, /api/events, /api/registrations, /api/admin, /api/ai)"]
        Controllers["Controllers Layer<br/>(Request validation & HTTP status formatting)"]
        Services["Business Services Layer<br/>(Registration logic, Capacity rules, Analytics)"]
        ErrorHandler["Centralized Error Handler<br/>(Mongoose, JWT & Custom Errors)"]
    end

    subgraph DataLayer ["Data & External Services Layer"]
        MongooseODM["Mongoose ODM Models<br/>(User, Event, Registration)"]
        MongoDB[(MongoDB Database<br/>Local / Atlas)]
        GeminiAPI["Google Gemini AI API<br/>(@google/genai SDK)"]
    end

    UI --> State
    State --> ClientService
    ClientService --> Proxy
    Proxy --> CORS
    CORS --> Middlewares
    Middlewares --> Routers
    Routers --> Controllers
    Controllers --> Services
    Services --> MongooseODM
    MongooseODM --> MongoDB
    Services --> GeminiAPI
    Services --> ErrorHandler
    ErrorHandler --> Controllers
    ClientService --> Charts
```

---

## 2. Request-Response Lifecycle Flow

```mermaid
sequenceDiagram
    autonumber
    actor User as Student / Administrator
    participant React as React Frontend (Vite)
    participant AuthContext as Auth & Toast Context
    participant Express as Express.js Router
    participant Middleware as Auth & Validation Middleware
    participant Controller as Controller
    participant Service as Service Layer
    participant Mongoose as Mongoose ODM
    participant MongoDB as MongoDB Database

    User->>React: Performs action (e.g. Register for Event)
    React->>Express: POST /api/events/:id/register (Credentials / Cookie)
    Express->>Middleware: Verify JWT & Validate ObjectId
    alt Token Missing or Expired
        Middleware-->>React: 401 Unauthorized JSON
        React->>AuthContext: Redirect to Login / Clear Session
    else Token Valid
        Middleware->>Controller: Invokes registerForEvent(req, res)
        Controller->>Service: registerStudentForEvent(studentId, eventId)
        Service->>Mongoose: Query Event & Active Registrations
        Mongoose->>MongoDB: db.events.findOne() & db.registrations.count()
        MongoDB-->>Mongoose: Event doc & Active Count
        alt Event Full or Already Registered
            Service-->>Controller: Throws 400 / 409 Conflict
            Controller-->>React: 400/409 JSON Error message
            React->>User: Displays Toast Warning
        else Valid Registration
            Service->>Mongoose: db.registrations.create()
            Mongoose->>MongoDB: Insert Registration Document
            MongoDB-->>Service: Saved Registration
            Service-->>Controller: Enriched Registration
            Controller-->>React: 201 Created JSON
            React->>User: Displays Success Toast & Updates Seat Meter
        end
    end
```

---

## 3. Authentication & Role-Based Authorization Flow

```mermaid
flowchart TD
    Start([User Submits Login Form]) --> SendReq["POST /api/auth/login<br/>{ email, password }"]
    SendReq --> RateCheck{Rate Limit<br/>Exceeded?}
    RateCheck -- Yes --> Err429[Return 429 Too Many Requests]
    RateCheck -- No --> FindUser["User.findOne({ email })"]
    FindUser --> UserExists{User Exists?}
    UserExists -- No --> Err401[Return 401 Invalid Credentials]
    UserExists -- Yes --> BcryptComp["bcrypt.compare(password, passwordHash)"]
    BcryptComp --> PassMatch{Password Matches?}
    PassMatch -- No --> Err401
    PassMatch -- Yes --> SignJWT["jwt.sign({ id, role }, JWT_SECRET)"]
    SignJWT --> SetCookie["Set HTTP-only Cookie 'token'<br/>+ Return sanitized user JSON"]
    SetCookie --> AuthSuccess[Return 200 OK + User Object]
    AuthSuccess --> ClientStore["Frontend stores user state in AuthContext<br/>Redirects to Dashboard based on Role"]
```

---

## 4. Gemini AI Description Generation Architecture

```mermaid
flowchart LR
    subgraph FrontendAdmin ["Admin Interface"]
        Form["Event Creation Form<br/>(Title, Category, Venue, Tone)"]
        Trigger["Click 'Generate with AI'"]
    end

    subgraph BackendAI ["Express Server Service"]
        AIRoute["POST /api/ai/generate-description"]
        AuthCheck{"Is User Admin?"}
        KeyCheck{"Is GEMINI_API_KEY Configured?"}
        PromptBuilder["Structured Prompt Generator<br/>- Marketing Hook<br/>- Overview<br/>- Highlights<br/>- Logistics<br/>- Call to Action"]
        SDKCall["@google/genai SDK<br/>gemini-2.5-flash"]
    end

    subgraph GoogleCloud ["Google Gemini Platform"]
        GeminiService["Google Generative AI Service"]
    end

    Form --> Trigger
    Trigger --> AIRoute
    AIRoute --> AuthCheck
    AuthCheck -- No --> Deny[403 Forbidden]
    AuthCheck -- Yes --> KeyCheck
    KeyCheck -- Missing --> ErrKey[503 Setup Guide Message]
    KeyCheck -- Present --> PromptBuilder
    PromptBuilder --> SDKCall
    SDKCall --> GeminiService
    GeminiService --> SDKCall
    SDKCall --> ReturnText[Return 200 JSON with Description]
    ReturnText --> LivePreview["Display in Editable Textarea<br/>Allow Review & Insert into Event Form"]
```

---

## 5. Architectural Principles Followed

1. **Separation of Concerns**: Routes declare endpoints and middleware; controllers handle HTTP parameters and responses; services encapsulate business logic and database aggregation; models define schema constraints.
2. **Defensive API Design**: Request payloads and MongoDB ObjectIds are validated before invoking database queries.
3. **Database-Enforced Integrity**: Unique partial compound indexes prevent duplicate active student registrations even under concurrent requests.
4. **Security by Default**: Passwords hashed with bcrypt (salt rounds 10), HTTP-only cookies prevent XSS theft, CORS whitelisting blocks unauthorized external origins, and API keys are strictly confined to the backend environment.
