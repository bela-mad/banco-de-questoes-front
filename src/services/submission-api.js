import { api } from './api';
import { prepareSubmission } from './submission-payload';

export const submissionApi = {
  correction: (token) => api.get('/submissoes/correcao', { headers: { 'X-Correction-Token': token } }).then(({ data }) => data),
  correct: (token, payload) => api.put('/submissoes/correcao', prepareSubmission(payload), { headers: { 'X-Correction-Token': token } }).then(({ data }) => data),
  catalog: () => api.get('/submissoes/catalogo').then(({ data }) => data),
  upload: (file) => {
    const form = new FormData();
    form.append('imagem', file);
    return api.post('/submissoes/imagens', form).then(({ data }) => data);
  },
  create: (payload) => api.post('/submissoes', prepareSubmission(payload)).then(({ data }) => data),
};
