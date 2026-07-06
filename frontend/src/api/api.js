import axios from 'axios';

// In dev (vite proxy) and in Docker (nginx proxy), relative '/api' works
// because something in front of the app forwards it to the backend.
// On Render, frontend and backend are deployed as two separate services
// with two different domains, so there is no proxy — the frontend must
// call the backend's full URL directly. VITE_API_URL is baked in at
// build time by Vite, so it must be set on the frontend service BEFORE
// running the build (see render.yaml).
const baseURL = import.meta.env.VITE_API_URL
  ? `${import.meta.env.VITE_API_URL.replace(/\/$/, '')}/api`
  : '/api';

const api = axios.create({ baseURL });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('cb_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export default api;
