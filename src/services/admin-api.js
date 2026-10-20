import { api } from './api';

export const adminApi = {
  resendEmail: (id) => api.post(`/admin/submissoes/${id}/email`, {}).then(({ data }) => data),
  login: (credentials) => api.post('/admin/login', credentials).then(({ data }) => data),
  logout: () => api.post('/admin/logout'),
  session: () => api.get('/admin/me').then(({ data }) => data),
  dashboard: () => api.get('/admin/dashboard').then(({ data }) => data),
  submissions: () => api.get('/admin/submissoes').then(({ data }) => data),
  similarQuestions: (id) => api.get(`/admin/submissoes/${id}/semelhantes`).then(({ data }) => data),
  submission: (id) => api.get(`/admin/submissoes/${id}`).then(({ data }) => data),
  updateSubmission: (id, payload) => api.put(`/admin/submissoes/${id}`, payload).then(({ data }) => data),
  review: (id, payload) => api.patch(`/admin/submissoes/${id}`, payload).then(({ data }) => data),
  questions: (search = '') => api.get('/admin/questoes', { params: { busca: search || undefined } }).then(({ data }) => data),
  question: (id) => api.get(`/admin/questoes/${id}`).then(({ data }) => data),
  updateQuestion: (id, payload) => api.put(`/admin/questoes/${id}`, payload).then(({ data }) => data),
  setQuestionActive: (id, ativo, confirmarSemelhantes = false) => api.patch(`/admin/questoes/${id}/status`, { ativo, confirmarSemelhantes }).then(({ data }) => data),
  report: (ids) => api.get('/admin/relatorio', { params: { ids: ids.join(',') }, responseType: 'blob' }).then(({ data }) => data),
};
