import 'dotenv/config';
import mongoose from 'mongoose';
import connectDB from './config/db.js';
import { seedPeople, linkRajaShivajiCast } from './utils/seedPeople.js';

const seed = async () => {
  await connectDB();
  try {
    const people = await seedPeople();
    const result = await linkRajaShivajiCast();
    if (!result.success) {
      throw new Error(result.message || result.error || 'Could not link the sample movie cast.');
    }
    console.log(`Seeded ${people.length} people and linked ${result.castCount} cast members to ${result.movieId}.`);
  } finally {
    await mongoose.disconnect();
  }
};

seed().catch((error) => {
  console.error('Could not seed movie cast:', error);
  process.exitCode = 1;
});
