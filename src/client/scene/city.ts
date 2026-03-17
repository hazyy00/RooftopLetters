import { registerLayer } from './renderer';
import { palette } from './palette';

interface Window {
  x: number;
  y: number;
  lit: boolean;
  nextFlicker: number;
}

interface Building {
  x: number;
  w: number;
  h: number;
  color: string;
  windows: Window[];
}

const buildings: Building[] = [];
const buildingColors = [palette.buildingDark, palette.buildingMid, palette.buildingLight];

function randomFlicker() {
  return 2 + Math.random() * 6;
}

export function initCity() {
  let x = -5;
  while (x < 490) {
    const w = 20 + Math.floor(Math.random() * 21);
    const h = 40 + Math.floor(Math.random() * 71);
    const color = buildingColors[Math.floor(Math.random() * buildingColors.length)];
    const wins: Window[] = [];

    const padX = 4;
    const padY = 4;
    for (let wy = 150 - h + padY; wy < 150 - padY; wy += 7) {
      for (let wx = x + padX; wx < x + w - padX; wx += 7) {
        wins.push({
          x: wx,
          y: wy,
          lit: Math.random() < 0.4,
          nextFlicker: randomFlicker(),
        });
      }
    }

    buildings.push({ x, w, h, color, windows: wins });
    x += w + Math.floor(Math.random() * 4);
  }

  registerLayer(1, (ctx, time, dt) => {
    for (const b of buildings) {
      ctx.fillStyle = b.color;
      ctx.fillRect(b.x, 150 - b.h, b.w, b.h);

      for (const win of b.windows) {
        win.nextFlicker -= dt;
        if (win.nextFlicker <= 0) {
          win.lit = !win.lit;
          win.nextFlicker = randomFlicker();
        }
        ctx.fillStyle = win.lit ? palette.windowLit : palette.windowDark;
        ctx.fillRect(win.x, win.y, 3, 3);
      }
    }
  });
}
