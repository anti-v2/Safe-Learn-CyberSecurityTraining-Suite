import api from './axios'
export const fetchProgress = () => api.get('/progress').then(r => r.data)
export const updateProgress = (data) => api.post('/progress', data).then(r => r.data)
