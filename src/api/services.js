import api from './axios';

// ─── Modules ──────────────────────────────────────────────────
export const moduleService = {
  getAll: (params) => api.get('/modules', { params }).then(r => r.data),
  getById: (id) => api.get(`/modules/${id}`).then(r => r.data),
  create: (data) => api.post('/modules', data).then(r => r.data),
  update: (id, data) => api.put(`/modules/${id}`, data).then(r => r.data),
  delete: (id) => api.delete(`/modules/${id}`).then(r => r.data),
};

// ─── Progress ─────────────────────────────────────────────────
export const progressService = {
  get: () => api.get('/progress').then(r => r.data),
  update: (moduleId, score) => api.post('/progress', { moduleId, score }).then(r => r.data),
};

// ─── Admin ────────────────────────────────────────────────────
export const adminService = {
  getUsers: (params) => api.get('/admin/users', { params }).then(r => r.data),
  updateUser: (id, data) => api.put(`/admin/users/${id}`, data).then(r => r.data),
  deleteUser: (id) => api.delete(`/admin/users/${id}`).then(r => r.data),
  getAnalytics: () => api.get('/admin/analytics').then(r => r.data),
};
