import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api, { apiError } from '../api';
import { Loader, ErrorMsg } from '../components/Feedback';

const MAX_SEATS = 10;

export default function SeatSelection() {
  const { id } = useParams();
  const [show, setShow] = useState(null);
  const [seatLabels, setSeatLabels] = useState([]);
  const [booked, setBooked] = useState([]);
  const [selected, setSelected] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [booking, setBooking] = useState(null);

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get(`/shows/${id}`);
      setShow(data.show);
      setSeatLabels(data.seatLabels);
      setBooked(data.bookedSeats);
      setSelected((prev) => prev.filter((s) => !data.bookedSeats.includes(s)));
    } catch (err) {
      setError(apiError(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [id]);

  const rows = useMemo(() => {
    const map = {};
    seatLabels.forEach((label) => {
      const row = label[0];
      (map[row] = map[row] || []).push(label);
    });
    return Object.entries(map);
  }, [seatLabels]);

  const toggleSeat = (label) => {
    if (booked.includes(label)) return;
    setSelected((prev) => {
      if (prev.includes(label)) return prev.filter((s) => s !== label);
      if (prev.length >= MAX_SEATS) return prev;
      return [...prev, label];
    });
  };

  const confirm = async () => {
    setSubmitting(true);
    setError('');
    try {
      const { data } = await api.post('/bookings', { showId: id, seats: selected });
      setBooking(data.booking);
    } catch (err) {
      setError(apiError(err));
      // Refresh seat map — someone may have taken our seats.
      try {
        const { data } = await api.get(`/shows/${id}`);
        setBooked(data.bookedSeats);
        setSelected((prev) => prev.filter((s) => !data.bookedSeats.includes(s)));
      } catch {
        /* keep previous map */
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <Loader label="Loading seat map…" />;
  if (!show) return <ErrorMsg message={error || 'Show not found.'} onRetry={load} />;

  if (booking) {
    return (
      <div className="auth-card success-card">
        <h2>Booking confirmed</h2>
        <p>
          <strong>{show.movie.title}</strong> — {show.date} at {show.time}, {show.screen}
        </p>
        <p>
          Seats: <strong>{booking.seats.join(', ')}</strong>
        </p>
        <p>
          Total paid: <strong>₹{booking.totalAmount}</strong>
        </p>
        <div className="btn-row">
          <Link className="btn" to="/my-bookings">
            View my bookings
          </Link>
          <Link className="btn btn-outline" to="/">
            Browse more movies
          </Link>
        </div>
      </div>
    );
  }

  return (
    <section className="seat-page">
      <div className="page-head">
        <div>
          <h1>{show.movie.title}</h1>
          <p className="muted">
            {show.date} · {show.time} · {show.screen} · ₹{show.price} per seat
          </p>
        </div>
        <Link className="btn btn-outline btn-sm" to={`/movies/${show.movie._id}`}>
          Back to shows
        </Link>
      </div>

      {error && <ErrorMsg message={error} />}

      <div className="screen-bar">SCREEN</div>

      <div className="seat-map">
        {rows.map(([row, labels]) => (
          <div key={row} className="seat-row">
            <span className="row-label">{row}</span>
            {labels.map((label) => {
              const isBooked = booked.includes(label);
              const isSelected = selected.includes(label);
              return (
                <button
                  key={label}
                  className={`seat ${isBooked ? 'seat-booked' : ''} ${isSelected ? 'seat-selected' : ''}`}
                  disabled={isBooked}
                  onClick={() => toggleSeat(label)}
                  title={isBooked ? `${label} — already booked` : label}
                >
                  {label.slice(1)}
                </button>
              );
            })}
          </div>
        ))}
      </div>

      <div className="seat-legend">
        <span><i className="seat" /> Available</span>
        <span><i className="seat seat-selected" /> Selected</span>
        <span><i className="seat seat-booked" /> Booked</span>
      </div>

      <div className="booking-bar">
        <div>
          {selected.length === 0 ? (
            <span className="muted">Select up to {MAX_SEATS} seats</span>
          ) : (
            <span>
              {selected.length} seat{selected.length > 1 ? 's' : ''}: <strong>{selected.join(', ')}</strong>
              {' · '}₹{selected.length * show.price}
            </span>
          )}
        </div>
        <button className="btn" disabled={selected.length === 0 || submitting} onClick={confirm}>
          {submitting ? 'Booking…' : 'Confirm booking'}
        </button>
      </div>
    </section>
  );
}