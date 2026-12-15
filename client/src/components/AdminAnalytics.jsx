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

  const maxRevenue = Math.max(1, ...(stats.revenueByDay || []).map((d) => d.revenue));
  const maxMovieRevenue = Math.max(1, ...(stats.topMovies || []).map((m) => m.revenue));

  return (
    <div className="analytics-wrap">
      <div className="kpi-grid">
        <div className="kpi-card">
          <span className="kpi-label">Gross Revenue</span>
          <strong className="kpi-value kpi-gold">₹{stats.totalRevenue}</strong>
          <span className="muted small">
            Excludes cancelled &amp; expired
            {stats.totalRefunded > 0 ? ` · ₹${stats.totalRefunded} refunded` : ''}
          </span>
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

      <div className="charts-grid">
        <div className="chart-card">
          <div className="top-movies-head">
            <h2>Revenue per Day</h2>
            <span className="muted small">Last 14 days · confirmed bookings</span>
          </div>
          {(stats.revenueByDay || []).length === 0 ? (
            <Empty message="No revenue data yet." />
          ) : (
            <div className="chart-bars">
              {stats.revenueByDay.map((d) => (
                <div key={d.date} className="chart-bar-col" title={`${d.date}: ₹${d.revenue} · ${d.tickets} tickets`}>
                  <div className="chart-bar-track">
                    <div
                      className="chart-bar-fill"
                      style={{ height: `${Math.max(3, Math.round((d.revenue / maxRevenue) * 100))}%` }}
                    />
                  </div>
                  <span className="chart-bar-value">₹{d.revenue}</span>
                  <span className="chart-bar-label">
                    {new Date(`${d.date}T00:00:00`).toLocaleDateString(undefined, { day: 'numeric', month: 'short' })}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="chart-card">
          <div className="top-movies-head">
            <h2>Occupancy per Show</h2>
            <span className="muted small">Recent shows · booked seats</span>
          </div>
          {(stats.occupancyByShow || []).length === 0 ? (
            <Empty message="No shows with bookings yet." />
          ) : (
            <div className="occupancy-list">
              {stats.occupancyByShow.map((s) => (
                <div key={s.showId} className="occupancy-row">
                  <div className="occupancy-info">
                    <strong>{s.title}</strong>
                    <span className="muted small">
                      {s.date} · {s.time} · {s.screen} · {s.booked}/{s.total} seats
                    </span>
                  </div>
                  <div className="bar-track">
                    <div className="bar-fill" style={{ width: `${Math.min(100, s.pct)}%` }} />
                  </div>
                  <span className="occupancy-pct">{s.pct}%</span>
                </div>
              ))}
            </div>
          )}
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
                        style={{ width: `${Math.round((m.revenue / maxMovieRevenue) * 100)}%` }}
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
