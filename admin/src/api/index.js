import request from './request';

export const authApi = {
  login: (data) => request.post('/auth/login', data),
  profile: () => request.get('/auth/profile'),
  updateProfile: (data) => request.put('/auth/profile', data)
};

export const lostFoundApi = {
  list: (params) => request.get('/lost-found', { params }),
  update: (id, data) => request.put(`/lost-found/${id}`, data),
  remove: (id) => request.delete(`/lost-found/${id}`)
};

export const activityApi = {
  list: (params) => request.get('/activities', { params }),
  create: (data) => request.post('/activities', data),
  update: (id, data) => request.put(`/activities/${id}`, data),
  remove: (id) => request.delete(`/activities/${id}`),
  signups: (id) => request.get(`/activities/${id}/signups`)
};

export const adminApi = {
  users: (params) => request.get('/admin/users', { params }),
  setStatus: (id, status) => request.put(`/admin/users/${id}/status`, { status }),
  stats: () => request.get('/admin/stats')
};
