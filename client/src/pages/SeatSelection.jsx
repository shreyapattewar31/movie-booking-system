import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import api, { apiError } from '../api';
import { Loader, ErrorMsg } from '../components/Feedback';
import { formatTime } from '../format';

const MAX_SEATS = 10;
const TIER_LABELS = { silver: 'Silver', gold: 'Gold', recliner: 'Recliner' };

export default function SeatSelection() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [show, setShow] = useState(null);
  const [seatLabels, setSeatLabels] = useState([]);
  const [seatPrices, setSeatPrices] = useState({});
  const [seatTiers, setSeatTiers] = useState({});
  const [feeRate, setFeeRate] = useState(0.05);
  const [booked, setBooked] = useState([]);
  const [selected, setSelected] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get(`/shows/${id}`);
      setShow(data.show);
      setSeatLabels(data.seatLabels);
      setSeatPrices(data.seatPrices || {});
      setSeatTiers(data.seatTiers || {});
      if (typeof data.convenienceFeeRate === 'number') setFeeRate(data.convenienceFeeRate);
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
      navigate(`/bookings/${data.booking._id}/pay`);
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

  const breakdown = useMemo(() => {
    const grouped = new Map();
    for (const label of selected) {
      const tier = seatTiers[label] || 'silver';
      const unitPrice = seatPrices[label] || 0;
      const cur = grouped.get(tier) || {
        tier,
        label: TIER_LABELS[tier] || tier,
        count: 0,
        unitPrice,
        total: 0,
      };
      cur.count += 1;
      cur.total += unitPrice;
      grouped.set(tier, cur);
    }
    const items = Array.from(grouped.values());
    const subtotal = items.reduce((sum, item) => sum + item.total, 0);
    const convenienceFee = Math.round(subtotal * feeRate);
    const grandTotal = subtotal + convenienceFee;
    return { items, subtotal, convenienceFee, grandTotal };
  }, [selected, seatTiers, seatPrices, feeRate]);

  if (loading) return <Loader label="Loading seat map…" />;
  if (!show) return <ErrorMsg message={error || 'Show not found.'} onRetry={load} />;

  const started = new Date(`${show.date}T${show.time}`).getTime() <= Date.now();

  return (
    <section className="seat-page">
      <div className="page-head">
        <div>
          <h1>{show.movie.title}</h1>
          <p className="muted">
            {show.date} · {formatTime(show.time)} · {show.screen} · from ₹{show.pricing?.silver} per seat
          </p>
        </div>
        <Link className="btn btn-outline btn-sm" to={`/movies/${show.movie._id}`}>
          Back to shows
        </Link>
      </div>

      {started && <ErrorMsg message="This show has already started. Booking is closed." />}
      {error && <ErrorMsg message={error} />}

      <div className="screen-bar">SCREEN</div>

      <div className="seat-map">
        {rows.map(([row, labels]) => (
          <div key={row} className="seat-row">
            <span className="row-label">{row}</span>
            {labels.map((label) => {
              const isBooked = booked.includes(label);
              const isSelected = selected.includes(label);
              const tier = seatTiers[label] || 'silver';
              return (
                <button
                  key={label}
                  className={`seat seat-${tier} ${isBooked ? 'seat-booked' : ''} ${isSelected ? 'seat-selected' : ''}`}
                  disabled={isBooked}
                  onClick={() => toggleSeat(label)}
                  title={
                    isBooked
                      ? `${label} — already booked`
                      : `${label} — ${tier} ₹${seatPrices[label] ?? ''}`
                  }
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
        <span><i className="seat seat-silver" /> Silver ₹{show.pricing?.silver}</span>
        <span><i className="seat seat-gold" /> Gold ₹{show.pricing?.gold}</span>
        <span><i className="seat seat-recliner" /> Recliner ₹{show.pricing?.recliner}</span>
      </div>

      <div className="booking-bar">
        <div className="checkout-summary">
          {selected.length === 0 ? (
            <span className="muted">Select up to {MAX_SEATS} seats to see price breakdown</span>
          ) : (
            <>
              <div>
                <strong>{selected.length} seat{selected.length > 1 ? 's' : ''}:</strong>{' '}
                <span>{selected.join(', ')}</span>
              </div>
              <div className="breakdown-lines">
                {breakdown.items.map((item) => (
                  <span key={item.tier} className="muted small">
                    {item.count}× {item.label} @ ₹{item.unitPrice} = ₹{item.total}
                  </span>
                ))}
                <span className="muted small">
                  Subtotal: ₹{breakdown.subtotal} · Convenience Fee ({Math.round(feeRate * 100)}%): ₹{breakdown.convenienceFee}
                </span>
              </div>
              <div className="checkout-grand">
                Grand Total: <strong>₹{breakdown.grandTotal}</strong>
              </div>
            </>
          )}
        </div>
        <button className="btn" disabled={started || selected.length === 0 || submitting} onClick={confirm}>
          {started ? 'Booking closed' : submitting ? 'Reserving seats…' : 'Proceed to payment'}
        </button>
      </div>
    </section>
  );
}