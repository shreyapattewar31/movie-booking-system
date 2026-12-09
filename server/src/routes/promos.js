import { Router } from 'express';
import { resolvePromo, computePromoDiscount } from '../utils/promos.js';
import { asyncHandler } from '../middleware/error.js';

const router = Router();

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
    });
  })
);

export default router;
