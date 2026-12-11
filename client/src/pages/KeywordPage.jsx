import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api, { apiError } from '../api';
import { Empty, ErrorMsg, Loader } from '../components/Feedback';

export default function KeywordPage() {
  const { keyword } = useParams();
  const kw = decodeURIComponent(keyword || '').toLowerCase();
  const [movies, setMovies] = useState([]);
  const [blogs, setBlogs] = useState([]);
  const [allKeywords, setAllKeywords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true);
    setError('');
    Promise.all([
      api.get('/movies', { params: { keyword: kw } }),
      api.get('/blogs', { params: { tag: kw } }),
      api.get('/movies/keywords'),
    ])
      .then(([moviesRes, blogsRes, kwRes]) => {
        setMovies(moviesRes.data.movies || []);
        setBlogs(blogsRes.data.blogs || []);
        setAllKeywords(kwRes.data.keywords || []);
      })
      .catch((err) => setError(apiError(err)))
      .finally(() => setLoading(false));
  }, [kw]);

  return (
    <section className="page">
      <div className="page-head">
        <div>
          <h1>“{kw}” movies & blogs</h1>
          <p className="muted">Everything tagged with this keyword.</p>
        </div>
      </div>

      <div className="chip-row">
        {allKeywords.slice(0, 24).map((k) => (
          <Link key={k.keyword} to={`/keyword/${encodeURIComponent(k.keyword)}`} className={`chip ${k.keyword === kw ? 'chip-active' : ''}`}>
            #{k.keyword} ({k.count})
          </Link>
        ))}
      </div>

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
