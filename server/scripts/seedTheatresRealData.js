import mongoose from 'mongoose';
import 'dotenv/config';
import Theatre from '../src/models/Theatre.js';

async function seedRealTheatres() {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/cinebook');
    console.log('✅ Connected to MongoDB');

    // Clear existing theatres
    await Theatre.deleteMany({});
    console.log('🗑️  Cleared existing theatres');

    const theatres = [
      // PUNE - Katraj Area (Real coordinates)
      {
        name: 'Abhiruchi Cinema',
        city: 'Pune',
        state: 'Maharashtra',
        area: 'Katraj',
        lat: 18.4938,
        lng: 73.8358,
        screens: 2,
      },
      {
        name: 'City Pride Satra Road',
        city: 'Pune',
        state: 'Maharashtra',
        area: 'Satra Road',
        lat: 18.4645,
        lng: 73.8445,
        screens: 3,
      },

      // PUNE - Viman Nagar
      {
        name: 'PVR Cinemas Viman Nagar',
        city: 'Pune',
        state: 'Maharashtra',
        area: 'Viman Nagar',
        lat: 18.5674,
        lng: 73.9119,
        screens: 4,
      },

      // PUNE - Camp
      {
        name: 'Inox Pune Camp',
        city: 'Pune',
        state: 'Maharashtra',
        area: 'Camp',
        lat: 18.5204,
        lng: 73.8567,
        screens: 5,
      },

      // PUNE - Baner
      {
        name: 'Cinepolis Pune Baner',
        city: 'Pune',
        state: 'Maharashtra',
        area: 'Baner',
        lat: 18.5648,
        lng: 73.7997,
        screens: 3,
      },

      // MUMBAI - Dadar
      {
        name: 'Cinepolis Mumbai Dadar',
        city: 'Mumbai',
        state: 'Maharashtra',
        area: 'Dadar',
        lat: 19.0176,
        lng: 72.8292,
        screens: 6,
      },

      // MUMBAI - Lower Parel
      {
        name: 'PVR Cinemas Lower Parel',
        city: 'Mumbai',
        state: 'Maharashtra',
        area: 'Lower Parel',
        lat: 19.0066,
        lng: 72.8359,
        screens: 5,
      },

      // MUMBAI - Powai
      {
        name: 'Inox Mumbai Powai',
        city: 'Mumbai',
        state: 'Maharashtra',
        area: 'Powai',
        lat: 19.1136,
        lng: 72.9044,
        screens: 4,
      },

      // MUMBAI - Vile Parle
      {
        name: 'Regal Cinemas Mumbai',
        city: 'Mumbai',
        state: 'Maharashtra',
        area: 'Vile Parle',
        lat: 19.1142,
        lng: 72.8321,
        screens: 3,
      },

      // HYDERABAD - Banjara Hills
      {
        name: 'AMB Cinemas Hyderabad',
        city: 'Hyderabad',
        state: 'Telangana',
        area: 'Banjara Hills',
        lat: 17.3850,
        lng: 78.4867,
        screens: 7,
      },

      // HYDERABAD - Gachibowli
      {
        name: 'Cinepolis Gachibowli',
        city: 'Hyderabad',
        state: 'Telangana',
        area: 'Gachibowli',
        lat: 17.3625,
        lng: 78.3815,
        screens: 5,
      },

      // HYDERABAD - Kukatpally
      {
        name: 'PVR Cinemas Kukatpally',
        city: 'Hyderabad',
        state: 'Telangana',
        area: 'Kukatpally',
        lat: 17.3900,
        lng: 78.4056,
        screens: 4,
      },

      // HYDERABAD - Hitec City
      {
        name: 'Inox Hyderabad HITEC',
        city: 'Hyderabad',
        state: 'Telangana',
        area: 'HITEC City',
        lat: 17.3620,
        lng: 78.3785,
        screens: 6,
      },
    ];

    const created = await Theatre.insertMany(theatres);
    console.log(`\n🎬 Created ${created.length} theatres with real coordinates:\n`);

    // Group by city
    const byCity = {};
    created.forEach((t) => {
      if (!byCity[t.city]) byCity[t.city] = [];
      byCity[t.city].push(t);
    });

    // Display by city
    Object.entries(byCity)
      .sort()
      .forEach(([city, cts]) => {
        console.log(`\n📍 ${city} (${cts.length} theatres):`);
        cts.forEach((t) => {
          console.log(
            `  • ${t.name.padEnd(30)} [${t.area.padEnd(15)}] ${t.lat}, ${t.lng} (${t.screens} screens)`
          );
        });
      });

    console.log('\n✅ Theatres seeded successfully!\n');
    console.log('Testing geolocation:');
    console.log('  Katraj, Pune area: 18.49, 73.83');
    console.log('    → Should show Abhiruchi & City Pride nearby\n');

    mongoose.connection.close();
    console.log('Database connection closed\n');
  } catch (err) {
    console.error('❌ Error:', err.message);
    process.exit(1);
  }
}

seedRealTheatres();
