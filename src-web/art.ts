import { FishLook, FishShape } from "./species";
import { drawVec, hasFrame, heroStage, swimFrame, vecWanted } from "./vecart";
import {
  CleanSprite,
  getCleanSprite,
  MERMAID_JOY_FILES,
  MERMAID_SWIM_FILE,
  PARROT_BITE_FILE,
  PARROT_HURT_FILE,
  PARROT_SWIM_FILES,
  SHARK_FLASH_FILE,
  SHARK_SKELETON_FILE,
  SHARK_SWIM_FILES,
  SHARK_TURN_FILES,
  WRASSE_BITE_FILE,
  WRASSE_SWIM_FILES,
  WRASSE_TURN_FILES,
} from "./sprites";

export type HurtVisualMode = "none" | "hurt" | "flash" | "skeleton";

function parseHex(hex: string): [number, number, number] {
  const clean = hex.replace("#", "");
  if (clean.length === 3) {
    return [
      parseInt(clean[0] + clean[0], 16),
      parseInt(clean[1] + clean[1], 16),
      parseInt(clean[2] + clean[2], 16),
    ];
  }
  if (clean.length !== 6) return [128, 180, 220];
  return [
    parseInt(clean.slice(0, 2), 16) || 0,
    parseInt(clean.slice(2, 4), 16) || 0,
    parseInt(clean.slice(4, 6), 16) || 0,
  ];
}

export function mixHex(hexA: string, hexB: string, t: number): string {
  const [ar, ag, ab] = parseHex(hexA);
  const [br, bg, bb] = parseHex(hexB);
  const clamped = Math.max(0, Math.min(1, t));
  const r = Math.round(ar + (br - ar) * clamped);
  const g = Math.round(ag + (bg - ag) * clamped);
  const b = Math.round(ab + (bb - ab) * clamped);
  return `rgb(${r}, ${g}, ${b})`;
}

/**
 * Shared 16-bit Pixel-Art Sprite Rasterizer:
 * Draws smooth organic shapes onto a tiny integer pixel canvas, snaps alpha to crisp
 * pixel edges (eliminating blur), and adds a 1-texel dark pixel-art outline (#090d16).
 */
export function createOutlinedPixelSprite(
  w: number,
  h: number,
  drawFn: (g: CanvasRenderingContext2D) => void,
  outlineRgb: [number, number, number] = [9, 13, 22],
  alphaThreshold = 92
): HTMLCanvasElement {
  const cw = Math.max(4, Math.ceil(w));
  const ch = Math.max(4, Math.ceil(h));
  const canvas = document.createElement("canvas");
  canvas.width = cw;
  canvas.height = ch;
  const g = canvas.getContext("2d", { willReadFrequently: true });
  if (!g) return canvas;

  g.imageSmoothingEnabled = false;
  drawFn(g);

  const img = g.getImageData(0, 0, cw, ch);
  const data = img.data;
  const mask = new Uint8Array(cw * ch);

  // Pass 1: Snap anti-aliased edges to crisp opaque/transparent texels
  for (let i = 0; i < cw * ch; i++) {
    const idx = i * 4;
    if (data[idx + 3] >= alphaThreshold) {
      data[idx + 3] = 255;
      mask[i] = 1;
    } else {
      data[idx] = 0;
      data[idx + 1] = 0;
      data[idx + 2] = 0;
      data[idx + 3] = 0;
    }
  }

  // Pass 2: 4-neighbor 1-pixel dark outline contour
  const [or, og, ob] = outlineRgb;
  for (let y = 0; y < ch; y++) {
    const row = y * cw;
    for (let x = 0; x < cw; x++) {
      const i = row + x;
      if (mask[i] !== 0) continue;
      const hasNeighbor =
        (x > 0 && mask[i - 1] === 1) ||
        (x < cw - 1 && mask[i + 1] === 1) ||
        (y > 0 && mask[i - cw] === 1) ||
        (y < ch - 1 && mask[i + cw] === 1);
      if (hasNeighbor) {
        const idx = i * 4;
        data[idx] = or;
        data[idx + 1] = og;
        data[idx + 2] = ob;
        data[idx + 3] = 255;
      }
    }
  }

  g.putImageData(img, 0, 0);
  return canvas;
}

function addOutlineLayer(
  baseCanvas: HTMLCanvasElement,
  w: number,
  h: number,
  drawOverlayFn: (g: CanvasRenderingContext2D) => void,
  outlineRgb: [number, number, number] = [9, 13, 22]
): void {
  const layer = createOutlinedPixelSprite(w, h, drawOverlayFn, outlineRgb, 88);
  const g = baseCanvas.getContext("2d");
  if (!g) return;
  g.imageSmoothingEnabled = false;
  g.drawImage(layer, 0, 0);
}

interface SpriteSpec {
  canvas: HTMLCanvasElement;
  texel: number;
  cx: number;
  cy: number;
}

const MAX_FISH_CACHE = 900;
const fishSpecCache = new Map<string, SpriteSpec>();

function putFishCache(key: string, spec: SpriteSpec): void {
  if (fishSpecCache.size >= MAX_FISH_CACHE) {
    const firstKey = fishSpecCache.keys().next().value;
    if (firstKey !== undefined) fishSpecCache.delete(firstKey);
  }
  fishSpecCache.set(key, spec);
}

function getTexelSize(len: number): number {
  if (len <= 44) return 1.35;
  if (len <= 76) return 1.75;
  if (len <= 120) return 2.1;
  return 2.55;
}

function drawPixelEyeOnSprite(
  g: CanvasRenderingContext2D,
  ex: number,
  ey: number,
  er: number,
  irisColor: string,
  angry: boolean,
  hurtMode: HurtVisualMode
): void {
  const x = Math.round(ex);
  const y = Math.round(ey);
  const r = Math.max(1.5, Math.round(er * 2) / 2);

  if (hurtMode === "hurt") {
    // Expressive pixel wince eye matching swimming_turning_hurt_12.png
    const w = Math.max(3, Math.round(r * 2.1));
    g.fillStyle = mixHex(irisColor, "#184e5e", 0.35);
    g.fillRect(x - Math.floor(w / 2), y - 1, w, 3);
    g.fillStyle = "#090d16";
    g.fillRect(x - Math.floor(w / 2), y, w, 1);
    return;
  }

  // Rim ring around sclera
  const rim = Math.max(2, Math.round(r + 0.6));
  g.fillStyle = mixHex(irisColor, "#0f2e3d", 0.35);
  g.beginPath();
  g.arc(x, y, rim + 0.4, 0, Math.PI * 2);
  g.fill();

  // Crisp white pixel sclera
  g.fillStyle = "#ffffff";
  g.beginPath();
  g.arc(x, y, r, 0, Math.PI * 2);
  g.fill();

  // Pupil (dark black)
  const pr = Math.max(1, r * 0.56);
  g.fillStyle = "#080c14";
  g.beginPath();
  g.arc(x + 0.4, y, pr, 0, Math.PI * 2);
  g.fill();

  // Single bright 1px white corner glint
  g.fillStyle = "#ffffff";
  g.fillRect(Math.round(x - r * 0.45), Math.round(y - r * 0.55), 1, 1);

  if (angry) {
    // Fierce predator brow slant
    g.fillStyle = "#090d16";
    g.fillRect(Math.round(x - r - 0.5), Math.round(y - r - 0.5), Math.round(r * 2.2), 1);
  }
}

function drawSkeletonSprite(gw: number, gh: number, cx: number, cy: number, l: number, h: number, sw: number): HTMLCanvasElement {
  return createOutlinedPixelSprite(gw, gh, (g) => {
    const boneLight = "#fff5eb";
    const boneMid = "#dec4b5";
    const boneShadow = "#99796a";

    // Tail bone fork
    g.fillStyle = boneMid;
    g.beginPath();
    g.moveTo(cx - l * 0.24, cy + sw * 0.3);
    g.lineTo(cx - l * 0.46, cy - h * 0.32 + sw);
    g.lineTo(cx - l * 0.38, cy + sw * 0.7);
    g.lineTo(cx - l * 0.46, cy + h * 0.32 + sw);
    g.closePath();
    g.fill();

    // Spine
    g.fillStyle = boneMid;
    g.fillRect(Math.round(cx - l * 0.26), Math.round(cy - 1), Math.round(l * 0.46), 3);
    g.fillStyle = boneLight;
    g.fillRect(Math.round(cx - l * 0.26), Math.round(cy - 1), Math.round(l * 0.46), 1);

    // 5 curved rib pairs
    for (let r = 0; r < 5; r++) {
      const rx = Math.round(cx + l * 0.08 - r * (l * 0.075));
      const ribH = h * (0.42 - r * 0.045);
      g.fillStyle = r % 2 === 0 ? boneLight : boneMid;
      g.fillRect(rx, Math.round(cy - ribH), 2, Math.round(ribH * 2));
      g.fillStyle = boneShadow;
      g.fillRect(rx, Math.round(cy + ribH * 0.65), 2, Math.round(ribH * 0.35));
    }

    // Skull dome
    g.fillStyle = boneMid;
    g.beginPath();
    g.ellipse(cx + l * 0.24, cy, l * 0.17, h * 0.38, 0, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = boneLight;
    g.beginPath();
    g.ellipse(cx + l * 0.23, cy - h * 0.1, l * 0.14, h * 0.22, 0, 0, Math.PI * 2);
    g.fill();

    // Snout notch
    g.fillStyle = boneShadow;
    g.fillRect(Math.round(cx + l * 0.34), Math.round(cy - 1), 4, 2);

    // Dark eye socket (hollow skull eye)
    g.fillStyle = "#2b1608";
    g.beginPath();
    g.arc(cx + l * 0.25, cy - h * 0.04, Math.max(2, h * 0.16), 0, Math.PI * 2);
    g.fill();
  }, [64, 42, 30]);
}

function buildFishSprite(
  lk: FishLook,
  animFrame: number,
  mouthOpen: boolean,
  hurtMode: HurtVisualMode
): SpriteSpec {
  const texel = getTexelSize(lk.len);
  const l = lk.len / texel;
  const h = (lk.len * lk.aspect) / texel;
  const phase = (animFrame / 8) * Math.PI * 2;
  const sw = Math.sin(phase) * Math.max(1.2, h * 0.2);

  // Extra padding for tall fins (Moorish Idol pennant, Lionfish spines, rays, tails)
  const padX = Math.max(12, Math.ceil(l * 0.45));
  const padY = Math.max(12, Math.ceil(h * 0.85));
  const gw = Math.ceil(l + padX * 2);
  const gh = Math.ceil(h + padY * 2);
  const cx = Math.floor(gw * 0.5);
  const cy = Math.floor(gh * 0.52);

  if (hurtMode === "skeleton") {
    const skel = drawSkeletonSprite(gw, gh, cx, cy, l, h, sw);
    return { canvas: skel, texel, cx, cy };
  }

  // Special silhouettes: Sea Turtle, Eagle/Manta Ray, Eel, Shark
  if (lk.shape === FishShape.SeaTurtle) {
    const canvas = buildTurtleSprite(gw, gh, cx, cy, l, h, lk, phase, hurtMode);
    return { canvas, texel, cx, cy };
  }
  if (lk.shape === FishShape.EagleRay || lk.shape === FishShape.MantaRay) {
    const canvas = buildRaySprite(gw, gh, cx, cy, l, h, lk, phase, hurtMode);
    return { canvas, texel, cx, cy };
  }
  if (lk.shape === FishShape.MorayEel || lk.shape === FishShape.RibbonEel) {
    const canvas = buildEelSprite(gw, gh, cx, cy, l, h, lk, phase, mouthOpen, hurtMode);
    return { canvas, texel, cx, cy };
  }
  if (
    lk.shape === FishShape.ReefShark ||
    lk.shape === FishShape.TigerShark ||
    lk.shape === FishShape.WhaleShark
  ) {
    const canvas = buildSharkSprite(gw, gh, cx, cy, l, h, lk, phase, mouthOpen, hurtMode);
    return { canvas, texel, cx, cy };
  }

  const isDisc =
    lk.shape === FishShape.ButterflyDisc ||
    lk.shape === FishShape.MoorishIdol ||
    lk.shape === FishShape.Batfish;
  const isTrigger = lk.shape === FishShape.TriggerDiamond;
  const isLong =
    lk.shape === FishShape.Barracuda ||
    lk.shape === FishShape.BossRustfang ||
    lk.shape === FishShape.YellowfinTuna ||
    lk.shape === FishShape.Cornetfish ||
    lk.shape === FishShape.WrasseTorpedo ||
    lk.shape === FishShape.SwordMarlin;
  const isBox = lk.shape === FishShape.Boxfish;
  const isPuffer = lk.shape === FishShape.PufferGlobe;
  const isLion = lk.shape === FishShape.Lionfish;
  const isAngler = lk.shape === FishShape.BossGorgemaw || lk.shape === FishShape.AnglerFish;
  const isNapoleon = lk.shape === FishShape.NapoleonWrasse;
  const isParrot = lk.shape === FishShape.Parrotfish;
  const isUnicorn = lk.shape === FishShape.Unicornfish;
  const isMarlin = lk.shape === FishShape.SwordMarlin;
  const isIdol = lk.shape === FishShape.MoorishIdol;
  const isBatfish = lk.shape === FishShape.Batfish;

  const bodyHi = mixHex(lk.body, "#ffffff", 0.52);
  const bodySh = mixHex(lk.body, "#09182c", 0.36);
  const finHi = mixHex(lk.fin, "#ffffff", 0.36);
  const finSh = mixHex(lk.fin, "#081424", 0.34);

  const canvas = createOutlinedPixelSprite(gw, gh, (g) => {
    // 1. CAUDAL TAIL FIN (curved pixel-art tail matching reference sprites)
    const tailBaseX = cx - l * 0.34;
    const tailTipX = cx - l * (isLong ? 0.58 : 0.54);
    const tailSpread = h * (isLong ? 0.42 : 0.36);
    const tailPinch = Math.sin(phase) * (h * 0.1);

    g.fillStyle = lk.fin;
    g.beginPath();
    g.moveTo(tailBaseX, cy - h * 0.14);
    g.quadraticCurveTo(tailBaseX - l * 0.1, cy - tailSpread * 0.7 + sw * 0.5, tailTipX, cy - tailSpread + sw);
    g.quadraticCurveTo(tailTipX + l * 0.08, cy + sw * 0.6 + tailPinch, tailTipX, cy + tailSpread + sw);
    g.quadraticCurveTo(tailBaseX - l * 0.1, cy + tailSpread * 0.7 + sw * 0.5, tailBaseX, cy + h * 0.14);
    g.closePath();
    g.fill();

    // Tail rim & rays
    g.fillStyle = lk.accent;
    g.beginPath();
    g.moveTo(tailBaseX - 1, cy - h * 0.13);
    g.lineTo(tailTipX, cy - tailSpread + sw);
    g.lineTo(tailTipX + 2, cy - tailSpread * 0.68 + sw);
    g.closePath();
    g.fill();

    g.fillStyle = finSh;
    g.fillRect(Math.round(tailTipX + 2), Math.round(cy - 1 + sw * 0.5), Math.max(2, Math.round(l * 0.1)), 1);
    g.fillRect(Math.round(tailTipX + 3), Math.round(cy - 3 + sw * 0.5), Math.max(2, Math.round(l * 0.08)), 1);
    g.fillRect(Math.round(tailTipX + 3), Math.round(cy + 2 + sw * 0.5), Math.max(2, Math.round(l * 0.08)), 1);

    // 2. DORSAL & ANAL & PELVIC FINS
    if (isIdol) {
      // Sweeping Moorish Idol white dorsal pennant streamer!
      const wave = Math.sin(phase * 1.2) * (h * 0.14);
      g.fillStyle = "#ffffff";
      g.beginPath();
      g.moveTo(cx + l * 0.04, cy - h * 0.38);
      g.quadraticCurveTo(cx - l * 0.16, cy - h * 0.92 + wave, cx - l * 0.68, cy - h * 0.68 + sw * 1.3);
      g.quadraticCurveTo(cx - l * 0.32, cy - h * 0.58 + wave * 0.6, cx - l * 0.14, cy - h * 0.32);
      g.closePath();
      g.fill();
    } else if (isLion) {
      // Lionfish radiating banded venom dorsal & pectoral plumes
      for (let sp = 0; sp < 7; sp++) {
        const ang = -Math.PI * 0.85 + sp * 0.24;
        const rad = h * (0.78 + (sp % 2) * 0.12);
        const sx = cx + l * 0.02 + Math.cos(ang + sw * 0.02) * rad;
        const sy = cy - h * 0.05 + Math.sin(ang + sw * 0.02) * rad;
        g.strokeStyle = sp % 2 === 0 ? "#e64a38" : "#fff7e8";
        g.lineWidth = 2.2;
        g.beginPath();
        g.moveTo(cx + l * 0.02, cy - h * 0.14);
        g.lineTo(sx, sy);
        g.stroke();
      }
    } else if (isBatfish) {
      // Tall sweeping batfish dorsal & anal crescent wings
      g.fillStyle = lk.fin;
      g.beginPath();
      g.moveTo(cx + l * 0.12, cy - h * 0.3);
      g.quadraticCurveTo(cx - l * 0.05, cy - h * 0.82, cx - l * 0.36, cy - h * 0.72 + sw * 0.4);
      g.quadraticCurveTo(cx - l * 0.16, cy - h * 0.45, cx - l * 0.24, cy - h * 0.25);
      g.closePath();
      g.fill();

      g.beginPath();
      g.moveTo(cx + l * 0.1, cy + h * 0.3);
      g.quadraticCurveTo(cx - l * 0.06, cy + h * 0.82, cx - l * 0.36, cy + h * 0.72 + sw * 0.4);
      g.quadraticCurveTo(cx - l * 0.16, cy + h * 0.45, cx - l * 0.24, cy + h * 0.25);
      g.closePath();
      g.fill();
    } else if (lk.shape === FishShape.YellowfinTuna) {
      // Tall golden sickle dorsal + anal fins + tail finlets
      g.fillStyle = lk.fin;
      g.beginPath();
      g.moveTo(cx + l * 0.04, cy - h * 0.35);
      g.quadraticCurveTo(cx - l * 0.02, cy - h * 0.85, cx - l * 0.18, cy - h * 0.75);
      g.lineTo(cx - l * 0.12, cy - h * 0.3);
      g.closePath();
      g.fill();

      g.beginPath();
      g.moveTo(cx + l * 0.02, cy + h * 0.35);
      g.quadraticCurveTo(cx - l * 0.04, cy + h * 0.82, cx - l * 0.18, cy + h * 0.72);
      g.lineTo(cx - l * 0.12, cy + h * 0.3);
      g.closePath();
      g.fill();

      // Golden finlets
      for (let i = 0; i < 4; i++) {
        g.fillRect(Math.round(cx - l * 0.2 - i * l * 0.045), Math.round(cy - h * 0.32), 2, 2);
        g.fillRect(Math.round(cx - l * 0.2 - i * l * 0.045), Math.round(cy + h * 0.22), 2, 2);
      }
    } else if (isMarlin) {
      // Sweeping marlin sail dorsal fin
      g.fillStyle = lk.fin;
      g.beginPath();
      g.moveTo(cx + l * 0.14, cy - h * 0.34);
      g.quadraticCurveTo(cx - l * 0.02, cy - h * 0.9, cx - l * 0.26, cy - h * 0.56);
      g.lineTo(cx - l * 0.24, cy - h * 0.26);
      g.closePath();
      g.fill();
      g.fillStyle = finHi;
      g.fillRect(Math.round(cx - l * 0.08), Math.round(cy - h * 0.68), Math.max(3, Math.round(l * 0.14)), 2);
    } else {
      // Curved organic dorsal fin (like Parrotfish reference!)
      const dorsH = isDisc ? h * 0.62 : h * 0.58;
      g.fillStyle = lk.fin;
      g.beginPath();
      g.moveTo(cx + l * 0.16, cy - h * 0.34);
      g.quadraticCurveTo(cx - l * 0.05, cy - dorsH - 1.5, cx - l * 0.28, cy - h * 0.28);
      g.closePath();
      g.fill();

      // Bright top crest inside dorsal fin
      g.fillStyle = lk.shape === FishShape.Parrotfish ? "#ff8a4c" : finHi;
      g.beginPath();
      g.moveTo(cx + l * 0.11, cy - h * 0.36);
      g.quadraticCurveTo(cx - l * 0.05, cy - dorsH + 0.5, cx - l * 0.22, cy - h * 0.32);
      g.lineTo(cx - l * 0.12, cy - h * 0.28);
      g.closePath();
      g.fill();

      // Curved anal fin
      g.fillStyle = lk.fin;
      g.beginPath();
      g.moveTo(cx - l * 0.06, cy + h * 0.34);
      g.quadraticCurveTo(cx - l * 0.16, cy + h * 0.58, cx - l * 0.28, cy + h * 0.28);
      g.closePath();
      g.fill();

      // Small pelvic fin
      g.fillStyle = finSh;
      g.beginPath();
      g.moveTo(cx + l * 0.06, cy + h * 0.38);
      g.lineTo(cx - l * 0.04, cy + h * 0.54);
      g.lineTo(cx - l * 0.06, cy + h * 0.36);
      g.closePath();
      g.fill();
    }

    // ADULT TIER 3 HERO FIN & SILHOUETTE FLOURISHES
    const t = lk.tier ?? 1;
    if (t >= 3) {
      if (lk.variant === "hero_boris") {
        // Boris adult trailing white dorsal streamer
        g.fillStyle = "#ffffff";
        g.beginPath();
        g.moveTo(cx - l * 0.04, cy - h * 0.62);
        g.quadraticCurveTo(cx - l * 0.26, cy - h * 0.95, cx - l * 0.58, cy - h * 0.72 + sw * 0.6);
        g.quadraticCurveTo(cx - l * 0.28, cy - h * 0.72, cx - l * 0.14, cy - h * 0.52);
        g.closePath();
        g.fill();
      } else if (lk.variant === "hero_layla") {
        // Layla regal queen angelfish trailing streamers + forehead crown
        g.fillStyle = "#3ae4ff";
        g.beginPath();
        g.moveTo(cx - l * 0.18, cy - h * 0.62);
        g.quadraticCurveTo(cx - l * 0.38, cy - h * 1.02, cx - l * 0.65, cy - h * 0.88 + sw * 0.7);
        g.lineTo(cx - l * 0.26, cy - h * 0.52);
        g.closePath();
        g.fill();
        g.beginPath();
        g.moveTo(cx - l * 0.18, cy + h * 0.62);
        g.quadraticCurveTo(cx - l * 0.38, cy + h * 1.02, cx - l * 0.65, cy + h * 0.88 + sw * 0.7);
        g.lineTo(cx - l * 0.26, cy + h * 0.52);
        g.closePath();
        g.fill();
        // Queen Sapphire Crown
        g.fillStyle = "#0c2466";
        g.beginPath();
        g.arc(cx + l * 0.22, cy - h * 0.44, Math.max(3, l * 0.075), 0, Math.PI * 2);
        g.fill();
        g.fillStyle = "#3ae4ff";
        g.beginPath();
        g.arc(cx + l * 0.22, cy - h * 0.44, Math.max(1.8, l * 0.045), 0, Math.PI * 2);
        g.fill();
        g.fillStyle = "#ffd13b";
        g.fillRect(Math.round(cx + l * 0.21), Math.round(cy - h * 0.45), 2, 2);
      } else if (lk.variant === "hero_harry") {
        // Harry colossal adult bulbous forehead hump!
        g.fillStyle = lk.body;
        g.beginPath();
        g.ellipse(cx + l * 0.24, cy - h * 0.46, l * 0.18, h * 0.26, 0.25, 0, Math.PI * 2);
        g.fill();
        g.fillStyle = mixHex(lk.body, "#ffffff", 0.24);
        g.beginPath();
        g.ellipse(cx + l * 0.25, cy - h * 0.52, l * 0.12, h * 0.15, 0.2, 0, Math.PI * 2);
        g.fill();
      } else if (lk.variant === "hero_goliath") {
        // Goliath towering jagged apex dorsal fin
        g.fillStyle = lk.fin;
        g.beginPath();
        g.moveTo(cx + l * 0.12, cy - h * 0.35);
        g.lineTo(cx - l * 0.04, cy - h * 1.08);
        g.lineTo(cx - l * 0.22, cy - h * 0.32);
        g.closePath();
        g.fill();
        // Razor teeth along lower jaw
        g.fillStyle = "#ffffff";
        for (let ti = 0; ti < 5; ti++) {
          g.fillRect(Math.round(cx + l * (0.34 - ti * 0.065)), Math.round(cy + h * 0.12), 2, 3);
        }
      } else if (lk.variant === "hero_peter") {
        // Peter sharp golden sickle fin tips
        g.fillStyle = "#f5af26";
        g.beginPath();
        g.moveTo(cx + l * 0.08, cy - h * 0.36);
        g.quadraticCurveTo(cx - l * 0.02, cy - h * 0.9, cx - l * 0.24, cy - h * 0.68);
        g.lineTo(cx - l * 0.16, cy - h * 0.32);
        g.closePath();
        g.fill();
      }
    }

    // Triggerfish locking dorsal spine
    if (isTrigger) {
      g.fillStyle = lk.accent;
      g.beginPath();
      g.moveTo(cx + l * 0.14, cy - h * 0.36);
      g.lineTo(cx - l * 0.02, cy - h * 0.72);
      g.lineTo(cx - l * 0.04, cy - h * 0.38);
      g.closePath();
      g.fill();
    }

    // 3. MAIN BODY SILHOUETTE (smooth curved silhouettes per shape)
    g.save();
    g.beginPath();
    if (isBox) {
      // Rounded chunky boxfish cube
      const bw = l * 0.72;
      const bh = h * 0.84;
      g.roundRect(cx - bw * 0.5, cy - bh * 0.5, bw, bh, Math.min(bw, bh) * 0.3);
      // Cute protruding snout
      g.moveTo(cx + bw * 0.45, cy - bh * 0.18);
      g.lineTo(cx + bw * 0.62, cy + bh * 0.04);
      g.lineTo(cx + bw * 0.45, cy + bh * 0.22);
    } else if (isPuffer) {
      // Plump round pufferfish globe
      g.ellipse(cx + l * 0.02, cy, l * 0.42, h * 0.46, 0, 0, Math.PI * 2);
    } else if (isTrigger) {
      // Iconic diamond triggerfish silhouette
      g.moveTo(cx + l * 0.48, cy + h * 0.04);
      g.quadraticCurveTo(cx + l * 0.25, cy - h * 0.46, cx - l * 0.06, cy - h * 0.48);
      g.quadraticCurveTo(cx - l * 0.28, cy - h * 0.36, cx - l * 0.38, cy);
      g.quadraticCurveTo(cx - l * 0.28, cy + h * 0.36, cx - l * 0.06, cy + h * 0.48);
      g.quadraticCurveTo(cx + l * 0.25, cy + h * 0.46, cx + l * 0.48, cy + h * 0.04);
    } else if (isDisc) {
      // Deep reef butterfly / angelfish / moorish idol disc
      const snoutExt = isIdol ? l * 0.54 : l * 0.46;
      g.moveTo(cx + snoutExt, cy + h * 0.06);
      g.quadraticCurveTo(cx + l * 0.26, cy - h * 0.48, cx - l * 0.04, cy - h * 0.5);
      g.quadraticCurveTo(cx - l * 0.32, cy - h * 0.4, cx - l * 0.36, cy);
      g.quadraticCurveTo(cx - l * 0.32, cy + h * 0.4, cx - l * 0.04, cy + h * 0.5);
      g.quadraticCurveTo(cx + l * 0.26, cy + h * 0.48, cx + snoutExt, cy + h * 0.06);
    } else if (isNapoleon) {
      // Colossal humphead wrasse forehead dome
      g.moveTo(cx + l * 0.48, cy + h * 0.08);
      g.quadraticCurveTo(cx + l * 0.42, cy - h * 0.54, cx + l * 0.08, cy - h * 0.52);
      g.quadraticCurveTo(cx - l * 0.26, cy - h * 0.42, cx - l * 0.38, cy);
      g.quadraticCurveTo(cx - l * 0.26, cy + h * 0.42, cx + l * 0.06, cy + h * 0.46);
      g.quadraticCurveTo(cx + l * 0.36, cy + h * 0.44, cx + l * 0.48, cy + h * 0.08);
    } else if (isAngler) {
      // Heavy-jawed abyssal anglerfish
      g.moveTo(cx + l * 0.48, cy + h * 0.02);
      g.quadraticCurveTo(cx + l * 0.28, cy - h * 0.5, cx - l * 0.08, cy - h * 0.48);
      g.quadraticCurveTo(cx - l * 0.35, cy - h * 0.35, cx - l * 0.4, cy);
      g.quadraticCurveTo(cx - l * 0.34, cy + h * 0.38, cx + l * 0.04, cy + h * 0.48);
      g.quadraticCurveTo(cx + l * 0.4, cy + h * 0.48, cx + l * 0.5, cy + h * 0.14);
    } else if (isLong) {
      // Sleek hydrodynamic torpedo / barracuda / tuna
      g.moveTo(cx + l * 0.5, cy);
      g.quadraticCurveTo(cx + l * 0.22, cy - h * 0.48, cx - l * 0.14, cy - h * 0.42);
      g.quadraticCurveTo(cx - l * 0.34, cy - h * 0.26, cx - l * 0.38, cy);
      g.quadraticCurveTo(cx - l * 0.34, cy + h * 0.26, cx - l * 0.14, cy + h * 0.42);
      g.quadraticCurveTo(cx + l * 0.22, cy + h * 0.48, cx + l * 0.5, cy);
    } else {
      // Organic curved reef fish / parrotfish / clownfish (matches parrotfish sprite curve!)
      g.moveTo(cx + l * 0.46, cy + h * 0.04);
      g.quadraticCurveTo(cx + l * 0.32, cy - h * 0.48, cx - l * 0.02, cy - h * 0.46);
      g.quadraticCurveTo(cx - l * 0.28, cy - h * 0.36, cx - l * 0.36, cy);
      g.quadraticCurveTo(cx - l * 0.28, cy + h * 0.36, cx - l * 0.02, cy + h * 0.46);
      g.quadraticCurveTo(cx + l * 0.32, cy + h * 0.48, cx + l * 0.46, cy + h * 0.04);
    }
    g.closePath();

    // Fill body base
    g.fillStyle = lk.body;
    g.fill();

    // Clip markings + cel shading inside curved body contour!
    g.clip();

    // Belly shadow / underbelly band
    g.fillStyle = lk.belly;
    g.fillRect(cx - l * 0.55, cy + h * 0.14, l * 1.1, h * 0.5);

    // Deeper bottom shadow rim
    g.fillStyle = bodySh;
    g.fillRect(cx - l * 0.55, cy + h * 0.32, l * 1.1, h * 0.3);

    // Sunlit top highlight streak (exact 16-bit parrotfish style!)
    g.fillStyle = bodyHi;
    g.beginPath();
    g.ellipse(cx - l * 0.02, cy - h * 0.28, l * 0.32, h * 0.11, -0.06, 0, Math.PI * 2);
    g.fill();

    // Species-specific pixel markings
    applySpeciesPattern(g, cx, cy, l, h, lk);

    g.restore();

    // Unicornfish forehead horn & twin orange tail blades
    if (isUnicorn) {
      g.fillStyle = lk.accent;
      g.beginPath();
      g.moveTo(cx + l * 0.36, cy - h * 0.16);
      g.lineTo(cx + l * 0.62, cy - h * 0.24);
      g.lineTo(cx + l * 0.38, cy - h * 0.06);
      g.closePath();
      g.fill();

      g.fillStyle = lk.secondary ?? "#ff6622";
      g.fillRect(Math.round(cx - l * 0.34), Math.round(cy - 2), 3, 2);
      g.fillRect(Math.round(cx - l * 0.34), Math.round(cy + 1), 3, 2);
    }

    // Sword Marlin elongated spear bill
    if (isMarlin) {
      g.fillStyle = mixHex(lk.fin, "#e6f6ff", 0.35);
      g.beginPath();
      g.moveTo(cx + l * 0.42, cy - h * 0.12);
      g.lineTo(cx + l * 0.72, cy - h * 0.01);
      g.lineTo(cx + l * 0.42, cy + h * 0.06);
      g.closePath();
      g.fill();
    }

    // Pufferfish outer pixel spines
    if (isPuffer) {
      g.fillStyle = "#eef5d5";
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2;
        const px1 = cx + Math.cos(a) * (l * 0.44);
        const py1 = cy + Math.sin(a) * (h * 0.48);
        g.fillRect(Math.round(px1), Math.round(py1), 2, 2);
      }
    }

    // Anglerfish glowing lantern stalk (Gorgemaw, Nori, Intruder)
    if (isAngler) {
      const lureX = cx + l * 0.54;
      const lureY = cy - h * 0.52 + Math.sin(phase) * 2;
      g.strokeStyle = lk.variant === "intruder" ? "#26a65b" : "#8c69b5";
      g.lineWidth = 1.6;
      g.beginPath();
      g.moveTo(cx + l * 0.24, cy - h * 0.38);
      g.quadraticCurveTo(cx + l * 0.44, cy - h * 0.82, lureX, lureY);
      g.stroke();

      g.fillStyle = lk.variant === "intruder" ? "#8aff9e" : lk.variant === "hero_nori" ? "#78fff0" : "#ffe666";
      g.beginPath();
      g.arc(lureX, lureY, Math.max(2.6, l * 0.068), 0, Math.PI * 2);
      g.fill();
      g.fillStyle = "#ffffff";
      g.fillRect(Math.round(lureX - 1), Math.round(lureY - 1), 2, 2);
    }

    // Mouth & Teeth
    const mouthX = cx + l * 0.4;
    const mouthY = cy + h * 0.08;
    if (mouthOpen) {
      g.fillStyle = "#5c0f1b";
      g.beginPath();
      g.ellipse(mouthX, mouthY, Math.max(2.5, l * 0.09), Math.max(2, h * 0.14), 0, 0, Math.PI * 2);
      g.fill();
      // Sharp white teeth for predators / bosses
      if (isLong || isAngler || lk.shape === FishShape.TriggerDiamond) {
        g.fillStyle = "#ffffff";
        g.fillRect(Math.round(mouthX - 2), Math.round(mouthY - h * 0.11), 1, 2);
        g.fillRect(Math.round(mouthX + 1), Math.round(mouthY - h * 0.11), 1, 2);
        g.fillRect(Math.round(mouthX), Math.round(mouthY + h * 0.04), 1, 2);
      }
    } else if (isParrot) {
      // Cute peach parrotfish lips matching reference!
      g.fillStyle = "#ffd6ad";
      g.beginPath();
      g.arc(cx + l * 0.43, cy + h * 0.06, Math.max(2, h * 0.13), -Math.PI * 0.6, Math.PI * 0.6);
      g.fill();
      g.fillStyle = "#090d16";
      g.fillRect(Math.round(cx + l * 0.4), Math.round(cy + h * 0.06), Math.max(2, Math.round(l * 0.08)), 1);
    } else {
      g.fillStyle = "#090d16";
      g.fillRect(Math.round(cx + l * 0.36), Math.round(mouthY), Math.max(2, Math.round(l * 0.08)), 1);
    }
  });

  // 4. INTERNAL OUTLINED PECTORAL FIN (separate outline pass for true 16-bit depth!)
  if (!isLion && !isBox) {
    addOutlineLayer(canvas, gw, gh, (g) => {
      const px = cx + l * 0.02;
      const py = cy + h * 0.06;
      const flap = Math.sin(phase * 1.4) * 0.25;
      g.save();
      g.translate(px, py);
      g.rotate(0.2 + flap);

      const fw = Math.max(4, l * 0.18);
      const fh = Math.max(3, h * 0.28);
      g.fillStyle = lk.shape === FishShape.Parrotfish ? "#1487c9" : lk.fin;
      g.beginPath();
      g.moveTo(0, -fh * 0.2);
      g.quadraticCurveTo(-fw * 0.85, -fh * 0.55, -fw, -fh * 0.15);
      g.lineTo(-fw * 0.8, fh * 0.65);
      g.quadraticCurveTo(-fw * 0.3, fh * 0.75, 0, fh * 0.3);
      g.closePath();
      g.fill();

      // Fin highlight stripe & pixel rays
      g.fillStyle = mixHex(lk.fin, "#79e6ff", 0.35);
      g.fillRect(-Math.round(fw * 0.75), -Math.round(fh * 0.1), Math.round(fw * 0.55), 1);
      g.fillRect(-Math.round(fw * 0.65), Math.round(fh * 0.22), Math.round(fw * 0.45), 1);
      g.restore();
    });
  }

  // 5. PIXEL EYE STAMPED CRISP ON TOP
  const gFinal = canvas.getContext("2d");
  if (gFinal) {
    gFinal.imageSmoothingEnabled = false;
    const eyeX = cx + l * (isBox ? 0.22 : isDisc ? 0.22 : 0.24);
    const eyeY = cy - h * (isDisc ? 0.12 : 0.1);
    const eyeR = Math.max(1.8, Math.min(h * 0.15, l * 0.075));
    const angry =
      lk.shape === FishShape.Barracuda ||
      lk.shape === FishShape.BossRustfang ||
      lk.shape === FishShape.BossGorgemaw ||
      lk.shape === FishShape.TriggerDiamond;
    const iris = lk.variant === "boss_gorgemaw" ? "#ff4242" : "#22a6b3";
    drawPixelEyeOnSprite(gFinal, eyeX, eyeY, eyeR, iris, angry, hurtMode);
  }

  // 6. HIT FLASH PASS (bright white/cream silhouette flash)
  if (hurtMode === "flash") {
    applyFlashTint(canvas);
  }

  return { canvas, texel, cx, cy };
}

function applySpeciesPattern(
  g: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  l: number,
  h: number,
  lk: FishLook
): void {
  switch (lk.variant) {
    case "maldives_anemone": {
      g.fillStyle = "#090d16";
      g.fillRect(Math.round(cx + l * 0.09), Math.round(cy - h * 0.55), Math.max(3, Math.round(l * 0.13)), Math.round(h * 1.1));
      g.fillStyle = "#ffffff";
      g.fillRect(Math.round(cx + l * 0.11), Math.round(cy - h * 0.55), Math.max(2, Math.round(l * 0.09)), Math.round(h * 1.1));
      break;
    }
    case "hero_boris":
    case "hero_kiko": {
      const tier = lk.tier ?? 1;
      // Eye bar
      g.fillStyle = "#121722";
      g.fillRect(Math.round(cx + l * 0.16), Math.round(cy - h * 0.52), Math.max(2, Math.round(l * 0.08)), Math.round(h * 1.04));
      if (tier >= 2) {
        // Tail spot / ocellus
        g.fillStyle = "#0c1018";
        g.beginPath();
        g.arc(cx - l * 0.22, cy - h * 0.24, Math.max(2, l * 0.06), 0, Math.PI * 2);
        g.fill();
        g.fillStyle = "#ffffff";
        g.beginPath();
        g.arc(cx - l * 0.22, cy - h * 0.24, Math.max(1, l * 0.025), 0, Math.PI * 2);
        g.fill();
      }
      if (tier >= 3) {
        // Adult chevron stripes & white mask border
        g.fillStyle = "#ffffff";
        g.fillRect(Math.round(cx + l * 0.24), Math.round(cy - h * 0.48), 1.5, Math.round(h * 0.95));
        g.fillRect(Math.round(cx + l * 0.12), Math.round(cy - h * 0.48), 1.5, Math.round(h * 0.95));
        g.fillStyle = "#1e5ab8";
        for (let ch = 0; ch < 4; ch++) {
          const sx = cx + l * 0.05 - ch * (l * 0.08);
          g.fillRect(Math.round(sx), Math.round(cy - h * 0.2 + ch * 2), Math.max(2, Math.round(l * 0.04)), 2);
        }
      }
      break;
    }
    case "hero_layla":
    case "hero_rhea": {
      const tier = lk.tier ?? 1;
      if (tier === 1) {
        // Juvenile Queen Angelfish vertical electric blue bars
        g.fillStyle = "#3ae4ff";
        for (const sx of [0.14, -0.04, -0.22]) {
          g.fillRect(Math.round(cx + l * sx), Math.round(cy - h * 0.48), Math.max(1.5, Math.round(l * 0.04)), Math.round(h * 0.96));
        }
      } else if (tier === 2) {
        // Sub-adult turquoise flanks + golden fin transitions
        g.fillStyle = "#ffd13b";
        g.fillRect(Math.round(cx - l * 0.22), Math.round(cy - h * 0.46), Math.round(l * 0.38), Math.round(h * 0.16));
        g.fillStyle = "#3ae4ff";
        g.fillRect(Math.round(cx + l * 0.1), Math.round(cy - h * 0.5), Math.max(2, Math.round(l * 0.06)), Math.round(h));
      } else {
        // Adult Queen Angelfish scales & sapphire accents
        g.fillStyle = "#ffd13b";
        g.beginPath();
        g.ellipse(cx - l * 0.12, cy, l * 0.22, h * 0.32, 0, 0, Math.PI * 2);
        g.fill();
        g.fillStyle = "#1cb5b8";
        for (let sc = 0; sc < 6; sc++) {
          const sx = cx - l * 0.2 + (sc % 3) * l * 0.1;
          const sy = cy - h * 0.15 + Math.floor(sc / 3) * h * 0.3;
          g.fillRect(Math.round(sx), Math.round(sy), 2, 2);
        }
      }
      break;
    }
    case "hero_peter":
    case "hero_bramble": {
      const tier = lk.tier ?? 1;
      // Silver-blue body shading
      g.fillStyle = "#dcecf7";
      g.fillRect(Math.round(cx - l * 0.3), Math.round(cy - h * 0.12), Math.round(l * 0.65), Math.max(2, Math.round(h * 0.24)));
      if (tier >= 2) {
        // Dark opercular spot
        g.fillStyle = "#16253a";
        g.beginPath();
        g.arc(cx + l * 0.12, cy - h * 0.12, Math.max(2, l * 0.04), 0, Math.PI * 2);
        g.fill();
      }
      if (tier >= 3) {
        // Adult muscular keel line + golden finlet dots
        g.fillStyle = "#1a3854";
        g.fillRect(Math.round(cx - l * 0.32), Math.round(cy - 1), Math.round(l * 0.6), 2);
        g.fillStyle = "#f5af26";
        for (let d = 0; d < 4; d++) {
          g.fillRect(Math.round(cx + l * 0.02 - d * l * 0.08), Math.round(cy - h * 0.28), 2, 2);
        }
      }
      break;
    }
    case "hero_harry":
    case "hero_finn": {
      const tier = lk.tier ?? 1;
      // Dark vertical scale bars
      g.fillStyle = "#13423b";
      for (let i = 0; i < (tier >= 3 ? 6 : 4); i++) {
        const sx = cx + l * 0.14 - i * (l * 0.08);
        g.fillRect(Math.round(sx), Math.round(cy - h * 0.38), 2, Math.round(h * 0.76));
      }
      if (tier >= 3) {
        // Adult jade labyrinth scrolls across snout and cheeks!
        g.fillStyle = "#7afbe0";
        g.fillRect(Math.round(cx + l * 0.22), Math.round(cy - h * 0.15), Math.max(3, Math.round(l * 0.12)), 2);
        g.fillRect(Math.round(cx + l * 0.18), Math.round(cy + h * 0.02), Math.max(3, Math.round(l * 0.14)), 2);
        g.fillRect(Math.round(cx + l * 0.26), cy, 2, Math.max(3, Math.round(h * 0.12)));
      }
      break;
    }
    case "hero_goliath":
    case "hero_nori":
    case "intruder": {
      if (lk.variant === "hero_goliath") {
        const tier = lk.tier ?? 1;
        // Snowy white countershaded underbelly line
        g.fillStyle = "#ffffff";
        g.beginPath();
        g.moveTo(cx + l * 0.42, cy + h * 0.04);
        g.quadraticCurveTo(cx + l * 0.1, cy + h * 0.06, cx - l * 0.38, cy + h * 0.02);
        g.lineTo(cx - l * 0.38, cy + h * 0.4);
        g.lineTo(cx + l * 0.42, cy + h * 0.4);
        g.closePath();
        g.fill();
        // 5 Gill slits
        g.fillStyle = "#182432";
        for (let gi = 0; gi < 5; gi++) {
          const gx = Math.round(cx + l * (0.12 - gi * 0.038));
          g.fillRect(gx, Math.round(cy - h * 0.08), 1, Math.max(2, Math.round(h * 0.24)));
        }
        if (tier >= 3) {
          // Dark apex eye ring & scarred fin notch
          g.fillStyle = "#0a1018";
          g.fillRect(Math.round(cx + l * 0.22), Math.round(cy - h * 0.12), Math.max(3, Math.round(l * 0.06)), 2);
        }
      } else {
        g.fillStyle = lk.variant === "intruder" ? "#1e6e42" : "#78fff0";
        for (let i = 0; i < 6; i++) {
          const sx = cx - l * 0.22 + (i % 3) * l * 0.14;
          const sy = cy - h * 0.18 + Math.floor(i / 3) * h * 0.26;
          g.fillRect(Math.round(sx), Math.round(sy), 2, 2);
        }
      }
      break;
    }
    case "cleaner_wrasse": {
      g.fillStyle = "#0b1424";
      g.fillRect(Math.round(cx - l * 0.45), Math.round(cy - h * 0.1), Math.round(l * 0.9), Math.max(2, Math.round(h * 0.28)));
      g.fillStyle = "#79e6ff";
      g.fillRect(Math.round(cx - l * 0.4), Math.round(cy - h * 0.28), Math.round(l * 0.8), Math.max(1.5, Math.round(h * 0.18)));
      break;
    }
    case "lyretail_anthias": {
      g.fillStyle = "#ffb56b";
      g.beginPath();
      g.ellipse(cx + l * 0.1, cy + h * 0.1, l * 0.25, h * 0.22, 0, 0, Math.PI * 2);
      g.fill();
      break;
    }
    case "convict_tang": {
      g.fillStyle = "#141a24";
      for (let i = 0; i < 5; i++) {
        g.fillRect(Math.round(cx + l * 0.24 - i * l * 0.12), Math.round(cy - h * 0.5), Math.max(1, Math.round(l * 0.04)), Math.round(h));
      }
      break;
    }
    case "threadfin_butterfly": {
      // Eye bar + dark ocellus spot + chevron lines
      g.fillStyle = "#161b24";
      g.fillRect(Math.round(cx + l * 0.19), Math.round(cy - h * 0.5), Math.max(2, Math.round(l * 0.08)), Math.round(h));
      g.fillStyle = "#ffbe26";
      g.fillRect(Math.round(cx - l * 0.36), Math.round(cy - h * 0.5), Math.round(l * 0.2), Math.round(h));
      g.fillStyle = "#090d16";
      g.beginPath();
      g.arc(cx - l * 0.2, cy - h * 0.22, Math.max(1.5, l * 0.05), 0, Math.PI * 2);
      g.fill();
      break;
    }
    case "pyramid_butterfly": {
      g.fillStyle = "#f7f9fc";
      g.beginPath();
      g.moveTo(cx + l * 0.06, cy - h * 0.5);
      g.lineTo(cx - l * 0.16, cy - h * 0.5);
      g.lineTo(cx - l * 0.24, cy + h * 0.5);
      g.lineTo(cx + l * 0.12, cy + h * 0.5);
      g.closePath();
      g.fill();
      break;
    }
    case "bluestripe_snapper": {
      g.fillStyle = "#2994ff";
      for (let i = 0; i < 4; i++) {
        g.fillRect(Math.round(cx - l * 0.35), Math.round(cy - h * 0.28 + i * h * 0.16), Math.round(l * 0.72), 1.5);
      }
      break;
    }
    case "sergeant_major": {
      g.fillStyle = "#f7d42d";
      g.fillRect(Math.round(cx - l * 0.3), Math.round(cy - h * 0.48), Math.round(l * 0.6), Math.round(h * 0.28));
      g.fillStyle = "#1b2432";
      for (let i = 0; i < 5; i++) {
        g.fillRect(Math.round(cx + l * 0.18 - i * l * 0.11), Math.round(cy - h * 0.48), Math.max(1.5, Math.round(l * 0.045)), Math.round(h * 0.92));
      }
      break;
    }
    case "yellow_boxfish": {
      for (let i = 0; i < 6; i++) {
        const sx = cx + ((i % 3) - 1) * l * 0.17;
        const sy = cy + (Math.floor(i / 3) - 0.5) * h * 0.35;
        g.fillStyle = "#161b24";
        g.fillRect(Math.round(sx - 1.5), Math.round(sy - 1.5), 3, 3);
        g.fillStyle = "#ffffff";
        g.fillRect(Math.round(sx - 0.5), Math.round(sy - 0.5), 1.5, 1.5);
      }
      break;
    }
    case "spotfin_puffer": {
      g.fillStyle = "#334224";
      for (let i = 0; i < 7; i++) {
        const sx = cx - l * 0.2 + (i % 4) * l * 0.11;
        const sy = cy - h * 0.24 + Math.floor(i / 4) * h * 0.26;
        g.fillRect(Math.round(sx), Math.round(sy), 2, 2);
      }
      break;
    }
    case "powder_blue_tang": {
      g.fillStyle = "#131924";
      g.beginPath();
      g.ellipse(cx + l * 0.24, cy - h * 0.04, l * 0.13, h * 0.36, 0.2, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = "#ffffff";
      g.fillRect(Math.round(cx + l * 0.12), Math.round(cy + h * 0.14), Math.round(l * 0.22), Math.max(1.5, Math.round(h * 0.12)));
      g.fillStyle = "#f7cf2c";
      g.fillRect(Math.round(cx - l * 0.3), Math.round(cy - h * 0.5), Math.round(l * 0.55), Math.max(2, Math.round(h * 0.16)));
      break;
    }
    case "moorish_idol": {
      g.fillStyle = "#141822";
      g.fillRect(Math.round(cx + l * 0.06), Math.round(cy - h * 0.55), Math.max(3, Math.round(l * 0.14)), Math.round(h * 1.1));
      g.fillRect(Math.round(cx - l * 0.28), Math.round(cy - h * 0.55), Math.max(3, Math.round(l * 0.13)), Math.round(h * 1.1));
      g.fillStyle = "#f7c225";
      g.fillRect(Math.round(cx - l * 0.12), Math.round(cy - h * 0.45), Math.max(3, Math.round(l * 0.16)), Math.round(h * 0.9));
      g.fillStyle = "#f06e24";
      g.fillRect(Math.round(cx + l * 0.35), Math.round(cy - h * 0.06), Math.round(l * 0.12), Math.round(h * 0.16));
      break;
    }
    case "oriental_sweetlips": {
      g.fillStyle = "#141821";
      for (let i = 0; i < 4; i++) {
        g.fillRect(Math.round(cx - l * 0.42), Math.round(cy - h * 0.32 + i * h * 0.18), Math.round(l * 0.84), Math.max(1.5, Math.round(h * 0.08)));
      }
      break;
    }
    case "regal_angelfish": {
      for (let i = 0; i < 5; i++) {
        const bx = cx + l * 0.18 - i * l * 0.11;
        g.fillStyle = "#1b285c";
        g.fillRect(Math.round(bx - 0.5), Math.round(cy - h * 0.5), 3, Math.round(h));
        g.fillStyle = "#e8f6ff";
        g.fillRect(Math.round(bx), Math.round(cy - h * 0.5), 1.5, Math.round(h));
      }
      break;
    }
    case "lagoon_trigger": {
      g.fillStyle = "#19202b";
      g.fillRect(Math.round(cx - l * 0.18), Math.round(cy - h * 0.12), Math.round(l * 0.28), Math.round(h * 0.35));
      g.fillStyle = "#2f80ed";
      g.fillRect(Math.round(cx + l * 0.08), Math.round(cy + h * 0.05), Math.round(l * 0.25), 2);
      g.fillStyle = "#f2c94c";
      g.fillRect(Math.round(cx + l * 0.26), Math.round(cy + h * 0.08), Math.round(l * 0.18), 2);
      break;
    }
    case "clown_trigger": {
      // Marbled lime saddle + bold white belly polka dots + orange snout lips
      g.fillStyle = "#b8d943";
      g.beginPath();
      g.ellipse(cx - l * 0.02, cy - h * 0.24, l * 0.22, h * 0.2, 0, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = "#ffffff";
      for (let i = 0; i < 7; i++) {
        const px = cx - l * 0.2 + (i % 4) * l * 0.11;
        const py = cy + h * 0.1 + Math.floor(i / 4) * h * 0.18;
        g.beginPath();
        g.arc(px, py, Math.max(1.2, l * 0.036), 0, Math.PI * 2);
        g.fill();
      }
      g.fillStyle = "#ff8528";
      g.fillRect(Math.round(cx + l * 0.36), Math.round(cy + h * 0.02), Math.round(l * 0.12), Math.round(h * 0.14));
      break;
    }
    case "bicolor_parrotfish": {
      // Exact match to user's reference Parrotfish sprite: coral-orange head + rosy chin + bright mint highlight!
      g.fillStyle = "#ff8c57";
      g.beginPath();
      g.ellipse(cx + l * 0.25, cy - h * 0.04, l * 0.22, h * 0.44, -0.1, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = "#ff4d6d";
      g.beginPath();
      g.ellipse(cx + l * 0.22, cy + h * 0.34, l * 0.14, h * 0.18, 0, 0, Math.PI * 2);
      g.fill();
      break;
    }
    case "checkerboard_wrasse": {
      g.fillStyle = "#28735b";
      for (let gx = -2; gx <= 2; gx++) {
        for (let gy = -1; gy <= 1; gy++) {
          if ((gx + gy) % 2 === 0) {
            g.fillRect(Math.round(cx + gx * l * 0.09), Math.round(cy + gy * h * 0.2), 2, 2);
          }
        }
      }
      break;
    }
    case "lionfish": {
      g.fillStyle = "#fff7e8";
      for (let i = 0; i < 5; i++) {
        g.fillRect(Math.round(cx + l * 0.22 - i * l * 0.12), Math.round(cy - h * 0.5), Math.max(1.5, Math.round(l * 0.05)), Math.round(h));
      }
      break;
    }
    case "emperor_angelfish": {
      g.fillStyle = "#ffe047";
      for (let i = -3; i <= 3; i++) {
        g.fillRect(Math.round(cx - l * 0.36), Math.round(cy + i * h * 0.12), Math.round(l * 0.56), 1.3);
      }
      g.fillStyle = "#0e1529";
      g.fillRect(Math.round(cx + l * 0.18), Math.round(cy - h * 0.45), Math.round(l * 0.1), Math.round(h * 0.85));
      break;
    }
    case "sailfin_tang": {
      g.fillStyle = "#f2b844";
      for (let i = 0; i < 6; i++) {
        g.fillRect(Math.round(cx + l * 0.2 - i * l * 0.1), Math.round(cy - h * 0.5), 2, Math.round(h));
      }
      break;
    }
    case "longfin_batfish": {
      g.fillStyle = "#1e242b";
      g.fillRect(Math.round(cx + l * 0.16), Math.round(cy - h * 0.5), Math.max(2, Math.round(l * 0.09)), Math.round(h));
      g.fillRect(Math.round(cx - l * 0.14), Math.round(cy - h * 0.5), Math.max(3, Math.round(l * 0.12)), Math.round(h));
      break;
    }
    case "bluefin_trevally": {
      g.fillStyle = "#1d6ff2";
      g.fillRect(Math.round(cx - l * 0.35), Math.round(cy - h * 0.46), Math.round(l * 0.7), Math.round(h * 0.24));
      g.fillStyle = "#5ec4ff";
      for (let i = 0; i < 5; i++) {
        g.fillRect(Math.round(cx - l * 0.18 + i * l * 0.08), Math.round(cy - h * 0.1), 2, 2);
      }
      break;
    }
    case "peacock_grouper": {
      g.fillStyle = "#38d9ff";
      for (let i = 0; i < 11; i++) {
        const sx = cx - l * 0.28 + (i % 5) * l * 0.13;
        const sy = cy - h * 0.24 + Math.floor(i / 5) * h * 0.22;
        g.fillRect(Math.round(sx), Math.round(sy), 2, 2);
      }
      break;
    }
    case "great_barracuda":
    case "boss_rustfang": {
      g.fillStyle = lk.accent;
      for (let i = 0; i < 7; i++) {
        g.fillRect(Math.round(cx + l * 0.18 - i * l * 0.085), Math.round(cy - h * 0.42), Math.max(1.5, Math.round(l * 0.032)), Math.round(h * 0.48));
      }
      if (lk.variant === "boss_rustfang") {
        // Warlord crimson-orange battle scars
        g.fillStyle = "#ff7b2b";
        g.fillRect(Math.round(cx + l * 0.06), Math.round(cy - h * 0.14), Math.round(l * 0.14), 2);
        g.fillRect(Math.round(cx - l * 0.1), Math.round(cy - h * 0.04), Math.round(l * 0.16), 2);
      }
      break;
    }
    case "titan_trigger": {
      g.fillStyle = "#1c2119";
      g.fillRect(Math.round(cx + l * 0.22), Math.round(cy + h * 0.04), Math.round(l * 0.2), Math.round(h * 0.12));
      g.fillStyle = "#f0d367";
      for (let i = 0; i < 6; i++) {
        g.fillRect(Math.round(cx - l * 0.15 + (i % 3) * l * 0.11), Math.round(cy - h * 0.2 + Math.floor(i / 3) * h * 0.22), 2, 2);
      }
      break;
    }
    case "napoleon_wrasse": {
      g.fillStyle = "#f5d75f";
      for (let i = 0; i < 4; i++) {
        g.fillRect(Math.round(cx + l * 0.14), Math.round(cy - h * 0.22 + i * h * 0.12), Math.round(l * 0.16), 1.5);
      }
      g.fillStyle = "#12384a";
      for (let i = 0; i < 6; i++) {
        g.fillRect(Math.round(cx - l * 0.25 + i * l * 0.07), Math.round(cy - h * 0.35), 2, Math.round(h * 0.65));
      }
      break;
    }
    case "custom_clown": {
      for (const sx of [0.11, -0.14]) {
        g.fillStyle = "#090d16";
        g.fillRect(Math.round(cx + l * sx - 1), Math.round(cy - h * 0.54), Math.max(3, Math.round(l * 0.1)), Math.round(h * 1.08));
        g.fillStyle = "#ffffff";
        g.fillRect(Math.round(cx + l * sx), Math.round(cy - h * 0.54), Math.max(2, Math.round(l * 0.065)), Math.round(h * 1.08));
      }
      break;
    }
    case "custom_tiger": {
      g.fillStyle = mixHex(lk.fin, "#090d16", 0.55);
      for (let i = 0; i < 5; i++) {
        g.fillRect(Math.round(cx + l * 0.2 - i * l * 0.12), Math.round(cy - h * 0.52), Math.max(2, Math.round(l * 0.05)), Math.round(h * 0.78));
      }
      break;
    }
    case "custom_dots": {
      g.fillStyle = lk.accent;
      for (let i = 0; i < 8; i++) {
        const sx = cx - l * 0.24 + (i % 4) * l * 0.14;
        const sy = cy - h * 0.22 + Math.floor(i / 4) * h * 0.26;
        g.fillRect(Math.round(sx), Math.round(sy), 2, 2);
      }
      break;
    }
    case "custom_stripe": {
      g.fillStyle = lk.accent;
      g.fillRect(Math.round(cx - l * 0.38), Math.round(cy - 1), Math.round(l * 0.72), Math.max(2, Math.round(h * 0.14)));
      g.fillStyle = "#ffffff";
      g.fillRect(Math.round(cx - l * 0.34), Math.round(cy - 1), Math.round(l * 0.64), 1);
      break;
    }
    case "custom_solid":
    default:
      break;
  }
}

function buildSharkSprite(
  gw: number,
  gh: number,
  cx: number,
  cy: number,
  l: number,
  h: number,
  lk: FishLook,
  phase: number,
  mouthOpen: boolean,
  hurtMode: HurtVisualMode
): HTMLCanvasElement {
  const sw = Math.sin(phase) * (h * 0.28);
  const isWhale = lk.shape === FishShape.WhaleShark;
  const isTiger = lk.shape === FishShape.TigerShark;

  const canvas = createOutlinedPixelSprite(gw, gh, (g) => {
    // Heterocercal Shark Tail (tall upper lobe + lower lobe)
    g.fillStyle = lk.fin;
    g.beginPath();
    g.moveTo(cx - l * 0.34, cy - h * 0.1);
    g.quadraticCurveTo(cx - l * 0.45, cy - h * 0.5, cx - l * 0.56, cy - h * 0.72 + sw);
    g.lineTo(cx - l * 0.44, cy + sw * 0.5);
    g.lineTo(cx - l * 0.52, cy + h * 0.42 + sw * 0.8);
    g.lineTo(cx - l * 0.34, cy + h * 0.12);
    g.closePath();
    g.fill();

    // Tall Dorsal Fin
    g.fillStyle = lk.fin;
    g.beginPath();
    g.moveTo(cx + l * 0.1, cy - h * 0.32);
    g.quadraticCurveTo(cx - l * 0.02, cy - h * 0.96, cx - l * 0.14, cy - h * 0.88);
    g.lineTo(cx - l * 0.08, cy - h * 0.32);
    g.closePath();
    g.fill();

    if (lk.variant === "blacktip_shark" || lk.variant === "whitetip_shark" || lk.variant === "grey_shark") {
      g.fillStyle = lk.accent;
      g.beginPath();
      g.arc(cx - l * 0.08, cy - h * 0.82, Math.max(2, h * 0.14), 0, Math.PI * 2);
      g.fill();
    }

    // Streamlined Shark Body
    g.save();
    g.beginPath();
    g.moveTo(cx + l * 0.48, cy + h * 0.04);
    g.quadraticCurveTo(cx + l * 0.24, cy - h * 0.46, cx - l * 0.12, cy - h * 0.38);
    g.quadraticCurveTo(cx - l * 0.34, cy - h * 0.22, cx - l * 0.38, cy);
    g.quadraticCurveTo(cx - l * 0.32, cy + h * 0.24, cx - l * 0.08, cy + h * 0.38);
    g.quadraticCurveTo(cx + l * 0.24, cy + h * 0.44, cx + l * 0.48, cy + h * 0.04);
    g.closePath();
    g.fillStyle = lk.body;
    g.fill();
    g.clip();

    // Belly countershading
    g.fillStyle = lk.belly;
    g.fillRect(cx - l * 0.45, cy + h * 0.08, l * 0.95, h * 0.42);

    // Sunlit top dorsal ridge highlight
    g.fillStyle = mixHex(lk.body, "#ffffff", 0.35);
    g.fillRect(cx - l * 0.25, cy - h * 0.42, l * 0.56, Math.max(2, Math.round(h * 0.14)));

    if (isTiger) {
      g.fillStyle = lk.accent;
      for (let i = 0; i < 8; i++) {
        g.fillRect(Math.round(cx + l * 0.22 - i * l * 0.075), Math.round(cy - h * 0.45), Math.max(2, Math.round(l * 0.032)), Math.round(h * 0.56));
      }
    }
    if (isWhale) {
      g.fillStyle = "#eef8ff";
      for (let x = -0.3; x <= 0.24; x += 0.08) {
        g.fillRect(Math.round(cx + x * l), Math.round(cy - h * 0.32), 1.5, Math.round(h * 0.36));
        g.fillRect(Math.round(cx + (x + 0.035) * l), Math.round(cy - h * 0.22), 2, 2);
      }
    }
    g.restore();

    // Gill slits
    g.fillStyle = "#090d16";
    for (let k = 0; k < 4; k++) {
      g.fillRect(Math.round(cx + l * 0.16 - k * 3), Math.round(cy - h * 0.1), 1, Math.max(3, Math.round(h * 0.24)));
    }

    // Jaw & Teeth
    if (mouthOpen && !isWhale) {
      g.fillStyle = "#61101d";
      g.beginPath();
      g.moveTo(cx + l * 0.44, cy + h * 0.08);
      g.lineTo(cx + l * 0.28, cy + h * 0.18);
      g.lineTo(cx + l * 0.42, cy + h * 0.28);
      g.closePath();
      g.fill();
      g.fillStyle = "#ffffff";
      for (let t = 0; t < 3; t++) {
        g.fillRect(Math.round(cx + l * 0.31 + t * 2), Math.round(cy + h * 0.12), 1, 2);
      }
    }
  });

  // Outlined Pectoral Fin
  addOutlineLayer(canvas, gw, gh, (g) => {
    const flap = Math.sin(phase) * 0.14;
    g.save();
    g.translate(cx + l * 0.08, cy + h * 0.16);
    g.rotate(0.28 + flap);
    g.fillStyle = lk.fin;
    g.beginPath();
    g.moveTo(0, 0);
    g.lineTo(-l * 0.16, h * 0.42);
    g.lineTo(-l * 0.05, h * 0.45);
    g.lineTo(l * 0.08, h * 0.08);
    g.closePath();
    g.fill();
    g.restore();
  });

  const gf = canvas.getContext("2d");
  if (gf) {
    gf.imageSmoothingEnabled = false;
    drawPixelEyeOnSprite(gf, cx + l * 0.34, cy - h * 0.1, Math.max(1.8, h * 0.12), "#d6a438", !isWhale, hurtMode);
  }
  if (hurtMode === "flash") applyFlashTint(canvas);
  return canvas;
}

function buildRaySprite(
  gw: number,
  gh: number,
  cx: number,
  cy: number,
  l: number,
  h: number,
  lk: FishLook,
  phase: number,
  hurtMode: HurtVisualMode
): HTMLCanvasElement {
  const flap = Math.sin(phase) * (h * 0.2);
  const farFlap = Math.sin(phase + 0.5) * (h * 0.14);
  const isManta = lk.shape === FishShape.MantaRay;

  const canvas = createOutlinedPixelSprite(gw, gh, (g) => {
    // 1. Far (background) wing in 3/4 perspective (behind the dorsal spine)
    g.fillStyle = mixHex(lk.body, "#090f18", 0.36);
    g.beginPath();
    g.moveTo(cx + l * 0.24, cy - h * 0.08);
    g.quadraticCurveTo(
      cx + l * 0.08,
      cy - h * 0.48 - farFlap,
      cx - l * 0.08,
      cy - h * 0.56 - farFlap * 1.15
    );
    g.quadraticCurveTo(
      cx - l * 0.16,
      cy - h * 0.28 - farFlap * 0.4,
      cx - l * 0.26,
      cy - h * 0.04
    );
    g.closePath();
    g.fill();

    // Subtle sunlit rim on far wing leading edge
    g.strokeStyle = mixHex(lk.body, "#a8cde6", 0.22);
    g.lineWidth = 1.2;
    g.beginPath();
    g.moveTo(cx + l * 0.22, cy - h * 0.1);
    g.quadraticCurveTo(
      cx + l * 0.07,
      cy - h * 0.46 - farFlap,
      cx - l * 0.07,
      cy - h * 0.54 - farFlap * 1.15
    );
    g.stroke();

    // 2. Whip tail undulating behind
    g.strokeStyle = lk.fin;
    g.lineWidth = Math.max(1.6, l * 0.032);
    g.beginPath();
    g.moveTo(cx - l * 0.25, cy + h * 0.02);
    g.quadraticCurveTo(cx - l * 0.54, cy + h * 0.08 + flap * 0.25, cx - l * 0.82, cy + h * 0.03 + flap * 0.45);
    g.stroke();

    // Small dorsal finlet at tail base
    g.fillStyle = lk.fin;
    g.beginPath();
    g.moveTo(cx - l * 0.22, cy - h * 0.03);
    g.lineTo(cx - l * 0.28, cy - h * 0.12);
    g.lineTo(cx - l * 0.31, cy - h * 0.01);
    g.closePath();
    g.fill();

    // 3. Streamlined central body & pale belly in 3/4 side view
    g.save();
    g.beginPath();
    g.moveTo(cx + l * 0.39, cy + h * 0.02);
    g.quadraticCurveTo(cx + l * 0.2, cy - h * 0.16, cx - l * 0.06, cy - h * 0.12);
    g.quadraticCurveTo(cx - l * 0.22, cy - h * 0.07, cx - l * 0.3, cy + h * 0.02);
    g.quadraticCurveTo(cx - l * 0.16, cy + h * 0.15, cx + l * 0.08, cy + h * 0.16);
    g.quadraticCurveTo(cx + l * 0.28, cy + h * 0.16, cx + l * 0.39, cy + h * 0.02);
    g.closePath();
    g.fillStyle = lk.body;
    g.fill();
    g.clip();

    // Pale belly underside wrapping smoothly along the lower body
    g.fillStyle = lk.belly;
    g.beginPath();
    g.moveTo(cx + l * 0.4, cy + h * 0.03);
    g.quadraticCurveTo(cx + l * 0.15, cy + h * 0.03, cx - l * 0.3, cy + h * 0.02);
    g.lineTo(cx - l * 0.3, cy + h * 0.22);
    g.lineTo(cx + l * 0.42, cy + h * 0.22);
    g.closePath();
    g.fill();

    // Cool aqua belly shading strip
    g.fillStyle = mixHex(lk.belly, "#6d9bbd", 0.35);
    g.fillRect(Math.round(cx - l * 0.26), Math.round(cy + h * 0.11), Math.round(l * 0.6), Math.max(1, Math.round(h * 0.06)));

    // 5 crisp pixel gill slits underneath throat
    g.fillStyle = mixHex(lk.fin, "#08121f", 0.48);
    for (let gi = 0; gi < 5; gi++) {
      const gx = Math.round(cx + l * (0.19 - gi * 0.038));
      const gy = Math.round(cy + h * 0.055);
      g.fillRect(gx, gy, 1, Math.max(2, Math.round(h * 0.065)));
    }
    g.restore();

    // 4. Cephalic lobes (Manta) or duckbill snout (Eagle Ray)
    if (isManta) {
      // Far horn
      g.fillStyle = mixHex(lk.fin, "#08121f", 0.25);
      g.beginPath();
      g.moveTo(cx + l * 0.34, cy - h * 0.02);
      g.quadraticCurveTo(cx + l * 0.47, cy - h * 0.08, cx + l * 0.5, cy + h * 0.02);
      g.lineTo(cx + l * 0.37, cy + h * 0.04);
      g.closePath();
      g.fill();

      // Near cephalic lobe with pale inner curl
      g.fillStyle = lk.fin;
      g.beginPath();
      g.moveTo(cx + l * 0.32, cy + h * 0.04);
      g.quadraticCurveTo(cx + l * 0.46, cy + h * 0.11, cx + l * 0.49, cy + h * 0.04);
      g.lineTo(cx + l * 0.36, cy + h * 0.11);
      g.closePath();
      g.fill();
      g.fillStyle = lk.belly;
      g.fillRect(Math.round(cx + l * 0.38), Math.round(cy + h * 0.06), Math.max(2, Math.round(l * 0.07)), Math.max(1, Math.round(h * 0.03)));
    } else {
      g.fillStyle = lk.fin;
      g.beginPath();
      g.ellipse(cx + l * 0.4, cy + h * 0.02, Math.max(3, l * 0.08), Math.max(2, h * 0.07), 0, 0, Math.PI * 2);
      g.fill();
    }

    // 5. Near (foreground) sweeping wing in 3/4 perspective
    g.save();
    g.beginPath();
    g.moveTo(cx + l * 0.22, cy + h * 0.01);
    g.quadraticCurveTo(
      cx + l * 0.06,
      cy + h * 0.38 + flap * 0.85,
      cx - l * 0.12,
      cy + h * 0.48 + flap * 1.15
    );
    g.quadraticCurveTo(
      cx - l * 0.16,
      cy + h * 0.24 + flap * 0.45,
      cx - l * 0.24,
      cy + h * 0.04
    );
    g.closePath();
    g.fillStyle = lk.body;
    g.fill();
    g.clip();

    // Upper shoulder sunlit sheen
    g.fillStyle = mixHex(lk.body, "#ffffff", 0.2);
    g.beginPath();
    g.ellipse(cx + l * 0.06, cy + h * 0.08 + flap * 0.25, l * 0.16, h * 0.14, 0.3, 0, Math.PI * 2);
    g.fill();

    // Pale underside fold & white wingtip
    g.fillStyle = lk.belly;
    g.beginPath();
    g.moveTo(cx - l * 0.02, cy + h * 0.42 + flap);
    g.quadraticCurveTo(cx - l * 0.12, cy + h * 0.5 + flap * 1.15, cx - l * 0.18, cy + h * 0.34 + flap * 0.8);
    g.quadraticCurveTo(cx - l * 0.12, cy + h * 0.37 + flap * 0.85, cx - l * 0.02, cy + h * 0.42 + flap);
    g.closePath();
    g.fill();

    if (isManta) {
      // Iconic Reef Manta pale shoulder chevron
      g.fillStyle = lk.accent;
      g.beginPath();
      g.moveTo(cx + l * 0.21, cy - h * 0.02);
      g.lineTo(cx + l * 0.05, cy + h * 0.18 + flap * 0.35);
      g.lineTo(cx - l * 0.03, cy + h * 0.12 + flap * 0.22);
      g.lineTo(cx + l * 0.12, cy - h * 0.04);
      g.closePath();
      g.fill();
    } else {
      // Eagle ray white spots across near wing & back
      g.fillStyle = "#ffffff";
      for (let i = 0; i < 8; i++) {
        const dx = cx - l * 0.15 + (i % 4) * (l * 0.08);
        const dy = cy + h * 0.05 + Math.floor(i / 4) * (h * 0.16) + flap * 0.35;
        g.fillRect(Math.round(dx), Math.round(dy), 2, 2);
      }
    }
    g.restore();

    // Extra back spots for Eagle Ray
    if (!isManta) {
      g.fillStyle = "#ffffff";
      for (let i = 0; i < 4; i++) {
        g.fillRect(Math.round(cx - l * 0.12 + i * (l * 0.07)), Math.round(cy - h * 0.07), 2, 2);
      }
    }
  });

  const gf = canvas.getContext("2d");
  if (gf) {
    gf.imageSmoothingEnabled = false;
    drawPixelEyeOnSprite(gf, cx + l * 0.29, cy - h * 0.03, Math.max(1.8, l * 0.042), "#ffffff", false, hurtMode);
  }
  if (hurtMode === "flash") applyFlashTint(canvas);
  return canvas;
}

function buildTurtleSprite(
  gw: number,
  gh: number,
  cx: number,
  cy: number,
  l: number,
  h: number,
  lk: FishLook,
  phase: number,
  hurtMode: HurtVisualMode
): HTMLCanvasElement {
  const stroke = Math.sin(phase * 1.2) * 0.35;

  const canvas = createOutlinedPixelSprite(gw, gh, (g) => {
    // Rear flipper
    g.fillStyle = lk.fin;
    g.beginPath();
    g.ellipse(cx - l * 0.34, cy + h * 0.2, l * 0.11, h * 0.1, -0.4, 0, Math.PI * 2);
    g.fill();

    // Head & neck
    g.fillStyle = lk.fin;
    g.beginPath();
    g.ellipse(cx + l * 0.36, cy - h * 0.04, l * 0.13, h * 0.16, -0.1, 0, Math.PI * 2);
    g.fill();

    // Plastron (cream belly)
    g.fillStyle = lk.belly;
    g.beginPath();
    g.ellipse(cx - l * 0.02, cy + h * 0.14, l * 0.28, h * 0.14, 0, 0, Math.PI * 2);
    g.fill();

    // Domed carapace shell
    g.save();
    g.beginPath();
    g.ellipse(cx - l * 0.04, cy - h * 0.08, l * 0.34, h * 0.36, -0.05, Math.PI, 0);
    g.lineTo(cx + l * 0.28, cy + h * 0.08);
    g.lineTo(cx - l * 0.36, cy + h * 0.08);
    g.closePath();
    g.fillStyle = lk.body;
    g.fill();
    g.clip();

    // Shell sunlit highlight + scute pattern
    g.fillStyle = mixHex(lk.body, "#ffffff", 0.32);
    g.fillRect(cx - l * 0.26, cy - h * 0.44, l * 0.48, Math.max(2, Math.round(h * 0.16)));
    g.fillStyle = lk.accent;
    for (let c = -1; c <= 1; c++) {
      g.fillRect(Math.round(cx - l * 0.04 + c * l * 0.16 - 2), Math.round(cy - h * 0.24), 4, 4);
    }
    g.restore();
  });

  // Outlined front paddle flipper
  addOutlineLayer(canvas, gw, gh, (g) => {
    g.save();
    g.translate(cx + l * 0.1, cy + h * 0.12);
    g.rotate(0.25 + stroke);
    g.fillStyle = lk.fin;
    g.beginPath();
    g.moveTo(0, 0);
    g.quadraticCurveTo(l * 0.08, h * 0.25, -l * 0.08, h * 0.45);
    g.quadraticCurveTo(-l * 0.14, h * 0.22, -l * 0.05, 0);
    g.closePath();
    g.fill();
    g.restore();
  });

  const gf = canvas.getContext("2d");
  if (gf) {
    gf.imageSmoothingEnabled = false;
    drawPixelEyeOnSprite(gf, cx + l * 0.39, cy - h * 0.08, Math.max(1.8, l * 0.045), "#7ac238", false, hurtMode);
  }
  if (hurtMode === "flash") applyFlashTint(canvas);
  return canvas;
}

function buildEelSprite(
  gw: number,
  gh: number,
  cx: number,
  cy: number,
  l: number,
  h: number,
  lk: FishLook,
  phase: number,
  mouthOpen: boolean,
  hurtMode: HurtVisualMode
): HTMLCanvasElement {
  const segs = 14;
  const headWave = Math.sin(phase * 1.4 + segs * 0.45) * (h * 0.28);

  const canvas = createOutlinedPixelSprite(gw, gh, (g) => {
    // Flowing sinuous dorsal fin
    g.fillStyle = lk.fin;
    g.beginPath();
    for (let s = 0; s <= segs; s++) {
      const frac = s / segs;
      const x = cx - l * 0.45 + frac * (l * 0.85);
      const y = cy + Math.sin(phase * 1.4 + s * 0.45) * (h * 0.28);
      const thick = h * (0.25 + frac * 0.22);
      if (s === 0) g.moveTo(x, y - thick * 1.45);
      else g.lineTo(x, y - thick * 1.45);
    }
    for (let s = segs; s >= 0; s--) {
      const frac = s / segs;
      const x = cx - l * 0.45 + frac * (l * 0.85);
      const y = cy + Math.sin(phase * 1.4 + s * 0.45) * (h * 0.28);
      g.lineTo(x, y);
    }
    g.closePath();
    g.fill();

    // Sinuous body
    for (let s = 0; s <= segs; s++) {
      const frac = s / segs;
      const x = cx - l * 0.45 + frac * (l * 0.86);
      const y = cy + Math.sin(phase * 1.4 + s * 0.45) * (h * 0.28);
      const thick = Math.max(2.2, h * (0.24 + frac * 0.26));
      g.fillStyle = lk.body;
      g.beginPath();
      g.arc(x, y, thick, 0, Math.PI * 2);
      g.fill();
      if (s % 2 === 0) {
        g.fillStyle = lk.shape === FishShape.MorayEel ? lk.accent : mixHex(lk.body, "#ffffff", 0.28);
        g.fillRect(Math.round(x - 1), Math.round(y - thick * 0.45), 2, 2);
      }
    }

    // Head & gaping jaws
    const hx = cx + l * 0.42;
    const hy = cy + headWave;
    g.fillStyle = lk.body;
    g.beginPath();
    g.ellipse(hx, hy, l * 0.1, h * 0.45, 0, 0, Math.PI * 2);
    g.fill();

    if (mouthOpen) {
      g.fillStyle = "#6b1420";
      g.fillRect(Math.round(hx), Math.round(hy - h * 0.08), Math.max(3, Math.round(l * 0.09)), Math.max(3, Math.round(h * 0.28)));
      g.fillStyle = "#ffffff";
      g.fillRect(Math.round(hx + 2), Math.round(hy - h * 0.08), 1, 2);
      g.fillRect(Math.round(hx + 2), Math.round(hy + h * 0.12), 1, 2);
    }
  });

  const gf = canvas.getContext("2d");
  if (gf) {
    gf.imageSmoothingEnabled = false;
    drawPixelEyeOnSprite(gf, cx + l * 0.43, cy + headWave - h * 0.16, Math.max(1.8, l * 0.045), "#f7dc48", true, hurtMode);
  }
  if (hurtMode === "flash") applyFlashTint(canvas);
  return canvas;
}

function applyFlashTint(canvas: HTMLCanvasElement): void {
  const g = canvas.getContext("2d", { willReadFrequently: true });
  if (!g) return;
  const img = g.getImageData(0, 0, canvas.width, canvas.height);
  const d = img.data;
  for (let i = 0; i < d.length; i += 4) {
    if (d[i + 3] === 255) {
      // Keep dark outline intact, brighten interior pixels
      if (d[i] > 20 || d[i + 1] > 20 || d[i + 2] > 26) {
        d[i] = Math.min(255, Math.round(d[i] * 0.35 + 165));
        d[i + 1] = Math.min(255, Math.round(d[i + 1] * 0.35 + 165));
        d[i + 2] = Math.min(255, Math.round(d[i + 2] * 0.35 + 165));
      }
    }
  }
  g.putImageData(img, 0, 0);
}

let spriteTintCanvas: HTMLCanvasElement | null = null;
let spriteTintCtx: CanvasRenderingContext2D | null = null;

function drawTrimmedFishSprite(
  ctx: CanvasRenderingContext2D,
  spr: CleanSprite,
  pos: { x: number; y: number },
  dir: number,
  tilt: number,
  drawLen: number,
  alpha: number,
  tint: string | null,
  turnScale: number,
  hasTurnPose: boolean,
  bobY: number,
  rotateRad = 0
): void {
  const isRotatedQuarter = Math.abs(Math.abs(rotateRad) - Math.PI / 2) < 0.05;
  let drawW: number;
  let drawH: number;
  if (isRotatedQuarter) {
    drawH = Math.max(14, drawLen * 0.76);
    drawW = Math.max(14, drawH * (spr.w / Math.max(1, spr.h)));
  } else {
    drawW = Math.max(14, drawLen * 1.08);
    drawH = Math.max(10, drawW * (spr.h / Math.max(1, spr.w)));
  }

  ctx.save();
  ctx.imageSmoothingEnabled = false;
  ctx.translate(Math.round(pos.x), Math.round(pos.y + bobY));
  const absTurn = Math.abs(turnScale);
  const squish = hasTurnPose ? Math.max(0.84, absTurn) : Math.max(0.28, absTurn);
  const flip = (dir >= 0 ? 1 : -1) * squish;
  ctx.scale(flip, 1);
  const clampedTilt = Math.max(-0.24, Math.min(0.24, tilt));
  ctx.rotate(clampedTilt + rotateRad);
  ctx.globalAlpha = Math.max(0, Math.min(1, alpha));

  if (tint) {
    if (!spriteTintCanvas) {
      spriteTintCanvas = document.createElement("canvas");
      spriteTintCtx = spriteTintCanvas.getContext("2d");
    }
    if (spriteTintCanvas && spriteTintCtx) {
      if (spriteTintCanvas.width !== spr.w || spriteTintCanvas.height !== spr.h) {
        spriteTintCanvas.width = spr.w;
        spriteTintCanvas.height = spr.h;
      }
      const tg = spriteTintCtx;
      tg.imageSmoothingEnabled = false;
      tg.globalCompositeOperation = "source-over";
      tg.clearRect(0, 0, spr.w, spr.h);
      tg.drawImage(spr.canvas, 0, 0);
      tg.globalCompositeOperation = "source-atop";
      tg.globalAlpha = tint === "#08121f" ? 0.85 : 0.42;
      tg.fillStyle = tint;
      tg.fillRect(0, 0, spr.w, spr.h);
      tg.globalAlpha = 1;
      tg.globalCompositeOperation = "source-over";
      ctx.drawImage(spriteTintCanvas, -drawW / 2, -drawH / 2, drawW, drawH);
      ctx.restore();
      return;
    }
  }

  ctx.drawImage(spr.canvas, -drawW / 2, -drawH / 2, drawW, drawH);
  ctx.restore();
}

function pickCustomFishSprite(
  lk: FishLook,
  animFrame: number,
  mouthOpen: boolean,
  turnScale: number,
  hurtMode: HurtVisualMode
): { spr: CleanSprite; hasTurnPose: boolean; rotateRad: number } | null {
  const isTurning = Math.abs(turnScale) < 0.56;
  const swimIdx = Math.floor(animFrame / 2) & 3;

  if (lk.variant === "cleaner_wrasse" && hurtMode !== "skeleton" && hurtMode !== "flash") {
    let file = WRASSE_SWIM_FILES[swimIdx];
    let hasTurnPose = false;
    if (mouthOpen) {
      file = WRASSE_BITE_FILE;
    } else if (isTurning) {
      const tIdx = Math.min(
        WRASSE_TURN_FILES.length - 1,
        Math.floor((1 - Math.abs(turnScale) / 0.56) * WRASSE_TURN_FILES.length)
      );
      file = WRASSE_TURN_FILES[tIdx];
      hasTurnPose = true;
    }
    const spr = getCleanSprite(file);
    return spr ? { spr, hasTurnPose, rotateRad: 0 } : null;
  }

  if (lk.variant === "blacktip_shark") {
    let file = SHARK_SWIM_FILES[swimIdx];
    let hasTurnPose = false;
    if (hurtMode === "skeleton") {
      file = SHARK_SKELETON_FILE;
    } else if (hurtMode === "flash") {
      file = SHARK_FLASH_FILE;
    } else if (isTurning) {
      const tIdx = Math.min(
        SHARK_TURN_FILES.length - 1,
        Math.floor((1 - Math.abs(turnScale) / 0.56) * SHARK_TURN_FILES.length)
      );
      file = SHARK_TURN_FILES[tIdx];
      hasTurnPose = true;
    }
    const spr = getCleanSprite(file);
    return spr ? { spr, hasTurnPose, rotateRad: 0 } : null;
  }

  if (lk.variant === "bicolor_parrotfish" && hurtMode !== "skeleton" && hurtMode !== "flash") {
    let file = PARROT_SWIM_FILES[swimIdx];
    if (hurtMode === "hurt") {
      file = PARROT_HURT_FILE;
    } else if (mouthOpen) {
      file = PARROT_BITE_FILE;
    }
    const spr = getCleanSprite(file);
    return spr ? { spr, hasTurnPose: false, rotateRad: 0 } : null;
  }

  return null;
}

function drawPixelHat(
  ctx: CanvasRenderingContext2D,
  pos: { x: number; y: number },
  dir: number,
  tilt: number,
  lk: FishLook,
  alpha: number,
  phase: number,
  turnScale: number,
  hat: number
): void {
  if (hat <= 0) return;
  const l = lk.len;
  const h = lk.len * lk.aspect;
  const u = Math.max(2, Math.round(l * 0.04));

  ctx.save();
  ctx.imageSmoothingEnabled = false;
  ctx.translate(Math.round(pos.x), Math.round(pos.y));
  const flip = (dir >= 0 ? 1 : -1) * Math.max(0.22, Math.abs(turnScale));
  ctx.scale(flip, 1);
  ctx.rotate(tilt);
  ctx.globalAlpha = Math.max(0, Math.min(1, alpha));

  if (hat === 1) {
    // Coral Crown
    const bx = Math.round(l * 0.04);
    const by = Math.round(-h * 0.44);
    const cw = Math.max(12, Math.round(l * 0.28));
    const ch = Math.max(8, Math.round(h * 0.34));
    ctx.fillStyle = "#090d16";
    ctx.fillRect(bx - 1, by - ch - 1, cw + 2, ch + 3);
    ctx.fillStyle = "#ffd638";
    ctx.fillRect(bx, by - Math.round(ch * 0.4), cw, Math.round(ch * 0.45));
    ctx.fillRect(bx, by - ch, Math.max(3, Math.round(cw * 0.25)), ch);
    ctx.fillRect(bx + Math.round(cw * 0.37), by - Math.round(ch * 1.15), Math.max(3, Math.round(cw * 0.26)), Math.round(ch * 1.15));
    ctx.fillRect(bx + cw - Math.max(3, Math.round(cw * 0.25)), by - ch, Math.max(3, Math.round(cw * 0.25)), ch);
    ctx.fillStyle = "#ff466e";
    ctx.fillRect(bx + Math.round(cw * 0.42), by - Math.round(ch * 0.42), Math.max(2, Math.round(cw * 0.18)), Math.max(2, Math.round(ch * 0.24)));
  } else if (hat === 2) {
    // Cool Shades
    const ex = Math.round(l * 0.23);
    const ey = Math.round(-h * 0.11);
    const r = Math.max(4, Math.round(Math.min(h * 0.18, l * 0.1)));
    ctx.fillStyle = "#0b0e16";
    ctx.fillRect(Math.round(l * 0.02), ey - Math.round(r * 0.45), Math.round(l * 0.22), Math.max(2, Math.round(r * 0.45)));
    ctx.fillRect(ex - r - 1, ey - r - 1, r * 2 + 2, r * 2 + 2);
    ctx.fillStyle = "#28beff";
    ctx.fillRect(ex - r + 1, ey - r + 1, r * 2 - 2, r * 2 - 2);
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(ex - r + 2, ey - r + 2, Math.max(2, Math.round(r * 0.55)), Math.max(1, Math.round(r * 0.35)));
  } else if (hat === 3) {
    // Pirate Bandana
    const bx = Math.round(-l * 0.04);
    const by = Math.round(-h * 0.4);
    const bw = Math.max(14, Math.round(l * 0.36));
    const bh = Math.max(7, Math.round(h * 0.26));
    ctx.fillStyle = "#090d16";
    ctx.fillRect(bx - 1, by - bh - 1, bw + 2, bh + 3);
    ctx.fillStyle = "#c82332";
    ctx.fillRect(bx, by - bh, bw, bh);
    ctx.fillStyle = "#82121e";
    ctx.fillRect(bx, by - Math.max(2, Math.round(bh * 0.35)), bw, Math.max(2, Math.round(bh * 0.35)));
    const tailY = by - Math.round(bh * 0.5) + Math.round(Math.sin(phase * 0.8) * 2);
    ctx.fillStyle = "#c82332";
    ctx.fillRect(bx - u * 3, tailY, u * 3, Math.max(2, Math.round(u * 0.9)));
  } else if (hat === 4) {
    // Glowing Halo
    const hx = Math.round(l * 0.14);
    const hy = Math.round(-h * 0.72 + Math.sin(phase * 0.9) * 2);
    const rx = Math.max(8, Math.round(l * 0.18));
    const ry = Math.max(3, Math.round(h * 0.12));
    ctx.fillStyle = "rgba(255, 240, 120, 0.3)";
    ctx.fillRect(hx - rx - 2, hy - ry - 2, rx * 2 + 4, ry * 2 + 4);
    ctx.strokeStyle = "#090d16";
    ctx.lineWidth = Math.max(3, u * 1.4);
    ctx.beginPath();
    ctx.ellipse(hx, hy, rx, ry, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = "#ffe650";
    ctx.lineWidth = Math.max(2, u * 0.9);
    ctx.beginPath();
    ctx.ellipse(hx, hy, rx, ry, 0, 0, Math.PI * 2);
    ctx.stroke();
  } else if (hat === 5) {
    // Party Horn
    const px = Math.round(l * 0.1);
    const py = Math.round(-h * 0.44);
    const pw = Math.max(9, Math.round(l * 0.18));
    const ph = Math.max(12, Math.round(h * 0.45));
    ctx.fillStyle = "#090d16";
    ctx.fillRect(px - 1, py - ph - 2, pw + 2, ph + 3);
    ctx.fillStyle = "#ff4e9b";
    ctx.fillRect(px, py - ph, pw, ph);
    ctx.fillStyle = "#ffe652";
    ctx.fillRect(px + 1, py - Math.round(ph * 0.65), pw - 2, Math.max(2, Math.round(ph * 0.2)));
    ctx.fillStyle = "#3ce6ff";
    ctx.fillRect(px + Math.round(pw * 0.2), py - ph - u * 2, Math.max(4, Math.round(pw * 0.6)), Math.max(4, u * 2));
  }

  ctx.restore();
}

export function drawFish(
  ctx: CanvasRenderingContext2D,
  pos: { x: number; y: number },
  dir: number,
  tilt: number,
  phase: number,
  mouth: number,
  lk: FishLook,
  alpha = 1,
  tint: string | null = null,
  turnScale = 1,
  hurtMode: HurtVisualMode = "none",
  hat = 0,
  state?: string
): void {
  if (vecWanted()) {
    const open = mouth > 0.15;
    let name: string;
    if (lk.hero) {
      let st = state ?? (open ? "eat" : "swim");
      if (st === "swim") st = "swim" + swimFrame(phase);
      name = `h:${lk.hero}:${heroStage(lk.tier ?? 1)}:${st}`;
    } else {
      let v = lk.variant;
      if (v === "intruder_boss") v = lk.body === "#9ee628" ? "intruder_charge" : "intruder";
      name = `f:${v}:${open ? "eat" : "swim" + swimFrame(phase)}`;
    }
    if (hasFrame(name)) {
      const bobY = Math.sin(phase * 1.4) * Math.min(2.2, lk.len * 0.025);
      const clampedTilt = Math.max(-0.3, Math.min(0.3, tilt));
      const sq = 0.6 + 0.4 * Math.min(1, Math.abs(turnScale));
      const vtint = hurtMode === "flash" ? "#ffffff" : tint;
      if (drawVec(ctx, name, pos.x, pos.y + bobY, lk.len * 1.12, dir, clampedTilt, alpha, vtint, sq, 1)) {
        if (hat > 0) drawPixelHat(ctx, pos, dir, tilt, lk, alpha, phase, turnScale, hat);
        return;
      }
    }
  }
  // Quantize swim animation to 8 crisp 16-bit frames
  const normPhase = ((phase % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
  const animFrame = Math.floor((normPhase / (Math.PI * 2)) * 8) & 7;
  const mouthOpen = mouth > 0.15;

  const custom = pickCustomFishSprite(lk, animFrame, mouthOpen, turnScale, hurtMode);
  if (custom) {
    const bobY = Math.sin(phase * 1.4) * Math.min(2.2, lk.len * 0.025);
    drawTrimmedFishSprite(
      ctx,
      custom.spr,
      pos,
      dir,
      tilt,
      lk.len,
      alpha,
      tint,
      turnScale,
      custom.hasTurnPose,
      bobY,
      custom.rotateRad
    );
    if (hat > 0) drawPixelHat(ctx, pos, dir, tilt, lk, alpha, phase, turnScale, hat);
    return;
  }

  const sizeBucket = Math.round(lk.len / 2) * 2;
  const key = `${lk.variant}|${lk.shape}|${sizeBucket}|${lk.aspect.toFixed(2)}|${animFrame}|${mouthOpen ? 1 : 0}|${hurtMode}|${lk.body}|${lk.belly}|${lk.fin}|${lk.accent}`;

  let spec = fishSpecCache.get(key);
  if (!spec) {
    spec = buildFishSprite({ ...lk, len: sizeBucket }, animFrame, mouthOpen, hurtMode);
    putFishCache(key, spec);
  }

  ctx.save();
  ctx.imageSmoothingEnabled = false;
  ctx.translate(Math.round(pos.x), Math.round(pos.y));
  const flip = (dir >= 0 ? 1 : -1) * Math.max(0.22, Math.abs(turnScale));
  ctx.scale(flip, 1);
  ctx.rotate(tilt);
  ctx.globalAlpha = Math.max(0, Math.min(1, alpha));

  const drawW = spec.canvas.width * spec.texel;
  const drawH = spec.canvas.height * spec.texel;
  const ox = -spec.cx * spec.texel;
  const oy = -spec.cy * spec.texel;

  ctx.drawImage(spec.canvas, ox, oy, drawW, drawH);

  // Subtle status tint (e.g., freeze ice blue, poison green, undiscovered silhouette)
  if (tint) {
    if (!spriteTintCanvas) {
      spriteTintCanvas = document.createElement("canvas");
      spriteTintCtx = spriteTintCanvas.getContext("2d");
    }
    if (spriteTintCanvas && spriteTintCtx) {
      if (spriteTintCanvas.width !== spec.canvas.width || spriteTintCanvas.height !== spec.canvas.height) {
        spriteTintCanvas.width = spec.canvas.width;
        spriteTintCanvas.height = spec.canvas.height;
      }
      const tg = spriteTintCtx;
      tg.imageSmoothingEnabled = false;
      tg.globalCompositeOperation = "source-over";
      tg.clearRect(0, 0, spec.canvas.width, spec.canvas.height);
      tg.drawImage(spec.canvas, 0, 0);
      tg.globalCompositeOperation = "source-atop";
      tg.globalAlpha = tint === "#08121f" ? 0.85 : 0.38;
      tg.fillStyle = tint;
      tg.fillRect(0, 0, spec.canvas.width, spec.canvas.height);
      tg.globalAlpha = 1;
      tg.globalCompositeOperation = "source-over";
      ctx.drawImage(spriteTintCanvas, ox, oy, drawW, drawH);
    }
  }

  ctx.restore();
  if (hat > 0) drawPixelHat(ctx, pos, dir, tilt, lk, alpha, phase, turnScale, hat);
}

// Cached 16-bit Pixel Star sprite
const starCache = new Map<string, HTMLCanvasElement>();

export function drawStar(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  rot: number,
  color: string
): void {
  const pr = Math.max(5, Math.round(r));
  const key = `${pr}|${color}`;
  let spr = starCache.get(key);
  if (!spr) {
    const texel = pr <= 8 ? 1.5 : 2;
    const gr = Math.max(4, Math.round(pr / texel));
    const dim = gr * 2 + 6;
    const mid = dim / 2;
    spr = createOutlinedPixelSprite(dim, dim, (g) => {
      g.fillStyle = color;
      g.beginPath();
      for (let i = 0; i < 10; i++) {
        const rad = i % 2 === 0 ? gr : gr * 0.44;
        const a = (i * Math.PI) / 5 - Math.PI / 2;
        const px = mid + Math.cos(a) * rad;
        const py = mid + Math.sin(a) * rad;
        if (i === 0) g.moveTo(px, py);
        else g.lineTo(px, py);
      }
      g.closePath();
      g.fill();

      g.fillStyle = mixHex(color, "#ffffff", 0.65);
      g.fillRect(Math.round(mid - 1), Math.round(mid - gr * 0.45), 2, Math.max(2, Math.round(gr * 0.4)));
    });
    starCache.set(key, spr);
  }

  const texel = pr <= 8 ? 1.5 : 2;
  const dw = spr.width * texel;
  const dh = spr.height * texel;
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  ctx.translate(Math.round(x), Math.round(y));
  ctx.rotate(rot);
  ctx.drawImage(spr, -dw / 2, -dh / 2, dw, dh);
  ctx.restore();
}

const mermaidFrames: HTMLCanvasElement[] = [];

export function drawMermaid(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  dir: number,
  phase: number,
  tm: number,
  celebrating = false,
  waving = false
): void {
  if (vecWanted()) {
    const nm = celebrating
      ? "mermaid:throw"
      : waving
        ? `mermaid:wave${Math.floor(tm * 4) % 2}`
        : `mermaid:${[0, 1, 2, 1][Math.floor(Math.abs(phase * 0.9)) % 4]}`;
    if (drawVec(ctx, nm, x, y + Math.sin(tm * 2) * 4, 190, dir, Math.sin(phase * 0.5) * 0.04)) return;
  }
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  // Soft cyan pearl aura
  ctx.fillStyle = `rgba(130, 248, 235, ${0.12 + 0.04 * Math.sin(tm * 4)})`;
  ctx.beginPath();
  ctx.arc(Math.round(x), Math.round(y), 46, 0, Math.PI * 2);
  ctx.fill();

  const swimIdx = Math.floor(Math.abs(phase * 1.4)) % MERMAID_JOY_FILES.length;
  const customFile = MERMAID_JOY_FILES[swimIdx] ?? MERMAID_SWIM_FILE;
  const customSpr = getCleanSprite(customFile) ?? getCleanSprite(MERMAID_SWIM_FILE);

  if (customSpr) {
    const drawH = 74;
    const drawW = Math.round(drawH * (customSpr.w / Math.max(1, customSpr.h)));
    const bobY = Math.sin(phase * 1.3) * 5;
    const tilt = 0.08 + Math.sin(phase * 1.3) * 0.09 + (celebrating ? -0.05 : 0);
    ctx.translate(Math.round(x), Math.round(y + bobY));
    ctx.scale(dir >= 0 ? 1 : -1, 1);
    ctx.rotate(tilt);
    ctx.drawImage(customSpr.canvas, -drawW / 2, -drawH / 2, drawW, drawH);
    ctx.restore();
    return;
  }

  if (mermaidFrames.length === 0) {
    for (let f = 0; f < 6; f++) {
      const sw = Math.sin((f / 6) * Math.PI * 2) * 3.5;
      const spr = createOutlinedPixelSprite(62, 42, (g) => {
        const cx = 34;
        const cy = 24;
        // Flowing golden hair
        g.fillStyle = "#f7c438";
        g.beginPath();
        g.moveTo(cx + 8, cy - 11);
        g.quadraticCurveTo(cx - 10, cy - 14 + sw * 0.3, cx - 22, cy - 6 + sw * 0.5);
        g.lineTo(cx - 16, cy - 2 + sw * 0.4);
        g.quadraticCurveTo(cx - 4, cy - 6, cx + 8, cy - 6);
        g.closePath();
        g.fill();

        // Emerald tail & forked fluke
        g.fillStyle = "#22c4a6";
        g.beginPath();
        g.moveTo(cx + 2, cy - 1);
        g.lineTo(cx - 18, cy + 4 + sw * 0.4);
        g.lineTo(cx - 28, cy - 6 + sw);
        g.lineTo(cx - 23, cy + 3 + sw * 0.7);
        g.lineTo(cx - 27, cy + 12 + sw);
        g.lineTo(cx - 16, cy + 6 + sw * 0.4);
        g.lineTo(cx + 2, cy + 5);
        g.closePath();
        g.fill();

        g.fillStyle = "#8cf5df";
        g.fillRect(cx - 14, cy + 2 + Math.round(sw * 0.3), 8, 2);

        // Torso & shell top
        g.fillStyle = "#ffd6b8";
        g.fillRect(cx + 1, cy - 5, 9, 9);
        g.fillStyle = "#eb68ad";
        g.fillRect(cx + 5, cy - 3, 5, 5);

        // Head
        g.fillStyle = "#ffdec4";
        g.beginPath();
        g.arc(cx + 10, cy - 9, 6, 0, Math.PI * 2);
        g.fill();

        // Eye & blush
        g.fillStyle = "#1d3247";
        g.fillRect(cx + 12, cy - 10, 2, 2);
        g.fillStyle = "#ff85b3";
        g.fillRect(cx + 6, cy - 15, 3, 3);
      });
      mermaidFrames.push(spr);
    }
  }

  const idx = Math.floor((((phase * 1.2) % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2) / (Math.PI * 2) * 6) & 5;
  const spr = mermaidFrames[idx];
  const scale = 2.05;
  const dw = spr.width * scale;
  const dh = spr.height * scale;

  ctx.translate(Math.round(x), Math.round(y));
  ctx.scale(dir >= 0 ? 1 : -1, 1);
  ctx.drawImage(spr, -dw * 0.55, -dh * 0.55, dw, dh);
  ctx.restore();
}

const INTRUDER_LOOK: FishLook = {
  len: 92,
  aspect: 0.56,
  body: "#6ee038",
  belly: "#2d541c",
  fin: "#207a38",
  accent: "#99ff54",
  secondary: "#163812",
  shape: FishShape.AnglerFish,
  variant: "intruder",
};

export function drawIntruder(
  ctx: CanvasRenderingContext2D,
  pos: { x: number; y: number },
  dir: number,
  tilt: number,
  phase: number,
  mouth: number,
  turnScale = 1,
  hurtMode: HurtVisualMode = "none"
): void {
  ctx.save();
  ctx.fillStyle = "rgba(85, 255, 130, 0.16)";
  ctx.beginPath();
  ctx.arc(Math.round(pos.x), Math.round(pos.y), 48, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  drawFish(ctx, pos, dir, tilt, phase, mouth, INTRUDER_LOOK, 1, null, turnScale, hurtMode);
}

export function drawIntruderBoss(
  ctx: CanvasRenderingContext2D,
  pos: { x: number; y: number },
  dir: number,
  tilt: number,
  phase: number,
  mouth: number,
  turnScale: number,
  hurtMode: HurtVisualMode,
  state: "prowl" | "charge" | "inhale" | "stunned" | "defeated",
  feet: number,
  lenPx: number,
  tm: number
): void {
  const isDefeated = state === "defeated" || feet <= 0.05;
  const l = isDefeated ? 24 : Math.max(28, lenPx);
  const h = l * 0.58;

  ctx.save();
  ctx.imageSmoothingEnabled = false;
  ctx.translate(Math.round(pos.x), Math.round(pos.y));
  const flip = (dir >= 0 ? 1 : -1) * Math.max(0.24, Math.abs(turnScale));
  ctx.scale(flip, 1);
  ctx.rotate(tilt);

  // Eerie pulsing alien radiation aura
  if (!isDefeated) {
    const auraR = l * 0.72 + Math.sin(tm * 5) * 6;
    const auraAlpha = state === "charge" ? 0.35 : 0.2;
    ctx.fillStyle = state === "charge" ? `rgba(255, 55, 55, ${auraAlpha})` : `rgba(80, 255, 120, ${auraAlpha})`;
    ctx.beginPath();
    ctx.ellipse(0, 0, auraR, auraR * 0.65, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Alien Angler look
  const alienLook: FishLook = {
    len: l,
    aspect: 0.58,
    body: state === "charge" ? "#9ee628" : "#6ee038",
    belly: state === "charge" ? "#6b321a" : "#2d541c",
    fin: state === "charge" ? "#b53818" : "#207a38",
    accent: state === "charge" ? "#ff4d4d" : "#99ff54",
    secondary: "#163812",
    shape: FishShape.AnglerFish,
    variant: "intruder_boss",
    tier: 3,
  };

  const actualMouth = state === "inhale" ? 1.0 : state === "charge" ? 0.8 : mouth;
  drawFish(
    ctx,
    { x: 0, y: 0 },
    1,
    0,
    phase,
    actualMouth,
    alienLook,
    1,
    hurtMode === "flash" ? "#ffffff" : null,
    1,
    hurtMode
  );

  // Long Antenna & Glowing Esca Tip
  const escaX = l * 0.44 + Math.cos(phase * 0.8) * 4;
  const escaY = -h * 0.78 + Math.sin(phase * 1.2) * 5;

  ctx.save();
  ctx.strokeStyle = state === "charge" ? "#ff4444" : "#329e20";
  ctx.lineWidth = Math.max(2, l * 0.038);
  ctx.beginPath();
  ctx.moveTo(l * 0.16, -h * 0.36);
  ctx.quadraticCurveTo(l * 0.3, -h * 1.12, escaX, escaY);
  ctx.stroke();

  // Esca bulb bloom & core
  const escaR = Math.max(3.8, l * 0.085);
  ctx.fillStyle = `rgba(215, 255, 150, ${0.45 + 0.25 * Math.sin(tm * 8)})`;
  ctx.beginPath();
  ctx.arc(escaX, escaY, escaR * 2.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = state === "charge" ? "#ffeeee" : "#ffffff";
  ctx.beginPath();
  ctx.arc(escaX, escaY, escaR, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = state === "charge" ? "#ff2a2a" : "#a6ff4d";
  ctx.beginPath();
  ctx.arc(escaX, escaY, escaR * 0.65, 0, Math.PI * 2);
  ctx.fill();

  // Concentric Red Target Reticle when in Prowl state (Bait the Lure!)
  if (state === "prowl" && !isDefeated) {
    const pulse = 1 + Math.sin(tm * 7) * 0.14;
    const r1 = escaR * 2.3 * pulse;
    const r2 = escaR * 3.8 * pulse;
    ctx.strokeStyle = `rgba(255, 45, 65, ${0.85 + 0.15 * Math.sin(tm * 10)})`;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(escaX, escaY, r1, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(escaX, escaY, r2, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = "#ff2d41";
    ctx.fillRect(escaX - r2 - 3, escaY - 1, 4, 2);
    ctx.fillRect(escaX + r2 - 1, escaY - 1, 4, 2);
    ctx.fillRect(escaX - 1, escaY - r2 - 3, 2, 4);
    ctx.fillRect(escaX - 1, escaY + r2 - 1, 2, 4);
  }
  ctx.restore();

  // Inhale Vortex Streamlines
  if (state === "inhale") {
    ctx.save();
    const mouthX = l * 0.44;
    const mouthY = h * 0.08;
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4 + tm * 4.5;
      const dist = l * (0.55 + (i % 3) * 0.28) * (1 - ((tm * 3 + i * 0.35) % 1));
      const sx = mouthX + Math.cos(a) * dist;
      const sy = mouthY + Math.sin(a) * (dist * 0.6);
      ctx.strokeStyle = `rgba(130, 255, 235, ${0.45 + 0.4 * (1 - dist / (l * 0.9))})`;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.quadraticCurveTo((sx + mouthX) / 2 + Math.sin(a) * 10, (sy + mouthY) / 2, mouthX, mouthY);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Stunned Spinning Dizzy Stars
  if (state === "stunned" || isDefeated) {
    ctx.save();
    for (let s = 0; s < 4; s++) {
      const starAngle = tm * 4.5 + (s * Math.PI) / 2;
      const starR = l * 0.4;
      const sx = Math.cos(starAngle) * starR;
      const sy = -h * 0.55 + Math.sin(starAngle) * (starR * 0.4);
      drawStar(ctx, sx, sy, 7, starAngle * 2, "#ffea4d");
    }
    ctx.restore();
  }

  ctx.restore();
}

export function drawShrinkShroom(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r = 13,
  tm = 0
): void {
  if (vecWanted() && drawVec(ctx, "shroom", x, y + Math.sin(tm * 3.2 + x * 0.1) * 3.5, r * 4.2)) return;
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  const bobY = Math.sin(tm * 3.2 + x * 0.1) * 3.5;
  const cx = Math.round(x);
  const cy = Math.round(y + bobY);

  // Soft iridescent outer bubble with glowing sheen
  const bubbleAlpha = 0.45 + 0.15 * Math.sin(tm * 4 + x);
  ctx.fillStyle = `rgba(140, 255, 180, ${bubbleAlpha})`;
  ctx.beginPath();
  ctx.arc(cx, cy, r + 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "rgba(225, 255, 240, 0.9)";
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.arc(cx, cy, r + 2, 0, Math.PI * 2);
  ctx.stroke();

  // Highlight glint on bubble
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(cx - Math.round(r * 0.5), cy - Math.round(r * 0.55), 3, 2);

  // 16-bit Pixel Red & White Spotted Mushroom inside
  const mw = Math.round(r * 1.25);
  const mh = Math.round(r * 1.15);

  // Stem (pale cream)
  ctx.fillStyle = "#fff8e6";
  ctx.fillRect(cx - 3, cy + 1, 6, Math.round(r * 0.65));
  ctx.fillStyle = "#d4c8a8";
  ctx.fillRect(cx - 3, cy + Math.round(r * 0.5), 6, 2);

  // Mushroom Domed Cap (vibrant candy red)
  ctx.fillStyle = "#090d16";
  ctx.fillRect(
    cx - Math.round(mw * 0.45) - 1,
    cy - Math.round(mh * 0.4) - 1,
    mw + 2,
    Math.round(mh * 0.65) + 2
  );
  ctx.fillStyle = "#eb2840";
  ctx.fillRect(cx - Math.round(mw * 0.45), cy - Math.round(mh * 0.4), mw, Math.round(mh * 0.65));
  ctx.fillStyle = "#ff7587";
  ctx.fillRect(cx - Math.round(mw * 0.35), cy - Math.round(mh * 0.4), Math.round(mw * 0.7), 2);

  // White polka dots
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(cx - 4, cy - 2, 3, 3);
  ctx.fillRect(cx + 2, cy - 3, 3, 3);
  ctx.fillRect(cx - 1, cy - 5, 2, 2);

  ctx.restore();
}

export function drawSpeechBubble(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  msg: string,
  alpha: number
): void {
  if (!msg || alpha <= 0.02) return;
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
  ctx.font = '700 13px "Jersey 10", monospace';
  const tw = Math.ceil(ctx.measureText(msg).width);
  const w = Math.max(46, tw + 16);
  const h = 22;
  const rx = Math.round(x - w / 2);
  const ry = Math.round(y - h);

  // Drop shadow & dark pixel border
  ctx.fillStyle = "#090d16";
  ctx.fillRect(rx - 2, ry - 2, w + 4, h + 4);
  ctx.fillRect(Math.round(x - 3), ry + h, 6, 5);

  // Cream pixel bubble interior
  ctx.fillStyle = "#fffceb";
  ctx.fillRect(rx, ry, w, h);
  ctx.fillRect(Math.round(x - 2), ry + h - 1, 4, 4);

  ctx.fillStyle = "#162d3d";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(msg, Math.round(x), Math.round(ry + h / 2 + 1));
  ctx.restore();
}

const pearlCache = new Map<string, HTMLCanvasElement>();
let clamBottomSpr: HTMLCanvasElement | null = null;
let clamTopSpr: HTMLCanvasElement | null = null;

export function drawPixelPearl(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius = 8,
  tint: "white" | "gold" | "pink" = "white"
): void {
  if (vecWanted() && drawVec(ctx, "pearl", x, y, radius * 5.2)) return;
  const r = Math.max(5, Math.round(radius));
  const key = `${r}|${tint}`;
  let spr = pearlCache.get(key);
  if (!spr) {
    const gr = Math.max(4, Math.round(r * 0.65));
    const dim = gr * 2 + 6;
    const mid = dim / 2;
    const baseCol = tint === "gold" ? "#ffe680" : tint === "pink" ? "#ffdbe9" : "#dce8ff";
    const midCol = tint === "gold" ? "#f5c242" : tint === "pink" ? "#f2b8d0" : "#b8cae8";
    const shdCol = tint === "gold" ? "#b87f1d" : tint === "pink" ? "#b57496" : "#8096bd";
    const iriCol = tint === "gold" ? "#fff5b8" : tint === "pink" ? "#bfeef7" : "#ffd6ea";

    spr = createOutlinedPixelSprite(dim, dim, (g) => {
      // Base round sphere
      g.fillStyle = midCol;
      g.beginPath();
      g.arc(mid, mid, gr, 0, Math.PI * 2);
      g.fill();

      // Lower-right crescent shadow
      g.save();
      g.beginPath();
      g.arc(mid, mid, gr, 0, Math.PI * 2);
      g.clip();
      g.fillStyle = shdCol;
      g.beginPath();
      g.arc(mid + gr * 0.3, mid + gr * 0.3, gr * 0.95, 0, Math.PI * 2);
      g.fill();

      // Mother-of-pearl core highlight shifted upper-left
      g.fillStyle = baseCol;
      g.beginPath();
      g.arc(mid - gr * 0.16, mid - gr * 0.16, gr * 0.8, 0, Math.PI * 2);
      g.fill();

      // Subtle iridescent bounce rim
      g.fillStyle = iriCol;
      g.fillRect(Math.round(mid - gr * 0.15), Math.round(mid + gr * 0.45), Math.max(2, Math.round(gr * 0.65)), 1);

      // Luminous inner dome + crisp white glint
      g.fillStyle = "#ffffff";
      g.beginPath();
      g.arc(mid - gr * 0.3, mid - gr * 0.3, Math.max(1.2, gr * 0.36), 0, Math.PI * 2);
      g.fill();
      g.restore();
    });
    pearlCache.set(key, spr);
  }

  const texel = 1.6;
  const dw = spr.width * texel;
  const dh = spr.height * texel;
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(spr, Math.round(x - dw / 2), Math.round(y - dh / 2), dw, dh);
  ctx.restore();
}

export function drawPixelClam(
  ctx: CanvasRenderingContext2D,
  x: number,
  floorY: number,
  open: number,
  hasPearl: boolean,
  tm: number
): void {
  if (vecWanted()) {
    const st = open < 0.08 ? "closed" : open < 0.7 ? "half" : hasPearl ? "openp" : "open";
    const v = ["clam", "clam2", "clam3"][Math.abs(Math.floor(x / 131)) % 3];
    if (drawVec(ctx, `${v}:${st}`, x, floorY - 22, 112)) return;
  }
  if (!clamBottomSpr) {
    clamBottomSpr = createOutlinedPixelSprite(40, 18, (g) => {
      const cx = 20;
      const by = 13;
      // Scalloped fluted bottom shell dish
      g.fillStyle = "#5c3354";
      g.beginPath();
      g.moveTo(cx - 17, by - 5);
      g.quadraticCurveTo(cx - 12, by + 3, cx, by + 3);
      g.quadraticCurveTo(cx + 12, by + 3, cx + 17, by - 5);
      g.lineTo(cx + 13, by - 8);
      g.lineTo(cx - 13, by - 8);
      g.closePath();
      g.fill();

      // Ribbed fan grooves on front lip
      g.fillStyle = "#8c5780";
      for (let r = -3; r <= 3; r++) {
        const rx = cx + r * 4;
        g.fillRect(rx - 1, by - 5, 2, 6);
      }

      // Inner dark shell hollow + velvety coral-pink mantle lip
      g.fillStyle = "#36182e";
      g.beginPath();
      g.ellipse(cx, by - 6, 14, 4, 0, 0, Math.PI * 2);
      g.fill();

      g.fillStyle = "#d9598e";
      g.beginPath();
      g.ellipse(cx, by - 6, 13, 3, 0, 0, Math.PI);
      g.fill();
      g.fillStyle = "#ff9ec4";
      g.fillRect(cx - 9, by - 6, 18, 1);
    });
  }

  if (!clamTopSpr) {
    clamTopSpr = createOutlinedPixelSprite(40, 18, (g) => {
      const cx = 20;
      const by = 14;
      // Domed scalloped upper shell lid (hinged near left umbo)
      g.fillStyle = "#9e6d91";
      g.beginPath();
      g.moveTo(cx - 17, by);
      g.quadraticCurveTo(cx - 12, by - 11, cx + 1, by - 11);
      g.quadraticCurveTo(cx + 13, by - 11, cx + 17, by);
      // Wavy scalloped teeth along front rim
      for (let s = 14; s >= -14; s -= 4) {
        g.lineTo(cx + s, by + (Math.abs(s) % 8 === 2 ? 1 : -1));
      }
      g.closePath();
      g.fill();

      // Sunlit lavender-pink ridges radiating from hinge
      g.fillStyle = "#deb8d2";
      for (let r = -3; r <= 3; r++) {
        g.beginPath();
        g.moveTo(cx - 8, by - 1);
        g.lineTo(cx + r * 4 - 1, by - 9 + Math.abs(r) * 0.8);
        g.lineTo(cx + r * 4 + 1, by - 9 + Math.abs(r) * 0.8);
        g.closePath();
        g.fill();
      }
      g.fillStyle = "#f7e1f0";
      g.fillRect(cx - 8, by - 9, 14, 2);
    });
  }

  const scale = 1.9;
  const dw = clamBottomSpr.width * scale;
  const dh = clamBottomSpr.height * scale;
  const cx = Math.round(x);
  const fy = Math.round(floorY);

  ctx.save();
  ctx.imageSmoothingEnabled = false;

  // Anchored seabed shadow
  ctx.fillStyle = "rgba(4, 14, 30, 0.55)";
  ctx.beginPath();
  ctx.ellipse(cx, fy + 2, 34, 6, 0, 0, Math.PI * 2);
  ctx.fill();

  // Bottom scalloped shell
  ctx.drawImage(clamBottomSpr, Math.round(cx - dw / 2), Math.round(fy - dh * 0.72), dw, dh);

  // Shimmering round pearl nestled inside open shell
  if (open > 0.05 && hasPearl) {
    const pulse = 0.22 + 0.08 * Math.sin(tm * 5);
    ctx.fillStyle = `rgba(215, 248, 255, ${pulse})`;
    ctx.beginPath();
    ctx.arc(cx + 1, fy - 12, 16, 0, Math.PI * 2);
    ctx.fill();
    drawPixelPearl(ctx, cx + 1, fy - 12, 8.5, "white");
  }

  // Top scalloped lid (hinged smoothly from left rear umbo)
  const hingeX = cx - Math.round(dw * 0.39);
  const hingeY = fy - 11;
  ctx.save();
  ctx.translate(hingeX, hingeY);
  ctx.rotate(-open * 0.78);
  ctx.drawImage(clamTopSpr, Math.round(-dw * 0.11), Math.round(-dh * 0.78), dw, dh);
  ctx.restore();

  ctx.restore();
}

