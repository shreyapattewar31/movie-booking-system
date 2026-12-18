import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api, { apiError } from '../api';
import { Loader, ErrorMsg } from '../components/Feedback';
import { Poster } from './Movies';

export default function BlogDetail() {
  const { slug } = useParams();
  const [blog, setBlog] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true);
    setError('');
    api
      .get(`/blogs/${slug}`)
      .then(({ data }) => setBlog(data.blog))
      .catch((err) => setError(apiError(err)))
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) return <Loader label="Loading article…" />;
  if (error) return <ErrorMsg message={error} />;
  if (!blog) return <ErrorMsg message="Blog not found." />;

  return (
    <article className="blog-detail">
      <Link to="/blogs" className="small" style={{ display: 'inline-block', marginBottom: 16 }}>
        ← Back to Blogs
      </Link>

      {blog.coverImage?.url && (
        <img
          src={blog.coverImage.url}
          alt={blog.coverImage.alt || blog.title}
          className="blog-detail-cover"
        />
      )}

      <div className="blog-detail-meta muted small">
        <strong>{blog.author?.name || 'CineBook'}</strong>
        <span>
          {new Date(blog.createdAt).toLocaleDateString('en-IN', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
          })}
        </span>
        <span>{blog.readingTime || 1} min read</span>
        <span className="badge badge-warning">{blog.category}</span>
        <span>{blog.viewCount || 0} views</span>
      </div>

      <h1>{blog.title}</h1>
      <div className="blog-detail-content">{blog.content}</div>

      {blog.tags?.length > 0 && (
        <div className="chip-row" style={{ marginTop: 24 }}>
          {blog.tags.map((tag) => (
            <Link key={tag} to={`/keywords/${encodeURIComponent(tag.toLowerCase())}`} className="chip chip-link">
              #{tag}
            </Link>
          ))}
        </div>
      )}

      {blog.relatedMovies?.length > 0 && (
        <div style={{ marginTop: 32 }}>
          <h2 className="section-title">Related Movies</h2>
          <div className="movie-grid">
            {blog.relatedMovies.map((movie) => (
              <Link key={movie._id} to={`/movies/${movie._id}`} className="movie-card">
                <Poster movie={movie} />
                <div className="movie-card-body">
                  <h3>{movie.title}</h3>
                  {movie.language && <p className="muted small">{movie.language}</p>}
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}
    </article>
  );
}
