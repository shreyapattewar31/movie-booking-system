import { Router } from 'express';
import User from '../models/User.js';
import Booking from '../models/Booking.js';
import Movie from '../models/Movie.js';
import { protect, adminOnly } from '../middleware/auth.js';
import { asyncHandler } from '../middleware/error.js';
import { parsePagination, buildPaginationMeta } from '../utils/pagination.js';
import { isValidPincode, citiesForState, STATE_NAMES, normalizeMobile, isValidMobile } from '../data/indiaLocations.js';

const router = Router();

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// PATCH /api/users/me — update own profile (name, mobile, state, city, pincode)
router.patch(
  '/me',
  protect,
  asyncHandler(async (req, res) => {
    const updates = {};
    if (req.body.name !== undefined) {
      const name = String(req.body.name).trim();
      if (!name || name.length > 60) return res.status(400).json({ message: 'Name must be 1-60 characters.' });
      updates.name = name;
    }
    if (req.body.mobile !== undefined && String(req.body.mobile).trim()) {
      const mobile = normalizeMobile(req.body.mobile);
      if (!isValidMobile(mobile)) return res.status(400).json({ message: 'Please provide a valid 10-digit Indian mobile number.' });
      const clash = await User.findOne({ mobile, _id: { $ne: req.user._id } });
      if (clash) return res.status(409).json({ message: 'This mobile number is already linked to another account.' });
      updates.mobile = mobile;
    }
    if (req.body.state !== undefined) {
      const state = String(req.body.state).trim();
      if (state && !STATE_NAMES.includes(state)) return res.status(400).json({ message: 'Please choose a state from the list.' });
      updates.state = state;
    }
    if (req.body.city !== undefined) {
      const city = String(req.body.city).trim();
      const state = updates.state ?? req.user.state;
      if (city && state && citiesForState(state).length && !citiesForState(state).includes(city)) {
        return res.status(400).json({ message: 'Please choose a city from the list for the selected state.' });
      }
      updates.city = city;
    }
    if (req.body.pincode !== undefined) {
      const pincode = String(req.body.pincode).trim();
      if (pincode && !isValidPincode(pincode)) return res.status(400).json({ message: 'PIN code must be 6 digits.' });
      updates.pincode = pincode;
    }
    const user = await User.findByIdAndUpdate(req.user._id, updates, { new: true, runValidators: true });
    res.json({
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        mobile: user.mobile || null,
        state: user.state || '',
        city: user.city || '',
        pincode: user.pincode || '',
        role: user.role,
      },
    });
  })
);

// GET /api/users/profile/:id — public profile (name, city, member stats only)
router.get(
  '/profile/:id',
  asyncHandler(async (req, res) => {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found.' });
    const [bookingsCount, ratingsCount] = await Promise.all([
      Booking.countDocuments({ user: user._id, status: 'confirmed' }),
      Movie.countDocuments({ 'ratings.user': user._id }),
    ]);
    res.json({
      profile: {
        id: user._id,
        name: user.name,
        city: user.city || '',
        state: user.state || '',
        memberSince: user.createdAt,
        confirmedBookings: bookingsCount,
        ratingsGiven: ratingsCount,
      },
    });
  })
);

router.use(protect, adminOnly);

// GET /api/users — all accounts with registration/login info and booking stats (optional search & pagination)
router.get(
  '/',
  asyncHandler(async (req, res) => {
    const { search } = req.query;
    const filter = {};
    if (search && search.trim()) {
      const rx = new RegExp(escapeRegex(search.trim()), 'i');
      filter.$or = [{ name: rx }, { email: rx }, { mobile: rx }];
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
        mobile: u.mobile || null,
        city: u.city || '',
        state: u.state || '',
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