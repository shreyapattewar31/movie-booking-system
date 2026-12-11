import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { apiError } from '../api';
import { Empty, ErrorMsg, Loader } from '../components/Feedback';
import Pagination from '../components/Pagination';

export default function Blogs() {
  const [blogs, setBlogs] = useState([]);
  const [tag, setTag] = useState('');
  const [q, setQ] = useState('');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true);
    const params = { page };
    if (tag) params.tag = tag;
    if (q.trim()) params.q = q.trim();
    api
      .get('/blogs', { params })
      .then(({ data }) => {
        setBlogs(data.blogs);
        setPagination(data.pagination);
      })
      .catch((err) => setError(apiError(err)))
      .finally(() => setLoading(false));
  }, [page, tag]);

  const search = (ev) => {
    ev.preventDefault();
    setPage(1);
    setLoading(true);
    api
      .get('/blogs', { params: { q: q.trim() || undefined, tag: tag || undefined, page: 1 } })
      .then(({ data }) => {
        setBlogs(data.blogs);
        setPagination(data.pagination);
      })
      .catch((err) => setError(apiError(err)))
      .finally(() => setLoading(false));
  };

  return (
    <section className="page">
      <div className="page-head">
        <div>
          <h1>Blogs</h1>
          <p className="muted">News, guides and what’s playing this week.</p>
        </div>
        <form className="search-bar" onSubmit={search}>
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search articles…"
          />
          <button className="btn">Search</button>
        </form>
      </div>

      {tag && (
        <button className="chip chip-active" onClick={() => { setTag(''); setPage(1); }}>
          #{tag} ✕
        </button>
      )}

      {error && <ErrorMsg message={error} onRetry={() => setPage((p) => p)} />}
      {loading ? (
        <Loader />
      ) : blogs.length === 0 ? (
        <Empty message="No blog posts yet. Check back soon!" />
      ) : (
        <div className="blog-grid">
          {blogs.map((b) => (
            <Link key={b.slug} to={`/blogs/${b.slug}`} className="blog-card">
              <div className="blog-cover" style={b.coverImage ? { backgroundImage: `url(${b.coverImage})` } : undefined}>
                <span>{new Date(b.publishedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
              </div>
              <div className="blog-body">
                <h3>{b.title}</h3>
                <p className="muted">{b.excerpt || b.title}</p>
                <div className="chip-row">
                  {(b.tags || []).slice(0, 3).map((t) => (
                    <span key={t} className="chip">#{t}</span>
                  ))}
                </div>
                <small className="muted">By {b.authorName}</small>
              </div>
            </Link>
          ))}
        </div>
      )}
      <Pagination pagination={pagination} onPageChange={setPage} />
    </section>
  );
}
