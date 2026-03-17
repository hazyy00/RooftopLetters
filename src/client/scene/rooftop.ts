import { registerLayer } from './renderer';
import { palette } from './palette';

export function initRooftop() {
  registerLayer(2, (ctx, time) => {
    // Floor
    ctx.fillStyle = palette.roofFloor;
    ctx.fillRect(0, 150, 480, 120);

    // Tile grid
    ctx.strokeStyle = palette.roofTile;
    ctx.lineWidth = 1;
    for (let x = 0; x <= 480; x += 16) {
      ctx.beginPath();
      ctx.moveTo(x + 0.5, 150);
      ctx.lineTo(x + 0.5, 270);
      ctx.stroke();
    }
    for (let y = 150; y <= 270; y += 16) {
      ctx.beginPath();
      ctx.moveTo(0, y + 0.5);
      ctx.lineTo(480, y + 0.5);
      ctx.stroke();
    }

    // Dark edges
    ctx.fillStyle = palette.roofEdge;
    ctx.fillRect(0, 150, 4, 120);
    ctx.fillRect(476, 150, 4, 120);
    ctx.fillRect(0, 266, 480, 4);

    // Railing
    ctx.fillStyle = palette.railing;
    // Horizontal bar
    ctx.fillRect(0, 130, 480, 2);
    // Posts
    for (let x = 0; x < 480; x += 40) {
      ctx.fillRect(x, 130, 2, 20);
    }

    // Antenna
    ctx.fillStyle = palette.antenna;
    ctx.fillRect(27, 100, 2, 50);
    // Cross bars
    ctx.fillRect(22, 110, 12, 1);
    ctx.fillRect(24, 120, 8, 1);

    // Blinking red light
    const blink = Math.sin(time * 3) > 0;
    if (blink) {
      // Glow
      ctx.beginPath();
      ctx.arc(28, 99, 6, 0, Math.PI * 2);
      ctx.fillStyle = palette.antennaGlow;
      ctx.fill();

      // Light
      ctx.fillStyle = palette.antennaLight;
      ctx.fillRect(27, 98, 2, 2);
    }
  });
}
