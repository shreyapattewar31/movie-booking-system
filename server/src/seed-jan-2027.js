/**
 * Seed January 2027 shows for all movies across all theatres
 * Run with: node src/seed-jan-2027.js
 * 
 * This script:
 * - Keeps all existing Users and Bookings (non-destructive)
 * - Adds multiple daily showtimes for each movie in each theatre
 * - Uses tier-based seat allocation and pricing
 * - Idempotent: won't create duplicate shows
 */

import 'dotenv/config';
import mongoose from 'mongoose';
import connectDB from './config/db.js';
import Movie from './models/Movie.js';
import Show from './models/Show.js';
import Theatre from './models/Theatre.js';
import { generateSeatLayout } from './utils/seatLayout.js';

const seed = async () => {
  await connectDB();

  console.log('📅 Fetching all movies and theatres...');
  const movies = await Movie.find({});
  const theatres = await Theatre.find({});

  if (!movies.length || !theatres.length) {
    console.error('❌ No movies or theatres found. Run main seed first: npm run seed');
    process.exit(1);
  }

  console.log(`✓ Found ${movies.length} movies and ${theatres.length} theatres`);

  // Define showtime slots (Morning, Matinee, Evening, Night)
  const showSlots = [
    { time: '10:00', label: 'Morning' },
    { time: '13:00', label: 'Matinee' },
    { time: '16:30', label: 'Evening' },
    { time: '19:30', label: 'Night' },
    { time: '22:00', label: 'Late Night' },
  ];

  // Pricing for each tier (consistent across all shows)
  const pricing = {
    silver: 180,
    gold: 250,
    recliner: 400,
  };

  // Tier-based seat allocation (totals: 41 seats per show)
  const tierAllocation = {
    silver: 13,   // Classic/Budget tier
    gold: 13,     // Mid-tier
    recliner: 15, // Premium/VIP
  };

  // Generate shows for each day in January 2027 (1st to 31st)
  const january2027Dates = [];
  for (let day = 1; day <= 31; day++) {
    const dateStr = `2027-01-${String(day).padStart(2, '0')}`;
    january2027Dates.push(dateStr);
  }

  console.log(`\n🎬 Generating shows for January 2027 (${january2027Dates.length} days)...`);

  let createdCount = 0;
  let skippedCount = 0;

  // For each movie
  for (const movie of movies) {
    console.log(`\n📽️  ${movie.title}`);

    // For each theatre
    for (const theatre of theatres) {
      // For each screen in the theatre
      for (const screen of theatre.screens) {
        // For each day in January 2027
        for (const date of january2027Dates) {
          // For each showtime slot
          for (const slot of showSlots) {
            // Check if this show already exists (idempotent)
            const existingShow = await Show.findOne({
              movie: movie._id,
              theatre: theatre._id,
              date,
              time: slot.time,
              screen,
            });

            if (existingShow) {
              skippedCount++;
              continue;
            }

            // Generate tier-based layout
            const { layoutSnapshot, tierCounts, totalSeats } = generateSeatLayout(
              tierAllocation.silver,
              tierAllocation.gold,
              tierAllocation.recliner,
              []
            );

            // Create the show
            const showDoc = await Show.create({
              movie: movie._id,
              theatre: theatre._id,
              city: theatre.city,
              date,
              time: slot.time,
              screen,
              totalSeats,
              tierSeats: tierCounts,
              pricing,
              layoutSnapshot,
              bookedSeats: [],
            });

            createdCount++;

            // Log progress every 50 shows
            if ((createdCount + skippedCount) % 50 === 0) {
              console.log(`  ${showSlots.length} slots × ${january2027Dates.length} days = ✓ ${createdCount} created, ${skippedCount} skipped`);
            }
          }
        }
      }
    }

    console.log(`  ✓ ${movie.title}: ${showSlots.length} slots × ${january2027Dates.length} days × ${theatre.screens.length} screens per theatre`);
  }

  console.log(`\n✅ Seeding complete!`);
  console.log(`   Total shows created: ${createdCount}`);
  console.log(`   Total shows skipped (already exist): ${skippedCount}`);
  console.log(`   Total shows in DB: ${await Show.countDocuments()}`);

  // Show sample statistics
  console.log(`\n📊 Sample January 2027 Shows:`);
  
  for (const movieTitle of ['Dhurandhar', 'Avengers: Doomsday', 'Dune: Part Two', 'Eetha']) {
    const movie = movies.find((m) => m.title === movieTitle);
    if (!movie) continue;
    
    const count = await Show.countDocuments({
      movie: movie._id,
      date: { $gte: '2027-01-01', $lte: '2027-01-31' },
    });
    
    console.log(`   ${movieTitle}: ${count} shows`);

    // Show sample showtimes for Jan 1
    const sampleShows = await Show.find({
      movie: movie._id,
      date: '2027-01-01',
    })
      .populate('theatre', 'name city')
      .limit(3);

    for (const show of sampleShows) {
      console.log(`     - ${show.date} ${show.time} at ${show.theatre?.name} (${show.screen})`);
    }
  }

  // Final verification
  console.log(`\n🔍 Final Verification:`);
  const jan2027Shows = await Show.countDocuments({
    date: { $gte: '2027-01-01', $lte: '2027-01-31' },
  });
  console.log(`   Total shows in January 2027: ${jan2027Shows}`);
  console.log(`   Expected: ${movies.length} movies × ${theatres.length} theatres × ${theatres[0].screens.length} screens × ${showSlots.length} slots × 31 days`);

  await mongoose.disconnect();
  console.log('\n✓ Done! Database disconnected.');
};

seed().catch((err) => {
  console.error('❌ Seed error:', err.message);
  process.exit(1);
});
