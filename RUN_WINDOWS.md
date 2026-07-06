# 🪟 Career Buddy! on Windows

## Option 1: Docker (Easiest)

### Prerequisites
1. **Docker Desktop** → [docker.com/products/docker-desktop](https://docker.com/products/docker-desktop)
   - Install and restart your machine
2. **Neon Postgres** connection string → [console.neon.tech](https://console.neon.tech)
3. **Groq API key** → [console.groq.com/keys](https://console.groq.com/keys)

### Steps

1. **Extract the zip** → `D:\career-buddy` (or your choice)

2. **Set up database** (run in PowerShell):
   ```powershell
   cd D:\career-buddy
   psql "YOUR_NEON_CONNECTION_STRING" -f backend/db/schema.sql
   ```
   *(If `psql` isn't recognized, [install PostgreSQL client tools](https://www.postgresql.org/download/windows/) first)*

3. **Create `.env` file**:
   ```powershell
   cp .env.docker .env
   # Edit .env with Notepad: set GROQ_API_KEY, DATABASE_URL, JWT_SECRET
   ```

4. **Start everything**:
   ```powershell
   docker compose up --build
   ```

5. **Open browser**: http://localhost:3000

**That's it.** Docker handles everything — backend, frontend, dependencies.

---

## Option 2: Manual Setup (Node.js + npm)

### Prerequisites
1. **Node.js** (v18+) → [nodejs.org](https://nodejs.org)
2. **Neon + Groq keys** (same as above)

### Steps

1. **Extract and open PowerShell in `D:\career-buddy`**

2. **Set up database**:
   ```powershell
   psql "YOUR_NEON_CONNECTION_STRING" -f backend/db/schema.sql
   ```

3. **Start backend** (Terminal 1):
   ```powershell
   cd backend
   npm install
   cp .env.example .env
   # Edit .env with Notepad
   npm run dev
   # Waits on http://localhost:5000
   ```

4. **Start frontend** (Terminal 2):
   ```powershell
   cd frontend
   npm install
   npm run dev
   # Opens http://localhost:5173
   ```

---

## Troubleshooting

### "`docker compose` is not recognized"
- Restart PowerShell **as Administrator**
- Or restart your computer after Docker Desktop install

### "`psql` is not recognized"
- Install PostgreSQL client from https://www.postgresql.org/download/windows/
- Add it to PATH, or use full path: `"C:\Program Files\PostgreSQL\15\bin\psql"`

### "Cannot connect to Neon"
- Verify `DATABASE_URL` in `.env` is copied exactly
- Check Neon dashboard — make sure the project is active

### Frontend won't load at http://localhost:3000
- Check backend is running: visit http://localhost:5000/api/health
- Check Docker logs: `docker compose logs frontend`

### Port 3000 already in use
- Change in `docker-compose.yml`: `ports: ["3001:80"]` then visit http://localhost:3001
- Or: `docker ps` → find what's using it, `docker kill <container_id>`

---

## Stopping

```powershell
# Stop all containers
docker compose down

# Clear everything (including data)
docker compose down -v
```

---

## Restarting (after first run)

```powershell
docker compose up
# (no --build needed if you didn't change code)
```
