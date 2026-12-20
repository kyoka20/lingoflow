import { Point } from '../types';

/**
 * Renders a stroke onto a 2D canvas context.
 * - Normal mode: crisp uniform quadratic Bezier stroke.
 * - G-Pen mode: smooth variable-width calligraphy nib with hardware stylus pressure
 *   OR automatic velocity-based pressure + tapered entry/exit tips for mouse & finger.
 */
export function renderInkStroke(
  ctx: CanvasRenderingContext2D,
  points: Point[],
  width: number,
  height: number,
  baseWidth: number,
  color: string,
  gpen: boolean
) {
  if (!points.length) return;

  ctx.save();
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  if (points.length === 1) {
    ctx.beginPath();
    ctx.arc(points[0].x * width, points[0].y * height, baseWidth * 0.52, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return;
  }

  if (!gpen) {
    ctx.lineWidth = baseWidth;
    ctx.beginPath();
    ctx.moveTo(points[0].x * width, points[0].y * height);
    for (let i = 1; i < points.length - 1; i++) {
      const p0 = points[i];
      const p1 = points[i + 1];
      ctx.quadraticCurveTo(
        p0.x * width,
        p0.y * height,
        ((p0.x + p1.x) * 0.5) * width,
        ((p0.y + p1.y) * 0.5) * height
      );
    }
    const last = points[points.length - 1];
    ctx.lineTo(last.x * width, last.y * height);
    ctx.stroke();
    ctx.restore();
    return;
  }

  // G-Pen Variable-Width Renderer (Auto-Pressure + Taper)
  const minW = Math.max(1.2, baseWidth * 0.24);
  const maxW = baseWidth * 1.48;
  const totalPts = points.length;
  let smoothedW = baseWidth * 0.85;

  for (let i = 1; i < totalPts; i++) {
    const prev = points[i - 1];
    const curr = points[i];

    const x0 = prev.x * width;
    const y0 = prev.y * height;
    const x1 = curr.x * width;
    const y1 = curr.y * height;

    const dist = Math.hypot(x1 - x0, y1 - y0);
    const dt = Math.max(4, curr.t - prev.t);
    const velocity = dist / dt; // px per ms

    let targetW: number;
    if (typeof curr.p === 'number' && curr.p > 0 && curr.p !== 0.5) {
      // Native stylus pressure
      targetW = minW + (maxW - minW) * Math.pow(curr.p, 0.85);
    } else {
      // Auto pressure from speed: slower = heavier nib press, faster = sharp tapered flick
      const speedFactor = Math.max(0, Math.min(1, 1 - velocity / 1.45));
      targetW = minW + (maxW - minW) * Math.pow(speedFactor, 1.15);
    }

    // Natural nib entry & exit taper
    const progress = i / Math.max(1, totalPts - 1);
    if (i <= 2 && totalPts > 4) {
      targetW *= 0.65 + (i / 3) * 0.35;
    } else if (progress > 0.82 && totalPts > 5) {
      const tail = (1 - progress) / 0.18; // 1 -> 0
      targetW = minW + (targetW - minW) * Math.max(0.15, tail);
    }

    // Smooth width transitions to avoid blobs
    const nextW = smoothedW * 0.62 + targetW * 0.38;

    // Subdivide long segments for buttery-smooth width gradient
    const steps = Math.max(1, Math.ceil(dist / 3));
    for (let s = 0; s < steps; s++) {
      const t0 = s / steps;
      const t1 = (s + 1) / steps;
      const sx0 = x0 + (x1 - x0) * t0;
      const sy0 = y0 + (y1 - y0) * t0;
      const sx1 = x0 + (x1 - x0) * t1;
      const sy1 = y0 + (y1 - y0) * t1;
      const w = smoothedW + (nextW - smoothedW) * ((t0 + t1) * 0.5);

      ctx.beginPath();
      ctx.lineWidth = w;
      ctx.moveTo(sx0, sy0);
      ctx.lineTo(sx1, sy1);
      ctx.stroke();
    }

    smoothedW = nextW;
  }

  ctx.restore();
}
