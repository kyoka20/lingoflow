import { Stroke } from '../types';

export interface EvaluationResult {
  score: number; // 0..100
  passed: boolean;
}

const GRID = 128;

/**
 * Evaluates user hand-drawn normalized strokes against a target glyph/word
 * using dilated offscreen bitmap IoU / F1 matching so natural handwriting
 * variations are judged fairly while random scribbles score low.
 */
export function evaluateWriting(
  strokes: Stroke[],
  target: string,
  fontFamily: string
): EvaluationResult {
  if (!strokes.length || strokes.every((s) => s.length === 0)) {
    return { score: 0, passed: false };
  }

  // Count total path length to avoid single-dot cheating
  let totalLen = 0;
  for (const s of strokes) {
    for (let i = 1; i < s.length; i++) {
      const dx = s[i].x - s[i - 1].x;
      const dy = s[i].y - s[i - 1].y;
      totalLen += Math.hypot(dx, dy);
    }
  }
  if (totalLen < 0.08) {
    return { score: 10, passed: false };
  }

  const targetCanvas = document.createElement('canvas');
  targetCanvas.width = GRID;
  targetCanvas.height = GRID;
  const tCtx = targetCanvas.getContext('2d');

  const userCanvas = document.createElement('canvas');
  userCanvas.width = GRID;
  userCanvas.height = GRID;
  const uCtx = userCanvas.getContext('2d');

  if (!tCtx || !uCtx) return { score: 85, passed: true };

  // Compute font size matching the ghost overlay proportions
  const charCount = Math.max(1, Array.from(target).length);
  const fontSize = charCount === 1 ? GRID * 0.72 : charCount === 2 ? GRID * 0.48 : GRID * 0.34;

  // Render target glyph (core mask)
  tCtx.clearRect(0, 0, GRID, GRID);
  tCtx.fillStyle = '#000';
  tCtx.textAlign = 'center';
  tCtx.textBaseline = 'middle';
  tCtx.font = `700 ${fontSize}px ${fontFamily}`;
  tCtx.fillText(target, GRID / 2, GRID / 2 + fontSize * 0.04);

  // Also render a slightly dilated tolerance halo for fair handwriting match
  const tolCanvas = document.createElement('canvas');
  tolCanvas.width = GRID;
  tolCanvas.height = GRID;
  const tolCtx = tolCanvas.getContext('2d')!;
  tolCtx.strokeStyle = '#000';
  tolCtx.fillStyle = '#000';
  tolCtx.lineJoin = 'round';
  tolCtx.lineWidth = Math.max(12, GRID * 0.125);
  tolCtx.textAlign = 'center';
  tolCtx.textBaseline = 'middle';
  tolCtx.font = `700 ${fontSize}px ${fontFamily}`;
  tolCtx.strokeText(target, GRID / 2, GRID / 2 + fontSize * 0.04);
  tolCtx.fillText(target, GRID / 2, GRID / 2 + fontSize * 0.04);

  // Render user strokes with generous stroke width for recall coverage
  uCtx.clearRect(0, 0, GRID, GRID);
  uCtx.strokeStyle = '#000';
  uCtx.lineCap = 'round';
  uCtx.lineJoin = 'round';
  uCtx.lineWidth = Math.max(11, GRID * 0.11);

  for (const stroke of strokes) {
    if (stroke.length === 1) {
      uCtx.beginPath();
      uCtx.arc(stroke[0].x * GRID, stroke[0].y * GRID, uCtx.lineWidth / 2, 0, Math.PI * 2);
      uCtx.fill();
      continue;
    }
    uCtx.beginPath();
    uCtx.moveTo(stroke[0].x * GRID, stroke[0].y * GRID);
    for (let i = 1; i < stroke.length; i++) {
      uCtx.lineTo(stroke[i].x * GRID, stroke[i].y * GRID);
    }
    uCtx.stroke();
  }

  const tData = tCtx.getImageData(0, 0, GRID, GRID).data;
  const tolData = tolCtx.getImageData(0, 0, GRID, GRID).data;
  const uData = uCtx.getImageData(0, 0, GRID, GRID).data;

  let targetPixels = 0;
  let coveredTarget = 0;
  let userPixels = 0;
  let validUserPixels = 0;

  for (let i = 3; i < tData.length; i += 4) {
    const isT = tData[i] > 40;
    const isTol = tolData[i] > 40;
    const isU = uData[i] > 40;

    if (isT) {
      targetPixels++;
      if (isU) coveredTarget++;
    }
    if (isU) {
      userPixels++;
      if (isTol) validUserPixels++;
    }
  }

  if (targetPixels === 0 || userPixels === 0) {
    return { score: 0, passed: false };
  }

  const recall = coveredTarget / targetPixels; // how much of glyph user drew
  const precision = validUserPixels / userPixels; // how much of user ink stayed near glyph

  // Weighted harmonic-like score calibrated for encouraging yet honest feedback
  const raw = recall * 0.62 + precision * 0.38;
  // Gentle boost curve for human handwriting
  const calibrated = Math.min(100, Math.round(Math.pow(raw, 0.82) * 105));

  return {
    score: calibrated,
    passed: calibrated >= 62 && recall >= 0.45 && precision >= 0.45,
  };
}
