import api from './axios'
export const fetchModules = (params) => api.get('/modules', { params }).then(r => r.data)
export const fetchAllModules = (params) => api.get('/modules', { params: { ...params, all: true } }).then(r => r.data)
export const fetchModule = (id) => api.get(`/modules/${id}`).then(r => r.data)
export const createModule = (data) => api.post('/modules', data).then(r => r.data)
export const updateModule = (id, data) => api.put(`/modules/${id}`, data).then(r => r.data)
export const deleteModule = (id) => api.delete(`/modules/${id}`).then(r => r.data)
