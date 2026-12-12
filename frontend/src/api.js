import axios from 'axios';

const apiUrl = (import.meta.env.VITE_API_URL || 'https://postpilot-wq05.onrender.com').replace(/\/+$/, '');
const api = axios.create({ baseURL: `${apiUrl}/api` });

api.interceptors.request.use((c) => {
  const t = localStorage.getItem('token');
  if (t) c.headers.Authorization = `Bearer ${t}`;
  return c;
});
api.interceptors.response.use((r) => r, (e) => {
  if (e.response?.status === 401 && !e.config.url.includes('/auth/')) {
    localStorage.removeItem('token');
    window.location.href = '/login';
  }
  return Promise.reject(e);
});

export const errMsg = (e) => {
  const d = e.response?.data;
  if (d?.details?.length && d.details[0].message) return `${d.error}: ${d.details.map((x) => x.message || x.phrase).join(', ')}`;
  if (d?.details?.length && d.details[0].phrase) return `${d.error} (${d.details.map((x) => `"${x.phrase}"`).join(', ')})`;
  return d?.error || e.message || 'Something went wrong';
};

export default api;
