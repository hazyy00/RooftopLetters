import { registerLayer } from './renderer';
import { palette } from './palette';

// 0=transparent, 1=hair, 2=skin, 3=shirt, 4=pants, 5=shoe, 6=cap highlight, 7=eye, 8=shirt shadow
// 9=cigarette, 10=ember, 11=cap, 12=brim
const PIXELS = [
  [0, 0, 11, 11, 11, 11, 0, 0, 0, 0, 0],
  [0, 11, 6, 11, 11, 11, 11, 0, 0, 0, 0],
  [0, 11, 11, 11, 11, 11, 12, 12, 12, 0, 0],
  [0, 0, 2, 2, 2, 2, 0, 0, 0, 0, 0],
  [0, 0, 2, 7, 2, 7, 0, 0, 0, 0, 0],
  [0, 0, 2, 2, 2, 2, 9, 9, 10, 0, 0],
  [0, 0, 0, 2, 2, 0, 0, 0, 0, 0, 0],
  [0, 0, 3, 3, 3, 3, 0, 0, 0, 0, 0],
  [0, 3, 3, 3, 3, 3, 3, 0, 0, 0, 0],
  [2, 3, 3, 3, 3, 3, 3, 2, 0, 0, 0],
  [0, 2, 3, 3, 3, 3, 2, 0, 0, 0, 0],
  [0, 0, 3, 3, 3, 3, 0, 0, 0, 0, 0],
  [0, 0, 4, 4, 4, 4, 0, 0, 0, 0, 0],
  [0, 0, 4, 4, 4, 4, 0, 0, 0, 0, 0],
  [0, 0, 4, 0, 0, 4, 0, 0, 0, 0, 0],
  [0, 0, 4, 0, 0, 4, 0, 0, 0, 0, 0],
  [0, 5, 5, 0, 0, 5, 5, 0, 0, 0, 0],
];

const SCALE = 3;
const PX = 115;
const PY = 156;

const colorMap: Record<number, string> = {
  1: palette.hair,
  2: palette.skin,
  3: palette.shirt,
  4: palette.pants,
  5: '#2a2030',
  6: '#2a2a2a',   // cap highlight
  7: '#1a1520',
  8: '#786890',
  9: '#e8e0d0',
  10: '#ff6030',
  11: '#1a1a1a',  // cap body
  12: '#151515',  // brim
};

// Smoke particles
interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
}

const particles: Particle[] = [];
let spawnTimer = 0;

function spawnSmoke() {
  particles.push({
    x: PX + 8 * SCALE,
    y: PY + 5 * SCALE - 1,
    vx: 3 + Math.random() * 5,
    vy: -4 - Math.random() * 6,
    life: 0,
    maxLife: 1.5 + Math.random() * 1.5,
    size: 1 + Math.random(),
  });
}

export function initPerson() {
  registerLayer(3, (ctx, _time, dt) => {
    // Draw person
    for (let row = 0; row < PIXELS.length; row++) {
      for (let col = 0; col < PIXELS[row].length; col++) {
        const c = PIXELS[row][col];
        if (c === 0) continue;
        ctx.fillStyle = colorMap[c];
        ctx.fillRect(PX + col * SCALE, PY + row * SCALE, SCALE, SCALE);
      }
    }

    // Smoke particles
    spawnTimer -= dt;
    if (spawnTimer <= 0) {
      spawnSmoke();
      spawnTimer = 0.3 + Math.random() * 0.4;
    }

    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.life += dt;
      if (p.life >= p.maxLife) {
        particles.splice(i, 1);
        continue;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy -= 2 * dt; // drift upward more over time

      const t = p.life / p.maxLife;
      const alpha = t < 0.2 ? t / 0.2 : 1 - (t - 0.2) / 0.8;
      const size = p.size + t * 2;

      ctx.globalAlpha = alpha * 0.35;
      ctx.fillStyle = '#c0b8b0';
      ctx.fillRect(Math.floor(p.x), Math.floor(p.y), Math.ceil(size), Math.ceil(size));
    }
    ctx.globalAlpha = 1;
  });
}
