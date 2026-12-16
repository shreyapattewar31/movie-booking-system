import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import api, { apiError } from '../api';
import { Loader, ErrorMsg } from '../components/Feedback';
import { formatTime } from '../format';
import BookingSeatMatrix from '../components/BookingSeatMatrix';
import SeatViewPreviewModal from '../components/SeatViewPreviewModal';

const MAX_SEATS = 10;
const DEFAULT_TIER_LABELS = {
  silver: 'Silver / Classic',
  gold: 'Gold / Prime',
  recliner: 'VIP / Recliner',
};
const DEFAULT_TAX_RATE = 0.18;

const WIZARD_STEPS = [
  { num: 1, label: 'Choose your seats' },
  { num: 2, label: 'Grab a bite!' },
  { num: 3, label: 'Offers & coupons' },
];

export default function SeatSelection() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [show, setShow] = useState(null);
  const [seatLabels, setSeatLabels] = useState([]);
  const [seatPrices, setSeatPrices] = useState({});
  const [seatTiers, setSeatTiers] = useState({});
  const [tierLabels, setTierLabels] = useState(DEFAULT_TIER_LABELS);
  const [feeRate, setFeeRate] = useState(0.05);
  const [taxRate, setTaxRate] = useState(DEFAULT_TAX_RATE);
  const [booked, setBooked] = useState([]);
  const [selected, setSelected] = useState([]);
  const [combos, setCombos] = useState([]);
  const [foodCategories, setFoodCategories] = useState([]);
  const [foodTab, setFoodTab] = useState('All');
  const [availablePromos, setAvailablePromos] = useState([]);
  const [addons, setAddons] = useState({}); // code -> qty
  const [promoInput, setPromoInput] = useState('');
  const [promo, setPromo] = useState(null); // { code, discount, description }
  const [promoError, setPromoError] = useState('');
  const [promoChecking, setPromoChecking] = useState(false);
  const [step, setStep] = useState(1);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const [showRes, combosRes, promosRes] = await Promise.all([
        api.get(`/shows/${id}`),
        api.get('/combos'),
        api.get('/promos'),
      ]);
      const data = showRes.data;
      setShow(data.show);
      setSeatLabels(data.seatLabels);
      setSeatPrices(data.seatPrices || {});
      setSeatTiers(data.seatTiers || {});
      if (data.tierLabels) setTierLabels(data.tierLabels);
      if (typeof data.convenienceFeeRate === 'number') setFeeRate(data.convenienceFeeRate);
      if (typeof data.taxRate === 'number') setTaxRate(data.taxRate);
      setBooked(data.bookedSeats);
      setSelected((prev) => prev.filter((s) => !data.bookedSeats.includes(s)));
      setCombos(combosRes.data.combos || []);
      setFoodCategories(combosRes.data.categories || []);
      setAvailablePromos(promosRes.data.promos || []);
    } catch (err) {
      setError(apiError(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [id]);

  // Keep rows calculation for compatibility with existing code that may use it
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

  const goStep = (n) => {
    setStep(n);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const setQty = (code, qty) => {
    setAddons((prev) => {
      const next = { ...prev };
      if (qty <= 0) delete next[code];
      else next[code] = qty;
      return next;
    });
  };

  const addonItems = useMemo(
    () =>
      Object.entries(addons).map(([code, qty]) => {
        const combo = combos.find((c) => c.code === code);
        return { code, name: combo?.name || code, qty, unitPrice: combo?.price || 0 };
      }),
    [addons, combos]
  );

  const ticketSubtotal = useMemo(
    () => selected.reduce((sum, label) => sum + (seatPrices[label] || 0), 0),
    [selected, seatPrices]
  );
  const addonsTotal = useMemo(
    () => addonItems.reduce((sum, a) => sum + a.unitPrice * a.qty, 0),
    [addonItems]
  );

  const gross = ticketSubtotal + addonsTotal;
  // Re-preview the discount live when quantities change (server recomputes on booking).
  const promoBelowMin = !!promo?.minAmount && gross < promo.minAmount;
  const promoDiscount = useMemo(() => {
    if (!promo || promoBelowMin) return 0;
    if (promo.type) {
      let d = promo.type === 'percent' ? Math.round((gross * promo.value) / 100) : promo.value;
      if (promo.maxDiscount != null) d = Math.min(d, promo.maxDiscount);
      return Math.min(d, gross);
    }
    return promo.discount || 0;
  }, [promo, gross, promoBelowMin]);
  const subtotal = Math.max(0, gross - promoDiscount);
  const convenienceFee = Math.round(subtotal * feeRate);
  const tax = Math.round(subtotal * taxRate);
  const grandTotal = subtotal + convenienceFee + tax;

  const ticketGroups = useMemo(() => {
    const grouped = new Map();
    for (const label of selected) {
      const tier = seatTiers[label] || 'silver';
      const unitPrice = seatPrices[label] || 0;
      const cur = grouped.get(tier) || {
        tier,
        label: tierLabels[tier] || tier,
        count: 0,
        unitPrice,
        total: 0,
      };
      cur.count += 1;
      cur.total += unitPrice;
      grouped.set(tier, cur);
    }
    return Array.from(grouped.values());
  }, [selected, seatTiers, seatPrices, tierLabels]);

  const applyPromo = async (codeOverride) => {
    const code = (codeOverride ?? promoInput).trim();
    setPromoError('');
    if (!code) {
      setPromo(null);
      return;
    }
    setPromoChecking(true);
    try {
      const { data } = await api.get(`/promos/${encodeURIComponent(code.toUpperCase())}`, {
        params: { amount: gross },
      });
      setPromo(data);
      setPromoInput(data.code);
    } catch (err) {
      setPromo(null);
      setPromoError(apiError(err));
    } finally {
      setPromoChecking(false);
    }
  };

  const removePromo = () => {
    setPromo(null);
    setPromoInput('');
    setPromoError('');
  };

  const confirm = async () => {
    setSubmitting(true);
    setError('');
    try {
      const { data } = await api.post('/bookings', {
        showId: id,
        seats: selected,
        addons: addonItems.map((a) => ({ code: a.code, qty: a.qty })),
        promoCode: promo?.code || undefined,
      });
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

  if (loading) return <Loader label="Loading seat map…" />;
  if (!show) return <ErrorMsg message={error || 'Show not found.'} onRetry={load} />;

  const started = new Date(`${show.date}T${show.time}`).getTime() <= Date.now();
  const theatreLabel = show.theatre?.name ? `${show.theatre.name} · ` : '';
  const cityLabel = show.theatre?.city ? `${show.theatre.city} · ` : '';
  const canNextFromSeats = selected.length > 0 && !started;

  return (
    <section className="seat-page">
      <div className="page-head">
        <div>
          <h1>{show.movie.title}</h1>
          <p className="muted">
            {cityLabel}
            {theatreLabel}
            {show.date} · {formatTime(show.time)} · {show.screen} · from ₹{show.pricing?.silver} per seat
          </p>
        </div>
        <Link className="btn btn-outline btn-sm" to={`/movies/${show.movie._id}`}>
          Back to shows
        </Link>
      </div>

      {started && <ErrorMsg message="This show has already started. Booking is closed." />}
      {error && <ErrorMsg message={error} />}

      <div className="wizard-steps">
        {WIZARD_STEPS.map((s) => (
          <button
            key={s.num}
            type="button"
            className={`wizard-step ${step === s.num ? 'active' : ''} ${step > s.num ? 'done' : ''}`}
            aria-current={step === s.num ? 'step' : undefined}
            onClick={() => goStep(s.num)}
          >
            <span className="step-num">{s.num}</span> {s.label}
          </button>
        ))}
      </div>

      {step === 1 && (
        <>
          <h2 className="section-title step-title">
            <span className="step-num">1</span> Choose your seats
          </h2>

          <BookingSeatMatrix
            seatLabels={seatLabels}
            seatTiers={seatTiers}
            seatPrices={seatPrices}
            tierLabels={tierLabels}
            bookedSeats={booked}
            selectedSeats={selected}
            onToggleSeat={toggleSeat}
            maxSeats={MAX_SEATS}
          />

          <div className="seat-legend modern-legend">
            <div className="legend-title">Seat Categories</div>
            <div className="legend-items">
              <span className="legend-item">
                <span className="legend-box" style={{ backgroundColor: '#eab308' }} /> 
                {tierLabels.recliner} ₹{show.pricing?.recliner}
              </span>
              <span className="legend-item">
                <span className="legend-box" style={{ backgroundColor: '#d97706' }} /> 
                {tierLabels.gold} ₹{show.pricing?.gold}
              </span>
              <span className="legend-item">
                <span className="legend-box" style={{ backgroundColor: '#6b7280' }} /> 
                {tierLabels.silver} ₹{show.pricing?.silver}
              </span>
              <span className="legend-item">
                <span className="legend-box" style={{ backgroundColor: '#dc2626' }} /> 
                Booked
              </span>
            </div>
          </div>

          {selected.length > 0 && (
            <div className="selected-seats-preview">
              <strong>Selected Seats ({selected.length}/{MAX_SEATS}):</strong>
              <div className="seats-list">
                {selected.sort().map(seat => (
                  <span key={seat} className="seat-tag">
                    {seat}
                    <button
                      type="button"
                      className="seat-tag-remove"
                      onClick={() => toggleSeat(seat)}
                      aria-label={`Remove ${seat}`}
                    >
                      ✕
                    </button>
                  </span>
                ))}
              </div>
            </div>
          )}
        </>
      )}

      {step === 2 && (
        <>
          <h2 className="section-title step-title">
            <span className="step-num">2</span> Grab a bite!{' '}
            <span className="muted small">— food &amp; beverages, pre-order and collect at your seat</span>
          </h2>
          {foodCategories.length > 0 && (
            <div className="tabs food-tabs">
              {['All', ...foodCategories].map((cat) => (
                <button
                  key={cat}
                  className={foodTab === cat ? 'tab active' : 'tab'}
                  onClick={() => setFoodTab(cat)}
                >
                  {cat}
                </button>
              ))}
            </div>
          )}
          <div className="combo-grid">
            {combos
              .filter((c) => foodTab === 'All' || c.category === foodTab)
              .map((c) => {
                const qty = addons[c.code] || 0;
                return (
                  <div key={c.code} className={`combo-card ${qty ? 'combo-selected' : ''}`}>
                    <div className="combo-info">
                      <strong>{c.name}</strong>
                      <span className="muted small">{c.description}</span>
                    </div>
                    <div className="combo-actions">
                      <span className="combo-price">₹{c.price}</span>
                      {qty === 0 ? (
                        <button type="button" className="btn btn-sm" onClick={() => setQty(c.code, 1)}>
                          Add
                        </button>
                      ) : (
                        <div className="qty-stepper">
                          <button type="button" onClick={() => setQty(c.code, qty - 1)}>
                            −
                          </button>
                          <span>{qty}</span>
                          <button type="button" disabled={qty >= 5} onClick={() => setQty(c.code, qty + 1)}>
                            +
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
          </div>
          <p className="muted small">Food is optional — you can skip this step.</p>
        </>
      )}

      {step === 3 && (
        <>
          <h2 className="section-title step-title">
            <span className="step-num">3</span> Offers &amp; coupons
          </h2>
          {availablePromos.length > 0 && (
            <div className="coupon-list">
              {availablePromos.map((p) => (
                <div key={p.code} className={`coupon-card ${promo?.code === p.code ? 'coupon-applied' : ''}`}>
                  <div className="coupon-info">
                    <strong className="coupon-code">{p.code}</strong>
                    <span className="small">
                      {p.description ||
                        (p.type === 'percent' ? `${p.value}% off` : `₹${p.value} off`)}
                    </span>
                    <span className="muted small coupon-terms">
                      {p.minAmount > 0 ? `Min order ₹${p.minAmount}` : 'No minimum order'}
                      {p.maxDiscount ? ` · max discount ₹${p.maxDiscount}` : ''}
                      {p.expiresAt
                        ? ` · valid till ${new Date(p.expiresAt).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' })}`
                        : ''}
                    </span>
                  </div>
                  {promo?.code === p.code ? (
                    <button type="button" className="btn btn-outline btn-sm" onClick={removePromo}>
                      Remove
                    </button>
                  ) : (
                    <button type="button" className="btn btn-sm" disabled={promoChecking} onClick={() => applyPromo(p.code)}>
                      Apply
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
          <div className="promo-row">
            <input
              value={promoInput}
              onChange={(e) => {
                setPromoInput(e.target.value.toUpperCase());
                setPromo(null);
                setPromoError('');
              }}
              placeholder="Enter coupon code (e.g. FIRST50)"
            />
            <button type="button" className="btn btn-outline" disabled={promoChecking} onClick={() => applyPromo()}>
              {promoChecking ? 'Checking…' : 'Apply'}
            </button>
            {promo && (
              <span className="promo-applied">
                {promo.code} applied — you save ₹{promoDiscount}
                <button type="button" className="promo-remove" onClick={removePromo} aria-label="Remove promo">
                  ✕
                </button>
              </span>
            )}
            {promoBelowMin && (
              <span className="field-error">
                {promo.code} needs a minimum order of ₹{promo.minAmount} — add more items to use it.
              </span>
            )}
            {promoError && <span className="field-error">{promoError}</span>}
          </div>
          <p className="muted small">Coupons are optional — you can skip this step.</p>
        </>
      )}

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
                {ticketGroups.map((item) => (
                  <span key={item.tier} className="muted small">
                    {item.count}× {item.label} @ ₹{item.unitPrice} = ₹{item.total}
                  </span>
                ))}
                {addonItems.map((a) => (
                  <span key={a.code} className="muted small">
                    {a.qty}× {a.name} = ₹{a.unitPrice * a.qty}
                  </span>
                ))}
                <span className="muted small">
                  Tickets ₹{ticketSubtotal}
                  {addonsTotal > 0 ? ` · Snacks ₹${addonsTotal}` : ''}
                  {promoDiscount > 0 ? ` · Promo −₹${promoDiscount}` : ''}
                  {' · '}Convenience Fee ({Math.round(feeRate * 100)}%): ₹{convenienceFee}
                  {' · '}Tax ({Math.round(taxRate * 100)}%): ₹{tax}
                </span>
              </div>
              <div className="checkout-grand">
                Grand Total: <strong>₹{grandTotal}</strong>
              </div>
            </>
          )}
        </div>

        <div className="wizard-nav">
          {step > 1 ? (
            <button type="button" className="btn btn-outline" disabled={submitting} onClick={() => goStep(step - 1)}>
              ← Back
            </button>
          ) : (
            <Link className="btn btn-outline" to={`/movies/${show.movie._id}`}>
              ← Back
            </Link>
          )}
          {step < 3 ? (
            <>
              {step === 1 && !canNextFromSeats && (
                <span className="muted small wizard-hint">
                  {started ? 'Booking closed' : 'Select at least 1 seat to continue'}
                </span>
              )}
              {step === 1 && selected.length > 0 && (
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={() => setPreviewOpen(true)}
                >
                  Preview 3D View ({selected[selected.length - 1]})
                </button>
              )}
              <button
                type="button"
                className="btn"
                disabled={!canNextFromSeats}
                onClick={() => goStep(step + 1)}
              >
                {step === 1 ? 'Next: Grab a bite →' : 'Next: Offers →'}
              </button>
            </>
          ) : (
            <button className="btn" disabled={started || selected.length === 0 || submitting} onClick={confirm}>
              {started ? 'Booking closed' : submitting ? 'Reserving seats…' : 'Proceed to payment'}
            </button>
          )}
        </div>
      </div>

      {previewOpen && selected.length > 0 && (
        <SeatViewPreviewModal
          seatLabel={selected[selected.length - 1]}
          tierLabel={tierLabels[seatTiers[selected[selected.length - 1]] || 'silver'] || 'Standard'}
          price={seatPrices[selected[selected.length - 1]] || 0}
          seatLabels={seatLabels}
          onClose={() => setPreviewOpen(false)}
          onProceed={() => {
            setPreviewOpen(false);
            goStep(2);
          }}
        />
      )}
    </section>
  );
}
