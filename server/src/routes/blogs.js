import { Router } from 'express';
import Blog from '../models/Blog.js';
import { protect, adminOnly } from '../middleware/auth.js';
import { asyncHandler } from '../middleware/error.js';

const router = Router();

// GET /api/blogs/keywords — public: list all unique tags/keywords with counts
// This must come BEFORE /:slug to avoid route collision
router.get(
  '/keywords',
  asyncHandler(async (req, res) => {
    const tags = await Blog.aggregate([
      { $match: { published: true } },
      { $unwind: '$tags' },
      { $group: { _id: { $toLower: '$tags' }, count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $project: { keyword: '$_id', count: 1, _id: 0 } },
    ]);
    res.json({ keywords: tags });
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

// GET /api/blogs — public: list all published blogs with pagination & filters
router.get(
  '/',
  asyncHandler(async (req, res) => {
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(50, Number(req.query.limit) || 10);
    const category = req.query.category ? String(req.query.category).trim() : null;
    const search = req.query.search ? String(req.query.search).trim() : null;
    const tag = req.query.tag ? String(req.query.tag).trim() : null;

    const includeAll = req.query.all === 'true' || req.query.all === '1';
    const filter = includeAll ? {} : { published: true };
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
    const { title, category, author, authorName, excerpt, content, coverImage, tags, featured, published, isPublished, relatedMovies } = req.body;

    if (!title || !content) {
      return res.status(400).json({ message: 'Title and content are required.' });
    }

    const finalExcerpt = (excerpt || '').trim() || String(content).trim().slice(0, 160);
    const finalPublished = published !== undefined ? Boolean(published) : Boolean(isPublished);
    const finalAuthor = author || (authorName ? { name: authorName } : { name: 'CineBook Team' });

    const blog = await Blog.create({
      title,
      category: category || 'Reviews',
      author: finalAuthor,
      excerpt: finalExcerpt,
      content,
      coverImage,
      tags: Array.isArray(tags) ? tags : [],
      featured: Boolean(featured),
      published: finalPublished,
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
    const { title, slug, category, author, authorName, excerpt, content, coverImage, tags, featured, published, isPublished, relatedMovies } = req.body;
    const finalPublished = published !== undefined ? published : isPublished;
    const finalAuthor = author || (authorName ? { name: authorName } : undefined);

    const blog = await Blog.findByIdAndUpdate(
      req.params.id,
      {
        ...(title && { title }),
        ...(slug && { slug }),
        ...(category && { category }),
        ...(finalAuthor && { author: finalAuthor }),
        ...(excerpt && { excerpt }),
        ...(content && { content }),
        ...(coverImage && { coverImage }),
        ...(tags && { tags }),
        ...(featured !== undefined && { featured }),
        ...(finalPublished !== undefined && { published: Boolean(finalPublished) }),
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

// GET /api/blogs/keywords — public: list all unique tags/keywords with counts
router.get(
  '/keywords',
  asyncHandler(async (req, res) => {
    const tags = await Blog.aggregate([
      { $match: { published: true } },
      { $unwind: '$tags' },
      { $group: { _id: { $toLower: '$tags' }, count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $project: { keyword: '$_id', count: 1, _id: 0 } },
    ]);
    res.json({ keywords: tags });
  })
);

export default router;
