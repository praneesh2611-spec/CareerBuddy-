# 🚀 Deploy Career Buddy! to Render

Render is a free cloud hosting platform. This guide covers deploying both backend and frontend.

---

## Option 1: Deploy Separately (Recommended)

### Step 1: Prepare for Deployment

Ensure you have:
- GitHub account (create if needed)
- Render account (https://render.com - sign up with GitHub)
- Your Neon database connection string
- Your Groq API key
- Your Judge0 API key

### Step 2: Push Code to GitHub

```powershell
# Initialize Git repo (if not already)
git init
git add .
git commit -m "Career Buddy - ready for deployment"

# Create repo on GitHub.com, then:
git remote add origin https://github.com/YOUR_USERNAME/career-buddy.git
git branch -M main
git push -u origin main
```

### Step 3: Deploy Backend on Render

1. Go to **https://dashboard.render.com**
2. Click **+ New** → **Web Service**
3. Connect your GitHub repo
4. Fill in:
   - **Name**: `career-buddy-backend`
   - **Environment**: Node
   - **Build Command**: `cd backend && npm install`
   - **Start Command**: `node backend/server.js`
   - **Plan**: Free (or Starter)

5. Add **Environment Variables** (click "Add from file" or manually):
   ```
   GROQ_API_KEY=your_groq_key
   DATABASE_URL=postgresql://...your_neon_connection...
   JWT_SECRET=your_long_random_secret
   JUDGE0_API_KEY=your_judge0_key
   CLIENT_URL=https://career-buddy-frontend.onrender.com
   PORT=10000
   ```

6. Click **Create Web Service**
7. Wait for deployment (3-5 minutes)
8. Copy the URL it gives you (e.g., `https://career-buddy-backend-xxx.onrender.com`)

### Step 4: Deploy Frontend on Render

1. Click **+ New** → **Web Service** (again)
2. Connect same GitHub repo
3. Fill in:
   - **Name**: `career-buddy-frontend`
   - **Environment**: Node
   - **Build Command**: `cd frontend && npm install && npm run build`
   - **Start Command**: `cd frontend && npm run preview`
   - **Plan**: Free

4. Add **Environment Variable**:
   ```
   VITE_API_URL=https://career-buddy-backend-xxx.onrender.com
   ```
   (Replace with your backend URL from Step 3)

5. Click **Create Web Service**
6. Wait for deployment (3-5 minutes)
7. Copy the frontend URL (e.g., `https://career-buddy-frontend-xxx.onrender.com`)

### Step 5: Test

1. Open your frontend URL in browser
2. Sign up with email
3. Upload resume
4. Start an interview

---

## Option 2: Deploy with render.yaml (Advanced)

If you want both services defined in one file:

1. Add `render.yaml` to root of your repo (already created)
2. On Render dashboard → **Blueprints**
3. Connect your GitHub repo
4. Render auto-detects `render.yaml` and deploys both services

---

## Troubleshooting

### Build fails: "Cannot find module"
- Make sure you're in the correct directory in build command
- Example: `cd backend && npm install` (not just `npm install`)

### Backend can't connect to Neon
- Verify `DATABASE_URL` is copied exactly
- Check Neon project is active
- Ensure IP is allowed (Neon allows all IPs by default)

### Frontend shows blank page
- Check browser console (F12) for errors
- Verify `VITE_API_URL` points to correct backend URL
- Backend might be sleeping (Render spins down free services after 15 min inactivity)

### "Service is not running"
- Free tier spins down after 15 min of inactivity
- Just visit the URL again to spin it back up
- Upgrade to paid tier for always-on

### Cold start takes 30+ seconds
- Normal for free tier
- Backend wakes up on first request

---

## Environment Variables Needed

### Backend (.env)
```
GROQ_API_KEY=              # From console.groq.com/keys
DATABASE_URL=              # From console.neon.tech
JWT_SECRET=any_long_string # Make something up
JUDGE0_API_KEY=            # From rapidapi.com (optional)
CLIENT_URL=https://...     # Your frontend Render URL
PORT=10000                 # Render assigns this
```

### Frontend (.env or build-time)
```
VITE_API_URL=https://...   # Your backend Render URL
```

---

## Cost

- **Backend**: Free (512 MB RAM, spins down after 15 min)
- **Frontend**: Free (Render serves static build)
- **Database**: Neon free tier (1 GB storage, no cold starts)

**Total**: $0/month (unless you upgrade for better performance)

---

## Next Steps: Database Setup

After deploying, you still need to run the database schema once:

From your local machine:
```bash
psql "YOUR_NEON_CONNECTION_STRING" -f backend/db/schema.sql
```

Or use Neon's SQL Editor in the console:
1. Go to https://console.neon.tech
2. Open your project → SQL Editor
3. Paste `backend/db/schema.sql` content
4. Run

---

## Live Monitoring

On Render dashboard:
- **Logs** → See what's happening
- **Metrics** → CPU, memory, requests
- **Environment** → Update variables without redeploying
- **Deploys** → Redeploy manually or on git push

---

## Auto-deploy on Git Push

Render automatically redeploys when you push to GitHub:

```bash
# Make a change
git add .
git commit -m "Update interview logic"
git push origin main

# Render automatically redeploys backend & frontend
```

---

## Want to Use Custom Domain?

Render lets you use your own domain. In Render dashboard:
1. Go to your service
2. Settings → Custom Domain
3. Add your domain
4. Update DNS records (Render gives you the values)

Example: Use `career-buddy.yourdomain.com` instead of `career-buddy-xxx.onrender.com`

---

## Free → Paid Plan

Free tier limitations:
- Spins down after 15 min inactivity (30 sec startup)
- 512 MB RAM
- ~100 hours/month (plenty for testing)

Paid plans: $7+/month for always-on with more resources.

---

## Rollback to Previous Deploy

If something breaks:
1. Go to service → Deploys
2. Click deploy you want
3. Click Redeploy

---

You're live! 🎉 Share your URL and start taking interviews!
