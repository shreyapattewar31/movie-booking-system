import { useState, useMemo } from 'react';
import { ChevronUp, ChevronDown, Plus, Minus } from 'lucide-react';

const SEAT_TIERS = {
  REGULAR: { label: 'REGULAR', price: 150, color: 'bg-gray-500' },
  GOLD: { label: 'GOLD', price: 250, color: 'bg-amber-500' },
  PREMIUM: { label: 'PREMIUM', price: 350, color: 'bg-yellow-400' },
};

const TIER_ORDER = ['PREMIUM', 'GOLD', 'REGULAR'];

export default function CinemaSeatMatrix({
  initialConfig = null,
  mode = 'view', // 'admin' | 'view' | 'book'
  onConfigChange = null,
  onSeatsSelect = null,
  occupiedSeats = [],
  disabledSeats = [],
}) {
  // Admin state
  const [rows, setRows] = useState(initialConfig?.rows || 8);
  const [cols, setCols] = useState(initialConfig?.cols || 24);
  const [tierConfig, setTierConfig] = useState(
    initialConfig?.tierConfig || {
      PREMIUM: { rows: ['A'] },
      GOLD: { rows: ['B', 'C', 'D'] },
      REGULAR: { rows: ['E', 'F', 'G', 'H'] },
    }
  );
  const [aisleGaps, setAisleGaps] = useState(initialConfig?.aisleGaps || { left: 3, center: 20, right: 3 });
  const [hasAisles, setHasAisles] = useState(initialConfig?.hasAisles !== false);

  // Booking state
  const [selectedSeats, setSelectedSeats] = useState([]);
  const [hoveredGridCell, setHoveredGridCell] = useState(null);
  const [showGridPicker, setShowGridPicker] = useState(false);

  // Generate row labels (A-Z, AA, AB...)
  const getRowLabel = (index) => {
    const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    if (index < 26) return letters[index];
    return letters[Math.floor(index / 26) - 1] + letters[index % 26];
  };

  const rowLabels = useMemo(() => {
    return Array.from({ length: rows }, (_, i) => getRowLabel(rows - 1 - i));
  }, [rows]);

  const getTierForRow = (rowLabel) => {
    for (const [tier, config] of Object.entries(tierConfig)) {
      if (config.rows.includes(rowLabel)) return tier;
    }
    return 'REGULAR';
  };

  const getSeatId = (row, col) => `${rowLabels[row]}${col + 1}`;

  const isOccupied = (seatId) => occupiedSeats.includes(seatId);
  const isDisabled = (seatId) => disabledSeats.includes(seatId);
  const isSelected = (seatId) => selectedSeats.includes(seatId);

  const handleSeatClick = (row, col) => {
    if (mode !== 'book') return;
    const seatId = getSeatId(row, col);
    if (isOccupied(seatId) || isDisabled(seatId)) return;

    setSelectedSeats((prev) =>
      prev.includes(seatId) ? prev.filter((s) => s !== seatId) : [...prev, seatId]
    );
  };

  const handleGridSizeChange = (newRows, newCols) => {
    setRows(newRows);
    setCols(newCols);
    setShowGridPicker(false);
  };

  const handleTierRowToggle = (tier, row) => {
    setTierConfig((prev) => ({
      ...prev,
      [tier]: {
        ...prev[tier],
        rows: prev[tier].rows.includes(row)
          ? prev[tier].rows.filter((r) => r !== row)
          : [...prev[tier].rows, row],
      },
    }));
  };

  const calculateTotal = () => {
    return selectedSeats.reduce((sum, seatId) => {
      const row = rowLabels.indexOf(seatId[0]);
      const tier = getTierForRow(rowLabels[row]);
      return sum + SEAT_TIERS[tier].price;
    }, 0);
  };

  const getSeatsByTier = () => {
    const breakdown = {};
    selectedSeats.forEach((seatId) => {
      const row = rowLabels.indexOf(seatId[0]);
      const tier = getTierForRow(rowLabels[row]);
      breakdown[tier] = (breakdown[tier] || 0) + 1;
    });
    return breakdown;
  };

  const handleConfigSave = () => {
    if (onConfigChange) {
      onConfigChange({
        rows,
        cols,
        tierConfig,
        aisleGaps,
        hasAisles,
        occupiedSeats,
        disabledSeats,
      });
    }
  };

  if (mode === 'admin') {
    return (
      <div className="w-full max-w-6xl mx-auto p-6 bg-gray-900 rounded-lg text-white">
        <h2 className="text-2xl font-bold text-amber-400 mb-6">🎬 Seat Matrix Builder</h2>

        {/* Grid Size Picker */}
        <div className="mb-8 p-6 bg-gray-800 rounded-lg">
          <h3 className="text-lg font-semibold mb-4">Grid Dimensions</h3>

          <div className="mb-6">
            <button
              onClick={() => setShowGridPicker(!showGridPicker)}
              className="px-4 py-2 bg-amber-500 text-black font-semibold rounded hover:bg-amber-600 transition"
            >
              {showGridPicker ? '✕ Close Picker' : '+ Open Grid Picker'}
            </button>

            {showGridPicker && (
              <div className="mt-4 p-4 bg-gray-700 rounded">
                <div className="mb-4">
                  <p className="text-sm text-gray-300 mb-3">
                    Hover over grid cells to preview. Click to set dimensions.
                  </p>
                  <div className="inline-flex gap-1 p-3 bg-gray-600 rounded flex-wrap max-w-96">
                    {Array.from({ length: 15 }).map((_, r) =>
                      Array.from({ length: 25 }).map((_, c) => {
                        const isHovered =
                          hoveredGridCell &&
                          r <= hoveredGridCell.r &&
                          c <= hoveredGridCell.c;
                        return (
                          <button
                            key={`${r}-${c}`}
                            onMouseEnter={() => setHoveredGridCell({ r, c })}
                            onMouseLeave={() => setHoveredGridCell(null)}
                            onClick={() => handleGridSizeChange(r + 1, c + 1)}
                            className={`w-6 h-6 rounded transition ${
                              isHovered
                                ? 'bg-orange-400 scale-110'
                                : 'bg-gray-500 hover:bg-gray-400'
                            }`}
                          />
                        );
                      })
                    )}
                  </div>
                  {hoveredGridCell && (
                    <p className="mt-3 text-amber-400 font-semibold">
                      {hoveredGridCell.r + 1} × {hoveredGridCell.c + 1} Seat Matrix
                    </p>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Stepper Controls */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-2">Rows: {rows}</label>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setRows(Math.max(1, rows - 1))}
                  className="p-2 bg-gray-600 hover:bg-gray-500 rounded"
                >
                  <Minus size={16} />
                </button>
                <input
                  type="number"
                  min="1"
                  max="26"
                  value={rows}
                  onChange={(e) => setRows(Number(e.target.value))}
                  className="w-16 px-2 py-1 bg-gray-600 rounded text-center"
                />
                <button
                  onClick={() => setRows(Math.min(26, rows + 1))}
                  className="p-2 bg-gray-600 hover:bg-gray-500 rounded"
                >
                  <Plus size={16} />
                </button>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Columns: {cols}</label>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setCols(Math.max(1, cols - 1))}
                  className="p-2 bg-gray-600 hover:bg-gray-500 rounded"
                >
                  <Minus size={16} />
                </button>
                <input
                  type="number"
                  min="1"
                  max="50"
                  value={cols}
                  onChange={(e) => setCols(Number(e.target.value))}
                  className="w-16 px-2 py-1 bg-gray-600 rounded text-center"
                />
                <button
                  onClick={() => setCols(Math.min(50, cols + 1))}
                  className="p-2 bg-gray-600 hover:bg-gray-500 rounded"
                >
                  <Plus size={16} />
                </button>
              </div>
            </div>
          </div>

          {/* Aisle Configuration */}
          <div className="mt-4 p-3 bg-gray-700 rounded">
            <label className="flex items-center gap-2 mb-3">
              <input
                type="checkbox"
                checked={hasAisles}
                onChange={(e) => setHasAisles(e.target.checked)}
                className="w-4 h-4"
              />
              <span className="text-sm">Enable vertical aisle gaps</span>
            </label>

            {hasAisles && (
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="text-xs text-gray-400">Left Block: {aisleGaps.left}</label>
                  <input
                    type="range"
                    min="1"
                    max="10"
                    value={aisleGaps.left}
                    onChange={(e) =>
                      setAisleGaps((prev) => ({ ...prev, left: Number(e.target.value) }))
                    }
                    className="w-full"
                  />
                </div>
                <div>
                  <label className="text-xs text-gray-400">Center: {aisleGaps.center}</label>
                  <input
                    type="range"
                    min="10"
                    max="30"
                    value={aisleGaps.center}
                    onChange={(e) =>
                      setAisleGaps((prev) => ({ ...prev, center: Number(e.target.value) }))
                    }
                    className="w-full"
                  />
                </div>
                <div>
                  <label className="text-xs text-gray-400">Right Block: {aisleGaps.right}</label>
                  <input
                    type="range"
                    min="1"
                    max="10"
                    value={aisleGaps.right}
                    onChange={(e) =>
                      setAisleGaps((prev) => ({ ...prev, right: Number(e.target.value) }))
                    }
                    className="w-full"
                  />
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Tier Assignment */}
        <div className="mb-8 p-6 bg-gray-800 rounded-lg">
          <h3 className="text-lg font-semibold mb-4">Assign Seat Tiers</h3>

          <div className="space-y-4">
            {Object.entries(SEAT_TIERS).map(([tierKey, tier]) => (
              <div key={tierKey} className={`p-3 rounded ${tier.color} bg-opacity-20`}>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-semibold text-white">{tier.label}</p>
                    <p className="text-sm text-gray-300">₹{tier.price} per seat</p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {rowLabels.map((row) => (
                      <button
                        key={row}
                        onClick={() => handleTierRowToggle(tierKey, row)}
                        className={`px-3 py-1 rounded text-sm font-medium transition ${
                          tierConfig[tierKey]?.rows.includes(row)
                            ? `${tier.color} text-black`
                            : 'bg-gray-600 text-gray-300'
                        }`}
                      >
                        {row}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Preview & Save */}
        <div className="flex gap-4">
          <button
            onClick={handleConfigSave}
            className="flex-1 px-6 py-3 bg-green-600 text-white font-semibold rounded hover:bg-green-700 transition"
          >
            ✓ Save Configuration
          </button>
          <button
            onClick={() => {
              setRows(8);
              setCols(24);
              setTierConfig({
                PREMIUM: { rows: ['A'] },
                GOLD: { rows: ['B', 'C', 'D'] },
                REGULAR: { rows: ['E', 'F', 'G', 'H'] },
              });
            }}
            className="flex-1 px-6 py-3 bg-gray-600 text-white font-semibold rounded hover:bg-gray-700 transition"
          >
            ↻ Reset to Default
          </button>
        </div>
      </div>
    );
  }

  // VIEW / BOOKING MODE
  return (
    <div className="w-full max-w-5xl mx-auto p-6 bg-gray-900 rounded-lg text-white">
      {/* Screen Header */}
      <div className="mb-12 text-center">
        <div className="relative h-20 flex items-end justify-center mb-4">
          <svg
            className="w-full h-16 text-white"
            viewBox="0 0 400 100"
            preserveAspectRatio="none"
          >
            <defs>
              <linearGradient id="screenGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.8" />
                <stop offset="100%" stopColor="#D4AF37" stopOpacity="0.3" />
              </linearGradient>
            </defs>
            <path d="M 0 80 Q 200 20 400 80" fill="none" stroke="url(#screenGradient)" strokeWidth="4" />
          </svg>
        </div>
        <p className="text-2xl font-bold text-amber-400">SCREEN</p>
      </div>

      {/* Seat Grid */}
      <div className="mb-8 overflow-x-auto">
        <div className="inline-block min-w-full">
          {rowLabels.map((rowLabel, rowIdx) => {
            const tierKey = getTierForRow(rowLabel);
            const tier = SEAT_TIERS[tierKey];
            const tierChange =
              rowIdx === 0 || getTierForRow(rowLabels[rowIdx - 1]) !== tierKey;

            return (
              <div key={rowLabel}>
                {tierChange && (
                  <div className="text-center mb-4 mt-6">
                    <p className="text-sm font-bold text-amber-400">{tierKey}</p>
                  </div>
                )}

                <div className="flex items-center justify-center gap-4 mb-3">
                  <span className="text-amber-400 font-bold w-8 text-center">{rowLabel}</span>

                  <div className="flex gap-1">
                    {/* Left Block */}
                    {hasAisles && (
                      <div className="flex gap-1">
                        {Array.from({ length: aisleGaps.left }).map((_, colIdx) => (
                          <SeatIcon
                            key={`${rowLabel}-L${colIdx}`}
                            seatId={getSeatId(rowIdx, colIdx)}
                            tier={tier}
                            isOccupied={isOccupied(getSeatId(rowIdx, colIdx))}
                            isDisabled={isDisabled(getSeatId(rowIdx, colIdx))}
                            isSelected={isSelected(getSeatId(rowIdx, colIdx))}
                            onClick={() => handleSeatClick(rowIdx, colIdx)}
                            mode={mode}
                          />
                        ))}
                      </div>
                    )}

                    {/* Aisle gap */}
                    {hasAisles && <div className="w-4" />}

                    {/* Center Block */}
                    <div className="flex gap-1">
                      {Array.from({ length: aisleGaps.center }).map((_, colIdx) => {
                        const actualColIdx = hasAisles ? aisleGaps.left + colIdx : colIdx;
                        return (
                          <SeatIcon
                            key={`${rowLabel}-C${colIdx}`}
                            seatId={getSeatId(rowIdx, actualColIdx)}
                            tier={tier}
                            isOccupied={isOccupied(getSeatId(rowIdx, actualColIdx))}
                            isDisabled={isDisabled(getSeatId(rowIdx, actualColIdx))}
                            isSelected={isSelected(getSeatId(rowIdx, actualColIdx))}
                            onClick={() => handleSeatClick(rowIdx, actualColIdx)}
                            mode={mode}
                          />
                        );
                      })}
                    </div>

                    {/* Aisle gap */}
                    {hasAisles && <div className="w-4" />}

                    {/* Right Block */}
                    {hasAisles && (
                      <div className="flex gap-1">
                        {Array.from({ length: aisleGaps.right }).map((_, colIdx) => {
                          const actualColIdx = aisleGaps.left + aisleGaps.center + colIdx;
                          return (
                            <SeatIcon
                              key={`${rowLabel}-R${colIdx}`}
                              seatId={getSeatId(rowIdx, actualColIdx)}
                              tier={tier}
                              isOccupied={isOccupied(getSeatId(rowIdx, actualColIdx))}
                              isDisabled={isDisabled(getSeatId(rowIdx, actualColIdx))}
                              isSelected={isSelected(getSeatId(rowIdx, actualColIdx))}
                              onClick={() => handleSeatClick(rowIdx, actualColIdx)}
                              mode={mode}
                            />
                          );
                        })}
                      </div>
                    )}
                  </div>

                  <span className="text-amber-400 font-bold w-8 text-center">{rowLabel}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Legend */}
      <div className="flex justify-center gap-8 py-6 border-t border-gray-700 mb-6">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 bg-gray-500 rounded-md" />
          <span className="text-sm text-gray-300">Available</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 bg-blue-500 rounded-md" />
          <span className="text-sm text-gray-300">Occupied</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 bg-yellow-400 rounded-md" />
          <span className="text-sm text-gray-300">Selected</span>
        </div>
      </div>

      {/* Booking Summary */}
      {mode === 'book' && selectedSeats.length > 0 && (
        <div className="p-4 bg-gray-800 rounded-lg border border-amber-500">
          <div className="grid grid-cols-2 gap-4 mb-4">
            <div>
              <p className="text-sm text-gray-400">Selected Seats</p>
              <p className="text-lg font-bold text-amber-400">{selectedSeats.join(', ')}</p>
            </div>
            <div>
              <p className="text-sm text-gray-400">Total Price</p>
              <p className="text-lg font-bold text-amber-400">₹{calculateTotal()}</p>
            </div>
          </div>

          {Object.keys(getSeatsByTier()).length > 0 && (
            <div className="mb-4 p-3 bg-gray-700 rounded">
              <p className="text-xs text-gray-400 mb-2">Breakdown:</p>
              <div className="space-y-1">
                {Object.entries(getSeatsByTier()).map(([tier, count]) => (
                  <p key={tier} className="text-sm text-gray-300">
                    {tier}: {count} × ₹{SEAT_TIERS[tier].price} = ₹{count * SEAT_TIERS[tier].price}
                  </p>
                ))}
              </div>
            </div>
          )}

          <button
            onClick={() => {
              if (onSeatsSelect) {
                onSeatsSelect({
                  seats: selectedSeats,
                  total: calculateTotal(),
                  breakdown: getSeatsByTier(),
                });
              }
            }}
            className="w-full px-6 py-3 bg-amber-500 text-black font-bold rounded hover:bg-amber-600 transition"
          >
            Proceed to Payment
          </button>
        </div>
      )}
    </div>
  );
}

function SeatIcon({ seatId, tier, isOccupied, isDisabled, isSelected, onClick, mode }) {
  let bgColor = 'bg-gray-500';
  let cursor = 'cursor-pointer';

  if (isOccupied) {
    bgColor = 'bg-blue-500';
    cursor = 'cursor-not-allowed';
  } else if (isSelected) {
    bgColor = 'bg-yellow-400';
  } else if (isDisabled) {
    bgColor = 'bg-transparent border border-dashed border-gray-600';
    cursor = 'cursor-default';
  }

  const textColor = isSelected ? 'text-black' : 'text-white';

  return (
    <button
      onClick={onClick}
      disabled={isOccupied || isDisabled || mode !== 'book'}
      className={`w-8 h-8 rounded-md flex items-center justify-center text-xs font-bold transition ${bgColor} ${cursor} ${
        !isOccupied && !isDisabled && mode === 'book' ? 'hover:scale-110 hover:shadow-lg hover:shadow-amber-500/50' : ''
      } ${textColor}`}
      title={seatId}
    >
      {!isDisabled && seatId.slice(-1)}
    </button>
  );
}
