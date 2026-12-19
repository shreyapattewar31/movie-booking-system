import { Router } from 'express';
import Movie from '../models/Movie.js';
import Show, { hasStarted } from '../models/Show.js';
import Booking from '../models/Booking.js';
import Person from '../models/Person.js';
import { seedPeople, linkRajaShivajiCast } from '../utils/seedPeople.js';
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

    // Revenue per day for the last 14 days (confirmed bookings only)
    const dateKey = (d) =>
      `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    const revenueByDay = [];
    const byDate = new Map();
    for (let i = 13; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const row = { date: dateKey(d), revenue: 0, tickets: 0 };
      revenueByDay.push(row);
      byDate.set(row.date, row);
    }
    for (const b of confirmed) {
      const row = byDate.get(dateKey(new Date(b.payment?.paidAt || b.createdAt)));
      if (row) {
        row.revenue += b.totalAmount || 0;
        row.tickets += b.seats?.length || 0;
      }
    }

    // Seat occupancy per show (most recent 10 shows)
    const occupancyByShow = shows
      .slice()
      .sort((a, b) => `${b.date} ${b.time}`.localeCompare(`${a.date} ${a.time}`))
      .slice(0, 10)
      .map((s) => ({
        showId: String(s._id),
        title: s.movie?.title || 'Unknown',
        date: s.date,
        time: s.time,
        screen: s.screen,
        booked: s.bookedSeats?.length || 0,
        total: s.totalSeats || 0,
        pct: s.totalSeats
          ? Math.round(((s.bookedSeats?.length || 0) / s.totalSeats) * 1000) / 10
          : 0,
      }));

    const totalRefunded = cancelled.reduce((sum, b) => sum + (b.refund?.amount || 0), 0);

    res.json({
      confirmedBookings: confirmed.length,
      cancelledBookings: cancelled.length,
      pendingBookings: pending.length,
      totalTicketsSold,
      totalRevenue,
      totalRefunded,
      activeMovies: movies.length,
      upcomingShows: upcomingShowsList.length,
      totalShows: shows.length,
      totalOccupiedSeats,
      totalCapacity,
      occupancyPercentage,
      topMovies,
      revenueByDay,
      occupancyByShow,
    });
  })
);

// POST /api/admin/seed-people — seed sample people and link to movies
router.post(
  '/seed-people',
  asyncHandler(async (req, res) => {
    const people = await seedPeople();
    
    // Link people to at least one movie (if movie exists)
    const movies = await Movie.find().limit(5);
    
    for (const person of people) {
      if (movies.length === 0) break;
      
      // For demonstration, add cast/crew to first movie
      const movie = movies[0];
      
      // Check if already added
      const alreadyCast = movie.cast?.some(c => String(c.slug) === person.slug);
      const alreadyCrew = movie.crew?.some(c => String(c.slug) === person.slug);
      
      if (!alreadyCast && !alreadyCrew) {
        // Add based on role
        if (person.roles.includes('Actor')) {
          movie.cast = movie.cast || [];
          movie.cast.push({
            personId: person._id,
            name: person.name,
            slug: person.slug,
            role: person.roles[0],
            characterOrCredit: person.name,
            photoUrl: person.photoUrl,
          });
        } else {
          movie.crew = movie.crew || [];
          movie.crew.push({
            personId: person._id,
            name: person.name,
            slug: person.slug,
            roles: person.roles,
            photoUrl: person.photoUrl,
          });
        }
      }
    }
    
    // Save the updated movie
    if (movies.length > 0) {
      await movies[0].save();
    }

    // Also link Raja Shivaji cast to Raja Shivaji movie
    const rajaResult = await linkRajaShivajiCast();
    
    res.json({
      message: 'People seeded successfully',
      count: people.length,
      linked: movies.length > 0,
      rajaShivaji: rajaResult,
    });
  })
);

export default router;
