import axios from 'axios';

const api = axios.create({
  baseURL: '/api', // Vite proxy will forward to http://localhost:8000
});

// Add JWT token if present
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('authToken');
  if (token) {
    config.headers = config.headers || {};
    config.headers['Authorization'] = `Bearer ${token}`;
  }
  return config;
});

export default api;
