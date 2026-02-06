/**
 * Centralized API Configuration
 *
 * Single source of truth for all backend communication.
 * All API calls in the application MUST go through this client.
 *
 * Usage:
 *   import { apiClient } from '@/config/api';
 *   const res = await apiClient.get('/projects');
 */

import axios from 'axios';

export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'https://your-backend-url.com/api';

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 30000,
});

/**
 * Request interceptor — attach auth token to every outgoing request.
 * When backend auth is implemented, read the token from your auth store.
 */
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('auth_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error),
);

/**
 * Response interceptor — centralised error handling.
 * Redirect to login on 401, show toast on 500, etc.
 */
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response) {
      const { status } = error.response;

      if (status === 401) {
        // Token expired or invalid — clear auth state
        localStorage.removeItem('auth_token');
        localStorage.removeItem('levohub_user');
        // Optionally redirect: window.location.href = '/login';
      }

      console.error(`[API] ${status} error:`, error.response.data);
    } else if (error.request) {
      console.error('[API] No response received:', error.message);
    } else {
      console.error('[API] Request setup error:', error.message);
    }

    return Promise.reject(error);
  },
);
