import { useEffect, useState } from 'react';
import { useParams, useSearchParams, Link, useNavigate } from 'react-router-dom';
import api, { apiError } from '../api';
import { useLocationContext } from '../context/LocationContext';
import { Loader, ErrorMsg, Empty } from '../components/Feedback';
import './BuyTickets.css';

const formatDate = (dateStr) => {
  const date = new Date(`${dateStr}T00:00:00`);
  return {
    dayOfWeek: date.toLocaleDateString(undefined, { weekday: 'short' }).toUpperCase(),
    day: date.getDate(),
    month: date.toLocaleDateString(undefined, { month: 'short' }).toUpperCase(),
    fullDate: dateStr,
  };
};

const formatTime = (time) => {
  if (!time) return 'N/A';
  const [hours, minutes] = time.split(':');
  const hour = parseInt(hours);
  const ampm = hour >= 12 ? 'PM' : 'AM';
  const displayHour = hour > 12 ? hour - 12 : hour === 0 ? 12 : hour;
  return `${displayHour}:${minutes} ${ampm}`;
};

export default function BuyTickets() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { location: userLocation } = useLocationContext();
  const queryCity = searchParams.get('city');

  const [movie, setMovie] = useState(null);
  const [shows, setShows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedDate, setSelectedDate] = useState(null);
  const [availableDates, setAvailableDates] = useState([]);
  const [showsByTheatre, setShowsByTheatre] = useState({});

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get(`/movies/${id}`);
      setMovie(data.movie);
      setShows(data.shows);

      const dates = [...new Set(data.shows.map((s) => s.date))].sort();
      setAvailableDates(dates);
      if (dates.length > 0 && !selectedDate) {
        setSelectedDate(dates[0]);
      }
    } catch (err) {
      setError(apiError(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [id]);

  useEffect(() => {
    // Group shows by theatre
    if (selectedDate && shows.length > 0) {
      const filtered = shows.filter((s) => s.date === selectedDate);
      const grouped = {};
      filtered.forEach((show) => {
        const theatreId = show.theatre?._id || 'unknown';
        if (!grouped[theatreId]) {
          grouped[theatreId] = {
            name: show.theatre?.name || 'Theatre',
            city: show.theatre?.city || show.city || '',
            distance: show.theatre?.distance || '',
            shows: [],
          };
        }
        grouped[theatreId].shows.push(show);
      });
      setShowsByTheatre(grouped);
    }
  }, [selectedDate, shows]);

  const handleDateSelect = (date) => {
    setSelectedDate(date);
  };

  const handleShowClick = (showId) => {
    navigate(`/shows/${showId}/book`);
  };

  if (loading) return <Loader label="Loading shows…" />;
  if (error) return <ErrorMsg message={error} onRetry={load} />;
  if (!movie) return null;

  const theatreCount = Object.keys(showsByTheatre).length;
  const totalShowCount = Object.values(showsByTheatre).reduce((sum, theatre) => sum + theatre.shows.length, 0);

  return (
    <section className="buy-tickets-page">
      {/* Header */}
      <div className="buy-tickets-header">
        <div className="header-content">
          <Link to={`/movies/${id}`} className="back-link">← Back</Link>
          <div>
            <h1 className="movie-title">{movie.title}</h1>
            <div className="movie-metadata">
              <span className="badge">{movie.language}</span>
              <span className="badge">{movie.genre}</span>
              <span className="badge">{movie.duration} min</span>
            </div>
          </div>
        </div>
      </div>

      {/* City Indicator */}
      <div className="city-indicator">
        <span className="label">Showing in:</span>
        <span className="city-name">{userLocation?.city || queryCity || 'Select City'}</span>
      </div>

      {/* Date Strip */}
      <div className="date-strip-wrapper">
        <div className="date-strip">
          {availableDates.map((date) => {
            const { dayOfWeek, day, month } = formatDate(date);
            const isSelected = selectedDate === date;
            return (
              <button
                key={date}
                className={`date-button ${isSelected ? 'active' : ''}`}
                onClick={() => handleDateSelect(date)}
              >
                <div className="day-of-week">{dayOfWeek}</div>
                <div className="date-number">{day}</div>
                <div className="month">{month}</div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Filter Bar */}
      <div className="filter-bar">
        <div className="filter-info">
          {theatreCount > 0 && (
            <span className="result-count">
              {theatreCount} theatre{theatreCount !== 1 ? 's' : ''} · {totalShowCount} show{totalShowCount !== 1 ? 's' : ''}
            </span>
          )}
        </div>
        <div className="filter-legend">
          <div className="legend-item available">
            <span className="dot"></span>
            <span>Available</span>
          </div>
          <div className="legend-item filling-fast">
            <span className="dot"></span>
            <span>Filling Fast</span>
          </div>
        </div>
      </div>

      {/* Shows List */}
      {totalShowCount === 0 ? (
        <Empty message={`No shows available on ${formatDate(selectedDate).fullDate}`} />
      ) : (
        <div className="shows-container">
          {Object.entries(showsByTheatre).map(([theatreId, theatreData]) => (
            <div key={theatreId} className="theatre-section">
              <div className="theatre-header">
                <div>
                  <h3 className="theatre-name">{theatreData.name}</h3>
                  <p className="theatre-info">
                    {theatreData.city}
                    {theatreData.distance && ` · ${theatreData.distance}`}
                  </p>
                </div>
              </div>

              <div className="showtime-grid">
                {theatreData.shows.map((show) => {
                  const available = show.totalSeats - show.bookedSeats.length;
                  const soldOut = available <= 0;
                  const fillingFast = !soldOut && available / show.totalSeats <= 0.3;
                  const ended = new Date(`${show.date}T${show.time}`).getTime() <= Date.now();

                  return (
                    <button
                      key={show._id}
                      className={`showtime-pill ${
                        ended ? 'ended' : soldOut ? 'sold-out' : fillingFast ? 'filling-fast' : 'available'
                      }`}
                      onClick={() => !ended && !soldOut && handleShowClick(show._id)}
                      disabled={ended || soldOut}
                    >
                      <div className="time">{formatTime(show.time)}</div>
                      <div className="subtext">
                        {ended ? 'Ended' : soldOut ? 'Sold Out' : fillingFast ? 'Filling Fast' : `${available}/${show.totalSeats}`}
                      </div>
                      {show.pricing?.silver && (
                        <div className="price">₹{show.pricing.silver}</div>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
