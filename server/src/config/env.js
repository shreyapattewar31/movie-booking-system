/**
 * Environment Configuration
 * Auto-detects local vs production and provides unified config
 * Works seamlessly for both local development and live deployment
 */

export const isDevelopment = process.env.NODE_ENV !== 'production';
export const isProduction = process.env.NODE_ENV === 'production';

// Determine if running locally (localhost) vs production (Render, Vercel, etc.)
export const isLocal = 
  process.env.NODE_ENV !== 'production' || 
  process.env.MONGODB_URI?.includes('localhost') ||
  process.env.PORT === '5000';

// API Configuration
export const API_CONFIG = {
  // Server
  PORT: process.env.PORT || 5000,
  NODE_ENV: process.env.NODE_ENV || 'development',
  
  // Database
  MONGODB_URI: process.env.MONGODB_URI || 'mongodb://localhost:27017/cinebook',
  
  // JWT
  JWT_SECRET: process.env.JWT_SECRET || 'dev_secret_do_not_use_in_production',
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || '7d',
  
  // CORS & Origins
  CLIENT_ORIGIN: process.env.CLIENT_ORIGIN || 'http://localhost:5173',
  IS_LOCALHOST: isLocal,
  
  // Site
  SITE_NAME: process.env.SITE_NAME || 'CineBook',
  
  // Email
  SMTP_HOST: process.env.SMTP_HOST,
  SMTP_PORT: parseInt(process.env.SMTP_PORT || '587'),
  SMTP_USER: process.env.SMTP_USER,
  SMTP_PASS: process.env.SMTP_PASS,
  MAIL_FROM: process.env.MAIL_FROM || 'noreply@cinebook.com',
  
  // Payments - Razorpay (TEST mode for development, can be switched to LIVE)
  RAZORPAY_KEY_ID: process.env.RAZORPAY_KEY_ID,
  RAZORPAY_KEY_SECRET: process.env.RAZORPAY_KEY_SECRET,
  RAZORPAY_MODE: process.env.RAZORPAY_MODE || 'TEST', // TEST or LIVE
  
  // SMS
  FAST2SMS_API_KEY: process.env.FAST2SMS_API_KEY,
  
  // WhatsApp
  JALDI_WHATSAPP_API_KEY: process.env.JALDI_WHATSAPP_API_KEY,
  JALDI_WHATSAPP_PHONE: process.env.JALDI_WHATSAPP_PHONE,
  JALDI_WHATSAPP_API_URL: process.env.JALDI_WHATSAPP_API_URL,
};

// Log environment info on startup
export const logEnvironmentInfo = () => {
  console.log('\n=== Environment Configuration ===');
  console.log(`Environment: ${isProduction ? 'PRODUCTION' : 'DEVELOPMENT'}`);
  console.log(`Running locally: ${isLocal ? 'YES' : 'NO'}`);
  console.log(`Port: ${API_CONFIG.PORT}`);
  console.log(`Database: ${API_CONFIG.MONGODB_URI.replace(/\/\/.*:.*@/, '//***:***@')}`);
  console.log(`Client Origin: ${API_CONFIG.CLIENT_ORIGIN}`);
  console.log(`Razorpay Mode: ${API_CONFIG.RAZORPAY_MODE}`);
  console.log('==================================\n');
};

export default API_CONFIG;
