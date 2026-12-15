import { useEffect, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import api from '../api';
import { useAuth } from '../context/AuthContext';
import { useLocationContext } from '../context/LocationContext';
import Modal from './Modal';
import LocationFields from './LocationFields';
import { ErrorMsg } from './Feedback';

export default function Navbar() {
  const { user, logout } = useAuth();
  const {
    location,
    locationLabel,
    locating,
    locationError,
    pickerOpen,
    setPickerOpen,
    promptLocation,
    selectManualLocation,
    clearLocation,
  } = useLocationContext();
  const navigate = useNavigate();
  const [wishlistCount, setWishlistCount] = useState(0);
  const [manualForm, setManualForm] = useState({ state: '', city: '', pincode: '' });

  const refreshWishlistCount = () => {
    if (!user) {
      setWishlistCount(0);
      return;
    }
    api
      .get('/wishlist')
      .then(({ data }) => {
        const count = (data.wishlist?.movies || []).filter((m) => m.movie).length;
        setWishlistCount(count);
      })
      .catch(() => {});
  };

  useEffect(() => {
    refreshWishlistCount();
  }, [user]);

  useEffect(() => {
    const onUpdate = () => refreshWishlistCount();
    window.addEventListener('wishlist-updated', onUpdate);
    return () => window.removeEventListener('wishlist-updated', onUpdate);
  }, [user]);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const applyManual = async (e) => {
    e.preventDefault();
    if (!manualForm.state && !manualForm.city && !manualForm.pincode) return;
    await selectManualLocation(manualForm);
  };

  return (
    <>
      <header className="navbar">
        <Link to="/" className="brand">
          Movie <span>Booking</span> System
        </Link>
        <nav className="nav-links">
          <NavLink to="/">Movies</NavLink>
          <NavLink to="/theatres">Theatres</NavLink>
          <NavLink to="/blogs">Blogs</NavLink>
          {user && <NavLink to="/my-bookings">My Bookings</NavLink>}
          {user?.role === 'admin' && <NavLink to="/admin">Admin</NavLink>}
        </nav>
        <div className="nav-auth">
          <button
            type="button"
            className={`btn btn-outline btn-sm nav-location-btn ${location.status === 'allowed' || location.status === 'manual' ? 'active' : ''}`}
            onClick={() => setPickerOpen(true)}
            title="Set your city, PIN code, or detect nearby theatres"
          >
            📍 {locating ? 'Locating…' : locationLabel}
          </button>

          <Link
            to={user ? '/wishlist' : '/login'}
            className="btn btn-outline btn-sm nav-wishlist-btn"
            title="View your wishlisted movies"
          >
            ❤️ Wishlist{user && wishlistCount > 0 ? ` (${wishlistCount})` : ''}
          </Link>

          {user ? (
            <>
              <Link className="nav-user" to={`/profile/${user.id}`}>
                {user.name} {user.role === 'admin' && <em className="badge">admin</em>}
              </Link>
              <button className="btn btn-outline btn-sm" onClick={handleLogout}>
                Logout
              </button>
            </>
          ) : (
            <>
              <Link className="btn btn-outline btn-sm" to="/login">
                Login
              </Link>
              <Link className="btn btn-sm" to="/register">
                Register
              </Link>
            </>
          )}
        </div>
      </header>

      {pickerOpen && (
        <Modal title="Select Your Location" onClose={() => setPickerOpen(false)}>
          <div className="location-modal-body">
            <p className="muted small">
              Allow browser location to find real theatres near you (like Katraj, Pune), or select your State, City, or 6-digit PIN code.
            </p>
            <div className="location-detect-row">
              <button
                type="button"
                className="btn"
                disabled={locating}
                onClick={() => promptLocation({ askNotification: true })}
              >
                {locating ? 'Detecting location…' : '📍 Detect My Location'}
              </button>
              {location.status !== 'idle' && (
                <button type="button" className="btn btn-outline btn-sm" onClick={clearLocation}>
                  Reset
                </button>
              )}
            </div>

            {locationError && <ErrorMsg message={locationError} />}

            <form onSubmit={applyManual} className="location-manual-form">
              <LocationFields
                value={manualForm}
                onChange={(patch) => setManualForm((prev) => ({ ...prev, ...patch }))}
              />
              <button
                type="submit"
                className="btn btn-block"
                disabled={locating || (!manualForm.state && !manualForm.city && !manualForm.pincode)}
              >
                {locating ? 'Finding theatres…' : 'Find Theatres Here'}
              </button>
            </form>
          </div>
        </Modal>
      )}
    </>
  );
}
