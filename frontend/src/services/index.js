import { api, cleanParams } from './api.js';

const data = (promise) => promise.then((res) => res.data);

export const authService = {
  login: (credentials) => data(api.post('/auth/login', credentials)),
  register: (payload) => data(api.post('/auth/register', payload)),
  me: () => data(api.get('/auth/me')),
  updateProfile: (payload) => data(api.patch('/auth/me', payload)),
  changePassword: (payload) => data(api.patch('/auth/me/password', payload)),
};

export const ticketService = {
  list: (params) => data(api.get('/tickets', { params: cleanParams(params) })),
  get: (id) => data(api.get(`/tickets/${id}`)),
  create: (formData) => data(api.post('/tickets', formData)),
  update: (id, payload) => data(api.patch(`/tickets/${id}`, payload)),
  assign: (id, payload) => data(api.patch(`/tickets/${id}/assign`, payload)),
  claim: (id) => data(api.patch(`/tickets/${id}/claim`)),
  changeStatus: (id, status) => data(api.patch(`/tickets/${id}/status`, { status })),
  addComment: (id, payload) => data(api.post(`/tickets/${id}/comments`, payload)),
  downloadAttachment: (id, attachmentId) =>
    api.get(`/tickets/${id}/attachments/${attachmentId}`, { responseType: 'blob' }).then((res) => res.data),
};

export const dashboardService = {
  get: (role) => data(api.get(`/dashboard/${role}`)),
};

export const notificationService = {
  list: (params) => data(api.get('/notifications', { params: cleanParams(params) })),
  markRead: (id) => data(api.patch(`/notifications/${id}/read`)),
  markAllRead: () => data(api.patch('/notifications/read-all')),
};

export const categoryService = {
  list: (params) => data(api.get('/categories', { params: cleanParams(params) })),
  create: (payload) => data(api.post('/categories', payload)),
  update: (id, payload) => data(api.patch(`/categories/${id}`, payload)),
};

export const userService = {
  list: (params) => data(api.get('/users', { params: cleanParams(params) })),
  agents: () => data(api.get('/users/agents')),
  create: (payload) => data(api.post('/users', payload)),
  update: (id, payload) => data(api.patch(`/users/${id}`, payload)),
};

export const settingsService = {
  get: () => data(api.get('/settings')),
  update: (payload) => data(api.put('/settings', payload)),
};

export const reportService = {
  get: (params) => data(api.get('/reports', { params: cleanParams(params) })),
  sla: (params) => data(api.get('/sla', { params: cleanParams(params) })),
};
