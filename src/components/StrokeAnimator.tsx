import React, { useEffect, useRef } from 'react';
import HanziWriter from 'hanzi-writer';

export function isHanziChar(ch: string): boolean {
  return /[\u4e00-\u9fff]/.test(ch);
}

interface StrokeAnimatorProps {
  char: string;
  size: number;
  /** 'card' = crisp vivid strokes on study card; 'overlay' = translucent trace overlay on Free Canvas */
  variant?: 'card' | 'overlay';
  onTapReplay?: boolean;
}

/**
 * Renders official step-by-step Hanzi stroke order animation using MakeMeAHanzi data.
 * Highlights radicals in emerald and strokes in blue so learners internalize exact stroke direction.
 */
export const StrokeAnimator: React.FC<StrokeAnimatorProps> = ({
  char,
  size,
  variant = 'card',
  onTapReplay = true,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const writerRef = useRef<HanziWriter | null>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    el.innerHTML = '';
    writerRef.current = null;

    if (!char || !isHanziChar(char)) return;

    let cancelled = false;
    try {
      const writer = HanziWriter.create(el, char, {
        width: size,
        height: size,
        padding: Math.round(size * 0.08),
        showOutline: true,
        showCharacter: false,
        outlineColor: variant === 'overlay' ? 'rgba(148, 163, 184, 0.28)' : '#e2e8f0',
        strokeColor: variant === 'overlay' ? 'rgba(37, 99, 235, 0.42)' : '#2563eb',
        radicalColor: variant === 'overlay' ? 'rgba(16, 185, 129, 0.45)' : '#10b981',
        strokeAnimationSpeed: 1.05,
        delayBetweenStrokes: 420,
        delayBetweenLoops: 1200,
      });
      writerRef.current = writer;

      if (!cancelled) {
        writer.loopCharacterAnimation();
      }
    } catch {
      // fallback silently if character not in dataset
    }

    return () => {
      cancelled = true;
      writerRef.current = null;
      if (el) el.innerHTML = '';
    };
  }, [char, size, variant]);

  const handleReplay = () => {
    if (!onTapReplay || !writerRef.current) return;
    writerRef.current.loopCharacterAnimation();
  };

  return (
    <div
      ref={containerRef}
      className={`stroke-animator ${variant === 'overlay' ? 'is-overlay' : 'is-card'}`}
      style={{ width: size, height: size }}
      onClick={onTapReplay ? handleReplay : undefined}
      title={onTapReplay ? 'Ulang animasi goresan' : undefined}
    />
  );
};
