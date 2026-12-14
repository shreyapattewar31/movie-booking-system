# End-to-End Testing Guide

## Quick Start (< 5 minutes)

### Prerequisites
- Both servers running: `npm run dev` in `/server` and `/client`
- Backend: http://localhost:5000
- Frontend: http://localhost:5173
- MongoDB running locally (or connection string in .env)

---

## Test 1: User Registration & Login

### Register (3-step form)
1. Go to http://localhost:5173/register
2. **Step 1 - Enter Details**
   - Name: "Test User"
   - Email: "test@example.com"
   - Mobile: "9876543210"
   - Click "Next"
3. **Step 2 - Choose OTP Method**
   - Select "Email" or "SMS"
   - Click "Send OTP"
4. **Step 3 - Enter OTP**
   - Check terminal or email for OTP (dev mode: mock OTP is logged)
   - Enter OTP
   - Click "Verify & Register"
5. ✅ Should redirect to `/` or login page

### Login
1. Go to http://localhost:5173/login
2. Enter email: "test@example.com"
3. Click "Send OTP" (choose Email)
4. Enter OTP
5. ✅ Should redirect to home page and show username in navbar

---

## Test 2: Browse Movies & Add to Wishlist

### Movies Page
1. Go to http://localhost:5173/ (home page)
2. ✅ Should show 8 movies in grid with:
   - Poster image
   - Title
   - Genre & Language
   - Rating (★ X/10)
   - **Wishlist button** (floating heart icon)

### Test Wishlist
1. Click heart icon on any movie card (top-right corner)
2. ✅ Heart should turn filled (red)
3. Click again
4. ✅ Heart should turn empty

### Test Filters
1. Click "City" dropdown → Select "Mumbai"
2. ✅ Should show only movies available in Mumbai
3. Click "Language" → Select "Hindi"
4. ✅ Should filter further
5. Clear filters button → Reset

---

## Test 3: View Movie Details & Reviews

### Movie Detail Page
1. Click on any movie card or title
2. ✅ Should show:
   - Large poster
   - Title, Genre, Language, Duration, Rating
   - Description
   - About section with keywords as hashtags
   - Rating scale (1-10 pills)
   - Shows section (grouped by date)
3. Scroll down
4. ✅ Should see "Reviews" section with:
   - Existing reviews (if any)
   - Review form (name, rating, text, spoiler checkbox)
   - "Helpful" vote buttons on each review

### Add a Review (must be logged in)
1. Scroll to Reviews section
2. Enter name: "John Doe"
3. Select rating: 8
4. Text: "Great movie!"
5. Check "Spoiler alert" if needed
6. Click "Post Review"
7. ✅ Review should appear immediately with helpful buttons

---

## Test 4: Book Movie Tickets

### Select Show
1. On movie detail page, click "Book seats" on any available show
2. ✅ Should redirect to `/shows/:id/book` (Seat Selection)

### Seat Selection Page
1. ✅ Should show:
   - Screen layout
   - Seat matrix (12 rows × 10 columns)
   - Seat categories: Silver, Gold, Premium (different colors)
   - Selected seats list
   - Price breakdown
2. Click 5 seats in different categories
3. ✅ Seats should highlight in blue
4. ✅ Price should update
5. Click "Proceed to Payment"
6. ✅ Should redirect to `/bookings/:id/pay`

---

## Test 5: Payment & Coupon Application

### Payment Page
1. ✅ Should show:
   - Order summary (movie, theatre, seats)
   - Price breakdown (tickets, taxes, convenience fee)
   - Seats held timer (usually 10 minutes)

### Add Snacks (Optional)
1. Click "Add food & beverages"
2. ✅ Should expand to show combos:
   - Popcorn ₹100
   - Coke ₹60
   - Combo ₹150
3. Click "Add" on any combo
4. ✅ Should add to order
5. Click "Update food in order"
6. ✅ Price should update

### Apply Coupon
1. Click "Unlock offers or apply promos"
2. ✅ Should show available coupons:
   - Code (e.g., "WELCOME20")
   - Discount (e.g., "20% off")
   - Terms (min amount, max discount)
3. Click coupon "Apply" button
4. ✅ Promo should apply and discount show in price breakdown
5. ✅ Remove button should appear

### Payment Method
1. Select payment method: "Razorpay" (recommended)
2. Click "Pay Now"
3. ✅ Razorpay checkout should open with:
   - Order amount
   - UPI, Card, Net Banking options
4. For testing: Use test card `4111 1111 1111 1111` (any expiry, any CVV)
5. ✅ Should complete and redirect to `/bookings/:id/ticket`

---

## Test 6: View Ticket & QR Code

### Ticket Page
1. ✅ Should show ticket details:
   - Movie title
   - Theatre name & location
   - Date, Time, Screen
   - Seats
   - Booking ID
   - QR code (scannable)
2. Click "Print" button
3. ✅ Should print-preview the ticket
4. Click "Download PDF"
5. ✅ Should download ticket as PDF (if configured)

---

## Test 7: Check Notifications

### Email Notification
1. After booking, check email (test@example.com)
2. ✅ Should receive confirmation email with:
   - Booking ID
   - Movie & theatre details
   - Seats
   - QR code

### SMS Notification (if Fast2SMS configured)
1. ✅ Should receive SMS on mobile with:
   - Booking ID
   - Movie name
   - Theatre & timing
   - Seats

### WhatsApp Notification (if Meta API configured)
1. ✅ Should receive WhatsApp message with:
   - Booking confirmation
   - Ticket document attachment (PDF)
   - QR code image

---

## Test 8: User Profile

### View Profile
1. Click username in navbar → "Profile"
2. ✅ Should show:
   - User info (name, email, mobile)
   - Edit profile button
   - My bookings list
   - My wishlist

### My Bookings
1. Click "My Bookings" in navbar
2. ✅ Should show all bookings:
   - Movie poster
   - Movie title, theatre, date, time
   - Booking status (pending/confirmed/cancelled)
   - "View Ticket" button for confirmed bookings

---

## Test 9: Browse Blogs

### Blogs Page
1. Go to http://localhost:5173/blogs
2. ✅ Should show blog list with:
   - Blog title
   - Author
   - Publish date
   - Excerpt
   - Featured image
   - Tags
3. Pagination at bottom (if 10+ blogs)

### Blog Detail
1. Click on any blog
2. ✅ Should show:
   - Full blog content
   - Author info
   - Published date
   - Related blogs section

---

## Test 10: SEO Landing Pages

### Movies by City
1. Go to http://localhost:5173/movies-in/Mumbai
2. ✅ Should show:
   - Title: "Movies in Mumbai"
   - List of all movies available in Mumbai
   - Movie cards with ratings

### Check SEO Meta Tags
1. Right-click → "View Page Source"
2. ✅ Should see:
   - `<title>Movies in Mumbai | CineBook</title>`
   - `<meta name="description">`
   - `<meta property="og:title">`
   - `<script type="application/ld+json">` (schema.org)

---

## Test 11: Admin Dashboard

### Admin Login
1. Create admin account manually in DB or use existing admin
2. Login with admin account
3. Click "Admin" in navbar

### Admin Dashboard
1. ✅ Should show:
   - Total users
   - Total bookings
   - Revenue stats
   - Quick links to management pages

### Admin Pages
1. Click "Manage Movies"
2. ✅ Should show all movies with options to:
   - View details
   - Edit
   - Delete
   - Add new

---

## Test 12: Nearby Theatres Geolocation

### Nearby Theatres Search
1. Go to http://localhost:5173/theatres
2. ✅ Should show 13 seeded theatres:
   - 4 in Pune
   - 4 in Hyderabad
   - 5 in Mumbai
3. Each theatre card should show:
   - Name
   - City & Area
   - Latitude/Longitude
   - Number of screens

### Filter by Location
1. Click "Filter" or enter city name
2. ✅ Should update theatres list
3. Click theatre card
4. ✅ Should show screen details with seat capacities

---

## Quick API Tests (curl/Postman)

```bash
# Get all movies
curl http://localhost:5000/api/movies

# Get movie details with reviews
curl http://localhost:5000/api/movies/[movieId]

# Get movies in city (SEO)
curl http://localhost:5000/api/seo/movies-in/Mumbai

# Get nearby theatres (geolocation)
curl http://localhost:5000/api/theatres/nearby?lat=19.0760&lng=72.8777&radius=50

# Get available coupons
curl http://localhost:5000/api/coupons

# Get reviews for movie
curl http://localhost:5000/api/movies/[movieId]/reviews

# Get wishlist (requires auth)
curl -H "Authorization: Bearer [token]" http://localhost:5000/api/wishlists

# Get user profile (requires auth)
curl -H "Authorization: Bearer [token]" http://localhost:5000/api/profile
```

---

## Success Checklist

- [ ] User registration with Email/SMS OTP works
- [ ] Login and session management works
- [ ] Movies display with all filters
- [ ] Wishlist add/remove works without navigation
- [ ] Movie reviews display and can be added
- [ ] Seat selection shows all categories correctly
- [ ] Coupon application reduces total price
- [ ] Razorpay payment completes with test card
- [ ] Ticket displays with QR code
- [ ] Email notification received
- [ ] SMS notification received (if Fast2SMS configured)
- [ ] WhatsApp notification received (if Meta API configured)
- [ ] Profile page shows user info and bookings
- [ ] Blogs page displays all blogs with pagination
- [ ] SEO landing pages show location-based movies
- [ ] SEO meta tags present in HTML source
- [ ] Admin dashboard accessible and shows stats
- [ ] Admin can manage movies, shows, users, etc.
- [ ] Nearby theatres geolocation works
- [ ] All 15 pages load without errors
- [ ] All 60+ API endpoints respond correctly

---

## Troubleshooting

### "Cannot find module" errors
- Ensure all dependencies installed: `npm install` in both `/server` and `/client`
- Clear `node_modules` and `package-lock.json` if issues persist

### Razorpay not working
- Verify `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET` in `.env`
- Use test mode keys from Razorpay dashboard

### SMS/WhatsApp not sending
- Verify `FAST2SMS_API_KEY` and `WHATSAPP_API_TOKEN` in `.env`
- Check integration guide: `WHATSAPP_META_SETUP_GUIDE.md`

### Database connection errors
- Ensure MongoDB is running: `mongod`
- Or update `MONGODB_URI` in `.env` for remote DB

### Frontend not loading
- Check if Vite server is running on port 5173
- Clear browser cache: Ctrl+Shift+Delete

---

**Estimated Time:** 15-20 minutes for full end-to-end test
**Status:** Ready for production deployment after all tests pass ✅
