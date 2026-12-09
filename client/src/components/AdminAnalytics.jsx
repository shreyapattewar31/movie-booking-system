import { useEffect, useState } from 'react';
import api, { apiError } from '../api';
import { Loader, ErrorMsg, Empty } from './Feedback';

export default function AdminAnalytics() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get('/admin/stats');
      setStats(data);
    } catch (err) {
      setError(apiError(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  if (loading) return <Loader label="Loading analytics…" />;
  if (error) return <ErrorMsg message={error} onRetry={load} />;
  if (!stats) return null;

  const maxRevenue = Math.max(1, ...(stats.topMovies || []).map((m) => m.revenue));

  return (
    <div className="analytics-wrap">
      <div className="kpi-grid">
        <div className="kpi-card">
          <span className="kpi-label">Gross Revenue</span>
          <strong className="kpi-value kpi-gold">₹{stats.totalRevenue}</strong>
          <span className="muted small">Excludes cancelled &amp; expired</span>
        </div>
        <div className="kpi-card">
          <span className="kpi-label">Bookings</span>
          <strong className="kpi-value">{stats.confirmedBookings} confirmed</strong>
          <span className="muted small">
            {stats.cancelledBookings} cancelled · {stats.pendingBookings} pending
          </span>
        </div>
        <div className="kpi-card">
          <span className="kpi-label">Catalogue &amp; Shows</span>
          <strong className="kpi-value">{stats.activeMovies} movies</strong>
          <span className="muted small">
            {stats.upcomingShows} upcoming / {stats.totalShows} total shows
          </span>
        </div>
        <div className="kpi-card">
          <span className="kpi-label">Seat Occupancy</span>
          <strong className="kpi-value kpi-green">{stats.occupancyPercentage}%</strong>
          <span className="muted small">
            {stats.totalOccupiedSeats} / {stats.totalCapacity} seats ({stats.totalTicketsSold} sold)
          </span>
        </div>
      </div>

      <div className="top-movies-card">
        <div className="top-movies-head">
          <h2>Top-Performing Movies</h2>
          <span className="muted small">Ranked by confirmed tickets sold &amp; revenue</span>
        </div>
        {stats.topMovies.length === 0 ? (
          <Empty message="No confirmed bookings yet to rank movies." />
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>Movie</th>
                <th>Bookings</th>
                <th>Tickets Sold</th>
                <th>Revenue</th>
                <th>Share</th>
              </tr>
            </thead>
            <tbody>
              {stats.topMovies.map((m) => (
                <tr key={m.movieId}>
                  <td><strong>{m.title}</strong></td>
                  <td>{m.bookingsCount}</td>
                  <td>{m.ticketsSold}</td>
                  <td>₹{m.revenue}</td>
                  <td style={{ minWidth: 140 }}>
                    <div className="bar-track">
                      <div
                        className="bar-fill"
                        style={{ width: `${Math.round((m.revenue / maxRevenue) * 100)}%` }}
                      />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
