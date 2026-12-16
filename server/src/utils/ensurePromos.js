/**
 * Auto-seed promo codes on first startup if none exist.
 * This ensures both local and live deployment have the same test promo codes.
 */

import PromoCode from '../models/PromoCode.js';

const DEFAULT_PROMOS = [
  {
    code: 'FIRST50',
    description: '50% off on first booking',
    type: 'percent',
    value: 50,
    maxDiscount: 500,
    minAmount: 100,
    usageLimit: 1000,
    usedCount: 0,
    active: true,
    expiresAt: new Date('2026-12-31'),
  },
  {
    code: 'SAVE100',
    description: '₹100 off on bookings above ₹500',
    type: 'flat',
    value: 100,
    maxDiscount: null,
    minAmount: 500,
    usageLimit: 500,
    usedCount: 0,
    active: true,
    expiresAt: new Date('2026-12-31'),
  },
  {
    code: 'WELCOME20',
    description: '20% off on all bookings',
    type: 'percent',
    value: 20,
    maxDiscount: 300,
    minAmount: 0,
    usageLimit: 2000,
    usedCount: 0,
    active: true,
    expiresAt: new Date('2026-12-31'),
  },
  {
    code: 'PARTY75',
    description: '₹75 off on group bookings (5+ seats)',
    type: 'flat',
    value: 75,
    maxDiscount: null,
    minAmount: 300,
    usageLimit: 1500,
    usedCount: 0,
    active: true,
    expiresAt: new Date('2026-12-31'),
  },
  {
    code: 'SAVE50',
    description: '₹50 off on any booking',
    type: 'flat',
    value: 50,
    maxDiscount: null,
    minAmount: 200,
    usageLimit: 2000,
    usedCount: 0,
    active: true,
    expiresAt: new Date('2026-12-31'),
  },
];

export const ensurePromos = async () => {
  try {
    const count = await PromoCode.countDocuments();
    if (count === 0) {
      console.log('[Promo Seed] No promo codes found. Seeding default promo codes...');
      const inserted = await PromoCode.insertMany(DEFAULT_PROMOS);
      console.log(`[Promo Seed] ✅ Seeded ${inserted.length} promo codes:`);
      inserted.forEach((p) => {
        const discount = p.type === 'percent' ? `${p.value}%` : `₹${p.value}`;
        console.log(`  • ${p.code} - ${p.description} (${discount})`);
      });
    } else {
      console.log(`[Promo Seed] ✓ ${count} promo code(s) already exist — skipping seed`);
    }
  } catch (err) {
    console.error(`[Promo Seed] Warning: Could not seed promo codes: ${err.message}`);
    // Don't fail the entire server startup if seeding fails
  }
};
