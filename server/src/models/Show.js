import mongoose from 'mongoose';

export const SEATS_PER_ROW = 10;

const showSchema = new mongoose.Schema(
  {
    movie: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Movie',
      required: [true, 'Movie is required'],
    },
    date: {
      type: String, // YYYY-MM-DD
      required: [true, 'Date is required'],
      match: [/^\d{4}-\d{2}-\d{2}$/, 'Date must be in YYYY-MM-DD format'],
    },
    time: {
      type: String, // HH:mm (24h)
      required: [true, 'Time is required'],
      match: [/^([01]\d|2[0-3]):[0-5]\d$/, 'Time must be in HH:mm format'],
    },
    screen: {
      type: String,
      required: [true, 'Theatre/screen is required'],
      trim: true,
      maxlength: 60,
    },
    totalSeats: {
      type: Number,
      required: [true, 'Total seats is required'],
      min: [10, 'A show must have at least 10 seats'],
      max: [260, 'A show can have at most 260 seats (rows A-Z, 10 per row)'],
    },
    price: {
      type: Number,
      required: [true, 'Ticket price is required'],
      min: [0, 'Price cannot be negative'],
    },
    bookedSeats: {
      type: [String],
      default: [],
    },
  },
  { timestamps: true, toJSON: { virtuals: true }, toObject: { virtuals: true } }
);

showSchema.virtual('availableSeats').get(function () {
  return this.totalSeats - this.bookedSeats.length;
});

// Seat labels for a layout: rows A.. with 10 seats each, e.g. A1..A10, B1..B10.
export const seatLabelsFor = (totalSeats) => {
  const labels = [];
  for (let i = 0; i < totalSeats; i++) {
    const row = String.fromCharCode(65 + Math.floor(i / SEATS_PER_ROW));
    labels.push(`${row}${(i % SEATS_PER_ROW) + 1}`);
  }
  return labels;
};

showSchema.methods.seatLabels = function () {
  return seatLabelsFor(this.totalSeats);
};

export default mongoose.model('Show', showSchema);