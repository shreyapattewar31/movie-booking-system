import 'dotenv/config';
import mongoose from 'mongoose';
import connectDB from './config/db.js';
import Blog from './models/Blog.js';

const blogPosts = [
  {
    slug: 'top-upcoming-movies-january-2027-early-booking',
    title: 'Top Upcoming Movies to Watch in January 2027 (And How to Book Early)',
    category: 'Upcoming',
    author: { name: 'CineBook Team', email: 'editorial@cinebook.com' },
    excerpt: 'Discover the most anticipated movie releases coming to cinemas in January 2027. Learn insider tips on how to book your seats early and get the best deals on CineBook.',
    content: 'January is packed with blockbuster releases that cinema lovers wont want to miss. Whether youre into action, drama, or family entertainment, here is your roadmap to the best movies hitting screens this month. Booking your tickets early on CineBook offers several advantages: Better seat selection, avoid disappointment as popular movies often sell out within hours of release. Action and Adventure: Dhurandhar - An epic action thriller thats already generating massive buzz. Avengers: Doomsday - The superhero extravaganza continues with this highly anticipated sequel. Drama and Stories: Ramayan - A fresh take on the classic tale with stunning cinematography. Eetha - A powerful drama that promises to move your heart. Comedy and Family: 3 Idiots - Still a favorite for families and groups looking for laughter and emotion. Spirited Away - A timeless animated classic returns to screens for a special run. Pro Tips for Movie Bookings: Subscribe to CineBook alerts to get notified about new releases and special offers. Join group bookings for discounts on 10+ tickets. Use combo offers to bundle tickets with snacks and beverages for extra savings. Check rating tiers - Silver, Gold, and Platinum seats offer different experiences; choose based on your preference. January 2027 is shaping up to be an incredible month for cinema. Dont miss out - book your tickets on CineBook today!',
    coverImage: { url: 'https://images.unsplash.com/photo-1598899134739-24c46f58b8c0?w=800', alt: 'Upcoming movies January 2027' },
    tags: ['january-2027', 'upcoming-movies', 'early-booking', 'action', 'drama', 'cinebook'],
    featured: true,
    published: true,
  },

  {
    slug: 'imax-vs-dolby-atmos-vs-2d-choosing-best-screen-format',
    title: 'IMAX vs. Dolby Atmos vs. 2D: Choosing the Best Screen Format for Your Movie',
    category: 'Guides',
    author: { name: 'CineBook Team', email: 'editorial@cinebook.com' },
    excerpt: 'Confused about screen formats? This guide breaks down IMAX, Dolby Atmos, and standard 2D cinema so you can choose the perfect format for every movie.',
    content: 'With so many cinema formats available today, it is easy to feel overwhelmed when booking tickets. Each format offers a unique experience and a different price point. IMAX uses a specially designed large-format film process that projects images on much larger screens, often up to 10 times the size of standard screens. IMAX is best for action blockbusters, science fiction, nature documentaries, and adventure films. The huge screen amplifies every explosion and spectacular scene. Dolby Atmos is an advanced audio technology that uses overhead speakers to create a 3D sound environment. Combined with Dolby Vision (enhanced color and contrast), it is available on regular-sized screens. Dolby Atmos is best for thrillers, horror movies, animated films, musicals, and action sequences. 3D sound makes you feel immersed in the action. Standard 2D cinema is the traditional cinema experience with a standard-sized screen, regular audio, and no 3D glasses. Best for dialogue-heavy films, comedies, independent films, and budget-conscious viewers. The traditional cinema experience is perfect for laid-back movie nights. When booking on CineBook, you will see these formats listed under each show time. Use the format selector to show only your preferred cinema type. Check seat availability as premium formats may have limited seating. Read reviews as CineBook user reviews often mention which format works best for specific movies. Consider the movie - use our guide to pick the right format for the film you want to watch.',
    coverImage: { url: 'https://images.unsplash.com/photo-1522869635100-ce51e591f89d?w=800', alt: 'IMAX Dolby Atmos cinema screens' },
    tags: ['imax', 'dolby-atmos', 'cinema-formats', 'movie-guide', 'pune-theatres'],
    featured: true,
    published: true,
  },

  {
    slug: 'best-seats-movie-theatre-every-time',
    title: 'How to Pick the Best Seats in a Movie Theatre Every Single Time',
    category: 'Guides',
    author: { name: 'CineBook Team', email: 'editorial@cinebook.com' },
    excerpt: 'Master the art of seat selection! Learn where to sit for the perfect movie experience based on theater layout, screen size, and your personal preferences.',
    content: 'The difference between a good movie experience and a great one often comes down to where you are sitting. The same film can feel completely different depending on your seat location, viewing angle, and distance from the screen. Most theaters follow a similar layout with rows labeled A through L (or further) and seats numbered within each row. Middle rows offer the best overall experience while front rows create neck strain and distorted visuals. The golden zone for sitting is Rows G-J, Seats 7-14 (approximate middle of screen). This area offers optimal viewing angle, perfect distance from screen, minimal visual distortion, and best sound balance. If your theater has 10 rows total, aim for rows 5-7. If it has 15 rows, aim for rows 7-10. Most modern theaters offer three seat tiers: Silver Seats (budget-friendly, usually front or back rows), Gold Seats (mid-range, middle rows with standard comfort), and Platinum/Recliner Seats (premium, center rows with fully reclining chairs). For IMAX, sit further back than normal as images are huge, dead center is crucial as off-center seats have distorted visuals. For Dolby Atmos, center is key as 3D sound is optimized for middle seats. For Standard 2D, anywhere in the golden zone works as it is more flexible for personal preference. When booking on CineBook, click on the seat map to see the theater layout with available seats. Hover over seats to see seat details and tier information. Avoid seats in the front 3 rows unless budget is your only concern. Avoid extreme side seats. The perfect seat balances optimal viewing angle, comfortable distance from screen, clear sound, personal comfort level, and your budget. Use CineBooks interactive seat map to see exactly what you are getting before you book.',
    coverImage: { url: 'https://images.unsplash.com/photo-1489599849228-edcd7c2f2537?w=800', alt: 'Movie theater seats selection' },
    tags: ['seat-selection', 'booking-tips', 'gold-row', 'platinum', 'movie-experience'],
    featured: false,
    published: true,
  },

  {
    slug: 'master-cinebook-profile-bookings-wishlist-security',
    title: 'Master Your CineBook Profile: Bookings, Wishlist & Account Security',
    category: 'Guides',
    author: { name: 'CineBook Team', email: 'editorial@cinebook.com' },
    excerpt: 'Learn how to maximize your CineBook profile. Manage bookings, organize your watchlist, and keep your account secure with our complete profile guide.',
    content: 'Your CineBook profile is the control center for your entire movie-booking experience. Whether you are managing bookings, saving movies for later, or securing your account, here is everything you need to know. When you log in to CineBook, your profile dashboard shows upcoming bookings, quick actions to view tickets or cancel bookings, wishlist summary, and account status. To view your bookings, go to Profile > My Bookings. You will see two tabs: Upcoming bookings for future shows and Past & Cancelled bookings showing your history. For each booking, you can view your e-ticket with QR code and seat details, modify your seats if availability allows (until 1 hour before showtime), cancel your booking with refunds per CineBooks cancellation policy, or download your ticket as PDF. To add movies to your wishlist, browse the Movies page and click the Wishlist icon on any movie poster. Your movie is instantly saved. You can manage your wishlist by going to Profile > Wishlist to view all saved movies organized by genre, remove movies when you have watched them, quick book any movie to browse showtimes, or optionally share your wishlist with friends. To edit your profile, go to Profile > Account & Location and update your name, mobile number, email, preferred city, and address. You can add secure payment options including credit and debit cards, UPI, digital wallets, and net banking. For security, create a strong password with mixed case, numbers, and symbols. Change your password periodically every 3-6 months by going to Profile > Security > Change Password. Never share your password as CineBook staff will never ask for it. Optionally enable two-factor authentication for extra security by going to Profile > Security > 2FA and choosing SMS or email verification. Go to Profile > Security > Active Sessions to see all devices logged into your account and sign out of other devices if you notice unfamiliar activity. Your primary city determines which theaters show up in search results, your default location for new bookings, and featured movies and showtimes. Change your primary city by going to Profile > Edit Location and selecting from available cities. CineBook takes your privacy seriously with all payment data encrypted using industry-standard SSL, your booking history kept private and secure, and your data never shared with third parties without consent. You can request data deletion anytime by reviewing our Privacy Policy under Settings > Privacy Policy. Set location reminders to get notified when new movies release in your city. Join the loyalty program to earn points on every booking. Enable notifications to get updates on price drops and special offers. Follow your favorite movies to get notified when tickets go on sale. Leave ratings and reviews after watching to help other users make decisions.',
    coverImage: { url: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=800', alt: 'CineBook profile account management' },
    tags: ['profile', 'my-bookings', 'wishlist', 'account-security', 'cinebook'],
    featured: false,
    published: true,
  },

  {
    slug: 'best-weekend-movie-snack-combos-friends-families',
    title: 'Best Weekend Movie & Snack Combos for Friends and Families',
    category: 'Reviews',
    author: { name: 'CineBook Team', email: 'editorial@cinebook.com' },
    excerpt: 'Make your movie nights unforgettable! Discover the perfect movie and snack combinations for every group and mood. From family fun to friend dates, we have got you covered.',
    content: 'The perfect movie experience is not just about the film but about sharing it with the right people, in the right theater, with the right snacks. Popcorn is the golden rule - light butter popcorn works with every genre, cheese popcorn pairs well with comedies and animations, and spicy popcorn pairs well with thrillers and action. Popcorn plus any movie equals perfect pairing. For family movie nights, best movies include animated features like Spirited Away, adventure films with action but without excessive violence, musicals that engage all ages, and feel-good dramas like 3 Idiots. For kids under 12, pair popcorn with mango juice or candy with chocolate shake. For mixed age families, pair popcorn with coffee for adults and juice for kids. Budget-friendly family packs include large popcorn plus large drink often 30-40% cheaper than individual purchases. Book matinee shows (noon-4 PM) for cheaper tickets and less crowded theaters. Use group booking for 6+ people to get additional discounts. Call ahead to reserve specific seats to keep your family together. Arrive 20 minutes early for relaxed seating and time to buy snacks. For date nights, best movies include romantic dramas, thrillers that build tension, comedies to laugh together, and epic adventures with impressive visuals. Classic date night includes popcorn to share and cold drinks. Fancy date night includes premium popcorn with nachos to share and flavored drinks. Budget date night includes medium popcorn and cold drink combo with Platinum seats for comfort instead. Choose evening shows (6+ PM) for better atmosphere. Book Platinum recliners if available for comfort and style. Book seats in center rows for best viewing. Arrive 15 minutes early for unhurried snack selection. For girls night out, best movies include thrillers and suspense, feel-good comedies, strong female lead dramas, and musicals. For guys night out, best movies include action blockbusters, sci-fi epics, sports dramas, and thrillers. For girls night, combine popcorn (butter and cheese), chocolate and candy mix, flavored drinks or mocktails, and share everything. For guys night, combine large popcorn with extra butter, nachos and hot stuff, samosa or burger if available, and cold drinks. Book 6+ people for automatic discount. Reserve a block of seats to stay together. Order snacks when booking for priority preparation. Arrive together to collect tickets in bulk. Sometimes the best movie night is just you, the screen, and your favorite snack. Best movies for solo viewing include independent dramas, sci-fi and fantasy, documentaries, and cult classics. Comfort combo includes medium popcorn, your favorite drink, and one small treat. Healthy option includes roasted makhana (puffed lotus seeds), fresh juice or water, and sometimes venues offer fruit snacks. Book a single Gold seat in middle rows. Avoid peak hours (Friday and Saturday evening). Use matinee shows for most peaceful experience. Let yourself be fully immersed in the story. The universal winning combo includes popcorn (always works), cold drink (stays refreshing), one sweet treat (optional but recommended), and good company (most important ingredient). What is your go-to movie snack? Share your favorite combos and book your next movie night on CineBook for the best prices and experiences.',
    coverImage: { url: 'https://images.unsplash.com/photo-1555169519-2c442f1706d6?w=800', alt: 'Movie theater snacks and popcorn' },
    tags: ['weekend-plans', 'snacks-combos', 'family-movies', 'group-booking', 'cinebook'],
    featured: true,
    published: true,
  },
];

const seed = async () => {
  try {
    console.log('🌱 Connecting to MongoDB...');
    await connectDB();

    console.log('📝 Seeding 5 blog posts using upsert by slug...');

    // Upsert each blog by slug (prevents duplicates)
    const results = await Promise.all(
      blogPosts.map((blog) =>
        Blog.findOneAndUpdate(
          { slug: blog.slug },
          blog,
          { upsert: true, new: true, runValidators: true }
        )
      )
    );

    console.log('✅ Blogs seeded successfully:');
    results.forEach((blog, idx) => {
      console.log(`  ${idx + 1}. "${blog.title}" (slug: ${blog.slug})`);
      console.log(`     Tags: ${blog.tags.join(', ')}`);
      console.log(`     Published: ${blog.published}, Featured: ${blog.featured}`);
    });

    console.log('\n📊 Total blogs seeded: ' + results.length);

    // Verify unique tags
    const allTags = results.flatMap((blog) => blog.tags);
    const uniqueTags = [...new Set(allTags)];
    console.log(`\n🏷️  Unique tags across all blogs: ${uniqueTags.length}`);
    console.log(`   Tags: ${uniqueTags.join(', ')}`);

    // Test /api/blogs/keywords aggregation query
    console.log('\n🔍 Verifying blog keywords aggregation...');
    const keywordResults = await Blog.aggregate([
      { $match: { published: true } },
      { $unwind: '$tags' },
      { $group: { _id: { $toLower: '$tags' }, count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $project: { keyword: '$_id', count: 1, _id: 0 } },
    ]);

    console.log('\n✅ Keywords aggregation results (what /api/blogs/keywords returns):');
    console.log(JSON.stringify(keywordResults, null, 2));

    console.log('\n✅ Seed completed successfully!');
    console.log('\n📍 Next steps:');
    console.log('   1. Test API: GET http://localhost:5000/api/blogs');
    console.log('   2. Test API: GET http://localhost:5000/api/blogs/keywords');
    console.log('   3. Visit http://localhost:5173/blogs to see the new blogs');
    console.log('   4. Visit http://localhost:5173/keywords to see all keywords');
    console.log('   5. Click on a keyword to test /keywords/:slug detail page');

    process.exit(0);
  } catch (err) {
    console.error('❌ Seed error:', err.message);
    if (err.code === 11000) {
      console.error('   Duplicate key error - slug already exists');
    }
    console.error('\nFull error:');
    console.error(err);
    process.exit(1);
  }
};

seed();
