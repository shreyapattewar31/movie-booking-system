import { useEffect, useState } from 'react';
import api, { apiError } from '../../api';
import { formatTime } from '../../format';
import AdminNav from '../../components/AdminNav';
import Modal from '../../components/Modal';
import TicketPass from '../../components/TicketPass';
import Pagination from '../../components/Pagination';
import { Loader, ErrorMsg, Empty } from '../../components/Feedback';

export default function AdminBookings() {
  const [bookings, setBookings] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('all');
  const [page, setPage] = useState(1);
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [sendingId, setSendingId] = useState(null);
  const [mailNotice, setMailNotice] = useState('');

  const load = async (targetPage = page) => {
    setLoading(true);
    setError('');
    try {
      const params = { page: targetPage, limit: 10 };
      if (search.trim()) params.search = search.trim();
      if (status !== 'all') params.status = status;
      const { data } = await api.get('/bookings', { params });
      setBookings(data.bookings);
      setPagination(data.pagination || null);
    } catch (err) {
      setError(apiError(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      load(page);
    }, 150);
    return () => clearTimeout(timer);
  }, [page, search, status]);

  const sendTicketMail = async (booking) => {
    setSendingId(booking._id);
    setError('');
    setMailNotice('');
    try {
      const { data } = await api.post(`/bookings/${booking._id}/send-email`);
      setMailNotice(data.message || `Ticket emailed to ${booking.user?.email}`);
      await load(page);
    } catch (err) {
      setError(apiError(err));
    } finally {
      setSendingId(null);
    }
  };

  return (
    <section>
      <AdminNav />
      <div className="page-head">
        <h1>Bookings &amp; Ticket Lookup</h1>
        <div className="head-actions">
          <input
            className="search"
            placeholder="Search ticket code, user, or movie…"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
          />
          <select
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setPage(1);
            }}
          >
            <option value="all">All statuses</option>
            <option value="confirmed">Confirmed</option>
            <option value="pending">Pending</option>
            <option value="cancelled">Cancelled</option>
            <option value="expired">Expired</option>
          </select>
        </div>
      </div>

      {loading && <Loader label="Loading bookings…" />}
      {mailNotice && <div className="ticket-email-notice ticket-email-sent" style={{ marginBottom: 14 }}>{mailNotice}</div>}
      {error && <ErrorMsg message={error} onRetry={() => load(page)} />}
      {!loading && !error && bookings.length === 0 && <Empty message="No matching bookings found." />}
      {bookings.length > 0 && (
        <table className="table">
          <thead>
            <tr>
              <th>Ticket Code</th>
              <th>User</th>
              <th>Movie</th>
              <th>Show</th>
              <th>Seats</th>
              <th>Amount</th>
              <th>Status</th>
              <th>Booked at</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {bookings.map((b) => (
              <tr key={b._id}>
                <td>
                  <strong className="ticket-code">{b.ticketCode || '—'}</strong>
                </td>
                <td>
                  {b.user?.name || '—'}
                  <div className="muted small">{b.user?.email}</div>
                </td>
                <td>{b.show?.movie?.title || b.movieTitle || '—'}</td>
                <td>
                  {b.show
                    ? `${b.show.date} ${formatTime(b.show.time)}`
                    : b.showDate
                      ? `${b.showDate} ${formatTime(b.showTime)}`
                      : '—'}
                  <div className="muted small">{b.show?.screen || b.screen}</div>
                </td>
                <td>{b.seats.join(', ')}</td>
                <td>₹{b.totalAmount}</td>
                <td>
                  <span className={`badge badge-${{ confirmed: 'success', pending: 'warning' }[b.status] || 'danger'}`}>
                    {b.status}
                  </span>
                </td>
                <td className="small">{new Date(b.createdAt).toLocaleString()}</td>
                <td className="row-actions">
                  {b.status === 'confirmed' && (
                    <button
                      className="btn btn-sm"
                      disabled={sendingId === b._id}
                      onClick={() => sendTicketMail(b)}
                      title={
                        b.emailSentAt
                          ? `Last sent ${new Date(b.emailSentAt).toLocaleString()}`
                          : 'Email ticket QR to user'
                      }
                    >
                      {sendingId === b._id
                        ? 'Sending…'
                        : b.emailSentAt
                          ? 'Resend Mail'
                          : 'Send Mail'}
                    </button>
                  )}
                  <button
                    className="btn btn-outline btn-sm"
                    onClick={() => setSelectedBooking(b)}
                  >
                    Verify
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {!loading && !error && <Pagination pagination={pagination} onPageChange={setPage} />}

      {selectedBooking && (
        <Modal title="Ticket Verification" onClose={() => setSelectedBooking(null)}>
          {selectedBooking.status === 'confirmed' ? (
            <TicketPass booking={selectedBooking} />
          ) : (
            <div className="ticket-verify-info">
              <p>
                <strong>Ticket Code:</strong> {selectedBooking.ticketCode || '—'}
              </p>
              <p>
                <strong>User:</strong> {selectedBooking.user?.name} ({selectedBooking.user?.email})
              </p>
              <p>
                <strong>Movie:</strong> {selectedBooking.show?.movie?.title || selectedBooking.movieTitle}
              </p>
              <p>
                <strong>Seats:</strong> {selectedBooking.seats.join(', ')}
              </p>
              <p>
                <strong>Status:</strong>{' '}
                <span className={`badge badge-${selectedBooking.status === 'pending' ? 'warning' : 'danger'}`}>
                  {selectedBooking.status}
                </span>
              </p>
              <p className="muted small">QR pass is only valid for confirmed bookings.</p>
            </div>
          )}
        </Modal>
      )}
    </section>
  );
}
