# Movie Booking System (MERN)

A full-stack movie ticket booking system built with **MongoDB, Express.js, React and Node.js**. It supports two roles:

- **Admin** — add/edit/delete movies, create and manage show schedules (date, time, screen, seats, price), and view all bookings across the system.
- **User** — register/login, browse movies and shows, pick seats on a live seat map, book tickets, and view/cancel their own bookings.

## Features

- JWT authentication with role-based access control (admin-only APIs and admin-only frontend routes)
- Passwords hashed with bcrypt (never stored or returned in plain text)
- Movie & show CRUD with input validation and meaningful HTTP error codes
- **Browse filters** — dedicated Language and Genre buttons (plus show date and search) filter the movie list; matching is done server-side via `/api/movies?language=&genre=&date=&search=`
- Movie posters served from `client/public/posters/` (falls back to a title initial if a poster is missing)
- **Movie ratings (1–10)** — logged-in users rate a movie once and can change it; the average and rating count are returned with every movie and shown on the cards and detail page
- Interactive seat map (rows A–Z, 10 seats per row) with live availability
- **Tiered seat pricing** — rows A–B Silver, C–E Gold, F+ Recliner, each with its own price set per show by the admin. Totals are computed **server-side from seat labels**, so prices cannot be tampered with in the browser
- **Overbooking prevention** via an atomic MongoDB check-and-reserve update — two concurrent requests can never grab the same seat
- **Simulated payment step** — bookings start as `pending` with a 5-minute seat hold; only a successful payment (Card or UPI form) confirms them. Unpaid holds expire automatically and release the seats
- Booking cancellation that releases seats back to the pool, with a **2-hour cutoff** — confirmed bookings cannot be cancelled within 2 hours of showtime (admins can override)
- Show scheduling clash detection (same screen + date + time)
- Loading, empty and error states across every page; client + server form validation
- Admin booking overview with confirmed-revenue total

## Project Structure

```
├── server/                 # Express + Mongoose REST API
│   ├── src/
│   │   ├── config/db.js    # MongoDB connection
│   │   ├── models/         # User, Movie, Show, Booking schemas
│   │   ├── middleware/     # JWT auth, role guard, error handler
│   │   ├── routes/         # auth, movies, shows, bookings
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

Register on the app and choose the account type (User/Admin) on the registration page. Admin accounts can manage movies, shows and view all bookings.

## API Overview

| Method | Endpoint                  | Access | Description                          |
| ------ | ------------------------- | ------ | ------------------------------------ |
| POST   | `/api/auth/register`      | Public | Register (name, email, password, role) |
| POST   | `/api/auth/login`         | Public | Login, returns JWT + user            |
| GET    | `/api/auth/me`            | Auth   | Current user                         |
| GET    | `/api/movies`             | Public | List movies (`search`, `language`, `genre`, `date`, `page`, `limit`) |
| GET    | `/api/movies/:id`         | Public | Movie detail + its shows (+ the caller's own rating) |
| POST   | `/api/movies/:id/rate`    | Auth   | Rate a movie `{ score: 1–10 }` (creates or updates your rating) |
| POST   | `/api/movies`             | Admin  | Create movie                         |
| PUT    | `/api/movies/:id`         | Admin  | Update movie                         |
| DELETE | `/api/movies/:id`         | Admin  | Delete movie (cascades shows/bookings) |
| GET    | `/api/shows?movieId=`     | Public | List shows (optional movie filter)   |
| GET    | `/api/shows/:id`          | Public | Show detail + seat map               |
| POST   | `/api/shows`              | Admin  | Create show                          |
| PUT    | `/api/shows/:id`          | Admin  | Update show                          |
| DELETE | `/api/shows/:id`          | Admin  | Delete show (blocked if confirmed bookings) |
| POST   | `/api/bookings`           | Auth   | Reserve seats `{ showId, seats: ["A1", …] }` → pending booking |
| GET    | `/api/bookings/my`        | Auth   | Own booking history                  |
| GET    | `/api/bookings/:id`       | Owner/Admin | Single booking (for payment page) |
| POST   | `/api/bookings/:id/pay`   | Owner  | Simulated payment `{ method: "card"\|"upi", … }` → confirms booking |
| GET    | `/api/bookings`           | Admin  | All bookings                         |
| PATCH  | `/api/bookings/:id/cancel`| Owner/Admin | Cancel booking, release seats   |
| GET    | `/api/users`              | Admin  | All users with registration, last login & booking stats |
| GET    | `/api/users/:id/bookings` | Admin  | One user's full booking history      |

Errors use proper status codes: `400` validation, `401` unauthenticated, `402` payment declined, `403` forbidden, `404` not found, `409` conflicts (duplicate email, seat already booked, schedule clash), `410` expired seat hold.

## Booking & Payment Flow

1. User browses movies → opens a movie → picks a show. Shows that have already started are hidden, and booking them is rejected server-side (`400`). Show times are displayed in 12-hour format (e.g. 6:30 PM).
2. Seat map renders rows A+ with booked/held seats disabled, colour-coded by tier (Silver / Gold / Recliner) with per-seat prices.
3. User selects up to 10 seats and clicks **Proceed to payment**.
4. The server atomically reserves the seats (`findOneAndUpdate` with `$nin` + `$push`) and creates a **pending** booking with a 5-minute hold. The total is computed on the server from the seat tiers — if any seat was taken meanwhile, it returns `409` and the UI refreshes the seat map.
5. On the payment page the user pays by Card or UPI (simulated — no real money). A countdown shows the remaining hold time.
   - Success → booking becomes **confirmed** with a transaction ID.
   - Decline (card ending `0000` or UPI starting `fail@`) → `402`, user can retry.
   - Hold expires → booking becomes **expired** and seats are released automatically.
6. Unpaid bookings show a **Pay now** button under **My Bookings**. Confirmed bookings can be cancelled (releasing the seats via `$pull`) up to **2 hours before showtime**. Admins see every booking and its payment status under **All Bookings**.