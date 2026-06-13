import axios from 'axios';
const BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
const api = axios.create({ baseURL: BASE, withCredentials: true });
let token = localStorage.getItem('df2_access') || '';
export const setToken = t => { token = t; t ? localStorage.setItem('df2_access', t) : localStorage.removeItem('df2_access'); };
export const getToken = () => token;
api.interceptors.request.use(cfg => { if (token) cfg.headers.Authorization = `Bearer ${token}`; return cfg; });
let refreshing = null;
api.interceptors.response.use(r => r, async err => {
  const orig = err.config;
  if (err.response?.status === 401 && err.response?.data?.code === 'TOKEN_EXPIRED' && !orig._retry) {
    orig._retry = true;
    if (!refreshing) {
      const rt = localStorage.getItem('df2_refresh');
      refreshing = rt
        ? api.post('/auth/refresh', { refreshToken: rt }).then(r => { setToken(r.data.accessToken); localStorage.setItem('df2_refresh', r.data.refreshToken); return r.data.accessToken; }).catch(() => { setToken(''); localStorage.removeItem('df2_refresh'); return null; }).finally(() => { refreshing = null; })
        : Promise.resolve(null);
    }
    const t = await refreshing;
    if (t) { orig.headers.Authorization = `Bearer ${t}`; return api(orig); }
  }
  return Promise.reject(err);
});
export const authAPI = {
  register:   d     => api.post('/auth/register', d),
  login:      d     => api.post('/auth/login', d),
  logout:     rt    => api.post('/auth/logout', { refreshToken: rt }),
  refresh:    rt    => api.post('/auth/refresh', { refreshToken: rt }),
  me:         ()    => api.get('/auth/me'),
  verifyOtp:  (e,o) => api.post('/auth/verify-otp', { email:e, otp:o }),
  resendOtp:  e     => api.post('/auth/resend-otp', { email:e }),
  forgotPass: e     => api.post('/auth/forgot-password', { email:e }),
  resetPass:  (t,p) => api.post(`/auth/reset-password/${t}`, { password:p }),
};
export const messagesAPI = {
  send:        (toId, text, subject) => api.post('/messages/send', { toId, text, subject }),
  getThread:   uid  => api.get(`/messages/thread/${uid}`),
  getConvos:   ()   => api.get('/messages/conversations'),
  unreadCount: ()   => api.get('/messages/unread-count'),
};
export const contactAPI = {
  submit:       d      => api.post('/contact', d),
  getAll:       p      => api.get('/contact', { params: p }),
  updateStatus: (id,d) => api.patch(`/contact/${id}`, d),
};
export const ratingsAPI = {
  submit:    d  => api.post('/ratings', d),
  getMine:   () => api.get('/ratings/mine'),
  getPublic: () => api.get('/ratings/public'),
  getAdmin:  () => api.get('/ratings/admin'),
};
export const testimonialsAPI = {
  getPublic: ()     => api.get('/testimonials/public'),
  getAll:    ()     => api.get('/testimonials'),
  submit:    d      => api.post('/testimonials', d),
  approve:   id     => api.patch(`/testimonials/${id}/approve`),
  remove:    id     => api.delete(`/testimonials/${id}`),
};
export const configAPI = { get: () => api.get('/config') };
export default api;
