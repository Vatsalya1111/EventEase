# EventEase AI — Smart College Event Management System

EventEase AI is a full-stack MERN (MongoDB, Express, React, Node.js) web application designed for managing college campus events, student registrations, and admin analytics—enhanced with **Google Gemini AI** for automatic event description generation.

## Features

- **Student Portal**: Browse published campus events, view formatted event details, register/cancel registrations, and track upcoming events.
- **Admin Dashboard**: Create, edit, and publish/unpublish events, monitor registration capacities, manage participants, and view platform analytics.
- **AI Event Description Generator**: Uses Google Gemini (`@google/genai`) with automatic model fallback (`gemini-2.5-flash` → `gemini-2.5-flash-lite` → `gemini-3.8-flash`) and request timeouts to generate structured Markdown event descriptions.
- **Authentication & Role-Based Access**: JWT-based authentication with separate Student and Admin roles.

## Tech Stack

- **Frontend**: React, Vite, React Router (`EventEase-AI/client`)
- **Backend**: Node.js, Express, MongoDB / Mongoose (`EventEase-AI/server`)
- **AI**: Google Gemini API (`@google/genai`)
- **Testing**: Vitest, Supertest, `mongodb-memory-server`

## Getting Started (Local)

1. **Install dependencies**:
   ```bash
   cd EventEase-AI
   npm run install:all
   ```
2. **Configure environment** (`EventEase-AI/server/.env`):
   - `MONGO_URI`
   - `JWT_SECRET`
   - `GEMINI_API_KEY`
3. **Run development servers**:
   ```bash
   npm run server
   npm run client
   ```
4. **Run backend tests**:
   ```bash
   npm run test:server
   ```

## Deployment (Vercel)

Both `EventEase-AI/server` and `EventEase-AI/client` include `vercel.json` configurations for deploying to Vercel with a cloud MongoDB Atlas database.
