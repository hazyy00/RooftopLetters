import { Animation, easeInQuad, easeOutQuad, easeInOutCubic } from './queue';
import { PAPER_X, PAPER_Y, PAPER_W, PAPER_H } from '../scene/paper';
import { palette } from '../scene/palette';

// Draw a detailed paper airplane pointing right
// nose at front, swept wings, center crease, tail fin
function drawAirplane(ctx: CanvasRenderingContext2D, size: number) {
  const s = size / 20; // normalize to base unit

  // Bottom wing (slightly darker)
  ctx.fillStyle = '#d8d0c0';
  ctx.beginPath();
  ctx.moveTo(20 * s, 0);        // nose
  ctx.lineTo(-14 * s, 8 * s);   // bottom wing tip
  ctx.lineTo(-8 * s, 2 * s);    // wing trailing edge inner
  ctx.lineTo(-16 * s, 3 * s);   // tail tip
  ctx.lineTo(-12 * s, 0);       // tail join
  ctx.closePath();
  ctx.fill();

  // Top wing (main body color)
  ctx.fillStyle = palette.paperFill;
  ctx.beginPath();
  ctx.moveTo(20 * s, 0);        // nose
  ctx.lineTo(-14 * s, -8 * s);  // top wing tip
  ctx.lineTo(-8 * s, -2 * s);   // wing trailing edge inner
  ctx.lineTo(-16 * s, -3 * s);  // tail tip
  ctx.lineTo(-12 * s, 0);       // tail join
  ctx.closePath();
  ctx.fill();

  // Center crease line
  ctx.strokeStyle = '#c0b8a8';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(20 * s, 0);
  ctx.lineTo(-12 * s, 0);
  ctx.stroke();

  // Wing fold lines
  ctx.strokeStyle = 'rgba(160, 150, 135, 0.5)';
  ctx.lineWidth = 0.5;
  // Top fold
  ctx.beginPath();
  ctx.moveTo(14 * s, -1 * s);
  ctx.lineTo(-10 * s, -5 * s);
  ctx.stroke();
  // Bottom fold
  ctx.beginPath();
  ctx.moveTo(14 * s, 1 * s);
  ctx.lineTo(-10 * s, 5 * s);
  ctx.stroke();
}

export function createFoldAnimation(): Animation {
  return {
    duration: 0.6,
    easing: easeInOutCubic,
    onFrame(p, ctx) {
      const cx = PAPER_X + PAPER_W / 2;
      const cy = PAPER_Y + PAPER_H / 2;

      if (p < 0.5) {
        // Rectangle morphing into narrower shape
        const rp = p * 2;
        const w = PAPER_W * (1 - rp * 0.7);
        const h = PAPER_H * (1 - rp * 0.7);
        const x = cx - w / 2;
        const y = cy - h / 2;

        ctx.fillStyle = palette.paperFill;
        ctx.beginPath();
        ctx.moveTo(x, y + h);
        ctx.lineTo(x + w, y + h);
        ctx.lineTo(x + w, y + h * (1 - rp) * 0.5);
        ctx.lineTo(x + w * 0.5, y);
        ctx.lineTo(x, y + h * (1 - rp) * 0.5);
        ctx.closePath();
        ctx.fill();
      } else {
        // Morph into airplane shape
        const rp = (p - 0.5) * 2;
        const size = 16 + rp * 4;
        ctx.save();
        ctx.translate(cx, cy);
        ctx.globalAlpha = 0.5 + rp * 0.5;
        drawAirplane(ctx, size);
        ctx.globalAlpha = 1;
        ctx.restore();
      }
    },
  };
}

export function createFlyAwayAnimation(onDone?: () => void): Animation {
  const startX = PAPER_X + PAPER_W / 2;
  const startY = PAPER_Y + PAPER_H / 2;
  const endX = 520;
  const endY = 40;

  return {
    duration: 0.8,
    easing: easeInQuad,
    onFrame(p, ctx) {
      const x = startX + (endX - startX) * p;
      const y = startY + (endY - startY) * p;
      const scale = 1 - p * 0.4;
      // Tilt upward as it flies away
      const angle = -p * 0.4;

      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(angle);
      ctx.scale(scale, scale);
      drawAirplane(ctx, 20);
      ctx.restore();
    },
    onComplete: onDone,
  };
}

export function createDriftInAnimation(
  onLand: () => void,
  onMiss: () => void
): Animation {
  const miss = Math.random() < 0.3;
  const targetX = PAPER_X + PAPER_W / 2;
  const targetY = PAPER_Y + PAPER_H / 2;

  // Enter from random edge
  const side = Math.floor(Math.random() * 3); // 0=left, 1=right, 2=top
  let startX: number, startY: number;
  let flipX = 1; // 1 = facing right, -1 = facing left
  if (side === 0) {
    startX = -40;
    startY = 60 + Math.random() * 80;
    flipX = 1; // coming from left, face right
  } else if (side === 1) {
    startX = 520;
    startY = 60 + Math.random() * 80;
    flipX = -1; // coming from right, face left
  } else {
    startX = 100 + Math.random() * 280;
    startY = -40;
    flipX = startX > targetX ? -1 : 1;
  }

  const missEndX = miss ? targetX + (targetX - startX) * 0.5 : targetX;
  const missEndY = miss ? targetY + 100 : targetY;

  return {
    duration: 3,
    easing: easeOutQuad,
    onFrame(p, ctx) {
      const destX = miss ? missEndX : targetX;
      const destY = miss ? missEndY : targetY;
      const x = startX + (destX - startX) * p;
      const baseY = startY + (destY - startY) * p;
      const bob = Math.sin(p * Math.PI * 3) * 8 * (1 - p);
      const y = baseY + bob;
      // Gentle banking
      const bank = Math.sin(p * Math.PI * 2) * 0.15 * (1 - p);

      ctx.save();
      ctx.translate(x, y);
      ctx.scale(flipX, 1);
      ctx.rotate(bank);
      drawAirplane(ctx, 20);
      ctx.restore();
    },
    onComplete: miss ? onMiss : onLand,
  };
}

export function createUnfoldAnimation(): Animation {
  return {
    duration: 0.6,
    easing: easeInOutCubic,
    onFrame(p, ctx) {
      const cx = PAPER_X + PAPER_W / 2;
      const cy = PAPER_Y + PAPER_H / 2;

      if (p < 0.5) {
        // Airplane shrinking/morphing
        const rp = 1 - p * 2;
        ctx.save();
        ctx.translate(cx, cy);
        ctx.globalAlpha = 0.5 + rp * 0.5;
        drawAirplane(ctx, 16 + rp * 4);
        ctx.globalAlpha = 1;
        ctx.restore();
      } else {
        // Expand into rectangle
        const rp = (p - 0.5) * 2;
        const w = PAPER_W * 0.3 + PAPER_W * 0.7 * rp;
        const h = PAPER_H * 0.3 + PAPER_H * 0.7 * rp;
        const x = cx - w / 2;
        const y = cy - h / 2;

        ctx.fillStyle = palette.paperFill;
        ctx.fillRect(x, y, w, h);

        // Ruled lines fade in
        if (rp > 0.4) {
          const lineAlpha = (rp - 0.4) / 0.6;
          ctx.globalAlpha = lineAlpha;
          ctx.fillStyle = palette.paperLine;
          for (let ly = y + 12; ly < y + h; ly += 12) {
            ctx.fillRect(x, ly, w, 1);
          }
          ctx.fillStyle = palette.paperMargin;
          ctx.fillRect(x + 15, y, 1, h);
          ctx.globalAlpha = 1;
        }
      }
    },
  };
}
