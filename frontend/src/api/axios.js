import axios from 'axios';

const api = axios.create({ baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8095/api' });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('dms_token');
  if (token) {
    // Authenticated requests resolve tenant strictly from the JWT on the backend
    config.headers.Authorization = `Bearer ${token}`;
  } else {
    // Pre-login requests send x-client-id from the saved tenant
    try {
      const raw = localStorage.getItem('dms_tenant');
      const tenant = raw ? JSON.parse(raw) : null;
      if (tenant?.clientId) {
        config.headers['x-client-id'] = tenant.clientId;
      }
    } catch { /* ignore malformed storage */ }
  }
  return config;
});

// An expired or invalid token clears auth state (keeping tenant) and redirects to sign in.
api.interceptors.response.use(
  (res) => res,
  (error) => {
    const onAuthRoute =
      window.location.pathname === '/login' || window.location.pathname === '/client';
    if (error.response?.status === 401 && !onAuthRoute) {
      localStorage.removeItem('dms_token');
      localStorage.removeItem('dms_user');
      window.location.assign('/login');
    }
    return Promise.reject(error);
  }
);

export const errorMessage = (error, fallback = 'Something went wrong. Try again') =>
  error.response?.data?.message || fallback;

export default api;
