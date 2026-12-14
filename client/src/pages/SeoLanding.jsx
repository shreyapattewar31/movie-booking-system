import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';

export default function SeoLanding() {
  const { city } = useParams(); // city parameter from /movies-in/:city
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!city) return;
    
    // Fetch movies available in the city
    const endpoint = `/api/seo/movies-in/${city}`;
    fetch(endpoint)
      .then((r) => r.json())
      .then((data) => setData(data))
      .finally(() => setLoading(false))
      .catch(console.error);
  }, [city]);

  if (loading) return <div style={{ textAlign: 'center', padding: '40px' }}>⏳ Loading...</div>;
  if (!data || !data.movies) return <div style={{ textAlign: 'center', padding: '40px' }}>No movies found in {city}.</div>;

  const seo = data.seo || { 
    title: `Movies in ${city} - Book Tickets Online | CineBook`,
    description: `Book movie tickets online in ${city}. Find the latest movies, showtimes, and theatres. Easy online booking with CineBook.`,
    keywords: ['movies', city, 'booking', 'tickets', 'theatre']
  };

  return (
    <>
      <Helmet>
        <title>{seo.title}</title>
        <meta name="description" content={seo.description} />
        <meta name="keywords" content={seo.keywords?.join(', ')} />
        <meta property="og:title" content={seo.title} />
        <meta property="og:description" content={seo.description} />
        <script type="application/ld+json">
          {JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'CollectionPage',
            name: seo.title,
            description: seo.description,
            itemListElement: data.movies.map((movie, idx) => ({
              '@type': 'Movie',
              position: idx + 1,
              name: movie.title,
              image: movie.poster,
              rating: movie.rating,
            })),
          })}
        </script>
      </Helmet>

      <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '40px 20px' }}>
        <h1 style={{ marginBottom: '10px' }}>{seo.title}</h1>
        <p style={{ color: '#666', marginBottom: '30px' }}>{seo.description}</p>

        <div style={{ marginBottom: '20px', color: '#999', fontSize: '14px' }}>
          Found {data.count} movie{data.count !== 1 ? 's' : ''}
        </div>

        {data.movies && data.movies.length > 0 ? (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))',
              gap: '20px',
            }}
          >
            {data.movies.map((movie) => (
              <div
                key={movie._id}
                style={{
                  backgroundColor: '#f5f5f5',
                  borderRadius: '8px',
                  overflow: 'hidden',
                  transition: 'transform 0.2s',
                  cursor: 'pointer',
                }}
                onMouseEnter={(e) => (e.currentTarget.style.transform = 'scale(1.05)')}
                onMouseLeave={(e) => (e.currentTarget.style.transform = 'scale(1)')}
              >
                <img
                  src={movie.poster}
                  alt={movie.title}
                  style={{ width: '100%', height: '220px', objectFit: 'cover' }}
                />
                <div style={{ padding: '12px' }}>
                  <h3 style={{ fontSize: '14px', fontWeight: 'bold', margin: '8px 0' }}>
                    {movie.title}
                  </h3>
                  {movie.rating && (
                    <p style={{ fontSize: '12px', color: '#E50914', margin: '4px 0' }}>
                      ⭐ {movie.rating}/10
                    </p>
                  )}
                  {movie.language && (
                    <p style={{ fontSize: '12px', color: '#666', margin: '4px 0' }}>
                      🎬 {movie.language}
                    </p>
                  )}
                  {movie.formats && (
                    <p style={{ fontSize: '11px', color: '#999', margin: '4px 0' }}>
                      {movie.formats.join(', ')}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div style={{ textAlign: 'center', padding: '40px', backgroundColor: '#f5f5f5', borderRadius: '8px' }}>
            No movies found in this category.
          </div>
        )}
      </div>
    </>
  );
}
