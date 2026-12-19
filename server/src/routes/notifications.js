import { Router } from 'express';
import { protect } from '../middleware/auth.js';
import { asyncHandler } from '../middleware/error.js';
import {
  sendWhatsAppTemplate,
  sendBookingConfirmation,
  sendPaymentSuccess,
  sendShowReminder,
  sendSupportResponse,
  sendCancellationConfirmation,
} from '../services/whatsapp.js';

const router = Router();

/**
 * POST /api/notifications/whatsapp/test
 * Public endpoint to test WhatsApp integration
 */
router.post(
  '/whatsapp/test',
  asyncHandler(async (req, res) => {
    try {
      const result = await sendWhatsAppTemplate('hello_world');
      res.json({
        success: true,
        message: 'Test message sent',
        messageId: result.messageId,
      });
    } catch (err) {
      res.status(400).json({
        success: false,
        error: err.error || err.message,
      });
    }
  })
);

/**
 * POST /api/notifications/whatsapp/booking-confirmation
 * Send booking confirmation via WhatsApp (Protected)
 */
router.post(
  '/whatsapp/booking-confirmation',
  protect,
  asyncHandler(async (req, res) => {
    const {
      movieTitle,
      bookingId,
      theatreName,
      showTime,
      totalSeats,
      totalAmount,
    } = req.body;

    if (!bookingId || !movieTitle) {
      return res
        .status(400)
        .json({ error: 'bookingId and movieTitle are required' });
    }

    try {
      const result = await sendBookingConfirmation({
        movieTitle,
        bookingId,
        theatreName,
        showTime,
        totalSeats,
        totalAmount,
      });

      res.json({
        success: true,
        message: 'Booking confirmation sent',
        messageId: result.messageId,
      });
    } catch (err) {
      res.status(400).json({
        success: false,
        error: err.error || err.message,
      });
    }
  })
);

/**
 * POST /api/notifications/whatsapp/payment-success
 * Send payment success notification (Protected)
 */
router.post(
  '/whatsapp/payment-success',
  protect,
  asyncHandler(async (req, res) => {
    const { amount, transactionId, bookingId } = req.body;

    if (!bookingId || !transactionId) {
      return res
        .status(400)
        .json({ error: 'bookingId and transactionId are required' });
    }

    try {
      const result = await sendPaymentSuccess({
        amount,
        transactionId,
        bookingId,
      });

      res.json({
        success: true,
        message: 'Payment notification sent',
        messageId: result.messageId,
      });
    } catch (err) {
      res.status(400).json({
        success: false,
        error: err.error || err.message,
      });
    }
  })
);

/**
 * POST /api/notifications/whatsapp/show-reminder
 * Send show reminder (Protected, typically called by scheduler)
 */
router.post(
  '/whatsapp/show-reminder',
  protect,
  asyncHandler(async (req, res) => {
    const { movieTitle, showTime, theatreName } = req.body;

    if (!movieTitle || !showTime) {
      return res
        .status(400)
        .json({ error: 'movieTitle and showTime are required' });
    }

    try {
      const result = await sendShowReminder({
        movieTitle,
        showTime,
        theatreName,
      });

      res.json({
        success: true,
        message: 'Show reminder sent',
        messageId: result.messageId,
      });
    } catch (err) {
      res.status(400).json({
        success: false,
        error: err.error || err.message,
      });
    }
  })
);

/**
 * POST /api/notifications/whatsapp/cancellation
 * Send booking cancellation confirmation (Protected)
 */
router.post(
  '/whatsapp/cancellation',
  protect,
  asyncHandler(async (req, res) => {
    const { bookingId, refundAmount } = req.body;

    if (!bookingId) {
      return res.status(400).json({ error: 'bookingId is required' });
    }

    try {
      const result = await sendCancellationConfirmation({
        bookingId,
        refundAmount,
      });

      res.json({
        success: true,
        message: 'Cancellation notification sent',
        messageId: result.messageId,
      });
    } catch (err) {
      res.status(400).json({
        success: false,
        error: err.error || err.message,
      });
    }
  })
);

/**
 * POST /api/notifications/whatsapp/support-response
 * Send support ticket response (Protected, admin only)
 */
router.post(
  '/whatsapp/support-response',
  protect,
  asyncHandler(async (req, res) => {
    const { userName, queryType, ticketId } = req.body;

    if (!ticketId) {
      return res.status(400).json({ error: 'ticketId is required' });
    }

    try {
      const result = await sendSupportResponse({
        userName,
        queryType,
        ticketId,
      });

      res.json({
        success: true,
        message: 'Support response sent',
        messageId: result.messageId,
      });
    } catch (err) {
      res.status(400).json({
        success: false,
        error: err.error || err.message,
      });
    }
  })
);

export default router;
