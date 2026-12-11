# Movie Booking System (MERN)

A full-stack movie ticket booking system built with **MongoDB, Express.js, React and Node.js**. It supports two roles:

- **Admin** — add/edit/delete movies, create and manage show schedules (date, time, screen, seats, price), write blogs, and view all bookings across the system.
- **User** — register/login with an email OTP (no passwords), browse movies and shows, pick seats on a live seat map, book tickets, and view/cancel their own bookings.

## Features

- **OTP authentication (no passwords)** — register with name, email, mobile number and a 6-digit one-time code sent to the email (no password field anywhere); login with either the **email or the mobile number** plus the OTP. Codes expire in 10 minutes, allow 5 wrong attempts, are stored hashed and rate-limited
- JWT sessions with role-based access control (admin-only APIs and admin-only frontend routes)
- **Standard India location data** — state, city and PIN code dropdowns/validation (36 states & union territories with their major cities, India Post PIN→state suggestion) on registration and profile; PIN entry auto-suggests the state
- **Geo-tagged theatres & nearby search** — theatres carry lat/lng, address and PIN; the Theatres page has a *"Find theatres near me"* button (browser geolocation) that lists geo-tagged theatres sorted by distance via `/api/theatres/nearby`
- **Blogs, keyword & profile pages (BookMyShow-style)** — blog list/detail pages with tags and search, an admin blog editor, keyword pages (`/keyword/:keyword`) that group movies and blogs by genre/language/tag, and public profile pages with member stats (own profile is editable)
- Movie & show CRUD with input validation and meaningful HTTP error codes
- **Theatres & cities** — multiple theatres per city with their own screens; browse by city (Mumbai, Pune, Bengaluru, …), pick a theatre, then a show. Admins manage theatres under **Theatres**
- **Browse filters** — dedicated City, Language and Genre buttons (plus show date and search) filter the movie list; matching is done server-side via `/api/movies?city=&language=&genre=&date=&search=`
- Movie posters served from `client/public/posters/` (falls back to a title initial if a poster is missing)
- **Movie ratings (1–10)** — logged-in users rate a movie once and can change it; the average and rating count are returned with every movie and shown on the cards and detail page
- **Recommendations** — a "Recommended for you" row (`/api/movies/recommended`) suggests movies that share genre/language with what you rated 7+, with a *"Because you rated …"* reason; anonymous visitors see "Popular right now"
- Interactive seat map (rows A–Z, 10 seats per row) with live availability
- **Tiered seat pricing** — rows A–B *Silver / Classic*, C–E *Gold / Prime*, F+ *VIP / Recliner*, each with its own price set per show by the admin and clearly labelled in the seat map legend. Totals are computed **server-side from seat labels**, so prices cannot be tampered with in the browser
- **Snacks & food pre-order** — a full food menu (popcorn, samosa, fries, burgers, sandwiches, cold drinks, cold coffee, tea, water, chocolate, family/couple/kids combos) in **Popcorn & Snacks / Beverages / Combos** categories with quantity steppers (1–5 per item), snapshotted onto the booking and the e-ticket. Food can be added or changed at the seat step **and** at the payment step
- **Promo codes & coupons** — percentage or flat discounts with a max-discount cap, minimum order value, expiry date and usage limit (`FIRST50`, `SAVE20`, `WELCOME10`). Checkout shows every available coupon as a card with an **Apply** button (plus manual code entry), and coupons can be applied/removed at the payment step too; totals are always recomputed server-side
- **Itemized price breakdown** — ticket subtotal, snacks, promo discount, 5% convenience fee, 18% tax and grand total, shown at checkout, on the payment page and on the ticket
- **Overbooking prevention** via an atomic MongoDB check-and-reserve update — two concurrent requests can never grab the same seat
- **Simulated payment step** — bookings start as `pending` with a 5-minute seat hold; only a successful payment (Card or UPI form) confirms them. Unpaid holds expire automatically and release the seats
- **Cancellation with refund rules** — cancel up to **2 hours before showtime**; seats are released automatically and a cancellation email is sent. Refund policy: full refund ≥24h before the show, 50% refund 2–24h before, no user cancellations inside 2h (admins can override)
- **Showtime overlap guard** — a screen is busy for the movie runtime + 20 min cleanup, so scheduling a clashing showtime on the same screen is rejected with `409` and a message naming the conflicting show
- Loading, empty and error states across every page; client + server form validation
- **Admin analytics** — KPI cards, revenue-per-day chart, occupancy-per-show bars, top-performing movies, and refund totals on the admin dashboard

## Project Structure

```
├── server/                 # Express + Mongoose REST API
│   ├── src/
│   │   ├── config/db.js    # MongoDB connection
│   │   ├── models/         # User, Otp, Movie, Show, Booking, Theatre, Blog, PromoCode schemas
│   │   ├── middleware/     # JWT auth, role guard, error handler
│   │   ├── routes/         # auth (OTP), movies, shows, bookings, theatres, blogs, locations, combos, promos, admin, users
│   │   ├── seed.js         # Demo data seeder
│   │   └── index.js        # App entry point
│   └── .env.example
└── client/                 # React (Vite) frontend
    └── src/
        ├── api.js          # Axios instance + token interceptor
        ├── context/        # Auth context (session persistence)
        ├── components/     # Navbar, route guards, modal, feedback
        └── pages/          # User pages + admin dashboard
```

## Prerequisites

- [Node.js](https://nodejs.org/) v18+
- [MongoDB](https://www.mongodb.com/try/download/community) running locally (or a MongoDB Atlas connection string)

## Setup & Run

### 1. Backend

```bash
cd server
npm install
```

Create your environment file:

```bash
cp .env.example .env      # Windows: copy .env.example .env
```

`.env` values:

| Variable         | Description                              | Default                                      |
| ---------------- | ---------------------------------------- | -------------------------------------------- |
| `PORT`           | API port                                 | `5000`                                       |
| `MONGO_URI`      | MongoDB connection string (host is a DNS name) | `mongodb://localhost:27017/movie_booking` |
| `JWT_SECRET`     | Secret for signing tokens — change this! | —                                            |
| `JWT_EXPIRES_IN` | Token lifetime                           | `7d`                                         |
| `CLIENT_ORIGIN`  | Frontend origin allowed by CORS          | `http://localhost:5173`                      |
| `SITE_NAME`      | Site name used in the UI and ticket emails | `Movie Booking System`                     |

Seed sample movies & shows (existing user accounts are preserved):

```bash
npm run seed
```

Start the API:

```bash
npm run dev     # or: npm start
```

The API runs at `http://localhost:5000`.

### 2. Frontend

```bash
cd client
npm install
npm run dev
```

Open `http://localhost:5173`. The Vite dev server proxies `/api` requests to the backend, so no extra frontend configuration is needed.

Frontend environment file (optional — the defaults above already work):

```bash
cp .env.example .env      # Windows: copy .env.example .env
```

| Variable                | Description                                   | Default                 |
| ----------------------- | --------------------------------------------- | ----------------------- |
| `VITE_API_BASE_URL`     | Base URL the browser calls for the API        | *(empty — uses the dev proxy)* |
| `VITE_API_PROXY_TARGET` | Where the dev server forwards `/api` requests | `http://localhost:5000` |

### Hostnames & DNS

Every host in this project is a **DNS name read from `.env`**, never a hardcoded IP, so the same code runs unchanged on any machine, in Docker, or in the cloud:

| What             | Variable (file)                       | Local default                            | Deployed example                                                        |
| ---------------- | ------------------------------------- | ---------------------------------------- | ----------------------------------------------------------------------- |
| Database         | `MONGO_URI` (`server/.env`)           | `mongodb://localhost:27017/movie_booking` | `mongodb+srv://<user>:<pass>@cluster0.xxxxx.mongodb.net/movie_booking`  |
| API via dev proxy| `VITE_API_PROXY_TARGET` (`client/.env`) | `http://localhost:5000`                | `https://api.yourdomain.com`                                            |
| API from browser | `VITE_API_BASE_URL` (`client/.env`)   | *(empty — proxy handles it)*             | `https://api.yourdomain.com/api`                                        |
| Frontend origin  | `CLIENT_ORIGIN` (`server/.env`)       | `http://localhost:5173`                  | `https://yourdomain.com`                                                |

Why names instead of addresses:

- A teammate's machine, a container or a cloud server has a different IP — a name keeps working.
- `mongodb+srv://` (MongoDB Atlas) resolves the cluster nodes through DNS SRV records, so Atlas cannot be reached without DNS.
- Docker Compose resolves service names (`mongodb`, `api`) with its built-in DNS, so no IPs are needed.
- HTTPS certificates are issued for domain names, not IPs, so a public deployment needs a DNS name.

To practise with a real name locally, add this line to `C:\Windows\System32\drivers\etc\hosts` (Notepad **as Administrator**):

```
127.0.0.1 movie-booking.local
```

then open `http://movie-booking.local:5173` and set `CLIENT_ORIGIN=http://movie-booking.local:5173` in `server/.env`.

### Accounts

Register on the app with your name, email and mobile number — a 6-digit OTP arrives at the email and the account is created once it matches (no passwords anywhere). Login accepts the **email or the mobile number** plus the OTP. Admin accounts are created with `npm run create-admin` (see below) and can manage movies, shows, theatres, blogs and view all bookings.

## Deployment (Vercel + Render)

Architecture: **frontend on Vercel**, **backend API on Render**, **database on MongoDB Atlas** (Render and Vercel cannot host a local MongoDB — the API needs a cloud database).

```
Browser ──► https://<app>.vercel.app  (client/  on Vercel)
                │  VITE_API_BASE_URL
                ▼
           https://<api>.onrender.com/api  (server/  on Render)
                │  MONGO_URI (mongodb+srv://)
                ▼
           MongoDB Atlas cluster
```

### 1. MongoDB Atlas (database)

1. Create a free account at <https://www.mongodb.com/cloud/atlas> and build a **Free (M0) cluster**.
2. **Database Access** → add a database user (e.g. `movieadmin`) with a password you generate — replace `<dbuser>` and `<dbpass>` below with the real values, **without** the angle brackets.
3. **Network Access** → **Add IP Address** → **Allow Access From Anywhere** (`0.0.0.0/0`) so Render can connect.
4. **Connect** → **Drivers** → copy the `mongodb+srv://...` URI and append `/movie_booking` as the database name:

```
mongodb+srv://<dbuser>:<dbpass>@cluster0.xxxxx.mongodb.net/movie_booking?retryWrites=true&w=majority
```

5. (Optional, local machine) load the demo catalogue and an admin account into the Atlas database from PowerShell in the `server` folder:

```powershell
$env:MONGO_URI = "mongodb+srv://<dbuser>:<dbpass>@cluster0.xxxxx.mongodb.net/movie_booking"
npm run seed
$env:ADMIN_EMAIL = "shreyapattewar3105@gmail.com"; $env:ADMIN_NAME = "Admin"
npm run create-admin
```

### 2. Render (backend API)

1. Sign in at <https://dashboard.render.com> with GitHub → **New +** → **Web Service** → connect the repo `shreyapattewar31/movie-booking-system`.
2. Settings: **Root Directory** `server`, **Runtime** `Node`, **Build Command** `npm install`, **Start Command** `npm start` (the `render.yaml` at the repo root sets these if you use **New + → Blueprint** instead).
3. Environment variables (same names as `server/.env.example`):

| Key             | Value                                                        |
| --------------- | ------------------------------------------------------------ |
| `MONGO_URI`     | the Atlas `mongodb+srv://.../movie_booking` string            |
| `JWT_SECRET`    | a long random string (e.g. `openssl rand -hex 32`)            |
| `JWT_EXPIRES_IN`| `7d`                                                          |
| `CLIENT_ORIGIN` | your Vercel URL (set after step 3, e.g. `https://movie-booking-system.vercel.app`) |
| `SITE_NAME`     | `Movie Booking System`                                        |
| `NODE_ENV`      | `production`                                                  |

4. **Create Web Service** and wait for the deploy. Verify: open `https://<your-service>.onrender.com/api/health` — it must show `{"status":"ok"}`.

### 3. Vercel (frontend)

1. Sign in at <https://vercel.com> with GitHub → **Add New → Project** → import `shreyapattewar31/movie-booking-system`.
2. Configure: **Root Directory** `client` (framework auto-detected as Vite), Build `npm run build`, Output `dist`.
3. Environment variable (Production scope): `VITE_API_BASE_URL` = `https://<your-service>.onrender.com/api`.
4. **Deploy**. Open the printed `https://<project>.vercel.app` URL and register/login.

### 4. Finish wiring

1. In **Render → Environment**, set `CLIENT_ORIGIN` to the final Vercel URL (include `https://`, no trailing slash) and save — Render redeploys automatically. This is required or the browser will be blocked by CORS.
2. (Optional) ticket emails: add `RESEND_API_KEY` on Render (from <https://resend.com> → API Keys) — Resend sends over HTTPS, which works on Render's free tier (its SMTP ports are blocked). Without it bookings still work, emails are just skipped. Local dev can alternatively use `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `MAIL_FROM`.
3. Full check: register with an OTP, book seats with a food add-on + promo code (`FIRST50`, `SAVE20`, `WELCOME10`), pay with the demo card, open the ticket, and try the Theatres/Blogs/keyword pages.

Notes: Render free tier **spins down after inactivity** — the first request after idle takes ~50 seconds. The `JWT_SECRET` generated by the blueprint lives in the Render dashboard (Environment → reveal). Never commit real secrets to the repo.

## API Overview

| Method | Endpoint                  | Access | Description                          |
| ------ | ------------------------- | ------ | ------------------------------------ |
| POST   | `/api/auth/otp/request`   | Public | Send a one-time code — `purpose: 'register'` with `{ name, email, mobile, state?, city?, pincode? }`, or `purpose: 'login'` with `{ identifier }` (email **or** mobile; the code always goes to the account's email) |
| POST   | `/api/auth/otp/verify`    | Public | Verify the code `{ purpose, identifier, code }` → JWT + user (creates the account when `purpose` is `register`) |
| GET    | `/api/auth/me`            | Auth   | Current user                         |
| GET    | `/api/locations`          | Public | Standard India states/UTs with cities |
| GET    | `/api/locations/pin/:pin` | Public | Validate a PIN code and suggest its state |
| GET    | `/api/users/profile/:id`  | Public | Public profile (name, city, member stats) |
| PATCH  | `/api/users/me`           | Auth   | Update own profile (name, mobile, state, city, pincode) |
| GET    | `/api/blogs`              | Public | Published blogs (`?tag=`, `?q=`; `?all=1` for admins) |
| GET    | `/api/blogs/:slug`        | Public | Single blog post                     |
| POST   | `/api/blogs`              | Admin  | Create blog post                     |
| PUT    | `/api/blogs/:id`          | Admin  | Update blog post                     |
| DELETE | `/api/blogs/:id`          | Admin  | Delete blog post                     |
| GET    | `/api/movies`             | Public | List movies (`city`, `search`, `keyword`, `language`, `genre`, `date`, `page`, `limit`) |
| GET    | `/api/movies/keywords`    | Public | Keyword cloud (from genres, languages, keywords and blog tags) |
| GET    | `/api/movies/recommended` | Public | Personalized picks ("Because you rated X") or popular movies |
| GET    | `/api/movies/:id`         | Public | Movie detail + its shows (+ the caller's own rating) |
| POST   | `/api/movies/:id/rate`    | Auth   | Rate a movie `{ score: 1–10 }` (creates or updates your rating) |
| POST   | `/api/movies`             | Admin  | Create movie                         |
| PUT    | `/api/movies/:id`         | Admin  | Update movie                         |
| DELETE | `/api/movies/:id`         | Admin  | Delete movie (cascades shows/bookings) |
| GET    | `/api/theatres`           | Public | Theatres grouped by city (with state, address, PIN, geo tag) |
| GET    | `/api/theatres/nearby`    | Public | Geo-tagged theatres sorted by distance (`?lat=&lng=&maxKm=`) |
| POST   | `/api/theatres`           | Admin  | Create theatre `{ city, state, name, address, pincode, lat, lng, screens }` |
| PUT    | `/api/theatres/:id`       | Admin  | Update theatre                       |
| DELETE | `/api/theatres/:id`       | Admin  | Delete theatre (blocked while shows exist) |
| GET    | `/api/combos`             | Public | Food & beverage catalogue (categorised) |
| GET    | `/api/promos`             | Public | Available coupon codes for checkout  |
| GET    | `/api/promos/:code`       | Public | Validate a promo code (`?amount=` → discount preview) |
| GET    | `/api/shows?movieId=&city=&theatreId=` | Public | List shows (filters optional) |
| GET    | `/api/shows/:id`          | Public | Show detail + seat map + tier labels |
| POST   | `/api/shows`              | Admin  | Create show (overlap guard per screen) |
| PUT    | `/api/shows/:id`          | Admin  | Update show (overlap guard per screen) |
| DELETE | `/api/shows/:id`          | Admin  | Delete show (blocked if confirmed bookings) |
| POST   | `/api/bookings`           | Auth   | Reserve seats `{ showId, seats, addons, promoCode }` → pending booking with itemized totals |
| PATCH  | `/api/bookings/:id`       | Owner  | Update add-ons / promo code on a pending booking (totals recomputed) |
| GET    | `/api/bookings/my`        | Auth   | Own booking history                  |
| GET    | `/api/bookings/:id`       | Owner/Admin | Single booking (for payment page) |
| POST   | `/api/bookings/:id/pay`   | Owner  | Simulated payment `{ method: "card"\|"upi", … }` → confirms booking |
| GET    | `/api/bookings`           | Admin  | All bookings                         |
| PATCH  | `/api/bookings/:id/cancel`| Owner/Admin | Cancel booking, release seats, compute refund, send cancellation email |
| GET    | `/api/admin/stats`        | Admin  | Dashboard analytics (revenue, occupancy, revenue-by-day, top movies, refunds) |
| GET    | `/api/users`              | Admin  | All users with registration, last login & booking stats |
| GET    | `/api/users/:id/bookings` | Admin  | One user's full booking history      |

Errors use proper status codes: `400` validation, `401` unauthenticated, `402` payment declined, `403` forbidden, `404` not found, `409` conflicts (duplicate email, seat already booked, overlapping showtime), `410` expired seat hold.

### Promo codes

Seeded demo codes (see `server/src/models/PromoCode.js`):

| Code       | Discount        | Cap     | Min order | Notes              |
| ---------- | --------------- | ------- | --------- | ------------------ |
| `FIRST50`  | ₹50 flat        | —       | ₹200      | first-order style  |
| `SAVE20`   | 20% off         | ₹150    | ₹300      | limited uses       |
| `WELCOME10`| 10% off         | ₹100    | —         | expires 2027-06-30 |

### Refund policy on cancellation

| Time before showtime | User cancels        | Refund        |
| -------------------- | ------------------- | ------------- |
| ≥ 24 hours           | allowed             | 100% (full)   |
| 2–24 hours           | allowed             | 50% (half)    |
| < 2 hours            | blocked (admin override) | none     |

Only paid (`confirmed`) bookings are refunded; the seats are always released and a cancellation email with the refund amount is sent.

## Booking & Payment Flow

1. User browses movies (optionally filtered by city) → opens a movie → picks a theatre & show. Shows that have already started are hidden, and booking them is rejected server-side (`400`). Show times are displayed in 12-hour format (e.g. 6:30 PM).
2. Seat map renders rows A+ with booked/held seats disabled, colour-coded by tier (Silver / Classic, Gold / Prime, VIP / Recliner) with per-seat prices.
3. User selects up to 10 seats, optionally pre-orders snacks & combos and applies a promo code, then clicks **Proceed to payment**. The grand total (tickets + snacks − promo + 5% convenience fee + 18% tax) is recomputed server-side.
4. The server atomically reserves the seats (`findOneAndUpdate` with `$nin` + `$push`) and creates a **pending** booking with a 5-minute hold. The total is computed on the server from the seat tiers — if any seat was taken meanwhile, it returns `409` and the UI refreshes the seat map.
5. On the payment page the user pays by Card or UPI (simulated — no real money). A countdown shows the remaining hold time.
   - Success → booking becomes **confirmed** with a transaction ID and a ticket email (with QR entry pass).
   - Decline (card ending `0000` or UPI starting `fail@`) → `402`, user can retry.
   - Hold expires → booking becomes **expired** and seats are released automatically.
6. Unpaid bookings show a **Pay now** button under **My Bookings**. Confirmed bookings can be cancelled (releasing the seats via `$pull`) up to **2 hours before showtime** — the refund (full ≥24h, 50% 2–24h) is recorded on the booking and a cancellation email is sent. Admins see every booking and its payment status under **All Bookings**.