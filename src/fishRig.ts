import Phaser from 'phaser';
import { FishCatalogEntry } from './types';
import { wasmStepSwimKinematics } from './wasmEngine';

export interface SwimKinematicsState {
  swimPhase: number;
  smoothAngle: number;
  prevVx: number;
  flipSquash: number; // 0..1 when reversing direction
  chompAnim: number; // 0..1 jaw open pulse
}

export function createSwimKinematics(initialPhase = Math.random() * Math.PI * 2): SwimKinematicsState {
  return {
    swimPhase: initialPhase,
    smoothAngle: 0,
    prevVx: 0,
    flipSquash: 0,
    chompAnim: 0,
  };
}

/**
 * Computes smooth, realistic carangiform underwater swimming kinematics:
 * - Speed-linked tail-beat frequency (faster when dashing/chasing/fleeing)
 * - Smooth pitch/banking into climbs, dives, and horizontal turns
 * - Sinusoidal yaw/pitch body undulation (replacing bouncy vertical bobbing!)
 * - Velocity-based hydrodynamic forward stretch & propulsion pulse
 */
export function stepSwimKinematics(
  state: SwimKinematicsState,
  vx: number,
  vy: number,
  facingRight: boolean,
  dt: number,
  options: {
    baseFreq?: number;
    maxSpeed?: number;
    dashing?: boolean;
    chomping?: boolean;
  } = {}
): {
  angleDeg: number;
  scaleMultX: number;
  scaleMultY: number;
  tailAngleDeg: number;
  tailSquashX: number;
  dorsalAngleDeg: number;
  pectoralAngleDeg: number;
  jawOpen: number;
  swimPhase: number;
  speedRatio: number;
} {
  const baseFreq = options.baseFreq ?? 6.2;
  const maxSpeed = options.maxSpeed ?? 260;
  const wasmOut = wasmStepSwimKinematics(
    state,
    vx,
    vy,
    facingRight,
    dt,
    baseFreq,
    maxSpeed,
    Boolean(options.dashing),
    Boolean(options.chomping)
  );
  if (wasmOut) {
    const speedRatio = Phaser.Math.Clamp(Math.hypot(vx, vy) / Math.max(1, maxSpeed), 0, 1.8);
    return { ...wasmOut, swimPhase: state.swimPhase, speedRatio };
  }
  const speed = Math.hypot(vx, vy);
  const speedRatio = Phaser.Math.Clamp(speed / Math.max(1, maxSpeed), 0, 1.8);

  // Advance swim tail-beat phase proportional to velocity
  const freq = baseFreq + speedRatio * (options.dashing ? 11.5 : 7.5);
  state.swimPhase += freq * dt;

  // Detect horizontal acceleration / banking impulse
  const accelX = (vx - state.prevVx) / Math.max(0.008, dt);
  state.prevVx = vx;

  if (state.flipSquash > 0) {
    state.flipSquash = Math.max(0, state.flipSquash - dt * 5.2);
  }
  if (options.chomping) {
    state.chompAnim = Math.min(1, state.chompAnim + dt * 10);
  } else if (state.chompAnim > 0) {
    state.chompAnim = Math.max(0, state.chompAnim - dt * 7);
  }

  // Smooth heading pitch from vertical velocity + subtle turn banking
  const dirSign = facingRight ? 1 : -1;
  const climbPitch = Phaser.Math.Clamp(
    Math.atan2(vy, Math.max(95, Math.abs(vx))) * Phaser.Math.RAD_TO_DEG * 0.72,
    -28,
    28
  );
  const turnBank = Phaser.Math.Clamp((accelX / 1600) * 6, -8, 8);

  // Carangiform head-stabilizing counter-wave (gentle pitch sway synced to tail beat)
  const undulateAmp = 2.6 + speedRatio * 3.8;
  const bodyWave = Math.sin(state.swimPhase) * undulateAmp;

  const targetAngle = (climbPitch + turnBank) * dirSign + bodyWave;
  const damp = 1 - Math.exp(-10.5 * dt);
  state.smoothAngle = Phaser.Math.Linear(state.smoothAngle, targetAngle, damp);

  // Articulated fin angles
  const tailSwingAmp = 16 + speedRatio * 18 + (options.dashing ? 10 : 0);
  const tailAngleDeg = Math.sin(state.swimPhase - 0.55) * tailSwingAmp;
  const tailSquashX = 1 - Math.abs(Math.sin(state.swimPhase - 0.55)) * (0.14 + speedRatio * 0.08);
  const dorsalAngleDeg = Math.sin(state.swimPhase - 0.25) * (6 + speedRatio * 6);
  const pectoralAngleDeg = Math.sin(state.swimPhase * 1.15 + 0.9) * (15 + speedRatio * 10);

  // Hydrodynamic forward stretch & propulsion surge (NOT bouncy vertical bobbing!)
  const surge = Math.cos(state.swimPhase * 2) * (0.018 + speedRatio * 0.016);
  const speedStretch = Math.min(0.14, speedRatio * 0.065) + (options.dashing ? 0.1 : 0);
  const flipDip = Math.sin(state.flipSquash * Math.PI) * 0.28;

  const scaleMultX = (1 + speedStretch + surge) * (1 - flipDip);
  const scaleMultY = (1 - speedStretch * 0.55 - surge * 0.45) * (1 + flipDip * 0.35);

  return {
    angleDeg: state.smoothAngle,
    scaleMultX,
    scaleMultY,
    tailAngleDeg,
    tailSquashX,
    dorsalAngleDeg,
    pectoralAngleDeg,
    jawOpen: state.chompAnim,
    swimPhase: state.swimPhase,
    speedRatio,
  };
}

import {
  drawBodyAndFace,
  drawChompJaw,
  drawDorsalFin,
  drawFaceBlinkOverlay,
  drawFaceHappyEyesOverlay,
  drawPectoralFin,
  drawTailFin,
  FACE_OVERLAY_PIVOT_X,
  FACE_OVERLAY_PIVOT_Y,
  FishBodyGeometry,
  getFishGeometry,
  getFishOutlineWeights,
} from './fishPainter';

// =============================================================================
// Shared Articulated Fish Texture Atlas (4x8 = 32 slots)
// Desktop: 2048x2048 (512x256 slots, 2x supersampled)
// Mobile / Low-Memory: 1024x1024 (256x128 slots, 1x) -> 4x smaller & faster GPU upload!
// =============================================================================
const ATLAS_COLS = 4;
const ATLAS_ROWS = 8;
const MAX_SLOTS = ATLAS_COLS * ATLAS_ROWS; // 32 concurrent species per atlas
const SHARED_ATLAS_KEY = 'rig_fish_shared_atlas_v7';

let activeSupersample = 2;

export function configureFishRigAtlas(lowMem: boolean): void {
  const nextSample = lowMem ? 1 : 2;
  if (nextSample === activeSupersample) return;
  // Only change before atlas texture is created so frame coordinates remain consistent
  if (speciesToSlot.size === 0) {
    activeSupersample = nextSample;
  }
}

function getAtlasDims() {
  const unit = activeSupersample / 2; // 1 for 2x, 0.5 for 1x
  const slotW = Math.round(512 * unit);
  const slotH = Math.round(256 * unit);
  return {
    unit,
    slotW,
    slotH,
    atlasW: slotW * ATLAS_COLS,
    atlasH: slotH * ATLAS_ROWS,
  };
}

interface AtlasSlot {
  speciesId: string;
  refCount: number;
  lastUsed: number;
}

const atlasSlots: (AtlasSlot | null)[] = new Array(MAX_SLOTS).fill(null);
const speciesToSlot = new Map<string, number>();
let usageClock = 0;

function ensureSharedAtlas(scene: Phaser.Scene): Phaser.Textures.CanvasTexture | null {
  if (scene.textures.exists(SHARED_ATLAS_KEY)) {
    return scene.textures.get(SHARED_ATLAS_KEY) as Phaser.Textures.CanvasTexture;
  }
  const { atlasW, atlasH } = getAtlasDims();
  // Reset slot bookkeeping if texture was recreated
  atlasSlots.fill(null);
  speciesToSlot.clear();
  const tex = scene.textures.createCanvas(SHARED_ATLAS_KEY, atlasW, atlasH);
  if (tex) {
    tex.context.clearRect(0, 0, atlasW, atlasH);
    tex.refresh();
  }
  return tex;
}

function acquireSpeciesSlot(
  scene: Phaser.Scene,
  entry: FishCatalogEntry,
  geom: FishBodyGeometry,
  deferRefresh = false
): { texKey: string; slotIndex: number; prefix: string; dirtied: boolean } {
  const canvasTex = ensureSharedAtlas(scene);
  usageClock += 1;

  const existing = speciesToSlot.get(entry.id);
  if (existing !== undefined && atlasSlots[existing]?.speciesId === entry.id) {
    atlasSlots[existing]!.refCount += 1;
    atlasSlots[existing]!.lastUsed = usageClock;
    return { texKey: SHARED_ATLAS_KEY, slotIndex: existing, prefix: `s${existing}_`, dirtied: false };
  }

  // Find a free slot or evict least-recently-used slot with refCount === 0
  let slotIndex = atlasSlots.findIndex((s) => s === null);
  if (slotIndex === -1) {
    let bestIdx = -1;
    let bestTime = Infinity;
    for (let i = 0; i < MAX_SLOTS; i++) {
      const s = atlasSlots[i];
      if (s && s.refCount <= 0 && s.lastUsed < bestTime) {
        bestTime = s.lastUsed;
        bestIdx = i;
      }
    }
    slotIndex = bestIdx !== -1 ? bestIdx : 0;
    const evicted = atlasSlots[slotIndex];
    if (evicted) {
      speciesToSlot.delete(evicted.speciesId);
    }
  }

  atlasSlots[slotIndex] = {
    speciesId: entry.id,
    refCount: 1,
    lastUsed: usageClock,
  };
  speciesToSlot.set(entry.id, slotIndex);

  const prefix = `s${slotIndex}_`;

  if (canvasTex) {
    const { unit, slotW, slotH } = getAtlasDims();
    const s = activeSupersample;
    const col = slotIndex % ATLAS_COLS;
    const row = Math.floor(slotIndex / ATLAS_COLS);
    const ox = col * slotW;
    const oy = row * slotH;
    const ctx = canvasTex.context;

    ctx.clearRect(ox, oy, slotW, slotH);
    const weights = getFishOutlineWeights(entry, geom);

    // 1. Body + Ventral/Anal Fins + Rich Shading + Cute Face
    ctx.save();
    ctx.beginPath();
    ctx.rect(ox, oy, 256 * unit, 200 * unit);
    ctx.clip();
    ctx.translate(ox + 128 * unit, oy + 108 * unit);
    ctx.scale(s, s);
    drawBodyAndFace(ctx, entry, geom, false, weights);
    ctx.restore();

    // 2. Sculpted Tail Fin (peduncle pivot at local 104, 72)
    ctx.save();
    ctx.beginPath();
    ctx.rect(ox + 256 * unit, oy, 128 * unit, 144 * unit);
    ctx.clip();
    ctx.translate(ox + (256 + 104) * unit, oy + 72 * unit);
    ctx.scale(s, s);
    drawTailFin(ctx, entry, geom, false, weights);
    ctx.restore();

    // 3. Sculpted Dorsal Fin (spine pivot at local 80, 92)
    ctx.save();
    ctx.beginPath();
    ctx.rect(ox + 256 * unit, oy + 144 * unit, 160 * unit, 112 * unit);
    ctx.clip();
    ctx.translate(ox + (256 + 80) * unit, oy + (144 + 92) * unit);
    ctx.scale(s, s);
    drawDorsalFin(ctx, entry, geom, false, weights);
    ctx.restore();

    // 4. Sculpted Pectoral Fin (gill pivot at local 68, 30)
    ctx.save();
    ctx.beginPath();
    ctx.rect(ox + 384 * unit, oy, 96 * unit, 80 * unit);
    ctx.clip();
    ctx.translate(ox + (384 + 68) * unit, oy + 30 * unit);
    ctx.scale(s, s);
    drawPectoralFin(ctx, entry, geom, false, weights);
    ctx.restore();

    // 5. Open Chomp Jaw Overlay (mouth pivot at local 32, 32)
    ctx.save();
    ctx.beginPath();
    ctx.rect(ox + 384 * unit, oy + 80 * unit, 64 * unit, 64 * unit);
    ctx.clip();
    ctx.translate(ox + (384 + 32) * unit, oy + (80 + 32) * unit);
    ctx.scale(s, s);
    drawChompJaw(ctx, entry.predator, weights);
    ctx.restore();

    // 6. Periodic Blink Eye Overlay (eye pivot at local 48, 28)
    ctx.save();
    ctx.beginPath();
    ctx.rect(ox + 416 * unit, oy + 144 * unit, 96 * unit, 56 * unit);
    ctx.clip();
    ctx.translate(ox + (416 + 48) * unit, oy + (144 + 28) * unit);
    ctx.scale(s, s);
    drawFaceBlinkOverlay(ctx, entry, geom, weights);
    ctx.restore();

    // 7. Happy Squinting Chomp Eyes Overlay (eye pivot at local 48, 28)
    ctx.save();
    ctx.beginPath();
    ctx.rect(ox + 416 * unit, oy + 200 * unit, 96 * unit, 56 * unit);
    ctx.clip();
    ctx.translate(ox + (416 + 48) * unit, oy + (200 + 28) * unit);
    ctx.scale(s, s);
    drawFaceHappyEyesOverlay(ctx, entry, geom, weights);
    ctx.restore();

    // Register frames for this slot once
    if (!canvasTex.has(`${prefix}body`)) {
      canvasTex.add(`${prefix}body`, 0, ox, oy, 256 * unit, 200 * unit);
      canvasTex.add(`${prefix}tail`, 0, ox + 256 * unit, oy, 128 * unit, 144 * unit);
      canvasTex.add(`${prefix}dorsal`, 0, ox + 256 * unit, oy + 144 * unit, 160 * unit, 112 * unit);
      canvasTex.add(`${prefix}pectoral`, 0, ox + 384 * unit, oy, 96 * unit, 80 * unit);
      canvasTex.add(`${prefix}jaw`, 0, ox + 384 * unit, oy + 80 * unit, 64 * unit, 64 * unit);
      canvasTex.add(`${prefix}blink`, 0, ox + 416 * unit, oy + 144 * unit, 96 * unit, 56 * unit);
      canvasTex.add(`${prefix}happy`, 0, ox + 416 * unit, oy + 200 * unit, 96 * unit, 56 * unit);
    }
    if (!deferRefresh) {
      canvasTex.refresh();
    }
    return { texKey: SHARED_ATLAS_KEY, slotIndex, prefix, dirtied: true };
  }

  return { texKey: SHARED_ATLAS_KEY, slotIndex, prefix, dirtied: false };
}

/**
 * Pre-renders a batch of procedural species into the shared atlas with a single
 * WebGL texture upload so entering a level avoids mid-swim upload stutters.
 */
export function prewarmFishAtlasEntries(scene: Phaser.Scene, entries: FishCatalogEntry[]): void {
  let anyDirtied = false;
  for (const entry of entries) {
    if (speciesToSlot.has(entry.id)) continue;
    const geom = getFishGeometry(entry);
    const res = acquireSpeciesSlot(scene, entry, geom, true);
    const slot = atlasSlots[res.slotIndex];
    if (slot && slot.refCount > 0) {
      slot.refCount -= 1; // Prewarm does not hold an active live fish reference
    }
    if (res.dirtied) anyDirtied = true;
  }
  if (anyDirtied && scene.textures.exists(SHARED_ATLAS_KEY)) {
    const tex = scene.textures.get(SHARED_ATLAS_KEY) as Phaser.Textures.CanvasTexture;
    tex.refresh();
  }
}

const GLOW_TEX_KEY = 'fx_rig_fish_glow';

function ensureGlowTexture(scene: Phaser.Scene): void {
  if (scene.textures.exists(GLOW_TEX_KEY)) return;
  const tex = scene.textures.createCanvas(GLOW_TEX_KEY, 128, 128);
  if (!tex) return;
  const ctx = tex.context;
  ctx.clearRect(0, 0, 128, 128);
  const grad = ctx.createRadialGradient(64, 64, 8, 64, 64, 62);
  grad.addColorStop(0, 'rgba(255,255,255,0.95)');
  grad.addColorStop(0.45, 'rgba(255,255,255,0.45)');
  grad.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(64, 64, 62, 0, Math.PI * 2);
  ctx.fill();
  tex.refresh();
}

/**
 * Multi-part articulated Vector Toon fish container used for all 1,104+ procedural
 * Maldivian species variants (tail fin, dorsal fin, cel-shaded body + markings +
 * expressive anime face with periodic blinks & happy chomp expressions, sculpted
 * pectoral fin, animated chomp jaw, and night bioluminescence glow!).
 */
export class RiggedFishVisual {
  public readonly container: Phaser.GameObjects.Container;
  private texKey: string;
  private slotIndex: number;
  private tailPart: Phaser.GameObjects.Image;
  private dorsalPart: Phaser.GameObjects.Image;
  private bodyPart: Phaser.GameObjects.Image;
  private blinkPart: Phaser.GameObjects.Image;
  private happyEyesPart: Phaser.GameObjects.Image;
  private pectoralPart: Phaser.GameObjects.Image;
  private jawPart: Phaser.GameObjects.Image;
  private glowAura: Phaser.GameObjects.Image | null = null;
  private glowBaseScale = 1;
  private baseScale: number;
  private partInvScale: number;
  private rx: number;
  private ry: number;

  // Periodic blink & playful happy nibble expression timers
  private blinkCooldown: number;
  private blinkHold = 0;
  private happyNibbleCooldown: number;
  private happyNibbleHold = 0;

  constructor(scene: Phaser.Scene, entry: FishCatalogEntry, x: number, y: number, depth: number) {
    this.container = scene.add.container(x, y).setDepth(depth);

    const geom = getFishGeometry(entry);
    this.rx = geom.rx;
    this.ry = geom.ry;

    const slot = acquireSpeciesSlot(scene, entry, geom);
    this.texKey = slot.texKey;
    this.slotIndex = slot.slotIndex;
    const prefix = slot.prefix;

    this.blinkCooldown = Phaser.Math.FloatBetween(1.4, 4.6);
    this.happyNibbleCooldown = Phaser.Math.FloatBetween(3.2, 7.5);

    const invS = 1 / activeSupersample;
    this.partInvScale = invS;

    if (entry.bioluminescent) {
      ensureGlowTexture(scene);
      this.glowBaseScale = (Math.max(this.rx, this.ry) * 2.7) / 128;
      this.glowAura = scene.add
        .image(0, 0, GLOW_TEX_KEY)
        .setTint(entry.palette.glowHex)
        .setAlpha(0.24)
        .setScale(this.glowBaseScale);
      this.container.add(this.glowAura);
    }

    // 1. Articulated Tail Fin (pivoted at tail peduncle)
    this.tailPart = scene.add
      .image(geom.tailX, geom.tailY, this.texKey, `${prefix}tail`)
      .setOrigin(104 / 128, 72 / 144)
      .setScale(invS);

    // 2. Articulated Dorsal Fin (pivoted along spine)
    this.dorsalPart = scene.add
      .image(geom.dorsalX, geom.dorsalY, this.texKey, `${prefix}dorsal`)
      .setOrigin(80 / 160, 92 / 112)
      .setScale(invS);

    // 3. Main Cel-Shaded Body + Expressive Cute Face + Lower Fins
    this.bodyPart = scene.add
      .image(0, 0, this.texKey, `${prefix}body`)
      .setOrigin(128 / 256, 108 / 200)
      .setScale(invS);

    // 3b. Periodic Blink & Happy Chomp Eye Overlays
    this.blinkPart = scene.add
      .image(FACE_OVERLAY_PIVOT_X, FACE_OVERLAY_PIVOT_Y, this.texKey, `${prefix}blink`)
      .setOrigin(0.5, 0.5)
      .setScale(invS)
      .setVisible(false);

    this.happyEyesPart = scene.add
      .image(FACE_OVERLAY_PIVOT_X, FACE_OVERLAY_PIVOT_Y, this.texKey, `${prefix}happy`)
      .setOrigin(0.5, 0.5)
      .setScale(invS)
      .setVisible(false);

    // 4. Articulated Animated Mouth / Happy Chomp Jaw
    this.jawPart = scene.add
      .image(geom.mouthX - 2, geom.mouthY, this.texKey, `${prefix}jaw`)
      .setOrigin(0.5, 0.5)
      .setScale(invS)
      .setVisible(false);

    // 5. Articulated Pectoral Fin (pivoted near gill)
    this.pectoralPart = scene.add
      .image(geom.pecX, geom.pecY, this.texKey, `${prefix}pectoral`)
      .setOrigin(68 / 96, 30 / 80)
      .setScale(invS);

    this.container.add([
      this.tailPart,
      this.dorsalPart,
      this.bodyPart,
      this.blinkPart,
      this.happyEyesPart,
      this.jawPart,
      this.pectoralPart,
    ]);

    this.baseScale = entry.targetHeightPx / Math.max(24, this.ry * 2.45);
    this.container.setScale(this.baseScale);
  }

  public applyAnimation(
    dir: number,
    angleDeg: number,
    scaleMultX: number,
    scaleMultY: number,
    tailAngleDeg: number,
    tailSquashX: number,
    dorsalAngleDeg: number,
    pectoralAngleDeg: number,
    jawOpen: number,
    isPredator: boolean,
    nightFactor: number,
    dt = 0.016
  ): void {
    const flipSign = dir < 0 ? -1 : 1;
    const invS = this.partInvScale;
    this.container.setScale(this.baseScale * scaleMultX * flipSign, this.baseScale * scaleMultY);
    this.container.setAngle(angleDeg);

    this.tailPart.setAngle(tailAngleDeg);
    this.tailPart.setScale(invS * tailSquashX, invS);
    this.dorsalPart.setAngle(dorsalAngleDeg);
    this.pectoralPart.setAngle(pectoralAngleDeg);

    // Playful periodic reef nibbles for non-predators so happy chomp expressions shine in the reef!
    if (!isPredator) {
      if (this.happyNibbleHold > 0) {
        this.happyNibbleHold = Math.max(0, this.happyNibbleHold - dt);
      } else {
        this.happyNibbleCooldown -= dt;
        if (this.happyNibbleCooldown <= 0) {
          this.happyNibbleCooldown = Phaser.Math.FloatBetween(4.2, 8.5);
          this.happyNibbleHold = 0.42;
        }
      }
    }

    const nibbleAmt =
      this.happyNibbleHold > 0 ? Math.sin((this.happyNibbleHold / 0.42) * Math.PI) : 0;
    const effectiveJaw = Math.max(jawOpen, nibbleAmt * 0.92);
    const showHappyChomp = effectiveJaw > 0.22;

    if (effectiveJaw > 0.08) {
      this.jawPart.setVisible(true);
      this.jawPart.setScale(
        invS * (0.72 + effectiveJaw * 0.42),
        invS * (0.48 + effectiveJaw * 0.7)
      );
    } else if (this.jawPart.visible) {
      this.jawPart.setVisible(false);
    }

    // Periodic blink vs. joyful squinting happy eyes when chomping
    if (showHappyChomp) {
      this.happyEyesPart.setVisible(true);
      this.blinkPart.setVisible(false);
    } else {
      if (this.happyEyesPart.visible) this.happyEyesPart.setVisible(false);
      if (this.blinkHold > 0) {
        this.blinkHold -= dt;
        if (this.blinkHold <= 0) {
          this.blinkPart.setVisible(false);
        }
      } else {
        this.blinkCooldown -= dt;
        if (this.blinkCooldown <= 0) {
          this.blinkCooldown = Phaser.Math.FloatBetween(2.2, 5.2);
          this.blinkHold = 0.14;
          this.blinkPart.setVisible(true);
        }
      }
    }

    if (this.glowAura) {
      if (nightFactor > 0.05) {
        if (!this.glowAura.visible) this.glowAura.setVisible(true);
        this.glowAura.setAlpha(0.18 + nightFactor * 0.42);
        const pulse = 1 + Math.sin(tailAngleDeg * 0.08) * 0.08;
        this.glowAura.setScale(this.glowBaseScale * pulse);
      } else if (this.glowAura.visible) {
        this.glowAura.setVisible(false);
      }
    }
  }

  public getBaseScale(): number {
    return this.baseScale;
  }

  public getRadii(): { rx: number; ry: number } {
    return { rx: this.rx, ry: this.ry };
  }

  public destroy(): void {
    const slot = atlasSlots[this.slotIndex];
    if (slot && slot.refCount > 0) {
      slot.refCount -= 1;
    }
    this.container.destroy();
  }
}

export type SpriteSwimStyle =
  | 'standard'
  | 'serpentine'
  | 'glide'
  | 'puffer'
  | 'seahorse'
  | 'octopus';

export function inferSpriteSwimStyle(textureKey: string): SpriteSwimStyle {
  if (
    textureKey.includes('moray') ||
    textureKey.includes('barracuda') ||
    textureKey.includes('swordfish') ||
    textureKey.includes('marlin') ||
    textureKey.includes('dartfish') ||
    textureKey.includes('shark')
  ) {
    return 'serpentine';
  }
  if (textureKey.includes('ray') || textureKey.includes('manta')) {
    return 'glide';
  }
  if (textureKey.includes('puffer') || textureKey.includes('boxfish') || textureKey.includes('sunfish')) {
    return 'puffer';
  }
  if (textureKey.includes('seahorse')) {
    return 'seahorse';
  }
  if (textureKey.includes('octopus') || textureKey.includes('nautilus')) {
    return 'octopus';
  }
  return 'standard';
}

/**
 * Multi-segment skeletal mesh rig for image-generated raster fish sprites using
 * Phaser 4's native triangulated Rope strip (12 spine joints from tail tip to snout).
 *
 * Drives:
 * - Traveling carangiform/anguilliform S-wave along the spine
 * - Dynamic tail-fin whip with 3D lateral sweep foreshortening
 * - Mid-body pectoral/dorsal secondary-motion bobbing & breathing flex
 * - Snappy chomp jaw / head-tilt lunge (on predator chases & playful reef nibbles)
 * - Hydrodynamic squash-and-stretch + turn-flip flex
 */
export class RiggedSpriteFish {
  public readonly mesh: Phaser.GameObjects.Rope | Phaser.GameObjects.Image;
  private readonly isRope: boolean;
  private readonly segCount: number;
  private readonly baseXs: Float32Array;
  private readonly invUs: Float32Array;
  private readonly tailWeights: Float32Array;
  private readonly midBells: Float32Array;
  private readonly tailFracs: Float32Array;
  private readonly headFracs: Float32Array;
  private readonly frameW: number;
  private readonly frameH: number;
  private readonly style: SpriteSwimStyle;
  private readonly waveAmpBase: number;
  private readonly waveNumber: number;
  private readonly tailWhipXBase: number;
  private readonly finBobAmp: number;
  private readonly isMobile: boolean;

  private ropeUpdateAccum = 0;
  private nibbleCooldown: number;
  private nibbleHold = 0;

  constructor(
    scene: Phaser.Scene,
    x: number,
    y: number,
    textureKey: string,
    depth: number,
    scale: number,
    dir: number,
    useSimpleSprite = false,
    mobileDevice = false
  ) {
    this.style = inferSpriteSwimStyle(textureKey);
    this.isMobile = mobileDevice;
    this.isRope = !useSimpleSprite;

    if (this.isRope) {
      this.segCount = mobileDevice ? 7 : 12;
      const rope = scene.add.rope(x, y, textureKey, undefined, undefined, true);
      rope.setPoints(this.segCount);
      rope.setDepth(depth);
      this.mesh = rope;
    } else {
      this.segCount = 0;
      const img = scene.add.image(x, y, textureKey).setOrigin(0.5, 0.5).setDepth(depth);
      this.mesh = img;
    }

    const frame = this.mesh.frame;
    this.frameW = Math.max(64, frame?.width ?? 256);
    this.frameH = Math.max(64, frame?.height ?? 256);

    let waveMult = 0.085;
    let waveNum = 3.6;
    let tailExp = 1.65;
    let tailWhipMult = 0.068;
    let finBobMult = 0.022;

    if (this.style === 'serpentine') {
      waveMult = 0.135;
      waveNum = 5.0;
      tailExp = 1.15;
      tailWhipMult = 0.055;
    } else if (this.style === 'glide') {
      waveMult = 0.105;
      waveNum = 2.8;
      tailExp = 0.95;
      tailWhipMult = 0.032;
      finBobMult = 0.038;
    } else if (this.style === 'puffer') {
      waveMult = 0.062;
      waveNum = 3.2;
      tailExp = 2.15;
      tailWhipMult = 0.052;
      finBobMult = 0.028;
    } else if (this.style === 'seahorse') {
      waveMult = 0.055;
      waveNum = 2.4;
      tailExp = 1.85;
      tailWhipMult = 0.03;
      finBobMult = 0.034;
    } else if (this.style === 'octopus') {
      waveMult = 0.125;
      waveNum = 4.2;
      tailExp = 1.3;
      tailWhipMult = 0.075;
    }

    this.waveAmpBase = this.frameH * waveMult;
    this.waveNumber = waveNum;
    this.tailWhipXBase = this.frameW * tailWhipMult;
    this.finBobAmp = this.frameH * finBobMult;

    // Precompute all static spine LUT tables once so applyAnimation has zero Math.pow/Math.sin(u*PI) per-vertex!
    const n = this.segCount;
    this.baseXs = new Float32Array(n);
    this.invUs = new Float32Array(n);
    this.tailWeights = new Float32Array(n);
    this.midBells = new Float32Array(n);
    this.tailFracs = new Float32Array(n);
    this.headFracs = new Float32Array(n);

    for (let i = 0; i < n; i++) {
      const u = n > 1 ? i / (n - 1) : 0; // 0 = tail tip, 1 = snout/mouth
      const invU = 1 - u;
      this.baseXs[i] = (u - 0.5) * this.frameW;
      this.invUs[i] = invU;
      this.tailWeights[i] = Math.pow(invU, tailExp);
      this.midBells[i] = Math.sin(u * Math.PI) * 0.85;
      if (u < 0.42) {
        const tf = (0.42 - u) / 0.42;
        this.tailFracs[i] = tf * tf;
      }
      if (u > 0.68) {
        this.headFracs[i] = (u - 0.68) / 0.32;
      }
    }

    // Stagger initial Rope update phase across fish so buffer uploads spread across frames
    this.ropeUpdateAccum = Math.random() * 0.032;
    this.nibbleCooldown = Phaser.Math.FloatBetween(2.6, 6.8);
    this.mesh.setScale(scale * (dir < 0 ? -1 : 1), scale);
  }

  public applyAnimation(
    dir: number,
    baseScale: number,
    kin: {
      angleDeg: number;
      scaleMultX: number;
      scaleMultY: number;
      jawOpen: number;
      swimPhase: number;
      speedRatio: number;
    },
    dt: number,
    isPredator: boolean,
    isOnScreen = true,
    fastMode = false
  ): void {
    if (!isOnScreen) return;

    const flipSign = dir < 0 ? -1 : 1;

    // Periodic playful reef nibbles for non-predators so mouths/heads animate organically
    if (!isPredator) {
      if (this.nibbleHold > 0) {
        this.nibbleHold = Math.max(0, this.nibbleHold - dt);
      } else {
        this.nibbleCooldown -= dt;
        if (this.nibbleCooldown <= 0) {
          this.nibbleCooldown = Phaser.Math.FloatBetween(3.8, 7.6);
          this.nibbleHold = 0.36;
        }
      }
    }
    const nibbleAmt =
      this.nibbleHold > 0 ? Math.sin((this.nibbleHold / 0.36) * Math.PI) * 0.72 : 0;
    const jaw = Math.max(kin.jawOpen, nibbleAmt);
    const phase = kin.swimPhase;

    if (this.isRope) {
      // Throttle Rope vertex buffer uploads on mobile (~30Hz) / fast mode (~20Hz)
      this.ropeUpdateAccum += dt;
      const updateInterval = fastMode ? 0.05 : this.isMobile ? 0.032 : 0;
      if (this.ropeUpdateAccum >= updateInterval) {
        this.ropeUpdateAccum = 0;

        const rope = this.mesh as Phaser.GameObjects.Rope;
        const speedBoost = 0.78 + Math.min(1.45, kin.speedRatio) * 0.65;
        const waveAmp = this.waveAmpBase * speedBoost;
        const tailWhipX = this.tailWhipXBase * speedBoost;
        const tailTipAmp = this.frameH * 0.036 * speedBoost;

        const pts = rope.points;
        const n = Math.min(pts.length, this.segCount);
        const finBobWave = Math.sin(phase * 1.18 + 0.9) * this.finBobAmp;
        const headLift = this.frameH * 0.095 * jaw;
        const jawLungeX = this.frameW * 0.048 * jaw;
        const whipSweep = Math.abs(Math.sin(phase - 2.35)) * tailWhipX;
        const tipFlickY = Math.cos(phase - 2.7) * tailTipAmp;
        const waveNum = this.waveNumber;

        for (let i = 0; i < n; i++) {
          const invU = this.invUs[i];
          const tailWeight = this.tailWeights[i];

          let y = Math.sin(phase - invU * waveNum) * waveAmp * tailWeight;
          y += finBobWave * this.midBells[i];

          let x = this.baseXs[i];
          const tailFracSq = this.tailFracs[i];
          if (tailFracSq > 0) {
            x += whipSweep * tailFracSq;
            y += tipFlickY * tailFracSq;
          }

          const headFrac = this.headFracs[i];
          if (headFrac > 0 && jaw > 0.02) {
            y -= headLift * headFrac * headFrac;
            x += jawLungeX * headFrac;
          }

          pts[i].x = x;
          pts[i].y = y;
        }

        rope.setDirty();
      }
    }

    // Subtle body breathing & chomp jaw pop squash-and-stretch (100% batched on Image!)
    const gillPulse = Math.sin(phase * 0.5) * 0.018;
    const chompPopY = 1 + jaw * 0.13;
    const chompPopX = 1 + jaw * 0.045;
    this.mesh.setScale(
      baseScale * kin.scaleMultX * chompPopX * flipSign,
      baseScale * kin.scaleMultY * (1 + gillPulse) * chompPopY
    );
    this.mesh.setAngle(kin.angleDeg);
  }

  public destroy(): void {
    this.mesh.destroy();
  }
}
