import { useMemo } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

/**
 * BookingSeatMatrix - Enhanced seat selection UI for booking
 * Uses the existing seat structure but with better visual organization
 */
export default function BookingSeatMatrix({
  seatLabels = [],
  seatTiers = {},
  seatPrices = {},
  tierLabels = {},
  bookedSeats = [],
  selectedSeats = [],
  onToggleSeat = () => {},
  maxSeats = 10,
}) {
  // Group seats by row for display
  const rows = useMemo(() => {
    const map = {};
    seatLabels.forEach((label) => {
      const row = label[0];
      (map[row] = map[row] || []).push(label);
    });
    // Sort rows alphabetically
    return Object.entries(map).sort((a, b) => a[0].localeCompare(b[0]));
  }, [seatLabels]);

  // Determine tier color
  const getTierColor = (tier) => {
    switch (tier) {
      case 'recliner':
        return '#eab308'; // gold for premium
      case 'gold':
        return '#d97706'; // amber for gold
      case 'silver':
      default:
        return '#6b7280'; // gray for regular
    }
  };

  const getSeatTier = (seatLabel) => seatTiers[seatLabel] || 'silver';
  const getSeatPrice = (seatLabel) => seatPrices[seatLabel] || 0;
  const isBooked = (seatLabel) => bookedSeats.includes(seatLabel);
  const isSelected = (seatLabel) => selectedSeats.includes(seatLabel);
  const canSelect = (seatLabel) => !isBooked(seatLabel) && selectedSeats.length < maxSeats;

  return (
    <div className="booking-seat-matrix">
      {/* Screen visualization */}
      <div className="screen-visualization">
        <div className="screen-label">SCREEN</div>
        <div className="screen-visual" />
      </div>

      {/* Seat grid */}
      <div className="seat-grid-container">
        <div className="seat-grid">
          {rows.map(([rowLabel, labels]) => (
            <div key={rowLabel} className="seat-row-group">
              <div className="row-label-cell">{rowLabel}</div>
              <div className="row-seats">
                {labels.map((label, idx) => {
                  const tier = getSeatTier(label);
                  const price = getSeatPrice(label);
                  const booked = isBooked(label);
                  const selected = isSelected(label);
                  const canSelectThis = canSelect(label) || selected;

                  return (
                    <button
                      key={label}
                      className={`seat-btn ${
                        selected ? 'seat-selected' : booked ? 'seat-booked' : 'seat-available'
                      }`}
                      style={
                        !booked && !selected
                          ? {
                              borderColor: getTierColor(tier),
                              color: getTierColor(tier),
                            }
                          : {}
                      }
                      disabled={booked || !canSelectThis}
                      onClick={() => !booked && onToggleSeat(label)}
                      title={
                        booked
                          ? `${label} - Already booked`
                          : selected
                          ? `${label} - Selected (₹${price})`
                          : `${label} - ${tierLabels[tier] || tier} (₹${price})`
                      }
                      aria-pressed={selected}
                    >
                      {label.slice(1)}
                    </button>
                  );
                })}
              </div>
              <div className="row-label-cell">{rowLabel}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Info text */}
      <div className="seat-info">
        <p>
          Selected: <strong>{selectedSeats.length}</strong> / {maxSeats} seats
        </p>
        {selectedSeats.length >= maxSeats && (
          <p className="info-warn">Maximum {maxSeats} seats reached</p>
        )}
      </div>
    </div>
  );
}
