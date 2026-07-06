# 🔧 Fix Your Render Deployment Error

**Problem:** `Couldn't find a package.json file in "/opt/render/project/src"`

**Cause:** Your project has `backend/` and `frontend/` folders, but Render is looking for package.json at the root.

---

## ⚡ Quick Fix: Cancel & Redeploy Correctly

### Step 1: On Render Dashboard

1. Go to your failing service
2. Click **Settings** → **Danger Zone** → **Delete Service**
3. Confirm deletion

### Step 2: Create TWO Services (Backend + Frontend)

#### **Service 1: Backend**

1. Click **+ New** → **Web Service**
2. Choose your GitHub repo
3. Fill in:
   - **Name**: `career-buddy-backend`
   - **Environment**: Node
   - **Region**: Choose closest to you
   - **Branch**: main
   - **Build Command**: `cd backend && npm install`
   - **Start Command**: `node backend/server.js`

4. Scroll down and click **Advanced** → **Add Environment Variable**:
   ```
   GROQ_API_KEY        (from groq.com/keys)
   DATABASE_URL        (from neon.tech)
   JWT_SECRET          (any random string)
   JUDGE0_API_KEY      (optional, from rapidapi.com)
   CLIENT_URL          (leave blank for now, update after frontend deployed)
   PORT                (10000 - Render default)
   ```

5. Click **Create Web Service**
6. Wait 5 minutes for deployment
7. **Copy the URL** it gives you (e.g., `https://career-buddy-backend-abc123.onrender.com`)

#### **Service 2: Frontend**

1. Click **+ New** → **Web Service** (again)
2. Same GitHub repo
3. Fill in:
   - **Name**: `career-buddy-frontend`
   - **Environment**: Node
   - **Build Command**: `cd frontend && npm install && npm run build`
   - **Start Command**: `cd frontend && npm run preview`

4. Add **Environment Variable**:
   ```
   VITE_API_URL=https://career-buddy-backend-abc123.onrender.com
   ```
   (Use the backend URL from above)

5. Click **Create Web Service**
6. Wait 5 minutes
7. **Copy the frontend URL** (e.g., `https://career-buddy-frontend-xyz789.onrender.com`)

### Step 3: Update Backend's CLIENT_URL

1. Go back to **Backend service**
2. **Settings** → **Environment** → Edit `CLIENT_URL`
3. Set it to your frontend URL: `https://career-buddy-frontend-xyz789.onrender.com`
4. Click **Save**
5. Backend auto-redeploys

### Step 4: Test

Open your **frontend URL** in browser:
```
https://career-buddy-frontend-xyz789.onrender.com
```

Sign up and take an interview!

---

## 📋 What Each Service Does

| Service | URL | What it runs |
|---------|-----|-------------|
| Backend | `https://career-buddy-backend-xxx.onrender.com` | Node.js + Express (API on `/api`) |
| Frontend | `https://career-buddy-frontend-yyy.onrender.com` | React (built static HTML) |

Both talk to **Neon Postgres** (your database in the cloud).

---

## ❌ Common Mistakes to Avoid

1. ❌ **Don't deploy the whole project as one service**
   - ✅ Deploy backend and frontend **separately**

2. ❌ **Don't forget environment variables**
   - ✅ Add GROQ_API_KEY, DATABASE_URL, JWT_SECRET

3. ❌ **Don't put wrong build/start commands**
   - ✅ Backend: `cd backend && npm install` + `node backend/server.js`
   - ✅ Frontend: `cd frontend && npm install && npm run build` + `cd frontend && npm run preview`

4. ❌ **Don't skip database schema**
   - ✅ After first deployment, run: `psql "YOUR_NEON_CONNECTION_STRING" -f backend/db/schema.sql`

---

## 🔗 Environment Variables Reference

### Backend (in Render dashboard)

```
GROQ_API_KEY=
├─ Get from: https://console.groq.com/keys
├─ What it does: Generates interview questions & grades answers
└─ Required: YES

DATABASE_URL=
├─ Get from: https://console.neon.tech (Connection string)
├─ What it does: Connects to your Postgres database
└─ Required: YES

JWT_SECRET=
├─ Make up: Any long random string
├─ What it does: Signs auth tokens (keeps logins secure)
└─ Required: YES

JUDGE0_API_KEY=
├─ Get from: https://rapidapi.com/judge0-official/api/judge0-ce
├─ What it does: Runs code (Python, Java, SQL, etc)
└─ Required: NO (code execution won't work without it)

CLIENT_URL=https://career-buddy-frontend-xxx.onrender.com
├─ Set after frontend deployed
├─ What it does: CORS whitelist (frontend can call backend)
└─ Required: YES (after frontend is live)
```

### Frontend (in Render dashboard)

```
VITE_API_URL=https://career-buddy-backend-xxx.onrender.com
├─ Copy from: Your backend Render URL
├─ What it does: Frontend knows where to send API calls
└─ Required: YES
```

---

## 🆘 Still Failing?

### Backend won't start

1. Check **Logs** on Render (click service → Logs)
2. Look for errors like:
   - `Cannot find module` → Missing dependency (run `npm install`)
   - `Cannot connect to database` → Wrong DATABASE_URL
   - `GROQ_API_KEY` not set → Add to environment variables

### Frontend won't load

1. Check browser **console** (F12)
2. Look for errors about API calls
3. Verify `VITE_API_URL` is correct in frontend service

### "Service is not running"

1. Free tier spins down after 15 min
2. Just visit the URL again to wake it up
3. Takes 30-60 seconds to start

---

## ✅ Success Checklist

- [ ] Backend service deployed on Render
- [ ] Frontend service deployed on Render
- [ ] All environment variables set (GROQ, DATABASE, JWT, etc)
- [ ] Database schema run (`migration.sql` executed)
- [ ] Backend URL and Frontend URL updated (each knows about the other)
- [ ] Open frontend URL in browser
- [ ] Sign up works
- [ ] Interview starts
- [ ] AI questions load and grade answers

---

## Next: Custom Domain (Optional)

Want `yourdomain.com/interviews` instead of `career-buddy-frontend-xxx.onrender.com`?

In Render:
1. Go to Frontend service
2. **Settings** → **Custom Domain**
3. Add your domain
4. Update your domain's DNS (Render shows you how)

Cost: Free on Render, just pay for your domain ($12/year).

---

Good luck! You're almost there! 🚀

If you still get errors, paste them here and I'll help debug.
