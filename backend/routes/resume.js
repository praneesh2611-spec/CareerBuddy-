import express from 'express';
import multer from 'multer';
import pdfParse from 'pdf-parse';
import { sql } from '../db/db.js';
import { requireAuth } from '../middleware/auth.js';
import { extractResumeInsights } from '../services/groqService.js';

const router = express.Router();
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 5 * 1024 * 1024 } });

// POST /api/resume/upload  (multipart/form-data, field name: "resume")
router.post('/upload', requireAuth, upload.single('resume'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'Please attach a PDF resume.' });

    let resumeText = '';
    if (req.file.mimetype === 'application/pdf') {
      const parsed = await pdfParse(req.file.buffer);
      resumeText = parsed.text;
    } else {
      resumeText = req.file.buffer.toString('utf-8');
    }

    if (!resumeText || resumeText.trim().length < 30) {
      return res.status(422).json({ error: 'Could not read enough text from that file. Try a text-based PDF.' });
    }

    const insights = await extractResumeInsights(resumeText);

    const [saved] = await sql`
      INSERT INTO resumes (user_id, file_name, resume_text, skills)
      VALUES (${req.user.id}, ${req.file.originalname}, ${resumeText}, ${(insights.skills || []).join(', ')})
      RETURNING id, file_name, skills, uploaded_at
    `;

    res.status(201).json({ resume: saved, insights });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to process resume. Please try again.' });
  }
});

// GET /api/resume/latest
router.get('/latest', requireAuth, async (req, res) => {
  const [resume] = await sql`
    SELECT id, file_name, skills, resume_text, uploaded_at FROM resumes
    WHERE user_id = ${req.user.id}
    ORDER BY uploaded_at DESC LIMIT 1
  `;
  res.json({ resume: resume || null });
});

export default router;
