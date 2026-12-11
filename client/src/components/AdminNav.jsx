import { NavLink } from 'react-router-dom';

export default function AdminNav() {
  return (
    <div className="admin-nav">
      <NavLink to="/admin" end>Overview</NavLink>
      <NavLink to="/admin/movies">Movies</NavLink>
      <NavLink to="/admin/theatres">Theatres</NavLink>
      <NavLink to="/admin/shows">Shows</NavLink>
      <NavLink to="/admin/bookings">All Bookings</NavLink>
      <NavLink to="/admin/blogs">Blogs</NavLink>
      <NavLink to="/admin/users">Users</NavLink>
    </div>
  );
}