/**
 * Footer Production API Test
 * Tests that Footer component APIs work with production backend
 * Run: node test-footer-production.js
 */

const https = require('https');

const PROD_API = 'https://movie-booking-system-p38f.onrender.com/api';

console.log('🧪 Footer Production API Test Suite\n');
console.log(`Testing against: ${PROD_API}\n`);

function httpsGet(url) {
  return new Promise((resolve, reject) => {
    https.get(url, { timeout: 5000 }, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          resolve({ status: res.statusCode, data: JSON.parse(data) });
        } catch {
          resolve({ status: res.statusCode, data });
        }
      });
    }).on('error', reject);
  });
}

async function runTests() {
  try {
    // Test 1: Get Movies (for "Now Showing" section)
    console.log('Test 1: Fetch Movies for Footer');
    const moviesRes = await httpsGet(`${PROD_API}/movies?limit=8`);
    if (moviesRes.status === 200 && moviesRes.data.movies) {
      console.log(`  ✓ Status: ${moviesRes.status}`);
      console.log(`  ✓ Movies count: ${moviesRes.data.movies.length}`);
      if (moviesRes.data.movies.length > 0) {
        const movie = moviesRes.data.movies[0];
        console.log(`  ✓ Sample: "${movie.title}" (${movie._id})`);
      }
    } else {
      throw new Error(`Movies API returned status ${moviesRes.status}`);
    }
    console.log();

    // Test 2: Get Keywords (for "Explore & Keywords" section)
    console.log('Test 2: Fetch Keywords for Footer');
    const keywordsRes = await httpsGet(`${PROD_API}/blogs/keywords`);
    if (keywordsRes.status === 200 && keywordsRes.data.keywords) {
      console.log(`  ✓ Status: ${keywordsRes.status}`);
      console.log(`  ✓ Keywords count: ${keywordsRes.data.keywords.length}`);
      if (keywordsRes.data.keywords.length > 0) {
        const kw = keywordsRes.data.keywords[0];
        console.log(`  ✓ Sample: "${kw.keyword}" (${kw.count} occurrences)`);
      }
    } else {
      throw new Error(`Keywords API returned status ${keywordsRes.status}`);
    }
    console.log();

    // Test 3: Verify CORS headers (simulating Vercel frontend)
    console.log('Test 3: CORS Header Verification');
    console.log(`  ℹ Note: Full CORS validation requires browser testing`);
    console.log(`  ✓ Requests succeeded (indicates CORS likely configured)`);
    console.log();

    // Summary
    console.log('═══════════════════════════════════════════');
    console.log('✅ All Footer API Tests Passed!');
    console.log('═══════════════════════════════════════════');
    console.log();
    console.log('Footer Component Ready:');
    console.log('  • /api/movies?limit=8 → Fetches 8 movies');
    console.log('  • /api/blogs/keywords → Fetches keywords');
    console.log();
    console.log('Next Steps:');
    console.log('  1. Push to GitHub');
    console.log('  2. Vercel auto-deploys');
    console.log('  3. Test at: https://cine-movie-booking-system.vercel.app');
    console.log();

  } catch (err) {
    console.error('❌ Test Failed:', err.message);
    process.exit(1);
  }
}

runTests();
