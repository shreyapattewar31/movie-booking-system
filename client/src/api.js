import axios from 'axios';

// Auto-detect API base URL based on current domain
const getApiBaseUrl = () => {
  const hostname = window.location.hostname;
  
  // Local development
  if (hostname === 'localhost' || hostname === '127.0.0.1') {
    console.log('[ENV] Local mode detected, API: http://localhost:5000/api');
    return 'http://localhost:5000/api';
  }
  
  // Production: Render.com backend
  console.log('[ENV] Production mode detected, API: https://movie-booking-system-p38f.onrender.com/api');
  return 'https://movie-booking-system-p38f.onrender.com/api';
};

// Create axios instance with auto-detected API URL
const api = axios.create({
  baseURL: getApiBaseUrl(),
  timeout: 30000, // 30 second timeout for cold-start servers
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
  return config;
});

// Response interceptor - handle auth errors & timeouts
api.interceptors.response.use(
  (res) => res,
  (err) => {
    // Handle 401 Unauthorized - redirect to login
    if (err.response?.status === 401 && localStorage.getItem('token')) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    
    // Handle timeout errors with better message
    if (err.code === 'ECONNABORTED') {
      err.message = 'Request timeout. Server may be starting up. Please try again.';
    }
    
    // Handle 503 Service Unavailable (Render cold start)
    if (err.response?.status === 503) {
      err.message = 'Server is waking up. Please try again in a few seconds.';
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