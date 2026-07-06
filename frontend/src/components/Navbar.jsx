import { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext.jsx';
import SettingsModal from './SettingsModal.jsx';

const links = [
  { to: '/', label: 'Dashboard' },
  { to: '/progress', label: 'Progress' },
];

export default function Navbar() {
  const { user, logout } = useAuth();
  const [settingsOpen, setSettingsOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 glass border-b border-base-border">
      <div className="max-w-6xl mx-auto px-4 md:px-6 h-16 flex items-center justify-between">
        <NavLink to="/" className="flex items-center gap-2">
          <motion.div
            whileHover={{ rotate: 10, scale: 1.08 }}
            className="w-8 h-8 rounded-lg bg-gradient-to-br from-technical to-intro flex items-center justify-center text-sm"
          >
            🎯
          </motion.div>
          <span className="font-display font-semibold">Career Buddy!</span>
        </NavLink>

        <nav className="hidden sm:flex items-center gap-1">
          {links.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              end={l.to === '/'}
              className={({ isActive }) =>
                `px-3 py-1.5 rounded-lg text-sm font-medium transition ${
                  isActive ? 'bg-base-surface2 text-white' : 'text-slate-400 hover:text-white'
                }`
              }
            >
              {l.label}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <span className="hidden md:inline text-sm text-slate-400">Hi, {user?.name?.split(' ')[0]}</span>
          <button
            onClick={() => setSettingsOpen(true)}
            title="Settings"
            aria-label="Settings"
            className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:text-white hover:bg-base-surface2 transition"
          >
            ⚙️
          </button>
          <button onClick={logout} className="text-sm text-slate-400 hover:text-rose-400 transition">
            Log out
          </button>
        </div>
      </div>

      <SettingsModal open={settingsOpen} onClose={() => setSettingsOpen(false)} />
    </header>
  );
}
