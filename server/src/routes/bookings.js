import { Router } from 'express';
import crypto from 'crypto';
import Booking from '../models/Booking.js';
import Show, { seatLabelsFor, totalForSeats } from '../models/Show.js';
import { protect, adminOnly } from '../middleware/auth.js';
import { asyncHandler } from '../middleware/error.js';
import { expirePendingBookings, HOLD_MINUTES } from '../utils/holds.js';

const router = Router();

const populateBooking = [
  { path: 'show', populate: { path: 'movie' } },
  { path: 'user', select: 'name email' },
];

// POST /api/bookings — reserve seats; booking stays pending until paid
router.post(
  '/',
  protect,
  asyncHandler(async (req, res) => {
    await expirePendingBookings();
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
        totalAmount: totalForSeats(show, uniqueSeats),
        status: 'pending',
        expiresAt: new Date(Date.now() + HOLD_MINUTES * 60 * 1000),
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
    await expirePendingBookings();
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
    await expirePendingBookings();
    const bookings = await Booking.find()
      .populate(populateBooking)
      .sort({ createdAt: -1 });
    res.json({ bookings });
  })
);

// GET /api/bookings/:id — owner or admin
router.get(
  '/:id',
  protect,
  asyncHandler(async (req, res) => {
    await expirePendingBookings();
    const booking = await Booking.findById(req.params.id).populate(populateBooking);
    if (!booking) return res.status(404).json({ message: 'Booking not found.' });
    if (String(booking.user._id) !== String(req.user._id) && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'You can only view your own bookings.' });
    }
    res.json({ booking });
  })
);

const validatePayment = ({ method, card, upiId }) => {
  if (method === 'card') {
    const number = String(card?.number || '').replace(/\s+/g, '');
    if (!/^\d{16}$/.test(number)) return 'Card number must be 16 digits.';
    if (!card?.name?.trim()) return 'Cardholder name is required.';
    if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(card?.expiry || '')) return 'Expiry must be in MM/YY format.';
    if (!/^\d{3}$/.test(card?.cvv || '')) return 'CVV must be 3 digits.';
    return null;
  }
  if (method === 'upi') {
    if (!/^[\w.\-]+@[a-zA-Z]+$/.test(upiId || '')) return 'Enter a valid UPI ID (e.g. name@bank).';
    return null;
  }
  return 'Payment method must be card or upi.';
};

// POST /api/bookings/:id/pay — simulated payment; confirms the booking on success
router.post(
  '/:id/pay',
  protect,
  asyncHandler(async (req, res) => {
    await expirePendingBookings();
    const booking = await Booking.findById(req.params.id);
    if (!booking) return res.status(404).json({ message: 'Booking not found.' });
    if (String(booking.user) !== String(req.user._id)) {
      return res.status(403).json({ message: 'You can only pay for your own bookings.' });
    }
    if (booking.status === 'confirmed') {
      return res.status(400).json({ message: 'Booking is already paid and confirmed.' });
    }
    if (booking.status !== 'pending') {
      return res.status(410).json({
        message: 'This booking has expired and the seats were released. Please book again.',
      });
    }

    const validationError = validatePayment(req.body);
    if (validationError) return res.status(400).json({ message: validationError });

    // Demo decline rule: cards ending 0000 or UPI IDs starting "fail@" are declined.
    const number = String(req.body.card?.number || '').replace(/\s+/g, '');
    const declined =
      (req.body.method === 'card' && number.endsWith('0000')) ||
      (req.body.method === 'upi' && req.body.upiId.toLowerCase().startsWith('fail@'));
    if (declined) {
      return res.status(402).json({
        message: 'Payment declined by the bank. Please try a different card or UPI ID.',
      });
    }

    booking.status = 'confirmed';
    booking.payment = {
      method: req.body.method,
      transactionId: `TXN${crypto.randomBytes(6).toString('hex').toUpperCase()}`,
      paidAt: new Date(),
    };
    booking.expiresAt = undefined;
    await booking.save();
    res.json({ booking: await booking.populate(populateBooking) });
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
    if (booking.status === 'cancelled' || booking.status === 'expired') {
      return res.status(400).json({ message: `Booking is already ${booking.status}.` });
    }
    if (booking.status === 'confirmed' && req.user.role !== 'admin') {
      const show = await Show.findById(booking.show);
      const startsAt = new Date(`${show.date}T${show.time}`);
      if (startsAt.getTime() - Date.now() < 2 * 60 * 60 * 1000) {
        return res.status(400).json({
          message: 'Cancellation is closed within 2 hours of showtime.',
        });
      }
    }
    booking.status = 'cancelled';
    booking.expiresAt = undefined;
    await booking.save();
    await Show.findByIdAndUpdate(booking.show, {
      $pull: { bookedSeats: { $in: booking.seats } },
    });
    res.json({ booking: await booking.populate(populateBooking) });
  })
);

export default router;