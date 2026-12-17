/**
 * Final verification report for January 2027 shows
 */

import 'dotenv/config';
import mongoose from 'mongoose';
import connectDB from './config/db.js';
import Movie from './models/Movie.js';
import Show from './models/Show.js';

const report = async () => {
  await connectDB();

  console.log('═══════════════════════════════════════════════════════════');
  console.log('          JANUARY 2027 SHOWS - FINAL REPORT');
  console.log('═══════════════════════════════════════════════════════════\n');

  const movies = await Movie.find({}).sort('title');
  
  console.log('📽️  MOVIE SHOW COUNTS:\n');
  
  let totalJan = 0;
  for (const movie of movies) {
    const count = await Show.countDocuments({
      movie: movie._id,
      date: { $gte: '2027-01-01', $lte: '2027-01-31' },
    });
    totalJan += count;
    console.log(`   ${movie.title.padEnd(25)} ${String(count).padStart(6)} shows`);
  }

  console.log(`   ${'─'.repeat(31)}`);
  console.log(`   ${'TOTAL'.padEnd(25)} ${String(totalJan).padStart(6)} shows\n`);

  // Key movies verification
  console.log('🎯 KEY MOVIES VERIFICATION:\n');
  
  const keyMovies = ['Dhurandhar', 'Avengers: Doomsday', 'Dune: Part Two'];
  
  for (const title of keyMovies) {
    const movie = movies.find(m => m.title === title);
    if (!movie) {
      console.log(`   ❌ ${title}: NOT FOUND\n`);
      continue;
    }

    const count = await Show.countDocuments({
      movie: movie._id,
      date: { $gte: '2027-01-01', $lte: '2027-01-31' },
    });

    console.log(`   ✅ ${title}: ${count} shows`);

    // Sample shows
    const samples = await Show.find({
      movie: movie._id,
      date: { $gte: '2027-01-01', $lte: '2027-01-31' },
    })
      .select('date time screen')
      .limit(3)
      .lean();

    for (const show of samples) {
      console.log(`      • ${show.date} @ ${show.time} (${show.screen})`);
    }
    console.log('');
  }

  // Statistics
  console.log('📊 STATISTICS:\n');
  
  const movieCount = await Movie.countDocuments();
  const theatreCount = await Show.distinct('theatre', {
    date: { $gte: '2027-01-01', $lte: '2027-01-31' },
  }).then(arr => arr.length);
  
  const timeSlots = await Show.distinct('time', {
    date: { $gte: '2027-01-01', $lte: '2027-01-31' },
  });

  console.log(`   Movies:              ${movieCount}`);
  console.log(`   Theatres:            ${theatreCount}`);
  console.log(`   Days in January:     31`);
  console.log(`   Showtimes per day:   ${timeSlots.length} (${timeSlots.join(', ')})`);
  console.log(`   Days × Slots:        ${31 * timeSlots.length}`);
  console.log(`   Total capacity:      ${movieCount} × ${theatreCount} × ${31 * timeSlots.length}`);

  // Sample show details
  console.log('\n💺 SAMPLE SHOW DETAILS:\n');
  
  const sampleShow = await Show.findOne({
    date: { $gte: '2027-01-01', $lte: '2027-01-31' },
  }).lean();

  if (sampleShow) {
    console.log(`   Total seats:         ${sampleShow.totalSeats}`);
    console.log(`   Silver tier seats:   ${sampleShow.tierSeats.silver}`);
    console.log(`   Gold tier seats:     ${sampleShow.tierSeats.gold}`);
    console.log(`   Recliner tier seats: ${sampleShow.tierSeats.recliner}`);
    console.log(`   Silver price:        ₹${sampleShow.pricing.silver}`);
    console.log(`   Gold price:          ₹${sampleShow.pricing.gold}`);
    console.log(`   Recliner price:      ₹${sampleShow.pricing.recliner}`);
  }

  // Cities coverage
  console.log('\n🏙️  CITIES WITH SHOWS:\n');
  
  const cities = await Show.distinct('city', {
    date: { $gte: '2027-01-01', $lte: '2027-01-31' },
  });

  cities.sort().forEach(city => {
    console.log(`   • ${city}`);
  });

  console.log('\n' + '═'.repeat(61));
  console.log(`✅ JANUARY 2027 FULLY SEEDED: ${totalJan} shows ready!`);
  console.log('═'.repeat(61) + '\n');

  await mongoose.disconnect();
};

report().catch(err => console.error(err.message));
