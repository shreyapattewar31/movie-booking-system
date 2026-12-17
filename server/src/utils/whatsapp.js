/**
 * WhatsApp delivery — Twilio WhatsApp API
 *
 * Set in server/.env:
 *   TWILIO_ACCOUNT_SID           — Your Twilio Account SID
 *   TWILIO_AUTH_TOKEN            — Your Twilio Auth Token
 *   TWILIO_WHATSAPP_FROM         — Your Twilio WhatsApp sender (whatsapp:+17372508034)
 *   TWILIO_WHATSAPP_CONTENT_SID  — Your Twilio content template SID (optional)
 *
 * When keys are absent, every call returns { sent: false, reason: … }.
 *
 * Twilio WhatsApp API: https://www.twilio.com/docs/whatsapp/api
 */

import twilio from 'twilio';

let twilioClient = null;

/**
 * Get or initialize Twilio client
 */
const getTwilioClient = () => {
  if (twilioClient) return twilioClient;
  
  const accountSid = process.env.TWILIO_ACCOUNT_SID?.trim();
  const authToken = process.env.TWILIO_AUTH_TOKEN?.trim();
  
  if (!accountSid || !authToken) {
    return null;
  }
  
  twilioClient = twilio(accountSid, authToken);
  return twilioClient;
};

/**
 * Normalize phone number to E.164 format for WhatsApp
 * Handles 10-digit Indian numbers by prefixing +91
 * @param {string} mobile Phone number (10-digit or E.164)
 * @returns {string} WhatsApp format: whatsapp:+<E.164>
 */
const normalizePhoneForWhatsApp = (mobile) => {
  if (!mobile) return null;
  
  // Remove all non-digits
  const digits = String(mobile).replace(/\D/g, '');
  
  // Convert to E.164
  let e164;
  if (digits.length === 10) {
    // Indian 10-digit number
    e164 = `91${digits}`;
  } else if (digits.length === 12 && digits.startsWith('91')) {
    // Already has +91 prefix as 91XXXXXXXXXX
    e164 = digits;
  } else if (digits.length === 11 && digits.startsWith('1')) {
    // US number (1XXXXXXXXXX)
    e164 = digits;
  } else if (digits.length > 10) {
    // Assume it's already E.164 without +
    e164 = digits;
  } else {
    // Invalid format
    return null;
  }
  
  return `whatsapp:+${e164}`;
};

/**
 * Send a WhatsApp text message via Twilio
 * @param {string} mobile   Recipient mobile — 10-digit Indian number or full E.164
 * @param {string} message  Plain-text message body
 */
export const sendWhatsApp = async (mobile, message) => {
  const client = getTwilioClient();
  if (!client) {
    const reason = 'Twilio WhatsApp not configured (TWILIO_ACCOUNT_SID or TWILIO_AUTH_TOKEN missing)';
    console.warn(`[Twilio] ${reason}`);
    return { sent: false, reason };
  }
  
  const from = process.env.TWILIO_WHATSAPP_FROM?.trim();
  if (!from) {
    const reason = 'Twilio WhatsApp not configured (TWILIO_WHATSAPP_FROM missing)';
    console.warn(`[Twilio] ${reason}`);
    return { sent: false, reason };
  }
  
  const to = normalizePhoneForWhatsApp(mobile);
  if (!to) {
    const reason = `Invalid phone number format: ${mobile}`;
    console.error(`[Twilio] ${reason}`);
    return { sent: false, reason };
  }
  
  console.log(`[Twilio] Sending message via sendWhatsApp`);
  console.log(`[Twilio]   from: ${from}`);
  console.log(`[Twilio]   to: ${to}`);
  console.log(`[Twilio]   body: ${message.substring(0, 60)}...`);
  
  try {
    const result = await client.messages.create({
      from,
      to,
      body: message,
    });
    
    console.log(`[Twilio] ✓ Message created! SID: ${result.sid}, Status: ${result.status}`);
    return { sent: true, messageId: result.sid };
  } catch (err) {
    console.error(`[Twilio] ✗ Error sending message: ${err.message}`);
    console.error(`[Twilio]   Code: ${err.code}`);
    console.error(`[Twilio]   Details: ${err.details}`);
    return { sent: false, reason: err.message };
  }
};

/**
 * Send a WhatsApp message using template (content SID)
 * @param {string} mobile     Recipient mobile
 * @param {object} variables  Template variables { 1: 'value1', 2: 'value2' }
 */
export const sendWhatsAppTemplate = async (mobile, variables = {}) => {
  const client = getTwilioClient();
  if (!client) {
    const reason = 'Twilio WhatsApp not configured (TWILIO_ACCOUNT_SID or TWILIO_AUTH_TOKEN missing)';
    console.warn(`[Twilio Template] ${reason}`);
    return { sent: false, reason };
  }
  
  const from = process.env.TWILIO_WHATSAPP_FROM?.trim();
  const contentSid = process.env.TWILIO_WHATSAPP_CONTENT_SID?.trim();
  
  if (!from) {
    const reason = 'Twilio WhatsApp not configured (TWILIO_WHATSAPP_FROM missing)';
    console.warn(`[Twilio Template] ${reason}`);
    return { sent: false, reason };
  }
  
  if (!contentSid) {
    const reason = 'Twilio WhatsApp not configured (TWILIO_WHATSAPP_CONTENT_SID missing)';
    console.warn(`[Twilio Template] ${reason}`);
    return { sent: false, reason };
  }
  
  const to = normalizePhoneForWhatsApp(mobile);
  if (!to) {
    const reason = `Invalid phone number format: ${mobile}`;
    console.error(`[Twilio Template] ${reason}`);
    return { sent: false, reason };
  }
  
  console.log(`[Twilio Template] Sending template message`);
  console.log(`[Twilio Template]   from: ${from}`);
  console.log(`[Twilio Template]   to: ${to}`);
  console.log(`[Twilio Template]   contentSid: ${contentSid}`);
  console.log(`[Twilio Template]   variables: ${JSON.stringify(variables)}`);
  
  try {
    const result = await client.messages.create({
      from,
      to,
      contentSid,
      contentVariables: JSON.stringify(variables),
    });
    
    console.log(`[Twilio Template] ✓ Message created! SID: ${result.sid}, Status: ${result.status}`);
    return { sent: true, messageId: result.sid };
  } catch (err) {
    console.error(`[Twilio Template] ✗ Error sending template: ${err.message}`);
    console.error(`[Twilio Template]   Code: ${err.code}`);
    console.error(`[Twilio Template]   Details: ${err.details}`);
    return { sent: false, reason: err.message };
  }
};

/**
 * Send a booking confirmation ticket message on WhatsApp.
 */
export const sendTicketWhatsApp = async (booking, pdfBuffer = null) => {
  const mobile = booking.user?.mobile;
  
  console.log(`[WhatsApp] Processing booking ${booking._id}`);
  console.log(`[WhatsApp] booking.user = ${booking.user ? booking.user._id : 'null'}`);
  console.log(`[WhatsApp] booking.user.mobile = ${mobile || 'null/undefined'}`);
  
  if (!mobile) {
    console.warn(`[WhatsApp] No mobile number on user record for booking ${booking._id}`);
    return { sent: false, reason: 'No mobile on user record' };
  }

  const siteName = process.env.SITE_NAME?.trim() || 'Movie Booking System';
  const userName = booking.user?.name || 'Guest';
  const movieTitle = booking.movieTitle || 'Movie';
  const showDate = booking.showDate || '';
  const showTime = booking.showTime || '';
  const theatreName = booking.theatreName || '';
  const city = booking.city || '';
  const seats = (booking.seats || []).join(', ');
  const ticketCode = booking.ticketCode || String(booking._id);
  const pb = booking.priceBreakdown || {};
  const addonItems = Array.isArray(pb.addons) ? pb.addons.filter((a) => a.qty > 0) : [];

  const snacksLine = addonItems.length
    ? `🍿 Snacks: ${addonItems.map((a) => `${a.qty}× ${a.name}`).join(', ')}\n`
    : '';

  const promoLine =
    pb.promoCode && pb.promoDiscount > 0
      ? `🏷️ Promo (${pb.promoCode}): -₹${pb.promoDiscount}\n`
      : '';

  const message =
    `🎬 *${siteName}* — Booking Confirmed!\n\n` +
    `Hi *${userName}*, your ticket is ready.\n\n` +
    `🎥 *${movieTitle}*\n` +
    `📅 ${showDate} at ${showTime}\n` +
    (theatreName ? `🏟️ ${city ? city + ' · ' : ''}${theatreName}\n` : '') +
    `💺 Seats: *${seats}*\n` +
    `🎫 Ticket Code: *${ticketCode}*\n` +
    snacksLine +
    promoLine +
    `💳 Amount Paid: *₹${booking.totalAmount}*\n\n` +
    `PDF ticket attached. Show this code or the QR at theatre entrance. Enjoy your movie! 🎉`;

  console.log(`[WhatsApp] Sending to mobile: ${mobile}`);
  
  // Try sending with content template first (Twilio free trial requirement)
  const contentSid = process.env.TWILIO_WHATSAPP_CONTENT_SID?.trim();
  
  if (contentSid) {
    console.log(`[WhatsApp] Using content template SID: ${contentSid}`);
    const templateResult = await sendWhatsAppTemplate(mobile, {
      1: userName,
      2: movieTitle,
      3: ticketCode,
      4: String(booking.totalAmount),
    });
    
    if (templateResult.sent) {
      console.log(`[WhatsApp] ✓ Template sent! SID: ${templateResult.messageId}`);
      return templateResult;
    }
    
    console.warn(`[WhatsApp] Template failed (${templateResult.reason}), falling back to custom body`);
  }
  
  // Fallback to custom message body (may fail in trial mode)
  console.log(`[WhatsApp] Sending custom body message`);
  const result = await sendWhatsApp(mobile, message);
  
  if (result.sent) {
    console.log(`[WhatsApp] ✓ Message sent! SID: ${result.messageId}`);
  } else {
    console.error(`[WhatsApp] ✗ Failed to send: ${result.reason}`);
  }
  
  return result;
};

/**
 * Send OTP via WhatsApp (optional fallback or primary).
 */
export const sendOtpWhatsApp = async (mobile, code, purpose = 'login') => {
  const siteName = process.env.SITE_NAME?.trim() || 'Movie Booking';
  const action = purpose === 'register' ? 'complete your registration' : 'log in';
  const message =
    `🔐 *${siteName}* — Your OTP\n\n` +
    `Your one-time code to *${action}* is:\n\n` +
    `*${code}*\n\n` +
    `Valid for 10 minutes. Do not share this code with anyone.`;

  const result = await sendWhatsApp(mobile, message);
  if (!result.sent) {
    console.warn(`[OtpWhatsApp] Failed to send to ${mobile}: ${result.reason}`);
  }
  return result;
};

/**
 * Send a cancellation notice via WhatsApp.
 */
export const sendCancellationWhatsApp = async (booking) => {
  const mobile = booking.user?.mobile;
  if (!mobile) return { sent: false, reason: 'No mobile on user record' };

  const siteName = process.env.SITE_NAME?.trim() || 'Movie Booking System';
  const userName = booking.user?.name || 'Guest';
  const movieTitle = booking.movieTitle || booking.show?.movie?.title || 'Movie';
  const refundAmount = booking.refund?.amount || 0;
  const refundPolicy = booking.refund?.policy;
  const refundLine =
    refundAmount > 0
      ? `💰 Refund: *₹${refundAmount}* (${refundPolicy === 'full' ? 'Full refund' : '50% refund'}) — credited within 5–7 working days.\n`
      : `ℹ️ No refund applicable.\n`;

  const message =
    `❌ *${siteName}* — Booking Cancelled\n\n` +
    `Hi *${userName}*, your booking has been cancelled.\n\n` +
    `🎥 *${movieTitle}*\n` +
    `🎫 Code: *${booking.ticketCode || '-'}*\n` +
    `💺 Seats released: ${(booking.seats || []).join(', ')}\n` +
    refundLine +
    `\nFor help, contact support.`;

  const result = await sendWhatsApp(mobile, message);
  if (!result.sent) {
    console.warn(`[CancelWhatsApp] Failed to send to ${mobile}: ${result.reason}`);
  }
  return result;
};
