import { Link } from 'react-router-dom';
import AdminNav from '../../components/AdminNav';
import AdminAnalytics from '../../components/AdminAnalytics';

export default function AdminDashboard() {
  return (
    <section>
      <AdminNav />
      <div className="page-head">
        <div>
          <h1>Admin Dashboard</h1>
          <p className="muted">Live overview of revenue, bookings, occupancy, and top movies.</p>
        </div>
        <div className="head-actions">
          <Link className="btn btn-outline btn-sm" to="/admin/movies">
            Manage Movies
          </Link>
          <Link className="btn btn-sm" to="/admin/bookings">
            Ticket Lookup
          </Link>
        </div>
      </div>
      <AdminAnalytics />
    </section>
  );
}
