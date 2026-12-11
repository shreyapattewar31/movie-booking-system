import nodemailer from 'nodemailer';
import QRCode from 'qrcode';

const formatTime12h = (hhmm) => {
  if (!hhmm || !hhmm.includes(':')) return hhmm || '';
  const [h, m] = hhmm.split(':').map(Number);
  const period = h >= 12 ? 'PM' : 'AM';
  return `${h % 12 || 12}:${String(m).padStart(2, '0')} ${period}`;
};

export const escapeHtml = (value) =>
  String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

export const buildTicketQrPayload = (booking) => {
  const show = booking.show || {};
  const movie = show.movie || {};
  const payload = {
    ticketCode: booking.ticketCode || '',
    bookingId: String(booking._id),
    userName: booking.user?.name || 'Guest',
    seats: booking.seats || [],
    movieTitle: booking.movieTitle || movie.title || 'Movie',
    showDate: booking.showDate || show.date || '',
    showTime: booking.showTime || show.time || '',
    screen: booking.screen || show.screen || '',
  };
  return JSON.stringify(payload);
};

export const generateTicketQrBuffer = async (booking) => {
  const payload = buildTicketQrPayload(booking);
  return QRCode.toBuffer(payload, {
    type: 'png',
    width: 280,
    margin: 2,
    color: {
      dark: '#0d1117',
      light: '#ffffff',
    },
  });
};

export const createSmtpTransport = () => {
  const host = process.env.SMTP_HOST?.trim();
  if (!host) return null;

  const port = Number(process.env.SMTP_PORT) || 587;
  const user = process.env.SMTP_USER?.trim();
  const pass = process.env.SMTP_PASS;

  if ((user && !pass) || (!user && pass)) {
    return null;
  }

  return nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    ...(user && pass ? { auth: { user, pass } } : {}),
    connectionTimeout: 15000,
    greetingTimeout: 15000,
    socketTimeout: 15000,
  });
};

export const smtpTarget = () =>
  `${process.env.SMTP_HOST?.trim()}:${Number(process.env.SMTP_PORT) || 587}`;

export const sendTicketEmail = async (booking, { transporter: customTransporter } = {}) => {
  let qrBuffer;
  try {
    qrBuffer = await generateTicketQrBuffer(booking);
  } catch (err) {
    console.warn(`[TicketEmail] Failed to generate QR code for booking ${booking._id}: ${err.message}`);
    return { sent: false, reason: err.message };
  }

  const recipient = booking.user?.email;
  if (!recipient) {
    console.warn(`[TicketEmail] No recipient email for booking ${booking._id}; skipping email.`);
    return { sent: false, qrBuffer, reason: 'Recipient email missing' };
  }

  const transporter = customTransporter || createSmtpTransport();
  if (!transporter) {
    console.warn(
      `[TicketEmail] SMTP is not configured (set SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS); skipping email for booking ${booking._id}.`
    );
    return { sent: false, qrBuffer, reason: 'SMTP not configured' };
  }

  const show = booking.show || {};
  const movie = show.movie || {};
  const movieTitle = booking.movieTitle || movie.title || 'Movie';
  const showDate = booking.showDate || show.date || '';
  const showTime = formatTime12h(booking.showTime || show.time || '');
  const screen = booking.screen || show.screen || '';
  const userName = booking.user?.name || 'Guest';
  const seats = (booking.seats || []).join(', ');
  const ticketCode = booking.ticketCode || String(booking._id);
  const siteName = process.env.SITE_NAME?.trim() || 'Movie Booking System';
  const from = process.env.MAIL_FROM?.trim() || process.env.SMTP_USER?.trim() || `${siteName} <no-reply@movie-booking.local>`;
  const pb = booking.priceBreakdown || {};
  const addonItems = Array.isArray(pb.addons) ? pb.addons.filter((a) => a.qty > 0) : [];
  const snacksLine = addonItems.length
    ? addonItems.map((a) => `${a.qty}× ${a.name}`).join(', ')
    : '';

  const text = [
    `Hi ${userName},`,
    '',
    'Your movie booking is confirmed! Show this ticket code or the attached QR code at the theatre entrance.',
    '',
    `Ticket Code: ${ticketCode}`,
    `Booking ID:  ${booking._id}`,
    `Movie:       ${movieTitle}`,
    `Show:        ${showDate} at ${showTime}${screen ? ` (${screen})` : ''}`,
    `Seats:       ${seats}`,
    ...(snacksLine ? [`Snacks:      ${snacksLine}`] : []),
    ...(pb.promoCode ? [`Promo:       ${pb.promoCode} (−Rs.${pb.promoDiscount})`] : []),
    `Amount Paid: Rs.${booking.totalAmount}`,
    '',
    'Enjoy your movie!',
    siteName,
  ].join('\n');

  const html = `
    <div style="font-family:Segoe UI,Arial,sans-serif;background:#0d1117;color:#e8ecf3;padding:24px;">
      <div style="max-width:560px;margin:0 auto;background:#161b26;border:1px solid #2b3446;border-radius:14px;padding:24px;">
        <div style="font-size:13px;font-weight:700;letter-spacing:1px;color:#93a0b4;text-transform:uppercase;">
          ${escapeHtml(siteName)} · Digital Movie Ticket
        </div>
        <h2 style="margin:8px 0 4px;color:#ffffff;">${escapeHtml(movieTitle)}</h2>
        <p style="margin:0 0 18px;color:#93a0b4;font-size:14px;">
          ${escapeHtml(showDate)} · ${escapeHtml(showTime)}${screen ? ` · ${escapeHtml(screen)}` : ''}
        </p>

        <table style="width:100%;border-collapse:collapse;margin-bottom:18px;font-size:14px;">
          <tr>
            <td style="padding:6px 0;color:#93a0b4;">Ticket Holder</td>
            <td style="padding:6px 0;text-align:right;font-weight:700;color:#ffffff;">${escapeHtml(userName)}</td>
          </tr>
          <tr>
            <td style="padding:6px 0;color:#93a0b4;">Seats</td>
            <td style="padding:6px 0;text-align:right;font-weight:700;color:#f5c518;">${escapeHtml(seats)}</td>
          </tr>
          <tr>
            <td style="padding:6px 0;color:#93a0b4;">Ticket Code</td>
            <td style="padding:6px 0;text-align:right;font-weight:700;color:#ffffff;">${escapeHtml(ticketCode)}</td>
          </tr>
          <tr>
            <td style="padding:6px 0;color:#93a0b4;">Booking ID</td>
            <td style="padding:6px 0;text-align:right;color:#e8ecf3;font-family:monospace;">${escapeHtml(booking._id)}</td>
          </tr>
          ${
            snacksLine
              ? `<tr>
            <td style="padding:6px 0;color:#93a0b4;">Snacks</td>
            <td style="padding:6px 0;text-align:right;font-weight:700;color:#ffffff;">${escapeHtml(snacksLine)}</td>
          </tr>`
              : ''
          }
          ${
            pb.promoCode
              ? `<tr>
            <td style="padding:6px 0;color:#93a0b4;">Promo (${escapeHtml(pb.promoCode)})</td>
            <td style="padding:6px 0;text-align:right;font-weight:700;color:#e50914;">−₹${escapeHtml(pb.promoDiscount)}</td>
          </tr>`
              : ''
          }
          <tr>
            <td style="padding:6px 0;color:#93a0b4;">Amount Paid</td>
            <td style="padding:6px 0;text-align:right;font-weight:700;color:#2ecc71;">₹${escapeHtml(booking.totalAmount)}</td>
          </tr>
        </table>

        <div style="text-align:center;background:#1e2533;border:1px solid #2b3446;border-radius:12px;padding:16px;">
          <img src="cid:ticket-qr@movie-booking" alt="Ticket QR Code" width="180" height="180" style="display:block;margin:0 auto 8px;border-radius:8px;background:#ffffff;" />
          <div style="font-size:12px;color:#93a0b4;">Scan this QR code at the theatre entrance</div>
        </div>
      </div>
    </div>
  `;

  try {
    const info = await transporter.sendMail({
      from,
      to: recipient,
      subject: `Your ${siteName} Ticket: ${movieTitle} (${ticketCode})`,
      text,
      html,
      attachments: [
        {
          filename: `${ticketCode}.png`,
          content: qrBuffer,
          contentType: 'image/png',
          cid: 'ticket-qr@movie-booking',
        },
      ],
    });
    return { sent: true, messageId: info?.messageId, qrBuffer };
  } catch (err) {
    console.warn(
      `[TicketEmail] Failed to send email to ${recipient} for booking ${booking._id} via ${smtpTarget()}: ${err.message}`
    );
    return { sent: false, qrBuffer, reason: err.message };
  }
};
