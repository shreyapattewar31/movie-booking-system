import mongoose from 'mongoose';
import { isValidMobile, isValidPincode, STATE_NAMES } from '../data/indiaLocations.js';

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      maxlength: 60,
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email'],
    },
    mobile: {
      type: String,
      unique: true,
      sparse: true,
      trim: true,
      validate: {
        validator: (v) => !v || isValidMobile(v),
        message: 'Please provide a valid 10-digit Indian mobile number',
      },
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
    city: {
      type: String,
      trim: true,
      default: '',
      maxlength: 60,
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
    role: {
      type: String,
      enum: ['user', 'admin'],
      default: 'user',
    },
    lastLoginAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

export default mongoose.model('User', userSchema);
