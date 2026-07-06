# 📦 Career Buddy! — Installation Guide

Three ways to run the project. Pick one:

---

## 🟢 **Recommended: QUICKSTART Script (Windows)**

**Fastest way. No manual commands needed.**

1. Extract `career-buddy.zip` to `D:\career-buddy`
2. Get your keys:
   - Neon connection string: https://console.neon.tech
   - Groq API key: https://console.groq.com/keys
3. **Double-click**: `QUICKSTART_NO_DOCKER.bat`
4. Answer the prompts (paste your keys when asked)
5. Script tells you to run in two terminals:
   ```powershell
   # Terminal 1
   cd backend && npm run dev
   
   # Terminal 2
   cd frontend && npm run dev
   ```
6. Open: http://localhost:5173

**That's it.** The script handles everything: Node.js check, database, dependencies.

See: [START_HERE.md](START_HERE.md)

---

## 🟡 **Manual: npm Commands (Windows/Mac/Linux)**

For developers who want full control, or if the script doesn't work.

### Prerequisites
- Node.js v18+ installed
- Neon account + connection string
- Groq API key

### Steps

**1. Database setup** (one time):
```bash
# Option A: If you have psql installed
psql "YOUR_NEON_CONNECTION_STRING" -f backend/db/schema.sql

# Option B: Use Neon SQL editor (easier)
# - Go to console.neon.tech
# - Open SQL Editor
# - Paste contents of backend/db/schema.sql
# - Click Execute
```

**2. Backend** (Terminal 1):
```bash
cd backend
npm install
cp .env.example .env
# Edit .env with your keys in a text editor
npm run dev
# Now listening on http://localhost:5000
```

**3. Frontend** (Terminal 2):
```bash
cd frontend
npm install
npm run dev
# Now listening on http://localhost:5173
```

4. Open: http://localhost:5173

See: [RUN_WITHOUT_DOCKER.md](RUN_WITHOUT_DOCKER.md) for detailed step-by-step.

---

## 🔵 **Docker: No npm/Node.js needed**

If you have Docker Desktop installed and prefer containers.

### Prerequisites
- Docker Desktop installed and running
- Neon connection string
- Groq API key

### Steps

**1. Database** (one time):
```bash
psql "YOUR_NEON_CONNECTION_STRING" -f backend/db/schema.sql
# Or use Neon SQL editor
```

**2. Environment**:
```bash
cp .env.docker .env
# Edit .env with your keys in a text editor
```

**3. Run**:
```bash
docker compose up --build
```

4. Open: http://localhost:3000

The frontend (React) runs on port 3000 and proxies API calls to the backend on port 5000 (both inside Docker).

See: [DOCKER_SETUP.md](DOCKER_SETUP.md) for troubleshooting.

---

## Comparison

| Method | Platform | Requirements | Ease | Command |
|--------|----------|--------------|------|---------|
| QUICKSTART | Windows only | Node.js v18+ | ⭐⭐⭐⭐⭐ | `QUICKSTART_NO_DOCKER.bat` |
| Manual npm | Any | Node.js v18+ | ⭐⭐⭐ | `npm run dev` |
| Docker | Any | Docker Desktop | ⭐⭐⭐ | `docker compose up` |

---

## Ports Used

- **Backend**: http://localhost:5000 (Node.js + Express)
- **Frontend**: http://localhost:5173 (React + Vite, with npm)
  - OR http://localhost:3000 (Nginx, with Docker)
- **Database**: Neon cloud (no local port)

---

## First Run

After setup:

1. **Sign up** at http://localhost:5173 (or 3000 if Docker)
2. **Upload resume** (PDF) — optional but recommended
3. **Pick interview type**: Technical / HR / Self-Intro
4. **Answer questions** naturally
5. **Get AI-graded results** with personalized feedback
6. **Check progress** to track improvement over time

---

## Troubleshooting

### "npm is not found" or "Node.js not installed"
- Download Node.js: https://nodejs.org (LTS)
- Run installer
- Restart computer
- Try again

### "Cannot connect to database"
- Verify `DATABASE_URL` in `.env` is correct (copy from Neon exactly)
- Check Neon project is active in console.neon.tech
- Make sure schema was run (SQL file was executed)

### "Port already in use"
- Change port in:
  - Backend: `backend/.env` → `PORT=5001`
  - Frontend: `frontend/vite.config.js` → `port: 5174`

### "CORS error" or "API not responding"
- Make sure both backend AND frontend are running
- Check backend health: http://localhost:5000/api/health (should show JSON)

### Docker won't start
- Verify Docker Desktop is running
- Try: `docker compose down` then `docker compose up --build`
- Check logs: `docker compose logs`

---

## File Structure

```
career-buddy/
├── backend/
│   ├── db/
│   │   ├── schema.sql          ← Run this against Neon once
│   │   └── db.js
│   ├── services/
│   │   ├── groqService.js      ← Groq LLM prompts
│   │   └── scoring.js
│   ├── routes/                 ← API endpoints
│   ├── server.js
│   ├── package.json
│   ├── .env.example            ← Copy to .env and edit
│   └── start-backend.bat       ← Windows launcher
│
├── frontend/
│   ├── src/
│   │   ├── pages/              ← React pages
│   │   ├── components/
│   │   ├── api/api.js
│   │   └── context/AuthContext.jsx
│   ├── package.json
│   ├── vite.config.js
│   ├── tailwind.config.js
│   └── start-frontend.bat      ← Windows launcher
│
├── QUICKSTART_NO_DOCKER.bat    ← Windows one-click setup
├── QUICKSTART_NO_DOCKER.ps1    ← PowerShell version
├── RUN_WITHOUT_DOCKER.md       ← Manual npm guide
├── DOCKER_SETUP.md             ← Docker guide
├── docker-compose.yml          ← Docker config
└── START_HERE.md               ← Quick overview
```

---

## What's Happening Behind the Scenes

1. **Backend** (Node + Express)
   - Reads your `.env` (Groq key, Neon connection, JWT secret)
   - Connects to Neon database
   - Serves REST API: `/api/auth`, `/api/interview`, `/api/resume`, `/api/progress`
   - Uses Groq LLM to generate questions and grade answers
   - Stores everything in Postgres

2. **Frontend** (React + Vite)
   - Proxy all `/api/*` calls to backend
   - Handles login, resume upload, interview flow, results display
   - Shows animated UI with skill scores and progress charts
   - Hot-reloads as you edit code (dev mode)

3. **Database** (Neon)
   - Stores users, resumes, interview sessions, answers
   - No local setup — runs in the cloud

---

## Next: Deploy to Production

Once you're happy with the app:

**Backend** → Render / Railway / Fly.io
**Frontend** → Vercel / Netlify
**Database** → Already in Neon cloud

(See README.md for deployment notes)

---

Still stuck? See:
- [START_HERE.md](START_HERE.md) — overview
- [RUN_WITHOUT_DOCKER.md](RUN_WITHOUT_DOCKER.md) — detailed manual steps
- [README.md](README.md) — full docs
