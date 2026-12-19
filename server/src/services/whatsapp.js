import axios from 'axios';
import dotenv from 'dotenv';

dotenv.config();

const WHATSAPP_API_URL = 'https://graph.instagram.com/v18.0';

const config = {
  phoneId: process.env.WHATSAPP_PHONE_ID || '1584152844772519',
  token: process.env.WHATSAPP_API_TOKEN,
  recipientPhone: process.env.WHATSAPP_RECIPIENT_PHONE || '919373074137',
};

/**
 * Send WhatsApp Template Message
 * @param {string} templateName - Name of the template
 * @param {Array} params - Parameters to fill in template
 * @returns {Promise<Object>} API response
 */
export async function sendWhatsAppTemplate(templateName, params = []) {
  if (!config.token) {
    throw new Error('WHATSAPP_API_TOKEN is not configured');
  }

  const payload = {
    messaging_product: 'whatsapp',
    to: config.recipientPhone,
    type: 'template',
    template: {
      name: templateName,
      language: {
        code: 'en_US',
      },
      ...(params.length > 0 && {
        components: [
          {
            type: 'body',
            parameters: params.map((param) => ({
              type: 'text',
              text: String(param),
            })),
          },
        ],
      }),
    },
  };

  try {
    const response = await axios.post(
      `${WHATSAPP_API_URL}/${config.phoneId}/messages`,
      payload,
      {
        headers: {
          'Authorization': `Bearer ${config.token}`,
          'Content-Type': 'application/json',
        },
      }
    );

    return {
      success: true,
      messageId: response.data.messages?.[0]?.id,
      data: response.data,
    };
  } catch (error) {
    console.error('WhatsApp API Error:', error.response?.data || error.message);
    throw {
      success: false,
      error: error.response?.data?.error?.message || error.message,
      status: error.response?.status,
    };
  }
}

/**
 * Send Booking Confirmation
 */
export async function sendBookingConfirmation(booking) {
  return sendWhatsAppTemplate('booking_confirmation', [
    booking.movieTitle,
    booking.bookingId,
    booking.theatreName,
    booking.showTime,
    booking.totalSeats,
    booking.totalAmount,
  ]);
}

/**
 * Send Payment Success Notification
 */
export async function sendPaymentSuccess(payment) {
  return sendWhatsAppTemplate('payment_success', [
    payment.amount,
    payment.transactionId,
    payment.bookingId,
  ]);
}

/**
 * Send Show Reminder (2 hours before show)
 */
export async function sendShowReminder(show) {
  return sendWhatsAppTemplate('show_reminder', [
    show.movieTitle,
    show.showTime,
    show.theatreName,
  ]);
}

/**
 * Send Support Response
 */
export async function sendSupportResponse(ticket) {
  return sendWhatsAppTemplate('support_response', [
    ticket.userName,
    ticket.queryType,
    ticket.ticketId,
  ]);
}

/**
 * Send Cancellation Confirmation
 */
export async function sendCancellationConfirmation(booking) {
  return sendWhatsAppTemplate('booking_cancelled', [
    booking.bookingId,
    booking.refundAmount,
  ]);
}

/**
 * Send Promotional Message (requires opt-in)
 */
export async function sendPromotion(promotion) {
  return sendWhatsAppTemplate('promotional_offer', [
    promotion.discountPercentage,
    promotion.movieTitle,
    promotion.expiryDate,
  ]);
}

export default {
  sendWhatsAppTemplate,
  sendBookingConfirmation,
  sendPaymentSuccess,
  sendShowReminder,
  sendSupportResponse,
  sendCancellationConfirmation,
  sendPromotion,
};
