import { Router } from 'express';
import Review from '../models/Review.js';
import Booking from '../models/Booking.js';
import mongoose from 'mongoose';
import { protect } from '../middleware/auth.js';
import { asyncHandler } from '../middleware/error.js';

const router = Router();

// GET /api/reviews/movie/:movieId/trending-hashtags — Get trending hashtags for a movie
router.get(
  '/movie/:movieId/trending-hashtags',
  asyncHandler(async (req, res) => {
    const reviews = await Review.find({ movie: req.params.movieId }).select('hashtags');
    
    const hashtagCounts = new Map();
    for (const review of reviews) {
      for (const tag of (review.hashtags || [])) {
        const cleanTag = String(tag).trim().toLowerCase();
        if (cleanTag) {
          hashtagCounts.set(cleanTag, (hashtagCounts.get(cleanTag) || 0) + 1);
        }
      }
    }

    const trendingHashtags = Array.from(hashtagCounts.entries())
      .map(([hashtag, count]) => ({ hashtag, count }))
      .sort((a, b) => b.count - a.count || a.hashtag.localeCompare(b.hashtag))
      .slice(0, 10); // Top 10

    res.json({ trendingHashtags });
  })
);

// GET /api/reviews/:movieId — Get all reviews for a movie (with pagination)
router.get(
  '/:movieId',
  asyncHandler(async (req, res) => {
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(50, Number(req.query.limit) || 10);
    const sortBy = req.query.sortBy || 'recent'; // recent, helpful, rating-high, rating-low

    let sortOption = { createdAt: -1 };
    if (sortBy === 'helpful') sortOption = { helpful: -1 };
    else if (sortBy === 'rating-high') sortOption = { rating: -1 };
    else if (sortBy === 'rating-low') sortOption = { rating: 1 };

    const [reviews, total, avgRating] = await Promise.all([
      Review.find({ movie: req.params.movieId })
        .populate('user', 'name')
        .sort(sortOption)
        .limit(limit)
        .skip((page - 1) * limit),
      Review.countDocuments({ movie: req.params.movieId }),
      Review.aggregate([
        { $match: { movie: new mongoose.Types.ObjectId(req.params.movieId) } },
        { $group: { _id: null, avg: { $avg: '$rating' }, count: { $sum: 1 } } },
      ]),
    ]);

    res.json({
      reviews,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
      averageRating: avgRating[0]?.avg || 0,
      totalReviews: avgRating[0]?.count || 0,
    });
  })
);

// POST /api/reviews — Create or update a review (protected)
router.post(
  '/',
  protect,
  asyncHandler(async (req, res) => {
    const { movieId, rating, title, comment, hashtags, spoilerAlert } = req.body;

    if (!movieId || !rating) {
      return res.status(400).json({ message: 'Movie ID and rating are required.' });
    }

    if (rating < 1 || rating > 10) {
      return res.status(400).json({ message: 'Rating must be between 1 and 10.' });
    }

    // Check if user has watched the movie (verified booking)
    const booking = await Booking.findOne({
      user: req.user.id,
      show: { $exists: true }, // Has a show reference
    });
    const verified = !!booking;

    // Create or update review
    let review = await Review.findOneAndUpdate(
      { movie: movieId, user: req.user.id },
      {
        movie: movieId,
        user: req.user.id,
        rating,
        title,
        comment,
        hashtags: Array.isArray(hashtags) ? hashtags.filter(h => h && String(h).trim()) : [],
        spoilerAlert: Boolean(spoilerAlert),
        verified,
      },
      { new: true, upsert: true, runValidators: true }
    ).populate('user', 'name');

    res.status(201).json({ review });
  })
);

// GET /api/reviews/:movieId/:userId — Get user's review for a movie
router.get(
  '/:movieId/:userId',
  asyncHandler(async (req, res) => {
    const review = await Review.findOne({
      movie: req.params.movieId,
      user: req.params.userId,
    }).populate('user', 'name');

    if (!review) {
      return res.status(404).json({ message: 'Review not found.' });
    }

    res.json({ review });
  })
);

// PUT /api/reviews/:id — Update a review (protected, only by author)
router.put(
  '/:id',
  protect,
  asyncHandler(async (req, res) => {
    const review = await Review.findById(req.params.id);

    if (!review) {
      return res.status(404).json({ message: 'Review not found.' });
    }

    if (String(review.user) !== String(req.user.id)) {
      return res.status(403).json({ message: 'You can only edit your own reviews.' });
    }

    const { rating, title, comment, spoilerAlert } = req.body;

    if (rating && (rating < 1 || rating > 10)) {
      return res.status(400).json({ message: 'Rating must be between 1 and 10.' });
    }

    Object.assign(review, {
      ...(rating && { rating }),
      ...(title !== undefined && { title }),
      ...(comment !== undefined && { comment }),
      ...(spoilerAlert !== undefined && { spoilerAlert }),
    });

    await review.save();
    await review.populate('user', 'name');

    res.json({ review });
  })
);

// DELETE /api/reviews/:id — Delete a review (protected, only by author)
router.delete(
  '/:id',
  protect,
  asyncHandler(async (req, res) => {
    const review = await Review.findById(req.params.id);

    if (!review) {
      return res.status(404).json({ message: 'Review not found.' });
    }

    if (String(review.user) !== String(req.user.id)) {
      return res.status(403).json({ message: 'You can only delete your own reviews.' });
    }

    await review.deleteOne();
    res.json({ message: 'Review deleted.' });
  })
);

// POST /api/reviews/:id/helpful — Mark review as helpful (protected)
router.post(
  '/:id/helpful',
  protect,
  asyncHandler(async (req, res) => {
    const review = await Review.findByIdAndUpdate(
      req.params.id,
      { $inc: { helpful: 1 } },
      { new: true }
    );

    if (!review) {
      return res.status(404).json({ message: 'Review not found.' });
    }

    res.json({ review });
  })
);

// POST /api/reviews/:id/unhelpful — Mark review as unhelpful (protected)
router.post(
  '/:id/unhelpful',
  protect,
  asyncHandler(async (req, res) => {
    const review = await Review.findByIdAndUpdate(
      req.params.id,
      { $inc: { unhelpful: 1 } },
      { new: true }
    );

    if (!review) {
      return res.status(404).json({ message: 'Review not found.' });
    }

    res.json({ review });
  })
);

export default router;
