import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Stroke } from '../types';
import { EyeIcon, TrashIcon, UndoIcon } from './Icons';
import { PenSizePopover, loadGpen, loadPenSize, saveGpen, savePenSize } from './PenSizePopover';
import { renderInkStroke } from '../utils/drawStroke';
import { playTap } from '../utils/sfx';

export type WritingGridMode = 1 | 6 | 9;

const SHOW_GUIDE_KEY = 'lingoflow_show_guide';

function loadShowGuide(): boolean {
  try {
    const v = localStorage.getItem(SHOW_GUIDE_KEY);
    return v === null ? true : v === '1';
  } catch {
    return true;
  }
}

function saveShowGuide(enabled: boolean): void {
  try {
    localStorage.setItem(SHOW_GUIDE_KEY, enabled ? '1' : '0');
  } catch {
    // ignore storage errors
  }
}

interface WritingCanvasProps {
  target: string;
  fontFamily: string;
  /** Array of stroke-lists, one per grid cell */
  cells: Stroke[][];
  gridMode: WritingGridMode;
  onChangeGridMode: (mode: WritingGridMode) => void;
  onChangeCells: (cells: Stroke[][]) => void;
  disabled?: boolean;
  status?: 'idle' | 'correct' | 'wrong';
}

interface CellCanvasProps {
  index: number;
  total: number;
  size: number;
  target: string;
  fontFamily: string;
  strokes: Stroke[];
  showGhost: boolean;
  gpen: boolean;
  penSize: number;
  disabled: boolean;
  status: 'idle' | 'correct' | 'wrong';
  active: boolean;
  onFocus: () => void;
  onCommitStroke: (stroke: Stroke) => void;
}

const CellCanvas: React.FC<CellCanvasProps> = ({
  index,
  total,
  size,
  target,
  fontFamily,
  strokes,
  showGhost,
  gpen,
  penSize,
  disabled,
  status,
  active,
  onFocus,
  onCommitStroke,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawingRef = useRef(false);
  const pointerIdRef = useRef<number | null>(null);
  const liveStrokeRef = useRef<Stroke>([]);
  const strokesRef = useRef<Stroke[]>(strokes);
  strokesRef.current = strokes;

  // Progressive fading ghost in multi-box mode:
  // First ~1/3 boxes: strong trace; middle ~1/3: faint trace; last ~1/3: pure memory!
  const ghostAlpha = (() => {
    if (!showGhost) return 0;
    if (total === 1) return 0.16;
    const ratio = index / Math.max(1, total - 1);
    if (ratio <= 0.34) return 0.2;
    if (ratio <= 0.68) return 0.09;
    return 0;
  })();

  const render = useCallback(
    (s: number, list: Stroke[], live: Stroke | null) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const dpr = Math.min(window.devicePixelRatio || 1, 3);
      const px = Math.round(s * dpr);
      if (canvas.width !== px || canvas.height !== px) {
        canvas.width = px;
        canvas.height = px;
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, s, s);

      // Tianzige (田字格) dashed crosshairs
      ctx.save();
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.3)';
      ctx.lineWidth = 1;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(s / 2, 4);
      ctx.lineTo(s / 2, s - 4);
      ctx.moveTo(4, s / 2);
      ctx.lineTo(s - 4, s / 2);
      ctx.stroke();
      ctx.restore();

      // Ghost trace glyph
      if (ghostAlpha > 0 && target) {
        const charCount = Math.max(1, Array.from(target).length);
        const fontSize = charCount === 1 ? s * 0.72 : charCount === 2 ? s * 0.48 : s * 0.34;
        ctx.save();
        ctx.fillStyle = `rgba(100, 116, 139, ${ghostAlpha})`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.font = `700 ${fontSize}px ${fontFamily}`;
        ctx.fillText(target, s / 2, s / 2 + fontSize * 0.04);
        ctx.restore();
      }

      const inkColor =
        status === 'correct' ? '#10b981' : status === 'wrong' ? '#ef4444' : '#0f172a';
      const baseWidth = penSize;

      for (const st of list) renderInkStroke(ctx, st, s, s, baseWidth, inkColor, gpen);
      if (live && live.length > 0) renderInkStroke(ctx, live, s, s, baseWidth, inkColor, gpen);
    },
    [fontFamily, ghostAlpha, gpen, penSize, status, target]
  );

  useEffect(() => {
    render(size, strokes, drawingRef.current ? liveStrokeRef.current : null);
  }, [size, strokes, render]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const block = (e: Event) => {
      e.preventDefault();
    };

    canvas.addEventListener('touchstart', block, { passive: false });
    canvas.addEventListener('touchmove', block, { passive: false });
    canvas.addEventListener('contextmenu', block);
    return () => {
      canvas.removeEventListener('touchstart', block);
      canvas.removeEventListener('touchmove', block);
      canvas.removeEventListener('contextmenu', block);
      document.body.classList.remove('is-drawing');
    };
  }, []);

  const getPt = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    return {
      x: Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width)),
      y: Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height)),
      t: performance.now(),
      p: e.pointerType === 'pen' ? e.pressure : undefined,
    };
  };

  const onDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (disabled) return;
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    if (pointerIdRef.current !== null) return;
    e.preventDefault();
    window.getSelection()?.removeAllRanges();
    document.body.classList.add('is-drawing');
    onFocus();
    e.currentTarget.setPointerCapture(e.pointerId);
    pointerIdRef.current = e.pointerId;
    drawingRef.current = true;
    liveStrokeRef.current = [getPt(e)];
    render(size, strokesRef.current, liveStrokeRef.current);
  };

  const onMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current || pointerIdRef.current !== e.pointerId) return;
    e.preventDefault();
    const pt = getPt(e);
    const prev = liveStrokeRef.current[liveStrokeRef.current.length - 1];
    if (prev && Math.hypot(pt.x - prev.x, pt.y - prev.y) < 0.005) return;
    liveStrokeRef.current.push(pt);
    render(size, strokesRef.current, liveStrokeRef.current);
  };

  const onUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current || pointerIdRef.current !== e.pointerId) return;
    e.preventDefault();
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    const committed = liveStrokeRef.current;
    drawingRef.current = false;
    pointerIdRef.current = null;
    liveStrokeRef.current = [];
    document.body.classList.remove('is-drawing');
    if (committed.length > 0) {
      onCommitStroke(committed);
    }
  };

  const filled = strokes.length > 0;

  return (
    <div
      className={`canvas-frame ${total > 1 ? 'is-cell' : ''} ${active ? 'is-active' : ''} ${filled ? 'is-filled' : ''} ${status !== 'idle' ? `is-${status}` : ''}`}
      style={{ width: size, height: size }}
      onContextMenu={(e) => e.preventDefault()}
      onDragStart={(e) => e.preventDefault()}
    >
      <canvas
        ref={canvasRef}
        className="writing-canvas"
        style={{ width: size, height: size }}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
        onContextMenu={(e) => e.preventDefault()}
        onDragStart={(e) => e.preventDefault()}
      />
      {total > 1 && (
        <span className={`cell-num ${filled ? 'done' : ''}`}>{index + 1}</span>
      )}
    </div>
  );
};

export const WritingCanvas: React.FC<WritingCanvasProps> = ({
  target,
  fontFamily,
  cells,
  gridMode,
  onChangeGridMode,
  onChangeCells,
  disabled = false,
  status = 'idle',
}) => {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const [cellSize, setCellSize] = useState<number>(110);
  const [showGhost, setShowGhost] = useState<boolean>(loadShowGuide);
  const [gpen, setGpen] = useState<boolean>(loadGpen);
  const [penSize, setPenSize] = useState<number>(loadPenSize);
  const [activeCell, setActiveCell] = useState<number>(0);

  const toggleGpen = () => {
    setGpen((v) => {
      const next = !v;
      saveGpen(next);
      return next;
    });
  };

  const handleChangePenSize = (next: number) => {
    setPenSize(next);
    savePenSize(next);
  };

  const cols = gridMode === 1 ? 1 : 3;
  const rows = gridMode === 1 ? 1 : gridMode === 6 ? 2 : 3;

  // Auto-fit grid perfectly inside available split panel (zero scroll, zero oversize)
  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    const updateSize = () => {
      const rect = host.getBoundingClientRect();
      const gap = gridMode === 1 ? 0 : 8;
      const maxSingle = window.innerWidth >= 768 ? 360 : 280;
      const maxCell = gridMode === 1 ? maxSingle : window.innerWidth >= 768 ? 132 : 108;

      const byWidth = Math.floor((rect.width - gap * (cols - 1)) / cols);
      const byHeight = Math.floor((rect.height - gap * (rows - 1)) / rows);
      const fit = Math.min(byWidth, byHeight, maxCell);
      setCellSize(Math.max(66, fit));
    };

    updateSize();
    const ro = new ResizeObserver(updateSize);
    ro.observe(host);
    window.addEventListener('resize', updateSize);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', updateSize);
    };
  }, [gridMode, cols, rows]);

  const filledCount = cells.filter((c) => c.length > 0).length;
  const hasAnyStroke = filledCount > 0;

  const handleCommit = (idx: number, stroke: Stroke) => {
    const next = cells.map((c, i) => (i === idx ? [...c, stroke] : c));
    onChangeCells(next);
  };

  const handleUndo = () => {
    if (disabled || !hasAnyStroke) return;
    playTap();
    // Undo from active cell if it has strokes, else last non-empty cell
    let targetIdx = activeCell < cells.length && cells[activeCell].length > 0 ? activeCell : -1;
    if (targetIdx === -1) {
      for (let i = cells.length - 1; i >= 0; i--) {
        if (cells[i].length > 0) {
          targetIdx = i;
          break;
        }
      }
    }
    if (targetIdx === -1) return;
    const next = cells.map((c, i) => (i === targetIdx ? c.slice(0, -1) : c));
    onChangeCells(next);
  };

  const handleClear = () => {
    if (disabled || !hasAnyStroke) return;
    playTap();
    onChangeCells(Array.from({ length: gridMode }, () => []));
    setActiveCell(0);
  };

  return (
    <div className="writing-pane">
      <div className="canvas-stage" ref={hostRef}>
        <div
          className={`tianzige-grid mode-${gridMode}`}
          style={{
            gridTemplateColumns: `repeat(${cols}, ${cellSize}px)`,
            gap: gridMode === 1 ? 0 : 8,
          }}
        >
          {Array.from({ length: gridMode }).map((_, i) => (
            <CellCanvas
              key={`${gridMode}-${i}`}
              index={i}
              total={gridMode}
              size={cellSize}
              target={target}
              fontFamily={fontFamily}
              strokes={cells[i] || []}
              showGhost={showGhost}
              gpen={gpen}
              penSize={penSize}
              disabled={disabled}
              status={status}
              active={activeCell === i}
              onFocus={() => setActiveCell(i)}
              onCommitStroke={(st) => handleCommit(i, st)}
            />
          ))}
        </div>
      </div>

      <div className="canvas-toolbar">
        <div className="mode-switch" role="group" aria-label="Jumlah kotak">
          {([1, 6, 9] as WritingGridMode[]).map((m) => (
            <button
              key={m}
              type="button"
              className={`mode-pill ${gridMode === m ? 'active' : ''}`}
              disabled={disabled}
              onClick={() => {
                playTap();
                onChangeGridMode(m);
                setActiveCell(0);
              }}
            >
              {m}×
            </button>
          ))}
        </div>

        <PenSizePopover
          penSize={penSize}
          onChangePenSize={handleChangePenSize}
          gpen={gpen}
          onToggleGpen={toggleGpen}
          color={status === 'correct' ? '#10b981' : status === 'wrong' ? '#ef4444' : '#0f172a'}
          align="center"
          iconSize={17}
        />
        <button
          type="button"
          className={`tool-icon-btn ${showGhost ? 'active' : ''}`}
          onClick={() => {
            playTap();
            setShowGhost((v) => {
              const next = !v;
              saveShowGuide(next);
              return next;
            });
          }}
          aria-label="Panduan"
          aria-pressed={showGhost}
          title="Panduan"
        >
          <EyeIcon off={!showGhost} />
        </button>
        <button
          type="button"
          className="tool-icon-btn"
          onClick={handleUndo}
          disabled={disabled || !hasAnyStroke}
          aria-label="Undo"
          title="Undo"
        >
          <UndoIcon />
        </button>
        <button
          type="button"
          className="tool-icon-btn"
          onClick={handleClear}
          disabled={disabled || !hasAnyStroke}
          aria-label="Hapus"
          title="Hapus"
        >
          <TrashIcon />
        </button>

        {gridMode > 1 && (
          <span className={`drill-counter ${filledCount >= gridMode ? 'full' : ''}`}>
            {filledCount}/{gridMode}
          </span>
        )}
      </div>
    </div>
  );
};
