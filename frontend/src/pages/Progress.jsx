import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import api from '../api/api.js';
import Loader from '../components/Loader.jsx';

export default function Progress() {
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/progress/summary').then(({ data }) => setData(data)).finally(() => setLoading(false));
  }, []);

  if (loading) return <Loader label="Crunching your progress…" />;

  if (!data || !data.sessions.length) {
    return (
      <div className="section-card text-center max-w-md mx-auto">
        <p className="text-slate-400">No completed interviews yet. Finish a round to see your progress here.</p>
      </div>
    );
  }

  const chartData = data.sessions.map((s, i) => ({
    attempt: `#${i + 1}`,
    Overall: Number(s.overall_score),
    Technical: Number(s.technical_score),
    Communication: Number(s.communication_score),
    date: new Date(s.created_at).toLocaleDateString(),
  }));

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="font-display text-2xl font-semibold text-progress">Progress Analysis</h1>
        <p className="text-slate-400 mt-1">Score trend across all {data.totalAttempts} attempts.</p>
      </motion.div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Stat label="Attempts" value={data.totalAttempts} />
        <Stat label="Average" value={`${data.averages.overall_score}%`} />
        <Stat label="Best" value={`${data.best.overall_score}%`} />
        <Stat label="Latest" value={`${data.latest.overall_score}%`} />
      </div>

      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="section-card">
        <h2 className="font-display font-semibold mb-4">Overall score over time</h2>
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData}>
              <CartesianGrid stroke="#1B2540" strokeDasharray="3 3" />
              <XAxis dataKey="attempt" tick={{ fill: '#64748B', fontSize: 12 }} />
              <YAxis domain={[0, 100]} tick={{ fill: '#64748B', fontSize: 12 }} />
              <Tooltip contentStyle={{ background: '#131B2E', border: '1px solid #26314D', borderRadius: 12 }} />
              <Legend />
              <Line type="monotone" dataKey="Overall" stroke="#34D399" strokeWidth={2.5} dot={{ r: 4 }} />
              <Line type="monotone" dataKey="Technical" stroke="#3B82F6" strokeWidth={2} dot={{ r: 3 }} />
              <Line type="monotone" dataKey="Communication" stroke="#FB923C" strokeWidth={2} dot={{ r: 3 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }} className="section-card">
        <h2 className="font-display font-semibold mb-4">Average skill scores</h2>
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          {[
            ['Reasoning', data.averages.reasoning_score],
            ['Analytical', data.averages.analytical_score],
            ['Verbal', data.averages.verbal_score],
            ['Technical', data.averages.technical_score],
            ['Communication', data.averages.communication_score],
          ].map(([label, val]) => (
            <div key={label} className="text-center rounded-xl border border-base-border py-3">
              <p className="font-display font-semibold text-lg">{val}</p>
              <p className="text-xs text-slate-500">{label}</p>
            </div>
          ))}
        </div>
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="section-card">
        <h2 className="font-display font-semibold mb-4">Attempt history</h2>
        <p className="text-xs text-slate-500 -mt-2 mb-2">Tap any attempt to reopen its full question-by-question review.</p>
        <div className="divide-y divide-base-border">
          {data.sessions.slice().reverse().map((s) => (
            <button
              key={s.id}
              onClick={() => navigate(`/results/${s.id}`)}
              className="w-full py-3 flex items-center justify-between text-sm text-left hover:bg-base-surface2/60 rounded-lg px-2 -mx-2 transition"
            >
              <div>
                <span className="capitalize font-medium">{s.session_type.replace('_', ' ')}</span>
                <span className="text-slate-500"> · {s.level} · {new Date(s.created_at).toLocaleDateString()}</span>
                {s.status === 'exited' && <span className="badge text-rose-400 border-rose-400/40 ml-2">Ended early</span>}
              </div>
              <span className="font-display font-semibold">{Number(s.overall_score).toFixed(0)}%</span>
            </button>
          ))}
        </div>
      </motion.div>
    </div>
  );
}

function Stat({ label, value }) {
  return (
    <div className="section-card py-4 text-center">
      <p className="text-slate-500 text-xs uppercase tracking-wide font-mono">{label}</p>
      <p className="font-display text-2xl font-semibold mt-1">{value}</p>
    </div>
  );
}
