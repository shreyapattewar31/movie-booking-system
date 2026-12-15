import { Router } from 'express';
import {
  STATES,
  STATE_NAMES,
  citiesForState,
  isValidPincode,
  getPincodeInfo,
  reverseLocateByCoords,
} from '../data/indiaLocations.js';

const router = Router();

// GET /api/locations — standard states/UTs with their cities
router.get('/', (_req, res) => {
  res.json({
    states: STATE_NAMES,
    citiesByState: Object.fromEntries(STATES.map((s) => [s.name, s.cities])),
  });
});

// GET /api/locations/cities?state=Maharashtra
router.get('/cities', (req, res) => {
  const cities = citiesForState(req.query.state);
  res.json({ cities });
});

// GET /api/locations/pin/:pincode — validate a PIN and return state, city/district, area, coordinates
router.get('/pin/:pincode', (req, res) => {
  const pin = String(req.params.pincode ?? '').trim();
  if (!isValidPincode(pin)) {
    return res.status(400).json({ valid: false, message: 'PIN code must be 6 digits.' });
  }
  const info = getPincodeInfo(pin);
  res.json({
    ...info,
    cities: citiesForState(info.state),
  });
});

// GET /api/locations/reverse?lat=...&lng=... — reverse-locate nearest Indian area, city, state, PIN
router.get('/reverse', (req, res) => {
  const lat = Number(req.query.lat);
  const lng = Number(req.query.lng);
  if (
    req.query.lat === undefined ||
    req.query.lat === '' ||
    req.query.lng === undefined ||
    req.query.lng === '' ||
    !Number.isFinite(lat) ||
    !Number.isFinite(lng) ||
    lat < -90 ||
    lat > 90 ||
    lng < -180 ||
    lng > 180
  ) {
    return res.status(400).json({ message: 'Valid lat and lng coordinates are required.' });
  }
  const detected = reverseLocateByCoords(lat, lng, 25);
  res.json({ location: detected });
});

export default router;
