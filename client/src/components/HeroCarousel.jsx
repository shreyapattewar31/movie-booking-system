import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import './HeroCarousel.css';

const FALLBACK_SLIDES = [
  {
    title: 'Experience Cinema Magic',
    tagline: 'Discover your next favorite movie',
    genre: 'All Genres',
    language: 'Multi-language',
    buttonText: 'Explore Movies',
  },
  {
    title: 'Book Your Seats Now',
    tagline: 'Early bird advantage - Lock your seats',
    genre: 'Latest Releases',
    language: 'All Languages',
    buttonText: 'Book Now',
  },
  {
    title: 'Premium Movie Experience',
    tagline: 'Get alerts for upcoming releases',
    genre: 'Trending Now',
    language: 'Your Favorite Language',
    buttonText: 'Stay Updated',
  },
];

export default function HeroCarousel({ movies = [] }) {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isHovering, setIsHovering] = useState(false);
  const autoPlayTimerRef = useRef(null);
  const [slides, setSlides] = useState([]);

  // Build slides from movies or use fallback
  useEffect(() => {
    if (movies && movies.length >= 3) {
      const movieSlides = movies.slice(0, 5).map((m) => ({
        _id: m._id,
        title: m.title,
        tagline: `${m.language} · ${m.genre}`,
        genre: m.genre,
        language: m.language,
        poster: m.posterUrl,
        buttonText: 'Book Tickets',
      }));
      setSlides(movieSlides);
    } else {
      setSlides(FALLBACK_SLIDES);
    }
  }, [movies]);

  // Auto-advance carousel
  useEffect(() => {
    const startAutoPlay = () => {
      if (autoPlayTimerRef.current) clearTimeout(autoPlayTimerRef.current);
      autoPlayTimerRef.current = setTimeout(() => {
        if (!isHovering) {
          setCurrentSlide((prev) => (prev + 1) % slides.length);
        }
      }, 4500);
    };

    if (slides.length > 1) {
      startAutoPlay();
    }

    return () => {
      if (autoPlayTimerRef.current) clearTimeout(autoPlayTimerRef.current);
    };
  }, [currentSlide, isHovering, slides.length]);

  const goToSlide = (index) => {
    setCurrentSlide(index % slides.length);
  };

  const nextSlide = () => {
    goToSlide(currentSlide + 1);
  };

  const prevSlide = () => {
    goToSlide(currentSlide - 1 + slides.length);
  };

  if (!slides.length) return null;

  const slide = slides[currentSlide];
  const bgStyle = slide.poster
    ? { backgroundImage: `url(${slide.poster})` }
    : { backgroundColor: '#1a1a1a' };

  return (
    <div
      className="hero-carousel"
      onMouseEnter={() => setIsHovering(true)}
      onMouseLeave={() => setIsHovering(false)}
    >
      {/* Background with poster/gradient */}
      <div className="hero-carousel-bg" style={bgStyle} />

      {/* Dark gradient overlay for text readability */}
      <div className="hero-carousel-overlay" />

      {/* Content */}
      <div className="hero-carousel-content">
        <div className="hero-carousel-text">
          <h1 className="hero-carousel-title">{slide.title}</h1>
          <p className="hero-carousel-tagline">{slide.tagline}</p>

          <div className="hero-carousel-badges">
            <span className="hero-carousel-badge">{slide.language}</span>
            <span className="hero-carousel-badge">{slide.genre}</span>
          </div>

          {/* Book Tickets / Explore Movie button */}
          {slide._id ? (
            <Link to={`/movies/${slide._id}`} className="hero-carousel-btn">
              {slide.buttonText}
            </Link>
          ) : (
            <Link to="/movies" className="hero-carousel-btn">
              {slide.buttonText}
            </Link>
          )}
        </div>
      </div>

      {/* Left/Right Arrow Controls (visible on hover) */}
      {slides.length > 1 && (
        <>
          <button
            className="hero-carousel-arrow hero-carousel-arrow-left"
            onClick={prevSlide}
            aria-label="Previous slide"
          >
            <ChevronLeft size={32} />
          </button>
          <button
            className="hero-carousel-arrow hero-carousel-arrow-right"
            onClick={nextSlide}
            aria-label="Next slide"
          >
            <ChevronRight size={32} />
          </button>
        </>
      )}

      {/* Bottom Dot Indicators */}
      {slides.length > 1 && (
        <div className="hero-carousel-dots">
          {slides.map((_, index) => (
            <button
              key={index}
              className={`hero-carousel-dot ${index === currentSlide ? 'active' : ''}`}
              onClick={() => goToSlide(index)}
              aria-label={`Go to slide ${index + 1}`}
            />
          ))}
        </div>
      )}
    </div>
  );
}
