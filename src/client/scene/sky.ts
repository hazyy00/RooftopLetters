import { registerLayer } from './renderer';
import { palette } from './palette';

interface Star {
  x: number;
  y: number;
  size: number;
  speed: number;
  phase: number;
}

const stars: Star[] = [];

export function initSky() {
  for (let i = 0; i < 80; i++) {
    stars.push({
      x: Math.random() * 480,
      y: Math.random() * 150,
      size: Math.random() < 0.7 ? 1 : 2,
      speed: 0.5 + Math.random() * 2,
      phase: Math.random() * Math.PI * 2,
    });
  }

  registerLayer(0, (ctx, time) => {
    const grad = ctx.createLinearGradient(0, 0, 0, 270);
    grad.addColorStop(0, palette.skyTop);
    grad.addColorStop(1, palette.skyBottom);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 480, 270);

    for (const s of stars) {
      const alpha = 0.3 + 0.7 * (0.5 + 0.5 * Math.sin(time * s.speed + s.phase));
      ctx.globalAlpha = alpha;
      ctx.fillStyle = palette.starColor;
      ctx.fillRect(Math.floor(s.x), Math.floor(s.y), s.size, s.size);
    }
    ctx.globalAlpha = 1;
  });
}
