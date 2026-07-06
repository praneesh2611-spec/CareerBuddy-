import { useState } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { useAuth } from './context/AuthContext.jsx';

import IntroAnimation from './pages/IntroAnimation.jsx';
import Login from './pages/Login.jsx';
import Signup from './pages/Signup.jsx';
import Dashboard from './pages/Dashboard.jsx';
import InterviewSetup from './pages/InterviewSetup.jsx';
import InterviewSession from './pages/InterviewSession.jsx';
import SelfIntro from './pages/SelfIntro.jsx';
import Results from './pages/Results.jsx';
import Progress from './pages/Progress.jsx';
import Navbar from './components/Navbar.jsx';

function Protected({ children }) {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (!user) return <Navigate to="/login" replace />;
  return children;
}

function Shell({ children }) {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 md:px-6 py-8">{children}</main>
    </div>
  );
}

export default function App() {
  const [introDone, setIntroDone] = useState(() => sessionStorage.getItem('cb_intro_seen') === 'true');

  const finishIntro = () => {
    sessionStorage.setItem('cb_intro_seen', 'true');
    setIntroDone(true);
  };

  return (
    <AnimatePresence mode="wait">
      {!introDone ? (
        <IntroAnimation key="intro" onFinish={finishIntro} />
      ) : (
        <Routes key="routes">
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route
            path="/"
            element={
              <Protected>
                <Shell><Dashboard /></Shell>
              </Protected>
            }
          />
          <Route
            path="/interview/setup/:type"
            element={
              <Protected>
                <Shell><InterviewSetup /></Shell>
              </Protected>
            }
          />
          <Route
            path="/interview/session/:sessionId"
            element={
              <Protected>
                <Shell><InterviewSession /></Shell>
              </Protected>
            }
          />
          <Route
            path="/self-intro"
            element={
              <Protected>
                <Shell><SelfIntro /></Shell>
              </Protected>
            }
          />
          <Route
            path="/results/:sessionId"
            element={
              <Protected>
                <Shell><Results /></Shell>
              </Protected>
            }
          />
          <Route
            path="/progress"
            element={
              <Protected>
                <Shell><Progress /></Shell>
              </Protected>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      )}
    </AnimatePresence>
  );
}
