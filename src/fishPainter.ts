import { FishBodyShape, FishCatalogEntry } from './types';

const OUTLINE = '#101C3A';

export interface FishBodyGeometry {
  rx: number;
  ry: number;
  tailX: number;
  tailY: number;
  dorsalX: number;
  dorsalY: number;
  pecX: number;
  pecY: number;
  eyeX: number;
  eyeY: number;
  eyeR: number;
  mouthX: number;
  mouthY: number;
}

export interface FishOutlineWeights {
  body: number;
  fin: number;
  eye: number;
  eyeLid: number;
  detail: number;
  fine: number;
}

/**
 * Computes scale-normalized stroke weights in local fishPainter coordinates so
 * every procedural fish (from tiny Tier 0 chromis to giant Tier 3 sharks) renders
 * with the same crisp Vector Toon outline thickness (~1.45–2.25 screen px) as
 * the base raster sprites (minnow.png, clownfish.png, player_fish.png).
 */
export function getFishOutlineWeights(
  entry: FishCatalogEntry,
  geom: FishBodyGeometry,
  overrideBodyWidth?: number
): FishOutlineWeights {
  let body: number;
  if (overrideBodyWidth !== undefined) {
    body = overrideBodyWidth;
  } else {
    const baseScale = entry.targetHeightPx / Math.max(24, geom.ry * 2.2);
    const targetScreenPx = Math.max(
      1.42,
      Math.min(2.25, 1.42 + (entry.targetHeightPx - 36) * 0.0105)
    );
    body = targetScreenPx / Math.max(0.45, baseScale);
  }
  return {
    body,
    fin: body * 0.9,
    eye: body * 0.78,
    eyeLid: body * 0.98,
    detail: body * 0.68,
    fine: body * 0.5,
  };
}

// =============================================================================
// Color Utilities (Vibrant Cel-Shading with Hue-Shifted Shadows — Never Muddy!)
// =============================================================================
function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const num = parseInt(clean, 16);
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

function rgbToHex(r: number, g: number, b: number): string {
  const cr = Math.max(0, Math.min(255, Math.round(r)));
  const cg = Math.max(0, Math.min(255, Math.round(g)));
  const cb = Math.max(0, Math.min(255, Math.round(b)));
  return '#' + ((1 << 24) | (cr << 16) | (cg << 8) | cb).toString(16).slice(1);
}

function rgbToHsl(r: number, g: number, b: number): [number, number, number] {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const l = (max + min) / 2;
  if (max === min) return [0, 0, l];
  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h = 0;
  if (max === rn) h = ((gn - bn) / d + (gn < bn ? 6 : 0)) / 6;
  else if (max === gn) h = ((bn - rn) / d + 2) / 6;
  else h = ((rn - gn) / d + 4) / 6;
  return [h, s, l];
}

function hslToRgb(h: number, s: number, l: number): [number, number, number] {
  const hn = ((h % 1) + 1) % 1;
  if (s === 0) {
    const v = l * 255;
    return [v, v, v];
  }
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
  const p = 2 * l - q;
  const hue2rgb = (t: number) => {
    let tn = t;
    if (tn < 0) tn += 1;
    if (tn > 1) tn -= 1;
    if (tn < 1 / 6) return p + (q - p) * 6 * tn;
    if (tn < 1 / 2) return q;
    if (tn < 2 / 3) return p + (q - p) * (2 / 3 - tn) * 6;
    return p;
  };
  return [hue2rgb(hn + 1 / 3) * 255, hue2rgb(hn) * 255, hue2rgb(hn - 1 / 3) * 255];
}

function mixHex(a: string, b: string, t: number): string {
  const [ar, ag, ab] = hexToRgb(a);
  const [br, bg, bb] = hexToRgb(b);
  return rgbToHex(ar + (br - ar) * t, ag + (bg - ag) * t, ab + (bb - ab) * t);
}

function lighten(hex: string, amount: number): string {
  return mixHex(hex, '#FFFDF5', amount);
}

/**
 * Cartoon cel-shading shadow: lowers lightness while keeping saturation rich
 * and shifting warm hues slightly warmer/deeper and cool hues slightly deeper blue.
 */
function richShade(hex: string, amount: number): string {
  const [r, g, b] = hexToRgb(hex);
  const [h, s, l] = rgbToHsl(r, g, b);
  // Warm hues (red/orange/yellow) shift slightly toward deeper coral-red; cool hues shift slightly toward cobalt
  const hueShift = h < 0.22 || h > 0.85 ? -0.028 * amount : 0.032 * amount;
  const nextS = Math.min(1, s + amount * 0.14);
  const nextL = Math.max(0.14, l * (1 - amount * 0.56));
  const [nr, ng, nb] = hslToRgb(h + hueShift, nextS, nextL);
  return rgbToHex(nr, ng, nb);
}

function hexAlpha(hex: string, alpha: number): string {
  const [r, g, b] = hexToRgb(hex);
  return `rgba(${r},${g},${b},${alpha})`;
}

// =============================================================================
// Body Geometry per Species Shape (Chubby, Cute Vector Toon Proportions!)
// =============================================================================
export function getFishGeometry(entry: FishCatalogEntry): FishBodyGeometry {
  let rx = 32;
  let ry = 25;
  let eyeXFrac = 0.26;
  let eyeYFrac = -0.17;
  let mouthXFrac = 0.66;
  let mouthYFrac = 0.28;

  switch (entry.bodyShape) {
    case 'tang_disc':
      rx = 30;
      ry = 27;
      eyeXFrac = 0.24;
      eyeYFrac = -0.17;
      mouthXFrac = 0.65;
      mouthYFrac = 0.27;
      break;
    case 'butterfly_kite':
      rx = 30;
      ry = 27.5;
      eyeXFrac = 0.24;
      eyeYFrac = -0.17;
      mouthXFrac = 0.64;
      mouthYFrac = 0.27;
      break;
    case 'long_dart':
      rx = 35;
      ry = 20.5;
      eyeXFrac = 0.32;
      eyeYFrac = -0.17;
      mouthXFrac = 0.69;
      mouthYFrac = 0.3;
      break;
    case 'puffer_round':
      rx = 28.5;
      ry = 27.5;
      eyeXFrac = 0.23;
      eyeYFrac = -0.16;
      mouthXFrac = 0.64;
      mouthYFrac = 0.27;
      break;
    case 'angel_tall':
      rx = 28;
      ry = 29;
      eyeXFrac = 0.23;
      eyeYFrac = -0.17;
      mouthXFrac = 0.64;
      mouthYFrac = 0.26;
      break;
    case 'lantern_deep':
      rx = 31;
      ry = 25.5;
      eyeXFrac = 0.25;
      eyeYFrac = -0.17;
      mouthXFrac = 0.66;
      mouthYFrac = 0.29;
      break;
    case 'banner_crest':
      rx = 29.5;
      ry = 27;
      eyeXFrac = 0.24;
      eyeYFrac = -0.17;
      mouthXFrac = 0.64;
      mouthYFrac = 0.27;
      break;
    case 'trigger_wedge':
      rx = 32;
      ry = 24.5;
      eyeXFrac = 0.26;
      eyeYFrac = -0.19;
      mouthXFrac = 0.65;
      mouthYFrac = 0.27;
      break;
    case 'wrasse_sleek':
      rx = 34;
      ry = 21.5;
      eyeXFrac = 0.31;
      eyeYFrac = -0.17;
      mouthXFrac = 0.68;
      mouthYFrac = 0.3;
      break;
    case 'ray_glide':
      rx = 34;
      ry = 23;
      eyeXFrac = 0.28;
      eyeYFrac = -0.18;
      mouthXFrac = 0.67;
      mouthYFrac = 0.29;
      break;
    case 'shark_torpedo':
      rx = 36;
      ry = 22;
      eyeXFrac = 0.31;
      eyeYFrac = -0.19;
      mouthXFrac = 0.68;
      mouthYFrac = 0.31;
      break;
    default:
      // reef_oval: signature plump cute reef fish (matching minnow.png & clownfish.png!)
      rx = 32;
      ry = 25;
      break;
  }

  // Cute balanced glossy cartoon eyes with generous breathing room above the smile
  const eyeR = Math.max(5.5, Math.min(6.9, ry * 0.255));
  return {
    rx,
    ry,
    tailX: -rx + 4.5,
    tailY: 0,
    dorsalX: -rx * 0.08,
    dorsalY: -ry + 4.5,
    pecX: -rx * 0.04,
    pecY: ry * 0.28,
    eyeX: rx * eyeXFrac,
    eyeY: ry * eyeYFrac,
    eyeR,
    mouthX: rx * mouthXFrac,
    mouthY: ry * mouthYFrac,
  };
}

// =============================================================================
// Sculpted Cute Body Silhouette Paths (facing right, nose at +rx, tail at -rx)
// =============================================================================
function traceBodyPath(
  ctx: CanvasRenderingContext2D,
  shape: FishBodyShape,
  rx: number,
  ry: number
): void {
  ctx.beginPath();
  if (shape === 'puffer_round') {
    // Plump adorable globe with soft rounded cheek
    ctx.moveTo(rx * 1.02, ry * 0.04);
    ctx.bezierCurveTo(rx * 1.04, -ry * 0.7, rx * 0.46, -ry * 1.04, -rx * 0.06, -ry * 0.99);
    ctx.bezierCurveTo(-rx * 0.7, -ry * 0.94, -rx * 1.02, -ry * 0.42, -rx * 0.97, 0);
    ctx.bezierCurveTo(-rx * 1.02, ry * 0.46, -rx * 0.66, ry * 0.96, -rx * 0.04, ry * 1.01);
    ctx.bezierCurveTo(rx * 0.52, ry * 1.05, rx * 1.04, ry * 0.68, rx * 1.02, ry * 0.04);
  } else if (shape === 'butterfly_kite' || shape === 'banner_crest') {
    // Plump rounded kite with cute soft snout
    ctx.moveTo(rx * 1.05, ry * 0.06);
    ctx.bezierCurveTo(rx * 0.92, -ry * 0.44, rx * 0.52, -ry * 1.04, -rx * 0.08, -ry * 1.01);
    ctx.bezierCurveTo(-rx * 0.64, -ry * 0.96, -rx * 0.96, -ry * 0.38, -rx * 0.97, 0);
    ctx.bezierCurveTo(-rx * 0.96, ry * 0.42, -rx * 0.58, ry * 0.98, -rx * 0.04, ry * 0.99);
    ctx.bezierCurveTo(rx * 0.52, ry * 1.0, rx * 0.96, ry * 0.48, rx * 1.05, ry * 0.06);
  } else if (shape === 'angel_tall') {
    // Tall graceful plush oval-diamond
    ctx.moveTo(rx * 1.03, ry * 0.05);
    ctx.bezierCurveTo(rx * 0.94, -ry * 0.52, rx * 0.46, -ry * 1.04, -rx * 0.12, -ry * 1.02);
    ctx.bezierCurveTo(-rx * 0.68, -ry * 0.96, -rx * 0.96, -ry * 0.36, -rx * 0.97, 0);
    ctx.bezierCurveTo(-rx * 0.96, ry * 0.38, -rx * 0.68, ry * 0.96, -rx * 0.1, ry * 1.02);
    ctx.bezierCurveTo(rx * 0.48, ry * 1.04, rx * 0.94, ry * 0.52, rx * 1.03, ry * 0.05);
  } else if (shape === 'shark_torpedo') {
    // Cute friendly-fierce cartoon shark/tuna torpedo with chubby snout
    ctx.moveTo(rx * 1.04, ry * 0.04);
    ctx.bezierCurveTo(rx * 0.98, -ry * 0.68, rx * 0.38, -ry * 1.04, -rx * 0.14, -ry * 0.94);
    ctx.bezierCurveTo(-rx * 0.62, -ry * 0.84, -rx * 0.94, -ry * 0.3, -rx * 0.99, 0);
    ctx.bezierCurveTo(-rx * 0.92, ry * 0.34, -rx * 0.52, ry * 0.94, rx * 0.06, ry * 0.99);
    ctx.bezierCurveTo(rx * 0.64, ry * 1.04, rx * 1.0, ry * 0.56, rx * 1.04, ry * 0.04);
  } else if (shape === 'long_dart' || shape === 'wrasse_sleek') {
    // Cute streamlined dart/wrasse with plump rounded forehead & cheek
    ctx.moveTo(rx * 1.03, ry * 0.05);
    ctx.bezierCurveTo(rx * 0.98, -ry * 0.78, rx * 0.38, -ry * 1.04, -rx * 0.16, -ry * 0.94);
    ctx.bezierCurveTo(-rx * 0.68, -ry * 0.84, -rx * 0.96, -ry * 0.3, -rx * 0.99, 0);
    ctx.bezierCurveTo(-rx * 0.96, ry * 0.34, -rx * 0.64, ry * 0.88, -rx * 0.12, ry * 0.98);
    ctx.bezierCurveTo(rx * 0.44, ry * 1.06, rx * 0.98, ry * 0.72, rx * 1.03, ry * 0.05);
  } else if (shape === 'trigger_wedge') {
    // Plump sporty reef wedge with soft rounded nose
    ctx.moveTo(rx * 1.04, ry * 0.08);
    ctx.bezierCurveTo(rx * 0.88, -ry * 0.48, rx * 0.42, -ry * 1.04, -rx * 0.16, -ry * 0.98);
    ctx.bezierCurveTo(-rx * 0.66, -ry * 0.9, -rx * 0.98, -ry * 0.32, -rx * 0.98, 0);
    ctx.bezierCurveTo(-rx * 0.96, ry * 0.36, -rx * 0.62, ry * 0.94, -rx * 0.1, ry * 0.99);
    ctx.bezierCurveTo(rx * 0.48, ry * 1.04, rx * 0.94, ry * 0.56, rx * 1.04, ry * 0.08);
  } else if (shape === 'ray_glide') {
    // Graceful rounded cartoon manta/ray glider body
    ctx.moveTo(rx * 1.02, ry * 0.06);
    ctx.bezierCurveTo(rx * 0.94, -ry * 0.72, rx * 0.3, -ry * 1.06, -rx * 0.22, -ry * 0.94);
    ctx.bezierCurveTo(-rx * 0.72, -ry * 0.8, -rx * 0.99, -ry * 0.26, -rx * 0.99, 0);
    ctx.bezierCurveTo(-rx * 0.98, ry * 0.3, -rx * 0.68, ry * 0.86, -rx * 0.16, ry * 0.98);
    ctx.bezierCurveTo(rx * 0.4, ry * 1.08, rx * 0.96, ry * 0.7, rx * 1.02, ry * 0.06);
  } else {
    // reef_oval, tang_disc, lantern_deep: signature chubby rounded clownfish/reef silhouette!
    ctx.moveTo(rx * 1.02, ry * 0.05);
    ctx.bezierCurveTo(rx * 1.02, -ry * 0.74, rx * 0.44, -ry * 1.04, -rx * 0.1, -ry * 0.99);
    ctx.bezierCurveTo(-rx * 0.68, -ry * 0.92, -rx * 0.98, -ry * 0.38, -rx * 0.97, 0);
    ctx.bezierCurveTo(-rx * 0.98, ry * 0.42, -rx * 0.66, ry * 0.94, -rx * 0.06, ry * 1.01);
    ctx.bezierCurveTo(rx * 0.5, ry * 1.06, rx * 1.02, ry * 0.7, rx * 1.02, ry * 0.05);
  }
  ctx.closePath();
}

// =============================================================================
// 1. Sculpted Cute Tail Fin (drawn in tail-local coords, peduncle at 0,0, extending -x)
// =============================================================================
export function drawTailFin(
  ctx: CanvasRenderingContext2D,
  entry: FishCatalogEntry,
  geom: FishBodyGeometry,
  silhouetted: boolean,
  weights?: FishOutlineWeights
): void {
  const ow = weights ?? getFishOutlineWeights(entry, geom);
  const pal = entry.palette;
  const h = Math.max(15.5, geom.ry * 0.76);
  const len = Math.max(18.5, geom.rx * 0.58);

  ctx.save();
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  const baseCol = silhouetted ? '#0B1D2E' : pal.finCss;
  const tipCol = silhouetted ? '#0B1D2E' : mixHex(pal.finCss, pal.accentCss, 0.38);

  const grad = ctx.createLinearGradient(2, -h * 0.6, -len - 2, h * 0.8);
  grad.addColorStop(0, silhouetted ? baseCol : lighten(baseCol, 0.22));
  grad.addColorStop(0.55, baseCol);
  grad.addColorStop(1, silhouetted ? tipCol : richShade(tipCol, 0.2));

  const traceTail = () => {
    ctx.beginPath();
    if (entry.tailStyle === 'forked' || entry.tailStyle === 'crescent') {
      // Plump rounded heart/forked lobes like player_fish.png!
      ctx.moveTo(2, -4.5);
      ctx.bezierCurveTo(-len * 0.32, -h * 0.96, -len * 0.94, -h * 1.14, -len * 1.02, -h * 0.66);
      ctx.bezierCurveTo(-len * 1.08, -h * 0.28, -len * 0.68, -h * 0.1, -len * 0.44, 0);
      ctx.bezierCurveTo(-len * 0.68, h * 0.1, -len * 1.08, h * 0.28, -len * 1.02, h * 0.66);
      ctx.bezierCurveTo(-len * 0.94, h * 1.14, -len * 0.32, h * 0.96, 2, 4.5);
      ctx.closePath();
    } else if (entry.tailStyle === 'ribbon' || entry.tailStyle === 'whip') {
      // Soft flowing rounded ribbon lobes
      ctx.moveTo(2, -4.5);
      ctx.bezierCurveTo(-len * 0.4, -h * 1.04, -len * 0.94, -h * 0.96, -len * 1.18, -h * 0.46);
      ctx.bezierCurveTo(-len * 0.96, -h * 0.18, -len * 0.72, -h * 0.04, -len * 0.56, 0);
      ctx.bezierCurveTo(-len * 0.72, h * 0.06, -len * 0.96, h * 0.2, -len * 1.16, h * 0.48);
      ctx.bezierCurveTo(-len * 0.92, h * 0.96, -len * 0.4, h * 1.02, 2, 4.5);
      ctx.closePath();
    } else if (entry.tailStyle === 'spade') {
      // Cute plump leaf/heart-spade tail
      ctx.moveTo(2, -4.5);
      ctx.bezierCurveTo(-len * 0.34, -h * 0.96, -len * 0.92, -h * 0.84, -len * 1.04, 0);
      ctx.bezierCurveTo(-len * 0.92, h * 0.84, -len * 0.34, h * 0.96, 2, 4.5);
      ctx.closePath();
    } else {
      // 'fan': adorable chubby scalloped fan tail (matching clownfish.png!)
      ctx.moveTo(2, -4.5);
      ctx.bezierCurveTo(-len * 0.32, -h * 0.94, -len * 0.88, -h * 1.04, -len * 0.98, -h * 0.44);
      ctx.bezierCurveTo(-len * 1.04, -h * 0.14, -len * 1.04, h * 0.14, -len * 0.98, h * 0.44);
      ctx.bezierCurveTo(-len * 0.88, h * 1.04, -len * 0.32, h * 0.94, 2, 4.5);
      ctx.closePath();
    }
  };

  traceTail();
  ctx.fillStyle = grad;
  ctx.fill();

  if (!silhouetted) {
    ctx.save();
    traceTail();
    ctx.clip();

    // Soft cel-shaded lower-lobe core shadow
    ctx.fillStyle = hexAlpha(richShade(pal.finCss, 0.44), 0.28);
    ctx.beginPath();
    ctx.ellipse(-len * 0.45, h * 0.72, len * 0.65, h * 0.45, -0.15, 0, Math.PI * 2);
    ctx.fill();

    // Crisp glossy upper-lobe pill highlight (like player_fish.png & clownfish.png)
    ctx.fillStyle = 'rgba(255,255,255,0.44)';
    ctx.beginPath();
    ctx.ellipse(-len * 0.56, -h * 0.56, len * 0.28, h * 0.14, 0.42, 0, Math.PI * 2);
    ctx.fill();

    // Tiny crisp highlight dot
    ctx.fillStyle = 'rgba(255,255,255,0.68)';
    ctx.beginPath();
    ctx.arc(-len * 0.78, -h * 0.42, 2.0, 0, Math.PI * 2);
    ctx.fill();

    // Clean, minimal curved fin creases (3 delicate lines — never cluttered!)
    ctx.strokeStyle = hexAlpha(richShade(pal.finCss, 0.48), 0.34);
    ctx.lineWidth = ow.fine;
    for (const a of [-0.34, 0, 0.34]) {
      ctx.beginPath();
      ctx.moveTo(-2, 0);
      const ex = -Math.cos(a) * len * 0.76;
      const ey = Math.sin(a) * h * 0.78;
      ctx.quadraticCurveTo(ex * 0.5, ey * 0.45, ex, ey);
      ctx.stroke();
    }

    ctx.restore();
  }

  traceTail();
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = ow.fin;
  ctx.stroke();
  ctx.restore();
}

// =============================================================================
// 2. Sculpted Cute Dorsal Fin (drawn in dorsal-local coords, spine anchor at 0,0)
// =============================================================================
export function drawDorsalFin(
  ctx: CanvasRenderingContext2D,
  entry: FishCatalogEntry,
  geom: FishBodyGeometry,
  silhouetted: boolean,
  weights?: FishOutlineWeights
): void {
  const ow = weights ?? getFishOutlineWeights(entry, geom);
  const pal = entry.palette;
  const rx = geom.rx;
  const fh =
    entry.finStyle === 'sail' || entry.bodyShape === 'banner_crest'
      ? 22
      : entry.finStyle === 'plume'
        ? 18.5
        : entry.finStyle === 'stubby'
          ? 12.5
          : 16;

  ctx.save();
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  const baseCol = silhouetted ? '#0B1D2E' : pal.finCss;
  const topCol = silhouetted ? '#0B1D2E' : mixHex(pal.finCss, lighten(pal.accentCss, 0.15), 0.35);

  const grad = ctx.createLinearGradient(0, 4, 0, -fh - 2);
  grad.addColorStop(0, silhouetted ? baseCol : richShade(baseCol, 0.14));
  grad.addColorStop(0.55, baseCol);
  grad.addColorStop(1, silhouetted ? topCol : lighten(topCol, 0.18));

  const traceDorsal = () => {
    ctx.beginPath();
    if (entry.finStyle === 'sail' || entry.bodyShape === 'banner_crest') {
      // Sweeping graceful rounded sail fin
      ctx.moveTo(-rx * 0.52, 4);
      ctx.bezierCurveTo(-rx * 0.42, -fh * 0.88, -rx * 0.12, -fh * 1.18, rx * 0.12, -fh * 0.94);
      ctx.bezierCurveTo(rx * 0.32, -fh * 0.72, rx * 0.46, -fh * 0.24, rx * 0.46, 4);
      ctx.closePath();
    } else if (entry.finStyle === 'spiky') {
      // Cute rounded-tip scalloped reef spines (soft & adorable, never jagged!)
      ctx.moveTo(-rx * 0.52, 4);
      ctx.bezierCurveTo(-rx * 0.52, -fh * 0.72, -rx * 0.32, -fh * 0.98, -rx * 0.22, -fh * 0.62);
      ctx.bezierCurveTo(-rx * 0.14, -fh * 1.1, rx * 0.08, -fh * 1.12, rx * 0.14, -fh * 0.64);
      ctx.bezierCurveTo(rx * 0.28, -fh * 0.96, rx * 0.48, -fh * 0.62, rx * 0.44, 4);
      ctx.closePath();
    } else if (entry.finStyle === 'plume') {
      // Fluffy wavy cartoon plumes
      ctx.moveTo(-rx * 0.54, 4);
      ctx.bezierCurveTo(-rx * 0.58, -fh * 0.78, -rx * 0.26, -fh * 1.12, -rx * 0.12, -fh * 0.74);
      ctx.bezierCurveTo(0, -fh * 1.16, rx * 0.28, -fh * 1.08, rx * 0.32, -fh * 0.62);
      ctx.bezierCurveTo(rx * 0.46, -fh * 0.68, rx * 0.5, -fh * 0.2, rx * 0.46, 4);
      ctx.closePath();
    } else if (entry.finStyle === 'stubby') {
      // Cute plump rounded shark/minnow fin
      ctx.moveTo(-rx * 0.36, 4);
      ctx.bezierCurveTo(-rx * 0.32, -fh * 0.96, rx * 0.08, -fh * 1.18, rx * 0.28, -fh * 0.6);
      ctx.bezierCurveTo(rx * 0.36, -fh * 0.3, rx * 0.38, -fh * 0.05, rx * 0.34, 4);
      ctx.closePath();
    } else {
      // 'wave' & 'winged': signature bouncy 2-lobe cartoon crest (like clownfish.png & player_fish.png!)
      ctx.moveTo(-rx * 0.54, 4);
      ctx.bezierCurveTo(-rx * 0.56, -fh * 0.68, -rx * 0.28, -fh * 0.84, -rx * 0.14, -fh * 0.72);
      ctx.bezierCurveTo(-rx * 0.02, -fh * 1.16, rx * 0.36, -fh * 1.06, rx * 0.44, -fh * 0.36);
      ctx.quadraticCurveTo(rx * 0.46, -fh * 0.06, rx * 0.44, 4);
      ctx.closePath();
    }
  };

  traceDorsal();
  ctx.fillStyle = grad;
  ctx.fill();

  if (!silhouetted) {
    ctx.save();
    traceDorsal();
    ctx.clip();

    // Soft glossy top-edge sheen ribbon (like clownfish.png!)
    ctx.strokeStyle = 'rgba(255,255,255,0.48)';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(-rx * 0.44, -fh * 0.38);
    ctx.quadraticCurveTo(rx * 0.06, -fh * 0.96, rx * 0.36, -fh * 0.44);
    ctx.stroke();

    // Minimal clean fin creases (just 2-3 soft arcs)
    ctx.strokeStyle = hexAlpha(richShade(pal.finCss, 0.44), 0.3);
    ctx.lineWidth = ow.fine;
    for (const frac of [-0.22, 0.04, 0.24]) {
      const bx = frac * rx;
      ctx.beginPath();
      ctx.moveTo(bx, 3);
      ctx.quadraticCurveTo(bx - 2.5, -fh * 0.42, bx - 4, -fh * 0.76);
      ctx.stroke();
    }
    ctx.restore();
  }

  traceDorsal();
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = ow.fin;
  ctx.stroke();
  ctx.restore();
}

// =============================================================================
// 3. Sculpted Cute Pectoral Fin (drawn in pec-local coords, gill pivot at 0,0)
// =============================================================================
export function drawPectoralFin(
  ctx: CanvasRenderingContext2D,
  entry: FishCatalogEntry,
  geom: FishBodyGeometry,
  silhouetted: boolean,
  weights?: FishOutlineWeights
): void {
  const ow = weights ?? getFishOutlineWeights(entry, geom);
  const pal = entry.palette;
  // Compact, adorable chubby paddle (matching clownfish.png's cute side fin!)
  const fw = Math.max(12.5, geom.rx * 0.36);
  const fh = Math.max(10.5, geom.ry * 0.44);

  ctx.save();
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  const baseCol = silhouetted ? '#0B1D2E' : pal.finCss;
  const tipCol = silhouetted ? '#0B1D2E' : mixHex(pal.finCss, pal.bellyCss, 0.32);

  const grad = ctx.createLinearGradient(2, -fh * 0.4, -fw, fh);
  grad.addColorStop(0, silhouetted ? baseCol : lighten(baseCol, 0.22));
  grad.addColorStop(0.58, baseCol);
  grad.addColorStop(1, silhouetted ? tipCol : richShade(baseCol, 0.22));

  const tracePec = () => {
    ctx.beginPath();
    ctx.moveTo(1.5, -2.5);
    ctx.bezierCurveTo(-fw * 0.24, -fh * 0.56, -fw * 0.94, -fh * 0.42, -fw * 0.98, fh * 0.16);
    ctx.bezierCurveTo(-fw * 1.02, fh * 0.78, -fw * 0.44, fh * 0.98, 0.5, fh * 0.46);
    ctx.quadraticCurveTo(4, fh * 0.12, 1.5, -2.5);
    ctx.closePath();
  };

  tracePec();
  ctx.fillStyle = grad;
  ctx.fill();

  if (!silhouetted) {
    ctx.save();
    tracePec();
    ctx.clip();

    // Crisp little glossy highlight along upper curve
    ctx.fillStyle = 'rgba(255,255,255,0.42)';
    ctx.beginPath();
    ctx.ellipse(-fw * 0.44, -fh * 0.08, fw * 0.28, fh * 0.15, -0.25, 0, Math.PI * 2);
    ctx.fill();

    // 2 delicate fin creases
    ctx.strokeStyle = hexAlpha(richShade(pal.finCss, 0.45), 0.32);
    ctx.lineWidth = ow.fine;
    for (const frac of [0.16, 0.52]) {
      ctx.beginPath();
      ctx.moveTo(0, 1);
      ctx.quadraticCurveTo(-fw * 0.42, fh * (frac * 0.48), -fw * 0.76, fh * (frac - 0.05));
      ctx.stroke();
    }
    ctx.restore();
  }

  tracePec();
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = ow.fin;
  ctx.stroke();
  ctx.restore();
}

// =============================================================================
// 4. Main Body + Ventral/Anal Fins + Cel Shading + Patterns + Super-Cute Face
// =============================================================================
export function drawBodyAndFace(
  ctx: CanvasRenderingContext2D,
  entry: FishCatalogEntry,
  geom: FishBodyGeometry,
  silhouetted: boolean,
  weights?: FishOutlineWeights
): void {
  const ow = weights ?? getFishOutlineWeights(entry, geom);
  const { rx, ry, eyeX, eyeY, eyeR, mouthX, mouthY } = geom;
  const pal = entry.palette;
  const h = entry.dexNumber;

  ctx.save();
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // --- A. Sculpted Cute Ventral / Pelvic & Anal Fins (behind body) ---
  const finBase = silhouetted ? '#0B1D2E' : pal.finCss;
  const finDeep = silhouetted ? '#0B1D2E' : richShade(pal.finCss, 0.24);

  const drawLowerFin = (fx: number, fy: number, w: number, drop: number, tilt: number) => {
    ctx.save();
    ctx.translate(fx, fy);
    ctx.rotate(tilt);
    const g = ctx.createLinearGradient(0, -2, 0, drop);
    g.addColorStop(0, finBase);
    g.addColorStop(1, finDeep);

    const traceLower = () => {
      ctx.beginPath();
      ctx.moveTo(-w * 0.52, -2);
      ctx.bezierCurveTo(-w * 0.6, drop * 0.94, w * 0.24, drop * 1.12, w * 0.5, drop * 0.38);
      ctx.quadraticCurveTo(w * 0.56, 0, w * 0.4, -2);
      ctx.closePath();
    };

    traceLower();
    ctx.fillStyle = g;
    ctx.fill();

    if (!silhouetted) {
      ctx.save();
      traceLower();
      ctx.clip();
      ctx.fillStyle = 'rgba(255,255,255,0.28)';
      ctx.beginPath();
      ctx.ellipse(-w * 0.1, drop * 0.26, w * 0.24, drop * 0.16, 0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    traceLower();
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = ow.fin;
    ctx.stroke();
    ctx.restore();
  };

  // Compact adorable anal + pelvic paddles tucked neatly under belly
  drawLowerFin(-rx * 0.34, ry * 0.78, rx * 0.36, 10, 0.14);
  drawLowerFin(rx * 0.14, ry * 0.84, rx * 0.28, 9, -0.2);

  // --- B. Optional Puffer Spines (cute rounded-tip cartoon spikes behind outline) ---
  if (entry.bodyShape === 'puffer_round') {
    ctx.fillStyle = silhouetted ? '#0B1D2E' : lighten(pal.accentCss, 0.16);
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = ow.detail;
    const spineAngles = [-2.55, -2.15, -1.75, -1.35, -0.95, 1.15, 1.58, 2.02, 2.45];
    for (const a of spineAngles) {
      const bx = Math.cos(a) * (rx * 0.92);
      const by = Math.sin(a) * (ry * 0.92);
      const tx = Math.cos(a) * (rx * 1.14);
      const ty = Math.sin(a) * (ry * 1.14);
      const px = -Math.sin(a) * 3.4;
      const py = Math.cos(a) * 3.4;
      ctx.beginPath();
      ctx.moveTo(bx + px, by + py);
      ctx.quadraticCurveTo(tx, ty, bx - px, by - py);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
  }

  // --- C. Optional Bioluminescent Lantern Lure Antenna ---
  if (entry.bodyShape === 'lantern_deep') {
    const baseX = rx * 0.34;
    const baseY = -ry * 0.82;
    const tipX = rx * 0.9;
    const tipY = -ry * 0.96;
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = ow.body * 1.55;
    ctx.beginPath();
    ctx.moveTo(baseX, baseY);
    ctx.bezierCurveTo(rx * 0.48, -ry * 1.44, rx * 0.94, -ry * 1.38, tipX, tipY);
    ctx.stroke();

    ctx.strokeStyle = silhouetted ? '#0E2438' : pal.finCss;
    ctx.lineWidth = ow.detail;
    ctx.stroke();

    if (!silhouetted) {
      const orbGlow = ctx.createRadialGradient(tipX, tipY, 1, tipX, tipY, 11);
      orbGlow.addColorStop(0, '#FFFFFF');
      orbGlow.addColorStop(0.45, hexAlpha(pal.glowCss, 0.85));
      orbGlow.addColorStop(1, hexAlpha(pal.glowCss, 0));
      ctx.fillStyle = orbGlow;
      ctx.beginPath();
      ctx.arc(tipX, tipY, 11, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = silhouetted ? '#142F47' : lighten(pal.glowCss, 0.45);
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = ow.eye;
    ctx.beginPath();
    ctx.arc(tipX, tipY, 4.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // --- D. Main Body Base Fill (Rich, Vivid Cartoon Cel-Gradient) ---
  traceBodyPath(ctx, entry.bodyShape, rx, ry);
  if (silhouetted) {
    ctx.fillStyle = '#0E2438';
    ctx.fill();
  } else {
    const bodyGrad = ctx.createLinearGradient(0, -ry, 0, ry);
    bodyGrad.addColorStop(0, lighten(pal.bodyCss, 0.24));
    bodyGrad.addColorStop(0.48, pal.bodyCss);
    bodyGrad.addColorStop(1, richShade(pal.bodyCss, 0.24));
    ctx.fillStyle = bodyGrad;
    ctx.fill();

    // --- E. Clipped Interior Details (Belly, Patterns, Scales, Cel-Shadow, Gloss) ---
    ctx.save();
    traceBodyPath(ctx, entry.bodyShape, rx, ry);
    ctx.clip();

    // 1. Soft Warm Belly Counter-Shading (clean lighter chest & belly)
    const bellyGrad = ctx.createRadialGradient(
      rx * 0.14,
      ry * 0.68,
      2,
      rx * 0.1,
      ry * 0.66,
      rx * 0.92
    );
    bellyGrad.addColorStop(0, hexAlpha(pal.bellyCss, 0.92));
    bellyGrad.addColorStop(0.58, hexAlpha(pal.bellyCss, 0.55));
    bellyGrad.addColorStop(1, hexAlpha(pal.bellyCss, 0));
    ctx.fillStyle = bellyGrad;
    ctx.beginPath();
    ctx.ellipse(rx * 0.1, ry * 0.72, rx * 0.95, ry * 0.62, 0, 0, Math.PI * 2);
    ctx.fill();

    // 2. Clean Scalloped Cartoon Scales (only on rear flank so face stays crisp like player_fish.png!)
    const showScales =
      entry.bodyShape !== 'shark_torpedo' &&
      entry.bodyShape !== 'ray_glide' &&
      entry.bodyShape !== 'puffer_round' &&
      entry.pattern !== 'stripes' &&
      h % 3 !== 0;
    if (showScales) {
      const scaleR = Math.max(4.8, ry * 0.23);
      ctx.lineWidth = ow.fine;
      for (let row = -1; row <= 1; row++) {
        const sy = row * scaleR * 1.12 - ry * 0.02;
        const offsetX = row % 2 === 0 ? 0 : scaleR * 0.62;
        for (let col = -3; col <= -1; col++) {
          const sx = col * scaleR * 1.28 + offsetX;
          ctx.fillStyle = 'rgba(255,255,255,0.16)';
          ctx.beginPath();
          ctx.arc(sx, sy, scaleR * 0.68, -Math.PI * 0.44, Math.PI * 0.44);
          ctx.fill();

          ctx.strokeStyle = hexAlpha(richShade(pal.bodyCss, 0.42), 0.24);
          ctx.beginPath();
          ctx.arc(sx, sy, scaleR * 0.68, -Math.PI * 0.42, Math.PI * 0.42);
          ctx.stroke();
        }
      }
    }

    // 3. Clean Vector Toon Species Pattern Markings
    drawSpeciesPattern(ctx, entry, rx, ry);

    // 4. Plush Cel-Shaded Underside Shadow Crescent (rich hue-shifted depth, never muddy!)
    ctx.save();
    ctx.fillStyle = hexAlpha(richShade(pal.bodyCss, 0.46), 0.34);
    ctx.beginPath();
    ctx.ellipse(0, ry * 0.92, rx * 1.08, ry * 0.42, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // 5. Crisp Cartoon Glossy Top Specular Ribbon + Cute Pill Dot (matching clownfish.png!)
    const glossGrad = ctx.createLinearGradient(0, -ry * 0.94, 0, -ry * 0.28);
    glossGrad.addColorStop(0, 'rgba(255,255,255,0.56)');
    glossGrad.addColorStop(0.7, 'rgba(255,255,255,0.22)');
    glossGrad.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = glossGrad;
    ctx.beginPath();
    ctx.moveTo(-rx * 0.44, -ry * 0.46);
    ctx.bezierCurveTo(-rx * 0.16, -ry * 0.88, rx * 0.36, -ry * 0.92, rx * 0.62, -ry * 0.48);
    ctx.bezierCurveTo(rx * 0.34, -ry * 0.66, -rx * 0.12, -ry * 0.64, -rx * 0.44, -ry * 0.46);
    ctx.closePath();
    ctx.fill();

    // Cute crisp oval highlight pill on upper back
    ctx.fillStyle = 'rgba(255,255,255,0.68)';
    ctx.beginPath();
    ctx.ellipse(-rx * 0.12, -ry * 0.7, rx * 0.16, ry * 0.085, -0.14, 0, Math.PI * 2);
    ctx.fill();

    // Tiny crisp secondary sparkle dot
    ctx.fillStyle = 'rgba(255,255,255,0.72)';
    ctx.beginPath();
    ctx.ellipse(-rx * 0.36, -ry * 0.56, rx * 0.065, ry * 0.048, -0.35, 0, Math.PI * 2);
    ctx.fill();

    // 6. Subtle Gill Curve (or 3 clean shark gill slits)
    if (entry.bodyShape === 'shark_torpedo') {
      ctx.strokeStyle = hexAlpha(OUTLINE, 0.46);
      ctx.lineWidth = ow.fine * 1.25;
      for (let g = 0; g < 3; g++) {
        const gx = rx * 0.14 - g * 4.0;
        ctx.beginPath();
        ctx.arc(gx, ry * 0.06, ry * 0.28, -0.42, 0.52);
        ctx.stroke();
      }
    } else {
      ctx.strokeStyle = hexAlpha(richShade(pal.bodyCss, 0.45), 0.28);
      ctx.lineWidth = ow.fine * 1.2;
      ctx.beginPath();
      ctx.arc(rx * 0.22, ry * 0.04, ry * 0.48, Math.PI * 0.74, Math.PI * 1.22);
      ctx.stroke();
    }

    ctx.restore();
  }

  // --- F. Clean, Consistent Bold Vector Toon Body Outline ---
  traceBodyPath(ctx, entry.bodyShape, rx, ry);
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = ow.body;
  ctx.stroke();

  // --- G. Super-Cute Expressive Face (skip when silhouetted) ---
  if (!silhouetted) {
    drawCuteFace(ctx, entry, eyeX, eyeY, eyeR, mouthX, mouthY, rx, ry, ow);
  }

  ctx.restore();
}

function drawSpeciesPattern(
  ctx: CanvasRenderingContext2D,
  entry: FishCatalogEntry,
  rx: number,
  ry: number
): void {
  const pal = entry.palette;
  ctx.save();

  if (entry.pattern === 'stripes') {
    // Clean, smooth clownfish-style curved bands (crisp & vivid, no muddy outlines!)
    const stripeXs = [-rx * 0.44, -rx * 0.04, rx * 0.26];
    for (let i = 0; i < stripeXs.length; i++) {
      const sx = stripeXs[i];
      const sw = i === 1 ? rx * 0.21 : rx * 0.16;
      ctx.beginPath();
      ctx.moveTo(sx - sw * 0.32, -ry * 1.15);
      ctx.quadraticCurveTo(sx + sw * 0.62, 0, sx - sw * 0.32, ry * 1.15);
      ctx.lineTo(sx - sw * 1.0, ry * 1.15);
      ctx.quadraticCurveTo(sx - sw * 0.08, 0, sx - sw * 1.0, -ry * 1.15);
      ctx.closePath();

      ctx.fillStyle = hexAlpha(pal.accentCss, 0.92);
      ctx.fill();
      ctx.strokeStyle = hexAlpha(richShade(pal.bodyCss, 0.35), 0.26);
      ctx.lineWidth = 1.3;
      ctx.stroke();
    }
  } else if (entry.pattern === 'spots') {
    // Adorable soft cartoon polka-dots with pastel rim & glossy highlight
    const spots: [number, number, number][] = [
      [-rx * 0.5, -ry * 0.22, Math.min(5.2, ry * 0.22)],
      [-rx * 0.18, -ry * 0.38, Math.min(6.0, ry * 0.25)],
      [-rx * 0.26, ry * 0.14, Math.min(4.6, ry * 0.19)],
      [rx * 0.04, -ry * 0.22, Math.min(4.8, ry * 0.2)],
      [-rx * 0.66, ry * 0.06, Math.min(3.6, ry * 0.16)],
    ];
    for (const [px, py, pr] of spots) {
      ctx.fillStyle = hexAlpha(pal.accentCss, 0.9);
      ctx.beginPath();
      ctx.arc(px, py, pr, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = 'rgba(255,255,255,0.42)';
      ctx.beginPath();
      ctx.arc(px - pr * 0.26, py - pr * 0.26, pr * 0.34, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (entry.pattern === 'biolum') {
    // Glowing bioluminescent fairy pearls & constellation freckles
    const pts: [number, number, number][] = [
      [-rx * 0.52, -ry * 0.16, 3.6],
      [-rx * 0.3, -ry * 0.36, 4.4],
      [-rx * 0.1, -ry * 0.24, 3.8],
      [-rx * 0.42, ry * 0.16, 3.2],
      [-rx * 0.18, ry * 0.2, 3.6],
      [rx * 0.02, -ry * 0.02, 3.2],
    ];
    for (const [px, py, pr] of pts) {
      const g = ctx.createRadialGradient(px, py, 0.5, px, py, pr * 2.1);
      g.addColorStop(0, '#FFFFFF');
      g.addColorStop(0.38, hexAlpha(pal.glowCss, 0.92));
      g.addColorStop(1, hexAlpha(pal.glowCss, 0));
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(px, py, pr * 2.1, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (entry.pattern === 'chevron') {
    // Smooth candy-curved cartoon chevrons
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    for (const sx of [-rx * 0.46, -rx * 0.14, rx * 0.14]) {
      ctx.strokeStyle = hexAlpha(pal.accentCss, 0.9);
      ctx.lineWidth = 4.6;
      ctx.beginPath();
      ctx.moveTo(sx - 5.5, -ry * 0.66);
      ctx.quadraticCurveTo(sx + 5.5, 0, sx - 5.5, ry * 0.66);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(255,255,255,0.34)';
      ctx.lineWidth = 1.6;
      ctx.stroke();
    }
  } else if (entry.pattern === 'saddle') {
    // Clean, plush upper saddle cap with soft rounded edge
    const g = ctx.createLinearGradient(0, -ry, 0, ry * 0.05);
    g.addColorStop(0, hexAlpha(pal.accentCss, 0.92));
    g.addColorStop(1, hexAlpha(mixHex(pal.accentCss, pal.bodyCss, 0.35), 0.72));
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(-rx * 0.12, -ry * 0.54, rx * 0.56, ry * 0.54, -0.06, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.42)';
    ctx.lineWidth = 1.8;
    ctx.stroke();
  } else if (entry.pattern === 'sunburst') {
    // Soft pastel dorsal sun-rays fanning cleanly across the flank
    const cx = -rx * 0.14;
    const cy = -ry * 0.1;
    ctx.fillStyle = hexAlpha(pal.accentCss, 0.38);
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2 - 0.35;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, rx * 0.82, a, a + 0.28);
      ctx.closePath();
      ctx.fill();
    }
  } else if (entry.pattern === 'mosaic') {
    // Cute soft pastel scallop/heart-drop shimmer patches (clean & cohesive!)
    const patches: [number, number, number][] = [
      [-rx * 0.48, -ry * 0.16, 5.2],
      [-rx * 0.22, -ry * 0.34, 5.8],
      [-rx * 0.26, ry * 0.12, 4.8],
      [-rx * 0.02, -ry * 0.14, 5.0],
    ];
    for (const [dx, dy, dr] of patches) {
      ctx.fillStyle = hexAlpha(pal.accentCss, 0.78);
      ctx.beginPath();
      ctx.ellipse(dx, dy, dr * 1.15, dr * 0.85, -0.15, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.36)';
      ctx.beginPath();
      ctx.ellipse(dx - dr * 0.22, dy - dr * 0.2, dr * 0.42, dr * 0.28, -0.2, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    // 'gradient': lush tropical ombré dorsal blush + cute pearl shimmer freckles
    const grad = ctx.createLinearGradient(-rx * 0.8, -ry, rx * 0.4, ry * 0.5);
    grad.addColorStop(0, hexAlpha(pal.accentCss, 0.74));
    grad.addColorStop(0.55, hexAlpha(pal.accentCss, 0.26));
    grad.addColorStop(1, hexAlpha(pal.accentCss, 0));
    ctx.fillStyle = grad;
    ctx.fillRect(-rx, -ry, rx * 2, ry * 2);

    ctx.fillStyle = 'rgba(255,255,255,0.52)';
    ctx.beginPath();
    ctx.arc(-rx * 0.34, -ry * 0.28, 2.4, 0, Math.PI * 2);
    ctx.arc(-rx * 0.18, -ry * 0.38, 1.9, 0, Math.PI * 2);
    ctx.arc(-rx * 0.04, -ry * 0.26, 2.1, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

function drawSingleCuteEye(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  erX: number,
  erY: number,
  irisGlow: string,
  isPred: boolean,
  ow: FishOutlineWeights,
  isFarEye: boolean,
  hasLashes: boolean
): void {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(isFarEye ? 0.03 : -0.04);

  // Clean white sclera oval
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.ellipse(0, 0, erX, erY, 0, 0, Math.PI * 2);
  ctx.fill();

  // Clipped interior of eye
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(0, 0, Math.max(1, erX - 0.35), Math.max(1, erY - 0.35), 0, 0, Math.PI * 2);
  ctx.clip();

  // Subtle cool sky-blue upper sclera reflection
  ctx.fillStyle = 'rgba(182, 224, 255, 0.3)';
  ctx.beginPath();
  ctx.ellipse(0, -erY * 0.48, erX * 1.05, erY * 0.68, 0, 0, Math.PI * 2);
  ctx.fill();

  // Glossy deep iris (slightly shifted forward toward snout like minnow.png)
  const ix = erX * (isFarEye ? 0.04 : 0.1);
  const iy = erY * 0.02;
  const irX = erX * 0.8;
  const irY = erY * 0.82;

  const irisGrad = ctx.createLinearGradient(ix, iy - irY, ix, iy + irY);
  irisGrad.addColorStop(0, '#07112B');
  irisGrad.addColorStop(0.52, '#102B5C');
  irisGrad.addColorStop(0.82, mixHex('#1B5699', irisGlow, 0.6));
  irisGrad.addColorStop(1, lighten(irisGlow, 0.38));
  ctx.fillStyle = irisGrad;
  ctx.beginPath();
  ctx.ellipse(ix, iy, irX, irY, 0, 0, Math.PI * 2);
  ctx.fill();

  // Deep velvety glossy pupil
  ctx.fillStyle = '#050B20';
  ctx.beginPath();
  ctx.ellipse(ix + irX * 0.04, iy - irY * 0.05, irX * 0.56, irY * 0.56, 0, 0, Math.PI * 2);
  ctx.fill();

  // Luminous lower-rim iris bounce crescent (sparkling cartoon jewel eye like minnow.png!)
  ctx.fillStyle = hexAlpha(lighten(irisGlow, 0.48), 0.86);
  ctx.beginPath();
  ctx.ellipse(ix + irX * 0.02, iy + irY * 0.55, irX * 0.52, irY * 0.22, 0, 0, Math.PI * 2);
  ctx.fill();

  // Crisp White Catchlights (matching minnow.png's bright upper-right + tiny secondary sparkles)
  ctx.fillStyle = '#FFFFFF';
  // 1. Primary juicy upper-right glossy oval
  ctx.beginPath();
  ctx.ellipse(
    ix + irX * 0.22,
    iy - irY * 0.34,
    irX * 0.32,
    irY * 0.26,
    0.25,
    0,
    Math.PI * 2
  );
  ctx.fill();
  // 2. Crisp small upper-left sparkle dot
  ctx.beginPath();
  ctx.arc(ix - irX * 0.34, iy - irY * 0.2, Math.min(irX, irY) * 0.16, 0, Math.PI * 2);
  ctx.fill();
  // 3. Tiny bright lower-left bounce sparkle
  ctx.beginPath();
  ctx.arc(ix - irX * 0.22, iy + irY * 0.36, Math.min(irX, irY) * 0.11, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore(); // end eye clip

  // Crisp cartoon eye outline
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = isFarEye ? ow.eye * 0.92 : ow.eye;
  ctx.beginPath();
  ctx.ellipse(0, 0, erX, erY, 0, 0, Math.PI * 2);
  ctx.stroke();

  // Slightly thicker upper lash/lid arc for soft, expressive warmth
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = isFarEye ? ow.eye : ow.eyeLid;
  ctx.beginPath();
  ctx.ellipse(0, 0, erX, erY, 0, Math.PI * 1.08, Math.PI * 1.92);
  ctx.stroke();

  // Optional delicate curved eyelashes on ~30% of friendly fish (near eye only)
  if (!isFarEye && !isPred && hasLashes) {
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = ow.detail * 0.9;
    ctx.beginPath();
    ctx.moveTo(-erX * 0.84, -erY * 0.44);
    ctx.quadraticCurveTo(-erX * 1.12, -erY * 0.66, -erX * 1.16, -erY * 0.42);
    ctx.moveTo(-erX * 0.94, -erY * 0.14);
    ctx.quadraticCurveTo(-erX * 1.2, -erY * 0.26, -erX * 1.22, -erY * 0.06);
    ctx.stroke();
  }

  ctx.restore();
}

function drawCuteFace(
  ctx: CanvasRenderingContext2D,
  entry: FishCatalogEntry,
  ex: number,
  ey: number,
  er: number,
  mx: number,
  my: number,
  rx: number,
  ry: number,
  ow: FishOutlineWeights
): void {
  const pal = entry.palette;
  const h = entry.dexNumber;
  const isPred = entry.predator;

  const erX = er * 0.9;
  const erY = er * 1.0;

  // 3/4-view far-side eye peeking cleanly near the front contour (like minnow.png & pufferfish!)
  const isTaperedSnout =
    entry.bodyShape === 'butterfly_kite' ||
    entry.bodyShape === 'banner_crest' ||
    entry.bodyShape === 'trigger_wedge';
  const farEx = rx * (isTaperedSnout ? 0.84 : 0.87);
  const farEy = ey + ry * 0.02;
  const farErX = erX * 0.5;
  const farErY = erY * 0.9;

  const irisGlow = isPred ? '#FFC44D' : mixHex(pal.glowCss, '#66ECFF', 0.52);
  const hasLashes = !isPred && (h * 17) % 6 < 2;

  // 1. Soft Rosy Cheeks under BOTH eyes (clipped inside body silhouette so they never bleed out!)
  ctx.save();
  traceBodyPath(ctx, entry.bodyShape, rx, ry);
  ctx.clip();

  const drawBlush = (bx: number, by: number, brx: number, bry: number, alphaScale: number) => {
    const blushGrad = ctx.createRadialGradient(bx, by, 0.5, bx, by, brx);
    blushGrad.addColorStop(
      0,
      `rgba(255, 96, 138, ${(isPred ? 0.45 : 0.72) * alphaScale})`
    );
    blushGrad.addColorStop(
      0.58,
      `rgba(255, 112, 152, ${(isPred ? 0.2 : 0.36) * alphaScale})`
    );
    blushGrad.addColorStop(1, 'rgba(255, 112, 152, 0)');
    ctx.fillStyle = blushGrad;
    ctx.beginPath();
    ctx.ellipse(bx, by, brx, bry, -0.04, 0, Math.PI * 2);
    ctx.fill();
  };

  // Near-side rosy cheek neatly below near eye
  drawBlush(
    ex - erX * 0.14,
    Math.min(ry * 0.68, ey + erY * 1.32),
    erX * 0.76,
    erY * 0.35,
    1.0
  );
  // Far-side rosy cheek neatly below far eye
  drawBlush(
    farEx + farErX * 0.08,
    Math.min(ry * 0.68, farEy + farErY * 1.32),
    farErX * 0.85,
    farErY * 0.34,
    0.88
  );

  ctx.restore();

  // 2. Cute 3/4 Far-Side Eye (drawn cleanly inside front face contour)
  drawSingleCuteEye(ctx, farEx, farEy, farErX, farErY, irisGlow, isPred, ow, true, false);

  // 3. Main Near-Side Glossy Cartoon Eye
  drawSingleCuteEye(ctx, ex, ey, erX, erY, irisGlow, isPred, ow, false, hasLashes);

  // 4. Cheeky Expressive Brows for Predators (and subtle cute brow on puffer_round)
  if (isPred) {
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = ow.eye;
    ctx.beginPath();
    // Near brow angled down toward nose
    ctx.moveTo(ex - erX * 0.72, ey - erY * 1.1);
    ctx.quadraticCurveTo(ex + erX * 0.1, ey - erY * 0.92, ex + erX * 0.74, ey - erY * 0.74);
    // Far brow angled down toward center
    ctx.moveTo(farEx - farErX * 0.72, farEy - farErY * 0.78);
    ctx.quadraticCurveTo(farEx, farEy - farErY * 0.96, farEx + farErX * 0.66, farEy - farErY * 1.06);
    ctx.stroke();
  } else if (entry.bodyShape === 'puffer_round') {
    // Tiny soft raised brow arches matching the adorable orange pufferfish
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = ow.detail * 0.88;
    ctx.beginPath();
    ctx.moveTo(ex - erX * 0.45, ey - erY * 1.18);
    ctx.quadraticCurveTo(ex + erX * 0.05, ey - erY * 1.34, ex + erX * 0.45, ey - erY * 1.16);
    ctx.stroke();
  }

  // 5. Clean, Cute Curved Smile placed clearly BELOW both eyes and slightly forward toward the snout
  const nearRightX = ex + erX + ow.eye * 0.5;
  const farLeftX = farEx - farErX - ow.eye * 0.5;
  const eyeGap = Math.max(4.5, farLeftX - nearRightX);
  const smileX = nearRightX + eyeGap * 0.55;
  const eyeBottomY = Math.max(ey + erY, farEy + farErY) + ow.eye * 0.55;
  const smileY = Math.min(ry * 0.54, Math.max(my, eyeBottomY + Math.max(2.8, ry * 0.12)));

  ctx.strokeStyle = OUTLINE;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  if (isPred) {
    // Cheeky predator grin cleanly positioned below the eyes with clear separation
    const halfW = Math.min(4.6, Math.max(3.2, eyeGap * 0.46));
    ctx.lineWidth = ow.eye * 0.9;
    ctx.beginPath();
    ctx.moveTo(smileX - halfW, smileY - 0.6);
    ctx.quadraticCurveTo(smileX, smileY + 3.1, smileX + halfW, smileY - 0.7);
    ctx.stroke();

    // Two tiny crisp white cartoon fangs
    ctx.fillStyle = '#FFFFFF';
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = ow.fine;
    const fangSpan = halfW * 0.58;
    for (const fx of [smileX - fangSpan * 0.55, smileX + fangSpan * 0.55]) {
      ctx.beginPath();
      ctx.moveTo(fx - 1.35, smileY + 0.5);
      ctx.lineTo(fx, smileY + 3.1);
      ctx.lineTo(fx + 1.35, smileY + 0.5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
  } else {
    // Signature tiny cute U-smile with clear breathing room below both eyes
    const halfW = Math.min(entry.bodyShape === 'puffer_round' ? 2.5 : 2.85, eyeGap * 0.36);
    ctx.lineWidth = ow.eye * 0.9;
    ctx.beginPath();
    ctx.moveTo(smileX - halfW, smileY - 0.6);
    ctx.quadraticCurveTo(smileX, smileY + 2.5, smileX + halfW, smileY - 0.6);
    ctx.stroke();
  }
}

// =============================================================================
// 5. Open Chomp Jaw Overlay (wide happy mouth when eating / fierce jaw for predators)
// =============================================================================
export function drawChompJaw(
  ctx: CanvasRenderingContext2D,
  isPredator: boolean,
  weights?: FishOutlineWeights
): void {
  const jawOutline = weights ? weights.fin : 1.75;
  const toothOutline = weights ? weights.fine : 1.0;

  ctx.save();
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  if (isPredator) {
    // Fierce cartoon chomp oval with crisp upper teeth
    ctx.fillStyle = '#6B1332';
    ctx.beginPath();
    ctx.ellipse(-2, 1, 8.6, 7.2, -0.1, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    ctx.clip();
    ctx.fillStyle = '#FF7BA8';
    ctx.beginPath();
    ctx.ellipse(-3.5, 5.4, 6.2, 4.0, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#FFFFFF';
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = toothOutline;
    for (const tx of [-6.8, -2.4, 2]) {
      ctx.beginPath();
      ctx.moveTo(tx - 1.9, -5.2);
      ctx.lineTo(tx, -1);
      ctx.lineTo(tx + 1.9, -5.2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();

    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = jawOutline;
    ctx.beginPath();
    ctx.ellipse(-2, 1, 8.6, 7.2, -0.1, 0, Math.PI * 2);
    ctx.stroke();
  } else {
    // Wide joyful D-shaped happy chomp smile with rosy cartoon tongue!
    const traceHappyMouth = () => {
      ctx.beginPath();
      ctx.moveTo(-9.5, -2.2);
      ctx.quadraticCurveTo(-1.5, -4.6, 6.2, -2.0);
      ctx.bezierCurveTo(6.6, 5.6, -1.5, 8.4, -5.6, 7.4);
      ctx.bezierCurveTo(-9.2, 6.4, -10.2, 1.8, -9.5, -2.2);
      ctx.closePath();
    };
    traceHappyMouth();
    ctx.fillStyle = '#8C1D44';
    ctx.fill();

    ctx.save();
    traceHappyMouth();
    ctx.clip();
    ctx.fillStyle = '#FF82B0';
    ctx.beginPath();
    ctx.ellipse(-2.0, 5.6, 6.2, 3.8, -0.05, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    traceHappyMouth();
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = jawOutline;
    ctx.stroke();
  }
  ctx.restore();
}

// =============================================================================
// 6. Periodic Blink & Happy Chomp Eye Overlays (drawn centered at local 18, -4)
// =============================================================================
export const FACE_OVERLAY_PIVOT_X = 18;
export const FACE_OVERLAY_PIVOT_Y = -4;

function getDualEyeMetrics(entry: FishCatalogEntry, geom: FishBodyGeometry) {
  const erX = geom.eyeR * 0.9;
  const erY = geom.eyeR * 1.0;
  const isTaperedSnout =
    entry.bodyShape === 'butterfly_kite' ||
    entry.bodyShape === 'banner_crest' ||
    entry.bodyShape === 'trigger_wedge';
  const farEx = geom.rx * (isTaperedSnout ? 0.84 : 0.87);
  const farEy = geom.eyeY + geom.ry * 0.02;
  const farErX = erX * 0.5;
  const farErY = erY * 0.9;
  return {
    nearX: geom.eyeX - FACE_OVERLAY_PIVOT_X,
    nearY: geom.eyeY - FACE_OVERLAY_PIVOT_Y,
    erX,
    erY,
    farX: farEx - FACE_OVERLAY_PIVOT_X,
    farY: farEy - FACE_OVERLAY_PIVOT_Y,
    farErX,
    farErY,
  };
}

export function drawFaceBlinkOverlay(
  ctx: CanvasRenderingContext2D,
  entry: FishCatalogEntry,
  geom: FishBodyGeometry,
  weights?: FishOutlineWeights
): void {
  const ow = weights ?? getFishOutlineWeights(entry, geom);
  const m = getDualEyeMetrics(entry, geom);
  const lidColor = lighten(entry.palette.bodyCss, 0.08);

  ctx.save();
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  const drawClosedEye = (cx: number, cy: number, rx: number, ry: number, isFar: boolean) => {
    // Body-colored eyelid patch cleanly covering the open eye
    ctx.fillStyle = lidColor;
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx + ow.eye * 0.75, ry + ow.eye * 0.75, 0, 0, Math.PI * 2);
    ctx.fill();

    // Cute gently curved closed blink lid line
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = isFar ? ow.eye * 1.05 : ow.eyeLid * 1.15;
    ctx.beginPath();
    ctx.moveTo(cx - rx * 0.85, cy + ry * 0.08);
    ctx.quadraticCurveTo(cx, cy + ry * 0.55, cx + rx * 0.85, cy + ry * 0.06);
    ctx.stroke();
  };

  drawClosedEye(m.farX, m.farY, m.farErX, m.farErY, true);
  drawClosedEye(m.nearX, m.nearY, m.erX, m.erY, false);
  ctx.restore();
}

export function drawFaceHappyEyesOverlay(
  ctx: CanvasRenderingContext2D,
  entry: FishCatalogEntry,
  geom: FishBodyGeometry,
  weights?: FishOutlineWeights
): void {
  const ow = weights ?? getFishOutlineWeights(entry, geom);
  const m = getDualEyeMetrics(entry, geom);
  const lidColor = lighten(entry.palette.bodyCss, 0.08);

  ctx.save();
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  const drawHappySquint = (cx: number, cy: number, rx: number, ry: number, isFar: boolean) => {
    // Cover open eye cleanly
    ctx.fillStyle = lidColor;
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx + ow.eye * 0.75, ry + ow.eye * 0.75, 0, 0, Math.PI * 2);
    ctx.fill();

    // Extra joyful rosy blush lift under the squint
    ctx.fillStyle = 'rgba(255, 96, 138, 0.45)';
    ctx.beginPath();
    ctx.ellipse(cx, cy + ry * 0.82, rx * 0.75, ry * 0.34, 0, 0, Math.PI * 2);
    ctx.fill();

    // Joyful upward '^' happy squinting arch!
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = isFar ? ow.eye * 1.1 : ow.eyeLid * 1.25;
    ctx.beginPath();
    ctx.moveTo(cx - rx * 0.82, cy + ry * 0.22);
    ctx.quadraticCurveTo(cx, cy - ry * 0.78, cx + rx * 0.82, cy + ry * 0.22);
    ctx.stroke();
  };

  drawHappySquint(m.farX, m.farY, m.farErX, m.farErY, true);
  drawHappySquint(m.nearX, m.nearY, m.erX, m.erY, false);
  ctx.restore();
}

// =============================================================================
// Composite Thumbnail Renderer for FishDex Cards (crisp 2x supersampled)
// =============================================================================
export function paintFishThumbnail(
  canvas: HTMLCanvasElement,
  entry: FishCatalogEntry,
  silhouetted: boolean
): void {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const w = canvas.width;
  const h = canvas.height;
  ctx.clearRect(0, 0, w, h);

  const geom = getFishGeometry(entry);

  // Compute uniform scale so any fish shape + tail + dorsal fits comfortably with clean margin
  const totalW = geom.rx * 2.15 + Math.max(20, geom.rx * 0.62) + 16;
  const totalH = geom.ry * 2.2 + 40;
  const scale = Math.min((w * 0.8) / totalW, (h * 0.78) / totalH);

  // Consistent thumbnail outline weight (~1.65 CSS px on 2x FishDex canvas)
  const thumbWeights = getFishOutlineWeights(entry, geom, 3.2 / Math.max(0.5, scale));

  ctx.save();
  // Slight rightward shift so the tail on the left balances visually, centered vertically
  ctx.translate(w * 0.54, h * 0.52);
  ctx.scale(scale, scale);

  // Subtle bioluminescent halo behind glowing species in FishDex
  if (!silhouetted && entry.bioluminescent) {
    const aura = ctx.createRadialGradient(
      0,
      0,
      geom.ry * 0.3,
      0,
      0,
      Math.max(geom.rx, geom.ry) * 1.35
    );
    aura.addColorStop(0, hexAlpha(entry.palette.glowCss, 0.34));
    aura.addColorStop(1, hexAlpha(entry.palette.glowCss, 0));
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(0, 0, Math.max(geom.rx, geom.ry) * 1.35, 0, Math.PI * 2);
    ctx.fill();
  }

  // 1. Tail Fin
  ctx.save();
  ctx.translate(geom.tailX, geom.tailY);
  drawTailFin(ctx, entry, geom, silhouetted, thumbWeights);
  ctx.restore();

  // 2. Dorsal Fin
  ctx.save();
  ctx.translate(geom.dorsalX, geom.dorsalY);
  drawDorsalFin(ctx, entry, geom, silhouetted, thumbWeights);
  ctx.restore();

  // 3. Body + Ventral/Anal Fins + Cel Shading + Cute Face
  drawBodyAndFace(ctx, entry, geom, silhouetted, thumbWeights);

  // 4. Pectoral Fin
  ctx.save();
  ctx.translate(geom.pecX, geom.pecY);
  drawPectoralFin(ctx, entry, geom, silhouetted, thumbWeights);
  ctx.restore();

  ctx.restore();
}
