import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';

export default function BlogDetail() {
  const { slug } = useParams();
  const [blog, setBlog] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true);
    fetch(`/api/blogs/${slug}`)
      .then((r) => {
        if (!r.ok) throw new Error('Blog not found');
        return r.json();
      })
      .then((data) => setBlog(data.blog))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) return <div style={{ textAlign: 'center', padding: '40px' }}>⏳ Loading...</div>;
  if (error) return <div style={{ textAlign: 'center', padding: '40px', color: '#c33' }}>❌ {error}</div>;
  if (!blog) return <div style={{ textAlign: 'center', padding: '40px' }}>Blog not found.</div>;

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto', padding: '40px 20px' }}>
      {/* Header */}
      <Link to="/blogs" style={{ color: '#E50914', textDecoration: 'none', marginBottom: '20px', display: 'block' }}>
        ← Back to Blogs
      </Link>

      {blog.coverImage?.url && (
        <img
          src={blog.coverImage.url}
          alt={blog.coverImage.alt || blog.title}
          style={{
            width: '100%',
            height: '400px',
            objectFit: 'cover',
            borderRadius: '8px',
            marginBottom: '30px',
          }}
        />
      )}

      <div style={{ marginBottom: '20px', display: 'flex', gap: '15px', fontSize: '14px', color: '#666' }}>
        <span>
          <strong>{blog.author?.name || 'CineBook'}</strong>
        </span>
        <span>
          {new Date(blog.createdAt).toLocaleDateString('en-IN', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
          })}
        </span>
        <span>📖 {blog.readingTime || 5} min read</span>
        <span
          style={{
            backgroundColor: '#E50914',
            color: 'white',
            padding: '2px 10px',
            borderRadius: '12px',
          }}
        >
          {blog.category}
        </span>
      </div>

      <h1 style={{ fontSize: '32px', marginBottom: '20px', lineHeight: '1.3' }}>{blog.title}</h1>

      {/* Content */}
      <div
        style={{
          lineHeight: '1.8',
          fontSize: '16px',
          color: '#333',
          whiteSpace: 'pre-wrap',
          wordWrap: 'break-word',
        }}
      >
        {blog.content}
      </div>

      {/* Tags */}
      {blog.tags && blog.tags.length > 0 && (
        <div style={{ marginTop: '30px', paddingTop: '20px', borderTop: '1px solid #eee' }}>
          <h4 style={{ marginBottom: '10px' }}>📌 Tags:</h4>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            {blog.tags.map((tag) => (
              <span
                key={tag}
                style={{
                  backgroundColor: '#f5f5f5',
                  padding: '6px 12px',
                  borderRadius: '20px',
                  fontSize: '14px',
                }}
              >
                #{tag}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Related Movies */}
      {blog.relatedMovies && blog.relatedMovies.length > 0 && (
        <div style={{ marginTop: '40px', paddingTop: '20px', borderTop: '1px solid #eee' }}>
          <h2 style={{ marginBottom: '20px' }}>🎬 Related Movies</h2>
          <div style={{ display: 'grid', gap: '15px', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))' }}>
            {blog.relatedMovies.map((movie) => (
              <Link
                key={movie._id}
                to={`/movies/${movie.slug || movie._id}`}
                style={{ textDecoration: 'none', color: 'inherit' }}
              >
                <div
                  style={{
                    backgroundColor: '#f5f5f5',
                    borderRadius: '8px',
                    overflow: 'hidden',
                    cursor: 'pointer',
                    transition: 'transform 0.2s',
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.transform = 'scale(1.05)')}
                  onMouseLeave={(e) => (e.currentTarget.style.transform = 'scale(1)')}
                >
                  {movie.poster && (
                    <img
                      src={movie.poster}
                      alt={movie.title}
                      style={{ width: '100%', height: '200px', objectFit: 'cover' }}
                    />
                  )}
                  <div style={{ padding: '10px' }}>
                    <h4 style={{ fontSize: '14px', fontWeight: 'bold', margin: '5px 0' }}>{movie.title}</h4>
                    {movie.rating && (
                      <p style={{ fontSize: '12px', color: '#E50914', margin: '5px 0' }}>⭐ {movie.rating}/10</p>
                    )}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Stats */}
      <div
        style={{
          marginTop: '40px',
          padding: '20px',
          backgroundColor: '#f5f5f5',
          borderRadius: '8px',
          textAlign: 'center',
          fontSize: '14px',
          color: '#666',
        }}
      >
        👁️ {blog.viewCount || 0} views
      </div>
    </div>
  );
}
