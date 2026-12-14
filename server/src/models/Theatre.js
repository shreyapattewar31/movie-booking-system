import mongoose from 'mongoose';
import { isValidPincode, STATE_NAMES } from '../data/indiaLocations.js';

/**
 * SeatLayout — a per-screen matrix stored on the Theatre document.
 *
 * rows: array of row configurations, each with:
 *   rowLabel  — single uppercase letter, e.g. "A"
 *   tier      — 'silver' | 'gold' | 'recliner'
 *   seats     — array of seat objects:
 *                 { seatNum: number, blocked: boolean }
 *               blocked seats exist in the layout but can never be booked
 *               (aisle gaps, broken seats, wheelchair spaces, etc.)
 *
 * Example:
 *   rows: [
 *     { rowLabel: 'A', tier: 'silver', seats: [
 *         {seatNum:1,blocked:false}, {seatNum:2,blocked:false},
 *         {seatNum:3,blocked:true},  // aisle gap
 *         {seatNum:4,blocked:false}
 *     ]},
 *     ...
 *   ]
 *
 * When seatLayouts is empty for a screen the system falls back to the legacy
 * auto-generated straight grid (rows A-Z, 10 seats each).
 */
const seatObjectSchema = new mongoose.Schema(
  {
    seatNum: { type: Number, required: true, min: 1, max: 50 },
    blocked: { type: Boolean, default: false },
  },
  { _id: false }
);

const seatRowSchema = new mongoose.Schema(
  {
    rowLabel: {
      type: String,
      required: true,
      uppercase: true,
      trim: true,
      match: [/^[A-Z]$/, 'Row label must be a single uppercase letter'],
    },
    tier: {
      type: String,
      enum: ['silver', 'gold', 'recliner'],
      default: 'silver',
    },
    seats: {
      type: [seatObjectSchema],
      default: () =>
        Array.from({ length: 10 }, (_, i) => ({ seatNum: i + 1, blocked: false })),
      validate: {
        validator: (v) => v.length >= 1 && v.length <= 50,
        message: 'Each row must have 1–50 seats',
      },
    },
  },
  { _id: false }
);

const seatLayoutSchema = new mongoose.Schema(
  {
    screen: {
      type: String,
      required: true,
      trim: true,
    },
    rows: {
      type: [seatRowSchema],
      default: [],
      validate: {
        validator: (v) => v.length <= 26,
        message: 'A layout can have at most 26 rows (A–Z)',
      },
    },
  },
  { _id: false }
);

const theatreSchema = new mongoose.Schema(
  {
    city: {
      type: String,
      required: [true, 'City is required'],
      trim: true,
      maxlength: 60,
    },
    state: {
      type: String,
      trim: true,
      default: '',
      validate: {
        validator: (v) => !v || STATE_NAMES.includes(v),
        message: 'Please choose a state from the list',
      },
    },
    name: {
      type: String,
      required: [true, 'Theatre name is required'],
      trim: true,
      maxlength: 120,
    },
    area: {
      type: String,
      trim: true,
      default: '',
      maxlength: 120,
    },
    address: {
      type: String,
      trim: true,
      default: '',
      maxlength: 240,
    },
    pincode: {
      type: String,
      trim: true,
      default: '',
      validate: {
        validator: (v) => !v || isValidPincode(v),
        message: 'PIN code must be 6 digits',
      },
    },
    // Geo tag used for "theatres near you" (WGS84 decimal degrees).
    lat: {
      type: Number,
      default: null,
      min: -90,
      max: 90,
    },
    lng: {
      type: Number,
      default: null,
      min: -180,
      max: 180,
    },
    screens: {
      type: [String],
      default: () => ['Screen 1', 'Screen 2', 'Screen 3'],
    },
    // Per-screen custom seat layouts. When a screen has no entry here the
    // legacy auto-grid is used (rows A–Z, 10 per row).
    seatLayouts: {
      type: [seatLayoutSchema],
      default: [],
    },
  },
  { timestamps: true }
);

theatreSchema.index({ city: 1, name: 1 }, { unique: true });

/**
 * Returns the custom seat layout for a given screen name, or null if none set.
 */
theatreSchema.methods.layoutForScreen = function (screenName) {
  return this.seatLayouts.find((l) => l.screen === screenName) || null;
};

export default mongoose.model('Theatre', theatreSchema);
