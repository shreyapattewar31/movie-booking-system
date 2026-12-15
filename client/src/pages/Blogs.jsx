import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api, { apiError } from '../api';
import { Loader, ErrorMsg, Empty } from '../components/Feedback';

export default function Blogs() {
  const [blogs, setBlogs] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get('/blogs/search/categories')
      .then(({ data }) => setCategories(data.categories || []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    setLoading(true);
    setError('');
    const params = { page, limit: 10 };
    if (selectedCategory) params.category = selectedCategory;
    if (search) params.search = search;

    api
      .get('/blogs', { params })
      .then(({ data }) => {
        setBlogs(data.blogs || []);
        setPagination(data.pagination || {});
      })
      .catch((err) => setError(apiError(err)))
      .finally(() => setLoading(false));
  }, [page, selectedCategory, search]);

  return (
    <section className="page">
      <div className="page-head">
        <h1>CineBook Blog</h1>
        <input
          className="search"
          type="text"
          placeholder="Search blog posts…"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
        />
      </div>

      <div className="tabs" style={{ marginBottom: 20 }}>
        <button
          type="button"
          className={!selectedCategory ? 'tab active' : 'tab'}
          onClick={() => {
            setSelectedCategory('');
            setPage(1);
          }}
        >
          All
        </button>
        {categories.map((cat) => (
          <button
            key={cat}
            type="button"
            className={selectedCategory === cat ? 'tab active' : 'tab'}
            onClick={() => {
              setSelectedCategory(cat);
              setPage(1);
            }}
          >
            {cat}
          </button>
        ))}
      </div>

      {error && <ErrorMsg message={error} />}
      {loading ? (
        <Loader label="Loading blogs…" />
      ) : blogs.length === 0 ? (
        <Empty message="No blog posts found." />
      ) : (
        <>
          <div className="blog-grid">
            {blogs.map((blog) => (
              <Link key={blog._id} to={`/blogs/${blog.slug}`} className="blog-card">
                {blog.coverImage?.url && (
                  <img
                    src={blog.coverImage.url}
                    alt={blog.coverImage.alt || blog.title}
                    className="blog-cover"
                  />
                )}
                <div className="blog-body">
                  <span className="badge badge-warning">{blog.category}</span>
                  <h3 style={{ marginTop: 8 }}>{blog.title}</h3>
                  <p className="muted small">{blog.excerpt}</p>
                  <div className="blog-meta muted small">
                    <span>{blog.readingTime || 1} min read</span>
                    <span>{blog.viewCount || 0} views</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>

          {pagination.pages > 1 && (
            <div className="pagination">
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => setPage(Math.max(1, page - 1))}
                disabled={page === 1}
              >
                ← Previous
              </button>
              <span className="muted small">
                Page {page} of {pagination.pages}
              </span>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => setPage(Math.min(pagination.pages, page + 1))}
                disabled={page === pagination.pages}
              >
                Next →
              </button>
            </div>
          )}
        </>
      )}
    </section>
  );
}
