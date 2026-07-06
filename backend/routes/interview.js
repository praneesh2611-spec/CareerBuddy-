import express from 'express';
import { sql } from '../db/db.js';
import { requireAuth } from '../middleware/auth.js';
import {
  generateQuestions,
  generateSelfIntroQuestions,
  generateCommunicationQuestions,
  evaluateInterview,
} from '../services/groqService.js';
import { clampScore } from '../services/scoring.js';
import { runCode } from '../services/codeRunner.js';

const router = express.Router();

// POST /api/interview/start  { type: 'technical'|'hr'|'self_intro'|'communication', level, role }
router.post('/start', requireAuth, async (req, res) => {
  try {
    const { type, level, role } = req.body;
    if (!type || !level) return res.status(400).json({ error: 'Interview type and level are required.' });

    let questions = [];

    if (type === 'self_intro') {
      const [resume] = await sql`
        SELECT resume_text FROM resumes WHERE user_id = ${req.user.id}
        ORDER BY uploaded_at DESC LIMIT 1
      `;
      if (!resume) {
        return res.status(400).json({ error: 'Upload your resume first so we can personalize these questions.' });
      }
      questions = await generateSelfIntroQuestions({ resumeText: resume.resume_text, count: 6 });
    } else if (type === 'communication') {
      questions = await generateCommunicationQuestions({ level, role, count: 6 });
    } else {
      let resumeText = null;
      const [resume] = await sql`
        SELECT resume_text FROM resumes WHERE user_id = ${req.user.id}
        ORDER BY uploaded_at DESC LIMIT 1
      `;
      if (resume) resumeText = resume.resume_text;
      questions = await generateQuestions({ type, level, role, resumeText, count: 6 });
    }

    if (!questions.length) {
      return res.status(502).json({ error: 'Could not generate questions right now. Please try again.' });
    }

    const [session] = await sql`
      INSERT INTO interview_sessions (user_id, session_type, level, role, total_questions)
      VALUES (${req.user.id}, ${type}, ${level}, ${role || null}, ${questions.length})
      RETURNING id, session_type, level, role, created_at
    `;

    res.status(201).json({ session, questions });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to start the interview. Please try again.' });
  }
});

// POST /api/interview/run-code  { language, code, stdin }
// Executes candidate code live so they can see real output before submitting.
router.post('/run-code', requireAuth, async (req, res) => {
  try {
    const { language, code, stdin } = req.body;
    if (!language || typeof code !== 'string') {
      return res.status(400).json({ error: 'Language and code are required.' });
    }
    const result = await runCode({ language, code, stdin });
    res.json(result);
  } catch (err) {
    console.error(err);
    res.status(502).json({ error: err.message || 'Could not run that code right now.' });
  }
});

// POST /api/interview/:sessionId/submit
// body: { type, level, role, exited?: boolean, totalQuestions?: number,
//         answers: [{ question, category, type, answer, options?, selected_index?, correct_index?,
//                      language?, code_output?, expected_behavior?, input_mode? }] }
// If `exited` is true, `answers` should already be filtered to only the questions the
// candidate actually answered before leaving — everything else is left unscored.
router.post('/:sessionId/submit', requireAuth, async (req, res) => {
  try {
    const { sessionId } = req.params;
    const { type, level, role, answers, exited, totalQuestions } = req.body;

    // Keep only questions that actually have an answer (covers both the normal
    // "finished all questions" path and the "exit early" path).
    const answered = (answers || []).filter((qa) => {
      if (qa.type === 'mcq') return qa.selected_index !== null && qa.selected_index !== undefined;
      return (qa.answer || '').trim().length > 0;
    });

    if (!answered.length) {
      return res.status(400).json({ error: 'No answers were submitted.' });
    }

    const [session] = await sql`
      SELECT * FROM interview_sessions WHERE id = ${sessionId} AND user_id = ${req.user.id}
    `;
    if (!session) return res.status(404).json({ error: 'Interview session not found.' });

    const evaluation = await evaluateInterview({ type, level, role, qaPairs: answered });

    const overall = clampScore(evaluation.overall_percentage);
    const reasoning = clampScore(evaluation.reasoning_score);
    const analytical = clampScore(evaluation.analytical_score);
    const verbal = clampScore(evaluation.verbal_score);
    const technical = clampScore(evaluation.technical_score);
    const communication = clampScore(evaluation.communication_score);
    const status = exited ? 'exited' : 'completed';

    await sql`
      UPDATE interview_sessions SET
        overall_score = ${overall},
        reasoning_score = ${reasoning},
        analytical_score = ${analytical},
        verbal_score = ${verbal},
        technical_score = ${technical},
        communication_score = ${communication},
        feedback_summary = ${evaluation.feedback_summary || ''},
        tips = ${JSON.stringify(evaluation.tips || { do_this: [], avoid_this: [] })},
        status = ${status},
        total_questions = ${totalQuestions || answered.length},
        answered_questions = ${answered.length}
      WHERE id = ${sessionId}
    `;

    const perQ = evaluation.per_question || [];
    const savedAnswers = [];

    for (let i = 0; i < answered.length; i++) {
      const qa = answered[i];
      const review = perQ.find((p) => p.question_no === i + 1) || {};

      // MCQ correctness is objective — never trust the LLM's number over the ground truth.
      let score = clampScore(review.score, 10);
      if (qa.type === 'mcq') {
        score = qa.selected_index === qa.correct_index ? 10 : 0;
      }

      const row = {
        question_no: i + 1,
        question: qa.question,
        question_type: qa.type || 'text',
        user_answer: qa.type === 'mcq' ? (qa.options?.[qa.selected_index] ?? '') : (qa.answer || ''),
        ideal_answer: review.ideal_answer || (qa.type === 'mcq' ? (qa.options?.[qa.correct_index] ?? '') : ''),
        mistakes: review.mistakes || '',
        correction: review.correction || '',
        score,
        options: qa.options ? JSON.stringify(qa.options) : null,
        selected_index: qa.selected_index ?? null,
        correct_index: qa.correct_index ?? null,
        code_language: qa.language || null,
        code_output: qa.code_output || null,
        input_mode: qa.input_mode || null,
      };

      await sql`
        INSERT INTO interview_answers
          (session_id, question_no, question, question_type, user_answer, ideal_answer, mistakes,
           correction, score, options, selected_index, correct_index, code_language, code_output, input_mode)
        VALUES (
          ${sessionId}, ${row.question_no}, ${row.question}, ${row.question_type}, ${row.user_answer},
          ${row.ideal_answer}, ${row.mistakes}, ${row.correction}, ${row.score}, ${row.options},
          ${row.selected_index}, ${row.correct_index}, ${row.code_language}, ${row.code_output}, ${row.input_mode}
        )
      `;
      savedAnswers.push(row);
    }

    res.json({
      sessionId: Number(sessionId),
      status,
      totalQuestions: totalQuestions || answered.length,
      answeredQuestions: answered.length,
      overall_percentage: overall,
      reasoning_score: reasoning,
      analytical_score: analytical,
      verbal_score: verbal,
      technical_score: technical,
      communication_score: communication,
      feedback_summary: evaluation.feedback_summary,
      tips: evaluation.tips,
      per_question: savedAnswers,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to evaluate the interview. Please try again.' });
  }
});

// GET /api/interview/:sessionId  -> full review for results page
router.get('/:sessionId', requireAuth, async (req, res) => {
  const { sessionId } = req.params;
  const [session] = await sql`
    SELECT * FROM interview_sessions WHERE id = ${sessionId} AND user_id = ${req.user.id}
  `;
  if (!session) return res.status(404).json({ error: 'Interview session not found.' });

  const answers = await sql`
    SELECT * FROM interview_answers WHERE session_id = ${sessionId} ORDER BY question_no ASC
  `;

  res.json({ session, answers });
});

// GET /api/interview/history/all -> list of past sessions (for dashboard/progress)
router.get('/history/all', requireAuth, async (req, res) => {
  const sessions = await sql`
    SELECT id, session_type, level, role, status, total_questions, answered_questions,
           overall_score, reasoning_score, analytical_score,
           verbal_score, technical_score, communication_score, created_at
    FROM interview_sessions
    WHERE user_id = ${req.user.id} AND overall_score IS NOT NULL
    ORDER BY created_at ASC
  `;
  res.json({ sessions });
});

export default router;
