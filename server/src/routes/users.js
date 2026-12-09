import { Router } from 'express';
import User from '../models/User.js';
import Booking from '../models/Booking.js';
import { protect, adminOnly } from '../middleware/auth.js';
import { asyncHandler } from '../middleware/error.js';
import { parsePagination, buildPaginationMeta } from '../utils/pagination.js';

const router = Router();

router.use(protect, adminOnly);

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// GET /api/users — all accounts with registration/login info and booking stats (optional search & pagination)
router.get(
  '/',
  asyncHandler(async (req, res) => {
    const { search } = req.query;
    const filter = {};
    if (search && search.trim()) {
      const rx = new RegExp(escapeRegex(search.trim()), 'i');
      filter.$or = [{ name: rx }, { email: rx }];
    }

    const paging = parsePagination(req.query, 10);
    const [total, users, stats] = await Promise.all([
      User.countDocuments(filter),
      paging
        ? User.find(filter).sort({ createdAt: -1 }).skip(paging.skip).limit(paging.limit)
        : User.find(filter).sort({ createdAt: -1 }),
      Booking.aggregate([
        {
          $group: {
            _id: '$user',
            bookings: { $sum: 1 },
            confirmed: { $sum: { $cond: [{ $eq: ['$status', 'confirmed'] }, 1, 0] } },
            spent: {
              $sum: { $cond: [{ $eq: ['$status', 'confirmed'] }, '$totalAmount', 0] },
            },
          },
        },
      ]),
    ]);

    const byId = new Map(stats.map((s) => [String(s._id), s]));
    const formatted = users.map((u) => {
      const s = byId.get(String(u._id));
      return {
        id: u._id,
        name: u.name,
        email: u.email,
        role: u.role,
        createdAt: u.createdAt,
        lastLoginAt: u.lastLoginAt,
        bookings: s?.bookings || 0,
        confirmedBookings: s?.confirmed || 0,
        totalSpent: s?.spent || 0,
      };
    });

    res.json({
      users: formatted,
      pagination: paging
        ? buildPaginationMeta(paging.page, paging.limit, total)
        : buildPaginationMeta(1, Math.max(1, formatted.length), formatted.length),
    });
  })
);

// GET /api/users/:id/bookings — full booking history of one user
router.get(
  '/:id/bookings',
  asyncHandler(async (req, res) => {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found.' });
    const bookings = await Booking.find({ user: user._id })
      .sort({ createdAt: -1 })
      .populate({ path: 'show', populate: { path: 'movie', select: 'title' } });
    res.json({
      user: { id: user._id, name: user.name, email: user.email, role: user.role },
      bookings,
    });
  })
);

export default router;