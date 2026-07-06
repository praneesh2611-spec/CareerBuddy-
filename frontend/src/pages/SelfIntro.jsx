import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import api from '../api/api.js';
import Loader from '../components/Loader.jsx';

export default function SelfIntro() {
  const navigate = useNavigate();
  const [resume, setResume] = useState(null);
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [starting, setStarting] = useState(false);
  const [error, setError] = useState('');
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    api.get('/resume/latest').then(({ data }) => setResume(data.resume)).finally(() => setChecking(false));
  }, []);

  const upload = async () => {
    if (!file) return;
    setUploading(true);
    setError('');
    try {
      const form = new FormData();
      form.append('resume', file);
      const { data } = await api.post('/resume/upload', form, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setResume(data.resume);
    } catch (err) {
      setError(err.response?.data?.error || 'Could not process that resume.');
    } finally {
      setUploading(false);
    }
  };

  const start = async () => {
    setStarting(true);
    setError('');
    try {
      const { data } = await api.post('/interview/start', { type: 'self_intro', level: 'intermediate' });
      sessionStorage.setItem(
        `cb_session_${data.session.id}`,
        JSON.stringify({ questions: data.questions, type: 'self_intro', level: 'intermediate', role: '' })
      );
      navigate(`/interview/session/${data.session.id}`);
    } catch (err) {
      setError(err.response?.data?.error || 'Could not start the self-intro round.');
      setStarting(false);
    }
  };

  if (checking) return <Loader label="Checking your resume…" />;

  return (
    <div className="max-w-xl mx-auto">
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="section-card">
        <div className="flex items-center gap-3 mb-1">
          <span className="text-2xl">📄</span>
          <h1 className="font-display text-xl font-semibold text-intro">Self Introduction</h1>
        </div>
        <p className="text-slate-400 text-sm mb-6">
          Upload your resume once — Career Buddy asks questions built around your own projects and skills.
        </p>

        {resume ? (
          <div className="rounded-xl border border-intro/30 bg-intro/10 px-4 py-3 mb-5">
            <p className="text-sm font-medium">📎 {resume.file_name}</p>
            {resume.skills && <p className="text-xs text-slate-400 mt-1">Detected skills: {resume.skills}</p>}
          </div>
        ) : (
          <p className="text-slate-500 text-sm mb-5">No resume uploaded yet.</p>
        )}

        <label className="text-xs text-slate-400 mb-2 block">
          {resume ? 'Replace resume (PDF)' : 'Upload resume (PDF)'}
        </label>
        <div className="flex gap-2 mb-6">
          <input
            type="file"
            accept="application/pdf"
            onChange={(e) => setFile(e.target.files[0])}
            className="input file:mr-3 file:rounded-lg file:border-0 file:bg-intro/20 file:text-intro file:px-3 file:py-1.5 file:text-sm"
          />
          <button className="btn bg-base-surface2 text-slate-200 whitespace-nowrap" disabled={!file || uploading} onClick={upload}>
            {uploading ? 'Uploading…' : 'Upload'}
          </button>
        </div>

        {error && <p className="text-rose-400 text-sm mb-4">{error}</p>}

        <button className="btn w-full bg-intro text-white hover:bg-violet-500 disabled:opacity-50" disabled={!resume || starting} onClick={start}>
          {starting ? 'Preparing personalized questions…' : 'Start self-intro round'}
        </button>
      </motion.div>
    </div>
  );
}
