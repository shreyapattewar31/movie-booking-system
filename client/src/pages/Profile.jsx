import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import api, { apiError } from '../api';
import { useAuth } from '../context/AuthContext';
import { useLocationContext } from '../context/LocationContext';
import LocationFields from '../components/LocationFields';
import { ErrorMsg, Loader, Empty } from '../components/Feedback';
import { formatTime } from '../format';
import { Poster } from './Movies';

export default function Profile() {
  const { id } = useParams();
  const { user, updateLocalUser } = useAuth();
  const { locationLabel, setPickerOpen } = useLocationContext();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('overview'); // overview | bookings | wishlist | security
  const [bookings, setBookings] = useState([]);
  const [wishlist, setWishlist] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveMsg, setSaveMsg] = useState('');
  const [showPasswordForm, setShowPasswordForm] = useState(false);
  const [passwordForm, setPasswordForm] = useState({ oldPassword: '', newPassword: '', confirmPassword: '' });
  const [passwordError, setPasswordError] = useState('');
  const [passwordMsg, setPasswordMsg] = useState('');
  const [form, setForm] = useState({
    name: user?.name || '',
    mobile: user?.mobile || '',
    state: user?.state || '',
    city: user?.city || '',
    pincode: user?.pincode || '',
  });
  const [publicProfile, setPublicProfile] = useState(null);

  const isPublicView = Boolean(id && (!user || String(id) !== String(user.id)));

  useEffect(() => {
    if (isPublicView) {
      setLoading(true);
      api
        .get(`/users/profile/${id}`)
        .then(({ data }) => setPublicProfile(data.profile))
        .catch((err) => setError(apiError(err)))
        .finally(() => setLoading(false));
      return;
    }
    if (!user) {
      navigate('/login');
      return;
    }
    setForm({
      name: user.name || '',
      mobile: user.mobile || '',
      state: user.state || '',
      city: user.city || '',
      pincode: user.pincode || '',
    });
  }, [id, user, isPublicView, navigate]);

  useEffect(() => {
    if (isPublicView || !user) return;
    if (activeTab === 'bookings') {
      setLoading(true);
      setError('');
      api
        .get('/bookings/my', {
          params: { tab: 'upcoming', limit: 20 },
        })
        .then(({ data }) => setBookings(data.bookings || []))
        .catch((err) => setError(apiError(err)))
        .finally(() => setLoading(false));
    } else if (activeTab === 'wishlist') {
      setLoading(true);
      setError('');
      api
        .get('/movies/wishlist')
        .then(({ data }) => setWishlist(data.movies || []))
        .catch((err) => setError(apiError(err)))
        .finally(() => setLoading(false));
    }
  }, [activeTab, user, isPublicView]);

  const saveProfile = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    setSaveMsg('');
    try {
      const { data } = await api.patch('/users/me', form);
      updateLocalUser(data.user);
      setEditing(false);
      setSaveMsg('Profile updated successfully.');
    } catch (err) {
      setError(apiError(err));
    } finally {
      setSaving(false);
    }
  };

  const changePassword = async (e) => {
    e.preventDefault();
    setPasswordError('');
    setPasswordMsg('');
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      setPasswordError('New passwords do not match.');
      return;
    }
    setSaving(true);
    try {
      await api.post('/users/change-password', {
        oldPassword: passwordForm.oldPassword,
        newPassword: passwordForm.newPassword,
      });
      setPasswordMsg('Password changed successfully.');
      setPasswordForm({ oldPassword: '', newPassword: '', confirmPassword: '' });
      setShowPasswordForm(false);
    } catch (err) {
      setPasswordError(apiError(err));
    } finally {
      setSaving(false);
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/');
    window.location.reload();
  };

  if (isPublicView) {
    if (loading) return <Loader label="Loading profile…" />;
    if (error) return <ErrorMsg message={error} />;
    if (!publicProfile) return null;
    return (
      <section className="page">
        <div className="profile-card">
          <h1>{publicProfile.name}</h1>
          <p className="muted">
            {[publicProfile.city, publicProfile.state].filter(Boolean).join(', ') || 'India'}
          </p>
          <div className="chips" style={{ marginTop: 12 }}>
            <span className="chip">{publicProfile.confirmedBookings} confirmed bookings</span>
            <span className="chip">{publicProfile.ratingsGiven} ratings given</span>
            <span className="chip">
              Member since {new Date(publicProfile.memberSince).toLocaleDateString('en-IN')}
            </span>
          </div>
        </div>
      </section>
    );
  }

  if (!user) return null;

  return (
    <section className="page">
      <div className="page-head">
        <div>
          <h1>My Profile</h1>
          <p className="muted">
            {user.name} · {user.email}
          </p>
        </div>
      </div>

      <div className="tabs" style={{ marginBottom: 20 }}>
        <button className={activeTab === 'overview' ? 'tab active' : 'tab'} onClick={() => setActiveTab('overview')}>
          Overview
        </button>
        <button className={activeTab === 'bookings' ? 'tab active' : 'tab'} onClick={() => setActiveTab('bookings')}>
          My Bookings
        </button>
        <button className={activeTab === 'wishlist' ? 'tab active' : 'tab'} onClick={() => setActiveTab('wishlist')}>
          Wishlist
        </button>
        <button className={activeTab === 'security' ? 'tab active' : 'tab'} onClick={() => setActiveTab('security')}>
          Security
        </button>
      </div>

      {error && <ErrorMsg message={error} />}
      {saveMsg && <div className="ticket-email-notice ticket-email-sent" style={{ marginBottom: 14 }}>{saveMsg}</div>}
      {passwordMsg && <div className="ticket-email-notice ticket-email-sent" style={{ marginBottom: 14 }}>{passwordMsg}</div>}

      {/* Overview Tab */}
      {activeTab === 'overview' && (
        <div className="profile-card">
          {!editing ? (
            <>
              <div className="profile-grid">
                <div>
                  <span className="ticket-label">Name</span>
                  <p><strong>{user.name}</strong></p>
                </div>
                <div>
                  <span className="ticket-label">Email</span>
                  <p><strong>{user.email}</strong></p>
                </div>
                <div>
                  <span className="ticket-label">Mobile</span>
                  <p><strong>{user.mobile || 'Not set'}</strong></p>
                </div>
                <div>
                  <span className="ticket-label">Location</span>
                  <p>
                    <strong>
                      {[user.city, user.state, user.pincode].filter(Boolean).join(', ') || 'Not set'}
                    </strong>
                  </p>
                </div>
              </div>
              <button type="button" className="btn btn-sm" onClick={() => setEditing(true)}>
                Edit Profile &amp; Location
              </button>
            </>
          ) : (
            <form onSubmit={saveProfile}>
              <label>
                Full Name
                <input
                  value={form.name}
                  onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                  maxLength={60}
                />
              </label>
              <label>
                Mobile
                <input
                  value={form.mobile}
                  onChange={(e) => setForm((f) => ({ ...f, mobile: e.target.value.replace(/[^\d+]/g, '').slice(0, 13) }))}
                  placeholder="10-digit mobile"
                />
              </label>
              <LocationFields value={form} onChange={(patch) => setForm((f) => ({ ...f, ...patch }))} />
              <div className="btn-row" style={{ justifyContent: 'flex-start' }}>
                <button type="submit" className="btn btn-sm" disabled={saving}>
                  {saving ? 'Saving…' : 'Save changes'}
                </button>
                <button type="button" className="btn btn-outline btn-sm" onClick={() => setEditing(false)}>
                  Cancel
                </button>
              </div>
            </form>
          )}
        </div>
      )}

      {/* Bookings Tab */}
      {activeTab === 'bookings' && (
        <>
          {loading ? (
            <Loader label="Loading bookings…" />
          ) : bookings.length === 0 ? (
            <Empty
              message={
                <span>
                  No upcoming bookings. <Link to="/">Browse movies</Link>
                </span>
              }
            />
          ) : (
            <div className="booking-list">
              {bookings.map((b) => (
                <div key={b._id} className="booking-card">
                  <div className="booking-info">
                    <h3>{b.show?.movie?.title || b.movieTitle || 'Movie'}</h3>
                    <p className="muted">
                      {[b.city || b.show?.theatre?.city, b.theatreName || b.show?.theatre?.name, b.show?.date || b.showDate, (b.show?.time || b.showTime) ? formatTime(b.show?.time || b.showTime) : '']
                        .filter(Boolean)
                        .join(' · ')}
                    </p>
                    <p>
                      Seats: <strong>{b.seats.join(', ')}</strong> · ₹{b.totalAmount}
                    </p>
                    {b.ticketCode && (
                      <p className="muted small">
                        Ticket Code: <strong>{b.ticketCode}</strong>
                      </p>
                    )}
                  </div>
                  <div className="booking-side">
                    <span className={`badge badge-${{ confirmed: 'success', pending: 'warning' }[b.status] || 'danger'}`}>
                      {b.status}
                    </span>
                    {b.status === 'confirmed' && (
                      <Link className="btn btn-sm" to={`/bookings/${b._id}/ticket`}>
                        View Ticket / QR
                      </Link>
                    )}
                    {b.status === 'pending' && (
                      <Link className="btn btn-sm" to={`/bookings/${b._id}/pay`}>
                        Pay now
                      </Link>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {/* Wishlist Tab */}
      {activeTab === 'wishlist' && (
        <>
          {loading ? (
            <Loader label="Loading wishlist…" />
          ) : wishlist.length === 0 ? (
            <Empty
              message={
                <span>
                  Your wishlist is empty. <Link to="/">Add movies</Link>
                </span>
              }
            />
          ) : (
            <div className="movie-grid">
              {wishlist.map((m) => (
                <Link key={m._id} to={`/movies/${m._id}`} className="movie-card">
                  <div style={{ position: 'relative', aspectRatio: '2/3', overflow: 'hidden', borderRadius: '8px', backgroundColor: '#f0f0f0' }}>
                    <Poster movie={m} />
                    {m.ratingCount > 0 && (
                      <div style={{
                        position: 'absolute',
                        bottom: '8px',
                        left: '8px',
                        backgroundColor: 'rgba(0, 0, 0, 0.75)',
                        color: '#ffd700',
                        padding: '4px 8px',
                        borderRadius: '4px',
                        fontSize: '12px',
                        fontWeight: '600',
                      }}>
                        ★ {m.averageRating}/10
                      </div>
                    )}
                  </div>
                  <div className="movie-card-body">
                    <h3 style={{ marginBottom: '4px', fontSize: '14px', fontWeight: '600' }}>{m.title}</h3>
                    <p className="muted small">{m.genre}</p>
                    <p className="muted small">{m.duration} min · {m.language}</p>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </>
      )}

      {/* Security Tab */}
      {activeTab === 'security' && (
        <div className="profile-card">
          <div style={{ marginBottom: '24px' }}>
            <h3 style={{ marginBottom: '12px' }}>Password & Security</h3>
            {!showPasswordForm ? (
              <button type="button" className="btn btn-sm" onClick={() => setShowPasswordForm(true)}>
                Change Password
              </button>
            ) : (
              <form onSubmit={changePassword}>
                <label>
                  Current Password
                  <input
                    type="password"
                    value={passwordForm.oldPassword}
                    onChange={(e) => setPasswordForm((f) => ({ ...f, oldPassword: e.target.value }))}
                    required
                  />
                </label>
                <label>
                  New Password
                  <input
                    type="password"
                    value={passwordForm.newPassword}
                    onChange={(e) => setPasswordForm((f) => ({ ...f, newPassword: e.target.value }))}
                    required
                  />
                </label>
                <label>
                  Confirm New Password
                  <input
                    type="password"
                    value={passwordForm.confirmPassword}
                    onChange={(e) => setPasswordForm((f) => ({ ...f, confirmPassword: e.target.value }))}
                    required
                  />
                </label>
                {passwordError && <span className="field-error">{passwordError}</span>}
                <div className="btn-row" style={{ justifyContent: 'flex-start' }}>
                  <button type="submit" className="btn btn-sm" disabled={saving}>
                    {saving ? 'Updating…' : 'Update Password'}
                  </button>
                  <button type="button" className="btn btn-outline btn-sm" onClick={() => setShowPasswordForm(false)}>
                    Cancel
                  </button>
                </div>
              </form>
            )}
          </div>
          <hr style={{ margin: '24px 0', border: 'none', borderTop: '1px solid #e0e0e0' }} />
          <div>
            <h3 style={{ marginBottom: '12px' }}>Session Management</h3>
            <p className="muted small">Last login: {user.lastLogin ? new Date(user.lastLogin).toLocaleString('en-IN') : 'Unknown'}</p>
            <button type="button" className="btn btn-outline btn-sm" onClick={logout} style={{ marginTop: '12px' }}>
              Logout
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
