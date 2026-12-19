import mongoose from 'mongoose';

const movieSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      maxlength: 120,
    },
    genre: {
      type: String,
      required: [true, 'Genre is required'],
      trim: true,
      maxlength: 60,
    },
    duration: {
      type: Number,
      required: [true, 'Duration (minutes) is required'],
      min: [1, 'Duration must be at least 1 minute'],
      max: [600, 'Duration seems too long'],
    },
    language: {
      type: String,
      required: [true, 'Language is required'],
      trim: true,
      maxlength: 40,
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true,
      maxlength: 2000,
    },
    posterUrl: {
      type: String,
      trim: true,
      default: '',
    },
    keywords: {
      type: [String],
      default: [],
    },
    ratings: [
      {
        user: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'User',
          required: true,
        },
        score: {
          type: Number,
          required: true,
          min: 1,
          max: 10,
        },
        updatedAt: {
          type: Date,
          default: Date.now,
        },
      },
    ],
    interestedUsers: {
      type: [mongoose.Schema.Types.ObjectId],
      ref: 'User',
      default: [],
    },
    interestedCount: {
      type: Number,
      default: 0,
    },
    cast: [
      {
        personId: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'Person',
        },
        name: String,
        slug: String,
        role: String,
        characterOrCredit: String,
        photoUrl: String,
      },
    ],
    crew: [
      {
        personId: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'Person',
        },
        name: String,
        slug: String,
        roles: [String],
        photoUrl: String,
      },
    ],
  },
  { timestamps: true }
);

export const formatMovie = (movieDoc, userId = null) => {
  const obj = typeof movieDoc.toObject === 'function' ? movieDoc.toObject() : { ...movieDoc };
  const ratings = Array.isArray(obj.ratings) ? obj.ratings : [];
  const ratingCount = ratings.length;
  const averageRating = ratingCount
    ? Math.round((ratings.reduce((sum, r) => sum + r.score, 0) / ratingCount) * 10) / 10
    : null;
  const userEntry = userId
    ? ratings.find((r) => String(r.user) === String(userId))
    : null;
  const userInterested = userId
    ? (obj.interestedUsers || []).some((id) => String(id) === String(userId))
    : false;

  delete obj.ratings;
  delete obj.interestedUsers;
  return {
    ...obj,
    averageRating,
    ratingCount,
    userRating: userEntry ? userEntry.score : null,
    interestedCount: obj.interestedCount || 0,
    userInterested,
  };
};

export default mongoose.model('Movie', movieSchema);