import { useEffect, useState } from 'react';
import api from '../api';

/**
 * Standard India location inputs: state + city dropdowns (from /api/locations)
 * and a PIN code field that suggests the state from the postal code.
 * value = { state, city, pincode }; onChange receives a patch object.
 */
export default function LocationFields({ value, onChange, errors = {}, optional = true }) {
  const [data, setData] = useState({ states: [], citiesByState: {} });
  const [pinHint, setPinHint] = useState('');

  useEffect(() => {
    api
      .get('/locations')
      .then(({ data }) => setData(data))
      .catch(() => setData({ states: [], citiesByState: {} }));
  }, []);

  const cities = value.state ? data.citiesByState[value.state] || [] : [];

  const handlePinBlur = async () => {
    setPinHint('');
    const pin = (value.pincode || '').trim();
    if (!pin) return;
    try {
      const { data } = await api.get(`/locations/pin/${pin}`);
      if (data.state && data.state !== value.state) {
        setPinHint(`Suggested state: ${data.state}`);
        onChange({ state: data.state, city: '' });
      }
    } catch {
      setPinHint('');
    }
  };

  return (
    <>
      <label>
        State
        <select
          value={value.state || ''}
          onChange={(e) => onChange({ state: e.target.value, city: '' })}
        >
          <option value="">Select state</option>
          {data.states.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
        {errors.state && <span className="field-error">{errors.state}</span>}
      </label>
      <label>
        City
        {cities.length ? (
          <select value={value.city || ''} onChange={(e) => onChange({ city: e.target.value })}>
            <option value="">Select city</option>
            {cities.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        ) : (
          <input
            type="text"
            value={value.city || ''}
            onChange={(e) => onChange({ city: e.target.value })}
            placeholder={optional ? 'Optional — select a state first' : 'City'}
            maxLength={60}
          />
        )}
        {errors.city && <span className="field-error">{errors.city}</span>}
      </label>
      <label>
        PIN code
        <input
          type="text"
          inputMode="numeric"
          value={value.pincode || ''}
          onChange={(e) => onChange({ pincode: e.target.value.replace(/\D/g, '').slice(0, 6) })}
          onBlur={handlePinBlur}
          placeholder="6-digit PIN"
          maxLength={6}
        />
        {pinHint && <span className="field-hint">{pinHint}</span>}
        {errors.pincode && <span className="field-error">{errors.pincode}</span>}
      </label>
    </>
  );
}
