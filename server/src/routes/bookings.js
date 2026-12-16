import { Router } from 'express';
import crypto from 'crypto';
import Booking, { generateTicketCode } from '../models/Booking.js';
import Show, {
  seatLabelsFor,
  buildOrderTotals,
  hasStarted,
  showStartsAt,
} from '../models/Show.js';
import User from '../models/User.js';
import Movie from '../models/Movie.js';
import { protect, adminOnly } from '../middleware/auth.js';
import { asyncHandler } from '../middleware/error.js';
import { expirePendingBookings, HOLD_MINUTES } from '../utils/holds.js';
import { sendTicketEmail } from '../utils/sendTicketEmail.js';
import { sendCancellationEmail } from '../utils/sendCancellationEmail.js';
import { sendTicketSms, sendCancellationSms } from '../utils/sms.js';
import { sendTicketWhatsApp, sendCancellationWhatsApp } from '../utils/whatsapp.js';
import { generateTicketPDF } from '../utils/generateTicketPDF.js';
import { getCombo } from '../utils/combos.js';
import { resolvePromo } from '../utils/promos.js';
import PromoCode from '../models/PromoCode.js';
import { parsePagination, buildPaginationMeta } from '../utils/pagination.js';

const router = Router();

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// F&B add-ons are validated against the fixed catalogue, never client prices.
const parseAddons = (addons) => {
  if (!Array.isArray(addons)) return { error: 'addons must be an array of { code, qty }.' };
  const addonItems = [];
  for (const a of addons) {
    const combo = getCombo(a?.code);
    if (!combo) {
      return { error: `Unknown add-on: ${a?.code || '(missing code)'}.` };
    }
    const qty = Number(a.qty);
    if (!Number.isInteger(qty) || qty < 1 || qty > 5) {
      return { error: `Quantity for ${combo.name} must be between 1 and 5.` };
    }
    if (addonItems.some((i) => i.code === combo.code)) {
      return { error: `Duplicate add-on: ${combo.name}.` };
    }
    addonItems.push({ code: combo.code, name: combo.name, qty, unitPrice: combo.price });
  }
  return { addonItems };
};

const populateBooking = [
  { path: 'show', populate: [{ path: 'movie' }, { path: 'theatre', select: 'city name' }] },
  { path: 'user', select: 'name email mobile' },
];

// POST /api/bookings — reserve seats (with optional F&B add-ons and promo code);
// booking stays pending until paid
router.post(
  '/',
  protect,
  asyncHandler(async (req, res) => {
    await expirePendingBookings();
    const { showId, seats, addons = [], promoCode } = req.body;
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

    const { addonItems, error: addonError } = parseAddons(addons);
    if (addonError) {
      return res.status(400).json({ message: addonError });
    }

    const show = await Show.findById(showId)
      .populate('movie', 'title')
      .populate('theatre', 'city name');
    if (!show) return res.status(404).json({ message: 'Show not found.' });
    if (hasStarted(show)) {
      return res.status(400).json({ message: 'This show has already started. Booking is closed.' });
    }

    const baseLabels = seatLabelsFor(show.totalSeats);
    const validLabels = new Set(baseLabels);
    const existingRows = new Set(baseLabels.map((l) => l[0]));
    for (const r of existingRows) {
      for (let n = 1; n <= 15; n++) validLabels.add(`${r}${n}`);
    }
    const invalid = uniqueSeats.filter((s) => !validLabels.has(s));
    if (invalid.length) {
      return res.status(400).json({ message: `Invalid seats: ${invalid.join(', ')}` });
    }

    const baseTotals = buildOrderTotals({ show, seats: uniqueSeats, addons: addonItems });
    const { promo, error: promoError } = await resolvePromo(
      promoCode,
      baseTotals.ticketSubtotal + baseTotals.addonsTotal
    );
    if (promoError) {
      return res.status(400).json({ message: promoError });
    }
    const priceBreakdown = promo
      ? buildOrderTotals({ show, seats: uniqueSeats, addons: addonItems, promo })
      : baseTotals;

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
        ticketCode: generateTicketCode(),
        movieTitle: show.movie?.title || '',
        screen: show.screen || '',
        theatreName: show.theatre?.name || '',
        city: show.theatre?.city || show.city || '',
        showDate: show.date || '',
        showTime: show.time || '',
        seats: uniqueSeats,
        totalAmount: priceBreakdown.grandTotal,
        priceBreakdown,
        status: 'pending',
        expiresAt: new Date(Date.now() + HOLD_MINUTES * 60 * 1000),
      });
      if (promo) {
        // Count the use; harmless if the hold later expires (code stays valid).
        await promo.updateOne({ $inc: { usedCount: 1 } });
      }
      res.status(201).json({ booking: await booking.populate(populateBooking) });
    } catch (err) {
      // Release the seats if the booking record could not be created.
      await Show.findByIdAndUpdate(show._id, { $pull: { bookedSeats: { $in: uniqueSeats } } });
      throw err;
    }
  })
);

// GET /api/bookings/my — the logged-in user's booking history (with optional tab & pagination)
router.get(
  '/my',
  protect,
  asyncHandler(async (req, res) => {
    await expirePendingBookings();
    const { tab } = req.query;
    const paging = parsePagination(req.query, 10);
    const allBookings = await Booking.find({ user: req.user._id })
      .populate(populateBooking)
      .sort({ createdAt: -1 });

    const now = Date.now();
    const isUpcoming = (b) =>
      (b.status === 'confirmed' || b.status === 'pending') &&
      b.show?.date &&
      b.show?.time &&
      showStartsAt(b.show).getTime() >= now;

    const upcoming = allBookings.filter(isUpcoming);
    const history = allBookings.filter((b) => !isUpcoming(b));

    const source = tab === 'upcoming' ? upcoming : tab === 'history' ? history : allBookings;
    const counts = { upcoming: upcoming.length, history: history.length, total: allBookings.length };

    if (!paging) {
      return res.json({
        bookings: source,
        counts,
        pagination: buildPaginationMeta(1, Math.max(1, source.length), source.length),
      });
    }

    const sliced = source.slice(paging.skip, paging.skip + paging.limit);
    res.json({
      bookings: sliced,
      counts,
      pagination: buildPaginationMeta(paging.page, paging.limit, source.length),
    });
  })
);

// GET /api/bookings — admin: all bookings across the system (searchable, filterable, paginated)
router.get(
  '/',
  protect,
  adminOnly,
  asyncHandler(async (req, res) => {
    await expirePendingBookings();
    const { search, status } = req.query;
    const filter = {};

    if (status && status !== 'all') {
      filter.status = status;
    }

    if (search && search.trim()) {
      const rx = new RegExp(escapeRegex(search.trim()), 'i');
      const [matchingUsers, matchingMovies] = await Promise.all([
        User.find({ $or: [{ name: rx }, { email: rx }] }).select('_id'),
        Movie.find({ title: rx }).select('_id'),
      ]);
      const matchingShows = matchingMovies.length
        ? await Show.find({ movie: { $in: matchingMovies.map((m) => m._id) } }).select('_id')
        : [];

      filter.$or = [
        { ticketCode: rx },
        { movieTitle: rx },
        { user: { $in: matchingUsers.map((u) => u._id) } },
        { show: { $in: matchingShows.map((s) => s._id) } },
      ];
    }

    const paging = parsePagination(req.query, 10);
    if (!paging) {
      const bookings = await Booking.find(filter).populate(populateBooking).sort({ createdAt: -1 });
      return res.json({
        bookings,
        pagination: buildPaginationMeta(1, Math.max(1, bookings.length), bookings.length),
      });
    }

    const [total, bookings] = await Promise.all([
      Booking.countDocuments(filter),
      Booking.find(filter)
        .populate(populateBooking)
        .sort({ createdAt: -1 })
        .skip(paging.skip)
        .limit(paging.limit),
    ]);

    res.json({
      bookings,
      pagination: buildPaginationMeta(paging.page, paging.limit, total),
    });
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

// PATCH /api/bookings/:id — owner: update F&B add-ons and/or promo code on a pending
// booking (e.g. from the payment page); totals are recomputed server-side
router.patch(
  '/:id',
  protect,
  asyncHandler(async (req, res) => {
    await expirePendingBookings();
    const booking = await Booking.findById(req.params.id).populate(populateBooking);
    if (!booking) return res.status(404).json({ message: 'Booking not found.' });
    if (String(booking.user._id) !== String(req.user._id)) {
      return res.status(403).json({ message: 'You can only modify your own bookings.' });
    }
    if (booking.status !== 'pending') {
      return res.status(400).json({
        message: 'Only pending bookings can be updated. This one is already ' + booking.status + '.',
      });
    }

    const { addons = [], promoCode = null } = req.body;
    const { addonItems, error: addonError } = parseAddons(addons);
    if (addonError) return res.status(400).json({ message: addonError });

    const show = booking.show;
    const baseTotals = buildOrderTotals({ show, seats: booking.seats, addons: addonItems });
    const { promo, error: promoError } = await resolvePromo(
      promoCode ? String(promoCode) : null,
      baseTotals.ticketSubtotal + baseTotals.addonsTotal
    );
    if (promoError) return res.status(400).json({ message: promoError });
    const priceBreakdown = promo
      ? buildOrderTotals({ show, seats: booking.seats, addons: addonItems, promo })
      : baseTotals;

    const oldCode = booking.priceBreakdown?.promoCode || null;
    const newCode = promo ? promo.code : null;
    booking.priceBreakdown = priceBreakdown;
    booking.totalAmount = priceBreakdown.grandTotal;
    await booking.save();

    if (oldCode !== newCode) {
      if (oldCode) {
        await PromoCode.updateOne({ code: oldCode, usedCount: { $gt: 0 } }, { $inc: { usedCount: -1 } });
      }
      if (newCode) {
        await promo.updateOne({ $inc: { usedCount: 1 } });
      }
    }
    res.json({ booking: await booking.populate(populateBooking) });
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
    if (!booking.ticketCode) {
      booking.ticketCode = generateTicketCode();
    }
    booking.payment = {
      method: req.body.method,
      transactionId: `TXN${crypto.randomBytes(6).toString('hex').toUpperCase()}`,
      paidAt: new Date(),
    };
    booking.expiresAt = undefined;
    await booking.save();

    const populated = await booking.populate(populateBooking);
    // Backfill snapshot fields if booking was created before snapshot fields existed.
    if (!populated.movieTitle && populated.show) {
      populated.movieTitle = populated.show.movie?.title || '';
      populated.screen = populated.show.screen || '';
      populated.showDate = populated.show.date || '';
      populated.showTime = populated.show.time || '';
      populated.theatreName = populated.show.theatre?.name || '';
      populated.city = populated.show.theatre?.city || populated.show.city || '';
      await populated.save();
    }

    // Generate PDF first (used for both email and WhatsApp)
    let pdfBuffer;
    try {
      pdfBuffer = await generateTicketPDF(populated);
    } catch (err) {
      console.warn(`[Booking.pay] Failed to generate PDF: ${err.message}`);
      pdfBuffer = null;
    }

    const [emailResult, smsResult, waResult] = await Promise.allSettled([
      sendTicketEmail(populated),
      sendTicketSms(populated),
      sendTicketWhatsApp(populated, pdfBuffer),
    ]);
    const emailSent    = emailResult.status === 'fulfilled' && emailResult.value?.sent;
    const smsSent      = smsResult.status   === 'fulfilled' && smsResult.value?.sent;
    const whatsappSent = waResult.status    === 'fulfilled' && waResult.value?.sent;
    if (emailSent) {
      populated.emailSentAt = new Date();
      await populated.save();
    }
    res.json({ booking: populated, emailSent, smsSent, whatsappSent });
  })
);

// POST /api/bookings/:id/send-email — admin manually sends/resends ticket email to user
router.post(
  '/:id/send-email',
  protect,
  adminOnly,
  asyncHandler(async (req, res) => {
    const booking = await Booking.findById(req.params.id).populate(populateBooking);
    if (!booking) return res.status(404).json({ message: 'Booking not found.' });
    if (booking.status !== 'confirmed') {
      return res.status(400).json({ message: 'Only confirmed bookings can be emailed as tickets.' });
    }
    if (!booking.ticketCode) {
      booking.ticketCode = generateTicketCode();
      await booking.save();
    }

    const emailResult = await sendTicketEmail(booking);
    if (!emailResult.sent) {
      return res.status(502).json({
        message: emailResult.reason || 'Failed to send ticket email.',
        emailSent: false,
      });
    }

    booking.emailSentAt = new Date();
    await booking.save();
    res.json({
      booking,
      emailSent: true,
      message: `Ticket sent to ${booking.user?.email}`,
    });
  })
);

// Refund policy: full refund 24+ hours before showtime, 50% between 2–24 hours.
// Cancellation itself is closed within 2 hours of showtime for users.
export const refundForCancellation = (show, totalAmount) => {
  const hoursUntilShow = (showStartsAt(show).getTime() - Date.now()) / (60 * 60 * 1000);
  if (hoursUntilShow >= 24) return { policy: 'full', amount: totalAmount };
  return { policy: 'half', amount: Math.round(totalAmount * 0.5) };
};

// PATCH /api/bookings/:id/cancel — owner cancels a booking; seats are released
// and a refund (full/50%) is processed against the original payment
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
    const show = await Show.findById(booking.show).populate('movie', 'title');
    if (!show || hasStarted(show)) {
      return res.status(400).json({
        message: 'Cannot cancel a booking for a show that has already started.',
      });
    }
    if (booking.status === 'confirmed' && req.user.role !== 'admin') {
      const startsAt = showStartsAt(show);
      if (startsAt.getTime() - Date.now() < 2 * 60 * 60 * 1000) {
        return res.status(400).json({
          message: 'Cancellation is closed within 2 hours of showtime.',
        });
      }
    }

    // Refund only applies to paid (confirmed) bookings.
    let refund = { policy: 'none', amount: 0, processedAt: new Date() };
    if (booking.status === 'confirmed') {
      const computed = refundForCancellation(show, booking.totalAmount || 0);
      refund = { ...computed, processedAt: new Date() };
    }

    booking.status = 'cancelled';
    booking.expiresAt = undefined;
    booking.refund = refund;
    await booking.save();
    await Show.findByIdAndUpdate(booking.show, {
      $pull: { bookedSeats: { $in: booking.seats } },
    });

    const populated = await booking.populate(populateBooking);
    const [emailResult, cancelSmsResult, cancelWaResult] = await Promise.allSettled([
      sendCancellationEmail(populated),
      sendCancellationSms(populated),
      sendCancellationWhatsApp(populated),
    ]);
    const emailSent    = emailResult.status    === 'fulfilled' && emailResult.value?.sent;
    const smsSent      = cancelSmsResult.status === 'fulfilled' && cancelSmsResult.value?.sent;
    const whatsappSent = cancelWaResult.status  === 'fulfilled' && cancelWaResult.value?.sent;
    res.json({
      booking: populated,
      refund: { policy: refund.policy, amount: refund.amount },
      emailSent,
      smsSent,
      whatsappSent,
      message: `Booking cancelled. ${refund.amount > 0 ? `Refund of ₹${refund.amount} initiated.` : 'No refund due.'}`,
    });
  })
);

export default router;