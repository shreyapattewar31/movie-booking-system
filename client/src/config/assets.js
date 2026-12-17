/**
 * Centralized Asset & Resource URLs
 * Automatically detects local vs production environment
 * Ensures images, posters, and fallbacks load correctly on both environments
 */

/**
 * Get API base URL for backend requests
 */
export const getApiBaseUrl = () => {
  const hostname = window.location.hostname;
  
  if (hostname === 'localhost' || hostname === '127.0.0.1') {
    return 'http://localhost:5000';
  }
  
  return 'https://cine-movie-booking-system.vercel.app';
};

/**
 * Get CDN or asset URL for images, posters, etc.
 * Currently uses API as CDN, can be replaced with actual CDN later
 */
export const getAssetUrl = (path) => {
  if (!path) return null;
  
  // If it's an absolute URL, return as-is
  if (path.startsWith('http')) {
    return path;
  }
  
  // Otherwise, prepend API base URL
  return `${getApiBaseUrl()}${path}`;
};

/**
 * Movie poster URL with fallback
 */
export const getPosterUrl = (posterUrl) => {
  return getAssetUrl(posterUrl);
};

/**
 * Movie banner URL with fallback
 */
export const getBannerUrl = (bannerUrl) => {
  return getAssetUrl(bannerUrl);
};

/**
 * Default fallback images
 */
export const FALLBACK_IMAGES = {
  POSTER: 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 300"%3E%3Crect fill="%23e0e0e0" width="200" height="300"/%3E%3Ctext x="50%25" y="50%25" font-size="16" fill="%23999" text-anchor="middle" dominant-baseline="middle"%3ENo Image%3C/text%3E%3C/svg%3E',
  BANNER: 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 400"%3E%3Crect fill="%23e0e0e0" width="1200" height="400"/%3E%3Ctext x="50%25" y="50%25" font-size="24" fill="%23999" text-anchor="middle" dominant-baseline="middle"%3ENo Banner%3C/text%3E%3C/svg%3E',
  THEATER: 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"%3E%3Crect fill="%23e0e0e0" width="100" height="100"/%3E%3Ctext x="50%25" y="50%25" font-size="12" fill="%23999" text-anchor="middle" dominant-baseline="middle"%3ETheater%3C/text%3E%3C/svg%3E',
};

/**
 * Configuration object for all assets
 */
export const ASSETS_CONFIG = {
  API_BASE_URL: getApiBaseUrl(),
  TIMEOUT_MS: 5000,
  RETRY_COUNT: 3,
  FALLBACK_IMAGES,
};

export default ASSETS_CONFIG;
