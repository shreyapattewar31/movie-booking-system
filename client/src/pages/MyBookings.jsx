import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { apiError } from '../api';
import { formatTime } from '../format';
import { Loader, ErrorMsg, Empty } from '../components/Feedback';
import Modal from '../components/Modal';
import TicketPass from '../components/TicketPass';
import Pagination from '../components/Pagination';

const showDateTime = (b) => (b.show?.date && b.show?.time ? new Date(`${b.show.date}T${b.show.time}`) : new Date(0));
const CANCEL_CUTOFF_MS = 2 * 60 * 60 * 1000;

export default function MyBookings() {
  const [bookings, setBookings] = useState([]);
  const [counts, setCounts] = useState({ upcoming: 0, history: 0 });
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [tab, setTab] = useState('upcoming');
  const [page, setPage] = useState(1);
  const [cancellingId, setCancellingId] = useState(null);
  const [ticketBooking, setTicketBooking] = useState(null);

  const load = async (targetTab = tab, targetPage = page) => {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get('/bookings/my', {
        params: { tab: targetTab, page: targetPage, limit: 10 },
      });
      setBookings(data.bookings);
      if (data.counts) setCounts(data.counts);
      setPagination(data.pagination || null);
    } catch (err) {
      setError(apiError(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load(tab, page);
  }, [tab, page]);

  const cancel = async (id) => {
    if (!window.confirm('Cancel this booking? The seats will be released.')) return;
    setCancellingId(id);
    setError('');
    try {
      await api.patch(`/bookings/${id}/cancel`);
      await load(tab, page);
    } catch (err) {
      setError(apiError(err));
    } finally {
      setCancellingId(null);
    }
  };

  const now = new Date();

  return (
    <section>
      <div className="page-head">
        <h1>My Bookings</h1>
        <div className="tabs">
          <button
            className={tab === 'upcoming' ? 'tab active' : 'tab'}
            onClick={() => {
              setTab('upcoming');
              setPage(1);
            }}
          >
            Upcoming ({counts.upcoming})
          </button>
          <button
            className={tab === 'history' ? 'tab active' : 'tab'}
            onClick={() => {
              setTab('history');
              setPage(1);
            }}
          >
            Past &amp; cancelled ({counts.history})
          </button>
        </div>
      </div>
      {loading && <Loader label="Loading bookings…" />}
      {error && <ErrorMsg message={error} onRetry={() => load(tab, page)} />}
      {!loading && bookings.length === 0 && (
        <Empty message={tab === 'upcoming' ? 'No upcoming bookings. Go book some tickets!' : 'Nothing here yet.'} />
      )}
      <div className="booking-list">
        {bookings.map((b) => (
          <div key={b._id} className="booking-card">
            <div className="booking-info">
              <h3>
                <Link to={`/movies/${b.show?.movie?._id}`}>{b.show?.movie?.title || b.movieTitle || 'Movie removed'}</Link>
              </h3>
              <p className="muted">
                {[
                  b.city || b.show?.theatre?.city,
                  b.theatreName || b.show?.theatre?.name,
                  b.show ? `${b.show.date} · ${formatTime(b.show.time)} · ${b.show.screen}` : `${b.showDate || ''} ${b.showTime ? formatTime(b.showTime) : ''}`,
                ]
                  .filter(Boolean)
                  .join(' · ')}
              </p>
              <p>
                Seats: <strong>{b.seats.join(', ')}</strong> · ₹{b.totalAmount}
                {b.priceBreakdown?.ticketSubtotal !== undefined && (
                  <span className="muted small">
                    {' '}(₹{b.priceBreakdown.ticketSubtotal} tickets
                    {b.priceBreakdown.addonsTotal > 0 ? ` + ₹${b.priceBreakdown.addonsTotal} snacks` : ''}
                    {b.priceBreakdown.promoDiscount > 0 ? ` − ₹${b.priceBreakdown.promoDiscount} promo` : ''}
                    )
                  </span>
                )}
              </p>
              {b.priceBreakdown?.addons?.length > 0 && (
                <p className="muted small">
                  Snacks: {b.priceBreakdown.addons.map((a) => `${a.qty}× ${a.name}`).join(', ')}
                </p>
              )}
              {b.status === 'cancelled' && b.refund?.policy !== 'none' && (
                <p className="refund-note">
                  {b.refund.policy === 'full' ? 'Full refund' : 'Partial refund (50%)'} of ₹{b.refund.amount} initiated
                </p>
              )}
              {b.ticketCode && (
                <p className="muted small">
                  Ticket Code: <strong>{b.ticketCode}</strong>
                </p>
              )}
              <p className="muted small">
                Booked on {new Date(b.createdAt).toLocaleString()}
              </p>
            </div>
            <div className="booking-side">
              <span className={`badge badge-${{ confirmed: 'success', pending: 'warning' }[b.status] || 'danger'}`}>
                {b.status === 'pending' ? 'awaiting payment' : b.status}
              </span>
              {b.status === 'confirmed' && (
                <button className="btn btn-sm" onClick={() => setTicketBooking(b)}>
                  View Ticket / QR
                </button>
              )}
              {b.status === 'pending' && (
                <Link className="btn btn-sm" to={`/bookings/${b._id}/pay`}>
                  Pay now
                </Link>
              )}
              {(b.status === 'pending' ||
                (b.status === 'confirmed' && showDateTime(b) - now >= CANCEL_CUTOFF_MS)) && (
                <button
                  className="btn btn-outline btn-sm"
                  disabled={cancellingId === b._id}
                  onClick={() => cancel(b._id)}
                >
                  {cancellingId === b._id ? 'Cancelling…' : 'Cancel'}
                </button>
              )}
              {b.status === 'confirmed' &&
                showDateTime(b) >= now &&
                showDateTime(b) - now < CANCEL_CUTOFF_MS && (
                  <span className="muted small">Cancellation closed (&lt;2h to show)</span>
                )}
            </div>
          </div>
        ))}
      </div>

      {!loading && !error && <Pagination pagination={pagination} onPageChange={setPage} />}

      {ticketBooking && (
        <Modal title="Movie Ticket" onClose={() => setTicketBooking(null)}>
          <TicketPass booking={ticketBooking} />
          <div className="ticket-modal-footer no-print">
            <Link className="small" to={`/bookings/${ticketBooking._id}/ticket`}>
              Open full ticket page →
            </Link>
          </div>
        </Modal>
      )}
    </section>
  );
}