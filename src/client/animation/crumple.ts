import { Animation, easeInQuad, easeOutQuad } from './queue';
import { PAPER_X, PAPER_Y, PAPER_W, PAPER_H } from '../scene/paper';
import { palette } from '../scene/palette';

export function createCrumpleAnimation(): Animation {
  const cx = PAPER_X + PAPER_W / 2;
  const cy = PAPER_Y + PAPER_H / 2;

  return {
    duration: 0.4,
    easing: easeInQuad,
    onFrame(p, ctx) {
      const w = PAPER_W * (1 - p) + 10 * p;
      const h = PAPER_H * (1 - p) + 10 * p;

      ctx.fillStyle = palette.paperFill;
      ctx.beginPath();
      ctx.ellipse(cx, cy, w / 2, h / 2, 0, 0, Math.PI * 2);
      ctx.fill();

      // Crease lines
      if (p > 0.3) {
        ctx.strokeStyle = palette.paperLine;
        ctx.lineWidth = 1;
        const cp = (p - 0.3) / 0.7;
        for (let i = 0; i < 3; i++) {
          const angle = (i / 3) * Math.PI + cp * 0.5;
          const r = w / 2 * 0.8;
          ctx.beginPath();
          ctx.moveTo(cx - Math.cos(angle) * r, cy - Math.sin(angle) * r);
          ctx.lineTo(cx + Math.cos(angle) * r, cy + Math.sin(angle) * r);
          ctx.stroke();
        }
      }
    },
  };
}

export function createTossAnimation(onDone?: () => void): Animation {
  const startX = PAPER_X + PAPER_W / 2;
  const startY = PAPER_Y + PAPER_H / 2;
  const vx = 80;
  const vy = -120;
  const gravity = 300;

  return {
    duration: 1,
    easing: easeOutQuad,
    onFrame(p, ctx) {
      const t = p * 1; // duration in seconds
      const x = startX + vx * t;
      const y = startY + vy * t + 0.5 * gravity * t * t;
      const rotation = p * Math.PI * 3;
      const size = 5;

      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rotation);
      ctx.fillStyle = palette.paperFill;
      ctx.beginPath();
      ctx.ellipse(0, 0, size, size * 0.8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    },
    onComplete: onDone,
  };
}
