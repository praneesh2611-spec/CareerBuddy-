import { useEffect } from 'react';
import { motion } from 'framer-motion';

export default function IntroAnimation({ onFinish }) {
  useEffect(() => {
    const t = setTimeout(onFinish, 2600);
    return () => clearTimeout(t);
  }, [onFinish]);

  const letters = 'Career Buddy!'.split('');

  return (
    <motion.div
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-base-bg overflow-hidden"
      exit={{ opacity: 0, transition: { duration: 0.6 } }}
    >
      {/* ambient glow orbs */}
      <motion.div
        className="absolute w-72 h-72 rounded-full bg-technical/30 blur-3xl"
        style={{ top: '10%', left: '10%' }}
        animate={{ x: [0, 40, 0], y: [0, 30, 0] }}
        transition={{ duration: 6, repeat: Infinity }}
      />
      <motion.div
        className="absolute w-72 h-72 rounded-full bg-intro/30 blur-3xl"
        style={{ bottom: '10%', right: '10%' }}
        animate={{ x: [0, -30, 0], y: [0, -40, 0] }}
        transition={{ duration: 7, repeat: Infinity }}
      />

      {/* pulsing badge / logo */}
      <div className="relative mb-8 flex items-center justify-center">
        <motion.span
          className="absolute w-24 h-24 rounded-full border border-technical/50"
          animate={{ scale: [0.9, 1.6], opacity: [0.7, 0] }}
          transition={{ duration: 1.8, repeat: Infinity }}
        />
        <motion.div
          className="w-20 h-20 rounded-2xl bg-gradient-to-br from-technical to-intro flex items-center justify-center text-3xl shadow-glow"
          initial={{ rotate: -20, scale: 0.6, opacity: 0 }}
          animate={{ rotate: 0, scale: 1, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 120, damping: 10 }}
        >
          🎯
        </motion.div>
      </div>

      <div className="flex overflow-hidden">
        {letters.map((ch, i) => (
          <motion.span
            key={i}
            className="font-display text-4xl md:text-5xl font-bold tracking-tight"
            initial={{ y: 40, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.4 + i * 0.045, type: 'spring', stiffness: 200, damping: 14 }}
          >
            {ch === ' ' ? '\u00A0' : ch}
          </motion.span>
        ))}
      </div>

      <motion.p
        className="mt-3 text-slate-400 font-mono text-sm tracking-widest uppercase"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.3, duration: 0.6 }}
      >
        Your AI mock interview coach
      </motion.p>

      <motion.div
        className="mt-10 h-1 w-40 rounded-full bg-base-surface2 overflow-hidden"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.5 }}
      >
        <motion.div
          className="h-full bg-gradient-to-r from-technical via-intro to-progress"
          initial={{ width: '0%' }}
          animate={{ width: '100%' }}
          transition={{ delay: 1.5, duration: 1.1, ease: 'easeInOut' }}
        />
      </motion.div>
    </motion.div>
  );
}
