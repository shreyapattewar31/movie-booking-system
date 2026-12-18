import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api, { apiError } from '../api';
import { Empty, ErrorMsg, Loader } from '../components/Feedback';

export default function KeywordPage() {
  const { slug } = useParams();
  const kw = decodeURIComponent(slug || '').toLowerCase();
  const [movies, setMovies] = useState([]);
  const [blogs, setBlogs] = useState([]);
  const [relatedKeywords, setRelatedKeywords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true);
    setError('');
    Promise.all([
      api.get('/movies', { params: { keyword: kw } }),
      api.get('/blogs', { params: { tag: kw } }),
      api.get('/blogs/keywords'),
    ])
      .then(([moviesRes, blogsRes, kwRes]) => {
        setMovies(moviesRes.data.movies || []);
        setBlogs(blogsRes.data.blogs || []);
        // Show related keywords (excluding current)
        const related = (kwRes.data.keywords || []).filter((k) => k.keyword !== kw).slice(0, 15);
        setRelatedKeywords(related);
      })
      .catch((err) => setError(apiError(err)))
      .finally(() => setLoading(false));
  }, [kw]);

  return (
    <section className="page">
      <div className="page-head">
        <div>
          <Link to="/keywords" className="small" style={{ display: 'inline-block', marginBottom: 8 }}>
            ← All keywords
          </Link>
          <h1>"{kw}" in movies & blogs</h1>
          <p className="muted">
            {movies.length} movie{movies.length !== 1 ? 's' : ''} · {blogs.length} blog
            {blogs.length !== 1 ? 's' : ''}
          </p>
        </div>
      </div>

      {relatedKeywords.length > 0 && (
        <div style={{ marginBottom: 24 }}>
          <span className="ticket-label">Related keywords</span>
          <div className="chip-row">
            {relatedKeywords.map((k) => (
              <Link
                key={k.keyword}
                to={`/keywords/${encodeURIComponent(k.keyword)}`}
                className="chip"
              >
                #{k.keyword} <span className="muted small">({k.count})</span>
              </Link>
            ))}
          </div>
        </div>
      )}

      {error && <ErrorMsg message={error} />}
      {loading ? (
        <Loader />
      ) : (
        <>
          <h2>Movies</h2>
          {movies.length === 0 ? (
            <Empty message="No movies match this keyword." />
          ) : (
            <div className="movie-grid">
              {movies.map((m) => (
                <Link key={m._id} to={`/movies/${m._id}`} className="movie-card">
                  <div className="poster" style={m.posterUrl ? { backgroundImage: `url(${m.posterUrl})` } : undefined}>
                    {!m.posterUrl && <span>{m.title}</span>}
                  </div>
                  <h3>{m.title}</h3>
                  <p className="muted small">{m.genre} · {m.language}</p>
                </Link>
              ))}
            </div>
          )}

          <h2>Blogs</h2>
          {blogs.length === 0 ? (
            <Empty message="No blogs with this tag yet." />
          ) : (
            <div className="blog-grid">
              {blogs.map((b) => (
                <Link key={b.slug} to={`/blogs/${b.slug}`} className="blog-card">
                  <div className="blog-body">
                    <h3>{b.title}</h3>
                    <p className="muted">{b.excerpt || b.title}</p>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </>
      )}
    </section>
  );
}
