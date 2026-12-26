import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Course, Point, Question } from '../types';
import { EyeIcon, GridIcon, PenIcon, PlayStrokeIcon, SpeakerIcon, TrashIcon, UndoIcon } from './Icons';
import { PenSizePopover, loadGpen, loadPenSize, saveGpen, savePenSize } from './PenSizePopover';
import { StrokeAnimator, isHanziChar } from './StrokeAnimator';
import { renderInkStroke } from '../utils/drawStroke';
import { speakAI } from '../utils/aiVoice';
import { playTap } from '../utils/sfx';

interface ColoredStroke {
  color: string;
  gpen: boolean;
  size: number;
  points: Point[];
}

interface FreeCanvasPanelProps {
  open: boolean;
  onCloseMobile: () => void;
  course: Course;
  reference?: Question;
}

const INK_COLORS = ['#0f172a', '#2563eb', '#e11d48'];
const FREE_TRACE_KEY = 'lingoflow_free_trace';

function loadFreeTrace(): boolean {
  try {
    const v = localStorage.getItem(FREE_TRACE_KEY);
    return v === null ? true : v === '1';
  } catch {
    return true;
  }
}

function saveFreeTrace(enabled: boolean): void {
  try {
    localStorage.setItem(FREE_TRACE_KEY, enabled ? '1' : '0');
  } catch {
    // ignore storage errors
  }
}

/**
 * Right Side Panel: Free-draw scratchpad canvas with an Interactive Pop-Out
 * Character Card so the active glyph stays crisp & tappable for live tracing
 * even when the background is blurred.
 */
export const FreeCanvasPanel: React.FC<FreeCanvasPanelProps> = ({
  open,
  onCloseMobile,
  course,
  reference,
}) => {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const [size, setSize] = useState<{ w: number; h: number }>({ w: 260, h: 360 });
  const [strokes, setStrokes] = useState<ColoredStroke[]>([]);
  const [inkColor, setInkColor] = useState<string>(INK_COLORS[0]);
  const [showGrid, setShowGrid] = useState<boolean>(true);
  const [gpen, setGpen] = useState<boolean>(loadGpen);
  const [penSize, setPenSize] = useState<number>(loadPenSize);
  const [traceEnabled, setTraceEnabled] = useState<boolean>(loadFreeTrace);
  const [animateStroke, setAnimateStroke] = useState<boolean>(false);
  const [selectedCharIdx, setSelectedCharIdx] = useState<number>(0);

  const drawingRef = useRef<boolean>(false);
  const pointerIdRef = useRef<number | null>(null);
  const activeStrokeRef = useRef<ColoredStroke | null>(null);
  const strokesRef = useRef<ColoredStroke[]>(strokes);
  strokesRef.current = strokes;

  // Split CJK targets into individual tappable characters; keep English words intact
  const refChars = useMemo<string[]>(() => {
    if (!reference?.target) return [];
    if (course.id === 'en') return [reference.target];
    const chars = Array.from(reference.target).filter((c) => c.trim().length > 0);
    return chars.length > 0 ? chars : [reference.target];
  }, [reference?.target, course.id]);

  // Reset selected char when question changes
  useEffect(() => {
    setSelectedCharIdx(0);
  }, [reference?.id]);

  const activeTraceGlyph = refChars[selectedCharIdx] || refChars[0] || '';
  const canAnimateGlyph = activeTraceGlyph.length === 1 && isHanziChar(activeTraceGlyph);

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
  }, [open, reference?.id]);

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

      // Interactive Pop-Out Trace Glyph centered in Free Canvas (hidden when StrokeAnimator overlay is active)
      if (traceEnabled && activeTraceGlyph && !(animateStroke && canAnimateGlyph)) {
        const minSide = Math.min(w, h);
        const len = Math.max(1, Array.from(activeTraceGlyph).length);
        const fontSize = len === 1 ? minSide * 0.68 : len <= 3 ? minSide * 0.36 : minSide * 0.2;
        ctx.save();
        ctx.fillStyle = 'rgba(37, 99, 235, 0.13)';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.font = `700 ${fontSize}px ${course.fontFamily}`;
        ctx.fillText(activeTraceGlyph, w / 2, h / 2 + fontSize * 0.04);
        ctx.restore();
      }

      for (const s of list) renderInkStroke(ctx, s.points, w, h, s.size, s.color, s.gpen);
      if (live) renderInkStroke(ctx, live.points, w, h, live.size, live.color, live.gpen);
    },
    [showGrid, traceEnabled, activeTraceGlyph, animateStroke, canAnimateGlyph, course.fontFamily]
  );

  useEffect(() => {
    drawAll(size.w, size.h, strokes, drawingRef.current ? activeStrokeRef.current : null);
  }, [size, strokes, drawAll]);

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

  const getPt = (e: React.PointerEvent<HTMLCanvasElement>): Point => {
    const rect = e.currentTarget.getBoundingClientRect();
    return {
      x: Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width)),
      y: Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height)),
      t: performance.now(),
      p: e.pointerType === 'pen' ? e.pressure : undefined,
    };
  };

  const onDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    if (pointerIdRef.current !== null) return;
    e.preventDefault();
    window.getSelection()?.removeAllRanges();
    document.body.classList.add('is-drawing');
    e.currentTarget.setPointerCapture(e.pointerId);
    pointerIdRef.current = e.pointerId;
    drawingRef.current = true;
    activeStrokeRef.current = { color: inkColor, gpen, size: penSize, points: [getPt(e)] };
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
    document.body.classList.remove('is-drawing');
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

          {/* Interactive Pop-Out Character Card (stays crisp above blur!) */}
          {reference && refChars.length > 0 && (
            <div className="popout-char-card">
              <div className="popout-chars" role="tablist" aria-label="Pilih huruf">
                {refChars.map((ch, idx) => {
                  const isActive = traceEnabled && idx === selectedCharIdx;
                  return (
                    <button
                      key={`${ch}-${idx}`}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      className={`popout-glyph-btn ${isActive ? 'active' : ''}`}
                      style={{ fontFamily: course.fontFamily }}
                      onClick={() => {
                        playTap();
                        if (selectedCharIdx === idx && traceEnabled) {
                          speakAI(ch, course.langCode, course.ttsCode, false);
                        } else {
                          setSelectedCharIdx(idx);
                          setTraceEnabled(true);
                          speakAI(ch, course.langCode, course.ttsCode, false);
                        }
                      }}
                    >
                      {ch}
                    </button>
                  );
                })}
              </div>

              <div className="popout-meta">
                <div className="popout-text">
                  {reference.reading && <span className="popout-reading">{reference.reading}</span>}
                  <span className="popout-meaning">{reference.meaning}</span>
                </div>
                <button
                  type="button"
                  className="mini-audio-btn"
                  onClick={() =>
                    speakAI(
                      reference.speechText || reference.target,
                      course.langCode,
                      course.ttsCode,
                      false
                    )
                  }
                  aria-label="Putar suara"
                >
                  <SpeakerIcon size={15} />
                </button>
              </div>
            </div>
          )}

          <div
            className="free-canvas-host"
            ref={hostRef}
            onContextMenu={(e) => e.preventDefault()}
            onDragStart={(e) => e.preventDefault()}
          >
            {animateStroke && canAnimateGlyph && (
              <div className="free-canvas-stroke-overlay" aria-hidden="true">
                <StrokeAnimator
                  char={activeTraceGlyph}
                  size={Math.round(Math.min(size.w, size.h) * 0.84)}
                  variant="overlay"
                  onTapReplay={false}
                />
              </div>
            )}
            <canvas
              ref={canvasRef}
              className="writing-canvas"
              style={{ width: size.w, height: size.h }}
              onPointerDown={onDown}
              onPointerMove={onMove}
              onPointerUp={onUp}
              onPointerCancel={onUp}
              onContextMenu={(e) => e.preventDefault()}
              onDragStart={(e) => e.preventDefault()}
            />
          </div>

          <div className="right-panel-foot">
            <PenSizePopover
              penSize={penSize}
              onChangePenSize={(next) => {
                setPenSize(next);
                savePenSize(next);
              }}
              gpen={gpen}
              onToggleGpen={() => {
                setGpen((v) => {
                  const next = !v;
                  saveGpen(next);
                  return next;
                });
              }}
              color={inkColor}
              align="left"
              iconSize={16}
            />
            {canAnimateGlyph && (
              <button
                type="button"
                className={`tool-icon-btn ${animateStroke ? 'active' : ''}`}
                onClick={() => {
                  playTap();
                  setAnimateStroke((v) => !v);
                }}
                aria-label="Animasi urutan goresan"
                aria-pressed={animateStroke}
                title="Urutan goresan"
              >
                <PlayStrokeIcon size={16} />
              </button>
            )}
            <button
              type="button"
              className={`tool-icon-btn ${traceEnabled ? 'active' : ''}`}
              onClick={() => {
                playTap();
                setTraceEnabled((v) => {
                  const next = !v;
                  saveFreeTrace(next);
                  return next;
                });
              }}
              aria-label="Jiplak huruf"
              aria-pressed={traceEnabled}
              title="Jiplak huruf"
            >
              <EyeIcon off={!traceEnabled} size={16} />
            </button>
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
