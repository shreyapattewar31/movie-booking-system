import { Router } from 'express';
import {
  STATES,
  STATE_NAMES,
  citiesForState,
  isValidPincode,
  stateFromPincode,
} from '../data/indiaLocations.js';

const router = Router();

// GET /api/locations — standard states/UTs with their cities
router.get('/', (_req, res) => {
  res.json({ states: STATE_NAMES, citiesByState: Object.fromEntries(STATES.map((s) => [s.name, s.cities])) });
});

// GET /api/locations/cities?state=Maharashtra
router.get('/cities', (req, res) => {
  const cities = citiesForState(req.query.state);
  res.json({ cities });
});

// GET /api/locations/pin/:pincode — validate a PIN and suggest its state
router.get('/pin/:pincode', (req, res) => {
  const pin = String(req.params.pincode ?? '').trim();
  if (!isValidPincode(pin)) {
    return res.status(400).json({ valid: false, message: 'PIN code must be 6 digits.' });
  }
  const state = stateFromPincode(pin);
  res.json({ valid: true, state, cities: citiesForState(state) });
});

export default router;
