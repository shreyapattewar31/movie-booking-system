import { Routes, Route, Navigate } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import { LocationProvider } from './context/LocationContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import { RequireAuth, RequireAdmin } from './components/RouteGuards';
import Login from './pages/Login';
import Register from './pages/Register';
import Movies from './pages/Movies';
import ExploreMovies from './pages/ExploreMovies';
import MovieDetail from './pages/MovieDetail';
import TheatresPage from './pages/TheatresPage';
import WishlistPage from './pages/WishlistPage';
import Blogs from './pages/Blogs';
import BlogDetail from './pages/BlogDetail';
import KeywordIndexPage from './pages/KeywordIndexPage';
import KeywordPage from './pages/KeywordPage';
import Profile from './pages/Profile';
import SeatSelection from './pages/SeatSelection';
import PaymentPage from './pages/PaymentPage';
import TicketPage from './pages/TicketPage';
import MyBookings from './pages/MyBookings';
import SeoLanding from './pages/SeoLanding';
import AdminMovies from './pages/admin/AdminMovies';
import AdminShows from './pages/admin/AdminShows';
import AdminTheatres from './pages/admin/AdminTheatres';
import AdminBookings from './pages/admin/AdminBookings';
import AdminBlogs from './pages/admin/AdminBlogs';
import AdminUsers from './pages/admin/AdminUsers';
import AdminDashboard from './pages/admin/AdminDashboard';
import PersonProfile from './pages/PersonProfile';
import BuyTickets from './pages/BuyTickets';

export default function App() {
  return (
    <HelmetProvider>
      <LocationProvider>
        <Navbar />
        <main className="container">
          <Routes>
            <Route path="/" element={<Movies />} />
            <Route path="/explore/:slug" element={<ExploreMovies />} />
            <Route path="/movies/:id" element={<MovieDetail />} />
            <Route path="/movies/:id/buytickets" element={<BuyTickets />} />
            <Route path="/theatres" element={<TheatresPage />} />
            <Route path="/movies-in/:city" element={<SeoLanding />} />
            <Route path="/keywords" element={<KeywordIndexPage />} />
            <Route path="/keywords/:slug" element={<KeywordPage />} />
            <Route path="/person/:slug" element={<PersonProfile />} />
            <Route path="/blogs" element={<Blogs />} />
            <Route path="/blogs/:slug" element={<BlogDetail />} />
            <Route path="/profile/:id" element={<Profile />} />
            <Route
              path="/profile"
              element={
                <RequireAuth>
                  <Profile />
                </RequireAuth>
              }
            />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route
              path="/shows/:id/book"
              element={
                <RequireAuth>
                  <SeatSelection />
                </RequireAuth>
              }
            />
            <Route
              path="/bookings/:id/pay"
              element={
                <RequireAuth>
                  <PaymentPage />
                </RequireAuth>
              }
            />
            <Route
              path="/bookings/:id/ticket"
              element={
                <RequireAuth>
                  <TicketPage />
                </RequireAuth>
              }
            />
            <Route
              path="/my-bookings"
              element={
                <RequireAuth>
                  <MyBookings />
                </RequireAuth>
              }
            />
            <Route
              path="/wishlist"
              element={
                <RequireAuth>
                  <WishlistPage />
                </RequireAuth>
              }
            />
            <Route
              path="/admin/movies"
              element={
                <RequireAdmin>
                  <AdminMovies />
                </RequireAdmin>
              }
            />
            <Route
              path="/admin/shows"
              element={
                <RequireAdmin>
                  <AdminShows />
                </RequireAdmin>
              }
            />
            <Route
              path="/admin/theatres"
              element={
                <RequireAdmin>
                  <AdminTheatres />
                </RequireAdmin>
              }
            />
            <Route
              path="/admin/bookings"
              element={
                <RequireAdmin>
                  <AdminBookings />
                </RequireAdmin>
              }
            />
            <Route
              path="/admin/blogs"
              element={
                <RequireAdmin>
                  <AdminBlogs />
                </RequireAdmin>
              }
            />
            <Route
              path="/admin/users"
              element={
                <RequireAdmin>
                  <AdminUsers />
                </RequireAdmin>
              }
            />
            <Route
              path="/admin"
              element={
                <RequireAdmin>
                  <AdminDashboard />
                </RequireAdmin>
              }
            />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
        <Footer />
      </LocationProvider>
    </HelmetProvider>
  );
}