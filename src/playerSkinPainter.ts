import Phaser from 'phaser';
import { SkinPatternKind } from './types';

const OUTLINE = '#101C3A';
export const COSMETICS_ATLAS_KEY = 'vec_cosmetics_atlas_v1';

export interface CosmeticAnchor {
  /** Horizontal offset as fraction of player tierHeight (positive = toward snout) */
  anchorX: number;
  /** Vertical offset as fraction of player tierHeight (negative = above center) */
  anchorY: number;
  /** Visual scale relative to player tierHeight */
  scaleMult: number;
  /** Subtle resting tilt angle in degrees (flipped when facing left) */
  angleOffsetDeg: number;
  /** Gentle floating bob amplitude in px (e.g. halo) */
  bobAmp?: number;
}

/**
 * Calibrated per-cosmetic anchors so every hat/accessory sits snugly and naturally
 * on Pip's head/eyes while swimming, turning, dashing, and chomping.
 */
export const COSMETIC_ANCHORS: Record<string, CosmeticAnchor> = {
  // Original hats_4x1.png frames (keyed by item id)
  hat_crown: { anchorX: 0.08, anchorY: -0.44, scaleMult: 0.66, angleOffsetDeg: -6 },
  hat_goggles: { anchorX: 0.25, anchorY: -0.09, scaleMult: 0.62, angleOffsetDeg: 0 },
  hat_bandana: { anchorX: 0.06, anchorY: -0.40, scaleMult: 0.70, angleOffsetDeg: -8 },
  hat_snorkel: { anchorX: 0.23, anchorY: -0.10, scaleMult: 0.64, angleOffsetDeg: 0 },
  // New procedural Vector Toon cosmetics (drawn at 128x128 in COSMETICS_ATLAS_KEY)
  hat_viking: { anchorX: 0.06, anchorY: -0.44, scaleMult: 0.78, angleOffsetDeg: -5 },
  hat_wizard: { anchorX: 0.03, anchorY: -0.52, scaleMult: 0.84, angleOffsetDeg: -10 },
  hat_shades: { anchorX: 0.26, anchorY: -0.08, scaleMult: 0.56, angleOffsetDeg: 2 },
  hat_halo: { anchorX: 0.06, anchorY: -0.62, scaleMult: 0.66, angleOffsetDeg: -4, bobAmp: 3.5 },
  hat_bow: { anchorX: -0.04, anchorY: -0.45, scaleMult: 0.64, angleOffsetDeg: -14 },
  hat_captain: { anchorX: 0.09, anchorY: -0.45, scaleMult: 0.72, angleOffsetDeg: -4 },
  hat_tophat: { anchorX: 0.07, anchorY: -0.50, scaleMult: 0.74, angleOffsetDeg: -7 },
  hat_chef: { anchorX: 0.06, anchorY: -0.50, scaleMult: 0.74, angleOffsetDeg: -6 },
};

export function getCosmeticAnchor(hatId: string): CosmeticAnchor {
  return (
    COSMETIC_ANCHORS[hatId] ?? {
      anchorX: 0.08,
      anchorY: -0.44,
      scaleMult: 0.68,
      angleOffsetDeg: -5,
    }
  );
}

// =============================================================================
// 1. Deeply Integrated Player Skin Rendering (Patterns, Scales, Gradients & Accents)
// =============================================================================
export interface SkinSpec {
  baseTop: string;
  baseMid: string;
  baseBottom: string;
  bellyColor: string;
  accentColor: string;
  accentSecondary?: string;
  finTint?: string;
  pattern: SkinPatternKind;
}

export const SKIN_SPECS: Record<SkinPatternKind, SkinSpec> = {
  cadet: {
    baseTop: '#4EE1FF',
    baseMid: '#24B5D9',
    baseBottom: '#147AA8',
    bellyColor: '#C8FFF9',
    accentColor: '#FFE047',
    pattern: 'cadet',
  },
  tiger: {
    baseTop: '#FF9A2E',
    baseMid: '#FF6B1A',
    baseBottom: '#D94314',
    bellyColor: '#FFF0C4',
    accentColor: '#2B140C',
    accentSecondary: '#FFE066',
    pattern: 'tiger',
  },
  koi: {
    baseTop: '#FFFFFF',
    baseMid: '#F5F7FA',
    baseBottom: '#DCE4F0',
    bellyColor: '#FFFFFF',
    accentColor: '#F23827',
    accentSecondary: '#1B2233',
    pattern: 'koi',
  },
  neon: {
    baseTop: '#241B6B',
    baseMid: '#18144D',
    baseBottom: '#0E0A33',
    bellyColor: '#3B2E8C',
    accentColor: '#3BF7FF',
    accentSecondary: '#FF4FD8',
    pattern: 'neon',
  },
  royal: {
    baseTop: '#5B34C9',
    baseMid: '#3C1E99',
    baseBottom: '#231066',
    bellyColor: '#F7DC88',
    accentColor: '#FFD84D',
    accentSecondary: '#FFF5B8',
    pattern: 'royal',
  },
  golden: {
    baseTop: '#FFF078',
    baseMid: '#FFC426',
    baseBottom: '#D98212',
    bellyColor: '#FFFBE0',
    accentColor: '#FFFFFF',
    accentSecondary: '#FF8C1A',
    pattern: 'golden',
  },
  coral: {
    baseTop: '#FF9B85',
    baseMid: '#FF5E7E',
    baseBottom: '#C92E63',
    bellyColor: '#FFE2D6',
    accentColor: '#54FFE2',
    accentSecondary: '#FFE478',
    pattern: 'coral',
  },
  emerald: {
    baseTop: '#6BFF8A',
    baseMid: '#22B86B',
    baseBottom: '#0D754A',
    bellyColor: '#D6FFE3',
    accentColor: '#C8FF4D',
    accentSecondary: '#0A4D38',
    pattern: 'emerald',
  },
  frost: {
    baseTop: '#B8F6FF',
    baseMid: '#59C8FF',
    baseBottom: '#2B78D9',
    bellyColor: '#F0FCFF',
    accentColor: '#FFFFFF',
    accentSecondary: '#7CF8FF',
    pattern: 'frost',
  },
  volcanic: {
    baseTop: '#3B3645',
    baseMid: '#241F2B',
    baseBottom: '#14101A',
    bellyColor: '#592C28',
    accentColor: '#FF6B1A',
    accentSecondary: '#FFE047',
    pattern: 'volcanic',
  },
  ruby: {
    baseTop: '#FF5C8A',
    baseMid: '#D9234B',
    baseBottom: '#8C1133',
    bellyColor: '#FFD6E2',
    accentColor: '#FFE680',
    accentSecondary: '#FFFFFF',
    pattern: 'ruby',
  },
};

let skinScratchOff: HTMLCanvasElement | null = null;
let skinScratchOffCtx: CanvasRenderingContext2D | null = null;
let skinScratchOutline: HTMLCanvasElement | null = null;
let skinScratchOutlineCtx: CanvasRenderingContext2D | null = null;

function getSkinScratchCanvases(w: number, h: number): {
  off: HTMLCanvasElement;
  octx: CanvasRenderingContext2D | null;
  outlineCanvas: HTMLCanvasElement;
  outCtx: CanvasRenderingContext2D | null;
} {
  if (!skinScratchOff) {
    skinScratchOff = document.createElement('canvas');
    skinScratchOff.width = w;
    skinScratchOff.height = h;
    skinScratchOffCtx = skinScratchOff.getContext('2d', { willReadFrequently: true });
  } else if (skinScratchOff.width !== w || skinScratchOff.height !== h) {
    skinScratchOff.width = w;
    skinScratchOff.height = h;
    skinScratchOffCtx = skinScratchOff.getContext('2d', { willReadFrequently: true });
  }
  if (!skinScratchOutline) {
    skinScratchOutline = document.createElement('canvas');
    skinScratchOutline.width = w;
    skinScratchOutline.height = h;
    skinScratchOutlineCtx = skinScratchOutline.getContext('2d');
  } else if (skinScratchOutline.width !== w || skinScratchOutline.height !== h) {
    skinScratchOutline.width = w;
    skinScratchOutline.height = h;
    skinScratchOutlineCtx = skinScratchOutline.getContext('2d');
  }
  if (skinScratchOffCtx) {
    skinScratchOffCtx.globalCompositeOperation = 'source-over';
    skinScratchOffCtx.globalAlpha = 1;
    skinScratchOffCtx.clearRect(0, 0, w, h);
  }
  if (skinScratchOutlineCtx) {
    skinScratchOutlineCtx.clearRect(0, 0, w, h);
  }
  return {
    off: skinScratchOff,
    octx: skinScratchOffCtx,
    outlineCanvas: skinScratchOutline,
    outCtx: skinScratchOutlineCtx,
  };
}

/**
 * Paints a single frame of Pip with a deeply integrated skin pattern (stripes, koi patches,
 * armored scales, bioluminescent circuits, belly gradient, and dorsal gloss) while preserving
 * Pip's original crisp dark outlines and cute bright eyes!
 */
export function paintIntegratedSkinFrame(
  ctx: CanvasRenderingContext2D,
  src: HTMLImageElement | HTMLCanvasElement,
  sx: number,
  sy: number,
  sw: number,
  sh: number,
  dx: number,
  dy: number,
  dw: number,
  dh: number,
  skinPattern: SkinPatternKind
): void {
  const spec = SKIN_SPECS[skinPattern] ?? SKIN_SPECS.cadet;

  const w = Math.max(1, Math.round(dw));
  const h = Math.max(1, Math.round(dh));
  // Reuse scratch offscreen canvases with willReadFrequently to avoid per-frame allocations & GPU stalls
  const { off, octx, outlineCanvas, outCtx } = getSkinScratchCanvases(w, h);
  if (!octx) {
    ctx.drawImage(src, sx, sy, sw, sh, dx, dy, dw, dh);
    return;
  }

  const cx = w * 0.5;
  const cy = h * 0.52;

  // 1. Draw base silhouette & capture dark outline/pupil pixels (preserving crisp Vector Toon ink!)
  octx.drawImage(src, sx, sy, sw, sh, 0, 0, w, h);
  if (outCtx) {
    const imgData = octx.getImageData(0, 0, w, h);
    const d = imgData.data;
    const outData = outCtx.createImageData(w, h);
    const od = outData.data;
    for (let i = 0; i < d.length; i += 4) {
      const a = d[i + 3];
      if (a > 40) {
        const lum = d[i] * 0.299 + d[i + 1] * 0.587 + d[i + 2] * 0.114;
        // Keep dark navy outlines & dark eye pupils (< 86 luminance) cleanly without tinting body pixels!
        if (lum < 86) {
          od[i] = d[i];
          od[i + 1] = d[i + 1];
          od[i + 2] = d[i + 2];
          od[i + 3] = a;
        }
      }
    }
    outCtx.putImageData(outData, 0, 0);
  }

  octx.save();
  octx.globalCompositeOperation = 'source-atop';

  if (skinPattern === 'cadet') {
    // Subtle realistic-cartoonish enhancement over Pip's iconic turquoise cadet art:
    // preserves the golden star crest & original scales while adding countershaded depth,
    // operculum shading, lateral-line shimmer, and wet-skin dorsal gloss!
    const counterShade = octx.createLinearGradient(0, h * 0.16, 0, h * 0.86);
    counterShade.addColorStop(0, 'rgba(10, 68, 122, 0.24)');
    counterShade.addColorStop(0.28, 'rgba(78, 225, 255, 0.08)');
    counterShade.addColorStop(0.62, 'rgba(255, 255, 255, 0)');
    counterShade.addColorStop(0.86, 'rgba(218, 255, 250, 0.34)');
    counterShade.addColorStop(1, 'rgba(12, 60, 108, 0.24)');
    octx.fillStyle = counterShade;
    octx.fillRect(0, 0, w, h);
  } else {
    // 2. Replace body fill inside silhouette with rich multi-stop countershaded dorsal-to-ventral gradient
    const bodyGrad = octx.createLinearGradient(0, h * 0.16, 0, h * 0.86);
    bodyGrad.addColorStop(0, spec.baseBottom);
    bodyGrad.addColorStop(0.22, spec.baseTop);
    bodyGrad.addColorStop(0.56, spec.baseMid);
    bodyGrad.addColorStop(0.88, spec.baseBottom);
    bodyGrad.addColorStop(1, spec.baseBottom);
    octx.globalAlpha = 1;
    octx.fillStyle = bodyGrad;
    octx.fillRect(0, 0, w, h);

    // 3. Integrated soft counter-shaded belly gradient
    octx.globalAlpha = 0.82;
    const bellyGrad = octx.createRadialGradient(
      cx + w * 0.04,
      cy + h * 0.24,
      w * 0.02,
      cx + w * 0.04,
      cy + h * 0.24,
      w * 0.36
    );
    bellyGrad.addColorStop(0, spec.bellyColor);
    bellyGrad.addColorStop(0.62, spec.bellyColor);
    bellyGrad.addColorStop(1, 'rgba(255,255,255,0)');
    octx.fillStyle = bellyGrad;
    octx.beginPath();
    octx.ellipse(cx + w * 0.04, cy + h * 0.24, w * 0.34, h * 0.16, -0.05, 0, Math.PI * 2);
    octx.fill();

    // 4. Draw Skin-Specific Integrated Body Patterns (never covering the eye area)
    octx.globalAlpha = 1;
    drawIntegratedPatternDetails(octx, w, h, spec);
  }

  // 4b. Sculpted Operculum (gill plate) shading + subtle lateral-line shimmer on all skins
  octx.globalAlpha = 1;
  octx.lineCap = 'round';
  // Operculum crease shadow + pale front highlight
  octx.strokeStyle = 'rgba(16, 28, 58, 0.22)';
  octx.lineWidth = Math.max(1.8, w * 0.014);
  octx.beginPath();
  octx.arc(cx + w * 0.12, cy + h * 0.02, h * 0.22, Math.PI * 0.72, Math.PI * 1.24);
  octx.stroke();

  octx.strokeStyle = 'rgba(255, 255, 255, 0.28)';
  octx.lineWidth = Math.max(1.2, w * 0.009);
  octx.beginPath();
  octx.arc(cx + w * 0.132, cy + h * 0.02, h * 0.22, Math.PI * 0.74, Math.PI * 1.22);
  octx.stroke();

  // Delicate curved lateral-line highlight across flank
  octx.strokeStyle = 'rgba(255, 255, 255, 0.32)';
  octx.lineWidth = Math.max(1.2, w * 0.0085);
  octx.beginPath();
  octx.moveTo(cx + w * 0.03, cy - h * 0.06);
  octx.bezierCurveTo(cx - w * 0.08, cy - h * 0.13, cx - w * 0.2, cy - h * 0.04, cx - w * 0.31, cy + h * 0.02);
  octx.stroke();

  // 5. Crisp glossy dorsal specular ribbon + subtle seabed bounce light on belly
  const gloss = octx.createLinearGradient(0, h * 0.18, 0, h * 0.44);
  gloss.addColorStop(0, 'rgba(255,255,255,0.46)');
  gloss.addColorStop(0.65, 'rgba(255,255,255,0.14)');
  gloss.addColorStop(1, 'rgba(255,255,255,0)');
  octx.fillStyle = gloss;
  octx.beginPath();
  octx.ellipse(cx - w * 0.03, cy - h * 0.19, w * 0.23, h * 0.072, -0.1, 0, Math.PI * 2);
  octx.fill();

  octx.strokeStyle = 'rgba(230, 255, 252, 0.32)';
  octx.lineWidth = Math.max(1.4, w * 0.01);
  octx.beginPath();
  octx.moveTo(cx - w * 0.18, cy + h * 0.25);
  octx.quadraticCurveTo(cx + w * 0.02, cy + h * 0.32, cx + w * 0.2, cy + h * 0.2);
  octx.stroke();

  // 6. Restore bright eye sclera, rosy cheek & catchlights cleanly over Pip's face zone
  octx.globalCompositeOperation = 'source-over';
  octx.save();
  octx.beginPath();
  octx.ellipse(w * 0.655, h * 0.465, w * 0.1, h * 0.11, 0, 0, Math.PI * 2);
  octx.clip();
  octx.globalAlpha = 0.98;
  octx.drawImage(src, sx, sy, sw, sh, 0, 0, w, h);
  octx.restore();

  // 7. Restore crisp original Vector Toon dark outlines & pupils on top (zero color muddying!)
  octx.globalCompositeOperation = 'source-over';
  octx.globalAlpha = 1;
  octx.drawImage(outlineCanvas, 0, 0);

  // 8. Re-mask cleanly to exact alpha of original sprite
  octx.globalCompositeOperation = 'destination-in';
  octx.globalAlpha = 1;
  octx.drawImage(src, sx, sy, sw, sh, 0, 0, w, h);
  octx.restore();

  ctx.clearRect(dx, dy, dw, dh);
  ctx.drawImage(off, dx, dy);
}

function drawIntegratedPatternDetails(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  spec: SkinSpec
): void {
  const cx = w * 0.5;
  const cy = h * 0.52;

  ctx.save();
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  switch (spec.pattern) {
    case 'tiger': {
      // Bold curved dark tiger stripes sweeping from dorsal ridge down flank
      ctx.fillStyle = spec.accentColor;
      ctx.globalAlpha = 0.86;
      const stripes = [
        { x: cx - w * 0.2, wTop: w * 0.055, hLen: h * 0.32, curve: -0.04 },
        { x: cx - w * 0.09, wTop: w * 0.068, hLen: h * 0.38, curve: -0.03 },
        { x: cx + w * 0.02, wTop: w * 0.062, hLen: h * 0.34, curve: -0.02 },
        { x: cx + w * 0.12, wTop: w * 0.044, hLen: h * 0.22, curve: -0.01 },
      ];
      for (const s of stripes) {
        ctx.beginPath();
        ctx.moveTo(s.x - s.wTop * 0.5, cy - h * 0.32);
        ctx.quadraticCurveTo(s.x + w * s.curve, cy - h * 0.08, s.x - w * 0.015, cy - h * 0.32 + s.hLen);
        ctx.quadraticCurveTo(s.x + s.wTop * 0.35, cy - h * 0.1, s.x + s.wTop * 0.5, cy - h * 0.32);
        ctx.closePath();
        ctx.fill();
      }
      // Warm amber fin tip accents
      ctx.fillStyle = spec.accentSecondary ?? '#FFE066';
      ctx.globalAlpha = 0.55;
      ctx.beginPath();
      ctx.ellipse(cx - w * 0.34, cy, w * 0.1, h * 0.18, 0, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'koi': {
      // Organic calico crimson-vermilion & jet-black koi patches
      ctx.fillStyle = spec.accentColor;
      ctx.globalAlpha = 0.92;
      const redPatches: [number, number, number, number, number][] = [
        [cx - w * 0.14, cy - h * 0.12, w * 0.12, h * 0.11, -0.3],
        [cx + w * 0.05, cy - h * 0.16, w * 0.09, h * 0.085, 0.25],
        [cx - w * 0.28, cy + h * 0.04, w * 0.085, h * 0.1, 0.15],
        [cx + w * 0.18, cy - h * 0.08, w * 0.06, h * 0.055, -0.2],
      ];
      for (const [px, py, rx, ry, rot] of redPatches) {
        ctx.beginPath();
        ctx.ellipse(px, py, rx, ry, rot, 0, Math.PI * 2);
        ctx.fill();
      }
      // Classic jet-black sumi ink spots
      ctx.fillStyle = spec.accentSecondary ?? '#1B2233';
      ctx.globalAlpha = 0.88;
      const blackSpots: [number, number, number, number][] = [
        [cx - w * 0.04, cy + h * 0.02, w * 0.042, h * 0.036],
        [cx - w * 0.21, cy - h * 0.03, w * 0.036, h * 0.032],
        [cx + w * 0.01, cy - h * 0.22, w * 0.032, h * 0.025],
      ];
      for (const [px, py, rx, ry] of blackSpots) {
        ctx.beginPath();
        ctx.ellipse(px, py, rx, ry, 0.2, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }

    case 'neon': {
      // Glowing electric-cyan lateral wave & neon-magenta bioluminescent spots
      ctx.strokeStyle = spec.accentColor;
      ctx.lineWidth = Math.max(2.5, w * 0.022);
      ctx.globalAlpha = 0.92;
      ctx.beginPath();
      ctx.moveTo(cx - w * 0.34, cy);
      ctx.bezierCurveTo(cx - w * 0.18, cy - h * 0.12, cx - w * 0.02, cy + h * 0.1, cx + w * 0.12, cy - h * 0.04);
      ctx.stroke();

      // Radiant constellation nodes
      const nodes: [number, number, number, string][] = [
        [cx - w * 0.22, cy - h * 0.1, w * 0.045, spec.accentColor],
        [cx - w * 0.1, cy - h * 0.14, w * 0.052, spec.accentSecondary ?? '#FF4FD8'],
        [cx - w * 0.14, cy + h * 0.08, w * 0.04, spec.accentSecondary ?? '#FF4FD8'],
        [cx + w * 0.02, cy - h * 0.08, w * 0.044, spec.accentColor],
        [cx - w * 0.32, cy - h * 0.08, w * 0.038, spec.accentSecondary ?? '#FF4FD8'],
        [cx - w * 0.32, cy + h * 0.09, w * 0.038, spec.accentColor],
      ];
      for (const [nx, ny, nr, col] of nodes) {
        const g = ctx.createRadialGradient(nx, ny, 0.5, nx, ny, nr);
        g.addColorStop(0, '#FFFFFF');
        g.addColorStop(0.4, col);
        g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(nx, ny, nr, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }

    case 'royal': {
      // Shimmering metallic golden scalloped armor scales across flank + gilded fin trim
      const r = w * 0.046;
      ctx.lineWidth = Math.max(1.8, w * 0.012);
      for (let row = -2; row <= 2; row++) {
        const sy = cy + row * r * 1.15;
        const xOff = row % 2 === 0 ? 0 : r * 0.65;
        for (let col = -4; col <= 1; col++) {
          const sx = cx + col * r * 1.25 + xOff - w * 0.04;
          ctx.fillStyle = 'rgba(255, 224, 92, 0.24)';
          ctx.beginPath();
          ctx.arc(sx, sy, r * 0.72, -Math.PI * 0.45, Math.PI * 0.45);
          ctx.fill();
          ctx.strokeStyle = spec.accentColor;
          ctx.globalAlpha = 0.85;
          ctx.stroke();
        }
      }
      // Golden royal dorsal crest trim
      ctx.strokeStyle = spec.accentSecondary ?? '#FFF5B8';
      ctx.lineWidth = Math.max(3, w * 0.022);
      ctx.beginPath();
      ctx.moveTo(cx - w * 0.22, cy - h * 0.2);
      ctx.quadraticCurveTo(cx - w * 0.04, cy - h * 0.28, cx + w * 0.14, cy - h * 0.18);
      ctx.stroke();
      break;
    }

    case 'golden': {
      // Sunburst metallic rays + shimmering golden star scales
      ctx.fillStyle = 'rgba(255, 255, 255, 0.36)';
      for (let i = 0; i < 6; i++) {
        const a = -0.9 + i * 0.32;
        ctx.beginPath();
        ctx.moveTo(cx - w * 0.06, cy);
        ctx.arc(cx - w * 0.06, cy, w * 0.38, a, a + 0.14);
        ctx.closePath();
        ctx.fill();
      }
      // Metallic gold sheen band
      ctx.fillStyle = 'rgba(255, 252, 210, 0.55)';
      ctx.beginPath();
      ctx.ellipse(cx - w * 0.06, cy - h * 0.1, w * 0.24, h * 0.06, -0.18, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'coral': {
      // Tropical turquoise-and-gold reef chevron bands
      ctx.lineWidth = Math.max(3.5, w * 0.032);
      for (let i = 0; i < 3; i++) {
        const sx = cx - w * 0.22 + i * w * 0.13;
        ctx.strokeStyle = i % 2 === 0 ? spec.accentColor : spec.accentSecondary ?? '#FFE478';
        ctx.globalAlpha = 0.85;
        ctx.beginPath();
        ctx.moveTo(sx - w * 0.03, cy - h * 0.24);
        ctx.quadraticCurveTo(sx + w * 0.05, cy, sx - w * 0.03, cy + h * 0.22);
        ctx.stroke();
      }
      break;
    }

    case 'emerald': {
      // Organic kelp leaf-vein camouflage stripes
      ctx.fillStyle = spec.accentSecondary ?? '#0A4D38';
      ctx.globalAlpha = 0.55;
      for (const [bx, by, brx, bry, rot] of [
        [cx - w * 0.18, cy - h * 0.12, w * 0.09, h * 0.055, -0.4],
        [cx - w * 0.04, cy + h * 0.04, w * 0.1, h * 0.055, 0.3],
        [cx + w * 0.06, cy - h * 0.14, w * 0.08, h * 0.048, -0.25],
      ]) {
        ctx.beginPath();
        ctx.ellipse(bx, by, brx, bry, rot, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.strokeStyle = spec.accentColor;
      ctx.lineWidth = Math.max(2, w * 0.016);
      ctx.globalAlpha = 0.8;
      ctx.beginPath();
      ctx.moveTo(cx - w * 0.26, cy - h * 0.04);
      ctx.quadraticCurveTo(cx - w * 0.08, cy - h * 0.18, cx + w * 0.1, cy - h * 0.08);
      ctx.stroke();
      break;
    }

    case 'frost': {
      // Crystalline icy geometric facets across the body
      ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
      ctx.strokeStyle = 'rgba(220, 252, 255, 0.85)';
      ctx.lineWidth = Math.max(1.5, w * 0.01);
      const facets: [number, number, number][] = [
        [cx - w * 0.16, cy - h * 0.1, w * 0.08],
        [cx - w * 0.02, cy - h * 0.14, w * 0.075],
        [cx - w * 0.08, cy + h * 0.05, w * 0.07],
        [cx + w * 0.07, cy + h * 0.01, w * 0.06],
      ];
      for (const [fx, fy, fr] of facets) {
        ctx.beginPath();
        ctx.moveTo(fx, fy - fr);
        ctx.lineTo(fx + fr * 0.85, fy);
        ctx.lineTo(fx, fy + fr);
        ctx.lineTo(fx - fr * 0.85, fy);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
      break;
    }

    case 'volcanic': {
      // Glowing molten-orange & yellow lava cracks across obsidian scales
      ctx.strokeStyle = spec.accentColor;
      ctx.lineWidth = Math.max(3.2, w * 0.026);
      ctx.globalAlpha = 0.92;
      const cracks: [number, number, number, number, number, number][] = [
        [cx - w * 0.24, cy - h * 0.16, cx - w * 0.14, cy - h * 0.02, cx - w * 0.18, cy + h * 0.16],
        [cx - w * 0.1, cy - h * 0.2, cx - w * 0.02, cy - h * 0.04, cx + w * 0.06, cy + h * 0.14],
        [cx - w * 0.14, cy - h * 0.02, cx + w * 0.0, cy - h * 0.05, cx + w * 0.12, cy - h * 0.14],
      ];
      for (const [x0, y0, x1, y1, x2, y2] of cracks) {
        ctx.beginPath();
        ctx.moveTo(x0, y0);
        ctx.lineTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
      }
      ctx.strokeStyle = spec.accentSecondary ?? '#FFE047';
      ctx.lineWidth = Math.max(1.5, w * 0.011);
      for (const [x0, y0, x1, y1, x2, y2] of cracks) {
        ctx.beginPath();
        ctx.moveTo(x0, y0);
        ctx.lineTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
      }
      break;
    }

    case 'ruby': {
      // Pearl-rimmed crimson reef spots & gold dorsal accent
      const spots: [number, number, number][] = [
        [cx - w * 0.18, cy - h * 0.1, w * 0.042],
        [cx - w * 0.05, cy - h * 0.15, w * 0.048],
        [cx - w * 0.09, cy + h * 0.06, w * 0.038],
        [cx + w * 0.06, cy - h * 0.06, w * 0.036],
        [cx - w * 0.28, cy + h * 0.02, w * 0.034],
      ];
      for (const [sx, sy, sr] of spots) {
        ctx.fillStyle = spec.accentColor;
        ctx.globalAlpha = 0.9;
        ctx.beginPath();
        ctx.arc(sx, sy, sr, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#FFFFFF';
        ctx.globalAlpha = 0.65;
        ctx.beginPath();
        ctx.arc(sx - sr * 0.26, sy - sr * 0.26, sr * 0.34, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }

    default:
      break;
  }

  ctx.restore();
}

export interface PlayerSkinAssets {
  swimTexKey: string;
  swimAnimKey: string;
  chompTexKey: string;
  chompAnimKey: string;
  megaTexKey: string;
  /** Scale multiplier to compensate for 256px vs 512px spritesheet frames */
  frameScaleMult: number;
}

/**
 * Generates and caches integrated custom skin spritesheets & animations for Pip
 * on demand. Fast (~10ms) using 256px frames for custom skins.
 */
export function ensurePlayerSkinAssets(
  scene: Phaser.Scene,
  skinPattern: SkinPatternKind,
  compactSize = false
): PlayerSkinAssets {
  const FSIZE = compactSize ? 192 : 256;
  const swimTexKey = `player_swim_${skinPattern}_v2_${FSIZE}`;
  const swimAnimKey = `player-swim-${skinPattern}-v2-${FSIZE}`;
  const chompTexKey = `player_chomp_${skinPattern}_v2_${FSIZE}`;
  const chompAnimKey = `player-chomp-${skinPattern}-v2-${FSIZE}`;
  const megaTexKey = `player_megajaw_${skinPattern}_v2_${FSIZE}`;

  // 1. Swim sheet (14 frames: original frames 2..15 packed into 4x4 grid)
  if (!scene.textures.exists(swimTexKey) && scene.textures.exists('player_swim')) {
    const srcImg = scene.textures.get('player_swim').getSourceImage() as HTMLImageElement;
    if (srcImg) {
      const tex = scene.textures.createCanvas(swimTexKey, FSIZE * 4, FSIZE * 4);
      if (tex) {
        const ctx = tex.context;
        ctx.clearRect(0, 0, FSIZE * 4, FSIZE * 4);
        for (let i = 0; i < 14; i++) {
          const origIdx = i + 2;
          const origCol = origIdx % 8;
          const origRow = Math.floor(origIdx / 8);
          const dstCol = i % 4;
          const dstRow = Math.floor(i / 4);
          paintIntegratedSkinFrame(
            ctx,
            srcImg,
            origCol * 512,
            origRow * 512,
            512,
            512,
            dstCol * FSIZE,
            dstRow * FSIZE,
            FSIZE,
            FSIZE,
            skinPattern
          );
          tex.add(i, 0, dstCol * FSIZE, dstRow * FSIZE, FSIZE, FSIZE);
        }
        tex.refresh();
      }
    }
  }
  if (!scene.anims.exists(swimAnimKey) && scene.textures.exists(swimTexKey)) {
    scene.anims.create({
      key: swimAnimKey,
      frames: Array.from({ length: 14 }, (_, i) => ({ key: swimTexKey, frame: i })),
      frameRate: 12,
      repeat: -1,
    });
  }

  // 2. Chomp sheet (6 frames: original [5, 7, 9, 11, 13, 15] packed into 6x1)
  const chompSrcFrames = [5, 7, 9, 11, 13, 15];
  if (!scene.textures.exists(chompTexKey) && scene.textures.exists('player_chomp')) {
    const srcImg = scene.textures.get('player_chomp').getSourceImage() as HTMLImageElement;
    if (srcImg) {
      const tex = scene.textures.createCanvas(chompTexKey, FSIZE * chompSrcFrames.length, FSIZE);
      if (tex) {
        const ctx = tex.context;
        ctx.clearRect(0, 0, FSIZE * chompSrcFrames.length, FSIZE);
        for (let i = 0; i < chompSrcFrames.length; i++) {
          const origIdx = chompSrcFrames[i];
          const origCol = origIdx % 8;
          const origRow = Math.floor(origIdx / 8);
          paintIntegratedSkinFrame(
            ctx,
            srcImg,
            origCol * 512,
            origRow * 512,
            512,
            512,
            i * FSIZE,
            0,
            FSIZE,
            FSIZE,
            skinPattern
          );
          tex.add(i, 0, i * FSIZE, 0, FSIZE, FSIZE);
        }
        tex.refresh();
      }
    }
  }
  if (!scene.anims.exists(chompAnimKey) && scene.textures.exists(chompTexKey)) {
    scene.anims.create({
      key: chompAnimKey,
      frames: Array.from({ length: chompSrcFrames.length }, (_, i) => ({
        key: chompTexKey,
        frame: i,
      })),
      frameRate: 18,
      repeat: 0,
    });
  }

  // 3. MegaJaw static texture
  if (!scene.textures.exists(megaTexKey) && scene.textures.exists('player_megajaw')) {
    const srcImg = scene.textures.get('player_megajaw').getSourceImage() as HTMLImageElement;
    if (srcImg) {
      const tex = scene.textures.createCanvas(megaTexKey, FSIZE, FSIZE);
      if (tex) {
        const ctx = tex.context;
        ctx.clearRect(0, 0, FSIZE, FSIZE);
        paintIntegratedSkinFrame(
          ctx,
          srcImg,
          0,
          0,
          srcImg.width,
          srcImg.height,
          0,
          0,
          FSIZE,
          FSIZE,
          skinPattern
        );
        tex.refresh();
      }
    }
  }

  return {
    swimTexKey,
    swimAnimKey,
    chompTexKey,
    chompAnimKey,
    megaTexKey,
    frameScaleMult: 512 / FSIZE,
  };
}

// =============================================================================
// 2. Procedural Vector Toon Cosmetics Atlas (8 crisp 128x128 accessories)
// =============================================================================
const COSMETIC_KEYS = [
  'viking',
  'wizard',
  'shades',
  'halo',
  'bow',
  'captain',
  'tophat',
  'chef',
] as const;

export function drawProceduralCosmetic(
  ctx: CanvasRenderingContext2D,
  key: string,
  cx: number,
  cy: number,
  size: number
): void {
  ctx.save();
  ctx.translate(cx, cy);
  const s = size / 100;
  ctx.scale(s, s);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  const lw = 3.8;

  if (key === 'viking') {
    // Curved ivory horns on left & right
    const drawHorn = (sign: number) => {
      ctx.save();
      ctx.scale(sign, 1);
      const hg = ctx.createLinearGradient(16, 0, 44, -36);
      hg.addColorStop(0, '#FFF8E0');
      hg.addColorStop(1, '#D9B882');
      ctx.fillStyle = hg;
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = lw;
      ctx.beginPath();
      ctx.moveTo(20, 4);
      ctx.bezierCurveTo(36, 0, 46, -16, 40, -34);
      ctx.bezierCurveTo(34, -22, 26, -14, 16, -10);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    };
    drawHorn(-1);
    drawHorn(1);

    // Polished steel dome
    const dg = ctx.createLinearGradient(0, -28, 0, 18);
    dg.addColorStop(0, '#D4E4F7');
    dg.addColorStop(0.55, '#7E96B5');
    dg.addColorStop(1, '#445773');
    ctx.fillStyle = dg;
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = lw;
    ctx.beginPath();
    ctx.arc(0, 8, 25, Math.PI, 0);
    ctx.lineTo(27, 16);
    ctx.lineTo(-27, 16);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Golden nose-guard & rim band
    ctx.fillStyle = '#FFD84D';
    ctx.beginPath();
    ctx.roundRect(-28, 8, 56, 10, 4);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.roundRect(-5, -18, 10, 34, 4);
    ctx.fill();
    ctx.stroke();
  } else if (key === 'wizard') {
    // Wide indigo brim
    const bg = ctx.createLinearGradient(-42, 16, 42, 24);
    bg.addColorStop(0, '#3C2A8A');
    bg.addColorStop(0.5, '#593EC4');
    bg.addColorStop(1, '#261863');
    ctx.fillStyle = bg;
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = lw;
    ctx.beginPath();
    ctx.ellipse(0, 18, 42, 11, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Sweeping pointed wizard cone
    ctx.beginPath();
    ctx.moveTo(-24, 16);
    ctx.bezierCurveTo(-18, -10, -4, -34, -18, -42);
    ctx.bezierCurveTo(6, -34, 18, -8, 24, 16);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Gold band + glowing stars
    ctx.fillStyle = '#FFE047';
    ctx.beginPath();
    ctx.roundRect(-23, 8, 46, 9, 3);
    ctx.fill();
    ctx.stroke();

    // Golden star emblem
    ctx.fillStyle = '#FFF078';
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = (i * Math.PI) / 5 - Math.PI / 2;
      const r = i % 2 === 0 ? 8.5 : 3.8;
      const px = 2 + Math.cos(a) * r;
      const py = -10 + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (key === 'shades') {
    // Sleek cool reef aviator/wayfarer shades (facing right 3/4 view!)
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 4.2;
    // Temple arm going back
    ctx.beginPath();
    ctx.moveTo(-36, -6);
    ctx.lineTo(-14, -4);
    ctx.stroke();

    // Near lens (larger)
    const drawLens = (lx: number, ly: number, rx: number, ry: number) => {
      const lg = ctx.createLinearGradient(lx, ly - ry, lx, ly + ry);
      lg.addColorStop(0, '#182442');
      lg.addColorStop(0.55, '#0B1226');
      lg.addColorStop(1, '#1E466E');
      ctx.fillStyle = lg;
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = lw;
      ctx.beginPath();
      ctx.roundRect(lx - rx, ly - ry, rx * 2, ry * 2, [4, 4, 10, 10]);
      ctx.fill();
      ctx.stroke();

      // Crisp cyan-white diagonal specular gleam
      ctx.fillStyle = 'rgba(130, 245, 255, 0.72)';
      ctx.beginPath();
      ctx.moveTo(lx - rx * 0.55, ly - ry * 0.65);
      ctx.lineTo(lx - rx * 0.05, ly - ry * 0.65);
      ctx.lineTo(lx - rx * 0.45, ly + ry * 0.55);
      ctx.lineTo(lx - rx * 0.72, ly + ry * 0.55);
      ctx.closePath();
      ctx.fill();
    };
    drawLens(28, 0, 13, 13);
    // Bridge
    ctx.strokeStyle = '#FFE047';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(8, -5);
    ctx.lineTo(16, -5);
    ctx.stroke();
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.4;
    ctx.stroke();
    drawLens(-5, 1, 18, 15);
  } else if (key === 'halo') {
    // Luminous floating golden pearl halo with twin sparkles
    const glow = ctx.createRadialGradient(0, 0, 8, 0, 0, 42);
    glow.addColorStop(0, 'rgba(255, 236, 120, 0.55)');
    glow.addColorStop(1, 'rgba(255, 236, 120, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.ellipse(0, 0, 44, 20, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 12;
    ctx.beginPath();
    ctx.ellipse(0, 0, 32, 11, 0, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = '#FFE65C';
    ctx.lineWidth = 6.5;
    ctx.beginPath();
    ctx.ellipse(0, 0, 32, 11, 0, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.ellipse(0, -1, 30, 9.5, 0, Math.PI * 1.15, Math.PI * 1.85);
    ctx.stroke();

    // Sparkles
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(-26, -12, 3.8, 0, Math.PI * 2);
    ctx.arc(28, -9, 3.0, 0, Math.PI * 2);
    ctx.fill();
  } else if (key === 'bow') {
    // Cute glossy pink-coral ribbon bow with pearl knot
    const drawLoop = (sign: number) => {
      ctx.save();
      ctx.scale(sign, 1);
      const lg = ctx.createLinearGradient(0, -24, 34, 22);
      lg.addColorStop(0, '#FFA3C4');
      lg.addColorStop(0.55, '#FF5C93');
      lg.addColorStop(1, '#CC2B66');
      ctx.fillStyle = lg;
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = lw;
      ctx.beginPath();
      ctx.moveTo(4, 0);
      ctx.bezierCurveTo(16, -26, 40, -24, 38, -2);
      ctx.bezierCurveTo(38, 22, 16, 24, 4, 4);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.45)';
      ctx.beginPath();
      ctx.ellipse(22, -7, 8, 4, 0.25, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    };
    drawLoop(-1);
    drawLoop(1);

    // Pearl center knot
    ctx.fillStyle = '#FFF5F8';
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = lw;
    ctx.beginPath();
    ctx.arc(0, 1, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (key === 'captain') {
    // Crisp white & navy Admiral Captain's Cap with gold anchor
    // Dark navy visor extending right (snout direction)
    ctx.fillStyle = '#142447';
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = lw;
    ctx.beginPath();
    ctx.moveTo(8, 12);
    ctx.quadraticCurveTo(32, 10, 42, 20);
    ctx.quadraticCurveTo(24, 24, 6, 20);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Crisp white crown
    const cg = ctx.createLinearGradient(0, -28, 0, 12);
    cg.addColorStop(0, '#FFFFFF');
    cg.addColorStop(1, '#D8E8F8');
    ctx.fillStyle = cg;
    ctx.beginPath();
    ctx.moveTo(-26, 8);
    ctx.bezierCurveTo(-34, -14, -22, -26, 0, -24);
    ctx.bezierCurveTo(24, -26, 36, -14, 26, 8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Navy band + gold braid
    ctx.fillStyle = '#1D356B';
    ctx.beginPath();
    ctx.roundRect(-26, 5, 52, 14, 4);
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = '#FFE047';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(-24, 10);
    ctx.lineTo(24, 10);
    ctx.stroke();

    // Gold emblem dot on front
    ctx.fillStyle = '#FFE047';
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(6, -6, 6.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (key === 'tophat') {
    // Dapper midnight top hat with crimson ribbon & gold buckle
    ctx.fillStyle = '#1C263B';
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = lw;
    // Brim
    ctx.beginPath();
    ctx.ellipse(0, 18, 38, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Cylinder
    ctx.beginPath();
    ctx.moveTo(-22, 16);
    ctx.lineTo(-26, -28);
    ctx.quadraticCurveTo(0, -34, 26, -28);
    ctx.lineTo(22, 16);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Crimson band
    ctx.fillStyle = '#E83B5C';
    ctx.beginPath();
    ctx.roundRect(-23, 3, 46, 11, 2);
    ctx.fill();
    ctx.stroke();
    // Gold buckle
    ctx.fillStyle = '#FFE047';
    ctx.beginPath();
    ctx.roundRect(2, 2, 11, 13, 2);
    ctx.fill();
    ctx.stroke();
  } else if (key === 'chef') {
    // Fluffy white chef toque with red band
    ctx.fillStyle = '#FFFFFF';
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = lw;
    ctx.beginPath();
    ctx.moveTo(-22, 10);
    ctx.bezierCurveTo(-34, 2, -36, -18, -18, -22);
    ctx.bezierCurveTo(-14, -36, 14, -36, 18, -22);
    ctx.bezierCurveTo(36, -18, 34, 2, 22, 10);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Red chef headband
    ctx.fillStyle = '#FF5266';
    ctx.beginPath();
    ctx.roundRect(-23, 6, 46, 13, 4);
    ctx.fill();
    ctx.stroke();
  }

  ctx.restore();
}

export function ensureCosmeticsAtlas(scene: Phaser.Scene): void {
  if (scene.textures.exists(COSMETICS_ATLAS_KEY)) return;
  const cell = 128;
  const cols = 4;
  const rows = 2;
  const tex = scene.textures.createCanvas(COSMETICS_ATLAS_KEY, cell * cols, cell * rows);
  if (!tex) return;
  const ctx = tex.context;
  ctx.clearRect(0, 0, cell * cols, cell * rows);

  for (let i = 0; i < COSMETIC_KEYS.length; i++) {
    const key = COSMETIC_KEYS[i];
    const col = i % cols;
    const row = Math.floor(i / cols);
    const ox = col * cell;
    const oy = row * cell;
    drawProceduralCosmetic(ctx, key, ox + cell / 2, oy + cell / 2, cell * 0.88);
    tex.add(key, 0, ox, oy, cell, cell);
  }
  tex.refresh();
}
