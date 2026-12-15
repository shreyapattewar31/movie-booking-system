import { useEffect, useState } from 'react';
import api, { apiError } from '../../api';
import AdminNav from '../../components/AdminNav';
import Modal from '../../components/Modal';
import { Loader, ErrorMsg, Empty } from '../../components/Feedback';

const emptyForm = {
  title: '',
  excerpt: '',
  content: '',
  coverImage: '',
  tags: '',
  authorName: '',
  isPublished: true,
};

export default function AdminBlogs() {
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [modalError, setModalError] = useState('');

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get('/blogs', { params: { all: true } });
      setBlogs(data.blogs || []);
    } catch (err) {
      setError(apiError(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const openAdd = () => {
    setEditing(null);
    setForm({ ...emptyForm, authorName: '' });
    setModalError('');
    setModalOpen(true);
  };

  const openEdit = async (b) => {
    setEditing(b);
    setModalError('');
    setModalOpen(true);
    try {
      const { data } = await api.get(`/blogs/${b.slug}`);
      setForm({
        title: data.blog.title,
        excerpt: data.blog.excerpt || '',
        content: data.blog.content || '',
        coverImage: data.blog.coverImage || '',
        tags: (data.blog.tags || []).join(', '),
        authorName: data.blog.authorName || '',
        isPublished: (data.blog.isPublished ?? data.blog.published) !== false,
      });
    } catch (err) {
      setModalError(apiError(err));
    }
  };

  const save = async (ev) => {
    ev.preventDefault();
    setModalError('');
    if (!form.title.trim() || !form.content.trim()) {
      setModalError('Title and content are required.');
      return;
    }
    setSaving(true);
    const payload = {
      ...form,
      tags: form.tags.split(',').map((t) => t.trim().toLowerCase()).filter(Boolean),
    };
    try {
      if (editing) {
        await api.put(`/blogs/${editing._id || editing.id}`, payload);
      } else {
        await api.post('/blogs', payload);
      }
      setModalOpen(false);
      await load();
    } catch (err) {
      setModalError(apiError(err));
    } finally {
      setSaving(false);
    }
  };

  const remove = async (b) => {
    if (!window.confirm(`Delete blog "${b.title}"?`)) return;
    setError('');
    try {
      await api.delete(`/blogs/${b._id || b.id}`);
      await load();
    } catch (err) {
      setError(apiError(err));
    }
  };

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  return (
    <section>
      <AdminNav />
      <div className="page-head">
        <div>
          <h1>Blogs</h1>
          <p className="muted">Write posts and tag them to power the keyword pages.</p>
        </div>
        <div className="head-actions">
          <button className="btn" onClick={openAdd}>
            + New post
          </button>
        </div>
      </div>
      {loading && <Loader label="Loading blogs…" />}
      {error && <ErrorMsg message={error} onRetry={load} />}
      {!loading && blogs.length === 0 && <Empty message="No blog posts yet." />}
      {blogs.length > 0 && (
        <table className="table">
          <thead>
            <tr>
              <th>Title</th>
              <th>Tags</th>
              <th>Status</th>
              <th>Published</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {blogs.map((b) => (
              <tr key={b.slug}>
                <td>
                  <strong>{b.title}</strong>
                  <div className="muted small">/blogs/{b.slug}</div>
                </td>
                <td className="muted small">{(b.tags || []).map((t) => `#${t}`).join(' ') || '—'}</td>
                <td>
                  <span className={`badge ${(b.isPublished ?? b.published) ? 'badge-success' : 'badge-warning'}`}>
                    {(b.isPublished ?? b.published) ? 'Published' : 'Draft'}
                  </span>
                </td>
                <td className="muted small">
                  {b.publishedAt ? new Date(b.publishedAt).toLocaleDateString('en-IN') : '—'}
                </td>
                <td className="row-actions">
                  <button className="btn btn-outline btn-sm" onClick={() => openEdit(b)}>Edit</button>
                  <button className="btn btn-danger btn-sm" onClick={() => remove(b)}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {modalOpen && (
        <Modal title={editing ? 'Edit post' : 'New post'} onClose={() => setModalOpen(false)}>
          {modalError && <ErrorMsg message={modalError} />}
          <form onSubmit={save} noValidate>
            <label>
              Title
              <input value={form.title} onChange={set('title')} maxLength={140} />
            </label>
            <label>
              Excerpt (shown on cards)
              <input value={form.excerpt} onChange={set('excerpt')} maxLength={300} />
            </label>
            <label>
              Content (blank line = new paragraph)
              <textarea rows="8" value={form.content} onChange={set('content')} />
            </label>
            <div className="form-row">
              <label>
                Cover image URL (optional)
                <input value={form.coverImage} onChange={set('coverImage')} placeholder="https://…" />
              </label>
              <label>
                Tags (comma-separated)
                <input value={form.tags} onChange={set('tags')} placeholder="movies, guide" />
              </label>
            </div>
            <div className="form-row">
              <label>
                Author name
                <input value={form.authorName} onChange={set('authorName')} placeholder="Movie Booking Team" />
              </label>
              <label>
                Status
                <select value={form.isPublished ? 'published' : 'draft'} onChange={(e) => setForm({ ...form, isPublished: e.target.value === 'published' })}>
                  <option value="published">Published</option>
                  <option value="draft">Draft</option>
                </select>
              </label>
            </div>
            <button className="btn btn-block" disabled={saving}>
              {saving ? 'Saving…' : editing ? 'Save changes' : 'Publish post'}
            </button>
          </form>
        </Modal>
      )}
    </section>
  );
}
