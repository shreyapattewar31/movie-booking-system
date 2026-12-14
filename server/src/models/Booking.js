import mongoose from 'mongoose';
import crypto from 'crypto';

const CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

export const generateTicketCode = () => {
  const bytes = crypto.randomBytes(6);
  let code = '';
  for (let i = 0; i < 6; i++) {
    code += CODE_ALPHABET[bytes[i] % CODE_ALPHABET.length];
  }
  return `TKT-${code}`;
};

const bookingSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    show: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Show',
      required: true,
    },
    ticketCode: {
      type: String,
      unique: true,
      sparse: true,
      trim: true,
    },
    movieTitle: {
      type: String,
      trim: true,
      default: '',
    },
    screen: {
      type: String,
      trim: true,
      default: '',
    },
    theatreName: {
      type: String,
      trim: true,
      default: '',
    },
    city: {
      type: String,
      trim: true,
      default: '',
    },
    showDate: {
      type: String,
      trim: true,
      default: '',
    },
    showTime: {
      type: String,
      trim: true,
      default: '',
    },
    seats: {
      type: [String],
      required: true,
      validate: {
        validator: (v) => v.length > 0,
        message: 'At least one seat must be booked',
      },
    },
    totalAmount: {
      type: Number,
      required: true,
      min: 0,
    },
    priceBreakdown: {
      items: [
        {
          _id: false,
          tier: { type: String },
          label: { type: String },
          count: { type: Number },
          unitPrice: { type: Number },
          total: { type: Number },
        },
      ],
      ticketSubtotal: { type: Number, min: 0 },
      addons: [
        {
          _id: false,
          code: { type: String },
          name: { type: String },
          qty: { type: Number },
          unitPrice: { type: Number },
          total: { type: Number },
        },
      ],
      addonsTotal: { type: Number, min: 0 },
      promoCode: { type: String, trim: true, default: null },
      promoDiscount: { type: Number, min: 0 },
      subtotal: { type: Number, min: 0 },
      convenienceFee: { type: Number, min: 0 },
      tax: { type: Number, min: 0 },
      grandTotal: { type: Number, min: 0 },
    },
    status: {
      type: String,
      enum: ['pending', 'confirmed', 'cancelled', 'expired'],
      default: 'pending',
    },
    // Seat hold deadline for pending bookings; cleared once paid.
    expiresAt: {
      type: Date,
    },
    payment: {
      method: { type: String, enum: ['card', 'upi', 'razorpay'] },
      transactionId: String,
      paidAt: Date,
    },
    refund: {
      amount: { type: Number, min: 0, default: 0 },
      policy: { type: String, enum: ['full', 'half', 'none'], default: 'none' },
      processedAt: { type: Date },
    },
    emailSentAt: {
      type: Date,
    },
  },
  { timestamps: true }
);

export default mongoose.model('Booking', bookingSchema);