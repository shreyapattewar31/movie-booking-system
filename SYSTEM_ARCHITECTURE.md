# CineBook - System Architecture

## High-Level Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                      FRONTEND (React + Vite)                     │
│                        Port 5173                                 │
├─────────────────────────────────────────────────────────────────┤
│                                                                   │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐           │
│  │   Movies     │  │   Theatres   │  │   Booking    │           │
│  │   Listing    │  │   & Shows    │  │   & Payment  │           │
│  └──────────────┘  └──────────────┘  └──────────────┘           │
│                                                                   │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐           │
│  │   Reviews    │  │   Wishlist   │  │   Blogs &    │           │
│  │   & Ratings  │  │   & Coupons  │  │   Profiles   │           │
│  └──────────────┘  └──────────────┘  └──────────────┘           │
│                                                                   │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐           │
│  │   SEO        │  │   Location   │  │   Admin      │           │
│  │   Landing    │  │   Search     │  │   Dashboard  │           │
│  └──────────────┘  └──────────────┘  └──────────────┘           │
│                                                                   │
│                    15 Pages + 20+ Components                     │
│                   React Router + Helmet + Axios                 │
└─────────────────────────────────────────────────────────────────┘
                              ↓ (Axios)
                     HTTP/REST API Calls
                              ↓
┌─────────────────────────────────────────────────────────────────┐
│                   API Gateway / Reverse Proxy                    │
│                      (Load Balancing)                           │
└─────────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────────┐
│                 BACKEND (Node.js + Express.js)                   │
│                        Port 5000                                 │
├─────────────────────────────────────────────────────────────────┤
│                                                                   │
│  ┌────────────────────────────────────────────────────────────┐ │
│  │                   Authentication                           │ │
│  │  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐    │ │
│  │  │  OTP Verify  │→ │   JWT Token  │→ │   Session   │    │ │
│  │  │ (Email/SMS)  │  │  Generation  │  │  Management │    │ │
│  │  └──────────────┘  └──────────────┘  └──────────────┘    │ │
│  └────────────────────────────────────────────────────────────┘ │
│                                                                   │
│  ┌────────────────────────────────────────────────────────────┐ │
│  │                 Route Handlers (60+ endpoints)              │ │
│  ├────────────────────────────────────────────────────────────┤ │
│  │  /auth         /movies      /shows       /theatres         │ │
│  │  /bookings     /payments    /reviews     /wishlist         │ │
│  │  /coupons      /blogs       /seo         /profile          │ │
│  │  /admin/*      /combos      /nearby                        │ │
│  └────────────────────────────────────────────────────────────┘ │
│                                                                   │
│  ┌────────────────────────────────────────────────────────────┐ │
│  │               Business Logic Layer                          │ │
│  ├────────────────────────────────────────────────────────────┤ │
│  │  • Booking Management    • Payment Processing              │ │
│  │  • Seat Matrix Logic     • Geolocation Calculations        │ │
│  │  • Coupon Application    • Review Validation               │ │
│  │  • Notification Handler  • Admin Authorization             │ │
│  └────────────────────────────────────────────────────────────┘ │
│                                                                   │
│  ┌────────────────────────────────────────────────────────────┐ │
│  │            Third-Party Service Integration                 │ │
│  ├────────────────────────────────────────────────────────────┤ │
│  │  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐    │ │
│  │  │  Razorpay    │  │  Fast2SMS    │  │   Meta       │    │ │
│  │  │  Payments    │  │  (SMS)       │  │  WhatsApp    │    │ │
│  │  └──────────────┘  └──────────────┘  └──────────────┘    │ │
│  │  ┌──────────────┐  ┌──────────────┐                      │ │
│  │  │  Gmail SMTP  │  │  Haversine   │                      │ │
│  │  │  (Email)     │  │  Geolocation │                      │ │
│  │  └──────────────┘  └──────────────┘                      │ │
│  └────────────────────────────────────────────────────────────┘ │
│                                                                   │
│  ┌────────────────────────────────────────────────────────────┐ │
│  │            Middleware Stack                                │ │
│  ├────────────────────────────────────────────────────────────┤ │
│  │  CORS  →  Auth Verification  →  Validation  →  Error      │ │
│  │  Handler  (JWT)                Input Check    Handling     │ │
│  └────────────────────────────────────────────────────────────┘ │
│                                                                   │
└─────────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────────┐
│                     DATA ACCESS LAYER                            │
├─────────────────────────────────────────────────────────────────┤
│                                                                   │
│  ┌────────────────────────────────────────────────────────────┐ │
│  │          Mongoose ODM + Schema Validation                  │ │
│  └────────────────────────────────────────────────────────────┘ │
│                            ↓                                     │
│  ┌────────────────────────────────────────────────────────────┐ │
│  │           Database Connection Pool                         │ │
│  └────────────────────────────────────────────────────────────┘ │
│                                                                   │
└─────────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────────┐
│                   DATABASE (MongoDB)                             │
│                   Local or Atlas Cloud                           │
├─────────────────────────────────────────────────────────────────┤
│                                                                   │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐           │
│  │    Users     │  │   Movies     │  │   Shows      │           │
│  │   (10k+)     │  │   (100+)     │  │  (1000+)     │           │
│  └──────────────┘  └──────────────┘  └──────────────┘           │
│                                                                   │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐           │
│  │   Theatres   │  │  Bookings    │  │   Reviews    │           │
│  │   (13+)      │  │  (10k+)      │  │  (1000+)     │           │
│  └──────────────┘  └──────────────┘  └──────────────┘           │
│                                                                   │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐           │
│  │   Wishlists  │  │   Coupons    │  │   Blogs      │           │
│  │  (5000+)     │  │  (50+)       │  │  (20+)       │           │
│  └──────────────┘  └──────────────┘  └──────────────┘           │
│                                                                   │
│  Indexed on: movie_id, user_id, theatre_id, date, city, etc.  │
│                                                                   │
└─────────────────────────────────────────────────────────────────┘
```

---

## Request Flow Diagram

### User Registration & Login Flow

```
┌─────────────────┐
│  User Register  │
│   with Email    │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  POST /auth/    │
│  otp/request    │
└────────┬────────┘
         │
         ▼
    ┌─────────────────────────────┐
    │  Generate OTP (6 digits)    │
    │  Send via Email/SMS/WhatsApp│
    │  Store in DB with TTL       │
    └──────┬──────────────────────┘
           │
           ▼
    ┌─────────────────┐
    │  User Receives  │
    │  OTP in Email   │
    └────────┬────────┘
             │
             ▼
    ┌────────────────────────────────┐
    │  POST /auth/otp/verify         │
    │  (email, otp)                  │
    └────────┬─────────────────────┘
             │
             ▼
    ┌─────────────────────────────────┐
    │  Verify OTP                     │
    │  Create User in DB              │
    │  Generate JWT Token             │
    └────────┬────────────────────────┘
             │
             ▼
    ┌────────────────────────────┐
    │  Return JWT + User Info    │
    │  Store in localStorage     │
    │  Redirect to Home          │
    └────────────────────────────┘
```

### Movie Booking Flow

```
┌──────────────────┐
│  Browse Movies   │
│  (GET /movies)   │
└────────┬─────────┘
         │
         ▼
┌──────────────────────┐
│  Select Movie        │
│  (GET /movies/:id)   │
│  Show Available      │
│  Shows              │
└────────┬─────────────┘
         │
         ▼
┌───────────────────────┐
│  Select Show & Book   │
│  (POST /bookings)     │
│  Hold Seats (10 min)  │
└────────┬──────────────┘
         │
         ▼
┌──────────────────────┐
│  Select Seats        │
│  (Seat Matrix)       │
│  Calculate Price     │
└────────┬─────────────┘
         │
         ▼
┌──────────────────────┐
│  Payment Page        │
│  Apply Coupon        │
│  Add Snacks/Combos   │
└────────┬─────────────┘
         │
         ▼
   ┌─────────────────────────┐
   │  Payment Method         │
   ├─────────────────────────┤
   │  1. Razorpay Order      │
   │  2. Card Payment        │
   │  3. UPI Payment         │
   └────┬────────┬─────┬─────┘
        │        │     │
        ▼        ▼     ▼
   ┌────────────────────────────┐
   │  POST /payments/razorpay/  │
   │  order                     │
   │  (Razorpay Checkout)       │
   └────────┬───────────────────┘
            │
            ▼
   ┌────────────────────────────┐
   │  Razorpay Processes        │
   │  Payment                   │
   └────────┬───────────────────┘
            │
            ▼
   ┌────────────────────────────┐
   │  POST /payments/razorpay/  │
   │  verify                    │
   │  (Verify Signature)        │
   └────────┬───────────────────┘
            │
            ▼
   ┌───────────────────────────┐
   │  Update Booking Status    │
   │  Confirm Seats            │
   │  Save to DB               │
   └────────┬──────────────────┘
            │
            ▼
   ┌────────────────────────────────┐
   │  Send Multi-Channel Notifications│
   │  ├─ Email                       │
   │  ├─ SMS                         │
   │  └─ WhatsApp                    │
   │  (Parallel with Promise.all)   │
   └────────┬───────────────────────┘
            │
            ▼
   ┌────────────────────────────┐
   │  Display Ticket            │
   │  with QR Code              │
   │  (GET /bookings/:id/ticket)│
   └────────────────────────────┘
```

---

## Database Schema Relationships

```
┌─────────────────────────────────────────────────────────────────┐
│                          USER                                    │
│  ┌────────────────────────────────────────────────────────────┐ │
│  │ _id: ObjectId                                              │ │
│  │ email: string (unique)                                     │ │
│  │ password: hashed string                                    │ │
│  │ name: string                                               │ │
│  │ mobile: string                                             │ │
│  │ role: 'user' | 'admin'                                     │ │
│  │ createdAt: timestamp                                       │ │
│  └────────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────────┘
                    ↓ (1:N relationships)
   ┌────────────────┬────────────────┬────────────────┐
   ▼                ▼                ▼                ▼
┌──────────┐    ┌──────────┐    ┌────────────┐  ┌──────────────┐
│ BOOKING  │    │ REVIEW   │    │ WISHLIST   │  │ OTP          │
├──────────┤    ├──────────┤    ├────────────┤  ├──────────────┤
│ user → ▶ │    │ user ▶   │    │ user ▶     │  │ identifier   │
│ show ▶   │    │ movie ▶  │    │ movie ▶    │  │ (email/phone)│
│ seats[]  │    │ rating   │    │ createdAt  │  │ otp: string  │
│ status   │    │ text     │    │            │  │ type: enum   │
└──────────┘    │ helpful[]│    └────────────┘  └──────────────┘
   ║            │ spoiler  │
   ║            └──────────┘
   ▼
┌─────────────────────────────────────────────────────────────────┐
│                           SHOW                                   │
│  ┌────────────────────────────────────────────────────────────┐ │
│  │ _id: ObjectId                                              │ │
│  │ movie → MOVIE._id                                          │ │
│  │ theatre → THEATRE._id                                      │ │
│  │ screen → SCREEN._id                                        │ │
│  │ date: string (YYYY-MM-DD)                                  │ │
│  │ time: string (HH:mm)                                       │ │
│  │ pricing: { silver: 150, gold: 200, premium: 300 }         │ │
│  │ totalSeats: 120                                            │ │
│  │ bookedSeats: [array of user IDs]                           │ │
│  │ seatLayout: 2D array with seat categories                  │ │
│  └────────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────────┘
   ║
   ├─────────────────┬──────────────────┐
   ▼                 ▼                  ▼
┌──────────┐    ┌──────────┐       ┌──────────┐
│ MOVIE    │    │ THEATRE  │       │ SCREEN   │
├──────────┤    ├──────────┤       ├──────────┤
│ title    │    │ name     │       │ theatre▶ │
│ genre    │    │ city     │       │ name     │
│ language │    │ area     │       │ capacity │
│ duration │    │ lat, lng │       │ layout   │
│ rating   │    │ screens[]│       └──────────┘
│ poster   │    └──────────┘
│ reviews[]│
└──────────┘


SUPPORTING MODELS:
┌────────────────┐    ┌──────────────┐    ┌──────────────┐
│ COUPON         │    │ BLOG         │    │ COMBO        │
├────────────────┤    ├──────────────┤    ├──────────────┤
│ code: string   │    │ title        │    │ name         │
│ type: %/fixed  │    │ slug (unique)│    │ price        │
│ value: number  │    │ content      │    │ description  │
│ minAmount      │    │ author ▶ USER│    │ available    │
│ maxDiscount    │    │ tags[]       │    │ category     │
│ categories[]   │    │ featured     │    └──────────────┘
│ cities[]       │    │ publishedAt  │
│ usageCount     │    └──────────────┘
│ limit          │
│ expiresAt      │
└────────────────┘
```

---

## API Endpoint Organization

```
Authentication Routes
├── POST /api/auth/otp/request
├── POST /api/auth/otp/verify
└── POST /api/auth/logout

Movie Routes
├── GET /api/movies (list with filters)
├── GET /api/movies/:id (detail with reviews)
├── POST /api/movies/:id/rate (rate movie)
├── POST /api/movies/:id/reviews (add review)
├── GET /api/movies/:id/reviews (get reviews)
└── [Admin CRUD]: POST, PATCH, DELETE

Show Routes
├── GET /api/shows (list)
├── GET /api/shows/:id (detail)
├── GET /api/shows/movie/:movieId
└── [Admin CRUD]: POST, PATCH, DELETE

Theatre Routes
├── GET /api/theatres (list all)
├── GET /api/theatres/:id (detail)
├── GET /api/theatres/nearby (geolocation)
├── GET /api/theatres/city/:city
└── [Admin CRUD]: POST, PATCH, DELETE

Booking Routes
├── POST /api/bookings (create)
├── GET /api/bookings/:id (detail)
├── GET /api/bookings (user's bookings)
├── PATCH /api/bookings/:id (update seats/addons)
├── DELETE /api/bookings/:id (cancel)
└── GET /api/bookings/:id/ticket (ticket detail)

Payment Routes
├── POST /api/payments/razorpay/order
├── POST /api/payments/razorpay/verify
├── POST /api/bookings/:id/pay (card/upi)
└── GET /api/payments/status/:id

Review Routes
├── POST /api/movies/:id/reviews
├── PATCH /api/movies/:id/reviews/:reviewId
├── DELETE /api/movies/:id/reviews/:reviewId
└── POST /api/reviews/:id/helpful

Wishlist Routes
├── GET /api/wishlists
├── POST /api/wishlists/:movieId (add)
├── DELETE /api/wishlists/:movieId (remove)
└── GET /api/wishlists/check/:movieId

Coupon Routes
├── GET /api/coupons (list available)
├── POST /api/coupons/:code/apply
└── [Admin CRUD]: POST, PATCH, DELETE

Blog Routes
├── GET /api/blogs (list)
├── GET /api/blogs/:slug (detail)
└── [Admin CRUD]: POST, PATCH, DELETE

SEO Routes
├── GET /api/seo/movies-in/:city
├── GET /api/seo/genre/:genre
├── GET /api/seo/format/:format
└── GET /api/seo/language/:language

User Profile Routes
├── GET /api/profile
├── PATCH /api/profile/edit
└── GET /api/profile/:userId (public)

Admin Routes
├── GET /api/admin/stats (dashboard)
├── [Movies]: GET, POST, PATCH, DELETE
├── [Shows]: GET, POST, PATCH, DELETE
├── [Theatres]: GET, POST, PATCH, DELETE
├── [Bookings]: GET, cancel, refund
├── [Blogs]: GET, POST, PATCH, DELETE
├── [Users]: GET, role management
└── [Coupons]: GET, POST, PATCH, DELETE
```

---

## Notification Flow

```
┌─────────────────┐
│  Booking        │
│  Confirmed      │
└────────┬────────┘
         │
         ▼
┌──────────────────────────────────┐
│  Trigger Notification Handler    │
│  Promise.allSettled([...])       │
└────────┬─────────────────────────┘
         │
    ┌────┴────┬──────────┬──────────┐
    │          │          │          │
    ▼          ▼          ▼          ▼
┌────────┐ ┌────────┐ ┌────────┐ ┌────────────┐
│ Email  │ │  SMS   │ │WhatsApp│ │ (Optional) │
│Service │ │Service │ │Service │ │ Push Note  │
└────┬───┘ └───┬────┘ └───┬────┘ └────────────┘
     │         │          │
     ▼         ▼          ▼
┌──────────┐┌───────────┐┌──────────────┐
│Gmail SMTP││Fast2SMS   ││Meta WhatsApp │
│ API      ││ API       ││ Business API │
└────┬─────┘└─────┬─────┘└──────┬───────┘
     │            │             │
     ▼            ▼             ▼
┌──────────────────────────────────────┐
│  User Receives Notification          │
│  ├─ Email with HTML template        │
│  ├─ SMS with booking details        │
│  └─ WhatsApp with PDF ticket        │
└──────────────────────────────────────┘

Failure Handling:
If email fails → SMS still tries
If SMS fails → WhatsApp still tries
All failures logged but don't block booking

Using Promise.allSettled() ensures:
✓ Partial failures don't reject
✓ All notifications attempted
✓ Graceful error handling
```

---

## Deployment Architecture (Production)

```
┌─────────────────────────────────────────────────────────────┐
│                   INTERNET (Users)                           │
└──────────────────────────┬──────────────────────────────────┘
                           │
                           ▼
┌─────────────────────────────────────────────────────────────┐
│              CDN (Cloudflare / Cloudfront)                   │
│         Caches Static Assets (CSS, JS, Images)              │
└──────────────────────────┬──────────────────────────────────┘
                           │
                           ▼
┌─────────────────────────────────────────────────────────────┐
│          Reverse Proxy / Load Balancer (Nginx)              │
│           HTTPS/SSL Termination, Auto-scaling              │
└─────────────────────┬──────────────────────────────────────┘
                      │
        ┌─────────────┼─────────────┐
        │             │             │
        ▼             ▼             ▼
┌──────────┐    ┌──────────┐    ┌──────────┐
│ Instance │    │ Instance │    │ Instance │
│ 1 (Node) │    │ 2 (Node) │    │ 3 (Node) │
│ Port 5000│    │ Port 5000│    │ Port 5000│
└────┬─────┘    └────┬─────┘    └────┬─────┘
     │               │               │
     └───────────────┼───────────────┘
                     │
                     ▼
        ┌────────────────────────────┐
        │  MongoDB Atlas Cluster     │
        │  (Replication & Backup)    │
        └────────────────────────────┘

Monitoring & Logging:
├─ Error Tracking (Sentry)
├─ Performance Monitoring (New Relic)
├─ Log Aggregation (ELK Stack)
├─ Alerting (PagerDuty)
└─ Health Checks (StatusPage)

Backup & Recovery:
├─ Automated DB Backups (Daily)
├─ Point-in-time Recovery
├─ Disaster Recovery Plan
└─ 99.9% Uptime SLA
```

---

## Technology Stack Summary

```
┌─────────────────────────────────────────────────────────────┐
│                    FRONTEND STACK                           │
├─────────────────────────────────────────────────────────────┤
│ • React 18.3                                                │
│ • Vite 6.4 (Build Tool)                                     │
│ • React Router 6 (Navigation)                               │
│ • Axios (HTTP Client)                                       │
│ • react-helmet-async (SEO)                                  │
│ • Context API (State Management)                            │
│ • CSS3 (Styling)                                            │
└─────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────┐
│                    BACKEND STACK                            │
├─────────────────────────────────────────────────────────────┤
│ • Node.js 16+ (Runtime)                                     │
│ • Express.js 4 (Web Framework)                              │
│ • Mongoose (MongoDB ODM)                                    │
│ • JWT (Authentication)                                      │
│ • bcryptjs (Password Hashing)                               │
│ • Nodemailer (Email)                                        │
│ • Axios (HTTP Requests)                                     │
│ • dotenv (Config Management)                                │
│ • CORS (Cross-Origin)                                       │
└─────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────┐
│                   EXTERNAL SERVICES                         │
├─────────────────────────────────────────────────────────────┤
│ • MongoDB Atlas (Database)                                  │
│ • Razorpay (Payments)                                       │
│ • Fast2SMS (SMS)                                            │
│ • Meta WhatsApp Business API (WhatsApp)                     │
│ • Gmail SMTP (Email)                                        │
│ • Haversine Formula (Geolocation)                           │
└─────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────┐
│                   DEPLOYMENT PLATFORMS                      │
├─────────────────────────────────────────────────────────────┤
│ • Render (Node.js Backend)                                  │
│ • Vercel (React Frontend)                                   │
│ • AWS (Elastic Beanstalk / ECS)                             │
│ • DigitalOcean (Droplets)                                   │
│ • Heroku (Legacy support)                                   │
│ • GitHub Pages (Static assets)                              │
└─────────────────────────────────────────────────────────────┘
```

---

## Security Layers

```
┌──────────────────────────────────────────────────────────┐
│              REQUEST SECURITY CHAIN                      │
├──────────────────────────────────────────────────────────┤
│                                                          │
│  Request → CORS Middleware → JWT Auth → Role Check   │
│                 ↓                      ↓                 │
│           ✓ Allowed Domains   ✓ Valid Token             │
│           ✓ Methods Check     ✓ User Exists             │
│                               ✓ Token Not Expired       │
│                                                          │
│  Request → Input Validation → Business Logic → Response│
│               ↓                                          │
│           ✓ Type Check              ✓ Authorization     │
│           ✓ Format Check            ✓ Soft Delete       │
│           ✓ Length Check            ✓ Audit Log         │
│           ✓ Enum Check                                  │
│                                                          │
│  Response → Error Handler → Logging → Sent to Client  │
│               ↓                                          │
│           ✓ No Stack Trace (Prod)                       │
│           ✓ User-Friendly Error                         │
│           ✓ Logged for Debugging                        │
│                                                          │
└──────────────────────────────────────────────────────────┘

Additional Security:
├─ Rate Limiting (OTP requests, login attempts)
├─ HTTPS/TLS Encryption (all data in transit)
├─ Password Hashing (bcrypt with salt rounds)
├─ Secure Session Management (JWT + refresh tokens)
├─ CSRF Protection (tokens in forms)
├─ XSS Protection (input sanitization)
├─ SQL Injection Prevention (Mongoose parameterized queries)
├─ Environment Variable Protection (.env not in repo)
└─ Secure Headers (HSTS, X-Frame-Options, etc.)
```

---

This comprehensive architecture diagram provides a complete overview of the CineBook system from frontend to database, showing all major components, APIs, services, and their interactions.
