# Setup & Installation Guide — EventEase AI

## 1. Prerequisites

Ensure you have the following installed on your Windows machine:
1. **Node.js**: Version 18.x, 20.x, or 22.x ([Download Node.js](https://nodejs.org/))
2. **npm**: Version 9.x or higher (comes bundled with Node.js)
3. **PowerShell** or **VS Code Terminal**
4. **MongoDB**:
   - Either a free cloud **MongoDB Atlas** cluster ([mongodb.com/atlas](https://www.mongodb.com/cloud/atlas))
   - OR **Local MongoDB Community Server** running on `mongodb://127.0.0.1:27017`
5. *(Optional for AI Feature)*: Free **Google Gemini API Key** from [Google AI Studio](https://aistudio.google.com/app/apikey).

### Verify Node & npm in PowerShell:
```powershell
node -v
npm -v
```

---

## 2. Project Directory Structure Setup

Open PowerShell in the root directory:
```powershell
cd c:\Users\SANIA\Downloads\eventease-ai
```

---

## 3. Configure Environment Variables

### 3.1 Backend Configuration (`server/.env`)

Create a `.env` file in the `server` directory (you can copy `server/.env.example`):
```powershell
Copy-Item server/.env.example server/.env
```

Open `server/.env` in VS Code and verify the settings:
```env
PORT=5000
NODE_ENV=development

# If using local MongoDB:
MONGODB_URI=mongodb://127.0.0.1:27017/eventease

# OR if using MongoDB Atlas (replace <username>, <password>, and cluster domain):
# MONGODB_URI=mongodb+srv://student_admin:MyPassword123@cluster0.abcde.mongodb.net/eventease?retryWrites=true&w=majority

JWT_SECRET=eventease_secret_jwt_key_super_secure_32_characters_long
JWT_EXPIRES_IN=7d

# Add your Gemini key to enable AI Event Descriptions (optional, app works without it):
GEMINI_API_KEY=your_actual_gemini_api_key_here

CLIENT_URL=http://localhost:5173
```

### 3.2 Frontend Configuration (`client/.env`)

Create a `.env` file in the `client` directory:
```powershell
Copy-Item client/.env.example client/.env
```

Ensure it contains:
```env
VITE_API_URL=/api
```

---

## 4. Install Dependencies

You can install all dependencies from the root directory with one command:
```powershell
npm run install:all
```

Or install separately:
```powershell
# Install backend dependencies
cd server
npm install

# Install frontend dependencies
cd ../client
npm install

# Return to root
cd ..
```

---

## 5. Seed the Database with Sample Data

The seed script initializes the Administrator account, sample students, realistic campus events across multiple categories, and active registrations.

Run the seed command from the root directory:
```powershell
npm run seed
```
*(Or inside `server/`: `npm run seed`)*

### Default Accounts Created:
- **Administrator**:
  - Email: `admin@eventease.edu`
  - Password: `Admin@123`
  - Role: `admin`
- **Student 1**:
  - Email: `aarav@eventease.edu`
  - Password: `Student@123`
- **Student 2**:
  - Email: `diya@eventease.edu`
  - Password: `Student@123`

---

## 6. Running the Automated Tests

Verify that your backend routes, database constraints, capacity rules, and authentication logic function properly:
```powershell
npm run test:server
```
*(Or inside `server/`: `npm test`)*

You will see 15 automated integration tests execute and pass against the in-memory MongoDB engine.

---

## 7. Starting the Development Servers

Open **two PowerShell windows** in VS Code:

### Window 1 — Start the Backend Server:
```powershell
cd server
npm run dev
```
- Output: Server listening on `http://localhost:5000`
- Health check available at: `http://localhost:5000/api/health`

### Window 2 — Start the Frontend Application:
```powershell
cd client
npm run dev
```
- Output: Vite dev server running on `http://localhost:5173`

Open your web browser and navigate to:
👉 **`http://localhost:5173`**

---

## 8. Verifying Production Build

To test the optimized production build of the React client:
```powershell
cd client
npm run build
npm run preview
```
