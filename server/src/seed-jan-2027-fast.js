/**
 * Fast seed for January 2027 shows - creates all in bulk
 * Run with: node src/seed-jan-2027-fast.js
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

  console.log('⚡ Fast January 2027 Show Seeder\n');
  
  const movies = await Movie.find({});
  const theatres = await Theatre.find({});

  if (!movies.length || !theatres.length) {
    console.error('❌ No movies or theatres. Run: npm run seed');
    process.exit(1);
  }

  console.log(`📽️  ${movies.length} movies, 🏟️  ${theatres.length} theatres`);

  // Check existing
  const existingCount = await Show.countDocuments({
    date: { $gte: '2027-01-01', $lte: '2027-01-31' },
  });
  console.log(`📊 Existing January 2027 shows: ${existingCount}\n`);

  const showSlots = [
    { time: '10:00' },
    { time: '13:00' },
    { time: '16:30' },
    { time: '19:30' },
    { time: '22:00' },
  ];

  const pricing = { silver: 180, gold: 250, recliner: 400 };
  const tiers = { silver: 13, gold: 13, recliner: 15 };

  // Generate all dates
  const dates = [];
  for (let d = 1; d <= 31; d++) {
    dates.push(`2027-01-${String(d).padStart(2, '0')}`);
  }

  console.log(`🎬 Creating shows in bulk...\n`);

  let movieIdx = 0;
  for (const movie of movies) {
    movieIdx++;
    
    const movieShows = [];

    for (const theatre of theatres) {
      for (const screen of theatre.screens) {
        for (const date of dates) {
          for (const slot of showSlots) {
            const { layoutSnapshot, tierCounts, totalSeats } = generateSeatLayout(
              tiers.silver,
              tiers.gold,
              tiers.recliner,
              []
            );

            movieShows.push({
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
          }
        }
      }
    }

    // Insert in bulk for this movie
    if (movieShows.length > 0) {
      await Show.insertMany(movieShows, { ordered: false });
      console.log(`[${movieIdx}/${movies.length}] ${movie.title}: +${movieShows.length} shows`);
    }
  }

  // Final count
  const finalCount = await Show.countDocuments({
    date: { $gte: '2027-01-01', $lte: '2027-01-31' },
  });

  console.log(`\n✅ Complete!`);
  console.log(`📊 Total January 2027 shows: ${finalCount}`);

  // Quick verification
  console.log(`\n🔍 Sample movies:`);
  for (const title of ['Dhurandhar', 'Avengers: Doomsday', 'Dune: Part Two']) {
    const m = movies.find(x => x.title === title);
    if (m) {
      const c = await Show.countDocuments({ movie: m._id, date: { $gte: '2027-01-01', $lte: '2027-01-31' } });
      console.log(`   ${title}: ${c}`);
    }
  }

  await mongoose.disconnect();
  console.log('\n✓ Done!');
};

seed().catch((err) => {
  console.error('❌ Error:', err.message);
  process.exit(1);
});
