import { NavLink } from 'react-router-dom';

export default function AdminNav() {
  return (
    <div className="admin-nav">
      <NavLink to="/admin/movies">Movies</NavLink>
      <NavLink to="/admin/shows">Shows</NavLink>
      <NavLink to="/admin/bookings">All Bookings</NavLink>
    </div>
  );
}