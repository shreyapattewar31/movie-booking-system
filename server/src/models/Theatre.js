import mongoose from 'mongoose';

const theatreSchema = new mongoose.Schema(
  {
    city: {
      type: String,
      required: [true, 'City is required'],
      trim: true,
      maxlength: 60,
    },
    name: {
      type: String,
      required: [true, 'Theatre name is required'],
      trim: true,
      maxlength: 120,
    },
    screens: {
      type: [String],
      default: ['Screen 1', 'Screen 2', 'Screen 3'],
    },
  },
  { timestamps: true }
);

theatreSchema.index({ city: 1, name: 1 }, { unique: true });

export default mongoose.model('Theatre', theatreSchema);
