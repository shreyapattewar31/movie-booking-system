/**
 * Quick live deployment test script
 * Run with: node test-live.js
 * 
 * Tests backend API connectivity and data integrity on live (Render + Vercel)
 */

const BACKEND_URL = process.env.BACKEND_URL || 'https://movie-booking-system-p38f.onrender.com';
const FRONTEND_URL = process.env.FRONTEND_URL || 'https://movie-booking-system.vercel.app';

const test = async () => {
  console.log('🚀 LIVE DEPLOYMENT TEST\n');
  console.log(`Backend:  ${BACKEND_URL}`);
  console.log(`Frontend: ${FRONTEND_URL}\n`);

  let passed = 0;
  let failed = 0;

  // Test 1: Health check
  console.log('1️⃣  Health Check...');
  try {
    const res = await fetch(`${BACKEND_URL}/api/health`, { timeout: 10000 });
    if (res.ok) {
      console.log('   ✅ Backend is alive\n');
      passed++;
    } else {
      console.log(`   ❌ Health check failed: ${res.status}\n`);
      failed++;
    }
  } catch (err) {
    console.log(`   ❌ ${err.message}\n`);
    failed++;
  }

  // Test 2: Movies count
  console.log('2️⃣  Movies Data...');
  try {
    const res = await fetch(`${BACKEND_URL}/api/movies`, { timeout: 10000 });
    const { movies } = await res.json();
    if (movies && movies.length === 12) {
      console.log(`   ✅ All 12 movies loaded\n`);
      passed++;
    } else {
      console.log(`   ❌ Expected 12 movies, got ${movies?.length}\n`);
      failed++;
    }
  } catch (err) {
    console.log(`   ❌ ${err.message}\n`);
    failed++;
  }

  // Test 3: Theatres
  console.log('3️⃣  Theatres Data...');
  try {
    const res = await fetch(`${BACKEND_URL}/api/theatres`, { timeout: 10000 });
    const { theatres } = await res.json();
    if (theatres && theatres.length > 0) {
      console.log(`   ✅ ${theatres.length} theatres loaded\n`);
      passed++;
    } else {
      console.log(`   ❌ No theatres found\n`);
      failed++;
    }
  } catch (err) {
    console.log(`   ❌ ${err.message}\n`);
    failed++;
  }

  // Test 4: January 2027 shows (Dhurandhar)
  console.log('4️⃣  January 2027 Shows (Dhurandhar)...');
  try {
    // First get Dhurandhar
    let res = await fetch(`${BACKEND_URL}/api/movies`, { timeout: 10000 });
    let { movies } = await res.json();
    const dhurandhar = movies.find(m => m.title === 'Dhurandhar');
    
    if (!dhurandhar) {
      console.log('   ❌ Dhurandhar movie not found\n');
      failed++;
    } else {
      res = await fetch(`${BACKEND_URL}/api/shows?movieId=${dhurandhar._id}`, { timeout: 10000 });
      const { shows } = await res.json();
      
      const jan2027 = shows.filter(s => s.date >= '2027-01-01' && s.date <= '2027-01-31');
      if (jan2027.length > 100) {
        console.log(`   ✅ ${jan2027.length} Dhurandhar shows in January 2027\n`);
        passed++;
      } else {
        console.log(`   ❌ Expected 100+ shows, got ${jan2027.length}\n`);
        failed++;
      }
    }
  } catch (err) {
    console.log(`   ❌ ${err.message}\n`);
    failed++;
  }

  // Test 5: Show details (pricing, seats)
  console.log('5️⃣  Show Pricing & Seats...');
  try {
    const res = await fetch(`${BACKEND_URL}/api/shows`, { timeout: 10000 });
    const { shows } = await res.json();
    const sample = shows[0];
    
    if (sample && 
        sample.pricing.silver === 180 && 
        sample.pricing.gold === 250 && 
        sample.pricing.recliner === 400 &&
        sample.tierSeats.silver === 13 &&
        sample.tierSeats.gold === 13 &&
        sample.tierSeats.recliner === 15) {
      console.log('   ✅ Pricing & tier seats correct\n');
      passed++;
    } else {
      console.log('   ❌ Pricing/seats mismatch\n');
      failed++;
    }
  } catch (err) {
    console.log(`   ❌ ${err.message}\n`);
    failed++;
  }

  // Test 6: Specific cities coverage
  console.log('6️⃣  Cities Coverage...');
  try {
    const res = await fetch(`${BACKEND_URL}/api/shows`, { timeout: 10000 });
    const { shows } = await res.json();
    const cities = new Set(shows.map(s => s.city));
    
    const requiredCities = ['Pune', 'Nashik', 'Mumbai', 'Hyderabad'];
    const hasAll = requiredCities.every(c => cities.has(c));
    
    if (hasAll) {
      console.log(`   ✅ All required cities: ${Array.from(cities).join(', ')}\n`);
      passed++;
    } else {
      console.log(`   ❌ Missing cities. Have: ${Array.from(cities).join(', ')}\n`);
      failed++;
    }
  } catch (err) {
    console.log(`   ❌ ${err.message}\n`);
    failed++;
  }

  // Summary
  console.log('═══════════════════════════════════════════');
  console.log(`RESULTS: ${passed} passed, ${failed} failed`);
  console.log('═══════════════════════════════════════════\n');

  if (failed === 0) {
    console.log('✅ All tests passed! Deployment looks good.\n');
    console.log('Next: Test full booking flow manually:\n');
    console.log(`1. Go to ${FRONTEND_URL}`);
    console.log(`2. Login/Register`);
    console.log(`3. Select movie → show → seats`);
    console.log(`4. Complete payment (Razorpay test card)`);
    console.log(`5. Check ticket & email confirmation\n`);
  } else {
    console.log('❌ Some tests failed. Check output above.\n');
    console.log('Render logs: https://dashboard.render.com (select movie-booking-api)\n');
  }
};

test().catch(err => console.error('Fatal error:', err.message));
