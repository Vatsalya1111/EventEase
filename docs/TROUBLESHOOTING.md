# Troubleshooting & Common Issues Guide — EventEase AI

## 1. MongoDB Connection Issues

### Symptom: `Failed to connect to MongoDB: connect ECONNREFUSED 127.0.0.1:27017`
- **Cause**: Local MongoDB server service is not running on your machine.
- **Fix**:
  1. If MongoDB Community is installed, start the Windows service:
     ```powershell
     Start-Service -Name "MongoDB"
     ```
  2. If you don't have local MongoDB installed, use a free cloud **MongoDB Atlas** cluster:
     - Visit [mongodb.com/atlas](https://www.mongodb.com/cloud/atlas) and create a free M0 cluster.
     - In **Network Access**, add `0.0.0.0/0` (Allow Access from Anywhere).
     - In **Database Access**, create a user (e.g. `eventease_admin` with a password).
     - Copy the connection string into `server/.env`:
       ```env
       MONGODB_URI=mongodb+srv://eventease_admin:YourPassword@cluster0.abcde.mongodb.net/eventease?retryWrites=true&w=majority
       ```

---

## 2. Port Already in Use (EADDRINUSE)

### Symptom: `Error: listen EADDRINUSE: address already in use :::5000`
- **Cause**: A previous instance of the Node.js backend is still running in the background.
- **Fix**:
  Find the process occupying port 5000 and stop it in PowerShell:
  ```powershell
  # Find the PID using port 5000
  Get-NetTCPConnection -LocalPort 5000 -ErrorAction SilentlyContinue | Select-Object -Property OwningProcess

  # Kill the process by PID (e.g. PID 12345)
  Stop-Process -Id <PID> -Force
  ```
  Or simply kill all running node processes during development:
  ```powershell
  Stop-Process -Name "node" -Force
  ```

---

## 3. PowerShell Script Execution Policy Restriction

### Symptom: `File ... cannot be loaded because running scripts is disabled on this system`
- **Cause**: Windows PowerShell security policy restricts unsigned `.ps1` execution.
- **Fix**:
  Run this in your PowerShell terminal to enable script execution for the current session:
  ```powershell
  Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
  ```

---

## 4. Frontend Cannot Connect to Backend (`Failed to fetch` / Network Error)

### Symptom: Login or event loading displays "Unable to connect to the backend server"
- **Cause**: The Express backend server is either not running or running on a different port.
- **Fix**:
  1. Ensure `server` is actively running:
     ```powershell
     cd server
     npm run dev
     ```
  2. Verify that `http://localhost:5000/api/health` returns `{"status":"ok"}` in your browser.
  3. Ensure `client/vite.config.js` proxy targets `http://localhost:5000`.

---

## 5. Google Gemini AI API Configuration

### Symptom: `Gemini API key is not configured` when clicking "Generate with AI"
- **Cause**: `GEMINI_API_KEY` is not set or empty in `server/.env`.
- **Fix**:
  1. Get a free API key at [Google AI Studio](https://aistudio.google.com/app/apikey).
  2. Open `server/.env` and paste your key:
     ```env
     GEMINI_API_KEY=AIzaSy...YourActualKeyHere
     ```
  3. Restart the backend server (`Ctrl + C`, then `npm run dev`).
  *Note:* The rest of EventEase AI (events, registrations, dashboards, student passes) functions 100% even without the AI key.

### Symptom: `RESOURCE_EXHAUSTED / quota exceeded`
- **Cause**: Gemini free tier request per minute (RPM) exceeded.
- **Fix**: Wait 60 seconds and retry. EventEase AI includes rate-limiting protection to prevent quota exhaustion.

---

## 6. Login / Session Issues

### Symptom: `Invalid email or password`
- **Cause**: Database has not been seeded with default accounts.
- **Fix**:
  Run the seed script in PowerShell:
  ```powershell
  cd server
  npm run seed
  ```
  Default test accounts:
  - Admin: `admin@eventease.edu` / `Admin@123`
  - Student: `aarav@eventease.edu` / `Student@123`

---

## 7. CORS (Cross-Origin Resource Sharing) Errors

### Symptom: `Access to fetch at ... from origin 'http://localhost:5173' has been blocked by CORS policy`
- **Cause**: The client URL does not match `CLIENT_URL` in `server/.env`.
- **Fix**:
  Verify in `server/.env`:
  ```env
  CLIENT_URL=http://localhost:5173
  ```
  Ensure cookies and credentials (`credentials: 'include'`) are enabled.
