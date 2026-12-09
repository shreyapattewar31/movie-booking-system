import 'dotenv/config';
import mongoose from 'mongoose';
import connectDB from './config/db.js';
import Movie from './models/Movie.js';
import Show from './models/Show.js';
import Booking from './models/Booking.js';

const dateFromToday = (offset) => {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const seed = async () => {
  await connectDB();

  // Registered accounts are preserved; only catalogue data is reseeded.
  await Promise.all([Movie.deleteMany({}), Show.deleteMany({}), Booking.deleteMany({})]);

  const movies = await Movie.create([
    {
      title: 'Eetha',
      genre: 'Drama / Musical',
      duration: 145,
      language: 'Marathi',
      posterUrl: '/posters/eetha.jpg',
      description:
        'Inspired by legendary Tamasha and Lavani artist Vithabai Narayangaonkar, Eetha follows her rise from village stages to becoming a cultural icon.',
    },
    {
      title: 'Ramayan',
      genre: 'Action / Animation',
      duration: 135,
      language: 'Hindi',
      posterUrl: '/posters/ramayan.jpg',
      description:
        'Exiled from Ayodhya, Prince Rama unites with Hanuman and a mighty army to rescue Sita from Lanka and restore dharma.',
    },
    {
      title: 'Raja Shivaji',
      genre: 'Action / Drama',
      duration: 155,
      language: 'Marathi',
      posterUrl: '/posters/raja-shivaji.jpg',
      description:
        'Chronicles the courage, strategy, and indomitable spirit of Chhatrapati Shivaji Maharaj as he lays the foundation of Swarajya.',
    },
    {
      title: 'Matrubhoomi',
      genre: 'Action / Drama',
      duration: 142,
      language: 'Hindi',
      posterUrl: '/posters/matrubhoomi.jpg',
      description:
        'Inspired by the 2020 Galwan Valley standoff, Colonel Sandeep leads his soldiers with extraordinary courage, sacrifice, and a heartfelt plea for peace.',
    },
    {
      title: 'Dhurandhar',
      genre: 'Action / Thriller',
      duration: 155,
      language: 'Hindi',
      posterUrl: '/posters/dhurandhar.jpg',
      description:
        'An undercover intelligence operative infiltrates a shadowy cross-border syndicate, walking a razor-thin line between duty and survival.',
    },
    {
      title: 'Avengers: Doomsday',
      genre: 'Action / Sci-Fi',
      duration: 151,
      language: 'English',
      posterUrl: '/posters/avengers-doomsday.jpg',
      description:
        'Earth’s mightiest heroes reunite across fractured realities when Doctor Doom unleashes a multiversal threat that could end existence.',
    },
    {
      title: 'Dune: Part Two',
      genre: 'Action / Sci-Fi',
      duration: 166,
      language: 'English',
      posterUrl: '/posters/dune-part-two.jpg',
      description:
        'Paul Atreides unites with Chani and the Fremen on Arrakis to wage war against the conspirators who destroyed his family.',
    },
    {
      title: 'Interstellar',
      genre: 'Sci-Fi / Drama',
      duration: 169,
      language: 'English',
      posterUrl: '/posters/interstellar.jpg',
      description:
        'A team of explorers travels through a distant wormhole in search of a habitable new home as Earth faces ecological collapse.',
    },
    {
      title: 'Inception',
      genre: 'Thriller / Sci-Fi',
      duration: 148,
      language: 'English',
      posterUrl: '/posters/inception.jpg',
      description:
        'A skilled thief who steals secrets from within dreams is offered a chance at redemption if he can plant an idea in a target’s mind.',
    },
    {
      title: '3 Idiots',
      genre: 'Comedy / Drama',
      duration: 170,
      language: 'Hindi',
      posterUrl: '/posters/3-idiots.jpg',
      description:
        'Two friends set out to find their long-lost college buddy while reliving the laughter, pressure, and lessons of their engineering days.',
    },
    {
      title: 'The Dark Knight',
      genre: 'Action / Thriller',
      duration: 152,
      language: 'English',
      posterUrl: '/posters/dark-knight.jpg',
      description:
        'Batman’s fight against organized crime spirals into chaos when the Joker emerges to push Gotham and its protector past their limits.',
    },
    {
      title: 'Spirited Away',
      genre: 'Animation / Fantasy',
      duration: 125,
      language: 'Japanese',
      posterUrl: '/posters/spirited-away.png',
      description:
        'Trapped in a mysterious spirit realm after her parents are transformed into pigs, a young girl must work in a bathhouse to free them.',
    },
  ]);

  const times = ['10:00', '14:30', '19:00', '22:15'];
  const screens = ['Screen 1', 'Screen 2', 'Screen 3', 'Screen 4'];
  const shows = [];
  for (let m = 0; m < movies.length; m++) {
    for (let day = 1; day <= 3; day++) {
      const slot = (m + day) % times.length;
      const screenIdx = Math.floor(m / times.length) * 1 + ((m + day) % screens.length);
      shows.push({
        movie: movies[m]._id,
        date: dateFromToday(day),
        time: times[slot],
        screen: screens[screenIdx % screens.length],
        totalSeats: 60 + (m % 3) * 20,
        pricing: {
          silver: 150 + (m % 4) * 25,
          gold: 220 + (m % 4) * 25,
          recliner: 370 + (m % 4) * 25,
        },
      });
    }
  }
  // Ensure no same screen/date/time clashes.
  const seen = new Set();
  const uniqueShows = shows.filter((s) => {
    const key = `${s.date}|${s.time}|${s.screen}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
  await Show.create(uniqueShows);

  console.log('Seed complete.');
  console.log('All new registrations default to role "user".');
  console.log('To create an admin, run: npm run create-admin');
  await mongoose.disconnect();
};

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});