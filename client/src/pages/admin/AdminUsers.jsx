import { useEffect, useState } from 'react';
import api, { apiError } from '../../api';
import { formatTime } from '../../format';
import AdminNav from '../../components/AdminNav';
import Modal from '../../components/Modal';
import Pagination from '../../components/Pagination';
import { Loader, ErrorMsg, Empty } from '../../components/Feedback';

const fmt = (d) => (d ? new Date(d).toLocaleString() : '—');

export default function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [history, setHistory] = useState(null);

  const load = async (targetPage = page) => {
    setLoading(true);
    setError('');
    try {
      const params = { page: targetPage, limit: 10 };
      if (search.trim()) params.search = search.trim();
      const { data } = await api.get('/users', { params });
      setUsers(data.users);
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
  }, [page, search]);

  const openHistory = async (user) => {
    setHistory({ user, bookings: [], loading: true, error: '' });
    try {
      const { data } = await api.get(`/users/${user.id}/bookings`);
      setHistory({ user, bookings: data.bookings, loading: false, error: '' });
    } catch (err) {
      setHistory({ user, bookings: [], loading: false, error: apiError(err) });
    }
  };

  const admins = users.filter((u) => u.role === 'admin').length;

  return (
    <section>
      <AdminNav />
      <div className="page-head">
        <h1>Users</h1>
        <div className="head-actions">
          <input
            className="search"
            placeholder="Search by name or email…"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
          />
          <span className="chip">{pagination?.total ?? users.length} users</span>
          <span className="chip">{admins} admin{admins === 1 ? '' : 's'}</span>
        </div>
      </div>
      {loading && <Loader label="Loading users…" />}
      {error && <ErrorMsg message={error} onRetry={() => load(page)} />}
      {!loading && users.length === 0 && <Empty message="No registered users yet." />}
      {users.length > 0 && (
        <table className="table">
          <thead>
            <tr>
              <th>User</th>
              <th>Role</th>
              <th>Registered</th>
              <th>Last login</th>
              <th>Bookings</th>
              <th>Spent</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id}>
                <td>
                  {u.name}
                  <div className="muted small">{u.email}</div>
                </td>
                <td>
                  <span className={`badge ${u.role === 'admin' ? 'badge-warning' : 'badge-success'}`}>
                    {u.role}
                  </span>
                </td>
                <td className="small">{fmt(u.createdAt)}</td>
                <td className="small">{fmt(u.lastLoginAt)}</td>
                <td>
                  {u.bookings}
                  {u.bookings > 0 && (
                    <div className="muted small">{u.confirmedBookings} confirmed</div>
                  )}
                </td>
                <td>₹{u.totalSpent}</td>
                <td>
                  <button className="btn btn-outline btn-sm" onClick={() => openHistory(u)}>
                    View bookings
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {!loading && !error && <Pagination pagination={pagination} onPageChange={setPage} />}

      {history && (
        <Modal title={`${history.user.name} — booking history`} onClose={() => setHistory(null)}>
          {history.loading && <Loader label="Loading bookings…" />}
          {history.error && <ErrorMsg message={history.error} />}
          {!history.loading && !history.error && history.bookings.length === 0 && (
            <Empty message="This user has no bookings yet." />
          )}
          {history.bookings.length > 0 && (
            <table className="table">
              <thead>
                <tr>
                  <th>Movie</th>
                  <th>Show</th>
                  <th>Seats</th>
                  <th>Amount</th>
                  <th>Status</th>
                  <th>Booked at</th>
                </tr>
              </thead>
              <tbody>
                {history.bookings.map((b) => (
                  <tr key={b._id}>
                    <td>{b.show?.movie?.title || '—'}</td>
                    <td>
                      {b.show ? `${b.show.date} ${formatTime(b.show.time)}` : '—'}
                      <div className="muted small">{b.show?.screen}</div>
                    </td>
                    <td>{b.seats.join(', ')}</td>
                    <td>₹{b.totalAmount}</td>
                    <td>
                      <span className={`badge badge-${{ confirmed: 'success', pending: 'warning' }[b.status] || 'danger'}`}>
                        {b.status}
                      </span>
                    </td>
                    <td className="small">{fmt(b.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </Modal>
      )}
    </section>
  );
}