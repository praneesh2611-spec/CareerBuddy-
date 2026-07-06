import { motion } from 'framer-motion';
import VoiceInput from './VoiceInput.jsx';
import CodeRunner from './CodeRunner.jsx';

const categoryColor = {
  technical: 'text-technical border-technical/40',
  reasoning: 'text-progress border-progress/40',
  analytical: 'text-hr border-hr/40',
  verbal: 'text-intro border-intro/40',
  communication: 'text-amber-300 border-amber-300/40',
};

// Tailwind needs literal class names (no template interpolation) to pick them up at build time.
const accentBg = {
  technical: 'bg-technical',
  hr: 'bg-hr',
  intro: 'bg-intro',
  progress: 'bg-progress',
};

const optionLetters = ['A', 'B', 'C', 'D'];

export default function QuestionCard({ index, total, q, answer, onChange, accent = 'technical' }) {
  const category = q.category;
  const type = q.type || 'text';

  return (
    <motion.div
      key={index}
      initial={{ opacity: 0, x: 40 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -40 }}
      transition={{ duration: 0.35 }}
      className="section-card"
    >
      <div className="flex items-center justify-between mb-4">
        <span className={`badge ${categoryColor[category] || categoryColor.technical}`}>
          {category || 'general'} {type === 'mcq' ? '· multiple choice' : type === 'coding' ? '· coding' : type === 'speaking' ? '· speak or type' : ''}
        </span>
        <span className="text-slate-500 text-xs font-mono">
          Question {index + 1} / {total}
        </span>
      </div>

      <h2 className="font-display text-lg md:text-xl font-medium leading-snug mb-5">{q.question}</h2>

      {type === 'mcq' && (
        <div className="space-y-2.5">
          {(q.options || []).map((opt, i) => (
            <button
              key={i}
              type="button"
              onClick={() => onChange({ selected_index: i })}
              className={`w-full text-left rounded-xl border px-4 py-3 text-sm transition flex items-start gap-3 ${
                answer.selected_index === i
                  ? 'border-technical bg-technical/10 text-white'
                  : 'border-base-border hover:border-slate-500'
              }`}
            >
              <span
                className={`shrink-0 w-6 h-6 rounded-full flex items-center justify-center text-xs font-mono border ${
                  answer.selected_index === i ? 'border-technical text-technical' : 'border-slate-600 text-slate-500'
                }`}
              >
                {optionLetters[i]}
              </span>
              <span>{opt}</span>
            </button>
          ))}
        </div>
      )}

      {type === 'coding' && (
        <CodeRunner
          language={q.language || 'python'}
          code={answer.answer || q.starter_code || ''}
          onChange={(code) => onChange({ answer: code })}
          output={answer.code_output || ''}
          onOutputChange={(output) => onChange({ code_output: output })}
        />
      )}

      {(type === 'speaking' || type === 'text') && (
        <div>
          <div className="flex items-center justify-between mb-2 gap-3 flex-wrap">
            <VoiceInput
              onTranscript={(text) =>
                onChange({ answer: `${answer.answer ? answer.answer + ' ' : ''}${text}`, input_mode: 'spoken' })
              }
            />
          </div>
          <textarea
            className="input min-h-[160px] resize-y leading-relaxed"
            placeholder="Speak using the mic above, or type your answer here…"
            value={answer.answer || ''}
            onChange={(e) => onChange({ answer: e.target.value, input_mode: answer.input_mode === 'spoken' ? 'spoken' : 'typed' })}
          />
        </div>
      )}

      {q.expected_behavior && (
        <p className="text-xs text-slate-500 mt-3">
          <span className="font-medium text-slate-400">What correct output looks like: </span>
          {q.expected_behavior}
        </p>
      )}

      <div className="mt-4 h-1 w-full bg-base-surface2 rounded-full overflow-hidden">
        <motion.div
          className={`h-full ${accentBg[accent] || accentBg.technical}`}
          initial={{ width: 0 }}
          animate={{ width: `${((index + 1) / total) * 100}%` }}
          transition={{ duration: 0.4 }}
        />
      </div>
    </motion.div>
  );
}
