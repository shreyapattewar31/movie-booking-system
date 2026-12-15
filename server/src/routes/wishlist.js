import { Router } from 'express';
import Wishlist from '../models/Wishlist.js';
import { formatMovie } from '../models/Movie.js';
import { protect } from '../middleware/auth.js';
import { asyncHandler } from '../middleware/error.js';

const router = Router();

const MOVIE_FIELDS = 'title genre duration language description posterUrl ratings';

const formatWishlistResponse = (wishlist, userId) => {
  const obj = typeof wishlist.toObject === 'function' ? wishlist.toObject() : { ...wishlist };
  const items = (obj.movies || [])
    .filter((entry) => entry.movie)
    .map((entry) => ({
      ...entry,
      movie: formatMovie(entry.movie, userId),
    }));
  return { ...obj, movies: items };
};

// GET /api/wishlist — Get user's wishlist
router.get(
  '/',
  protect,
  asyncHandler(async (req, res) => {
    let wishlist = await Wishlist.findOne({ user: req.user._id }).populate(
      'movies.movie',
      MOVIE_FIELDS
    );

    if (!wishlist) {
      wishlist = await Wishlist.create({ user: req.user._id, movies: [] });
    }

    res.json({ wishlist: formatWishlistResponse(wishlist, req.user._id) });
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

    let wishlist = await Wishlist.findOne({ user: req.user._id });

    if (!wishlist) {
      wishlist = await Wishlist.create({
        user: req.user._id,
        movies: [{ movie: movieId }],
      });
    } else {
      const exists = wishlist.movies.some((item) => String(item.movie) === String(movieId));
      if (!exists) {
        wishlist.movies.push({ movie: movieId });
        await wishlist.save();
      }
    }

    await wishlist.populate('movies.movie', MOVIE_FIELDS);
    res.json({ wishlist: formatWishlistResponse(wishlist, req.user._id) });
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

    const wishlist = await Wishlist.findOne({ user: req.user._id });

    if (!wishlist) {
      return res.status(404).json({ message: 'Wishlist not found.' });
    }

    wishlist.movies = wishlist.movies.filter((item) => String(item.movie) !== String(movieId));
    await wishlist.save();

    await wishlist.populate('movies.movie', MOVIE_FIELDS);
    res.json({ wishlist: formatWishlistResponse(wishlist, req.user._id) });
  })
);

// GET /api/wishlist/check/:movieId — Check if movie is in wishlist
router.get(
  '/check/:movieId',
  protect,
  asyncHandler(async (req, res) => {
    const wishlist = await Wishlist.findOne({ user: req.user._id });

    if (!wishlist) {
      return res.json({ inWishlist: false });
    }

    const inWishlist = wishlist.movies.some((item) => String(item.movie) === String(req.params.movieId));
    res.json({ inWishlist });
  })
);

// POST /api/wishlist/clear — Clear entire wishlist
router.post(
  '/clear',
  protect,
  asyncHandler(async (req, res) => {
    const wishlist = await Wishlist.findOneAndUpdate(
      { user: req.user._id },
      { movies: [] },
      { new: true }
    );

    res.json({ wishlist: wishlist ? formatWishlistResponse(wishlist, req.user._id) : { movies: [] } });
  })
);

export default router;
