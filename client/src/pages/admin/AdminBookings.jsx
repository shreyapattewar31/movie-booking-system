import { useEffect, useState } from 'react';
import api, { apiError } from '../../api';
import AdminNav from '../../components/AdminNav';
import { Loader, ErrorMsg, Empty } from '../../components/Feedback';

export default function AdminBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get('/bookings');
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

  const revenue = bookings
    .filter((b) => b.status === 'confirmed')
    .reduce((sum, b) => sum + b.totalAmount, 0);

  return (
    <section>
      <AdminNav />
      <div className="page-head">
        <h1>All Bookings</h1>
        <div className="stats">
          <span className="chip">{bookings.length} bookings</span>
          <span className="chip">₹{revenue} confirmed revenue</span>
        </div>
      </div>
      {loading && <Loader label="Loading bookings…" />}
      {error && <ErrorMsg message={error} onRetry={load} />}
      {!loading && bookings.length === 0 && <Empty message="No bookings made yet." />}
      {bookings.length > 0 && (
        <table className="table">
          <thead>
            <tr>
              <th>User</th>
              <th>Movie</th>
              <th>Show</th>
              <th>Seats</th>
              <th>Amount</th>
              <th>Status</th>
              <th>Booked at</th>
            </tr>
          </thead>
          <tbody>
            {bookings.map((b) => (
              <tr key={b._id}>
                <td>
                  {b.user?.name || '—'}
                  <div className="muted small">{b.user?.email}</div>
                </td>
                <td>{b.show?.movie?.title || '—'}</td>
                <td>
                  {b.show ? `${b.show.date} ${b.show.time}` : '—'}
                  <div className="muted small">{b.show?.screen}</div>
                </td>
                <td>{b.seats.join(', ')}</td>
                <td>₹{b.totalAmount}</td>
                <td>
                  <span className={`badge badge-${{ confirmed: 'success', pending: 'warning' }[b.status] || 'danger'}`}>
                    {b.status}
                  </span>
                </td>
                <td className="small">{new Date(b.createdAt).toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  );
}