import 'dotenv/config';
import mongoose from 'mongoose';
import connectDB from './config/db.js';
import Movie from './models/Movie.js';
import Show from './models/Show.js';
import Blog from './models/Blog.js';
import Theatre from './models/Theatre.js';
import { seedPeople, linkAllMovies } from './utils/seedPeople.js';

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

  // IDEMPOTENT: Only reseed movies, shows, and blogs. Preserve users and bookings.
  await Promise.all([
    Movie.deleteMany({}),
    Show.deleteMany({}),
    Blog.deleteMany({}),
    Theatre.deleteMany({}),
  ]);

  // Define comprehensive theater data across all 8 cities with matching state names from indiaLocations.js
  const theatreData = [
    // ===== PUNE (Maharashtra) =====
    {
      name: 'Abhiruchi City Pride',
      city: 'Pune',
      state: 'Maharashtra',
      area: 'Sinhagad Road (Vadgaon Budruk)',
      address: 'Abhiruchi Mall, Plot 59, 1C, Sinhagad Road, Vadgaon Budruk, Pune',
      pincode: '411041',
      lat: 18.4629,
      lng: 73.8167,
      screens: ['Screen 1', 'Screen 2', 'Screen 3', 'Screen 4'],
    },
    {
      name: 'City Pride Satara Road',
      city: 'Pune',
      state: 'Maharashtra',
      area: 'Satara Road (Maharshi Nagar)',
      address: 'Adinath Society, Pune-Satara Road, Opp. Bhapkar Petrol Pump, Pune',
      pincode: '411009',
      lat: 18.4867,
      lng: 73.8577,
      screens: ['Screen 1', 'Screen 2', 'Screen 3', 'Screen 4'],
    },
    {
      name: 'City Pride Royal Heritage',
      city: 'Pune',
      state: 'Maharashtra',
      area: 'NIBM / Undri',
      address: 'Royal Heritage Mall, NIBM Road, Pune',
      pincode: '411060',
      lat: 18.4664,
      lng: 73.9022,
      screens: ['Screen 1', 'Screen 2', 'Screen 3'],
    },
    {
      name: 'City Pride Kothrud',
      city: 'Pune',
      state: 'Maharashtra',
      area: 'Kothrud',
      address: 'Paschimanagri, near Anand Residency, Kothrud, Pune',
      pincode: '411038',
      lat: 18.5018,
      lng: 73.8110,
      screens: ['Screen 1', 'Screen 2', 'Screen 3', 'Screen 4'],
    },
    {
      name: 'PVR ICON Pavilion Mall',
      city: 'Pune',
      state: 'Maharashtra',
      area: 'Senapati Bapat Road',
      address: '3rd Floor, The Pavilion Mall, SB Road, Shivajinagar, Pune',
      pincode: '411016',
      lat: 18.5335,
      lng: 73.8299,
      screens: ['Screen 1', 'Screen 2', 'Screen 3', 'Screen 4'],
    },

    // ===== NASHIK (Maharashtra) =====
    {
      name: 'PVR City Center Mall',
      city: 'Nashik',
      state: 'Maharashtra',
      area: 'Untwadi',
      address: 'PVR Cinemas, City Center Mall, Untwadi, Nashik',
      pincode: '422002',
      lat: 19.9975,
      lng: 73.7898,
      screens: ['Screen 1', 'Screen 2', 'Screen 3'],
    },
    {
      name: 'MovieMax College Road',
      city: 'Nashik',
      state: 'Maharashtra',
      area: 'College Road',
      address: 'MovieMax Cinema, College Road, Nashik',
      pincode: '422005',
      lat: 19.9856,
      lng: 73.7940,
      screens: ['Screen 1', 'Screen 2', 'Screen 3', 'Screen 4'],
    },
    {
      name: 'Regimental Mukta A2 Cinemas',
      city: 'Nashik',
      state: 'Maharashtra',
      area: 'Nashik Road',
      address: 'Mukta A2 Cinemas, Regimental Road, Nashik',
      pincode: '422101',
      lat: 19.8706,
      lng: 73.9238,
      screens: ['Screen 1', 'Screen 2', 'Screen 3'],
    },

    // ===== NANDED (Maharashtra) =====
    {
      name: 'PVR Treasure Bazaar',
      city: 'Nanded',
      state: 'Maharashtra',
      area: 'VIP Road',
      address: 'PVR Cinemas, Treasure Bazaar, VIP Road, Nanded',
      pincode: '431602',
      lat: 19.1686,
      lng: 77.3324,
      screens: ['Screen 1', 'Screen 2', 'Screen 3'],
    },
    {
      name: 'Carnival Cinemas Vazirabad',
      city: 'Nanded',
      state: 'Maharashtra',
      area: 'Vazirabad',
      address: 'Carnival Cinemas, Vazirabad Road, Nanded',
      pincode: '431604',
      lat: 19.1543,
      lng: 77.3295,
      screens: ['Screen 1', 'Screen 2', 'Screen 3'],
    },
    {
      name: 'Abhinay Multiplex',
      city: 'Nanded',
      state: 'Maharashtra',
      area: 'Shivaji Nagar',
      address: 'Abhinay Multiplex, Shivaji Nagar, Nanded',
      pincode: '431605',
      lat: 19.1728,
      lng: 77.3215,
      screens: ['Screen 1', 'Screen 2', 'Screen 3', 'Screen 4'],
    },

    // ===== AURANGABAD (Maharashtra) [Note: indiaLocations.js uses "Chhatrapati Sambhajinagar"]
    {
      name: 'INOX Prozone Mall',
      city: 'Chhatrapati Sambhajinagar',
      state: 'Maharashtra',
      area: 'Chikalthana',
      address: 'INOX Cinemas, Prozone Mall, Chikalthana, Chhatrapati Sambhajinagar',
      pincode: '431210',
      lat: 19.8973,
      lng: 75.3395,
      screens: ['Screen 1', 'Screen 2', 'Screen 3', 'Screen 4'],
    },
    {
      name: 'PVR Jalna Road',
      city: 'Chhatrapati Sambhajinagar',
      state: 'Maharashtra',
      area: 'Jalna Road',
      address: 'PVR Cinemas, Jalna Road, Chhatrapati Sambhajinagar',
      pincode: '431001',
      lat: 19.8773,
      lng: 75.3400,
      screens: ['Screen 1', 'Screen 2', 'Screen 3'],
    },
    {
      name: 'Connplex Smart Theatre',
      city: 'Chhatrapati Sambhajinagar',
      state: 'Maharashtra',
      area: 'CIDCO',
      address: 'Connplex Smart Theatre, CIDCO Area, Chhatrapati Sambhajinagar',
      pincode: '431003',
      lat: 19.8846,
      lng: 75.3576,
      screens: ['Screen 1', 'Screen 2', 'Screen 3', 'Screen 4'],
    },

    // ===== PATNA (Bihar) =====
    {
      name: 'Cinepolis P&M Mall',
      city: 'Patna',
      state: 'Bihar',
      area: 'Patliputra',
      address: 'Cinepolis, P&M Mall, Patliputra, Patna',
      pincode: '800023',
      lat: 25.6156,
      lng: 85.1317,
      screens: ['Screen 1', 'Screen 2', 'Screen 3', 'Screen 4'],
    },
    {
      name: 'INOX City Centre Mall',
      city: 'Patna',
      state: 'Bihar',
      area: 'Buddha Marg',
      address: 'INOX Cinemas, City Centre Mall, Buddha Marg, Patna',
      pincode: '800001',
      lat: 25.5941,
      lng: 85.1376,
      screens: ['Screen 1', 'Screen 2', 'Screen 3'],
    },
    {
      name: 'Mona 70MM Cinema',
      city: 'Patna',
      state: 'Bihar',
      area: 'Gandhi Maidan',
      address: 'Mona 70MM Cinema, Gandhi Maidan, Patna',
      pincode: '800004',
      lat: 25.5890,
      lng: 85.1215,
      screens: ['Screen 1', 'Screen 2', 'Screen 3', 'Screen 4'],
    },

    // ===== BHOPAL (Madhya Pradesh) =====
    {
      name: 'PVR Aura Mall',
      city: 'Bhopal',
      state: 'Madhya Pradesh',
      area: 'Trilanga',
      address: 'PVR Cinemas, Aura Mall, Trilanga, Bhopal',
      pincode: '462038',
      lat: 23.1815,
      lng: 77.4729,
      screens: ['Screen 1', 'Screen 2', 'Screen 3', 'Screen 4'],
    },
    {
      name: 'Cinepolis DB City Mall',
      city: 'Bhopal',
      state: 'Madhya Pradesh',
      area: 'Arera Hills',
      address: 'Cinepolis, DB City Mall, Arera Hills, Bhopal',
      pincode: '462011',
      lat: 23.1964,
      lng: 77.4473,
      screens: ['Screen 1', 'Screen 2', 'Screen 3'],
    },
    {
      name: 'Mukta A2 Cinemas People\'s Mall',
      city: 'Bhopal',
      state: 'Madhya Pradesh',
      area: 'Bhanpur',
      address: 'Mukta A2 Cinemas, People\'s Mall, Bhanpur, Bhopal',
      pincode: '462001',
      lat: 23.1670,
      lng: 77.3810,
      screens: ['Screen 1', 'Screen 2', 'Screen 3', 'Screen 4'],
    },

    // ===== MUMBAI (Maharashtra) =====
    {
      name: 'PVR Mumbai',
      city: 'Mumbai',
      state: 'Maharashtra',
      area: 'Dadar',
      address: 'PVR Cinemas, Dadar West, Mumbai',
      pincode: '400028',
      lat: 19.0176,
      lng: 72.8292,
      screens: ['Screen 1', 'Screen 2', 'Screen 3'],
    },

    // ===== HYDERABAD (Telangana) =====
    {
      name: 'INOX Hyderabad',
      city: 'Hyderabad',
      state: 'Telangana',
      area: 'Hitech City',
      address: 'INOX, Hitech City, Hyderabad',
      pincode: '500081',
      lat: 17.3631,
      lng: 78.4116,
      screens: ['Screen 1', 'Screen 2', 'Screen 3', 'Screen 4'],
    },
  ];

  console.log(`Creating ${theatreData.length} theatres...`);
  const theatres = await Theatre.create(theatreData);

  // Seed people (cast & crew profiles) before movies so we can link them below.
  await seedPeople();

  const movies = await Movie.create([
    {
      title: 'Eetha',
      genre: 'Drama / Musical',
      duration: 145,
      language: 'Marathi',
      posterUrl: '/posters/eetha.jpg',
      description:
        'A fictionalized Hindi musical drama starring Shraddha Kapoor as Tamasha and Lavani artist Eetha Gaonkar, inspired by incidents from the life of Vithabai Narayangaonkar.',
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
        'Earth\'s mightiest heroes reunite across fractured realities when Doctor Doom unleashes a multiversal threat that could end existence.',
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
        'A skilled thief who steals secrets from within dreams is offered a chance at redemption if he can plant an idea in a target\'s mind.',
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
        'Batman\'s fight against organized crime spirals into chaos when the Joker emerges to push Gotham and its protector past their limits.',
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

  console.log(`Created ${movies.length} movies.`);

  // Link verified cast & crew to every seeded movie (idempotent).
  const linkResults = await linkAllMovies();
  for (const r of linkResults) {
    if (r.error) {
      console.log(`⚠️  ${r.title}: ${r.error}`);
    } else {
      console.log(`✅ ${r.title}: cast=${r.castAdded} crew=${r.crewAdded}`);
    }
  }

  // Generate shows across all theatres, all movies, for today + 4 days (5 days total)
  const showtimes = ['10:00', '14:30', '19:00', '22:15']; // 4 daily slots
  const shows = [];
  const seenShowKeys = new Set();

  for (let dayOffset = 0; dayOffset < 5; dayOffset++) {
    const showDate = dateFromToday(dayOffset);
    for (let theatreIdx = 0; theatreIdx < theatres.length; theatreIdx++) {
      const theatre = theatres[theatreIdx];
      for (let screenIdx = 0; screenIdx < theatre.screens.length; screenIdx++) {
        const screen = theatre.screens[screenIdx];
        for (let movieIdx = 0; movieIdx < movies.length; movieIdx++) {
          const movie = movies[movieIdx];
          // Deterministic slot assignment: rotate showtimes to vary across days and movies
          const timeSlot = (movieIdx + dayOffset + theatreIdx + screenIdx) % showtimes.length;
          const time = showtimes[timeSlot];

          // Unique key to avoid duplicates
          const key = `${theatre._id}|${screen}|${showDate}|${time}`;
          if (seenShowKeys.has(key)) continue;
          seenShowKeys.add(key);

          shows.push({
            movie: movie._id,
            theatre: theatre._id,
            city: theatre.city,
            date: showDate,
            time,
            screen,
            totalSeats: 60 + (movieIdx % 3) * 20,
            pricing: {
              silver: 150 + (movieIdx % 4) * 25,
              gold: 220 + (movieIdx % 4) * 25,
              recliner: 370 + (movieIdx % 4) * 25,
            },
          });
        }
      }
    }
  }

  console.log(`Creating ${shows.length} shows across all theatres for 5 days...`);
  await Show.create(shows);

  await Blog.create([
    {
      title: 'How to book movie tickets online in under a minute',
      excerpt: 'From picking a show to grabbing the best seat — a quick walkthrough of the booking flow.',
      tags: ['booking', 'guide', 'tickets'],
      published: true,
      content:
        'Booking a movie should be as easy as buying popcorn. Start from the Movies page, pick a film, choose a showtime that fits your day, and select your seats on the interactive map.\n\nSilver, Gold and Recliner tiers are priced separately, so you always know what you are paying for. Add snacks, apply a promo code if you have one, and pay — your ticket with a QR code lands in My Bookings and in your inbox.',
    },
    {
      title: 'Picking the perfect seat: silver, gold or recliner?',
      excerpt: 'Every screen has three seat tiers. Here is how to choose between them.',
      tags: ['seats', 'guide', 'theatres'],
      published: true,
      content:
        'Silver seats sit towards the back corners — great on a budget. Gold seats are centre hall, the sweet spot for picture and sound. Recliners are usually the front rows with full legroom, best for long blockbusters.\n\nTip: for 3D and action films, centre Gold rows give the most immersive view without straining your neck.',
    },
    {
      title: 'This week at the box office',
      excerpt: 'The releases, the language options and the showtimes worth your weekend.',
      tags: ['box-office', 'movies', 'weekly'],
      published: true,
      content:
        'Big spectacles, regional gems and a couple of re-releases — the weekly line-up has something for every mood. Filter the Movies page by language or genre to narrow it down, and check out ratings from other viewers before you book.\n\nGot an opinion after watching? Rate the film out of 10 on its movie page and help fellow moviegoers decide.',
    },
  ]);

  console.log('Seed complete.');
  console.log(`\n✅ Created ${theatres.length} theatres across 8 cities`);
  console.log(`✅ Created ${movies.length} movies`);
  console.log(`✅ Created ${shows.length} shows (5 days × 12 movies × all theatres & screens)`);
  console.log('✅ Created 3 blog posts (published)');
  console.log('\n📌 IDEMPOTENT: User accounts and bookings preserved.');
  console.log('All new registrations default to role "user".');
  console.log('To create an admin, run: npm run create-admin');
  await mongoose.disconnect();
};

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
