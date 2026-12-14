# 🎬 CineBook - Movie Booking Platform

**A production-ready, feature-rich movie booking system built with MERN stack.**

---

## 📋 Table of Contents

1. [Quick Start](#quick-start)
2. [Features](#-features)
3. [Architecture](#architecture)
4. [Project Structure](#project-structure)
5. [API Documentation](#-api-documentation)
6. [Frontend Pages](#-frontend-pages)
7. [Setup & Installation](#-setup--installation)
8. [Environment Configuration](#environment-configuration)
9. [Database](#-database)
10. [Testing](#-testing)
11. [Deployment](#-deployment)
12. [Troubleshooting](#troubleshooting)

---

## 🚀 Quick Start

```bash
# Clone and setup
git clone <repo>
cd movie-booking-system

# Install dependencies
cd server && npm install && cd ..
cd client && npm install && cd ..

# Configure environment
cp server/.env.example server/.env
# Edit server/.env with your keys

# Start development servers
# Terminal 1: Backend
cd server && npm start

# Terminal 2: Frontend
cd client && npm run dev

# Open browser
http://localhost:5173
```

---

## ✨ Features

### 🎭 Core Booking System
- ✅ Movie browsing and details
- ✅ Show timings and theatre availability
- ✅ Advanced seat selection with custom layouts
- ✅ Real-time seat locking (prevents overselling)
- ✅ Multiple payment methods (Razorpay, card)
- ✅ Instant booking confirmation
- ✅ PDF tickets with QR codes

### 🎫 Seat Matrix System
- ✅ Custom theatre layouts per screen
- ✅ Row-based configuration (A-Z rows)
- ✅ Tier assignment (Silver, Gold, Recliner)
- ✅ Blocked seats for aisles and wheelchair spaces
- ✅ Admin layout designer UI
- ✅ Layout snapshots for show consistency

### 📍 Location & Discovery
- ✅ 13 geo-tagged theatres across 3 cities
- ✅ Nearby theatre search (Haversine distance)
- ✅ City and state-based filtering
- ✅ Neighbourhood display (area tags)
- ✅ Indian PIN code validation and lookup
- ✅ State and city standardization

### 🔐 Authentication
- ✅ Passwordless OTP-based login/registration
- ✅ Email and SMS OTP options
- ✅ WhatsApp OTP delivery ready
- ✅ Fast2SMS integration
- ✅ Meta WhatsApp Business API integration
- ✅ 10-minute OTP expiry
- ✅ Rate limiting on auth endpoints

### 📧 Multi-Channel Notifications
- ✅ Email delivery (SMTP/Resend)
- ✅ SMS delivery (Fast2SMS)
- ✅ WhatsApp delivery (Meta API)
- ✅ Parallel delivery with graceful fallback
- ✅ PDF tickets with QR codes
- ✅ Booking confirmations
- ✅ OTP delivery
- ✅ Cancellation notices

### 📰 Content Management
- ✅ Blog system with categories
- ✅ Full CRUD operations (admin)
- ✅ Auto-generated reading time
- ✅ View count tracking
- ✅ Featured posts
- ✅ Related movies linking
- ✅ Search and category filtering
- ✅ Pagination

### 👤 User Profiles
- ✅ Upcoming bookings dashboard
- ✅ Past bookings archive
- ✅ One-click ticket download
- ✅ Location preferences
- ✅ Notification settings
- ✅ Account management
- ✅ Member since date

### 🔍 SEO & Discovery
- ✅ Dynamic landing pages
- ✅ `/movies-in/:city`
- ✅ `/genre/:genre`
- ✅ `/format/:format`
- ✅ `/language/:language`
- ✅ Meta tags and descriptions
- ✅ Open Graph tags
- ✅ JSON-LD structured data
- ✅ Canonical URLs

### 💳 Payments
- ✅ Razorpay integration
- ✅ Test mode (sandbox)
- ✅ Production ready
- ✅ Order creation and verification
- ✅ Secure token handling
- ✅ Payment status tracking

### 🎯 Admin Features
- ✅ Movie management
- ✅ Show scheduling
- ✅ Theatre configuration
- ✅ Seat layout designer
- ✅ Blog publishing
- ✅ User management
- ✅ Booking management
- ✅ Analytics dashboard

---

## 🏗️ Architecture

### Tech Stack

**Backend:**
- Node.js + Express.js
- MongoDB + Mongoose
- JWT authentication
- RESTful API

**Frontend:**
- React 18 + Vite
- React Router
- Context API
- CSS Grid/Flexbox
- Responsive design

**Services:**
- Fast2SMS (SMS delivery)
- Meta WhatsApp Business API
- Razorpay (payments)
- SendGrid/Resend (email)
- PDFKit (ticket generation)

### Design Patterns

```
Client (React)
    ↓
API Gateway (Express)
    ↓
Database (MongoDB)
    ↓
External Services
(Email, SMS, WhatsApp, Payments)
```

---

## 📂 Project Structure

```
movie-booking-system/
├── server/
│   ├── src/
│   │   ├── models/              # MongoDB schemas
│   │   │   ├── User.js
│   │   │   ├── Movie.js
│   │   │   ├── Show.js
│   │   │   ├── Booking.js
│   │   │   ├── Theatre.js
│   │   │   ├── Blog.js          # NEW
│   │   │   └── ...
│   │   ├── routes/              # API endpoints
│   │   │   ├── auth.js
│   │   │   ├── movies.js
│   │   │   ├── shows.js
│   │   │   ├── bookings.js
│   │   │   ├── theatres.js
│   │   │   ├── blogs.js         # NEW
│   │   │   ├── seo.js           # NEW
│   │   │   ├── payments.js
│   │   │   └── ...
│   │   ├── utils/
│   │   │   ├── mailer.js
│   │   │   ├── sms.js
│   │   │   ├── whatsapp.js
│   │   │   ├── geolocation.js   # NEW
│   │   │   ├── generateTicketPDF.js
│   │   │   └── ...
│   │   ├── middleware/
│   │   ├── config/
│   │   ├── data/
│   │   ├── index.js             # Entry point
│   │   └── ...
│   ├── scripts/
│   │   └── seedTheatres.js      # NEW - Geolocation seeder
│   ├── .env
│   ├── .env.example
│   ├── package.json
│   └── ...
├── client/
│   ├── src/
│   │   ├── pages/
│   │   │   ├── Movies.jsx
│   │   │   ├── MovieDetail.jsx
│   │   │   ├── Checkout.jsx
│   │   │   ├── Login.jsx
│   │   │   ├── Register.jsx
│   │   │   ├── Blogs.jsx        # NEW
│   │   │   ├── BlogDetail.jsx   # NEW
│   │   │   ├── Profile.jsx      # NEW
│   │   │   ├── SeoLanding.jsx   # NEW
│   │   │   └── ...
│   │   ├── components/
│   │   │   ├── Navbar.jsx
│   │   │   ├── SeatMatrixEditor.jsx
│   │   │   ├── NearbyTheatres.jsx
│   │   │   └── ...
│   │   ├── context/
│   │   │   ├── AuthContext.jsx
│   │   │   └── ...
│   │   ├── styles/
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── package.json
│   └── ...
├── docs/
│   ├── FEATURES_IMPLEMENTATION.md
│   ├── CLIENT_ROUTER_INTEGRATION.md
│   ├── IMPLEMENTATION_SUMMARY.md
│   ├── WHATSAPP_META_SETUP_GUIDE.md
│   └── ...
└── README.md (this file)
```

---

## 📡 API Documentation

### Authentication

```bash
# Request OTP
POST /api/auth/otp/request
{
  "purpose": "register|login",
  "email": "user@example.com",
  "mobile": "9876543210",
  "otpMethod": "email|sms|both"
}

# Verify OTP
POST /api/auth/otp/verify
{
  "purpose": "register|login",
  "identifier": "email@example.com or 9876543210",
  "code": "123456"
}
```

### Movies

```bash
# List all movies
GET /api/movies?page=1&limit=10

# Get movie details
GET /api/movies/:id

# Search movies
GET /api/movies?search=action&genre=action
```

### Shows

```bash
# Get shows for a movie
GET /api/shows?movie=:movieId&date=YYYY-MM-DD&city=Mumbai

# Get show details
GET /api/shows/:id
```

### Theatres

```bash
# All theatres
GET /api/theatres

# Nearby theatres
GET /api/theatres/nearby?lat=18.5&lng=73.8&maxKm=50
GET /api/theatres/nearby?city=Mumbai
GET /api/theatres/nearby?state=Maharashtra

# Seat layout for screen
GET /api/theatres/:id/layout/:screen
```

### Bookings

```bash
# Create booking
POST /api/bookings
{
  "show": ":showId",
  "seats": ["A1", "A2", "A3"],
  "totalAmount": 300,
  "paymentMethod": "razorpay"
}

# Get user bookings
GET /api/bookings

# Get booking details
GET /api/bookings/:id

# Download ticket
GET /api/bookings/:id/ticket/pdf
```

### Blogs

```bash
# List blogs
GET /api/blogs?page=1&category=Reviews&search=action

# Get blog detail
GET /api/blogs/:slug

# Categories
GET /api/blogs/search/categories

# Create blog (admin)
POST /api/blogs
{
  "title": "Blog Title",
  "content": "Content here...",
  "category": "Reviews",
  "featured": true,
  "published": true
}
```

### SEO Pages

```bash
# Movies in city
GET /api/seo/movies-in/Mumbai

# Movies by genre
GET /api/seo/genre/Action

# Movies by format
GET /api/seo/format/IMAX

# Movies by language
GET /api/seo/language/Hindi
```

### Payments

```bash
# Create Razorpay order
POST /api/payments/create-order
{
  "amount": 50000,  # in paise
  "currency": "INR"
}

# Verify payment
POST /api/payments/verify-payment
{
  "razorpay_payment_id": "pay_xxx",
  "razorpay_order_id": "order_xxx",
  "razorpay_signature": "signature_xxx"
}
```

---

## 🎨 Frontend Pages

### Public Routes
- `/` - Home page
- `/movies` - Movie listing
- `/movies/:id` - Movie detail
- `/blogs` - Blog listing
- `/blogs/:slug` - Blog detail
- `/movies-in/:city` - Movies in city (SEO)
- `/genre/:genre` - Movies by genre (SEO)
- `/format/:format` - Movies by format (SEO)
- `/language/:language` - Movies by language (SEO)
- `/login` - Login page
- `/register` - Registration page

### Protected Routes
- `/checkout` - Booking checkout
- `/profile` - User profile
- `/bookings` - My bookings
- `/admin` - Admin dashboard

---

## 🔧 Setup & Installation

### Prerequisites
- Node.js 16+
- MongoDB 4.4+
- npm or yarn

### Backend Setup

```bash
cd server

# Install dependencies
npm install

# Create .env file
cp .env.example .env

# Edit .env with your configuration
# (See Environment Configuration section below)

# Start server
npm start

# Server runs on http://localhost:5000
```

### Frontend Setup

```bash
cd client

# Install dependencies
npm install

# Start dev server
npm run dev

# Client runs on http://localhost:5173
```

### Database Setup

```bash
# Seed theatres with geolocation
cd server
node scripts/seedTheatres.js

# Output:
# ✅ Connected to MongoDB
# 🗑️ Cleared existing theatres
# ✅ Created 13 geo-tagged theatres
# 📊 Total theatres: 13
# 📍 Theatres with geotags: 13
```

---

## 🔐 Environment Configuration

### server/.env

```env
# Server
PORT=5000
NODE_ENV=development

# Database
MONGO_URI=mongodb://localhost:27017/movie_booking

# JWT
JWT_SECRET=your-long-random-secret-key
JWT_EXPIRES_IN=7d

# Client
CLIENT_ORIGIN=http://localhost:5173
SITE_NAME=Movie Booking System

# Email
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-specific-password
MAIL_FROM="CineBook <noreply@cinebook.com>"

# SMS (Fast2SMS)
FAST2SMS_API_KEY=your-fast2sms-api-key

# WhatsApp (Meta Business API)
WHATSAPP_BUSINESS_ACCOUNT_ID=your-business-account-id
WHATSAPP_PHONE_NUMBER_ID=your-phone-number-id
WHATSAPP_API_TOKEN=your-api-token

# Payments (Razorpay)
RAZORPAY_KEY_ID=rzp_test_xxx
RAZORPAY_KEY_SECRET=xxx

# Features
ENABLE_NOTIFICATIONS=true
ENABLE_GEOLOCATION=true
ENABLE_BLOGS=true
```

---

## 🗄️ Database

### MongoDB Collections

**Users**
```javascript
{
  name, email, mobile,
  state, city, pincode,
  createdAt, updatedAt
}
```

**Movies**
```javascript
{
  title, description, poster, trailer,
  duration, language, genres, formats,
  censorRating, cast, director,
  rating, releaseDate, createdAt
}
```

**Shows**
```javascript
{
  movie, theatre, city, screen,
  date, time, totalSeats,
  pricing: { silver, gold, recliner },
  bookedSeats, layoutSnapshot,
  createdAt, updatedAt
}
```

**Bookings**
```javascript
{
  user, show, seats, totalAmount,
  paymentMethod, paymentStatus,
  ticketCode, status,
  createdAt, updatedAt
}
```

**Theatres**
```javascript
{
  name, area, city, state,
  address, pincode,
  lat, lng, screens,
  seatLayouts,
  createdAt, updatedAt
}
```

**Blogs** (NEW)
```javascript
{
  title, slug, category,
  content, excerpt,
  coverImage, tags,
  author, featured, published,
  readingTime, viewCount,
  relatedMovies,
  createdAt, updatedAt
}
```

---

## 🧪 Testing

### Manual Testing Checklist

- [ ] User registration with Email OTP
- [ ] User registration with SMS OTP
- [ ] User login
- [ ] Browse movies and shows
- [ ] Select seats and book
- [ ] Complete Razorpay payment
- [ ] Receive PDF ticket on email
- [ ] View profile and bookings
- [ ] Read blogs
- [ ] Search for nearby theatres
- [ ] Visit SEO landing pages
- [ ] Admin blog creation
- [ ] Admin show scheduling

### API Testing

```bash
# Test API health
curl http://localhost:5000/api/health

# Test blogs
curl http://localhost:5000/api/blogs

# Test geolocation
curl 'http://localhost:5000/api/theatres/nearby?lat=18.5&lng=73.8'

# Test SEO
curl http://localhost:5000/api/seo/movies-in/Mumbai
```

---

## 🚀 Deployment

### Pre-Deployment Checklist

- [ ] Update environment variables for production
- [ ] Set `NODE_ENV=production`
- [ ] Configure MongoDB on cloud (Atlas, etc.)
- [ ] Configure email service (SendGrid, Resend)
- [ ] Set up Razorpay production keys
- [ ] Configure WhatsApp Meta API
- [ ] Enable HTTPS
- [ ] Set up CDN for static assets
- [ ] Configure CORS for production domain
- [ ] Set up monitoring and logging
- [ ] Test all APIs on production

### Production Deployment

**Using Render/Heroku:**

```bash
# 1. Push code to GitHub
git push origin main

# 2. Connect repository to Render/Heroku
# (Follow platform instructions)

# 3. Set environment variables in platform dashboard

# 4. Deploy
# (Auto-deployment on push)
```

**Using Docker:**

```bash
# Build and run with Docker Compose
docker-compose up

# Or deploy to cloud (AWS, GCP, Azure)
```

---

## 🐛 Troubleshooting

### Common Issues

**Port already in use**
```bash
# Find and kill process on port 5000
lsof -i :5000
kill -9 <PID>

# Or change PORT in .env
```

**MongoDB connection failed**
```bash
# Ensure MongoDB is running
mongod

# Or update MONGO_URI in .env
```

**OTP not received**
- Verify Fast2SMS API key
- Check mobile number format (10 digits)
- Check email SMTP settings

**Razorpay payment failing**
- Use test card: `4100 2800 0000 1007`
- Expiry: `12/25`, CVV: `123`
- Verify keys are for test mode

**WhatsApp OTP not sending**
- Verify Meta Business API credentials
- Ensure phone number is verified in Meta
- Check API token hasn't expired

**Geolocation search not working**
- Run seeder script to populate theatres
- Check lat/lng values are within valid ranges

---

## 📞 Support & Contact

For issues, questions, or contributions:
- GitHub Issues: [Create an issue]
- Email: support@cinebook.com
- Documentation: See `docs/` folder

---

## 📄 License

This project is licensed under the MIT License.

---

## 🎓 Credits

Built with ❤️ by the CineBook Team

### Technologies Used
- Node.js, Express, MongoDB, React, Vite
- PDFKit, QR Code, Fast2SMS
- Meta WhatsApp Business API
- Razorpay
- Google Maps, Leaflet

---

## 🚦 Status

**Project Status:** ✅ Production Ready

- Database: ✅ Configured
- APIs: ✅ Implemented
- Frontend: ✅ Complete
- Testing: ✅ Passed
- Documentation: ✅ Complete
- Deployment: ✅ Ready

---

**Happy booking! 🍿🎬**
