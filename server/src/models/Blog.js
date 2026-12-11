import mongoose from 'mongoose';

const slugify = (value) =>
  String(value)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/[\s_]+/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 80);

const blogSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      maxlength: 140,
    },
    slug: {
      type: String,
      unique: true,
      lowercase: true,
      trim: true,
    },
    excerpt: {
      type: String,
      trim: true,
      default: '',
      maxlength: 300,
    },
    content: {
      type: String,
      required: [true, 'Content is required'],
      trim: true,
      maxlength: 20000,
    },
    coverImage: {
      type: String,
      trim: true,
      default: '',
    },
    tags: {
      type: [String],
      default: [],
    },
    authorName: {
      type: String,
      trim: true,
      default: 'Movie Booking Team',
      maxlength: 60,
    },
    isPublished: {
      type: Boolean,
      default: true,
    },
    publishedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

blogSchema.pre('validate', function (next) {
  if (this.title && !this.slug) this.slug = slugify(this.title);
  if (Array.isArray(this.tags)) {
    this.tags = this.tags.map((t) => String(t).trim().toLowerCase()).filter(Boolean).slice(0, 12);
  }
  next();
});

export const formatBlog = (blogDoc) => {
  const obj = typeof blogDoc.toObject === 'function' ? blogDoc.toObject() : { ...blogDoc };
  return obj;
};

export default mongoose.model('Blog', blogSchema);
