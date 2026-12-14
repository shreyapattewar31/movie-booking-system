import mongoose from 'mongoose';

const couponSchema = new mongoose.Schema(
  {
    code: {
      type: String,
      required: [true, 'Coupon code is required'],
      unique: true,
      uppercase: true,
      trim: true,
      minlength: [3, 'Code must be at least 3 characters'],
      maxlength: [20, 'Code must not exceed 20 characters'],
      match: [/^[A-Z0-9]+$/, 'Code must contain only uppercase letters and numbers'],
    },
    description: {
      type: String,
      trim: true,
      maxlength: 200,
    },
    discountType: {
      type: String,
      enum: ['percentage', 'fixed'],
      default: 'percentage',
    },
    discountValue: {
      type: Number,
      required: [true, 'Discount value is required'],
      min: 0,
    },
    maxDiscount: {
      type: Number, // For percentage-based coupons, set a max discount cap
      default: null,
    },
    minPurchaseAmount: {
      type: Number,
      default: 0, // No minimum requirement by default
    },
    maxUsagePerUser: {
      type: Number,
      default: 1, // Can use once per user
    },
    maxTotalUsage: {
      type: Number,
      default: null, // Unlimited if null
    },
    usageCount: {
      type: Number,
      default: 0,
    },
    validFrom: {
      type: Date,
      required: [true, 'Valid from date is required'],
    },
    validUntil: {
      type: Date,
      required: [true, 'Valid until date is required'],
    },
    active: {
      type: Boolean,
      default: true,
    },
    applicableCategories: {
      type: [String], // ['action', 'comedy'] - empty array means applicable to all
      default: [],
    },
    applicableCities: {
      type: [String], // ['Mumbai', 'Pune'] - empty array means applicable to all cities
      default: [],
    },
    termsAndConditions: {
      type: String,
      trim: true,
    },
  },
  { timestamps: true }
);

// Validate dates
couponSchema.pre('save', function (next) {
  if (this.validUntil <= this.validFrom) {
    return next(new Error('Valid until date must be after valid from date.'));
  }
  next();
});

// Index for quick queries
couponSchema.index({ code: 1 });
couponSchema.index({ active: 1, validFrom: 1, validUntil: 1 });

export default mongoose.model('Coupon', couponSchema);
