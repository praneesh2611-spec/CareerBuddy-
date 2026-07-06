import { motion, AnimatePresence } from 'framer-motion';
import { useSettings } from '../context/SettingsContext.jsx';

export default function SettingsModal({ open, onClose }) {
  const { theme, setTheme } = useSettings();

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            className="section-card w-full max-w-sm"
            initial={{ opacity: 0, scale: 0.95, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 10 }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-5">
              <h2 className="font-display text-lg font-semibold">Settings</h2>
              <button onClick={onClose} className="text-slate-400 hover:text-white text-xl leading-none">×</button>
            </div>

            <p className="text-xs text-slate-400 mb-2">Theme</p>
            <div className="grid grid-cols-2 gap-2">
              {[
                { key: 'dark', label: '🌙 Dark' },
                { key: 'light', label: '☀️ Light' },
              ].map((t) => (
                <button
                  key={t.key}
                  onClick={() => setTheme(t.key)}
                  className={`rounded-xl border px-3 py-3 text-sm font-medium transition ${
                    theme === t.key
                      ? 'border-technical bg-technical/10 text-technical'
                      : 'border-base-border hover:border-slate-500 text-slate-300'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
