import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { apiError } from '../api';
import { Loader, ErrorMsg, Empty } from '../components/Feedback';

const showDateTime = (b) => new Date(`${b.show.date}T${b.show.time}`);
const CANCEL_CUTOFF_MS = 2 * 60 * 60 * 1000;

export default function MyBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [tab, setTab] = useState('upcoming');
  const [cancellingId, setCancellingId] = useState(null);

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get('/bookings/my');
      setBookings(data.bookings);
    } catch (err) {
      setError(apiError(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const cancel = async (id) => {
    if (!window.confirm('Cancel this booking? The seats will be released.')) return;
    setCancellingId(id);
    setError('');
    try {
      await api.patch(`/bookings/${id}/cancel`);
      await load();
    } catch (err) {
      setError(apiError(err));
    } finally {
      setCancellingId(null);
    }
  };

  const now = new Date();
  const upcoming = bookings.filter(
    (b) => (b.status === 'confirmed' || b.status === 'pending') && showDateTime(b) >= now
  );
  const rest = bookings.filter((b) => !upcoming.includes(b));
  const list = tab === 'upcoming' ? upcoming : rest;

  return (
    <section>
      <div className="page-head">
        <h1>My Bookings</h1>
        <div className="tabs">
          <button className={tab === 'upcoming' ? 'tab active' : 'tab'} onClick={() => setTab('upcoming')}>
            Upcoming ({upcoming.length})
          </button>
          <button className={tab === 'history' ? 'tab active' : 'tab'} onClick={() => setTab('history')}>
            Past &amp; cancelled ({rest.length})
          </button>
        </div>
      </div>
      {loading && <Loader label="Loading bookings…" />}
      {error && <ErrorMsg message={error} onRetry={load} />}
      {!loading && list.length === 0 && (
        <Empty message={tab === 'upcoming' ? 'No upcoming bookings. Go book some tickets!' : 'Nothing here yet.'} />
      )}
      <div className="booking-list">
        {list.map((b) => (
          <div key={b._id} className="booking-card">
            <div className="booking-info">
              <h3>
                <Link to={`/movies/${b.show.movie?._id}`}>{b.show.movie?.title || 'Movie removed'}</Link>
              </h3>
              <p className="muted">
                {b.show.date} · {b.show.time} · {b.show.screen}
              </p>
              <p>
                Seats: <strong>{b.seats.join(', ')}</strong> · ₹{b.totalAmount}
              </p>
              <p className="muted small">
                Booked on {new Date(b.createdAt).toLocaleString()}
              </p>
            </div>
            <div className="booking-side">
              <span className={`badge badge-${{ confirmed: 'success', pending: 'warning' }[b.status] || 'danger'}`}>
                {b.status === 'pending' ? 'awaiting payment' : b.status}
              </span>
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
    </section>
  );
}