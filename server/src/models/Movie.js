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
  },
  { timestamps: true }
);

export default mongoose.model('Movie', movieSchema);