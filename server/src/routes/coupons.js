import { Router } from 'express';
import Coupon from '../models/Coupon.js';
import Booking from '../models/Booking.js';
import { protect, adminOnly } from '../middleware/auth.js';
import { asyncHandler } from '../middleware/error.js';

const router = Router();

// GET /api/coupons/validate/:code — Validate a coupon code
router.get(
  '/validate/:code',
  asyncHandler(async (req, res) => {
    const coupon = await Coupon.findOne({ code: req.params.code.toUpperCase() });

    if (!coupon) {
      return res.status(404).json({ valid: false, message: 'Coupon not found.' });
    }

    const now = new Date();
    if (!coupon.active || coupon.validFrom > now || coupon.validUntil < now) {
      return res.status(400).json({ valid: false, message: 'Coupon is not valid or expired.' });
    }

    if (coupon.maxTotalUsage && coupon.usageCount >= coupon.maxTotalUsage) {
      return res.status(400).json({ valid: false, message: 'Coupon has reached maximum usage limit.' });
    }

    res.json({
      valid: true,
      coupon: {
        code: coupon.code,
        description: coupon.description,
        discountType: coupon.discountType,
        discountValue: coupon.discountValue,
        maxDiscount: coupon.maxDiscount,
        minPurchaseAmount: coupon.minPurchaseAmount,
      },
    });
  })
);

// POST /api/coupons/apply — Apply coupon and calculate discount
router.post(
  '/apply',
  asyncHandler(async (req, res) => {
    const { code, totalAmount, movieCategory, city } = req.body;

    if (!code || !totalAmount) {
      return res.status(400).json({ message: 'Code and total amount are required.' });
    }

    const coupon = await Coupon.findOne({ code: code.toUpperCase() });

    if (!coupon) {
      return res.status(404).json({ valid: false, message: 'Coupon not found.' });
    }

    // Validation checks
    const now = new Date();
    if (!coupon.active || coupon.validFrom > now || coupon.validUntil < now) {
      return res.status(400).json({ valid: false, message: 'Coupon is expired or inactive.' });
    }

    if (totalAmount < coupon.minPurchaseAmount) {
      return res.status(400).json({
        valid: false,
        message: `Minimum purchase amount is ₹${coupon.minPurchaseAmount}`,
      });
    }

    if (coupon.applicableCategories.length > 0 && !coupon.applicableCategories.includes(movieCategory)) {
      return res.status(400).json({ valid: false, message: 'Coupon not applicable to this movie category.' });
    }

    if (coupon.applicableCities.length > 0 && !coupon.applicableCities.includes(city)) {
      return res.status(400).json({ valid: false, message: 'Coupon not applicable in your city.' });
    }

    // Calculate discount
    let discount = 0;
    if (coupon.discountType === 'percentage') {
      discount = (totalAmount * coupon.discountValue) / 100;
      if (coupon.maxDiscount) {
        discount = Math.min(discount, coupon.maxDiscount);
      }
    } else {
      discount = coupon.discountValue;
    }

    const finalAmount = Math.max(0, totalAmount - discount);

    res.json({
      valid: true,
      discount: Math.round(discount * 100) / 100,
      finalAmount: Math.round(finalAmount * 100) / 100,
      message: `₹${discount.toFixed(2)} discount applied!`,
    });
  })
);

// Admin endpoints

// POST /api/coupons — Create new coupon (admin)
router.post(
  '/',
  protect,
  adminOnly,
  asyncHandler(async (req, res) => {
    const coupon = await Coupon.create(req.body);
    res.status(201).json({ coupon });
  })
);

// GET /api/coupons — List all coupons (admin)
router.get(
  '/',
  protect,
  adminOnly,
  asyncHandler(async (req, res) => {
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(50, Number(req.query.limit) || 10);

    const [coupons, total] = await Promise.all([
      Coupon.find()
        .sort({ createdAt: -1 })
        .limit(limit)
        .skip((page - 1) * limit),
      Coupon.countDocuments(),
    ]);

    res.json({
      coupons,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    });
  })
);

// GET /api/coupons/:id — Get coupon details (admin)
router.get(
  '/:id',
  protect,
  adminOnly,
  asyncHandler(async (req, res) => {
    const coupon = await Coupon.findById(req.params.id);

    if (!coupon) {
      return res.status(404).json({ message: 'Coupon not found.' });
    }

    res.json({ coupon });
  })
);

// PUT /api/coupons/:id — Update coupon (admin)
router.put(
  '/:id',
  protect,
  adminOnly,
  asyncHandler(async (req, res) => {
    const coupon = await Coupon.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    if (!coupon) {
      return res.status(404).json({ message: 'Coupon not found.' });
    }

    res.json({ coupon });
  })
);

// DELETE /api/coupons/:id — Delete coupon (admin)
router.delete(
  '/:id',
  protect,
  adminOnly,
  asyncHandler(async (req, res) => {
    const coupon = await Coupon.findByIdAndDelete(req.params.id);

    if (!coupon) {
      return res.status(404).json({ message: 'Coupon not found.' });
    }

    res.json({ message: 'Coupon deleted.' });
  })
);

export default router;
