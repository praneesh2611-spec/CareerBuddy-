import { useState } from 'react';
import api from '../api/api.js';

export default function CodeRunner({ language, code, onChange, output, onOutputChange }) {
  const [running, setRunning] = useState(false);
  const [error, setError] = useState('');

  const run = async () => {
    setRunning(true);
    setError('');
    try {
      const { data } = await api.post('/interview/run-code', { language, code });
      const text = [
        data.compileError ? `Compile error:\n${data.compileError}` : '',
        data.stdout ? `${data.stdout}` : '',
        data.stderr ? `\nstderr:\n${data.stderr}` : '',
      ].filter(Boolean).join('\n').trim();
      onOutputChange(text || '(no output)');
    } catch (err) {
      setError(err.response?.data?.error || 'Could not run that code right now.');
    } finally {
      setRunning(false);
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-2">
        <span className="badge text-technical border-technical/40 uppercase">{language}</span>
        <button
          type="button"
          onClick={run}
          disabled={running || !code?.trim()}
          className="btn bg-base-surface2 text-slate-200 text-xs py-1.5 px-3 disabled:opacity-40"
        >
          {running ? 'Running…' : '▶ Run code'}
        </button>
      </div>

      <textarea
        className="input min-h-[220px] resize-y font-mono text-sm leading-relaxed whitespace-pre"
        spellCheck={false}
        placeholder={`Write your ${language} code here…`}
        value={code}
        onChange={(e) => onChange(e.target.value)}
      />

      {error && <p className="text-rose-400 text-xs mt-2">{error}</p>}

      <div className="mt-3">
        <p className="text-xs text-slate-500 mb-1">Output</p>
        <pre className="rounded-xl bg-base-surface2 border border-base-border p-3 text-xs font-mono text-slate-300 min-h-[60px] whitespace-pre-wrap break-words">
          {output || '(run your code to see output here)'}
        </pre>
      </div>
    </div>
  );
}
