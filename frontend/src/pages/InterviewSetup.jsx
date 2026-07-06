import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import api from '../api/api.js';

const levels = [
  { key: 'beginner', label: 'Beginner', desc: '0–1 yrs, fundamentals' },
  { key: 'intermediate', label: 'Intermediate', desc: '1–4 yrs, applied depth' },
  { key: 'experienced', label: 'Experienced', desc: '4+ yrs, leadership & trade-offs' },
];

const meta = {
  technical: {
    title: 'Technical Interview', icon: '💻',
    text: 'text-technical', activeBorder: 'border-technical', activeBg: 'bg-technical/10',
    subtitle: 'Multiple-choice questions plus a hands-on coding round in a language matched to your role.',
  },
  hr: {
    title: 'HR Interview', icon: '🤝',
    text: 'text-hr', activeBorder: 'border-hr', activeBg: 'bg-hr/10',
    subtitle: 'Behavioral multiple-choice questions to test judgement and culture fit.',
  },
  communication: {
    title: 'Communication Round', icon: '🎙️',
    text: 'text-intro', activeBorder: 'border-intro', activeBg: 'bg-intro/10',
    subtitle: 'Speak your answers aloud (or type them) — scored purely on verbal & communication skill.',
  },
};

export default function InterviewSetup() {
  const { type } = useParams();
  const navigate = useNavigate();
  const info = meta[type] || meta.technical;

  const [level, setLevel] = useState('intermediate');
  const [role, setRole] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const start = async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.post('/interview/start', { type, level, role });
      sessionStorage.setItem(
        `cb_session_${data.session.id}`,
        JSON.stringify({ questions: data.questions, type, level, role })
      );
      navigate(`/interview/session/${data.session.id}`);
    } catch (err) {
      setError(err.response?.data?.error || 'Could not start the interview.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-xl mx-auto">
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="section-card">
        <div className="flex items-center gap-3 mb-1">
          <span className="text-2xl">{info.icon}</span>
          <h1 className={`font-display text-xl font-semibold ${info.text}`}>{info.title}</h1>
        </div>
        <p className="text-slate-400 text-sm mb-6">{info.subtitle || 'Tell us your level and target role — questions are generated live.'}</p>

        <label className="text-xs text-slate-400 mb-2 block">Experience level</label>
        <div className="grid grid-cols-3 gap-2 mb-5">
          {levels.map((l) => (
            <button
              key={l.key}
              onClick={() => setLevel(l.key)}
              className={`rounded-xl border px-3 py-3 text-left transition ${
                level === l.key
                  ? `${info.activeBorder} ${info.activeBg}`
                  : 'border-base-border hover:border-slate-500'
              }`}
            >
              <p className="text-sm font-medium">{l.label}</p>
              <p className="text-xs text-slate-500 mt-0.5">{l.desc}</p>
            </button>
          ))}
        </div>

        <label className="text-xs text-slate-400 mb-2 block">Target role (optional)</label>
        <input
          className="input mb-6"
          placeholder="e.g. Frontend Developer, Data Analyst…"
          value={role}
          onChange={(e) => setRole(e.target.value)}
        />

        {error && <p className="text-rose-400 text-sm mb-4">{error}</p>}

        <button onClick={start} disabled={loading} className="btn-primary w-full">
          {loading ? 'Preparing your questions…' : 'Start interview'}
        </button>
      </motion.div>
    </div>
  );
}
