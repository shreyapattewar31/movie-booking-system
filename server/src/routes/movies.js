import { Router } from 'express';
import Movie, { formatMovie } from '../models/Movie.js';
import Show, { hasStarted } from '../models/Show.js';
import Booking from '../models/Booking.js';
import Blog from '../models/Blog.js';
import { protect, optionalProtect, adminOnly } from '../middleware/auth.js';
import { asyncHandler } from '../middleware/error.js';
import { parsePagination, buildPaginationMeta } from '../utils/pagination.js';

const router = Router();

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// GET /api/movies — public list with optional search, language, genre, city, date, and pagination
router.get(
  '/',
  asyncHandler(async (req, res) => {
    const { search, language, genre, date, city, keyword } = req.query;
    const filter = {};

    if (search && search.trim()) {
      const rx = new RegExp(escapeRegex(search.trim()), 'i');
      filter.$or = [{ title: rx }, { genre: rx }, { language: rx }, { keywords: rx }];
    }
    if (language && language !== 'All') {
      filter.language = new RegExp(escapeRegex(language.trim()), 'i');
    }
    if (genre && genre !== 'All') {
      filter.genre = new RegExp(escapeRegex(genre.trim()), 'i');
    }
    if (keyword && keyword.trim()) {
      const rx = new RegExp(escapeRegex(keyword.trim()), 'i');
      filter.$and = (filter.$and || []).concat([{ $or: [{ keywords: rx }, { genre: rx }, { language: rx }, { title: rx }] }]);
    }

    const showFilter = {};
    if (date) showFilter.date = date;
    if (city && city !== 'All') showFilter.city = city;

    const upcomingShows = await Show.find(showFilter).select('movie date time city');
    const validShows = upcomingShows.filter((s) => !hasStarted(s));

    const datesByMovie = new Map();
    for (const s of validShows) {
      const id = String(s.movie);
      if (!datesByMovie.has(id)) datesByMovie.set(id, new Set());
      datesByMovie.get(id).add(s.date);
    }

    if (date || (city && city !== 'All')) {
      filter._id = { $in: Array.from(datesByMovie.keys()) };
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

const splitTokens = (value) =>
  String(value || '')
    .split('/')
    .map((t) => t.trim().toLowerCase())
    .filter(Boolean);

// GET /api/movies/recommended — "Because you rated X" picks from the user's
// ratings; falls back to the best-rated movies for anonymous visitors
router.get(
  '/recommended',
  optionalProtect,
  asyncHandler(async (req, res) => {
    const movies = await Movie.find().sort({ createdAt: -1 });
    const withStats = movies.map((m) => formatMovie(m, req.user?._id));

    let liked = null;
    if (req.user) {
      liked = movies
        .map((m) => {
          const entry = m.ratings.find((r) => String(r.user) === String(req.user._id));
          return entry ? { movie: m, score: entry.score } : null;
        })
        .filter((r) => r && r.score >= 7)
        .sort((a, b) => b.score - a.score)[0] || null;
    }

    let candidates;
    if (liked) {
      const likedGenres = splitTokens(liked.movie.genre);
      const likedLanguages = splitTokens(liked.movie.language);
      candidates = withStats
        .filter((m) => String(m._id) !== String(liked.movie._id) && m.userRating == null)
        .filter((m) => {
          const g = splitTokens(m.genre);
          const l = splitTokens(m.language);
          return (
            g.some((t) => likedGenres.includes(t)) || l.some((t) => likedLanguages.includes(t))
          );
        })
        .map((m) => ({ ...m, reason: `Because you rated "${liked.movie.title}"` }));
    } else {
      candidates = withStats.map((m) => ({ ...m, reason: 'Popular right now' }));
    }

    candidates.sort((a, b) => {
      const ar = a.averageRating ?? -1;
      const br = b.averageRating ?? -1;
      return br - ar || (b.ratingCount || 0) - (a.ratingCount || 0);
    });

    res.json({ movies: candidates.slice(0, 6) });
  })
);

// GET /api/movies/keywords — keyword cloud for keyword pages (from movie
// keywords, genres, languages and blog tags)
router.get(
  '/keywords',
  asyncHandler(async (req, res) => {
    const [movies, blogs] = await Promise.all([
      Movie.find().select('title genre language keywords'),
      Blog.find({ published: true }).select('tags'),
    ]);
    const counts = new Map();
    const bump = (raw) => {
      const key = String(raw).trim().toLowerCase();
      if (!key) return;
      counts.set(key, (counts.get(key) || 0) + 1);
    };
    for (const m of movies) {
      (m.keywords || []).forEach(bump);
      String(m.genre || '').split('/').forEach(bump);
      bump(m.language);
    }
    for (const b of blogs) (b.tags || []).forEach(bump);
    const keywords = Array.from(counts.entries())
      .map(([keyword, count]) => ({ keyword, count }))
      .sort((a, b) => b.count - a.count || a.keyword.localeCompare(b.keyword));
    res.json({ keywords });
  })
);

// GET /api/movies/:id — public detail with its shows (and current user's rating if logged in)
router.get(
  '/:id',
  optionalProtect,
  asyncHandler(async (req, res) => {
    const movie = await Movie.findById(req.params.id);
    if (!movie) return res.status(404).json({ message: 'Movie not found.' });
    const shows = await Show.find({ movie: movie._id })
      .populate('theatre', 'city name')
      .sort({ date: 1, time: 1 });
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

// POST /api/movies/:id/interested — Toggle interest in a movie (authenticated)
router.post(
  '/:id/interested',
  protect,
  asyncHandler(async (req, res) => {
    const movie = await Movie.findById(req.params.id);
    if (!movie) return res.status(404).json({ message: 'Movie not found.' });

    const userId = req.user._id;
    const userIndex = movie.interestedUsers.findIndex((id) => String(id) === String(userId));

    if (userIndex > -1) {
      // Remove interest
      movie.interestedUsers.splice(userIndex, 1);
      movie.interestedCount = Math.max(0, movie.interestedCount - 1);
    } else {
      // Add interest
      movie.interestedUsers.push(userId);
      movie.interestedCount = (movie.interestedCount || 0) + 1;
    }

    await movie.save();

    res.json({
      interested: userIndex === -1, // If was not interested before, now they are
      interestedCount: movie.interestedCount,
      movie: formatMovie(movie, userId),
    });
  })
);

// POST /api/movies — admin only
router.post(
  '/',
  protect,
  adminOnly,
  asyncHandler(async (req, res) => {
    const { title, genre, duration, language, description, posterUrl, keywords, cast = [], crew = [] } = req.body;
    const movie = await Movie.create({
      title,
      genre,
      duration,
      language,
      description,
      posterUrl,
      keywords: Array.isArray(keywords) ? keywords : String(keywords ?? '').split(','),
      cast: Array.isArray(cast) ? cast : [],
      crew: Array.isArray(crew) ? crew : [],
    });
    res.status(201).json({ movie: formatMovie(movie) });
  })
);

// PUT /api/movies/:id — admin only
router.put(
  '/:id',
  protect,
  adminOnly,
  asyncHandler(async (req, res) => {
    const { title, genre, duration, language, description, posterUrl, keywords, cast = [], crew = [] } = req.body;
    const movie = await Movie.findByIdAndUpdate(
      req.params.id,
      {
        title,
        genre,
        duration,
        language,
        description,
        posterUrl,
        keywords: Array.isArray(keywords) ? keywords : String(keywords ?? '').split(','),
        cast: Array.isArray(cast) ? cast : [],
        crew: Array.isArray(crew) ? crew : [],
      },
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