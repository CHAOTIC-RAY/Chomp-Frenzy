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
  gillX: number;
  peduncleHalfH: number;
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
 * the base raster sprites.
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
    const baseScale = entry.targetHeightPx / Math.max(24, geom.ry * 2.45);
    const targetScreenPx = Math.max(
      1.42,
      Math.min(2.25, 1.42 + (entry.targetHeightPx - 36) * 0.0105)
    );
    body = targetScreenPx / Math.max(0.45, baseScale);
  }
  return {
    body,
    fin: body * 0.88,
    eye: body * 0.78,
    eyeLid: body * 0.96,
    detail: body * 0.64,
    fine: body * 0.46,
  };
}

// =============================================================================
// Color Utilities (Vibrant Cel-Shading with Hue-Shifted Depth — Never Muddy!)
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

function richShade(hex: string, amount: number): string {
  const [r, g, b] = hexToRgb(hex);
  const [h, s, l] = rgbToHsl(r, g, b);
  const hueShift = h < 0.22 || h > 0.85 ? -0.028 * amount : 0.032 * amount;
  const nextS = Math.min(1, s + amount * 0.14);
  const nextL = Math.max(0.13, l * (1 - amount * 0.56));
  const [nr, ng, nb] = hslToRgb(h + hueShift, nextS, nextL);
  return rgbToHex(nr, ng, nb);
}

function hexAlpha(hex: string, alpha: number): string {
  const [r, g, b] = hexToRgb(hex);
  return `rgba(${r},${g},${b},${alpha})`;
}

// =============================================================================
// Anatomical Body Geometry per Species Shape (Naturalistic-Cartoon Proportions)
// =============================================================================
export function getFishGeometry(entry: FishCatalogEntry): FishBodyGeometry {
  let rx = 35;
  let ry = 22.5;
  let eyeXFrac = 0.42;
  let eyeYFrac = -0.22;
  let mouthXFrac = 0.84;
  let mouthYFrac = 0.2;
  let gillXFrac = 0.16;
  let peduncleHalfH = 5.2;
  let dorsalXFrac = -0.1;
  let pecXFrac = 0.08;
  let pecYFrac = 0.28;

  switch (entry.bodyShape) {
    case 'tang_disc':
      rx = 32;
      ry = 25;
      eyeXFrac = 0.4;
      eyeYFrac = -0.22;
      mouthXFrac = 0.84;
      mouthYFrac = 0.18;
      gillXFrac = 0.14;
      peduncleHalfH = 4.6;
      dorsalXFrac = -0.12;
      pecXFrac = 0.06;
      pecYFrac = 0.24;
      break;
    case 'butterfly_kite':
      rx = 31.5;
      ry = 26;
      eyeXFrac = 0.36;
      eyeYFrac = -0.22;
      mouthXFrac = 0.88;
      mouthYFrac = 0.15;
      gillXFrac = 0.12;
      peduncleHalfH = 4.4;
      dorsalXFrac = -0.14;
      pecXFrac = 0.04;
      pecYFrac = 0.24;
      break;
    case 'banner_crest':
      rx = 31;
      ry = 26.5;
      eyeXFrac = 0.36;
      eyeYFrac = -0.24;
      mouthXFrac = 0.88;
      mouthYFrac = 0.16;
      gillXFrac = 0.11;
      peduncleHalfH = 4.3;
      dorsalXFrac = -0.06;
      pecXFrac = 0.04;
      pecYFrac = 0.26;
      break;
    case 'angel_tall':
      rx = 29.5;
      ry = 28.5;
      eyeXFrac = 0.38;
      eyeYFrac = -0.22;
      mouthXFrac = 0.84;
      mouthYFrac = 0.18;
      gillXFrac = 0.12;
      peduncleHalfH = 4.6;
      dorsalXFrac = -0.16;
      pecXFrac = 0.04;
      pecYFrac = 0.22;
      break;
    case 'long_dart':
      rx = 41;
      ry = 17.5;
      eyeXFrac = 0.46;
      eyeYFrac = -0.22;
      mouthXFrac = 0.86;
      mouthYFrac = 0.22;
      gillXFrac = 0.22;
      peduncleHalfH = 3.9;
      dorsalXFrac = -0.14;
      pecXFrac = 0.14;
      pecYFrac = 0.32;
      break;
    case 'wrasse_sleek':
      rx = 38.5;
      ry = 19;
      eyeXFrac = 0.44;
      eyeYFrac = -0.22;
      mouthXFrac = 0.86;
      mouthYFrac = 0.2;
      gillXFrac = 0.18;
      peduncleHalfH = 4.5;
      dorsalXFrac = -0.1;
      pecXFrac = 0.1;
      pecYFrac = 0.3;
      break;
    case 'puffer_round':
      rx = 31;
      ry = 25.5;
      eyeXFrac = 0.4;
      eyeYFrac = -0.22;
      mouthXFrac = 0.84;
      mouthYFrac = 0.16;
      gillXFrac = 0.12;
      peduncleHalfH = 4.8;
      dorsalXFrac = -0.24;
      pecXFrac = 0.05;
      pecYFrac = 0.2;
      break;
    case 'lantern_deep':
      rx = 34;
      ry = 22;
      eyeXFrac = 0.42;
      eyeYFrac = -0.24;
      mouthXFrac = 0.82;
      mouthYFrac = 0.26;
      gillXFrac = 0.14;
      peduncleHalfH = 4.2;
      dorsalXFrac = -0.2;
      pecXFrac = 0.06;
      pecYFrac = 0.3;
      break;
    case 'trigger_wedge':
      rx = 35;
      ry = 23;
      eyeXFrac = 0.36;
      eyeYFrac = -0.28;
      mouthXFrac = 0.86;
      mouthYFrac = 0.18;
      gillXFrac = 0.12;
      peduncleHalfH = 4.4;
      dorsalXFrac = -0.18;
      pecXFrac = 0.04;
      pecYFrac = 0.26;
      break;
    case 'ray_glide':
      rx = 38;
      ry = 21;
      eyeXFrac = 0.44;
      eyeYFrac = -0.22;
      mouthXFrac = 0.84;
      mouthYFrac = 0.24;
      gillXFrac = 0.16;
      peduncleHalfH = 3.6;
      dorsalXFrac = -0.18;
      pecXFrac = 0.06;
      pecYFrac = 0.26;
      break;
    case 'shark_torpedo':
      rx = 42;
      ry = 18.5;
      eyeXFrac = 0.46;
      eyeYFrac = -0.22;
      mouthXFrac = 0.8;
      mouthYFrac = 0.32;
      gillXFrac = 0.2;
      peduncleHalfH = 3.8;
      dorsalXFrac = -0.06;
      pecXFrac = 0.12;
      pecYFrac = 0.4;
      break;
    default:
      // reef_oval: naturalistic-cartoon fusiform reef fish
      rx = 35;
      ry = 22.5;
      break;
  }

  // Well-proportioned expressive eye (grounded anatomy, never oversized bug-eyes)
  const eyeR = Math.max(4.5, Math.min(5.8, ry * 0.235));
  return {
    rx,
    ry,
    tailX: -rx + 3.0,
    tailY: 0,
    dorsalX: rx * dorsalXFrac,
    dorsalY: -ry + 4.0,
    pecX: rx * pecXFrac,
    pecY: ry * pecYFrac,
    eyeX: rx * eyeXFrac,
    eyeY: ry * eyeYFrac,
    eyeR,
    mouthX: rx * mouthXFrac,
    mouthY: ry * mouthYFrac,
    gillX: rx * gillXFrac,
    peduncleHalfH,
  };
}

// =============================================================================
// Sculpted Naturalistic-Cartoon Body Silhouettes (nose +rx, tapered peduncle -rx)
// =============================================================================
function traceBodyPath(
  ctx: CanvasRenderingContext2D,
  shape: FishBodyShape,
  rx: number,
  ry: number,
  pedH = 4.6
): void {
  ctx.beginPath();
  if (shape === 'puffer_round') {
    // Pear-shaped puffer with pinched caudal peduncle & sculpted puckered snout
    ctx.moveTo(rx * 1.04, ry * 0.04);
    ctx.bezierCurveTo(rx * 0.96, -ry * 0.42, rx * 0.62, -ry * 0.98, 0, -ry * 1.0);
    ctx.bezierCurveTo(-rx * 0.56, -ry * 1.0, -rx * 0.84, -ry * 0.44, -rx * 0.98, -pedH);
    ctx.lineTo(-rx * 0.98, pedH);
    ctx.bezierCurveTo(-rx * 0.84, ry * 0.48, -rx * 0.52, ry * 1.02, rx * 0.06, ry * 1.02);
    ctx.bezierCurveTo(rx * 0.68, ry * 1.02, rx * 0.96, ry * 0.52, rx * 1.04, ry * 0.04);
  } else if (shape === 'butterfly_kite' || shape === 'banner_crest') {
    // Compressed reef kite with protruding forceps snout & slender tail wrist
    ctx.moveTo(rx * 1.12, ry * 0.08);
    ctx.bezierCurveTo(rx * 0.96, -ry * 0.08, rx * 0.84, -ry * 0.34, rx * 0.64, -ry * 0.64);
    ctx.bezierCurveTo(rx * 0.34, -ry * 1.04, -rx * 0.16, -ry * 1.05, -rx * 0.54, -ry * 0.78);
    ctx.bezierCurveTo(-rx * 0.8, -ry * 0.56, -rx * 0.88, -ry * 0.24, -rx * 0.98, -pedH);
    ctx.lineTo(-rx * 0.98, pedH);
    ctx.bezierCurveTo(-rx * 0.86, ry * 0.26, -rx * 0.76, ry * 0.64, -rx * 0.44, ry * 0.88);
    ctx.bezierCurveTo(-rx * 0.06, ry * 1.06, rx * 0.46, ry * 0.96, rx * 0.78, ry * 0.54);
    ctx.bezierCurveTo(rx * 0.92, ry * 0.34, rx * 1.02, ry * 0.22, rx * 1.12, ry * 0.08);
  } else if (shape === 'angel_tall') {
    // Regal tall compressed diamond angelfish with crisp forehead & pinched peduncle
    ctx.moveTo(rx * 1.06, ry * 0.06);
    ctx.bezierCurveTo(rx * 0.94, -ry * 0.24, rx * 0.66, -ry * 0.78, rx * 0.12, -ry * 1.04);
    ctx.bezierCurveTo(-rx * 0.36, -ry * 1.08, -rx * 0.74, -ry * 0.76, -rx * 0.98, -pedH);
    ctx.lineTo(-rx * 0.98, pedH);
    ctx.bezierCurveTo(-rx * 0.74, ry * 0.76, -rx * 0.34, ry * 1.08, rx * 0.14, ry * 1.02);
    ctx.bezierCurveTo(rx * 0.64, ry * 0.82, rx * 0.96, ry * 0.4, rx * 1.06, ry * 0.06);
  } else if (shape === 'shark_torpedo') {
    // Powerful apex shark/tuna torpedo: overhanging pointed snout, underslung jaw, sleek peduncle
    ctx.moveTo(rx * 1.1, -ry * 0.04);
    ctx.bezierCurveTo(rx * 0.92, -ry * 0.56, rx * 0.38, -ry * 1.02, -rx * 0.12, -ry * 0.96);
    ctx.bezierCurveTo(-rx * 0.56, -ry * 0.86, -rx * 0.82, -ry * 0.38, -rx * 0.99, -pedH);
    ctx.lineTo(-rx * 0.99, pedH);
    ctx.bezierCurveTo(-rx * 0.8, ry * 0.38, -rx * 0.46, ry * 0.92, rx * 0.08, ry * 0.98);
    ctx.bezierCurveTo(rx * 0.48, ry * 1.02, rx * 0.76, ry * 0.78, rx * 0.88, ry * 0.42);
    ctx.bezierCurveTo(rx * 0.96, ry * 0.24, rx * 1.06, ry * 0.14, rx * 1.1, -ry * 0.04);
  } else if (shape === 'long_dart') {
    // Sleek barracuda / fusilier / trevally hydrodynamic fuselage with sharp snout & lower jaw
    ctx.moveTo(rx * 1.12, ry * 0.02);
    ctx.bezierCurveTo(rx * 0.92, -ry * 0.52, rx * 0.42, -ry * 0.98, -rx * 0.1, -ry * 0.96);
    ctx.bezierCurveTo(-rx * 0.56, -ry * 0.92, -rx * 0.84, -ry * 0.38, -rx * 0.99, -pedH);
    ctx.lineTo(-rx * 0.99, pedH);
    ctx.bezierCurveTo(-rx * 0.82, ry * 0.42, -rx * 0.52, ry * 0.94, -rx * 0.04, ry * 0.98);
    ctx.bezierCurveTo(rx * 0.48, ry * 1.02, rx * 0.92, ry * 0.62, rx * 1.12, ry * 0.02);
  } else if (shape === 'wrasse_sleek') {
    // Agile elongated reef wrasse with sculpted prominent lips & arched back
    ctx.moveTo(rx * 1.08, ry * 0.04);
    ctx.bezierCurveTo(rx * 0.96, -ry * 0.48, rx * 0.5, -ry * 1.02, -rx * 0.06, -ry * 0.98);
    ctx.bezierCurveTo(-rx * 0.56, -ry * 0.92, -rx * 0.84, -ry * 0.44, -rx * 0.98, -pedH);
    ctx.lineTo(-rx * 0.98, pedH);
    ctx.bezierCurveTo(-rx * 0.84, ry * 0.46, -rx * 0.54, ry * 0.96, 0, ry * 1.0);
    ctx.bezierCurveTo(rx * 0.52, ry * 1.02, rx * 0.94, ry * 0.58, rx * 1.08, ry * 0.04);
  } else if (shape === 'trigger_wedge') {
    // Sculpted rhomboid triggerfish: straight sloping forehead, protruding beak, muscular tail wrist
    ctx.moveTo(rx * 1.1, ry * 0.1);
    ctx.bezierCurveTo(rx * 0.86, -ry * 0.28, rx * 0.42, -ry * 0.92, -rx * 0.08, -ry * 1.02);
    ctx.bezierCurveTo(-rx * 0.52, -ry * 0.96, -rx * 0.82, -ry * 0.48, -rx * 0.98, -pedH);
    ctx.lineTo(-rx * 0.98, pedH);
    ctx.bezierCurveTo(-rx * 0.82, ry * 0.5, -rx * 0.48, ry * 0.98, -rx * 0.02, ry * 1.02);
    ctx.bezierCurveTo(rx * 0.48, ry * 1.0, rx * 0.88, ry * 0.52, rx * 1.1, ry * 0.1);
  } else if (shape === 'lantern_deep') {
    // Deep-sea heavy-headed angler/lanternfish with jutting chin & tapering rear torso
    ctx.moveTo(rx * 1.04, ry * 0.02);
    ctx.bezierCurveTo(rx * 0.94, -ry * 0.62, rx * 0.48, -ry * 1.04, -rx * 0.04, -ry * 0.94);
    ctx.bezierCurveTo(-rx * 0.52, -ry * 0.84, -rx * 0.82, -ry * 0.36, -rx * 0.99, -pedH);
    ctx.lineTo(-rx * 0.99, pedH);
    ctx.bezierCurveTo(-rx * 0.8, ry * 0.38, -rx * 0.46, ry * 0.84, rx * 0.12, ry * 1.02);
    ctx.bezierCurveTo(rx * 0.64, ry * 1.12, rx * 1.02, ry * 0.68, rx * 1.04, ry * 0.02);
  } else if (shape === 'ray_glide') {
    // Graceful winged manta/stingray glider with sweeping shoulder contour & slim tail stalk
    ctx.moveTo(rx * 1.06, ry * 0.06);
    ctx.bezierCurveTo(rx * 0.92, -ry * 0.56, rx * 0.34, -ry * 1.08, -rx * 0.16, -ry * 0.96);
    ctx.bezierCurveTo(-rx * 0.62, -ry * 0.82, -rx * 0.86, -ry * 0.32, -rx * 0.99, -pedH);
    ctx.lineTo(-rx * 0.99, pedH);
    ctx.bezierCurveTo(-rx * 0.84, ry * 0.34, -rx * 0.56, ry * 0.86, -rx * 0.1, ry * 0.98);
    ctx.bezierCurveTo(rx * 0.42, ry * 1.08, rx * 0.94, ry * 0.62, rx * 1.06, ry * 0.06);
  } else if (shape === 'tang_disc') {
    // Compressed teardrop-oval surgeonfish/tang with steep forehead & crisp caudal peduncle
    ctx.moveTo(rx * 1.08, ry * 0.06);
    ctx.bezierCurveTo(rx * 0.96, -ry * 0.44, rx * 0.54, -ry * 1.04, -rx * 0.06, -ry * 1.02);
    ctx.bezierCurveTo(-rx * 0.58, -ry * 0.96, -rx * 0.84, -ry * 0.44, -rx * 0.98, -pedH);
    ctx.lineTo(-rx * 0.98, pedH);
    ctx.bezierCurveTo(-rx * 0.84, ry * 0.46, -rx * 0.56, ry * 0.98, -rx * 0.02, ry * 1.02);
    ctx.bezierCurveTo(rx * 0.54, ry * 1.04, rx * 0.96, ry * 0.52, rx * 1.08, ry * 0.06);
  } else {
    // reef_oval: classic streamlined fusiform reef fish with sculpted snout & caudal peduncle
    ctx.moveTo(rx * 1.08, ry * 0.04);
    ctx.bezierCurveTo(rx * 0.96, -ry * 0.48, rx * 0.5, -ry * 1.02, -rx * 0.06, -ry * 0.98);
    ctx.bezierCurveTo(-rx * 0.56, -ry * 0.92, -rx * 0.84, -ry * 0.42, -rx * 0.98, -pedH);
    ctx.lineTo(-rx * 0.98, pedH);
    ctx.bezierCurveTo(-rx * 0.84, ry * 0.44, -rx * 0.54, ry * 0.94, 0, ry * 1.0);
    ctx.bezierCurveTo(rx * 0.54, ry * 1.04, rx * 0.96, ry * 0.56, rx * 1.08, ry * 0.04);
  }
  ctx.closePath();
}

// =============================================================================
// 1. Anatomical Caudal (Tail) Fin with Translucent Membrane & Curved Fin Rays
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
  const pedH = Math.max(3.6, geom.peduncleHalfH * 0.95);
  const h = Math.max(16.5, Math.min(27, geom.ry * 0.96));
  const len = Math.max(20, Math.min(31, geom.rx * 0.68));

  ctx.save();
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  const baseCol = silhouetted ? '#0B1D2E' : pal.finCss;
  const tipCol = silhouetted ? '#0B1D2E' : mixHex(pal.finCss, pal.accentCss, 0.44);

  // Translucent fin membrane gradient: rich opaque base -> vibrant mid -> slightly translucent tip
  const grad = ctx.createLinearGradient(3, 0, -len - 2, 0);
  if (silhouetted) {
    grad.addColorStop(0, baseCol);
    grad.addColorStop(1, baseCol);
  } else {
    grad.addColorStop(0, richShade(baseCol, 0.12));
    grad.addColorStop(0.45, hexAlpha(baseCol, 0.94));
    grad.addColorStop(0.84, hexAlpha(lighten(tipCol, 0.14), 0.84));
    grad.addColorStop(1, hexAlpha(lighten(tipCol, 0.28), 0.74));
  }

  const traceTail = () => {
    ctx.beginPath();
    if (entry.tailStyle === 'crescent') {
      // Swept lunate tuna/shark scythe caudal fin (asymmetrical heterocercal hint for sharks!)
      const topBoost = entry.bodyShape === 'shark_torpedo' ? 1.18 : 1.04;
      const botBoost = entry.bodyShape === 'shark_torpedo' ? 0.92 : 1.0;
      ctx.moveTo(3, -pedH);
      ctx.bezierCurveTo(-len * 0.25, -h * 0.62 * topBoost, -len * 0.72, -h * 1.14 * topBoost, -len * 1.1, -h * 0.92 * topBoost);
      ctx.bezierCurveTo(-len * 0.84, -h * 0.46, -len * 0.56, -h * 0.14, -len * 0.36, 0);
      ctx.bezierCurveTo(-len * 0.56, h * 0.14, -len * 0.8, h * 0.46, -len * 1.02, h * 0.88 * botBoost);
      ctx.bezierCurveTo(-len * 0.66, h * 1.08 * botBoost, -len * 0.24, h * 0.58 * botBoost, 3, pedH);
      ctx.closePath();
    } else if (entry.tailStyle === 'forked') {
      // Crisp hydrodynamic V-forked reef tail
      ctx.moveTo(3, -pedH);
      ctx.bezierCurveTo(-len * 0.28, -h * 0.74, -len * 0.78, -h * 1.1, -len * 1.06, -h * 0.78);
      ctx.bezierCurveTo(-len * 0.92, -h * 0.36, -len * 0.62, -h * 0.12, -len * 0.44, 0);
      ctx.bezierCurveTo(-len * 0.62, h * 0.12, -len * 0.92, h * 0.36, -len * 1.06, h * 0.78);
      ctx.bezierCurveTo(-len * 0.78, h * 1.1, -len * 0.28, h * 0.74, 3, pedH);
      ctx.closePath();
    } else if (entry.tailStyle === 'ribbon') {
      // Flowing tapered streamer caudal lobes
      ctx.moveTo(3, -pedH);
      ctx.bezierCurveTo(-len * 0.35, -h * 0.88, -len * 0.86, -h * 1.04, -len * 1.22, -h * 0.62);
      ctx.bezierCurveTo(-len * 0.94, -h * 0.24, -len * 0.68, -h * 0.08, -len * 0.5, 0);
      ctx.bezierCurveTo(-len * 0.68, h * 0.08, -len * 0.94, h * 0.26, -len * 1.2, h * 0.64);
      ctx.bezierCurveTo(-len * 0.84, h * 1.04, -len * 0.35, h * 0.86, 3, pedH);
      ctx.closePath();
    } else if (entry.tailStyle === 'whip') {
      // Sleek ray/deep-sea whip-lance tail
      ctx.moveTo(3, -pedH * 0.9);
      ctx.bezierCurveTo(-len * 0.36, -h * 0.62, -len * 0.82, -h * 0.36, -len * 1.24, 0);
      ctx.bezierCurveTo(-len * 0.82, h * 0.36, -len * 0.36, h * 0.62, 3, pedH * 0.9);
      ctx.closePath();
    } else if (entry.tailStyle === 'spade') {
      // Sculpted leaf-spade wrasse/grouper tail
      ctx.moveTo(3, -pedH);
      ctx.bezierCurveTo(-len * 0.32, -h * 0.88, -len * 0.92, -h * 0.76, -len * 1.06, 0);
      ctx.bezierCurveTo(-len * 0.92, h * 0.76, -len * 0.32, h * 0.88, 3, pedH);
      ctx.closePath();
    } else {
      // 'fan': broad scalloped reef fan tail
      ctx.moveTo(3, -pedH);
      ctx.bezierCurveTo(-len * 0.3, -h * 0.86, -len * 0.86, -h * 1.0, -len * 1.0, -h * 0.42);
      ctx.bezierCurveTo(-len * 1.06, -h * 0.14, -len * 1.06, h * 0.14, -len * 1.0, h * 0.42);
      ctx.bezierCurveTo(-len * 0.86, h * 1.0, -len * 0.3, h * 0.86, 3, pedH);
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

    // Subtle darker peduncle base shadow where muscles meet rays
    ctx.fillStyle = hexAlpha(richShade(pal.finCss, 0.45), 0.3);
    ctx.beginPath();
    ctx.ellipse(2, 0, len * 0.28, h * 0.48, 0, 0, Math.PI * 2);
    ctx.fill();

    // Lower-lobe cel shadow for 3D depth
    ctx.fillStyle = hexAlpha(richShade(pal.finCss, 0.48), 0.28);
    ctx.beginPath();
    ctx.ellipse(-len * 0.48, h * 0.66, len * 0.68, h * 0.44, -0.14, 0, Math.PI * 2);
    ctx.fill();

    // Crisp colored trailing-edge margin band (signature reef fish detail!)
    ctx.strokeStyle = hexAlpha(lighten(pal.accentCss, 0.22), 0.52);
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(-len * 0.96, -h * 0.85);
    ctx.quadraticCurveTo(-len * 0.76, 0, -len * 0.96, h * 0.85);
    ctx.stroke();

    // Anatomical curved fin rays fanning from the peduncle
    const rayAngles =
      entry.tailStyle === 'whip'
        ? [-0.22, -0.08, 0.08, 0.22]
        : [-0.62, -0.38, -0.14, 0.14, 0.38, 0.62];
    for (let i = 0; i < rayAngles.length; i++) {
      const a = rayAngles[i];
      const ex = -Math.cos(a) * len * 0.96;
      const ey = Math.sin(a) * h * 0.92;
      // Dark ray groove
      ctx.strokeStyle = hexAlpha(richShade(pal.finCss, 0.56), 0.42);
      ctx.lineWidth = ow.fine * 0.95;
      ctx.beginPath();
      ctx.moveTo(-1, Math.sin(a) * pedH * 0.55);
      ctx.quadraticCurveTo(ex * 0.5, ey * 0.42, ex, ey);
      ctx.stroke();

      // Subtle bright highlight alongside upper rays
      if (a <= 0.15) {
        ctx.strokeStyle = 'rgba(255,255,255,0.28)';
        ctx.lineWidth = ow.fine * 0.65;
        ctx.beginPath();
        ctx.moveTo(-1, Math.sin(a) * pedH * 0.55 - 0.8);
        ctx.quadraticCurveTo(ex * 0.5, ey * 0.42 - 0.8, ex * 0.88, ey * 0.88 - 0.8);
        ctx.stroke();
      }
    }

    // Glossy upper-lobe leading-edge specular sheen
    ctx.fillStyle = 'rgba(255,255,255,0.42)';
    ctx.beginPath();
    ctx.ellipse(-len * 0.52, -h * 0.56, len * 0.3, h * 0.12, 0.46, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  traceTail();
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = ow.fin;
  ctx.stroke();
  ctx.restore();
}

// =============================================================================
// 2. Anatomical Dorsal Fin with Spines, Rays & Translucent Membrane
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
  const span = Math.min(34, geom.rx * 0.94);
  const fh =
    entry.finStyle === 'sail' || entry.bodyShape === 'banner_crest'
      ? 26
      : entry.finStyle === 'plume'
        ? 22
        : entry.finStyle === 'stubby'
          ? 17
          : entry.finStyle === 'spiky'
            ? 19
            : 18;

  ctx.save();
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  const baseCol = silhouetted ? '#0B1D2E' : pal.finCss;
  const topCol = silhouetted ? '#0B1D2E' : mixHex(pal.finCss, lighten(pal.accentCss, 0.18), 0.44);

  const grad = ctx.createLinearGradient(0, 5, 0, -fh - 2);
  if (silhouetted) {
    grad.addColorStop(0, baseCol);
    grad.addColorStop(1, baseCol);
  } else {
    grad.addColorStop(0, richShade(baseCol, 0.18));
    grad.addColorStop(0.5, hexAlpha(baseCol, 0.92));
    grad.addColorStop(1, hexAlpha(lighten(topCol, 0.2), 0.78));
  }

  const traceDorsal = () => {
    ctx.beginPath();
    if (entry.finStyle === 'sail' || entry.bodyShape === 'banner_crest') {
      // Sweeping tall sailfin / Moorish Idol banner crest
      ctx.moveTo(-span * 0.62, 5);
      ctx.bezierCurveTo(-span * 0.56, -fh * 0.54, -span * 0.34, -fh * 0.94, -span * 0.1, -fh * 1.18);
      ctx.bezierCurveTo(span * 0.18, -fh * 1.12, span * 0.44, -fh * 0.62, span * 0.52, 5);
      ctx.closePath();
    } else if (entry.finStyle === 'spiky') {
      // Authentic reef dorsal: anterior spiny ridge + smooth swept posterior soft-ray lobe
      ctx.moveTo(-span * 0.62, 5);
      ctx.bezierCurveTo(-span * 0.68, -fh * 0.56, -span * 0.44, -fh * 0.92, -span * 0.28, -fh * 0.64);
      ctx.lineTo(-span * 0.18, -fh * 0.98);
      ctx.lineTo(-span * 0.04, -fh * 0.72);
      ctx.lineTo(span * 0.1, -fh * 1.06);
      ctx.lineTo(span * 0.22, -fh * 0.76);
      ctx.lineTo(span * 0.36, -fh * 0.98);
      ctx.bezierCurveTo(span * 0.48, -fh * 0.64, span * 0.52, -fh * 0.22, span * 0.48, 5);
      ctx.closePath();
    } else if (entry.finStyle === 'plume') {
      // Flowing feathered lionfish/bannerfish plumes
      ctx.moveTo(-span * 0.64, 5);
      ctx.bezierCurveTo(-span * 0.7, -fh * 0.78, -span * 0.38, -fh * 1.14, -span * 0.2, -fh * 0.68);
      ctx.bezierCurveTo(-span * 0.06, -fh * 1.2, span * 0.2, -fh * 1.1, span * 0.26, -fh * 0.62);
      ctx.bezierCurveTo(span * 0.42, -fh * 0.88, span * 0.54, -fh * 0.36, span * 0.5, 5);
      ctx.closePath();
    } else if (entry.finStyle === 'stubby' || entry.bodyShape === 'shark_torpedo') {
      // Classic curved falcate shark / tuna dorsal fin
      ctx.moveTo(-span * 0.36, 5);
      ctx.bezierCurveTo(-span * 0.24, -fh * 0.48, -span * 0.28, -fh * 0.94, -span * 0.34, -fh * 1.12);
      ctx.bezierCurveTo(span * 0.04, -fh * 1.02, span * 0.32, -fh * 0.54, span * 0.42, 5);
      ctx.closePath();
    } else if (entry.finStyle === 'winged') {
      // Swept-back aerodynamic reef runner fin
      ctx.moveTo(-span * 0.64, 5);
      ctx.bezierCurveTo(-span * 0.5, -fh * 0.44, -span * 0.44, -fh * 0.98, -span * 0.36, -fh * 1.1);
      ctx.bezierCurveTo(span * 0.06, -fh * 0.92, span * 0.38, -fh * 0.52, span * 0.5, 5);
      ctx.closePath();
    } else {
      // 'wave': naturalistic continuous reef dorsal (arched front + sweeping rear lobe)
      ctx.moveTo(-span * 0.64, 5);
      ctx.bezierCurveTo(-span * 0.68, -fh * 0.62, -span * 0.38, -fh * 0.96, -span * 0.12, -fh * 0.86);
      ctx.bezierCurveTo(span * 0.14, -fh * 1.12, span * 0.44, -fh * 0.96, span * 0.5, -fh * 0.34);
      ctx.quadraticCurveTo(span * 0.54, -fh * 0.04, span * 0.48, 5);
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

    // Base shadow where dorsal attaches to spine
    ctx.fillStyle = hexAlpha(richShade(pal.finCss, 0.5), 0.28);
    ctx.fillRect(-span * 0.7, -2, span * 1.4, 9);

    // Subtle luminous edge trim along top crest
    ctx.strokeStyle = hexAlpha(lighten(pal.accentCss, 0.3), 0.55);
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(-span * 0.54, -fh * 0.48);
    ctx.quadraticCurveTo(0, -fh * 1.02, span * 0.42, -fh * 0.46);
    ctx.stroke();

    // Anatomical curved fin spines / rays
    const rayFracs =
      entry.finStyle === 'stubby' || entry.bodyShape === 'shark_torpedo'
        ? [-0.14, 0.04, 0.2]
        : [-0.42, -0.24, -0.06, 0.12, 0.28, 0.4];
    for (const frac of rayFracs) {
      const bx = frac * span;
      ctx.strokeStyle = hexAlpha(richShade(pal.finCss, 0.54), 0.42);
      ctx.lineWidth = ow.fine * 0.95;
      ctx.beginPath();
      ctx.moveTo(bx, 4);
      ctx.quadraticCurveTo(bx - 2.2, -fh * 0.48, bx - 5.2, -fh * 0.94);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(255,255,255,0.24)';
      ctx.lineWidth = ow.fine * 0.6;
      ctx.beginPath();
      ctx.moveTo(bx + 0.9, 3);
      ctx.quadraticCurveTo(bx - 1.3, -fh * 0.46, bx - 4.1, -fh * 0.86);
      ctx.stroke();
    }

    // Crisp leading-edge wet specular highlight
    ctx.strokeStyle = 'rgba(255,255,255,0.42)';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(span * 0.44, 0);
    ctx.quadraticCurveTo(span * 0.26, -fh * 0.62, span * 0.04, -fh * 0.82);
    ctx.stroke();

    ctx.restore();
  }

  traceDorsal();
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = ow.fin;
  ctx.stroke();
  ctx.restore();
}

// =============================================================================
// 3. Anatomical Pectoral Fin (swept wing or reef fan, translucent membrane & rays)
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
  const isSwept =
    entry.bodyShape === 'shark_torpedo' ||
    entry.bodyShape === 'long_dart' ||
    entry.bodyShape === 'ray_glide';
  const fw = isSwept
    ? Math.max(17, Math.min(24, geom.rx * 0.5))
    : Math.max(13.5, Math.min(20, geom.rx * 0.44));
  const fh = isSwept
    ? Math.max(11, Math.min(15, geom.ry * 0.68))
    : Math.max(11, Math.min(16, geom.ry * 0.56));

  ctx.save();
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  const baseCol = silhouetted ? '#0B1D2E' : pal.finCss;
  const tipCol = silhouetted ? '#0B1D2E' : mixHex(pal.finCss, pal.bellyCss, 0.4);

  const grad = ctx.createLinearGradient(3, -fh * 0.2, -fw, fh * 0.9);
  if (silhouetted) {
    grad.addColorStop(0, baseCol);
    grad.addColorStop(1, baseCol);
  } else {
    grad.addColorStop(0, lighten(baseCol, 0.16));
    grad.addColorStop(0.55, hexAlpha(baseCol, 0.88));
    grad.addColorStop(1, hexAlpha(tipCol, 0.72));
  }

  const tracePec = () => {
    ctx.beginPath();
    if (isSwept) {
      // Swept falcate hydrodynamic pectoral wing
      ctx.moveTo(2.5, -2.5);
      ctx.bezierCurveTo(-fw * 0.32, -fh * 0.28, -fw * 0.88, fh * 0.08, -fw * 1.06, fh * 0.56);
      ctx.bezierCurveTo(-fw * 0.72, fh * 0.92, -fw * 0.24, fh * 0.72, 1.5, fh * 0.34);
      ctx.quadraticCurveTo(4.2, fh * 0.08, 2.5, -2.5);
    } else {
      // Sculpted reef fan pectoral paddle
      ctx.moveTo(2.0, -3.0);
      ctx.bezierCurveTo(-fw * 0.26, -fh * 0.58, -fw * 0.92, -fh * 0.44, -fw * 1.0, fh * 0.14);
      ctx.bezierCurveTo(-fw * 1.04, fh * 0.72, -fw * 0.48, fh * 0.98, 0.5, fh * 0.46);
      ctx.quadraticCurveTo(4.0, fh * 0.1, 2.0, -3.0);
    }
    ctx.closePath();
  };

  tracePec();
  ctx.fillStyle = grad;
  ctx.fill();

  if (!silhouetted) {
    ctx.save();
    tracePec();
    ctx.clip();

    // Translucent fin rays fanning cleanly from shoulder pivot
    const rayFracs = isSwept ? [0.18, 0.42, 0.66] : [-0.12, 0.16, 0.44, 0.68];
    ctx.strokeStyle = hexAlpha(richShade(pal.finCss, 0.52), 0.42);
    ctx.lineWidth = ow.fine * 0.9;
    for (const frac of rayFracs) {
      ctx.beginPath();
      ctx.moveTo(1, 0.5);
      ctx.quadraticCurveTo(-fw * 0.44, fh * (frac * 0.56), -fw * 0.88, fh * frac);
      ctx.stroke();
    }

    // Crisp glossy leading-edge sheen
    ctx.fillStyle = 'rgba(255,255,255,0.42)';
    ctx.beginPath();
    ctx.ellipse(-fw * 0.44, isSwept ? fh * 0.08 : -fh * 0.08, fw * 0.3, fh * 0.14, isSwept ? -0.35 : -0.18, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  tracePec();
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = ow.fin;
  ctx.stroke();
  ctx.restore();
}

// =============================================================================
// 4. Main Body + Pelvic/Anal/Adipose Fins + Operculum + Scales + Expressive Face
// =============================================================================
export function drawBodyAndFace(
  ctx: CanvasRenderingContext2D,
  entry: FishCatalogEntry,
  geom: FishBodyGeometry,
  silhouetted: boolean,
  weights?: FishOutlineWeights,
  options?: { friendly?: boolean }
): void {
  const ow = weights ?? getFishOutlineWeights(entry, geom);
  const { rx, ry, eyeX, eyeY, eyeR, mouthX, mouthY, gillX, peduncleHalfH } = geom;
  const pal = entry.palette;
  const h = entry.dexNumber;
  const isFriendly = Boolean(options?.friendly);

  ctx.save();
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // --- A. Anatomical Pelvic, Anal & Secondary Adipose Fins (behind body) ---
  const finBase = silhouetted ? '#0B1D2E' : pal.finCss;
  const finTip = silhouetted ? '#0B1D2E' : mixHex(pal.finCss, pal.accentCss, 0.35);

  const drawLowerFin = (
    fx: number,
    fy: number,
    w: number,
    drop: number,
    tilt: number,
    sweptRear: boolean
  ) => {
    ctx.save();
    ctx.translate(fx, fy);
    ctx.rotate(tilt);
    const g = ctx.createLinearGradient(0, -2, 0, drop + 2);
    if (silhouetted) {
      g.addColorStop(0, finBase);
      g.addColorStop(1, finBase);
    } else {
      g.addColorStop(0, richShade(finBase, 0.14));
      g.addColorStop(0.55, hexAlpha(finBase, 0.92));
      g.addColorStop(1, hexAlpha(lighten(finTip, 0.15), 0.78));
    }

    const traceLower = () => {
      ctx.beginPath();
      if (sweptRear) {
        // Swept anatomical anal fin tapering toward peduncle
        ctx.moveTo(-w * 0.56, -2);
        ctx.bezierCurveTo(-w * 0.64, drop * 0.72, -w * 0.14, drop * 1.18, w * 0.32, drop * 0.74);
        ctx.quadraticCurveTo(w * 0.56, drop * 0.3, w * 0.52, -2);
      } else {
        // Tapered forward-swept pelvic fin
        ctx.moveTo(-w * 0.48, -2);
        ctx.bezierCurveTo(-w * 0.62, drop * 0.88, -w * 0.08, drop * 1.12, w * 0.44, drop * 0.48);
        ctx.quadraticCurveTo(w * 0.54, drop * 0.08, w * 0.38, -2);
      }
      ctx.closePath();
    };

    traceLower();
    ctx.fillStyle = g;
    ctx.fill();

    if (!silhouetted) {
      ctx.save();
      traceLower();
      ctx.clip();
      // Subtle fin rays
      ctx.strokeStyle = hexAlpha(richShade(pal.finCss, 0.52), 0.38);
      ctx.lineWidth = ow.fine * 0.88;
      for (const rf of [-0.24, 0.04, 0.26]) {
        ctx.beginPath();
        ctx.moveTo(w * rf, -1);
        ctx.quadraticCurveTo(w * rf - 1.5, drop * 0.45, w * rf - 3.2, drop * 0.85);
        ctx.stroke();
      }
      ctx.fillStyle = 'rgba(255,255,255,0.26)';
      ctx.beginPath();
      ctx.ellipse(w * 0.08, drop * 0.25, w * 0.22, drop * 0.14, 0.15, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    traceLower();
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = ow.fin;
    ctx.stroke();
    ctx.restore();
  };

  // Anal fin (swept along rear lower contour) + Pelvic fin (tucked beneath chest/gill)
  const analDrop = entry.bodyShape === 'angel_tall' ? 13 : 10.5;
  drawLowerFin(-rx * 0.44, ry * 0.72, rx * 0.42, analDrop, 0.2, true);
  drawLowerFin(rx * 0.1, ry * 0.86, rx * 0.28, 9.5, -0.22, false);

  // Secondary rear dorsal / adipose finlet on fast swimmers & apex predators
  if (entry.bodyShape === 'shark_torpedo' || entry.bodyShape === 'long_dart') {
    ctx.save();
    ctx.translate(-rx * 0.68, -ry * 0.44);
    ctx.fillStyle = silhouetted ? '#0B1D2E' : hexAlpha(pal.finCss, 0.92);
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = ow.fin * 0.9;
    ctx.beginPath();
    ctx.moveTo(-6, 3);
    ctx.quadraticCurveTo(-4, -7, 3, -5);
    ctx.quadraticCurveTo(6, -2, 5, 3);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // --- B. Optional Puffer Spines (sculpted tapered cartoon spines behind outline) ---
  if (entry.bodyShape === 'puffer_round') {
    ctx.fillStyle = silhouetted ? '#0B1D2E' : lighten(pal.accentCss, 0.18);
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = ow.detail;
    const spineAngles = [-2.42, -2.02, -1.62, -1.22, -0.84, 1.08, 1.5, 1.92, 2.34];
    for (const a of spineAngles) {
      const bx = Math.cos(a) * (rx * 0.88);
      const by = Math.sin(a) * (ry * 0.88);
      const tx = Math.cos(a) * (rx * 1.12);
      const ty = Math.sin(a) * (ry * 1.12);
      const px = -Math.sin(a) * 3.0;
      const py = Math.cos(a) * 3.0;
      ctx.beginPath();
      ctx.moveTo(bx + px, by + py);
      ctx.quadraticCurveTo(tx, ty, bx - px, by - py);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
  }

  // --- C. Optional Bioluminescent Lantern Lure Antenna (Illicium & Esca) ---
  if (entry.bodyShape === 'lantern_deep') {
    const baseX = rx * 0.38;
    const baseY = -ry * 0.78;
    const tipX = rx * 0.98;
    const tipY = -ry * 0.88;
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = ow.body * 1.45;
    ctx.beginPath();
    ctx.moveTo(baseX, baseY);
    ctx.bezierCurveTo(rx * 0.56, -ry * 1.42, rx * 1.0, -ry * 1.32, tipX, tipY);
    ctx.stroke();

    ctx.strokeStyle = silhouetted ? '#0E2438' : pal.finCss;
    ctx.lineWidth = ow.detail;
    ctx.stroke();

    if (!silhouetted) {
      const orbGlow = ctx.createRadialGradient(tipX, tipY, 1, tipX, tipY, 12);
      orbGlow.addColorStop(0, '#FFFFFF');
      orbGlow.addColorStop(0.42, hexAlpha(pal.glowCss, 0.88));
      orbGlow.addColorStop(1, hexAlpha(pal.glowCss, 0));
      ctx.fillStyle = orbGlow;
      ctx.beginPath();
      ctx.arc(tipX, tipY, 12, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = silhouetted ? '#142F47' : lighten(pal.glowCss, 0.45);
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = ow.eye;
    ctx.beginPath();
    ctx.arc(tipX, tipY, 4.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // --- D. Main Body Base Fill (Naturalistic Countershaded Multi-Stop Cel-Gradient) ---
  traceBodyPath(ctx, entry.bodyShape, rx, ry, peduncleHalfH);
  if (silhouetted) {
    ctx.fillStyle = '#0E2438';
    ctx.fill();
  } else {
    // Authentic marine countershading: richer dorsal back -> vibrant mid-flank -> luminous lower body
    const bodyGrad = ctx.createLinearGradient(0, -ry, 0, ry);
    bodyGrad.addColorStop(0, richShade(pal.bodyCss, 0.22));
    bodyGrad.addColorStop(0.24, lighten(pal.bodyCss, 0.1));
    bodyGrad.addColorStop(0.58, pal.bodyCss);
    bodyGrad.addColorStop(0.86, mixHex(pal.bodyCss, pal.bellyCss, 0.45));
    bodyGrad.addColorStop(1, richShade(pal.bodyCss, 0.16));
    ctx.fillStyle = bodyGrad;
    ctx.fill();

    // --- E. Clipped Interior Details (Belly, Scales, Patterns, Lateral Line, Operculum, Specular) ---
    ctx.save();
    traceBodyPath(ctx, entry.bodyShape, rx, ry, peduncleHalfH);
    ctx.clip();

    // 1. Naturalistic Countershaded Belly (clean luminous chest & underbelly)
    const bellyGrad = ctx.createRadialGradient(
      rx * 0.16,
      ry * 0.72,
      2,
      rx * 0.12,
      ry * 0.68,
      rx * 0.96
    );
    bellyGrad.addColorStop(0, hexAlpha(pal.bellyCss, 0.94));
    bellyGrad.addColorStop(0.56, hexAlpha(pal.bellyCss, 0.58));
    bellyGrad.addColorStop(1, hexAlpha(pal.bellyCss, 0));
    ctx.fillStyle = bellyGrad;
    ctx.beginPath();
    ctx.ellipse(rx * 0.1, ry * 0.76, rx * 0.96, ry * 0.56, -0.04, 0, Math.PI * 2);
    ctx.fill();

    // 2. Crisp Layered Scales across mid-to-rear torso (never cluttering the head/operculum)
    const showScales =
      entry.bodyShape !== 'shark_torpedo' &&
      entry.bodyShape !== 'ray_glide' &&
      entry.bodyShape !== 'puffer_round' &&
      h % 5 !== 0;
    if (showScales) {
      const scaleR = Math.max(4.0, Math.min(5.6, ry * 0.22));
      const scaleAlpha = entry.pattern === 'stripes' ? 0.16 : 0.28;
      ctx.lineWidth = ow.fine * 0.88;
      for (let row = -2; row <= 2; row++) {
        const sy = row * scaleR * 1.06;
        const offsetX = row % 2 === 0 ? 0 : scaleR * 0.58;
        for (let col = -4; col <= 0; col++) {
          const sx = col * scaleR * 1.24 + offsetX - rx * 0.08;
          if (sx > gillX - scaleR * 0.7 || sx < -rx * 0.88) continue;
          // Subtle upper-rim light glint on dorsal scales
          if (row <= 0) {
            ctx.fillStyle = `rgba(255,255,255,${scaleAlpha * 0.55})`;
            ctx.beginPath();
            ctx.arc(sx, sy, scaleR * 0.66, -Math.PI * 0.42, Math.PI * 0.42);
            ctx.fill();
          }
          // Crisp overlapping scale crescent arc
          ctx.strokeStyle = hexAlpha(richShade(pal.bodyCss, 0.52), scaleAlpha);
          ctx.beginPath();
          ctx.arc(sx, sy, scaleR * 0.66, -Math.PI * 0.4, Math.PI * 0.4);
          ctx.stroke();
        }
      }
    }

    // 3. Species Pattern Markings
    drawSpeciesPattern(ctx, entry, rx, ry, gillX);

    // 4. Delicate Curved Lateral-Line Shimmer (signature realistic fish anatomy!)
    ctx.strokeStyle = 'rgba(255,255,255,0.34)';
    ctx.lineWidth = Math.max(1.0, ow.fine * 0.95);
    ctx.beginPath();
    ctx.moveTo(gillX - 2, -ry * 0.16);
    ctx.bezierCurveTo(
      -rx * 0.16,
      -ry * 0.34,
      -rx * 0.56,
      -ry * 0.12,
      -rx * 0.94,
      0
    );
    ctx.stroke();

    // Subtle lateral keel ridge on fast pelagic fish (sharks/tuna/darts)
    if (entry.bodyShape === 'shark_torpedo' || entry.bodyShape === 'long_dart') {
      ctx.strokeStyle = hexAlpha(richShade(pal.bodyCss, 0.55), 0.36);
      ctx.lineWidth = ow.fine * 1.1;
      ctx.beginPath();
      ctx.moveTo(-rx * 0.62, 0);
      ctx.lineTo(-rx * 0.96, 0);
      ctx.stroke();
    }

    // Subtle surgeonfish scalpel spine near peduncle on tangs!
    if (entry.bodyShape === 'tang_disc') {
      ctx.fillStyle = lighten(pal.accentCss, 0.35);
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = ow.fine;
      ctx.beginPath();
      ctx.moveTo(-rx * 0.84, 0);
      ctx.lineTo(-rx * 0.68, -2.2);
      ctx.lineTo(-rx * 0.72, 2.2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    // 5. Dimensional Cel-Shaded Underside Core Shadow + Subtle Seabed Bounce Rim
    ctx.fillStyle = hexAlpha(richShade(pal.bodyCss, 0.52), 0.32);
    ctx.beginPath();
    ctx.ellipse(-rx * 0.04, ry * 0.94, rx * 1.06, ry * 0.38, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = hexAlpha(lighten(pal.bellyCss, 0.35), 0.42);
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(-rx * 0.58, ry * 0.78);
    ctx.quadraticCurveTo(rx * 0.12, ry * 0.95, rx * 0.72, ry * 0.56);
    ctx.stroke();

    // 6. Wet-Skin Glossy Dorsal Specular Ribbon & Highlight Pill
    const glossGrad = ctx.createLinearGradient(0, -ry * 0.96, 0, -ry * 0.24);
    glossGrad.addColorStop(0, 'rgba(255,255,255,0.54)');
    glossGrad.addColorStop(0.62, 'rgba(255,255,255,0.2)');
    glossGrad.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = glossGrad;
    ctx.beginPath();
    ctx.moveTo(-rx * 0.54, -ry * 0.38);
    ctx.bezierCurveTo(-rx * 0.18, -ry * 0.88, rx * 0.34, -ry * 0.92, rx * 0.68, -ry * 0.44);
    ctx.bezierCurveTo(rx * 0.34, -ry * 0.66, -rx * 0.14, -ry * 0.62, -rx * 0.54, -ry * 0.38);
    ctx.closePath();
    ctx.fill();

    // Crisp glossy oval specular pill on upper shoulder
    ctx.fillStyle = 'rgba(255,255,255,0.68)';
    ctx.beginPath();
    ctx.ellipse(rx * 0.02, -ry * 0.68, rx * 0.16, ry * 0.08, -0.1, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = 'rgba(255,255,255,0.72)';
    ctx.beginPath();
    ctx.ellipse(-rx * 0.24, -ry * 0.58, rx * 0.055, ry * 0.045, -0.24, 0, Math.PI * 2);
    ctx.fill();

    // 7. Sculpted Anatomical Operculum (Gill Plate) or Shark Gill Slits
    if (entry.bodyShape === 'shark_torpedo' || entry.bodyShape === 'ray_glide') {
      // 4 crisp curved shark/ray gill slits with subtle pale edge highlight
      for (let g = 0; g < 4; g++) {
        const gx = gillX + 2 - g * 3.6;
        ctx.strokeStyle = 'rgba(255,255,255,0.28)';
        ctx.lineWidth = ow.fine * 1.1;
        ctx.beginPath();
        ctx.arc(gx + 0.8, ry * 0.08, ry * 0.32, -0.44, 0.52);
        ctx.stroke();

        ctx.strokeStyle = hexAlpha(OUTLINE, 0.62);
        ctx.lineWidth = ow.fine * 1.25;
        ctx.beginPath();
        ctx.arc(gx, ry * 0.08, ry * 0.32, -0.44, 0.52);
        ctx.stroke();
      }
    } else {
      // Defined curved bony operculum plate separating head from torso
      const gillR = ry * 0.56;
      const gillCenterX = gillX + gillR * 0.88;
      // Soft shadow behind gill seam
      ctx.strokeStyle = hexAlpha(richShade(pal.bodyCss, 0.58), 0.38);
      ctx.lineWidth = ow.detail * 1.6;
      ctx.beginPath();
      ctx.arc(gillCenterX - 1.2, ry * 0.06, gillR, Math.PI * 0.7, Math.PI * 1.26);
      ctx.stroke();

      // Subtle glossy highlight along front rim of operculum
      ctx.strokeStyle = 'rgba(255,255,255,0.34)';
      ctx.lineWidth = ow.detail * 1.15;
      ctx.beginPath();
      ctx.arc(gillCenterX + 1.2, ry * 0.06, gillR, Math.PI * 0.74, Math.PI * 1.22);
      ctx.stroke();

      // Crisp dark Vector Toon gill-plate seam line
      ctx.strokeStyle = hexAlpha(OUTLINE, 0.68);
      ctx.lineWidth = ow.detail;
      ctx.beginPath();
      ctx.arc(gillCenterX, ry * 0.06, gillR, Math.PI * 0.72, Math.PI * 1.24);
      ctx.stroke();
    }

    ctx.restore();
  }

  // --- F. Crisp, Consistent Bold Vector Toon Body Outline ---
  traceBodyPath(ctx, entry.bodyShape, rx, ry, peduncleHalfH);
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = ow.body;
  ctx.stroke();

  // --- G. Expressive, Grounded Face (skip when silhouetted) ---
  if (!silhouetted) {
    drawFishFace(ctx, entry, eyeX, eyeY, eyeR, mouthX, mouthY, rx, ry, ow, isFriendly);
  }

  ctx.restore();
}

function drawSpeciesPattern(
  ctx: CanvasRenderingContext2D,
  entry: FishCatalogEntry,
  rx: number,
  ry: number,
  gillX: number
): void {
  const pal = entry.palette;
  ctx.save();

  if (entry.pattern === 'stripes') {
    // Contoured anatomical reef bars curving with the body's 3D cylindrical volume
    const stripeXs = [-rx * 0.54, -rx * 0.16, gillX + rx * 0.04];
    for (let i = 0; i < stripeXs.length; i++) {
      const sx = stripeXs[i];
      const sw = i === 1 ? rx * 0.19 : rx * 0.14;
      ctx.beginPath();
      ctx.moveTo(sx - sw * 0.25, -ry * 1.15);
      ctx.quadraticCurveTo(sx + sw * 0.68, 0, sx - sw * 0.28, ry * 1.15);
      ctx.lineTo(sx - sw * 0.96, ry * 1.15);
      ctx.quadraticCurveTo(sx - sw * 0.04, 0, sx - sw * 0.96, -ry * 1.15);
      ctx.closePath();

      ctx.fillStyle = hexAlpha(pal.accentCss, 0.88);
      ctx.fill();
      ctx.strokeStyle = hexAlpha(richShade(pal.bodyCss, 0.45), 0.34);
      ctx.lineWidth = 1.25;
      ctx.stroke();
    }
  } else if (entry.pattern === 'spots') {
    // Naturalistic reef ocelli / leopard spots with subtle dark rings & highlights
    const spots: [number, number, number][] = [
      [-rx * 0.56, -ry * 0.24, Math.min(4.8, ry * 0.21)],
      [-rx * 0.24, -ry * 0.4, Math.min(5.6, ry * 0.24)],
      [-rx * 0.32, ry * 0.14, Math.min(4.4, ry * 0.19)],
      [-rx * 0.02, -ry * 0.22, Math.min(4.6, ry * 0.2)],
      [-rx * 0.72, ry * 0.04, Math.min(3.3, ry * 0.15)],
      [-rx * 0.1, ry * 0.2, Math.min(3.6, ry * 0.16)],
    ];
    for (const [px, py, pr] of spots) {
      ctx.fillStyle = hexAlpha(pal.accentCss, 0.88);
      ctx.beginPath();
      ctx.arc(px, py, pr, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = hexAlpha(richShade(pal.bodyCss, 0.48), 0.32);
      ctx.lineWidth = 1.0;
      ctx.stroke();

      ctx.fillStyle = 'rgba(255,255,255,0.38)';
      ctx.beginPath();
      ctx.arc(px - pr * 0.25, py - pr * 0.25, pr * 0.32, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (entry.pattern === 'biolum') {
    // Bioluminescent photophore rows following the lateral line & ventral edge
    const pts: [number, number, number][] = [
      [-rx * 0.62, -ry * 0.14, 3.2],
      [-rx * 0.38, -ry * 0.34, 4.0],
      [-rx * 0.14, -ry * 0.26, 3.6],
      [-rx * 0.48, ry * 0.22, 3.0],
      [-rx * 0.22, ry * 0.28, 3.4],
      [rx * 0.04, ry * 0.18, 2.8],
    ];
    for (const [px, py, pr] of pts) {
      const g = ctx.createRadialGradient(px, py, 0.4, px, py, pr * 2.1);
      g.addColorStop(0, '#FFFFFF');
      g.addColorStop(0.36, hexAlpha(pal.glowCss, 0.9));
      g.addColorStop(1, hexAlpha(pal.glowCss, 0));
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(px, py, pr * 2.1, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (entry.pattern === 'chevron') {
    // Sleek pelagic mackerel / barracuda chevron bars
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    for (const sx of [-rx * 0.56, -rx * 0.28, 0]) {
      ctx.strokeStyle = hexAlpha(pal.accentCss, 0.86);
      ctx.lineWidth = 4.2;
      ctx.beginPath();
      ctx.moveTo(sx - 5.5, -ry * 0.72);
      ctx.quadraticCurveTo(sx + 5.5, -ry * 0.06, sx - 4.5, ry * 0.56);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(255,255,255,0.32)';
      ctx.lineWidth = 1.4;
      ctx.stroke();
    }
  } else if (entry.pattern === 'saddle') {
    // Bold naturalistic dorsal saddle cape
    const g = ctx.createLinearGradient(0, -ry, 0, ry * 0.12);
    g.addColorStop(0, hexAlpha(pal.accentCss, 0.92));
    g.addColorStop(1, hexAlpha(mixHex(pal.accentCss, pal.bodyCss, 0.35), 0.7));
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(-rx * 0.16, -ry * 0.52, rx * 0.56, ry * 0.54, -0.06, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.4)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
  } else if (entry.pattern === 'sunburst') {
    // Radiating reef dorsal bands
    const cx = -rx * 0.16;
    const cy = -ry * 0.08;
    ctx.fillStyle = hexAlpha(pal.accentCss, 0.38);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 - 0.3;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, rx * 0.84, a, a + 0.24);
      ctx.closePath();
      ctx.fill();
    }
  } else if (entry.pattern === 'mosaic') {
    // Iridescent reef wrasse/parrotfish flank patches
    const patches: [number, number, number][] = [
      [-rx * 0.54, -ry * 0.16, 4.8],
      [-rx * 0.28, -ry * 0.34, 5.4],
      [-rx * 0.3, ry * 0.14, 4.5],
      [-rx * 0.06, -ry * 0.14, 4.8],
    ];
    for (const [dx, dy, dr] of patches) {
      ctx.fillStyle = hexAlpha(pal.accentCss, 0.78);
      ctx.beginPath();
      ctx.ellipse(dx, dy, dr * 1.18, dr * 0.82, -0.14, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.34)';
      ctx.beginPath();
      ctx.ellipse(dx - dr * 0.22, dy - dr * 0.18, dr * 0.4, dr * 0.26, -0.2, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    // 'gradient': pelagic dorsal-to-flank iridescence + subtle pearl scales
    const grad = ctx.createLinearGradient(-rx * 0.8, -ry, rx * 0.4, ry * 0.45);
    grad.addColorStop(0, hexAlpha(pal.accentCss, 0.72));
    grad.addColorStop(0.52, hexAlpha(pal.accentCss, 0.24));
    grad.addColorStop(1, hexAlpha(pal.accentCss, 0));
    ctx.fillStyle = grad;
    ctx.fillRect(-rx, -ry, rx * 2, ry * 2);

    ctx.fillStyle = 'rgba(255,255,255,0.48)';
    ctx.beginPath();
    ctx.arc(-rx * 0.38, -ry * 0.28, 2.2, 0, Math.PI * 2);
    ctx.arc(-rx * 0.2, -ry * 0.38, 1.8, 0, Math.PI * 2);
    ctx.arc(-rx * 0.04, -ry * 0.26, 2.0, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

// =============================================================================
// Expressive, Grounded Eye & Face Rendering (Friendly Companions vs Fierce Wild)
// =============================================================================
function drawSingleEye(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  erX: number,
  erY: number,
  irisGlow: string,
  isPred: boolean,
  isLarge: boolean,
  isFriendly: boolean,
  ow: FishOutlineWeights,
  isFarEye: boolean
): void {
  ctx.save();
  ctx.translate(cx, cy);
  if (!isFriendly) {
    ctx.rotate(isFarEye ? -0.07 : 0.07);
  }

  // Subtle recessed orbital rim shadow on skin around eye
  ctx.fillStyle = 'rgba(16, 28, 58, 0.16)';
  ctx.beginPath();
  ctx.ellipse(0, 0.7, erX + 1.1, erY + 1.0, 0, 0, Math.PI * 2);
  ctx.fill();

  // Sclera (bright white for friendly, tense pale-ivory / amber-tinted for wild/predators)
  ctx.fillStyle = isFriendly ? '#FFFFFF' : isPred ? '#FFF7CC' : '#F4F8FC';
  ctx.beginPath();
  ctx.ellipse(0, 0, erX, erY * 0.95, 0, 0, Math.PI * 2);
  ctx.fill();

  // Clipped interior of eye
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(0, 0, Math.max(1, erX - 0.35), Math.max(1, erY * 0.95 - 0.35), 0, 0, Math.PI * 2);
  ctx.clip();

  // Upper eyelid drop shadow
  ctx.fillStyle = isFriendly ? 'rgba(16, 28, 58, 0.14)' : 'rgba(16, 28, 58, 0.28)';
  ctx.beginPath();
  ctx.ellipse(
    0,
    -erY * (isFriendly ? 0.68 : 0.56),
    erX * 1.15,
    erY * 0.62,
    isFriendly ? 0 : isFarEye ? -0.22 : 0.22,
    0,
    Math.PI * 2
  );
  ctx.fill();

  // Layered iris with rich radial gradient & dark limbal ring
  const ix = erX * (isFarEye ? 0.06 : 0.14);
  const iy = erY * (isFriendly ? 0.02 : 0.06);
  const irX = erX * (isFriendly ? 0.72 : isPred ? 0.68 : 0.7);
  const irY = erY * (isFriendly ? 0.76 : 0.74);

  const irisGrad = ctx.createRadialGradient(ix, iy, 0.4, ix, iy, Math.max(irX, irY));
  if (isFriendly) {
    irisGrad.addColorStop(0, '#4EE1FF');
    irisGrad.addColorStop(0.55, '#1B6AD4');
    irisGrad.addColorStop(1, '#0C1E42');
  } else if (isPred) {
    irisGrad.addColorStop(0, '#FFEB55');
    irisGrad.addColorStop(0.55, '#FF5C26');
    irisGrad.addColorStop(1, '#6E0A1E');
  } else if (isLarge) {
    irisGrad.addColorStop(0, '#FFE45E');
    irisGrad.addColorStop(0.6, '#FF7B29');
    irisGrad.addColorStop(1, '#3D1030');
  } else {
    irisGrad.addColorStop(0, '#FFF08A');
    irisGrad.addColorStop(0.58, mixHex('#FF8A2B', irisGlow, 0.34));
    irisGrad.addColorStop(1, '#1A244D');
  }
  ctx.fillStyle = irisGrad;
  ctx.beginPath();
  ctx.ellipse(ix, iy, irX, irY, 0, 0, Math.PI * 2);
  ctx.fill();

  // Pupil (focused vertical slit on predators, crisp round on others)
  ctx.fillStyle = '#070B18';
  ctx.beginPath();
  if (!isFriendly && isPred) {
    ctx.ellipse(ix + irX * 0.05, iy, irX * 0.3, irY * 0.76, 0.06, 0, Math.PI * 2);
  } else {
    ctx.ellipse(ix + irX * 0.05, iy, irX * 0.46, irY * 0.52, 0, 0, Math.PI * 2);
  }
  ctx.fill();

  // Glossy specular catchlights (warm twin sparkles on friendly, sharp glint on wild)
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.arc(
    ix + (isFriendly ? -irX * 0.22 : irX * 0.22),
    iy - irY * 0.28,
    Math.min(irX, irY) * (isFriendly ? 0.32 : 0.24),
    0,
    Math.PI * 2
  );
  ctx.fill();
  if (isFriendly) {
    ctx.beginPath();
    ctx.arc(ix + irX * 0.24, iy + irY * 0.24, Math.min(irX, irY) * 0.15, 0, Math.PI * 2);
    ctx.fill();
  }

  // Fierce slanted upper eyelid on wild/predator fish
  if (!isFriendly) {
    ctx.fillStyle = isPred ? '#1E2A48' : '#263659';
    ctx.beginPath();
    if (isFarEye) {
      ctx.moveTo(-erX * 1.2, -erY * 0.16);
      ctx.lineTo(erX * 1.2, -erY * 0.78);
      ctx.lineTo(erX * 1.2, -erY * 1.3);
      ctx.lineTo(-erX * 1.2, -erY * 1.3);
    } else {
      ctx.moveTo(-erX * 1.2, -erY * 0.78);
      ctx.lineTo(erX * 1.2, -erY * 0.12);
      ctx.lineTo(erX * 1.2, -erY * 1.3);
      ctx.lineTo(-erX * 1.2, -erY * 1.3);
    }
    ctx.closePath();
    ctx.fill();
  }

  ctx.restore(); // end eye clip

  // Crisp Vector Toon eye outline
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = isFarEye ? ow.eye * 0.92 : ow.eye * 1.05;
  ctx.beginPath();
  ctx.ellipse(0, 0, erX, erY * 0.95, 0, 0, Math.PI * 2);
  ctx.stroke();

  ctx.restore();
}

function getFarEyeCoords(entry: FishCatalogEntry, rx: number, ry: number, ey: number, erX: number, erY: number) {
  const isNarrowSnout =
    entry.bodyShape === 'butterfly_kite' ||
    entry.bodyShape === 'banner_crest' ||
    entry.bodyShape === 'trigger_wedge' ||
    entry.bodyShape === 'long_dart' ||
    entry.bodyShape === 'shark_torpedo';
  const farEx = rx * (isNarrowSnout ? 0.76 : 0.82);
  const farEy = ey + ry * 0.02;
  const farErX = erX * 0.48;
  const farErY = erY * 0.84;
  return { farEx, farEy, farErX, farErY };
}

function drawFishFace(
  ctx: CanvasRenderingContext2D,
  entry: FishCatalogEntry,
  ex: number,
  ey: number,
  er: number,
  mx: number,
  my: number,
  rx: number,
  ry: number,
  ow: FishOutlineWeights,
  isFriendly: boolean
): void {
  const pal = entry.palette;
  const isPred = entry.predator && !isFriendly;
  const isLarge = entry.tier >= 2 && !isFriendly;

  const erX = er * 0.94;
  const erY = er * 0.96;
  const { farEx, farEy, farErX, farErY } = getFarEyeCoords(entry, rx, ry, ey, erX, erY);
  const irisGlow = isPred ? '#FF5E2B' : mixHex(pal.glowCss, '#FFB347', 0.55);

  // 1. Far-side eye (subtle 3/4 marine perspective)
  drawSingleEye(ctx, farEx, farEy, farErX, farErY, irisGlow, isPred, isLarge, isFriendly, ow, true);

  // 2. Near-side primary eye
  drawSingleEye(ctx, ex, ey, erX, erY, irisGlow, isPred, isLarge, isFriendly, ow, false);

  // 3. Subtle nostril pit (naris) on the snout for grounded realism
  const narisX = (ex + farEx) * 0.52 + erX * 0.45;
  const narisY = ey + erY * 0.34;
  ctx.fillStyle = hexAlpha(OUTLINE, 0.55);
  ctx.beginPath();
  ctx.ellipse(narisX, narisY, 1.2, 0.8, 0.2, 0, Math.PI * 2);
  ctx.fill();

  // 4. Expressive Eyebrows (friendly arched brows vs fierce furrowed brows)
  ctx.strokeStyle = OUTLINE;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  if (isFriendly) {
    ctx.lineWidth = ow.eyeLid * 0.92;
    ctx.beginPath();
    ctx.moveTo(ex - erX * 0.62, ey - erY * 1.12);
    ctx.quadraticCurveTo(ex, ey - erY * 1.42, ex + erX * 0.58, ey - erY * 1.06);
    ctx.stroke();

    // Soft warm cheek blush on friendly story companions
    ctx.fillStyle = 'rgba(255, 132, 168, 0.42)';
    ctx.beginPath();
    ctx.ellipse(ex - erX * 0.35, ey + erY * 1.25, erX * 0.6, erY * 0.32, 0, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.lineWidth = isPred ? ow.eyeLid * 1.5 : ow.eyeLid * 1.24;
    ctx.beginPath();
    ctx.moveTo(ex - erX * 0.92, ey - erY * 1.02);
    ctx.lineTo(ex + erX * 0.94, ey - erY * 0.24);
    ctx.moveTo(farEx - farErX * 0.92, farEy - farErY * 0.28);
    ctx.lineTo(farEx + farErX * 0.86, farEy - farErY * 0.96);
    ctx.stroke();

    if (isPred || isLarge) {
      ctx.lineWidth = ow.detail * 0.9;
      ctx.beginPath();
      ctx.moveTo(ex + erX * 1.04, ey - erY * 0.5);
      ctx.lineTo(ex + erX * 1.26, ey - erY * 0.16);
      ctx.stroke();
    }
  }

  // 5. Sculpted Mouth / Lips / Jawline positioned cleanly below eyes & toward snout
  const eyeBottomY = Math.max(ey + erY, farEy + farErY) + ow.eye * 0.5;
  const mouthY = Math.min(ry * 0.58, Math.max(my, eyeBottomY + Math.max(2.4, ry * 0.1)));
  const mouthCenterX = Math.min(rx * 0.88, Math.max(mx, ex + erX * 1.25));

  ctx.strokeStyle = OUTLINE;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  if (isFriendly) {
    // Cheerful sculpted cartoon smile with subtle lower-lip contour
    const halfW = Math.min(5.2, rx * 0.15);
    ctx.lineWidth = ow.eye * 0.98;
    ctx.beginPath();
    ctx.moveTo(mouthCenterX - halfW, mouthY - 0.6);
    ctx.quadraticCurveTo(mouthCenterX + halfW * 0.1, mouthY + 3.2, mouthCenterX + halfW, mouthY - 0.8);
    ctx.stroke();
  } else if (isPred || isLarge) {
    // Sculpted predatory snarl with angled jawline & sharp white fangs
    const halfW = Math.min(7.2, rx * 0.19);
    ctx.fillStyle = '#520B24';
    ctx.beginPath();
    ctx.moveTo(mouthCenterX - halfW, mouthY + 1.0);
    ctx.quadraticCurveTo(mouthCenterX, mouthY - 2.6, mouthCenterX + halfW * 0.92, mouthY + 0.6);
    ctx.quadraticCurveTo(mouthCenterX, mouthY + 4.4, mouthCenterX - halfW, mouthY + 1.0);
    ctx.closePath();
    ctx.fill();

    // Sharp triangular white teeth along upper jaw
    ctx.fillStyle = '#FFFFFF';
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = ow.fine;
    const toothCount = isPred ? 3 : 2;
    for (let ti = 0; ti < toothCount; ti++) {
      const frac = toothCount === 3 ? (ti - 1) * 0.56 : ti === 0 ? -0.44 : 0.44;
      const fx = mouthCenterX + halfW * frac;
      ctx.beginPath();
      ctx.moveTo(fx - 1.35, mouthY - 0.3);
      ctx.lineTo(fx, mouthY + (isPred ? 3.1 : 2.4));
      ctx.lineTo(fx + 1.35, mouthY - 0.3);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    // Crisp upper & lower jaw contour
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = ow.eye * 0.95;
    ctx.beginPath();
    ctx.moveTo(mouthCenterX - halfW, mouthY + 1.0);
    ctx.quadraticCurveTo(mouthCenterX, mouthY - 2.6, mouthCenterX + halfW * 0.92, mouthY + 0.6);
    ctx.stroke();
  } else {
    // Determined scowling reef fish mouth with sculpted lip & tiny snaggletooth
    const halfW = Math.min(4.6, rx * 0.135);
    ctx.lineWidth = ow.eye * 0.94;
    ctx.beginPath();
    ctx.moveTo(mouthCenterX - halfW, mouthY + 1.4);
    ctx.quadraticCurveTo(mouthCenterX, mouthY - 1.8, mouthCenterX + halfW, mouthY + 1.0);
    ctx.stroke();

    // Subtle lower-lip crease
    ctx.strokeStyle = hexAlpha(OUTLINE, 0.35);
    ctx.lineWidth = ow.fine;
    ctx.beginPath();
    ctx.moveTo(mouthCenterX - halfW * 0.55, mouthY + 2.6);
    ctx.quadraticCurveTo(mouthCenterX, mouthY + 3.4, mouthCenterX + halfW * 0.55, mouthY + 2.4);
    ctx.stroke();

    // Tiny defiant white snaggletooth peeking from scowl
    ctx.fillStyle = '#FFFFFF';
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = ow.fine * 0.9;
    ctx.beginPath();
    ctx.moveTo(mouthCenterX + halfW * 0.14, mouthY + 0.1);
    ctx.lineTo(mouthCenterX + halfW * 0.42, mouthY + 2.3);
    ctx.lineTo(mouthCenterX + halfW * 0.68, mouthY + 0.4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
}

// =============================================================================
// 5. Open Chomp Jaw Overlay (fierce toothed snap jaw for wild fish)
// =============================================================================
export function drawChompJaw(
  ctx: CanvasRenderingContext2D,
  isPredator: boolean,
  weights?: FishOutlineWeights
): void {
  const jawOutline = weights ? weights.fin : 1.7;
  const toothOutline = weights ? weights.fine : 0.95;

  ctx.save();
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  if (isPredator) {
    ctx.fillStyle = '#520B24';
    ctx.beginPath();
    ctx.ellipse(-2, 1, 9.4, 7.6, -0.1, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    ctx.clip();
    ctx.fillStyle = '#D9436B';
    ctx.beginPath();
    ctx.ellipse(-3.5, 5.4, 6.2, 3.6, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#FFFFFF';
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = toothOutline;
    for (const tx of [-7.0, -2.9, 1.2, 4.6]) {
      ctx.beginPath();
      ctx.moveTo(tx - 1.8, -5.8);
      ctx.lineTo(tx, -0.6);
      ctx.lineTo(tx + 1.8, -5.8);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    for (const tx of [-5.0, -0.8, 3.0]) {
      ctx.beginPath();
      ctx.moveTo(tx - 1.6, 7.8);
      ctx.lineTo(tx, 3.4);
      ctx.lineTo(tx + 1.6, 7.8);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();

    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = jawOutline;
    ctx.beginPath();
    ctx.ellipse(-2, 1, 9.4, 7.6, -0.1, 0, Math.PI * 2);
    ctx.stroke();
  } else {
    const traceSnarlMouth = () => {
      ctx.beginPath();
      ctx.moveTo(-8.6, 1.0);
      ctx.quadraticCurveTo(-1.5, -4.8, 5.6, 0.6);
      ctx.bezierCurveTo(5.8, 6.2, -1.5, 7.8, -5.4, 6.8);
      ctx.bezierCurveTo(-8.6, 5.8, -9.4, 3.0, -8.6, 1.0);
      ctx.closePath();
    };
    traceSnarlMouth();
    ctx.fillStyle = '#6B1332';
    ctx.fill();

    ctx.save();
    traceSnarlMouth();
    ctx.clip();
    ctx.fillStyle = '#E0527B';
    ctx.beginPath();
    ctx.ellipse(-2.0, 5.6, 5.4, 3.2, -0.05, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#FFFFFF';
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = toothOutline;
    for (const tx of [-5.0, -1.1, 2.6]) {
      ctx.beginPath();
      ctx.moveTo(tx - 1.5, -3.0);
      ctx.lineTo(tx, 0.8);
      ctx.lineTo(tx + 1.5, -3.0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();

    traceSnarlMouth();
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = jawOutline;
    ctx.stroke();
  }
  ctx.restore();
}

// =============================================================================
// 6. Periodic Blink & Fierce Chomp-Squint Eye Overlays (centered at local 20, -5)
// =============================================================================
export const FACE_OVERLAY_PIVOT_X = 20;
export const FACE_OVERLAY_PIVOT_Y = -5;

function getDualEyeMetrics(entry: FishCatalogEntry, geom: FishBodyGeometry) {
  const erX = geom.eyeR * 0.94;
  const erY = geom.eyeR * 0.96;
  const { farEx, farEy, farErX, farErY } = getFarEyeCoords(
    entry,
    geom.rx,
    geom.ry,
    geom.eyeY,
    erX,
    erY
  );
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
  const lidColor = lighten(entry.palette.bodyCss, 0.06);

  ctx.save();
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  const drawClosedEye = (cx: number, cy: number, rx: number, ry: number, isFar: boolean) => {
    ctx.fillStyle = lidColor;
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx + ow.eye * 0.75, ry + ow.eye * 0.75, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = isFar ? ow.eye * 1.08 : ow.eyeLid * 1.22;
    ctx.beginPath();
    if (isFar) {
      ctx.moveTo(cx - rx * 0.85, cy + ry * 0.2);
      ctx.lineTo(cx + rx * 0.85, cy - ry * 0.16);
    } else {
      ctx.moveTo(cx - rx * 0.85, cy - ry * 0.18);
      ctx.lineTo(cx + rx * 0.85, cy + ry * 0.22);
    }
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
  const lidColor = lighten(entry.palette.bodyCss, 0.06);

  ctx.save();
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  const drawFierceSquint = (cx: number, cy: number, rx: number, ry: number, isFar: boolean) => {
    ctx.fillStyle = lidColor;
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx + ow.eye * 0.75, ry + ow.eye * 0.75, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = isFar ? ow.eye * 1.12 : ow.eyeLid * 1.26;
    ctx.beginPath();
    if (isFar) {
      ctx.moveTo(cx + rx * 0.8, cy - ry * 0.44);
      ctx.lineTo(cx - rx * 0.68, cy + ry * 0.08);
      ctx.lineTo(cx + rx * 0.74, cy + ry * 0.46);
    } else {
      ctx.moveTo(cx - rx * 0.8, cy - ry * 0.44);
      ctx.lineTo(cx + rx * 0.74, cy + ry * 0.08);
      ctx.lineTo(cx - rx * 0.74, cy + ry * 0.46);
    }
    ctx.stroke();
  };

  drawFierceSquint(m.farX, m.farY, m.farErX, m.farErY, true);
  drawFierceSquint(m.nearX, m.nearY, m.erX, m.erY, false);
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

  // Compute uniform scale so any sleek or tall fish + tail + dorsal fits cleanly with margin
  const tailReach = Math.max(22, Math.min(34, geom.rx * 0.78));
  const totalW = geom.rx * 2.25 + tailReach + 14;
  const totalH = geom.ry * 2.2 + 44;
  const scale = Math.min((w * 0.84) / totalW, (h * 0.8) / totalH);

  // Consistent thumbnail outline weight (~1.65 CSS px on 2x FishDex canvas)
  const thumbWeights = getFishOutlineWeights(entry, geom, 3.2 / Math.max(0.5, scale));

  ctx.save();
  ctx.translate(w * 0.56, h * 0.53);
  ctx.scale(scale, scale);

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

  // 3. Body + Ventral/Anal Fins + Operculum + Scales + Expressive Face
  drawBodyAndFace(ctx, entry, geom, silhouetted, thumbWeights);

  // 4. Pectoral Fin
  ctx.save();
  ctx.translate(geom.pecX, geom.pecY);
  drawPectoralFin(ctx, entry, geom, silhouetted, thumbWeights);
  ctx.restore();

  ctx.restore();
}
