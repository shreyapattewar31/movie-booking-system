import { Router } from 'express';
import Show, { seatLabelsFor, seatPricesFor, seatTier, CONVENIENCE_FEE_RATE } from '../models/Show.js';
import Movie from '../models/Movie.js';
import Booking from '../models/Booking.js';
import { protect, adminOnly } from '../middleware/auth.js';
import { asyncHandler } from '../middleware/error.js';
import { expirePendingBookings } from '../utils/holds.js';

const router = Router();

// GET /api/shows?movieId=... — public list (optionally filtered by movie)
router.get(
  '/',
  asyncHandler(async (req, res) => {
    await expirePendingBookings();
    const filter = req.query.movieId ? { movie: req.query.movieId } : {};
    const shows = await Show.find(filter).populate('movie').sort({ date: 1, time: 1 });
    res.json({ shows });
  })
);

// GET /api/shows/:id — public detail incl. seat map info
router.get(
  '/:id',
  asyncHandler(async (req, res) => {
    await expirePendingBookings();
    const show = await Show.findById(req.params.id).populate('movie');
    if (!show) return res.status(404).json({ message: 'Show not found.' });
    const seatPrices = seatPricesFor(show);
    const seatTiers = Object.fromEntries(
      Object.keys(seatPrices).map((label) => [label, seatTier(label)])
    );
    res.json({
      show,
      seatLabels: show.seatLabels(),
      bookedSeats: show.bookedSeats,
      seatPrices,
      seatTiers,
      convenienceFeeRate: CONVENIENCE_FEE_RATE,
    });
  })
);

// POST /api/shows — admin only
router.post(
  '/',
  protect,
  adminOnly,
  asyncHandler(async (req, res) => {
    const { movie, date, time, screen, totalSeats, pricing } = req.body;
    const movieDoc = await Movie.findById(movie);
    if (!movieDoc) return res.status(400).json({ message: 'Selected movie does not exist.' });
    const clash = await Show.findOne({ date, time, screen });
    if (clash) {
      return res
        .status(409)
        .json({ message: 'Another show is already scheduled on this screen at the same date/time.' });
    }
    const show = await Show.create({ movie, date, time, screen, totalSeats, pricing });
    res.status(201).json({ show: await show.populate('movie') });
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

    const { movie, date, time, screen, totalSeats, pricing } = req.body;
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
    const newDate = date ?? show.date;
    const newTime = time ?? show.time;
    const newScreen = screen ?? show.screen;
    const clash = await Show.findOne({
      _id: { $ne: show._id },
      date: newDate,
      time: newTime,
      screen: newScreen,
    });
    if (clash) {
      return res
        .status(409)
        .json({ message: 'Another show is already scheduled on this screen at the same date/time.' });
    }
    if (movie) {
      const movieDoc = await Movie.findById(movie);
      if (!movieDoc) return res.status(400).json({ message: 'Selected movie does not exist.' });
      show.movie = movie;
    }
    show.date = newDate;
    show.time = newTime;
    show.screen = newScreen;
    if (totalSeats !== undefined) show.totalSeats = totalSeats;
    if (pricing) {
      show.pricing = {
        silver: pricing.silver ?? show.pricing.silver,
        gold: pricing.gold ?? show.pricing.gold,
        recliner: pricing.recliner ?? show.pricing.recliner,
      };
    }
    await show.save();
    res.json({ show: await show.populate('movie') });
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