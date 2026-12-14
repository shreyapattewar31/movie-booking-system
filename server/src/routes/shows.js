import { Router } from 'express';
import Show, {
  seatLabelsFor,
  seatLabelsFromLayout,
  seatPricesFor,
  seatTier,
  seatTierForShow,
  CONVENIENCE_FEE_RATE,
  CLEANUP_BUFFER_MINUTES,
  TIER_LABELS,
  TAX_RATE,
} from '../models/Show.js';
import Movie from '../models/Movie.js';
import Theatre from '../models/Theatre.js';
import Booking from '../models/Booking.js';
import { protect, adminOnly } from '../middleware/auth.js';
import { asyncHandler } from '../middleware/error.js';
import { expirePendingBookings } from '../utils/holds.js';

const router = Router();

const parseTime = (date, time) => new Date(`${date}T${time}`).getTime();

// A screen is busy for the movie runtime plus a cleanup buffer.
const showWindow = (date, time, durationMinutes) => {
  const start = parseTime(date, time);
  return { start, end: start + (durationMinutes + CLEANUP_BUFFER_MINUTES) * 60000 };
};

const sameTarget = (a, b) =>
  String(a.theatre || '') === String(b.theatre || '') && a.screen === b.screen;

// Returns a user-facing message when the proposed show overlaps another one on
// the same screen, otherwise null.
const findOverlap = async ({ theatre, screen, date, time, durationMinutes, excludeId }) => {
  const candidates = await Show.find({ date, screen, ...(excludeId ? { _id: { $ne: excludeId } } : {}) })
    .populate('movie', 'title duration');
  const proposed = showWindow(date, time, durationMinutes);

  for (const s of candidates) {
    if (!sameTarget({ theatre, screen }, { theatre: s.theatre, screen: s.screen })) continue;
    const existing = showWindow(s.date, s.time, s.movie?.duration || 120);
    if (proposed.start < existing.end && existing.start < proposed.end) {
      const endAt = new Date(existing.end);
      const hh = String(endAt.getHours()).padStart(2, '0');
      const mm = String(endAt.getMinutes()).padStart(2, '0');
      return `Overlaps "${s.movie?.title || 'another show'}" at ${s.time} on ${s.screen} — ` +
        `that screen is busy until ${hh}:${mm} (runtime + ${CLEANUP_BUFFER_MINUTES} min cleanup).`;
    }
  }
  return null;
};

// GET /api/shows?movieId=...&city=...&theatreId=... — public list
router.get(
  '/',
  asyncHandler(async (req, res) => {
    await expirePendingBookings();
    const filter = {};
    if (req.query.movieId) filter.movie = req.query.movieId;
    if (req.query.city && req.query.city !== 'All') filter.city = req.query.city;
    if (req.query.theatreId) filter.theatre = req.query.theatreId;
    const shows = await Show.find(filter)
      .populate('movie')
      .populate('theatre', 'city name screens')
      .sort({ date: 1, time: 1 });
    res.json({ shows });
  })
);

// GET /api/shows/:id — public detail incl. seat map info and F&B catalogue
router.get(
  '/:id',
  asyncHandler(async (req, res) => {
    await expirePendingBookings();
    const show = await Show.findById(req.params.id)
      .populate('movie')
      .populate('theatre', 'city name screens');
    if (!show) return res.status(404).json({ message: 'Show not found.' });
    // GET /api/shows/:id — also return seat tier map respecting custom layout
    const seatPrices = seatPricesFor(show);
    const seatTiers = Object.fromEntries(
      Object.keys(seatPrices).map((label) => [label, seatTierForShow(label, show)])
    );
    const hasCustomLayout = show.layoutSnapshot && show.layoutSnapshot.length > 0;
    res.json({
      show,
      seatLabels: show.seatLabels(),
      bookedSeats: show.bookedSeats,
      seatPrices,
      seatTiers,
      tierLabels: TIER_LABELS,
      convenienceFeeRate: CONVENIENCE_FEE_RATE,
      taxRate: TAX_RATE,
      layoutSnapshot: hasCustomLayout ? show.layoutSnapshot : null,
    });
  })
);

// POST /api/shows — admin only
router.post(
  '/',
  protect,
  adminOnly,
  asyncHandler(async (req, res) => {
    const { movie, date, time, screen, totalSeats, pricing, theatre } = req.body;
    const movieDoc = await Movie.findById(movie);
    if (!movieDoc) return res.status(400).json({ message: 'Selected movie does not exist.' });

    let theatreDoc = null;
    if (theatre) {
      theatreDoc = await Theatre.findById(theatre);
      if (!theatreDoc) return res.status(400).json({ message: 'Selected theatre does not exist.' });
    }

    const overlap = await findOverlap({
      theatre: theatreDoc?._id || null,
      screen,
      date,
      time,
      durationMinutes: movieDoc.duration,
    });
    if (overlap) return res.status(409).json({ message: overlap });

    const show = await Show.create({
      movie,
      date,
      time,
      screen,
      totalSeats,
      pricing,
      theatre: theatreDoc?._id || null,
      city: theatreDoc?.city || '',
      // Snapshot the theatre's custom layout for this screen (if any).
      // The snapshot is stored with the show so the seat map stays stable
      // even if the theatre layout is later edited by an admin.
      layoutSnapshot: theatreDoc?.layoutForScreen(screen)?.rows || [],
    });
    res.status(201).json({ show: await show.populate(['movie', { path: 'theatre', select: 'city name screens' }]) });
  })
);

// PUT /api/shows/:id — admin only
router.put(
  '/:id',
  protect,
  adminOnly,
  asyncHandler(async (req, res) => {
    const show = await Show.findById(req.params.id);
    if (!show) return res.status(404).json({ message: 'Show not found.' });

    const { movie, date, time, screen, totalSeats, pricing, theatre } = req.body;
    if (totalSeats !== undefined && totalSeats < show.bookedSeats.length) {
      return res.status(400).json({
        message: `Cannot reduce total seats below already booked seats (${show.bookedSeats.length}).`,
      });
    }
    if (totalSeats !== undefined && totalSeats < show.totalSeats) {
      const valid = new Set(seatLabelsFor(totalSeats));
      const orphaned = show.bookedSeats.filter((s) => !valid.has(s));
      if (orphaned.length) {
        return res.status(400).json({
          message: `Cannot shrink layout: seats ${orphaned.join(', ')} are already booked.`,
        });
      }
    }

    if (movie) {
      const movieDoc = await Movie.findById(movie);
      if (!movieDoc) return res.status(400).json({ message: 'Selected movie does not exist.' });
      show.movie = movie;
    }
    let theatreDoc = null;
    if (theatre) {
      theatreDoc = await Theatre.findById(theatre);
      if (!theatreDoc) return res.status(400).json({ message: 'Selected theatre does not exist.' });
      show.theatre = theatreDoc._id;
      show.city = theatreDoc.city;
    } else if (theatre === null) {
      show.theatre = null;
      show.city = '';
    }

    const movieDoc = await Movie.findById(show.movie).select('title duration');
    const overlap = await findOverlap({
      theatre: show.theatre || null,
      screen: screen ?? show.screen,
      date: date ?? show.date,
      time: time ?? show.time,
      durationMinutes: movieDoc?.duration || 120,
      excludeId: show._id,
    });
    if (overlap) return res.status(409).json({ message: overlap });

    show.date = date ?? show.date;
    show.time = time ?? show.time;
    show.screen = screen ?? show.screen;
    if (totalSeats !== undefined) show.totalSeats = totalSeats;
    if (pricing) {
      show.pricing = {
        silver: pricing.silver ?? show.pricing.silver,
        gold: pricing.gold ?? show.pricing.gold,
        recliner: pricing.recliner ?? show.pricing.recliner,
      };
    }
    await show.save();
    res.json({ show: await show.populate(['movie', { path: 'theatre', select: 'city name screens' }]) });
  })
);

// DELETE /api/shows/:id — admin only; blocked when confirmed bookings exist
router.delete(
  '/:id',
  protect,
  adminOnly,
  asyncHandler(async (req, res) => {
    const show = await Show.findById(req.params.id);
    if (!show) return res.status(404).json({ message: 'Show not found.' });
    const activeBookings = await Booking.countDocuments({ show: show._id, status: 'confirmed' });
    if (activeBookings > 0) {
      return res.status(400).json({
        message: 'Cannot delete a show with confirmed bookings. Cancel the bookings first.',
      });
    }
    await Booking.deleteMany({ show: show._id });
    await show.deleteOne();
    res.json({ message: 'Show deleted.' });
  })
);

export default router;
