import { useEffect, useState } from 'react';
import api, { apiError } from '../../api';
import AdminNav from '../../components/AdminNav';
import Modal from '../../components/Modal';
import Pagination from '../../components/Pagination';
import { Loader, ErrorMsg, Empty } from '../../components/Feedback';

const emptyForm = { title: '', genre: '', duration: '', language: '', description: '', posterUrl: '', keywords: '', cast: [] };

const ROLES = ['Actor', 'Director', 'Producer', 'Screenwriter', 'Cinematographer', 'Music Composer', 'Editor', 'Other'];

export default function AdminMovies() {
  const [movies, setMovies] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [formErrors, setFormErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [modalError, setModalError] = useState('');

  const load = async (targetPage = page) => {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get('/movies', { params: { page: targetPage, limit: 10 } });
      setMovies(data.movies);
      setPagination(data.pagination || null);
    } catch (err) {
      setError(apiError(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load(page);
  }, [page]);

  const openAdd = () => {
    setEditing(null);
    setForm(emptyForm);
    setFormErrors({});
    setModalError('');
    setModalOpen(true);
  };

  const openEdit = (m) => {
    setEditing(m);
    setForm({
      title: m.title,
      genre: m.genre,
      duration: String(m.duration),
      language: m.language,
      description: m.description,
      posterUrl: m.posterUrl || '',
    keywords: (m.keywords || []).join(', '),
    cast: (m.cast || []).map((c) => ({
      name: c.name || '',
      role: c.role || 'Actor',
      photoUrl: c.photoUrl || '',
      character: c.characterOrCredit || '',
    })),
  });
    setFormErrors({});
    setModalError('');
    setModalOpen(true);
  };

  const validate = () => {
    const e = {};
    if (!form.title.trim()) e.title = 'Title is required.';
    if (!form.genre.trim()) e.genre = 'Genre is required.';
    if (!form.language.trim()) e.language = 'Language is required.';
    const dur = Number(form.duration);
    if (!form.duration || !Number.isInteger(dur) || dur < 1) e.duration = 'Enter duration in minutes (positive integer).';
    if (!form.description.trim()) e.description = 'Description is required.';
    setFormErrors(e);
    return Object.keys(e).length === 0;
  };

  const save = async (ev) => {
    ev.preventDefault();
    setModalError('');
    if (!validate()) return;
    setSaving(true);
    const payload = {
      ...form,
      duration: Number(form.duration),
      keywords: form.keywords.split(',').map((s) => s.trim().toLowerCase()).filter(Boolean),
      cast: form.cast.map((c) => ({
        name: c.name.trim(),
        role: c.role,
        characterOrCredit: c.character.trim() || undefined,
        photoUrl: c.photoUrl.trim() || undefined,
      })),
    };
    try {
      if (editing) {
        await api.put(`/movies/${editing._id}`, payload);
      } else {
        await api.post('/movies', payload);
      }
      setModalOpen(false);
      await load();
    } catch (err) {
      setModalError(apiError(err));
    } finally {
      setSaving(false);
    }
  };

  const remove = async (m) => {
    if (!window.confirm(`Delete "${m.title}"? Its shows and bookings will also be deleted.`)) return;
    setError('');
    try {
      await api.delete(`/movies/${m._id}`);
      await load();
    } catch (err) {
      setError(apiError(err));
    }
  };

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  const setCast = (index, key) => (e) => {
    const cast = [...form.cast];
    cast[index] = { ...cast[index], [key]: e.target.value };
    setForm({ ...form, cast });
  };

  const addCastMember = () => {
    setForm({ ...form, cast: [...form.cast, { name: '', role: 'Actor', photoUrl: '', character: '' }] });
  };

  const removeCastMember = (index) => {
    const cast = [...form.cast];
    cast.splice(index, 1);
    setForm({ ...form, cast });
  };

  return (
    <section>
      <AdminNav />
      <div className="page-head">
        <h1>Manage Movies</h1>
        <button className="btn" onClick={openAdd}>+ Add movie</button>
      </div>
      {loading && <Loader label="Loading movies…" />}
      {error && <ErrorMsg message={error} onRetry={() => load(page)} />}
      {!loading && movies.length === 0 && <Empty message="No movies yet. Add the first one." />}
      {movies.length > 0 && (
        <table className="table">
          <thead>
            <tr>
              <th>Title</th>
              <th>Genre</th>
              <th>Language</th>
              <th>Duration</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {movies.map((m) => (
              <tr key={m._id}>
                <td>{m.title}</td>
                <td>{m.genre}</td>
                <td>{m.language}</td>
                <td>{m.duration} min</td>
                <td className="row-actions">
                  <button className="btn btn-outline btn-sm" onClick={() => openEdit(m)}>Edit</button>
                  <button className="btn btn-danger btn-sm" onClick={() => remove(m)}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {!loading && !error && <Pagination pagination={pagination} onPageChange={setPage} />}

      {modalOpen && (
        <Modal title={editing ? 'Edit movie' : 'Add movie'} onClose={() => setModalOpen(false)}>
          {modalError && <ErrorMsg message={modalError} />}
          <form onSubmit={save} noValidate>
            <label>
              Title
              <input value={form.title} onChange={set('title')} />
              {formErrors.title && <span className="field-error">{formErrors.title}</span>}
            </label>
            <div className="form-row">
              <label>
                Genre
                <input value={form.genre} onChange={set('genre')} placeholder="e.g. Sci-Fi" />
                {formErrors.genre && <span className="field-error">{formErrors.genre}</span>}
              </label>
              <label>
                Language
                <input value={form.language} onChange={set('language')} />
                {formErrors.language && <span className="field-error">{formErrors.language}</span>}
              </label>
            </div>
            <div className="form-row">
              <label>
                Duration (minutes)
                <input type="number" min="1" value={form.duration} onChange={set('duration')} />
                {formErrors.duration && <span className="field-error">{formErrors.duration}</span>}
              </label>
              <label>
                Poster URL (optional)
                <input value={form.posterUrl} onChange={set('posterUrl')} placeholder="https://…" />
              </label>
            </div>
            <label>
              Description
              <textarea rows="3" value={form.description} onChange={set('description')} />
              {formErrors.description && <span className="field-error">{formErrors.description}</span>}
            </label>
            <label>
              Keywords (comma-separated — powers the keyword pages)
              <input value={form.keywords} onChange={set('keywords')} placeholder="e.g. superhero, multiverse, 3d" />
            </label>

            <label style={{ marginTop: '18px', marginBottom: '8px', fontWeight: '600', color: 'var(--muted)' }}>Cast &amp; Crew</label>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {form.cast.map((c, i) => (
                <div key={i} style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
                  <input
                    className="cast-name"
                    value={c.name}
                    onChange={setCast(i, 'name')}
                    placeholder="Name"
                    style={{ flex: 1, minWidth: '140px' }}
                  />
                  <select
                    value={c.role}
                    onChange={setCast(i, 'role')}
                    style={{ minWidth: '140px' }}
                  >
                    {ROLES.map((r) => (
                      <option key={r} value={r}>
                        {r}
                      </option>
                    ))}
                  </select>
                  <input
                    className="cast-char"
                    value={c.character}
                    onChange={setCast(i, 'character')}
                    placeholder="Character"
                    style={{ flex: 1, minWidth: '140px' }}
                  />
                  <input
                    className="cast-photo"
                    value={c.photoUrl}
                    onChange={setCast(i, 'photoUrl')}
                    placeholder="Photo URL"
                    style={{ flex: 1, minWidth: '160px' }}
                  />
                  <button type="button" className="btn btn-danger btn-sm" onClick={() => removeCastMember(i)}>
                    Remove
                  </button>
                </div>
              ))}
              {form.cast.length === 0 && <p className="muted small" style={{ margin: 0 }}>No cast added yet.</p>}
              <button type="button" className="btn btn-outline btn-sm" style={{ width: '100%', marginTop: '6px' }} onClick={addCastMember}>
                + Add cast member
              </button>
            </div>

            <button className="btn btn-block" disabled={saving}>
              {saving ? 'Saving…' : editing ? 'Save changes' : 'Add movie'}
            </button>
          </form>
        </Modal>
      )}
    </section>
  );
}