import mongoose from 'mongoose';

const personSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      maxlength: 120,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^[a-z0-9-]+$/, 'Slug must contain only lowercase letters, numbers, and hyphens'],
      index: true,
    },
    aliases: {
      type: [String],
      default: [],
    },
    photoUrl: {
      type: String,
      trim: true,
      default: '',
    },
    roles: {
      type: [String],
      enum: [
        'Actor',
        'Director',
        'Producer',
        'Screenwriter',
        'Writer',
        'Cinematographer',
        'Music Composer',
        'Music Director',
        'Editor',
        'Interior Designer',
        'Other',
      ],
      default: ['Actor'],
    },
    born: {
      type: String,
      trim: true,
      default: '',
    },
    birthplace: {
      type: String,
      trim: true,
      default: '',
    },
    spouse: {
      type: String,
      trim: true,
      default: '',
    },
    children: {
      type: String,
      trim: true,
      default: '',
    },
    bio: {
      type: String,
      trim: true,
      default: '',
      maxlength: 2000,
    },
  },
  { timestamps: true }
);

// Auto-generate slug from name before validation if not provided
personSchema.pre('validate', async function (next) {
  if (!this.slug && this.name) {
    this.slug = this.name
      .toLowerCase()
      .trim()
      .replace(/\s+/g, '-')
      .replace(/[^\w-]/g, '')
      .replace(/-+/g, '-');

    // Check if slug already exists
    const existing = await mongoose.model('Person').findOne({ slug: this.slug });
    if (existing && String(existing._id) !== String(this._id)) {
      this.slug = `${this.slug}-${Date.now()}`;
    }
  }
  next();
});

export default mongoose.model('Person', personSchema);
