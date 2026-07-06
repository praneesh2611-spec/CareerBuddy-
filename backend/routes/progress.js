import express from 'express';
import { sql } from '../db/db.js';
import { requireAuth } from '../middleware/auth.js';

const router = express.Router();

// GET /api/progress/summary -> aggregated stats for the Progress Analysis page
router.get('/summary', requireAuth, async (req, res) => {
  try {
    const sessions = await sql`
      SELECT id, session_type, level, role, status, total_questions, answered_questions,
             overall_score, reasoning_score, analytical_score,
             verbal_score, technical_score, communication_score, created_at
      FROM interview_sessions
      WHERE user_id = ${req.user.id} AND overall_score IS NOT NULL
      ORDER BY created_at ASC
    `;

    if (!sessions.length) {
      return res.json({ sessions: [], averages: null, best: null, latest: null, totalAttempts: 0 });
    }

    const avg = (key) =>
      Number((sessions.reduce((sum, s) => sum + Number(s[key] || 0), 0) / sessions.length).toFixed(1));

    const averages = {
      overall_score: avg('overall_score'),
      reasoning_score: avg('reasoning_score'),
      analytical_score: avg('analytical_score'),
      verbal_score: avg('verbal_score'),
      technical_score: avg('technical_score'),
      communication_score: avg('communication_score'),
    };

    const best = sessions.reduce((a, b) => (Number(b.overall_score) > Number(a.overall_score) ? b : a));
    const latest = sessions[sessions.length - 1];

    res.json({ sessions, averages, best, latest, totalAttempts: sessions.length });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Could not load progress data.' });
  }
});

export default router;
