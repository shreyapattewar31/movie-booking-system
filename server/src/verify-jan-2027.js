/**
 * Verify January 2027 shows were created
 * Run with: node src/verify-jan-2027.js
 */

import 'dotenv/config';
import mongoose from 'mongoose';
import connectDB from './config/db.js';
import Movie from './models/Movie.js';
import Show from './models/Show.js';

const verify = async () => {
  await connectDB();

  console.log('🔍 Verification Report: January 2027 Shows\n');

  // Total shows in January 2027
  const totalJan2027 = await Show.countDocuments({
    date: { $gte: '2027-01-01', $lte: '2027-01-31' },
  });

  console.log(`📊 Total January 2027 shows: ${totalJan2027}\n`);

  // Check specific movies
  const targetMovies = ['Dhurandhar', 'Avengers: Doomsday', 'Dune: Part Two', 'Eetha', 'Ramayan', 'Raja Shivaji'];

  console.log('📽️  Specific Movie Counts:');
  for (const title of targetMovies) {
    const movie = await Movie.findOne({ title });
    if (!movie) {
      console.log(`   ${title}: NOT FOUND`);
      continue;
    }

    const count = await Show.countDocuments({
      movie: movie._id,
      date: { $gte: '2027-01-01', $lte: '2027-01-31' },
    });

    console.log(`   ${title}: ${count} shows`);

    // Sample shows
    const samples = await Show.find({
      movie: movie._id,
      date: '2027-01-01',
    })
      .populate('theatre', 'name city screens')
      .limit(2);

    for (const show of samples) {
      console.log(`     ├─ 2027-01-01 ${show.time} @ ${show.theatre?.name} (${show.screen})`);
    }
  }

  // Date range verification
  console.log(`\n📅 Date Range Check:`);
  const minDate = await Show.findOne(
    { date: { $gte: '2027-01-01', $lte: '2027-01-31' } },
    { date: 1 }
  ).sort({ date: 1 });
  const maxDate = await Show.findOne(
    { date: { $gte: '2027-01-01', $lte: '2027-01-31' } },
    { date: 1 }
  ).sort({ date: -1 });

  console.log(`   Earliest: ${minDate?.date || 'N/A'}`);
  console.log(`   Latest: ${maxDate?.date || 'N/A'}`);

  // Pricing verification
  console.log(`\n💰 Pricing Check:`);
  const priceSample = await Show.findOne({
    date: { $gte: '2027-01-01', $lte: '2027-01-31' },
  });

  if (priceSample) {
    console.log(`   Silver: ₹${priceSample.pricing.silver}`);
    console.log(`   Gold: ₹${priceSample.pricing.gold}`);
    console.log(`   Recliner: ₹${priceSample.pricing.recliner}`);
  }

  // Tier seats verification
  console.log(`\n💺 Tier Seats Check:`);
  if (priceSample) {
    console.log(`   Silver seats: ${priceSample.tierSeats.silver}`);
    console.log(`   Gold seats: ${priceSample.tierSeats.gold}`);
    console.log(`   Recliner seats: ${priceSample.tierSeats.recliner}`);
    console.log(`   Total seats: ${priceSample.totalSeats}`);
  }

  // Cities coverage
  console.log(`\n🏙️  Cities with January 2027 Shows:`);
  const cities = await Show.distinct('city', {
    date: { $gte: '2027-01-01', $lte: '2027-01-31' },
  });
  cities.sort().forEach((city) => {
    console.log(`   • ${city}`);
  });

  // Showtimes available
  console.log(`\n⏰ Available Showtimes:`);
  const times = await Show.distinct('time', {
    date: { $gte: '2027-01-01', $lte: '2027-01-31' },
  });
  times.sort().forEach((time) => {
    console.log(`   • ${time}`);
  });

  console.log(`\n✅ Verification complete!`);
  await mongoose.disconnect();
};

verify().catch((err) => {
  console.error('❌ Error:', err.message);
  process.exit(1);
});
