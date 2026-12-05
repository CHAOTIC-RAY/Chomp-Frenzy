// Glossy cartoon vector art (pre-rasterised SVG atlas) — default art style.
// Atlas built by art-samples/tools/build_atlas.py -> public/assets/vector/

type Frame = [number, number, number, number, number, number, number, number]; // page, x, y, w, h, ax, ay, Lpx
interface AtlasJson {
  pages: { file: string; w: number; h: number }[];
  frames: Record<string, Frame>;
}

const BASE = "assets/vector/";
let atlas: AtlasJson | null = null;
const pages: HTMLImageElement[] = [];
let pagesLoaded = 0;
let started = false;
let enabled = true;
const bgImgs = new Map<string, HTMLImageElement>();
let tintCanvas: HTMLCanvasElement | null = null;
let tintCtx: CanvasRenderingContext2D | null = null;

export const REGIONS = ["lagoon", "wreck", "reef", "deep"] as const;

export function setVectorArt(on: boolean): void {
  enabled = on;
  if (on) loadVectorArt();
}

export function vecOn(): boolean {
  return enabled && atlas !== null && pagesLoaded === pages.length && pages.length > 0;
}

export function vecWanted(): boolean {
  return enabled;
}

function loadImg(src: string, onload?: () => void): HTMLImageElement {
  const im = new Image();
  im.decoding = "async";
  if (onload) im.onload = onload;
  im.onerror = () => console.warn("vector art: failed to load", src);
  im.src = src;
  return im;
}

export function loadVectorArt(): void {
  if (started) return;
  started = true;
  fetch(BASE + "atlas.json")
    .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
    .then((j: AtlasJson) => {
      for (const pg of j.pages) {
        pages.push(loadImg(BASE + pg.file, () => (pagesLoaded += 1)));
      }
      atlas = j;
    })
    .catch(() => {
      console.warn("vector art atlas unavailable; using pixel art");
      enabled = false;
    });
  for (const r of REGIONS) {
    bgImgs.set("bg_" + r, loadImg(`${BASE}bg_${r}.jpg`));
    bgImgs.set("sb_" + r, loadImg(`${BASE}seabed_${r}.png`));
  }
}

export function hasFrame(name: string): boolean {
  return atlas !== null && name in atlas.frames;
}

export function frameLen(name: string): number {
  const f = atlas?.frames[name];
  return f ? f[7] : 1;
}

/** Draw a sprite so that its nominal length maps to `len` screen px. Sprites face right; dir<0 flips. */
export function drawVec(
  ctx: CanvasRenderingContext2D,
  name: string,
  x: number,
  y: number,
  len: number,
  dir = 1,
  rot = 0,
  alpha = 1,
  tint: string | null = null,
  sx = 1,
  sy = 1
): boolean {
  if (!vecOn()) return false;
  const f = atlas!.frames[name];
  if (!f) return false;
  const img = pages[f[0]];
  const k = len / f[7];
  ctx.save();
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.translate(x, y);
  // The phone layout draws the world with a non-uniform scale; undo it locally so sprites keep their proportions.
  const t = ctx.getTransform();
  const wx = Math.hypot(t.a, t.b);
  const wy = Math.hypot(t.c, t.d);
  if (wx > 0 && wy > 0 && Math.abs(wx - wy) > 0.01 * wy) {
    const u = Math.sqrt(wx * wy);
    ctx.scale(u / wx, u / wy);
  }
  ctx.scale((dir >= 0 ? 1 : -1) * sx, sy);
  if (rot) ctx.rotate(rot);
  ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
  const dx = -f[5] * k;
  const dy = -f[6] * k;
  const dw = f[3] * k;
  const dh = f[4] * k;
  if (tint) {
    if (!tintCanvas) {
      tintCanvas = document.createElement("canvas");
      tintCtx = tintCanvas.getContext("2d");
    }
    if (tintCanvas && tintCtx) {
      if (tintCanvas.width < f[3] || tintCanvas.height < f[4]) {
        tintCanvas.width = Math.max(tintCanvas.width, f[3]);
        tintCanvas.height = Math.max(tintCanvas.height, f[4]);
      }
      const g = tintCtx;
      g.globalCompositeOperation = "source-over";
      g.clearRect(0, 0, f[3], f[4]);
      g.drawImage(img, f[1], f[2], f[3], f[4], 0, 0, f[3], f[4]);
      g.globalCompositeOperation = "source-atop";
      g.globalAlpha = tint === "#08121f" ? 0.85 : tint === "#ffffff" ? 0.6 : 0.4;
      g.fillStyle = tint;
      g.fillRect(0, 0, f[3], f[4]);
      g.globalAlpha = 1;
      g.globalCompositeOperation = "source-over";
      ctx.drawImage(tintCanvas, 0, 0, f[3], f[4], dx, dy, dw, dh);
      ctx.restore();
      return true;
    }
  }
  ctx.drawImage(img, f[1], f[2], f[3], f[4], dx, dy, dw, dh);
  ctx.restore();
  return true;
}

/** Swim frame 0,1,2,1 ping-pong from a phase in radians. */
export function swimFrame(phase: number): number {
  const n = ((phase % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
  const i = Math.floor((n / (Math.PI * 2)) * 4) & 3;
  return i === 3 ? 1 : i;
}

export function heroStage(tier: number): string {
  return tier >= 3 ? "adult" : tier === 2 ? "sub" : "juv";
}

// ---------------------------------------------------------------- background
interface PropPlace {
  name: string;
  frames: number;
  u: number; // position 0..1 along a 1.6-screen loop
  h: number; // height in screen px (relative to vh)
  layer: number;
}

const PROP_SETS: Record<string, string[]> = {
  lagoon: ["staghorn_pink", "brain_green", "weed_green", "fan_purple", "rock1", "anemone", "table_teal", "staghorn_orange", "weed_green", "rock2", "tubes_orange"],
  wreck: ["anchor", "weed_green", "rock2", "chest", "kelp", "brain_orange", "rock3", "fan_red", "weed_red", "kelp", "rock1"],
  reef: ["staghorn_blue", "fan_red", "brain_orange", "anemone", "tubes_purple", "staghorn_pink", "fan_purple", "rock2", "table_teal", "weed_red", "brain_green"],
  deep: ["crystal_cyan", "rockd", "weed_red", "crystal_purple", "rockd", "tubes_purple", "crystal_cyan", "kelp", "rockd"],
};
const ANIM = new Set(["weed_green", "weed_red", "anemone", "kelp"]);

const placeCache = new Map<string, PropPlace[]>();
function placements(region: string, level: number): PropPlace[] {
  const key = region + level;
  let pl = placeCache.get(key);
  if (pl) return pl;
  pl = [];
  const set = PROP_SETS[region] ?? PROP_SETS.lagoon;
  let seed = 1234 + level * 977;
  const rnd = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  const n = set.length;
  for (let i = 0; i < n; i++) {
    const name = set[(i + level) % n];
    const big = name.startsWith("kelp") || name.startsWith("fan") || name.startsWith("tubes") || name === "anchor";
    pl.push({
      name,
      frames: ANIM.has(name) ? 3 : 1,
      u: (i + rnd() * 0.6) / n,
      h: (big ? 0.2 : name.startsWith("rock") ? 0.09 : 0.13) * (0.8 + rnd() * 0.4),
      layer: big || rnd() < 0.35 ? 0 : 1,
    });
  }
  placeCache.set(key, pl);
  return pl;
}

export function drawVecBackground(
  ctx: CanvasRenderingContext2D,
  kind: number,
  level: number,
  px: number,
  camY: number,
  vw: number,
  vh: number,
  tm: number,
  floorY: number,
  surfaceY: number,
  bubbles: Array<{ x: number; y: number; r: number }>
): boolean {
  if (!vecOn()) return false;
  const region = REGIONS[Math.max(0, Math.min(3, kind))];
  const bg = bgImgs.get("bg_" + region);
  const sb = bgImgs.get("sb_" + region);
  if (!bg || !bg.complete || !bg.naturalWidth) return false;
  const surf = surfaceY - camY;
  const fl = floorY - camY;
  ctx.save();
  // sky (only visible when the camera pans above the surface)
  if (surf > 0) {
    const g = ctx.createLinearGradient(0, 0, 0, surf);
    g.addColorStop(0, region === "deep" ? "#0b1a3a" : "#4cc6f2");
    g.addColorStop(1, region === "deep" ? "#1a2f5a" : "#bff0ff");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, vw, surf + 2);
  }
  // water: cover from the surface to below the floor
  const top = Math.min(surf, 0);
  const H = Math.max(vh, fl + 140) - top;
  const k = Math.max(vw / bg.naturalWidth, H / bg.naturalHeight) * 1.04;
  const w = bg.naturalWidth * k;
  const ox = -((px * 0.05) % (w - vw > 0 ? w - vw : 1)) - (w - vw) / 2;
  ctx.drawImage(bg, ox, top, w, bg.naturalHeight * k);
  // animated soft light shimmer near the surface
  if (region !== "deep") {
    ctx.globalAlpha = 0.07 + 0.03 * Math.sin(tm * 0.7);
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, Math.max(0, surf), vw, 40);
    ctx.globalAlpha = 1;
  }
  // surface line
  if (surf > -10) {
    ctx.strokeStyle = "rgba(255,255,255,0.75)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    for (let x = 0; x <= vw; x += 16) {
      const y = surf + Math.sin(x * 0.03 + tm * 2) * 3;
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  // bubbles
  ctx.strokeStyle = "rgba(255,255,255,0.55)";
  ctx.lineWidth = 1.5;
  for (const b of bubbles) {
    ctx.beginPath();
    ctx.arc(b.x, b.y - camY, Math.max(1.5, b.r), 0, Math.PI * 2);
    ctx.stroke();
  }
  // props (back layer), seabed, props (front layer)
  const loopW = vw * 1.6;
  const pl = placements(region, level);
  const drawProps = (layer: number) => {
    for (const p of pl) {
      if (p.layer !== layer) continue;
      const par = layer === 0 ? 0.35 : 0.6;
      let x = (p.u * loopW - px * par) % loopW;
      if (x < 0) x += loopW;
      x -= vw * 0.15;
      if (x < -200 || x > vw + 200) continue;
      const fr = p.frames > 1 ? `:${Math.floor(tm * 2 + p.u * 7) % 3}` : "";
      const name = "prop:" + p.name + fr;
      const len = Math.min(vh, vw * 0.75) * p.h * (layer === 0 ? 0.8 : 1) * 1.5;
      drawVec(ctx, name, x, fl + (layer === 0 ? 4 : 18), len, 1, 0, layer === 0 ? 0.85 : 1);
    }
  };
  drawProps(0);
  if (sb && sb.complete && sb.naturalWidth) {
    const sh = Math.max(90, vh * 0.2);
    const sw = sb.naturalWidth * (sh / sb.naturalHeight);
    let sx0 = -((px * 0.6) % sw);
    if (sx0 > 0) sx0 -= sw;
    for (let x = sx0; x < vw; x += sw - 1) ctx.drawImage(sb, x, fl - sh * 0.22, sw, sh);
  }
  drawProps(1);
  ctx.restore();
  return true;
}

// ---------------------------------------------------------------- glossy popup text
export function drawPopText(ctx: CanvasRenderingContext2D, s: string, x: number, y: number, size: number, col: string, alpha: number): void {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.font = `italic 900 ${Math.round(size)}px "Outfit", "Arial Black", sans-serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.lineJoin = "round";
  ctx.lineWidth = Math.max(4, size * 0.22);
  ctx.strokeStyle = "rgba(2,26,58,0.45)";
  ctx.strokeText(s, x + 2, y + 3);
  ctx.strokeStyle = "#0b2a55";
  ctx.strokeText(s, x, y);
  const g = ctx.createLinearGradient(0, y - size / 2, 0, y + size / 2);
  if (col === "#ffffff" || col === "#fff") {
    g.addColorStop(0, "#ffffff");
    g.addColorStop(1, "#d8f2ff");
  } else {
    g.addColorStop(0, "#ffffff");
    g.addColorStop(0.35, col);
    g.addColorStop(1, col);
  }
  ctx.fillStyle = g;
  ctx.fillText(s, x, y);
  ctx.restore();
}
