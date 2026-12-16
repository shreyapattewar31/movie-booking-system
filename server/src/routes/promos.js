import { Router } from 'express';
import PromoCode from '../models/PromoCode.js';
import { resolvePromo, computePromoDiscount } from '../utils/promos.js';
import { asyncHandler } from '../middleware/error.js';

const router = Router();

// GET /api/promos — public: currently usable offers (shown as coupon cards at checkout)
router.get(
  '/',
  asyncHandler(async (req, res) => {
    const now = new Date();
    const promos = await PromoCode.find({
      active: true,
      $or: [{ expiresAt: { $gt: now } }, { expiresAt: null }, { expiresAt: { $exists: false } }],
    }).sort({
      expiresAt: 1,
    });
    const usable = promos.filter((p) => p.isUsable()).map((p) => ({
      code: p.code,
      description: p.description,
      type: p.type,
      value: p.value,
      maxDiscount: p.maxDiscount,
      minAmount: p.minAmount,
      expiresAt: p.expiresAt,
    }));
    res.json({ promos: usable });
  })
);

// GET /api/promos/:code?amount=500 — preview the discount for an order amount
router.get(
  '/:code',
  asyncHandler(async (req, res) => {
    const amount = Number(req.query.amount) || 0;
    const { promo, error } = await resolvePromo(req.params.code, amount);
    if (error) return res.status(400).json({ message: error });
    if (!promo) return res.status(400).json({ message: 'Promo code is required.' });
    res.json({
      code: promo.code,
      description: promo.description,
      discount: computePromoDiscount(promo, amount),
      type: promo.type,
      value: promo.value,
      maxDiscount: promo.maxDiscount,
      minAmount: promo.minAmount,
    });
  })
);

export default router;
