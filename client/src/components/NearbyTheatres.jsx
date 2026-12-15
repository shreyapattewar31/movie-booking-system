import { useState, useEffect } from 'react';
import api, { apiError } from '../api';

export default function NearbyTheatres({ onTheatresFound, initialCity = '', initialState = '' }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [theatres, setTheatres] = useState([]);
  const [locationMethod, setLocationMethod] = useState('');
  const [fallbackCity, setFallbackCity] = useState(initialCity);
  const [fallbackState, setFallbackState] = useState(initialState);

  const search = async (params, method) => {
    setLoading(true);
    setError('');
    setTheatres([]);
    try {
      const { data } = await api.get('/theatres/nearby', { params });
      setTheatres(data.theatres || []);
      setLocationMethod(method);
      if (onTheatresFound) onTheatresFound(data.theatres || [], method);
      if (!data.theatres?.length) setError('No theatres found for this location.');
    } catch (err) {
      setError(apiError(err));
    } finally {
      setLoading(false);
    }
  };

  const findNearbyByLocation = () => {
    if (!navigator.geolocation) {
      setError('Geolocation is not supported by your browser.');
      return;
    }
    setLoading(true);
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => search({ lat: coords.latitude, lng: coords.longitude, maxKm: 50 }, 'geolocation'),
      (err) => {
        setError(`Geolocation error: ${err.message}`);
        setLoading(false);
      }
    );
  };

  useEffect(() => {
    if (initialCity) setFallbackCity(initialCity);
    if (initialState) setFallbackState(initialState);
  }, [initialCity, initialState]);

  return (
    <div className="nearby-wrap">
      <div className="head-actions" style={{ flexWrap: 'wrap' }}>
        <button type="button" className="btn btn-sm" onClick={findNearbyByLocation} disabled={loading}>
          📍 Use Current Location
        </button>
        <input
          value={fallbackCity}
          onChange={(e) => setFallbackCity(e.target.value)}
          placeholder="City (e.g. Pune)"
          style={{ maxWidth: 180, marginTop: 0 }}
        />
        <button
          type="button"
          className="btn btn-outline btn-sm"
          disabled={loading || !fallbackCity.trim()}
          onClick={() => search({ city: fallbackCity.trim() }, 'city')}
        >
          Search City
        </button>
        <input
          value={fallbackState}
          onChange={(e) => setFallbackState(e.target.value)}
          placeholder="State (e.g. Maharashtra)"
          style={{ maxWidth: 190, marginTop: 0 }}
        />
        <button
          type="button"
          className="btn btn-outline btn-sm"
          disabled={loading || !fallbackState.trim()}
          onClick={() => search({ state: fallbackState.trim() }, 'state')}
        >
          Search State
        </button>
      </div>
      {error && <p className="field-error">{error}</p>}
      {!loading && theatres.length > 0 && (
        <div className="theatre-list" style={{ marginTop: 14 }}>
          {theatres.map((t) => (
            <div key={t._id} className="theatre-card">
              <div>
                <h3>{t.name}</h3>
                <p className="muted small">{[t.area, t.address, t.city, t.state].filter(Boolean).join(', ')}</p>
              </div>
              {t.distanceKm != null && <span className="badge distance-badge">{t.distanceKm} km</span>}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
