import { normalizeApiError } from './api-errors';
export { getErrorMessage } from './api-errors';
import axios from 'axios';

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  withCredentials: true,
});

api.interceptors.request.use((config) => {
  if (config.url?.startsWith('/admin/') && !['get', 'head', 'options'].includes(config.method?.toLowerCase())) {
    config.headers.set('X-Admin-Request', '1');
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    await normalizeApiError(error);
    const path = error.config?.url || '';
    if (error.response?.status === 401 && path.startsWith('/admin/') && path !== '/admin/login') {
      window.dispatchEvent(new Event('admin-session-expired'));
    }
    return Promise.reject(error);
  }
);

