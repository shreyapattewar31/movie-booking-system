/**
 * SMS delivery utility — Fast2SMS (India).
 *
 * Set these in server/.env:
 *   FAST2SMS_API_KEY   — API key from fast2sms.com dashboard
 *   SMS_SENDER_ID      — optional DLT-approved sender ID (default: FSTSMS)
 *
 * When FAST2SMS_API_KEY is absent every call returns { sent: false, reason: … }
 * so the app degrades gracefully (OTP still goes by email).
 */

const FAST2SMS_URL = 'https://www.fast2sms.com/dev/bulkV2';

/**
 * Send a plain-text OTP SMS.
 * @param {string} mobile  10-digit Indian mobile number (no country code)
 * @param {string} message  Full message text, e.g. "Your OTP is 123456"
 */
export const sendSms = async (mobile, message) => {
  const apiKey = process.env.FAST2SMS_API_KEY?.trim();
  if (!apiKey) {
    return { sent: false, reason: 'SMS not configured (FAST2SMS_API_KEY missing)' };
  }

  // Sanitise: keep only digits, strip leading 91 if present, take last 10.
  const digits = String(mobile).replace(/\D/g, '');
  const number = digits.length === 12 && digits.startsWith('91') ? digits.slice(2) : digits.slice(-10);
  if (!/^[6-9]\d{9}$/.test(number)) {
    return { sent: false, reason: `Invalid mobile number: ${mobile}` };
  }

  try {
    const res = await fetch(FAST2SMS_URL, {
      method: 'POST',
      headers: {
        authorization: apiKey,
        'Content-Type': 'application/json',
        'cache-control': 'no-cache',
      },
      signal: AbortSignal.timeout(12000),
      body: JSON.stringify({
        route: 'q',            // Quick SMS route (transactional)
        message,
        language: 'english',
        flash: 0,
        numbers: number,
        ...(process.env.SMS_SENDER_ID?.trim()
          ? { sender_id: process.env.SMS_SENDER_ID.trim() }
          : {}),
      }),
    });

    const data = await res.json().catch(() => ({}));

    if (!res.ok || data?.return === false) {
      const reason = Array.isArray(data?.message)
        ? data.message.join('; ')
        : data?.message || `Fast2SMS error ${res.status}`;
      
      // Log specific error for debugging
      console.error(`[SMS Error for ${number}] Status: ${res.status}, Message: ${reason}`);
      
      return { sent: false, reason };
    }

    return { sent: true, requestId: data?.request_id };
  } catch (err) {
    console.error(`[SMS Network Error] ${err.message}`);
    return { sent: false, reason: err.message };
  }
};

/**
 * Send an OTP code via SMS.
 * @param {string} mobile  10-digit number
 * @param {string} code    6-digit OTP
 * @param {'register'|'login'} purpose
 */
export const sendOtpSms = async (mobile, code, purpose = 'login') => {
  const siteName = process.env.SITE_NAME?.trim() || 'Movie Booking';
  const action = purpose === 'register' ? 'complete your registration' : 'log in';
  const message = `${code} is your ${siteName} OTP to ${action}. Valid for 10 minutes. Do not share this code.`;
  const result = await sendSms(mobile, message);
  if (!result.sent) {
    console.warn(`[OtpSMS] Failed to send to ${mobile}: ${result.reason}`);
  }
  return result;
};

/**
 * Send a booking confirmation summary via SMS.
 */
export const sendTicketSms = async (booking) => {
  const mobile = booking.user?.mobile;
  if (!mobile) return { sent: false, reason: 'No mobile on user record' };

  const siteName = process.env.SITE_NAME?.trim() || 'Movie Booking';
  const movieTitle = booking.movieTitle || 'Movie';
  const showDate = booking.showDate || '';
  const showTime = booking.showTime || '';
  const seats = (booking.seats || []).join(', ');
  const ticketCode = booking.ticketCode || String(booking._id);

  const message =
    `${siteName}: Booking confirmed! ` +
    `${movieTitle} | ${showDate} ${showTime} | Seats: ${seats} | Code: ${ticketCode}. ` +
    `Amount: Rs.${booking.totalAmount}. Enjoy your movie!`;

  const result = await sendSms(mobile, message);
  if (!result.sent) {
    console.warn(`[TicketSMS] Failed to send to ${mobile}: ${result.reason}`);
  }
  return result;
};

/**
 * Send a cancellation notice via SMS.
 */
export const sendCancellationSms = async (booking) => {
  const mobile = booking.user?.mobile;
  if (!mobile) return { sent: false, reason: 'No mobile on user record' };

  const siteName = process.env.SITE_NAME?.trim() || 'Movie Booking';
  const movieTitle = booking.movieTitle || booking.show?.movie?.title || 'Movie';
  const refundAmount = booking.refund?.amount || 0;
  const refundMsg = refundAmount > 0 ? ` Refund: Rs.${refundAmount}.` : '';

  const message =
    `${siteName}: Booking cancelled — ${movieTitle} | Code: ${booking.ticketCode || '-'}. ` +
    `Seats released.${refundMsg}`;

  const result = await sendSms(mobile, message);
  if (!result.sent) {
    console.warn(`[CancelSMS] Failed to send to ${mobile}: ${result.reason}`);
  }
  return result;
};
