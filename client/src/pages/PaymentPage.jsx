import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import api, { apiError } from '../api';
import { formatTime } from '../format';
import { Loader, ErrorMsg } from '../components/Feedback';
import TicketPass from '../components/TicketPass';

const emptyCard = { number: '4111 1111 1111 1111', name: '', expiry: '12/28', cvv: '123' };

const formatCardNumber = (v) =>
  v.replace(/\D/g, '').slice(0, 16).replace(/(\d{4})(?=\d)/g, '$1 ');

// Dynamically load the Razorpay checkout script.
const loadRazorpayScript = () =>
  new Promise((resolve) => {
    if (window.Razorpay) return resolve(true);
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });

export default function PaymentPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [payError, setPayError] = useState('');
  const [method, setMethod] = useState('razorpay'); // razorpay | card | upi
  const [razorpayAvailable, setRazorpayAvailable] = useState(null);
  const [card, setCard] = useState(emptyCard);
  const [upiId, setUpiId] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [paying, setPaying] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(null);
  const [combos, setCombos] = useState([]);
  const [availablePromos, setAvailablePromos] = useState([]);
  const [editAddons, setEditAddons] = useState({});
  const [foodOpen, setFoodOpen] = useState(false);
  const [promoInput, setPromoInput] = useState('');
  const [extrasError, setExtrasError] = useState('');
  const [updating, setUpdating] = useState(false);

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const [bookingRes, combosRes, promosRes] = await Promise.all([
        api.get(`/bookings/${id}`),
        api.get('/combos'),
        api.get('/promos'),
      ]);
      const b = bookingRes.data.booking;
      setBooking(b);
      setCombos(combosRes.data.combos || []);
      setAvailablePromos(promosRes.data.promos || []);
      setEditAddons(
        Object.fromEntries((b.priceBreakdown?.addons || []).map((a) => [a.code, a.qty]))
      );
    } catch (err) {
      setError(apiError(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    api.post('/payments/razorpay/order', { bookingId: 'probe' })
      .catch((err) => {
        const configured = err.response?.data?.razorpayConfigured !== false;
        setRazorpayAvailable(configured);
        if (!configured) setMethod('card');
      });
  }, []);

  useEffect(() => {
    load();
  }, [id]);

  useEffect(() => {
    if (booking?.status !== 'pending' || !booking.expiresAt) return;
    const tick = () => {
      const left = Math.max(0, Math.floor((new Date(booking.expiresAt) - Date.now()) / 1000));
      setSecondsLeft(left);
      if (left === 0) setBooking((b) => ({ ...b, status: 'expired' }));
    };
    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, [booking?.status, booking?.expiresAt]);

  const setEditQty = (code, qty) => {
    setEditAddons((prev) => {
      const next = { ...prev };
      if (qty <= 0) delete next[code];
      else next[code] = qty;
      return next;
    });
  };

  const updateOrder = async (promoCode) => {
    setUpdating(true);
    setExtrasError('');
    try {
      const { data } = await api.patch(`/bookings/${id}`, {
        addons: Object.entries(editAddons).map(([code, qty]) => ({ code, qty })),
        promoCode: promoCode === undefined ? booking.priceBreakdown?.promoCode || null : promoCode,
      });
      setBooking(data.booking);
      setEditAddons(Object.fromEntries((data.booking.priceBreakdown?.addons || []).map((a) => [a.code, a.qty])));
      setPromoInput('');
    } catch (err) {
      setExtrasError(apiError(err));
    } finally {
      setUpdating(false);
    }
  };

  const payWithRazorpay = async () => {
    setPaying(true);
    setPayError('');
    try {
      const loaded = await loadRazorpayScript();
      if (!loaded) {
        setPayError('Could not load Razorpay checkout. Check your internet connection.');
        return;
      }

      const { data: orderData } = await api.post('/payments/razorpay/order', { bookingId: id });

      await new Promise((resolve, reject) => {
        const rzp = new window.Razorpay({
          key: orderData.keyId,
          amount: orderData.amount,
          currency: orderData.currency,
          name: 'Movie Booking System',
          description: booking.movieTitle || 'Movie Ticket',
          order_id: orderData.orderId,
          prefill: {
            name: booking.user?.name || '',
            email: booking.user?.email || '',
            contact: booking.user?.mobile || '',
          },
          theme: { color: '#e50914' },
          handler: async (response) => {
            try {
              const { data } = await api.post('/payments/razorpay/verify', {
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
                bookingId: id,
              });
              navigate(`/bookings/${id}/ticket`, {
                replace: true,
                state: { booking: data.booking, emailSent: data.emailSent },
              });
              resolve();
            } catch (err) {
              reject(new Error(apiError(err)));
            }
          },
          modal: { ondismiss: () => reject(new Error('DISMISSED')) },
        });
        rzp.on('payment.failed', (resp) => {
          reject(new Error(resp.error?.description || 'Payment failed.'));
        });
        rzp.open();
      });
    } catch (err) {
      if (err.message !== 'DISMISSED') setPayError(err.message);
    } finally {
      setPaying(false);
    }
  };

  const validate = () => {
    const e = {};
    if (method === 'card') {
      if (!/^\d{16}$/.test(card.number.replace(/\s+/g, ''))) e.number = 'Card number must be 16 digits.';
      if (!card.name.trim()) e.name = 'Cardholder name is required.';
      if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(card.expiry)) e.expiry = 'Use MM/YY format.';
      if (!/^\d{3}$/.test(card.cvv)) e.cvv = 'CVV must be 3 digits.';
    } else if (method === 'upi') {
      if (!/^[\w.\-]+@[a-zA-Z]+$/.test(upiId)) e.upiId = 'Enter a valid UPI ID (e.g. name@bank).';
    }
    setFieldErrors(e);
    return Object.keys(e).length === 0;
  };

  const paySimulated = async (ev) => {
    ev.preventDefault();
    setPayError('');
    if (!validate()) return;
    setPaying(true);
    try {
      const payload =
        method === 'card'
          ? { method, card: { ...card, number: card.number.replace(/\s+/g, '') } }
          : { method, upiId };
      const { data } = await api.post(`/bookings/${id}/pay`, payload);
      navigate(`/bookings/${id}/ticket`, {
        replace: true,
        state: { booking: data.booking, emailSent: data.emailSent },
      });
    } catch (err) {
      setPayError(apiError(err));
      if (err.response?.status === 410) {
        setBooking((b) => ({ ...b, status: 'expired' }));
      }
    } finally {
      setPaying(false);
    }
  };

  if (loading) return <Loader label="Loading payment…" />;
  if (!booking) return <ErrorMsg message={error || 'Booking not found.'} onRetry={load} />;

  const { show } = booking;

  if (booking.status === 'confirmed') {
    return (
      <div className="ticket-page">
        <div className="ticket-banner">
          <h2>Booking Confirmed!</h2>
          <p className="muted">Present this ticket QR code at the theatre entrance.</p>
        </div>
        <TicketPass booking={booking} />
        <div className="btn-row no-print">
          <Link className="btn" to="/my-bookings">View my bookings</Link>
          <Link className="btn btn-outline" to="/">Browse more movies</Link>
        </div>
      </div>
    );
  }

  if (booking.status !== 'pending') {
    return (
      <div className="auth-card success-card">
        <h2>Payment session {booking.status}</h2>
        <p className="muted">The seat hold for this booking was released. Please pick your seats again.</p>
        <div className="btn-row">
          <Link className="btn" to={`/movies/${show.movie?._id}`}>Back to shows</Link>
        </div>
      </div>
    );
  }

  const mins = Math.floor(secondsLeft / 60);
  const secs = String(secondsLeft % 60).padStart(2, '0');
  const isRazorpay = method === 'razorpay';

  return (
    <div className="payment-page">
      <div className="page-head">
        <h1>Complete payment</h1>
        <Link className="btn btn-outline btn-sm" to={`/movies/${show.movie?._id}`}>
          ← Back to shows
        </Link>
      </div>
      <div className="payment-grid">
        <div className="order-summary">
          <h3>Order summary</h3>
          <p><strong>{show.movie?.title}</strong></p>
          <p className="muted">
            {[booking.city || show.theatre?.city, booking.theatreName || show.theatre?.name, show.date, show.time ? formatTime(show.time) : '', show.screen]
              .filter(Boolean)
              .join(' · ')}
          </p>
          <p>Seats: <strong>{booking.seats.join(', ')}</strong></p>
          {booking.priceBreakdown?.items?.length > 0 && (
            <div className="order-breakdown">
              {booking.priceBreakdown.items.map((item) => (
                <div key={item.tier} className="order-line muted small">
                  <span>{item.count}× {item.label} @ ₹{item.unitPrice}</span>
                  <span>₹{item.total}</span>
                </div>
              ))}
              {(booking.priceBreakdown.addons || []).map((a) => (
                <div key={a.code} className="order-line muted small">
                  <span>{a.qty}× {a.name}</span>
                  <span>₹{a.total}</span>
                </div>
              ))}
              <div className="order-line muted small">
                <span>Subtotal</span>
                <span>₹{booking.priceBreakdown.ticketSubtotal ?? booking.priceBreakdown.subtotal}</span>
              </div>
              {booking.priceBreakdown.addonsTotal > 0 && (
                <div className="order-line muted small">
                  <span>Snacks</span>
                  <span>₹{booking.priceBreakdown.addonsTotal}</span>
                </div>
              )}
              {booking.priceBreakdown.promoDiscount > 0 && (
                <div className="order-line muted small promo-line">
                  <span>Promo ({booking.priceBreakdown.promoCode})</span>
                  <span>−₹{booking.priceBreakdown.promoDiscount}</span>
                </div>
              )}
              <div className="order-line muted small">
                <span>Convenience Fee</span>
                <span>₹{booking.priceBreakdown.convenienceFee}</span>
              </div>
              {booking.priceBreakdown.tax > 0 && (
                <div className="order-line muted small">
                  <span>Tax (GST)</span>
                  <span>₹{booking.priceBreakdown.tax}</span>
                </div>
              )}
            </div>
          )}
          <p className="order-total">Total: ₹{booking.totalAmount}</p>
          {secondsLeft !== null && (
            <p className={`hold-timer ${secondsLeft < 60 ? 'hold-timer-low' : ''}`}>
              Seats held for {mins}:{secs}
            </p>
          )}

          <div className="extras-card">
            <button
              type="button"
              className="extras-toggle"
              onClick={() => setFoodOpen((o) => !o)}
              aria-expanded={foodOpen}
            >
              <strong>Add food &amp; beverages</strong>
              <span className="muted small">
                {foodOpen ? 'Hide' : Object.values(editAddons).reduce((s, q) => s + q, 0) > 0
                  ? `${Object.values(editAddons).reduce((s, q) => s + q, 0)} item(s) in order`
                  : 'Optional — pre-order now'}
              </span>
            </button>
            {foodOpen && (
              <div className="extras-body">
                {combos.map((c) => {
                  const qty = editAddons[c.code] || 0;
                  return (
                    <div key={c.code} className={`combo-card ${qty ? 'combo-selected' : ''}`}>
                      <div className="combo-info">
                        <strong>{c.name}</strong>
                        <span className="muted small">{c.description}</span>
                      </div>
                      <div className="combo-actions">
                        <span className="combo-price">₹{c.price}</span>
                        {qty === 0 ? (
                          <button type="button" className="btn btn-sm" onClick={() => setEditQty(c.code, 1)}>
                            Add
                          </button>
                        ) : (
                          <div className="qty-stepper">
                            <button type="button" onClick={() => setEditQty(c.code, qty - 1)}>
                              −
                            </button>
                            <span>{qty}</span>
                            <button
                              type="button"
                              disabled={qty >= 5}
                              onClick={() => setEditQty(c.code, qty + 1)}
                            >
                              +
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
                <button
                  type="button"
                  className="btn btn-sm"
                  disabled={updating}
                  onClick={() => updateOrder()}
                >
                  {updating ? 'Updating…' : 'Update food in order'}
                </button>
              </div>
            )}
          </div>

          <div className="extras-card">
            <div className="extras-toggle">
              <strong>Unlock offers or apply promos</strong>
              {booking.priceBreakdown?.promoCode ? (
                <span className="promo-applied">
                  {booking.priceBreakdown.promoCode} — you save ₹{booking.priceBreakdown.promoDiscount}
                  <button
                    type="button"
                    className="promo-remove"
                    aria-label="Remove promo"
                    disabled={updating}
                    onClick={() => updateOrder(null)}
                  >
                    ✕
                  </button>
                </span>
              ) : (
                <span className="muted small">Save on this booking</span>
              )}
            </div>
            <div className="extras-body">
              {availablePromos
                .filter((p) => p.code !== booking.priceBreakdown?.promoCode)
                .map((p) => (
                  <div key={p.code} className="coupon-card">
                    <div className="coupon-info">
                      <strong className="coupon-code">{p.code}</strong>
                      <span className="small">
                        {p.description || (p.type === 'percent' ? `${p.value}% off` : `₹${p.value} off`)}
                      </span>
                      <span className="muted small coupon-terms">
                        {p.minAmount > 0 ? `Min order ₹${p.minAmount}` : 'No minimum order'}
                        {p.maxDiscount ? ` · max discount ₹${p.maxDiscount}` : ''}
                      </span>
                    </div>
                    <button
                      type="button"
                      className="btn btn-sm"
                      disabled={updating}
                      onClick={() => updateOrder(p.code)}
                    >
                      Apply
                    </button>
                  </div>
                ))}
              <div className="promo-row">
                <input
                  value={promoInput}
                  onChange={(e) => setPromoInput(e.target.value.toUpperCase())}
                  placeholder="Enter coupon code"
                />
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  disabled={updating || !promoInput.trim()}
                  onClick={() => updateOrder(promoInput.trim() || null)}
                >
                  Apply
                </button>
              </div>
            </div>
          </div>

          {extrasError && <ErrorMsg message={extrasError} />}
        </div>

        <div className="pay-panel">
          <div className="tabs pay-tabs">
            {razorpayAvailable !== false && (
              <button className={method === 'razorpay' ? 'tab active' : 'tab'} onClick={() => setMethod('razorpay')}>
                Pay Online
              </button>
            )}
            <button className={method === 'card' ? 'tab active' : 'tab'} onClick={() => setMethod('card')}>
              Demo Card
            </button>
            <button className={method === 'upi' ? 'tab active' : 'tab'} onClick={() => setMethod('upi')}>
              Demo UPI
            </button>
          </div>

          {payError && <ErrorMsg message={payError} />}

          {isRazorpay && (
            <div className="razorpay-panel">
              <p className="muted">
                Pay securely via <strong>Razorpay</strong> — Card, UPI, Net Banking, Wallets and more.
              </p>
              <ul className="razorpay-methods muted small">
                <li>💳 Credit / Debit Card</li>
                <li>📱 UPI (PhonePe, GPay, Paytm, BHIM)</li>
                <li>🏦 Net Banking</li>
                <li>👛 Wallets (Paytm, Mobikwik, etc.)</li>
              </ul>
              <button className="btn btn-block razorpay-btn" disabled={paying} onClick={payWithRazorpay}>
                {paying ? 'Opening checkout…' : `Pay ₹${booking.totalAmount} with Razorpay`}
              </button>
              <p className="muted small" style={{ marginTop: 8, textAlign: 'center' }}>
                You'll be redirected to Razorpay's secure checkout.
              </p>
            </div>
          )}

          {!isRazorpay && (
            <form onSubmit={paySimulated} noValidate>
              {method === 'card' ? (
                <>
                  <label>
                    Card number
                    <input
                      inputMode="numeric"
                      value={card.number}
                      onChange={(e) => setCard({ ...card, number: formatCardNumber(e.target.value) })}
                    />
                    {fieldErrors.number && <span className="field-error">{fieldErrors.number}</span>}
                  </label>
                  <label>
                    Cardholder name
                    <input
                      value={card.name}
                      onChange={(e) => setCard({ ...card, name: e.target.value })}
                      placeholder="Name on card"
                    />
                    {fieldErrors.name && <span className="field-error">{fieldErrors.name}</span>}
                  </label>
                  <div className="form-row">
                    <label>
                      Expiry (MM/YY)
                      <input
                        value={card.expiry}
                        onChange={(e) => setCard({ ...card, expiry: e.target.value.slice(0, 5) })}
                      />
                      {fieldErrors.expiry && <span className="field-error">{fieldErrors.expiry}</span>}
                    </label>
                    <label>
                      CVV
                      <input
                        type="password"
                        inputMode="numeric"
                        value={card.cvv}
                        onChange={(e) => setCard({ ...card, cvv: e.target.value.replace(/\D/g, '').slice(0, 3) })}
                      />
                      {fieldErrors.cvv && <span className="field-error">{fieldErrors.cvv}</span>}
                    </label>
                  </div>
                </>
              ) : (
                <label>
                  UPI ID
                  <input
                    value={upiId}
                    onChange={(e) => setUpiId(e.target.value)}
                    placeholder="yourname@bank"
                  />
                  {fieldErrors.upiId && <span className="field-error">{fieldErrors.upiId}</span>}
                </label>
              )}
              <button className="btn btn-block" disabled={paying}>
                {paying ? 'Processing payment…' : `Pay ₹${booking.totalAmount}`}
              </button>
            </form>
          )}

          {!isRazorpay && (
            <div className="hint-box">
              <strong>Demo payment — no real money is charged.</strong>
              <span>Any valid-looking card/UPI succeeds.</span>
              <span>Card ending 0000 or UPI starting fail@ simulates a decline.</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
