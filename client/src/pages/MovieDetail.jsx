import { useEffect, useState } from 'react';
import { Link, useLocation, useParams, useNavigate } from 'react-router-dom';
import api, { apiError } from '../api';
import { useAuth } from '../context/AuthContext';
import { useLocationContext } from '../context/LocationContext';
import { Loader, ErrorMsg } from '../components/Feedback';
import WishlistButton from '../components/WishlistButton';
import InterestedButton from '../components/InterestedButton';
import RatingModal from '../components/RatingModal';
import TopReviews from '../components/TopReviews';
import { Poster } from './Movies';
import CastCrewCarousel from '../components/CastCrewCarousel';

export default function MovieDetail() {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { location: userLocation } = useLocationContext();
  const [movie, setMovie] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [related, setRelated] = useState([]);
  const [showRatingModal, setShowRatingModal] = useState(false);
  const [reviewsRefresh, setReviewsRefresh] = useState(0);

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get(`/movies/${id}`);
      setMovie(data.movie);
      const genreToken = String(data.movie.genre || '').split('/')[0].trim().toLowerCase();
      if (genreToken) {
        api
          .get('/movies', { params: { keyword: genreToken } })
          .then(({ data: rel }) =>
            setRelated((rel.movies || []).filter((m) => m._id !== id).slice(0, 6))
          )
          .catch(() => setRelated([]));
      }
    } catch (err) {
      setError(apiError(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [id]);

  const handleBookTickets = () => {
    const params = new URLSearchParams();
    if (userLocation?.city) params.append('city', userLocation.city);
    navigate(`/movies/${id}/buytickets?${params.toString()}`);
  };

  if (loading) return <Loader label="Loading movie…" />;
  if (error) return <ErrorMsg message={error} onRetry={load} />;
  if (!movie) return null;

  return (
    <section>
      {/* Hero Backdrop */}
      <div
        style={{
          backgroundImage: movie.posterUrl ? `linear-gradient(135deg, rgba(0,0,0,0.6) 0%, rgba(0,0,0,0.8) 100%), url(${movie.posterUrl})` : 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundAttachment: 'fixed',
          padding: '40px 0',
          marginBottom: '40px',
          borderRadius: '12px',
        }}
      >
        <div className="container" style={{ display: 'flex', gap: '32px', alignItems: 'flex-end' }}>
          <div style={{ flex: '0 0 auto', display: 'none' }}>
            <Poster movie={movie} large />
          </div>
          <div style={{ flex: 1, color: 'white' }}>
            <div className="movie-detail-title-row" style={{ alignItems: 'center' }}>
              <h1 style={{ color: 'white', marginBottom: '12px' }}>{movie.title}</h1>
              <WishlistButton movieId={movie._id} variant="full" />
            </div>
            <p className="chips">
              <span className="chip" style={{ backgroundColor: 'rgba(255,255,255,0.2)', color: 'white' }}>{movie.genre}</span>
              <span className="chip" style={{ backgroundColor: 'rgba(255,255,255,0.2)', color: 'white' }}>{movie.language}</span>
              <span className="chip" style={{ backgroundColor: 'rgba(255,255,255,0.2)', color: 'white' }}>{movie.duration} min</span>
              {movie.ratingCount > 0 && (
                <span className="chip chip-rating" style={{ backgroundColor: 'rgba(255, 215, 0, 0.3)', color: '#ffd700' }}>
                  ★ {movie.averageRating}/10 ({movie.ratingCount} rating{movie.ratingCount === 1 ? '' : 's'})
                </span>
              )}
            </p>
            <button
              onClick={handleBookTickets}
              style={{
                backgroundColor: '#F84464',
                color: 'white',
                border: 'none',
                padding: '12px 32px',
                fontSize: '16px',
                fontWeight: '600',
                borderRadius: '6px',
                marginTop: '16px',
                cursor: 'pointer',
                transition: 'background-color 0.3s',
              }}
              onMouseEnter={(e) => e.target.style.backgroundColor = '#E63852'}
              onMouseLeave={(e) => e.target.style.backgroundColor = '#F84464'}
            >
              Book tickets
            </button>
          </div>
        </div>
      </div>

      <div className="movie-detail" style={{ marginBottom: '40px' }}>
        <div style={{ flex: 1 }}>
          <h3 className="about-heading">About the movie</h3>
          <p className="description">{movie.description}</p>

          {(movie.keywords?.length > 0 || movie.genre || movie.language) && (
            <p className="chip-row">
              {[
                ...new Set([
                  ...(movie.keywords || []),
                  ...String(movie.genre || '').split('/'),
                  movie.language,
                ]),
              ]
                .filter(Boolean)
                .map((kw) => (
                  <Link key={kw} to={`/keywords/${encodeURIComponent(String(kw).trim().toLowerCase())}`} className="chip chip-link">
                    #{String(kw).trim().toLowerCase()}
                  </Link>
                ))}
            </p>
          )}
        </div>
      </div>

      {/* Interest & Rate now Section */}
      <div style={{ marginBottom: '40px', display: 'flex', gap: '16px', alignItems: 'center', flexWrap: 'wrap' }}>
        <InterestedButton
          movieId={movie._id}
          initialInterested={movie.userInterested}
          initialCount={movie.interestedCount}
          onAuthRequired={() => navigate('/login', { state: { from: location.pathname } })}
        />
        <button
          className="btn btn-primary"
          onClick={() => setShowRatingModal(true)}
          title={user ? 'Rate & Review this movie' : 'Log in to rate & review'}
          disabled={!user}
        >
          Rate now
        </button>
      </div>

      {/* Rating Modal */}
      {showRatingModal && (
        <RatingModal
          movieId={movie._id}
          onClose={() => setShowRatingModal(false)}
          onSubmitSuccess={() => {
            setReviewsRefresh(r => r + 1);
            load();
          }}
        />
      )}

      {/* Cast Carousel - Below the rating section */}
      {movie.cast && movie.cast.length > 0 && (
        <CastCrewCarousel title="Cast" items={movie.cast} type="cast" />
      )}

      {/* Top Reviews & Trending Hashtags */}
      <TopReviews movieId={movie._id} key={reviewsRefresh} />

      {/* Crew Carousel */}
      {movie.crew && movie.crew.length > 0 && (
        <CastCrewCarousel title="Crew" items={movie.crew} type="crew" />
      )}

      {/* Related Movies */}
      {related.length > 0 && (
        <>
          <h2 className="section-title">You might also like</h2>
          <div className="movie-grid">
            {related.map((m) => (
              <Link key={m._id} to={`/movies/${m._id}`} className="movie-card">
                <Poster movie={m} />
                <h3>{m.title}</h3>
                <p className="muted small">{m.genre} · {m.language}</p>
              </Link>
            ))}
          </div>
        </>
      )}
    </section>
  );
}
