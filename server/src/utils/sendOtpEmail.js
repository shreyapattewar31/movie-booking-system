import { sendMail, emailTransportLabel } from './mailer.js';

export const escapeHtml = (value) =>
  String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

const purposeLabel = (purpose) => (purpose === 'register' ? 'finish your registration' : 'log in');

export const sendOtpEmail = async ({ to, code, purpose, name }) => {
  const subject =
    purpose === 'register'
      ? 'Your Movie Booking registration code'
      : 'Your Movie Booking login code';
  const safeName = escapeHtml(name || 'there');
  const text = [
    `Hi ${name || 'there'},`,
    '',
    `Your one-time code to ${purposeLabel(purpose)} is: ${code}`,
    '',
    'The code expires in 10 minutes. If you did not request it, you can safely ignore this email.',
  ].join('\n');
  const html = `
    <div style="font-family:Arial,Helvetica,sans-serif;max-width:520px;margin:0 auto;padding:24px;color:#1f2430">
      <h2 style="margin:0 0 12px">Movie Booking System</h2>
      <p>Hi ${safeName},</p>
      <p>Your one-time code to ${purposeLabel(purpose)} is:</p>
      <p style="font-size:30px;letter-spacing:8px;font-weight:700;background:#f2f4f8;padding:16px;border-radius:8px;text-align:center;margin:18px 0">${escapeHtml(code)}</p>
      <p style="color:#5b6472;font-size:13px">The code expires in 10 minutes. If you did not request it, you can safely ignore this email.</p>
    </div>`;

  const result = await sendMail({ to, subject, text, html });
  if (!result?.sent) {
    console.warn(`[OtpEmail] Failed to send code to ${to} via ${emailTransportLabel()}: ${result?.reason || 'unknown error'}`);
  }
  return result;
};
