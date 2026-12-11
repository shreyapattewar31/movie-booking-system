import { createSmtpTransport, escapeHtml, smtpTarget } from './sendTicketEmail.js';

// Sent when a booking is cancelled: confirms seat release and states the refund.
export const sendCancellationEmail = async (booking, { transporter: customTransporter } = {}) => {
  const recipient = booking.user?.email;
  if (!recipient) {
    return { sent: false, reason: 'Recipient email missing' };
  }

  const transporter = customTransporter || createSmtpTransport();
  if (!transporter) {
    return { sent: false, reason: 'SMTP not configured' };
  }

  const siteName = process.env.SITE_NAME?.trim() || 'Movie Booking System';
  const from = process.env.MAIL_FROM?.trim() || process.env.SMTP_USER?.trim() || `${siteName} <no-reply@movie-booking.local>`;
  const userName = booking.user?.name || 'Guest';
  const movieTitle = booking.movieTitle || booking.show?.movie?.title || 'Movie';
  const showDate = booking.showDate || booking.show?.date || '';
  const showTime = booking.showTime || booking.show?.time || '';
  const refundAmount = booking.refund?.amount || 0;
  const refundLabel =
    booking.refund?.policy === 'full'
      ? 'Full refund'
      : booking.refund?.policy === 'half'
        ? 'Partial refund (50%)'
        : 'No refund (cancelled by admin)';

  const text = [
    `Hi ${userName},`,
    '',
    `Your booking for "${movieTitle}" has been cancelled and the seats (${booking.seats?.join(', ')}) are released.`,
    '',
    `Ticket Code: ${booking.ticketCode || '-'}`,
    `Show:        ${showDate} at ${showTime}`,
    `Amount Paid: Rs.${booking.totalAmount}`,
    `Refund:      Rs.${refundAmount} (${refundLabel})`,
    '',
    `The refund (if any) is credited back to the original payment method within 5–7 working days.`,
    siteName,
  ].join('\n');

  const html = `
    <div style="font-family:Segoe UI,Arial,sans-serif;background:#0d1117;color:#e8ecf3;padding:24px;">
      <div style="max-width:560px;margin:0 auto;background:#161b26;border:1px solid #2b3446;border-radius:14px;padding:24px;">
        <div style="font-size:13px;font-weight:700;letter-spacing:1px;color:#93a0b4;text-transform:uppercase;">
          ${escapeHtml(siteName)} · Booking Cancelled
        </div>
        <h2 style="margin:8px 0 4px;color:#ffffff;">${escapeHtml(movieTitle)}</h2>
        <p style="margin:0 0 18px;color:#93a0b4;font-size:14px;">
          ${escapeHtml(showDate)} · ${escapeHtml(showTime)}
        </p>
        <table style="width:100%;border-collapse:collapse;margin-bottom:18px;font-size:14px;">
          <tr>
            <td style="padding:6px 0;color:#93a0b4;">Seats Released</td>
            <td style="padding:6px 0;text-align:right;font-weight:700;color:#ffffff;">${escapeHtml((booking.seats || []).join(', '))}</td>
          </tr>
          <tr>
            <td style="padding:6px 0;color:#93a0b4;">Amount Paid</td>
            <td style="padding:6px 0;text-align:right;font-weight:700;color:#ffffff;">₹${escapeHtml(booking.totalAmount)}</td>
          </tr>
          <tr>
            <td style="padding:6px 0;color:#93a0b4;">Refund</td>
            <td style="padding:6px 0;text-align:right;font-weight:700;color:#2ecc71;">₹${escapeHtml(refundAmount)} (${escapeHtml(refundLabel)})</td>
          </tr>
        </table>
        <p style="color:#93a0b4;font-size:13px;">
          The refund (if any) is credited back to the original payment method within 5–7 working days.
        </p>
      </div>
    </div>
  `;

  try {
    const info = await transporter.sendMail({
      from,
      to: recipient,
      subject: `${siteName}: booking cancelled — ${movieTitle} (${booking.ticketCode || booking._id})`,
      text,
      html,
    });
    return { sent: true, messageId: info?.messageId };
  } catch (err) {
    console.warn(
      `[CancelEmail] Failed to send email to ${recipient} for booking ${booking._id} via ${smtpTarget()}: ${err.message}`
    );
    return { sent: false, reason: err.message };
  }
};
