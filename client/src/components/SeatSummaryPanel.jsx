import { useMemo } from 'react';
import { ChevronRight, AlertCircle } from 'lucide-react';
import '../styles/seat-summary-panel.css';

export default function SeatSummaryPanel({
  show = null,
  selectedSeats = [],
  seatTiers = {},
  seatPrices = {},
  tierLabels = {},
  convenienceFeeRate = 0.05,
  taxRate = 0.18,
  promo = null,
  onProceed = () => {},
  isLoading = false,
}) {
  if (!show) return null;

  // Group selected seats by tier
  const tierGroups = useMemo(() => {
    const grouped = new Map();
    selectedSeats.forEach((label) => {
      const tier = seatTiers[label] || 'silver';
      const price = seatPrices[label] || 0;
      if (!grouped.has(tier)) {
        grouped.set(tier, { tier, label: tierLabels[tier] || tier, seats: [], total: 0 });
      }
      const group = grouped.get(tier);
      group.seats.push(label);
      group.total += price;
    });
    return Array.from(grouped.values());
  }, [selectedSeats, seatTiers, seatPrices, tierLabels]);

  const ticketSubtotal = useMemo(
    () => selectedSeats.reduce((sum, label) => sum + (seatPrices[label] || 0), 0),
    [selectedSeats, seatPrices]
  );

  const promoDiscount = useMemo(() => {
    if (!promo) return 0;
    if (promo.type === 'percent') {
      let discount = Math.round((ticketSubtotal * promo.value) / 100);
      if (promo.maxDiscount) discount = Math.min(discount, promo.maxDiscount);
      return discount;
    }
    return promo.value || 0;
  }, [promo, ticketSubtotal]);

  const afterDiscount = Math.max(0, ticketSubtotal - promoDiscount);
  const convenienceFee = Math.round(afterDiscount * convenienceFeeRate);
  const tax = Math.round(afterDiscount * taxRate);
  const grandTotal = afterDiscount + convenienceFee + tax;

  const canProceed = selectedSeats.length > 0;
  const show_theatre_name = show.theatre?.name || 'Theatre';
  const show_city = show.theatre?.city || '';

  return (
    <div className="seat-summary-panel">
      {/* Show details */}
      <div className="summary-show-details">
        <h3 className="summary-title">{show.movie?.title}</h3>
        <div className="summary-meta">
          <span className="meta-item">{show_city}</span>
          <span className="meta-separator">•</span>
          <span className="meta-item">{show.date}</span>
          <span className="meta-separator">•</span>
          <span className="meta-item">{show.time}</span>
        </div>
        <div className="summary-meta secondary">
          <span className="meta-item">{show_theatre_name}</span>
          <span className="meta-separator">•</span>
          <span className="meta-item">{show.screen}</span>
        </div>
      </div>

      {/* Selected seats */}
      <div className="summary-section">
        <h4 className="section-title">Your Seats</h4>
        {selectedSeats.length === 0 ? (
          <p className="empty-state">Select seats to continue</p>
        ) : (
          <div className="seats-breakdown">
            {tierGroups.map((group) => (
              <div key={group.tier} className="tier-breakdown">
                <div className="tier-left">
                  <span className={`tier-badge tier-${group.tier}`}>{group.tier.toUpperCase()}</span>
                  <span className="seat-count">{group.seats.length}×</span>
                </div>
                <div className="tier-middle">
                  <span className="seat-labels">{group.seats.join(', ')}</span>
                  <span className="price-per-seat">₹{seatPrices[group.seats[0]] || 0} each</span>
                </div>
                <div className="tier-right">
                  <span className="price-total">₹{group.total}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Price breakdown */}
      <div className="summary-section price-section">
        <div className="price-row">
          <span className="price-label">Ticket Subtotal</span>
          <span className="price-value">₹{ticketSubtotal}</span>
        </div>

        {promoDiscount > 0 && (
          <div className="price-row promo-discount">
            <span className="price-label">
              Promo Discount
              {promo?.code && <span className="promo-code">({promo.code})</span>}
            </span>
            <span className="price-value savings">−₹{promoDiscount}</span>
          </div>
        )}

        <div className="price-row">
          <span className="price-label">Convenience Fee</span>
          <span className="price-value">₹{convenienceFee}</span>
        </div>

        <div className="price-row">
          <span className="price-label">Tax & Charges</span>
          <span className="price-value">₹{tax}</span>
        </div>

        <div className="price-row total-row">
          <span className="price-label total-label">Total Amount</span>
          <span className="price-value total-value">₹{grandTotal}</span>
        </div>
      </div>

      {/* Promo info if applied */}
      {promo && (
        <div className="summary-promo-info">
          <AlertCircle size={16} />
          <span>
            Promo applied: Save ₹{promoDiscount} with <strong>{promo.code}</strong>
          </span>
        </div>
      )}

      {/* CTA */}
      <button
        className="btn btn-primary btn-block summary-cta"
        onClick={onProceed}
        disabled={!canProceed || isLoading}
        aria-busy={isLoading}
      >
        {isLoading ? (
          <>
            <span className="spinner" aria-hidden="true" />
            Processing...
          </>
        ) : (
          <>
            Proceed to Food & Offers
            <ChevronRight size={18} />
          </>
        )}
      </button>

      <p className="summary-disclaimer">
        Seats will be reserved for 10 minutes. Payment must be completed within that time.
      </p>
    </div>
  );
}
