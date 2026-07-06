# 🚀 Career Buddy! — Run Without Docker (npm method)

**No Docker needed.** Just Node.js and npm.

---

## Prerequisites

1. **Node.js** (v18+) — https://nodejs.org
   - Download the **LTS** version for Windows
   - Run installer → next → next → finish
   - Restart your computer

2. **PostgreSQL client** (for `psql` command)
   - https://www.postgresql.org/download/windows/
   - Or use online Neon SQL editor (see Step 3 below)

3. **Neon Postgres account** — https://console.neon.tech
   - Create a free project
   - Copy the connection string

4. **Groq API key** — https://console.groq.com/keys
   - Create a free account
   - Generate an API key

---

## Step 1: Verify Node.js installed

Open PowerShell or Command Prompt and run:

```powershell
node --version
npm --version
```

You should see version numbers like `v20.x.x` and `10.x.x`.

---

## Step 2: Set up your Neon database

### Option A: Using psql (if you installed PostgreSQL client)

```powershell
cd D:\career-buddy
psql "YOUR_NEON_CONNECTION_STRING" -f backend/db/schema.sql
```

Replace `YOUR_NEON_CONNECTION_STRING` with your actual Neon connection (from console.neon.tech).

### Option B: Using Neon SQL editor (easier)

1. Go to https://console.neon.tech
2. Click your project → **SQL Editor**
3. Open `backend/db/schema.sql` in a text editor (Notepad)
4. Copy all the SQL code
5. Paste into the Neon SQL editor
6. Click "Execute"

---

## Step 3: Set up Backend

Open PowerShell, navigate to the project:

```powershell
cd D:\career-buddy\backend
```

Create `.env` file:

```powershell
copy .env.example .env
```

Edit `.env` with Notepad:

```powershell
notepad .env
```

Fill in the three values:

```
GROQ_API_KEY=your_groq_api_key_here
DATABASE_URL=postgresql://user:pass@ep-xxx.neon.tech/careerbuddy?sslmode=require
JWT_SECRET=any_long_random_string_you_make_up
PORT=5000
CLIENT_URL=http://localhost:5173
```

Save and close.

Install dependencies:

```powershell
npm install
```

Start the backend:

```powershell
npm run dev
```

You should see:
```
🚀 Career Buddy! backend running on http://localhost:5000
```

**Leave this running.** Open a new PowerShell window for the next step.

---

## Step 4: Set up Frontend

In a **new PowerShell window**:

```powershell
cd D:\career-buddy\frontend
npm install
npm run dev
```

You should see:
```
VITE v5.x.x ready in xxx ms

➜  Local:   http://localhost:5173/
➜  press h to show help
```

---

## Step 5: Open in Browser

Click or visit: **http://localhost:5173**

You're done! 🎉

---

## Stopping

- Press `Ctrl+C` in both PowerShell windows to stop backend and frontend

## Restarting next time

**Terminal 1 (Backend):**
```powershell
cd D:\career-buddy\backend
npm run dev
```

**Terminal 2 (Frontend):**
```powershell
cd D:\career-buddy\frontend
npm run dev
```

---

## Troubleshooting

### "`npm` is not recognized"
- Node.js not installed or not in PATH
- Restart PowerShell / your computer
- Verify: `node --version`

### "Cannot connect to Neon database"
- Check `DATABASE_URL` in `.backend/.env` is correct
- Copy it exactly from Neon console (watch for trailing spaces)
- Make sure you ran the schema SQL file

### "Error: Cannot find module"
- Run `npm install` again in the directory that's failing
- Delete `node_modules` folder and try again:
  ```powershell
  rmdir node_modules -Recurse -Force
  npm install
  ```

### "Port 5000 already in use"
- Another app is using that port
- Change in `backend/.env`: `PORT=5001`
- Then access backend at `http://localhost:5001`

### "Port 5173 already in use"
- Kill the process or use a different port
- Edit `frontend/vite.config.js` and change port in the `server` section

### Frontend won't connect to backend
- Make sure **both** are running
- Check backend is at `http://localhost:5000/api/health`
- Check frontend console (F12) for error messages

---

## Project Structure (what's running where)

```
Backend (Node + Express)
├── running on: http://localhost:5000
├── provides: /api/auth, /api/interview, /api/resume, /api/progress
└── uses: Neon Postgres database

Frontend (React + Vite)
├── running on: http://localhost:5173
├── proxies /api calls to backend
└── hot-reloads as you edit code
```

---

## Developing

**Backend changes** — auto-reloads (nodemon watches files)

**Frontend changes** — auto-reloads in browser (Vite HMR)

Both should work instantly as you edit and save.

---

## Next: Deploy to production

Once you're happy:
- Backend → Render, Railway, Fly.io
- Frontend → Vercel, Netlify
- Database → Neon (already cloud)

(Instructions in main README)
