import type Phaser from 'phaser';

type FishSprite = Phaser.GameObjects.Image | Phaser.GameObjects.Sprite;
const cells = 40;
interface Silhouette {
  mask: Uint8Array;
  width: number;
  height: number;
  area: number;
}

const silhouettes = new WeakMap<Phaser.Textures.Frame, Silhouette>();
let sampler: CanvasRenderingContext2D | null = null;

function silhouette(frame: Phaser.Textures.Frame): Silhouette {
  const cached = silhouettes.get(frame);
  if (cached) return cached;
  if (!sampler) {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = cells;
    sampler = canvas.getContext('2d', { willReadFrequently: true })!;
  }
  sampler.clearRect(0, 0, cells, cells);
  sampler.drawImage(frame.source.image as CanvasImageSource,
    frame.cutX, frame.cutY, frame.cutWidth, frame.cutHeight, 0, 0, cells, cells);
  const pixels = sampler.getImageData(0, 0, cells, cells).data;
  const mask = new Uint8Array(cells * cells);
  let left = cells, right = -1, top = cells, bottom = -1, filled = 0;
  for (let i = 0; i < mask.length; i++) {
    if (pixels[4 * i + 3] < 96) continue;
    mask[i] = 1;
    const x = i % cells, y = Math.floor(i / cells);
    left = Math.min(left, x);
    right = Math.max(right, x);
    top = Math.min(top, y);
    bottom = Math.max(bottom, y);
    filled++;
  }
  const shape = { mask, width: Math.max(0, right-left+1) / cells,
    height: Math.max(0, bottom-top+1) / cells, area: filled / (cells*cells) };
  silhouettes.set(frame, shape);
  return shape;
}

/** Compare the visible bodies, including their current scale and excluding transparent padding. */
export function smallerPrey(hunter: FishSprite, prey: FishSprite): boolean {
  const h = silhouette(hunter.frame), p = silhouette(prey.frame);
  const hunterSpan = Math.max(h.width * hunter.displayWidth, h.height * hunter.displayHeight);
  const preySpan = Math.max(p.width * prey.displayWidth, p.height * prey.displayHeight);
  return p.area > 0 && preySpan <= hunterSpan * .95 &&
    p.area * prey.displayWidth * prey.displayHeight < h.area * hunter.displayWidth * hunter.displayHeight;
}

function worldMask(sprite: FishSprite, reach: number) {
  const { mask } = silhouette(sprite.frame);
  const cos = Math.cos(sprite.rotation), sin = Math.sin(sprite.rotation);
  const w = sprite.displayWidth * reach, h = sprite.displayHeight * reach;
  return (x: number, y: number) => {
    const dx = x - sprite.x, dy = y - sprite.y;
    const u = Math.floor((sprite.originX + (cos * dx + sin * dy) / w * (sprite.flipX ? -1 : 1)) * cells);
    const v = Math.floor((sprite.originY + (cos * dy - sin * dx) / h * (sprite.flipY ? -1 : 1)) * cells);
    return u >= 0 && u < cells && v >= 0 && v < cells && mask[v * cells + u] === 1;
  };
}

/** Both actors are world-space sprites. Alpha masks follow the actual displayed cel and facing. */
export function fishTouch(a: FishSprite, b: FishSprite, biteReach = 1): boolean {
  const radius = (Math.hypot(a.displayWidth, a.displayHeight) * biteReach +
    Math.hypot(b.displayWidth, b.displayHeight)) / 2;
  if (Math.abs(a.x - b.x) > radius || Math.abs(a.y - b.y) > radius) return false;
  const p = a.getBounds(), q = b.getBounds();
  const growX = p.width * (biteReach - 1) / 2, growY = p.height * (biteReach - 1) / 2;
  const left = Math.max(p.left - growX, q.left), top = Math.max(p.top - growY, q.top);
  const right = Math.min(p.right + growX, q.right), bottom = Math.min(p.bottom + growY, q.bottom);
  if (left >= right || top >= bottom) return false;
  const inPlayer = worldMask(a, biteReach), inFish = worldMask(b, 1);
  const step = Math.max(1, Math.min(5, a.displayHeight / 20, b.displayHeight / 20));
  for (let y = top + Math.min(step, bottom - top) / 2; y < bottom; y += step) {
    for (let x = left + Math.min(step, right - left) / 2; x < right; x += step) {
      if (inPlayer(x, y) && inFish(x, y)) return true;
    }
  }
  return false;
}
