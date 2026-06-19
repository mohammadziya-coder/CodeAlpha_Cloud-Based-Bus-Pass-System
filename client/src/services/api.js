// ============================================
// API Service — Axios Instance
// ============================================

import axios from 'axios';
import toast from 'react-hot-toast';

// Create axios instance with defaults
const api = axios.create({
  baseURL: '/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// ──────────────────────────────────────
// Request Interceptor: Attach JWT token
// ──────────────────────────────────────
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// ──────────────────────────────────────
// Response Interceptor: Handle errors globally
// ──────────────────────────────────────
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const message = error.response?.data?.message || 'Something went wrong';

    // Handle token expiry
    if (error.response?.status === 401) {
      // Only clear and redirect if the request had a token (not login/register)
      const token = localStorage.getItem('token');
      if (token && !error.config.url.includes('/auth/')) {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        toast.error('Session expired. Please login again.');
        window.location.href = '/login';
      }
    }

    return Promise.reject(error);
  }
);

export default api;
