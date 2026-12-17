/**
 * Razorpay payment routes.
 *
 * Required env vars (server/.env):
 *   RAZORPAY_KEY_ID      — from Razorpay dashboard → Settings → API Keys
 *   RAZORPAY_KEY_SECRET  — keep this secret; never expose to the browser
 *
 * When these vars are absent the endpoints still work but return a clear error
 * so the client can fall back to the simulated payment form.
 *
 * Flow:
 *   1. POST /api/payments/razorpay/order  → creates a Razorpay order, returns {orderId, amount, currency, keyId}
 *   2. Browser opens Razorpay checkout with those values
 *   3. POST /api/payments/razorpay/verify → server verifies the HMAC signature,
 *      confirms the booking and fires ticket email + SMS + WhatsApp
 */

import { Router } from 'express';
import crypto from 'crypto';
import Razorpay from 'razorpay';
import Booking, { generateTicketCode } from '../models/Booking.js';
import { protect } from '../middleware/auth.js';
import { asyncHandler } from '../middleware/error.js';
import { expirePendingBookings } from '../utils/holds.js';
import { sendTicketEmail } from '../utils/sendTicketEmail.js';
import { sendTicketSms } from '../utils/sms.js';
import { sendTicketWhatsApp } from '../utils/whatsapp.js';

const router = Router();

// Lazily initialise the Razorpay instance so the server starts even if the
// keys are not yet configured (they just need to be present before checkout).
let _rzp = null;
const getRzp = () => {
  if (_rzp) return _rzp;
  const keyId     = process.env.RAZORPAY_KEY_ID?.trim();
  const keySecret = process.env.RAZORPAY_KEY_SECRET?.trim();
  if (!keyId || !keySecret) return null;
  _rzp = new Razorpay({ key_id: keyId, key_secret: keySecret });
  return _rzp;
};

// Shared population paths (mirrors bookings route).
const populateBooking = [
  { path: 'show', populate: [{ path: 'movie' }, { path: 'theatre', select: 'city name' }] },
  { path: 'user', select: 'name email mobile' },
];

// POST /api/payments/razorpay/order
// Creates a Razorpay order for the amount on a pending booking.
// Returns { orderId, amount, currency, keyId } to the browser.
router.post(
  '/razorpay/order',
  protect,
  asyncHandler(async (req, res) => {
    const rzp = getRzp();
    if (!rzp) {
      return res.status(503).json({
        message: 'Razorpay is not configured on this server. Set RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET.',
        razorpayConfigured: false,
      });
    }

    await expirePendingBookings();

    const { bookingId } = req.body;
    if (!bookingId) return res.status(400).json({ message: 'bookingId is required.' });

    const booking = await Booking.findById(bookingId);
    if (!booking) return res.status(404).json({ message: 'Booking not found.' });
    if (String(booking.user) !== String(req.user._id)) {
      return res.status(403).json({ message: 'You can only pay for your own bookings.' });
    }
    if (booking.status === 'confirmed') {
      return res.status(400).json({ message: 'Booking is already confirmed.' });
    }
    if (booking.status !== 'pending') {
      return res.status(410).json({ message: 'This booking has expired. Please book again.' });
    }

    // Razorpay amounts are in the smallest currency unit (paise for INR).
    const amountPaise = Math.round(booking.totalAmount * 100);

    const order = await rzp.orders.create({
      amount: amountPaise,
      currency: 'INR',
      receipt: String(booking._id),
      notes: {
        bookingId: String(booking._id),
        ticketCode: booking.ticketCode || '',
        movieTitle: booking.movieTitle || '',
      },
    });

    res.json({
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      keyId: process.env.RAZORPAY_KEY_ID.trim(),
      bookingId: String(booking._id),
      razorpayConfigured: true,
    });
  })
);

// POST /api/payments/razorpay/verify
// Verifies the payment signature returned by Razorpay checkout and confirms the booking.
router.post(
  '/razorpay/verify',
  protect,
  asyncHandler(async (req, res) => {
    const keySecret = process.env.RAZORPAY_KEY_SECRET?.trim();
    if (!keySecret) {
      return res.status(503).json({ message: 'Razorpay secret is not configured.' });
    }

    const { razorpay_order_id, razorpay_payment_id, razorpay_signature, bookingId } = req.body;

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature || !bookingId) {
      return res.status(400).json({ message: 'razorpay_order_id, razorpay_payment_id, razorpay_signature and bookingId are all required.' });
    }

    // HMAC-SHA256 verification — the only way to trust Razorpay's response.
    const expectedSig = crypto
      .createHmac('sha256', keySecret)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest('hex');

    if (expectedSig !== razorpay_signature) {
      return res.status(400).json({ message: 'Payment verification failed: invalid signature.' });
    }

    await expirePendingBookings();

    const booking = await Booking.findById(bookingId);
    if (!booking) return res.status(404).json({ message: 'Booking not found.' });
    if (String(booking.user) !== String(req.user._id)) {
      return res.status(403).json({ message: 'Forbidden.' });
    }
    if (booking.status === 'confirmed') {
      // Idempotent — already confirmed (e.g. double webhook), return success.
      const populated = await booking.populate(populateBooking);
      return res.json({ booking: populated, emailSent: false, smsSent: false, whatsappSent: false });
    }
    if (booking.status !== 'pending') {
      return res.status(410).json({ message: 'Booking has expired and seats were released.' });
    }

    // Confirm the booking.
    booking.status = 'confirmed';
    if (!booking.ticketCode) booking.ticketCode = generateTicketCode();
    booking.payment = {
      method: 'razorpay',
      transactionId: razorpay_payment_id,
      paidAt: new Date(),
    };
    booking.expiresAt = undefined;
    await booking.save();

    const populated = await booking.populate(populateBooking);

    // Backfill snapshot fields if needed.
    if (!populated.movieTitle && populated.show) {
      populated.movieTitle   = populated.show.movie?.title || '';
      populated.screen       = populated.show.screen || '';
      populated.showDate     = populated.show.date || '';
      populated.showTime     = populated.show.time || '';
      populated.theatreName  = populated.show.theatre?.name || '';
      populated.city         = populated.show.theatre?.city || populated.show.city || '';
      await populated.save();
    }

    // ✓ Send response IMMEDIATELY with confirmed booking
    res.json({ booking: populated, emailSent: false, smsSent: false, whatsappSent: false });

    // ✓ Fire notifications ASYNCHRONOUSLY (non-blocking) AFTER response is sent
    // Wrapped in try/catch so any failure doesn't crash the process
    (async () => {
      try {
        console.log(`[Notification] Starting async notifications for booking ${booking._id}`);
        console.log(`[Notification] User ID: ${populated.user?._id}, Mobile: ${populated.user?.mobile}, Email: ${populated.user?.email}`);
        
        const [emailResult, smsResult, waResult] = await Promise.allSettled([
          sendTicketEmail(populated),
          sendTicketSms(populated),
          sendTicketWhatsApp(populated),
        ]);

        const emailSent    = emailResult.status === 'fulfilled' && emailResult.value?.sent;
        const smsSent      = smsResult.status   === 'fulfilled' && smsResult.value?.sent;
        const whatsappSent = waResult.status    === 'fulfilled' && waResult.value?.sent;
        
        console.log(`[Notification] Results for booking ${booking._id}:`);
        console.log(`  Email: ${emailSent ? '✓ sent' : '✗ failed'} ${emailResult.status === 'fulfilled' ? `(${emailResult.value?.reason || 'success'})` : `(${emailResult.reason})`}`);
        console.log(`  SMS: ${smsSent ? '✓ sent' : '✗ failed'} ${smsResult.status === 'fulfilled' ? `(${smsResult.value?.reason || 'success'})` : `(${smsResult.reason})`}`);
        console.log(`  WhatsApp: ${whatsappSent ? '✓ sent' : '✗ failed'} ${waResult.status === 'fulfilled' ? `(${waResult.value?.reason || 'success'})` : `(${waResult.reason})`}`);

        if (emailSent) {
          populated.emailSentAt = new Date();
          await populated.save();
          console.log(`[Notification] ✓ Marked emailSentAt for booking ${booking._id}`);
        }
      } catch (err) {
        console.error(`[Notification] Unexpected error in async notifications: ${err.message}`);
      }
    })();
  })
);

export default router;
