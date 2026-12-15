/**
 * Standard India location dataset with state, city, PIN code & coordinate lookup.
 * Powered by `indian-states` and `india-pincode` npm libraries.
 */

import { createRequire } from 'module';

const require = createRequire(import.meta.url);
const indianStatesPkg = require('indian-states');
const indiaPincodePkg = require('india-pincode');

let _pincodeClient = null;
const getPincodeClient = () => {
  if (!_pincodeClient) {
    _pincodeClient = indiaPincodePkg.getIndiaPincode();
  }
  return _pincodeClient;
};

const toTitleCase = (str) =>
  String(str ?? '')
    .toLowerCase()
    .replace(/\b\w/g, (ch) => ch.toUpperCase())
    .trim();

// Curated city lists per state/UT for fast UI dropdowns.
export const STATES = [
  { name: 'Andhra Pradesh', cities: ['Visakhapatnam', 'Vijayawada', 'Guntur', 'Nellore', 'Kurnool', 'Tirupati', 'Rajahmundry', 'Kadapa', 'Anantapur', 'Eluru'] },
  { name: 'Arunachal Pradesh', cities: ['Itanagar', 'Naharlagun', 'Pasighat', 'Tawang', 'Ziro', 'Bomdila'] },
  { name: 'Assam', cities: ['Guwahati', 'Silchar', 'Dibrugarh', 'Jorhat', 'Nagaon', 'Tinsukia', 'Tezpur'] },
  { name: 'Bihar', cities: ['Patna', 'Gaya', 'Bhagalpur', 'Muzaffarpur', 'Darbhanga', 'Purnia', 'Ara', 'Begusarai', 'Chhapra', 'Motihari'] },
  { name: 'Chhattisgarh', cities: ['Raipur', 'Bhilai', 'Bilaspur', 'Korba', 'Durg', 'Rajnandgaon', 'Jagdalpur'] },
  { name: 'Goa', cities: ['Panaji', 'Margao', 'Vasco da Gama', 'Mapusa', 'Ponda'] },
  { name: 'Gujarat', cities: ['Ahmedabad', 'Surat', 'Vadodara', 'Rajkot', 'Bhavnagar', 'Jamnagar', 'Gandhinagar', 'Anand', 'Junagadh', 'Gandhidham'] },
  { name: 'Haryana', cities: ['Gurugram', 'Faridabad', 'Panipat', 'Ambala', 'Hisar', 'Karnal', 'Rohtak', 'Sonipat', 'Yamunanagar', 'Panchkula'] },
  { name: 'Himachal Pradesh', cities: ['Shimla', 'Mandi', 'Solan', 'Dharamshala', 'Baddi', 'Nahan', 'Paonta Sahib', 'Sundernagar'] },
  { name: 'Jharkhand', cities: ['Ranchi', 'Jamshedpur', 'Dhanbad', 'Bokaro Steel City', 'Deoghar', 'Hazaribagh', 'Giridih'] },
  { name: 'Karnataka', cities: ['Bengaluru', 'Mysuru', 'Mangaluru', 'Hubballi', 'Belagavi', 'Kalaburagi', 'Davanagere', 'Ballari', 'Vijayapura', 'Shivamogga', 'Tumakuru'] },
  { name: 'Kerala', cities: ['Thiruvananthapuram', 'Kochi', 'Kozhikode', 'Thrissur', 'Kollam', 'Alappuzha', 'Palakkad', 'Malappuram', 'Kannur'] },
  { name: 'Madhya Pradesh', cities: ['Bhopal', 'Indore', 'Jabalpur', 'Gwalior', 'Ujjain', 'Sagar', 'Dewas', 'Satna', 'Ratlam', 'Rewa'] },
  { name: 'Maharashtra', cities: ['Mumbai', 'Pune', 'Nagpur', 'Thane', 'Nashik', 'Chhatrapati Sambhajinagar', 'Solapur', 'Kolhapur', 'Amravati', 'Nanded', 'Sangli', 'Jalgaon', 'Akola', 'Latur'] },
  { name: 'Manipur', cities: ['Imphal', 'Thoubal', 'Bishnupur'] },
  { name: 'Meghalaya', cities: ['Shillong', 'Tura', 'Jowai'] },
  { name: 'Mizoram', cities: ['Aizawl', 'Lunglei', 'Champhai'] },
  { name: 'Nagaland', cities: ['Kohima', 'Dimapur', 'Mokokchung', 'Wokha'] },
  { name: 'Odisha', cities: ['Bhubaneswar', 'Cuttack', 'Rourkela', 'Berhampur', 'Sambalpur', 'Puri', 'Balasore'] },
  { name: 'Punjab', cities: ['Ludhiana', 'Amritsar', 'Jalandhar', 'Patiala', 'Bathinda', 'Mohali', 'Hoshiarpur', 'Pathankot'] },
  { name: 'Rajasthan', cities: ['Jaipur', 'Jodhpur', 'Kota', 'Bikaner', 'Ajmer', 'Udaipur', 'Bhilwara', 'Alwar', 'Bharatpur', 'Sri Ganganagar'] },
  { name: 'Sikkim', cities: ['Gangtok', 'Namchi', 'Gyalshing', 'Mangan'] },
  { name: 'Tamil Nadu', cities: ['Chennai', 'Coimbatore', 'Madurai', 'Tiruchirappalli', 'Salem', 'Tirunelveli', 'Tiruppur', 'Vellore', 'Erode', 'Thoothukudi', 'Thanjavur', 'Puducherry'] },
  { name: 'Telangana', cities: ['Hyderabad', 'Warangal', 'Nizamabad', 'Karimnagar', 'Khammam', 'Ramagundam', 'Mahbubnagar'] },
  { name: 'Tripura', cities: ['Agartala', 'Udaipur', 'Dharmanagar', 'Kailashahar'] },
  { name: 'Uttar Pradesh', cities: ['Lucknow', 'Kanpur', 'Ghaziabad', 'Agra', 'Varanasi', 'Meerut', 'Prayagraj', 'Bareilly', 'Aligarh', 'Moradabad', 'Gorakhpur', 'Saharanpur', 'Noida', 'Ayodhya', 'Mathura', 'Jhansi'] },
  { name: 'Uttarakhand', cities: ['Dehradun', 'Haridwar', 'Roorkee', 'Haldwani', 'Rishikesh', 'Rudrapur', 'Kashipur', 'Nainital'] },
  { name: 'West Bengal', cities: ['Kolkata', 'Howrah', 'Durgapur', 'Asansol', 'Siliguri', 'Bardhaman', 'Malda', 'Kharagpur', 'Haldia'] },
  { name: 'Andaman and Nicobar Islands', cities: ['Port Blair', 'Car Nicobar', 'Mayabunder'] },
  { name: 'Chandigarh', cities: ['Chandigarh'] },
  { name: 'Dadra and Nagar Haveli and Daman and Diu', cities: ['Silvassa', 'Daman', 'Diu'] },
  { name: 'Delhi', cities: ['New Delhi'] },
  { name: 'Jammu and Kashmir', cities: ['Srinagar', 'Jammu', 'Anantnag', 'Baramulla', 'Udhampur', 'Kathua'] },
  { name: 'Ladakh', cities: ['Leh', 'Kargil'] },
  { name: 'Lakshadweep', cities: ['Kavaratti', 'Agatti', 'Minicoy'] },
  { name: 'Puducherry', cities: ['Puducherry', 'Karaikal', 'Mahe', 'Yanam'] },
];

// Merge official state/UT names from `indian-states` with our city-mapped list.
const libraryStates = [
  ...(indianStatesPkg.getAllStates?.() || []),
  ...(indianStatesPkg.getAllUT?.() || []),
]
  .map((s) => s.name)
  .filter(Boolean);

export const STATE_NAMES = Array.from(new Set([...STATES.map((s) => s.name), ...libraryStates])).sort();

const normalizeStateName = (raw) => {
  const clean = toTitleCase(raw);
  const hit = STATE_NAMES.find((s) => s.toLowerCase() === clean.toLowerCase());
  return hit || clean;
};

const PIN_RANGES = [
  [110, 110, 'Delhi'],
  [121, 127, 'Haryana'],
  [131, 136, 'Haryana'],
  [140, 159, 'Punjab'],
  [160, 160, 'Chandigarh'],
  [161, 169, 'Punjab'],
  [171, 177, 'Himachal Pradesh'],
  [180, 186, 'Jammu and Kashmir'],
  [190, 193, 'Jammu and Kashmir'],
  [194, 194, 'Ladakh'],
  [201, 245, 'Uttar Pradesh'],
  [246, 249, 'Uttarakhand'],
  [250, 285, 'Uttar Pradesh'],
  [301, 345, 'Rajasthan'],
  [360, 396, 'Gujarat'],
  [400, 445, 'Maharashtra'],
  [450, 488, 'Madhya Pradesh'],
  [490, 497, 'Chhattisgarh'],
  [500, 509, 'Telangana'],
  [515, 535, 'Andhra Pradesh'],
  [560, 591, 'Karnataka'],
  [600, 643, 'Tamil Nadu'],
  [670, 681, 'Kerala'],
  [682, 682, 'Lakshadweep'],
  [683, 695, 'Kerala'],
  [700, 736, 'West Bengal'],
  [737, 737, 'Sikkim'],
  [738, 743, 'West Bengal'],
  [744, 744, 'Andaman and Nicobar Islands'],
  [751, 770, 'Odisha'],
  [781, 788, 'Assam'],
  [790, 792, 'Arunachal Pradesh'],
  [793, 794, 'Meghalaya'],
  [795, 795, 'Manipur'],
  [796, 796, 'Mizoram'],
  [797, 798, 'Nagaland'],
  [799, 799, 'Tripura'],
  [800, 813, 'Bihar'],
  [814, 816, 'Jharkhand'],
  [817, 824, 'Bihar'],
  [825, 829, 'Jharkhand'],
  [830, 830, 'Bihar'],
  [831, 835, 'Jharkhand'],
  [836, 855, 'Bihar'],
];

export const isValidPincode = (pin) => /^[1-9][0-9]{5}$/.test(String(pin ?? '').trim());

export const stateFromPincode = (pin) => {
  const code = String(pin ?? '').trim();
  if (!isValidPincode(code)) return null;

  try {
    const res = getPincodeClient().getPincodeSummary(code);
    if (res?.success && res.data?.state) {
      return normalizeStateName(res.data.state);
    }
  } catch {
    // Fall back to prefix ranges below.
  }

  const head = Number(code.slice(0, 3));
  const hit = PIN_RANGES.find(([min, max]) => head >= min && head <= max);
  return hit ? hit[2] : null;
};

export const citiesForState = (state) => {
  const entry = STATES.find((s) => s.name.toLowerCase() === String(state ?? '').trim().toLowerCase());
  return entry ? entry.cities : [];
};

/**
 * Look up full state, district/city, area, and coordinates from a 6-digit Indian PIN code.
 */
export const getPincodeInfo = (pin) => {
  const code = String(pin ?? '').trim();
  if (!isValidPincode(code)) {
    return { valid: false, reason: 'PIN code must be 6 digits.' };
  }

  try {
    const res = getPincodeClient().getPincodeSummary(code);
    if (res?.success && res.data) {
      const areas = res.data.areas || [];
      const primary = areas.find((a) => a.latitude != null && a.longitude != null) || areas[0] || {};
      const state = normalizeStateName(res.data.state);
      const district = toTitleCase(res.data.district);
      return {
        valid: true,
        pincode: code,
        state,
        district,
        city: district || primary.area || null,
        area: primary.area || null,
        lat: primary.latitude ?? null,
        lng: primary.longitude ?? null,
      };
    }
  } catch (err) {
    console.warn(`[getPincodeInfo] Error looking up PIN ${code}: ${err.message}`);
  }

  const state = stateFromPincode(code);
  return {
    valid: true,
    pincode: code,
    state,
    district: null,
    city: null,
    area: null,
    lat: null,
    lng: null,
  };
};

/**
 * Reverse-locate area, city/district, state, and PIN code from GPS coordinates
 * using `india-pincode`'s geo-indexed post-office database.
 */
export const reverseLocateByCoords = (lat, lng, radiusKm = 15) => {
  const latNum = Number(lat);
  const lngNum = Number(lng);
  if (!Number.isFinite(latNum) || !Number.isFinite(lngNum)) return null;

  try {
    const res = getPincodeClient().findNearby(latNum, lngNum, radiusKm, 1);
    if (res?.success && Array.isArray(res.data) && res.data.length > 0) {
      const hit = res.data[0];
      return {
        pincode: hit.pincode,
        area: hit.area,
        city: toTitleCase(hit.district),
        state: normalizeStateName(hit.state),
        distanceKm: hit.distanceKm,
      };
    }
  } catch {
    // Ignore lookup failure
  }
  return null;
};

// Indian mobile: optional +91/0 prefix, then a 10-digit number starting 6-9.
export const normalizeMobile = (value) => {
  const digits = String(value ?? '').replace(/\D/g, '');
  const trimmed = digits.length > 10 ? digits.slice(-10) : digits;
  return trimmed;
};

export const isValidMobile = (value) => /^[6-9]\d{9}$/.test(normalizeMobile(value));
