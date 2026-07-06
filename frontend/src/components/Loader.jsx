import { motion } from 'framer-motion';

export default function Loader({ label = 'Loading…' }) {
  return (
    <div className="flex flex-col items-center justify-center py-20 gap-4">
      <div className="relative w-14 h-14">
        <motion.span
          className="absolute inset-0 rounded-full border-2 border-technical/30"
        />
        <motion.span
          className="absolute inset-0 rounded-full border-2 border-t-technical border-r-transparent border-b-transparent border-l-transparent"
          animate={{ rotate: 360 }}
          transition={{ repeat: Infinity, duration: 0.9, ease: 'linear' }}
        />
      </div>
      <p className="text-slate-400 text-sm font-mono">{label}</p>
    </div>
  );
}
