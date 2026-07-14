/**
 * Canvas drawing utilities.
 */
import { getChapter, SEQUENCE_CONFIG } from '../config/sequence';

/**
 * Draw `source` (HTMLImageElement or ImageBitmap) on the canvas
 * with behaviour equivalent to CSS `background-size: cover`.
 *
 * @returns {boolean} true if the image was drawn, false otherwise.
 */
export function drawImageCover(ctx, source, canvasWidth, canvasHeight) {
  const sourceWidth = source.naturalWidth || source.width;
  const sourceHeight = source.naturalHeight || source.height;

  if (!sourceWidth || !sourceHeight) return false;

  const scale = Math.max(
    canvasWidth / sourceWidth,
    canvasHeight / sourceHeight,
  );

  const drawWidth = sourceWidth * scale;
  const drawHeight = sourceHeight * scale;

  const offsetX = (canvasWidth - drawWidth) / 2;
  const offsetY = (canvasHeight - drawHeight) / 2;

  ctx.drawImage(source, offsetX, offsetY, drawWidth, drawHeight);
  return true;
}

/**
 * Placeholder gradient used when no real frames are available yet.
 */
export const drawPlaceholder = (ctx, width, height, frame) => {
  ctx.clearRect(0, 0, width, height);

  const totalFrames = SEQUENCE_CONFIG.frameCount;
  const progress = (frame - 1) / (totalFrames - 1 || 1); // 0 → 1

  // Interpolate cold-blue → warm-amber
  const r1 = 14,  g1 = 165, b1 = 233; // #0ea5e9
  const r2 = 245, g2 = 158, b2 = 11;  // #f59e0b

  const r = Math.round(r1 + (r2 - r1) * progress);
  const g = Math.round(g1 + (g2 - g1) * progress);
  const b = Math.round(b1 + (b2 - b1) * progress);

  const gradient = ctx.createLinearGradient(0, 0, width, height);
  gradient.addColorStop(0, `rgb(${r}, ${g}, ${b})`);
  gradient.addColorStop(1, '#1a1a1a');

  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, height);

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 48px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  const chapter = getChapter(frame);
  ctx.fillText(`Кадр: ${frame} / ${totalFrames}`, width / 2, height / 2 - 40);

  ctx.font = '24px sans-serif';
  ctx.fillText(`Глава: ${chapter}`, width / 2, height / 2 + 20);
};
