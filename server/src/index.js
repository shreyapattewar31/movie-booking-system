import 'dotenv/config';

const PLACEHOLDER_SECRET = 'change_this_to_a_long_random_secret';
if (!process.env.JWT_SECRET || process.env.JWT_SECRET === PLACEHOLDER_SECRET) {
  console.error(
    'FATAL: JWT_SECRET is not set or is still the placeholder value. ' +
    'Set a strong random secret in your .env file before starting the server.'
  );
  process.exit(1);
}

import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import mongoSanitize from 'express-mongo-sanitize';
import connectDB from './config/db.js';
import authRoutes from './routes/auth.js';
import movieRoutes from './routes/movies.js';
import showRoutes from './routes/shows.js';
import bookingRoutes from './routes/bookings.js';
import userRoutes from './routes/users.js';
import adminRoutes from './routes/admin.js';
import theatreRoutes from './routes/theatres.js';
import comboRoutes from './routes/combos.js';
import promoRoutes from './routes/promos.js';
import locationRoutes from './routes/locations.js';
import blogRoutes from './routes/blogs.js';
import paymentRoutes from './routes/payments.js';
import seoRoutes from './routes/seo.js';
import reviewRoutes from './routes/reviews.js';
import wishlistRoutes from './routes/wishlist.js';
import couponRoutes from './routes/coupons.js';
import peopleRoutes from './routes/people.js';
import exploreRoutes from './routes/explore.js';
import { notFound, errorHandler } from './middleware/error.js';
import { emailTransportLabel } from './utils/mailer.js';
import { ensurePromos } from './utils/ensurePromos.js';

const app = express();

// Render's load balancer forwards every request (adds X-Forwarded-For). Trust
// exactly one proxy hop so express-rate-limit sees real client IPs instead of
// throwing ERR_ERL_UNEXPECTED_X_FORWARDED_FOR.
app.set('trust proxy', 1);

// Determine environment
const isDevelopment = process.env.NODE_ENV !== 'production' && 
                      (process.env.PORT === '5000' || 
                       process.env.MONGODB_URI?.includes('localhost'));

// CORS configuration: Auto-detect environment
const allowedOrigins = isDevelopment 
  ? [
      'http://localhost:5173',
      'http://localhost:5174',
      'http://127.0.0.1:5173',
      'http://127.0.0.1:5174',
      (process.env.CLIENT_ORIGIN || '').split(',').map(o => o.trim()).filter(Boolean)
    ].flat()
  : (process.env.CLIENT_ORIGIN || 'https://cine-movie-booking-system.vercel.app')
      .split(',')
      .map((o) => o.trim().replace(/\/+$/, ''))
      .filter(Boolean);

app.use(helmet());
app.use(cors({
  origin: (origin, cb) => {
    // Allow requests without origin (like from curl, mobile apps, same-origin)
    if (!origin) return cb(null, true);
    
    const clean = origin.replace(/\/+$/, '');
    
    // Allow all localhost variants in development
    if (isDevelopment && clean.includes('localhost')) return cb(null, true);
    if (isDevelopment && clean.includes('127.0.0.1')) return cb(null, true);
    
    // Allow configured origins
    if (allowedOrigins.includes(clean)) return cb(null, true);
    
    // Allow wildcard if configured
    if (allowedOrigins.includes('*')) return cb(null, true);
    
    // Block in production, allow in development as fallback
    if (!isDevelopment) return cb(new Error('CORS blocked'));
    return cb(null, true);
  },
  credentials: true,
}));
app.use(express.json());
app.use(mongoSanitize());

app.get('/api/health', (req, res) => res.json({ status: 'ok' }));
app.use('/api/auth', authRoutes);
app.use('/api/movies', movieRoutes);
app.use('/api/shows', showRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/users', userRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/theatres', theatreRoutes);
app.use('/api/combos', comboRoutes);
app.use('/api/promos', promoRoutes);
app.use('/api/locations', locationRoutes);
app.use('/api/blogs', blogRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/seo', seoRoutes);
app.use('/api/reviews', reviewRoutes);
app.use('/api/wishlist', wishlistRoutes);
app.use('/api/coupons', couponRoutes);
app.use('/api/people', peopleRoutes);
app.use('/api/explore', exploreRoutes);

app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

// One-line email diagnostic so misconfigured env values are visible in the logs.
// Resend (HTTPS) is preferred; SMTP is only reachable outside Render's free tier.
console.log(`[Email] transport: ${emailTransportLabel()}`);

connectDB().then(() => {
  // Auto-seed promo codes if none exist (useful for first deployment)
  ensurePromos().then(() => {
    const server = app.listen(PORT, () => console.log(`API running on http://localhost:${PORT}`));
    server.on('error', (err) => {
      if (err.code === 'EADDRINUSE') {
        console.error(
          `Port ${PORT} is already in use — another copy of this server is still running.\n` +
          `Windows: netstat -ano | findstr :${PORT}   then   taskkill /PID <pid> /F\n` +
          `Or set a different PORT in server/.env.`
        );
        process.exit(1);
      }
      throw err;
    });
  }).catch((err) => {
    console.error('Fatal error during startup:', err);
    process.exit(1);
  });
});