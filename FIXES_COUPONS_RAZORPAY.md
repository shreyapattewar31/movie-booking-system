# Fix: Coupons Not Working & Razorpay 404 Error

## Issue 1: Coupons - "This promo code does not exist"

### Root Cause
The coupon "FIRST50" doesn't exist in the database. The database needs to be seeded with coupons.

### Fix: Create Sample Coupons

**Step 1: Create a seed script**

Create file: `server/scripts/seedCoupons.js`

```javascript
import mongoose from 'mongoose';
import 'dotenv/config';
import Coupon from '../src/models/Coupon.js';

async function seedCoupons() {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/cinebook');
    console.log('Connected to MongoDB');

    // Clear existing coupons
    await Coupon.deleteMany({});
    console.log('Cleared existing coupons');

    // Create sample coupons
    const coupons = [
      {
        code: 'FIRST50',
        description: '50% off on first booking',
        discountType: 'percentage',
        discountValue: 50,
        maxDiscount: 500, // Max discount ₹500
        minPurchaseAmount: 100,
        maxTotalUsage: 1000,
        usageCount: 0,
        validFrom: new Date('2024-01-01'),
        validUntil: new Date('2025-12-31'),
        active: true,
        applicableCategories: [],
        applicableCities: [],
      },
      {
        code: 'SAVE100',
        description: '₹100 off on bookings above ₹500',
        discountType: 'fixed',
        discountValue: 100,
        minPurchaseAmount: 500,
        maxTotalUsage: 500,
        usageCount: 0,
        validFrom: new Date('2024-01-01'),
        validUntil: new Date('2025-12-31'),
        active: true,
        applicableCategories: [],
        applicableCities: [],
      },
      {
        code: 'WELCOME20',
        description: '20% off on all bookings',
        discountType: 'percentage',
        discountValue: 20,
        maxDiscount: 300,
        minPurchaseAmount: 0,
        maxTotalUsage: 2000,
        usageCount: 0,
        validFrom: new Date('2024-01-01'),
        validUntil: new Date('2025-12-31'),
        active: true,
        applicableCategories: [],
        applicableCities: [],
      },
      {
        code: 'PUNE50',
        description: '50% off on bookings in Pune',
        discountType: 'percentage',
        discountValue: 50,
        maxDiscount: 400,
        minPurchaseAmount: 150,
        maxTotalUsage: 300,
        usageCount: 0,
        validFrom: new Date('2024-01-01'),
        validUntil: new Date('2025-12-31'),
        active: true,
        applicableCategories: [],
        applicableCities: ['Pune'],
      },
    ];

    const created = await Coupon.insertMany(coupons);
    console.log(`✅ Created ${created.length} coupons`);
    created.forEach(c => console.log(`  • ${c.code} - ${c.description}`));

    mongoose.connection.close();
    console.log('Database connection closed');
  } catch (err) {
    console.error('Error seeding coupons:', err.message);
    process.exit(1);
  }
}

seedCoupons();
```

**Step 2: Run the seed script**

```bash
cd server
node scripts/seedCoupons.js
```

**Expected output:**
```
Connected to MongoDB
Cleared existing coupons
✅ Created 4 coupons
  • FIRST50 - 50% off on first booking
  • SAVE100 - ₹100 off on bookings above ₹500
  • WELCOME20 - 20% off on all bookings
  • PUNE50 - 50% off on bookings in Pune
Database connection closed
```

**Step 3: Test in UI**

1. Go to payment page
2. Try coupon: `FIRST50`
3. Should work now! ✅

---

## Issue 2: Razorpay 404 Error - "Request failed with status code 404"

### Root Cause
Two possibilities:
1. **Razorpay keys expired/invalid** - API keys might be wrong
2. **Booking ID not found** - Backend can't find the booking
3. **Wrong endpoint** - Frontend calling wrong URL

### Fix: Verify & Debug

**Step 1: Check Razorpay Keys**

Verify in `server/.env`:

```env
RAZORPAY_KEY_ID=rzp_test_UApRG89MDTGHhS
RAZORPAY_KEY_SECRET=F9GIdiYwRyfc6WFzaWrZmuLS
```

If empty or showing test mode instead of live mode, update:

```bash
# Get NEW keys from https://dashboard.razorpay.com/app/keys
# Copy Test keys if in development mode
# Then update .env
```

**Step 2: Restart Server**

```bash
cd server
npm run dev
```

Wait for: `API running on http://localhost:5000`

**Step 3: Check Browser Console**

1. Open: http://localhost:5173/bookings/[bookingId]/pay
2. Press F12 (Developer Tools)
3. Go to **Network** tab
4. Click "Pay Online" / Razorpay
5. Look for request: `POST /api/payments/razorpay/order`
6. Check response:
   - **200 OK** = Success, should see Razorpay checkout
   - **400** = Bad request (missing bookingId)
   - **404** = Not found (booking doesn't exist or keys invalid)
   - **503** = Razorpay not configured

**Step 4: If Still 404**

Check the response details:

```javascript
// In browser console:
// Look for error message like:
// "Razorpay is not configured"
// "Booking not found"
// etc.
```

If "Razorpay not configured": Keys are wrong or missing

If "Booking not found": BookingID is incorrect

---

## Complete Fix Steps (Do These in Order)

### For Coupons:

```bash
# 1. Create seed file (copy code above to server/scripts/seedCoupons.js)

# 2. Run seed
cd server
node scripts/seedCoupons.js

# 3. You'll see: ✅ Created 4 coupons

# 4. Test in UI at payment page with coupon: FIRST50
```

### For Razorpay:

```bash
# 1. Verify .env has valid keys
cat server/.env | grep RAZORPAY

# 2. If missing or empty, get new keys from:
# https://dashboard.razorpay.com/app/keys

# 3. Update .env with correct keys

# 4. Restart server
cd server
npm run dev

# 5. Test payment in UI
# Go to booking → Click "Pay Online"
# Should see Razorpay checkout, not 404 error
```

---

## Troubleshooting

### "Coupon not found" - Even after seeding

**Solution:**
1. Verify coupons were created: `node scripts/seedCoupons.js`
2. Try exact code: `FIRST50` (must be uppercase)
3. Check expiry dates are valid (should be 2024-2025)
4. Try different coupon: `WELCOME20`

### "Razorpay 404 - Booking not found"

**Solution:**
1. Make sure booking exists (check `/api/bookings` endpoint)
2. Verify booking status is "pending" (not already confirmed)
3. Use correct booking ID from URL: `/bookings/[THIS_ID]/pay`

### "Razorpay 503 - Not configured"

**Solution:**
1. Check `.env` file: `cat server/.env | grep RAZORPAY`
2. If empty: Get keys from https://dashboard.razorpay.com
3. Add to .env: `RAZORPAY_KEY_ID=...` and `RAZORPAY_KEY_SECRET=...`
4. Restart server: `npm run dev`

### "Razorpay checkout not opening"

**Solution:**
1. Open DevTools (F12)
2. Check Network tab for `/api/payments/razorpay/order`
3. See what response error is
4. Fix based on error message

---

## Verification Checklist

- [ ] Ran `node scripts/seedCoupons.js` successfully
- [ ] Server restarted: `npm run dev`
- [ ] Tried coupon "FIRST50" on payment page
- [ ] Coupon discount shows correctly
- [ ] Razorpay keys in .env are valid
- [ ] Server restarted again after key update
- [ ] Clicked "Pay Online"
- [ ] Razorpay checkout opened (not 404)
- [ ] Used test card: 4111 1111 1111 1111
- [ ] Payment succeeded
- [ ] Booking confirmed ✅

---

## Quick Reference

**Coupon Codes Available After Seeding:**
- `FIRST50` - 50% off (max ₹500)
- `SAVE100` - ₹100 flat
- `WELCOME20` - 20% off (max ₹300)
- `PUNE50` - 50% off in Pune

**Razorpay Test Card:**
- Number: 4111 1111 1111 1111
- Expiry: Any future date (12/28)
- CVV: Any 3 digits (123)

**Test Commands:**
```bash
# Check if coupons exist
curl http://localhost:5000/api/coupons

# Check if booking exists
curl http://localhost:5000/api/bookings/[bookingId]

# Check server status
curl http://localhost:5000/api/health
```

---

**After these fixes, both issues should be resolved!** ✅

Let me know if you need help with any step!
