import { Router } from 'express';
import Booking from '../models/Booking.js';
import Show, { seatLabelsFor } from '../models/Show.js';
import { protect, adminOnly } from '../middleware/auth.js';
import { asyncHandler } from '../middleware/error.js';

const router = Router();

const populateBooking = [
  { path: 'show', populate: { path: 'movie' } },
  { path: 'user', select: 'name email' },
];

// POST /api/bookings — authenticated users book seats for a show
router.post(
  '/',
  protect,
  asyncHandler(async (req, res) => {
    const { showId, seats } = req.body;
    if (!showId || !Array.isArray(seats) || seats.length === 0) {
      return res.status(400).json({ message: 'showId and a non-empty seats array are required.' });
    }
    if (seats.length > 10) {
      return res.status(400).json({ message: 'You can book at most 10 seats per booking.' });
    }
    const uniqueSeats = [...new Set(seats)];
    if (uniqueSeats.length !== seats.length) {
      return res.status(400).json({ message: 'Duplicate seats in selection.' });
    }

    const show = await Show.findById(showId);
    if (!show) return res.status(404).json({ message: 'Show not found.' });

    const validLabels = new Set(seatLabelsFor(show.totalSeats));
    const invalid = uniqueSeats.filter((s) => !validLabels.has(s));
    if (invalid.length) {
      return res.status(400).json({ message: `Invalid seats: ${invalid.join(', ')}` });
    }

    // Atomic check-and-reserve: only succeeds if none of the seats are taken,
    // so two concurrent requests can never book the same seat.
    const reserved = await Show.findOneAndUpdate(
      { _id: show._id, bookedSeats: { $nin: uniqueSeats } },
      { $push: { bookedSeats: { $each: uniqueSeats } } },
      { new: true }
    );
    if (!reserved) {
      const taken = uniqueSeats.filter((s) => show.bookedSeats.includes(s));
      return res.status(409).json({
        message: `Seats already booked: ${taken.join(', ') || 'selection conflict'}. Please choose other seats.`,
      });
    }

    try {
      const booking = await Booking.create({
        user: req.user._id,
        show: show._id,
        seats: uniqueSeats,
        totalAmount: uniqueSeats.length * show.price,
      });
      res.status(201).json({ booking: await booking.populate(populateBooking) });
    } catch (err) {
      // Release the seats if the booking record could not be created.
      await Show.findByIdAndUpdate(show._id, { $pull: { bookedSeats: { $in: uniqueSeats } } });
      throw err;
    }
  })
);

// GET /api/bookings/my — the logged-in user's booking history
router.get(
  '/my',
  protect,
  asyncHandler(async (req, res) => {
    const bookings = await Booking.find({ user: req.user._id })
      .populate(populateBooking)
      .sort({ createdAt: -1 });
    res.json({ bookings });
  })
);

// GET /api/bookings — admin: all bookings across the system
router.get(
  '/',
  protect,
  adminOnly,
  asyncHandler(async (req, res) => {
    const bookings = await Booking.find()
      .populate(populateBooking)
      .sort({ createdAt: -1 });
    res.json({ bookings });
  })
);

// PATCH /api/bookings/:id/cancel — owner cancels a booking, seats are released
router.patch(
  '/:id/cancel',
  protect,
  asyncHandler(async (req, res) => {
    const booking = await Booking.findById(req.params.id);
    if (!booking) return res.status(404).json({ message: 'Booking not found.' });
    if (String(booking.user) !== String(req.user._id) && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'You can only cancel your own bookings.' });
    }
    if (booking.status === 'cancelled') {
      return res.status(400).json({ message: 'Booking is already cancelled.' });
    }
    booking.status = 'cancelled';
    await booking.save();
    await Show.findByIdAndUpdate(booking.show, {
      $pull: { bookedSeats: { $in: booking.seats } },
    });
    res.json({ booking: await booking.populate(populateBooking) });
  })
);

export default router;