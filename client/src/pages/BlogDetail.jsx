import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api, { apiError } from '../api';
import { ErrorMsg, Loader } from '../components/Feedback';

export default function BlogDetail() {
  const { slug } = useParams();
  const [blog, setBlog] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    api
      .get(`/blogs/${slug}`)
      .then(({ data }) => setBlog(data.blog))
      .catch((err) => setError(apiError(err)))
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) return <Loader />;
  if (error) return <ErrorMsg message={error} />;
  if (!blog) return null;

  return (
    <article className="page blog-detail">
      <Link to="/blogs" className="back-link">← All blogs</Link>
      {blog.coverImage && <div className="blog-cover blog-cover-lg" style={{ backgroundImage: `url(${blog.coverImage})` }} />}
      <h1>{blog.title}</h1>
      <p className="muted">
        By {blog.authorName} · {new Date(blog.publishedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}
      </p>
      <div className="chip-row">
        {(blog.tags || []).map((t) => (
          <Link key={t} to={`/keyword/${encodeURIComponent(t)}`} className="chip">#{t}</Link>
        ))}
      </div>
      <div className="blog-content">
        {String(blog.content || '')
          .split(/\n{2,}/)
          .map((para, i) => (
            <p key={i}>{para}</p>
          ))}
      </div>
    </article>
  );
}
