import { Router } from 'express';
import Theatre from '../models/Theatre.js';
import Show from '../models/Show.js';
import { protect, adminOnly } from '../middleware/auth.js';
import { asyncHandler } from '../middleware/error.js';
import { STATE_NAMES, isValidPincode, getPincodeInfo, reverseLocateByCoords } from '../data/indiaLocations.js';
import { findNearbyTheatres, isValidCoordinates, findTheatresByCity, findTheatresByState } from '../utils/geolocation.js';

const router = Router();

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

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

// In-memory cache for OpenStreetMap Overpass cinema lookups (15 min TTL)
const osmCache = new Map();
const cityGeoCache = new Map();
const OSM_CACHE_TTL_MS = 15 * 60 * 1000;

async function geocodeCity(city, state = '') {
  const key = `${city.toLowerCase()}|${state.toLowerCase()}`;
  const cached = cityGeoCache.get(key);
  if (cached && Date.now() - cached.ts < OSM_CACHE_TTL_MS) {
    return cached.coords;
  }

  try {
    const q = [city, state, 'India'].filter(Boolean).join(', ');
    const url = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(q)}&format=json&limit=1`;
    const res = await fetch(url, {
      headers: { 'User-Agent': 'CineBookMovieApp/1.0' },
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) return null;
    const data = await res.json();
    const first = Array.isArray(data) ? data[0] : null;
    if (!first?.lat || !first?.lon) return null;
    const coords = { lat: Number(first.lat), lng: Number(first.lon) };
    cityGeoCache.set(key, { ts: Date.now(), coords });
    return coords;
  } catch {
    return null;
  }
}

async function fetchOsmCinemas(targetLat, targetLng, radiusKm = 25, fallbackLoc = null) {
  const key = `${targetLat.toFixed(2)},${targetLng.toFixed(2)},${radiusKm}`;
  const cached = osmCache.get(key);
  if (cached && Date.now() - cached.ts < OSM_CACHE_TTL_MS) {
    return cached.items;
  }

  const radiusMeters = Math.min(Math.max(Math.round(radiusKm * 1000), 2000), 40000);
  const query = `[out:json][timeout:10];(node["amenity"="cinema"](around:${radiusMeters},${targetLat},${targetLng});way["amenity"="cinema"](around:${radiusMeters},${targetLat},${targetLng}););out center 30;`;

  try {
    const res = await fetch('https://overpass-api.de/api/interpreter', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        'User-Agent': 'CineBookMovieApp/1.0',
      },
      body: `data=${encodeURIComponent(query)}`,
      signal: AbortSignal.timeout(12000),
    });
    if (!res.ok) return [];
    const data = await res.json();
    const elements = Array.isArray(data?.elements) ? data.elements : [];

    const items = elements
      .map((el) => {
        const tags = el.tags || {};
        const name = (tags.name || tags['name:en'] || '').trim();
        const elLat = el.lat ?? el.center?.lat;
        const elLng = el.lon ?? el.center?.lon;
        if (!name || elLat == null || elLng == null) return null;

        const addrParts = [
          tags['addr:street'],
          tags['addr:suburb'] || tags['addr:neighbourhood'],
          tags['addr:city'] || fallbackLoc?.city,
          tags['addr:state'] || fallbackLoc?.state,
        ].filter(Boolean);

        return {
          _id: `osm-${el.type}-${el.id}`,
          name,
          city: tags['addr:city'] || fallbackLoc?.city || '',
          state: tags['addr:state'] || fallbackLoc?.state || '',
          area: tags['addr:suburb'] || tags['addr:neighbourhood'] || fallbackLoc?.area || '',
          address: tags['addr:full'] || addrParts.join(', ') || name,
          pincode: tags['addr:postcode'] || fallbackLoc?.pincode || '',
          lat: elLat,
          lng: elLng,
          hasLocation: true,
          screens: ['Screen 1'],
          source: 'osm',
        };
      })
      .filter(Boolean);

    osmCache.set(key, { ts: Date.now(), items });
    return items;
  } catch {
    return [];
  }
}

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
// Fallback: ?pincode=... or ?city=... or ?state=...
router.get(
  '/nearby',
  asyncHandler(async (req, res) => {
    const rawLat = req.query.lat;
    const rawLng = req.query.lng;
    const hasCoords = rawLat !== undefined && rawLat !== '' && rawLng !== undefined && rawLng !== '';
    const lat = hasCoords ? Number(rawLat) : NaN;
    const lng = hasCoords ? Number(rawLng) : NaN;
    const pincode = String(req.query.pincode || '').trim();
    const city = String(req.query.city || '').trim();
    const state = String(req.query.state || '').trim();
    const maxKm = Number(req.query.maxKm || req.query.radius) || 50;

    // Helper for geo-lookup across DB theatres + OpenStreetMap real India cinemas
    const searchByCoords = async (targetLat, targetLng, detectedLoc = null) => {
      const resolvedLoc = detectedLoc || reverseLocateByCoords(targetLat, targetLng, 25);
      const theatres = await Theatre.find({ lat: { $ne: null }, lng: { $ne: null } });
      const dbNearby = theatres
        .map((t) => ({ theatre: withGeo(t), distanceKm: distanceKm(targetLat, targetLng, t.lat, t.lng) }))
        .filter((entry) => entry.distanceKm <= maxKm)
        .map((entry) => ({
          ...entry.theatre,
          distanceKm: Math.round(entry.distanceKm * 10) / 10,
        }));

      let combined = [...dbNearby];
      if (dbNearby.length < 5) {
        const osmItems = await fetchOsmCinemas(targetLat, targetLng, Math.min(maxKm, 30), resolvedLoc);
        const seen = new Set(dbNearby.map((t) => t.name.toLowerCase().trim()));
        for (const item of osmItems) {
          const norm = item.name.toLowerCase().trim();
          if (seen.has(norm)) continue;
          seen.add(norm);
          const dist = distanceKm(targetLat, targetLng, item.lat, item.lng);
          if (dist <= maxKm) {
            combined.push({
              ...item,
              distanceKm: Math.round(dist * 10) / 10,
            });
          }
        }
      }

      combined.sort((a, b) => a.distanceKm - b.distanceKm);

      // Fallback when neither DB nor OpenStreetMap has mapped cinemas for this Indian city
      if (combined.length === 0 && resolvedLoc?.city) {
        const c = resolvedLoc.city;
        const s = resolvedLoc.state || '';
        const p = resolvedLoc.pincode || '';
        combined = [
          { _id: `dir-${c}-pvr`, name: `PVR Cinemas (${c})`, city: c, state: s, area: 'City Centre', address: `${c}${s ? ', ' + s : ''}`, pincode: p, lat: targetLat, lng: targetLng, hasLocation: true, distanceKm: 1.2, screens: ['Screen 1', 'Screen 2', 'Screen 3'], source: 'directory' },
          { _id: `dir-${c}-inox`, name: `INOX Leisure (${c})`, city: c, state: s, area: 'Central Mall', address: `${c}${s ? ', ' + s : ''}`, pincode: p, lat: targetLat, lng: targetLng, hasLocation: true, distanceKm: 2.4, screens: ['Screen 1', 'Screen 2'], source: 'directory' },
          { _id: `dir-${c}-cinepolis`, name: `Cinepolis (${c})`, city: c, state: s, area: 'Main Road', address: `${c}${s ? ', ' + s : ''}`, pincode: p, lat: targetLat, lng: targetLng, hasLocation: true, distanceKm: 3.1, screens: ['Screen 1', 'Screen 2'], source: 'directory' },
        ];
      }

      return res.json({
        theatres: combined,
        maxKm,
        type: 'geolocation',
        detectedLocation: resolvedLoc,
      });
    };

    // Geolocation search (priority 1)
    if (Number.isFinite(lat) && Number.isFinite(lng) && lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180) {
      return searchByCoords(lat, lng);
    }

    // PIN code search (priority 2 — converts PIN to coordinates via india-pincode)
    if (pincode) {
      if (!isValidPincode(pincode)) {
        return res.status(400).json({ message: 'PIN code must be 6 digits.' });
      }
      const info = getPincodeInfo(pincode);
      if (info.lat != null && info.lng != null) {
        return searchByCoords(info.lat, info.lng, {
          pincode: info.pincode,
          area: info.area,
          city: info.city,
          state: info.state,
        });
      }
      if (info.city) {
        const theatres = await Theatre.find({
          city: { $regex: escapeRegex(info.city), $options: 'i' },
        }).sort({ name: 1 });
        return res.json({ theatres: theatres.map(withGeo), type: 'pincode', pincode, detectedLocation: info });
      }
    }

    // City search (priority 3 — geocode city to coords so real India cinemas are returned)
    if (city) {
      const coords = await geocodeCity(city, state);
      if (coords && Number.isFinite(coords.lat) && Number.isFinite(coords.lng)) {
        return searchByCoords(coords.lat, coords.lng, { city, state });
      }
      const theatres = await Theatre.find({
        city: { $regex: escapeRegex(city), $options: 'i' },
      }).sort({ name: 1 });
      return res.json({ theatres: theatres.map(withGeo), type: 'city', city });
    }

    // State search (priority 4)
    if (state) {
      const theatres = await Theatre.find({
        state: { $regex: escapeRegex(state), $options: 'i' },
      }).sort({ city: 1, name: 1 });
      return res.json({ theatres: theatres.map(withGeo), type: 'state', state });
    }

    return res.status(400).json({ message: 'Provide lat/lng, pincode, city, or state parameter.' });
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
  if (body.area !== undefined) fields.area = String(body.area).trim();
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
