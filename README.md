# 🎯 Career Buddy! — AI Mock Interview Agent

Career Buddy! is a full-stack mock interview coach. It conducts **Technical**, **HR**, and
**resume-based Self-Introduction** interviews for beginner / intermediate / experienced
candidates, grades every answer with **Groq LLM**, stores results in **Neon Postgres**, and
tracks your score progress over time.

---

## ✨ Features

- **3 interview modes**: Technical, HR/Behavioral, and Self-Introduction (personalized from your uploaded resume)
- **3 experience levels**: Beginner, Intermediate, Experienced — question difficulty adapts automatically
- **Groq LLM** generates the questions live and grades your transcript at the end
- **Full review**: every question gets your answer, your mistakes, a corrected/ideal answer, and a score out of 10
- **5 separate skill scores**: Reasoning, Analytical, Verbal, Technical, Communication (0–100 each) + one overall percentage
- **Personalized tips**: "do this in front of HR" vs "avoid saying/doing this" — based on your actual answers
- **Progress Analysis page**: line chart of your overall score across every attempt, plus average skill scores
- **Login / signup** (JWT auth) — all past interviews are saved per account in Neon Postgres
- **Resume upload** (PDF) — parsed and used to personalize the Self-Intro round
- Polished **animated UI**: intro splash animation, color-coded sections (blue = Technical, orange = HR,
  violet = Self-Intro, green = Progress), Framer Motion transitions throughout

---

## 🗂 Project structure

```
career-buddy/
├── backend/                 Node + Express API
│   ├── db/
│   │   ├── schema.sql       Neon Postgres schema — run this first
│   │   └── db.js            Neon serverless SQL client
│   ├── middleware/auth.js   JWT auth guard
│   ├── services/
│   │   ├── groqService.js   All Groq LLM prompts (questions + grading)
│   │   └── scoring.js       Small scoring helpers
│   ├── routes/
│   │   ├── auth.js          signup / login / me
│   │   ├── resume.js        resume upload + parsing
│   │   ├── interview.js     start / submit / review a session
│   │   └── progress.js      aggregated progress stats
│   ├── server.js
│   ├── package.json
│   └── .env.example
└── frontend/                React + Vite + Tailwind + Framer Motion
    ├── src/
    │   ├── pages/            IntroAnimation, Login, Signup, Dashboard,
    │   │                     InterviewSetup, InterviewSession, SelfIntro,
    │   │                     Results, Progress
    │   ├── components/       Navbar, QuestionCard, ScoreRadar, Loader
    │   ├── context/AuthContext.jsx
    │   └── api/api.js
    ├── index.html
    ├── tailwind.config.js
    └── package.json
```

---

## 🚀 Quick Start: QUICKSTART_NO_DOCKER.bat (Windows — No Docker)

**On Windows?** Just double-click or run:

```powershell
D:\career-buddy\QUICKSTART_NO_DOCKER.bat
```

It will:
- Check you have Node.js (install if needed)
- Ask for your Neon & Groq credentials
- Install all dependencies automatically
- Tell you how to start the servers

**Then open:** http://localhost:5173

For PowerShell users, run `.\QUICKSTART_NO_DOCKER.ps1` instead.

**Manual step-by-step setup?** See [RUN_WITHOUT_DOCKER.md](RUN_WITHOUT_DOCKER.md)

---

## 🐳 Alternative: Docker Setup (No npm needed)

If you prefer Docker (requires Docker Desktop installed):

```bash
# 1. Set up your Neon database
psql "YOUR_NEON_CONNECTION_STRING" -f backend/db/schema.sql

# 2. Create .env with your keys
cp .env.docker .env
# Edit .env with your GROQ_API_KEY and DATABASE_URL

# 3. Run everything
docker compose up --build
```

Open **http://localhost:3000** — done.

See [DOCKER_SETUP.md](DOCKER_SETUP.md) for full Docker instructions.

---

## 🔑 How scoring works

After you submit all answers in a round, the backend sends the full transcript to Groq in one call
(`services/groqService.js → evaluateInterview`). Groq returns, as strict JSON:

- Per-question: mistakes, a corrected answer, an ideal answer, and a score out of 10
- Five skill scores out of 100: `reasoning`, `analytical`, `verbal`, `technical`, `communication`
- An overall percentage, a written feedback summary, and **do_this / avoid_this** tips

Everything is saved to `interview_sessions` and `interview_answers` in Neon so the Progress page
can chart your improvement over time.

---

## 🎨 Design system

| Section            | Color              |
|---------------------|--------------------|
| Technical Interview | Blue `#3B82F6`     |
| HR Interview        | Orange `#FB923C`   |
| Self Introduction   | Violet `#A78BFA`   |
| Progress Analysis   | Green `#34D399`    |

Fonts: **Space Grotesk** (headings), **Inter** (body), **JetBrains Mono** (scores/labels), on a
deep navy (`#0B1120`) glassmorphism background.

---

## 🚀 Deployment notes

- Backend: deploy to Render / Railway / Fly.io — just set the same env vars from `.env.example`.
- Frontend: deploy to Vercel / Netlify — set `VITE`-style env or update the `/api` proxy target /
  add a full URL in `src/api/api.js` `baseURL` once the backend has a public URL.
- Neon already works over the public internet, so no extra config is needed for production.
