import nodemailer from 'nodemailer';

// Single place that delivers mail. Resend's HTTPS API (port 443) is tried first
// because Render's free tier blocks outbound SMTP ports 25/465/587; SMTP stays
// as the localhost fallback where those ports are reachable.
const RESEND_ENDPOINT = 'https://api.resend.com/emails';

const siteName = () => process.env.SITE_NAME?.trim() || 'Movie Booking System';

export const emailTransportLabel = () => {
  if (process.env.RESEND_API_KEY?.trim()) return 'Resend API';
  const host = process.env.SMTP_HOST?.trim();
  return host ? `SMTP ${host}:${Number(process.env.SMTP_PORT) || 587}` : 'none configured';
};

const createSmtpTransport = () => {
  const host = process.env.SMTP_HOST?.trim();
  if (!host) return null;

  const port = Number(process.env.SMTP_PORT) || 587;
  const user = process.env.SMTP_USER?.trim();
  const pass = process.env.SMTP_PASS;
  if ((user && !pass) || (!user && pass)) return null;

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

const sendViaResend = async ({ to, subject, text, html, attachments = [] }) => {
  const from = process.env.MAIL_FROM?.trim() || `${siteName()} <onboarding@resend.dev>`;
  const res = await fetch(RESEND_ENDPOINT, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${process.env.RESEND_API_KEY.trim()}`,
      'Content-Type': 'application/json',
    },
    signal: AbortSignal.timeout(15000),
    body: JSON.stringify({
      from,
      to: [to],
      subject,
      text,
      html,
      ...(attachments.length
        ? {
            attachments: attachments.map((a) => ({
              filename: a.filename,
              content: a.content.toString('base64'),
              content_type: a.contentType,
              ...(a.cid ? { content_id: a.cid } : {}),
            })),
          }
        : {}),
    }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data?.message || `Resend error ${res.status}`);
  return data?.id;
};

const sendViaSmtp = async (transporter, { to, subject, text, html, attachments = [] }) => {
  const from =
    process.env.MAIL_FROM?.trim() ||
    process.env.SMTP_USER?.trim() ||
    `${siteName()} <no-reply@movie-booking.local>`;
  const info = await transporter.sendMail({
    from,
    to,
    subject,
    text,
    html,
    attachments: attachments.map((a) => ({
      filename: a.filename,
      content: a.content,
      contentType: a.contentType,
      cid: a.cid,
    })),
  });
  return info?.messageId;
};

export const sendMail = async (message) => {
  try {
    if (process.env.RESEND_API_KEY?.trim()) {
      return { sent: true, messageId: await sendViaResend(message) };
    }
    const transporter = createSmtpTransport();
    if (!transporter) {
      return {
        sent: false,
        reason: 'Email not configured (set RESEND_API_KEY or SMTP_HOST/SMTP_USER/SMTP_PASS)',
      };
    }
    return { sent: true, messageId: await sendViaSmtp(transporter, message) };
  } catch (err) {
    return { sent: false, reason: err.message };
  }
};
