import { Router } from 'express';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import rateLimit from 'express-rate-limit';
import User from '../models/User.js';
import Otp from '../models/Otp.js';
import { sendOtpEmail } from '../utils/sendOtpEmail.js';
import { sendOtpSms } from '../utils/sms.js';
import { sendOtpWhatsApp } from '../utils/whatsapp.js';
import { protect } from '../middleware/auth.js';
import { asyncHandler } from '../middleware/error.js';
import {
  isValidMobile,
  isValidPincode,
  normalizeMobile,
  citiesForState,
  STATE_NAMES,
} from '../data/indiaLocations.js';

const router = Router();

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 40,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (_req, res) =>
    res.status(429).json({ message: 'Too many attempts. Please try again in 15 minutes.' }),
});

const OTP_TTL_MINUTES = 10;
const OTP_MAX_ATTEMPTS = 5;
const OTP_RESEND_COOLDOWN_MS = 45 * 1000;

const signToken = (user) =>
  jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });

const publicUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  mobile: user.mobile || null,
  state: user.state || '',
  city: user.city || '',
  pincode: user.pincode || '',
  role: user.role,
});

const hashOtp = (code) =>
  crypto.createHmac('sha256', process.env.JWT_SECRET || 'otp-secret').update(String(code)).digest('hex');

const isEmailIdentifier = (value) => /\S+@\S+\.\S+/.test(value);

const maskEmail = (email) => {
  const [local, domain] = email.split('@');
  const head = local.slice(0, Math.min(2, local.length));
  return `${head}${'*'.repeat(Math.max(1, local.length - head.length))}@${domain}`;
};

const normalizeIdentifier = (raw) => {
  const value = String(raw ?? '').trim();
  if (!value) return { error: 'Email or mobile number is required.' };
  if (isEmailIdentifier(value)) {
    return { email: value.toLowerCase(), identifier: value.toLowerCase() };
  }
  const mobile = normalizeMobile(value);
  if (!isValidMobile(mobile)) {
    return { error: 'Enter a valid email address or 10-digit mobile number.' };
  }
  return { mobile, identifier: mobile };
};

const issueOtp = async ({ email, identifier, purpose, payload }) => {
  const recent = await Otp.findOne({ email, purpose }).sort({ createdAt: -1 });
  if (recent && Date.now() - recent.createdAt.getTime() < OTP_RESEND_COOLDOWN_MS) {
    const wait = Math.ceil((OTP_RESEND_COOLDOWN_MS - (Date.now() - recent.createdAt.getTime())) / 1000);
    return { error: `Please wait ${wait}s before requesting a new code.`, status: 429 };
  }

  const code = String(crypto.randomInt(100000, 1000000));
  await Otp.create({
    email,
    identifier,
    purpose,
    codeHash: hashOtp(code),
    payload,
    expiresAt: new Date(Date.now() + OTP_TTL_MINUTES * 60 * 1000),
  });
  return { code };
};

// POST /api/auth/otp/request — send a one-time code to the account's email.
// purpose 'register' takes { name, email, mobile, state?, city?, pincode? };
// purpose 'login' takes { identifier } where identifier is an email or mobile.
router.post(
  '/otp/request',
  authLimiter,
  asyncHandler(async (req, res) => {
    const purpose = req.body.purpose === 'register' ? 'register' : 'login';

    let email;
    let identifier;
    let mobile = null;
    const payload = {};

    if (purpose === 'register') {
      const name = String(req.body.name ?? '').trim();
      email = String(req.body.email ?? '').trim().toLowerCase();
      mobile = normalizeMobile(req.body.mobile);
      const state = String(req.body.state ?? '').trim();
      const city = String(req.body.city ?? '').trim();
      const pincode = String(req.body.pincode ?? '').trim();

      if (!name || !isEmailIdentifier(email) || !isValidMobile(mobile)) {
        return res.status(400).json({ message: 'Name, valid email and 10-digit mobile number are required.' });
      }
      if (state && !STATE_NAMES.includes(state)) {
        return res.status(400).json({ message: 'Please choose a state from the list.' });
      }
      if (city && state && citiesForState(state).length && !citiesForState(state).includes(city)) {
        return res.status(400).json({ message: 'Please choose a city from the list for the selected state.' });
      }
      if (pincode && !isValidPincode(pincode)) {
        return res.status(400).json({ message: 'PIN code must be 6 digits.' });
      }

      const [byEmail, byMobile] = await Promise.all([
        User.findOne({ email }),
        User.findOne({ mobile }),
      ]);
      if (byEmail) {
        return res.status(409).json({ message: 'An account with this email already exists. Try logging in.' });
      }
      if (byMobile) {
        return res.status(409).json({ message: 'An account with this mobile number already exists. Try logging in.' });
      }

      identifier = email;
      Object.assign(payload, { name, mobile, state, city, pincode });
    } else {
      const parsed = normalizeIdentifier(req.body.identifier);
      if (parsed.error) return res.status(400).json({ message: parsed.error });

      const user = parsed.email
        ? await User.findOne({ email: parsed.email })
        : await User.findOne({ mobile: parsed.mobile });
      if (!user) {
        return res.status(404).json({ message: 'No account found with this email/mobile. Please register first.' });
      }
      email = user.email;
      identifier = parsed.identifier;
    }

    const { code, error, status } = await issueOtp({ email, identifier, purpose, payload });
    if (error) return res.status(status).json({ message: error });

    console.log(`[OTP] ${purpose} code for ${email}: ${code}`);

    // Determine the mobile number to use for SMS / WhatsApp delivery.
    // For register: mobile is in payload. For login: look up the user's mobile.
    const otpMobile =
      purpose === 'register'
        ? payload.mobile || null
        : (await User.findOne({ email }))?.mobile || null;

    // Fire all three channels concurrently; failures are logged but don't block.
    const [emailResult, smsResult, waResult] = await Promise.allSettled([
      sendOtpEmail({ to: email, code, purpose, name: payload.name }),
      otpMobile ? sendOtpSms(otpMobile, code, purpose) : Promise.resolve({ sent: false, reason: 'no mobile' }),
      otpMobile ? sendOtpWhatsApp(otpMobile, code, purpose) : Promise.resolve({ sent: false, reason: 'no mobile' }),
    ]);

    const emailSent = emailResult.status === 'fulfilled' && emailResult.value?.sent;
    const smsSent   = smsResult.status   === 'fulfilled' && smsResult.value?.sent;
    const waSent    = waResult.status    === 'fulfilled' && waResult.value?.sent;

    res.json({
      message: `${purpose === 'register' ? 'Registration' : 'Login'} code sent to ${maskEmail(email)}. It expires in ${OTP_TTL_MINUTES} minutes.`,
      sentTo: maskEmail(email),
      emailDelivered: emailSent,
      smsDelivered: smsSent,
      whatsappDelivered: waSent,
      ...(process.env.NODE_ENV !== 'production' ? { debugCode: code } : {}),
    });
  })
);

// POST /api/auth/otp/verify — check the code and complete register/login.
router.post(
  '/otp/verify',
  authLimiter,
  asyncHandler(async (req, res) => {
    const purpose = req.body.purpose === 'register' ? 'register' : 'login';
    const code = String(req.body.code ?? '').trim();
    const parsed = normalizeIdentifier(req.body.identifier);
    if (parsed.error) return res.status(400).json({ message: parsed.error });
    if (!/^\d{6}$/.test(code)) {
      return res.status(400).json({ message: 'OTP must be 6 digits.' });
    }

    const email = purpose === 'register' ? parsed.email : parsed.email || null;
    const otpQuery = email
      ? { email, purpose }
      : { identifier: parsed.identifier, purpose };
    const otp = await Otp.findOne(otpQuery).sort({ createdAt: -1 });
    if (!otp) {
      return res.status(400).json({ message: 'No OTP requested for these details. Please request a new code.' });
    }
    if (otp.expiresAt.getTime() < Date.now()) {
      return res.status(400).json({ message: 'This OTP has expired. Please request a new code.' });
    }
    if (otp.attempts >= OTP_MAX_ATTEMPTS) {
      return res.status(400).json({ message: 'Too many wrong attempts. Please request a new code.' });
    }

    if (otp.codeHash !== hashOtp(code)) {
      otp.attempts += 1;
      await otp.save();
      const left = OTP_MAX_ATTEMPTS - otp.attempts;
      return res.status(400).json({ message: `Incorrect OTP. ${left} attempt(s) left.` });
    }

    let user;
    if (purpose === 'register') {
      const { name, mobile, state = '', city = '', pincode = '' } = otp.payload || {};
      const clash = await User.findOne({ $or: [{ email: otp.email }, ...(mobile ? [{ mobile }] : [])] });
      if (clash) {
        await otp.deleteOne();
        return res.status(409).json({ message: 'An account with these details already exists. Try logging in.' });
      }
      user = await User.create({
        name: name || 'User',
        email: otp.email,
        mobile,
        state,
        city,
        pincode,
        role: 'user',
        lastLoginAt: new Date(),
      });
    } else {
      user = await User.findOne(
        isEmailIdentifier(otp.identifier) ? { email: otp.identifier } : { mobile: otp.identifier }
      );
      if (!user) {
        await otp.deleteOne();
        return res.status(404).json({ message: 'Account no longer exists.' });
      }
      user.lastLoginAt = new Date();
      await user.save();
    }

    await otp.deleteOne();
    res.status(purpose === 'register' ? 201 : 200).json({ token: signToken(user), user: publicUser(user) });
  })
);

// GET /api/auth/me
router.get(
  '/me',
  protect,
  asyncHandler(async (req, res) => {
    res.json({ user: publicUser(req.user) });
  })
);

export default router;
