const NATIVE_W = 480;
const NATIVE_H = 270;

type DrawFn = (ctx: CanvasRenderingContext2D, time: number, dt: number) => void;

const layers: { z: number; draw: DrawFn }[] = [];
let canvas: HTMLCanvasElement;
let ctx: CanvasRenderingContext2D;
let startTime = 0;
let lastTime = 0;

export function registerLayer(z: number, draw: DrawFn) {
  layers.push({ z, draw });
  layers.sort((a, b) => a.z - b.z);
}

export function getCanvasBounds() {
  const rect = canvas.getBoundingClientRect();
  return rect;
}

export function getTime() {
  return (performance.now() - startTime) / 1000;
}

export function getCtx() {
  return ctx;
}

export function getNativeSize() {
  return { w: NATIVE_W, h: NATIVE_H };
}

function resize() {
  const parent = canvas.parentElement!;
  const pw = parent.clientWidth;
  const ph = parent.clientHeight;
  const scale = Math.min(pw / NATIVE_W, ph / NATIVE_H);
  canvas.style.width = `${NATIVE_W * scale}px`;
  canvas.style.height = `${NATIVE_H * scale}px`;
}

function loop(now: number) {
  const time = (now - startTime) / 1000;
  const dt = Math.min((now - lastTime) / 1000, 0.05);
  lastTime = now;

  ctx.clearRect(0, 0, NATIVE_W, NATIVE_H);
  for (const layer of layers) {
    layer.draw(ctx, time, dt);
  }

  requestAnimationFrame(loop);
}

export function initRenderer() {
  canvas = document.getElementById('scene') as HTMLCanvasElement;
  ctx = canvas.getContext('2d')!;
  canvas.width = NATIVE_W;
  canvas.height = NATIVE_H;
  ctx.imageSmoothingEnabled = false;

  resize();
  window.addEventListener('resize', resize);

  startTime = performance.now();
  lastTime = startTime;
  requestAnimationFrame(loop);
}
