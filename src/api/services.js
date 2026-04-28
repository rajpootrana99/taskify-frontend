import api from './axios';

export const authAPI = {
  login: (data) => api.post('/auth/login', data),
  register: (data) => api.post('/auth/register', data),
  me: () => api.get('/auth/me'),
};

export const userAPI = {
  getAll: () => api.get('/users'),
  getById: (id) => api.get(`/users/${id}`),
  update: (id, data) => api.put(`/users/${id}`, data),
  delete: (id) => api.delete(`/users/${id}`),
};

export const taskAPI = {
  getAll: () => api.get('/tasks'),
  getById: (id) => api.get(`/tasks/${id}`),
  create: (data) => api.post('/tasks', data),
  update: (id, data) => api.put(`/tasks/${id}`, data),
  updateStatus: (id, status) => api.patch(`/tasks/${id}/status`, { status }),
  delete: (id) => api.delete(`/tasks/${id}`),
};

export const dashboardAPI = {
  adminStats: () => api.get('/dashboard/stats'),
  myStats: () => api.get('/dashboard/mine'),
};

export const logsAPI = {
  getAll: (page = 1) => api.get(`/logs?page=${page}&limit=15`),
  recent: (limit = 5) => api.get(`/logs?page=1&limit=${limit}`),
  getByTask: (taskId) => api.get(`/logs?target=${taskId}&limit=50`),
};

