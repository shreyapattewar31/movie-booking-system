import 'dotenv/config';
import mongoose from 'mongoose';
import connectDB from './config/db.js';
import User from './models/User.js';
import Movie from './models/Movie.js';
import Show from './models/Show.js';
import Booking from './models/Booking.js';

const dateFromToday = (offset) => {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  return d.toISOString().slice(0, 10);
};

const seed = async () => {
  await connectDB();

  await Promise.all([
    User.deleteMany({}),
    Movie.deleteMany({}),
    Show.deleteMany({}),
    Booking.deleteMany({}),
  ]);

  const admin = await User.create({
    name: 'Admin',
    email: 'admin@movie.com',
    password: 'admin123',
    role: 'admin',
  });
  const user = await User.create({
    name: 'Demo User',
    email: 'user@movie.com',
    password: 'user123',
    role: 'user',
  });

  const movies = await Movie.create([
    {
      title: 'Interstellar',
      genre: 'Sci-Fi',
      duration: 169,
      language: 'English',
      description:
        'A team of explorers travel through a wormhole in space in an attempt to ensure humanity\'s survival.',
    },
    {
      title: 'Inception',
      genre: 'Sci-Fi / Thriller',
      duration: 148,
      language: 'English',
      description:
        'A thief who steals corporate secrets through dream-sharing technology is given the inverse task of planting an idea into the mind of a C.E.O.',
    },
    {
      title: '3 Idiots',
      genre: 'Comedy / Drama',
      duration: 170,
      language: 'Hindi',
      description:
        'Two friends search for their long-lost college buddy while recalling the days of their engineering college and the lessons of an unconventional genius.',
    },
    {
      title: 'The Dark Knight',
      genre: 'Action / Crime',
      duration: 152,
      language: 'English',
      description:
        'Batman faces the Joker, a criminal mastermind who plunges Gotham into anarchy and forces the Dark Knight closer to crossing the line between hero and vigilante.',
    },
    {
      title: 'Spirited Away',
      genre: 'Animation / Fantasy',
      duration: 125,
      language: 'Japanese',
      description:
        'During her family\'s move, a sullen 10-year-old girl wanders into a world ruled by gods, witches and spirits, where humans are changed into beasts.',
    },
  ]);

  const times = ['10:00', '14:30', '19:00', '22:15'];
  const shows = [];
  for (let m = 0; m < movies.length; m++) {
    for (let day = 0; day < 3; day++) {
      shows.push({
        movie: movies[m]._id,
        date: dateFromToday(day),
        time: times[(m + day) % times.length],
        screen: `Screen ${(m % 3) + 1}`,
        totalSeats: 60 + (m % 3) * 20,
        pricing: {
          silver: 150 + m * 25,
          gold: 220 + m * 25,
          recliner: 370 + m * 25,
        },
      });
    }
  }
  // Avoid same screen/date/time clashes from the rotation above.
  const seen = new Set();
  const uniqueShows = shows.filter((s) => {
    const key = `${s.date}|${s.time}|${s.screen}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
  await Show.create(uniqueShows);

  console.log('Seed complete.');
  console.log('Admin login: admin@movie.com / admin123');
  console.log('User login:  user@movie.com / user123');
  await mongoose.disconnect();
};

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});