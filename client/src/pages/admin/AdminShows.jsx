import { useEffect, useState } from 'react';
import api, { apiError } from '../../api';
import { formatTime } from '../../format';
import AdminNav from '../../components/AdminNav';
import Modal from '../../components/Modal';
import { Loader, ErrorMsg, Empty } from '../../components/Feedback';

const emptyForm = {
  movie: '',
  date: '',
  time: '',
  screen: '',
  totalSeats: '60',
  silver: '180',
  gold: '250',
  recliner: '400',
};

export default function AdminShows() {
  const [shows, setShows] = useState([]);
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [formErrors, setFormErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [modalError, setModalError] = useState('');
  const [filterMovie, setFilterMovie] = useState('');

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const [showsRes, moviesRes] = await Promise.all([api.get('/shows'), api.get('/movies')]);
      setShows(showsRes.data.shows);
      setMovies(moviesRes.data.movies);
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
    setForm({ ...emptyForm, movie: movies[0]?._id || '' });
    setFormErrors({});
    setModalError('');
    setModalOpen(true);
  };

  const openEdit = (s) => {
    setEditing(s);
    setForm({
      movie: s.movie?._id || '',
      date: s.date,
      time: s.time,
      screen: s.screen,
      totalSeats: String(s.totalSeats),
      silver: String(s.pricing?.silver ?? ''),
      gold: String(s.pricing?.gold ?? ''),
      recliner: String(s.pricing?.recliner ?? ''),
    });
    setFormErrors({});
    setModalError('');
    setModalOpen(true);
  };

  const validate = () => {
    const e = {};
    if (!form.movie) e.movie = 'Select a movie.';
    if (!/^\d{4}-\d{2}-\d{2}$/.test(form.date)) e.date = 'Pick a date.';
    if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(form.time)) e.time = 'Pick a time.';
    if (!form.screen.trim()) e.screen = 'Screen is required.';
    const seats = Number(form.totalSeats);
    if (!Number.isInteger(seats) || seats < 10 || seats > 260) e.totalSeats = 'Seats must be 10–260.';
    for (const tier of ['silver', 'gold', 'recliner']) {
      const v = Number(form[tier]);
      if (form[tier] === '' || isNaN(v) || v < 0) e[tier] = 'Enter a valid price.';
    }
    setFormErrors(e);
    return Object.keys(e).length === 0;
  };

  const save = async (ev) => {
    ev.preventDefault();
    setModalError('');
    if (!validate()) return;
    setSaving(true);
    const payload = {
      movie: form.movie,
      date: form.date,
      time: form.time,
      screen: form.screen,
      totalSeats: Number(form.totalSeats),
      pricing: {
        silver: Number(form.silver),
        gold: Number(form.gold),
        recliner: Number(form.recliner),
      },
    };
    try {
      if (editing) {
        await api.put(`/shows/${editing._id}`, payload);
      } else {
        await api.post('/shows', payload);
      }
      setModalOpen(false);
      await load();
    } catch (err) {
      setModalError(apiError(err));
    } finally {
      setSaving(false);
    }
  };

  const remove = async (s) => {
    if (!window.confirm(`Delete the ${formatTime(s.time)} show of "${s.movie?.title}" on ${s.date}?`)) return;
    setError('');
    try {
      await api.delete(`/shows/${s._id}`);
      await load();
    } catch (err) {
      setError(apiError(err));
    }
  };

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });
  const visible = filterMovie ? shows.filter((s) => s.movie?._id === filterMovie) : shows;

  return (
    <section>
      <AdminNav />
      <div className="page-head">
        <h1>Manage Shows</h1>
        <div className="head-actions">
          <select value={filterMovie} onChange={(e) => setFilterMovie(e.target.value)}>
            <option value="">All movies</option>
            {movies.map((m) => (
              <option key={m._id} value={m._id}>{m.title}</option>
            ))}
          </select>
          <button className="btn" onClick={openAdd} disabled={movies.length === 0}>
            + Add show
          </button>
        </div>
      </div>
      {loading && <Loader label="Loading shows…" />}
      {error && <ErrorMsg message={error} onRetry={load} />}
      {!loading && visible.length === 0 && <Empty message="No shows found. Schedule one." />}
      {visible.length > 0 && (
        <table className="table">
          <thead>
            <tr>
              <th>Movie</th>
              <th>Date</th>
              <th>Time</th>
              <th>Screen</th>
              <th>Seats (avail/total)</th>
              <th>Silver / Gold / Recliner</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {visible.map((s) => (
              <tr key={s._id}>
                <td>{s.movie?.title || '—'}</td>
                <td>{s.date}</td>
                <td>{formatTime(s.time)}</td>
                <td>{s.screen}</td>
                <td>{s.totalSeats - s.bookedSeats.length} / {s.totalSeats}</td>
                <td>₹{s.pricing?.silver} / ₹{s.pricing?.gold} / ₹{s.pricing?.recliner}</td>
                <td className="row-actions">
                  <button className="btn btn-outline btn-sm" onClick={() => openEdit(s)}>Edit</button>
                  <button className="btn btn-danger btn-sm" onClick={() => remove(s)}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {modalOpen && (
        <Modal title={editing ? 'Edit show' : 'Add show'} onClose={() => setModalOpen(false)}>
          {modalError && <ErrorMsg message={modalError} />}
          <form onSubmit={save} noValidate>
            <label>
              Movie
              <select value={form.movie} onChange={set('movie')}>
                <option value="">Select movie…</option>
                {movies.map((m) => (
                  <option key={m._id} value={m._id}>{m.title}</option>
                ))}
              </select>
              {formErrors.movie && <span className="field-error">{formErrors.movie}</span>}
            </label>
            <div className="form-row">
              <label>
                Date
                <input type="date" value={form.date} onChange={set('date')} />
                {formErrors.date && <span className="field-error">{formErrors.date}</span>}
              </label>
              <label>
                Time
                <input type="time" value={form.time} onChange={set('time')} />
                {formErrors.time && <span className="field-error">{formErrors.time}</span>}
              </label>
            </div>
            <div className="form-row">
              <label>
                Theatre / Screen
                <input value={form.screen} onChange={set('screen')} placeholder="e.g. Screen 1" />
                {formErrors.screen && <span className="field-error">{formErrors.screen}</span>}
              </label>
              <label>
                Total seats (10–260)
                <input type="number" min="10" max="260" step="10" value={form.totalSeats} onChange={set('totalSeats')} />
                {formErrors.totalSeats && <span className="field-error">{formErrors.totalSeats}</span>}
              </label>
            </div>
            <div className="form-row form-row-3">
              <label>
                Silver ₹ (rows A–B)
                <input type="number" min="0" value={form.silver} onChange={set('silver')} />
                {formErrors.silver && <span className="field-error">{formErrors.silver}</span>}
              </label>
              <label>
                Gold ₹ (rows C–E)
                <input type="number" min="0" value={form.gold} onChange={set('gold')} />
                {formErrors.gold && <span className="field-error">{formErrors.gold}</span>}
              </label>
              <label>
                Recliner ₹ (rows F+)
                <input type="number" min="0" value={form.recliner} onChange={set('recliner')} />
                {formErrors.recliner && <span className="field-error">{formErrors.recliner}</span>}
              </label>
            </div>
            <button className="btn btn-block" disabled={saving}>
              {saving ? 'Saving…' : editing ? 'Save changes' : 'Add show'}
            </button>
          </form>
        </Modal>
      )}
    </section>
  );
}