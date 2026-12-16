import { useMemo, useState } from 'react';
import { ZoomIn, ZoomOut } from 'lucide-react';

const TIER_DISPLAY = {
  silver: 'SILVER',
  gold: 'GOLD',
  recliner: 'RECLINER',
};

function SeatIcon({ fill, textColor, label }) {
  return (
    <span
      style={{
        position: 'relative',
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        width: 26,
        height: 24,
      }}
    >
      <svg
        viewBox="0 0 28 24"
        width="26"
        height="24"
        aria-hidden="true"
        style={{ display: 'block' }}
      >
        {/* Rounded backrest */}
        <path
          d="M5 4C5 2.343 6.343 1 8 1H20C21.657 1 23 2.343 23 4V14H5V4Z"
          fill={fill}
        />
        {/* Slightly wider bottom cushion */}
        <path
          d="M2 15C2 13.895 2.895 13 4 13H24C25.105 13 26 13.895 26 15V20C26 21.105 25.105 22 24 22H4C2.895 22 2 21.105 2 20V15Z"
          fill={fill}
        />
      </svg>
      <span
        style={{
          position: 'absolute',
          inset: 0,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: '0.65rem',
          fontWeight: 700,
          color: textColor,
          paddingTop: 2,
          pointerEvents: 'none',
        }}
      >
        {label}
      </span>
    </span>
  );
}

/**
 * BookingSeatMatrix - Standard cinema auditorium seat matrix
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
  const [zoom, setZoom] = useState(1);
  // Group seats by row, sorted G -> A (top to bottom from screen)
  const rows = useMemo(() => {
    const map = {};
    seatLabels.forEach((label) => {
      const row = label[0];
      (map[row] = map[row] || []).push(label);
    });
    return Object.entries(map).sort((a, b) => b[0].localeCompare(a[0]));
  }, [seatLabels]);

  const getSeatTier = (seatLabel) => seatTiers[seatLabel] || 'silver';
  const getSeatPrice = (seatLabel) => seatPrices[seatLabel] || 0;
  const isBooked = (seatLabel) => bookedSeats.includes(seatLabel);
  const isSelected = (seatLabel) => selectedSeats.includes(seatLabel);
  const canSelect = (seatLabel) => !isBooked(seatLabel) && selectedSeats.length < maxSeats;

  // Group rows into REGULAR (silver), GOLD (gold), PREMIUM (recliner) sections
  const tierSections = useMemo(() => {
    const order = ['silver', 'gold', 'recliner'];
    const sections = new Map(order.map((t) => [t, []]));
    rows.forEach(([rowLabel, labels]) => {
      const firstTier = getSeatTier(labels[0]);
      const bucket = sections.has(firstTier) ? firstTier : 'silver';
      sections.get(bucket).push([rowLabel, labels]);
    });
    return order
      .map((tier) => {
        let tierRows = sections.get(tier);
        if (tier === 'silver') {
          tierRows = tierRows.map(([rowLabel, labels], idx) => [
            rowLabel,
            labels.slice(0, idx === 0 ? 6 : 7),
          ]);
        } else if (tier === 'gold') {
          tierRows = tierRows.map(([rowLabel, labels]) => {
            const padded = [...labels];
            for (let n = padded.length + 1; n <= 13; n++) {
              padded.push(`${rowLabel}${n}`);
            }
            return [rowLabel, padded.slice(0, 13)];
          });
        } else if (tier === 'recliner') {
          tierRows = tierRows.slice(0, 1).map(([rowLabel, labels]) => {
            const padded = [...labels];
            for (let n = padded.length + 1; n <= 15; n++) {
              padded.push(`${rowLabel}${n}`);
            }
            return [rowLabel, padded.slice(0, 15)];
          });
        }
        return {
          tier,
          title: TIER_DISPLAY[tier] || (tierLabels[tier] || tier).toUpperCase(),
          price: seatPrices[tierRows[0]?.[1]?.[0]] || 0,
          rows: tierRows,
        };
      })
      .filter((s) => s.rows.length > 0);
  }, [rows, seatTiers, tierLabels, seatPrices]);

  return (
    <div
      className="booking-seat-matrix"
      style={{
        position: 'relative',
        background: '#2b2b2b',
        borderRadius: 12,
        padding: '28px 16px 24px',
        color: '#e5e7eb',
      }}
    >
      {/* BookMyShow-style Zoom In / Zoom Out controls */}
      <div
        style={{
          position: 'absolute',
          right: 14,
          bottom: 72,
          zIndex: 10,
          display: 'flex',
          flexDirection: 'column',
          gap: 8,
        }}
      >
        <button
          type="button"
          onClick={() => setZoom((z) => Math.min(1.45, +(z + 0.15).toFixed(2)))}
          title="Zoom in"
          aria-label="Zoom in"
          style={{
            width: 34,
            height: 34,
            borderRadius: '50%',
            border: '1px solid rgba(255,255,255,0.2)',
            background: '#1f2328',
            color: '#f3f4f6',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
          }}
        >
          <ZoomIn size={16} />
        </button>
        <button
          type="button"
          onClick={() => setZoom((z) => Math.max(0.7, +(z - 0.15).toFixed(2)))}
          title="Zoom out"
          aria-label="Zoom out"
          style={{
            width: 34,
            height: 34,
            borderRadius: '50%',
            border: '1px solid rgba(255,255,255,0.2)',
            background: '#1f2328',
            color: '#f3f4f6',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
          }}
        >
          <ZoomOut size={16} />
        </button>
      </div>
      {/* Curved Screen Header with radial spotlight */}
      <div
        style={{
          position: 'relative',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          marginBottom: 28,
        }}
      >
        <svg
          viewBox="0 0 480 34"
          style={{ width: '72%', maxWidth: 480, height: 34, overflow: 'visible' }}
          aria-hidden="true"
        >
          <defs>
            <radialGradient id="screenGlow" cx="50%" cy="0%" r="70%">
              <stop offset="0%" stopColor="rgba(255,255,255,0.22)" />
              <stop offset="100%" stopColor="rgba(255,255,255,0)" />
            </radialGradient>
          </defs>
          <path d="M 30 22 Q 240 -6 450 22 L 480 65 L 0 65 Z" fill="url(#screenGlow)" />
          <path
            d="M 30 22 Q 240 -6 450 22"
            fill="none"
            stroke="#f3f4f6"
            strokeWidth="5"
            strokeLinecap="round"
          />
        </svg>
        <div
          style={{
            color: '#eab308',
            fontSize: '1.05rem',
            fontWeight: 700,
            letterSpacing: '0.2em',
            marginTop: -2,
          }}
        >
          SCREEN
        </div>
      </div>

      {/* Horizontal scroll wrapper for mobile */}
      <div style={{ overflowX: 'auto', width: '100%', paddingBottom: 8 }}>
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 24,
            minWidth: 'max-content',
            margin: '0 auto',
            transform: `scale(${zoom})`,
            transformOrigin: 'top center',
            transition: 'transform 0.15s ease',
          }}
        >
          {tierSections.map((section) => (
            <div
              key={section.tier}
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 10,
              }}
            >
              <div
                style={{
                  color: '#eab308',
                  fontSize: '0.8rem',
                  fontWeight: 700,
                  letterSpacing: '0.12em',
                  textTransform: 'uppercase',
                  marginBottom: 2,
                }}
              >
                {section.title}
                {section.price ? ` · ₹${section.price}` : ''}
              </div>

              {section.rows.map(([rowLabel, labels]) => {
                const sideCount = section.tier === 'gold' ? 3 : labels.length >= 16 ? 3 : 2;
                return (
                  <div
                    key={rowLabel}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: 10,
                    }}
                  >
                    <span
                      style={{
                        width: 18,
                        textAlign: 'right',
                        fontSize: '0.75rem',
                        fontWeight: 600,
                        color: '#9ca3af',
                        userSelect: 'none',
                      }}
                    >
                      {rowLabel}
                    </span>

                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      {labels.map((label, idx) => {
                        const booked = isBooked(label);
                        const selected = isSelected(label);
                        const canSelectThis = canSelect(label) || selected;
                        const price = getSeatPrice(label);

                        // Gold keeps 3 columns with 2 aisle gaps; Silver (7 seats) and Recliner have no aisle gaps
                        const aisleGap =
                          section.tier === 'gold' &&
                          labels.length >= 8 &&
                          (idx === sideCount || idx === labels.length - sideCount)
                            ? 28
                            : 0;

                        const fill = selected ? '#facc15' : booked ? '#2563eb' : '#6b7280';
                        const textColor = selected ? '#111827' : booked ? '#ffffff' : '#e5e7eb';

                        return (
                          <button
                            key={label}
                            type="button"
                            disabled={booked || !canSelectThis}
                            onClick={() => !booked && onToggleSeat(label)}
                            title={
                              booked
                                ? `${label} - Occupied`
                                : selected
                                ? `${label} - Selected (₹${price})`
                                : `${label} - ${section.title} (₹${price})`
                            }
                            aria-pressed={selected}
                            style={{
                              marginLeft: aisleGap,
                              padding: 0,
                              border: 'none',
                              background: 'transparent',
                              cursor: booked ? 'not-allowed' : canSelectThis ? 'pointer' : 'not-allowed',
                              transition: 'transform 0.12s ease, filter 0.12s ease',
                              lineHeight: 0,
                            }}
                          >
                            <SeatIcon fill={fill} textColor={textColor} label={label.slice(1)} />
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>

      {/* Bottom Legend */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          gap: 28,
          marginTop: 24,
          paddingTop: 14,
          borderTop: '1px solid rgba(255, 255, 255, 0.08)',
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
          <SeatIcon fill="#6b7280" textColor="#e5e7eb" label="" />
          <span style={{ fontSize: '0.75rem', color: '#d1d5db' }}>Available</span>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
          <SeatIcon fill="#2563eb" textColor="#ffffff" label="" />
          <span style={{ fontSize: '0.75rem', color: '#d1d5db' }}>Occupied</span>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
          <SeatIcon fill="#facc15" textColor="#111827" label="" />
          <span style={{ fontSize: '0.75rem', color: '#d1d5db' }}>Selected</span>
        </div>
      </div>
    </div>
  );
}
