import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Theatre from '../src/models/Theatre.js';

dotenv.config();

const theatreData = [
  // Pune Theatres (including Katraj / Sinhagad Rd / Satara Rd real locations)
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
    address: 'Royal Heritage Mall, NIBM Road, Dorabjee Paradise, Pune',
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
  {
    name: 'Cinepolis Seasons Mall',
    city: 'Pune',
    state: 'Maharashtra',
    area: 'Magarpatta',
    address: 'Seasons Mall, Magarpatta City, Hadapsar, Pune',
    pincode: '411028',
    lat: 18.5196,
    lng: 73.9313,
    screens: ['Screen 1', 'Screen 2', 'Screen 3'],
  },
  {
    name: 'PVR Cinemas',
    city: 'Pune',
    state: 'Maharashtra',
    area: 'Camp',
    address: 'PVR, 56 High Street, Camp, Pune',
    pincode: '411001',
    lat: 18.5204,
    lng: 73.8567,
    screens: ['Screen 1', 'Screen 2', 'Screen 3'],
  },
  {
    name: 'INOX Leisure',
    city: 'Pune',
    state: 'Maharashtra',
    area: 'Baner',
    address: 'INOX Leisure, Baner, Pune',
    pincode: '411045',
    lat: 18.5668,
    lng: 73.8043,
    screens: ['Screen 1', 'Screen 2'],
  },
  {
    name: 'Cinepolis',
    city: 'Pune',
    state: 'Maharashtra',
    area: 'Viman Nagar',
    address: 'Cinepolis, Phoenix Market City, Viman Nagar, Pune',
    pincode: '411014',
    lat: 18.5614,
    lng: 73.9105,
    screens: ['Screen 1', 'Screen 2', 'Screen 3'],
  },
  {
    name: 'Carnival Cinemas',
    city: 'Pune',
    state: 'Maharashtra',
    area: 'Hinjewadi',
    address: 'Carnival Cinemas, Hinjewadi, Pune',
    pincode: '411057',
    lat: 18.5915,
    lng: 73.7368,
    screens: ['Screen 1', 'Screen 2'],
  },

  // Hyderabad Theatres
  {
    name: 'Prasads IMAX',
    city: 'Hyderabad',
    state: 'Telangana',
    area: 'Nampally',
    address: 'Prasads IMAX, Nampally, Hyderabad',
    pincode: '500001',
    lat: 17.3650,
    lng: 78.4734,
    screens: ['Screen 1', 'Screen 2', 'Screen 3'],
  },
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
  {
    name: 'PVR Cinemas Hyderabad',
    city: 'Hyderabad',
    state: 'Telangana',
    area: 'Kukatpally',
    address: 'PVR Cinemas, Kukatpally, Hyderabad',
    pincode: '500072',
    lat: 17.4209,
    lng: 78.3597,
    screens: ['Screen 1', 'Screen 2', 'Screen 3'],
  },
  {
    name: 'Cinepolis Hyderabad',
    city: 'Hyderabad',
    state: 'Telangana',
    area: 'Banjara Hills',
    address: 'Cinepolis, Banjara Hills, Hyderabad',
    pincode: '500034',
    lat: 17.3914,
    lng: 78.4409,
    screens: ['Screen 1', 'Screen 2'],
  },

  // Mumbai Theatres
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
  {
    name: 'INOX Mumbai',
    city: 'Mumbai',
    state: 'Maharashtra',
    area: 'Bandra',
    address: 'INOX, Bandra, Mumbai',
    pincode: '400050',
    lat: 19.0596,
    lng: 72.8295,
    screens: ['Screen 1', 'Screen 2', 'Screen 3', 'Screen 4'],
  },
  {
    name: 'Cinepolis Powai',
    city: 'Mumbai',
    state: 'Maharashtra',
    area: 'Powai',
    address: 'Cinepolis, Powai, Mumbai',
    pincode: '400076',
    lat: 19.1136,
    lng: 72.9050,
    screens: ['Screen 1', 'Screen 2', 'Screen 3'],
  },
  {
    name: 'Carnival Cinemas',
    city: 'Mumbai',
    state: 'Maharashtra',
    area: 'Vile Parle',
    address: 'Carnival Cinemas, Vile Parle, Mumbai',
    pincode: '400057',
    lat: 19.1065,
    lng: 72.8554,
    screens: ['Screen 1', 'Screen 2'],
  },
  {
    name: 'Regal Cinema',
    city: 'Mumbai',
    state: 'Maharashtra',
    area: 'Colaba',
    address: 'Regal Cinema, Colaba, Mumbai',
    pincode: '400039',
    lat: 18.9676,
    lng: 72.8324,
    screens: ['Screen 1', 'Screen 2'],
  },
  // Patna, Bihar
  {
    name: 'Cinepolis P&M Mall',
    city: 'Patna',
    state: 'Bihar',
    area: 'Patliputra',
    address: 'P&M Mall, Patliputra Industrial Area, Patna',
    pincode: '800013',
    lat: 25.6276,
    lng: 85.1072,
    screens: ['Screen 1', 'Screen 2', 'Screen 3', 'Screen 4'],
  },
  {
    name: 'INOX City Centre Mall',
    city: 'Patna',
    state: 'Bihar',
    area: 'Buddha Marg',
    address: 'City Centre Mall, Buddha Marg, Lodipur, Patna',
    pincode: '800001',
    lat: 25.6119,
    lng: 85.1345,
    screens: ['Screen 1', 'Screen 2', 'Screen 3'],
  },
  {
    name: 'Mona Cinema',
    city: 'Patna',
    state: 'Bihar',
    area: 'Gandhi Maidan',
    address: 'East Gandhi Maidan, Patna',
    pincode: '800004',
    lat: 25.6197,
    lng: 85.1449,
    screens: ['Screen 1', 'Screen 2'],
  },
  {
    name: 'Regent Cinema',
    city: 'Patna',
    state: 'Bihar',
    area: 'Gandhi Maidan',
    address: 'West Gandhi Maidan, Patna',
    pincode: '800001',
    lat: 25.6184,
    lng: 85.1388,
    screens: ['Screen 1'],
  },
];

const seedTheatres = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/movie_booking');
    console.log('✅ Connected to MongoDB');

    // Clear existing theatres
    await Theatre.deleteMany({});
    console.log('🗑️  Cleared existing theatres');

    // Insert theatres
    const created = await Theatre.insertMany(theatreData, { ordered: false });
    console.log(`✅ Created ${created.length} geo-tagged theatres`);

    created.forEach((t) => {
      console.log(
        `  • ${t.name} (${t.area}), ${t.city} - Lat: ${t.lat}, Lng: ${t.lng}`
      );
    });

    // Show stats
    const total = await Theatre.countDocuments();
    const withGeo = await Theatre.countDocuments({ lat: { $ne: null }, lng: { $ne: null } });
    console.log(`\n📊 Total theatres: ${total}`);
    console.log(`📍 Theatres with geotags: ${withGeo}`);

    process.exit(0);
  } catch (err) {
    if (err.code === 11000) {
      console.log('⚠️  Some theatres already exist (skipping duplicates)');
      const total = await Theatre.countDocuments();
      const withGeo = await Theatre.countDocuments({ lat: { $ne: null }, lng: { $ne: null } });
      console.log(`📊 Total theatres: ${total}`);
      console.log(`📍 Theatres with geotags: ${withGeo}`);
      process.exit(0);
    }
    console.error('❌ Error:', err.message);
    process.exit(1);
  }
};

seedTheatres();
