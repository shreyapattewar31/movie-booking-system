import { Router } from 'express';
import Theatre from '../models/Theatre.js';
import Show from '../models/Show.js';
import { protect, adminOnly } from '../middleware/auth.js';
import { asyncHandler } from '../middleware/error.js';

const router = Router();

// GET /api/theatres — public: theatres grouped by city
router.get(
  '/',
  asyncHandler(async (req, res) => {
    const theatres = await Theatre.find().sort({ city: 1, name: 1 });
    const cities = Array.from(new Set(theatres.map((t) => t.city))).sort();
    res.json({ theatres, cities });
  })
);

// POST /api/theatres — admin only
router.post(
  '/',
  protect,
  adminOnly,
  asyncHandler(async (req, res) => {
    const { city, name, screens } = req.body;
    const theatre = await Theatre.create({
      city,
      name,
      screens: Array.isArray(screens) && screens.length ? screens : undefined,
    });
    res.status(201).json({ theatre });
  })
);

// PUT /api/theatres/:id — admin only
router.put(
  '/:id',
  protect,
  adminOnly,
  asyncHandler(async (req, res) => {
    const { city, name, screens } = req.body;
    const theatre = await Theatre.findByIdAndUpdate(
      req.params.id,
      {
        ...(city !== undefined ? { city } : {}),
        ...(name !== undefined ? { name } : {}),
        ...(Array.isArray(screens) && screens.length ? { screens } : {}),
      },
      { new: true, runValidators: true }
    );
    if (!theatre) return res.status(404).json({ message: 'Theatre not found.' });
    res.json({ theatre });
  })
);

// DELETE /api/theatres/:id — admin only; blocked while shows are scheduled
router.delete(
  '/:id',
  protect,
  adminOnly,
  asyncHandler(async (req, res) => {
    const theatre = await Theatre.findById(req.params.id);
    if (!theatre) return res.status(404).json({ message: 'Theatre not found.' });
    const shows = await Show.countDocuments({ theatre: theatre._id });
    if (shows > 0) {
      return res.status(400).json({
        message: `Cannot delete: ${shows} show(s) are scheduled at this theatre.`,
      });
    }
    await theatre.deleteOne();
    res.json({ message: 'Theatre deleted.' });
  })
);

export default router;
