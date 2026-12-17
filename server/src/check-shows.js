/**
 * Quick check: how many shows were created for each movie in January 2027
 */

import 'dotenv/config';
import mongoose from 'mongoose';
import connectDB from './config/db.js';
import Movie from './models/Movie.js';
import Show from './models/Show.js';

const check = async () => {
  await connectDB();

  const movies = await Movie.find({});
  
  console.log('Movies and their January 2027 show counts:\n');
  
  for (const movie of movies) {
    const count = await Show.countDocuments({
      movie: movie._id,
      date: { $gte: '2027-01-01', $lte: '2027-01-31' },
    });
    console.log(`${movie.title}: ${count}`);
  }

  const totalJan = await Show.countDocuments({
    date: { $gte: '2027-01-01', $lte: '2027-01-31' },
  });
  
  console.log(`\nTotal January 2027: ${totalJan}`);
  console.log(`Total all shows: ${await Show.countDocuments()}`);

  await mongoose.disconnect();
};

check().catch(err => console.error(err.message));
