import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import './CastCrewCarousel.css';

// Helper to generate slug from name if not provided
const generateSlug = (name) => {
  if (!name) return 'unknown';
  return name
    .toLowerCase()
    .trim()
    .replace(/\s+/g, '-')
    .replace(/[^\w-]/g, '')
    .replace(/-+/g, '-');
};

export default function CastCrewCarousel({ title, items, type = 'cast' }) {
  const scrollRef = useRef(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);

  const checkScroll = () => {
    if (scrollRef.current) {
      const { scrollLeft, scrollWidth, clientWidth } = scrollRef.current;
      setCanScrollLeft(scrollLeft > 0);
      setCanScrollRight(scrollLeft < scrollWidth - clientWidth - 10);
    }
  };

  const scroll = (direction) => {
    if (scrollRef.current) {
      const scrollAmount = 300;
      scrollRef.current.scrollBy({
        left: direction === 'left' ? -scrollAmount : scrollAmount,
        behavior: 'smooth',
      });
      setTimeout(checkScroll, 100);
    }
  };

  if (!items || items.length === 0) {
    return null;
  }

  return (
    <div className="cast-crew-carousel-container">
      <h3 className="carousel-title">{title}</h3>

      <div className="carousel-wrapper">
        {canScrollLeft && (
          <button
            className="carousel-nav carousel-nav-left"
            onClick={() => scroll('left')}
            aria-label="Scroll left"
          >
            ❮
          </button>
        )}

        <div
          className="cast-crew-carousel"
          ref={scrollRef}
          onScroll={checkScroll}
        >
          {items.map((person, idx) => {
            // Fallback: use provided slug or generate from name
            const personSlug = person.slug || generateSlug(person.name);
            const hasPhoto = person.photoUrl && person.photoUrl.trim().length > 0;

            return (
              <Link
                key={personSlug || idx}
                to={`/person/${personSlug}`}
                className="cast-crew-card"
              >
                <div className="cast-crew-portrait">
                  {hasPhoto ? (
                    <img
                      src={person.photoUrl}
                      alt={person.name}
                      className="portrait-img"
                      onError={(e) => {
                        // Fallback if image fails to load
                        e.target.style.display = 'none';
                      }}
                    />
                  ) : (
                    <div className="portrait-fallback">{person.name?.charAt(0) || '?'}</div>
                  )}
                </div>
                <h4 className="cast-crew-name">{person.name}</h4>
                {type === 'cast' && person.characterOrCredit && (
                  <p className="cast-crew-role">{person.characterOrCredit}</p>
                )}
                {type === 'crew' && person.roles && (
                  <p className="cast-crew-role">{person.roles.join(', ')}</p>
                )}
              </Link>
            );
          })}
        </div>

        {canScrollRight && (
          <button
            className="carousel-nav carousel-nav-right"
            onClick={() => scroll('right')}
            aria-label="Scroll right"
          >
            ❯
          </button>
        )}
      </div>
    </div>
  );
}
