import PromoCode from '../models/PromoCode.js';

export const computePromoDiscount = (promo, gross) => {
  let discount = promo.type === 'percent' ? Math.round((gross * promo.value) / 100) : promo.value;
  if (promo.maxDiscount != null) discount = Math.min(discount, promo.maxDiscount);
  return Math.min(discount, gross);
};

// Returns { promo } on success, { promo: null } when no code was given,
// or { error } with a user-facing message when the code cannot be used.
export const resolvePromo = async (code, gross) => {
  if (!code || !String(code).trim()) return { promo: null };
  const promo = await PromoCode.findOne({ code: String(code).toUpperCase().trim() });
  if (!promo) return { error: 'This promo code does not exist.' };
  if (!promo.isUsable()) return { error: 'This promo code is invalid, expired or fully used.' };
  if (gross < promo.minAmount) {
    return {
      error: `Promo ${promo.code} needs a minimum order of ₹${promo.minAmount}. Your order is ₹${gross}.`,
    };
  }
  return { promo };
};
