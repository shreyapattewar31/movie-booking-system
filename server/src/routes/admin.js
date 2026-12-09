import { Router } from 'express';
import Movie from '../models/Movie.js';
import Show, { hasStarted } from '../models/Show.js';
import Booking from '../models/Booking.js';
import { protect, adminOnly } from '../middleware/auth.js';
import { asyncHandler } from '../middleware/error.js';
import { expirePendingBookings } from '../utils/holds.js';

const router = Router();

router.use(protect, adminOnly);

// GET /api/admin/stats — KPI overview, seat occupancy, and top movies
router.get(
  '/stats',
  asyncHandler(async (req, res) => {
    await expirePendingBookings();

    const [movies, shows, bookings] = await Promise.all([
      Movie.find().select('title'),
      Show.find().populate('movie', 'title'),
      Booking.find().populate({ path: 'show', populate: { path: 'movie', select: 'title' } }),
    ]);

    const confirmed = bookings.filter((b) => b.status === 'confirmed');
    const cancelled = bookings.filter((b) => b.status === 'cancelled');
    const pending = bookings.filter((b) => b.status === 'pending');

    const totalRevenue = confirmed.reduce((sum, b) => sum + (b.totalAmount || 0), 0);
    const totalTicketsSold = confirmed.reduce((sum, b) => sum + (b.seats?.length || 0), 0);

    const upcomingShowsList = shows.filter((s) => !hasStarted(s));
    const totalCapacity = shows.reduce((sum, s) => sum + (s.totalSeats || 0), 0);
    const totalOccupiedSeats = shows.reduce((sum, s) => sum + (s.bookedSeats?.length || 0), 0);
    const occupancyPercentage = totalCapacity
      ? Math.round((totalOccupiedSeats / totalCapacity) * 1000) / 10
      : 0;

    // Top-performing movies by tickets sold and confirmed revenue
    const movieStats = new Map();
    for (const b of confirmed) {
      const movieId = String(b.show?.movie?._id || b.movieTitle || 'unknown');
      const title = b.show?.movie?.title || b.movieTitle || 'Unknown Movie';
      const entry = movieStats.get(movieId) || {
        movieId,
        title,
        ticketsSold: 0,
        bookingsCount: 0,
        revenue: 0,
      };
      entry.ticketsSold += b.seats?.length || 0;
      entry.bookingsCount += 1;
      entry.revenue += b.totalAmount || 0;
      movieStats.set(movieId, entry);
    }

    const topMovies = Array.from(movieStats.values())
      .sort((a, b) => b.ticketsSold - a.ticketsSold || b.revenue - a.revenue)
      .slice(0, 5);

    res.json({
      confirmedBookings: confirmed.length,
      cancelledBookings: cancelled.length,
      pendingBookings: pending.length,
      totalTicketsSold,
      totalRevenue,
      activeMovies: movies.length,
      upcomingShows: upcomingShowsList.length,
      totalShows: shows.length,
      totalOccupiedSeats,
      totalCapacity,
      occupancyPercentage,
      topMovies,
    });
  })
);

export default router;
