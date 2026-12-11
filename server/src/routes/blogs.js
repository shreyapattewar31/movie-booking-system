import { Router } from 'express';
import Blog from '../models/Blog.js';
import { protect, adminOnly, optionalProtect } from '../middleware/auth.js';
import { asyncHandler } from '../middleware/error.js';
import { parsePagination, buildPaginationMeta } from '../utils/pagination.js';

const router = Router();

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// GET /api/blogs — public list of published posts (?tag=keyword&q=search&all=1 for admins)
router.get(
  '/',
  optionalProtect,
  asyncHandler(async (req, res) => {
    const { tag, q, all } = req.query;
    const isAdmin = req.user?.role === 'admin';
    const filter = all === 'true' && isAdmin ? {} : { isPublished: true };
    if (tag && String(tag).trim()) filter.tags = String(tag).trim().toLowerCase();
    if (q && String(q).trim()) {
      const rx = new RegExp(escapeRegex(String(q).trim()), 'i');
      filter.$or = [{ title: rx }, { excerpt: rx }, { tags: rx }];
    }
    const paging = parsePagination(req.query, 9);
    const [total, blogs] = await Promise.all([
      Blog.countDocuments(filter),
      paging
        ? Blog.find(filter).sort({ publishedAt: -1 }).skip(paging.skip).limit(paging.limit)
        : Blog.find(filter).sort({ publishedAt: -1 }),
    ]);
    res.json({
      blogs: blogs.map((b) => ({
        id: b._id,
        title: b.title,
        slug: b.slug,
        excerpt: b.excerpt,
        coverImage: b.coverImage,
        tags: b.tags,
        authorName: b.authorName,
        isPublished: b.isPublished,
        publishedAt: b.publishedAt,
      })),
      pagination: paging
        ? buildPaginationMeta(paging.page, paging.limit, total)
        : buildPaginationMeta(1, Math.max(1, blogs.length), blogs.length),
    });
  })
);

// GET /api/blogs/:slug — public single post (drafts visible only to admins)
router.get(
  '/:slug',
  asyncHandler(async (req, res) => {
    const blog = await Blog.findOne({ slug: String(req.params.slug).toLowerCase() });
    if (!blog) return res.status(404).json({ message: 'Blog post not found.' });
    res.json({ blog });
  })
);

// Admin write routes
router.post(
  '/',
  protect,
  adminOnly,
  asyncHandler(async (req, res) => {
    const { title, excerpt, content, coverImage, tags, authorName, isPublished } = req.body;
    if (!title || !content) return res.status(400).json({ message: 'Title and content are required.' });
    const blog = await Blog.create({
      title,
      excerpt,
      content,
      coverImage,
      tags: Array.isArray(tags) ? tags : String(tags ?? '').split(','),
      authorName,
      isPublished: isPublished !== false,
    });
    res.status(201).json({ blog });
  })
);

router.put(
  '/:id',
  protect,
  adminOnly,
  asyncHandler(async (req, res) => {
    const { title, excerpt, content, coverImage, tags, authorName, isPublished, slug } = req.body;
    const blog = await Blog.findById(req.params.id);
    if (!blog) return res.status(404).json({ message: 'Blog post not found.' });
    if (title !== undefined) blog.title = title;
    if (slug !== undefined) blog.slug = slug;
    if (excerpt !== undefined) blog.excerpt = excerpt;
    if (content !== undefined) blog.content = content;
    if (coverImage !== undefined) blog.coverImage = coverImage;
    if (tags !== undefined) blog.tags = Array.isArray(tags) ? tags : String(tags).split(',');
    if (authorName !== undefined) blog.authorName = authorName;
    if (isPublished !== undefined) blog.isPublished = Boolean(isPublished);
    await blog.save();
    res.json({ blog });
  })
);

router.delete(
  '/:id',
  protect,
  adminOnly,
  asyncHandler(async (req, res) => {
    const blog = await Blog.findById(req.params.id);
    if (!blog) return res.status(404).json({ message: 'Blog post not found.' });
    await blog.deleteOne();
    res.json({ message: 'Blog deleted.' });
  })
);

export default router;
