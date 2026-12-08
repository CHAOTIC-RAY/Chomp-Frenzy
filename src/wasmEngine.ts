import Phaser from 'phaser';
import type { SwimKinematicsState } from './fishRig';
import type { SeabedFloraItem, SeabedFloraKind } from './seabedPainter';
import type { DayPhase } from './types';

export const WASM_MAX_NPCS = 64;
export const WASM_NPC_F32_STRIDE = 28;
export const WASM_NPC_U32_STRIDE = 4;
export const WASM_MAX_WHIRLPOOLS = 32;
export const WASM_WHIRLPOOL_F32_STRIDE = 4;
export const WASM_MAX_PARTICLES = 96;
export const WASM_PARTICLE_F32_STRIDE = 8;
export const WASM_MAX_FLORA = 64;
export const WASM_FLORA_F32_STRIDE = 8;
export const WASM_FLORA_U32_STRIDE = 8;

export const WASM_MAX_PEARLS = 48;
export const WASM_PEARL_F32_STRIDE = 8;
export const WASM_PEARL_U32_STRIDE = 4;

export const WASM_MAX_CLAMS = 8;
export const WASM_CLAM_F32_STRIDE = 8;
export const WASM_CLAM_U32_STRIDE = 4;

export const WASM_MAX_CHESTS = 4;
export const WASM_CHEST_F32_STRIDE = 8;
export const WASM_CHEST_U32_STRIDE = 4;

const OP_FILL_STYLE = 1;
const OP_LINE_STYLE = 2;
const OP_FILL_ELLIPSE = 3;
const OP_STROKE_ELLIPSE = 4;
const OP_FILL_CIRCLE = 5;
const OP_LINE_BETWEEN = 6;
const OP_FILL_POLY = 7;
const OP_STROKE_POLY = 8;

interface ChompWasmExports {
  memory: WebAssembly.Memory;
  // Sim
  get_npc_f32_ptr: () => number;
  get_npc_u32_ptr: () => number;
  get_whirlpool_f32_ptr: () => number;
  get_particle_f32_ptr: () => number;
  get_player_kin_f32_ptr: () => number;
  step_single_kinematics: () => void;
  step_npc_batch: (
    count: number,
    whirlpoolCount: number,
    playerX: number,
    playerY: number,
    playerRad: number,
    playerTier: number,
    worldFlags: number,
    viewLeft: number,
    viewRight: number,
    camCenterX: number,
    worldWidth: number,
    minY: number,
    maxY: number,
    dt: number,
    t: number
  ) => void;
  step_particles: (
    count: number,
    kind: number,
    dt: number,
    t: number,
    nightFactor: number,
    waterSurfaceY: number,
    worldWidth: number,
    worldHeight: number
  ) => void;

  // Seabed vectors
  get_flora_f32_ptr: () => number;
  get_flora_u32_ptr: () => number;
  set_flora_count: (count: number) => void;
  get_cmd_u32_ptr: () => number;
  get_cmd_f32_ptr: () => number;
  build_sun_rays_cmds: (
    camScrollX: number,
    viewW: number,
    viewH: number,
    t: number,
    dayPhase: number,
    beamMult: number,
    nightFactor: number,
    biomeBeamColor: number,
    lowDetail: number
  ) => number;
  build_seabed_caustics_cmds: (
    worldWidth: number,
    worldHeight: number,
    minX: number,
    maxX: number,
    t: number,
    dayPhase: number,
    beamMult: number,
    nightFactor: number,
    lowDetail: number
  ) => number;
  build_seabed_flora_cmds: (
    minX: number,
    maxX: number,
    t: number,
    dayPhase: number,
    beamMult: number,
    nightFactor: number,
    lowDetail: number
  ) => number;

  // Pure Rust Rasterizer
  get_raster_ptr: () => number;
  bake_fx_rgba: (kind: number) => number;
  bake_flora_slot_rgba: (
    idx: number,
    slotW: number,
    slotH: number,
    ox: number,
    oy: number,
    lowDetail: number
  ) => number;

  // World Simulation
  get_player_state_f32_ptr: () => number;
  get_player_out_kin_f32_ptr: () => number;
  step_player_movement_wasm: (whirlpoolCount: number) => number;
  get_pearls_f32_ptr: () => number;
  get_pearls_u32_ptr: () => number;
  step_pearls_batch: (
    count: number,
    playerX: number,
    playerY: number,
    playerRad: number,
    magnetBonus: number,
    airborne: number,
    dt: number,
    t: number
  ) => void;
  get_clams_f32_ptr: () => number;
  get_clams_u32_ptr: () => number;
  step_clams_batch: (
    count: number,
    playerX: number,
    playerY: number,
    playerReach: number,
    mermaidActive: number,
    dt: number
  ) => void;
  get_chests_f32_ptr: () => number;
  get_chests_u32_ptr: () => number;
  step_chests_batch: (
    count: number,
    playerX: number,
    playerY: number,
    reach: number,
    canInteract: number,
    dt: number,
    t: number
  ) => void;
  get_boss_state_f32_ptr: () => number;
  step_boss_wasm: (
    playerX: number,
    playerY: number,
    playerRad: number,
    targetH: number,
    patrolSpeed: number,
    chargeSpeed: number,
    megaActive: number,
    dt: number
  ) => number;
}

export interface WasmMemoryViews {
  exports: ChompWasmExports;
  npcF32: Float32Array;
  npcU32: Uint32Array;
  whirlpoolF32: Float32Array;
  particleF32: Float32Array;
  playerKinF32: Float32Array;
  floraF32: Float32Array;
  floraU32: Uint32Array;
  cmdU32: Uint32Array;
  cmdF32: Float32Array;
  rasterU8: Uint8ClampedArray;
  playerStateF32: Float32Array;
  playerOutKinF32: Float32Array;
  pearlsF32: Float32Array;
  pearlsU32: Uint32Array;
  clamsF32: Float32Array;
  clamsU32: Uint32Array;
  chestsF32: Float32Array;
  chestsU32: Uint32Array;
  bossStateF32: Float32Array;
}

let wasmExports: ChompWasmExports | null = null;
let initPromise: Promise<boolean> | null = null;
let cachedBuffer: ArrayBuffer | null = null;
let cachedViews: WasmMemoryViews | null = null;
let syncedFloraRef: SeabedFloraItem[] | null = null;

// Preallocated return object for zero-GC single kinematics calls
const singleKinResult = {
  angleDeg: 0,
  scaleMultX: 1,
  scaleMultY: 1,
  tailAngleDeg: 0,
  tailSquashX: 1,
  dorsalAngleDeg: 0,
  pectoralAngleDeg: 0,
  jawOpen: 0,
};

function refreshViews(): WasmMemoryViews | null {
  if (!wasmExports) return null;
  const buf = wasmExports.memory.buffer;
  if (cachedViews && cachedBuffer === buf) {
    return cachedViews;
  }
  cachedBuffer = buf;
  cachedViews = {
    exports: wasmExports,
    npcF32: new Float32Array(buf, wasmExports.get_npc_f32_ptr(), WASM_MAX_NPCS * WASM_NPC_F32_STRIDE),
    npcU32: new Uint32Array(buf, wasmExports.get_npc_u32_ptr(), WASM_MAX_NPCS * WASM_NPC_U32_STRIDE),
    whirlpoolF32: new Float32Array(
      buf,
      wasmExports.get_whirlpool_f32_ptr(),
      WASM_MAX_WHIRLPOOLS * WASM_WHIRLPOOL_F32_STRIDE
    ),
    particleF32: new Float32Array(
      buf,
      wasmExports.get_particle_f32_ptr(),
      WASM_MAX_PARTICLES * WASM_PARTICLE_F32_STRIDE
    ),
    playerKinF32: new Float32Array(buf, wasmExports.get_player_kin_f32_ptr(), 16),
    floraF32: new Float32Array(buf, wasmExports.get_flora_f32_ptr(), WASM_MAX_FLORA * WASM_FLORA_F32_STRIDE),
    floraU32: new Uint32Array(buf, wasmExports.get_flora_u32_ptr(), WASM_MAX_FLORA * WASM_FLORA_U32_STRIDE),
    cmdU32: new Uint32Array(buf, wasmExports.get_cmd_u32_ptr(), 32768),
    cmdF32: new Float32Array(buf, wasmExports.get_cmd_f32_ptr(), 65536),
    rasterU8: new Uint8ClampedArray(buf, wasmExports.get_raster_ptr(), 256 * 256 * 4),
    playerStateF32: new Float32Array(buf, wasmExports.get_player_state_f32_ptr(), 32),
    playerOutKinF32: new Float32Array(buf, wasmExports.get_player_out_kin_f32_ptr(), 8),
    pearlsF32: new Float32Array(buf, wasmExports.get_pearls_f32_ptr(), WASM_MAX_PEARLS * WASM_PEARL_F32_STRIDE),
    pearlsU32: new Uint32Array(buf, wasmExports.get_pearls_u32_ptr(), WASM_MAX_PEARLS * WASM_PEARL_U32_STRIDE),
    clamsF32: new Float32Array(buf, wasmExports.get_clams_f32_ptr(), WASM_MAX_CLAMS * WASM_CLAM_F32_STRIDE),
    clamsU32: new Uint32Array(buf, wasmExports.get_clams_u32_ptr(), WASM_MAX_CLAMS * WASM_CLAM_U32_STRIDE),
    chestsF32: new Float32Array(buf, wasmExports.get_chests_f32_ptr(), WASM_MAX_CHESTS * WASM_CHEST_F32_STRIDE),
    chestsU32: new Uint32Array(buf, wasmExports.get_chests_u32_ptr(), WASM_MAX_CHESTS * WASM_CHEST_U32_STRIDE),
    bossStateF32: new Float32Array(buf, wasmExports.get_boss_state_f32_ptr(), 16),
  };
  return cachedViews;
}

export function initWasmEngine(): Promise<boolean> {
  if (wasmExports) return Promise.resolve(true);
  if (initPromise) return initPromise;

  initPromise = (async () => {
    if (typeof WebAssembly === 'undefined' || typeof fetch !== 'function') {
      return false;
    }
    try {
      const resp = await fetch('assets/wasm/chomp_engine.wasm');
      if (!resp.ok) return false;
      let inst: WebAssembly.WebAssemblyInstantiatedSource;
      if (typeof WebAssembly.instantiateStreaming === 'function') {
        try {
          inst = await WebAssembly.instantiateStreaming(resp.clone(), {});
        } catch {
          const buf = await resp.arrayBuffer();
          inst = await WebAssembly.instantiate(buf, {});
        }
      } else {
        const buf = await resp.arrayBuffer();
        inst = await WebAssembly.instantiate(buf, {});
      }
      wasmExports = inst.instance.exports as unknown as ChompWasmExports;
      refreshViews();
      return true;
    } catch {
      return false;
    }
  })();

  return initPromise;
}

export function isWasmReady(): boolean {
  return wasmExports !== null;
}

export function getWasmViews(): WasmMemoryViews | null {
  return refreshViews();
}

// =============================================================================
// RASTER TEXTURE BAKING HELPERS
// =============================================================================

export interface BakedFxSpec {
  key: string;
  kind: number;
}

export const BAKED_FX_SPECS: BakedFxSpec[] = [
  { key: 'fx_wasm_sun_ray', kind: 0 },
  { key: 'fx_wasm_caustic_pool', kind: 1 },
  { key: 'fx_wasm_glow_soft', kind: 2 },
  { key: 'fx_wasm_shield_bubble', kind: 3 },
  { key: 'fx_wasm_white_pearl', kind: 4 },
  { key: 'fx_wasm_gold_pearl', kind: 5 },
  { key: 'fx_wasm_warn_badge', kind: 6 },
  { key: 'fx_wasm_ink_blotch', kind: 7 },
  { key: 'fx_wasm_chest_ray', kind: 8 },
  { key: 'fx_wasm_snap_ring', kind: 9 },
  { key: 'fx_wasm_thermal_plume', kind: 10 },
];

/**
 * Bakes procedural FX textures once into Phaser CanvasTextures using the pure-Rust
 * RGBA rasterizer. Avoids thousands of per-frame earcut triangulations.
 */
function createFallbackFxTexture(scene: Phaser.Scene, key: string, kind: number): void {
  if (scene.textures.exists(key)) return;
  const dims: Record<number, [number, number]> = {
    0: [96, 512],
    1: [128, 48],
    2: [128, 128],
    3: [160, 160],
    4: [64, 64],
    5: [72, 72],
    6: [48, 48],
    7: [160, 160],
    8: [64, 96],
    9: [128, 128],
    10: [128, 256],
  };
  const [w, h] = dims[kind] ?? [64, 64];
  const tex = scene.textures.createCanvas(key, w, h);
  if (!tex) return;
  const ctx = tex.context;
  ctx.clearRect(0, 0, w, h);

  if (kind === 6) {
    // Warning badge '!'
    ctx.beginPath();
    ctx.arc(24, 24, 17.5, 0, Math.PI * 2);
    ctx.fillStyle = '#101C3A';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(24, 24, 14.5, 0, Math.PI * 2);
    ctx.fillStyle = '#FFE047';
    ctx.fill();
    ctx.fillStyle = '#101C3A';
    ctx.fillRect(21.4, 15.5, 5.2, 10.2);
    ctx.beginPath();
    ctx.arc(24, 29.8, 2.8, 0, Math.PI * 2);
    ctx.fill();
  } else if (kind === 4 || kind === 5) {
    const cx = w * 0.5;
    const cy = h * 0.5;
    const r = kind === 5 ? 17.5 : 15;
    const halo = ctx.createRadialGradient(cx, cy, r * 0.4, cx, cy, cx - 2);
    halo.addColorStop(0, kind === 5 ? 'rgba(255,230,112,0.55)' : 'rgba(255,255,255,0.45)');
    halo.addColorStop(1, 'rgba(126,248,255,0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(cx, cy, cx - 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fillStyle = kind === 5 ? '#FFFDF2' : '#FFFFFF';
    ctx.fill();
    ctx.lineWidth = 3.2;
    ctx.strokeStyle = '#101C3A';
    ctx.stroke();
  } else if (kind === 3) {
    ctx.beginPath();
    ctx.arc(80, 80, 70, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(108, 245, 232, 0.24)';
    ctx.fill();
    ctx.lineWidth = 5.2;
    ctx.strokeStyle = 'rgba(168, 255, 246, 0.94)';
    ctx.stroke();
  } else if (kind === 9) {
    ctx.beginPath();
    ctx.arc(64, 64, 56, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.18)';
    ctx.fill();
    ctx.lineWidth = 6;
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.95)';
    ctx.stroke();
  } else if (kind === 7) {
    ctx.fillStyle = 'rgba(22, 11, 46, 0.9)';
    ctx.beginPath();
    ctx.arc(80, 80, 52, 0, Math.PI * 2);
    ctx.fill();
  } else {
    const cx = w * 0.5;
    const cy = h * 0.5;
    const rad = Math.min(cx, cy) - 2;
    const grad = ctx.createRadialGradient(cx, cy, 2, cx, cy, rad);
    grad.addColorStop(0, 'rgba(255,255,255,0.65)');
    grad.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
  }
  tex.refresh();
}

export function wasmEnsureFxTextures(scene: Phaser.Scene): void {
  const views = refreshViews();
  if (views) {
    for (const spec of BAKED_FX_SPECS) {
      if (scene.textures.exists(spec.key)) continue;
      const packed = views.exports.bake_fx_rgba(spec.kind);
      const w = packed & 0xffff;
      const h = (packed >>> 16) & 0xffff;
      if (w === 0 || h === 0) continue;

      const tex = scene.textures.createCanvas(spec.key, w, h);
      if (!tex) continue;

      const ctx = tex.context;
      const imgData = ctx.createImageData(w, h);
      const len = w * h * 4;
      imgData.data.set(views.rasterU8.subarray(0, len));
      ctx.putImageData(imgData, 0, 0);
      tex.refresh();
    }
  }

  for (const spec of BAKED_FX_SPECS) {
    if (!scene.textures.exists(spec.key)) {
      createFallbackFxTexture(scene, spec.key, spec.kind);
    }
  }
}

/**
 * Bakes a single seabed flora item into a dedicated CanvasTexture once when loaded.
 */
export function wasmBakeFloraTexture(
  scene: Phaser.Scene,
  idx: number,
  slotW: number,
  slotH: number,
  ox: number,
  oy: number,
  lowDetail: boolean
): string | null {
  const views = refreshViews();
  if (!views) return null;
  const key = `fx_wasm_flora_${idx}_${lowDetail ? 'low' : 'hi'}`;
  if (scene.textures.exists(key)) return key;

  const packed = views.exports.bake_flora_slot_rgba(
    idx,
    slotW,
    slotH,
    ox,
    oy,
    lowDetail ? 1 : 0
  );
  const w = packed & 0xffff;
  const h = (packed >>> 16) & 0xffff;
  if (w === 0 || h === 0) return null;

  const tex = scene.textures.createCanvas(key, w, h);
  if (!tex) return null;

  const ctx = tex.context;
  const imgData = ctx.createImageData(w, h);
  const len = w * h * 4;
  imgData.data.set(views.rasterU8.subarray(0, len));
  ctx.putImageData(imgData, 0, 0);
  tex.refresh();
  return key;
}

// =============================================================================
// SIMULATION WRAPPERS
// =============================================================================

export function wasmStepSwimKinematics(
  state: SwimKinematicsState,
  vx: number,
  vy: number,
  facingRight: boolean,
  dt: number,
  baseFreq: number,
  maxSpeed: number,
  dashing: boolean,
  chomping: boolean
) {
  const views = refreshViews();
  if (!views) return null;

  const k = views.playerKinF32;
  k[0] = state.swimPhase;
  k[1] = state.smoothAngle;
  k[2] = state.prevVx;
  k[3] = state.flipSquash;
  k[4] = state.chompAnim;
  k[5] = vx;
  k[6] = vy;
  k[7] = facingRight ? 1 : 0;
  k[8] = dt;
  k[9] = baseFreq;
  k[10] = maxSpeed;
  k[11] = (dashing ? 1 : 0) | (chomping ? 2 : 0);

  views.exports.step_single_kinematics();

  state.swimPhase = k[0];
  state.smoothAngle = k[1];
  state.prevVx = k[2];
  state.flipSquash = k[3];
  state.chompAnim = k[4];

  singleKinResult.angleDeg = k[5];
  singleKinResult.scaleMultX = k[6];
  singleKinResult.scaleMultY = k[7];
  singleKinResult.tailAngleDeg = k[8];
  singleKinResult.tailSquashX = k[9];
  singleKinResult.dorsalAngleDeg = k[10];
  singleKinResult.pectoralAngleDeg = k[11];
  singleKinResult.jawOpen = k[12];
  return singleKinResult;
}

function dayPhaseToU32(phase: DayPhase): number {
  if (phase === 'sunset') return 1;
  if (phase === 'night') return 2;
  return 0;
}

function floraKindToU32(kind: SeabedFloraKind): number {
  switch (kind) {
    case 'staghorn_coral':
      return 0;
    case 'brain_coral':
      return 1;
    case 'sea_anemone':
      return 2;
    case 'sea_fan':
      return 3;
    default:
      return 4; // lush_kelp
  }
}

export function wasmSyncFlora(items: SeabedFloraItem[]): boolean {
  const views = refreshViews();
  if (!views) return false;
  const count = Math.min(items.length, WASM_MAX_FLORA);
  const f32 = views.floraF32;
  const u32 = views.floraU32;
  for (let i = 0; i < count; i++) {
    const it = items[i];
    const fb = i * WASM_FLORA_F32_STRIDE;
    const ub = i * WASM_FLORA_U32_STRIDE;
    f32[fb] = it.x;
    f32[fb + 1] = it.baseY;
    f32[fb + 2] = it.height;
    f32[fb + 3] = it.width;
    f32[fb + 4] = it.phase;
    f32[fb + 5] = it.swaySpeed;
    f32[fb + 6] = it.swayAmp;
    f32[fb + 7] = 0;

    u32[ub] = floraKindToU32(it.kind);
    u32[ub + 1] = it.baseColor >>> 0;
    u32[ub + 2] = it.shadeColor >>> 0;
    u32[ub + 3] = it.highlightColor >>> 0;
    u32[ub + 4] = it.glowColor >>> 0;
    u32[ub + 5] = it.biolum ? 1 : 0;
    u32[ub + 6] = it.seed >>> 0;
    u32[ub + 7] = 0;
  }
  views.exports.set_flora_count(count);
  syncedFloraRef = items;
  return true;
}

function executeGraphicsCmds(
  g: Phaser.GameObjects.Graphics,
  views: WasmMemoryViews,
  cmdU32Len: number
): void {
  const cu = views.cmdU32;
  const cf = views.cmdF32;
  let ui = 0;
  let fi = 0;

  while (ui < cmdU32Len) {
    const op = cu[ui++];
    switch (op) {
      case OP_FILL_STYLE: {
        const color = cu[ui++];
        const alpha = cf[fi++];
        g.fillStyle(color, alpha);
        break;
      }
      case OP_LINE_STYLE: {
        const color = cu[ui++];
        const width = cf[fi++];
        const alpha = cf[fi++];
        g.lineStyle(width, color, alpha);
        break;
      }
      case OP_FILL_ELLIPSE: {
        const cx = cf[fi++];
        const cy = cf[fi++];
        const w = cf[fi++];
        const h = cf[fi++];
        g.fillEllipse(cx, cy, w, h);
        break;
      }
      case OP_STROKE_ELLIPSE: {
        const cx = cf[fi++];
        const cy = cf[fi++];
        const w = cf[fi++];
        const h = cf[fi++];
        g.strokeEllipse(cx, cy, w, h);
        break;
      }
      case OP_FILL_CIRCLE: {
        const cx = cf[fi++];
        const cy = cf[fi++];
        const r = cf[fi++];
        g.fillCircle(cx, cy, r);
        break;
      }
      case OP_LINE_BETWEEN: {
        const x0 = cf[fi++];
        const y0 = cf[fi++];
        const x1 = cf[fi++];
        const y1 = cf[fi++];
        g.lineBetween(x0, y0, x1, y1);
        break;
      }
      case OP_FILL_POLY: {
        const count = cu[ui++];
        if (count > 0) {
          g.beginPath();
          g.moveTo(cf[fi++], cf[fi++]);
          for (let k = 1; k < count; k++) {
            g.lineTo(cf[fi++], cf[fi++]);
          }
          g.closePath();
          g.fillPath();
        }
        break;
      }
      case OP_STROKE_POLY: {
        const count = cu[ui++];
        if (count > 0) {
          g.beginPath();
          g.moveTo(cf[fi++], cf[fi++]);
          for (let k = 1; k < count; k++) {
            g.lineTo(cf[fi++], cf[fi++]);
          }
          g.strokePath();
        }
        break;
      }
      default:
        return;
    }
  }
}

export function wasmRenderSunRays(
  g: Phaser.GameObjects.Graphics,
  camScrollX: number,
  viewW: number,
  viewH: number,
  t: number,
  dayPhase: DayPhase,
  beamMult: number,
  nightFactor: number,
  biomeBeamColor: number,
  lowDetail: boolean
): boolean {
  const views = refreshViews();
  if (!views) return false;
  g.clear();
  const len = views.exports.build_sun_rays_cmds(
    camScrollX,
    viewW,
    viewH,
    t,
    dayPhaseToU32(dayPhase),
    beamMult,
    nightFactor,
    biomeBeamColor >>> 0,
    lowDetail ? 1 : 0
  );
  executeGraphicsCmds(g, views, len);
  return true;
}

export function wasmRenderSeabedCausticsAndFlora(
  causticsGfx: Phaser.GameObjects.Graphics,
  floraGfx: Phaser.GameObjects.Graphics,
  items: SeabedFloraItem[],
  worldWidth: number,
  worldHeight: number,
  minX: number,
  maxX: number,
  t: number,
  dayPhase: DayPhase,
  beamMult: number,
  nightFactor: number,
  lowDetail: boolean
): boolean {
  const views = refreshViews();
  if (!views) return false;
  if (syncedFloraRef !== items) {
    wasmSyncFlora(items);
  }
  const phaseU32 = dayPhaseToU32(dayPhase);
  const lowU32 = lowDetail ? 1 : 0;

  causticsGfx.clear();
  const cLen = views.exports.build_seabed_caustics_cmds(
    worldWidth,
    worldHeight,
    minX,
    maxX,
    t,
    phaseU32,
    beamMult,
    nightFactor,
    lowU32
  );
  executeGraphicsCmds(causticsGfx, views, cLen);

  floraGfx.clear();
  const fLen = views.exports.build_seabed_flora_cmds(
    minX,
    maxX,
    t,
    phaseU32,
    beamMult,
    nightFactor,
    lowU32
  );
  executeGraphicsCmds(floraGfx, views, fLen);
  return true;
}

export interface PlanktonParticleItem {
  dot: Phaser.GameObjects.Arc;
  vx: number;
  vy: number;
  phase: number;
}

export interface AmbientBubbleItem {
  img: Phaser.GameObjects.Image;
  vy: number;
  sway: number;
  phase: number;
}

export function wasmStepPlankton(
  particles: PlanktonParticleItem[],
  activeCount: number,
  dt: number,
  t: number,
  nightFactor: number,
  waterSurfaceY: number,
  worldWidth: number,
  worldHeight: number
): boolean {
  const views = refreshViews();
  if (!views) return false;

  const f32 = views.particleF32;
  const count = Math.min(activeCount, particles.length);
  for (let offset = 0; offset < count; offset += WASM_MAX_PARTICLES) {
    const batch = Math.min(WASM_MAX_PARTICLES, count - offset);
    for (let i = 0; i < batch; i++) {
      const p = particles[offset + i];
      const b = i * WASM_PARTICLE_F32_STRIDE;
      f32[b] = p.dot.x;
      f32[b + 1] = p.dot.y;
      f32[b + 2] = p.vx;
      f32[b + 3] = p.vy;
      f32[b + 4] = p.phase;
    }

    views.exports.step_particles(
      batch,
      0,
      dt,
      t,
      nightFactor,
      waterSurfaceY,
      worldWidth,
      worldHeight
    );

    for (let i = 0; i < batch; i++) {
      const p = particles[offset + i];
      const b = i * WASM_PARTICLE_F32_STRIDE;
      if (!p.dot.visible) p.dot.setVisible(true);
      p.dot.x = f32[b];
      p.dot.y = f32[b + 1];
      p.dot.setAlpha(f32[b + 6]);
      p.dot.setScale(f32[b + 7]);
    }
  }
  return true;
}

export function wasmStepBubbles(
  bubbles: AmbientBubbleItem[],
  activeCount: number,
  dt: number,
  t: number,
  waterSurfaceY: number,
  worldWidth: number,
  worldHeight: number
): boolean {
  const views = refreshViews();
  if (!views) return false;

  const f32 = views.particleF32;
  const count = Math.min(activeCount, bubbles.length);
  for (let offset = 0; offset < count; offset += WASM_MAX_PARTICLES) {
    const batch = Math.min(WASM_MAX_PARTICLES, count - offset);
    for (let i = 0; i < batch; i++) {
      const bItem = bubbles[offset + i];
      const b = i * WASM_PARTICLE_F32_STRIDE;
      f32[b] = bItem.img.x;
      f32[b + 1] = bItem.img.y;
      f32[b + 3] = bItem.vy;
      f32[b + 4] = bItem.phase;
      f32[b + 5] = bItem.sway;
    }

    views.exports.step_particles(batch, 1, dt, t, 0, waterSurfaceY, worldWidth, worldHeight);

    for (let i = 0; i < batch; i++) {
      const bItem = bubbles[offset + i];
      const b = i * WASM_PARTICLE_F32_STRIDE;
      bItem.img.x = f32[b];
      bItem.img.y = f32[b + 1];
    }
  }
  return true;
}
