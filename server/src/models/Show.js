import mongoose from 'mongoose';

export const SEATS_PER_ROW = 10;

const showSchema = new mongoose.Schema(
  {
    movie: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Movie',
      required: [true, 'Movie is required'],
    },
    theatre: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Theatre',
      default: null,
    },
    city: {
      type: String,
      trim: true,
      default: '',
      maxlength: 60,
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
    pricing: {
      silver: { type: Number, required: [true, 'Silver price is required'], min: 0 },
      gold: { type: Number, required: [true, 'Gold price is required'], min: 0 },
      recliner: { type: Number, required: [true, 'Recliner price is required'], min: 0 },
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

export const CONVENIENCE_FEE_RATE = 0.05;

export const TIER_LABELS = {
  silver: 'Silver / Classic',
  gold: 'Gold / Prime',
  recliner: 'VIP / Recliner',
};

// Every show on a screen is blocked for its runtime plus this cleanup window.
export const CLEANUP_BUFFER_MINUTES = 20;
export const TAX_RATE = 0.18;

// Tier policy: rows A–B Silver, C–E Gold, F onwards Recliner.
export const seatTier = (label) => {
  const rowIndex = label.charCodeAt(0) - 65;
  return rowIndex < 2 ? 'silver' : rowIndex < 5 ? 'gold' : 'recliner';
};

export const seatPricesFor = (show) => {
  const prices = {};
  for (const label of seatLabelsFor(show.totalSeats)) {
    prices[label] = show.pricing[seatTier(label)];
  }
  return prices;
};

// Prices are always derived server-side from seat labels, never from client input.
export const calculatePriceBreakdown = (show, seats) => {
  const grouped = new Map();
  for (const label of seats) {
    const tier = seatTier(label);
    const unitPrice = show.pricing[tier];
    const current = grouped.get(tier) || {
      tier,
      label: TIER_LABELS[tier] || tier,
      count: 0,
      unitPrice,
      total: 0,
    };
    current.count += 1;
    current.total += unitPrice;
    grouped.set(tier, current);
  }
  const items = Array.from(grouped.values());
  const subtotal = items.reduce((sum, item) => sum + item.total, 0);
  const convenienceFee = Math.round(subtotal * CONVENIENCE_FEE_RATE);
  const grandTotal = subtotal + convenienceFee;
  return { items, subtotal, convenienceFee, grandTotal };
};

export const totalForSeats = (show, seats) => calculatePriceBreakdown(show, seats).grandTotal;

// Full itemised order: tickets + F&B add-ons + promo discount + fee + tax.
// This is the single source of truth for every amount charged.
export const buildOrderTotals = ({ show, seats, addons = [], promo = null }) => {
  const tickets = calculatePriceBreakdown(show, seats);
  const addonItems = addons.map((a) => ({
    code: a.code,
    name: a.name,
    qty: a.qty,
    unitPrice: a.unitPrice,
    total: a.unitPrice * a.qty,
  }));
  const addonsTotal = addonItems.reduce((sum, a) => sum + a.total, 0);
  const gross = tickets.subtotal + addonsTotal;

  let promoDiscount = 0;
  if (promo) {
    promoDiscount =
      promo.type === 'percent' ? Math.round((gross * promo.value) / 100) : promo.value;
    if (promo.maxDiscount != null) promoDiscount = Math.min(promoDiscount, promo.maxDiscount);
    promoDiscount = Math.min(promoDiscount, gross);
  }

  const subtotal = gross - promoDiscount;
  const convenienceFee = Math.round(subtotal * CONVENIENCE_FEE_RATE);
  const tax = Math.round(subtotal * TAX_RATE);
  const grandTotal = subtotal + convenienceFee + tax;

  return {
    items: tickets.items,
    ticketSubtotal: tickets.subtotal,
    addons: addonItems,
    addonsTotal,
    promoCode: promo ? promo.code : null,
    promoDiscount,
    subtotal,
    convenienceFee,
    tax,
    grandTotal,
  };
};

export const showStartsAt = (show) => new Date(`${show.date}T${show.time}`);

export const hasStarted = (show) => showStartsAt(show).getTime() <= Date.now();

export default mongoose.model('Show', showSchema);