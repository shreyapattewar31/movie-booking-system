import { Router } from 'express';
import Theatre from '../models/Theatre.js';
import Show from '../models/Show.js';
import { protect, adminOnly } from '../middleware/auth.js';
import { asyncHandler } from '../middleware/error.js';
import { STATE_NAMES, isValidPincode } from '../data/indiaLocations.js';
import { findNearbyTheatres, isValidCoordinates, findTheatresByCity, findTheatresByState } from '../utils/geolocation.js';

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

// GET /api/theatres/nearby — find theatres near user location (geotag)
// Query params: lat, lng, radius (optional, default 15km)
// Falls back to city/state if geolocation fails
router.get(
  '/nearby',
  asyncHandler(async (req, res) => {
    const { lat, lng, radius = 15, city, state } = req.query;

    // Try geolocation-based search first
    if (lat && lng) {
      const latNum = parseFloat(lat);
      const lngNum = parseFloat(lng);
      
      if (isValidCoordinates(latNum, lngNum)) {
        const radiusNum = parseFloat(radius) || 15;
        const theatres = await Theatre.find({
          lat: { $ne: null },
          lng: { $ne: null },
        }).sort({ city: 1, name: 1 });

        const nearby = findNearbyTheatres(theatres, latNum, lngNum, radiusNum);
        return res.json({
          type: 'geolocation',
          lat: latNum,
          lng: lngNum,
          radiusKm: radiusNum,
          theatres: nearby.map(withGeo),
          count: nearby.length,
        });
      }
    }

    // Fallback to city-based search
    if (city) {
      const theatres = findTheatresByCity(
        await Theatre.find().sort({ name: 1 }),
        city
      );
      return res.json({
        type: 'city',
        city,
        theatres: theatres.map(withGeo),
        count: theatres.length,
      });
    }

    // Fallback to state-based search
    if (state) {
      const theatres = findTheatresByState(
        await Theatre.find().sort({ city: 1, name: 1 }),
        state
      );
      return res.json({
        type: 'state',
        state,
        theatres: theatres.map(withGeo),
        count: theatres.length,
      });
    }

    // No search criteria provided
    return res.status(400).json({
      message: 'Provide lat/lng (geolocation) or city or state for search',
    });
  })
);

// GET /api/theatres/:id/layout/:screen — public: get the custom seat layout for a screen
router.get(
  '/:id/layout/:screen',
  asyncHandler(async (req, res) => {
    const theatre = await Theatre.findById(req.params.id);
    if (!theatre) return res.status(404).json({ message: 'Theatre not found.' });
    const screenName = decodeURIComponent(req.params.screen);
    if (!theatre.screens.includes(screenName)) {
      return res.status(404).json({ message: `Screen "${screenName}" not found on this theatre.` });
    }
    const layout = theatre.layoutForScreen(screenName);
    res.json({ screen: screenName, rows: layout ? layout.rows : [] });
  })
);

/**
 * PUT /api/theatres/:id/layout/:screen — admin: save (or replace) the seat
 * matrix for one screen.
 *
 * Body: { rows: [ { rowLabel, tier, seats: [{seatNum, blocked}] } ] }
 *
 * Sending rows:[] removes the custom layout for that screen (falls back to auto-grid).
 */
router.put(
  '/:id/layout/:screen',
  protect,
  adminOnly,
  asyncHandler(async (req, res) => {
    const theatre = await Theatre.findById(req.params.id);
    if (!theatre) return res.status(404).json({ message: 'Theatre not found.' });
    const screenName = decodeURIComponent(req.params.screen);
    if (!theatre.screens.includes(screenName)) {
      return res.status(404).json({ message: `Screen "${screenName}" not found on this theatre.` });
    }

    const rows = Array.isArray(req.body.rows) ? req.body.rows : [];

    // Validate rows.
    if (rows.length > 26) {
      return res.status(400).json({ message: 'A layout can have at most 26 rows.' });
    }
    const rowLabels = rows.map((r) => String(r.rowLabel || '').toUpperCase().trim());
    const uniqueLabels = new Set(rowLabels);
    if (uniqueLabels.size !== rowLabels.length) {
      return res.status(400).json({ message: 'Duplicate row labels are not allowed.' });
    }
    for (const r of rows) {
      const label = String(r.rowLabel || '').toUpperCase().trim();
      if (!/^[A-Z]$/.test(label)) {
        return res.status(400).json({ message: `Row label must be A–Z, got "${r.rowLabel}".` });
      }
      if (!['silver', 'gold', 'recliner'].includes(r.tier)) {
        return res.status(400).json({ message: `Invalid tier "${r.tier}" for row ${label}. Use silver, gold or recliner.` });
      }
      if (!Array.isArray(r.seats) || r.seats.length < 1 || r.seats.length > 50) {
        return res.status(400).json({ message: `Row ${label} must have 1–50 seats.` });
      }
      const nums = r.seats.map((s) => Number(s.seatNum));
      if (nums.some((n) => !Number.isInteger(n) || n < 1 || n > 50)) {
        return res.status(400).json({ message: `Seat numbers in row ${label} must be integers 1–50.` });
      }
      const uniqueNums = new Set(nums);
      if (uniqueNums.size !== nums.length) {
        return res.status(400).json({ message: `Duplicate seat numbers in row ${label}.` });
      }
    }

    // Upsert this screen's layout in seatLayouts array.
    const idx = theatre.seatLayouts.findIndex((l) => l.screen === screenName);
    const cleanRows = rows.map((r) => ({
      rowLabel: String(r.rowLabel).toUpperCase().trim(),
      tier: r.tier,
      seats: r.seats.map((s) => ({ seatNum: Number(s.seatNum), blocked: Boolean(s.blocked) })),
    }));

    if (rows.length === 0) {
      // Remove the custom layout for this screen.
      if (idx !== -1) theatre.seatLayouts.splice(idx, 1);
    } else if (idx !== -1) {
      theatre.seatLayouts[idx] = { screen: screenName, rows: cleanRows };
    } else {
      theatre.seatLayouts.push({ screen: screenName, rows: cleanRows });
    }

    await theatre.save();

    // Compute stats to return.
    const bookableCount = cleanRows.reduce(
      (sum, r) => sum + r.seats.filter((s) => !s.blocked).length,
      0
    );
    const blockedCount = cleanRows.reduce(
      (sum, r) => sum + r.seats.filter((s) => s.blocked).length,
      0
    );

    res.json({
      message: rows.length === 0
        ? `Custom layout removed for "${screenName}". Auto-grid will be used.`
        : `Layout saved for "${screenName}": ${cleanRows.length} rows, ${bookableCount} bookable seats, ${blockedCount} blocked.`,
      screen: screenName,
      rows: cleanRows,
      bookableSeats: bookableCount,
      blockedSeats: blockedCount,
    });
  })
);

export default router;
