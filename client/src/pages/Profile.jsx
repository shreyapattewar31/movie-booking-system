import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api, { apiError } from '../api';
import { useAuth } from '../context/AuthContext';
import { ErrorMsg, Loader } from '../components/Feedback';
import LocationFields from '../components/LocationFields';

const initialsOf = (name) =>
  String(name || '?')
    .split(/\s+/)
    .map((w) => w[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

const Stat = ({ label, value }) => (
  <div className="profile-stat">
    <strong>{value}</strong>
    <span>{label}</span>
  </div>
);

function PublicProfile({ userId }) {
  const [profile, setProfile] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    api
      .get(`/users/profile/${userId}`)
      .then(({ data }) => setProfile(data.profile))
      .catch((err) => setError(apiError(err)))
      .finally(() => setLoading(false));
  }, [userId]);

  if (loading) return <Loader />;
  if (error) return <ErrorMsg message={error} />;
  if (!profile) return null;

  return (
    <div className="auth-card auth-card-wide profile-card">
      <div className="profile-head">
        <div className="avatar">{initialsOf(profile.name)}</div>
        <div>
          <h2>{profile.name}</h2>
          <p className="muted">
            {[profile.city, profile.state].filter(Boolean).join(', ') || 'Location not set'} · Member
            since {new Date(profile.memberSince).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })}
          </p>
        </div>
      </div>
      <div className="profile-stats">
        <Stat label="Tickets booked" value={profile.confirmedBookings} />
        <Stat label="Movies rated" value={profile.ratingsGiven} />
      </div>
    </div>
  );
}

function OwnProfile() {
  const { user, updateLocalUser } = useAuth();
  const [form, setForm] = useState({
    name: user.name || '',
    mobile: user.mobile || '',
    state: user.state || '',
    city: user.city || '',
    pincode: user.pincode || '',
  });
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const setField = (patch) => setForm((f) => ({ ...f, ...patch }));

  const save = async (ev) => {
    ev.preventDefault();
    setError('');
    setSaved(false);
    setLoading(true);
    try {
      const { data } = await api.patch('/users/me', form);
      updateLocalUser(data.user);
      setSaved(true);
    } catch (err) {
      setError(apiError(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-card auth-card-wide profile-card">
      <div className="profile-head">
        <div className="avatar">{initialsOf(user.name)}</div>
        <div>
          <h2>{user.name}</h2>
          <p className="muted">{user.email}</p>
        </div>
      </div>
      {error && <ErrorMsg message={error} />}
      {saved && <p className="success-msg">Profile updated.</p>}
      <form onSubmit={save} noValidate>
        <label>
          Full name
          <input type="text" value={form.name} onChange={(e) => setField({ name: e.target.value })} maxLength={60} />
        </label>
        <label>
          Mobile number
          <input
            type="tel"
            value={form.mobile}
            onChange={(e) => setField({ mobile: e.target.value.replace(/[^\d+]/g, '').slice(0, 13) })}
            placeholder="98XXXXXXXX"
          />
        </label>
        <LocationFields value={form} onChange={setField} />
        <button className="btn btn-block" disabled={loading}>
          {loading ? 'Saving…' : 'Save profile'}
        </button>
      </form>
      <p className="muted">
        Public view of your profile: <Link to={`/profile/${user.id}`}>/profile/{user.id}</Link>
      </p>
    </div>
  );
}

export default function Profile() {
  const { id } = useParams();
  const { user } = useAuth();
  if (id && id !== user?.id) return <PublicProfile userId={id} />;
  return <OwnProfile />;
}
