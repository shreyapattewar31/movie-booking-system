import { Router } from 'express';
import Movie, { formatMovie } from '../models/Movie.js';
import Show, { hasStarted } from '../models/Show.js';
import Booking from '../models/Booking.js';
import { protect, optionalProtect, adminOnly } from '../middleware/auth.js';
import { asyncHandler } from '../middleware/error.js';
import { parsePagination, buildPaginationMeta } from '../utils/pagination.js';

const router = Router();

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// GET /api/movies — public list with optional search, language, genre, date, and pagination
router.get(
  '/',
  asyncHandler(async (req, res) => {
    const { search, language, genre, date } = req.query;
    const filter = {};

    if (search && search.trim()) {
      const rx = new RegExp(escapeRegex(search.trim()), 'i');
      filter.$or = [{ title: rx }, { genre: rx }, { language: rx }];
    }
    if (language && language !== 'All') {
      filter.language = new RegExp(escapeRegex(language.trim()), 'i');
    }
    if (genre && genre !== 'All') {
      filter.genre = new RegExp(escapeRegex(genre.trim()), 'i');
    }

    const upcomingShows = await Show.find(date ? { date } : {}).select('movie date time');
    const validShows = upcomingShows.filter((s) => !hasStarted(s));

    const datesByMovie = new Map();
    for (const s of validShows) {
      const id = String(s.movie);
      if (!datesByMovie.has(id)) datesByMovie.set(id, new Set());
      datesByMovie.get(id).add(s.date);
    }

    if (date) {
      const movieIdsOnDate = Array.from(datesByMovie.keys());
      filter._id = { $in: movieIdsOnDate };
    }

    const allDates = Array.from(new Set(validShows.map((s) => s.date))).sort();
    const paging = parsePagination(req.query, 8);

    if (!paging) {
      const movies = await Movie.find(filter).sort({ createdAt: -1 });
      return res.json({
        movies: movies.map((m) => ({
          ...formatMovie(m),
          showDates: Array.from(datesByMovie.get(String(m._id)) || []).sort(),
        })),
        availableDates: allDates,
        pagination: buildPaginationMeta(1, Math.max(1, movies.length), movies.length),
      });
    }

    const [total, movies] = await Promise.all([
      Movie.countDocuments(filter),
      Movie.find(filter).sort({ createdAt: -1 }).skip(paging.skip).limit(paging.limit),
    ]);

    res.json({
      movies: movies.map((m) => ({
        ...formatMovie(m),
        showDates: Array.from(datesByMovie.get(String(m._id)) || []).sort(),
      })),
      availableDates: allDates,
      pagination: buildPaginationMeta(paging.page, paging.limit, total),
    });
  })
);

// GET /api/movies/:id — public detail with its shows (and current user's rating if logged in)
router.get(
  '/:id',
  optionalProtect,
  asyncHandler(async (req, res) => {
    const movie = await Movie.findById(req.params.id);
    if (!movie) return res.status(404).json({ message: 'Movie not found.' });
    const shows = await Show.find({ movie: movie._id }).sort({ date: 1, time: 1 });
    res.json({
      movie: formatMovie(movie, req.user?._id),
      shows: shows.filter((s) => !hasStarted(s)),
    });
  })
);

// POST /api/movies/:id/rate — authenticated users rate a movie 1–10
router.post(
  '/:id/rate',
  protect,
  asyncHandler(async (req, res) => {
    const score = Number(req.body?.score);
    if (!Number.isInteger(score) || score < 1 || score > 10) {
      return res.status(400).json({ message: 'Rating must be a whole number between 1 and 10.' });
    }
    const movie = await Movie.findById(req.params.id);
    if (!movie) return res.status(404).json({ message: 'Movie not found.' });

    const existing = movie.ratings.find((r) => String(r.user) === String(req.user._id));
    if (existing) {
      existing.score = score;
      existing.updatedAt = new Date();
    } else {
      movie.ratings.push({ user: req.user._id, score, updatedAt: new Date() });
    }
    await movie.save();

    res.json({ movie: formatMovie(movie, req.user._id) });
  })
);

// POST /api/movies — admin only
router.post(
  '/',
  protect,
  adminOnly,
  asyncHandler(async (req, res) => {
    const { title, genre, duration, language, description, posterUrl } = req.body;
    const movie = await Movie.create({ title, genre, duration, language, description, posterUrl });
    res.status(201).json({ movie: formatMovie(movie) });
  })
);

// PUT /api/movies/:id — admin only
router.put(
  '/:id',
  protect,
  adminOnly,
  asyncHandler(async (req, res) => {
    const { title, genre, duration, language, description, posterUrl } = req.body;
    const movie = await Movie.findByIdAndUpdate(
      req.params.id,
      { title, genre, duration, language, description, posterUrl },
      { new: true, runValidators: true }
    );
    if (!movie) return res.status(404).json({ message: 'Movie not found.' });
    res.json({ movie: formatMovie(movie) });
  })
);

// DELETE /api/movies/:id — admin only; cascades to shows and their bookings
router.delete(
  '/:id',
  protect,
  adminOnly,
  asyncHandler(async (req, res) => {
    const movie = await Movie.findById(req.params.id);
    if (!movie) return res.status(404).json({ message: 'Movie not found.' });
    const shows = await Show.find({ movie: movie._id }).select('_id');
    const showIds = shows.map((s) => s._id);
    await Booking.deleteMany({ show: { $in: showIds } });
    await Show.deleteMany({ movie: movie._id });
    await movie.deleteOne();
    res.json({ message: 'Movie, its shows and related bookings deleted.' });
  })
);

export default router;