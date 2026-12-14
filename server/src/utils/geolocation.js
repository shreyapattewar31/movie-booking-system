/**
 * Geolocation & nearby theatre finder utilities
 *
 * Calculates distances between coordinates and finds theatres near user location
 * Uses Haversine formula for accurate distance calculation on Earth
 */

/**
 * Haversine formula: calculate distance (km) between two lat/lng points
 * @param {number} lat1 - User latitude
 * @param {number} lng1 - User longitude
 * @param {number} lat2 - Theatre latitude
 * @param {number} lng2 - Theatre longitude
 * @returns {number} Distance in kilometers
 */
export const calculateDistance = (lat1, lng1, lat2, lng2) => {
  const R = 6371; // Earth's radius in km
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const distance = R * c;
  return parseFloat(distance.toFixed(2)); // Round to 2 decimals
};

/**
 * Find theatres near user location
 * @param {Array} theatres - Array of theatre documents
 * @param {number} userLat - User latitude
 * @param {number} userLng - User longitude
 * @param {number} radiusKm - Search radius in km (default 15km)
 * @returns {Array} Theatres with distance, sorted by proximity
 */
export const findNearbyTheatres = (theatres, userLat, userLng, radiusKm = 15) => {
  if (!Array.isArray(theatres) || theatres.length === 0) {
    return [];
  }

  // Filter theatres with valid geo coordinates
  const theatresWithGeo = theatres.filter((t) => t.lat != null && t.lng != null);

  // Calculate distances and filter by radius
  const theatresWithDistance = theatresWithGeo
    .map((theatre) => ({
      ...theatre.toObject?.() || theatre,
      distance: calculateDistance(userLat, userLng, theatre.lat, theatre.lng),
    }))
    .filter((t) => t.distance <= radiusKm);

  // Sort by distance (nearest first)
  theatresWithDistance.sort((a, b) => a.distance - b.distance);

  return theatresWithDistance;
};

/**
 * Find theatres by city (for fallback when geolocation fails)
 * @param {Array} theatres - Array of theatre documents
 * @param {string} city - City name
 * @returns {Array} Theatres in that city
 */
export const findTheatresByCity = (theatres, city) => {
  if (!Array.isArray(theatres) || !city) {
    return [];
  }

  return theatres.filter(
    (t) => t.city && t.city.toLowerCase() === city.toLowerCase()
  );
};

/**
 * Find theatres by state (for fallback when geolocation fails)
 * @param {Array} theatres - Array of theatre documents
 * @param {string} state - State name
 * @returns {Array} Theatres in that state
 */
export const findTheatresByState = (theatres, state) => {
  if (!Array.isArray(theatres) || !state) {
    return [];
  }

  return theatres.filter(
    (t) => t.state && t.state.toLowerCase() === state.toLowerCase()
  );
};

/**
 * Validate latitude and longitude
 */
export const isValidCoordinates = (lat, lng) => {
  const latNum = parseFloat(lat);
  const lngNum = parseFloat(lng);
  return (
    !isNaN(latNum) &&
    !isNaN(lngNum) &&
    latNum >= -90 &&
    latNum <= 90 &&
    lngNum >= -180 &&
    lngNum <= 180
  );
};

/**
 * Format theatre distance for display
 */
export const formatDistance = (distanceKm) => {
  if (distanceKm < 1) {
    return `${Math.round(distanceKm * 1000)}m away`;
  }
  return `${distanceKm}km away`;
};

/**
 * Categorize theatres by distance
 */
export const categorizeTheatresByDistance = (theatres) => {
  return {
    veryNear: theatres.filter((t) => t.distance <= 2), // <= 2km
    near: theatres.filter((t) => t.distance > 2 && t.distance <= 5), // 2-5km
    moderate: theatres.filter((t) => t.distance > 5 && t.distance <= 10), // 5-10km
    far: theatres.filter((t) => t.distance > 10), // >10km
  };
};
