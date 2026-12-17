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
      max: [1300, 'A show can have at most 1300 seats (26 rows × 50 per row)'],
    },
    // Tier-based seat counts (auto-calculated from layout, stored for quick reference)
    tierSeats: {
      silver: { type: Number, default: 0 },
      gold: { type: Number, default: 0 },
      recliner: { type: Number, default: 0 },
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
    /**
     * Snapshot of the custom seat layout used when this show was created.
     * Stored so the seat map stays consistent even if the theatre layout is later edited.
     * Each entry: { rowLabel, tier, seats: [{seatNum, blocked}] }
     * Empty array = use legacy auto-grid.
     */
    layoutSnapshot: {
      type: [mongoose.Schema.Types.Mixed],
      default: [],
    },
  },
  { timestamps: true, toJSON: { virtuals: true }, toObject: { virtuals: true } }
);

showSchema.virtual('availableSeats').get(function () {
  return this.totalSeats - this.bookedSeats.length;
});

/**
 * Build the full list of bookable seat labels from a custom layout snapshot.
 * Blocked seats are excluded — they are never shown or bookable.
 * Returns labels like A1, A2, B3, etc.
 */
export const seatLabelsFromLayout = (layoutRows) => {
  const labels = [];
  for (const row of layoutRows) {
    for (const seat of row.seats) {
      if (!seat.blocked) {
        labels.push(`${row.rowLabel}${seat.seatNum}`);
      }
    }
  }
  return labels;
};

/**
 * Build all seat labels (including blocked) from layout — used for validation.
 */
export const allSeatLabelsFromLayout = (layoutRows) => {
  const labels = [];
  for (const row of layoutRows) {
    for (const seat of row.seats) {
      labels.push(`${row.rowLabel}${seat.seatNum}`);
    }
  }
  return labels;
};

// Seat labels for the legacy auto-grid: rows A.. with 10 seats each.
export const seatLabelsFor = (totalSeats) => {
  const labels = [];
  for (let i = 0; i < totalSeats; i++) {
    const row = String.fromCharCode(65 + Math.floor(i / SEATS_PER_ROW));
    labels.push(`${row}${(i % SEATS_PER_ROW) + 1}`);
  }
  return labels;
};

showSchema.methods.seatLabels = function () {
  if (this.layoutSnapshot && this.layoutSnapshot.length > 0) {
    return seatLabelsFromLayout(this.layoutSnapshot);
  }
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

/**
 * Determine the tier for a seat label.
 * Custom layout: look it up in the layout snapshot.
 * Legacy: rows A–B Silver, C–E Gold, F onwards Recliner.
 */
export const seatTierFromLayout = (label, layoutRows) => {
  if (!layoutRows || layoutRows.length === 0) return null;
  const rowChar = label[0];
  const row = layoutRows.find((r) => r.rowLabel === rowChar);
  return row ? row.tier : 'silver';
};

export const seatTier = (label) => {
  const rowIndex = label.charCodeAt(0) - 65;
  return rowIndex < 2 ? 'silver' : rowIndex < 5 ? 'gold' : 'recliner';
};

/**
 * Returns a { label -> price } map for all bookable seats in a show.
 * Uses custom layout when present, otherwise auto-grid.
 */
export const seatPricesFor = (show) => {
  const prices = {};
  const hasLayout = show.layoutSnapshot && show.layoutSnapshot.length > 0;
  const labels = hasLayout
    ? seatLabelsFromLayout(show.layoutSnapshot)
    : seatLabelsFor(show.totalSeats);
  for (const label of labels) {
    const tier = hasLayout
      ? seatTierFromLayout(label, show.layoutSnapshot)
      : seatTier(label);
    prices[label] = show.pricing[tier];
  }
  return prices;
};

/**
 * seatTierForShow: returns tier for a given label, respecting custom layout.
 */
export const seatTierForShow = (label, show) => {
  if (show.layoutSnapshot && show.layoutSnapshot.length > 0) {
    return seatTierFromLayout(label, show.layoutSnapshot);
  }
  return seatTier(label);
};

// Prices are always derived server-side from seat labels, never from client input.
export const calculatePriceBreakdown = (show, seats) => {
  const grouped = new Map();
  for (const label of seats) {
    const tier = seatTierForShow(label, show);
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