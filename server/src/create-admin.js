/**
 * One-shot script: creates or upserts a single admin account.
 * Run with:  npm run create-admin
 *
 * Credentials are read from environment variables so they never appear in
 * shell history. Set them before running:
 *
 *   Windows PowerShell:
 *     $env:ADMIN_EMAIL="admin@example.com"; $env:ADMIN_PASSWORD="StrongPass1!"; $env:ADMIN_NAME="Admin"
 *     npm run create-admin
 *
 *   Unix/macOS:
 *     ADMIN_EMAIL=admin@example.com ADMIN_PASSWORD=StrongPass1! ADMIN_NAME=Admin npm run create-admin
 *
 * If the email already exists its role is promoted to 'admin' (password unchanged).
 * If it does not exist a new account is created.
 */
import 'dotenv/config';
import mongoose from 'mongoose';
import connectDB from './config/db.js';
import User from './models/User.js';

const email = process.env.ADMIN_EMAIL?.toLowerCase().trim();
const password = process.env.ADMIN_PASSWORD;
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
  if (!password || password.length < 6) {
    console.error('ERROR: ADMIN_PASSWORD must be at least 6 characters when creating a new account.');
    await mongoose.disconnect();
    process.exit(1);
  }
  await User.create({ name, email, password, role: 'admin' });
  console.log(`Admin account created: ${email}`);
}

await mongoose.disconnect();
