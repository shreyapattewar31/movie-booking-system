/**
 * Client-side Environment Configuration
 * Auto-detects local vs production based on current domain
 * No manual changes needed between local and live testing
 */

/**
 * Determine current environment
 * @returns {string} 'local' or 'production'
 */
export const getEnvironment = () => {
  const hostname = window.location.hostname;
  
  // Local development
  if (hostname === 'localhost' || hostname === '127.0.0.1') {
    return 'local';
  }
  
  // Production
  return 'production';
};

/**
 * Get the API base URL based on current domain
 * @returns {string} Full API base URL including /api path
 */
export const getApiBaseUrl = () => {
  const hostname = window.location.hostname;
  const protocol = window.location.protocol;
  
  // Local development - use localhost API
  if (hostname === 'localhost' || hostname === '127.0.0.1') {
    const localUrl = import.meta.env.VITE_API_BASE_URL_LOCAL || 'http://localhost:5000/api';
    console.log('[ENV] Local mode detected, API:', localUrl);
    return localUrl;
  }
  
  // Production - use production API (same domain or configured URL)
  const prodUrl = import.meta.env.VITE_API_BASE_URL_PROD || 
                  `${protocol}//${hostname}/api`;
  
  // For Vercel/hosted deployments, use the configured production URL
  if (window.location.hostname.includes('vercel.app') || 
      window.location.hostname.includes('herokuapp.com') ||
      window.location.hostname.includes('render.com')) {
    const configuredUrl = 'https://cine-movie-booking-system.vercel.app/api';
    console.log('[ENV] Production deployment detected, API:', configuredUrl);
    return configuredUrl;
  }
  
  console.log('[ENV] Production mode, API:', prodUrl);
  return prodUrl;
};

/**
 * Configuration object
 */
export const ENV_CONFIG = {
  // Current environment
  ENVIRONMENT: getEnvironment(),
  
  // API Configuration
  API_BASE_URL: getApiBaseUrl(),
  
  // Feature flags (can be used to enable/disable features per environment)
  FEATURES: {
    DEBUG_MODE: getEnvironment() === 'local',
    LOG_API_CALLS: getEnvironment() === 'local',
    MOCK_PAYMENTS: false, // Set to true for testing without Razorpay
  },
  
  // Razorpay
  RAZORPAY_KEY_ID: import.meta.env.VITE_RAZORPAY_KEY_ID || 'rzp_test_UApRG89MDTGHhS',
  
  // Site info
  SITE_NAME: 'CineBook',
  SITE_URL: window.location.origin,
};

/**
 * Log environment info (only in development)
 */
export const logEnvironmentInfo = () => {
  if (ENV_CONFIG.FEATURES.DEBUG_MODE) {
    console.log('\n=== Client Environment Configuration ===');
    console.log('Environment:', ENV_CONFIG.ENVIRONMENT);
    console.log('API Base URL:', ENV_CONFIG.API_BASE_URL);
    console.log('Site URL:', ENV_CONFIG.SITE_URL);
    console.log('Debug Mode:', ENV_CONFIG.FEATURES.DEBUG_MODE);
    console.log('==========================================\n');
  }
};

export default ENV_CONFIG;
