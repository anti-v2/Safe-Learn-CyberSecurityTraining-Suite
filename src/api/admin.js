import api from './axios'
export const fetchUsers = (params) => api.get('/admin/users', { params }).then(r => r.data)
export const updateUser = (id, data) => api.put(`/admin/users/${id}`, data).then(r => r.data)
export const deleteUser = (id) => api.delete(`/admin/users/${id}`).then(r => r.data)
export const fetchAnalytics = () => api.get('/admin/analytics').then(r => r.data)
