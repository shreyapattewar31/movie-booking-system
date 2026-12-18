import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api, { apiError } from '../api';
import { useLocationContext } from '../context/LocationContext';
import { Loader, ErrorMsg, Empty } from '../components/Feedback';
import WishlistButton from '../components/WishlistButton';
import HeroCarousel from '../components/HeroCarousel';
import Pagination from '../components/Pagination';

const LANGUAGES = [
  'All',
  'Hindi',
  'English',
  'Marathi',
  'Tamil',
  'Telugu',
  'Malayalam',
  'Kannada',
  'Bengali',
  'Japanese',
];

const GENRES = [
  'All',
  'Comedy',
  'Action',
  'Drama',
  'Romance',
  'Thriller',
  'Horror',
  'Sci-Fi',
  'Animation',
  'Musical',
];

export const Poster = ({ movie, large }) => {
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgError(false);
  }, [movie.posterUrl]);

  return movie.posterUrl && !imgError ? (
    <img
      className={large ? 'poster poster-lg' : 'poster'}
      src={movie.posterUrl}
      alt={movie.title}
      onError={() => setImgError(true)}
      style={{ display: 'block', width: '100%', height: 'auto' }}
    />
  ) : (
    <div className={large ? 'poster poster-lg poster-fallback' : 'poster poster-fallback'}>
      <span>{movie.title?.[0]}</span>
    </div>
  );
};

const formatShowDateLabel = (d) =>
  new Date(`${d}T00:00:00`).toLocaleDateString(undefined, {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  });

export default function Movies() {
  const {
    location,
    locationLabel,
    nearbyTheatres,
    locating,
    promptLocation,
    setPickerOpen,
  } = useLocationContext();
  const [movies, setMovies] = useState([]);
  const [availableDates, setAvailableDates] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [language, setLanguage] = useState('All');
  const [genre, setGenre] = useState('All');
  const [showDate, setShowDate] = useState('All');
  const [city, setCity] = useState('All');
  const [cities, setCities] = useState([]);
  const [recommended, setRecommended] = useState([]);
  const [page, setPage] = useState(1);
  const [openMenu, setOpenMenu] = useState(null); // 'language' | 'genre' | 'date' | 'city' | null
  const filterBarRef = useRef(null);

  const load = async (targetPage = page) => {
    setLoading(true);
    setError('');
    try {
      const params = { page: targetPage, limit: 8 };
      if (search.trim()) params.search = search.trim();
      if (language !== 'All') params.language = language;
      if (genre !== 'All') params.genre = genre;
      if (showDate !== 'All') params.date = showDate;
      if (city !== 'All') params.city = city;
      const { data } = await api.get('/movies', { params });
      setMovies(data.movies);
      setAvailableDates(data.availableDates || []);
      setPagination(data.pagination || null);
    } catch (err) {
      setError(apiError(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      load(page);
    }, 150);
    return () => clearTimeout(timer);
  }, [page, search, language, genre, showDate, city]);

  useEffect(() => {
    api
      .get('/theatres')
      .then(({ data }) => setCities(data.cities || []))
      .catch(() => setCities([]));
    api
      .get('/movies/recommended')
      .then(({ data }) => setRecommended(data.movies || []))
      .catch(() => setRecommended([]));
  }, []);

  useEffect(() => {
    const onDocClick = (e) => {
      if (filterBarRef.current && !filterBarRef.current.contains(e.target)) {
        setOpenMenu(null);
      }
    };
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setOpenMenu(null);
    };
    document.addEventListener('mousedown', onDocClick);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onDocClick);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  const hasFilters =
    language !== 'All' || genre !== 'All' || showDate !== 'All' || city !== 'All' || search.trim() !== '';

  const resetFilters = () => {
    setLanguage('All');
    setGenre('All');
    setShowDate('All');
    setCity('All');
    setSearch('');
    setPage(1);
    setOpenMenu(null);
  };

  return (
    <section>
      <div className="page-head">
        <h1>Now Showing</h1>
        <input
          className="search"
          placeholder="Search by title, genre or language…"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
        />
      </div>

      {/* Hero Carousel */}
      {!hasFilters && movies.length > 0 && (
        <HeroCarousel movies={movies.slice(0, 5)} />
      )}

      <div className="filter-bar" ref={filterBarRef}>
        <div className="filter-dropdown">
          <button
            type="button"
            className={`filter-btn ${city !== 'All' ? 'active' : ''}`}
            onClick={() => setOpenMenu((m) => (m === 'city' ? null : 'city'))}
            aria-expanded={openMenu === 'city'}
          >
            <span>{city === 'All' ? 'City' : `City: ${city}`}</span>
            <span className="filter-caret">▾</span>
          </button>
          {openMenu === 'city' && (
            <div className="filter-panel" role="listbox" aria-label="Filter by city">
              <div className="filter-panel-title">Choose or type your city</div>
              <input
                type="text"
                placeholder="Type city name & press Enter..."
                defaultValue={city === 'All' ? '' : city}
                style={{ width: '100%', marginBottom: 10, padding: '7px 10px', borderRadius: 6 }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    const val = e.currentTarget.value.trim();
                    setCity(val || 'All');
                    setPage(1);
                    setOpenMenu(null);
                  }
                }}
              />
              <div className="filter-options">
                {['All', ...cities].map((c) => (
                  <button
                    key={c}
                    type="button"
                    className={`filter-chip ${city === c ? 'selected' : ''}`}
                    onClick={() => {
                      setCity(c);
                      setPage(1);
                      setOpenMenu(null);
                    }}
                  >
                    {c === 'All' ? 'All Cities' : c}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="filter-dropdown">
          <button
            type="button"
            className={`filter-btn ${language !== 'All' ? 'active' : ''}`}
            onClick={() => setOpenMenu((m) => (m === 'language' ? null : 'language'))}
            aria-expanded={openMenu === 'language'}
          >
            <span>{language === 'All' ? 'Language' : `Language: ${language}`}</span>
            <span className="filter-caret">▾</span>
          </button>
          {openMenu === 'language' && (
            <div className="filter-panel" role="listbox" aria-label="Filter by language">
              <div className="filter-panel-title">Explore Languages</div>
              <div className="filter-options">
                {LANGUAGES.map((lang) => (
                  <button
                    key={lang}
                    type="button"
                    className={`filter-chip ${language === lang ? 'selected' : ''}`}
                    onClick={() => {
                      setLanguage(lang);
                      setPage(1);
                      setOpenMenu(null);
                    }}
                  >
                    {lang}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="filter-dropdown">
          <button
            type="button"
            className={`filter-btn ${genre !== 'All' ? 'active' : ''}`}
            onClick={() => setOpenMenu((m) => (m === 'genre' ? null : 'genre'))}
            aria-expanded={openMenu === 'genre'}
          >
            <span>{genre === 'All' ? 'Genre' : `Genre: ${genre}`}</span>
            <span className="filter-caret">▾</span>
          </button>
          {openMenu === 'genre' && (
            <div className="filter-panel" role="listbox" aria-label="Filter by genre">
              <div className="filter-panel-title">Explore Genres</div>
              <div className="filter-options">
                {GENRES.map((g) => (
                  <button
                    key={g}
                    type="button"
                    className={`filter-chip ${genre === g ? 'selected' : ''}`}
                    onClick={() => {
                      setGenre(g);
                      setPage(1);
                      setOpenMenu(null);
                    }}
                  >
                    {g}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="filter-dropdown">
          <button
            type="button"
            className={`filter-btn ${showDate !== 'All' ? 'active' : ''}`}
            onClick={() => setOpenMenu((m) => (m === 'date' ? null : 'date'))}
            aria-expanded={openMenu === 'date'}
          >
            <span>
              {showDate === 'All' ? 'Show Date' : `Date: ${formatShowDateLabel(showDate)}`}
            </span>
            <span className="filter-caret">▾</span>
          </button>
          {openMenu === 'date' && (
            <div className="filter-panel" role="listbox" aria-label="Filter by show date">
              <div className="filter-panel-title">Select Show Date</div>
              <div style={{ display: 'flex', gap: 8, marginBottom: 10 }}>
                <input
                  type="date"
                  value={showDate === 'All' ? '' : showDate}
                  onChange={(e) => {
                    setShowDate(e.target.value || 'All');
                    setPage(1);
                  }}
                  style={{ flex: 1, padding: '7px 10px', borderRadius: 6 }}
                />
                <button
                  type="button"
                  className="btn btn-sm"
                  onClick={() => setOpenMenu(null)}
                >
                  Done
                </button>
              </div>
              <div className="filter-options">
                <button
                  type="button"
                  className={`filter-chip ${showDate === 'All' ? 'selected' : ''}`}
                  onClick={() => {
                    setShowDate('All');
                    setPage(1);
                    setOpenMenu(null);
                  }}
                >
                  All Dates
                </button>
                {availableDates.map((d) => (
                  <button
                    key={d}
                    type="button"
                    className={`filter-chip ${showDate === d ? 'selected' : ''}`}
                    onClick={() => {
                      setShowDate(d);
                      setPage(1);
                      setOpenMenu(null);
                    }}
                  >
                    {formatShowDateLabel(d)}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {hasFilters && (
          <button type="button" className="btn btn-outline btn-sm" onClick={resetFilters}>
            Clear filters
          </button>
        )}
      </div>

      {!hasFilters && (
        <div className="nearby-banner">
          {nearbyTheatres.length > 0 ? (
            <>
              <div className="nearby-banner-head">
                <div>
                  <strong>📍 Theatres near {locationLabel}</strong>
                  {location.pincode && <span className="muted small"> · PIN {location.pincode}</span>}
                </div>
                <div className="nearby-banner-actions">
                  <button type="button" className="btn btn-outline btn-sm" onClick={() => setPickerOpen(true)}>
                    Change location
                  </button>
                  <Link className="btn btn-sm" to="/theatres">
                    All theatres →
                  </Link>
                </div>
              </div>
              <div className="nearby-strip">
                {nearbyTheatres.slice(0, 4).map((t) => (
                  <Link key={t._id} to="/theatres" className="nearby-pill-card">
                    <strong>{t.name}</strong>
                    <span className="muted small">
                      {t.area || t.city}
                      {t.distanceKm != null ? ` · ${t.distanceKm} km` : ''}
                    </span>
                  </Link>
                ))}
              </div>
            </>
          ) : (
            <div className="nearby-banner-head">
              <div>
                <strong>📍 Find real theatres near you</strong>
                <p className="muted small" style={{ margin: '2px 0 0' }}>
                  Allow location access or select your State, City, or PIN code (e.g. Katraj, Pune · 411046).
                </p>
              </div>
              <div className="nearby-banner-actions">
                <button
                  type="button"
                  className="btn btn-sm"
                  disabled={locating}
                  onClick={() => promptLocation({ askNotification: true })}
                >
                  {locating ? 'Locating…' : 'Allow Location'}
                </button>
                <button type="button" className="btn btn-outline btn-sm" onClick={() => setPickerOpen(true)}>
                  Choose City / PIN
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {!hasFilters && !loading && recommended.length > 0 && (
        <div className="recommended-section">
          <div className="recommended-head">
            <h2>{recommended[0]?.reason?.startsWith('Because') ? 'Recommended for you' : 'Popular right now'}</h2>
            <span className="muted small">{recommended[0]?.reason}</span>
          </div>
          <div className="recommended-row">
            {recommended.map((m) => (
              <div key={m._id} style={{ position: 'relative' }}>
                <Link to={`/movies/${m._id}`} className="recommended-card">
                  <Poster movie={m} />
                  <div className="recommended-card-body">
                    <h3>{m.title}</h3>
                    <p className="muted small">
                      {m.genre} · {m.language}
                    </p>
                    {m.ratingCount > 0 && <span className="movie-card-rating">★ {m.averageRating}/10</span>}
                  </div>
                </Link>
                <div style={{ position: 'absolute', top: '8px', right: '8px' }}>
                  <WishlistButton movieId={m._id} />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {loading && <Loader label="Loading movies…" />}
      {error && <ErrorMsg message={error} onRetry={() => load(page)} />}
      {!loading && !error && movies.length === 0 && (
        <Empty message="No movies match the selected filters." />
      )}
      <div className="movie-grid">
        {movies.map((m) => (
          <div key={m._id} style={{ position: 'relative' }}>
            <Link to={`/movies/${m._id}`} className="movie-card">
              <div style={{ position: 'relative', aspectRatio: '2/3', overflow: 'hidden', borderRadius: '8px', backgroundColor: '#f0f0f0' }}>
                <Poster movie={m} />
                {m.ratingCount > 0 && (
                  <div style={{
                    position: 'absolute',
                    bottom: '8px',
                    left: '8px',
                    backgroundColor: 'rgba(0, 0, 0, 0.75)',
                    color: '#ffd700',
                    padding: '4px 8px',
                    borderRadius: '4px',
                    fontSize: '12px',
                    fontWeight: '600',
                  }}>
                    ★ {m.averageRating}/10
                  </div>
                )}
              </div>
              <div className="movie-card-body">
                <h3 style={{ marginBottom: '4px', fontSize: '14px', fontWeight: '600' }}>{m.title}</h3>
                <p className="muted small" style={{ marginBottom: '8px' }}>{m.genre}</p>
                <p className="muted small">{m.duration} min · {m.language}</p>
              </div>
            </Link>
            <div style={{ position: 'absolute', top: '8px', right: '8px' }}>
              <WishlistButton movieId={m._id} />
            </div>
          </div>
        ))}
      </div>

      {!loading && !error && <Pagination pagination={pagination} onPageChange={setPage} />}
    </section>
  );
}