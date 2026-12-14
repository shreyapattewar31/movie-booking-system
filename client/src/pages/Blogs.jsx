import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';

export default function Blogs() {
  const [blogs, setBlogs] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // Fetch categories
    fetch('/api/blogs/search/categories')
      .then((r) => r.json())
      .then((data) => setCategories(data.categories || []))
      .catch(console.error);
  }, []);

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams();
    params.append('page', page);
    params.append('limit', 10);
    if (selectedCategory) params.append('category', selectedCategory);
    if (search) params.append('search', search);

    fetch(`/api/blogs?${params}`)
      .then((r) => r.json())
      .then((data) => {
        setBlogs(data.blogs || []);
        setPagination(data.pagination || {});
      })
      .finally(() => setLoading(false))
      .catch(console.error);
  }, [page, selectedCategory, search]);

  return (
    <div style={{ padding: '40px 20px', maxWidth: '1200px', margin: '0 auto' }}>
      <h1 style={{ marginBottom: '30px' }}>🎬 CineBook Blog</h1>

      {/* Search & Filters */}
      <div style={{ marginBottom: '30px', display: 'grid', gap: '15px' }}>
        <input
          type="text"
          placeholder="Search blog posts..."
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          style={{
            padding: '12px',
            border: '1px solid #ddd',
            borderRadius: '6px',
            fontSize: '16px',
          }}
        />

        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <button
            onClick={() => {
              setSelectedCategory('');
              setPage(1);
            }}
            style={{
              padding: '8px 16px',
              backgroundColor: !selectedCategory ? '#E50914' : '#f5f5f5',
              color: !selectedCategory ? 'white' : '#333',
              border: 'none',
              borderRadius: '20px',
              cursor: 'pointer',
              fontWeight: !selectedCategory ? 'bold' : 'normal',
            }}
          >
            All
          </button>
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => {
                setSelectedCategory(cat);
                setPage(1);
              }}
              style={{
                padding: '8px 16px',
                backgroundColor: selectedCategory === cat ? '#E50914' : '#f5f5f5',
                color: selectedCategory === cat ? 'white' : '#333',
                border: 'none',
                borderRadius: '20px',
                cursor: 'pointer',
                fontWeight: selectedCategory === cat ? 'bold' : 'normal',
              }}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Blog Grid */}
      {loading ? (
        <div style={{ textAlign: 'center', padding: '40px' }}>⏳ Loading...</div>
      ) : blogs.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '40px', color: '#666' }}>
          No blog posts found.
        </div>
      ) : (
        <>
          <div style={{ display: 'grid', gap: '20px', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))' }}>
            {blogs.map((blog) => (
              <Link
                key={blog._id}
                to={`/blogs/${blog.slug}`}
                style={{ textDecoration: 'none', color: 'inherit' }}
              >
                <div
                  style={{
                    backgroundColor: 'white',
                    borderRadius: '8px',
                    overflow: 'hidden',
                    boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
                    transition: 'transform 0.2s, box-shadow 0.2s',
                    cursor: 'pointer',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = 'translateY(-4px)';
                    e.currentTarget.style.boxShadow = '0 4px 16px rgba(0,0,0,0.15)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = 'translateY(0)';
                    e.currentTarget.style.boxShadow = '0 2px 8px rgba(0,0,0,0.1)';
                  }}
                >
                  {blog.coverImage?.url && (
                    <img
                      src={blog.coverImage.url}
                      alt={blog.coverImage.alt || blog.title}
                      style={{ width: '100%', height: '200px', objectFit: 'cover' }}
                    />
                  )}
                  <div style={{ padding: '15px' }}>
                    <span
                      style={{
                        display: 'inline-block',
                        backgroundColor: '#E50914',
                        color: 'white',
                        padding: '4px 12px',
                        borderRadius: '12px',
                        fontSize: '12px',
                        fontWeight: 'bold',
                        marginBottom: '10px',
                      }}
                    >
                      {blog.category}
                    </span>
                    <h3 style={{ margin: '10px 0', fontSize: '18px', fontWeight: 'bold' }}>
                      {blog.title}
                    </h3>
                    <p style={{ margin: '10px 0', color: '#666', fontSize: '14px' }}>
                      {blog.excerpt}
                    </p>
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        marginTop: '12px',
                        fontSize: '12px',
                        color: '#999',
                      }}
                    >
                      <span>📖 {blog.readingTime} min read</span>
                      <span>👁️ {blog.viewCount} views</span>
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>

          {/* Pagination */}
          {pagination.pages > 1 && (
            <div
              style={{
                display: 'flex',
                justifyContent: 'center',
                gap: '8px',
                marginTop: '40px',
              }}
            >
              <button
                onClick={() => setPage(Math.max(1, page - 1))}
                disabled={page === 1}
                style={{
                  padding: '8px 12px',
                  backgroundColor: page === 1 ? '#ccc' : '#E50914',
                  color: 'white',
                  border: 'none',
                  borderRadius: '4px',
                  cursor: page === 1 ? 'not-allowed' : 'pointer',
                }}
              >
                ← Previous
              </button>
              <span style={{ padding: '8px 12px', color: '#666' }}>
                Page {page} of {pagination.pages}
              </span>
              <button
                onClick={() => setPage(Math.min(pagination.pages, page + 1))}
                disabled={page === pagination.pages}
                style={{
                  padding: '8px 12px',
                  backgroundColor: page === pagination.pages ? '#ccc' : '#E50914',
                  color: 'white',
                  border: 'none',
                  borderRadius: '4px',
                  cursor: page === pagination.pages ? 'not-allowed' : 'pointer',
                }}
              >
                Next →
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
