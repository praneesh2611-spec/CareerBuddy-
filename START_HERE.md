# 🎯 Career Buddy! — START HERE

Welcome! Career Buddy is an AI mock interview coach. This guide shows you **two ways** to run it.

---

## ⚡ **OPTION 1: Windows → Just Click & Run** (Easiest)

### Requirements
- Windows
- Node.js v18+ (if not installed, the script will tell you where to get it)
- Neon Postgres account (free at https://console.neon.tech)
- Groq API key (free at https://console.groq.com/keys)

### Steps

1. **Double-click this file** from Windows Explorer:
   ```
   QUICKSTART_NO_DOCKER.bat
   ```
   
   Or from PowerShell/Command Prompt:
   ```powershell
   .\QUICKSTART_NO_DOCKER.bat
   ```

2. **It will ask for:**
   - Neon connection string (paste from console.neon.tech)
   - Groq API key (paste from console.groq.com)

3. **It will automatically:**
   - Check Node.js is installed
   - Set up the database
   - Install dependencies
   - Create your `.env` file

4. **Then it tells you to run:**
   ```powershell
   # Terminal 1
   cd D:\career-buddy\backend
   npm run dev
   
   # Terminal 2
   cd D:\career-buddy\frontend
   npm run dev
   ```

5. **Open:** http://localhost:5173 ✅

---

## 📚 Manual Setup (if QUICKSTART doesn't work)

See [RUN_WITHOUT_DOCKER.md](RUN_WITHOUT_DOCKER.md) for **step-by-step instructions** without the script.

Covers:
- Installing Node.js on Windows
- Setting up Neon database
- Creating `.env` file with your keys
- Running backend and frontend separately

---

## 🐳 OPTION 2: Docker (if you have Docker Desktop)

Don't have npm? Use Docker instead:

```powershell
docker compose up --build
```

Then open: http://localhost:3000

(See [DOCKER_SETUP.md](DOCKER_SETUP.md) for Docker instructions)

---

## 📁 Project Structure

```
career-buddy/
├── backend/               Node.js + Express API
│   ├── start-backend.bat  (easy launcher)
│   ├── .env.example       (template — edit this)
│   └── package.json       (npm dependencies)
│
├── frontend/              React + Vite
│   ├── start-frontend.bat (easy launcher)
│   └── package.json       (npm dependencies)
│
├── QUICKSTART_NO_DOCKER.bat    ← YOU CLICK THIS
├── RUN_WITHOUT_DOCKER.md       (manual setup guide)
└── db/schema.sql               (database setup)
```

---

## 🔑 Getting Your Keys

### Neon Postgres (Database)
1. Go to https://console.neon.tech
2. Sign up (free)
3. Create a project
4. Copy the "Connection string" from the dashboard
5. Paste when the script asks

### Groq API Key
1. Go to https://console.groq.com/keys
2. Sign up (free)
3. Create an API key
4. Copy it
5. Paste when the script asks

---

## ✨ What You Get

After setup, you can:
- ✅ Take **Technical Interviews** (data structures, system design)
- ✅ Take **HR Interviews** (behavioral, situational questions)
- ✅ Do **Self-Introduction** (personalized from your resume)
- ✅ Get **AI grading** from Groq LLM
- ✅ See **skill scores** (reasoning, analytical, verbal, technical, communication)
- ✅ Track **progress** over time with charts
- ✅ Get **personalized tips** ("say this in interviews", "avoid this")

---

## 🐛 Troubleshooting

### "Node.js is not installed"
- Download from https://nodejs.org (LTS version)
- Run the installer
- Restart your computer
- Try the script again

### "Cannot connect to database"
- Check your `DATABASE_URL` in `.env` is correct
- Make sure Neon connection string is copied exactly
- Neon account → SQL Editor → paste schema if needed

### "Port 5173 already in use"
- Another app is using that port
- Edit `frontend/vite.config.js` and change the port
- Or kill the other process

### "The script won't run"
- Run PowerShell **as Administrator**
- Or use `RUN_WITHOUT_DOCKER.md` for manual steps

---

## 📖 Full Documentation

- **No Docker setup** → [RUN_WITHOUT_DOCKER.md](RUN_WITHOUT_DOCKER.md)
- **Docker setup** → [DOCKER_SETUP.md](DOCKER_SETUP.md)
- **Project details** → [README.md](README.md)

---

## 🚀 Next Steps

Once running:
1. **Sign up** with your email
2. **Upload resume** (PDF) — makes questions personalized
3. **Pick interview type** (Technical / HR / Self-Intro)
4. **Answer questions** (speak naturally, as if to a real interviewer)
5. **Get graded** with AI feedback + personalized tips
6. **Track progress** over attempts

Enjoy! 🎯
