import React, { useEffect, useRef, useState } from 'react';
import { GPenIcon } from './Icons';
import { playTap } from '../utils/sfx';

export const GPEN_KEY = 'lingoflow_gpen';
export const PEN_SIZE_KEY = 'lingoflow_pen_size';
export const MIN_PEN_SIZE = 1;
export const MAX_PEN_SIZE = 20;
export const DEFAULT_PEN_SIZE = 5;

export function loadGpen(): boolean {
  try {
    const v = localStorage.getItem(GPEN_KEY);
    return v === null ? true : v === '1';
  } catch {
    return true;
  }
}

export function saveGpen(enabled: boolean): void {
  try {
    localStorage.setItem(GPEN_KEY, enabled ? '1' : '0');
  } catch {
    // ignore storage errors
  }
}

export function loadPenSize(): number {
  try {
    const raw = localStorage.getItem(PEN_SIZE_KEY);
    if (!raw) return DEFAULT_PEN_SIZE;
    const parsed = Math.round(Number(raw));
    if (!Number.isFinite(parsed)) return DEFAULT_PEN_SIZE;
    return Math.max(MIN_PEN_SIZE, Math.min(MAX_PEN_SIZE, parsed));
  } catch {
    return DEFAULT_PEN_SIZE;
  }
}

export function savePenSize(size: number): void {
  try {
    const clamped = Math.max(MIN_PEN_SIZE, Math.min(MAX_PEN_SIZE, Math.round(size)));
    localStorage.setItem(PEN_SIZE_KEY, String(clamped));
  } catch {
    // ignore storage errors
  }
}

interface PenSizePopoverProps {
  penSize: number;
  onChangePenSize: (size: number) => void;
  gpen: boolean;
  onToggleGpen: () => void;
  color?: string;
  align?: 'left' | 'center';
  iconSize?: number;
}

/**
 * Dropup popover attached to the pen toolbar button.
 * Opens upwards so it stays visible above bottom canvas toolbars.
 */
export const PenSizePopover: React.FC<PenSizePopoverProps> = ({
  penSize,
  onChangePenSize,
  gpen,
  onToggleGpen,
  color = '#0f172a',
  align = 'left',
  iconSize = 16,
}) => {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;

    const handlePointerDown = (e: PointerEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
      }
    };

    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  const pct = ((penSize - MIN_PEN_SIZE) / (MAX_PEN_SIZE - MIN_PEN_SIZE)) * 100;
  const previewDotSize = Math.max(2, Math.min(20, penSize));

  const setClamped = (next: number) => {
    const clamped = Math.max(MIN_PEN_SIZE, Math.min(MAX_PEN_SIZE, Math.round(next)));
    if (clamped !== penSize) {
      onChangePenSize(clamped);
    }
  };

  return (
    <div className="pen-popover-wrap" ref={wrapRef}>
      <button
        type="button"
        className={`tool-icon-btn pen-trigger-btn ${gpen || open ? 'active' : ''} ${open ? 'is-open' : ''}`}
        onClick={() => {
          playTap();
          setOpen((v) => !v);
        }}
        aria-label={`Pengaturan pen (${penSize}px)`}
        aria-expanded={open}
        aria-haspopup="dialog"
        title={`Pen ${penSize}px`}
      >
        <GPenIcon size={iconSize} />
        <span className="pen-size-badge" aria-hidden="true">
          {penSize}
        </span>
      </button>

      {open && (
        <div
          className={`pen-dropup align-${align}`}
          role="dialog"
          aria-label="Pengaturan ukuran pen"
        >
          <div className="pen-dropup-head">
            <div className="pen-preview-box" aria-hidden="true">
              <span
                className="pen-preview-dot"
                style={{
                  width: previewDotSize,
                  height: previewDotSize,
                  background: color,
                }}
              />
            </div>
            <div className="pen-dropup-meta">
              <span className="pen-dropup-title">Ukuran Pen</span>
              <span className="pen-dropup-value">{penSize}px</span>
            </div>
          </div>

          <div className="pen-slider-row">
            <button
              type="button"
              className="pen-step-btn"
              onClick={() => {
                playTap();
                setClamped(penSize - 1);
              }}
              disabled={penSize <= MIN_PEN_SIZE}
              aria-label="Kurangi 1px"
            >
              −
            </button>

            <input
              type="range"
              className="pen-size-slider"
              min={MIN_PEN_SIZE}
              max={MAX_PEN_SIZE}
              step={1}
              value={penSize}
              onChange={(e) => setClamped(Number(e.target.value))}
              aria-label="Ukuran pen dalam piksel"
              style={{
                background: `linear-gradient(to right, var(--blue) 0%, var(--blue) ${pct}%, #e2e8f0 ${pct}%, #e2e8f0 100%)`,
              }}
            />

            <button
              type="button"
              className="pen-step-btn"
              onClick={() => {
                playTap();
                setClamped(penSize + 1);
              }}
              disabled={penSize >= MAX_PEN_SIZE}
              aria-label="Tambah 1px"
            >
              +
            </button>
          </div>

          <div className="pen-dropup-divider" />

          <button
            type="button"
            className={`pen-mode-toggle ${gpen ? 'active' : ''}`}
            onClick={() => {
              playTap();
              onToggleGpen();
            }}
            aria-pressed={gpen}
          >
            <span className="pen-mode-info">
              <GPenIcon size={15} />
              <span>G-Pen Kaligrafi</span>
            </span>
            <span className={`pen-switch ${gpen ? 'on' : ''}`} aria-hidden="true">
              <span className="pen-switch-thumb" />
            </span>
          </button>
        </div>
      )}
    </div>
  );
};
