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
import { notFound, errorHandler } from './middleware/error.js';

const app = express();

// Render's load balancer forwards every request (adds X-Forwarded-For). Trust
// exactly one proxy hop so express-rate-limit sees real client IPs instead of
// throwing ERR_ERL_UNEXPECTED_X_FORWARDED_FOR.
app.set('trust proxy', 1);

app.use(helmet());
app.use(cors({
  origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173',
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

app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

// One-line SMTP diagnostic so misconfigured env values are visible in the logs.
const smtpHost = process.env.SMTP_HOST?.trim();
const smtpPort = Number(process.env.SMTP_PORT) || 587;
console.log(
  smtpHost
    ? `[SMTP] ${smtpHost}:${smtpPort} (secure=${smtpPort === 465}, auth=${process.env.SMTP_USER && process.env.SMTP_PASS ? 'on' : 'off'})`
    : '[SMTP] not configured — ticket emails will be skipped'
);

connectDB().then(() => {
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
});