import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import api from '../api/api.js';
import { useAuth } from '../context/AuthContext.jsx';
import Loader from '../components/Loader.jsx';

const sections = [
  {
    key: 'technical',
    title: 'Technical Interview',
    desc: 'Data structures, system design & role-specific technical questions.',
    icon: '💻',
    color: 'technical',
    to: '/interview/setup/technical',
  },
  {
    key: 'hr',
    title: 'HR Interview',
    desc: 'Behavioral & situational questions to test culture fit and communication.',
    icon: '🤝',
    color: 'hr',
    to: '/interview/setup/hr',
  },
  {
    key: 'self_intro',
    title: 'Self Introduction',
    desc: 'Personalized "tell me about yourself" questions from your resume.',
    icon: '📄',
    color: 'intro',
    to: '/self-intro',
  },
  {
    key: 'communication',
    title: 'Communication Round',
    desc: 'Speak or type your answers — scored purely on verbal clarity & communication.',
    icon: '🎙️',
    color: 'intro',
    to: '/interview/setup/communication',
  },
  {
    key: 'progress',
    title: 'Progress Analysis',
    desc: 'Track score trends across every attempt and see where you improved.',
    icon: '📈',
    color: 'progress',
    to: '/progress',
  },
];

const colorClasses = {
  technical: { ring: 'group-hover:shadow-glow', text: 'text-technical', bg: 'bg-technical/10', border: 'border-technical/30' },
  hr: { ring: '', text: 'text-hr', bg: 'bg-hr/10', border: 'border-hr/30' },
  intro: { ring: '', text: 'text-intro', bg: 'bg-intro/10', border: 'border-intro/30' },
  progress: { ring: '', text: 'text-progress', bg: 'bg-progress/10', border: 'border-progress/30' },
};

export default function Dashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/progress/summary').then(({ data }) => setSummary(data)).finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
        <h1 className="font-display text-2xl md:text-3xl font-semibold">
          Welcome back, {user?.name?.split(' ')[0]} 👋
        </h1>
        <p className="text-slate-400 mt-1">Pick a round below and start practicing. Every attempt is scored and saved.</p>
      </motion.div>

      {loading ? (
        <Loader label="Loading your stats…" />
      ) : summary?.totalAttempts > 0 ? (
        <motion.div
          initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1, duration: 0.5 }}
          className="mt-6 grid grid-cols-2 md:grid-cols-4 gap-4"
        >
          <Stat label="Attempts" value={summary.totalAttempts} color="text-technical" />
          <Stat label="Average score" value={`${summary.averages.overall_score}%`} color="text-progress" />
          <Stat label="Best score" value={`${summary.best.overall_score}%`} color="text-hr" />
          <Stat label="Latest score" value={`${summary.latest.overall_score}%`} color="text-intro" />
        </motion.div>
      ) : (
        <p className="mt-6 text-slate-500 text-sm">No attempts yet — start your first mock interview below.</p>
      )}

      <div className="mt-8 grid sm:grid-cols-2 gap-5">
        {sections.map((s, i) => {
          const c = colorClasses[s.color];
          return (
            <motion.button
              key={s.key}
              onClick={() => navigate(s.to)}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 + i * 0.08, duration: 0.45 }}
              whileHover={{ y: -4 }}
              className={`group text-left section-card border ${c.border} transition-shadow ${c.ring}`}
            >
              <div className={`w-12 h-12 rounded-xl ${c.bg} flex items-center justify-center text-2xl mb-4`}>
                {s.icon}
              </div>
              <h3 className={`font-display text-lg font-semibold ${c.text}`}>{s.title}</h3>
              <p className="text-slate-400 text-sm mt-1.5">{s.desc}</p>
              <span className={`inline-block mt-4 text-sm font-medium ${c.text}`}>Start →</span>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}

function Stat({ label, value, color }) {
  return (
    <div className="section-card py-4">
      <p className="text-slate-500 text-xs uppercase tracking-wide font-mono">{label}</p>
      <p className={`font-display text-2xl font-semibold mt-1 ${color}`}>{value}</p>
    </div>
  );
}
