# 🐳 Career Buddy! — Run with Docker (No npm needed)

If you prefer not to deal with npm, Node.js, or dependencies, just use **Docker**.

## Prerequisites

- **Docker** installed → [docker.com/products/docker-desktop](https://www.docker.com/products/docker-desktop)
- **Neon Postgres** account + connection string → [console.neon.tech](https://console.neon.tech)
- **Groq API key** → [console.groq.com/keys](https://console.groq.com/keys)

That's it. No npm, no Node.js install needed on your machine.

---

## 1. Set up your database

Create a Neon project, then run the schema:

```bash
# In the career-buddy root directory:
psql "YOUR_NEON_CONNECTION_STRING" -f backend/db/schema.sql
```

Or paste `backend/db/schema.sql` into the Neon SQL editor.

---

## 2. Set up environment variables

```bash
cp .env.docker .env
```

Edit `.env` and fill in:
```
GROQ_API_KEY=your_key_from_groq
DATABASE_URL=postgresql://...  (your Neon connection)
JWT_SECRET=any_long_random_string_here
```

---

## 3. Run with Docker Compose

```bash
docker-compose up --build
```

That's it. Docker will:
- Build the backend Node image
- Build the frontend React + Nginx image
- Start both services

**Access the app:**
- Frontend: **http://localhost:3000**
- Backend API: **http://localhost:5000/api**

---

## Stopping

```bash
docker-compose down
```

To remove volumes (clear database):
```bash
docker-compose down -v
```

---

## Troubleshooting

**"Cannot connect to Neon"**
- Verify your `DATABASE_URL` is correct in `.env`
- Make sure your Neon project's IP allowlist includes your machine (if behind a firewall)

**"Groq API error"**
- Check your `GROQ_API_KEY` in `.env` is real and active

**Rebuilding images**
```bash
docker-compose up --build --force-recreate
```

---

## Updating code

If you edit any source files after images are built, just run:
```bash
docker-compose up --build
```

Docker will rebuild only changed images.
