import axios from 'axios';

export const AUTH_EXPIRED_EVENT = 'auth:expired';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('authToken');
  if (token) {
    config.headers = config.headers || {};
    config.headers['Authorization'] = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (axios.isAxiosError(error)) {
      const requestUrl = error.config?.url ?? '';
      if (
        error.response?.status === 401 &&
        !requestUrl.endsWith('/login') &&
        localStorage.getItem('authToken')
      ) {
        localStorage.removeItem('authToken');
        window.dispatchEvent(new Event(AUTH_EXPIRED_EVENT));
      }
    }

    return Promise.reject(error);
  },
);

export const getApiErrorMessage = (error: unknown, fallback: string): string => {
  if (!axios.isAxiosError(error)) return fallback;

  const responseData: unknown = error.response?.data;
  if (typeof responseData !== 'object' || responseData === null || !('detail' in responseData)) {
    return fallback;
  }

  const detail = responseData.detail;
  if (typeof detail === 'string') return detail;

  if (Array.isArray(detail)) {
    const messages = detail.map((item) => {
      if (typeof item !== 'object' || item === null || !('msg' in item)) return null;
      const message = item.msg;
      if (typeof message !== 'string') return null;
      const location = 'loc' in item && Array.isArray(item.loc)
        ? item.loc.filter((part: unknown): part is string | number => typeof part === 'string' || typeof part === 'number')
        : [];
      return location.length > 0 ? `${location.join('.')}: ${message}` : message;
    }).filter((message): message is string => message !== null);

    if (messages.length > 0) return messages.join('; ');
  }

  return fallback;
};

export default api;
