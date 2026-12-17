/**
 * ImageWithFallback Component
 * Loads images with automatic fallback handling for both environments
 * Prevents broken image links on local vs production
 */

import { useState, useEffect } from 'react';
import { getPosterUrl, getBannerUrl, FALLBACK_IMAGES } from '../config/assets';

/**
 * Smart image component with fallback
 * @param {string} src - Original image URL
 * @param {string} alt - Alt text
 * @param {string} type - Image type: 'poster' | 'banner' | 'theater'
 * @param {object} props - Additional props (className, onClick, etc.)
 */
export const ImageWithFallback = ({ src, alt, type = 'poster', ...props }) => {
  const [imageSrc, setImageSrc] = useState(src);
  const [error, setError] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setImageSrc(src);
    setError(false);
    setLoading(true);
  }, [src]);

  const handleError = () => {
    console.warn(`[ImageWithFallback] Failed to load ${type}: ${src}`);
    setError(true);
    setLoading(false);
    
    // Use appropriate fallback based on type
    const fallback = FALLBACK_IMAGES[type?.toUpperCase()] || FALLBACK_IMAGES.POSTER;
    setImageSrc(fallback);
  };

  const handleLoad = () => {
    setLoading(false);
  };

  return (
    <img
      src={imageSrc}
      alt={alt}
      onError={handleError}
      onLoad={handleLoad}
      {...props}
      className={`image-with-fallback ${props.className || ''} ${loading ? 'loading' : ''} ${error ? 'error' : ''}`}
    />
  );
};

/**
 * Movie Poster Image Component
 */
export const PosterImage = ({ posterUrl, title, ...props }) => {
  return (
    <ImageWithFallback
      src={posterUrl}
      alt={title || 'Movie Poster'}
      type="poster"
      {...props}
    />
  );
};

/**
 * Movie Banner Image Component
 */
export const BannerImage = ({ bannerUrl, title, ...props }) => {
  return (
    <ImageWithFallback
      src={bannerUrl}
      alt={title || 'Movie Banner'}
      type="banner"
      {...props}
    />
  );
};

/**
 * Theater Logo / Image Component
 */
export const TheaterImage = ({ imageUrl, theaterName, ...props }) => {
  return (
    <ImageWithFallback
      src={imageUrl}
      alt={theaterName || 'Theater'}
      type="theater"
      {...props}
    />
  );
};

export default ImageWithFallback;
