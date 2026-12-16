import axios from 'axios';
import ENV_CONFIG, { logEnvironmentInfo } from '../config/env.js';

// Log environment info once on app load
logEnvironmentInfo();

// Create axios instance with auto-detected API URL
const api = axios.create({
  baseURL: ENV_CONFIG.API_BASE_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor - add auth token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  
  // Log API calls in debug mode
  if (ENV_CONFIG.FEATURES.LOG_API_CALLS) {
    console.log(`[API] ${config.method.toUpperCase()} ${config.url}`);
  }
  
  return config;
});

// Response interceptor - handle auth errors
api.interceptors.response.use(
  (res) => {
    if (ENV_CONFIG.FEATURES.LOG_API_CALLS) {
      console.log(`[API] Response: ${res.status} ${res.config.url}`);
    }
    return res;
  },
  (err) => {
    // Handle 401 Unauthorized - redirect to login
    if (err.response?.status === 401 && localStorage.getItem('token')) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    
    // Log errors in debug mode
    if (ENV_CONFIG.FEATURES.LOG_API_CALLS) {
      console.error(`[API Error] ${err.config?.method?.toUpperCase()} ${err.config?.url}`, err.message);
    }
    
    return Promise.reject(err);
  }
);

/**
 * Extract error message from API response
 */
export const apiError = (err) => {
  if (err.response?.data?.message) {
    return err.response.data.message;
  }
  if (err.message) {
    return err.message;
  }
  return 'Something went wrong. Please try again.';
};

export default api;