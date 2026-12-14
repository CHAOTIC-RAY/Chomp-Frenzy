import Phaser from 'phaser';

const portraitPatterns = [
  [0.24, 0.72, 0.28, 0.74, 0.26, 0.72, 0.50], // S-wave left-start
  [0.74, 0.28, 0.72, 0.26, 0.74, 0.30, 0.50], // S-wave right-start
  [0.26, 0.52, 0.76, 0.62, 0.34, 0.24, 0.54], // Sweeping C-arc
  [0.72, 0.48, 0.24, 0.38, 0.66, 0.76, 0.46], // Reverse C-arc
  [0.22, 0.46, 0.74, 0.50, 0.26, 0.54, 0.76], // Ascending cascade
  [0.76, 0.52, 0.24, 0.50, 0.74, 0.46, 0.24], // Descending cascade
];

export function mapNodePosition(i: number, count: number, mapId: number, mapX: number, mapY: number,
  width: number, mapTop: number, mapBottom: number, nodeScale: number, isPortrait: boolean) {
  const usableH = Math.max(110, mapBottom - mapTop);
  const pattern = portraitPatterns[Math.max(0, mapId - 1) % portraitPatterns.length];
  let nx: number;
  let ny: number;
  if (isPortrait) {
    if (count <= 2) {
      nx = width * (i === 0 ? 0.32 : 0.68);
      ny = mapTop + usableH * (i === 0 ? 0.38 : 0.64);
    } else {
      const frac = i / (count - 1);
      nx = width * (pattern[i % pattern.length] ?? 0.5);
      ny = mapTop + 34 + (usableH - 76) * frac;
    }
  } else {
    nx = width * (0.08 + mapX * 0.84);
    ny = mapTop + usableH * ((mapY - 0.16) / 0.62);
  }

  const marginTop = Math.round(46 * nodeScale) + 8;
  const marginBot = Math.round(44 * nodeScale) + 6;
  const clampedY = Phaser.Math.Clamp(ny, mapTop + marginTop, Math.max(mapTop + marginTop, mapBottom - marginBot));
  return { x: nx, y: clampedY };
}
