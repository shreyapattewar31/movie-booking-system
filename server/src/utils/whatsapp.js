/**
 * WhatsApp delivery — Jaldi WhatsApp API
 *
 * Set in server/.env:
 *   JALDI_WHATSAPP_API_KEY    — Your Jaldi API key
 *   JALDI_WHATSAPP_PHONE      — Your WhatsApp number (919876543210)
 *   JALDI_WHATSAPP_API_URL    — Jaldi API endpoint (https://api.jaldi.me/api/v1/whatsapp)
 *
 * When keys are absent, every call returns { sent: false, reason: … }.
 *
 * Jaldi WhatsApp API endpoint: https://api.jaldi.me/api/v1/whatsapp
 */

const JALDI_API_BASE = process.env.JALDI_WHATSAPP_API_URL || 'https://api.jaldi.me/api/v1/whatsapp';

/**
 * Send a WhatsApp text message via Jaldi WhatsApp API
 * @param {string} mobile   Recipient mobile — 10-digit Indian number or full E.164 (91XXXXXXXXXX)
 * @param {string} message  Plain-text message body
 */
export const sendWhatsApp = async (mobile, message) => {
  const apiKey = process.env.JALDI_WHATSAPP_API_KEY?.trim();
  if (!apiKey) {
    return { sent: false, reason: 'Jaldi WhatsApp not configured (JALDI_WHATSAPP_API_KEY missing)' };
  }

  const senderPhone = process.env.JALDI_WHATSAPP_PHONE?.trim();
  if (!senderPhone) {
    return { sent: false, reason: 'Jaldi WhatsApp not configured (JALDI_WHATSAPP_PHONE missing)' };
  }

  // Normalize recipient to E.164: 919876543210
  const digits = String(mobile).replace(/\D/g, '');
  const recipientNumber =
    digits.length === 10
      ? `91${digits}`
      : digits.length === 12 && digits.startsWith('91')
        ? digits
        : `91${digits}`;

  try {
    const payload = {
      phone: senderPhone,
      recipient: recipientNumber,
      message: message,
      type: 'text',
    };

    const res = await fetch(`${JALDI_API_BASE}/messages/send`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
      },
      signal: AbortSignal.timeout(15000),
      body: JSON.stringify(payload),
    });

    const data = await res.json().catch(() => ({}));

    if (!res.ok) {
      const errorMsg = data?.error?.message || data?.message || `API error ${res.status}`;
      return { sent: false, reason: errorMsg };
    }

    if (data?.success || data?.message_id || data?.id) {
      return { sent: true, messageId: data.message_id || data.id || 'sent' };
    }

    return { sent: false, reason: 'Invalid response from API' };
  } catch (err) {
    return { sent: false, reason: err.message };
  }
};

/**
 * Send a WhatsApp document (PDF, image, etc.) via Jaldi WhatsApp API
 * @param {string} mobile     Recipient mobile — 10-digit Indian number or full E.164
 * @param {Buffer} fileBuffer File content as Buffer
 * @param {string} filename   Original filename (e.g., 'ticket.pdf')
 * @param {string} caption    Optional caption/message
 */
export const sendWhatsAppDocument = async (mobile, fileBuffer, filename, caption = '') => {
  const apiKey = process.env.JALDI_WHATSAPP_API_KEY?.trim();
  if (!apiKey) {
    return { sent: false, reason: 'Jaldi WhatsApp not configured (JALDI_WHATSAPP_API_KEY missing)' };
  }

  const senderPhone = process.env.JALDI_WHATSAPP_PHONE?.trim();
  if (!senderPhone) {
    return { sent: false, reason: 'Jaldi WhatsApp not configured (JALDI_WHATSAPP_PHONE missing)' };
  }

  // Normalize recipient to E.164: 919876543210
  const digits = String(mobile).replace(/\D/g, '');
  const recipientNumber =
    digits.length === 10
      ? `91${digits}`
      : digits.length === 12 && digits.startsWith('91')
        ? digits
        : `91${digits}`;

  try {
    // Jaldi supports document upload via multipart form-data
    const formData = new FormData();
    
    // Determine MIME type from filename
    let mimeType = 'application/octet-stream';
    if (filename.endsWith('.pdf')) mimeType = 'application/pdf';
    else if (filename.endsWith('.png')) mimeType = 'image/png';
    else if (filename.endsWith('.jpg') || filename.endsWith('.jpeg')) mimeType = 'image/jpeg';

    const blob = new Blob([fileBuffer], { type: mimeType });
    formData.append('file', blob, filename);
    formData.append('phone', senderPhone);
    formData.append('recipient', recipientNumber);
    formData.append('caption', caption);
    formData.append('type', 'document');

    const res = await fetch(`${JALDI_API_BASE}/documents/send`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        // Don't set Content-Type for FormData - browser will set it with boundary
      },
      signal: AbortSignal.timeout(30000),
      body: formData,
    });

    const data = await res.json().catch(() => ({}));

    if (!res.ok) {
      const errorMsg = data?.error?.message || data?.message || `API error ${res.status}`;
      return { sent: false, reason: errorMsg };
    }

    if (data?.success || data?.message_id || data?.id) {
      return { sent: true, messageId: data.message_id || data.id || 'sent' };
    }

    return { sent: false, reason: 'Invalid response from API' };
  } catch (err) {
    return { sent: false, reason: err.message };
  }
};

/**
 * Send a booking confirmation ticket message on WhatsApp with PDF attachment.
 */
export const sendTicketWhatsApp = async (booking, pdfBuffer = null) => {
  const mobile = booking.user?.mobile;
  if (!mobile) return { sent: false, reason: 'No mobile on user record' };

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

  // Send text message first
  const result = await sendWhatsApp(mobile, message);
  
  // If we have PDF buffer and text sent, also try to send PDF as document
  if (pdfBuffer && result.sent) {
    try {
      const ticketCode = booking.ticketCode || String(booking._id);
      const pdfResult = await sendWhatsAppDocument(mobile, pdfBuffer, `${ticketCode}-ticket.pdf`, 'Your Movie Ticket (PDF)');
      if (!pdfResult.sent) {
        console.warn(`[TicketWhatsApp] PDF failed to send to ${mobile}: ${pdfResult.reason}`);
      }
    } catch (err) {
      console.warn(`[TicketWhatsApp] Error sending PDF: ${err.message}`);
    }
  }

  if (!result.sent) {
    console.warn(`[TicketWhatsApp] Failed to send to ${mobile}: ${result.reason}`);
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
