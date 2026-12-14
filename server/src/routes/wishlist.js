import { Router } from 'express';
import Wishlist from '../models/Wishlist.js';
import { protect } from '../middleware/auth.js';
import { asyncHandler } from '../middleware/error.js';

const router = Router();

// GET /api/wishlist — Get user's wishlist
router.get(
  '/',
  protect,
  asyncHandler(async (req, res) => {
    let wishlist = await Wishlist.findOne({ user: req.user.id }).populate(
      'movies.movie',
      'title poster rating language'
    );

    if (!wishlist) {
      wishlist = await Wishlist.create({ user: req.user.id, movies: [] });
    }

    res.json({ wishlist });
  })
);

// POST /api/wishlist/add — Add movie to wishlist
router.post(
  '/add',
  protect,
  asyncHandler(async (req, res) => {
    const { movieId } = req.body;

    if (!movieId) {
      return res.status(400).json({ message: 'Movie ID is required.' });
    }

    let wishlist = await Wishlist.findOne({ user: req.user.id });

    if (!wishlist) {
      wishlist = await Wishlist.create({
        user: req.user.id,
        movies: [{ movie: movieId }],
      });
    } else {
      // Check if movie already in wishlist
      const exists = wishlist.movies.some((item) => String(item.movie) === movieId);
      if (!exists) {
        wishlist.movies.push({ movie: movieId });
        await wishlist.save();
      }
    }

    await wishlist.populate('movies.movie', 'title poster rating');
    res.json({ wishlist });
  })
);

// POST /api/wishlist/remove — Remove movie from wishlist
router.post(
  '/remove',
  protect,
  asyncHandler(async (req, res) => {
    const { movieId } = req.body;

    if (!movieId) {
      return res.status(400).json({ message: 'Movie ID is required.' });
    }

    const wishlist = await Wishlist.findOne({ user: req.user.id });

    if (!wishlist) {
      return res.status(404).json({ message: 'Wishlist not found.' });
    }

    wishlist.movies = wishlist.movies.filter((item) => String(item.movie) !== movieId);
    await wishlist.save();

    await wishlist.populate('movies.movie', 'title poster rating');
    res.json({ wishlist });
  })
);

// GET /api/wishlist/check/:movieId — Check if movie is in wishlist
router.get(
  '/check/:movieId',
  protect,
  asyncHandler(async (req, res) => {
    const wishlist = await Wishlist.findOne({ user: req.user.id });

    if (!wishlist) {
      return res.json({ inWishlist: false });
    }

    const inWishlist = wishlist.movies.some((item) => String(item.movie) === req.params.movieId);
    res.json({ inWishlist });
  })
);

// POST /api/wishlist/clear — Clear entire wishlist
router.post(
  '/clear',
  protect,
  asyncHandler(async (req, res) => {
    const wishlist = await Wishlist.findOneAndUpdate(
      { user: req.user.id },
      { movies: [] },
      { new: true }
    );

    res.json({ wishlist });
  })
);

export default router;
