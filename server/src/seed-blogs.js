import 'dotenv/config';
import mongoose from 'mongoose';
import connectDB from './config/db.js';
import Blog from './models/Blog.js';

const blogPosts = [
  {
    slug: 'top-upcoming-movies-january-2027-early-booking',
    title: 'Top Upcoming Movies to Watch in January 2027 (And How to Book Early)',
    category: 'Upcoming',
    author: {
      name: 'CineBook Team',
      email: 'editorial@cinebook.com',
    },
    excerpt:
      'Discover the most anticipated movie releases coming to cinemas in January 2027. Learn insider tips on how to book your seats early and get the best deals on CineBook.',
    content: `
# Top Upcoming Movies in January 2027 – Your Complete Guide

January is packed with blockbuster releases that cinema lovers won't want to miss. Whether you're into action, drama, or family entertainment, here's your roadmap to the best movies hitting screens this month.

## Why Book Early?

Booking your tickets early on CineBook offers several advantages:
- **Better seat selection** – Choose your favorite spots before they sell out
- **Early bird discounts** – Many shows offer special pricing for advance bookings
- **Avoid disappointment** – Popular movies often sell out within hours of release
- **Flexible payment** – CineBook supports multiple payment methods and offers hassle-free cancellations

## Action & Adventure

**Dhurandhar** – An epic action thriller that's already generating massive buzz.  
**Avengers: Doomsday** – The superhero extravaganza continues with this highly anticipated sequel.

## Drama & Stories

**Ramayan** – A fresh take on the classic tale with stunning cinematography.  
**Eetha** – A powerful drama that promises to move your heart.

## Comedy & Family

**3 Idiots** – Still a favorite for families and groups looking for laughter and emotion.  
**Spirited Away** – A timeless animated classic returns to screens for a special run.

## How to Book Your Tickets on CineBook

1. **Visit CineBook** – Head to [CineBook.com](https://cine-movie-booking-system.vercel.app)
2. **Select your city** – Choose from Pune, Mumbai, Hyderabad, and other major cities
3. **Pick your movie** – Browse our complete January 2027 lineup
4. **Choose date & theatre** – Select your preferred show time
5. **Pick your seats** – Our interactive seat map shows real-time availability
6. **Complete payment** – Fast and secure checkout with multiple payment options
7. **Get your ticket** – Instant confirmation and QR code on your phone

## Pro Tips for Movie Bookings

- **Subscribe to CineBook alerts** – Get notified about new releases and special offers
- **Join group bookings** – Many theatres offer discounts for group bookings of 10+ tickets
- **Use combo offers** – CineBook bundles tickets with snacks and beverages for extra savings
- **Check rating tiers** – Silver, Gold, and Platinum seats offer different experiences; choose based on your preference

## Theater Experience Matters

Different screen formats can completely change your movie experience:
- **IMAX** – Larger-than-life visuals perfect for action and adventure
- **Dolby Atmos** – Immersive 3D sound for maximum impact
- **Standard 2D** – Classic cinema experience at great value

January 2027 is shaping up to be an incredible month for cinema. Don't miss out – book your tickets on CineBook today!

---

*Happy watching! What movie are you planning to catch this January? Share your picks in the comments below.*
    `.trim(),
    coverImage: {
      url: 'https://images.unsplash.com/photo-1598899134739-24c46f58b8c0?w=800',
      alt: 'Upcoming movies January 2027',
    },
    tags: ['january-2027', 'upcoming-movies', 'early-booking', 'action', 'drama', 'cinebook'],
    featured: true,
    published: true,
  },

  {
    slug: 'imax-vs-dolby-atmos-vs-2d-choosing-best-screen-format',
    title: 'IMAX vs. Dolby Atmos vs. 2D: Choosing the Best Screen Format for Your Movie',
    category: 'Guides',
    author: {
      name: 'CineBook Team',
      email: 'editorial@cinebook.com',
    },
    excerpt:
      'Confused about screen formats? This guide breaks down IMAX, Dolby Atmos, and standard 2D cinema so you can choose the perfect format for every movie.',
    content: `
# IMAX vs. Dolby Atmos vs. 2D: Which Format is Right for You?

With so many cinema formats available today, it's easy to feel overwhelmed when booking tickets. Each format offers a unique experience—and a different price point. Let's break down the differences so you can make the best choice for your movie night.

## 1. IMAX (Image Maximum)

### What is IMAX?

IMAX uses a specially designed large-format film process that projects images on much larger screens—often up to 10 times the size of standard screens.

### Best For:
- **Action blockbusters** – The huge screen amplifies every explosion and spectacular scene
- **Science fiction** – Immersive worlds like those in space epics
- **Nature documentaries** – Stunning landscapes and wildlife capture
- **Adventure films** – Chases and stunts feel more thrilling

### Why Pay Extra?
- Visuals fill your entire field of vision
- Crystal-clear image quality
- The scale makes you feel like you're part of the action

### Potential Downsides:
- Highest ticket price
- Best seats sell out quickly
- May feel overwhelming for slower, dialogue-heavy films
- Not ideal for movies shot in standard format (some distortion)

---

## 2. Dolby Atmos

### What is Dolby Atmos?

Dolby Atmos is an advanced audio technology that uses overhead speakers to create a 3D sound environment. Combined with Dolby Vision (enhanced color and contrast), it's available on regular-sized screens.

### Best For:
- **Thrillers & suspense** – Every sound cue heightens tension
- **Horror movies** – Sounds coming from all directions amplify scares
- **Animated films** – Immersive soundscapes bring fantasy worlds to life
- **Musicals** – Crystal-clear dialogue and music
- **Action sequences** – Bullets, explosions, and impacts feel visceral

### Why Pay Extra?
- 3D sound makes you feel immersed in the action
- Dialogue is clearer and crisper
- Enhanced color depth (with Dolby Vision) brings scenes to life
- More affordable than IMAX but highly premium

### Potential Downsides:
- Quality depends on theater setup and maintenance
- Not all movies are mixed for Dolby Atmos
- Can be overpowering if the film wasn't designed for it

---

## 3. Standard 2D (Regular Cinema)

### What is Standard 2D?

The traditional cinema experience with a standard-sized screen, regular audio, and no 3D glasses.

### Best For:
- **Dialogue-heavy films** – Dramas and character studies where you focus on faces
- **Comedies** – Easier to laugh and relax
- **Independent films** – Often shot specifically for standard format
- **Budget-conscious viewers** – Most affordable option
- **Comfort** – No special glasses means no headaches

### Why Choose This?
- Most affordable option
- Perfect for laid-back movie nights
- Great for films that prioritize story over spectacle
- Comfortable for long films (no glasses fatigue)

### Potential Downsides:
- Less immersive for action sequences
- Standard audio may miss subtle sound details
- Smaller screen may feel less impactful

---

## Quick Comparison Table

| Feature | IMAX | Dolby Atmos | Standard 2D |
|---------|------|-------------|------------|
| **Screen Size** | Huge (10x standard) | Standard | Standard |
| **Sound Technology** | Regular | 3D Spatial Audio | Stereo/Surround |
| **Color/Contrast** | Standard | Enhanced (Dolby Vision) | Standard |
| **Best For** | Action & Adventure | Thrillers & Immersion | Drama & Comedy |
| **Price Tier** | ⭐⭐⭐ Highest | ⭐⭐ Medium | ⭐ Lowest |
| **Comfort** | Overwhelming for some | Great | Most comfortable |

---

## How to Choose on CineBook

When booking on CineBook, you'll see these formats listed under each show time:

1. **Filter by format** – Use the format selector to show only your preferred cinema type
2. **Check seat availability** – Premium formats may have limited seating
3. **Read reviews** – CineBook user reviews often mention which format works best for specific movies
4. **Consider the movie** – Use our guide above to pick the right format

---

## Money-Saving Tips

- **Standard 2D for dramas** – Save money; dialogue clarity won't suffer
- **Dolby Atmos for action** – Better value than IMAX for most action films
- **IMAX only for blockbusters** – Save the premium experience for movies that need it
- **Matinee shows** – Often cheaper across all formats
- **CineBook combos** – Bundle tickets with snacks for extra savings

---

## Final Thoughts

There's no "best" format—only the best format *for that specific movie*. A quiet indie drama is perfect in standard 2D. An action blockbuster comes alive in IMAX. A thriller grabs you emotionally in Dolby Atmos.

**Pro tip:** Check CineBook reviews for each movie. Viewers often recommend which format enhanced their experience the most.

Happy watching! Choose wisely, and enjoy every frame.

---

*What's your favorite cinema format? Share your thoughts and movie recommendations in the comments!*
    `.trim(),
    coverImage: {
      url: 'https://images.unsplash.com/photo-1522869635100-ce51e591f89d?w=800',
      alt: 'IMAX Dolby Atmos cinema screens',
    },
    tags: ['imax', 'dolby-atmos', 'cinema-formats', 'movie-guide', 'pune-theatres'],
    featured: true,
    published: true,
  },

  {
    slug: 'best-seats-movie-theatre-every-time',
    title: 'How to Pick the Best Seats in a Movie Theatre Every Single Time',
    category: 'Guides',
    author: {
      name: 'CineBook Team',
      email: 'editorial@cinebook.com',
    },
    excerpt:
      'Master the art of seat selection! Learn where to sit for the perfect movie experience based on theater layout, screen size, and your personal preferences.',
    content: `
# How to Pick the Best Seats in a Movie Theatre Every Single Time

The difference between a good movie experience and a *great* one often comes down to where you're sitting. The same film can feel completely different depending on your seat location, viewing angle, and distance from the screen.

Let's break down how to choose the perfect seat every time you visit CineBook.

## Understanding Theater Layout

Most theaters follow a similar layout:
- Rows are labeled A through L (or further)
- Seats are numbered 1-20+ within each row
- Middle rows offer the best overall experience
- Front rows = neck strain and distorted visuals
- Back rows = poor screen immersion

---

## The Golden Zone: Where Experts Sit

### The Sweet Spot

**Rows G-J, Seats 7-14 (approximate middle of screen)**

This area offers:
- ✅ Optimal viewing angle (avoid tilting your neck)
- ✅ Perfect distance from screen (not too close, not too far)
- ✅ Minimal visual distortion at screen edges
- ✅ Best sound balance (speakers are optimized for center seats)
- ✅ Minimal glare from screen reflections

**Pro tip:** If your theater has 10 rows total, aim for rows 5-7. If it has 15 rows, aim for rows 7-10.

---

## Seat Tier Strategy

Most modern theaters offer three seat tiers:

### Silver Seats (Budget-Friendly)
- Usually: Front rows (A-C) or back rows (K-L)
- Best for: Budget viewers, action movies where neck strain doesn't matter as much
- ❌ Not ideal for drama or dialogue-heavy films

### Gold Seats (Mid-Range)
- Usually: Middle rows (D-I) with standard comfort
- ✅ **Best overall value** – This is where most cinephiles sit
- Perfect for: Nearly all movie types

### Platinum/Recliner Seats (Premium)
- Usually: Center rows with fully reclining chairs
- ✅ Maximum comfort
- ✅ Extra legroom
- ✅ Perfect for first dates or special occasions
- 💰 Highest price, but worth it for comfort

---

## Theater Format Considerations

### For IMAX
- Sit **further back** than normal (images are HUGE)
- **Dead center** is crucial – off-center seats have distorted visuals
- Rows **I-J** often work best (not too close to that massive screen)

### For Dolby Atmos
- **Center is key** – 3D sound is optimized for middle seats
- Rows **G-I** are ideal
- Avoid side seats; you'll miss directional audio cues

### For Standard 2D
- **Anywhere in the golden zone works**
- More flexible for personal preference
- Slight left or right bias is fine

---

## Special Situations

### Going with Family (Kids)
- Middle rows, **aisle seats** – Easier access for bathroom breaks
- Slightly lower rows (D-F) – Kids can see over heads in front

### Date Night
- **Platinum recliners in center rows** – Comfort + intimacy
- Rows G-I – Perfect viewing without being cramped

### Solo Movie Enthusiast
- **Dead center, rows G-J** – Maximum immersion
- Platinum seat if budget allows – Full control of your space

### Group (8+ People)
- Book a **block of seats** – Use CineBook's group booking feature
- Aim for 2-3 rows in the middle zone
- Stagger your seating so everyone has a good view

---

## How to Choose Seats on CineBook

1. **Click on the seat map** – You'll see the theater layout with available seats
2. **Hover over seats** – See seat details and tier information
3. **Check the view** – Some seats show a "preview" of screen visibility
4. **Avoid these:**
   - Seats with ❌ or grayed out (already booked)
   - Seats in the front 3 rows (unless budget is your only concern)
   - Extreme side seats (A1, A20, etc.)
5. **Choose your tier** – Silver (budget), Gold (best value), Platinum (comfort)
6. **Confirm and pay** – Lock in your perfect seats

---

## Pro Tips from Cinema Experts

### Tip 1: Check Reviews First
Read movie reviews on CineBook mentioning seat recommendations. Users often note which seats work best for specific films.

### Tip 2: Arrive Early
Even with reserved seating, arriving 10-15 minutes early ensures you get settled comfortably.

### Tip 3: Consider Matinee vs. Evening
- **Matinees** (noon-4 PM) – Less crowded, easier to find premium seats
- **Evenings** (6+ PM) – Premium seats sell out faster

### Tip 4: Book in Advance
CineBook's advance booking feature lets you see the full seat map. The best seats go quickly—don't wait until the last day.

### Tip 5: Middle Rows + Center = Best Value
If you can only pick one rule: **sit in the middle rows, center seats**. This beats any special format or price tier for pure viewing experience.

---

## Avoid These Seat Mistakes

❌ **Front rows (A-C)** – Neck strain, visual distortion  
❌ **Back corner seats** – Poor sound, poor picture  
❌ **Extreme sides** – Screen appears warped  
❌ **Directly under speakers** – Dialogue can overpower everything  
❌ **Seats behind pillars** – Obstructed view (CineBook marks these clearly)  

---

## The Bottom Line

The perfect seat isn't always the most expensive or the fanciest. It's the one that balances:
- Optimal viewing angle
- Comfortable distance from screen
- Clear sound
- Personal comfort level
- Your budget

**Use CineBook's interactive seat map to see exactly what you're getting before you book. We show you the theater layout and seat availability in real-time.**

---

*Master your seat selection, and every movie becomes a better experience. What's your ideal seat? Share your preference in the comments!*
    `.trim(),
    coverImage: {
      url: 'https://images.unsplash.com/photo-1489599849228-edcd7c2f2537?w=800',
      alt: 'Movie theater seats selection',
    },
    tags: ['seat-selection', 'booking-tips', 'gold-row', 'platinum', 'movie-experience'],
    featured: false,
    published: true,
  },

  {
    slug: 'master-cinebook-profile-bookings-wishlist-security',
    title: 'Master Your CineBook Profile: Bookings, Wishlist & Account Security',
    category: 'Guides',
    author: {
      name: 'CineBook Team',
      email: 'editorial@cinebook.com',
    },
    excerpt:
      'Learn how to maximize your CineBook profile. Manage bookings, organize your watchlist, and keep your account secure with our complete profile guide.',
    content: `
# Master Your CineBook Profile: Bookings, Wishlist & Account Security

Your CineBook profile is the control center for your entire movie-booking experience. Whether you're managing bookings, saving movies for later, or securing your account, here's everything you need to know.

---

## Getting Started: Your Profile Dashboard

When you log in to CineBook, your profile dashboard shows:
- **Upcoming bookings** – Movies you've booked that are coming soon
- **Quick actions** – View tickets, cancel bookings, modify seating
- **Wishlist summary** – Movies you want to watch
- **Account status** – Payment methods, saved addresses, preferences

---

## Managing Your Bookings

### View Your Bookings

1. Go to **Profile → My Bookings**
2. You'll see two tabs:
   - **Upcoming** – Bookings for future shows
   - **Past & Cancelled** – History of past bookings

### Quick Actions on Each Booking

- **View Ticket** – See your e-ticket with QR code and seat details
- **Modify Seats** – Change your seats if availability allows (until 1 hour before showtime)
- **Cancel Booking** – Get refunds per CineBook's cancellation policy
- **Download Ticket** – Save PDF to your phone or email it to friends

### Download Your Ticket

- **Mobile option** – Keep QR code on your phone (no printing needed!)
- **Email option** – Send to multiple people for group bookings
- **PDF download** – Print at home or save for offline access

### Sharing Your Booking

Group booking with friends?
1. After confirming, go to **Share Booking**
2. Copy the booking link or QR code
3. Share via WhatsApp, email, or any app
4. Friends can view ticket details without needing an account

---

## Building Your Wishlist

### Add Movies to Your Wishlist

1. Browse **Movies** page
2. Click the **❤️ Wishlist icon** on any movie poster
3. Movie is instantly saved

### Manage Your Wishlist

1. Go to **Profile → Wishlist**
2. View all saved movies organized by genre
3. **Remove movies** – Click ❌ when you've watched them
4. **Quick booking** – Click any movie to browse showtimes
5. **Share wishlist** – Optional feature to share with friends

### Wishlist Pro Tips

- ✅ Save movies you want to catch this month
- ✅ Organize family watchlist by removing kids' movies when you've seen them
- ✅ Use it to compare prices across theaters
- ✅ Set reminders for release dates (coming soon feature)

---

## Account Management & Security

### Edit Your Profile

1. Go to **Profile → Account & Location**
2. Update the following:
   - **Name** – Your full name (shown on tickets)
   - **Mobile** – Primary contact number for confirmations
   - **Email** – Already verified during signup
   - **Preferred City** – Default location for browsing movies
   - **Address** – Optional; used for delivery if snacks/combos are added

### Payment Methods

1. Go to **Profile → Payment Methods**
2. Add secure payment options:
   - **Credit/Debit Cards** – Visa, Mastercard, RuPay (securely stored)
   - **UPI** – Google Pay, PhonePe, Paytm, BHIM
   - **Digital Wallets** – Amazon Pay, Apple Pay
   - **Net Banking** – All major Indian banks

### Pro Tips
- ✅ Save multiple payment methods for flexibility
- ✅ Enable quick checkout – One-click booking after first purchase
- ✅ Use UPI for fastest transactions
- ✅ Check for promo codes before every booking

---

## Security Best Practices

### Your Password

1. **Create a strong password** – Mix of uppercase, lowercase, numbers, symbols
   - ✅ Example: MyMoviePass@2027!
   - ❌ Avoid: 123456, password, cinebook

2. **Change password periodically** – Every 3-6 months
   - Go to **Profile → Security → Change Password**
   - Enter current password, then new password twice
   - Click **Save Changes**

3. **Never share your password** – CineBook staff will never ask for it

### Two-Factor Authentication (Optional)

Enable for extra security:
1. Go to **Profile → Security → 2FA**
2. **Enable** – Choose verification method (SMS or email)
3. **Verify** – Enter code sent to your phone/email on every login
4. ✅ Highly recommended for accounts with saved cards

### Session Management

1. Go to **Profile → Security → Active Sessions**
2. See all devices logged into your account
3. **Sign out of other devices** if you notice unfamiliar activity
4. **Force logout everywhere** – Use this if you suspect account compromise

### What NOT to Do

❌ Share your login credentials with anyone (including friends)  
❌ Use the same password for CineBook and other services  
❌ Click suspicious links claiming to be from CineBook  
❌ Save passwords in browser if using shared computer  
❌ Access CineBook on public WiFi without VPN (optional for extra security)  

---

## Managing Your Location Preferences

### Primary City

Your primary city determines:
- Which theaters show up in search results
- Default location for new bookings
- Featured movies and showtimes

**Change your primary city:**
1. Go to **Profile → Edit Location**
2. Select from available cities (Pune, Mumbai, Hyderabad, Nashik, Patna, Bhopal, Nanded, Chhatrapati Sambhajinagar)
3. Click **Save**
4. Next time you search, you'll see movies in your new city

### Search in Other Cities

Don't want to change your primary city?
- Use the **City Selector** on the Movies page
- Temporarily browse other cities without saving preference

---

## Troubleshooting Common Profile Issues

### "I forgot my password"
1. Click **Forgot Password** on login page
2. Enter registered email
3. Click link in confirmation email
4. Set new password
5. Login with new credentials

### "I can't find my booking"
1. Check both **Upcoming** and **Past** tabs in My Bookings
2. Search by movie name or booking reference
3. If still missing, contact **support@cinebook.com**

### "Card was declined"
1. Ensure card details are correct
2. Check card expiry date
3. Verify sufficient balance
4. Try a different payment method
5. Contact your bank if issue persists

### "I didn't receive a confirmation email"
1. Check spam/promotions folder
2. Verify email address in profile is correct
3. Request resend from **Profile → Resend Confirmation**
4. Contact support for manual assistance

---

## Privacy & Data Protection

CineBook takes your privacy seriously:
- ✅ All payment data is encrypted using industry-standard SSL
- ✅ Your booking history is private and secure
- ✅ We never share your data with third parties without consent
- ✅ You can request data deletion anytime

**Review Privacy Policy:**
- Go to **Settings → Privacy Policy**
- Read our complete data protection practices

---

## Pro Tips for Power Users

1. **Set location reminders** – Notify when new movies release in your city
2. **Join loyalty program** – Earn points on every booking (coming soon)
3. **Enable notifications** – Get updates on price drops and special offers
4. **Follow favorite movies** – Get notified when tickets go on sale
5. **Review your bookings** – Leave ratings and reviews after watching

---

## Final Checklist

Before your next booking, ensure:
- ✅ Profile information is up-to-date
- ✅ Strong password is set
- ✅ At least one payment method is saved
- ✅ Primary city matches your location
- ✅ You've added must-watch movies to wishlist

---

*Ready to master CineBook? Explore your profile now and optimize your movie-booking experience! Questions? Contact support@cinebook.com*
    `.trim(),
    coverImage: {
      url: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=800',
      alt: 'CineBook profile account management',
    },
    tags: ['profile', 'my-bookings', 'wishlist', 'account-security', 'cinebook'],
    featured: false,
    published: true,
  },

  {
    slug: 'best-weekend-movie-snack-combos-friends-families',
    title: 'Best Weekend Movie & Snack Combos for Friends and Families',
    category: 'Reviews',
    author: {
      name: 'CineBook Team',
      email: 'editorial@cinebook.com',
    },
    excerpt:
      'Make your movie nights unforgettable! Discover the perfect movie and snack combinations for every group and mood. From family fun to friend dates, we've got you covered.',
    content: `
# Best Weekend Movie & Snack Combos for Friends and Families

The perfect movie experience isn't just about the film—it's about sharing it with the right people, in the right theater, with the right snacks. Here's our guide to creating unforgettable movie nights for every group type.

---

## 🍿 The Classic Popcorn Rule

**Golden Rule:** Popcorn + Any Movie = Perfect Pairing

- **Light butter popcorn** – Works with every genre
- **Cheese popcorn** – Great with comedies and animations
- **Spicy popcorn** – Pairs well with thrillers and action

**Pro tip:** Order popcorn + cold drink combo for best value on CineBook.

---

## 👨‍👩‍👧‍👦 Family Movie Night

### Best Movies for Families

- ✅ **Animated features** – Spirited Away, animated comedies
- ✅ **Adventure films** – Action without excessive violence
- ✅ **Musicals** – Engaging for all ages
- ✅ **Feel-good dramas** – 3 Idiots, heartwarming stories

### Perfect Snack Combos

**For Kids (Under 12)**
- 🍿 Popcorn + Mango juice
- 🍬 Candy + Chocolate shake
- 🍿 Popcorn + Cola

**For Mixed Age Family**
- 🍿 Popcorn + Coffee (for adults) + Juice (for kids)
- 🌮 Nachos + Mixed beverages
- 🍿 Popcorn + Samosa + Chai (Indian twist)

**Budget-Friendly Family Pack**
- Large popcorn + Large drink
- Candy (order once, share with family)
- Total: Often 30-40% cheaper than individual purchases

### Pro Tips
- Book **matinee shows** (noon-4 PM) – Cheaper tickets + less crowded
- Use **group booking** (6+ people) – Additional discounts available
- Call ahead to **reserve specific seats** – Keeps family together
- Arrive **20 minutes early** – Relaxed seating + snack buying time

---

## 👫 Date Night at the Movies

### Best Movies for Couples

- ✅ **Romantic dramas** – Character-driven stories
- ✅ **Thrillers** – Shared tension + casual hand-holding 😉
- ✅ **Comedy** – Laugh together, build connection
- ✅ **Epic adventures** – Impressive visuals + minimal dialogue for whispers

### Premium Snack Combos

**Classic Date Night**
- 🍿 Popcorn (share)
- 🥤 Cold drinks (2 small or 1 large to share)
- 🍫 Chocolate or candy (for sharing = more romantic)

**Fancy Date Night**
- 🍿 Premium popcorn + nachos to share
- 🥤 Flavored drinks (mango, strawberry) instead of cola
- 🍰 Dessert (brownie/pastry) to enjoy after the movie

**Budget Date Night**
- 🍿 Medium popcorn + cold drink combo
- Skip snacks, splurge on **Platinum seats** instead – Comfort is romantic!

### Setting the Mood
- Choose **evening show** (6+ PM) – Better atmosphere
- Book **Platinum recliners if available** – Comfort + style
- Book seats in **center rows** – Best viewing without distraction
- Arrive 15 minutes early – Unhurried snack selection

---

## 👯 Girls' Night / Boys' Night Out

### Best Movies

**Girls' Night**
- ✅ **Thrillers & suspense** – Bonding over scares
- ✅ **Feel-good comedies** – Laughs and memories
- ✅ **Strong female lead dramas** – Inspiring stories
- ✅ **Musicals** – Sing-along moments

**Guys' Night**
- ✅ **Action blockbusters** – Adrenaline rush
- ✅ **Sci-fi epics** – Mind-bending plots
- ✅ **Sports dramas** – Competitive spirit
- ✅ **Thrillers** – Intense storytelling

### Group Snack Strategy

**Girls' Night Combo**
- 🍿 Popcorn (mix of butter + cheese)
- 🍫 Chocolate + candy mix
- 🥤 Flavored drinks or mocktails
- **Share everything** – More fun, more bonding

**Guys' Night Combo**
- 🍿 Large popcorn (get extra butter)
- 🌭 Nachos + hot stuff
- 🍔 If available, grab a samosa or burger
- 🥤 Cold drinks (cola preferred for most)

### Group Booking Hacks
- **Book 6+ people** – Automatic discount applied
- **Reserve a block of seats** – Stay together, see everything
- **Order snacks when booking** – Priority preparation
- **Arrive together** – Collect tickets in bulk, save time

---

## 👨‍👨‍👦 Solo Movie Experience

Sometimes the best movie night is just you, the screen, and your favorite snack.

### Best Movies for Solo Viewing

- **Independent dramas** – Full emotional engagement
- **Sci-fi/Fantasy** – Escape into worlds
- **Documentaries** – Learn something new
- **Cult classics** – Deep appreciation without distractions

### Solo Snack Pairing

**Comfort Combo**
- 🍿 Popcorn (medium)
- 🥤 Your favorite drink
- 🍫 One small treat (chocolate, candy, or pastry)

**Healthy Option**
- 🌾 Roasted makhana (puffed lotus seeds) – Light, crunchy
- 🥤 Fresh juice or water
- 🍎 Sometimes venues offer fruit snacks

### Solo Movie Tips
- Book a **single Gold seat** in the middle rows
- Avoid peak hours (Friday/Saturday evening)
- Use **matinee shows** – Most peaceful experience
- Let yourself be fully immersed in the story

---

## 🍴 Food Pairing Science

### Which Snacks Match Which Movies?

| Movie Type | Best Snack | Why? |
|------------|-----------|------|
| **Action** | Popcorn + spicy snacks | Energy + intensity |
| **Comedy** | Popcorn + candy | Light, easy to eat while laughing |
| **Horror** | Popcorn (to fidget with!) | Comfort food for scares |
| **Romance** | Chocolate + popcorn | Romantic + comfortable |
| **Drama** | Light snacks (makhana, nachos) | Don't want heavy stomach during emotional scenes |
| **Animated** | Candy + popcorn | Fun + festive |

---

## 💰 Money-Saving Snack Tips

1. **Combo deals** – Save 25-30% vs. individual purchases
2. **Share snacks** – Popcorn for 4 people = 1 large bucket
3. **Bring your own** – Most Indian theaters allow outside snacks (verify first)
4. **Matinee discounts** – Early shows = cheaper snacks too
5. **Card offers** – Credit cards often have movie vouchers
6. **CineBook bundles** – Exclusive ticket + snack deals online

---

## 🎬 Sample Weekend Plans

### Saturday Afternoon: Family Adventure
- **Movie:** Action/Adventure (e.g., Dhurandhar)
- **Show:** 2 PM matinee
- **Snacks:** Large popcorn + juice combo
- **Seats:** Gold, middle rows
- **Cost:** ₹150-200/person

### Saturday Evening: Couple's Date
- **Movie:** Romance/Thriller
- **Show:** 6 PM evening
- **Snacks:** Popcorn + chocolate + drinks
- **Seats:** Platinum recliner (if budget allows)
- **Cost:** ₹400-500/couple

### Sunday Brunch + Movie: Friends' Outing
- **Movie:** Comedy/Feel-good film
- **Show:** 11 AM matinee
- **Snacks:** Regular combo (save money, invest in group booking discount)
- **Seats:** Gold, big block together
- **Cost:** ₹200-250/person + 20% group discount

---

## Final Recommendation

**The Universal Winning Combo:**
- 🍿 Popcorn (always works)
- 🥤 Cold drink (stays refreshing)
- 🍫 One sweet treat (optional but recommended)
- 👥 Good company (most important ingredient!)

---

*What's your go-to movie snack? Share your favorite combos in the comments below! And remember—book your next movie night on CineBook for the best prices and experiences.*
    `.trim(),
    coverImage: {
      url: 'https://images.unsplash.com/photo-1555169519-2c442f1706d6?w=800',
      alt: 'Movie theater snacks and popcorn',
    },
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
          { slug: blog.slug }, // Find by slug
          blog, // Update with full blog data
          { upsert: true, new: true, runValidators: true } // Create if not found, return updated doc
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

    console.log('\n✅ Keywords endpoint would return:');
    console.log(JSON.stringify(keywordResults, null, 2));

    console.log('\n✅ Seed completed successfully!');
    console.log('📍 Next steps:');
    console.log('   1. Visit http://localhost:5173/blogs to see the new blogs');
    console.log('   2. Visit http://localhost:5173/keywords to see all keywords');
    console.log('   3. Click on a keyword to see /keywords/:slug detail page');
    console.log('   4. API: GET http://localhost:5000/api/blogs');
    console.log('   5. API: GET http://localhost:5000/api/blogs/keywords');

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
