import swimClips from './swimClips.json';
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

// Clip frames are centred on the visible body. The same poses work on Canvas and WebGL.
export class RiggedSpriteFish {
  public readonly mesh: Phaser.GameObjects.Image;
  private readonly clipKey: string;
  private readonly clipScale: number;

  constructor(scene: Phaser.Scene, x: number, y: number, key: string, depth: number, scale: number, dir: number) {
    this.clipKey = 'swim-' + key;
    this.clipScale = swimClips[key as keyof typeof swimClips]?.scale ?? 1;
    this.mesh = scene.add.image(x, y, key).setDepth(depth);
    this.applyAnimation(dir, scale, 0, 0, true);
  }

  public applyAnimation(dir: number, scale: number, angle: number, phase: number, visible: boolean): void {
    if (!visible) return;
    if (this.mesh.texture.key !== this.clipKey && this.mesh.scene.textures.exists(this.clipKey)) {
      this.mesh.setTexture(this.clipKey, 0);
    }
    if (this.mesh.texture.key === this.clipKey) {
      const frame = Math.floor(phase * 12 / (2 * Math.PI)) % 12;
      this.mesh.setFrame((frame + 12) % 12);
      scale *= this.clipScale;
    }
    this.mesh.setFlipX(dir < 0).setAngle(angle * 0.85).setScale(scale);
  }

  public destroy(): void {
    this.mesh.destroy();
  }
}
