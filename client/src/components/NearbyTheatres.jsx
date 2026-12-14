import { useState, useEffect } from 'react';

export default function NearbyTheatres({ onTheatresFound, initialCity = '', initialState = '' }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [theatres, setTheatres] = useState([]);
  const [locationMethod, setLocationMethod] = useState(''); // 'geolocation', 'city', 'state'
  const [userCoordinates, setUserCoordinates] = useState(null);
  const [fallbackCity, setFallbackCity] = useState(initialCity);
  const [fallbackState, setFallbackState] = useState(initialState);

  // Format distance for display
  const formatDistance = (distanceKm) => {
    if (distanceKm < 1) {
      return `${Math.round(distanceKm * 1000)}m away`;
    }
    return `${distanceKm}km away`;
  };

  // Find nearby theatres using geolocation
  const findNearbyByLocation = () => {
    setLoading(true);
    setError('');
    setTheatres([]);
    setLocationMethod('');

    if (!navigator.geolocation) {
      setError('Geolocation is not supported by your browser');
      setLoading(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        setUserCoordinates({ lat: latitude, lng: longitude });

        try {
          const response = await fetch(
            `/api/theatres/nearby?lat=${latitude}&lng=${longitude}&radius=15`,
            {
              headers: { 'Content-Type': 'application/json' },
            }
          );

          if (!response.ok) {
            throw new Error(`API error: ${response.status}`);
          }

          const data = await response.json();
          setTheatres(data.theatres || []);
          setLocationMethod('geolocation');

          if (onTheatresFound) {
            onTheatresFound(data.theatres, 'geolocation');
          }

          if (data.theatres.length === 0) {
            setError('No theatres found within 15km');
          }
        } catch (err) {
          setError(`Failed to fetch nearby theatres: ${err.message}`);
        } finally {
          setLoading(false);
        }
      },
      (err) => {
        setError(`Geolocation error: ${err.message}`);
        setLoading(false);
      }
    );
  };

  // Find theatres by city (fallback)
  const findByCity = async () => {
    if (!fallbackCity.trim()) {
      setError('Please enter a city name');
      return;
    }

    setLoading(true);
    setError('');
    setTheatres([]);

    try {
      const response = await fetch(
        `/api/theatres/nearby?city=${encodeURIComponent(fallbackCity)}`,
        {
          headers: { 'Content-Type': 'application/json' },
        }
      );

      if (!response.ok) {
        throw new Error(`API error: ${response.status}`);
      }

      const data = await response.json();
      setTheatres(data.theatres || []);
      setLocationMethod('city');

      if (onTheatresFound) {
        onTheatresFound(data.theatres, 'city');
      }

      if (data.theatres.length === 0) {
        setError(`No theatres found in ${fallbackCity}`);
      }
    } catch (err) {
      setError(`Failed to fetch theatres: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  // Find theatres by state (fallback)
  const findByState = async () => {
    if (!fallbackState.trim()) {
      setError('Please enter a state name');
      return;
    }

    setLoading(true);
    setError('');
    setTheatres([]);

    try {
      const response = await fetch(
        `/api/theatres/nearby?state=${encodeURIComponent(fallbackState)}`,
        {
          headers: { 'Content-Type': 'application/json' },
        }
      );

      if (!response.ok) {
        throw new Error(`API error: ${response.status}`);
      }

      const data = await response.json();
      setTheatres(data.theatres || []);
      setLocationMethod('state');

      if (onTheatresFound) {
        onTheatresFound(data.theatres, 'state');
      }

      if (data.theatres.length === 0) {
        setError(`No theatres found in ${fallbackState}`);
      }
    } catch (err) {
      setError(`Failed to fetch theatres: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  // Auto-detect location on component mount
  useEffect(() => {
    if (initialCity || initialState) {
      // If user has city/state in profile, use it
      if (initialCity) {
        setFallbackCity(initialCity);
      } else if (initialState) {
        setFallbackState(initialState);
      }
    }
  }, [initialCity, initialState]);

  return (
    <div style={{ padding: '20px', backgroundColor: '#f5f5f5', borderRadius: '8px', marginBottom: '20px' }}>
      <h2>🎬 Find Nearby Theatres</h2>

      {/* Geolocation Section */}
      <div style={{ marginBottom: '20px', padding: '15px', backgroundColor: 'white', borderRadius: '6px' }}>
        <h3>📍 By Current Location</h3>
        <p style={{ color: '#666', fontSize: '14px' }}>
          Allow access to your location to find theatres near you
        </p>
        <button
          onClick={findNearbyByLocation}
          disabled={loading}
          style={{
            padding: '10px 20px',
            backgroundColor: '#E50914',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            cursor: loading ? 'not-allowed' : 'pointer',
            opacity: loading ? 0.6 : 1,
          }}
        >
          {loading && locationMethod === 'geolocation' ? '📍 Finding nearby...' : '📍 Find Nearby Theatres'}
        </button>
        {userCoordinates && (
          <p style={{ marginTop: '10px', color: '#666', fontSize: '12px' }}>
            ✓ Location: {userCoordinates.lat.toFixed(4)}°, {userCoordinates.lng.toFixed(4)}°
          </p>
        )}
      </div>

      {/* City Fallback Section */}
      <div style={{ marginBottom: '20px', padding: '15px', backgroundColor: 'white', borderRadius: '6px' }}>
        <h3>🏙️ By City</h3>
        <div style={{ display: 'flex', gap: '10px' }}>
          <input
            type="text"
            placeholder="Enter city name (e.g., Mumbai)"
            value={fallbackCity}
            onChange={(e) => setFallbackCity(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && findByCity()}
            style={{
              flex: 1,
              padding: '10px',
              border: '1px solid #ddd',
              borderRadius: '4px',
              fontSize: '14px',
            }}
          />
          <button
            onClick={findByCity}
            disabled={loading}
            style={{
              padding: '10px 20px',
              backgroundColor: '#1f77d4',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: loading ? 'not-allowed' : 'pointer',
              opacity: loading ? 0.6 : 1,
            }}
          >
            {loading && locationMethod === 'city' ? 'Searching...' : 'Search'}
          </button>
        </div>
      </div>

      {/* State Fallback Section */}
      <div style={{ marginBottom: '20px', padding: '15px', backgroundColor: 'white', borderRadius: '6px' }}>
        <h3>🗺️ By State</h3>
        <div style={{ display: 'flex', gap: '10px' }}>
          <input
            type="text"
            placeholder="Enter state name (e.g., Maharashtra)"
            value={fallbackState}
            onChange={(e) => setFallbackState(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && findByState()}
            style={{
              flex: 1,
              padding: '10px',
              border: '1px solid #ddd',
              borderRadius: '4px',
              fontSize: '14px',
            }}
          />
          <button
            onClick={findByState}
            disabled={loading}
            style={{
              padding: '10px 20px',
              backgroundColor: '#28a745',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: loading ? 'not-allowed' : 'pointer',
              opacity: loading ? 0.6 : 1,
            }}
          >
            {loading && locationMethod === 'state' ? 'Searching...' : 'Search'}
          </button>
        </div>
      </div>

      {/* Error Display */}
      {error && (
        <div style={{
          padding: '10px',
          backgroundColor: '#fee',
          color: '#c33',
          borderRadius: '4px',
          marginBottom: '15px',
          fontSize: '14px',
        }}>
          ⚠️ {error}
        </div>
      )}

      {/* Loading State */}
      {loading && (
        <div style={{
          textAlign: 'center',
          padding: '20px',
          color: '#666',
        }}>
          ⏳ Loading theatres...
        </div>
      )}

      {/* Results Display */}
      {!loading && theatres.length > 0 && (
        <div style={{ marginTop: '20px' }}>
          <h3>
            {theatres.length} Theatre{theatres.length !== 1 ? 's' : ''} Found
            {locationMethod === 'geolocation' && ' Nearby'}
            {locationMethod === 'city' && ` in ${fallbackCity}`}
            {locationMethod === 'state' && ` in ${fallbackState}`}
          </h3>
          <div style={{ display: 'grid', gap: '10px' }}>
            {theatres.map((theatre) => (
              <div
                key={theatre._id}
                style={{
                  padding: '15px',
                  backgroundColor: 'white',
                  borderRadius: '6px',
                  borderLeft: '4px solid #E50914',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
                  <div>
                    <h4 style={{ margin: '0 0 5px 0', color: '#333' }}>🎭 {theatre.name}</h4>
                    {theatre.area && (
                      <p style={{ margin: '3px 0', color: '#E50914', fontSize: '13px', fontWeight: '500' }}>
                        📌 {theatre.area}
                      </p>
                    )}
                    <p style={{ margin: '5px 0', color: '#666', fontSize: '14px' }}>
                      📍 {theatre.address || `${theatre.city}, ${theatre.state}`}
                    </p>
                    <p style={{ margin: '5px 0', color: '#666', fontSize: '14px' }}>
                      📺 {theatre.screens?.length || 3} screens
                    </p>
                  </div>
                  {(theatre.distanceKm !== undefined || theatre.distance !== undefined) && (
                    <div style={{
                      textAlign: 'right',
                      padding: '10px',
                      backgroundColor: '#f0f0f0',
                      borderRadius: '4px',
                      minWidth: '100px',
                    }}>
                      <div style={{ fontSize: '12px', color: '#666' }}>Distance</div>
                      <div style={{ fontSize: '18px', fontWeight: 'bold', color: '#E50914' }}>
                        {formatDistance(theatre.distanceKm || theatre.distance)}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* No Results */}
      {!loading && theatres.length === 0 && locationMethod && !error && (
        <div style={{
          padding: '20px',
          textAlign: 'center',
          color: '#666',
          backgroundColor: 'white',
          borderRadius: '6px',
        }}>
          No theatres found. Try a different location or search method.
        </div>
      )}
    </div>
  );
}
