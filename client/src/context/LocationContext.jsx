import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import api, { apiError } from '../api';
import { useAuth } from './AuthContext';

const STORAGE_KEY = 'cinebook_location';

const loadSaved = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

const LocationContext = createContext(null);

export const LocationProvider = ({ children }) => {
  const { user } = useAuth();
  const [location, setLocation] = useState(() => loadSaved() || { status: 'idle' });
  const [nearbyTheatres, setNearbyTheatres] = useState([]);
  const [locating, setLocating] = useState(false);
  const [locationError, setLocationError] = useState('');
  const [pickerOpen, setPickerOpen] = useState(false);

  const persistLocation = (next) => {
    setLocation(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      /* ignore storage quota */
    }
  };

  const fetchNearby = useCallback(async (params) => {
    const { data } = await api.get('/theatres/nearby', { params });
    setNearbyTheatres(data.theatres || []);
    return data;
  }, []);

  // Re-hydrate nearby theatres on load if we already have a saved location
  useEffect(() => {
    if (location.status === 'allowed' && location.lat != null && location.lng != null) {
      fetchNearby({ lat: location.lat, lng: location.lng, maxKm: 50 }).catch(() => {});
    } else if (location.status === 'manual') {
      if (location.pincode) fetchNearby({ pincode: location.pincode, maxKm: 50 }).catch(() => {});
      else if (location.city) fetchNearby({ city: location.city }).catch(() => {});
      else if (location.state) fetchNearby({ state: location.state }).catch(() => {});
    }
  }, []);

  const promptLocation = useCallback(
    async ({ askNotification = false } = {}) => {
      setLocationError('');
      if (askNotification && typeof Notification !== 'undefined' && Notification.permission === 'default') {
        Notification.requestPermission().catch(() => {});
      }

      if (!navigator.geolocation) {
        setLocationError('Geolocation is not supported by your browser. Choose your city or PIN manually.');
        persistLocation({ status: 'denied' });
        return false;
      }

      setLocating(true);
      return new Promise((resolve) => {
        navigator.geolocation.getCurrentPosition(
          async ({ coords }) => {
            try {
              const data = await fetchNearby({
                lat: coords.latitude,
                lng: coords.longitude,
                maxKm: 50,
              });
              const det = data.detectedLocation || {};
              persistLocation({
                status: 'allowed',
                lat: coords.latitude,
                lng: coords.longitude,
                area: det.area || '',
                city: det.city || data.theatres?.[0]?.city || '',
                state: det.state || data.theatres?.[0]?.state || '',
                pincode: det.pincode || '',
              });
              setPickerOpen(false);
              resolve(true);
            } catch (err) {
              setLocationError(apiError(err));
              resolve(false);
            } finally {
              setLocating(false);
            }
          },
          (err) => {
            const denied = err.code === 1;
            persistLocation({ status: 'denied' });
            setLocationError(
              denied
                ? 'Location permission was blocked. You can allow it from the site icon next to the URL or choose your city / PIN below.'
                : 'Could not detect your location. Please pick your city or PIN code.'
            );
            setLocating(false);
            resolve(false);
          },
          { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
        );
      });
    },
    [fetchNearby]
  );

  const selectManualLocation = useCallback(
    async ({ state = '', city = '', pincode = '' }) => {
      setLocating(true);
      setLocationError('');
      try {
        const params = pincode ? { pincode, maxKm: 50 } : city ? { city } : { state };
        const data = await fetchNearby(params);
        const det = data.detectedLocation || {};
        persistLocation({
          status: 'manual',
          lat: null,
          lng: null,
          area: det.area || '',
          city: det.city || city || data.theatres?.[0]?.city || '',
          state: det.state || state || data.theatres?.[0]?.state || '',
          pincode: det.pincode || pincode || '',
        });
        setPickerOpen(false);
        return true;
      } catch (err) {
        setLocationError(apiError(err));
        return false;
      } finally {
        setLocating(false);
      }
    },
    [fetchNearby]
  );

  const clearLocation = useCallback(() => {
    setNearbyTheatres([]);
    setLocationError('');
    persistLocation({ status: 'idle' });
  }, []);

  // Automatically ask for browser location when user logs in if location wasn't already set
  useEffect(() => {
    if (user && location.status === 'idle') {
      promptLocation({ askNotification: false });
    }
  }, [user, location.status, promptLocation]);

  const locationLabel = location.area && location.city
    ? `${location.area}, ${location.city}`
    : location.city || location.state || (location.pincode ? `PIN ${location.pincode}` : 'Select Location');

  return (
    <LocationContext.Provider
      value={{
        location,
        locationLabel,
        nearbyTheatres,
        locating,
        locationError,
        pickerOpen,
        setPickerOpen,
        promptLocation,
        selectManualLocation,
        clearLocation,
      }}
    >
      {children}
    </LocationContext.Provider>
  );
};

export const useLocationContext = () => useContext(LocationContext);
