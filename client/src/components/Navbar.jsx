import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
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
        {user ? (
          <>
            <Link className="nav-user" to={`/profile/${user.id}`}>
              {user.name} {user.role === 'admin' && <em className="badge">admin</em>}
            </Link>
            <button className="btn btn-outline" onClick={handleLogout}>
              Logout
            </button>
          </>
        ) : (
          <>
            <Link className="btn btn-outline" to="/login">
              Login
            </Link>
            <Link className="btn" to="/register">
              Register
            </Link>
          </>
        )}
      </div>
    </header>
  );
}