import { useState, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import api, { apiError } from '../api';
import { Poster } from './Movies';
import { Loader, ErrorMsg, Empty } from '../components/Feedback';

export default function SeoLanding() {
  const { city } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!city) return;
    setLoading(true);
    setError('');
    api
      .get(`/seo/movies-in/${encodeURIComponent(city)}`)
      .then(({ data }) => setData(data))
      .catch((err) => setError(apiError(err)))
      .finally(() => setLoading(false));
  }, [city]);

  if (loading) return <Loader label={`Loading movies in ${city}…`} />;
  if (error) return <ErrorMsg message={error} />;
  if (!data) return null;

  const seo = data.seo || {
    title: `Movies in ${city} | CineBook`,
    description: `Book movie tickets online in ${city}.`,
    keywords: ['movies', city, 'booking', 'tickets'],
  };

  return (
    <>
      <Helmet>
        <title>{seo.title}</title>
        <meta name="description" content={seo.description} />
        <meta name="keywords" content={seo.keywords?.join(', ')} />
      </Helmet>

      <section className="page">
        <h1>{seo.title}</h1>
        <p className="muted">{seo.description}</p>
        <p className="muted small" style={{ marginBottom: 16 }}>
          Found {data.count} movie{data.count !== 1 ? 's' : ''}
        </p>

        {data.movies?.length > 0 ? (
          <div className="movie-grid">
            {data.movies.map((movie) => (
              <Link key={movie._id} to={`/movies/${movie._id}`} className="movie-card">
                <Poster movie={movie} />
                <div className="movie-card-body">
                  <h3>{movie.title}</h3>
                  <p className="muted">
                    {movie.genre} · {movie.language}
                  </p>
                  <div className="movie-card-meta">
                    <span className="muted small">{movie.duration} min</span>
                    {movie.ratingCount > 0 && (
                      <span className="movie-card-rating">★ {movie.averageRating}/10</span>
                    )}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <Empty message={`No movies scheduled in ${city} yet.`} />
        )}
      </section>
    </>
  );
}
