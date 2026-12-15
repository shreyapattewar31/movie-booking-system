import { useEffect, useState } from 'react';
import api, { apiError } from '../api';
import { useLocationContext } from '../context/LocationContext';
import { Empty, ErrorMsg, Loader } from '../components/Feedback';
import LocationFields from '../components/LocationFields';

const TheatreCard = ({ theatre, distanceKm }) => (
  <div className="theatre-card">
    <div>
      <h3>{theatre.name}</h3>
      {theatre.area && <p className="small" style={{ color: 'var(--gold)', margin: '2px 0' }}>{theatre.area}</p>}
      <p className="muted">
        {[theatre.address, theatre.city, theatre.state, theatre.pincode].filter(Boolean).join(', ')}
      </p>
      <p className="muted small">{(theatre.screens || []).join(' · ')}</p>
    </div>
    {distanceKm != null && <span className="badge distance-badge">{distanceKm} km away</span>}
  </div>
);

export default function TheatresPage() {
  const {
    location,
    locationLabel,
    nearbyTheatres,
    locating,
    locationError,
    promptLocation,
    selectManualLocation,
  } = useLocationContext();
  const [theatres, setTheatres] = useState([]);
  const [city, setCity] = useState('All');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [manual, setManual] = useState({ state: '', city: '', pincode: '' });

  useEffect(() => {
    api
      .get('/theatres')
      .then(({ data }) => setTheatres(data.theatres))
      .catch((err) => setError(apiError(err)))
      .finally(() => setLoading(false));
  }, []);

  const cities = ['All', ...Array.from(new Set(theatres.map((t) => t.city))).sort()];
  const visible = city === 'All' ? theatres : theatres.filter((t) => t.city === city);

  const searchManual = async (e) => {
    e.preventDefault();
    if (!manual.state && !manual.city && !manual.pincode) return;
    await selectManualLocation(manual);
  };

  return (
    <section className="page">
      <div className="page-head">
        <div>
          <h1>Theatres</h1>
          <p className="muted">
            {location.status === 'allowed' || location.status === 'manual'
              ? `Showing theatres near ${locationLabel}${location.pincode ? ` (${location.pincode})` : ''}`
              : 'Find real theatres near your current location, city, or PIN code.'}
          </p>
        </div>
        <button className="btn" onClick={() => promptLocation({ askNotification: true })} disabled={locating}>
          {locating ? 'Locating…' : '📍 Find theatres near me'}
        </button>
      </div>

      {locationError && <ErrorMsg message={locationError} />}

      <form onSubmit={searchManual} className="theatre-location-filter">
        <LocationFields
          value={manual}
          onChange={(patch) => setManual((prev) => ({ ...prev, ...patch }))}
        />
        <button
          type="submit"
          className="btn btn-outline btn-sm"
          disabled={locating || (!manual.state && !manual.city && !manual.pincode)}
        >
          Search by Location / PIN
        </button>
      </form>

      {(location.status === 'allowed' || location.status === 'manual') && (
        <div className="nearby-wrap">
          <h2>
            Nearby theatres {locationLabel !== 'Select Location' ? `— ${locationLabel}` : ''}
          </h2>
          {nearbyTheatres.length === 0 ? (
            <Empty message="No geo-tagged theatres within 50 km of this location." />
          ) : (
            <div className="theatre-list">
              {nearbyTheatres.map((t) => (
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
