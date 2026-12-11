/**
 * One-shot script: creates or upserts a single admin account.
 * Run with:  npm run create-admin
 *
 * Accounts no longer use passwords — sign-in happens with an email OTP — so
 * only an email is required. Credentials are read from environment variables:
 *
 *   Windows PowerShell:
 *     $env:ADMIN_EMAIL="admin@example.com"; $env:ADMIN_NAME="Admin"
 *     npm run create-admin
 *
 *   Unix/macOS:
 *     ADMIN_EMAIL=admin@example.com ADMIN_NAME=Admin npm run create-admin
 *
 * If the email already exists its role is promoted to 'admin'.
 * If it does not exist a new account is created.
 */
import 'dotenv/config';
import mongoose from 'mongoose';
import connectDB from './config/db.js';
import User from './models/User.js';

const email = process.env.ADMIN_EMAIL?.toLowerCase().trim();
const name = process.env.ADMIN_NAME || 'Admin';

if (!email) {
  console.error('ERROR: ADMIN_EMAIL environment variable is required.');
  process.exit(1);
}

await connectDB();

const existing = await User.findOne({ email });
if (existing) {
  if (existing.role === 'admin') {
    console.log(`"${email}" is already an admin. Nothing changed.`);
  } else {
    existing.role = 'admin';
    await existing.save();
    console.log(`"${email}" promoted to admin.`);
  }
} else {
  await User.create({ name, email, role: 'admin' });
  console.log(`Admin account created: ${email} (login with an email OTP)`);
}

await mongoose.disconnect();
