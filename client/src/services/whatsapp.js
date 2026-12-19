import api from '../api';

/**
 * WhatsApp Notification Service
 * Handles sending WhatsApp notifications for bookings, payments, etc.
 */

/**
 * Send booking confirmation via WhatsApp
 */
export async function sendWhatsAppBookingConfirmation(booking) {
  try {
    const response = await api.post('/notifications/whatsapp/booking-confirmation', {
      movieTitle: booking.movieTitle || booking.movie?.title,
      bookingId: booking._id || booking.bookingId,
      theatreName: booking.theatreName || booking.theatre?.name,
      showTime: booking.showTime || booking.show?.time,
      totalSeats: booking.seats?.length || booking.totalSeats,
      totalAmount: booking.totalAmount || booking.totalPrice,
    });
    return response.data;
  } catch (error) {
    console.error('Failed to send booking confirmation:', error);
    // Don't throw - notification failure shouldn't block booking
    return null;
  }
}

/**
 * Send payment success notification via WhatsApp
 */
export async function sendWhatsAppPaymentSuccess(payment) {
  try {
    const response = await api.post('/notifications/whatsapp/payment-success', {
      amount: payment.amount,
      transactionId: payment.transactionId || payment.id,
      bookingId: payment.bookingId,
    });
    return response.data;
  } catch (error) {
    console.error('Failed to send payment notification:', error);
    return null;
  }
}

/**
 * Send show reminder via WhatsApp
 */
export async function sendWhatsAppShowReminder(show) {
  try {
    const response = await api.post('/notifications/whatsapp/show-reminder', {
      movieTitle: show.movieTitle || show.movie?.title,
      showTime: show.showTime || show.time,
      theatreName: show.theatreName || show.theatre?.name,
    });
    return response.data;
  } catch (error) {
    console.error('Failed to send show reminder:', error);
    return null;
  }
}

/**
 * Send booking cancellation confirmation via WhatsApp
 */
export async function sendWhatsAppCancellationConfirmation(booking) {
  try {
    const response = await api.post('/notifications/whatsapp/cancellation', {
      bookingId: booking._id || booking.bookingId,
      refundAmount: booking.refundAmount || booking.totalAmount,
    });
    return response.data;
  } catch (error) {
    console.error('Failed to send cancellation notification:', error);
    return null;
  }
}

/**
 * Send support ticket response via WhatsApp
 */
export async function sendWhatsAppSupportResponse(ticket) {
  try {
    const response = await api.post('/notifications/whatsapp/support-response', {
      userName: ticket.userName || ticket.user?.name,
      queryType: ticket.queryType || ticket.type,
      ticketId: ticket._id || ticket.ticketId,
    });
    return response.data;
  } catch (error) {
    console.error('Failed to send support response:', error);
    return null;
  }
}

/**
 * Send test WhatsApp message
 */
export async function sendWhatsAppTestMessage() {
  try {
    const response = await api.post('/notifications/whatsapp/test');
    return response.data;
  } catch (error) {
    console.error('Failed to send test message:', error);
    throw error;
  }
}

export default {
  sendWhatsAppBookingConfirmation,
  sendWhatsAppPaymentSuccess,
  sendWhatsAppShowReminder,
  sendWhatsAppCancellationConfirmation,
  sendWhatsAppSupportResponse,
  sendWhatsAppTestMessage,
};
