/**
 * SeatMatrixEditor
 *
 * A visual seat-matrix editor for a theatre screen. Renders a grid where the
 * admin can:
 *   • Add / remove rows (A–Z)
 *   • Set a row's tier (Silver / Gold / Recliner)
 *   • Set the number of seats in each row (1–50)
 *   • Click individual seats to toggle them blocked (aisle gap, broken, etc.)
 *   • Reset to the auto-grid defaults
 *   • Save to / load from the server
 *
 * Props:
 *   theatreId   {string}  Theatre _id
 *   screenName  {string}  Screen name, e.g. "Screen 1"
 *   onClose     {fn}      Called when the editor is dismissed
 */

import { useEffect, useState, useCallback } from 'react';
import api, { apiError } from '../api';
import { ErrorMsg, Loader } from './Feedback';

const TIERS = ['silver', 'gold', 'recliner'];
const TIER_COLORS = { silver: '#64748b', gold: '#0ea5e9', recliner: '#8b5cf6' };
const TIER_LABELS = { silver: 'Silver', gold: 'Gold', recliner: 'Recliner' };
const MAX_ROWS = 26;
const MAX_SEATS_PER_ROW = 50;
const DEFAULT_SEATS_PER_ROW = 10;

const rowChar = (index) => String.fromCharCode(65 + index);

const makeDefaultRows = (numRows = 6, seatsPerRow = 10) =>
  Array.from({ length: numRows }, (_, i) => ({
    rowLabel: rowChar(i),
    tier: i < 2 ? 'silver' : i < 5 ? 'gold' : 'recliner',
    seats: Array.from({ length: seatsPerRow }, (__, j) => ({
      seatNum: j + 1,
      blocked: false,
    })),
  }));

export default function SeatMatrixEditor({ theatreId, screenName, onClose }) {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [saveMsg, setSaveMsg] = useState('');
  const [gridPickerOpen, setGridPickerOpen] = useState(false);
  const [hoverDim, setHoverDim] = useState({ r: 0, c: 0 });

  // ── Load existing layout ─────────────────────────────────────────────────
  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get(
        `/theatres/${theatreId}/layout/${encodeURIComponent(screenName)}`
      );
      if (data.rows && data.rows.length > 0) {
        setRows(data.rows);
      } else {
        setRows(makeDefaultRows());
      }
    } catch (err) {
      setError(apiError(err));
    } finally {
      setLoading(false);
    }
  }, [theatreId, screenName]);

  useEffect(() => {
    load();
  }, [load]);

  // ── Computed stats ───────────────────────────────────────────────────────
  const bookableCount = rows.reduce((s, r) => s + r.seats.filter((x) => !x.blocked).length, 0);
  const blockedCount  = rows.reduce((s, r) => s + r.seats.filter((x) => x.blocked).length, 0);
  const totalCount    = rows.reduce((s, r) => s + r.seats.length, 0);

  // ── Row operations ───────────────────────────────────────────────────────
  const addRow = () => {
    if (rows.length >= MAX_ROWS) return;
    const usedLabels = new Set(rows.map((r) => r.rowLabel));
    const nextLabel = Array.from({ length: 26 }, (_, i) => rowChar(i)).find(
      (c) => !usedLabels.has(c)
    );
    if (!nextLabel) return;
    setRows((prev) => [
      ...prev,
      {
        rowLabel: nextLabel,
        tier: 'silver',
        seats: Array.from({ length: DEFAULT_SEATS_PER_ROW }, (_, j) => ({
          seatNum: j + 1,
          blocked: false,
        })),
      },
    ]);
  };

  const removeRow = (idx) => setRows((prev) => prev.filter((_, i) => i !== idx));

  const updateRowTier = (idx, tier) =>
    setRows((prev) =>
      prev.map((r, i) => (i === idx ? { ...r, tier } : r))
    );

  const updateSeatCount = (idx, count) => {
    const n = Math.max(1, Math.min(MAX_SEATS_PER_ROW, Number(count) || 1));
    setRows((prev) =>
      prev.map((r, i) => {
        if (i !== idx) return r;
        const current = r.seats;
        if (n === current.length) return r;
        if (n < current.length) return { ...r, seats: current.slice(0, n) };
        const extra = Array.from({ length: n - current.length }, (_, j) => ({
          seatNum: current.length + j + 1,
          blocked: false,
        }));
        return { ...r, seats: [...current, ...extra] };
      })
    );
  };

  const toggleSeat = (rowIdx, seatIdx) =>
    setRows((prev) =>
      prev.map((r, ri) => {
        if (ri !== rowIdx) return r;
        const seats = r.seats.map((s, si) =>
          si === seatIdx ? { ...s, blocked: !s.blocked } : s
        );
        return { ...r, seats };
      })
    );

  // ── Save ─────────────────────────────────────────────────────────────────
  const save = async () => {
    setSaving(true);
    setError('');
    setSaveMsg('');
    try {
      const { data } = await api.put(
        `/theatres/${theatreId}/layout/${encodeURIComponent(screenName)}`,
        { rows }
      );
      setSaveMsg(data.message || 'Layout saved.');
    } catch (err) {
      setError(apiError(err));
    } finally {
      setSaving(false);
    }
  };

  const resetToDefault = () => {
    setRows(makeDefaultRows());
    setSaveMsg('');
  };

  const clearLayout = async () => {
    if (!window.confirm('Remove custom layout? The auto-grid (rows A–Z, 10 seats) will be used.')) return;
    setSaving(true);
    setError('');
    setSaveMsg('');
    try {
      const { data } = await api.put(
        `/theatres/${theatreId}/layout/${encodeURIComponent(screenName)}`,
        { rows: [] }
      );
      setSaveMsg(data.message);
      setRows(makeDefaultRows());
    } catch (err) {
      setError(apiError(err));
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Loader label="Loading seat layout…" />;

  return (
    <div className="seat-matrix-editor">
      <div className="sme-header">
        <div>
          <h2>Seat Matrix — {screenName}</h2>
          <p className="muted small">
            Click a seat to toggle it blocked (shown as ✕). Blocked seats are aisles or
            unusable positions — they're hidden from the booking map.
          </p>
        </div>
        <button className="btn btn-outline btn-sm" onClick={onClose}>
          Close editor
        </button>
      </div>

      <div className="sme-stats">
        <span className="badge badge-success">{bookableCount} bookable</span>
        <span className="badge">{blockedCount} blocked</span>
        <span className="muted small">{totalCount} total positions · {rows.length} rows</span>
      </div>

      {error && <ErrorMsg message={error} />}
      {saveMsg && <p className="sme-save-msg">{saveMsg}</p>}

      {/* ── Legend ── */}
      <div className="sme-legend">
        {TIERS.map((t) => (
          <span key={t} className="sme-legend-item">
            <span className="sme-seat-dot" style={{ background: TIER_COLORS[t] }} />
            {TIER_LABELS[t]}
          </span>
        ))}
        <span className="sme-legend-item">
          <span className="sme-seat-dot sme-seat-blocked" />
          Blocked / Aisle
        </span>
      </div>

      {/* ── Screen bar ── */}
      <div className="screen-bar" style={{ marginBottom: 16 }}>SCREEN</div>

      {/* ── Row editor list ── */}
      <div className="sme-rows">
        {rows.map((row, ri) => (
          <div key={row.rowLabel} className="sme-row">
            <div className="sme-row-controls">
              <span className="sme-row-label">{row.rowLabel}</span>

              <select
                value={row.tier}
                onChange={(e) => updateRowTier(ri, e.target.value)}
                className="sme-tier-select"
                style={{ borderColor: TIER_COLORS[row.tier] }}
                title="Tier for this row"
              >
                {TIERS.map((t) => (
                  <option key={t} value={t}>{TIER_LABELS[t]}</option>
                ))}
              </select>

              <input
                type="number"
                min={1}
                max={MAX_SEATS_PER_ROW}
                value={row.seats.length}
                onChange={(e) => updateSeatCount(ri, e.target.value)}
                className="sme-seat-count"
                title="Number of seats in this row"
              />
              <span className="muted small">seats</span>

              <button
                type="button"
                className="btn btn-danger btn-sm"
                onClick={() => removeRow(ri)}
                title="Remove row"
              >
                Remove row
              </button>
            </div>

            <div className="sme-seat-grid">
              {row.seats.map((seat, si) => (
                <button
                  key={seat.seatNum}
                  type="button"
                  className={`sme-seat ${seat.blocked ? 'sme-seat-blocked' : ''}`}
                  style={!seat.blocked ? { background: TIER_COLORS[row.tier] } : undefined}
                  onClick={() => toggleSeat(ri, si)}
                  title={
                    seat.blocked
                      ? `${row.rowLabel}${seat.seatNum} — blocked (click to unblock)`
                      : `${row.rowLabel}${seat.seatNum} — ${TIER_LABELS[row.tier]} (click to block)`
                  }
                >
                  {seat.blocked ? '✕' : seat.seatNum}
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* ── Add row & Grid Size Picker ── */}
      <div style={{ display: 'flex', gap: 10, marginTop: 12, flexWrap: 'wrap', alignItems: 'center', position: 'relative' }}>
        {rows.length < MAX_ROWS && (
          <button type="button" className="btn btn-outline btn-sm" onClick={addRow}>
            + Add row
          </button>
        )}
        <button
          type="button"
          className="btn btn-outline btn-sm"
          onClick={() => setGridPickerOpen((o) => !o)}
        >
          Grid Size ({rows.length} × {rows[0]?.seats?.length || 0})
        </button>

        {gridPickerOpen && (
          <div
            style={{
              position: 'absolute',
              bottom: '115%',
              left: 0,
              zIndex: 30,
              background: 'var(--surface)',
              border: '1px solid var(--border)',
              borderRadius: 10,
              padding: 12,
              boxShadow: '0 12px 32px rgba(0,0,0,0.45)',
            }}
            onMouseLeave={() => setHoverDim({ r: 0, c: 0 })}
          >
            <div style={{ fontSize: '0.8rem', fontWeight: 600, marginBottom: 8, color: '#3AAFA9' }}>
              {hoverDim.r > 0 ? `${hoverDim.r} × ${hoverDim.c} Seats` : 'Hover & click to set Rows × Cols'}
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(14, 16px)', gap: 3 }}>
              {Array.from({ length: 10 }, (_, rIdx) =>
                Array.from({ length: 14 }, (__, cIdx) => {
                  const r = rIdx + 1;
                  const c = cIdx + 1;
                  const active = r <= hoverDim.r && c <= hoverDim.c;
                  return (
                    <button
                      key={`${r}-${c}`}
                      type="button"
                      title={`${r} rows × ${c} cols`}
                      onMouseEnter={() => setHoverDim({ r, c })}
                      onClick={() => {
                        setRows(makeDefaultRows(r, c));
                        setSaveMsg('');
                        setGridPickerOpen(false);
                      }}
                      style={{
                        width: 16,
                        height: 16,
                        padding: 0,
                        border: `1px solid ${active ? '#3AAFA9' : 'rgba(255,255,255,0.18)'}`,
                        background: active ? 'rgba(58, 175, 169, 0.45)' : 'transparent',
                        borderRadius: 3,
                        cursor: 'pointer',
                      }}
                    />
                  );
                })
              )}
            </div>
          </div>
        )}
      </div>

      {/* ── Action bar ── */}
      <div className="sme-actions">
        <button type="button" className="btn btn-outline btn-sm" onClick={resetToDefault}>
          Reset to default grid
        </button>
        <button type="button" className="btn btn-outline btn-sm" onClick={clearLayout} disabled={saving}>
          Remove custom layout
        </button>
        <button type="button" className="btn" onClick={save} disabled={saving || rows.length === 0}>
          {saving ? 'Saving…' : `Save layout (${bookableCount} bookable seats)`}
        </button>
      </div>
    </div>
  );
}
