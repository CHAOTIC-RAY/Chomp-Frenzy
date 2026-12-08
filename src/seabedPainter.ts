import Phaser from 'phaser';
import { WORLD_HEIGHT } from './config';
import { DayPhase } from './types';
import { wasmRenderSeabedCausticsAndFlora, wasmRenderSunRays } from './wasmEngine';

const OUTLINE = 0x101c3a;

export type SeabedFloraKind =
  | 'staghorn_coral'
  | 'brain_coral'
  | 'sea_anemone'
  | 'lush_kelp'
  | 'sea_fan';

export interface SeabedFloraItem {
  x: number;
  baseY: number;
  kind: SeabedFloraKind;
  height: number;
  width: number;
  phase: number;
  swaySpeed: number;
  swayAmp: number;
  baseColor: number;
  shadeColor: number;
  highlightColor: number;
  glowColor: number;
  biolum: boolean;
  seed: number;
}

export function buildSeabedFloraItems(
  worldWidth: number,
  getSeabedY: (x: number) => number,
  clamXs: number[]
): SeabedFloraItem[] {
  const items: SeabedFloraItem[] = [];
  const kinds: SeabedFloraKind[] = [
    'staghorn_coral',
    'lush_kelp',
    'brain_coral',
    'sea_anemone',
    'sea_fan',
  ];

  const palettes: Record<
    SeabedFloraKind,
    { base: number; shade: number; hi: number; glow: number; biolum: boolean }[]
  > = {
    staghorn_coral: [
      { base: 0xff5e8a, shade: 0xc42d63, hi: 0xffb3cc, glow: 0xff7ae0, biolum: true },
      { base: 0xff8a47, shade: 0xc95224, hi: 0xffd299, glow: 0xffb86b, biolum: false },
      { base: 0x9b64ff, shade: 0x6231ba, hi: 0xd9bfff, glow: 0xc98cff, biolum: true },
      { base: 0x26c7d9, shade: 0x117e9c, hi: 0x9ef8ff, glow: 0x5ef8ff, biolum: true },
    ],
    brain_coral: [
      { base: 0xff9b3d, shade: 0xc95e1a, hi: 0xffe094, glow: 0xffc45c, biolum: false },
      { base: 0xe85d9e, shade: 0xa32c68, hi: 0xffb8db, glow: 0xff7ad9, biolum: true },
      { base: 0x45c9a3, shade: 0x1e806b, hi: 0xa8ffe4, glow: 0x6bffda, biolum: true },
    ],
    sea_anemone: [
      { base: 0xc85eff, shade: 0x7b29b8, hi: 0xefc2ff, glow: 0xe38aff, biolum: true },
      { base: 0xff6b7a, shade: 0xbf2e46, hi: 0xffc4cc, glow: 0xff85a6, biolum: true },
      { base: 0x35d4c6, shade: 0x158585, hi: 0xb3fff7, glow: 0x6bffea, biolum: true },
    ],
    lush_kelp: [
      { base: 0x24b86d, shade: 0x107549, hi: 0x8cffb0, glow: 0x6bffb8, biolum: false },
      { base: 0x1ea896, shade: 0x0e6b68, hi: 0x7effeb, glow: 0x59f8ff, biolum: true },
    ],
    sea_fan: [
      { base: 0xff725c, shade: 0xba372d, hi: 0xffc7b3, glow: 0xff9478, biolum: false },
      { base: 0x7c6cff, shade: 0x4838b5, hi: 0xc7c2ff, glow: 0x9e8cff, biolum: true },
    ],
  };

  let idx = 0;
  const kindOrder: SeabedFloraKind[] = [
    'staghorn_coral',
    'lush_kelp',
    'brain_coral',
    'sea_anemone',
    'sea_fan',
    'lush_kelp',
    'staghorn_coral',
    'brain_coral',
  ];
  for (let x = 68; x < worldWidth - 52; x += 94) {
    const nearClam = clamXs.some((cx) => Math.abs(cx - x) < 48);
    const px = nearClam ? x + 50 : x + ((idx * 29) % 28) - 14;
    if (px > worldWidth - 40) continue;

    const kind = kindOrder[idx % kindOrder.length];
    const palList = palettes[kind];
    const pal = palList[idx % palList.length];

    const height =
      kind === 'lush_kelp'
        ? 110 + ((idx * 31) % 62)
        : kind === 'staghorn_coral'
          ? 74 + ((idx * 23) % 34)
          : kind === 'sea_fan'
            ? 72 + ((idx * 19) % 28)
            : kind === 'sea_anemone'
              ? 52 + ((idx * 17) % 22)
              : 44 + ((idx * 13) % 20); // brain_coral

    const width =
      kind === 'brain_coral'
        ? 76 + ((idx * 17) % 28)
        : kind === 'staghorn_coral'
          ? 64
          : kind === 'sea_fan'
            ? 62
            : kind === 'sea_anemone'
              ? 52
              : 32;

    items.push({
      x: px,
      baseY: getSeabedY(px) + 12 + (idx % 3) * 4,
      kind,
      height,
      width,
      phase: idx * 0.92,
      swaySpeed:
        kind === 'lush_kelp'
          ? 1.75
          : kind === 'sea_anemone'
            ? 2.25
            : kind === 'sea_fan'
              ? 1.3
              : kind === 'staghorn_coral'
                ? 0.95
                : 0.7,
      swayAmp:
        kind === 'lush_kelp'
          ? 17
          : kind === 'sea_anemone'
            ? 10
            : kind === 'sea_fan'
              ? 8.5
              : kind === 'staghorn_coral'
                ? 4.2
                : 1.5,
      baseColor: pal.base,
      shadeColor: pal.shade,
      highlightColor: pal.hi,
      glowColor: pal.glow,
      biolum: pal.biolum,
      seed: idx * 17 + 7,
    });
    idx += 1;
  }

  return items;
}

/** Sample a smooth quadratic curve into points for crisp rounded organic branches */
function sampleQuad(
  x0: number,
  y0: number,
  cx: number,
  cy: number,
  x1: number,
  y1: number,
  steps = 7
): { x: number; y: number }[] {
  const pts: { x: number; y: number }[] = [];
  for (let i = 0; i <= steps; i++) {
    const u = i / steps;
    const inv = 1 - u;
    pts.push({
      x: inv * inv * x0 + 2 * inv * u * cx + u * u * x1,
      y: inv * inv * y0 + 2 * inv * u * cy + u * u * y1,
    });
  }
  return pts;
}

function strokePolyline(
  g: Phaser.GameObjects.Graphics,
  pts: { x: number; y: number }[],
  width: number,
  color: number,
  alpha = 1
): void {
  if (pts.length < 2) return;
  g.lineStyle(width, color, alpha);
  g.beginPath();
  g.moveTo(pts[0].x, pts[0].y);
  for (let i = 1; i < pts.length; i++) {
    g.lineTo(pts[i].x, pts[i].y);
  }
  g.strokePath();
}

/**
 * Draws a tapered, cel-shaded organic curved limb/branch (base width -> tip width)
 * with rounded tip cap. Supports outline pass and fill/cel-shade pass.
 */
function drawTaperedBranch(
  g: Phaser.GameObjects.Graphics,
  pts: { x: number; y: number }[],
  baseR: number,
  tipR: number,
  color: number,
  alpha = 1
): void {
  const n = pts.length;
  if (n < 2) return;
  const leftSide: { x: number; y: number }[] = [];
  const rightSide: { x: number; y: number }[] = [];

  for (let i = 0; i < n; i++) {
    const frac = i / (n - 1);
    const r = baseR + (tipR - baseR) * frac;
    const prev = pts[Math.max(0, i - 1)];
    const next = pts[Math.min(n - 1, i + 1)];
    const dx = next.x - prev.x;
    const dy = next.y - prev.y;
    const len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len;
    const ny = dx / len;
    leftSide.push({ x: pts[i].x + nx * r, y: pts[i].y + ny * r });
    rightSide.push({ x: pts[i].x - nx * r, y: pts[i].y - ny * r });
  }

  g.fillStyle(color, alpha);
  g.beginPath();
  g.moveTo(leftSide[0].x, leftSide[0].y);
  for (let i = 1; i < n; i++) g.lineTo(leftSide[i].x, leftSide[i].y);
  for (let i = n - 1; i >= 0; i--) g.lineTo(rightSide[i].x, rightSide[i].y);
  g.closePath();
  g.fillPath();

  // Rounded base and tip caps
  g.fillCircle(pts[0].x, pts[0].y, baseR);
  g.fillCircle(pts[n - 1].x, pts[n - 1].y, tipR);
}

/**
 * Renders animated volumetric sun/moon caustic light rays shining from the surface
 * down onto the sandy seabed, reacting smoothly to the Day-Sunset-Night cycle.
 */
export function drawVolumetricSunRays(
  g: Phaser.GameObjects.Graphics,
  camScrollX: number,
  viewW: number,
  viewH: number,
  t: number,
  dayPhase: DayPhase,
  beamMult: number,
  nightFactor: number,
  biomeBeamColor: number,
  lowDetail = false
): void {
  if (
    wasmRenderSunRays(
      g,
      camScrollX,
      viewW,
      viewH,
      t,
      dayPhase,
      beamMult,
      nightFactor,
      biomeBeamColor,
      lowDetail
    )
  ) {
    return;
  }

  g.clear();

  const isNight = dayPhase === 'night';
  const isSunset = dayPhase === 'sunset';

  // Pick ray palette based on day-night cycle
  const outerColor = isNight ? 0x5ab8ff : isSunset ? 0xff9a4d : biomeBeamColor;
  const coreColor = isNight ? 0xb5ecff : isSunset ? 0xffe094 : 0xfffce0;

  // Day = bright crisp rays, Sunset = warm slanting rays, Night = soft ethereal moonlit rays
  const intensity = isNight
    ? Math.max(0.22, 0.36 * (0.65 + 0.35 * nightFactor))
    : isSunset
      ? 0.78 * beamMult
      : 1.0 * beamMult;

  const slant = isSunset ? 210 : isNight ? 115 : 155;
  const raySpacing = lowDetail ? Math.max(240, viewW / 3.8) : Math.max(170, viewW / 6.2);
  const rayCount = Math.ceil(viewW / raySpacing) + 2;
  const parallaxOffset = ((camScrollX * 0.18) % raySpacing + raySpacing) % raySpacing;

  for (let i = -1; i < rayCount; i++) {
    const idx = i + Math.floor((camScrollX * 0.18) / raySpacing);
    const wave = Math.sin(t * 0.85 + idx * 1.45);
    const shimmer = 0.5 + 0.5 * Math.sin(t * 1.9 + idx * 2.3);
    const topX = i * raySpacing - parallaxOffset + wave * 28;
    const topW = 46 + ((Math.abs(idx) * 23) % 44) + shimmer * 14;
    const botW = topW * 2.45;
    const botX = topX + slant + Math.sin(t * 0.55 + idx) * 22;
    const rayH = viewH + 40;

    // 1. Soft outer volumetric light cone
    const outerAlpha = (0.065 + shimmer * 0.045) * intensity;
    g.fillStyle(outerColor, outerAlpha);
    g.beginPath();
    g.moveTo(topX - topW * 0.5, -16);
    g.lineTo(topX + topW * 0.5, -16);
    g.lineTo(botX + botW * 0.5, rayH);
    g.lineTo(botX - botW * 0.5, rayH);
    g.closePath();
    g.fillPath();

    // 2. Inner brighter caustic shaft
    const innerAlpha = (0.055 + shimmer * 0.055) * intensity;
    g.fillStyle(coreColor, innerAlpha);
    g.beginPath();
    g.moveTo(topX - topW * 0.22, -16);
    g.lineTo(topX + topW * 0.22, -16);
    g.lineTo(botX + botW * 0.19, rayH * 0.96);
    g.lineTo(botX - botW * 0.19, rayH * 0.96);
    g.closePath();
    g.fillPath();

    // 3. Thin dancing caustic light filament inside each shaft (skipped on lowDetail)
    if (!lowDetail) {
      const filShift = Math.sin(t * 2.4 + idx * 1.7) * (topW * 0.24);
      g.fillStyle(0xffffff, (0.045 + shimmer * 0.055) * intensity);
      g.beginPath();
      g.moveTo(topX + filShift - 5, -16);
      g.lineTo(topX + filShift + 5, -16);
      g.lineTo(botX + filShift * 1.8 + 14, rayH * 0.92);
      g.lineTo(botX + filShift * 1.8 - 14, rayH * 0.92);
      g.closePath();
      g.fillPath();
    }
  }
}

/**
 * Renders shimmering animated caustic ripples on the sandy seabed + lush, detailed
 * Vector Toon animated seabed corals & sea plants matching the background art style.
 */
export function drawSeabedFloraAndCaustics(
  causticsGfx: Phaser.GameObjects.Graphics,
  floraGfx: Phaser.GameObjects.Graphics,
  items: SeabedFloraItem[],
  getSeabedY: (x: number) => number,
  worldWidth: number,
  minX: number,
  maxX: number,
  t: number,
  dayPhase: DayPhase,
  beamMult: number,
  nightFactor: number,
  lowDetail = false
): void {
  if (
    wasmRenderSeabedCausticsAndFlora(
      causticsGfx,
      floraGfx,
      items,
      worldWidth,
      WORLD_HEIGHT,
      minX,
      maxX,
      t,
      dayPhase,
      beamMult,
      nightFactor,
      lowDetail
    )
  ) {
    return;
  }

  // -------------------------------------------------------------------------
  // 1. Animated Caustic Light Web & Shimmering Pools on the Sandy Seabed
  // -------------------------------------------------------------------------
  causticsGfx.clear();
  const isNight = dayPhase === 'night';
  const isSunset = dayPhase === 'sunset';
  const causticAlpha = isNight
    ? Math.max(0.08, 0.16 * (0.65 + 0.35 * nightFactor))
    : Math.max(0.08, 0.3 * beamMult);
  const causticColor = isSunset ? 0xffd185 : isNight ? 0x8be8ff : 0xfffad0;

  const stepCx = lowDetail ? 144 : 96;
  const startCx = Math.max(40, Math.floor(minX / stepCx) * stepCx);
  for (let x = startCx; x <= Math.min(worldWidth - 40, maxX); x += stepCx) {
    const drift = Math.sin(t * 1.4 + x * 0.014) * 26;
    const cx = x + drift;
    const sy = getSeabedY(cx);
    const pulse = 0.65 + Math.sin(t * 2.3 + x * 0.025) * 0.35;
    const rx = (34 + ((x * 7) % 26)) * (0.88 + pulse * 0.18);
    const ry = 7.5 + ((x * 3) % 5);
    const py = sy + 18 + ((x * 11) % 24);

    // Soft glowing caustic pool on sand
    causticsGfx.fillStyle(causticColor, causticAlpha * pulse * 0.85);
    causticsGfx.fillEllipse(cx, py, rx * 2, ry * 2);

    // Crisp shimmering caustic rim ring (classic cartoon underwater light net!)
    causticsGfx.lineStyle(2.4, 0xffffff, causticAlpha * pulse * (isNight ? 0.65 : 0.95));
    causticsGfx.strokeEllipse(cx - 4, py - 2, rx * 1.45, ry * 1.35);

    if (!lowDetail) {
      // Subtle shifting water-wave shadow ribbon beside it
      causticsGfx.fillStyle(0x0b2a4a, 0.09 * (0.6 + nightFactor * 0.4) * (1.15 - pulse * 0.35));
      causticsGfx.fillEllipse(cx + 36, sy + 34 + ((x * 5) % 18), rx * 1.35, ry * 1.3);
    }
  }

  // -------------------------------------------------------------------------
  // 2. Lush Detailed Vector Toon Animated Seabed Corals & Sea Plants
  // -------------------------------------------------------------------------
  floraGfx.clear();

  const sunTint = isSunset ? 0xffd28a : isNight ? 0x7cf8ff : 0xfff9c4;

  for (const item of items) {
    if (item.x < minX || item.x > maxX) continue;

    const sway = Math.sin(t * item.swaySpeed + item.phase) * item.swayAmp;
    const sway2 = Math.cos(t * (item.swaySpeed * 0.72) + item.phase * 1.4) * (item.swayAmp * 0.45);
    const beamWave = 0.5 + 0.5 * Math.sin(t * 1.45 + item.x * 0.0085);
    const lightIntensity = (0.38 + 0.62 * beamWave) * beamMult;

    // Grounded contact shadow on the sandy seabed
    const shadowShift = 5 + sway * 0.25;
    floraGfx.fillStyle(0x10283d, 0.26 + nightFactor * 0.14);
    floraGfx.fillEllipse(item.x + shadowShift, item.baseY + 4, item.width * 1.25, 13);

    // Optional soft night bioluminescence halo
    if (item.biolum && nightFactor > 0.12) {
      floraGfx.fillStyle(item.glowColor, 0.2 * nightFactor * (0.8 + beamWave * 0.2));
      floraGfx.fillCircle(item.x + sway * 0.35, item.baseY - item.height * 0.45, item.height * 0.62);
    }

    if (item.kind === 'brain_coral') {
      drawBrainCoral(floraGfx, item, t, lightIntensity, nightFactor, sunTint, lowDetail);
    } else if (item.kind === 'staghorn_coral') {
      drawStaghornCoral(floraGfx, item, sway, sway2, lightIntensity, nightFactor, sunTint, lowDetail);
    } else if (item.kind === 'sea_anemone') {
      drawSeaAnemone(floraGfx, item, t, sway, lightIntensity, nightFactor, sunTint, lowDetail);
    } else if (item.kind === 'sea_fan') {
      drawSeaFan(floraGfx, item, sway, lightIntensity, nightFactor, sunTint, lowDetail);
    } else {
      drawLushKelp(floraGfx, item, t, sway, sway2, lightIntensity, sunTint, lowDetail);
    }
  }
}

function drawBrainCoral(
  g: Phaser.GameObjects.Graphics,
  item: SeabedFloraItem,
  t: number,
  lightIntensity: number,
  nightFactor: number,
  sunTint: number,
  lowDetail = false
): void {
  const breathe = 1 + Math.sin(t * 1.6 + item.phase) * 0.025;
  const rx = item.width * 0.5 * breathe;
  const ry = item.height * 0.72 * (2 - breathe);
  const cx = item.x;
  const cy = item.baseY - ry * 0.32;

  const lobes = [
    { x: cx - rx * 0.52, y: cy + ry * 0.14, rx: rx * 0.52, ry: ry * 0.68 },
    { x: cx + rx * 0.52, y: cy + ry * 0.18, rx: rx * 0.48, ry: ry * 0.62 },
    { x: cx, y: cy - ry * 0.06, rx: rx * 0.74, ry: ry * 0.88 },
  ];

  g.fillStyle(OUTLINE, 1);
  for (const l of lobes) {
    g.fillEllipse(l.x, l.y, l.rx * 2 + 6, l.ry * 2 + 6);
  }

  g.fillStyle(item.shadeColor, 1);
  for (const l of lobes) {
    g.fillEllipse(l.x, l.y, l.rx * 2, l.ry * 2);
  }

  g.fillStyle(item.baseColor, 1);
  for (const l of lobes) {
    g.fillEllipse(l.x - 1.5, l.y - 3.5, l.rx * 1.88, l.ry * 1.82);
  }

  g.fillStyle(item.highlightColor, 0.52 + lightIntensity * 0.34);
  g.fillEllipse(cx - rx * 0.14, cy - ry * 0.44, rx * 0.85, ry * 0.48);
  if (!lowDetail && lightIntensity > 0.5) {
    g.fillStyle(sunTint, (lightIntensity - 0.45) * 0.42);
    g.fillEllipse(cx - rx * 0.18, cy - ry * 0.52, rx * 0.52, ry * 0.26);
  }

  const gSteps = lowDetail ? 3 : 6;
  const grooves = lowDetail
    ? [
        sampleQuad(cx - rx * 0.55, cy + ry * 0.08, cx - rx * 0.2, cy - ry * 0.25, cx + rx * 0.05, cy + ry * 0.04, gSteps),
        sampleQuad(cx - rx * 0.15, cy - ry * 0.44, cx + rx * 0.16, cy - ry * 0.62, cx + rx * 0.42, cy - ry * 0.22, gSteps),
        sampleQuad(cx - rx * 0.34, cy - ry * 0.2, cx + rx * 0.04, cy - ry * 0.04, cx + rx * 0.48, cy + ry * 0.16, gSteps),
      ]
    : [
        sampleQuad(cx - rx * 0.55, cy + ry * 0.08, cx - rx * 0.2, cy - ry * 0.25, cx + rx * 0.05, cy + ry * 0.04, gSteps),
        sampleQuad(cx - rx * 0.15, cy - ry * 0.44, cx + rx * 0.16, cy - ry * 0.62, cx + rx * 0.42, cy - ry * 0.22, gSteps),
        sampleQuad(cx - rx * 0.34, cy - ry * 0.2, cx + rx * 0.04, cy - ry * 0.04, cx + rx * 0.48, cy + ry * 0.16, gSteps),
        sampleQuad(cx - rx * 0.62, cy + ry * 0.28, cx - rx * 0.35, cy + ry * 0.12, cx - rx * 0.1, cy + ry * 0.32, 5),
        sampleQuad(cx + rx * 0.1, cy + ry * 0.28, cx + rx * 0.35, cy + ry * 0.14, cx + rx * 0.58, cy + ry * 0.3, 5),
      ];
  for (const pts of grooves) {
    strokePolyline(g, pts, 4.2, item.shadeColor, 0.85);
    if (!lowDetail) {
      strokePolyline(
        g,
        pts.map((p) => ({ x: p.x, y: p.y - 2.2 })),
        1.8,
        item.biolum && nightFactor > 0.25 ? item.glowColor : item.highlightColor,
        0.55 + nightFactor * 0.35
      );
    }
  }
}

function drawStaghornCoral(
  g: Phaser.GameObjects.Graphics,
  item: SeabedFloraItem,
  sway: number,
  sway2: number,
  lightIntensity: number,
  nightFactor: number,
  sunTint: number,
  lowDetail = false
): void {
  const bx = item.x;
  const by = item.baseY + 2;
  const h = item.height;
  const flip = item.seed % 2 === 0 ? 1 : -1;
  const steps = lowDetail ? 4 : 7;

  const trunkMidX = bx - flip * 8 + sway2 * 0.45;
  const trunkMidY = by - h * 0.46;
  const rightForkX = bx + flip * 16 + sway * 0.35;
  const rightForkY = by - h * 0.34;
  const leftForkX = bx - flip * 20 + sway * 0.45;
  const leftForkY = by - h * 0.56;

  const branches: { pts: { x: number; y: number }[]; r0: number; r1: number }[] = [
    {
      pts: sampleQuad(bx, by, trunkMidX, trunkMidY, bx - flip * 6 + sway, by - h, steps),
      r0: 10.2,
      r1: 4.6,
    },
    {
      pts: sampleQuad(bx - flip * 3, by - h * 0.14, leftForkX, leftForkY + 6, bx - flip * 36 + sway * 0.85, by - h * 0.72, steps),
      r0: 8.0,
      r1: 4.2,
    },
    {
      pts: sampleQuad(leftForkX, leftForkY, bx - flip * 24 + sway * 0.7, by - h * 0.74, bx - flip * 20 + sway * 0.95, by - h * 0.9, steps),
      r0: 5.5,
      r1: 3.5,
    },
    {
      pts: sampleQuad(bx + flip * 4, by - h * 0.08, rightForkX, rightForkY, bx + flip * 34 + sway * 0.75, by - h * 0.62, steps),
      r0: 8.4,
      r1: 4.3,
    },
    {
      pts: sampleQuad(rightForkX, rightForkY, bx + flip * 14 + sway * 0.55, by - h * 0.6, bx + flip * 18 + sway * 0.88, by - h * 0.84, steps),
      r0: 5.8,
      r1: 3.6,
    },
    ...(lowDetail
      ? []
      : [
          {
            pts: sampleQuad(trunkMidX, trunkMidY - h * 0.14, bx + flip * 6 + sway * 0.6, by - h * 0.72, bx + flip * 8 + sway * 0.9, by - h * 0.82, steps),
            r0: 5.0,
            r1: 3.2,
          },
        ]),
  ];

  for (const br of branches) {
    drawTaperedBranch(g, br.pts, br.r0 + 3.0, br.r1 + 2.8, OUTLINE, 1);
  }
  g.fillStyle(OUTLINE, 1);
  g.fillEllipse(bx, by - 2, 34, 15);

  if (!lowDetail) {
    for (const br of branches) {
      drawTaperedBranch(g, br.pts, br.r0, br.r1, item.shadeColor, 1);
    }
    g.fillStyle(item.shadeColor, 1);
    g.fillEllipse(bx, by - 2, 28, 11);
  }

  for (const br of branches) {
    const shifted = lowDetail ? br.pts : br.pts.map((p) => ({ x: p.x - 1.5, y: p.y - 1.5 }));
    drawTaperedBranch(g, shifted, br.r0 * 0.85, br.r1 * 0.85, item.baseColor, 1);
  }

  for (const br of branches) {
    const tip = br.pts[br.pts.length - 1];
    const mid = br.pts[Math.floor(br.pts.length * 0.55)];
    g.fillStyle(
      item.biolum && nightFactor > 0.25 ? item.glowColor : item.highlightColor,
      0.55 + lightIntensity * 0.35 + nightFactor * 0.25
    );
    g.fillCircle(tip.x - 1, tip.y - 1, br.r1 * 0.62);
    if (!lowDetail) {
      g.fillStyle(sunTint, 0.25 + lightIntensity * 0.42);
      g.fillCircle(mid.x - 1.8, mid.y - 1.2, br.r0 * 0.26);
    }
  }
}

function drawSeaAnemone(
  g: Phaser.GameObjects.Graphics,
  item: SeabedFloraItem,
  t: number,
  sway: number,
  lightIntensity: number,
  nightFactor: number,
  sunTint: number,
  lowDetail = false
): void {
  const bx = item.x;
  const by = item.baseY + 2;
  const h = item.height;
  const tentacleCount = lowDetail ? 5 : 7;
  const steps = lowDetail ? 3 : 6;

  const tentacles: { pts: { x: number; y: number }[]; r0: number; r1: number }[] = [];
  for (let i = 0; i < tentacleCount; i++) {
    const u = (i / (tentacleCount - 1)) * 2 - 1;
    const baseOff = u * 16;
    const tSway = sway * (0.75 + 0.35 * Math.sin(i * 1.7 + t * 2.1)) + Math.sin(t * 2.8 + item.phase + i) * 5;
    const th = h * (0.76 + (1 - Math.abs(u)) * 0.32);
    const tipX = bx + u * 28 + tSway;
    const tipY = by - th;
    const ctrlX = bx + baseOff + u * 10 + tSway * 0.35;
    const ctrlY = by - th * 0.52;
    tentacles.push({
      pts: sampleQuad(bx + baseOff, by - 8, ctrlX, ctrlY, tipX, tipY, steps),
      r0: 5.0,
      r1: 3.4,
    });
  }

  for (const tn of tentacles) {
    drawTaperedBranch(g, tn.pts, tn.r0 + 2.6, tn.r1 + 2.5, OUTLINE, 1);
  }
  for (const tn of tentacles) {
    if (!lowDetail) {
      drawTaperedBranch(g, tn.pts, tn.r0, tn.r1, item.shadeColor, 1);
    }
    const shifted = lowDetail ? tn.pts : tn.pts.map((p) => ({ x: p.x - 1, y: p.y - 1 }));
    drawTaperedBranch(g, shifted, tn.r0 * 0.85, tn.r1 * 0.85, item.baseColor, 1);
    const tip = tn.pts[tn.pts.length - 1];
    g.fillStyle(OUTLINE, 1);
    g.fillCircle(tip.x, tip.y, 5.8);
    g.fillStyle(item.biolum && nightFactor > 0.2 ? item.glowColor : item.highlightColor, 1);
    g.fillCircle(tip.x, tip.y, 3.8);
    if (!lowDetail) {
      g.fillStyle(0xffffff, 0.72 + lightIntensity * 0.25);
      g.fillCircle(tip.x - 1, tip.y - 1, 1.5);
    }
  }

  g.fillStyle(OUTLINE, 1);
  g.fillEllipse(bx, by - 6, 44, 24);
  g.fillStyle(item.shadeColor, 1);
  g.fillEllipse(bx, by - 6, 38, 18);
  g.fillStyle(item.baseColor, 1);
  g.fillEllipse(bx - 1, by - 8, 34, 14);
  if (!lowDetail) {
    g.fillStyle(sunTint, 0.28 + lightIntensity * 0.35);
    g.fillEllipse(bx - 5, by - 10, 14, 5);
  }
}

function drawSeaFan(
  g: Phaser.GameObjects.Graphics,
  item: SeabedFloraItem,
  sway: number,
  lightIntensity: number,
  nightFactor: number,
  sunTint: number,
  lowDetail = false
): void {
  const bx = item.x;
  const by = item.baseY + 2;
  const h = item.height;
  const steps = lowDetail ? 3 : 6;

  const ribs: { x: number; y: number }[][] = [];
  for (let r = -2; r <= 2; r++) {
    const spread = r * 14;
    const rh = h * (1 - Math.abs(r) * 0.11);
    const tipX = bx + spread * 1.45 + sway;
    const tipY = by - rh;
    const ctrlX = bx + spread * 0.55 + sway * 0.42;
    const ctrlY = by - rh * 0.55;
    ribs.push(sampleQuad(bx, by, ctrlX, ctrlY, tipX, tipY, steps));
  }

  for (const pts of ribs) {
    drawTaperedBranch(g, pts, 5.6, 3.6, OUTLINE, 1);
  }
  const crossIndices = lowDetail ? [2] : [2, 4];
  for (let i = 0; i < ribs.length - 1; i++) {
    for (const k of crossIndices) {
      const a = ribs[i][k];
      const b = ribs[i + 1][k];
      g.lineStyle(5.2, OUTLINE, 1);
      g.lineBetween(a.x, a.y, b.x, b.y);
    }
  }

  for (const pts of ribs) {
    drawTaperedBranch(g, pts, 3.6, 2.1, item.baseColor, 1);
  }
  for (let i = 0; i < ribs.length - 1; i++) {
    for (const k of crossIndices) {
      const a = ribs[i][k];
      const b = ribs[i + 1][k];
      g.lineStyle(2.4, item.highlightColor, 0.92);
      g.lineBetween(a.x, a.y, b.x, b.y);
    }
  }

  for (const pts of ribs) {
    const tip = pts[pts.length - 1];
    g.fillStyle(
      item.biolum && nightFactor > 0.25 ? item.glowColor : sunTint,
      0.55 + lightIntensity * 0.4
    );
    g.fillCircle(tip.x, tip.y, 3.2);
  }
}

function drawLushKelp(
  g: Phaser.GameObjects.Graphics,
  item: SeabedFloraItem,
  t: number,
  sway: number,
  sway2: number,
  lightIntensity: number,
  sunTint: number,
  lowDetail = false
): void {
  const segs = lowDetail ? 3 : 5;
  const leafSteps = lowDetail ? 3 : 5;
  const pts: { x: number; y: number }[] = [];
  for (let s = 0; s <= segs; s++) {
    const frac = s / segs;
    const wave = Math.sin(t * item.swaySpeed + item.phase - frac * 2.1) * item.swayAmp * frac;
    const bend = frac * frac * sway * 0.55 + wave + Math.sin(frac * Math.PI) * sway2 * 0.35;
    pts.push({
      x: item.x + bend,
      y: item.baseY - item.height * frac,
    });
  }

  for (let s = 1; s <= segs; s++) {
    const p = pts[s];
    const side = s % 2 === 0 ? 1 : -1;
    const leafLen = (22 + (segs - s) * 3.5) * (s === segs ? 0.8 : 1);
    const droop = Math.sin(t * 2.4 + item.phase + s) * 4;
    const tipX = p.x + side * leafLen + sway * 0.22;
    const tipY = p.y - 8 + droop;
    const ctrlX = p.x + side * leafLen * 0.55;
    const ctrlY = p.y - 12 + droop * 0.5;
    const leafPts = sampleQuad(p.x, p.y, ctrlX, ctrlY, tipX, tipY, leafSteps);

    drawTaperedBranch(g, leafPts, 5.8, 2.4, OUTLINE, 1);
    if (!lowDetail) {
      drawTaperedBranch(g, leafPts, 3.6, 1.3, item.shadeColor, 1);
      const hiPts = leafPts.map((pt) => ({ x: pt.x, y: pt.y - 1.2 }));
      drawTaperedBranch(g, hiPts, 2.9, 1.0, item.baseColor, 1);
      if (lightIntensity > 0.45) {
        strokePolyline(g, hiPts.slice(1, 5), 1.8, sunTint, (lightIntensity - 0.4) * 0.65);
      }
    } else {
      drawTaperedBranch(g, leafPts, 3.4, 1.2, item.baseColor, 1);
    }
  }

  drawTaperedBranch(g, pts, 5.5, 2.6, OUTLINE, 1);
  drawTaperedBranch(g, pts, 3.3, 1.4, item.baseColor, 1);
  if (!lowDetail) {
    strokePolyline(
      g,
      pts.map((p) => ({ x: p.x - 1, y: p.y })),
      1.5,
      item.highlightColor,
      0.55 + lightIntensity * 0.35
    );
  }
}
