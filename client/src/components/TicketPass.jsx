import { useRef } from 'react';
import { QRCodeCanvas } from 'qrcode.react';
import { useAuth } from '../context/AuthContext';
import { formatTime } from '../format';

export default function TicketPass({ booking }) {
  const { user: currentUser } = useAuth();
  const qrWrapRef = useRef(null);

  const holderName = booking.user?.name || currentUser?.name || 'Guest';
  const show = booking.show || {};
  const movie = show.movie || {};
  const movieTitle = booking.movieTitle || movie.title || 'Movie';
  const showDate = booking.showDate || show.date || '';
  const showTime = booking.showTime || show.time || '';
  const screen = booking.screen || show.screen || '';
  const ticketCode = booking.ticketCode || `TKT-${String(booking._id).slice(-6).toUpperCase()}`;

  const qrPayload = JSON.stringify({
    ticketCode,
    bookingId: booking._id,
    userName: holderName,
    seats: booking.seats || [],
    movieTitle,
    showDate,
    showTime,
    screen,
  });

  const downloadQr = () => {
    const canvas = qrWrapRef.current?.querySelector('canvas');
    if (!canvas) return;
    const url = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = url;
    a.download = `${ticketCode}.png`;
    a.click();
  };

  return (
    <div className="ticket-card">
      <div className="ticket-head">
        <div>
          <span className="ticket-brand">
            Cine<span>Book</span> · Cinema Entry Pass
          </span>
          <h2>{movieTitle}</h2>
          <p className="muted small">
            {showDate} · {formatTime(showTime)}
            {screen ? ` · ${screen}` : ''}
          </p>
        </div>
        <span className="badge badge-success">Confirmed</span>
      </div>

      <div className="ticket-divider" aria-hidden="true">
        <span className="ticket-notch ticket-notch-left" />
        <span className="ticket-notch ticket-notch-right" />
      </div>

      <div className="ticket-body">
        <div className="ticket-details">
          <div className="ticket-field">
            <span className="ticket-label">Ticket Holder</span>
            <strong>{holderName}</strong>
          </div>
          <div className="ticket-field">
            <span className="ticket-label">Seats ({booking.seats?.length || 0})</span>
            <strong className="ticket-seats">{booking.seats?.join(', ')}</strong>
          </div>
          <div className="ticket-field">
            <span className="ticket-label">Ticket Code</span>
            <strong className="ticket-code">{ticketCode}</strong>
          </div>
          <div className="ticket-field">
            <span className="ticket-label">Booking ID</span>
            <span className="mono small">{booking._id}</span>
          </div>
          <div className="ticket-field">
            <span className="ticket-label">Amount Paid</span>
            <strong>
              ₹{booking.totalAmount}
              {booking.payment?.method ? ` · ${booking.payment.method.toUpperCase()}` : ''}
            </strong>
            {booking.priceBreakdown?.subtotal !== undefined && (
              <span className="muted small">
                Tickets ₹{booking.priceBreakdown.subtotal} + Fee ₹{booking.priceBreakdown.convenienceFee}
              </span>
            )}
          </div>
        </div>

        <div className="ticket-qr-wrap" ref={qrWrapRef}>
          <div className="ticket-qr-frame">
            <QRCodeCanvas
              value={qrPayload}
              size={168}
              bgColor="#ffffff"
              fgColor="#0d1117"
              level="M"
            />
          </div>
          <span className="muted small">Scan at theatre entrance</span>
        </div>
      </div>

      <div className="ticket-actions no-print">
        <button type="button" className="btn btn-outline btn-sm" onClick={() => window.print()}>
          Print / Save Ticket
        </button>
        <button type="button" className="btn btn-outline btn-sm" onClick={downloadQr}>
          Download QR
        </button>
      </div>
    </div>
  );
}
