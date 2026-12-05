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
  bgImgs.set("caustic", loadImg(`${BASE}caustic.png`));
  for (const r of REGIONS) {
    bgImgs.set("bg_" + r, loadImg(`${BASE}bg_${r}.jpg`));
    for (const l of ["far", "mid", "fg", "seabed"]) bgImgs.set(`${l}_${r}`, loadImg(`${BASE}${l}_${r}.webp`));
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
  lagoon: ["staghorn_pink", "brain_green", "weed_green", "mush_orange", "anemfish", "table_teal", "lettuce_lime", "soft_pink", "rock1", "fan_purple", "staghorn_yellow", "tubes_orange", "shell_a", "pillar_tan", "brain_pink", "weed_green"],
  wreck: ["anchor", "weed_green", "soft_yellow", "chest", "kelp", "brain_orange", "fan_orange", "rock3", "tubes_yellow", "weed_red", "lettuce_gold", "kelp", "urchin", "fan_red", "rock1"],
  reef: ["staghorn_blue", "fan_red", "brain_orange", "anemfish", "tubes_purple", "soft_purple", "table_pink", "mush_pink", "lettuce_teal", "staghorn_purple", "fan_yellow", "pillar_lilac", "brain_blue", "weed_red", "shell_b", "tubes_blue"],
  deep: ["crystal_cyan", "rockd", "weed_red", "crystal_purple", "soft_purple", "rockd", "tubes_blue", "crystal_cyan", "kelp", "urchin", "pillar_lilac"],
};
const ANIM = new Set(["weed_green", "weed_red", "anemone", "kelp", "anemfish", "soft_pink", "soft_purple", "soft_yellow"]);
const BIG = ["kelp", "fan", "tubes", "anchor", "pillar", "staghorn", "soft"];
const SMALL = ["rock", "shell", "urchin"];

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
    const big = BIG.some((b) => name.startsWith(b));
    const small = SMALL.some((b) => name.startsWith(b));
    pl.push({
      name,
      frames: ANIM.has(name) ? 3 : 1,
      u: (i + rnd() * 0.6) / n,
      h: (big ? 0.19 : small ? 0.07 : 0.12) * (0.8 + rnd() * 0.4),
      layer: big || rnd() < 0.4 ? 0 : 1,
    });
  }
  placeCache.set(key, pl);
  return pl;
}

function ready(im: HTMLImageElement | undefined): im is HTMLImageElement {
  return !!im && im.complete && im.naturalWidth > 0;
}

/** Tile a horizontally-repeating strip across the view, `h` px tall with its bottom at `bottom`. */
function tileStrip(ctx: CanvasRenderingContext2D, im: HTMLImageElement | undefined, offset: number, bottom: number, h: number, vw: number, alpha = 1): void {
  if (!ready(im)) return;
  const w = im.naturalWidth * (h / im.naturalHeight);
  let x0 = -(((offset % w) + w) % w);
  ctx.globalAlpha = alpha;
  for (let x = x0; x < vw; x += w - 1) ctx.drawImage(im, x, bottom - h, w, h);
  ctx.globalAlpha = 1;
}

let causticPat: CanvasPattern | null = null;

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
  if (!ready(bg)) return false;
  const surf = surfaceY - camY;
  const fl = floorY - camY;
  const deep = region === "deep";
  ctx.save();
  // sky (only visible when the camera pans above the surface)
  if (surf > 0) {
    const g = ctx.createLinearGradient(0, 0, 0, surf);
    g.addColorStop(0, deep ? "#0b1a3a" : "#4cc6f2");
    g.addColorStop(1, deep ? "#1a2f5a" : "#bff0ff");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, vw, surf + 2);
  }
  // 1) static depth-graded backdrop (darker, desaturated) with far haze silhouettes
  const top = Math.min(surf, 0);
  const H = Math.max(vh, fl + 140) - top;
  const k = Math.max(vw / bg.naturalWidth, H / bg.naturalHeight) * 1.04;
  const w = bg.naturalWidth * k;
  const ox = -((px * 0.05) % (w - vw > 0 ? w - vw : 1)) - (w - vw) / 2;
  ctx.drawImage(bg, ox, top, w, bg.naturalHeight * k);
  // 2) animated god rays
  if (!deep) {
    ctx.globalCompositeOperation = "lighter";
    for (let i = 0; i < 4; i++) {
      const cx = vw * (0.12 + i * 0.27) + Math.sin(tm * 0.21 + i * 1.7) * vw * 0.05 - px * 0.08;
      const rw = vw * (0.06 + 0.03 * Math.sin(i * 2.3));
      const a = 0.045 + 0.03 * Math.sin(tm * 0.5 + i * 2.1);
      const g = ctx.createLinearGradient(0, Math.max(0, surf), 0, fl);
      g.addColorStop(0, `rgba(200,255,255,${a.toFixed(3)})`);
      g.addColorStop(1, "rgba(200,255,255,0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(cx - rw, Math.max(0, surf));
      ctx.lineTo(cx + rw, Math.max(0, surf));
      ctx.lineTo(cx + rw * 2.2 + vh * 0.25, fl);
      ctx.lineTo(cx + rw * 0.4 + vh * 0.25, fl);
      ctx.closePath();
      ctx.fill();
    }
    ctx.globalCompositeOperation = "source-over";
  }
  // 3) far and mid reef layers (fogged / desaturated, slow parallax)
  const u = Math.min(vh, Math.max(vw * 0.9, vh * 0.5));
  tileStrip(ctx, bgImgs.get("far_" + region), px * 0.12 + 300, fl - u * 0.05, u * 0.48, vw, 0.95);
  tileStrip(ctx, bgImgs.get("mid_" + region), px * 0.3 + 900, fl + u * 0.05, u * 0.38, vw);
  // 4) caustics shimmer
  const cimg = bgImgs.get("caustic");
  if (ready(cimg)) {
    if (!causticPat) causticPat = ctx.createPattern(cimg, "repeat");
    if (causticPat) {
      ctx.globalCompositeOperation = "lighter";
      const y0 = Math.max(0, surf);
      for (let pass = 0; pass < 2; pass++) {
        ctx.save();
        const sc = (pass ? 1.9 : 1.35) * (u / 720);
        ctx.globalAlpha = deep ? 0.03 : pass ? 0.055 : 0.045;
        ctx.beginPath();
        ctx.rect(0, y0, vw, fl - y0 + 40);
        ctx.clip();
        ctx.translate(-px * 0.2 + tm * (pass ? -9 : 14), y0 + tm * (pass ? 6 : -4));
        ctx.scale(sc, sc);
        ctx.fillStyle = causticPat;
        ctx.fillRect(-1024, -1024, (vw / sc) + 2048, ((fl - y0) / sc) + 2048);
        ctx.restore();
      }
      ctx.globalCompositeOperation = "source-over";
    }
  }
  // animated soft light shimmer near the surface
  if (!deep) {
    ctx.globalAlpha = 0.06 + 0.03 * Math.sin(tm * 0.7);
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
  // plankton / marine snow
  ctx.fillStyle = deep ? "rgba(140,230,255,0.55)" : "rgba(230,250,255,0.45)";
  for (let i = 0; i < 46; i++) {
    const h1 = Math.sin(i * 127.1) * 43758.5453;
    const h2 = Math.sin(i * 311.7) * 23421.631;
    const fx = h1 - Math.floor(h1);
    const fy = h2 - Math.floor(h2);
    const depth = 0.3 + 0.7 * ((i * 0.618) % 1);
    let x = (fx * (vw + 80) - px * 0.25 * depth + Math.sin(tm * 0.6 + i) * 12) % (vw + 80);
    if (x < 0) x += vw + 80;
    let y = (fy * (fl + 60) - tm * 8 * depth) % (fl + 60);
    if (y < 0) y += fl + 60;
    if (y < surf) continue;
    ctx.globalAlpha = 0.35 + depth * 0.5;
    ctx.beginPath();
    ctx.arc(x - 40, y, 0.8 + depth * 1.6, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  // bubbles
  ctx.strokeStyle = "rgba(255,255,255,0.55)";
  ctx.lineWidth = 1.5;
  for (const b of bubbles) {
    ctx.beginPath();
    ctx.arc(b.x, b.y - camY, Math.max(1.5, b.r), 0, Math.PI * 2);
    ctx.stroke();
  }
  // 5) near props (vivid, from the atlas): back layer, seabed, front layer
  const loopW = vw * 1.6;
  const pl = placements(region, level);
  const drawProps = (layer: number) => {
    for (const p of pl) {
      if (p.layer !== layer) continue;
      const par = layer === 0 ? 0.45 : 0.6;
      let x = (p.u * loopW - px * par) % loopW;
      if (x < 0) x += loopW;
      x -= vw * 0.15;
      if (x < -200 || x > vw + 200) continue;
      const fr = p.frames > 1 ? `:${Math.floor(tm * 2 + p.u * 7) % 3}` : "";
      const name = "prop:" + p.name + fr;
      const len = Math.min(vh, vw * 0.75) * p.h * (layer === 0 ? 0.85 : 1) * 1.5;
      drawVec(ctx, name, x, fl + (layer === 0 ? 6 : 20), len, 1, 0, 1);
    }
  };
  drawProps(0);
  const sh = Math.max(110, u * 0.26);
  tileStrip(ctx, bgImgs.get("seabed_" + region), px * 0.6, fl - sh * 0.3 + sh, sh, vw);
  drawProps(1);
  ctx.restore();
  return true;
}

/** Blurred near-foreground coral/plant framing at the bottom edge + vignette. Call after the world is drawn. */
export function drawVecForeground(ctx: CanvasRenderingContext2D, kind: number, px: number, camY: number, vw: number, vh: number, floorY: number): void {
  if (!vecOn()) return;
  const region = REGIONS[Math.max(0, Math.min(3, kind))];
  const fl = floorY - camY;
  const u = Math.min(vh, Math.max(vw * 0.9, vh * 0.5));
  ctx.save();
  tileStrip(ctx, bgImgs.get("fg_" + region), px * 1.35 + 500, Math.max(vh, fl + u * 0.16) + u * 0.07, u * 0.28, vw, 0.88);
  const g = ctx.createRadialGradient(vw / 2, vh * 0.45, Math.min(vw, vh) * 0.35, vw / 2, vh * 0.45, Math.hypot(vw, vh) * 0.62);
  g.addColorStop(0, "rgba(0,8,20,0)");
  g.addColorStop(1, region === "deep" ? "rgba(0,2,10,0.6)" : "rgba(0,10,30,0.42)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, vw, vh);
  ctx.restore();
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
