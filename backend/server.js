import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';

import authRoutes from './routes/auth.js';
import resumeRoutes from './routes/resume.js';
import interviewRoutes from './routes/interview.js';
import progressRoutes from './routes/progress.js';

dotenv.config();

const app = express();

// Trim a trailing slash off CLIENT_URL — Render URLs sometimes get pasted
// with one, and cors() does an exact string match, so "https://x.com/"
// vs "https://x.com" would silently block every request (including auth).
const clientUrl = process.env.CLIENT_URL?.replace(/\/$/, '');
app.use(cors({ origin: clientUrl || '*' }));
app.use(express.json({ limit: '2mb' }));

app.get('/api/health', (req, res) => res.json({ status: 'Career Buddy backend is running' }));

app.use('/api/auth', authRoutes);
app.use('/api/resume', resumeRoutes);
app.use('/api/interview', interviewRoutes);
app.use('/api/progress', progressRoutes);

app.use((req, res) => res.status(404).json({ error: 'Route not found.' }));

// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: 'Something went wrong on our end.' });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Career Buddy! backend running on http://localhost:${PORT}`);
});
