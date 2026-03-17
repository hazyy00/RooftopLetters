const NATIVE_W = 480;
const NATIVE_H = 270;

let canvas: HTMLCanvasElement;

export function initOverlay() {
  canvas = document.getElementById('scene') as HTMLCanvasElement;
}

export function getScaleFactor(): number {
  const rect = canvas.getBoundingClientRect();
  return rect.width / NATIVE_W;
}

export function mapToViewport(
  nativeX: number,
  nativeY: number,
  nativeW: number,
  nativeH: number
): { left: number; top: number; width: number; height: number } {
  const rect = canvas.getBoundingClientRect();
  const scale = rect.width / NATIVE_W;

  return {
    left: rect.left + nativeX * scale,
    top: rect.top + nativeY * scale,
    width: nativeW * scale,
    height: nativeH * scale,
  };
}

export function clientToNative(clientX: number, clientY: number): { x: number; y: number } {
  const rect = canvas.getBoundingClientRect();
  const scale = rect.width / NATIVE_W;
  return {
    x: (clientX - rect.left) / scale,
    y: (clientY - rect.top) / scale,
  };
}
