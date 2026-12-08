import { Router } from 'express';
import Movie from '../models/Movie.js';
import Show from '../models/Show.js';
import Booking from '../models/Booking.js';
import { protect, adminOnly } from '../middleware/auth.js';
import { asyncHandler } from '../middleware/error.js';

const router = Router();

// GET /api/movies — public list
router.get(
  '/',
  asyncHandler(async (req, res) => {
    const movies = await Movie.find().sort({ createdAt: -1 });
    res.json({ movies });
  })
);

// GET /api/movies/:id — public detail with its shows
router.get(
  '/:id',
  asyncHandler(async (req, res) => {
    const movie = await Movie.findById(req.params.id);
    if (!movie) return res.status(404).json({ message: 'Movie not found.' });
    const shows = await Show.find({ movie: movie._id }).sort({ date: 1, time: 1 });
    res.json({ movie, shows });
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
    res.status(201).json({ movie });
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
    res.json({ movie });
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