import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import api from '../api/api.js';
import QuestionCard from '../components/QuestionCard.jsx';
import Loader from '../components/Loader.jsx';
import ConfirmModal from '../components/ConfirmModal.jsx';

const accentByType = { technical: 'technical', hr: 'hr', self_intro: 'intro', communication: 'intro' };

function blankAnswerFor(q) {
  return {
    question: q.question,
    category: q.category,
    type: q.type || 'text',
    answer: q.type === 'coding' ? (q.starter_code || '') : '',
    starter_code: q.starter_code || '',
    options: q.options,
    selected_index: null,
    correct_index: q.correct_index,
    language: q.language,
    code_output: '',
    expected_behavior: q.expected_behavior,
    input_mode: null,
  };
}

function isAnswered(a) {
  if (a.type === 'mcq') return a.selected_index !== null && a.selected_index !== undefined;
  if (a.type === 'coding') return (a.answer || '').trim().length > 0 && (a.answer || '').trim() !== (a.starter_code || '').trim();
  return (a.answer || '').trim().length > 0;
}

export default function InterviewSession() {
  const { sessionId } = useParams();
  const navigate = useNavigate();

  const [meta, setMeta] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState([]);
  const [current, setCurrent] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [exitOpen, setExitOpen] = useState(false);

  useEffect(() => {
    const cached = sessionStorage.getItem(`cb_session_${sessionId}`);
    if (!cached) {
      setError('This interview session has expired. Please start a new one.');
      return;
    }
    const parsed = JSON.parse(cached);
    setMeta(parsed);
    setQuestions(parsed.questions);
    setAnswers(parsed.questions.map(blankAnswerFor));
  }, [sessionId]);

  if (error) {
    return (
      <div className="section-card max-w-md mx-auto text-center">
        <p className="text-rose-400 mb-4">{error}</p>
        <button className="btn-primary" onClick={() => navigate('/')}>Back to dashboard</button>
      </div>
    );
  }

  if (!meta || !questions.length) return <Loader label="Loading your questions…" />;

  const accent = accentByType[meta.type] || 'technical';
  const isLast = current === questions.length - 1;
  const answeredCount = answers.filter(isAnswered).length;

  const updateAnswer = (patch) => {
    setAnswers((prev) => prev.map((a, i) => (i === current ? { ...a, ...patch } : a)));
  };

  const doSubmit = async (exited) => {
    setSubmitting(true);
    setError('');
    try {
      const payload = exited ? answers.filter(isAnswered) : answers;
      const { data } = await api.post(`/interview/${sessionId}/submit`, {
        type: meta.type,
        level: meta.level,
        role: meta.role,
        answers: payload,
        exited,
        totalQuestions: questions.length,
      });
      sessionStorage.removeItem(`cb_session_${sessionId}`);
      sessionStorage.setItem(`cb_result_${sessionId}`, JSON.stringify(data));
      navigate(`/results/${sessionId}`);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to submit your answers. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (submitting) return <Loader label="Career Buddy is reviewing your answers…" />;

  return (
    <div className="max-w-2xl mx-auto">
      <div className="flex items-center justify-between mb-3">
        <span className="text-xs text-slate-500 font-mono">
          {answeredCount} / {questions.length} answered
        </span>
        <button
          onClick={() => setExitOpen(true)}
          title="Exit test"
          aria-label="Exit test"
          className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:text-rose-400 hover:bg-base-surface2 transition"
        >
          ✕
        </button>
      </div>

      <AnimatePresence mode="wait">
        <QuestionCard
          key={current}
          index={current}
          total={questions.length}
          q={questions[current]}
          answer={answers[current]}
          onChange={updateAnswer}
          accent={accent}
        />
      </AnimatePresence>

      {error && <p className="text-rose-400 text-sm mt-3">{error}</p>}

      <div className="flex justify-between mt-5">
        <button
          className="btn bg-base-surface2 text-slate-300 disabled:opacity-40"
          disabled={current === 0}
          onClick={() => setCurrent((c) => c - 1)}
        >
          ← Previous
        </button>

        {isLast ? (
          <motion.button whileTap={{ scale: 0.96 }} className="btn-primary" onClick={() => doSubmit(false)}>
            Submit interview
          </motion.button>
        ) : (
          <button className="btn-primary" onClick={() => setCurrent((c) => c + 1)}>
            Next →
          </button>
        )}
      </div>

      <ConfirmModal
        open={exitOpen}
        title="Exit this test?"
        message={`Only the ${answeredCount} question${answeredCount === 1 ? '' : 's'} you've answered so far will be evaluated. The rest will be left unscored.`}
        confirmLabel="Exit & evaluate"
        cancelLabel="Keep going"
        danger
        onCancel={() => setExitOpen(false)}
        onConfirm={() => {
          setExitOpen(false);
          doSubmit(true);
        }}
      />
    </div>
  );
}
