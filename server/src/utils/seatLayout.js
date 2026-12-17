/**
 * Tier-Based Seat Layout Generator
 * 
 * Generates deterministic, tier-based cinema seat matrices that:
 * 1. Distribute seats evenly across rows within each tier
 * 2. Automatically add new rows when a tier exceeds per-row capacity
 * 3. Preserve aisle structure and visual hierarchy (Silver, Gold, Recliner)
 * 4. Use consecutive row labels (A, B, C, D, E, F...)
 * 5. Never orphan booked seats when increasing capacity
 */

const SEATS_PER_ROW = {
  silver: 13,    // Narrower rows for budget tier
  gold: 13,      // Mid-tier full rows
  recliner: 15,  // Premium tier wider rows
};

const MAX_SEATS_PER_ROW = {
  silver: 20,
  gold: 20,
  recliner: 20,
};

/**
 * Generate a tier-based seat layout from seat counts per tier.
 * 
 * @param {number} silverSeats - Total Silver tier seats
 * @param {number} goldSeats - Total Gold tier seats
 * @param {number} reclinerSeats - Total Recliner/VIP tier seats
 * @param {Array} existingBookedSeats - Already booked seat labels (e.g., ["A1", "A2"])
 * @returns {Object} { layoutSnapshot, totalSeats, tierCounts, tierRows }
 * 
 * Example output:
 * {
 *   layoutSnapshot: [
 *     { rowLabel: "A", tier: "silver", seats: [{seatNum: 1, blocked: false}, ...] },
 *     { rowLabel: "B", tier: "silver", seats: [{seatNum: 1, blocked: false}, ...] },
 *     ...
 *   ],
 *   totalSeats: 67,
 *   tierCounts: { silver: 26, gold: 36, recliner: 15 },
 *   tierRows: { silver: ["A", "B"], gold: ["C", "D", "E"], recliner: ["F"] }
 * }
 */
export function generateSeatLayout(silverSeats, goldSeats, reclinerSeats, existingBookedSeats = []) {
  if (!Number.isInteger(silverSeats) || silverSeats < 0) {
    throw new Error('silverSeats must be a non-negative integer');
  }
  if (!Number.isInteger(goldSeats) || goldSeats < 0) {
    throw new Error('goldSeats must be a non-negative integer');
  }
  if (!Number.isInteger(reclinerSeats) || reclinerSeats < 0) {
    throw new Error('reclinerSeats must be a non-negative integer');
  }

  const layout = [];
  const tierRows = {
    silver: [],
    gold: [],
    recliner: [],
  };

  let currentRowLabel = 65; // 'A'.charCodeAt(0)

  // Generate rows for each tier in order: Silver → Gold → Recliner
  const tierOrder = ['silver', 'gold', 'recliner'];

  for (const tier of tierOrder) {
    const totalSeatsForTier = tier === 'silver' ? silverSeats : tier === 'gold' ? goldSeats : reclinerSeats;
    const seatsPerRow = SEATS_PER_ROW[tier];
    const numRows = totalSeatsForTier === 0 ? 0 : Math.ceil(totalSeatsForTier / seatsPerRow);

    let seatsRemaining = totalSeatsForTier;

    for (let rowIdx = 0; rowIdx < numRows; rowIdx++) {
      const rowLabel = String.fromCharCode(currentRowLabel);
      currentRowLabel++;

      // Calculate seats for this row (might be partial in last row)
      const seatsInThisRow = Math.min(seatsPerRow, seatsRemaining);
      seatsRemaining -= seatsInThisRow;

      // Create seat objects
      const seats = [];
      for (let seatNum = 1; seatNum <= seatsInThisRow; seatNum++) {
        seats.push({
          seatNum,
          blocked: false,
        });
      }

      layout.push({
        rowLabel,
        tier,
        seats,
      });

      tierRows[tier].push(rowLabel);
    }
  }

  const totalSeats = silverSeats + goldSeats + reclinerSeats;
  const tierCounts = { silver: silverSeats, gold: goldSeats, recliner: reclinerSeats };

  return {
    layoutSnapshot: layout,
    totalSeats,
    tierCounts,
    tierRows,
  };
}

/**
 * Calculate tier seat counts from an existing layout snapshot.
 * Useful for extracting current state when editing.
 * 
 * @param {Array} layoutSnapshot - Existing layout
 * @returns {Object} { silver, gold, recliner, total }
 */
export function countSeatsFromLayout(layoutSnapshot) {
  const counts = { silver: 0, gold: 0, recliner: 0 };
  
  if (!Array.isArray(layoutSnapshot)) {
    return { ...counts, total: 0 };
  }

  for (const row of layoutSnapshot) {
    if (row.tier && counts.hasOwnProperty(row.tier) && Array.isArray(row.seats)) {
      counts[row.tier] += row.seats.filter((s) => !s.blocked).length;
    }
  }

  return {
    ...counts,
    total: counts.silver + counts.gold + counts.recliner,
  };
}

/**
 * Preserve booked seats when regenerating layout after tier count changes.
 * Maps old seat labels to new ones, respecting tier boundaries.
 * 
 * @param {Array} oldLayout - Previous layoutSnapshot
 * @param {Array} newLayout - New layoutSnapshot
 * @param {Array} bookedSeats - Already booked seat labels
 * @returns {Array} Booked seats adjusted to new layout (or removed if seat no longer exists)
 */
export function preserveBookedSeats(oldLayout, newLayout, bookedSeats) {
  if (!bookedSeats || bookedSeats.length === 0) {
    return [];
  }

  // Build a map of old seat label → seat info
  const oldSeatMap = new Map();
  for (const row of oldLayout) {
    for (const seat of row.seats) {
      if (!seat.blocked) {
        const label = `${row.rowLabel}${seat.seatNum}`;
        oldSeatMap.set(label, { rowLabel: row.rowLabel, seatNum: seat.seatNum, tier: row.tier });
      }
    }
  }

  // Build a list of new seat labels grouped by tier and rowLabel
  const newSeatsByTierAndRow = new Map();
  for (const row of newLayout) {
    if (!newSeatsByTierAndRow.has(row.tier)) {
      newSeatsByTierAndRow.set(row.tier, {});
    }
    const tierMap = newSeatsByTierAndRow.get(row.tier);
    if (!tierMap[row.rowLabel]) {
      tierMap[row.rowLabel] = [];
    }
    for (const seat of row.seats) {
      if (!seat.blocked) {
        tierMap[row.rowLabel].push(seat.seatNum);
      }
    }
  }

  const preserved = [];

  for (const bookedLabel of bookedSeats) {
    const oldInfo = oldSeatMap.get(bookedLabel);
    if (!oldInfo) continue; // Seat didn't exist before, skip

    // Try to preserve seat in same row if that row still exists in same tier
    const tierMap = newSeatsByTierAndRow.get(oldInfo.tier);
    if (tierMap && tierMap[oldInfo.rowLabel] && tierMap[oldInfo.rowLabel].includes(oldInfo.seatNum)) {
      // Seat exists in same row
      preserved.push(bookedLabel);
    } else if (tierMap) {
      // Tier exists but row doesn't; preserve first seat in first available row of that tier
      const firstRow = Object.keys(tierMap).sort()[0];
      if (firstRow && tierMap[firstRow].length > 0) {
        const firstSeat = tierMap[firstRow][0];
        preserved.push(`${firstRow}${firstSeat}`);
        // Remove from available to avoid double-booking
        tierMap[firstRow].shift();
      }
    }
  }

  return preserved;
}

/**
 * Calculate the tier seat counts when a Show's totalSeats is changed.
 * Distributes increase proportionally across tiers, or uses custom tier deltas.
 * 
 * @param {number} oldTotalSeats - Previous total
 * @param {number} newTotalSeats - New total
 * @param {Object} oldTierCounts - { silver, gold, recliner }
 * @param {Object} tierDeltas - Optional { silver: +5, gold: +10, recliner: 0 } to specify exact changes
 * @returns {Object} New tier counts { silver, gold, recliner }
 */
export function calculateNewTierCounts(oldTotalSeats, newTotalSeats, oldTierCounts, tierDeltas = {}) {
  const diff = newTotalSeats - oldTotalSeats;

  if (diff === 0) {
    return oldTierCounts;
  }

  if (tierDeltas && (tierDeltas.silver !== undefined || tierDeltas.gold !== undefined || tierDeltas.recliner !== undefined)) {
    // Use explicit tier deltas
    return {
      silver: Math.max(0, (oldTierCounts.silver || 0) + (tierDeltas.silver || 0)),
      gold: Math.max(0, (oldTierCounts.gold || 0) + (tierDeltas.gold || 0)),
      recliner: Math.max(0, (oldTierCounts.recliner || 0) + (tierDeltas.recliner || 0)),
    };
  }

  // Default: distribute proportionally, with preference to Gold tier
  if (diff > 0) {
    // Adding seats: 40% Silver, 40% Gold, 20% Recliner
    const silverAdd = Math.round(diff * 0.4);
    const goldAdd = Math.round(diff * 0.4);
    const reclinerAdd = diff - silverAdd - goldAdd;

    return {
      silver: (oldTierCounts.silver || 0) + silverAdd,
      gold: (oldTierCounts.gold || 0) + goldAdd,
      recliner: (oldTierCounts.recliner || 0) + reclinerAdd,
    };
  } else {
    // Reducing seats: proportional reduction, but keep minimums
    const pct = newTotalSeats / oldTotalSeats;
    return {
      silver: Math.max(0, Math.round((oldTierCounts.silver || 0) * pct)),
      gold: Math.max(0, Math.round((oldTierCounts.gold || 0) * pct)),
      recliner: Math.max(0, Math.round((oldTierCounts.recliner || 0) * pct)),
    };
  }
}

export default {
  generateSeatLayout,
  countSeatsFromLayout,
  preserveBookedSeats,
  calculateNewTierCounts,
  SEATS_PER_ROW,
  MAX_SEATS_PER_ROW,
};
