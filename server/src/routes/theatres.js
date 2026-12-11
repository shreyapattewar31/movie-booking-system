import { Router } from 'express';
import Theatre from '../models/Theatre.js';
import Show from '../models/Show.js';
import { protect, adminOnly } from '../middleware/auth.js';
import { asyncHandler } from '../middleware/error.js';
import { STATE_NAMES, isValidPincode } from '../data/indiaLocations.js';

const router = Router();

const toRad = (deg) => (deg * Math.PI) / 180;

// Great-circle (haversine) distance in km between two geo-tagged points.
export const distanceKm = (lat1, lng1, lat2, lng2) => {
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
};

const withGeo = (theatre) => ({
  ...theatre.toObject(),
  hasLocation: theatre.lat != null && theatre.lng != null,
});

// GET /api/theatres — public: theatres grouped by city
router.get(
  '/',
  asyncHandler(async (req, res) => {
    const theatres = await Theatre.find().sort({ city: 1, name: 1 });
    const cities = Array.from(new Set(theatres.map((t) => t.city))).sort();
    const states = Array.from(new Set(theatres.map((t) => t.state).filter(Boolean))).sort();
    res.json({ theatres: theatres.map(withGeo), cities, states });
  })
);

// GET /api/theatres/nearby?lat=&lng=&maxKm= — geo-tagged theatres sorted by distance
router.get(
  '/nearby',
  asyncHandler(async (req, res) => {
    const lat = Number(req.query.lat);
    const lng = Number(req.query.lng);
    const maxKm = Number(req.query.maxKm) || 50;
    if (!Number.isFinite(lat) || !Number.isFinite(lng) || lat < -90 || lat > 90 || lng < -180 || lng > 180) {
      return res.status(400).json({ message: 'Valid lat and lng query parameters are required.' });
    }
    const theatres = await Theatre.find({ lat: { $ne: null }, lng: { $ne: null } });
    const nearby = theatres
      .map((t) => ({ theatre: withGeo(t), distanceKm: distanceKm(lat, lng, t.lat, t.lng) }))
      .filter((entry) => entry.distanceKm <= maxKm)
      .sort((a, b) => a.distanceKm - b.distanceKm)
      .map((entry) => ({
        ...entry.theatre,
        distanceKm: Math.round(entry.distanceKm * 10) / 10,
      }));
    res.json({ theatres: nearby, maxKm });
  })
);

const pickLocationFields = (body) => {
  const fields = {};
  if (body.city !== undefined) fields.city = String(body.city).trim();
  if (body.state !== undefined) {
    const state = String(body.state).trim();
    if (state && !STATE_NAMES.includes(state)) return { error: 'Please choose a state from the list.' };
    fields.state = state;
  }
  if (body.name !== undefined) fields.name = String(body.name).trim();
  if (body.address !== undefined) fields.address = String(body.address).trim();
  if (body.pincode !== undefined) {
    const pincode = String(body.pincode).trim();
    if (pincode && !isValidPincode(pincode)) return { error: 'PIN code must be 6 digits.' };
    fields.pincode = pincode;
  }
  if (body.lat !== undefined) {
    const lat = body.lat === null || body.lat === '' ? null : Number(body.lat);
    if (lat !== null && (!Number.isFinite(lat) || lat < -90 || lat > 90)) return { error: 'Latitude must be between -90 and 90.' };
    fields.lat = lat;
  }
  if (body.lng !== undefined) {
    const lng = body.lng === null || body.lng === '' ? null : Number(body.lng);
    if (lng !== null && (!Number.isFinite(lng) || lng < -180 || lng > 180)) return { error: 'Longitude must be between -180 and 180.' };
    fields.lng = lng;
  }
  return { fields };
};

// POST /api/theatres — admin only
router.post(
  '/',
  protect,
  adminOnly,
  asyncHandler(async (req, res) => {
    const { fields, error } = pickLocationFields(req.body);
    if (error) return res.status(400).json({ message: error });
    const { city, name, screens } = req.body;
    if (!city || !name) return res.status(400).json({ message: 'City and theatre name are required.' });
    const theatre = await Theatre.create({
      ...fields,
      city,
      name,
      screens: Array.isArray(screens) && screens.length ? screens : undefined,
    });
    res.status(201).json({ theatre: withGeo(theatre) });
  })
);

// PUT /api/theatres/:id — admin only
router.put(
  '/:id',
  protect,
  adminOnly,
  asyncHandler(async (req, res) => {
    const { fields, error } = pickLocationFields(req.body);
    if (error) return res.status(400).json({ message: error });
    const { screens } = req.body;
    const theatre = await Theatre.findByIdAndUpdate(
      req.params.id,
      {
        ...fields,
        ...(Array.isArray(screens) && screens.length ? { screens } : {}),
      },
      { new: true, runValidators: true }
    );
    if (!theatre) return res.status(404).json({ message: 'Theatre not found.' });
    res.json({ theatre: withGeo(theatre) });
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
