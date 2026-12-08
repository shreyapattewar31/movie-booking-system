# CineBook — Movie Booking System (MERN)

A full-stack movie ticket booking system built with **MongoDB, Express.js, React and Node.js**. It supports two roles:

- **Admin** — add/edit/delete movies, create and manage show schedules (date, time, screen, seats, price), and view all bookings across the system.
- **User** — register/login, browse movies and shows, pick seats on a live seat map, book tickets, and view/cancel their own bookings.

## Features

- JWT authentication with role-based access control (admin-only APIs and admin-only frontend routes)
- Passwords hashed with bcrypt (never stored or returned in plain text)
- Movie & show CRUD with input validation and meaningful HTTP error codes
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
| `MONGO_URI`      | MongoDB connection string                | `mongodb://127.0.0.1:27017/movie_booking`    |
| `JWT_SECRET`     | Secret for signing tokens — change this! | —                                            |
| `JWT_EXPIRES_IN` | Token lifetime                           | `7d`                                         |

Seed demo data (admin account, sample movies & shows):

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

### Demo accounts (created by the seed script)

| Role  | Email             | Password   |
| ----- | ----------------- | ---------- |
| Admin | `admin@movie.com` | `admin123` |
| User  | `user@movie.com`  | `user123`  |

You can also register a new account and choose the account type (User/Admin) on the registration page.

## API Overview

| Method | Endpoint                  | Access | Description                          |
| ------ | ------------------------- | ------ | ------------------------------------ |
| POST   | `/api/auth/register`      | Public | Register (name, email, password, role) |
| POST   | `/api/auth/login`         | Public | Login, returns JWT + user            |
| GET    | `/api/auth/me`            | Auth   | Current user                         |
| GET    | `/api/movies`             | Public | List movies                          |
| GET    | `/api/movies/:id`         | Public | Movie detail + its shows             |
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

Errors use proper status codes: `400` validation, `401` unauthenticated, `402` payment declined, `403` forbidden, `404` not found, `409` conflicts (duplicate email, seat already booked, schedule clash), `410` expired seat hold.

## Booking & Payment Flow

1. User browses movies → opens a movie → picks a show.
2. Seat map renders rows A+ with booked/held seats disabled, colour-coded by tier (Silver / Gold / Recliner) with per-seat prices.
3. User selects up to 10 seats and clicks **Proceed to payment**.
4. The server atomically reserves the seats (`findOneAndUpdate` with `$nin` + `$push`) and creates a **pending** booking with a 5-minute hold. The total is computed on the server from the seat tiers — if any seat was taken meanwhile, it returns `409` and the UI refreshes the seat map.
5. On the payment page the user pays by Card or UPI (simulated — no real money). A countdown shows the remaining hold time.
   - Success → booking becomes **confirmed** with a transaction ID.
   - Decline (card ending `0000` or UPI starting `fail@`) → `402`, user can retry.
   - Hold expires → booking becomes **expired** and seats are released automatically.
6. Unpaid bookings show a **Pay now** button under **My Bookings**. Confirmed bookings can be cancelled (releasing the seats via `$pull`) up to **2 hours before showtime**. Admins see every booking and its payment status under **All Bookings**.