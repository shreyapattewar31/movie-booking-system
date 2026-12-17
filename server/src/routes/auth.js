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
const OTP_RESEND_COOLDOWN_MS = process.env.NODE_ENV === 'production' ? 45 * 1000 : 5 * 1000;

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
  const otpDoc = await Otp.create({
    email,
    identifier,
    purpose,
    codeHash: hashOtp(code),
    payload,
    expiresAt: new Date(Date.now() + OTP_TTL_MINUTES * 60 * 1000),
  });
  return { code, otpId: otpDoc._id };
};

// POST /api/auth/otp/request — send a one-time code to the account's email or mobile.
// purpose 'register' takes { name, email, mobile, state?, city?, pincode?, otpMethod? };
// purpose 'login' takes { identifier, otpMethod? } where identifier is an email or mobile.
// otpMethod: 'email' | 'sms' | 'both' (default: 'both')
router.post(
  '/otp/request',
  authLimiter,
  asyncHandler(async (req, res) => {
    const purpose = req.body.purpose === 'register' ? 'register' : 'login';
    const otpMethod = (req.body.otpMethod || 'email').toLowerCase(); // 'email', 'sms', or 'both'

    if (!['email', 'sms', 'both'].includes(otpMethod)) {
      return res.status(400).json({ message: "otpMethod must be 'email', 'sms', or 'both'." });
    }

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
      mobile = user.mobile;
    }

    const { code, otpId, error, status } = await issueOtp({ email, identifier, purpose, payload });
    if (error) return res.status(status).json({ message: error });

    console.log(`[OTP] ${purpose} code for ${email}: ${code}`);

    // Determine the mobile number to use for SMS / WhatsApp delivery.
    const otpMobile =
      purpose === 'register'
        ? payload.mobile || null
        : mobile || null;

    // Send based on otpMethod preference
    const sendPromises = [];

    if (otpMethod === 'email' || otpMethod === 'both') {
      sendPromises.push(
        sendOtpEmail({ to: email, code, purpose, name: payload.name || undefined })
      );
    } else {
      sendPromises.push(Promise.resolve({ sent: false, reason: 'not requested' }));
    }

    if ((otpMethod === 'sms' || otpMethod === 'both') && otpMobile) {
      sendPromises.push(sendOtpSms(otpMobile, code, purpose));
    } else {
      sendPromises.push(Promise.resolve({ sent: false, reason: otpMobile ? 'not requested' : 'no mobile' }));
    }

    if ((otpMethod === 'sms' || otpMethod === 'both') && otpMobile) {
      sendPromises.push(sendOtpWhatsApp(otpMobile, code, purpose));
    } else {
      sendPromises.push(Promise.resolve({ sent: false, reason: otpMobile ? 'not requested' : 'no mobile' }));
    }

    const [emailResult, smsResult, waResult] = await Promise.allSettled(sendPromises);

    const emailSent = emailResult.status === 'fulfilled' && emailResult.value?.sent;
    const smsSent   = smsResult.status   === 'fulfilled' && smsResult.value?.sent;
    const waSent    = waResult.status    === 'fulfilled' && waResult.value?.sent;

    // Build response message
    let sentToMsg = '';
    if (emailSent) sentToMsg += maskEmail(email);
    if (smsSent && sentToMsg) sentToMsg += ' and SMS';
    else if (smsSent) sentToMsg += `${otpMobile.slice(-4)}` + ' (SMS)';

    // Allow registration to proceed if at least email was sent, or if SMS was requested but failed with specific reasons
    // This allows users to continue even if SMS service has issues (unpaid account, etc.)
    const canProceed = emailSent || (otpMethod === 'sms' && otpMobile);
    
    if (!canProceed || (!emailSent && otpMethod === 'email')) {
      if (otpId) await Otp.deleteOne({ _id: otpId }).catch(() => {});
      return res.status(500).json({
        message: 'Failed to send OTP. Please try again or use a different method.',
        emailDelivered: emailSent,
        smsDelivered: smsSent,
        whatsappDelivered: false,
      });
    }

    // Build detailed error message if SMS was requested but failed
    let warningMsg = '';
    if (otpMethod === 'sms' && !smsSent && emailSent) {
      const smsError = smsResult.status === 'fulfilled' ? smsResult.value?.reason : 'Unknown error';
      warningMsg = `\n⚠️ SMS delivery failed (${smsError}). OTP sent to email instead.`;
    }

    res.json({
      message: `${purpose === 'register' ? 'Registration' : 'Login'} code sent to ${sentToMsg}. It expires in ${OTP_TTL_MINUTES} minutes.${warningMsg}`,
      sentTo: sentToMsg,
      emailDelivered: emailSent,
      smsDelivered: smsSent,
      whatsappDelivered: waSent,
      otpMethod,
      fallbackToEmail: !smsSent && emailSent && otpMethod === 'sms',
      smsError: !smsSent && otpMethod === 'sms' ? (smsResult.status === 'fulfilled' ? smsResult.value?.reason : 'Network error') : null,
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
