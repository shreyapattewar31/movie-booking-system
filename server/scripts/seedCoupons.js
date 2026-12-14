import mongoose from 'mongoose';
import 'dotenv/config';
import Coupon from '../src/models/Coupon.js';

async function seedCoupons() {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/cinebook');
    console.log('✅ Connected to MongoDB');

    // Clear existing coupons
    await Coupon.deleteMany({});
    console.log('🗑️  Cleared existing coupons');

    // Create sample coupons
    const coupons = [
      {
        code: 'FIRST50',
        description: '50% off on first booking',
        discountType: 'percentage',
        discountValue: 50,
        maxDiscount: 500,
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
      {
        code: 'MUMBAI30',
        description: '30% off on bookings in Mumbai',
        discountType: 'percentage',
        discountValue: 30,
        maxDiscount: 350,
        minPurchaseAmount: 200,
        maxTotalUsage: 400,
        usageCount: 0,
        validFrom: new Date('2024-01-01'),
        validUntil: new Date('2025-12-31'),
        active: true,
        applicableCategories: [],
        applicableCities: ['Mumbai'],
      },
    ];

    const created = await Coupon.insertMany(coupons);
    console.log(`\n🎉 Created ${created.length} coupons:\n`);
    created.forEach((c, idx) => {
      const discount = c.discountType === 'percentage' ? `${c.discountValue}%` : `₹${c.discountValue}`;
      const cities = c.applicableCities.length > 0 ? ` (${c.applicableCities.join(', ')})` : '';
      console.log(`  ${idx + 1}. ${c.code.padEnd(12)} - ${discount.padEnd(6)} - ${c.description}${cities}`);
    });

    console.log('\n✅ Coupons seeded successfully!\n');
    console.log('Available coupon codes:');
    console.log('  • FIRST50 - Try on first booking');
    console.log('  • SAVE100 - Flat ₹100 discount');
    console.log('  • WELCOME20 - 20% off all bookings');
    console.log('  • PUNE50 - Pune exclusive');
    console.log('  • MUMBAI30 - Mumbai exclusive\n');

    mongoose.connection.close();
    console.log('Database connection closed\n');
  } catch (err) {
    console.error('❌ Error seeding coupons:', err.message);
    process.exit(1);
  }
}

seedCoupons();
