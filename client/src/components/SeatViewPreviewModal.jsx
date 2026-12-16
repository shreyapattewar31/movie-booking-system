import { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronDown, ChevronLeft, ChevronUp } from 'lucide-react';

function computeSeatMetrics(seatLabel, rowOrder, rowLength) {
  const rowLetter = seatLabel[0] || 'A';
  const seatNum = Number(seatLabel.slice(1)) || 1;
  const rowIdx = Math.max(0, rowOrder.indexOf(rowLetter));
  const totalCols = Math.max(1, rowLength || 13);
  const centerCol = (totalCols + 1) / 2;

  const distance = +(5.2 + rowIdx * 1.45).toFixed(1);
  const screenWidthMeters = 11.6;
  const fov = Math.round(2 * Math.atan(screenWidthMeters / (2 * distance)) * (180 / Math.PI));
  const offsetRaw = +((seatNum - centerCol) * 0.65).toFixed(1);
  const offsetAbs = Math.abs(offsetRaw).toFixed(1);
  const offsetLabel =
    Math.abs(offsetRaw) < 0.2
      ? 'Dead centre'
      : offsetRaw < 0
      ? `${offsetAbs} m left of centre`
      : `${offsetAbs} m right of centre`;

  const sightlineTag =
    distance < 7.5 ? 'UP CLOSE' : distance <= 11.5 ? 'SWEET SPOT' : 'FULL PICTURE';

  return {
    rowLetter,
    seatNum,
    rowIdx,
    distance,
    fov,
    offsetRaw,
    offsetAbs,
    offsetLabel,
    sightlineTag,
  };
}

export default function SeatViewPreviewModal({
  seatLabel,
  tierLabel = 'Standard',
  price = 0,
  seatLabels = [],
  onClose,
  onProceed,
}) {
  const canvasRef = useRef(null);
  const [look, setLook] = useState({ yaw: 0, pitch: 0 });
  const [minimized, setMinimized] = useState(false);
  const dragRef = useRef({ active: false, x: 0, y: 0 });

  // Build row order (front-to-back) and row lengths
  const { rowOrder, rowLengths } = useMemo(() => {
    const map = {};
    seatLabels.forEach((lbl) => {
      const r = lbl[0];
      (map[r] = map[r] || []).push(lbl);
    });
    const sorted = Object.keys(map).sort((a, b) => b.localeCompare(a));
    const lengths = {};
    sorted.forEach((r) => {
      lengths[r] = map[r].length;
    });
    return { rowOrder: sorted, rowLengths: lengths };
  }, [seatLabels]);

  const metrics = useMemo(
    () => computeSeatMetrics(seatLabel, rowOrder, rowLengths[seatLabel[0]] || 13),
    [seatLabel, rowOrder, rowLengths]
  );

  // Interactive 3D auditorium canvas renderer
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let rafId;
    let t = 0;

    const render = () => {
      t += 0.012;
      const w = (canvas.width = canvas.clientWidth * window.devicePixelRatio);
      const h = (canvas.height = canvas.clientHeight * window.devicePixelRatio);
      ctx.save();
      ctx.scale(window.devicePixelRatio, window.devicePixelRatio);
      const cw = canvas.clientWidth;
      const ch = canvas.clientHeight;

      // Dark auditorium ceiling/walls
      ctx.fillStyle = '#07080b';
      ctx.fillRect(0, 0, cw, ch);

      // Perspective shift from seat offset + user drag
      const panX = -metrics.offsetRaw * 24 + look.yaw * 1.4;
      const panY = (metrics.rowIdx - 2) * 10 + look.pitch * 1.1;

      // Screen size scales inversely with distance
      const scale = Math.max(0.48, Math.min(1.22, 9.0 / metrics.distance));
      const scrW = cw * 0.78 * scale;
      const scrH = scrW * 0.44;
      const scrX = (cw - scrW) / 2 + panX;
      const scrY = ch * 0.12 + panY;

      // Subtle auditorium side-wall perspective lines
      ctx.strokeStyle = 'rgba(255,255,255,0.05)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(scrX, scrY);
      ctx.moveTo(cw, 0);
      ctx.lineTo(scrX + scrW, scrY);
      ctx.moveTo(0, ch);
      ctx.lineTo(scrX, scrY + scrH);
      ctx.moveTo(cw, ch);
      ctx.lineTo(scrX + scrW, scrY + scrH);
      ctx.stroke();

      // Subtle screen ambient glow
      const glow = ctx.createRadialGradient(
        scrX + scrW / 2,
        scrY + scrH / 2,
        scrW * 0.1,
        scrX + scrW / 2,
        scrY + scrH / 2,
        scrW * 0.85
      );
      glow.addColorStop(0, 'rgba(214, 188, 154, 0.16)');
      glow.addColorStop(1, 'rgba(7, 8, 11, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, cw, ch);

      // True dynamic trapezoid skew: left-side seat -> left edge taller/closer; right-side seat -> right edge taller/closer
      const skew = Math.max(-0.22, Math.min(0.22, -metrics.offsetRaw * 0.045));
      const leftInset = skew > 0 ? 0 : Math.abs(skew) * scrH;
      const rightInset = skew < 0 ? 0 : Math.abs(skew) * scrH;

      ctx.save();
      ctx.beginPath();
      ctx.moveTo(scrX, scrY + leftInset);
      ctx.lineTo(scrX + scrW, scrY + rightInset);
      ctx.lineTo(scrX + scrW, scrY + scrH - rightInset);
      ctx.lineTo(scrX, scrY + scrH - leftInset);
      ctx.closePath();
      ctx.clip();

      // Animated desert / horizon sample scene on screen
      const skyGrad = ctx.createLinearGradient(0, scrY, 0, scrY + scrH);
      skyGrad.addColorStop(0, '#d8c5ae');
      skyGrad.addColorStop(0.58, '#c2a382');
      skyGrad.addColorStop(1, '#5d4732');
      ctx.fillStyle = skyGrad;
      ctx.fillRect(scrX, scrY, scrW, scrH);

      // Animated dune silhouette
      ctx.fillStyle = '#3b2b1d';
      ctx.beginPath();
      ctx.moveTo(scrX, scrY + scrH * 0.72);
      ctx.quadraticCurveTo(
        scrX + scrW * 0.35,
        scrY + scrH * (0.58 + Math.sin(t * 0.6) * 0.015),
        scrX + scrW,
        scrY + scrH * 0.76
      );
      ctx.lineTo(scrX + scrW, scrY + scrH);
      ctx.lineTo(scrX, scrY + scrH);
      ctx.closePath();
      ctx.fill();

      // Lone figure silhouette on dune
      const figX = scrX + scrW * 0.5 + Math.sin(t * 0.4) * 3;
      const figY = scrY + scrH * 0.64;
      ctx.fillStyle = '#1f160e';
      ctx.fillRect(figX - 2, figY - 12, 4, 12);
      ctx.beginPath();
      ctx.arc(figX, figY - 14, 2.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();

      // Foreground tiered cinema seats in front of viewer
      const rowsInFront = Math.min(3, Math.max(1, metrics.rowIdx + 1));
      for (let r = 0; r < rowsInFront; r++) {
        const yBase = ch * 0.62 + r * 32 + panY * 0.3;
        const seatW = 54 + r * 14;
        const seatH = 34 + r * 8;
        const gap = 10 + r * 3;
        const count = 7;
        const totalW = count * seatW + (count - 1) * gap;
        const startX = (cw - totalW) / 2 + panX * (0.35 + r * 0.15);

        for (let i = 0; i < count; i++) {
          const sx = startX + i * (seatW + gap);
          const shade = r === rowsInFront - 1 ? '#7f1d1d' : '#450a0a';
          ctx.fillStyle = shade;
          ctx.beginPath();
          ctx.roundRect(sx, yBase, seatW, seatH, [10, 10, 4, 4]);
          ctx.fill();
        }
      }

      ctx.restore();
      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(rafId);
  }, [metrics, look]);

  const onPointerDown = (e) => {
    dragRef.current = { active: true, x: e.clientX, y: e.clientY };
  };
  const onPointerMove = (e) => {
    if (!dragRef.current.active) return;
    const dx = e.clientX - dragRef.current.x;
    const dy = e.clientY - dragRef.current.y;
    dragRef.current = { active: true, x: e.clientX, y: e.clientY };
    setLook((prev) => ({
      yaw: Math.max(-45, Math.min(45, prev.yaw + dx * 0.35)),
      pitch: Math.max(-25, Math.min(25, prev.pitch + dy * 0.25)),
    }));
  };
  const onPointerUp = () => {
    dragRef.current.active = false;
  };

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 1000,
        background: '#07080b',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
      }}
    >
      {/* 3D Auditorium Canvas */}
      <canvas
        ref={canvasRef}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerLeave={onPointerUp}
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          cursor: 'grab',
          touchAction: 'none',
        }}
      />

      {/* Top Floating HUD */}
      <div
        style={{
          position: 'relative',
          zIndex: 2,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '16px 20px',
          pointerEvents: 'none',
        }}
      >
        <button
          type="button"
          onClick={onClose}
          style={{
            pointerEvents: 'auto',
            width: 38,
            height: 38,
            borderRadius: '50%',
            border: '1px solid rgba(255,255,255,0.18)',
            background: 'rgba(17, 24, 39, 0.72)',
            color: '#f9fafb',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
          }}
          aria-label="Back to seat map"
        >
          <ChevronLeft size={20} />
        </button>

        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 8,
            padding: '7px 14px',
            borderRadius: 999,
            background: 'rgba(17, 24, 39, 0.78)',
            border: '1px solid rgba(255,255,255,0.14)',
            color: '#f3f4f6',
            fontSize: '0.85rem',
            fontWeight: 600,
          }}
        >
          <span
            style={{
              width: 8,
              height: 8,
              borderRadius: '50%',
              background: '#3AAFA9',
            }}
          />
          View from {seatLabel}
        </div>

        <div style={{ width: 38 }} />
      </div>

      {/* Collapsible Bottom Info Sheet */}
      <div
        style={{
          position: 'relative',
          zIndex: 2,
          maxWidth: 520,
          width: 'calc(100% - 24px)',
          margin: '0 auto 16px',
          background: 'rgba(18, 20, 26, 0.94)',
          border: '1px solid rgba(255,255,255,0.12)',
          borderRadius: 16,
          padding: minimized ? '10px 16px' : '12px 18px 16px',
          backdropFilter: 'blur(12px)',
          color: '#f3f4f6',
          transition: 'all 0.25s ease',
        }}
      >
        {/* Drag Handle & Collapse Toggle */}
        <button
          type="button"
          onClick={() => setMinimized((m) => !m)}
          aria-label={minimized ? 'Expand seat details' : 'Minimize seat details'}
          style={{
            width: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 8,
            background: 'transparent',
            border: 'none',
            padding: '2px 0 8px',
            cursor: 'pointer',
            color: '#9ca3af',
          }}
        >
          <span
            style={{
              width: 36,
              height: 4,
              borderRadius: 999,
              background: 'rgba(255,255,255,0.28)',
            }}
          />
          {minimized ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
        </button>

        {minimized ? (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
            <div style={{ fontSize: '0.92rem', fontWeight: 700 }}>
              Row {metrics.rowLetter}, Seat {metrics.seatNum}
              <span style={{ color: '#9ca3af', fontWeight: 500 }}> · ₹{price}</span>
            </div>
            <button
              type="button"
              className="btn btn-sm"
              style={{ background: '#3AAFA9', color: '#0b0f17', fontWeight: 700 }}
              onClick={onProceed}
            >
              Book · ₹{price}
            </button>
          </div>
        ) : (
          <>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 }}>
          <div>
            <div
              style={{
                fontSize: '0.7rem',
                fontWeight: 700,
                letterSpacing: '0.08em',
                color: '#3AAFA9',
                marginBottom: 4,
              }}
            >
              {metrics.sightlineTag} · DRAG SCREEN TO LOOK AROUND
            </div>
            <h3 style={{ margin: 0, fontSize: '1.25rem', fontWeight: 700 }}>
              Row {metrics.rowLetter}, Seat {metrics.seatNum}
            </h3>
            <div style={{ fontSize: '0.85rem', color: '#9ca3af', marginTop: 2 }}>
              {tierLabel} · ₹{price}
            </div>
          </div>

          {/* Mini seat-map thumbnail */}
          <div
            style={{
              padding: 6,
              borderRadius: 8,
              background: 'rgba(255,255,255,0.04)',
              border: '1px solid rgba(255,255,255,0.08)',
              display: 'flex',
              flexDirection: 'column',
              gap: 3,
              alignItems: 'center',
            }}
          >
            <div style={{ width: 42, height: 2, background: 'rgba(255,255,255,0.4)', borderRadius: 2, marginBottom: 2 }} />
            {rowOrder.slice(0, 6).map((r) => (
              <div key={r} style={{ display: 'flex', gap: 2 }}>
                {Array.from({ length: 8 }, (_, idx) => {
                  const active = r === metrics.rowLetter && idx + 1 === Math.min(8, metrics.seatNum);
                  return (
                    <span
                      key={idx}
                      style={{
                        width: 4,
                        height: 4,
                        borderRadius: 1,
                        background: active ? '#3AAFA9' : 'rgba(255,255,255,0.2)',
                      }}
                    />
                  );
                })}
              </div>
            ))}
          </div>
        </div>

        {/* 3 Metric Cards */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            gap: 8,
            marginTop: 14,
          }}
        >
          <div style={{ background: 'rgba(255,255,255,0.05)', borderRadius: 10, padding: '10px 10px' }}>
            <div style={{ fontSize: '1.05rem', fontWeight: 700 }}>{metrics.distance} m</div>
            <div style={{ fontSize: '0.72rem', color: '#9ca3af' }}>to screen</div>
          </div>
          <div style={{ background: 'rgba(255,255,255,0.05)', borderRadius: 10, padding: '10px 10px' }}>
            <div style={{ fontSize: '1.05rem', fontWeight: 700 }}>{metrics.fov}°</div>
            <div style={{ fontSize: '0.72rem', color: '#9ca3af' }}>field of view</div>
          </div>
          <div style={{ background: 'rgba(255,255,255,0.05)', borderRadius: 10, padding: '10px 10px' }}>
            <div style={{ fontSize: '1.05rem', fontWeight: 700 }}>
              {Math.abs(metrics.offsetRaw) < 0.2 ? '0 m' : `${metrics.offsetAbs} m`}
            </div>
            <div style={{ fontSize: '0.72rem', color: '#9ca3af' }}>{metrics.offsetLabel}</div>
          </div>
        </div>

        {/* Action Buttons */}
        <div style={{ display: 'flex', gap: 10, marginTop: 14 }}>
          <button type="button" className="btn btn-outline" style={{ flex: 1 }} onClick={onClose}>
            Change seat
          </button>
          <button
            type="button"
            className="btn"
            style={{ flex: 1.3, background: '#3AAFA9', color: '#0b0f17', fontWeight: 700 }}
            onClick={onProceed}
          >
            Book · ₹{price}
          </button>
        </div>
          </>
        )}
      </div>
    </div>
  );
}
