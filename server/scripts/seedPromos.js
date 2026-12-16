import mongoose from 'mongoose';
import 'dotenv/config';
import PromoCode from '../src/models/PromoCode.js';

async function seedPromos() {
  try {
    // Try to use MONGODB_URI, fall back to localhost
    const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/cinebook';
    console.log('Connecting to:', mongoUri.replace(/\/\/.*:.*@/, '//***:***@'));
    
    await mongoose.connect(mongoUri, {
      serverSelectionTimeoutMS: 5000,
      connectTimeoutMS: 10000,
    });
    console.log('✅ Connected to MongoDB');

    // Clear existing promo codes
    const deleted = await PromoCode.deleteMany({});
    console.log(`🗑️  Cleared ${deleted.deletedCount} existing promo codes`);

    // Create sample promo codes - same for local and live
    const promos = [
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

    const created = await PromoCode.insertMany(promos);
    console.log(`\n🎉 Created ${created.length} promo codes:\n`);
    created.forEach((p, idx) => {
      const discount = p.type === 'percent' ? `${p.value}%` : `₹${p.value}`;
      const max = p.maxDiscount ? ` (max ₹${p.maxDiscount})` : '';
      const min = p.minAmount > 0 ? ` min ₹${p.minAmount}` : '';
      console.log(`  ${idx + 1}. ${p.code.padEnd(14)} - ${discount.padEnd(10)}${max}${min} - ${p.description}`);
    });

    console.log('\n✅ Promo codes seeded successfully!\n');
    console.log('Available promo codes (try in checkout):');
    console.log('  • FIRST50 - 50% off (max ₹500) - min ₹100');
    console.log('  • SAVE100 - ₹100 flat - min ₹500');
    console.log('  • WELCOME20 - 20% off (max ₹300)');
    console.log('  • PARTY75 - ₹75 flat - min ₹300');
    console.log('  • SAVE50 - ₹50 flat - min ₹200\n');

    mongoose.connection.close();
    console.log('Database connection closed\n');
  } catch (err) {
    console.error('❌ Error seeding promo codes:', err.message);
    if (err.message.includes('ENOTFOUND') || err.message.includes('ECONNREFUSED')) {
      console.error('\n⚠️  Could not connect to MongoDB. Make sure:');
      console.error('  1. MongoDB is running (local or cloud)');
      console.error('  2. MONGODB_URI is correctly set in server/.env');
      console.error('  3. Your internet connection is stable\n');
    }
    process.exit(1);
  }
}

seedPromos();
