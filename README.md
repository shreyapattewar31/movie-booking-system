# CineBook — Movie Booking System (MERN)

A full-stack movie ticket booking system built with **MongoDB, Express.js, React and Node.js**. It supports two roles:

- **Admin** — add/edit/delete movies, create and manage show schedules (date, time, screen, seats, price), and view all bookings across the system.
- **User** — register/login, browse movies and shows, pick seats on a live seat map, book tickets, and view/cancel their own bookings.

## Features

- JWT authentication with role-based access control (admin-only APIs and admin-only frontend routes)
- Passwords hashed with bcrypt (never stored or returned in plain text)
- Movie & show CRUD with input validation and meaningful HTTP error codes
- Interactive seat map (rows A–Z, 10 seats per row) with live availability
- **Overbooking prevention** via an atomic MongoDB check-and-reserve update — two concurrent requests can never grab the same seat
- Booking cancellation that releases seats back to the pool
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
| POST   | `/api/bookings`           | Auth   | Book seats `{ showId, seats: ["A1", …] }` |
| GET    | `/api/bookings/my`        | Auth   | Own booking history                  |
| GET    | `/api/bookings`           | Admin  | All bookings                         |
| PATCH  | `/api/bookings/:id/cancel`| Owner/Admin | Cancel booking, release seats   |

Errors use proper status codes: `400` validation, `401` unauthenticated, `403` forbidden, `404` not found, `409` conflicts (duplicate email, seat already booked, schedule clash).

## Booking Flow

1. User browses movies → opens a movie → picks a show.
2. Seat map renders rows A+ with booked seats disabled.
3. User selects up to 10 seats and confirms.
4. The server atomically reserves the seats (`findOneAndUpdate` with `$nin` + `$push`), then creates the booking — if any seat was taken meanwhile, it returns `409` and the UI refreshes the seat map.
5. The booking appears under **My Bookings** (upcoming / past & cancelled) and in the admin's **All Bookings** view. Cancelling releases the seats.