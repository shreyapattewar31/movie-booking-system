import { Router } from 'express';
import Blog from '../models/Blog.js';
import { protect, adminOnly } from '../middleware/auth.js';
import { asyncHandler } from '../middleware/error.js';

const router = Router();

// GET /api/blogs — public: list all published blogs with pagination & filters
router.get(
  '/',
  asyncHandler(async (req, res) => {
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(50, Number(req.query.limit) || 10);
    const category = req.query.category ? String(req.query.category).trim() : null;
    const search = req.query.search ? String(req.query.search).trim() : null;
    const tag = req.query.tag ? String(req.query.tag).trim() : null;

    const filter = { published: true };
    if (category) filter.category = category;
    if (tag) filter.tags = { $in: [new RegExp(tag, 'i')] };
    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: 'i' } },
        { excerpt: { $regex: search, $options: 'i' } },
        { tags: { $in: [new RegExp(search, 'i')] } },
      ];
    }

    const [blogs, total] = await Promise.all([
      Blog.find(filter)
        .sort({ featured: -1, createdAt: -1 })
        .limit(limit)
        .skip((page - 1) * limit)
        .select('-content'), // Exclude full content in list
      Blog.countDocuments(filter),
    ]);

    res.json({
      blogs,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    });
  })
);

// GET /api/blogs/:slug — public: get single blog by slug
router.get(
  '/:slug',
  asyncHandler(async (req, res) => {
    const blog = await Blog.findOne({ slug: req.params.slug, published: true })
      .populate('relatedMovies', 'title posterUrl genre language ratings');

    if (!blog) {
      return res.status(404).json({ message: 'Blog not found.' });
    }

    // Increment view count
    blog.viewCount = (blog.viewCount || 0) + 1;
    await blog.save();

    res.json({ blog });
  })
);

// POST /api/blogs — admin: create new blog
router.post(
  '/',
  protect,
  adminOnly,
  asyncHandler(async (req, res) => {
    const { title, category, author, excerpt, content, coverImage, tags, featured, published, relatedMovies } = req.body;

    if (!title || !excerpt || !content) {
      return res.status(400).json({ message: 'Title, excerpt, and content are required.' });
    }

    const blog = await Blog.create({
      title,
      category: category || 'Reviews',
      author: author || { name: 'CineBook Team' },
      excerpt,
      content,
      coverImage,
      tags: Array.isArray(tags) ? tags : [],
      featured: Boolean(featured),
      published: Boolean(published),
      relatedMovies: Array.isArray(relatedMovies) ? relatedMovies : [],
    });

    res.status(201).json({ blog });
  })
);

// PUT /api/blogs/:id — admin: update blog
router.put(
  '/:id',
  protect,
  adminOnly,
  asyncHandler(async (req, res) => {
    const { title, slug, category, author, excerpt, content, coverImage, tags, featured, published, relatedMovies } = req.body;

    const blog = await Blog.findByIdAndUpdate(
      req.params.id,
      {
        ...(title && { title }),
        ...(slug && { slug }),
        ...(category && { category }),
        ...(author && { author }),
        ...(excerpt && { excerpt }),
        ...(content && { content }),
        ...(coverImage && { coverImage }),
        ...(tags && { tags }),
        ...(featured !== undefined && { featured }),
        ...(published !== undefined && { published }),
        ...(relatedMovies && { relatedMovies }),
      },
      { new: true, runValidators: true }
    );

    if (!blog) {
      return res.status(404).json({ message: 'Blog not found.' });
    }

    res.json({ blog });
  })
);

// DELETE /api/blogs/:id — admin: delete blog
router.delete(
  '/:id',
  protect,
  adminOnly,
  asyncHandler(async (req, res) => {
    const blog = await Blog.findByIdAndDelete(req.params.id);

    if (!blog) {
      return res.status(404).json({ message: 'Blog not found.' });
    }

    res.json({ message: 'Blog deleted.' });
  })
);

// GET /api/blogs/search/categories — public: list all categories
router.get(
  '/search/categories',
  asyncHandler(async (req, res) => {
    const categories = await Blog.distinct('category', { published: true });
    res.json({ categories });
  })
);

export default router;
