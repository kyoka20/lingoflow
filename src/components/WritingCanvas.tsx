import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Stroke } from '../types';
import { EyeIcon, TrashIcon, UndoIcon } from './Icons';
import { playTap } from '../utils/sfx';

interface WritingCanvasProps {
  target: string;
  fontFamily: string;
  strokes: Stroke[];
  onChangeStrokes: (strokes: Stroke[]) => void;
  disabled?: boolean;
  status?: 'idle' | 'correct' | 'wrong';
}

/**
 * Precision HiDPI Writing Canvas:
 * - Stores normalized [0..1] coordinates so sidebar toggle / viewport resize never breaks or shifts strokes.
 * - Uses Pointer Events + setPointerCapture + touch-action:none for zero-scroll, zero-offset finger & mouse drawing.
 * - Auto-sizes square box within available split panel so it is never oversized on laptop or phone.
 */
export const WritingCanvas: React.FC<WritingCanvasProps> = ({
  target,
  fontFamily,
  strokes,
  onChangeStrokes,
  disabled = false,
  status = 'idle',
}) => {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [boxSize, setBoxSize] = useState<number>(280);
  const [showGhost, setShowGhost] = useState<boolean>(true);

  const drawingRef = useRef<boolean>(false);
  const activePointerId = useRef<number | null>(null);
  const activeStrokeRef = useRef<Stroke>([]);
  const strokesRef = useRef<Stroke[]>(strokes);
  strokesRef.current = strokes;

  // Measure available container space and pick a comfortable square size
  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    const updateSize = () => {
      const rect = host.getBoundingClientRect();
      const maxCap = window.innerWidth >= 768 ? 380 : 300;
      const available = Math.floor(Math.min(rect.width, rect.height, maxCap));
      const clamped = Math.max(176, available);
      setBoxSize(clamped);
    };

    updateSize();
    const ro = new ResizeObserver(updateSize);
    ro.observe(host);
    window.addEventListener('resize', updateSize);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', updateSize);
    };
  }, []);

  const renderCanvas = useCallback(
    (size: number, list: Stroke[], liveStroke: Stroke | null) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const dpr = Math.min(window.devicePixelRatio || 1, 3);
      const pixelSize = Math.round(size * dpr);
      if (canvas.width !== pixelSize || canvas.height !== pixelSize) {
        canvas.width = pixelSize;
        canvas.height = pixelSize;
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, size, size);

      // Subtle writing grid (genkouyoushi style)
      ctx.save();
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.28)';
      ctx.lineWidth = 1;
      ctx.setLineDash([5, 5]);
      ctx.beginPath();
      ctx.moveTo(size / 2, 10);
      ctx.lineTo(size / 2, size - 10);
      ctx.moveTo(10, size / 2);
      ctx.lineTo(size - 10, size / 2);
      ctx.stroke();
      ctx.restore();

      // Ghost trace glyph (aligned identically with strokeEvaluator.ts)
      if (showGhost && target) {
        const charCount = Math.max(1, Array.from(target).length);
        const fontSize = charCount === 1 ? size * 0.72 : charCount === 2 ? size * 0.48 : size * 0.34;
        ctx.save();
        ctx.fillStyle = 'rgba(100, 116, 139, 0.16)';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.font = `700 ${fontSize}px ${fontFamily}`;
        ctx.fillText(target, size / 2, size / 2 + fontSize * 0.04);
        ctx.restore();
      }

      // Draw strokes with smooth quadratic Bezier curves
      const inkColor =
        status === 'correct' ? '#10b981' : status === 'wrong' ? '#ef4444' : '#0f172a';
      const baseWidth = Math.max(5.5, Math.min(11, size * 0.032));

      const drawSingle = (stroke: Stroke) => {
        if (stroke.length === 0) return;
        ctx.save();
        ctx.strokeStyle = inkColor;
        ctx.fillStyle = inkColor;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.lineWidth = baseWidth;

        if (stroke.length === 1) {
          ctx.beginPath();
          ctx.arc(stroke[0].x * size, stroke[0].y * size, baseWidth * 0.52, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
          return;
        }

        ctx.beginPath();
        ctx.moveTo(stroke[0].x * size, stroke[0].y * size);
        for (let i = 1; i < stroke.length - 1; i++) {
          const p0 = stroke[i];
          const p1 = stroke[i + 1];
          const midX = ((p0.x + p1.x) * 0.5) * size;
          const midY = ((p0.y + p1.y) * 0.5) * size;
          ctx.quadraticCurveTo(p0.x * size, p0.y * size, midX, midY);
        }
        const last = stroke[stroke.length - 1];
        ctx.lineTo(last.x * size, last.y * size);
        ctx.stroke();
        ctx.restore();
      };

      for (const s of list) drawSingle(s);
      if (liveStroke && liveStroke.length > 0) drawSingle(liveStroke);
    },
    [fontFamily, showGhost, status, target]
  );

  // Re-render whenever size, strokes, ghost, target, or status change
  useEffect(() => {
    renderCanvas(boxSize, strokes, drawingRef.current ? activeStrokeRef.current : null);
  }, [boxSize, strokes, renderCanvas]);

  const getNormalizedPoint = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0.5, y: 0.5, t: performance.now() };
    const rect = canvas.getBoundingClientRect();
    const nx = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    const ny = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
    return { x: nx, y: ny, t: performance.now() };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (disabled) return;
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    if (activePointerId.current !== null) return;

    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    activePointerId.current = e.pointerId;
    drawingRef.current = true;

    const pt = getNormalizedPoint(e);
    activeStrokeRef.current = [pt];
    renderCanvas(boxSize, strokesRef.current, activeStrokeRef.current);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current || activePointerId.current !== e.pointerId) return;
    e.preventDefault();

    const pt = getNormalizedPoint(e);
    const prev = activeStrokeRef.current[activeStrokeRef.current.length - 1];
    // Filter micro-jitter (< 0.4% of canvas) for crisp strokes
    if (prev && Math.hypot(pt.x - prev.x, pt.y - prev.y) < 0.004) return;

    activeStrokeRef.current.push(pt);
    renderCanvas(boxSize, strokesRef.current, activeStrokeRef.current);
  };

  const finishStroke = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current || activePointerId.current !== e.pointerId) return;
    e.preventDefault();
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    const committed = activeStrokeRef.current;
    drawingRef.current = false;
    activePointerId.current = null;
    activeStrokeRef.current = [];

    if (committed.length > 0) {
      onChangeStrokes([...strokesRef.current, committed]);
    }
  };

  const handleUndo = () => {
    if (disabled || strokes.length === 0) return;
    playTap();
    onChangeStrokes(strokes.slice(0, -1));
  };

  const handleClear = () => {
    if (disabled || strokes.length === 0) return;
    playTap();
    onChangeStrokes([]);
  };

  const toggleGhost = () => {
    playTap();
    setShowGhost((v) => !v);
  };

  return (
    <div className="writing-pane">
      <div className="canvas-stage" ref={hostRef}>
        <div
          className={`canvas-frame ${status !== 'idle' ? `is-${status}` : ''}`}
          style={{ width: boxSize, height: boxSize }}
        >
          <canvas
            ref={canvasRef}
            className="writing-canvas"
            style={{ width: boxSize, height: boxSize }}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={finishStroke}
            onPointerCancel={finishStroke}
          />
        </div>
      </div>

      <div className="canvas-toolbar">
        <button
          type="button"
          className={`tool-icon-btn ${showGhost ? 'active' : ''}`}
          onClick={toggleGhost}
          aria-label="Panduan"
          title="Panduan"
        >
          <EyeIcon off={!showGhost} />
        </button>
        <button
          type="button"
          className="tool-icon-btn"
          onClick={handleUndo}
          disabled={disabled || strokes.length === 0}
          aria-label="Undo"
          title="Undo"
        >
          <UndoIcon />
        </button>
        <button
          type="button"
          className="tool-icon-btn"
          onClick={handleClear}
          disabled={disabled || strokes.length === 0}
          aria-label="Hapus"
          title="Hapus"
        >
          <TrashIcon />
        </button>
      </div>
    </div>
  );
};
