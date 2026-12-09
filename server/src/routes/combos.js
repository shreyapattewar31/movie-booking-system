import { Router } from 'express';
import { COMBOS } from '../utils/combos.js';

const router = Router();

// GET /api/combos — public F&B catalogue for checkout
router.get('/', (req, res) => {
  res.json({ combos: COMBOS });
});

export default router;
