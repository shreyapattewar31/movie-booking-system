import mongoose from 'mongoose';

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
      method: { type: String, enum: ['card', 'upi'] },
      transactionId: String,
      paidAt: Date,
    },
  },
  { timestamps: true }
);

export default mongoose.model('Booking', bookingSchema);