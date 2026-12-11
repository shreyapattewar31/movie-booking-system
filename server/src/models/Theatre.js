import mongoose from 'mongoose';
import { isValidPincode, STATE_NAMES } from '../data/indiaLocations.js';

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
  },
  { timestamps: true }
);

theatreSchema.index({ city: 1, name: 1 }, { unique: true });

export default mongoose.model('Theatre', theatreSchema);
