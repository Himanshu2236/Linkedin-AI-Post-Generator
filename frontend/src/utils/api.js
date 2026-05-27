import axios from 'axios';

const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:5000/api',
  headers: { 'Content-Type': 'application/json' }
});

api.interceptors.request.use(config => {
  const token = localStorage.getItem('token');

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  // Debug — log every request
  console.log(`API Request: ${config.method?.toUpperCase()} ${config.url}`);
  console.log('Token exists:', !!token);
  console.log('Token value:', token ? token.substring(0, 20) + '...' : 'MISSING');

  return config;
});

api.interceptors.response.use(
  res => res,
  err => {
    const status = err.response?.status;
    const url    = err.config?.url || '';

    console.error(`API Error: ${status} on ${url}`);
    console.error('Error data:', err.response?.data);

    // ONLY redirect to login if /auth/me fails
    // Never redirect on publish or other errors
    if (status === 401 && url.includes('/auth/me')) {
      console.log('Auth/me failed — redirecting to login');
      localStorage.removeItem('token');
      window.location.href = '/login';
    }

    return Promise.reject(err);
  }
);

export default api;