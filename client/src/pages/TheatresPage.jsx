import { useEffect, useState } from 'react';
import api, { apiError } from '../api';
import { Empty, ErrorMsg, Loader } from '../components/Feedback';

const TheatreCard = ({ theatre, distanceKm }) => (
  <div className="theatre-card">
    <div>
      <h3>{theatre.name}</h3>
      <p className="muted">
        {[theatre.address, theatre.city, theatre.state, theatre.pincode].filter(Boolean).join(', ')}
      </p>
      <p className="muted small">{(theatre.screens || []).join(' · ')}</p>
    </div>
    {distanceKm != null && <span className="badge distance-badge">{distanceKm} km</span>}
  </div>
);

export default function TheatresPage() {
  const [theatres, setTheatres] = useState([]);
  const [nearby, setNearby] = useState(null);
  const [city, setCity] = useState('All');
  const [loading, setLoading] = useState(true);
  const [geoLoading, setGeoLoading] = useState(false);
  const [error, setError] = useState('');
  const [geoError, setGeoError] = useState('');

  useEffect(() => {
    api
      .get('/theatres')
      .then(({ data }) => setTheatres(data.theatres))
      .catch((err) => setError(apiError(err)))
      .finally(() => setLoading(false));
  }, []);

  const findNearby = () => {
    setGeoError('');
    if (!navigator.geolocation) {
      setGeoError('Geolocation is not supported by this browser.');
      return;
    }
    setGeoLoading(true);
    navigator.geolocation.getCurrentPosition(
      async ({ coords }) => {
        try {
          const { data } = await api.get('/theatres/nearby', {
            params: { lat: coords.latitude, lng: coords.longitude, maxKm: 50 },
          });
          setNearby(data.theatres);
        } catch (err) {
          setGeoError(apiError(err));
        } finally {
          setGeoLoading(false);
        }
      },
      (err) => {
        setGeoError(err.code === 1 ? 'Location permission denied. Allow location access to find theatres near you.' : 'Could not read your location.');
        setGeoLoading(false);
      }
    );
  };

  const cities = ['All', ...Array.from(new Set(theatres.map((t) => t.city))).sort()];
  const visible = city === 'All' ? theatres : theatres.filter((t) => t.city === city);

  return (
    <section className="page">
      <div className="page-head">
        <div>
          <h1>Theatres</h1>
          <p className="muted">Find a screen near you.</p>
        </div>
        <button className="btn" onClick={findNearby} disabled={geoLoading}>
          {geoLoading ? 'Locating…' : '📍 Find theatres near me'}
        </button>
      </div>

      {geoError && <ErrorMsg message={geoError} />}
      {nearby && (
        <div className="nearby-wrap">
          <h2>Nearby theatres</h2>
          {nearby.length === 0 ? (
            <Empty message="No geo-tagged theatres within 50 km of your location." />
          ) : (
            <div className="theatre-list">
              {nearby.map((t) => (
                <TheatreCard key={t._id} theatre={t} distanceKm={t.distanceKm} />
              ))}
            </div>
          )}
        </div>
      )}

      <div className="chip-row">
        {cities.map((c) => (
          <button key={c} className={`chip ${c === city ? 'chip-active' : ''}`} onClick={() => setCity(c)}>
            {c}
          </button>
        ))}
      </div>

      {error && <ErrorMsg message={error} />}
      {loading ? (
        <Loader />
      ) : visible.length === 0 ? (
        <Empty message="No theatres found." />
      ) : (
        <div className="theatre-list">
          {visible.map((t) => (
            <TheatreCard key={t._id} theatre={t} />
          ))}
        </div>
      )}
    </section>
  );
}
