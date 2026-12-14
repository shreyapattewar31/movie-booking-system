import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

export default function Profile() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('upcoming'); // upcoming, past, preferences, account
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(false);
  const [profile, setProfile] = useState(user || {});

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }
  }, [user, navigate]);

  useEffect(() => {
    if (activeTab === 'upcoming' || activeTab === 'past') {
      loadBookings();
    }
  }, [activeTab]);

  const loadBookings = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/bookings?status=${activeTab === 'upcoming' ? 'confirmed' : 'past'}`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
      });
      if (res.ok) {
        const data = await res.json();
        setBookings(data.bookings || []);
      }
    } catch (err) {
      console.error('Failed to load bookings:', err);
    } finally {
      setLoading(false);
    }
  };

  const downloadTicket = (bookingId) => {
    // Trigger PDF download
    window.location.href = `/api/bookings/${bookingId}/ticket/pdf`;
  };

  if (!user) return null;

  return (
    <div style={{ maxWidth: '1000px', margin: '0 auto', padding: '40px 20px' }}>
      <h1 style={{ marginBottom: '30px' }}>👤 My Profile</h1>

      {/* Tab Navigation */}
      <div
        style={{
          display: 'flex',
          gap: '10px',
          marginBottom: '30px',
          borderBottom: '2px solid #eee',
        }}
      >
        {['upcoming', 'past', 'preferences', 'account'].map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            style={{
              padding: '12px 20px',
              backgroundColor: activeTab === tab ? '#E50914' : 'transparent',
              color: activeTab === tab ? 'white' : '#333',
              border: 'none',
              borderBottom: activeTab === tab ? 'none' : '2px solid transparent',
              cursor: 'pointer',
              fontWeight: activeTab === tab ? 'bold' : 'normal',
              fontSize: '14px',
              textTransform: 'capitalize',
            }}
          >
            {tab === 'upcoming' && '📅 Upcoming'}
            {tab === 'past' && '🎬 Past'}
            {tab === 'preferences' && '⚙️ Preferences'}
            {tab === 'account' && '👤 Account'}
          </button>
        ))}
      </div>

      {/* Upcoming Bookings Tab */}
      {activeTab === 'upcoming' && (
        <div>
          <h2 style={{ marginBottom: '20px' }}>Upcoming Bookings</h2>
          {loading ? (
            <div style={{ textAlign: 'center', padding: '20px' }}>⏳ Loading...</div>
          ) : bookings.length === 0 ? (
            <div style={{ padding: '20px', backgroundColor: '#f5f5f5', borderRadius: '8px', textAlign: 'center' }}>
              No upcoming bookings. <a href="/movies" style={{ color: '#E50914' }}>Book now!</a>
            </div>
          ) : (
            <div style={{ display: 'grid', gap: '15px' }}>
              {bookings.map((booking) => (
                <div
                  key={booking._id}
                  style={{
                    padding: '20px',
                    backgroundColor: 'white',
                    border: '1px solid #ddd',
                    borderRadius: '8px',
                    display: 'grid',
                    gridTemplateColumns: '1fr 1fr',
                    gap: '20px',
                  }}
                >
                  <div>
                    <h3 style={{ margin: '0 0 10px 0' }}>{booking.movieTitle}</h3>
                    <p style={{ margin: '5px 0', color: '#666' }}>📅 {booking.showDate} at {booking.showTime}</p>
                    <p style={{ margin: '5px 0', color: '#666' }}>🏟️ {booking.theatreName}</p>
                    <p style={{ margin: '5px 0', color: '#666' }}>💺 Seats: {booking.seats.join(', ')}</p>
                    <p style={{ margin: '5px 0', fontWeight: 'bold', color: '#E50914' }}>
                      Total: ₹{booking.totalAmount}
                    </p>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: '10px' }}>
                    <button
                      onClick={() => downloadTicket(booking._id)}
                      style={{
                        padding: '10px',
                        backgroundColor: '#E50914',
                        color: 'white',
                        border: 'none',
                        borderRadius: '4px',
                        cursor: 'pointer',
                        fontWeight: 'bold',
                      }}
                    >
                      📄 Download Ticket
                    </button>
                    <button
                      style={{
                        padding: '10px',
                        backgroundColor: '#f5f5f5',
                        color: '#333',
                        border: '1px solid #ddd',
                        borderRadius: '4px',
                        cursor: 'pointer',
                      }}
                    >
                      🗺️ Get Directions
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Past Bookings Tab */}
      {activeTab === 'past' && (
        <div>
          <h2 style={{ marginBottom: '20px' }}>Past Bookings</h2>
          {loading ? (
            <div style={{ textAlign: 'center', padding: '20px' }}>⏳ Loading...</div>
          ) : bookings.length === 0 ? (
            <div style={{ padding: '20px', backgroundColor: '#f5f5f5', borderRadius: '8px', textAlign: 'center' }}>
              No past bookings.
            </div>
          ) : (
            <div style={{ display: 'grid', gap: '15px' }}>
              {bookings.map((booking) => (
                <div
                  key={booking._id}
                  style={{
                    padding: '20px',
                    backgroundColor: '#f9f9f9',
                    border: '1px solid #eee',
                    borderRadius: '8px',
                  }}
                >
                  <h3 style={{ margin: '0 0 10px 0' }}>{booking.movieTitle}</h3>
                  <p style={{ margin: '5px 0', color: '#666' }}>📅 {booking.showDate}</p>
                  <p style={{ margin: '5px 0', color: '#666' }}>🏟️ {booking.theatreName}</p>
                  <p style={{ margin: '5px 0', fontWeight: 'bold' }}>💺 Seats: {booking.seats.join(', ')}</p>
                  <button
                    onClick={() => downloadTicket(booking._id)}
                    style={{
                      marginTop: '10px',
                      padding: '8px 16px',
                      backgroundColor: '#E50914',
                      color: 'white',
                      border: 'none',
                      borderRadius: '4px',
                      cursor: 'pointer',
                      fontSize: '14px',
                    }}
                  >
                    📄 Download Ticket
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Preferences Tab */}
      {activeTab === 'preferences' && (
        <div>
          <h2 style={{ marginBottom: '20px' }}>Preferences & Locations</h2>
          <div style={{ display: 'grid', gap: '20px' }}>
            <div style={{ padding: '20px', backgroundColor: 'white', border: '1px solid #ddd', borderRadius: '8px' }}>
              <h3>Your Location</h3>
              <div style={{ marginTop: '15px' }}>
                <p>
                  <strong>State:</strong> {profile.state || 'Not set'}
                </p>
                <p>
                  <strong>City:</strong> {profile.city || 'Not set'}
                </p>
                <p>
                  <strong>PIN Code:</strong> {profile.pincode || 'Not set'}
                </p>
              </div>
              <button
                style={{
                  marginTop: '15px',
                  padding: '10px 20px',
                  backgroundColor: '#E50914',
                  color: 'white',
                  border: 'none',
                  borderRadius: '4px',
                  cursor: 'pointer',
                }}
              >
                ✏️ Edit Location
              </button>
            </div>

            <div style={{ padding: '20px', backgroundColor: 'white', border: '1px solid #ddd', borderRadius: '8px' }}>
              <h3>Notification Preferences</h3>
              <div style={{ marginTop: '15px', display: 'grid', gap: '10px' }}>
                <label style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                  <input type="checkbox" defaultChecked /> Email notifications for new movies
                </label>
                <label style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                  <input type="checkbox" defaultChecked /> SMS reminders before shows
                </label>
                <label style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                  <input type="checkbox" defaultChecked /> Promotional offers
                </label>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Account Tab */}
      {activeTab === 'account' && (
        <div>
          <h2 style={{ marginBottom: '20px' }}>Account Information</h2>
          <div style={{ padding: '20px', backgroundColor: 'white', border: '1px solid #ddd', borderRadius: '8px' }}>
            <div style={{ marginBottom: '15px' }}>
              <strong>Name:</strong> {user.name}
            </div>
            <div style={{ marginBottom: '15px' }}>
              <strong>Email:</strong> {user.email}
            </div>
            <div style={{ marginBottom: '15px' }}>
              <strong>Mobile:</strong> {user.mobile}
            </div>
            <div style={{ marginBottom: '15px' }}>
              <strong>Member Since:</strong>{' '}
              {new Date(user.createdAt).toLocaleDateString('en-IN', {
                year: 'numeric',
                month: 'long',
                day: 'numeric',
              })}
            </div>
            <button
              style={{
                marginTop: '20px',
                padding: '10px 20px',
                backgroundColor: '#E50914',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                cursor: 'pointer',
              }}
            >
              ✏️ Edit Profile
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
