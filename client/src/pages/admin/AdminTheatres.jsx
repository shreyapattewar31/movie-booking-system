import { useEffect, useState } from 'react';
import api, { apiError } from '../../api';
import AdminNav from '../../components/AdminNav';
import Modal from '../../components/Modal';
import { Loader, ErrorMsg, Empty } from '../../components/Feedback';
import SeatMatrixEditor from '../../components/SeatMatrixEditor';

const emptyForm = {
  city: '',
  state: '',
  name: '',
  address: '',
  pincode: '',
  lat: '',
  lng: '',
  screens: 'Screen 1, Screen 2, Screen 3',
};

export default function AdminTheatres() {
  const [theatres, setTheatres] = useState([]);
  const [cities, setCities] = useState([]);
  const [stateNames, setStateNames] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [formErrors, setFormErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [modalError, setModalError] = useState('');
  const [matrixTheatre, setMatrixTheatre] = useState(null);
  const [matrixScreen, setMatrixScreen] = useState(null);

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get('/theatres');
      setTheatres(data.theatres || []);
      setCities(data.cities || []);
    } catch (err) {
      setError(apiError(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    api
      .get('/locations')
      .then(({ data }) => setStateNames(data.states || []))
      .catch(() => setStateNames([]));
  }, []);

  const openAdd = () => {
    setEditing(null);
    setForm({ ...emptyForm, city: cities[0] || '' });
    setFormErrors({});
    setModalError('');
    setModalOpen(true);
  };

  const openEdit = (t) => {
    setEditing(t);
    setForm({
      city: t.city,
      state: t.state || '',
      name: t.name,
      address: t.address || '',
      pincode: t.pincode || '',
      lat: t.lat ?? '',
      lng: t.lng ?? '',
      screens: (t.screens || []).join(', '),
    });
    setFormErrors({});
    setModalError('');
    setModalOpen(true);
  };

  const openMatrix = (theatre, screen) => {
    setMatrixTheatre(theatre);
    setMatrixScreen(screen);
    setModalOpen(false);
  };

  const validate = () => {
    const e = {};
    if (!form.city.trim()) e.city = 'City is required.';
    if (!form.name.trim()) e.name = 'Theatre name is required.';
    if (form.pincode && !/^[1-9]\d{5}$/.test(form.pincode.trim())) e.pincode = 'PIN code must be 6 digits.';
    if (form.lat !== '' && (Number.isNaN(Number(form.lat)) || Number(form.lat) < -90 || Number(form.lat) > 90)) {
      e.lat = 'Latitude must be between -90 and 90.';
    }
    if (form.lng !== '' && (Number.isNaN(Number(form.lng)) || Number(form.lng) < -180 || Number(form.lng) > 180)) {
      e.lng = 'Longitude must be between -180 and 180.';
    }
    const screens = form.screens.split(',').map((s) => s.trim()).filter(Boolean);
    if (screens.length === 0) e.screens = 'Add at least one screen.';
    setFormErrors(e);
    return Object.keys(e).length === 0;
  };

  const save = async (ev) => {
    ev.preventDefault();
    setModalError('');
    if (!validate()) return;
    setSaving(true);
    const payload = {
      city: form.city.trim(),
      state: form.state,
      name: form.name.trim(),
      address: form.address.trim(),
      pincode: form.pincode.trim(),
      lat: form.lat === '' ? null : Number(form.lat),
      lng: form.lng === '' ? null : Number(form.lng),
      screens: form.screens.split(',').map((s) => s.trim()).filter(Boolean),
    };
    try {
      if (editing) {
        await api.put(`/theatres/${editing._id}`, payload);
      } else {
        await api.post('/theatres', payload);
      }
      setModalOpen(false);
      await load();
    } catch (err) {
      setModalError(apiError(err));
    } finally {
      setSaving(false);
    }
  };

  const remove = async (t) => {
    if (!window.confirm(`Delete "${t.name}" (${t.city})?`)) return;
    setError('');
    try {
      await api.delete(`/theatres/${t._id}`);
      await load();
    } catch (err) {
      setError(apiError(err));
    }
  };

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  if (matrixTheatre && matrixScreen) {
    return (
      <section>
        <AdminNav />
        <SeatMatrixEditor
          theatreId={matrixTheatre._id}
          screenName={matrixScreen}
          onClose={() => {
            setMatrixTheatre(null);
            setMatrixScreen(null);
          }}
        />
      </section>
    );
  }

  return (
    <section>
      <AdminNav />
      <div className="page-head">
        <div>
          <h1>Theatres &amp; Cities</h1>
          <p className="muted">Group shows by city → theatre → screen. Click a screen to edit its seat matrix.</p>
        </div>
        <div className="head-actions">
          <button className="btn" onClick={openAdd}>
            + Add theatre
          </button>
        </div>
      </div>
      {loading && <Loader label="Loading theatres…" />}
      {error && <ErrorMsg message={error} onRetry={load} />}
      {!loading && theatres.length === 0 && <Empty message="No theatres yet. Add one to schedule shows." />}
      {theatres.length > 0 && (
        <table className="table">
          <thead>
            <tr>
              <th>City</th>
              <th>Theatre</th>
              <th>Screens (click to edit seat matrix)</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {theatres.map((t) => (
              <tr key={t._id}>
                <td><strong>{t.city}</strong>{t.state && <span className="muted small"> · {t.state}</span>}</td>
                <td>
                  {t.name}
                  {t.lat != null && t.lng != null && (
                    <span className="badge badge-success" style={{ marginLeft: 8 }}>geo-tagged</span>
                  )}
                </td>
                <td>
                  <div className="screen-chips">
                    {(t.screens || []).map((sc) => {
                      const hasCustomLayout = Array.isArray(t.seatLayouts) &&
                        t.seatLayouts.some((l) => l.screen === sc && l.rows?.length > 0);
                      return (
                        <button
                          key={sc}
                          type="button"
                          className={`screen-chip ${hasCustomLayout ? 'screen-chip-custom' : ''}`}
                          onClick={() => openMatrix(t, sc)}
                          title={hasCustomLayout ? 'Custom seat layout configured — click to edit' : 'Click to configure seat matrix'}
                        >
                          {sc}
                          {hasCustomLayout && <span className="screen-chip-badge">✓</span>}
                        </button>
                      );
                    })}
                  </div>
                </td>
                <td className="row-actions">
                  <button className="btn btn-outline btn-sm" onClick={() => openEdit(t)}>Edit</button>
                  <button className="btn btn-danger btn-sm" onClick={() => remove(t)}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      {modalOpen && (
        <Modal title={editing ? 'Edit theatre' : 'Add theatre'} onClose={() => setModalOpen(false)}>
          {modalError && <ErrorMsg message={modalError} />}
          <form onSubmit={save} noValidate>
            <div className="form-row">
              <label>
                City
                <input value={form.city} onChange={set('city')} placeholder="e.g. Mumbai" list="city-list" />
                <datalist id="city-list">
                  {cities.map((c) => <option key={c} value={c} />)}
                </datalist>
                {formErrors.city && <span className="field-error">{formErrors.city}</span>}
              </label>
              <label>
                Theatre name
                <input value={form.name} onChange={set('name')} placeholder="e.g. PVR Icon: Andheri" />
                {formErrors.name && <span className="field-error">{formErrors.name}</span>}
              </label>
            </div>
            <div className="form-row">
              <label>
                State
                <select value={form.state} onChange={set('state')}>
                  <option value="">Select state</option>
                  {stateNames.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
              </label>
              <label>
                PIN code
                <input value={form.pincode} onChange={set('pincode')} placeholder="6-digit PIN" maxLength={6} />
                {formErrors.pincode && <span className="field-error">{formErrors.pincode}</span>}
              </label>
            </div>
            <label>
              Address
              <input value={form.address} onChange={set('address')} placeholder="Street, area, landmark" maxLength={240} />
            </label>
            <div className="form-row">
              <label>
                Latitude (geo tag)
                <input value={form.lat} onChange={set('lat')} placeholder="e.g. 19.0760" />
                {formErrors.lat && <span className="field-error">{formErrors.lat}</span>}
              </label>
              <label>
                Longitude (geo tag)
                <input value={form.lng} onChange={set('lng')} placeholder="e.g. 72.8777" />
                {formErrors.lng && <span className="field-error">{formErrors.lng}</span>}
              </label>
            </div>
            <label>
              Screens (comma-separated)
              <input value={form.screens} onChange={set('screens')} placeholder="Screen 1, Screen 2, Screen 3" />
              {formErrors.screens && <span className="field-error">{formErrors.screens}</span>}
            </label>
            <p className="muted small">After saving, click any screen name in the table to open the seat matrix editor.</p>
            <button className="btn btn-block" disabled={saving}>
              {saving ? 'Saving…' : editing ? 'Save changes' : 'Add theatre'}
            </button>
          </form>
        </Modal>
      )}
    </section>
  );
}
