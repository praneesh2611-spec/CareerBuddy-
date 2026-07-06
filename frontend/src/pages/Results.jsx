import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import api from '../api/api.js';
import Loader from '../components/Loader.jsx';
import ScoreRadar from '../components/ScoreRadar.jsx';

function grade(pct) {
  if (pct >= 85) return { label: 'Excellent', className: 'text-progress bg-progress/10 border-progress/30' };
  if (pct >= 70) return { label: 'Good', className: 'text-technical bg-technical/10 border-technical/30' };
  if (pct >= 50) return { label: 'Needs Practice', className: 'text-hr bg-hr/10 border-hr/30' };
  return { label: 'Needs Focus', className: 'text-rose-400 bg-rose-400/10 border-rose-400/30' };
}

export default function Results() {
  const { sessionId } = useParams();
  const navigate = useNavigate();
  const [result, setResult] = useState(null);
  const [answers, setAnswers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const cached = sessionStorage.getItem(`cb_result_${sessionId}`);
    if (cached) {
      const data = JSON.parse(cached);
      setResult(data);
      setAnswers(data.per_question || []);
      setLoading(false);
    } else {
      api.get(`/interview/${sessionId}`).then(({ data }) => {
        setResult({
          ...data.session,
          overall_percentage: data.session.overall_score,
          answeredQuestions: data.session.answered_questions,
          totalQuestions: data.session.total_questions,
        });
        setAnswers(data.answers);
      }).finally(() => setLoading(false));
    }
  }, [sessionId]);

  if (loading) return <Loader label="Loading your results…" />;
  if (!result) return <p className="text-slate-400">Result not found.</p>;

  const pct = Number(result.overall_percentage ?? result.overall_score ?? 0);
  const g = grade(pct);
  let tips = result.tips;
  if (typeof tips === 'string') { try { tips = JSON.parse(tips); } catch { tips = null; } }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="section-card text-center">
        <p className="text-slate-400 text-sm mb-2">Interview Score</p>
        <div className="flex items-center justify-center gap-4 mb-3 flex-wrap">
          <motion.span
            initial={{ scale: 0.6, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: 'spring', stiffness: 140, damping: 10 }}
            className="font-display text-5xl font-bold"
          >
            {pct}%
          </motion.span>
          <span className={`badge ${g.className}`}>{g.label}</span>
          {result.status === 'exited' && (
            <span className="badge text-rose-400 border-rose-400/40">
              Ended early · {result.answeredQuestions ?? answers.length} / {result.totalQuestions ?? answers.length} answered
            </span>
          )}
        </div>
        {result.feedback_summary && <p className="text-slate-400 text-sm max-w-lg mx-auto">{result.feedback_summary}</p>}
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="section-card">
        <h2 className="font-display font-semibold mb-2">Skill breakdown</h2>
        <ScoreRadar
          scores={{
            reasoning_score: Number(result.reasoning_score),
            analytical_score: Number(result.analytical_score),
            verbal_score: Number(result.verbal_score),
            technical_score: Number(result.technical_score),
            communication_score: Number(result.communication_score),
          }}
        />
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 mt-2">
          {[
            ['Reasoning', result.reasoning_score],
            ['Analytical', result.analytical_score],
            ['Verbal', result.verbal_score],
            ['Technical', result.technical_score],
            ['Communication', result.communication_score],
          ].map(([label, val]) => (
            <div key={label} className="text-center">
              <p className="font-display font-semibold text-lg">{Number(val).toFixed(0)}</p>
              <p className="text-xs text-slate-500">{label}</p>
            </div>
          ))}
        </div>
      </motion.div>

      {tips && (
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }} className="grid sm:grid-cols-2 gap-4">
          <div className="section-card border-progress/30">
            <h3 className="font-display font-semibold text-progress mb-2">✅ Do this in front of HR</h3>
            <ul className="space-y-2 text-sm text-slate-300 list-disc list-inside">
              {(tips.do_this || []).map((t, i) => <li key={i}>{t}</li>)}
            </ul>
          </div>
          <div className="section-card border-rose-400/30">
            <h3 className="font-display font-semibold text-rose-400 mb-2">🚫 Avoid saying / doing this</h3>
            <ul className="space-y-2 text-sm text-slate-300 list-disc list-inside">
              {(tips.avoid_this || []).map((t, i) => <li key={i}>{t}</li>)}
            </ul>
          </div>
        </motion.div>
      )}

      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="section-card">
        <h2 className="font-display font-semibold mb-4">Question-by-question review</h2>
        <div className="space-y-4">
          {answers.map((a, i) => {
            let options = a.options;
            if (typeof options === 'string') { try { options = JSON.parse(options); } catch { options = null; } }
            const isMcq = a.question_type === 'mcq' && options;
            const isCoding = a.question_type === 'coding';
            const correct = isMcq && a.selected_index === a.correct_index;

            return (
              <div key={i} className="rounded-xl border border-base-border p-4">
                <div className="flex items-start justify-between gap-3">
                  <p className="font-medium text-sm">{i + 1}. {a.question}</p>
                  <span className={`badge shrink-0 ${isMcq ? (correct ? 'text-progress border-progress/40' : 'text-rose-400 border-rose-400/40') : 'text-technical border-technical/40'}`}>
                    {Number(a.score).toFixed(0)}/10
                  </span>
                </div>

                {isMcq && (
                  <div className="mt-3 space-y-1.5">
                    {options.map((opt, oi) => {
                      const isSelected = oi === a.selected_index;
                      const isCorrectOpt = oi === a.correct_index;
                      return (
                        <div
                          key={oi}
                          className={`text-sm rounded-lg px-3 py-2 border flex items-center gap-2 ${
                            isCorrectOpt
                              ? 'border-progress/40 bg-progress/10 text-progress'
                              : isSelected
                              ? 'border-rose-400/40 bg-rose-400/10 text-rose-400'
                              : 'border-base-border text-slate-400'
                          }`}
                        >
                          <span>{isCorrectOpt ? '✅' : isSelected ? '❌' : '·'}</span>
                          <span>{opt}</span>
                          {isSelected && !isCorrectOpt && <span className="ml-auto text-xs">Your answer</span>}
                          {isCorrectOpt && <span className="ml-auto text-xs">Correct answer</span>}
                        </div>
                      );
                    })}
                    {a.selected_index === null && (
                      <p className="text-xs text-slate-500 italic">You didn't answer this one.</p>
                    )}
                  </div>
                )}

                {isCoding && (
                  <div className="mt-3 space-y-2">
                    {a.code_language && <span className="badge text-technical border-technical/40 uppercase">{a.code_language}</span>}
                    <pre className="rounded-xl bg-base-surface2 border border-base-border p-3 text-xs font-mono whitespace-pre-wrap break-words">
                      {a.user_answer || '(no code written)'}
                    </pre>
                    {a.code_output && (
                      <div>
                        <p className="text-xs text-slate-500 mb-1">Output when run:</p>
                        <pre className="rounded-xl bg-base-surface2 border border-base-border p-3 text-xs font-mono whitespace-pre-wrap break-words">{a.code_output}</pre>
                      </div>
                    )}
                  </div>
                )}

                {!isMcq && !isCoding && a.user_answer && (
                  <p className="text-slate-400 text-sm mt-2"><span className="text-slate-500">Your answer: </span>{a.user_answer}</p>
                )}

                {a.mistakes && a.mistakes.toLowerCase() !== 'none' && (
                  <p className="text-rose-400 text-sm mt-2"><span className="font-medium">Mistakes: </span>{a.mistakes}</p>
                )}
                {a.correction && (
                  <p className="text-progress text-sm mt-2"><span className="font-medium">Better answer: </span>{a.correction}</p>
                )}
              </div>
            );
          })}
        </div>
      </motion.div>

      <div className="flex gap-3 justify-center pb-4">
        <button className="btn bg-base-surface2 text-slate-200" onClick={() => navigate('/progress')}>View progress</button>
        <button className="btn-primary" onClick={() => navigate('/')}>Back to dashboard</button>
      </div>
    </div>
  );
}
