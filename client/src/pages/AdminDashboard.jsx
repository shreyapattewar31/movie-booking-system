import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

export default function AdminDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    totalBookings: 0,
    totalRevenue: 0,
    totalUsers: 0,
    activeShows: 0,
  });
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview'); // overview, users, bookings, shows

  useEffect(() => {
    if (!user || user.role !== 'admin') {
      navigate('/');
      return;
    }
    loadStats();
  }, [user, navigate]);

  const loadStats = async () => {
    try {
      const res = await fetch('/api/admin/stats', {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
      });
      if (res.ok) {
        const data = await res.json();
        setStats(data);
      }
    } catch (err) {
      console.error('Error loading stats:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div style={{ textAlign: 'center', padding: '40px' }}>⏳ Loading...</div>;

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '40px 20px' }}>
      <h1 style={{ marginBottom: '30px' }}>📊 Admin Dashboard</h1>

      {/* Stats Cards */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: '20px',
          marginBottom: '40px',
        }}
      >
        <div
          style={{
            backgroundColor: '#fff',
            border: '1px solid #ddd',
            borderRadius: '8px',
            padding: '20px',
            textAlign: 'center',
          }}
        >
          <div style={{ fontSize: '12px', color: '#666', marginBottom: '10px' }}>Total Bookings</div>
          <div style={{ fontSize: '28px', fontWeight: 'bold', color: '#E50914' }}>
            {stats.totalBookings}
          </div>
        </div>

        <div
          style={{
            backgroundColor: '#fff',
            border: '1px solid #ddd',
            borderRadius: '8px',
            padding: '20px',
            textAlign: 'center',
          }}
        >
          <div style={{ fontSize: '12px', color: '#666', marginBottom: '10px' }}>Total Revenue</div>
          <div style={{ fontSize: '28px', fontWeight: 'bold', color: '#28a745' }}>
            ₹{stats.totalRevenue.toLocaleString('en-IN')}
          </div>
        </div>

        <div
          style={{
            backgroundColor: '#fff',
            border: '1px solid #ddd',
            borderRadius: '8px',
            padding: '20px',
            textAlign: 'center',
          }}
        >
          <div style={{ fontSize: '12px', color: '#666', marginBottom: '10px' }}>Total Users</div>
          <div style={{ fontSize: '28px', fontWeight: 'bold', color: '#007bff' }}>
            {stats.totalUsers}
          </div>
        </div>

        <div
          style={{
            backgroundColor: '#fff',
            border: '1px solid #ddd',
            borderRadius: '8px',
            padding: '20px',
            textAlign: 'center',
          }}
        >
          <div style={{ fontSize: '12px', color: '#666', marginBottom: '10px' }}>Active Shows</div>
          <div style={{ fontSize: '28px', fontWeight: 'bold', color: '#ffc107' }}>
            {stats.activeShows}
          </div>
        </div>
      </div>

      {/* Tab Navigation */}
      <div
        style={{
          display: 'flex',
          gap: '10px',
          marginBottom: '30px',
          borderBottom: '2px solid #eee',
        }}
      >
        {['overview', 'users', 'bookings', 'shows'].map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            style={{
              padding: '12px 20px',
              backgroundColor: activeTab === tab ? '#E50914' : 'transparent',
              color: activeTab === tab ? 'white' : '#333',
              border: 'none',
              cursor: 'pointer',
              fontWeight: activeTab === tab ? 'bold' : 'normal',
              textTransform: 'capitalize',
            }}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Content */}
      {activeTab === 'overview' && (
        <div style={{ backgroundColor: '#f5f5f5', padding: '20px', borderRadius: '8px' }}>
          <h2>System Overview</h2>
          <p style={{ color: '#666', marginTop: '10px' }}>
            Welcome to the CineBook Admin Dashboard. Use the tabs above to manage users, bookings, and shows.
          </p>
          <div style={{ marginTop: '20px', display: 'grid', gap: '10px' }}>
            <div>
              <strong>Quick Links:</strong>
            </div>
            <div>
              <a href="/admin/movies" style={{ color: '#E50914', textDecoration: 'none' }}>
                → Manage Movies
              </a>
            </div>
            <div>
              <a href="/admin/theatres" style={{ color: '#E50914', textDecoration: 'none' }}>
                → Manage Theatres
              </a>
            </div>
            <div>
              <a href="/admin/shows" style={{ color: '#E50914', textDecoration: 'none' }}>
                → Manage Shows
              </a>
            </div>
            <div>
              <a href="/admin/blogs" style={{ color: '#E50914', textDecoration: 'none' }}>
                → Manage Blogs
              </a>
            </div>
            <div>
              <a href="/admin/coupons" style={{ color: '#E50914', textDecoration: 'none' }}>
                → Manage Coupons
              </a>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'users' && (
        <div style={{ backgroundColor: '#f5f5f5', padding: '20px', borderRadius: '8px' }}>
          <h2>User Management</h2>
          <p style={{ color: '#666', marginTop: '10px' }}>
            View and manage user accounts, roles, and permissions.
          </p>
        </div>
      )}

      {activeTab === 'bookings' && (
        <div style={{ backgroundColor: '#f5f5f5', padding: '20px', borderRadius: '8px' }}>
          <h2>Booking Management</h2>
          <p style={{ color: '#666', marginTop: '10px' }}>
            Monitor and manage all bookings, refunds, and cancellations.
          </p>
        </div>
      )}

      {activeTab === 'shows' && (
        <div style={{ backgroundColor: '#f5f5f5', padding: '20px', borderRadius: '8px' }}>
          <h2>Show Management</h2>
          <p style={{ color: '#666', marginTop: '10px' }}>
            Create, edit, and manage movie shows across all theatres.
          </p>
        </div>
      )}
    </div>
  );
}
