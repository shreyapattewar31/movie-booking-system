import { useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import api, { apiError } from '../api';
import { useAuth } from '../context/AuthContext';
import { Loader, ErrorMsg } from '../components/Feedback';
import TicketPass from '../components/TicketPass';

export default function TicketPage() {
  const { id } = useParams();
  const location = useLocation();
  const { user } = useAuth();
  const [booking, setBooking] = useState(location.state?.booking || null);
  const [loading, setLoading] = useState(!location.state?.booking);
  const [error, setError] = useState('');
  const emailSent = location.state?.emailSent;

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get(`/bookings/${id}`);
      setBooking(data.booking);
    } catch (err) {
      setError(apiError(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!booking) load();
  }, [id]);

  if (loading) return <Loader label="Loading your ticket…" />;
  if (!booking) return <ErrorMsg message={error || 'Booking not found.'} onRetry={load} />;

  if (booking.status !== 'confirmed') {
    return (
      <div className="auth-card success-card">
        <h2>Ticket not confirmed yet</h2>
        <p className="muted">This booking currently has status: {booking.status}.</p>
        <div className="btn-row">
          {booking.status === 'pending' ? (
            <Link className="btn" to={`/bookings/${booking._id}/pay`}>
              Complete payment
            </Link>
          ) : (
            <Link className="btn" to="/my-bookings">
              Back to My Bookings
            </Link>
          )}
        </div>
      </div>
    );
  }

  const recipientEmail = booking.user?.email || user?.email;

  return (
    <div className="ticket-page">
      <div className="ticket-banner">
        <h2>Booking Confirmed!</h2>
        <p className="muted">Present this digital ticket and QR code at the theatre entrance.</p>
        {emailSent === true && recipientEmail && (
          <p className="ticket-email-notice ticket-email-sent">
            A copy of your ticket &amp; QR code has been sent to <strong>{recipientEmail}</strong>.
          </p>
        )}
        {emailSent === false && (
          <p className="ticket-email-notice">
            Your e-ticket is saved below under <strong>My Bookings</strong> (email delivery skipped: SMTP not configured).
          </p>
        )}
      </div>

      <TicketPass booking={booking} />

      <div className="btn-row no-print">
        <Link className="btn" to="/my-bookings">
          View my bookings
        </Link>
        <Link className="btn btn-outline" to="/">
          Browse more movies
        </Link>
      </div>
    </div>
  );
}
