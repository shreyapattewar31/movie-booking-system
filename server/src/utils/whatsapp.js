/**
 * WhatsApp delivery — Meta WhatsApp Business API
 *
 * Set in server/.env:
 *   WHATSAPP_BUSINESS_ACCOUNT_ID — Your WhatsApp Business Account ID (from Meta/Facebook)
 *   WHATSAPP_PHONE_NUMBER_ID     — Your WhatsApp Phone Number ID (from Meta/Facebook)
 *   WHATSAPP_API_TOKEN           — Your API token with 'whatsapp_business_messaging' permission
 *
 * When keys are absent, every call returns { sent: false, reason: … }.
 *
 * Meta WhatsApp API endpoint: https://graph.instagram.com/v18.0/{PHONE_NUMBER_ID}/messages
 */

const WHATSAPP_API_VERSION = 'v18.0';
const WHATSAPP_API_BASE = 'https://graph.instagram.com';

/**
 * Send a WhatsApp text message via Meta WhatsApp Business API
 * @param {string} mobile   Recipient mobile — 10-digit Indian number or full E.164 (91XXXXXXXXXX)
 * @param {string} message  Plain-text message body (max ~4096 chars)
 */
export const sendWhatsApp = async (mobile, message) => {
  const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID?.trim();
  if (!phoneNumberId) {
    return { sent: false, reason: 'WhatsApp not configured (WHATSAPP_PHONE_NUMBER_ID missing)' };
  }

  const accessToken = process.env.WHATSAPP_API_TOKEN?.trim();
  if (!accessToken) {
    return { sent: false, reason: 'WhatsApp not configured (WHATSAPP_API_TOKEN missing)' };
  }

  // Normalise recipient to E.164 without '+': 919876543210
  const digits = String(mobile).replace(/\D/g, '');
  const recipientNumber =
    digits.length === 10
      ? `91${digits}`
      : digits.length === 12 && digits.startsWith('91')
        ? digits
        : digits;

  try {
    const url = `${WHATSAPP_API_BASE}/${WHATSAPP_API_VERSION}/${phoneNumberId}/messages`;
    
    const payload = {
      messaging_product: 'whatsapp',
      to: recipientNumber,
      type: 'text',
      text: {
        preview_url: false,
        body: message,
      },
    };

    const res = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${accessToken}`,
      },
      signal: AbortSignal.timeout(15000),
      body: JSON.stringify(payload),
    });

    const data = await res.json().catch(() => ({}));

    if (!res.ok) {
      const errorMsg = data?.error?.message || `Meta API error ${res.status}`;
      return { sent: false, reason: errorMsg };
    }

    if (data?.messages?.[0]?.id) {
      return { sent: true, messageId: data.messages[0].id };
    }

    return { sent: false, reason: 'No message ID in response' };
  } catch (err) {
    return { sent: false, reason: err.message };
  }
};

/**
 * Send a WhatsApp document (PDF, image, etc.) via Meta WhatsApp Business API
 * @param {string} mobile     Recipient mobile — 10-digit Indian number or full E.164
 * @param {Buffer} fileBuffer File content as Buffer
 * @param {string} filename   Original filename (e.g., 'ticket.pdf')
 * @param {string} caption    Optional caption/message
 */
export const sendWhatsAppDocument = async (mobile, fileBuffer, filename, caption = '') => {
  const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID?.trim();
  if (!phoneNumberId) {
    return { sent: false, reason: 'WhatsApp not configured (WHATSAPP_PHONE_NUMBER_ID missing)' };
  }

  const accessToken = process.env.WHATSAPP_API_TOKEN?.trim();
  if (!accessToken) {
    return { sent: false, reason: 'WhatsApp not configured (WHATSAPP_API_TOKEN missing)' };
  }

  // Normalise recipient to E.164 without '+': 919876543210
  const digits = String(mobile).replace(/\D/g, '');
  const recipientNumber =
    digits.length === 10
      ? `91${digits}`
      : digits.length === 12 && digits.startsWith('91')
        ? digits
        : digits;

  try {
    // First, we need to upload the file to Meta's media upload API
    const uploadUrl = `${WHATSAPP_API_BASE}/${WHATSAPP_API_VERSION}/${phoneNumberId}/media`;
    
    // Determine MIME type from filename
    let mimeType = 'application/octet-stream';
    if (filename.endsWith('.pdf')) mimeType = 'application/pdf';
    else if (filename.endsWith('.png')) mimeType = 'image/png';
    else if (filename.endsWith('.jpg') || filename.endsWith('.jpeg')) mimeType = 'image/jpeg';

    // Create FormData for file upload
    const formData = new FormData();
    const blob = new Blob([fileBuffer], { type: mimeType });
    formData.append('file', blob, filename);
    formData.append('type', mimeType);

    // Upload file
    const uploadRes = await fetch(uploadUrl, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${accessToken}`,
      },
      body: formData,
      signal: AbortSignal.timeout(30000),
    });

    const uploadData = await uploadRes.json().catch(() => ({}));

    if (!uploadRes.ok || !uploadData?.id) {
      const errorMsg = uploadData?.error?.message || `Upload failed: ${uploadRes.status}`;
      return { sent: false, reason: errorMsg };
    }

    const mediaId = uploadData.id;

    // Now send the document message with the media ID
    const messageUrl = `${WHATSAPP_API_BASE}/${WHATSAPP_API_VERSION}/${phoneNumberId}/messages`;

    const payload = {
      messaging_product: 'whatsapp',
      to: recipientNumber,
      type: 'document',
      document: {
        id: mediaId,
        caption: caption || undefined,
      },
    };

    const messageRes = await fetch(messageUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${accessToken}`,
      },
      signal: AbortSignal.timeout(15000),
      body: JSON.stringify(payload),
    });

    const messageData = await messageRes.json().catch(() => ({}));

    if (!messageRes.ok) {
      const errorMsg = messageData?.error?.message || `Meta API error ${messageRes.status}`;
      return { sent: false, reason: errorMsg };
    }

    if (messageData?.messages?.[0]?.id) {
      return { sent: true, messageId: messageData.messages[0].id };
    }

    return { sent: false, reason: 'No message ID in response' };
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
