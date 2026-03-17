import { registerLayer, getTime } from './renderer';
import { palette } from './palette';

export const PAPER_X = 160;
export const PAPER_Y = 175;
export const PAPER_W = 160;
export const PAPER_H = 80;

let visible = false;
let opacity = 0;
let fadeStart = 0;

export function showPaper() {
  visible = true;
  fadeStart = getTime();
}

export function hidePaper() {
  visible = false;
  opacity = 0;
}

export function isPaperVisible() {
  return visible && opacity > 0.5;
}

export function hitTest(nx: number, ny: number): boolean {
  if (!visible || opacity < 0.5) return false;
  return (
    nx >= PAPER_X &&
    nx <= PAPER_X + PAPER_W &&
    ny >= PAPER_Y &&
    ny <= PAPER_Y + PAPER_H
  );
}

export function initPaper() {
  registerLayer(4, (ctx, time) => {
    if (!visible) return;

    // Fade in over 800ms
    const elapsed = time - fadeStart;
    opacity = Math.min(1, elapsed / 0.8);
    if (opacity <= 0) return;

    ctx.globalAlpha = opacity;

    // Shadow
    ctx.fillStyle = palette.paperShadow;
    ctx.fillRect(PAPER_X + 3, PAPER_Y + 3, PAPER_W, PAPER_H);

    // Paper body
    ctx.fillStyle = palette.paperFill;
    ctx.fillRect(PAPER_X, PAPER_Y, PAPER_W, PAPER_H);

    // Ruled lines
    ctx.fillStyle = palette.paperLine;
    for (let y = PAPER_Y + 12; y < PAPER_Y + PAPER_H; y += 12) {
      ctx.fillRect(PAPER_X, y, PAPER_W, 1);
    }

    // Red margin line
    ctx.fillStyle = palette.paperMargin;
    ctx.fillRect(PAPER_X + 15, PAPER_Y, 1, PAPER_H);

    ctx.globalAlpha = 1;
  });
}
