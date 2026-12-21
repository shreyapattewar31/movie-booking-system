import { useEffect, useState, useCallback } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import api, { apiError } from '../api';
import { Poster } from './Movies';
import { Loader, ErrorMsg, Empty } from '../components/Feedback';
import './ExploreMovies.css';

const STOP_WORDS = new Set([
  'movies', 'movie', 'films', 'film', 'in', 'and', 'the', 'for', 'book', 'tickets',
  'online', 'showing', 'now', 'cinema', 'cinemas', 'watch', 'latest', 'new',
]);

/** Build a canonical explore slug from filter values, mirroring the backend. */
const buildExploreSlug = ({ language, genre, city, status }) => {
  const parts = [];
  if (language) parts.push(language.toLowerCase().replace(/\s+/g, '-'));
  if (genre) parts.push(genre.toLowerCase().replace(/\s+/g, '-'));
  parts.push('movies');
  if (city) parts.push(city.toLowerCase().replace(/\s+/g, '-'));
  if (status === 'upcoming') parts.push('upcoming');
  return parts.filter(Boolean).join('-');
};

const labelFor = (value) =>
  value
    .split('-')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');

export default function ExploreMovies() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const [options, setOptions] = useState({ cities: [], genres: [], languages: [] });
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeFilters, setActiveFilters] = useState({ city: '', genre: '', language: '', status: '' });

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [optRes, dataRes] = await Promise.all([
        api.get('/explore/options'),
        api.get(`/explore/${encodeURIComponent(slug || '')}`),
      ]);
      setOptions(optRes.data);
      setData(dataRes.data);
      setActiveFilters(dataRes.data.filters || {});
    } catch (err) {
      setError(apiError(err));
    } finally {
      setLoading(false);
    }
  }, [slug]);

  useEffect(() => {
    load();
  }, [load]);

  const goToFilter = (key, value) => {
    const next = { ...activeFilters, [key]: value, status: key === 'status' ? value : activeFilters.status };
    const slug = buildExploreSlug(next);
    navigate(`/explore/${encodeURIComponent(slug)}`);
  };

  const seo = data?.seo || {
    title: 'Movies | CineBook',
    metaDescription: 'Browse and book movie tickets online. Latest releases, showtimes and theatres near you.',
    h1: 'Movies',
    introText: 'Discover the latest movies and book tickets online.',
    canonicalPath: '/explore/movies',
    relatedKeywords: [],
  };

  const cityLabel = activeFilters.city ? labelFor(activeFilters.city) : '';
  const genreLabel = activeFilters.genre ? labelFor(activeFilters.genre) : '';
  const languageLabel = activeFilters.language ? labelFor(activeFilters.language) : '';

  const breadcrumbPath = [];
  if (cityLabel) breadcrumbPath.push({ label: cityLabel, key: 'city' });
  if (languageLabel) breadcrumbPath.push({ label: languageLabel + ' Movies', key: 'lang' });
  if (genreLabel) breadcrumbPath.push({ label: genreLabel + ' Movies', key: 'genre' });

  const movies = data?.movies || [];
  const hasMovies = movies.length > 0;

  return (
    <>
      <Helmet>
        <title>{seo.title}</title>
        <meta name="description" content={seo.metaDescription} />
        <meta name="keywords" content={seo.relatedKeywords.join(', ')} />
        <link rel="canonical" href={typeof window !== 'undefined' ? window.location.origin + seo.canonicalPath : seo.canonicalPath} />
      </Helmet>

      <section className="explore-page">
        {/* Header / Hero */}
        <div className="explore-hero">
          <div className="explore-container">
            <div className="explore-breadcrumbs">
              <Link to="/" className="crumb">Home</Link>
              <span className="crumb-sep">›</span>
              <Link to="/movies" className="crumb">Movies</Link>
              {breadcrumbPath.length > 0 && (
                <>
                  <span className="crumb-sep">›</span>
                  {breadcrumbPath.map((b, i) => (
                    <>
                      <span className="crumb-sep">›</span>
                      <span className="crumb crumb-current">{b.label}</span>
                    </>
                  ))}
                </>
              )}
            </div>
            <h1 className="explore-h1">{seo.h1}</h1>
            <p className="explore-intro">{seo.introText}</p>

            {/* Filter chips row */}
            <div className="explore-filter-chips">
              <div className="chip-group">
                <span className="chip-group-label">Language</span>
                <div className="chip-list">
                  {options.languages.map((lang) => {
                    const active = activeFilters.language === lang;
                    return (
                      <button
                        key={lang}
                        type="button"
                        className={`chip ${active ? 'chip-active' : ''}`}
                        onClick={() => goToFilter('language', lang)}
                      >
                        {lang}
                      </button>
                    );
                  })}
                </div>
              </div>
              <div className="chip-group">
                <span className="chip-group-label">Genre</span>
                <div className="chip-list">
                  {options.genres.map((gen) => {
                    const active = activeFilters.genre === gen;
                    return (
                      <button
                        key={gen}
                        type="button"
                        className={`chip ${active ? 'chip-active' : ''}`}
                        onClick={() => goToFilter('genre', gen)}
                      >
                        {gen}
                      </button>
                    );
                  })}
                </div>
              </div>
              <div className="chip-group">
                <span className="chip-group-label">City</span>
                <div className="chip-list">
                  {options.cities.map((cty) => {
                    const active = activeFilters.city === cty;
                    return (
                      <button
                        key={cty}
                        type="button"
                        className={`chip ${active ? 'chip-active' : ''}`}
                        onClick={() => goToFilter('city', cty)}
                      >
                        {cty}
                      </button>
                    );
                  })}
                </div>
              </div>
              <div className="chip-group">
                <span className="chip-group-label">Status</span>
                <div className="chip-list">
                  <button
                    type="button"
                    className={`chip ${activeFilters.status === 'now' || !activeFilters.status ? 'chip-active' : ''}`}
                    onClick={() => goToFilter('status', 'now')}
                  >
                    Now Showing
                  </button>
                  <button
                    type="button"
                    className={`chip ${activeFilters.status === 'upcoming' ? 'chip-active' : ''}`}
                    onClick={() => goToFilter('status', 'upcoming')}
                  >
                    Upcoming
                  </button>
                </div>
              </div>
              <button
                type="button"
                className="btn btn-outline btn-sm explore-reset"
                onClick={() => navigate('/explore/movies')}
              >
                Clear all
              </button>
            </div>
          </div>
        </div>

        {error && <ErrorMsg message={error} onRetry={load} />}

        {loading ? (
          <div className="explore-container" style={{ paddingTop: 40 }}>
            <Loader label="Loading…" />
          </div>
        ) : (
          <>
            {/* Movie Grid */}
            <div className="explore-container">
              <div className="explore-results-head">
                <span className="results-count">
                  {data?.count} movie{data?.count !== 1 ? 's' : ''} found
                </span>
              </div>

              {hasMovies ? (
                <div className="movie-grid">
                  {movies.map((m) => (
                    <div key={m._id} style={{ position: 'relative' }}>
                      <Link to={`/movies/${m._id}`} className="movie-card">
                        <div style={{ position: 'relative', aspectRatio: '2/3', overflow: 'hidden', borderRadius: '10px', backgroundColor: '#131924' }}>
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
                    </div>
                  ))}
                </div>
              ) : (
                <Empty
                  message={
                    activeFilters.city || activeFilters.language || activeFilters.genre
                      ? `No movies match "${seo.h1}" right now.`
                      : 'No movies available yet.'
                  }
                >
                  <div style={{ marginTop: 14, display: 'flex', gap: 10, flexWrap: 'wrap', justifyContent: 'center' }}>
                    {seo.relatedKeywords.slice(0, 6).map((kw) => (
                      <button
                        key={kw}
                        type="button"
                        className="chip"
                        onClick={() => navigate(`/explore/${encodeURIComponent(kw)}`)}
                      >
                        {labelFor(kw)}
                      </button>
                    ))}
                  </div>
                </Empty>
              )}
            </div>

            {/* Related Keywords / Explore More */}
            {seo.relatedKeywords && seo.relatedKeywords.length > 0 && (
              <div className="explore-container" style={{ marginTop: 40 }}>
                <h2 className="explore-section-title">Explore More</h2>
                <p className="muted small" style={{ marginBottom: 14 }}>
                  Discover related movies near you
                </p>
                <div className="chip-row related-chip-row">
                  {seo.relatedKeywords.map((kw) => (
                    <Link
                      key={kw}
                      to={`/explore/${encodeURIComponent(kw)}`}
                      className="chip chip-outline"
                    >
                      {labelFor(kw)}
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </section>
    </>
  );
}
