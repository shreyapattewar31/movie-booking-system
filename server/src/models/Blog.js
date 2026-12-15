import mongoose from 'mongoose';

const blogSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Blog title is required'],
      trim: true,
      maxlength: 200,
      unique: true,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^[a-z0-9-]+$/, 'Slug must contain only lowercase letters, numbers, and hyphens'],
    },
    category: {
      type: String,
      enum: ['Reviews', 'Upcoming', 'Box Office', 'Guides'],
      default: 'Reviews',
    },
    author: {
      name: { type: String, required: true, default: 'CineBook Team' },
      email: { type: String },
    },
    excerpt: {
      type: String,
      required: [true, 'Excerpt is required'],
      maxlength: 300,
    },
    content: {
      type: String,
      required: [true, 'Blog content is required'],
    },
    coverImage: {
      url: { type: String },
      alt: { type: String },
    },
    tags: {
      type: [String],
      default: [],
    },
    featured: {
      type: Boolean,
      default: false,
    },
    published: {
      type: Boolean,
      default: false,
    },
    readingTime: {
      type: Number, // in minutes
    },
    viewCount: {
      type: Number,
      default: 0,
    },
    relatedMovies: {
      type: [mongoose.Schema.Types.ObjectId],
      ref: 'Movie',
      default: [],
    },
  },
  { timestamps: true }
);

// Auto-generate reading time (rough estimate: 200 words per minute)
blogSchema.pre('save', function (next) {
  if (this.isModified('content')) {
    const wordCount = this.content.split(/\s+/).length;
    this.readingTime = Math.ceil(wordCount / 200);
  }
  next();
});

// Auto-generate slug from title before validation if not provided
blogSchema.pre('validate', async function (next) {
  if (this.isModified('title') && !this.slug) {
    let slug = this.title
      .toLowerCase()
      .trim()
      .replace(/[^\w\s-]/g, '')
      .replace(/[\s_]+/g, '-')
      .replace(/^-+|-+$/g, '');

    let counter = 0;
    const baseSlug = slug || 'post';
    slug = baseSlug;
    while (await mongoose.model('Blog').findOne({ slug, _id: { $ne: this._id } })) {
      counter++;
      slug = `${baseSlug}-${counter}`;
    }
    this.slug = slug;
  }
  next();
});

// Index for fast queries
blogSchema.index({ category: 1, published: 1 });
blogSchema.index({ tags: 1 });
blogSchema.index({ createdAt: -1 });

export default mongoose.model('Blog', blogSchema);
