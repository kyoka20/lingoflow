import React, { useCallback, useEffect, useRef, useState } from 'react';
import { GridIcon, PenIcon, TrashIcon, UndoIcon } from './Icons';
import { playTap } from '../utils/sfx';

interface ColoredStroke {
  color: string;
  points: { x: number; y: number }[];
}

interface FreeCanvasPanelProps {
  open: boolean;
  onCloseMobile: () => void;
}

const INK_COLORS = ['#0f172a', '#2563eb', '#e11d48'];

/**
 * Right Side Panel: Free-draw scratchpad canvas with Quick Erase, Undo,
 * 3 ink colors, optional guide grid, and normalized coordinates so strokes
 * survive panel resize/toggle cleanly on both desktop and mobile touch.
 */
export const FreeCanvasPanel: React.FC<FreeCanvasPanelProps> = ({ open, onCloseMobile }) => {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const [size, setSize] = useState<{ w: number; h: number }>({ w: 260, h: 420 });
  const [strokes, setStrokes] = useState<ColoredStroke[]>([]);
  const [inkColor, setInkColor] = useState<string>(INK_COLORS[0]);
  const [showGrid, setShowGrid] = useState<boolean>(true);

  const drawingRef = useRef<boolean>(false);
  const pointerIdRef = useRef<number | null>(null);
  const activeStrokeRef = useRef<ColoredStroke | null>(null);
  const strokesRef = useRef<ColoredStroke[]>(strokes);
  strokesRef.current = strokes;

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    const measure = () => {
      const rect = host.getBoundingClientRect();
      if (rect.width > 40 && rect.height > 40) {
        setSize({ w: Math.floor(rect.width), h: Math.floor(rect.height) });
      }
    };

    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(host);
    return () => ro.disconnect();
  }, [open]);

  const drawAll = useCallback(
    (w: number, h: number, list: ColoredStroke[], live: ColoredStroke | null) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const dpr = Math.min(window.devicePixelRatio || 1, 3);
      const pw = Math.round(w * dpr);
      const ph = Math.round(h * dpr);
      if (canvas.width !== pw || canvas.height !== ph) {
        canvas.width = pw;
        canvas.height = ph;
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      if (showGrid) {
        ctx.save();
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.22)';
        ctx.lineWidth = 1;
        const step = 36;
        ctx.beginPath();
        for (let x = step; x < w; x += step) {
          ctx.moveTo(x, 0);
          ctx.lineTo(x, h);
        }
        for (let y = step; y < h; y += step) {
          ctx.moveTo(0, y);
          ctx.lineTo(w, y);
        }
        ctx.stroke();
        ctx.restore();
      }

      const drawStroke = (s: ColoredStroke) => {
        const pts = s.points;
        if (!pts.length) return;
        ctx.save();
        ctx.strokeStyle = s.color;
        ctx.fillStyle = s.color;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.lineWidth = 4.2;

        if (pts.length === 1) {
          ctx.beginPath();
          ctx.arc(pts[0].x * w, pts[0].y * h, 2.4, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
          return;
        }

        ctx.beginPath();
        ctx.moveTo(pts[0].x * w, pts[0].y * h);
        for (let i = 1; i < pts.length - 1; i++) {
          const p0 = pts[i];
          const p1 = pts[i + 1];
          ctx.quadraticCurveTo(p0.x * w, p0.y * h, ((p0.x + p1.x) * 0.5) * w, ((p0.y + p1.y) * 0.5) * h);
        }
        const last = pts[pts.length - 1];
        ctx.lineTo(last.x * w, last.y * h);
        ctx.stroke();
        ctx.restore();
      };

      for (const s of list) drawStroke(s);
      if (live) drawStroke(live);
    },
    [showGrid]
  );

  useEffect(() => {
    drawAll(size.w, size.h, strokes, drawingRef.current ? activeStrokeRef.current : null);
  }, [size, strokes, drawAll]);

  const getPt = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    return {
      x: Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width)),
      y: Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height)),
    };
  };

  const onDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    if (pointerIdRef.current !== null) return;
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    pointerIdRef.current = e.pointerId;
    drawingRef.current = true;
    activeStrokeRef.current = { color: inkColor, points: [getPt(e)] };
    drawAll(size.w, size.h, strokesRef.current, activeStrokeRef.current);
  };

  const onMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current || pointerIdRef.current !== e.pointerId || !activeStrokeRef.current) return;
    e.preventDefault();
    const pt = getPt(e);
    const pts = activeStrokeRef.current.points;
    const prev = pts[pts.length - 1];
    if (prev && Math.hypot(pt.x - prev.x, pt.y - prev.y) < 0.003) return;
    pts.push(pt);
    drawAll(size.w, size.h, strokesRef.current, activeStrokeRef.current);
  };

  const onUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current || pointerIdRef.current !== e.pointerId) return;
    e.preventDefault();
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    const done = activeStrokeRef.current;
    drawingRef.current = false;
    pointerIdRef.current = null;
    activeStrokeRef.current = null;
    if (done && done.points.length > 0) {
      setStrokes((prev) => [...prev, done]);
    }
  };

  const handleQuickErase = () => {
    if (strokes.length === 0) return;
    playTap();
    setStrokes([]);
  };

  const handleUndo = () => {
    if (strokes.length === 0) return;
    playTap();
    setStrokes((prev) => prev.slice(0, -1));
  };

  return (
    <>
      <div
        className={`right-backdrop ${open ? 'visible' : ''}`}
        onClick={onCloseMobile}
        aria-hidden="true"
      />
      <aside className={`right-panel ${open ? 'open' : 'closed'}`} aria-label="Free Canvas">
        <div className="right-panel-inner">
          <div className="right-panel-head">
            <div className="right-panel-title">
              <PenIcon size={15} />
              <span>Canvas</span>
            </div>
            <div className="ink-picker">
              {INK_COLORS.map((c) => (
                <button
                  key={c}
                  type="button"
                  className={`ink-dot ${inkColor === c ? 'active' : ''}`}
                  style={{ background: c }}
                  onClick={() => {
                    playTap();
                    setInkColor(c);
                  }}
                  aria-label="Warna tinta"
                />
              ))}
            </div>
          </div>

          <div className="free-canvas-host" ref={hostRef}>
            <canvas
              ref={canvasRef}
              className="writing-canvas"
              style={{ width: size.w, height: size.h }}
              onPointerDown={onDown}
              onPointerMove={onMove}
              onPointerUp={onUp}
              onPointerCancel={onUp}
            />
          </div>

          <div className="right-panel-foot">
            <button
              type="button"
              className={`tool-icon-btn ${showGrid ? 'active' : ''}`}
              onClick={() => {
                playTap();
                setShowGrid((v) => !v);
              }}
              aria-label="Grid"
              title="Grid"
            >
              <GridIcon size={16} />
            </button>
            <button
              type="button"
              className="tool-icon-btn"
              onClick={handleUndo}
              disabled={strokes.length === 0}
              aria-label="Undo"
              title="Undo"
            >
              <UndoIcon size={16} />
            </button>
            <button
              type="button"
              className="quick-erase-btn"
              onClick={handleQuickErase}
              disabled={strokes.length === 0}
              aria-label="Hapus layar"
            >
              <TrashIcon size={15} />
              <span>Hapus</span>
            </button>
          </div>
        </div>
      </aside>
    </>
  );
};
