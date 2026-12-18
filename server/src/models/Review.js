import mongoose from 'mongoose';

const reviewSchema = new mongoose.Schema(
  {
    movie: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Movie',
      required: [true, 'Movie is required'],
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User is required'],
    },
    rating: {
      type: Number,
      required: [true, 'Rating is required'],
      min: [1, 'Rating must be at least 1'],
      max: [10, 'Rating must not exceed 10'],
    },
    title: {
      type: String,
      trim: true,
      maxlength: 100,
    },
    comment: {
      type: String,
      trim: true,
      maxlength: 1000,
    },
    hashtags: {
      type: [String],
      default: [],
    },
    helpful: {
      type: Number,
      default: 0,
    },
    unhelpful: {
      type: Number,
      default: 0,
    },
    verified: {
      type: Boolean,
      default: false, // true if user has actually watched the movie
    },
    spoilerAlert: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

// Index for quick queries
reviewSchema.index({ movie: 1, user: 1 }, { unique: true }); // One review per user per movie
reviewSchema.index({ movie: 1, rating: 1 });
reviewSchema.index({ createdAt: -1 });
reviewSchema.index({ helpful: -1 }); // For sorting by helpfulness

export default mongoose.model('Review', reviewSchema);
