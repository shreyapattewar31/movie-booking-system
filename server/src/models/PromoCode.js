import mongoose from 'mongoose';

const promoCodeSchema = new mongoose.Schema(
  {
    code: {
      type: String,
      required: [true, 'Code is required'],
      unique: true,
      uppercase: true,
      trim: true,
    },
    description: {
      type: String,
      trim: true,
      default: '',
    },
    type: {
      type: String,
      enum: ['percent', 'flat'],
      required: [true, 'Discount type is required'],
    },
    value: {
      type: Number,
      required: [true, 'Discount value is required'],
      min: [1, 'Discount value must be at least 1'],
    },
    // Cap for percentage codes (null = no cap)
    maxDiscount: {
      type: Number,
      default: null,
      min: 0,
    },
    // Minimum order value (tickets + add-ons) before the code applies
    minAmount: {
      type: Number,
      default: 0,
      min: 0,
    },
    expiresAt: {
      type: Date,
      required: [true, 'Expiry date is required'],
    },
    // null = unlimited uses
    usageLimit: {
      type: Number,
      default: null,
      min: 0,
    },
    usedCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    active: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

promoCodeSchema.methods.isUsable = function () {
  if (!this.active) return false;
  if (this.expiresAt && this.expiresAt.getTime() <= Date.now()) return false;
  return this.usageLimit == null || this.usedCount < this.usageLimit;
};

export default mongoose.model('PromoCode', promoCodeSchema);
