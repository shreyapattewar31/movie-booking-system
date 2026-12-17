import { useMemo, useState } from 'react';
import { ZoomIn, ZoomOut, AlertCircle } from 'lucide-react';
import '../styles/seat-matrix-modern.css';

function SeatIcon({ tier, isBooked, isSelected, onToggle, label, price }) {
  const getTierColor = (tierName) => {
    const colors = {
      recliner: '#eab308',
      gold: '#d97706',
      silver: '#6b7280',
    };
    return colors[tierName] || '#6b7280';
  };

  const getTierLabel = (tierName) => {
    const labels = {
      recliner: 'VIP',
      gold: 'GOLD',
      silver: 'SILVER',
    };
    return labels[tierName] || 'STANDARD';
  };

  const baseColor = getTierColor(tier);
  let fill = baseColor;
  let textColor = '#000';
  let pointerEvents = 'auto';
  let cursor = 'pointer';

  if (isBooked) {
    fill = '#dc2626';
    textColor = '#fff';
    pointerEvents = 'none';
    cursor = 'not-allowed';
  } else if (isSelected) {
    fill = '#10b981';
    textColor = '#fff';
  }

  const displayLabel = isSelected ? '✓' : label.substring(1); // Show seat number, not row

  return (
    <button
      type="button"
      className={`seat-btn ${isBooked ? 'booked' : ''} ${isSelected ? 'selected' : ''}`}
      onClick={() => !isBooked && onToggle(label)}
      disabled={isBooked}
      style={{ pointerEvents, cursor }}
      title={isBooked ? `${label} - Booked` : `${label} - ${getTierLabel(tier)} ₹${price}`}
      aria-label={`Seat ${label}, ${getTierLabel(tier)} tier, ₹${price}`}
      aria-pressed={isSelected}
    >
      <svg
        viewBox="0 0 28 24"
        width="26"
        height="24"
        aria-hidden="true"
        className="seat-icon"
      >
        {/* Backrest */}
        <path
          d="M5 4C5 2.343 6.343 1 8 1H20C21.657 1 23 2.343 23 4V14H5V4Z"
          fill={fill}
        />
        {/* Cushion */}
        <path
          d="M2 15C2 13.895 2.895 13 4 13H24C25.105 13 26 13.895 26 15V20C26 21.105 25.105 22 24 22H4C2.895 22 2 21.105 2 20V15Z"
          fill={fill}
        />
      </svg>
      <span className="seat-label" style={{ color: textColor }}>
        {displayLabel}
      </span>
    </button>
  );
}

export default function SeatMatrixModern({
  seatLabels = [],
  seatTiers = {},
  seatPrices = {},
  tierLabels = {},
  bookedSeats = [],
  selectedSeats = [],
  onToggleSeat = () => {},
  maxSeats = 10,
  movieTitle = 'Movie',
  screenName = 'Screen 1',
}) {
  const [zoom, setZoom] = useState(1);

  // Group seats by row
  const rows = useMemo(() => {
    const map = {};
    seatLabels.forEach((label) => {
      const row = label[0];
      (map[row] = map[row] || []).push(label);
    });
    return Object.entries(map).sort((a, b) => b[0].localeCompare(a[0]));
  }, [seatLabels]);

  // Group rows into tier sections for visual organization
  const tierSections = useMemo(() => {
    const order = ['silver', 'gold', 'recliner'];
    const sections = {};
    order.forEach((t) => (sections[t] = []));

    rows.forEach(([rowLabel, labels]) => {
      const firstTier = seatTiers[labels[0]] || 'silver';
      const bucket = sections[firstTier] ? firstTier : 'silver';
      sections[bucket].push([rowLabel, labels]);
    });

    return order
      .map((tier) => {
        const tierRows = sections[tier];
        if (tierRows.length === 0) return null;

        return {
          tier,
          tierLabel: tierLabels[tier] || tier.toUpperCase(),
          rows: tierRows,
          avgPrice:
            tierRows.length > 0
              ? Math.round(
                  tierRows[0][1].reduce((sum, seat) => sum + (seatPrices[seat] || 0), 0) /
                    tierRows[0][1].length
                )
              : 0,
        };
      })
      .filter(Boolean);
  }, [rows, seatTiers, tierLabels, seatPrices]);

  const getTierColor = (tier) => {
    const colors = {
      recliner: '#eab308',
      gold: '#d97706',
      silver: '#6b7280',
    };
    return colors[tier] || '#6b7280';
  };

  const canZoomIn = zoom < 1.5;
  const canZoomOut = zoom > 0.6;

  return (
    <div className="seat-matrix-modern">
      {/* Header with theatre info */}
      <div className="seat-matrix-header">
        <div className="header-info">
          <h3 className="header-title">{movieTitle}</h3>
          <p className="header-subtitle">{screenName}</p>
        </div>
        <div className="zoom-controls">
          <button
            type="button"
            onClick={() => setZoom((z) => Math.min(1.5, z + 0.2))}
            disabled={!canZoomIn}
            className="zoom-btn"
            aria-label="Zoom in"
            title="Zoom in"
          >
            <ZoomIn size={18} />
          </button>
          <span className="zoom-level">{Math.round(zoom * 100)}%</span>
          <button
            type="button"
            onClick={() => setZoom((z) => Math.max(0.6, z - 0.2))}
            disabled={!canZoomOut}
            className="zoom-btn"
            aria-label="Zoom out"
            title="Zoom out"
          >
            <ZoomOut size={18} />
          </button>
        </div>
      </div>

      {/* Screen visualization */}
      <div className="screen-container" style={{ transform: `scale(${zoom})`, transformOrigin: 'top center' }}>
        <div className="screen">
          <span className="screen-label">SCREEN</span>
        </div>

        {/* Tier sections */}
        <div className="tier-sections">
          {tierSections.map((section) => (
            <div key={section.tier} className={`tier-section tier-${section.tier}`}>
              <div className="tier-header">
                <div className="tier-info">
                  <span className="tier-name">{section.tierLabel}</span>
                  <span className="tier-price">From ₹{section.avgPrice}</span>
                </div>
              </div>

              <div className="tier-rows">
                {section.rows.map(([rowLabel, seatLabels]) => (
                  <div key={rowLabel} className="seat-row">
                    <span className="row-label">{rowLabel}</span>
                    <div className="seats">
                      {seatLabels.map((label) => (
                        <SeatIcon
                          key={label}
                          label={label}
                          tier={seatTiers[label] || 'silver'}
                          price={seatPrices[label] || 0}
                          isBooked={bookedSeats.includes(label)}
                          isSelected={selectedSeats.includes(label)}
                          onToggle={onToggleSeat}
                        />
                      ))}
                    </div>
                    <span className="row-label">{rowLabel}</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Legend */}
      <div className="seat-legend">
        <div className="legend-item">
          <div className="legend-box available" />
          <span>Available</span>
        </div>
        <div className="legend-item">
          <div className="legend-box selected" />
          <span>Selected</span>
        </div>
        <div className="legend-item">
          <div className="legend-box booked" />
          <span>Booked</span>
        </div>
      </div>

      {/* Info message if max seats reached */}
      {selectedSeats.length >= maxSeats && (
        <div className="seat-matrix-info" style={{ marginTop: '12px' }}>
          <AlertCircle size={16} />
          <span>Maximum {maxSeats} seats can be selected</span>
        </div>
      )}
    </div>
  );
}
