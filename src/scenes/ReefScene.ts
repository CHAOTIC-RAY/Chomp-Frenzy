import { fishTouch, smallerPrey } from '../fishContact';
import { ReefCompanion } from '../reefCompanion';
import swimClips from '../swimClips.json';
import { CampaignMission, missionHint } from '../campaignMission';
import Phaser from 'phaser';
import { AudioManager } from '../audio';
import {
  ALL_FISH_KINDS,
  COMBO_WINDOW,
  EXTRA_FISH_SPRITES,
  FISH_SPECIES,
  getComboTier,
  getLevelConfig,
  getPathDotIndex,
  getPathDotLevelId,
  getPathDotParentLevelId,
  getRelativeFishTargetHeight,
  getScaledTierThreshold,
  getShopItem,
  HAZARD_CONFIG,
  isBranchBonusLevelId,
  isPathDotLevelId,
  LEVELS,
  MAIN_LEVEL_COUNT,
  MAX_LIVES,
  PATH_DOTS_PER_SEGMENT,
  PLAYER_BASE_OPAQUE_H,
  PLAYER_BASE_SPEED,
  PLAYER_DASH_COOLDOWN,
  PLAYER_DASH_DURATION,
  PLAYER_DASH_SPEED,
  POWERUP_INFO,
  SEABED_MARGIN,
  SIZE_TIERS,
  SKY_TOP_Y,
  WATER_SURFACE_Y,
  WORLD_HEIGHT,
  WORLD_WIDTH,
} from '../config';
import {
  canUnlockEvolution,
  computeEvolutionBonuses,
  EVOLUTION_ROOT_ID,
  getEvolutionNode,
} from '../evolutionTree';
import { pickProceduralFishForBiome, TOTAL_FISH_SPECIES } from '../fishCatalog';
import {
  configureFishRigAtlas,
  createSwimKinematics,
  RiggedFishVisual,
  RiggedSpriteFish,
  stepSwimKinematics,
  SwimKinematicsState,
} from '../fishRig';
import { MermaidVisual } from '../mermaidPainter';
import { CoastalSwooperVisual } from '../coastalSwooper';
import {
  DEFAULT_SAVE,
  DEFAULT_SETTINGS,
  loadSaveData,
  persistSaveData,
  registerAutoSave,
  sanitizeFishName,
} from '../platform';
import {
  COSMETICS_ATLAS_KEY,
  ensureCosmeticsAtlas,
  ensurePlayerSkinAssets,
  getCosmeticAnchor,
  PlayerSkinAssets,
} from '../playerSkinPainter';
import {
  getGameDpr,
  isFastPerformanceMode,
  isLowEndDevice,
  isMobileDevice,
  setAdaptiveLowPerf,
  setGraphicsQualityMode,
} from '../main';
import {
  buildSeabedFloraItems,
  drawSeabedFloraAndCaustics,
  drawVolumetricSunRays,
  SeabedFloraItem,
} from '../seabedPainter';
import {
  buildEndlessLevelConfig,
  getDailyChallenge,
  getDifficultyProfile,
  getEndlessWaveConfig,
} from '../gameModes';
import {
  BossConfig,
  DailyChallengeConfig,
  DayPhase,
  DifficultyProfile,
  EvolutionBonuses,
  EvolutionNodeConfig,
  FishCatalogEntry,
  FishKind,
  FishSpeciesConfig,
  GameMode,
  GameScreen,
  GameStateSnapshot,
  LevelConfig,
  PlayerSettings,
  PowerupType,
  SaveData,
  ShopItemConfig,
  TrailKind,
} from '../types';
import { DailyChallengeOverlay } from './DailyChallengeOverlay';
import { EvolutionOverlay } from './EvolutionOverlay';
import { FishDexOverlay } from './FishDexOverlay';
import { GuideOverlay } from './GuideOverlay';
import { HudOverlay } from './HudOverlay';
import { SettingsOverlay } from './SettingsOverlay';
import { ShopOverlay } from './ShopOverlay';
import { StoryCutsceneOverlay } from './StoryCutsceneOverlay';
import { TouchControlsOverlay } from './TouchControlsOverlay';
import {
  getWasmViews,
  WASM_CHEST_F32_STRIDE,
  WASM_CHEST_U32_STRIDE,
  WASM_CLAM_F32_STRIDE,
  WASM_CLAM_U32_STRIDE,
  WASM_MAX_CHESTS,
  WASM_MAX_CLAMS,
  WASM_MAX_NPCS,
  WASM_MAX_PEARLS,
  WASM_MAX_WHIRLPOOLS,
  WASM_NPC_F32_STRIDE,
  WASM_NPC_U32_STRIDE,
  WASM_PEARL_F32_STRIDE,
  WASM_PEARL_U32_STRIDE,
  WASM_WHIRLPOOL_F32_STRIDE,
  wasmEnsureFxTextures,
  wasmStepBubbles,
  wasmStepPlankton,
  wasmSyncFlora,
} from '../wasmEngine';

interface NpcFish {
  sprite: Phaser.GameObjects.Sprite | null;
  rig: RiggedFishVisual | null;
  spriteRig: RiggedSpriteFish | null;
  targetObj:
    | Phaser.GameObjects.Sprite
    | Phaser.GameObjects.Image
    | Phaser.GameObjects.Container
    | Phaser.GameObjects.Rope;
  config: FishSpeciesConfig;
  catalogEntry: FishCatalogEntry | null;
  vx: number;
  vy: number;
  dir: number;
  baseY: number;
  bobPhase: number;
  bobAmp: number;
  chasing: boolean;
  fleeing: boolean;
  alertIcon: Phaser.GameObjects.Image | null;
  baseScale: number;
  currentHeightPx: number;
  panicTimer: number;
  kinematics: SwimKinematicsState;
}

interface SpeechBubble {
  container: Phaser.GameObjects.Container;
  target:
    | Phaser.GameObjects.Sprite
    | Phaser.GameObjects.Image
    | Phaser.GameObjects.Container
    | Phaser.GameObjects.Rope
    | null;
  offsetY: number;
  life: number;
  maxLife: number;
  isPlayer: boolean;
}

interface WhirlpoolHazard {
  sprite: Phaser.GameObjects.Image;
  x: number;
  y: number;
  life: number;
  maxLife: number;
  radius: number;
}

interface SubmarineHazard {
  sprite: Phaser.GameObjects.Image;
  x: number;
  y: number;
  dir: number;
  dropTimer: number;
  bubbleTimer: number;
}

interface DepthCharge {
  sprite: Phaser.GameObjects.Image;
  x: number;
  y: number;
  vy: number;
  fuse: number;
  maxFuse: number;
  blinkRing: Phaser.GameObjects.Arc;
}

interface CoastalSwooperHazard {
  visual: CoastalSwooperVisual;
  x: number;
  y: number;
  baseY: number;
  vx: number;
  dir: number;
  wingPhase: number;
  bobPhase: number;
  bobAmp: number;
  hitCooldown: number;
  squawkCooldown: number;
}

interface PowerupPickup {
  sprite: Phaser.GameObjects.Image;
  glow: Phaser.GameObjects.Arc;
  type: PowerupType;
  baseY: number;
  phase: number;
  life: number;
  sparkleTimer: number;
}

interface PearlPickup {
  sprite: Phaser.GameObjects.Image;
  glow: Phaser.GameObjects.Arc;
  value: number;
  scoreBonus: number;
  isBubbleBonus: boolean;
  isSkyPearl: boolean;
  fromMermaid: boolean;
  vx: number;
  vy: number;
  baseY: number;
  phase: number;
  life: number;
}

interface StunOrbPickup {
  sprite: Phaser.GameObjects.Image;
  glow: Phaser.GameObjects.Arc;
  baseY: number;
  phase: number;
  life: number;
}

type BossPhase = 'enter' | 'patrol' | 'telegraph' | 'charge' | 'attack' | 'stunned';

interface BossProjectile {
  gfx: Phaser.GameObjects.Graphics;
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  color: number;
  outline: number;
  kind: 'spike' | 'ice' | 'sludge' | 'ink' | 'electric' | 'laser_orb';
  life: number;
  maxLife: number;
  gravity?: number;
  splitDelay?: number;
  hasSplit?: boolean;
}

const bossAttackHints = {
  laser_beam: 'Dodge the sweeping beam',
  shield_jaw_dash: 'Leave the charge lane',
  starburst_spikes: 'Swim between the spines',
  zigzag_ambush: 'Clear the marked path',
  electric_ink_coils: 'Dodge the shock and ink',
  shockwave_jaw_charge: 'Dash clear of the shockwave',
  ice_ram_shards: 'Keep clear of splitting ice',
  toxic_sludge_lob: 'Dodge the falling sludge',
  tentacle_ink_sweep: 'Swim between the ink arms',
  razorfin_multiphase: 'Grab a stun orb',
  feather_volley: 'Dodge the feather volleys',
  crystal_fan: 'Watch for splitting crystals',
  kraken_crosscurrent: 'Slip between the tide waves',
};

interface ActiveBoss {
  config: BossConfig;
  sprite: Phaser.GameObjects.Image;
  shieldGfx: Phaser.GameObjects.Graphics;
  telegraphGfx: Phaser.GameObjects.Graphics;
  stunStarsText: Phaser.GameObjects.Text;
  hp: number;
  maxHp: number;
  phase: BossPhase;
  phaseTimer: number;
  vx: number;
  vy: number;
  dir: number;
  kinematics: SwimKinematicsState;
  strikeTime: number;
  blinkTimer: number;
  shielded: boolean;
  hurtCooldown: number;
  chargeTargetX: number;
  chargeTargetY: number;
  orbSpawnTimer: number;
  attackCycle: number;
  laserAngle: number;
  laserSweepDir: number;
  subTimer: number;
  zigzagTargets: { x: number; y: number }[];
  zigzagIdx: number;
  jawOpenAnim: number;
}

interface SeabedClam {
  x: number;
  y: number;
  shadow: Phaser.GameObjects.Ellipse;
  sprite: Phaser.GameObjects.Sprite;
  pearlSprite: Phaser.GameObjects.Image;
  state: 'growing' | 'open';
  growthProgress: number; // 0..1 while growing inside shell
  growthDuration: number;
  openTimer: number;
  hasPearl: boolean;
}

type PearlChestState = 'closed' | 'open' | 'telegraph' | 'snapping';

interface SeabedPearlChest {
  x: number;
  y: number;
  shadow: Phaser.GameObjects.Ellipse;
  sprite: Phaser.GameObjects.Sprite;
  glowImg: Phaser.GameObjects.Image;
  pearlImg: Phaser.GameObjects.Image;
  warnImg: Phaser.GameObjects.Image;
  snapRingImg: Phaser.GameObjects.Image;
  state: PearlChestState;
  timer: number;
  hasPearl: boolean;
  snapGraceTimer: number;
  rattleTickTimer: number;
  baseScale: number;
}

export class ReefScene extends Phaser.Scene {
  private screen: GameScreen = 'title';
  private victory = false;
  private isPaused = false;
  private currentLevel: LevelConfig = LEVELS[0];

  // Background parallax layers, Day-Night Cycle & Breach Sky Zone
  private farBg!: Phaser.GameObjects.TileSprite;
  private midBg!: Phaser.GameObjects.TileSprite;
  private skyBgGfx!: Phaser.GameObjects.Graphics;
  private waveLineGfx!: Phaser.GameObjects.Graphics;
  private seabedGfx!: Phaser.GameObjects.Graphics;
  private seabedCausticsGfx!: Phaser.GameObjects.Graphics;
  private animatedFloraGfx!: Phaser.GameObjects.Graphics;
  private reefPlants: { sprite: Phaser.GameObjects.Image; row: number; phase: number }[] = [];
  private seabedFlora: SeabedFloraItem[] = [];
  private dayNightTintRect!: Phaser.GameObjects.Rectangle;
  private biolumeCoralsGfx!: Phaser.GameObjects.Graphics;
  private biolumeCoralSprites: Phaser.GameObjects.Image[] = [];
  private thermalPlumeGfx!: Phaser.GameObjects.Graphics;
  private planktonParticles: {
    dot: Phaser.GameObjects.Arc;
    vx: number;
    vy: number;
    phase: number;
  }[] = [];
  private timeOfDay = 0.14; // 0..1 cycle: 0-0.44 day, 0.44-0.68 sunset, 0.68-1.0 night
  private dayPhase: DayPhase = 'day';
  private nightFactor = 0;

  private inkOverlayGfx!: Phaser.GameObjects.Graphics;
  private inkBlotchSprites: Phaser.GameObjects.Image[] = [];
  private shipwreckProps: Phaser.GameObjects.Image[] = [];
  private sunRaysGfx!: Phaser.GameObjects.Graphics;
  private ambientBubbles: { img: Phaser.GameObjects.Image; vy: number; sway: number; phase: number }[] = [];

  // Player state
  private player!: Phaser.GameObjects.Sprite;
  private playerEvoFx!: Phaser.GameObjects.Graphics;
  private playerEvoActive = false;
  private playerHat!: Phaser.GameObjects.Image;
  private shieldBubble!: Phaser.GameObjects.Graphics;
  private shieldBubbleImg!: Phaser.GameObjects.Image;
  private prewarmedBiomeRoster: FishCatalogEntry[] = [];
  private playerKinematics: SwimKinematicsState = createSwimKinematics(0);
  private playerVx = 0;
  private playerVy = 0;
  private facingRight = true;
  private playerBaseScale = 0.28;
  private flipSquashTimer = 0;
  private chompingTimer = 0;
  private chompPopTimer = 0;
  private equippedSkinTint = 0xffffff;
  private equippedHatFrame = -1;
  private equippedHatId = 'hat_none';
  private equippedCosmeticKey: string | null = null;
  private activeSkinAssets: PlayerSkinAssets = {
    swimTexKey: 'player_swim',
    swimAnimKey: 'player-swim',
    chompTexKey: 'player_chomp',
    chompAnimKey: 'player-chomp',
    frameScaleMult: 1,
  };
  private equippedTrail: TrailKind = 'bubbles';
  private swimTrailTimer = 0;

  // Water-Breaching & Sky-Drop Respawn state
  private airborne = false;
  private airSpin = 0;
  private skyDropping = false;
  private skyDropSplashed = false;
  private breachHintCooldown = 0;
  private skyPearlTimer = 0;

  // Maldivian Status Effects (Shock, Poison, Ink Blind) & Chest Snap Stun
  private shockTimer = 0;
  private poisonTimer = 0;
  private inkTimer = 0;
  private poisonBubbleTimer = 0;
  private chestStunTimer = 0;

  // Speech Bubbles
  private speechBubbles: SpeechBubble[] = [];
  private playerBubbleCooldown = 0;
  private npcBubbleTimer = 2.8;

  // Dash / Powerup / Combat state
  private dashTimer = 0;
  private dashCooldown = 0;
  private invulnTimer = 0;
  private hurtBlinkTimer = 0;
  private frenzyTimer = 0;
  private megaJawTimer = 0;
  private hasShield = false;
  private trailTimer = 0;

  // Progression, Combo & Bonus Rounds
  private score = 0;
  private highScore = 0;
  private bestCombo = 1;
  private lives = MAX_LIVES;
  private tier = 0;
  private growth = 0;
  private combo = 0;
  private comboTimer = 0;
  private frenzyMeter = 0;
  private fishEaten = 0;
  private levelPearlsEarned = 0;
  private levelGrowthPearlsEarned = 0;
  private bonusTimer = 0;
  private bonusPearlSpawnTimer = 0;

  // Level 1 Interactive Tutorial state (0: Swim, 1: Eat & Grow, 2: Dash, 3: Watch Out, 4: Done)
  private tutorialActive = false;
  private tutorialStep = 4;
  private tutorialStepTimer = 0;
  private tutorialCompleteDelay = 0;
  private tutorialDistMoved = 0;
  private tutorialPrevX = 0;
  private tutorialPrevY = 0;
  private tutorialDashed = false;
  private tutorialPredatorSpawned = false;

  // Boss Fight state
  private boss: ActiveBoss | null = null;
  private mission: CampaignMission | null = null;
  private marker!: Phaser.GameObjects.Graphics;
  private captive!: Phaser.GameObjects.Image;
  private bossDefeated = false;
  private stunOrbs: StunOrbPickup[] = [];
  private bossProjectiles: BossProjectile[] = [];

  // End-of-level Mermaid Bonus Sequence state
  private mermaidActive = false;
  private mermaidVisual: MermaidVisual | null = null;
  private mermaidTimer = 0;
  private mermaidDropTimer = 0;
  private mermaidBaseY = 480;
  private mermaidStartX = 0;
  private mermaidEndX = 0;
  private mermaidPrevY = 480;

  // Entities
  private companion: ReefCompanion | null = null;
  private bedOutcrops: Phaser.GameObjects.Image[] = [];
  private fishes: NpcFish[] = [];
  private clams: SeabedClam[] = [];
  private pearlChests: SeabedPearlChest[] = [];
  private whirlpools: WhirlpoolHazard[] = [];
  private submarines: SubmarineHazard[] = [];
  private depthCharges: DepthCharge[] = [];
  private swoopers: CoastalSwooperHazard[] = [];
  private powerups: PowerupPickup[] = [];
  private pearls: PearlPickup[] = [];

  // Spawners & Mode State
  private gameMode: GameMode = 'campaign';
  private activeDaily: DailyChallengeConfig | null = null;
  private endlessWave = 1;
  private endlessWaveKills = 0;
  private endlessWaveTarget = 13;
  private difficultyProfile: DifficultyProfile = getDifficultyProfile(LEVELS[0], 'campaign', 1);
  private megaJawSpawnCooldown = 0;
  private stateSyncAccum = 0;
  private fishSpawnTimer = 0;
  private whirlpoolSpawnTimer = 7.5;
  private subSpawnTimer = 9.5;
  private swooperSpawnTimer = 2.5;
  private powerupSpawnTimer = 6.5;

  // Input
  private pointerActive = false;
  private pointerScreenX = 0;
  private pointerScreenY = 0;
  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  private keyW!: Phaser.Input.Keyboard.Key;
  private keyA!: Phaser.Input.Keyboard.Key;
  private keyS!: Phaser.Input.Keyboard.Key;
  private keyD!: Phaser.Input.Keyboard.Key;
  private keySpace!: Phaser.Input.Keyboard.Key;
  private gamepadDashPrev = false;

  // Systems
  private bgCamera!: Phaser.Cameras.Scene2D.Camera;
  private uiCamera!: Phaser.Cameras.Scene2D.Camera;
  private hud!: HudOverlay;
  private shop!: ShopOverlay;
  private fishDex!: FishDexOverlay;
  private evolution!: EvolutionOverlay;
  private guide!: GuideOverlay;
  private dailyOverlay!: DailyChallengeOverlay;
  private settingsOverlay!: SettingsOverlay;
  private cutscene!: StoryCutsceneOverlay;
  private pendingSkyDropAfterCutscene = false;
  private touchControls!: TouchControlsOverlay;
  private audio!: AudioManager;
  private evoBonuses: EvolutionBonuses = computeEvolutionBonuses([EVOLUTION_ROOT_ID]);
  private saveData: SaveData = {
    ...DEFAULT_SAVE,
    levelBestScores: {},
    levelStars: {},
    ownedItems: [...DEFAULT_SAVE.ownedItems],
    discoveredFish: [...DEFAULT_SAVE.discoveredFish],
    discoveredVariants: [...DEFAULT_SAVE.discoveredVariants],
    unlockedEvolutions: [...DEFAULT_SAVE.unlockedEvolutions],
    settings: { ...DEFAULT_SETTINGS },
  };
  private unsubAutoSave: (() => void) | null = null;
  private resizeHandler: ((size: Phaser.Structs.Size) => void) | null = null;
  private preRenderHandler: (() => void) | null = null;
  private qualityChangeHandler: (() => void) | null = null;

  // Mobile Performance & Adaptive Throttling
  private envGfxTimer = 0;
  private floraGfxTimer = 0;
  private evoFxTimer = 0;
  private activeScorePopups = 0;
  private perfLowFrames = 0;
  private perfWarmupTimer = 1.5;
  private planktonHidden = false;

  constructor() {
    super('ReefScene');
  }

  public create(): void {
    wasmEnsureFxTextures(this);
    // Reset all per-run arrays and flags (Phaser reuses Scene instances)
    this.screen = 'title';
    this.victory = false;
    this.isPaused = false;
    this.currentLevel = LEVELS[0];
    this.facingRight = true;
    this.playerVx = 0;
    this.playerVy = 0;
    this.score = 0;
    this.lives = MAX_LIVES;
    this.tier = 0;
    this.growth = 0;
    this.combo = 0;
    this.comboTimer = 0;
    this.frenzyMeter = 0;
    this.fishEaten = 0;
    this.levelPearlsEarned = 0;
    this.levelGrowthPearlsEarned = 0;
    this.bonusTimer = 0;
    this.tutorialActive = false;
    this.tutorialStep = 4;
    this.tutorialStepTimer = 0;
    this.tutorialCompleteDelay = 0;
    this.tutorialDistMoved = 0;
    this.tutorialDashed = false;
    this.tutorialPredatorSpawned = false;
    this.dashTimer = 0;
    this.dashCooldown = 0;
    this.invulnTimer = 0;
    this.hurtBlinkTimer = 0;
    this.frenzyTimer = 0;
    this.megaJawTimer = 0;
    this.hasShield = false;
    this.flipSquashTimer = 0;
    this.chompingTimer = 0;
    this.chompPopTimer = 0;
    this.airborne = false;
    this.airSpin = 0;
    this.skyDropping = false;
    this.skyDropSplashed = false;
    this.breachHintCooldown = 0;
    this.shockTimer = 0;
    this.poisonTimer = 0;
    this.inkTimer = 0;
    this.poisonBubbleTimer = 0;
    this.chestStunTimer = 0;
    this.playerBubbleCooldown = 0;
    this.npcBubbleTimer = 2.5;
    this.boss = null;
    this.bossDefeated = false;
    this.stunOrbs = [];
    this.bossProjectiles = [];
    ensureCosmeticsAtlas(this);
    this.mermaidActive = false;
    this.mermaidVisual = null;
    this.mermaidTimer = 0;
    this.fishes = [];
    this.clams = [];
    this.pearlChests = [];
    this.speechBubbles = [];
    this.whirlpools = [];
    this.submarines = [];
    this.depthCharges = [];
    this.swoopers = [];
    this.swooperSpawnTimer = 2.5;
    this.powerups = [];
    this.pearls = [];
    this.saveData = {
      ...DEFAULT_SAVE,
      levelBestScores: {},
      levelStars: {},
      ownedItems: [...DEFAULT_SAVE.ownedItems],
      discoveredFish: [...DEFAULT_SAVE.discoveredFish],
      discoveredVariants: [...DEFAULT_SAVE.discoveredVariants],
      unlockedEvolutions: [...DEFAULT_SAVE.unlockedEvolutions],
      settings: { ...DEFAULT_SETTINGS },
    };
    this.evoBonuses = computeEvolutionBonuses(this.saveData.unlockedEvolutions);
    this.playerKinematics = createSwimKinematics(0);
    this.timeOfDay = 0.14;
    this.dayPhase = 'day';
    this.nightFactor = 0;
    this.planktonParticles = [];
    this.seabedFlora = [];
    this.shipwreckProps = [];
    this.ambientBubbles = [];
    this.pointerActive = false;
    this.envGfxTimer = 0;
    this.floraGfxTimer = 0;
    this.evoFxTimer = 0;
    this.activeScorePopups = 0;
    this.perfLowFrames = 0;
    this.perfWarmupTimer = 1.5;
    this.planktonHidden = false;

    configureFishRigAtlas(isMobileDevice() || isLowEndDevice());

    this.cameras.main.setBounds(0, 0, WORLD_WIDTH, WORLD_HEIGHT);
    this.bgCamera = this.cameras.add(0, 0, this.scale.width, this.scale.height);
    this.bgCamera.setScroll(0, 0);
    this.bgCamera.setZoom(1);
    this.bgCamera.inputEnabled = false;

    this.uiCamera = this.cameras.add(0, 0, this.scale.width, this.scale.height);
    this.uiCamera.setScroll(0, 0);
    this.uiCamera.setZoom(1);

    // Render order: bgCamera (background) -> main (zoomed world) -> uiCamera (HUD/overlays)
    this.cameras.cameras = [this.bgCamera, this.cameras.main, this.uiCamera];

    const bgMask = this.cameras.main.id | this.uiCamera.id;
    const worldMask = this.bgCamera.id | this.uiCamera.id;
    const uiMask = this.cameras.main.id | this.bgCamera.id;
    this.preRenderHandler = () => {
      const list = this.children.list;
      for (let i = 0; i < list.length; i++) {
        const obj = list[i] as Phaser.GameObjects.GameObject;
        if (!obj.data) {
          obj.cameraFilter = worldMask;
        } else {
          const dataList = obj.data.list as { screenBG?: boolean; screenUI?: boolean };
          if (dataList.screenBG) obj.cameraFilter = bgMask;
          else if (dataList.screenUI) obj.cameraFilter = uiMask;
          else obj.cameraFilter = worldMask;
        }
      }
    };
    this.events.on(Phaser.Scenes.Events.PRE_RENDER, this.preRenderHandler);

    // 1. Parallax Reef Environment + Breach Sky Zone + Ink Splatter Overlay
    this.buildEnvironment();
    this.inkOverlayGfx = this.add
      .graphics()
      .setScrollFactor(0)
      .setDepth(480)
      .setVisible(false)
      .setData('screenUI', true);
    this.inkBlotchSprites = [];
    for (let i = 0; i < 5; i++) {
      const blotch = this.add
        .image(0, 0, 'fx_wasm_ink_blotch')
        .setScrollFactor(0)
        .setDepth(480)
        .setVisible(false)
        .setData('screenUI', true);
      this.inkBlotchSprites.push(blotch);
    }

    // 2. Player Hero Fish + Evolved Form Crest/Aura + Wearable Hat + Pearl Shield
    this.marker = this.add.graphics().setDepth(127);
    this.captive = this.add.image(0, 0, 'minnow').setDepth(128).setVisible(false);
    this.playerEvoFx = this.add.graphics().setDepth(119);
    this.player = this.add
      .sprite(WORLD_WIDTH * 0.5, WORLD_HEIGHT * 0.48, 'player_swim', 2)
      .setDepth(120)
      .setOrigin(0.5, 0.5);
    this.player.play('player-swim');
    this.updatePlayerScale();

    this.playerHat = this.add
      .image(this.player.x, this.player.y, 'hats', 0)
      .setDepth(122)
      .setOrigin(0.5, 0.5)
      .setVisible(false);

    this.shieldBubble = this.add.graphics().setDepth(125).setVisible(false);
    this.shieldBubbleImg = this.add
      .image(this.player.x, this.player.y, 'fx_wasm_shield_bubble')
      .setDepth(125)
      .setVisible(false);

    this.cameras.main.startFollow(this.player, true, 0.08, 0.08);
    this.cameras.main.centerOn(this.player.x, this.player.y);

    // 3. Audio & Storage
    this.audio = new AudioManager(this, this.saveData.muted);
    loadSaveData().then((loaded) => {
      if (!this.sys || !this.sys.isActive()) return;
      const alreadyPlaying = this.screen === 'playing';
      if (alreadyPlaying) {
        this.saveData = {
          ...loaded,
          pearls: loaded.pearls + this.levelPearlsEarned,
          growthPearls: (loaded.growthPearls ?? 0) + this.levelGrowthPearlsEarned,
        };
      } else {
        this.saveData = loaded;
      }
      this.evoBonuses = computeEvolutionBonuses(this.saveData.unlockedEvolutions);
      this.highScore = Math.max(this.highScore, this.saveData.highScore);
      this.bestCombo = Math.max(this.bestCombo, this.saveData.bestCombo);
      if (this.audio.isMuted() !== this.saveData.muted) {
        this.audio.toggleMute();
      }
      const qMode = this.saveData.settings?.qualityMode ?? 'auto';
      setGraphicsQualityMode(qMode);
      configureFishRigAtlas(qMode === 'fast' || isMobileDevice() || isLowEndDevice());
      this.applyPlayerCustomization();
      this.hud?.setMutedVisual(this.audio.isMuted());
      this.shop?.updateSave(this.saveData);
      this.fishDex?.updateSave(this.saveData);
      this.evolution?.updateSave(this.saveData);
      this.dailyOverlay?.updateSave(this.saveData);
      this.settingsOverlay?.updateSave(this.saveData);
      this.touchControls?.applySettings(this.saveData.settings ?? DEFAULT_SETTINGS);
      this.updateParticleVisibility();
      this.applyGameplayCameraZoom();
      if (this.screen === 'title' || this.screen === 'map') {
        this.hud?.setScreen(this.screen, this.saveData);
      }
    });

    this.unsubAutoSave = registerAutoSave(() => ({
      ...this.saveData,
      schemaVersion: 8,
      highScore: Math.max(this.highScore, this.score),
      bestCombo: this.bestCombo,
      muted: this.audio.isMuted(),
      settings: { ...(this.saveData.settings ?? DEFAULT_SETTINGS) },
    }));

    // 4. HUD, Title Screen, Reef Adventure Map, Reef Shop, FishDex, Evolution Tree, Guide, Daily & Touch Joystick
    this.hud = new HudOverlay(
      this,
      {
        onOpenMap: () => this.openMap(),
        onOpenShop: () => this.openShop(),
        onOpenFishDex: () => this.openFishDex(),
        onOpenEvolution: () => this.openEvolution(),
        onOpenGuide: () => this.openGuide(),
        onOpenDaily: () => this.openDaily(),
        onStartEndless: () => this.startEndlessSurvival(),
        onOpenSettings: () => this.openSettings(),
        onStartLevel: (levelId: number) => this.startGame(levelId),
        onBackToTitle: () => this.openTitle(),
        onNextLevel: () => {
          if (isPathDotLevelId(this.currentLevel.id)) {
            const parentId = getPathDotParentLevelId(this.currentLevel.id);
            const dotIdx = getPathDotIndex(this.currentLevel.id);
            if (dotIdx < PATH_DOTS_PER_SEGMENT) {
              this.startGame(getPathDotLevelId(parentId, dotIdx + 1), true);
              return;
            }
            const nextMain = Math.min(MAIN_LEVEL_COUNT, parentId + 1);
            if (nextMain <= this.saveData.unlockedLevel) {
              this.startGame(nextMain);
              return;
            }
            this.openMap();
            return;
          }
          const nextId = Math.min(MAIN_LEVEL_COUNT, this.currentLevel.id + 1);
          this.startGame(nextId);
        },
        onReplayLevel: () => {
          if (this.gameMode === 'daily') {
            this.startDailyChallenge(this.activeDaily ?? getDailyChallenge());
          } else if (this.gameMode === 'endless') {
            this.startEndlessSurvival();
          } else {
            this.startGame(this.currentLevel.id, true);
          }
        },
        onToggleMute: () => {
          const muted = this.audio.toggleMute();
          this.saveRecords();
          this.settingsOverlay?.updateSave(this.saveData);
          return muted;
        },
      },
      this.audio.isMuted()
    );
    this.hud.setScreen('title', this.saveData);
    // Limit concurrent decodes while the title and first dive are interactive.
    this.load.maxParallelDownloads = 2;
    this.hud.preloadAllMapBackgrounds();
    this.preloadExtraSpritesInBackground();

    this.shop = new ShopOverlay(this.saveData, {
      onClose: () => {
        this.audio.playClick();
        this.hud.setScreen(this.screen, this.saveData);
        this.syncWindowState();
      },
      onPurchaseOrEquip: (item) => this.handleShopPurchaseOrEquip(item),
      onRenameFish: (newName: string) => {
        this.audio.playClick();
        this.setFishName(newName);
      },
    });

    this.fishDex = new FishDexOverlay(this.saveData, () => {
      this.audio.playClick();
      this.syncWindowState();
    });

    this.evolution = new EvolutionOverlay(this.saveData, {
      onClose: () => {
        this.audio.playClick();
        this.hud.setScreen(this.screen, this.saveData);
        this.syncWindowState();
      },
      onUnlockNode: (node) => this.handleUnlockEvolution(node),
      onSelectForm: (formId) => this.handleSelectEvolutionForm(formId),
    });

    this.guide = new GuideOverlay(() => {
      this.audio.playClick();
      this.syncWindowState();
    });

    this.dailyOverlay = new DailyChallengeOverlay(this.saveData, {
      onClose: () => {
        this.audio.playClick();
        this.syncWindowState();
      },
      onStartDaily: (daily) => this.startDailyChallenge(daily),
    });

    this.settingsOverlay = new SettingsOverlay(this.saveData, {
      onClose: () => {
        this.audio.playClick();
        this.isPaused = false;
        this.syncWindowState();
      },
      onUpdateSettings: (next: PlayerSettings) => {
        this.saveData.settings = { ...next };
        setGraphicsQualityMode(next.qualityMode ?? 'auto');
        this.touchControls?.applySettings(this.saveData.settings);
        this.updateParticleVisibility();
        this.applyGameplayCameraZoom();
        this.saveRecords();
      },
      onEnterLayoutEditor: () => {
        this.audio.playClick();
        this.settingsOverlay.close(false);
        this.touchControls.enterEditMode(
          (patch) => {
            const current = this.saveData.settings ?? DEFAULT_SETTINGS;
            this.saveData.settings = { ...current, ...patch };
            this.settingsOverlay.updateSave(this.saveData);
            this.saveRecords();
          },
          () => {
            this.audio.playClick();
            this.settingsOverlay.open(this.saveData);
          }
        );
      },
      onToggleMute: () => {
        const muted = this.audio.toggleMute();
        this.hud?.setMutedVisual(muted);
        this.saveRecords();
        return muted;
      },
    });

    this.cutscene = new StoryCutsceneOverlay({
      onComplete: () => this.beginActiveGameplay(this.pendingSkyDropAfterCutscene),
      onClickSfx: () => this.audio.playClick(),
    });

    this.touchControls = new TouchControlsOverlay({
      onDash: () => {
        if (this.screen === 'playing' && !this.isAnyModalOpen()) {
          this.triggerDash();
        }
      },
      onUnlockAudio: () => this.audio.unlockAndStartMusic(),
    });
    this.touchControls.applySettings(this.saveData.settings ?? DEFAULT_SETTINGS);

    this.applyPlayerCustomization();

    // 5. Input setup
    this.setupInput();

    // 6. Populate lively background reef fish for the Title Screen!
    this.seedInitialFish();

    // 7. Responsive resize handler
    this.resizeHandler = (gameSize: Phaser.Structs.Size) => {
      this.handleResize(gameSize.width, gameSize.height);
    };
    this.scale.on('resize', this.resizeHandler);
    this.handleResize(this.scale.width, this.scale.height);

    this.qualityChangeHandler = () => {
      if (!this.sys || !this.sys.isActive()) return;
      this.envGfxTimer = 0;
      this.floraGfxTimer = 0;
      this.updateParticleVisibility();
      this.handleResize(this.scale.width, this.scale.height);
    };
    window.addEventListener('chomp:quality-changed', this.qualityChangeHandler);

    // 8. Expose window.game handle
    this.registerWindowGame();

    this.events.once('shutdown', () => {
      if (this.preRenderHandler) {
        this.events.off(Phaser.Scenes.Events.PRE_RENDER, this.preRenderHandler);
        this.preRenderHandler = null;
      }
      if (this.resizeHandler) {
        this.scale.off('resize', this.resizeHandler);
        this.resizeHandler = null;
      }
      if (this.qualityChangeHandler) {
        window.removeEventListener('chomp:quality-changed', this.qualityChangeHandler);
        this.qualityChangeHandler = null;
      }
      if (this.unsubAutoSave) {
        this.unsubAutoSave();
        this.unsubAutoSave = null;
      }
      this.hud?.destroy();
      this.cutscene?.destroy();
      this.shop?.destroy();
      this.fishDex?.destroy();
      this.evolution?.destroy();
      this.guide?.destroy();
      this.dailyOverlay?.destroy();
      this.settingsOverlay?.destroy();
      this.touchControls?.destroy();
      this.audio.destroy();
    });
  }

  private preloadExtraSpritesInBackground(): void {
    let queued = false;
    // Each sheet contains twelve poses. Spread texture uploads over several frames.
    const clips = Object.entries(swimClips);
    this.time.addEvent({
      delay: 135,
      repeat: clips.length - 1,
      callback: () => {
        const [key, clip] = clips.shift()!;
        if (this.textures.exists('swim-' + key)) return;
        this.load.spritesheet('swim-' + key, 'assets/swim/' + key + '.webp', {
          frameWidth: clip.width, frameHeight: clip.height,
        });
        if (!this.load.isLoading()) this.load.start();
      },
    });
    for (const meta of Object.values(EXTRA_FISH_SPRITES)) {
      if (!this.textures.exists(meta.textureKey)) {
        this.load.image(meta.textureKey, meta.iconFile);
        queued = true;
      }
    }
    const deferredSprites: [string, string][] = [
      ['mermaid_majestic', 'assets/sprites/mermaid_majestic.png'],
      ['submarine', 'assets/sprites/submarine.png'],
      ['depth_charge', 'assets/sprites/depth_charge.png'],
      ['boss_sub', 'assets/sprites/boss_sub.png'],
      ['boss_tyrant', 'assets/sprites/boss_tyrant.png'],
    ];
    for (const [key, path] of deferredSprites) {
      if (!this.textures.exists(key)) {
        this.load.image(key, path);
        queued = true;
      }
    }
    if (queued) {
      this.load.start();
    }
  }

  public setFishName(rawName: string): void {
    const clean = sanitizeFishName(rawName);
    this.saveData.fishName = clean;
    this.saveRecords();
    this.shop?.updateSave(this.saveData);
    this.hud?.applySkinPreview(this.saveData);
    if (this.screen === 'map') {
      this.hud?.refreshMapData(this.saveData);
    }
    this.syncWindowState();
  }

  private buildEnvironment(): void {
    const viewW = this.scale.width;
    const viewH = this.scale.height;

    this.farBg = this.add
      .tileSprite(0, 0, viewW, viewH, 'reef_far')
      .setOrigin(0, 0)
      .setScrollFactor(0)
      .setDepth(0)
      .setData('screenBG', true);

    // Cheerful Sky Zone above WATER_SURFACE_Y for Water-Breaching levels!
    this.skyBgGfx = this.add.graphics().setDepth(8).setVisible(false);
    this.drawSkyZone();

    this.waveLineGfx = this.add.graphics().setDepth(126).setVisible(false);

    // Animated volumetric sun/moon caustic light rays shining down through the water
    this.sunRaysGfx = this.add
      .graphics()
      .setScrollFactor(0)
      .setDepth(6)
      .setData('screenBG', true);

    this.midBg = this.add
      .tileSprite(0, viewH, viewW, 380, 'reef_mid')
      .setOrigin(0, 1)
      .setScrollFactor(0)
      .setDepth(15)
      .setData('screenBG', true);

    // Sunken Shipwreck midground props for Shipwreck Sub Cove (Level 4)
    for (let i = 0; i < 2; i++) {
      const ship = this.add
        .image(560 + i * 1080, WORLD_HEIGHT - 130, 'shipwreck_prop')
        .setScale(0.95)
        .setFlipX(i % 2 === 1)
        .setDepth(18)
        .setVisible(false);
      this.shipwreckProps.push(ship);
    }

    // Warm Vector Toon Sandy Seabed Floor (underneath animated corals, sea plants, and clams!)
    this.seabedGfx = this.add.graphics().setDepth(50);
    this.seabedCausticsGfx = this.add.graphics().setDepth(51);
    this.animatedFloraGfx = this.add.graphics().setDepth(55);
    this.drawSandySeabed();
    this.bedOutcrops = [160, 388, 760, 1135, 1400, 1910, 2120].map((x, i) =>
      this.add.image(x, this.getSeabedY(x) + (i % 2 ? 6 : 16), 'bed-coral')
        .setOrigin(0.5, 0.94).setDepth(i % 2 ? 49 : 52).setFlipX(i % 3 === 0));
    this.dressSeabed(1);
    this.buildSeabedFlora();

    // Bioluminescent coral accents along the seabed (glow brightly at night!)
    this.biolumeCoralsGfx = this.add.graphics().setDepth(58);
    this.biolumeCoralSprites = [];
    const glowPalette = [0x59f8ff, 0xd17aff, 0x6bff9a, 0xff7ad9];
    for (let i = 0; i < 12; i++) {
      const cx = 130 + i * 182;
      const cy = this.getSeabedY(cx) + 4 - (i % 3) * 10;
      const col = glowPalette[i % glowPalette.length];
      const s = this.add
        .image(cx, cy, 'fx_wasm_glow_soft')
        .setDepth(58)
        .setTint(col)
        .setVisible(false);
      this.biolumeCoralSprites.push(s);
    }

    // Rising hydrothermal vent plumes (shown on Thermal Vent Canyon)
    this.thermalPlumeGfx = this.add.graphics().setDepth(24).setVisible(false);

    // Bioluminescent drifting plankton particles (glow during sunset & night)
    const mobile = isMobileDevice();
    const planktonCount = mobile ? 18 : 32;
    const planktonColors = [0x6bffea, 0x7cf2ff, 0xd18cff, 0x9effb0, 0xffe66b];
    for (let i = 0; i < planktonCount; i++) {
      const dot = this.add
        .circle(
          Phaser.Math.Between(40, WORLD_WIDTH - 40),
          Phaser.Math.Between(WATER_SURFACE_Y + 40, WORLD_HEIGHT - 50),
          Phaser.Math.FloatBetween(2.5, 5.5),
          planktonColors[i % planktonColors.length],
          0
        )
        .setDepth(130)
        .setVisible(false);
      this.planktonParticles.push({
        dot,
        vx: Phaser.Math.FloatBetween(-16, 16),
        vy: Phaser.Math.FloatBetween(-14, -4),
        phase: Phaser.Math.FloatBetween(0, Math.PI * 2),
      });
    }

    // Screen-space Day-Night atmospheric lighting overlay
    this.dayNightTintRect = this.add
      .rectangle(0, 0, viewW, viewH, 0x071538, 0)
      .setOrigin(0, 0)
      .setScrollFactor(0)
      .setDepth(280)
      .setData('screenUI', true);

    const bubbleCount = mobile ? 14 : 22;
    for (let i = 0; i < bubbleCount; i++) {
      const b = this.add
        .image(
          Phaser.Math.Between(60, WORLD_WIDTH - 60),
          Phaser.Math.Between(WATER_SURFACE_Y, WORLD_HEIGHT - 40),
          'fx_bubble'
        )
        .setScale(Phaser.Math.FloatBetween(0.22, 0.65))
        .setAlpha(Phaser.Math.FloatBetween(0.25, 0.58))
        .setDepth(25);
      this.ambientBubbles.push({
        img: b,
        vy: Phaser.Math.FloatBetween(28, 68),
        sway: Phaser.Math.FloatBetween(12, 32),
        phase: Phaser.Math.FloatBetween(0, Math.PI * 2),
      });
    }
    this.updateParticleVisibility();
  }

  private updateParticleVisibility(): void {
    const fast = isFastPerformanceMode();
    const limit = fast ? Math.ceil(this.ambientBubbles.length * 0.55) : this.ambientBubbles.length;
    for (let i = 0; i < this.ambientBubbles.length; i++) {
      this.ambientBubbles[i].img.setVisible(i < limit);
    }
  }

  private getSeabedY(x: number): number {
    // Gently rolling tropical sand dunes along the ocean floor
    return (
      WORLD_HEIGHT -
      74 +
      Math.sin(x * 0.0052) * 14 +
      Math.cos(x * 0.0135 + 1.1) * 7
    );
  }

  private drawSandySeabed(): void {
    const g = this.seabedGfx;
    g.clear();

    const step = 32;
    const pts: { x: number; y: number }[] = [];
    for (let x = -step; x <= WORLD_WIDTH + step; x += step) {
      pts.push({ x, y: this.getSeabedY(x) });
    }

    const seabedBottom = WORLD_HEIGHT + 900;

    // 1. Soft background sand bank ridge (slightly behind main dune for depth!)
    g.fillStyle(0xd9a857, 0.94);
    g.beginPath();
    g.moveTo(-step, seabedBottom);
    for (const p of pts) {
      g.lineTo(p.x, p.y - 11 + Math.sin(p.x * 0.009 + 2.2) * 6);
    }
    g.lineTo(WORLD_WIDTH + step, seabedBottom);
    g.closePath();
    g.fillPath();

    g.lineStyle(1.5, 0xbda77e, 0.7);
    g.beginPath();
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i];
      const ry = p.y - 11 + Math.sin(p.x * 0.009 + 2.2) * 6;
      if (i === 0) g.moveTo(p.x, ry);
      else g.lineTo(p.x, ry);
    }
    g.strokePath();

    // 2. Main warm sunlit golden sand floor
    g.fillStyle(0xf2cc7e, 1);
    g.beginPath();
    g.moveTo(-step, seabedBottom);
    for (const p of pts) {
      g.lineTo(p.x, p.y);
    }
    g.lineTo(WORLD_WIDTH + step, seabedBottom);
    g.closePath();
    g.fillPath();

    // 3. Mid-sand warm amber contour band
    g.fillStyle(0xe2b15d, 0.88);
    g.beginPath();
    g.moveTo(-step, seabedBottom);
    for (const p of pts) {
      g.lineTo(p.x, p.y + 24 + Math.sin(p.x * 0.011 + 0.7) * 5);
    }
    g.lineTo(WORLD_WIDTH + step, seabedBottom);
    g.closePath();
    g.fillPath();

    // 4. Deep lower seabed shadow band
    g.fillStyle(0xc99242, 0.85);
    g.beginPath();
    g.moveTo(-step, seabedBottom);
    for (const p of pts) {
      g.lineTo(p.x, p.y + 52 + Math.cos(p.x * 0.009) * 4);
    }
    g.lineTo(WORLD_WIDTH + step, seabedBottom);
    g.closePath();
    g.fillPath();

    // 5. Creamy sunlit highlight crest along top edge of main dune
    g.lineStyle(6, 0xfff2c2, 0.72);
    g.beginPath();
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i];
      if (i === 0) g.moveTo(p.x, p.y + 4);
      else g.lineTo(p.x, p.y + 4);
    }
    g.strokePath();

    // 6. Subtle stylized Vector Toon sand ripples & small pebbles/shells
    for (let x = 55; x < WORLD_WIDTH - 40; x += 92) {
      const sy = this.getSeabedY(x);
      const rippleY = sy + 18 + ((x * 13) % 34);
      const rippleW = 24 + ((x * 7) % 26);

      // Soft curved sand ripple crease
      g.lineStyle(2.5, 0xc78f3c, 0.55);
      g.beginPath();
      g.moveTo(x - rippleW * 0.5, rippleY);
      g.lineTo(x, rippleY + 4);
      g.lineTo(x + rippleW * 0.5, rippleY);
      g.strokePath();

      // Sunlit highlight right above ripple
      g.lineStyle(2, 0xfff3cc, 0.45);
      g.beginPath();
      g.moveTo(x - rippleW * 0.42, rippleY - 3);
      g.lineTo(x, rippleY + 1);
      g.lineTo(x + rippleW * 0.42, rippleY - 3);
      g.strokePath();

      // Occasional cute rounded cartoon pebbles & tiny sand speckles
      if ((x % 184) < 92) {
        const px = x + 36;
        const py = sy + 28 + ((x * 17) % 24);
        const prx = 7 + ((x * 3) % 5);
        const pry = 4.2 + ((x * 5) % 3);
        g.fillStyle(0xb58654, 0.9);
        g.fillEllipse(px, py, prx * 2, pry * 2);
        g.fillStyle(0xffe7b8, 0.55);
        g.fillEllipse(px - prx * 0.25, py - pry * 0.25, prx * 0.9, pry * 0.7);
        g.lineStyle(2, 0x101c3a, 0.85);
        g.strokeEllipse(px, py, prx * 2, pry * 2);
      }

      // Fine warm sand grain dots
      g.fillStyle(0xb87e34, 0.42);
      g.fillCircle(x + 14, sy + 12 + ((x * 11) % 28), 2.1);
      g.fillCircle(x - 18, sy + 30 + ((x * 19) % 22), 1.8);
    }

    // 7. Crisp bold Vector Toon outline along the main sand dune top contour
    g.lineStyle(1.8, 0x977e57, 0.75);
    g.beginPath();
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i];
      if (i === 0) g.moveTo(p.x, p.y);
      else g.lineTo(p.x, p.y);
    }
    g.strokePath();
  }

  private buildSeabedFlora(): void {
    const clearXs = [580, 930, 1620, 1705];
    const items = buildSeabedFloraItems(
      WORLD_WIDTH,
      (x) => this.getSeabedY(x),
      clearXs
    );
    this.seabedFlora = items.filter(item => item.kind === 'brain_coral');
    this.reefPlants = items.filter(item => item.kind !== 'brain_coral').map((item, i) => {
      const row = item.kind === 'sea_anemone' ? 1 : item.kind === 'lush_kelp' ? (i % 2 ? 3 : 0) : 2;
      const height = Phaser.Math.Clamp(item.height * 1.45, 44, 125);
      const sprite = this.add.image(item.x, item.baseY, 'living-reef', row * 8)
        .setOrigin(.5, .97).setDepth(55).setFlipX(i % 3 === 0).setScale(height / 177);
      return { sprite, row, phase: item.phase };
    });
    wasmSyncFlora(this.seabedFlora);
  }

  private drawSkyZone(): void {
    const g = this.skyBgGfx;
    g.clear();
    // Bright tropical cartoon sky above water surface
    g.fillGradientStyle(0x49c2ff, 0x49c2ff, 0xc2f6ff, 0xc2f6ff, 1);
    g.fillRect(0, SKY_TOP_Y - 600, WORLD_WIDTH, WATER_SURFACE_Y - (SKY_TOP_Y - 600));

    // Cheerful cartoon sun high in the sky
    g.fillStyle(0xfff176, 0.42);
    g.fillCircle(WORLD_WIDTH * 0.5, SKY_TOP_Y + 95, 96);
    g.fillStyle(0xffe047, 1);
    g.fillCircle(WORLD_WIDTH * 0.5, SKY_TOP_Y + 95, 58);

    // Fluffy cartoon clouds across the upper sky
    g.fillStyle(0xffffff, 0.92);
    for (let cx = 180; cx < WORLD_WIDTH; cx += 360) {
      const cy = SKY_TOP_Y + 110 + ((cx / 360) % 2) * 44;
      g.fillCircle(cx, cy, 34);
      g.fillCircle(cx + 32, cy - 10, 42);
      g.fillCircle(cx + 68, cy, 32);
      g.fillRoundedRect(cx - 24, cy - 4, 114, 34, 16);
    }
  }

  private dressSeabed(mapId: number): void {
    const beds = mapId === 2 || mapId === 4 ? ['grass', 'sandstone'] :
      [5, 7, 8, 9, 10, 11].includes(mapId) ? ['sponge', 'sandstone'] :
      mapId === 12 ? ['sandstone', 'coral'] : ['coral', 'grass', 'sandstone'];
    this.bedOutcrops.forEach((rock, i) => {
      rock.setTexture('bed-' + beds[i % beds.length]);
      rock.setScale((162 + (i * 41) % 110) / rock.width);
      rock.setTint(i % 2 ? 0xa5d3ca : 0xffffff);
    });
  }

  private applyBiomeTheme(level: LevelConfig): void {
    this.dressSeabed(level.mapId);
    if (this.textures.exists(level.bgTextureKey)) {
      this.farBg.setTexture(level.bgTextureKey);
    } else {
      const key = level.bgTextureKey;
      const url = `assets/backgrounds/${key}.png`;
      this.load.image(key, url);
      this.load.once(`filecomplete-image-${key}`, () => {
        if (this.currentLevel.bgTextureKey === key && this.farBg?.active) {
          this.farBg.setTexture(key);
        }
      });
      if (!this.load.isLoading()) {
        this.load.start();
      }
    }
    this.farBg.setTint(level.farTint);
    this.midBg.setTint(level.midTint).setAlpha(level.midAlpha);
    for (const b of this.ambientBubbles) {
      b.img.setTint(level.bubbleTint);
    }

    const showShip = Boolean(level.hasShipwreckProp);
    for (const ship of this.shipwreckProps) {
      ship.setVisible(showShip);
    }
    this.thermalPlumeGfx.setVisible(Boolean(level.hasThermalVents));

    const allowBreach = Boolean(level.allowBreach);
    this.skyBgGfx.setVisible(allowBreach);
    this.waveLineGfx.setVisible(allowBreach);
    this.cameras.main.setBounds(
      0,
      allowBreach ? SKY_TOP_Y : 0,
      WORLD_WIDTH,
      allowBreach ? WORLD_HEIGHT - SKY_TOP_Y : WORLD_HEIGHT
    );

    this.audio?.setBiomeSoundscape(level.mapId, this.gameMode, this.endlessWave);
    this.handleResize(this.scale.width, this.scale.height);
  }

  private handleResize(w: number, h: number): void {
    if (!this.farBg || !this.midBg) return;
    const dpr = getGameDpr();
    const cssW = Math.max(320, w / dpr);
    const cssH = Math.max(240, h / dpr);

    this.farBg.setSize(w, h);
    const farScale = Math.max(cssH / 1024, 0.55) * dpr;
    this.farBg.setTileScale(farScale, farScale);

    const midH = Math.min(cssH * 0.42, 360) * dpr;
    const midScale = midH / this.midBg.texture.getSourceImage().height;
    this.midBg.setPosition(0, h).setSize(w, midH).setTileScale(midScale, midScale);

    this.dayNightTintRect?.setSize(w, h);
    this.bgCamera?.setSize(w, h);
    this.cameras.main.setSize(w, h);
    this.uiCamera?.setSize(w, h);

    this.hud?.layout(cssW, cssH, dpr);
    this.touchControls?.refreshVisibility();
    this.applyGameplayCameraZoom();
    if (this.inkOverlayGfx?.visible && this.inkTimer > 0) {
      const fade = this.inkTimer < 0.7 ? this.inkTimer / 0.7 : 1;
      this.drawInkSplatter(fade);
    }
  }

  private applyGameplayCameraZoom(): void {
    if (!this.cameras?.main) return;
    const dpr = getGameDpr();
    const cssW = Math.max(320, this.scale.width / dpr);
    const cssH = Math.max(240, this.scale.height / dpr);

    if (this.screen === 'playing') {
      const isPortrait = cssH > cssW;
      const baseZoom = isPortrait
        ? Phaser.Math.Clamp(cssW / 560, 0.62, 1.0)
        : Phaser.Math.Clamp(Math.min(cssW / 1040, cssH / 620), 0.56, 1.0);
      const userScale = this.saveData.settings?.cameraZoomScale ?? 1;
      const worldZoom = Phaser.Math.Clamp(baseZoom * userScale, 0.45, 1.25);
      this.cameras.main.setZoom(dpr * worldZoom);
    } else {
      const menuZoom = cssW < 640 ? 0.72 : 1.0;
      this.cameras.main.setZoom(dpr * menuZoom);
    }
  }

  private isAnyModalOpen(): boolean {
    return Boolean(
      this.cutscene?.isOpen() ||
        this.shop?.isOpen() ||
        this.fishDex?.isOpen() ||
        this.evolution?.isOpen() ||
        this.guide?.isOpen() ||
        this.dailyOverlay?.isOpen() ||
        this.settingsOverlay?.isOpen() ||
        this.touchControls?.isEditing()
    );
  }

  private setupInput(): void {
    const kb = this.input.keyboard;
    if (kb) {
      this.cursors = kb.createCursorKeys();
      this.keyW = kb.addKey(Phaser.Input.Keyboard.KeyCodes.W);
      this.keyA = kb.addKey(Phaser.Input.Keyboard.KeyCodes.A);
      this.keyS = kb.addKey(Phaser.Input.Keyboard.KeyCodes.S);
      this.keyD = kb.addKey(Phaser.Input.Keyboard.KeyCodes.D);
      this.keySpace = kb.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);
      this.keySpace.on('down', () => {
        if (this.screen === 'playing' && !this.isAnyModalOpen()) {
          this.triggerDash();
        }
      });
    }

    this.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      if (this.isAnyModalOpen()) return;
      this.pointerActive = true;
      this.pointerScreenX = pointer.x;
      this.pointerScreenY = pointer.y;
    });

    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      if (this.isAnyModalOpen()) return;
      this.audio.unlockAndStartMusic();
      this.pointerActive = true;
      this.pointerScreenX = pointer.x;
      this.pointerScreenY = pointer.y;
      if (this.screen === 'playing') {
        this.triggerDash();
      }
    });
  }

  private isBreachUnlocked(): boolean {
    return (
      this.saveData.ownedItems.includes('ability_breach') ||
      this.saveData.unlockedLevel >= 3 ||
      this.currentLevel.bonusKind === 'sky_breach'
    );
  }

  // ===========================================================================
  // --- CUTE CARTOON FISH SPEECH BUBBLES ---
  // ===========================================================================
  private spawnSpeechBubble(
    target:
      | Phaser.GameObjects.Sprite
      | Phaser.GameObjects.Image
      | Phaser.GameObjects.Container
      | Phaser.GameObjects.Rope,
    text: string,
    isPlayer: boolean,
    durationSec = 1.35
  ): void {
    if (isPlayer) {
      if (this.playerBubbleCooldown > 0) return;
      this.playerBubbleCooldown = 1.45;
      // Replace any previous player bubble so they never stack
      for (let i = this.speechBubbles.length - 1; i >= 0; i--) {
        if (this.speechBubbles[i].isPlayer) {
          this.speechBubbles[i].container.destroy();
          this.speechBubbles.splice(i, 1);
        }
      }
    } else {
      // Limit NPC speech bubbles to 2 at a time so screen stays clean
      const npcCount = this.speechBubbles.filter((b) => !b.isPlayer).length;
      if (npcCount >= 2) return;
    }

    const offsetY = isPlayer ? -54 : -38;
    const container = this.add.container(target.x, target.y + offsetY).setDepth(170);

    const lbl = this.add
      .text(0, 0, text, {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: isPlayer ? '15px' : '13px',
        color: '#0B2340',
      })
      .setOrigin(0.5)
      .setResolution(getGameDpr());

    const padX = 12;
    const padY = 6;
    const bw = Math.max(54, lbl.width + padX * 2);
    const bh = Math.max(24, lbl.height + padY * 2);

    const bg = this.add.graphics();
    bg.fillStyle(isPlayer ? 0xfffce0 : 0xffffff, 0.96);
    bg.fillRoundedRect(-bw / 2, -bh / 2, bw, bh, 11);
    bg.lineStyle(3, 0x0b2340, 1);
    bg.strokeRoundedRect(-bw / 2, -bh / 2, bw, bh, 11);
    // Cute little speech bubble tail
    bg.fillStyle(isPlayer ? 0xfffce0 : 0xffffff, 0.96);
    bg.fillTriangle(-6, bh / 2 - 2, 6, bh / 2 - 2, 0, bh / 2 + 8);
    bg.lineStyle(2.5, 0x0b2340, 1);
    bg.lineBetween(-6, bh / 2, 0, bh / 2 + 8);
    bg.lineBetween(6, bh / 2, 0, bh / 2 + 8);

    container.add([bg, lbl]);
    container.setScale(0.4);
    this.tweens.add({
      targets: container,
      scale: 1,
      duration: 160,
      ease: 'Back.easeOut',
    });

    this.speechBubbles.push({
      container,
      target,
      offsetY,
      life: durationSec,
      maxLife: durationSec,
      isPlayer,
    });
  }

  private updateSpeechBubbles(dt: number): void {
    if (this.playerBubbleCooldown > 0) {
      this.playerBubbleCooldown = Math.max(0, this.playerBubbleCooldown - dt);
    }

    for (let i = this.speechBubbles.length - 1; i >= 0; i--) {
      const b = this.speechBubbles[i];
      b.life -= dt;
      if (b.target && b.target.active) {
        b.container.setPosition(b.target.x, b.target.y + b.offsetY - (b.maxLife - b.life) * 8);
      }
      if (b.life < 0.25) {
        b.container.setAlpha(Math.max(0, b.life / 0.25));
      }
      if (b.life <= 0) {
        b.container.destroy();
        this.speechBubbles.splice(i, 1);
      }
    }

    // Occasional cute NPC fish quips
    if (this.screen === 'playing' && !this.mermaidActive && this.fishes.length > 0) {
      this.npcBubbleTimer -= dt;
      if (this.npcBubbleTimer <= 0) {
        this.npcBubbleTimer = Phaser.Math.FloatBetween(3.0, 5.2);
        const view = this.cameras.main.worldView;
        const onScreen = this.fishes.filter(
          (f) =>
            f.targetObj.x > view.left + 70 &&
            f.targetObj.x < view.right - 70 &&
            f.targetObj.y > view.top + 95 &&
            f.targetObj.y < view.bottom - 60
        );
        if (onScreen.length > 0) {
          const f = Phaser.Utils.Array.GetRandom(onScreen);
          const canBeEaten = this.megaJawTimer > 0 || this.tier >= f.config.tier;
          const quip = f.chasing
            ? Phaser.Utils.Array.GetRandom(['Chomp!', 'Lunch!', 'Gotcha!'])
            : canBeEaten
              ? Phaser.Utils.Array.GetRandom(['Bloop!', 'Whoa!', 'Too big!', 'Swim fast!'])
              : Phaser.Utils.Array.GetRandom(['Bloop!', 'Glub!', 'Nice reef!']);
          this.spawnSpeechBubble(f.targetObj, quip, false, 1.25);
        }
      }
    }
  }

  // ===========================================================================
  // --- SHOP, EVOLUTION TREE & PLAYER CUSTOMIZATION ---
  // ===========================================================================
  public openShop(): void {
    this.audio.unlockAndStartMusic();
    this.audio.playClick();
    this.fishDex.close();
    this.evolution.close();
    this.guide.close();
    this.dailyOverlay.close();
    this.settingsOverlay.close(false);
    this.syncWindowState();
  }

  public closeShop(): void {
    this.shop.close();
    this.hud.setScreen(this.screen, this.saveData);
    this.syncWindowState();
  }

  public openFishDex(): void {
    this.audio.unlockAndStartMusic();
    this.audio.playClick();
    this.shop.close();
    this.evolution.close();
    this.guide.close();
    this.dailyOverlay.close();
    this.settingsOverlay.close(false);
    this.fishDex.open(this.saveData);
    this.syncWindowState();
  }

  public closeFishDex(): void {
    this.fishDex.close();
    this.syncWindowState();
  }

  public openEvolution(): void {
    this.audio.unlockAndStartMusic();
    this.audio.playClick();
    this.shop.close();
    this.fishDex.close();
    this.guide.close();
    this.dailyOverlay.close();
    this.settingsOverlay.close(false);
    this.evolution.open(this.saveData);
    this.syncWindowState();
  }

  public closeEvolution(): void {
    this.evolution.close();
    this.hud.setScreen(this.screen, this.saveData);
    this.syncWindowState();
  }

  public openGuide(): void {
    this.audio.unlockAndStartMusic();
    this.audio.playClick();
    this.shop.close();
    this.fishDex.close();
    this.evolution.close();
    this.dailyOverlay.close();
    this.settingsOverlay.close(false);
    this.guide.open();
    this.syncWindowState();
  }

  public closeGuide(): void {
    this.guide.close();
    this.syncWindowState();
  }

  public openDaily(): void {
    this.audio.unlockAndStartMusic();
    this.audio.playClick();
    this.shop.close();
    this.fishDex.close();
    this.evolution.close();
    this.guide.close();
    this.settingsOverlay.close(false);
    this.dailyOverlay.open(this.saveData);
    this.syncWindowState();
  }

  public closeDaily(): void {
    this.dailyOverlay.close();
    this.syncWindowState();
  }

  public openSettings(): void {
    this.audio.unlockAndStartMusic();
    this.audio.playClick();
    this.shop.close();
    this.fishDex.close();
    this.evolution.close();
    this.guide.close();
    this.dailyOverlay.close();
    if (this.screen === 'playing') {
      this.isPaused = true;
    }
    this.settingsOverlay.open(this.saveData);
    this.syncWindowState();
  }

  public closeSettings(): void {
    this.settingsOverlay.close(true);
  }

  private handleUnlockEvolution(node: EvolutionNodeConfig): boolean {
    if (
      !canUnlockEvolution(node.id, this.saveData.unlockedEvolutions, this.saveData.growthPearls)
    ) {
      return false;
    }
    this.saveData.growthPearls -= node.cost;
    this.saveData.unlockedEvolutions = [...this.saveData.unlockedEvolutions, node.id];
    if (node.isForm) {
      this.saveData.activeEvolutionForm = node.id;
    }
    this.evoBonuses = computeEvolutionBonuses(this.saveData.unlockedEvolutions);
    this.audio.playGrow();
    this.applyPlayerCustomization();
    this.saveRecords();
    this.evolution.updateSave(this.saveData);
    this.hud.applySkinPreview(this.saveData);
    this.syncWindowState();
    return true;
  }

  private handleSelectEvolutionForm(formId: string): void {
    const node = getEvolutionNode(formId);
    if (!node || !node.isForm || !this.saveData.unlockedEvolutions.includes(formId)) {
      return;
    }
    this.saveData.activeEvolutionForm = formId;
    this.audio.playClick();
    this.applyPlayerCustomization();
    this.saveRecords();
    this.evolution.updateSave(this.saveData);
    this.hud.applySkinPreview(this.saveData);
    this.syncWindowState();
  }

  private markFishDiscovered(kind: FishKind, showNotice = true): void {
    if (this.saveData.discoveredFish.includes(kind)) return;
    this.saveData.discoveredFish.push(kind);
    this.fishDex?.updateSave(this.saveData);
    this.saveRecords();
    if (showNotice && this.screen === 'playing') {
      const cfg = FISH_SPECIES[kind];
      this.spawnScorePopup(this.player.x, this.player.y - 42, `NEW FISHDEX: ${cfg.label.toUpperCase()}!`, '#7CF2FF', 22);
    }
  }

  private markVariantDiscovered(entry: FishCatalogEntry, showNotice = true): void {
    if (!this.saveData.discoveredVariants) {
      this.saveData.discoveredVariants = [];
    }
    if (this.saveData.discoveredVariants.includes(entry.dexNumber)) return;
    this.saveData.discoveredVariants.push(entry.dexNumber);
    this.fishDex?.updateSave(this.saveData);
    this.saveRecords();
    if (showNotice && this.screen === 'playing') {
      this.spawnScorePopup(
        this.player.x,
        this.player.y - 44,
        `NEW #${String(entry.dexNumber).padStart(4, '0')}: ${entry.label.toUpperCase()}!`,
        '#FFE66B',
        21
      );
    }
  }

  private handleShopPurchaseOrEquip(item: ShopItemConfig): boolean {
    const owned = new Set(this.saveData.ownedItems);
    if (!owned.has(item.id)) {
      if (this.saveData.pearls < item.price) {
        return false;
      }
      this.saveData.pearls -= item.price;
      owned.add(item.id);
      this.saveData.ownedItems = Array.from(owned);
      this.audio.playPowerup();
    } else {
      this.audio.playClick();
    }

    if (item.category === 'skin') {
      this.saveData.equippedSkin = item.id;
    } else if (item.category === 'hat') {
      this.saveData.equippedHat = item.id;
    } else if (item.category === 'trail') {
      this.saveData.equippedTrail = item.id;
    }

    this.applyPlayerCustomization();
    this.saveRecords();
    this.shop.updateSave(this.saveData);
    this.hud.applySkinPreview(this.saveData);
    this.syncWindowState();
    return true;
  }

  private applyPlayerCustomization(): void {
    const skin = getShopItem(this.saveData.equippedSkin);
    const hat = getShopItem(this.saveData.equippedHat);
    const trail = getShopItem(this.saveData.equippedTrail);

    const skinPattern = skin?.skinPattern ?? 'cadet';
    this.activeSkinAssets = ensurePlayerSkinAssets(
      this,
      skinPattern,
      isMobileDevice() || isFastPerformanceMode()
    );

    let tint = 0xffffff;
    if (skinPattern === 'cadet') {
      const form = this.saveData.activeEvolutionForm;
      if (form === 'evo_form_zephyr') tint = 0x9ef8ff;
      else if (form === 'evo_form_titan') tint = 0xffd785;
      else if (form === 'evo_form_lumina') tint = 0xdec4ff;
    }

    this.equippedSkinTint = tint;
    this.equippedHatId = hat?.id ?? 'hat_none';
    this.equippedCosmeticKey = hat?.cosmeticKey ?? null;
    this.equippedHatFrame = typeof hat?.hatFrame === 'number' ? hat.hatFrame : -1;
    this.equippedTrail = trail?.trailKind ?? 'bubbles';

    if (this.player?.active) {
      if (this.chompingTimer > 0) {
        this.player.play(this.activeSkinAssets.chompAnimKey, true);
      } else {
        const curKey = this.player.anims.currentAnim?.key;
        if (curKey !== this.activeSkinAssets.swimAnimKey) {
          this.player.setTexture(this.activeSkinAssets.swimTexKey, skinPattern === 'cadet' ? 2 : 0);
          this.player.play(this.activeSkinAssets.swimAnimKey);
        }
      }
      this.updatePlayerScale();

      if (this.equippedSkinTint === 0xffffff) {
        this.player.clearTint().setTintMode(Phaser.TintModes.MULTIPLY);
      } else {
        this.player.setTint(this.equippedSkinTint).setTintMode(Phaser.TintModes.MULTIPLY);
      }
    }

    if (this.playerHat?.active) {
      if (this.equippedCosmeticKey) {
        ensureCosmeticsAtlas(this);
        this.playerHat.setTexture(COSMETICS_ATLAS_KEY, this.equippedCosmeticKey);
        this.playerHat.setVisible(true);
      } else if (this.equippedHatFrame >= 0) {
        this.playerHat.setTexture('hats', this.equippedHatFrame);
        this.playerHat.setVisible(true);
      } else {
        this.playerHat.setVisible(false);
      }
    }

    this.hud?.applySkinPreview(this.saveData);
  }

  private updatePlayerEvoVisuals(t: number, dt = 0.016): void {
    if (!this.playerEvoFx || !this.player?.active) return;
    const form = this.saveData.activeEvolutionForm;
    if (((!form || form === EVOLUTION_ROOT_ID) && this.megaJawTimer <= 0) || !this.player.visible) {
      if (this.playerEvoActive) {
        this.playerEvoFx.clear();
        this.playerEvoActive = false;
      }
      return;
    }
    this.evoFxTimer -= dt;
    if (this.playerEvoActive && this.evoFxTimer > 0) return;
    this.evoFxTimer = isFastPerformanceMode() ? 0.042 : isMobileDevice() ? 0.03 : 0;

    this.playerEvoActive = true;
    const g = this.playerEvoFx;
    g.clear();

    const tierH = SIZE_TIERS[this.tier]?.targetHeightPx ?? 54;
    const megaMult = this.megaJawTimer > 0 ? 1.18 : 1.0;
    const r = tierH * 0.56 * megaMult;
    const dir = this.facingRight ? 1 : -1;
    const rad = Phaser.Math.DegToRad(this.player.angle);
    const cos = Math.cos(rad);
    const sin = Math.sin(rad);
    const px = this.player.x;
    const py = this.player.y;

    const toWorld = (lx: number, ly: number): { x: number; y: number } => ({
      x: px + lx * cos - ly * sin,
      y: py + lx * sin + ly * cos,
    });

    if (this.megaJawTimer > 0) {
      g.fillStyle(0xffc659, 0.16);
      g.fillEllipse(px, py, r * 2.65, r * 2.1);
      for (let i = 0; i < 3; i++) {
        const phase = (t * 0.85 + i / 3) % 1;
        const point = toWorld(-dir * r * (0.65 + phase * 1.2), Math.sin(i * 2 + phase * 3) * r * 0.55);
        g.fillStyle(0xffda72, 1 - phase);
        g.fillCircle(point.x, point.y, 1.8 + (1 - phase) * 2.4);
      }
    }

    if (form === 'evo_form_zephyr') {
      // Sweeping electric-cyan sailfin crest + speed aura
      const pulse = 1 + Math.sin(t * 7) * 0.06;
      g.fillStyle(0x4ef4ff, 0.16);
      g.fillCircle(px, py, r * 1.18 * pulse);

      const p1 = toWorld(-dir * r * 0.48, -r * 0.42);
      const p2 = toWorld(-dir * r * 0.08, -r * 1.25 * pulse);
      const p3 = toWorld(dir * r * 0.44, -r * 0.46);
      const p4 = toWorld(-dir * r * 0.1, -r * 0.25);

      g.fillStyle(0x5bf4ff, 0.92);
      g.lineStyle(2.1, 0x0b2340, 1);
      g.beginPath();
      g.moveTo(p1.x, p1.y);
      g.lineTo(p2.x, p2.y);
      g.lineTo(p3.x, p3.y);
      g.lineTo(p4.x, p4.y);
      g.closePath();
      g.fillPath();
      g.strokePath();
    } else if (form === 'evo_form_titan') {
      // Golden-coral apex spiked dorsal crown + warm power aura
      const pulse = 1 + Math.sin(t * 5.5) * 0.07;
      g.fillStyle(0xffc947, 0.18);
      g.fillCircle(px, py, r * 1.22 * pulse);

      const pts = [
        toWorld(-dir * r * 0.56, -r * 0.36),
        toWorld(-dir * r * 0.3, -r * 1.02 * pulse),
        toWorld(-dir * r * 0.06, -r * 0.48),
        toWorld(dir * r * 0.16, -r * 1.1 * pulse),
        toWorld(dir * r * 0.44, -r * 0.38),
      ];
      g.fillStyle(0xffe047, 0.96);
      g.lineStyle(2.1, 0x0b2340, 1);
      g.beginPath();
      g.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < pts.length; i++) g.lineTo(pts[i].x, pts[i].y);
      g.closePath();
      g.fillPath();
      g.strokePath();
    } else if (form === 'evo_form_lumina') {
      // Bioluminescent lavender-aqua halo + orbiting pearl motes
      const pulse = 1 + Math.sin(t * 4.5) * 0.08;
      g.fillStyle(0xd094ff, (0.2 + this.nightFactor * 0.2) * pulse);
      g.fillCircle(px, py, r * 1.32 * pulse);
      g.lineStyle(3, 0xe8ccff, 0.72);
      g.strokeCircle(px, py, r * 1.08 * pulse);

      for (let i = 0; i < 4; i++) {
        const a = t * 2.2 + (i * Math.PI) / 2;
        const ox = px + Math.cos(a) * r * 1.15;
        const oy = py + Math.sin(a) * r * 0.82;
        g.fillStyle(i % 2 === 0 ? 0xffffff : 0x7cf8ff, 0.95);
        g.fillCircle(ox, oy, 4.5);
        g.lineStyle(1.8, 0x0b2340, 0.85);
        g.strokeCircle(ox, oy, 4.5);
      }
    }
  }

  private updatePlayerHatTransform(): void {
    if (!this.playerHat || (!this.equippedCosmeticKey && this.equippedHatFrame < 0)) {
      this.playerHat?.setVisible(false);
      return;
    }
    this.playerHat.setVisible(this.player.visible);
    const tierH = SIZE_TIERS[this.tier]?.targetHeightPx ?? 54;
    const megaMult = this.megaJawTimer > 0 ? 1.18 : 1.0;
    const anchor = getCosmeticAnchor(this.equippedHatId);
    const dir = this.facingRight ? 1 : -1;

    // Account for live hydrodynamic squash/stretch on Pip so hat stays locked to Pip's head
    const stretchX = this.playerBaseScale > 0 ? this.player.scaleX / this.playerBaseScale : 1;
    const stretchY = this.playerBaseScale > 0 ? this.player.scaleY / this.playerBaseScale : 1;
    const t = this.time.now * 0.001;
    const bob = anchor.bobAmp ? Math.sin(t * 5.2) * anchor.bobAmp : 0;

    const localX = dir * tierH * anchor.anchorX * megaMult * stretchX;
    const localY = tierH * anchor.anchorY * megaMult * stretchY + bob;
    const rad = Phaser.Math.DegToRad(this.player.angle);
    const cos = Math.cos(rad);
    const sin = Math.sin(rad);

    this.playerHat.setPosition(
      this.player.x + localX * cos - localY * sin,
      this.player.y + localX * sin + localY * cos
    );
    this.playerHat.setAngle(this.player.angle + anchor.angleOffsetDeg * dir);
    this.playerHat.setFlipX(!this.facingRight);

    const texBaseDim = this.equippedCosmeticKey ? 128 : 512;
    const hatScale = (tierH / texBaseDim) * anchor.scaleMult * megaMult;
    this.playerHat.setScale(hatScale * stretchX, hatScale * stretchY);
    this.playerHat.setAlpha(this.player.alpha);
  }

  // ===========================================================================
  // --- SCREEN TRANSITIONS ---
  // ===========================================================================
  public openTitle(): void {
    this.marker?.clear();
    this.captive?.setVisible(false);
    this.audio.unlockAndStartMusic();
    this.audio.playClick();
    this.cutscene.close();
    this.shop.close();
    this.fishDex.close();
    this.evolution.close();
    this.settingsOverlay.close(false);
    this.isPaused = false;
    this.clearCompanion();
    this.screen = 'title';
    this.touchControls.setPlaying(false);
    this.inkOverlayGfx.setVisible(false);
    this.applyBiomeTheme(LEVELS[0]);
    this.hud.setScreen('title', this.saveData);
    this.applyGameplayCameraZoom();
    this.syncWindowState();
  }

  public openMap(): void {
    this.marker?.clear();
    this.captive?.setVisible(false);
    this.audio.unlockAndStartMusic();
    this.audio.playClick();
    this.cutscene.close();
    this.shop.close();
    this.fishDex.close();
    this.evolution.close();
    this.settingsOverlay.close(false);
    this.isPaused = false;
    this.clearCompanion();
    this.screen = 'map';
    this.touchControls.setPlaying(false);
    this.inkOverlayGfx.setVisible(false);
    this.hud.refreshMapData(this.saveData, this.currentLevel.id);
    this.hud.preloadAllMapBackgrounds();
    this.hud.setScreen('map', this.saveData);
    this.applyGameplayCameraZoom();
    this.syncWindowState();
  }

  public startDailyChallenge(daily?: DailyChallengeConfig): void {
    const cfg = daily ?? getDailyChallenge();
    this.gameMode = 'daily';
    this.activeDaily = cfg;
    this.endlessWave = 1;
    this.endlessWaveKills = 0;
    this.endlessWaveTarget = 13;
    this.startModeRun(cfg.level, false, true);
    this.audio.playDailyStart();
  }

  public startEndlessSurvival(): void {
    this.gameMode = 'endless';
    this.activeDaily = null;
    this.endlessWave = 1;
    this.endlessWaveKills = 0;
    const waveCfg = getEndlessWaveConfig(1);
    this.endlessWaveTarget = waveCfg.fishQuota;
    this.startModeRun(buildEndlessLevelConfig(1), false, true);
    this.audio.playWaveStart(1);
  }

  private advanceEndlessWave(): void {
    const prevWaveCfg = getEndlessWaveConfig(this.endlessWave);
    const pearlReward = prevWaveCfg.pearlBonus;
    this.saveData.pearls += pearlReward;
    this.levelPearlsEarned += pearlReward;

    this.endlessWave += 1;
    this.endlessWaveKills = 0;
    const nextWaveCfg = getEndlessWaveConfig(this.endlessWave);
    this.endlessWaveTarget = nextWaveCfg.fishQuota;

    // Heal +1 heart every 3 waves (up to max)
    const maxLives = MAX_LIVES + this.evoBonuses.bonusMaxLives;
    if (this.endlessWave % 3 === 1 && this.lives < maxLives) {
      this.lives = Math.min(maxLives, this.lives + 1);
      this.spawnScorePopup(this.player.x, this.player.y - 64, '+1 HEART!', '#FF6B9D', 26);
    }

    this.currentLevel = buildEndlessLevelConfig(this.endlessWave);
    this.difficultyProfile = getDifficultyProfile(this.currentLevel, 'endless', this.endlessWave);
    this.applyBiomeTheme(this.currentLevel);

    this.whirlpoolSpawnTimer =
      this.currentLevel.whirlpoolInterval > 0 ? Math.min(this.whirlpoolSpawnTimer, 5.5) : 9999;
    this.subSpawnTimer =
      this.currentLevel.subInterval > 0 ? Math.min(this.subSpawnTimer, 6.5) : 9999;

    this.audio.playWaveStart(this.endlessWave);
    this.spawnBubbleBurst(this.player.x, this.player.y, 18, 0xffe047);
    this.hud.showBanner(
      `WAVE ${this.endlessWave}: ${nextWaveCfg.title.toUpperCase()}! (+${pearlReward} PEARLS)`,
      nextWaveCfg.isBossWave ? '#FF5C8A' : '#FF9E3D'
    );
    this.spawnSpeechBubble(this.player, `Wave ${this.endlessWave}!`, true, 1.35);

    if (nextWaveCfg.isBossWave && nextWaveCfg.boss) {
      this.bossDefeated = false;
      this.startBossFight(nextWaveCfg.boss);
    }

    // Save best wave immediately on milestone
    if (this.endlessWave > (this.saveData.endlessBestWave ?? 0)) {
      this.saveData.endlessBestWave = this.endlessWave;
      this.saveRecords();
    }
    this.syncWindowState();
  }

  public startGame(levelId?: number, withSkyDrop = false, skipCutscene = false): void {
    this.gameMode = 'campaign';
    this.activeDaily = null;
    this.endlessWave = 1;
    this.endlessWaveKills = 0;
    this.endlessWaveTarget = 13;
    const targetId = levelId ?? this.hud.getSelectedLevelId() ?? 1;
    this.startModeRun(getLevelConfig(targetId), withSkyDrop, skipCutscene);
  }

  private startModeRun(levelConfig: LevelConfig, withSkyDrop: boolean, skipCutscene: boolean): void {
    this.audio.unlockAndStartMusic();
    this.audio.playClick();
    this.cutscene.close();
    this.shop.close();
    this.fishDex.close();
    this.evolution.close();
    this.guide.close();
    this.dailyOverlay.close();
    this.settingsOverlay.close(false);

    this.evoBonuses = computeEvolutionBonuses(this.saveData.unlockedEvolutions);
    this.perfWarmupTimer = 1.5;
    this.perfLowFrames = 0;
    this.envGfxTimer = 0;
    this.floraGfxTimer = 0;

    this.mission = this.gameMode === 'campaign' ? CampaignMission.forLevel(levelConfig) : null;
    this.marker.clear();
    this.captive.setVisible(false);
    const growthScale = this.mission ? 0.68
      : this.gameMode === 'campaign' && levelConfig.boss ? 0.8 : 1;
    this.currentLevel = growthScale === 1 ? levelConfig
      : { ...levelConfig, goalGrowth: Math.round(levelConfig.goalGrowth * growthScale) };
    if (this.mission) {
      this.captive.setTexture(this.mission.texture);
      this.captive.setScale(65 / Math.max(this.captive.width, this.captive.height));
    }
    if (levelConfig.boss) this.loadBossMotion(levelConfig.boss);
    this.difficultyProfile = getDifficultyProfile(
      this.currentLevel,
      this.gameMode,
      this.endlessWave,
      this.activeDaily
    );
    this.applyBiomeTheme(this.currentLevel);

    this.screen = 'playing';
    this.victory = false;
    this.isPaused = false;
    this.score = 0;
    const baseLives =
      this.gameMode === 'daily' && this.activeDaily?.maxLivesOverride
        ? this.activeDaily.maxLivesOverride
        : MAX_LIVES + this.evoBonuses.bonusMaxLives;
    this.lives = baseLives;
    this.tier = this.currentLevel.isBonus ? 1 : 0;
    this.growth = 0;
    this.combo = 0;
    this.comboTimer = 0;
    this.frenzyMeter = 0;
    this.fishEaten = 0;
    this.levelPearlsEarned = 0;
    this.levelGrowthPearlsEarned = 0;
    this.bonusTimer = this.currentLevel.bonusDuration ?? 0;
    this.bonusPearlSpawnTimer = 0.5;
    this.skyPearlTimer = 0.8;
    this.megaJawSpawnCooldown = 28;

    this.tutorialActive = false;
    this.tutorialStep = 4;
    this.tutorialStepTimer = 0;
    this.tutorialCompleteDelay = 0;
    this.tutorialDistMoved = 0;
    this.tutorialDashed = false;
    this.tutorialPredatorSpawned = false;
    this.hud.hideTutorialPrompt(true);

    this.dashTimer = 0;
    this.dashCooldown = 0;
    this.invulnTimer = 1.6;
    this.hurtBlinkTimer = 0;
    this.frenzyTimer = this.currentLevel.bonusKind === 'sky_breach' ? 99 : 0;
    this.megaJawTimer = 0;
    this.hasShield = this.evoBonuses.startWithShield;
    this.chompingTimer = 0;
    this.chompPopTimer = 0;
    this.flipSquashTimer = 0;
    this.airborne = false;
    this.airSpin = 0;
    this.skyDropping = false;
    this.skyDropSplashed = false;
    this.shockTimer = 0;
    this.poisonTimer = 0;
    this.inkTimer = 0;
    this.chestStunTimer = 0;
    this.inkOverlayGfx.setVisible(false);
    this.bossDefeated = false;
    this.mermaidActive = false;

    this.whirlpoolSpawnTimer = this.currentLevel.whirlpoolInterval > 0 ? 7.0 : 9999;
    this.subSpawnTimer = this.currentLevel.subInterval > 0 ? 8.0 : 9999;
    this.powerupSpawnTimer = this.currentLevel.isBonus ? 3.5 : 7.0;
    this.fishSpawnTimer = 0;

    // Higher tier thresholds and longer levels already scale the challenge.
    // Keep the first size upgrade within reach of the starting school.
    if (this.gameMode === 'campaign' && levelConfig.id <= MAIN_LEVEL_COUNT) {
      this.difficultyProfile.growthMult = 1.8 + (levelConfig.mapId - 1) * 0.29;
    }

    this.clearDynamicEntities();

    // Reset Pip
    const startY = this.currentLevel.bonusKind === 'sky_breach' ? WATER_SURFACE_Y + 140 : WORLD_HEIGHT * 0.48;
    this.player.setPosition(WORLD_WIDTH * 0.5, startY);
    if (this.gameMode === 'campaign') {
      this.companion = ReefCompanion.forLevel(this, this.currentLevel.id, this.player.x, startY);
    }
    this.player.setOrigin(0.5, 0.5);
    this.player.setAlpha(1);
    this.player.setAngle(0);
    this.playerVx = 0;
    this.playerVy = 0;
    this.facingRight = true;
    this.player.setFlipX(false);
    this.applyPlayerCustomization();
    this.player.setTexture(
      this.activeSkinAssets.swimTexKey,
      this.activeSkinAssets.frameScaleMult === 1 ? 2 : 0
    );
    this.player.play(this.activeSkinAssets.swimAnimKey);
    this.updatePlayerScale();
    this.updatePlayerHatTransform();

    this.shieldBubble.setVisible(false);
    this.cameras.main.centerOn(this.player.x, this.player.y);

    this.seedInitialFish();
    this.spawnStarterPreyNearPlayer();
    this.spawnSeabedClams();
    this.spawnPearlChests();

    if (this.currentLevel.allowBreach) {
      this.spawnSkyPearlArc(this.player.x + 120);
      this.spawnSkyPearlArc(this.player.x - 380);
      this.spawnSkyPearlArc(this.player.x + 520);
      this.swooperSpawnTimer = this.currentLevel.id === 1 ? 10.0 : 3.5;
      const initialSwoopers = this.currentLevel.id === 1 ? 0 : 2;
      for (let i = 0; i < initialSwoopers; i++) {
        this.spawnSwooper(true);
      }
    }

    this.hud.setScreen('playing', this.saveData);

    const hasStoryCutscene =
      !skipCutscene &&
      this.gameMode === 'campaign' &&
      this.currentLevel.cutsceneBeats &&
      this.currentLevel.cutsceneBeats.length > 0;

    if (hasStoryCutscene) {
      this.pendingSkyDropAfterCutscene = withSkyDrop;
      this.touchControls.setPlaying(false);
      this.cutscene.open(this.currentLevel, this.saveData.fishName);
      this.syncWindowState();
    } else {
      this.beginActiveGameplay(withSkyDrop);
    }
  }

  private beginActiveGameplay(withSkyDrop: boolean): void {
    this.pendingSkyDropAfterCutscene = false;
    if (this.screen !== 'playing') return;
    this.pointerActive = false;
    this.applyGameplayCameraZoom();
    this.touchControls.setPlaying(true);

    // Smooth underwater dive-in camera settle preserving mobile & user zoom scale
    const targetZoom = this.cameras.main.zoom;
    this.tweens.killTweensOf(this.cameras.main);
    this.cameras.main.setZoom(targetZoom * 1.14);
    this.tweens.add({
      targets: this.cameras.main,
      zoom: targetZoom,
      duration: 540,
      ease: 'Cubic.easeOut',
    });

    if (this.gameMode === 'endless') {
      const waveCfg = getEndlessWaveConfig(this.endlessWave);
      this.hud.showBanner(
        `ENDLESS WAVE ${this.endlessWave}: ${waveCfg.title.toUpperCase()}!`,
        '#FF9E3D'
      );
    } else if (this.gameMode === 'daily' && this.activeDaily) {
      this.hud.showBanner(
        `DAILY: ${this.activeDaily.title.toUpperCase()} • ${this.activeDaily.modifierName}!`,
        this.activeDaily.badgeColor
      );
    } else if (this.mission) {
      this.hud.showBanner(missionHint(this.currentLevel.id), '#7CFFF1');
    } else if (this.currentLevel.id !== 1) {
      const titlePrefix = isBranchBonusLevelId(this.currentLevel.id)
        ? 'SIDE BONUS'
        : isPathDotLevelId(this.currentLevel.id)
          ? 'PATH STAGE'
          : this.currentLevel.isBonus
            ? 'BONUS ROUND'
            : `MAP ${this.currentLevel.mapId} • LVL ${this.currentLevel.id}`;
      this.hud.showBanner(
        `${titlePrefix}: ${this.currentLevel.name.toUpperCase()}!`,
        this.currentLevel.badgeColor
      );
    }

    if (this.companion) {
      this.spawnSpeechBubble(this.companion.sprite, this.companion.instruction, false, 4);
    }

    if (this.gameMode === 'campaign' && this.currentLevel.id === 1) {
      this.tutorialActive = true;
      this.tutorialStep = 0;
      this.tutorialStepTimer = 0;
      this.tutorialCompleteDelay = 0;
      this.tutorialDistMoved = 0;
      this.tutorialPrevX = this.player.x;
      this.tutorialPrevY = this.player.y;
      this.tutorialDashed = false;
      this.tutorialPredatorSpawned = false;
      this.hud.showTutorialPrompt(
        'SWIM',
        'Move your mouse or finger to swim!',
        '1/4',
        0x3ba8e6
      );
    } else {
      this.tutorialActive = false;
      this.tutorialStep = 4;
      this.hud.hideTutorialPrompt(true);
    }

    if (withSkyDrop) {
      this.startSkyDropRespawn(WORLD_WIDTH * 0.5);
    } else if (!this.tutorialActive) {
      this.spawnSpeechBubble(
        this.player,
        this.gameMode === 'endless'
          ? 'Bring on Wave 1!'
          : this.gameMode === 'daily'
            ? 'Daily Challenge!'
            : this.currentLevel.bonusKind === 'sky_breach'
              ? 'Dash up to jump!'
              : "Let's CHOMP!",
        true,
        1.6
      );
    }
    this.syncWindowState();
  }

  /**
   * Drops Cadet Finny back into the ocean from the sky with a splash, bubbles,
   * and brief invulnerability blink (triggered on life loss respawn & Try Again).
   */
  public startSkyDropRespawn(targetX?: number): void {
    const dropX = Phaser.Math.Clamp(targetX ?? this.player.x, 180, WORLD_WIDTH - 180);
    this.skyDropping = true;
    this.skyDropSplashed = false;
    this.airborne = false;
    this.airSpin = 0;
    this.dashTimer = 0;
    this.shockTimer = 0;
    this.poisonTimer = 0;
    this.inkTimer = 0;
    this.chestStunTimer = 0;
    this.inkOverlayGfx.setVisible(false);
    this.invulnTimer = Math.max(this.invulnTimer, 2.8);
    this.hurtBlinkTimer = Math.max(this.hurtBlinkTimer, 2.8);

    // Ensure sky & wave surface are visible during the sky-drop even on deep levels
    this.skyBgGfx.setVisible(true);
    this.waveLineGfx.setVisible(true);
    this.cameras.main.setBounds(0, SKY_TOP_Y, WORLD_WIDTH, WORLD_HEIGHT - SKY_TOP_Y);

    // Place Finny high in the sky above the ocean surface
    this.player.setPosition(dropX, WATER_SURFACE_Y - 255);
    this.playerVx = 0;
    this.playerVy = 125;
    this.player.setAngle(this.facingRight ? 58 : -58);
    this.applyPlayerCustomization();
    this.updatePlayerHatTransform();
    this.cameras.main.centerOn(dropX, WATER_SURFACE_Y - 40);

    // Nudge any nearby predators away from the splashdown zone for a fair respawn
    for (const f of this.fishes) {
      if (f.config.predator && Math.abs(f.targetObj.x - dropX) < 340) {
        const pushDir = f.targetObj.x >= dropX ? 1 : -1;
        f.vx = pushDir * Math.max(260, f.config.speedMax);
        f.chasing = false;
        if (f.alertIcon) {
          f.alertIcon.destroy();
          f.alertIcon = null;
        }
      }
    }

    this.spawnSpeechBubble(
      this.player,
      Phaser.Utils.Array.GetRandom(['Cannonball!', 'Incoming!', 'Wheee!']),
      true,
      1.15
    );
  }

  private spawnWaterSplashCrown(x: number, surfaceY: number): void {
    // Expanding cartoon splash ring at surface
    const ring = this.add
      .ellipse(x, surfaceY + 2, 46, 14, 0xffffff, 0.72)
      .setStrokeStyle(3.5, 0x9bf9ff, 0.95)
      .setDepth(139);
    this.tweens.add({
      targets: ring,
      scaleX: 3.1,
      scaleY: 2.0,
      alpha: 0,
      duration: 460,
      ease: 'Cubic.easeOut',
      onComplete: () => ring.destroy(),
    });

    // Arcing cartoon water droplets leaping up into the air
    for (let i = -4; i <= 4; i++) {
      const dropX = x + i * 11;
      const drop = this.add
        .circle(dropX, surfaceY, Phaser.Math.FloatBetween(5, 9), i % 2 === 0 ? 0xffffff : 0x9bf9ff, 0.95)
        .setStrokeStyle(2, 0x101c3a, 0.85)
        .setDepth(140);
      const peakX = dropX + i * 24 + Phaser.Math.Between(-8, 8);
      const peakY = surfaceY - Phaser.Math.Between(56, 128) + Math.abs(i) * 8;
      this.tweens.add({
        targets: drop,
        x: peakX,
        y: peakY,
        scale: 0.35,
        alpha: 0,
        duration: Phaser.Math.Between(360, 560),
        ease: 'Quad.easeOut',
        onComplete: () => drop.destroy(),
      });
    }
  }

  private clearDynamicEntities(): void {
    this.clearCompanion();
    for (const f of this.fishes) {
      f.alertIcon?.destroy();
      if (f.rig) f.rig.destroy();
      else if (f.spriteRig) f.spriteRig.destroy();
      else f.sprite?.destroy();
    }
    this.fishes = [];

    this.clearClams();
    this.clearPearlChests();

    for (const b of this.speechBubbles) b.container.destroy();
    this.speechBubbles = [];

    for (const w of this.whirlpools) w.sprite.destroy();
    this.whirlpools = [];

    for (const s of this.submarines) s.sprite.destroy();
    this.submarines = [];

    for (const d of this.depthCharges) {
      d.blinkRing.destroy();
      d.sprite.destroy();
    }
    this.depthCharges = [];

    for (const sw of this.swoopers) sw.visual.destroy();
    this.swoopers = [];

    for (const bp of this.bossProjectiles) bp.gfx.destroy();
    this.bossProjectiles = [];

    for (const p of this.powerups) {
      p.glow.destroy();
      p.sprite.destroy();
    }
    this.powerups = [];

    for (const prl of this.pearls) {
      prl.glow.destroy();
      prl.sprite.destroy();
    }
    this.pearls = [];

    for (const orb of this.stunOrbs) {
      orb.glow.destroy();
      orb.sprite.destroy();
    }
    this.stunOrbs = [];

    if (this.boss) {
      this.boss.sprite.destroy();
      this.boss.shieldGfx.destroy();
      this.boss.telegraphGfx.destroy();
      this.boss.stunStarsText.destroy();
      this.boss = null;
    }

    if (this.mermaidVisual) {
      this.mermaidVisual.destroy();
      this.mermaidVisual = null;
    }

    this.activeScorePopups = 0;
    this.evoFxTimer = 0;
  }

  // ===========================================================================
  // --- FISH SPAWNING (14 ICONIC RASTER + 1,104 RIGGED PROCEDURAL SPECIES) ---
  // ===========================================================================
  private static readonly RARE_BASE_SPECIES = new Set<FishKind>([
    'seahorse',
    'lanternfish',
    'electric_ray',
    'lionfish',
    'octopus',
    'swordfish',
  ]);

  private pickFishByTier(targetTier: number, allowPredator: boolean): FishKind {
    const pool = this.currentLevel.biomeFish.filter((k) => {
      const sp = FISH_SPECIES[k];
      if (!allowPredator && sp.predator) return false;
      return sp.tier === targetTier;
    });
    if (pool.length > 0) {
      // Weight exotic/special species ~4x rarer than common reef fish when both exist
      let totalWeight = 0;
      const weights = pool.map((k) => {
        const w = ReefScene.RARE_BASE_SPECIES.has(k) ? 0.25 : 1.0;
        totalWeight += w;
        return w;
      });
      let r = Math.random() * totalWeight;
      for (let i = 0; i < pool.length; i++) {
        r -= weights[i];
        if (r <= 0) return pool[i];
      }
      return pool[pool.length - 1];
    }
    const fallback = this.currentLevel.biomeFish.filter((k) => !FISH_SPECIES[k].predator);
    return fallback.length > 0 ? Phaser.Utils.Array.GetRandom(fallback) : 'minnow';
  }

  private prewarmBiomeAtlas(levelId: number): void {
    const entries: FishCatalogEntry[] = [];
    for (let t = 0; t <= 2; t++) {
      const count = t === 0 ? 5 : t === 1 ? 4 : 3;
      for (let i = 0; i < count; i++) {
        entries.push(pickProceduralFishForBiome(levelId, t, t === 2));
      }
    }
    this.prewarmedBiomeRoster = entries;
  }

  private seedInitialFish(): void {
    this.prewarmBiomeAtlas(this.currentLevel.id);
    const isTutorialLevel = this.screen === 'playing' && this.currentLevel.id === 1;
    const lowCap = isFastPerformanceMode();
    const mobile = isMobileDevice();
    const tier0Count = isTutorialLevel ? (lowCap ? 6 : mobile ? 7 : 9) : lowCap ? 5 : mobile ? 7 : 8;
    for (let i = 0; i < tier0Count; i++) {
      this.spawnProceduralFish(0, false, true);
    }
    const tier1Count = lowCap ? 2 : mobile ? 3 : 4;
    for (let i = 0; i < tier1Count; i++) {
      if (i % 2 === 0) this.spawnFish(this.pickFishByTier(1, false), true);
      else this.spawnProceduralFish(1, false, true);
    }
    if (!this.currentLevel.isBonus) {
      const tier2Count = isTutorialLevel ? 1 : 2;
      for (let i = 0; i < tier2Count; i++) {
        this.spawnProceduralFish(2, false, true);
      }
      if (!isTutorialLevel) {
        const predPool = this.currentLevel.biomeFish.filter(
          (k) => FISH_SPECIES[k].predator && k !== 'shark'
        );
        const predCount = Math.max(0, Math.min(2, this.currentLevel.maxPredators));
        for (let i = 0; i < predCount; i++) {
          if (i % 2 === 0) {
            const kind = predPool.length > 0 ? predPool[i % predPool.length] : 'barracuda';
            this.spawnFish(kind, true);
          } else {
            this.spawnProceduralFish(2, true, true);
          }
        }
        if (this.currentLevel.hasSharks) {
          this.spawnFish('shark', true);
        }
      }
    }
  }

  private spawnStarterPreyNearPlayer(): void {
    for (let i = 0; i < 4; i++) {
      const angle = (i / 4) * Math.PI * 2 + 0.35;
      const dist = Phaser.Math.Between(175, 295);
      const x = Phaser.Math.Clamp(this.player.x + Math.cos(angle) * dist, 140, WORLD_WIDTH - 140);
      const y = Phaser.Math.Clamp(
        this.player.y + Math.sin(angle) * dist,
        WATER_SURFACE_Y + 60,
        WORLD_HEIGHT - SEABED_MARGIN - 60
      );
      const entry = pickProceduralFishForBiome(this.currentLevel.id, 0, false);
      this.spawnProceduralFishAt(entry, x, y, i % 2 === 0 ? 1 : -1);
    }
  }

  private spawnFish(kind: FishKind, anywhere = false): void {
    const dir = Math.random() < 0.5 ? 1 : -1;
    let x: number;
    if (anywhere) {
      x = Phaser.Math.Between(120, WORLD_WIDTH - 120);
      if (FISH_SPECIES[kind].predator && Math.abs(x - this.player.x) < 480) {
        x =
          x < this.player.x
            ? Math.max(120, this.player.x - 540)
            : Math.min(WORLD_WIDTH - 120, this.player.x + 540);
      }
    } else {
      const view = this.cameras.main.worldView;
      const margin = 130;
      x =
        dir === 1
          ? Math.max(40, view.left - margin)
          : Math.min(WORLD_WIDTH - 40, view.right + margin);
    }
    const y = Phaser.Math.Between(WATER_SURFACE_Y + 45, WORLD_HEIGHT - SEABED_MARGIN - 45);
    this.spawnFishAt(kind, x, y, dir);
  }

  private spawnProceduralFish(targetTier: number, allowPredator: boolean, anywhere = false): void {
    let entry: FishCatalogEntry;
    if (isFastPerformanceMode() && this.prewarmedBiomeRoster.length > 0) {
      const matches = this.prewarmedBiomeRoster.filter(
        (e) => e.tier === targetTier && (allowPredator ? true : !e.predator)
      );
      if (matches.length > 0) {
        entry = matches[Math.floor(Math.random() * matches.length)];
      } else {
        entry = pickProceduralFishForBiome(this.currentLevel.id, targetTier, allowPredator);
      }
    } else {
      entry = pickProceduralFishForBiome(this.currentLevel.id, targetTier, allowPredator);
    }
    const dir = Math.random() < 0.5 ? 1 : -1;
    let x: number;
    if (anywhere) {
      x = Phaser.Math.Between(120, WORLD_WIDTH - 120);
      if (entry.predator && Math.abs(x - this.player.x) < 480) {
        x =
          x < this.player.x
            ? Math.max(120, this.player.x - 540)
            : Math.min(WORLD_WIDTH - 120, this.player.x + 540);
      }
    } else {
      const view = this.cameras.main.worldView;
      const margin = 130;
      x =
        dir === 1
          ? Math.max(40, view.left - margin)
          : Math.min(WORLD_WIDTH - 40, view.right + margin);
    }
    const y = Phaser.Math.Between(WATER_SURFACE_Y + 45, WORLD_HEIGHT - SEABED_MARGIN - 45);
    this.spawnProceduralFishAt(entry, x, y, dir);
  }

  private spawnFishAt(kind: FishKind, x: number, y: number, dir: number): void {
    const cfg = FISH_SPECIES[kind];
    const currentHeightPx = getRelativeFishTargetHeight(cfg.tier, this.tier, cfg.targetHeightPx);
    const scale = currentHeightPx / cfg.opaqueHeightPx;
    const depth = cfg.predator ? 115 : 95;

    let sprite: Phaser.GameObjects.Sprite | null = null;
    let spriteRig: RiggedSpriteFish | null = null;
    let targetObj:
      | Phaser.GameObjects.Sprite
      | Phaser.GameObjects.Image
      | Phaser.GameObjects.Container
      | Phaser.GameObjects.Rope;

    if (cfg.animKey) {
      sprite = this.add.sprite(x, y, cfg.textureKey, 2).setOrigin(0.5, 0.5);
      sprite.play(cfg.animKey);
      sprite.setScale(scale);
      sprite.setFlipX(dir < 0);
      sprite.setDepth(depth);
      targetObj = sprite;
    } else {
      spriteRig = new RiggedSpriteFish(
        this,
        x,
        y,
        cfg.textureKey,
        depth,
        scale,
        dir
      );
      targetObj = spriteRig.mesh;
    }

    const speed = Phaser.Math.FloatBetween(cfg.speedMin, cfg.speedMax);
    this.fishes.push({
      sprite,
      rig: null,
      spriteRig,
      targetObj,
      config: cfg,
      catalogEntry: null,
      vx: dir * speed,
      vy: 0,
      dir,
      baseY: y,
      bobPhase: Phaser.Math.FloatBetween(0, Math.PI * 2),
      bobAmp: kind === 'seahorse' ? 3 : cfg.predator ? 2 : 4,
      chasing: false,
      fleeing: false,
      alertIcon: null,
      baseScale: scale,
      currentHeightPx,
      panicTimer: 0,
      kinematics: createSwimKinematics(Phaser.Math.FloatBetween(0, Math.PI * 2)),
    });
  }

  private spawnProceduralFishAt(entry: FishCatalogEntry, x: number, y: number, dir: number): void {
    const depth = entry.predator ? 115 : 95;
    const texKey =
      entry.spriteKey && this.textures.exists(entry.spriteKey) ? entry.spriteKey : 'fish_chromis';
    const opaqueH = Math.max(64, entry.opaqueHeightPx ?? 256);
    const opaqueW = Math.max(64, entry.opaqueWidthPx ?? 320);
    const currentHeightPx = getRelativeFishTargetHeight(entry.tier, this.tier, entry.targetHeightPx);
    const scale = currentHeightPx / opaqueH;

    let sprite: Phaser.GameObjects.Sprite | null = null;
    let spriteRig: RiggedSpriteFish | null = null;
    let targetObj:
      | Phaser.GameObjects.Sprite
      | Phaser.GameObjects.Image
      | Phaser.GameObjects.Container
      | Phaser.GameObjects.Rope;

    if (entry.animKey && this.anims.exists(entry.animKey)) {
      sprite = this.add.sprite(x, y, texKey, 2).setOrigin(0.5, 0.5);
      sprite.play(entry.animKey);
      sprite.setScale(scale);
      sprite.setFlipX(dir < 0);
      sprite.setDepth(depth);
      targetObj = sprite;
    } else {
      spriteRig = new RiggedSpriteFish(
        this,
        x,
        y,
        texKey,
        depth,
        scale,
        dir
      );
      targetObj = spriteRig.mesh;
    }

    const speed = Phaser.Math.FloatBetween(entry.speedMin, entry.speedMax);

    const synthConfig: FishSpeciesConfig = {
      kind: 'minnow',
      label: entry.label,
      bio: entry.bio,
      iconFile: entry.iconFile ?? 'assets/sprites/fish_chromis.png',
      textureKey: texKey,
      animKey: entry.animKey,
      tier: entry.tier,
      predator: entry.predator,
      statusEffect: entry.statusEffect,
      score: entry.score,
      growth: entry.growth,
      targetHeightPx: entry.targetHeightPx,
      opaqueHeightPx: opaqueH,
      opaqueWidthPx: opaqueW,
      speedMin: entry.speedMin,
      speedMax: entry.speedMax,
      chaseSpeed: entry.chaseSpeed,
      detectRadius: entry.detectRadius,
      loseInterestRadius: entry.loseInterestRadius,
    };

    this.fishes.push({
      sprite,
      rig: null,
      spriteRig,
      targetObj,
      config: synthConfig,
      catalogEntry: entry,
      vx: dir * speed,
      vy: 0,
      dir,
      baseY: y,
      bobPhase: Phaser.Math.FloatBetween(0, Math.PI * 2),
      bobAmp: entry.predator ? 2 : 4,
      chasing: false,
      fleeing: false,
      alertIcon: null,
      baseScale: scale,
      currentHeightPx,
      panicTimer: 0,
      kinematics: createSwimKinematics(Phaser.Math.FloatBetween(0, Math.PI * 2)),
    });
  }

  private updatePlayerScale(): void {
    const tierCfg = SIZE_TIERS[this.tier] ?? SIZE_TIERS[0];
    const megaBoost = this.megaJawTimer > 0 ? 1.24 : 1.0;
    this.playerBaseScale =
      (tierCfg.targetHeightPx / PLAYER_BASE_OPAQUE_H) *
      megaBoost *
      this.activeSkinAssets.frameScaleMult;
    this.player.setScale(this.playerBaseScale);
  }

  private triggerDash(): void {
    if (this.dashCooldown > 0 && this.frenzyTimer <= 0) return;
    this.dashTimer = PLAYER_DASH_DURATION;
    this.dashCooldown =
      this.frenzyTimer > 0 ? 0.28 : PLAYER_DASH_COOLDOWN * this.evoBonuses.dashCooldownMult;
    this.audio.playDash();

    if (this.tutorialActive && this.tutorialStep === 2 && this.tutorialCompleteDelay <= 0) {
      this.tutorialDashed = true;
    }

    const tailOffset = this.facingRight ? -42 : 42;
    this.spawnBubbleBurst(this.player.x + tailOffset, this.player.y, 7, 0xbcf7ff);
  }

  // ===========================================================================
  // --- MAIN SIMULATION LOOP ---
  // ===========================================================================
  public update(_time: number, deltaMs: number): void {
    if (this.isPaused) return;
    const dt = Math.min(deltaMs / 1000, 0.05);

    // Lightweight adaptive performance governor in 'auto' mode during active gameplay
    if (
      this.screen === 'playing' &&
      (this.saveData.settings?.qualityMode ?? 'auto') === 'auto' &&
      !this.cutscene?.isOpen() &&
      !this.shop?.isOpen() &&
      !this.fishDex?.isOpen() &&
      !this.evolution?.isOpen() &&
      !this.settingsOverlay?.isOpen()
    ) {
      if (this.perfWarmupTimer > 0) {
        this.perfWarmupTimer -= dt;
      } else if (!isFastPerformanceMode()) {
        if (deltaMs > 26) {
          this.perfLowFrames += 1;
          this.envGfxTimer = Math.max(this.envGfxTimer, 0.09);
          this.floraGfxTimer = Math.max(this.floraGfxTimer, 0.11);
          if (this.perfLowFrames >= 24) {
            setAdaptiveLowPerf(true);
            this.updateParticleVisibility();
          }
        } else {
          this.perfLowFrames = Math.max(0, this.perfLowFrames - 2);
        }
      }
    }

    this.stepSimulation(dt);
  }

  public stepSimulation(dt: number, forceEnvRedraw = false): void {
    const t = this.time.now * 0.001;

    // Skip heavy world/background simulation while full-screen Map covers the viewport
    if (this.screen === 'map') {
      this.syncWindowState();
      return;
    }

    const modalCoversCanvas =
      this.shop?.isOpen() || this.fishDex?.isOpen() || this.evolution?.isOpen();
    if (!modalCoversCanvas) {
      this.updateEnvironment(dt, t, forceEnvRedraw);
      this.updateSpeechBubbles(dt);
    }

    if (this.screen === 'title') {
      if (modalCoversCanvas) {
        this.syncWindowState();
        return;
      }
      const prevX = this.player.x;
      const prevY = this.player.y;
      const demoX = WORLD_WIDTH * 0.5 + Math.cos(t * 0.55) * 260;
      const demoY = WORLD_HEIGHT * 0.48 + Math.sin(t * 1.1) * 75;
      const vx = (demoX - prevX) / Math.max(0.016, dt);
      const vy = (demoY - prevY) / Math.max(0.016, dt);
      this.player.setPosition(demoX, demoY);
      const nowRight = vx >= 0;
      if (nowRight !== this.facingRight) {
        this.facingRight = nowRight;
        this.player.setFlipX(!this.facingRight);
        this.playerKinematics.flipSquash = 1;
      }
      const kin = stepSwimKinematics(this.playerKinematics, vx, vy, this.facingRight, dt, {
        baseFreq: 6.5,
        maxSpeed: 280,
      });
      this.player.setAngle(kin.angleDeg);
      this.player.setScale(
        this.playerBaseScale,
        this.playerBaseScale
      );
      this.updatePlayerEvoVisuals(t, dt);
      this.updatePlayerHatTransform();
      this.updateNpcFish(dt, t, false);
      this.stateSyncAccum += dt;
      if (this.stateSyncAccum >= 0.1) {
        this.stateSyncAccum = 0;
        this.syncWindowState();
      }
      return;
    }

    if (this.screen !== 'playing' || this.cutscene?.isOpen()) {
      this.updatePlayerEvoVisuals(t);
      this.updateNpcFish(dt, t, false);
      return;
    }

    // Timers
    if (this.dashTimer > 0) this.dashTimer = Math.max(0, this.dashTimer - dt);
    if (this.dashCooldown > 0) this.dashCooldown = Math.max(0, this.dashCooldown - dt);
    if (this.invulnTimer > 0) this.invulnTimer = Math.max(0, this.invulnTimer - dt);
    if (this.hurtBlinkTimer > 0) this.hurtBlinkTimer = Math.max(0, this.hurtBlinkTimer - dt);
    if (this.flipSquashTimer > 0) this.flipSquashTimer = Math.max(0, this.flipSquashTimer - dt);
    if (this.chompPopTimer > 0) this.chompPopTimer = Math.max(0, this.chompPopTimer - dt);
    if (this.breachHintCooldown > 0) this.breachHintCooldown = Math.max(0, this.breachHintCooldown - dt);
    if (this.megaJawSpawnCooldown > 0) this.megaJawSpawnCooldown = Math.max(0, this.megaJawSpawnCooldown - dt);

    if (this.comboTimer > 0) {
      this.comboTimer -= dt;
      this.frenzyMeter = Math.max(0, this.frenzyMeter - 14 * dt);
      if (this.comboTimer <= 0) {
        this.combo = 0;
      }
    } else if (this.frenzyMeter > 0) {
      this.frenzyMeter = Math.max(0, this.frenzyMeter - 28 * dt);
    }

    if (this.frenzyTimer > 0 && this.currentLevel.bonusKind !== 'sky_breach') {
      this.frenzyTimer = Math.max(0, this.frenzyTimer - dt);
    }

    if (this.megaJawTimer > 0) {
      this.megaJawTimer = Math.max(0, this.megaJawTimer - dt);
      if (this.megaJawTimer <= 0) {
        this.exitMegaJawVisual();
      }
    }

    if (this.chompingTimer > 0) {
      this.chompingTimer -= dt;
      if (this.chompingTimer <= 0) {
        this.player.setTexture(
          this.activeSkinAssets.swimTexKey,
          this.activeSkinAssets.frameScaleMult === 1 ? 2 : 0
        );
        this.player.play(this.activeSkinAssets.swimAnimKey);
      }
    }

    // Bonus Level Countdown & Special Spawns (also Pearl Storm daily spawns bonus pearls!)
    if (this.currentLevel.isBonus && !this.mermaidActive) {
      this.bonusTimer = Math.max(0, this.bonusTimer - dt);
      this.bonusPearlSpawnTimer -= dt;
      if (this.bonusPearlSpawnTimer <= 0) {
        this.bonusPearlSpawnTimer = this.currentLevel.bonusKind === 'pearl_frenzy' ? 0.65 : 1.6;
        const view = this.cameras.main.worldView;
        const px = Phaser.Math.Clamp(
          view.left + Phaser.Math.Between(140, Math.max(240, Math.round(view.width) - 140)),
          140,
          WORLD_WIDTH - 140
        );
        const py = Phaser.Math.Between(WATER_SURFACE_Y + 90, WORLD_HEIGHT - SEABED_MARGIN - 120);
        this.spawnPearlPickup(px, py, Math.random() < 0.25 ? 3 : 1, false, 0, 18);
      }
      if (this.bonusTimer <= 0) {
        this.startMermaidSequence();
      }
    } else if (
      this.gameMode === 'daily' &&
      this.activeDaily?.modifierId === 'pearl_storm' &&
      !this.mermaidActive
    ) {
      this.bonusPearlSpawnTimer -= dt;
      if (this.bonusPearlSpawnTimer <= 0) {
        this.bonusPearlSpawnTimer = 2.4;
        const cam = this.cameras.main;
        const px = Phaser.Math.Clamp(
          cam.scrollX + Phaser.Math.Between(140, Math.max(240, cam.width - 140)),
          140,
          WORLD_WIDTH - 140
        );
        const py = Phaser.Math.Between(WATER_SURFACE_Y + 90, WORLD_HEIGHT - SEABED_MARGIN - 120);
        this.spawnPearlPickup(px, py, Math.random() < 0.35 ? 2 : 1, false, 0, 16);
      }
    }

    // Sky Pearl Arcs & Patrolling Coastal Swoopers on Breachable Levels
    if (this.currentLevel.allowBreach && !this.mermaidActive) {
      this.skyPearlTimer -= dt;
      if (this.skyPearlTimer <= 0) {
        this.skyPearlTimer = this.currentLevel.bonusKind === 'sky_breach' ? 3.5 : 8.5;
        let skyCount = 0;
        for (let i = 0; i < this.pearls.length; i++) {
          if (this.pearls[i].isSkyPearl) skyCount++;
        }
        if (skyCount < 10) {
          this.spawnSkyPearlArc(
            Phaser.Math.Clamp(this.player.x + Phaser.Math.Between(-360, 360), 240, WORLD_WIDTH - 240)
          );
        }
      }

      const maxSwoopers =
        this.currentLevel.id === 1 && this.gameMode === 'campaign'
          ? this.tutorialActive
            ? 0
            : 1
          : this.difficultyProfile.maxSwoopers;
      this.swooperSpawnTimer -= dt;
      if (this.swooperSpawnTimer <= 0 && this.swoopers.length < maxSwoopers) {
        this.swooperSpawnTimer = Phaser.Math.FloatBetween(4.2, 6.8);
        this.spawnSwooper(false);
      }
    }

    this.updatePlayerMovement(dt, t);
    this.updateMission(dt, t);
    this.updateTutorial(dt);
    this.updatePlayerEvoVisuals(t, dt);
    this.updateStatusEffects(dt, t);
    this.updateSeabedClams(dt, t);
    this.updatePearlChests(dt, t);

    if (!this.mermaidActive) {
      this.updateSpawners(dt);
    }
    this.updateWhirlpools(dt);
    this.updateSubmarines(dt);
    this.updateDepthCharges(dt);
    this.updateSwoopers(dt, t);
    this.updatePowerups(dt, t);
    this.updatePearls(dt, t);
    this.updateStunOrbs(dt, t);
    this.updateCompanion(dt);
    if (this.screen !== 'playing') return;
    this.updateNpcFish(dt, t, !this.mermaidActive);

    if (this.boss) {
      this.updateBoss(dt, t);
    }
    if (this.bossProjectiles.length > 0) {
      this.updateBossProjectiles(dt, t);
    }

    if (this.mermaidActive) {
      this.updateMermaidSequence(dt, t);
    }

    const activePowerup: PowerupType | null =
      this.megaJawTimer > 0 ? 'megajaw' : this.frenzyTimer > 0 ? 'frenzy' : null;
    const frenzyDur = POWERUP_INFO.frenzy.duration * this.evoBonuses.frenzyDurationMult;
    const megaDur = POWERUP_INFO.megajaw.duration * this.evoBonuses.frenzyDurationMult;
    const powerupRatio =
      activePowerup === 'megajaw'
        ? Math.min(1, this.megaJawTimer / megaDur)
        : activePowerup === 'frenzy'
          ? Math.min(1, this.frenzyTimer / frenzyDur)
          : 0;

    const effectiveDashCd = PLAYER_DASH_COOLDOWN * this.evoBonuses.dashCooldownMult;
    const dashReadyRatio =
      this.frenzyTimer > 0
        ? 1
        : 1 - Phaser.Math.Clamp(this.dashCooldown / effectiveDashCd, 0, 1);

    const maxLives =
      this.gameMode === 'daily' && this.activeDaily?.maxLivesOverride
        ? this.activeDaily.maxLivesOverride
        : MAX_LIVES + this.evoBonuses.bonusMaxLives;

    this.hud.updateHud({
      level: this.currentLevel,
      gameMode: this.gameMode,
      endlessWave: this.endlessWave,
      endlessWaveKills: this.endlessWaveKills,
      endlessWaveTarget: this.endlessWaveTarget,
      dailyModifierName: this.activeDaily?.modifierName,
      score: this.score,
      pearls: this.saveData.pearls,
      combo: this.combo,
      frenzyMeter: this.frenzyMeter,
      lives: this.lives,
      maxLives,
      tier: this.tier,
      growth: this.growth,
      missionProgress: this.mission && !this.mission.requiresGrowth ? this.mission.progress : undefined,
      missionLabel: this.mission?.target ? this.mission.label : undefined,
      goalGrowth: this.currentLevel.goalGrowth,
      dashReadyRatio,
      activePowerup,
      powerupRatio,
      hasShield: this.hasShield,
      breachUnlocked: this.isBreachUnlocked(),
      bonusTimer: this.bonusTimer,
      mermaidActive: this.mermaidActive,
      bossActive: Boolean(this.boss),
      bossName: this.boss?.config.name ?? '',
      bossHp: this.boss?.hp ?? 0,
      bossMaxHp: this.boss?.maxHp ?? 1,
      bossStunned: this.boss?.phase === 'stunned',
      bossAttackHint: this.boss ? bossAttackHints[this.resolveEffectiveBossStyle(this.boss)] : undefined,
      dayPhase: this.dayPhase,
    });

    this.stateSyncAccum += dt;
    if (this.stateSyncAccum >= 0.1) {
      this.stateSyncAccum = 0;
      this.syncWindowState();
    }
  }

  private updateEnvironment(dt: number, t: number, forceRedraw = false): void {
    const view = this.cameras.main.worldView;
    this.farBg.tilePositionX = view.left * 0.25 + t * 8;
    this.midBg.tilePositionX = view.left * 0.62;

    const mobile = isMobileDevice();
    const fastPerf = isFastPerformanceMode();
    const lowDetail = fastPerf || mobile;

    // --- SMOOTH DAY-NIGHT CYCLE (Sunlit Day -> Golden Sunset -> Bioluminescent Night) ---
    if (this.screen === 'playing') {
      this.timeOfDay = (this.timeOfDay + dt / 72) % 1;
    }

    let tintHex = 0x071538;
    let tintAlpha = 0;
    let beamMult = 1;
    let nightFactor = 0;

    if (this.timeOfDay < 0.42) {
      // Sunlit Day
      this.dayPhase = 'day';
      tintAlpha = 0;
      beamMult = 1.0;
      nightFactor = 0;
    } else if (this.timeOfDay < 0.66) {
      // Golden Sunset
      this.dayPhase = 'sunset';
      const u = (this.timeOfDay - 0.42) / 0.24; // 0..1
      const peak = Math.sin(u * Math.PI);
      tintHex = 0xff7b36;
      tintAlpha = 0.2 * peak;
      beamMult = 0.85;
      nightFactor = u * 0.35;
    } else {
      // Bioluminescent Night
      this.dayPhase = 'night';
      const u = (this.timeOfDay - 0.66) / 0.34; // 0..1
      const curve = Math.sin(u * Math.PI);
      tintHex = 0x07163b;
      tintAlpha = 0.34 * Math.pow(curve, 0.55);
      beamMult = Math.max(0.18, 1 - curve * 0.82);
      nightFactor = Math.pow(curve, 0.65);
    }

    this.nightFactor = nightFactor;
    if (this.dayNightTintRect) {
      this.dayNightTintRect.setFillStyle(tintHex, tintAlpha);
    }

    // Throttle expensive procedural vector Graphics tessellation on mobile / fast mode
    this.envGfxTimer -= dt;
    this.floraGfxTimer -= dt;
    const drawEnvNow = forceRedraw || this.envGfxTimer <= 0;
    const drawFloraNow = forceRedraw || this.floraGfxTimer <= 0;
    if (drawEnvNow) {
      this.envGfxTimer = fastPerf ? 0.095 : mobile ? 0.056 : 0.032;
    }
    if (drawFloraNow) {
      this.floraGfxTimer = fastPerf ? 0.11 : mobile ? 0.068 : 0.036;
    }

    if (drawFloraNow) {
      this.updateSeabedCausticsAndFlora(t, beamMult, nightFactor, lowDetail);
    }

    if (drawEnvNow) {
      // Glowing bioluminescent coral accents along the seabed during sunset/night
      if (this.biolumeCoralSprites.length > 0) {
        if (nightFactor > 0.08) {
          const stepIdx = fastPerf ? 2 : 1;
          for (let i = 0; i < this.biolumeCoralSprites.length; i++) {
            const s = this.biolumeCoralSprites[i];
            if (i % stepIdx !== 0) {
              s.setVisible(false);
              continue;
            }
            const pulse = 0.8 + Math.sin(t * 2.6 + i * 1.1) * 0.2;
            s.setVisible(true)
              .setScale(pulse * 1.05)
              .setAlpha(0.65 * nightFactor * pulse);
          }
        } else {
          for (const s of this.biolumeCoralSprites) {
            s.setVisible(false);
          }
        }
      }

      // Rising hydrothermal vent plumes on Thermal Vent Canyon (skip when seabed vents are offscreen!)
      if (this.thermalPlumeGfx && this.thermalPlumeGfx.visible && view.bottom >= WORLD_HEIGHT - 380) {
        this.thermalPlumeGfx.clear();
        const ventXs = [360, 920, 1460, 1940];
        for (let i = 0; i < ventXs.length; i++) {
          const vx = ventXs[i];
          if (vx < view.left - 80 || vx > view.right + 80) continue;
          const baseY = WORLD_HEIGHT - 28;
          const sway = Math.sin(t * 2.4 + i) * 18;
          this.thermalPlumeGfx.fillStyle(0xff8438, 0.22);
          this.thermalPlumeGfx.fillEllipse(vx, baseY, 74, 24);
          this.thermalPlumeGfx.fillStyle(0x5ef2ff, 0.14);
          this.thermalPlumeGfx.beginPath();
          this.thermalPlumeGfx.moveTo(vx - 24, baseY);
          this.thermalPlumeGfx.lineTo(vx - 46 + sway, baseY - 340);
          this.thermalPlumeGfx.lineTo(vx + 46 + sway, baseY - 340);
          this.thermalPlumeGfx.lineTo(vx + 24, baseY);
          this.thermalPlumeGfx.closePath();
          this.thermalPlumeGfx.fillPath();
        }
      }

      if (this.waveLineGfx.visible && view.top <= WATER_SURFACE_Y + 32) {
        this.waveLineGfx.clear();
        this.waveLineGfx.lineStyle(6, 0xe6fbff, 0.85);
        this.waveLineGfx.beginPath();
        const stepX = lowDetail ? 48 : 32;
        const startX = Math.max(0, Math.floor(view.left / stepX) * stepX - stepX);
        const endX = Math.min(WORLD_WIDTH, view.right + 64);
        for (let x = startX; x <= endX; x += stepX) {
          const wy = WATER_SURFACE_Y + Math.sin(x * 0.025 + t * 4.5) * 6;
          if (x === startX) this.waveLineGfx.moveTo(x, wy);
          else this.waveLineGfx.lineTo(x, wy);
        }
        this.waveLineGfx.strokePath();
      }

      if (this.sunRaysGfx) {
        const dpr = getGameDpr();
        const cssW = Math.max(320, this.scale.width / dpr);
        const cssH = Math.max(240, this.scale.height / dpr);
        this.sunRaysGfx.setScale(dpr);
        drawVolumetricSunRays(
          this.sunRaysGfx,
          view.left,
          cssW,
          cssH,
          t,
          this.dayPhase,
          beamMult,
          nightFactor,
          this.currentLevel.beamColor,
          lowDetail
        );
      }
    }

    // Drifting bioluminescent plankton particles (completely skipped during bright daytime!)
    if (nightFactor > 0.04) {
      if (this.planktonHidden) {
        this.planktonHidden = false;
      }
      const pCount = fastPerf
        ? Math.ceil(this.planktonParticles.length * 0.5)
        : this.planktonParticles.length;
      if (pCount < this.planktonParticles.length) {
        for (let i = pCount; i < this.planktonParticles.length; i++) {
          if (this.planktonParticles[i].dot.visible) {
            this.planktonParticles[i].dot.setVisible(false);
          }
        }
      }
      if (
        !wasmStepPlankton(
          this.planktonParticles,
          pCount,
          dt,
          t,
          nightFactor,
          WATER_SURFACE_Y,
          WORLD_WIDTH,
          WORLD_HEIGHT
        )
      ) {
        for (let i = 0; i < pCount; i++) {
          const p = this.planktonParticles[i];
          if (!p.dot.visible) p.dot.setVisible(true);
          p.dot.x += (p.vx + Math.sin(t * 1.6 + p.phase) * 14) * dt;
          p.dot.y += p.vy * dt;
          if (p.dot.y < WATER_SURFACE_Y + 25) {
            p.dot.y = WORLD_HEIGHT - 40;
            p.dot.x = Phaser.Math.Between(50, WORLD_WIDTH - 50);
          }
          if (p.dot.x < 30) p.dot.x = WORLD_WIDTH - 30;
          if (p.dot.x > WORLD_WIDTH - 30) p.dot.x = 30;
          const twinkle = 0.6 + Math.sin(t * 4.2 + p.phase) * 0.4;
          p.dot.setAlpha(nightFactor * 0.95 * twinkle);
          p.dot.setScale(0.95 + twinkle * 0.55);
        }
      }
    } else if (!this.planktonHidden) {
      this.planktonHidden = true;
      for (const p of this.planktonParticles) {
        p.dot.setVisible(false);
      }
    }

    const bCount = fastPerf
      ? Math.ceil(this.ambientBubbles.length * 0.55)
      : this.ambientBubbles.length;
    if (
      !wasmStepBubbles(
        this.ambientBubbles,
        bCount,
        dt,
        t,
        WATER_SURFACE_Y,
        WORLD_WIDTH,
        WORLD_HEIGHT
      )
    ) {
      for (let i = 0; i < bCount; i++) {
        const b = this.ambientBubbles[i];
        b.img.y -= b.vy * dt;
        b.img.x += Math.sin(t * 2.2 + b.phase) * b.sway * dt;
        if (b.img.y < WATER_SURFACE_Y - 12) {
          b.img.y = WORLD_HEIGHT - 20;
          b.img.x = Phaser.Math.Between(60, WORLD_WIDTH - 60);
        }
      }
    }
  }

  private updateSeabedCausticsAndFlora(
    t: number,
    beamMult: number,
    nightFactor: number,
    lowDetail = false
  ): void {
    if (!this.seabedCausticsGfx || !this.animatedFloraGfx) return;
    const view = this.cameras.main.worldView;
    for (const plant of this.reefPlants) {
      if (plant.sprite.x < view.left - 90 || plant.sprite.x > view.right + 90) continue;
      const rate = plant.row === 2 ? .29 : plant.row === 1 ? .65 : .42;
      const frame = plant.row * 8 + Math.floor((t * rate + plant.phase) * 8) % 8;
      if (Number(plant.sprite.frame.name) !== frame) plant.sprite.setFrame(frame);
    }
    drawSeabedFloraAndCaustics(
      this.seabedCausticsGfx,
      this.animatedFloraGfx,
      this.seabedFlora,
      (x) => this.getSeabedY(x),
      WORLD_WIDTH,
      view.left - 160,
      view.right + 160,
      t,
      this.dayPhase,
      beamMult,
      nightFactor,
      lowDetail
    );
  }

  private spawnSkyPearlArc(centerX: number): void {
    for (let i = -2; i <= 2; i++) {
      const x = Phaser.Math.Clamp(centerX + i * 64, 100, WORLD_WIDTH - 100);
      const arcLift = (4 - i * i) * 24;
      const y = WATER_SURFACE_Y - 148 - arcLift;
      const isCenterGold = i === 0;
      const glow = this.add
        .circle(x, y, isCenterGold ? 34 : 25, isCenterGold ? 0xff70d9 : 0xff8ce0, 0.36)
        .setDepth(116);
      const sprite = this.add
        .image(x, y, 'pearl_gem')
        .setScale(isCenterGold ? 0.24 : 0.19)
        .setTint(isCenterGold ? 0xff9ef0 : 0xff8ce0)
        .setDepth(118);

      this.pearls.push({
        sprite,
        glow,
        value: isCenterGold ? 3 : 1,
        scoreBonus: isCenterGold ? 300 : 140,
        isBubbleBonus: false,
        isSkyPearl: true,
        fromMermaid: false,
        vx: 0,
        vy: 0,
        baseY: y,
        phase: i * 0.6,
        life: 24,
      });
    }
  }

  private updatePlayerMovement(dt: number, t: number): void {
    const tierCfg = SIZE_TIERS[this.tier] ?? SIZE_TIERS[0];
    const frenzyBoost = this.frenzyTimer > 0 ? 1.38 : 1.0;
    const poisonSlow = this.poisonTimer > 0 ? 0.58 : 1.0;
    const baseSpeed =
      this.dashTimer > 0
        ? PLAYER_DASH_SPEED * this.evoBonuses.dashSpeedMult
        : PLAYER_BASE_SPEED * this.evoBonuses.swimSpeedMult;
    const maxSpeed =
      baseSpeed *
      tierCfg.speedMultiplier *
      frenzyBoost *
      poisonSlow *
      this.difficultyProfile.playerSpeedMult;

    let desiredVx = 0;
    let desiredVy = 0;

    let kbX = 0;
    let kbY = 0;
    if (this.cursors) {
      if (this.cursors.left.isDown || this.keyA.isDown) kbX -= 1;
      if (this.cursors.right.isDown || this.keyD.isDown) kbX += 1;
      if (this.cursors.up.isDown || this.keyW.isDown) kbY -= 1;
      if (this.cursors.down.isDown || this.keyS.isDown) kbY += 1;
    }

    let gpX = 0;
    let gpY = 0;
    const pads =
      typeof navigator !== 'undefined' && navigator.getGamepads ? navigator.getGamepads() : [];
    const pad = pads?.[0];
    if (pad) {
      const ax0 = pad.axes[0] ?? 0;
      const ax1 = pad.axes[1] ?? 0;
      if (Math.abs(ax0) > 0.16) gpX = ax0;
      if (Math.abs(ax1) > 0.16) gpY = ax1;
      const dashDown = Boolean(pad.buttons[0]?.pressed || pad.buttons[7]?.pressed);
      if (dashDown && !this.gamepadDashPrev) {
        this.triggerDash();
      }
      this.gamepadDashPrev = dashDown;
    }

    const touchVec = this.touchControls?.getVector() ?? { x: 0, y: 0 };

    if (this.chestStunTimer > 0) {
      this.chestStunTimer = Math.max(0, this.chestStunTimer - dt);
    }

    if (this.shockTimer > 0) {
      // Shocked: brief stun & electric jitter!
      desiredVx = Math.sin(t * 70) * 85;
      desiredVy = Math.cos(t * 70) * 85;
    } else if (this.chestStunTimer > 0) {
      // Snapped by pearl chest: brief dizzy knockback stun!
      desiredVx = this.playerVx * 0.45 + Math.sin(t * 48) * 55;
      desiredVy = this.playerVy * 0.45 + Math.cos(t * 48) * 35;
    } else if (Math.abs(touchVec.x) > 0.08 || Math.abs(touchVec.y) > 0.08) {
      this.pointerActive = false;
      desiredVx = touchVec.x * maxSpeed;
      desiredVy = touchVec.y * maxSpeed;
    } else if (kbX !== 0 || kbY !== 0) {
      this.pointerActive = false;
      const len = Math.hypot(kbX, kbY) || 1;
      desiredVx = (kbX / len) * maxSpeed;
      desiredVy = (kbY / len) * maxSpeed;
    } else if (gpX !== 0 || gpY !== 0) {
      this.pointerActive = false;
      const len = Math.min(1, Math.hypot(gpX, gpY));
      const ang = Math.atan2(gpY, gpX);
      desiredVx = Math.cos(ang) * maxSpeed * len;
      desiredVy = Math.sin(ang) * maxSpeed * len;
    } else if (this.pointerActive) {
      const cam = this.cameras.main;
      const worldPoint = cam.getWorldPoint(this.pointerScreenX, this.pointerScreenY);
      const dx = worldPoint.x - this.player.x;
      const dy = worldPoint.y - this.player.y;
      const dist = Math.hypot(dx, dy);
      if (dist > 14) {
        const ramp = Phaser.Math.Clamp(dist / 135, 0.18, 1);
        desiredVx = (dx / dist) * maxSpeed * ramp;
        desiredVy = (dy / dist) * maxSpeed * ramp;
      }
    }

    // --- SKY-DROP RESPAWN FROM THE SKY INTO THE OCEAN ---
    if (this.skyDropping) {
      if (!this.skyDropSplashed) {
        this.playerVx = Phaser.Math.Linear(this.playerVx, desiredVx * 0.25, Math.min(1, 2.5 * dt));
        this.playerVy += 1180 * dt;
        this.player.x = Phaser.Math.Clamp(this.player.x + this.playerVx * dt, 70, WORLD_WIDTH - 70);
        this.player.y += this.playerVy * dt;
        this.player.setAngle(this.facingRight ? 62 : -62);

        if (this.player.y >= WATER_SURFACE_Y) {
          this.skyDropSplashed = true;
          this.player.y = WATER_SURFACE_Y + 8;
          this.playerVy = Math.min(420, this.playerVy * 0.44);
          this.audio.playDash();
          this.cameras.main.shake(130, 0.005);
          this.spawnWaterSplashCrown(this.player.x, WATER_SURFACE_Y);
          this.spawnBubbleBurst(this.player.x, WATER_SURFACE_Y + 6, 22, 0xd8fbff);
          this.spawnSpeechBubble(
            this.player,
            Phaser.Utils.Array.GetRandom(['Splash!', "I'm back!", 'Ready to CHOMP!']),
            true,
            1.2
          );
        }
      } else {
        // Settle gently underwater after splashdown before handing back full control
        this.playerVx = Phaser.Math.Linear(this.playerVx, desiredVx * 0.65, Math.min(1, 5 * dt));
        this.playerVy = Phaser.Math.Linear(this.playerVy, 60, Math.min(1, 4.8 * dt));
        this.player.x = Phaser.Math.Clamp(this.player.x + this.playerVx * dt, 54, WORLD_WIDTH - 54);
        this.player.y = Phaser.Math.Clamp(
          this.player.y + this.playerVy * dt,
          WATER_SURFACE_Y + 12,
          WORLD_HEIGHT - SEABED_MARGIN
        );
        this.player.setAngle(Phaser.Math.Linear(this.player.angle, 0, Math.min(1, 9 * dt)));

        if (this.player.y >= WATER_SURFACE_Y + 125 || this.playerVy < 95) {
          this.skyDropping = false;
          this.skyDropSplashed = false;
          if (!this.currentLevel.allowBreach) {
            this.skyBgGfx.setVisible(false);
            this.waveLineGfx.setVisible(false);
            this.cameras.main.setBounds(0, 0, WORLD_WIDTH, WORLD_HEIGHT);
          }
        }
      }
    } else if (this.airborne) {
      // --- AIRBORNE WATER-BREACHING ARC ---
      this.playerVx = Phaser.Math.Linear(this.playerVx, desiredVx * 0.85, Math.min(1, 2.5 * dt));
      this.playerVy += 960 * dt; // Gravity!
      this.player.x = Phaser.Math.Clamp(this.player.x + this.playerVx * dt, 54, WORLD_WIDTH - 54);
      this.player.y = Math.max(SKY_TOP_Y + 70, this.player.y + this.playerVy * dt);

      // Celebratory 360 mid-air flip!
      this.airSpin += (this.facingRight ? 520 : -520) * dt;
      this.player.setAngle(this.airSpin);

      // Splashdown re-entry!
      if (this.player.y >= WATER_SURFACE_Y && this.playerVy > 0) {
        this.airborne = false;
        this.airSpin = 0;
        this.player.y = WATER_SURFACE_Y + 8;
        this.playerVy *= 0.45;
        this.audio.playDash();
        this.cameras.main.shake(110, 0.004);
        this.spawnWaterSplashCrown(this.player.x, WATER_SURFACE_Y);
        this.spawnBubbleBurst(this.player.x, WATER_SURFACE_Y, 18, 0xd8fbff);
        this.score += 150;
        this.spawnScorePopup(this.player.x, WATER_SURFACE_Y - 12, 'SPLASHDOWN! +150', '#6BFFEA', 26);
      }
    } else {
      // Normal underwater swimming
      const accel = this.dashTimer > 0 ? 16 : 9.4;
      this.playerVx = Phaser.Math.Linear(this.playerVx, desiredVx, Math.min(1, accel * dt));
      this.playerVy = Phaser.Math.Linear(this.playerVy, desiredVy, Math.min(1, accel * dt));

      for (const wp of this.whirlpools) {
        const dx = wp.x - this.player.x;
        const dy = wp.y - this.player.y;
        const dist = Math.hypot(dx, dy);
        if (dist < wp.radius && dist > 8) {
          const strength =
            (1 - dist / wp.radius) * HAZARD_CONFIG.whirlpoolPull * (this.dashTimer > 0 ? 0.2 : 1);
          const nx = dx / dist;
          const ny = dy / dist;
          this.playerVx += (nx * strength - ny * strength * 0.55) * dt * 2.5;
          this.playerVy += (ny * strength + nx * strength * 0.55) * dt * 2.5;
        }
      }

      const nextX = Phaser.Math.Clamp(this.player.x + this.playerVx * dt, 54, WORLD_WIDTH - 54);
      const nextY = this.player.y + this.playerVy * dt;

      // Check Water-Breaching Ocean Jump at surface!
      if (this.currentLevel.allowBreach && nextY < WATER_SURFACE_Y && this.playerVy < -130) {
        const hasSpeedBonus = this.dashTimer > 0 || this.frenzyTimer > 0;
        if (this.isBreachUnlocked() && hasSpeedBonus) {
          this.airborne = true;
          this.airSpin = this.player.angle;
          this.player.x = nextX;
          this.player.y = WATER_SURFACE_Y - 8;
          this.playerVy = Phaser.Math.Clamp(this.playerVy * 1.15, -830, -680);
          this.audio.playDash();
          this.spawnBubbleBurst(this.player.x, WATER_SURFACE_Y, 16, 0xffffff);
          this.spawnSpeechBubble(this.player, Phaser.Utils.Array.GetRandom(['Wheee!', 'Sky Jump!']), true, 1.2);
        } else {
          this.player.x = nextX;
          this.player.y = WATER_SURFACE_Y;
          if (this.breachHintCooldown <= 0) {
            this.breachHintCooldown = 4.5;
            this.spawnSpeechBubble(
              this.player,
              this.isBreachUnlocked() ? 'Dash up to jump!' : 'Buy Sky Breach in Shop!',
              true,
              1.6
            );
          }
        }
      } else {
        this.player.x = nextX;
        this.player.y = Phaser.Math.Clamp(nextY, WATER_SURFACE_Y, WORLD_HEIGHT - SEABED_MARGIN);
      }
    }

    if (this.playerVx > 32 && !this.facingRight) {
      this.facingRight = true;
      this.player.setFlipX(false);
      this.flipSquashTimer = 0.16;
      this.playerKinematics.flipSquash = 1;
      this.audio.playSwimTurn();
    } else if (this.playerVx < -32 && this.facingRight) {
      this.facingRight = false;
      this.player.setFlipX(true);
      this.flipSquashTimer = 0.16;
      this.playerKinematics.flipSquash = 1;
      this.audio.playSwimTurn();
    }

    const speed = Math.hypot(this.playerVx, this.playerVy);
    const kin = stepSwimKinematics(
      this.playerKinematics,
      this.playerVx,
      this.playerVy,
      this.facingRight,
      dt,
      {
        baseFreq: 6.8,
        maxSpeed: PLAYER_BASE_SPEED,
        dashing: this.dashTimer > 0 || this.frenzyTimer > 0,
        chomping: this.chompingTimer > 0 || this.chompPopTimer > 0,
      }
    );

    if (!this.airborne && !this.skyDropping) {
      this.player.setAngle(kin.angleDeg);
    }

    let sx = this.playerBaseScale;
    let sy = this.playerBaseScale;
    if (this.airborne) {
      sx = this.playerBaseScale * 1.15;
      sy = this.playerBaseScale * 0.88;
    }
    this.player.setScale(sx, sy);

    if (this.player.anims.isPlaying && this.player.anims.currentAnim?.key === this.activeSkinAssets.swimAnimKey) {
      this.player.anims.timeScale = Phaser.Math.Clamp(0.85 + speed / 340, 0.85, 1.9);
    }

    if (this.hurtBlinkTimer > 0) {
      this.player.setAlpha(Math.sin(t * 32) > 0 ? 1 : 0.42);
    } else {
      this.player.setAlpha(1);
    }

    this.updatePlayerHatTransform();

    const fastTrail = this.dashTimer > 0 || this.frenzyTimer > 0 || this.airborne;
    if (fastTrail) {
      this.trailTimer -= dt;
      if (this.trailTimer <= 0) {
        this.trailTimer = 0.055;
        this.spawnCustomTrailParticle(true);
      }
    } else if (this.equippedTrail !== 'bubbles' && speed > 90) {
      this.swimTrailTimer -= dt;
      if (this.swimTrailTimer <= 0) {
        this.swimTrailTimer = 0.14;
        this.spawnCustomTrailParticle(false);
      }
    }

    if (this.hasShield) {
      const rad = (SIZE_TIERS[this.tier]?.targetHeightPx ?? 64) * 0.78 + Math.sin(t * 7) * 3;
      if (this.shieldBubbleImg) {
        this.shieldBubbleImg
          .setVisible(true)
          .setPosition(this.player.x, this.player.y)
          .setScale((rad * 2) / 96)
          .setRotation(t * 1.5);
      }
      this.shieldBubble.setVisible(false);
    } else {
      if (this.shieldBubbleImg) this.shieldBubbleImg.setVisible(false);
      this.shieldBubble.setVisible(false);
    }
  }

  private spawnCustomTrailParticle(intense: boolean): void {
    const px = this.player.x + (this.facingRight ? -32 : 32);
    const py = this.player.y + Phaser.Math.Between(-14, 14);
    let key = 'fx_bubble';
    let tint = 0xffffff;
    let scale = intense ? 0.42 : 0.3;

    if (this.frenzyTimer > 0 || this.equippedTrail === 'sparkles') {
      key = 'fx_spark';
      tint = this.frenzyTimer > 0 ? 0xffe65c : 0xfff08a;
      scale = intense ? 0.38 : 0.28;
    } else if (this.equippedTrail === 'lightning') {
      key = 'fx_spark';
      tint = Phaser.Utils.Array.GetRandom([0x4ee1ff, 0x9bf9ff, 0xffe65c]);
      scale = intense ? 0.42 : 0.3;
    } else if (this.equippedTrail === 'fire') {
      key = 'fx_spark';
      tint = Phaser.Utils.Array.GetRandom([0xff5226, 0xff9424, 0xffe047]);
      scale = intense ? 0.44 : 0.32;
    } else if (this.equippedTrail === 'rainbow') {
      key = 'fx_bubble';
      tint = Phaser.Utils.Array.GetRandom([0xff6b9d, 0xffe047, 0x6bff8a, 0x4ee1ff, 0xc58cff]);
      scale = intense ? 0.46 : 0.34;
    } else if (this.equippedTrail === 'hearts') {
      key = 'ui_heart';
      tint = 0xffffff;
      scale = intense ? 0.42 : 0.3;
    } else if (this.equippedTrail === 'pearls') {
      key = 'pearl_gem';
      tint = 0xffffff;
      scale = intense ? 0.14 : 0.1;
    }

    const p = this.add.image(px, py, key).setScale(scale).setDepth(110);
    if (tint !== 0xffffff) p.setTint(tint);
    this.tweens.add({
      targets: p,
      alpha: 0,
      scale: scale * 0.25,
      y: p.y - 24,
      duration: 420,
      onComplete: () => p.destroy(),
    });
  }

  private updateTutorial(dt: number): void {
    if (!this.tutorialActive || this.currentLevel.id !== 1) return;
    if (this.mermaidActive) {
      this.tutorialActive = false;
      this.tutorialStep = 4;
      this.hud.hideTutorialPrompt(false);
      return;
    }

    // Track distance moved continuously while in Step 0 (Swim)
    const moved = Phaser.Math.Distance.Between(
      this.tutorialPrevX,
      this.tutorialPrevY,
      this.player.x,
      this.player.y
    );
    this.tutorialPrevX = this.player.x;
    this.tutorialPrevY = this.player.y;

    // Brief green celebration beat between completed steps
    if (this.tutorialCompleteDelay > 0) {
      this.tutorialCompleteDelay -= dt;
      if (this.tutorialCompleteDelay <= 0) {
        this.tutorialStep += 1;
        this.tutorialStepTimer = 0;
        if (this.tutorialStep === 1) {
          const eaten = Math.min(3, this.fishEaten);
          this.hud.showTutorialPrompt(
            'EAT & GROW',
            'Chomp smaller fish & plankton to grow!',
            `${eaten}/3`,
            0x39d966
          );
        } else if (this.tutorialStep === 2) {
          this.tutorialDashed = false;
          this.hud.showTutorialPrompt(
            'DASH',
            'Click, tap, or press Space to Dash!',
            '3/4',
            0xffb830
          );
        } else if (this.tutorialStep === 3) {
          this.hud.showTutorialPrompt(
            'WATCH OUT',
            'Avoid bigger fish until you grow!',
            '4/4',
            0xff5a72
          );
          if (!this.tutorialPredatorSpawned) {
            this.tutorialPredatorSpawned = true;
            const hasPred = this.fishes.some((f) => f.config.predator);
            if (!hasPred) {
              this.spawnFish('barracuda', false);
            }
          }
        } else {
          this.tutorialActive = false;
          this.hud.hideTutorialPrompt(false);
        }
      }
      return;
    }

    this.tutorialStepTimer += dt;

    if (this.tutorialStep === 0) {
      // Step 1: Swim
      this.tutorialDistMoved += moved;
      if (this.tutorialDistMoved >= 135) {
        this.tutorialCompleteDelay = 0.65;
        this.audio.playPearlChime(false);
        this.hud.showTutorialPrompt(
          'SWIM',
          'Move your mouse or finger to swim!',
          '✓',
          0x3ba8e6,
          true
        );
      }
    } else if (this.tutorialStep === 1) {
      // Step 2: Eat & Grow (eat 3 small fish)
      const eatGoal = 3;
      const eaten = Math.min(eatGoal, this.fishEaten);
      if (eaten >= eatGoal) {
        this.tutorialCompleteDelay = 0.7;
        this.audio.playPearlChime(false);
        this.hud.showTutorialPrompt(
          'EAT & GROW',
          'Chomp smaller fish & plankton to grow!',
          '✓',
          0x39d966,
          true
        );
      } else {
        this.hud.showTutorialPrompt(
          'EAT & GROW',
          'Chomp smaller fish & plankton to grow!',
          `${eaten}/${eatGoal}`,
          0x39d966
        );
      }
    } else if (this.tutorialStep === 2) {
      // Step 3: Dash
      if (this.tutorialDashed) {
        this.tutorialCompleteDelay = 0.7;
        this.audio.playPearlChime(false);
        this.hud.showTutorialPrompt(
          'DASH',
          'Click, tap, or press Space to Dash!',
          '✓',
          0xffb830,
          true
        );
      }
    } else if (this.tutorialStep === 3) {
      // Step 4: Watch Out (show briefly, then fade out and let player finish normally)
      if (this.tutorialStepTimer >= 4.5) {
        this.tutorialActive = false;
        this.tutorialStep = 4;
        this.hud.hideTutorialPrompt(false);
      }
    }
  }

  private updateSpawners(dt: number): void {
    const isLevel1 = this.currentLevel.id === 1;
    const baseMaxFish = this.boss ? 6 : this.currentLevel.isBonus ? 13 : isLevel1 ? 16 : 17;
    const maxFish = isFastPerformanceMode()
      ? Math.min(baseMaxFish, 9)
      : isMobileDevice()
        ? Math.min(baseMaxFish, 12)
        : baseMaxFish;
    const predatorCount = this.fishes.filter((f) => f.config.predator).length;

    this.fishSpawnTimer -= dt;
    if (this.fishSpawnTimer <= 0 && this.fishes.length < maxFish) {
      this.fishSpawnTimer = this.boss ? 1.6 : 0.85;
      const roll = Math.random();
      const tutorialBlocksPred = isLevel1 && this.tutorialActive && this.tutorialStep < 3;
      const maxPred = isLevel1 ? 1 : this.currentLevel.maxPredators;
      const allowPred =
        !this.boss &&
        !this.currentLevel.isBonus &&
        !tutorialBlocksPred &&
        predatorCount < maxPred;
      let targetTier = 0;
      let isPredSpawn = false;
      let forceShark = false;

      if (this.boss || this.currentLevel.isBonus) {
        targetTier = roll < 0.6 ? 0 : 1;
      } else if (this.tier === 0) {
        if (isLevel1) {
          if (roll < 0.7) targetTier = 0;
          else if (roll < 0.92 || !allowPred) targetTier = 1;
          else {
            targetTier = 2;
            isPredSpawn = true;
          }
        } else if (roll < 0.54) targetTier = 0;
        else if (roll < 0.8) targetTier = 1;
        else if (roll < 0.92 || !allowPred) targetTier = 2;
        else {
          targetTier = 2;
          isPredSpawn = true;
        }
      } else if (this.tier === 1) {
        if (roll < 0.32) targetTier = 0;
        else if (roll < 0.68) targetTier = 1;
        else if (roll < 0.84 || !allowPred) targetTier = 2;
        else if (roll < 0.94 || !this.currentLevel.hasSharks) {
          targetTier = 2;
          isPredSpawn = true;
        } else {
          targetTier = 3;
          isPredSpawn = true;
          forceShark = true;
        }
      } else if (this.tier === 2) {
        if (roll < 0.2) targetTier = 0;
        else if (roll < 0.44) targetTier = 1;
        else if (roll < 0.72 || !allowPred) targetTier = 2;
        else if (roll < 0.88 || !this.currentLevel.hasSharks) {
          targetTier = 2;
          isPredSpawn = true;
        } else {
          targetTier = 3;
          isPredSpawn = true;
          forceShark = true;
        }
      } else {
        if (roll < 0.14) targetTier = 0;
        else if (roll < 0.32) targetTier = 1;
        else if (roll < 0.56 || !allowPred) targetTier = 2;
        else if (roll < 0.78 || !this.currentLevel.hasSharks) {
          targetTier = 2;
          isPredSpawn = true;
        } else {
          targetTier = 3;
          isPredSpawn = true;
          forceShark = true;
        }
      }

      // Larger non-predators also hurt Pip. Keep food available on low-cap devices.
      const needsPrey = this.gameMode === 'campaign' && this.currentLevel.id <= MAIN_LEVEL_COUNT && !this.boss &&
        this.fishes.filter(f => f.config.tier <= this.tier).length < 4;
      const predBias = this.difficultyProfile.predatorSpawnBias;
      if (needsPrey) {
        this.spawnProceduralFish(Math.min(1, this.tier), false, false);
      } else if (forceShark) {
        this.spawnFish('shark', false);
      } else if (isPredSpawn && Math.random() < Math.min(0.75, 0.45 + predBias)) {
        const kind = this.pickFishByTier(targetTier, true);
        this.spawnFish(kind, false);
      } else if (allowPred && !isPredSpawn && predBias > 0.06 && Math.random() < predBias * 0.45) {
        const predTier = this.currentLevel.hasSharks && this.tier >= 1 && Math.random() < 0.35 ? 3 : 2;
        const kind = this.pickFishByTier(predTier, true);
        this.spawnFish(kind, false);
      } else {
        this.spawnProceduralFish(targetTier, isPredSpawn, false);
      }
    }

    if (!this.boss && this.currentLevel.whirlpoolInterval > 0) {
      this.whirlpoolSpawnTimer -= dt;
      if (
        this.whirlpoolSpawnTimer <= 0 &&
        this.whirlpools.length < this.difficultyProfile.maxWhirlpools
      ) {
        this.whirlpoolSpawnTimer = this.currentLevel.whirlpoolInterval;
        this.spawnWhirlpool();
      }
    }

    if (!this.boss && this.currentLevel.subInterval > 0) {
      this.subSpawnTimer -= dt;
      if (
        this.subSpawnTimer <= 0 &&
        this.submarines.length < this.difficultyProfile.maxSubmarines
      ) {
        this.subSpawnTimer = this.currentLevel.subInterval;
        this.spawnSubmarine();
      }
    }

    this.powerupSpawnTimer -= dt;
    if (this.powerupSpawnTimer <= 0 && this.powerups.length < 2) {
      this.powerupSpawnTimer = this.currentLevel.powerupInterval;
      this.spawnPowerup();
    }
  }

  // ===========================================================================
  // --- SEABED CLAMS (GROWING WHITE GROWTH PEARLS ANCHORED ON SEABED) ---
  // ===========================================================================
  private clearClams(): void {
    for (const c of this.clams) {
      c.shadow.destroy();
      c.sprite.destroy();
      c.pearlSprite?.destroy();
    }
    this.clams = [];
  }

  private spawnSeabedClams(): void {
    this.clearClams();

    // Reduced to 2 well-spaced clams on the sandy seabed floor so clams feel rarer and special
    const positions = [580, 1620];
    for (let i = 0; i < positions.length; i++) {
      const x = positions[i];
      const y = Math.min(WORLD_HEIGHT - 22, this.getSeabedY(x) + 32);

      // Grounded seabed contact shadow
      const shadow = this.add.ellipse(x, y + 5, 98, 22, 0x2e1a08, 0.36).setDepth(62);

      // 3-state giant reef clam spritesheet (0: closed, 1: cracked, 2: wide open)
      const sprite = this.add
        .sprite(x, y, 'seabed_clam', 0)
        .setOrigin(0.5, 0.96)
        .setScale(0.28)
        .setDepth(64);

      // Pure WASM-baked subpixel AA White Growth Pearl sprite
      const pearlSprite = this.add
        .image(x, y - 22, 'fx_wasm_white_pearl')
        .setDepth(65)
        .setVisible(false);

      const clam: SeabedClam = {
        x,
        y,
        shadow,
        sprite,
        pearlSprite,
        state: 'growing',
        growthProgress: i === 0 ? 0.28 : 0.1,
        growthDuration: Phaser.Math.FloatBetween(26.0, 36.0),
        openTimer: 0,
        hasPearl: false,
      };
      this.drawSeabedClam(clam, 0);
      this.clams.push(clam);
    }
  }

  private drawSeabedClam(c: SeabedClam, t: number): void {
    const { x, y } = c;

    if (c.state === 'open') {
      c.sprite.setFrame(2);
      // Slight gentle warning wiggle right before closing if uncollected
      const wiggle = c.openTimer < 1.2 ? Math.sin(t * 28) * 2.2 : 0;
      c.sprite.setAngle(wiggle);

      if (c.hasPearl) {
        const py = y - 22;
        const pulse = 1 + Math.sin(t * 5.5 + x) * 0.08;
        c.pearlSprite
          .setVisible(true)
          .setPosition(x, py)
          .setScale(0.85 * pulse)
          .setAlpha(1);
      } else {
        c.pearlSprite.setVisible(false);
      }
    } else {
      c.sprite.setAngle(0);
      if (c.growthProgress < 0.45) {
        // Stage 1: Closed while the white pearl begins forming inside
        c.sprite.setFrame(0);
        const breathe = 1 + Math.sin(t * 3 + x) * 0.018;
        c.sprite.setScale(0.28 * breathe, 0.28 / breathe);
        c.pearlSprite.setVisible(false);
      } else {
        // Stage 2: Slightly cracked open — White Growth Pearl visibly growing inside!
        c.sprite.setFrame(1);
        const growFrac = Phaser.Math.Clamp((c.growthProgress - 0.45) / 0.55, 0, 1);
        const py = y - 19;
        c.pearlSprite
          .setVisible(true)
          .setPosition(x, py)
          .setScale(0.35 + growFrac * 0.45)
          .setAlpha(0.65 + growFrac * 0.35);
      }
    }
  }

  private updateSeabedClams(dt: number, t: number): void {
    const playerRad = (SIZE_TIERS[this.tier]?.targetHeightPx ?? 54) * 0.58;
    const clamReach = playerRad + 44 + this.evoBonuses.pearlMagnetBonusPx * 0.55;
    const views = getWasmViews();

    if (views && views.exports.step_clams_batch && this.clams.length > 0) {
      const count = Math.min(this.clams.length, WASM_MAX_CLAMS);
      const f32 = views.clamsF32;
      const u32 = views.clamsU32;

      for (let i = 0; i < count; i++) {
        const c = this.clams[i];
        const fb = i * WASM_CLAM_F32_STRIDE;
        const ub = i * WASM_CLAM_U32_STRIDE;
        f32[fb + 0] = c.x;
        f32[fb + 1] = c.y;
        f32[fb + 2] = c.growthProgress;
        f32[fb + 3] = c.growthDuration;
        f32[fb + 4] = c.openTimer;
        u32[ub + 0] = c.state === 'open' ? 1 : 0;
        u32[ub + 1] = c.hasPearl ? 1 : 0;
        u32[ub + 2] = 0;
      }

      views.exports.step_clams_batch(
        count,
        this.player.x,
        this.player.y,
        clamReach,
        this.mermaidActive ? 1 : 0,
        dt
      );

      for (let i = 0; i < count; i++) {
        const c = this.clams[i];
        const fb = i * WASM_CLAM_F32_STRIDE;
        const ub = i * WASM_CLAM_U32_STRIDE;

        c.growthProgress = f32[fb + 2];
        c.openTimer = f32[fb + 4];
        const prevSt = c.state;
        c.state = u32[ub + 0] === 1 ? 'open' : 'growing';
        c.hasPearl = u32[ub + 1] !== 0;
        const outFlags = u32[ub + 2];

        if ((outFlags & 1) && prevSt !== 'open') {
          c.sprite.setFrame(2);
          this.tweens.killTweensOf(c.sprite);
          c.sprite.setScale(0.32, 0.24);
          this.tweens.add({
            targets: c.sprite,
            scaleX: 0.28,
            scaleY: 0.28,
            duration: 240,
            ease: 'Back.easeOut',
          });
          const view = this.cameras.main.worldView;
          if (c.x >= view.left - 80 && c.x <= view.right + 80) {
            this.audio.playClamOpen();
          }
        }

        if (outFlags & 4) {
          c.growthDuration = Phaser.Math.FloatBetween(26.0, 36.0);
          c.sprite.setFrame(0);
        }

        this.drawSeabedClam(c, t);

        if (outFlags & 2) {
          c.growthDuration = Phaser.Math.FloatBetween(26.0, 36.0);
          c.sprite.setFrame(0);
          this.drawSeabedClam(c, t);

          const gpGained = 1 + this.evoBonuses.extraGrowthPearlsPerClam;
          this.saveData.growthPearls = (this.saveData.growthPearls ?? 0) + gpGained;
          this.levelGrowthPearlsEarned += gpGained;
          this.saveRecords();
          this.evolution?.updateSave(this.saveData);
          this.hud.applySkinPreview(this.saveData);

          this.score += Math.round(120 * this.difficultyProfile.scoreMult);
          this.growth += Math.round(6 * this.evoBonuses.growthGainMult * this.difficultyProfile.growthMult);
          this.audio.playPearlChime(true);
          this.spawnBubbleBurst(c.x, c.y - 24, 12, 0xffffff);
          this.spawnScorePopup(
            c.x,
            c.y - 46,
            `+${gpGained} GROWTH PEARL${gpGained > 1 ? 'S' : ''}!`,
            '#FFFFFF',
            25
          );
          this.spawnSpeechBubble(this.player, 'Yum! Growth pearl!', true, 1.2);
          this.checkGrowthProgress();
        }
      }
      return;
    }

    const viewFallback = this.cameras.main.worldView;
    for (let i = 0; i < this.clams.length; i++) {
      const c = this.clams[i];
      const onScreen = c.x >= viewFallback.left - 120 && c.x <= viewFallback.right + 120;

      if (c.state === 'growing') {
        c.growthProgress += dt / c.growthDuration;
        if (c.growthProgress >= 1) {
          c.growthProgress = 1;
          c.state = 'open';
          c.hasPearl = true;
          c.openTimer = 6.2;
          c.sprite.setFrame(2);
          // Joyful pop-open tween!
          this.tweens.killTweensOf(c.sprite);
          c.sprite.setScale(0.32, 0.24);
          this.tweens.add({
            targets: c.sprite,
            scaleX: 0.28,
            scaleY: 0.28,
            duration: 240,
            ease: 'Back.easeOut',
          });
          const view = this.cameras.main.worldView;
          if (c.x >= view.left - 80 && c.x <= view.right + 80) {
            this.audio.playClamOpen();
          }
        }
      } else {
        c.openTimer -= dt;
        if (c.openTimer <= 0) {
          c.state = 'growing';
          c.hasPearl = false;
          c.growthProgress = 0;
          c.growthDuration = Phaser.Math.FloatBetween(26.0, 36.0);
          c.sprite.setFrame(0);
        }
      }

      if (onScreen) {
        this.drawSeabedClam(c, t);
      }

      if (c.state === 'open' && c.hasPearl && !this.mermaidActive) {
        const dx = this.player.x - c.x;
        const dy = this.player.y - (c.y - 22);
        if (dx * dx + dy * dy < clamReach * clamReach) {
          c.hasPearl = false;
          c.state = 'growing';
          c.growthProgress = 0;
          c.growthDuration = Phaser.Math.FloatBetween(26.0, 36.0);
          c.sprite.setFrame(0);
          this.drawSeabedClam(c, t);

          const gpGained = 1 + this.evoBonuses.extraGrowthPearlsPerClam;
          this.saveData.growthPearls = (this.saveData.growthPearls ?? 0) + gpGained;
          this.levelGrowthPearlsEarned += gpGained;
          this.saveRecords();
          this.evolution?.updateSave(this.saveData);
          this.hud.applySkinPreview(this.saveData);

          this.score += Math.round(120 * this.difficultyProfile.scoreMult);
          this.growth += Math.round(6 * this.evoBonuses.growthGainMult * this.difficultyProfile.growthMult);
          this.audio.playPearlChime(true);
          this.spawnBubbleBurst(c.x, c.y - 24, 12, 0xffffff);
          this.spawnScorePopup(
            c.x,
            c.y - 46,
            `+${gpGained} GROWTH PEARL${gpGained > 1 ? 'S' : ''}!`,
            '#FFFFFF',
            25
          );
          this.spawnSpeechBubble(this.player, 'Yum! Growth pearl!', true, 1.2);
          this.checkGrowthProgress();
        }
      }
    }
  }

  // ===========================================================================
  // --- RARE GLOWING PEARL CHESTS (TIMED BONUS GROWTH & SNAP HAZARD) ---
  // ===========================================================================
  private clearPearlChests(): void {
    for (const ch of this.pearlChests) {
      this.tweens.killTweensOf(ch.sprite);
      ch.shadow.destroy();
      ch.sprite.destroy();
      ch.glowImg?.destroy();
      ch.pearlImg?.destroy();
      ch.warnImg?.destroy();
      ch.snapRingImg?.destroy();
    }
    this.pearlChests = [];
  }

  private spawnPearlChests(): void {
    this.clearPearlChests();

    // 2 rare chests anchored on the sandy seabed, well-spaced from seabed clams
    const positions = [930, 1705];
    const baseScale = 0.22;

    for (let i = 0; i < positions.length; i++) {
      const x = positions[i];
      const y = Math.min(WORLD_HEIGHT - 18, this.getSeabedY(x) + 34);

      const shadow = this.add.ellipse(x, y + 4, 114, 24, 0x241306, 0.42).setDepth(62);
      const glowImg = this.add
        .image(x, y - 47, 'fx_wasm_glow_soft')
        .setDepth(63)
        .setVisible(false);
      const sprite = this.add
        .sprite(x, y, 'pearl_chest', 0)
        .setOrigin(0.5, 0.96)
        .setScale(baseScale)
        .setDepth(64);
      const pearlImg = this.add
        .image(x, y - 47, 'fx_wasm_gold_pearl')
        .setDepth(65)
        .setVisible(false);
      const warnImg = this.add
        .image(x, y - 102, 'fx_wasm_warn_badge')
        .setDepth(66)
        .setVisible(false);
      const snapRingImg = this.add
        .image(x, y - 43, 'fx_wasm_snap_ring')
        .setDepth(67)
        .setVisible(false);

      // Chests start closed with long load times so players must hunt fish to grow
      const chest: SeabedPearlChest = {
        x,
        y,
        shadow,
        glowImg,
        sprite,
        pearlImg,
        warnImg,
        snapRingImg,
        state: 'closed',
        timer: i === 0 ? 14.0 : 22.0,
        hasPearl: false,
        snapGraceTimer: 0,
        rattleTickTimer: 0,
        baseScale,
      };
      this.drawPearlChest(chest, 0);
      this.pearlChests.push(chest);
    }
  }

  private drawPearlChest(ch: SeabedPearlChest, t: number): void {
    const { x, y, baseScale } = ch;
    const pearlY = y - 47;

    if (ch.state === 'open') {
      ch.sprite.setPosition(x, y);
      ch.sprite.setFrame(2);
      ch.sprite.setAngle(0);
      if (!this.tweens.isTweening(ch.sprite)) {
        const breathe = 1 + Math.sin(t * 3.8 + x) * 0.018;
        ch.sprite.setScale(baseScale * breathe, baseScale / breathe);
      }

      const pulse = 1 + Math.sin(t * 4.8 + x) * 0.08;
      const nightBoost = this.nightFactor * 0.24;

      ch.glowImg
        .setVisible(true)
        .setPosition(x, pearlY - 4)
        .setScale(1.5 * pulse)
        .setAlpha(0.38 + nightBoost * 0.6)
        .setTint(0xffe066);

      if (ch.hasPearl) {
        ch.pearlImg
          .setVisible(true)
          .setPosition(x, pearlY)
          .setScale(0.88 * pulse)
          .setAlpha(1);
      } else {
        ch.pearlImg.setVisible(false);
      }
      ch.warnImg.setVisible(false);
      ch.snapRingImg.setVisible(false);
    } else if (ch.state === 'telegraph') {
      const urgency = 1 - Phaser.Math.Clamp(ch.timer / 1.25, 0, 1);
      const shakeAmp = 2.6 + urgency * 3.2;
      const jitterX = Math.sin(t * 62) * shakeAmp;
      const jitterY = Math.cos(t * 74) * (1.2 + urgency * 1.5);
      ch.sprite.setPosition(x + jitterX, y + jitterY);
      ch.sprite.setAngle(Math.sin(t * 54) * (3.8 + urgency * 3.4));
      const lidDip = ch.timer < 0.48 && Math.floor(t * 18) % 2 === 0;
      ch.sprite.setFrame(lidDip ? 1 : 2);
      if (!this.tweens.isTweening(ch.sprite)) {
        const rattleScale = 1 + Math.sin(t * 44) * 0.035;
        ch.sprite.setScale(baseScale * rattleScale, baseScale / rattleScale);
      }

      const flash = 0.5 + 0.5 * Math.sin(t * 26);
      ch.glowImg
        .setVisible(true)
        .setPosition(x, pearlY - 4)
        .setScale(1.3 + flash * 0.3)
        .setAlpha(0.48 + flash * 0.25)
        .setTint(0xff5a47);

      if (ch.hasPearl && !lidDip) {
        ch.pearlImg
          .setVisible(true)
          .setPosition(x + jitterX * 0.6, pearlY + jitterY * 0.6)
          .setScale(0.92)
          .setAlpha(1);
      } else {
        ch.pearlImg.setVisible(false);
      }

      const wy = y - 102 + Math.sin(t * 32) * 3;
      ch.warnImg
        .setVisible(true)
        .setPosition(x, wy)
        .setScale(0.95 + flash * 0.15)
        .setAlpha(1);
      ch.snapRingImg.setVisible(false);
    } else if (ch.state === 'snapping') {
      ch.sprite.setPosition(x, y);
      ch.sprite.setAngle(0);
      ch.sprite.setFrame(ch.timer > 0.42 ? 1 : 0);

      ch.glowImg.setVisible(false);
      ch.pearlImg.setVisible(false);
      ch.warnImg.setVisible(false);

      const snapFrac = 1 - Phaser.Math.Clamp(ch.timer / 0.55, 0, 1);
      if (snapFrac < 0.75) {
        ch.snapRingImg
          .setVisible(true)
          .setPosition(x, pearlY + 4)
          .setScale((26 + snapFrac * 56) / 48)
          .setAlpha(0.85 * (1 - snapFrac));
      } else {
        ch.snapRingImg.setVisible(false);
      }
    } else {
      ch.sprite.setPosition(x, y);
      ch.sprite.setAngle(0);
      if (!this.tweens.isTweening(ch.sprite)) {
        ch.sprite.setScale(baseScale);
      }
      ch.pearlImg.setVisible(false);
      ch.warnImg.setVisible(false);
      ch.snapRingImg.setVisible(false);

      if (ch.timer < 0.65) {
        ch.sprite.setFrame(1);
        const peek = 1 - ch.timer / 0.65;
        ch.glowImg
          .setVisible(true)
          .setPosition(x, pearlY + 6)
          .setScale(0.65)
          .setAlpha(0.24 * peek)
          .setTint(0x59f8ff);
      } else {
        ch.sprite.setFrame(0);
        ch.glowImg.setVisible(false);
      }
    }
  }

  private updatePearlChests(dt: number, t: number): void {
    const playerRad = (SIZE_TIERS[this.tier]?.targetHeightPx ?? 64) * 0.58;
    const view = this.cameras.main.worldView;
    const views = getWasmViews();

    if (views && views.exports.step_chests_batch && this.pearlChests.length > 0) {
      const count = Math.min(this.pearlChests.length, WASM_MAX_CHESTS);
      const f32 = views.chestsF32;
      const u32 = views.chestsU32;

      for (let i = 0; i < count; i++) {
        const ch = this.pearlChests[i];
        const fb = i * WASM_CHEST_F32_STRIDE;
        const ub = i * WASM_CHEST_U32_STRIDE;
        f32[fb + 0] = ch.x;
        f32[fb + 1] = ch.y;
        f32[fb + 2] = ch.timer;
        f32[fb + 3] = ch.snapGraceTimer;
        f32[fb + 4] = ch.rattleTickTimer;
        f32[fb + 5] = ch.baseScale;
        f32[fb + 6] = 0;
        f32[fb + 7] = 0;

        let stateVal = 0;
        if (ch.state === 'open') stateVal = 1;
        else if (ch.state === 'telegraph') stateVal = 2;
        else if (ch.state === 'snapping') stateVal = 3;

        u32[ub + 0] = stateVal;
        u32[ub + 1] = ch.hasPearl ? 1 : 0;
        u32[ub + 2] = 0;
        u32[ub + 3] = 0;
      }

      const playerReach = playerRad + 48 + this.evoBonuses.pearlMagnetBonusPx * 0.35;
      const canInteract = !this.mermaidActive && !this.airborne && !this.skyDropping ? 1 : 0;

      views.exports.step_chests_batch(
        count,
        this.player.x,
        this.player.y,
        playerReach,
        canInteract,
        dt,
        t
      );

      for (let i = 0; i < count; i++) {
        const ch = this.pearlChests[i];
        const fb = i * WASM_CHEST_F32_STRIDE;
        const ub = i * WASM_CHEST_U32_STRIDE;

        ch.timer = f32[fb + 2];
        ch.snapGraceTimer = f32[fb + 3];
        ch.rattleTickTimer = f32[fb + 4];

        const outState = u32[ub + 0];
        const prevSt = ch.state;
        if (outState === 0) ch.state = 'closed';
        else if (outState === 1) ch.state = 'open';
        else if (outState === 2) ch.state = 'telegraph';
        else if (outState === 3) ch.state = 'snapping';

        ch.hasPearl = u32[ub + 1] !== 0;
        const outFlags = u32[ub + 2];
        const onScreen = ch.x >= view.left - 100 && ch.x <= view.right + 100;

        if ((outFlags & 1) && prevSt !== 'open') {
          ch.sprite.setFrame(2);
          this.tweens.killTweensOf(ch.sprite);
          ch.sprite.setScale(ch.baseScale * 1.16, ch.baseScale * 0.86);
          this.tweens.add({
            targets: ch.sprite,
            scaleX: ch.baseScale,
            scaleY: ch.baseScale,
            duration: 240,
            ease: 'Back.easeOut',
          });
          if (onScreen) this.audio.playClamOpen();
        }

        if ((outFlags & 2) && onScreen) {
          this.audio.playChestRattle();
        }

        if ((outFlags & 4) && prevSt !== 'snapping') {
          ch.sprite.setFrame(0);
          this.tweens.killTweensOf(ch.sprite);
          ch.sprite.setScale(ch.baseScale * 1.2, ch.baseScale * 0.82);
          this.tweens.add({
            targets: ch.sprite,
            scaleX: ch.baseScale,
            scaleY: ch.baseScale,
            duration: 210,
            ease: 'Bounce.easeOut',
          });
          if (onScreen) {
            this.audio.playChestSnap();
            this.spawnBubbleBurst(ch.x, ch.y - 42, 6, 0xffe066);
          }
        }

        this.drawPearlChest(ch, t);

        if (outFlags & 8) {
          this.handleChestBonusChomp(ch, t);
        } else if (outFlags & 16) {
          this.handleChestSnapHit(ch);
        }
      }
      return;
    }

    for (const ch of this.pearlChests) {
      if (ch.snapGraceTimer > 0) {
        ch.snapGraceTimer = Math.max(0, ch.snapGraceTimer - dt);
      }

      const onScreen = ch.x >= view.left - 100 && ch.x <= view.right + 100;
      ch.timer -= dt;

      if (ch.state === 'closed') {
        if (ch.timer <= 0) {
          ch.state = 'open';
          ch.hasPearl = true;
          ch.timer = Phaser.Math.FloatBetween(4.6, 5.6);
          ch.sprite.setFrame(2);
          this.tweens.killTweensOf(ch.sprite);
          ch.sprite.setScale(ch.baseScale * 1.16, ch.baseScale * 0.86);
          this.tweens.add({
            targets: ch.sprite,
            scaleX: ch.baseScale,
            scaleY: ch.baseScale,
            duration: 240,
            ease: 'Back.easeOut',
          });
          if (onScreen) {
            this.audio.playClamOpen();
          }
        }
      } else if (ch.state === 'open') {
        if (ch.timer <= 0) {
          ch.state = 'telegraph';
          ch.timer = 1.25;
          ch.rattleTickTimer = 0;
        }
      } else if (ch.state === 'telegraph') {
        ch.rattleTickTimer -= dt;
        if (ch.rattleTickTimer <= 0) {
          ch.rattleTickTimer = 0.24;
          if (onScreen) {
            this.audio.playChestRattle();
          }
        }
        if (ch.timer <= 0) {
          // Slam shut!
          ch.state = 'snapping';
          ch.timer = 0.55;
          ch.hasPearl = false;
          ch.sprite.setFrame(0);
          this.tweens.killTweensOf(ch.sprite);
          ch.sprite.setScale(ch.baseScale * 1.2, ch.baseScale * 0.82);
          this.tweens.add({
            targets: ch.sprite,
            scaleX: ch.baseScale,
            scaleY: ch.baseScale,
            duration: 210,
            ease: 'Bounce.easeOut',
          });
          if (onScreen) {
            this.audio.playChestSnap();
            this.spawnBubbleBurst(ch.x, ch.y - 42, 6, 0xffe066);
          }
        }
      } else if (ch.state === 'snapping') {
        if (ch.timer <= 0) {
          ch.state = 'closed';
          ch.timer = Phaser.Math.FloatBetween(22.0, 28.0);
        }
      }

      this.drawPearlChest(ch, t);

      if (!this.mermaidActive && !this.skyDropping && !this.airborne) {
        const dist = Phaser.Math.Distance.Between(this.player.x, this.player.y, ch.x, ch.y - 44);
        const reach = playerRad + 48 + this.evoBonuses.pearlMagnetBonusPx * 0.35;
        if (dist < reach) {
          if ((ch.state === 'open' || ch.state === 'telegraph') && ch.hasPearl) {
            this.handleChestBonusChomp(ch, t);
          } else if (
            (ch.state === 'snapping' || ch.state === 'closed') &&
            ch.snapGraceTimer <= 0
          ) {
            this.handleChestSnapHit(ch);
          }
        }
      }
    }
  }

  private handleChestBonusChomp(ch: SeabedPearlChest, t: number): void {
    ch.hasPearl = false;
    ch.state = 'closed';
    ch.timer = Phaser.Math.FloatBetween(26.0, 34.0);
    ch.snapGraceTimer = 1.8;
    ch.sprite.setFrame(0);
    this.tweens.killTweensOf(ch.sprite);
    ch.sprite.setScale(ch.baseScale * 1.15, ch.baseScale * 0.86);
    this.tweens.add({
      targets: ch.sprite,
      scaleX: ch.baseScale,
      scaleY: ch.baseScale,
      duration: 220,
      ease: 'Back.easeOut',
    });
    this.drawPearlChest(ch, t);

    // Combo, score, frenzy & modest bonus growth points
    const prevTier = getComboTier(this.combo);
    this.combo = Math.min(this.combo + 1, 15);
    this.comboTimer = COMBO_WINDOW * this.evoBonuses.comboWindowMult;
    this.frenzyMeter = Math.min(100, this.frenzyMeter + 22);
    this.bestCombo = Math.max(this.bestCombo, this.combo);

    const comboTier = getComboTier(this.combo);
    const growthBonus = Math.round(10 * this.evoBonuses.growthGainMult);
    const scoreBonus = 250 * comboTier.multiplier;
    this.growth += growthBonus;
    this.score += scoreBonus;
    this.saveData.pearls += 2;
    this.levelPearlsEarned += 2;

    // Player chomp animation & retro-cartoon chime
    this.chompPopTimer = 0.22;
    this.chompingTimer = 0.28;
    this.player.play(this.activeSkinAssets.chompAnimKey, true);
    this.audio.playChestBonus();

    // Satisfying burst of golden/cyan sparkles & bubbles
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2 + Math.random() * 0.25;
      const dist = Phaser.Math.Between(44, 108);
      const spark = this.add
        .image(ch.x, ch.y - 48, 'fx_spark')
        .setScale(Phaser.Math.FloatBetween(0.38, 0.68))
        .setTint(i % 2 === 0 ? 0xffe047 : 0x6cf5e8)
        .setDepth(142);
      this.tweens.add({
        targets: spark,
        x: ch.x + Math.cos(a) * dist,
        y: ch.y - 48 + Math.sin(a) * dist - 22,
        scale: 0.05,
        alpha: 0,
        angle: Phaser.Math.Between(-160, 160),
        duration: Phaser.Math.Between(380, 560),
        ease: 'Cubic.easeOut',
        onComplete: () => spark.destroy(),
      });
    }
    this.spawnBubbleBurst(ch.x, ch.y - 48, 16, 0x7ef8ff);

    // Floating text popups
    this.spawnScorePopup(ch.x, ch.y - 76, `+${growthBonus} GROWTH!`, '#FFE047', 30);
    const scoreLabel =
      comboTier.multiplier >= 2 ? `+${scoreBonus} x${comboTier.multiplier}!` : `+${scoreBonus}`;
    this.spawnScorePopup(ch.x, ch.y - 44, scoreLabel, '#6CF5E8', 24);

    if (comboTier.multiplier > prevTier.multiplier && comboTier.multiplier >= 4) {
      this.hud.showBanner(comboTier.label, comboTier.color);
    }
    this.spawnSpeechBubble(this.player, 'Jackpot! +GROWTH!', true, 1.35);

    this.saveRecords();
    this.checkGrowthProgress();
  }

  private handleChestSnapHit(ch: SeabedPearlChest): void {
    if (
      this.invulnTimer > 0 ||
      this.mermaidActive ||
      (this.frenzyTimer > 0 && this.dashTimer > 0)
    ) {
      return;
    }

    ch.snapGraceTimer = 1.4;
    // Animate fierce cartoon snap-chomp on the chest!
    ch.sprite.setFrame(1);
    this.tweens.killTweensOf(ch.sprite);
    ch.sprite.setScale(ch.baseScale * 1.24, ch.baseScale * 0.78);
    this.tweens.add({
      targets: ch.sprite,
      scaleX: ch.baseScale,
      scaleY: ch.baseScale,
      duration: 220,
      ease: 'Bounce.easeOut',
      onStart: () => {
        this.time.delayedCall(65, () => {
          if (ch.sprite?.active && (ch.state === 'closed' || ch.state === 'snapping')) {
            ch.sprite.setFrame(0);
          }
        });
      },
    });
    this.audio.playChestSnap();

    const dx = this.player.x - ch.x;
    const dy = this.player.y - (ch.y - 44);
    const ang = Math.atan2(dy - 24, dx || (this.facingRight ? -1 : 1));

    if (this.hasShield) {
      this.hasShield = false;
      this.invulnTimer = 1.25;
      this.playerVx = Math.cos(ang) * 360;
      this.playerVy = Math.min(-260, Math.sin(ang) * 360);
      this.audio.playPowerup();
      this.spawnBubbleBurst(this.player.x, this.player.y, 14, 0x6cf5e8);
      this.hud.showBanner('SHIELD BLOCKED CHEST SNAP!', '#6CF5E8');
      this.spawnSpeechBubble(this.player, 'Close one!', true, 1.2);
      return;
    }

    // Brief knockback & stun hazard hit (no bonus awarded)
    this.chestStunTimer = 0.65 * this.evoBonuses.statusDurationMult;
    this.invulnTimer = 1.2;
    this.hurtBlinkTimer = 1.0;
    this.combo = 0;
    this.comboTimer = 0;

    this.playerVx = Math.cos(ang) * 430;
    this.playerVy = Math.min(-340, Math.sin(ang) * 430);

    this.cameras.main.shake(170, 0.008);
    this.spawnBubbleBurst(ch.x, ch.y - 44, 12, 0xff7b89);
    this.spawnScorePopup(ch.x, ch.y - 72, 'SNAP!', '#FF6B6B', 30);
    this.spawnSpeechBubble(this.player, 'Yowch! Snapped!', true, 1.2);

    this.player.setTint(0xff5266).setTintMode(Phaser.TintModes.FILL);
    this.time.delayedCall(140, () => {
      if (this.player?.active) {
        this.applyPlayerCustomization();
      }
    });
  }

  private triggerShock(fromX: number, fromY: number): void {
    if (this.invulnTimer > 0 || this.megaJawTimer > 0 || this.mermaidActive) return;
    if (this.hasShield) {
      this.hasShield = false;
      this.invulnTimer = 1.2;
      this.hud.showBanner('SHIELD BLOCKED SHOCK!', '#6CF5E8');
      return;
    }
    this.shockTimer = 1.1 * this.evoBonuses.statusDurationMult;
    this.invulnTimer = 1.3;
    const ang = Math.atan2(this.player.y - fromY, this.player.x - fromX);
    this.playerVx = Math.cos(ang) * 320;
    this.playerVy = Math.sin(ang) * 320;
    this.audio.playHurt();
    this.audio.playStatusEffect('shock');
    this.cameras.main.shake(180, 0.008);
    this.spawnBubbleBurst(this.player.x, this.player.y, 12, 0xffe047);
    this.spawnSpeechBubble(this.player, 'ZAP!!', true, 1.1);
    this.hud.showBanner('SHOCKED!', '#FFE047');
  }

  private triggerPoison(): void {
    if (this.hasShield || this.megaJawTimer > 0 || this.mermaidActive) return;
    this.poisonTimer = 2.8 * this.evoBonuses.statusDurationMult;
    this.audio.playHurt();
    this.audio.playStatusEffect('poison');
    this.spawnBubbleBurst(this.player.x, this.player.y, 10, 0x7bff6b);
    this.spawnSpeechBubble(this.player, 'Ugh, spiky!', true, 1.25);
    this.hud.showBanner('POISONED! SLOWED!', '#7BFF6B');
  }

  private triggerInkBlind(): void {
    if (this.hasShield || this.megaJawTimer > 0 || this.mermaidActive) return;
    this.inkTimer = 2.6 * this.evoBonuses.statusDurationMult;
    this.audio.playBoom();
    this.audio.playStatusEffect('ink');
    this.spawnSpeechBubble(this.player, 'Whoa! Ink!', true, 1.3);
    this.hud.showBanner('INK BLIND!', '#C58CFF');
    this.drawInkSplatter(1);
  }

  private drawInkSplatter(alpha: number): void {
    if (alpha <= 0.02) {
      if (this.inkOverlayGfx) this.inkOverlayGfx.setVisible(false);
      for (const s of this.inkBlotchSprites) s.setVisible(false);
      return;
    }
    const w = this.scale.width;
    const h = this.scale.height;
    const blotches = [
      [w * 0.25, h * 0.36, Math.min(w, h) * 0.16],
      [w * 0.52, h * 0.48, Math.min(w, h) * 0.22],
      [w * 0.74, h * 0.38, Math.min(w, h) * 0.15],
      [w * 0.38, h * 0.68, Math.min(w, h) * 0.14],
      [w * 0.65, h * 0.66, Math.min(w, h) * 0.17],
    ];
    for (let i = 0; i < blotches.length; i++) {
      const [bx, by, br] = blotches[i];
      const s = this.inkBlotchSprites[i];
      if (s) {
        s.setVisible(true)
          .setPosition(bx, by)
          .setScale((br * 2.1) / 96)
          .setAlpha(0.88 * alpha);
      }
    }
  }

  private updateStatusEffects(dt: number, t: number): void {
    if (this.shockTimer > 0) {
      this.shockTimer = Math.max(0, this.shockTimer - dt);
      if (Math.sin(t * 45) > 0) {
        this.player.setTint(0xffe047).setTintMode(Phaser.TintModes.FILL);
      } else {
        this.applyPlayerCustomization();
      }
      if (this.shockTimer <= 0) {
        this.applyPlayerCustomization();
      }
    } else if (this.poisonTimer > 0) {
      this.poisonTimer = Math.max(0, this.poisonTimer - dt);
      this.player.setTint(0x88ff66).setTintMode(Phaser.TintModes.MULTIPLY);
      this.poisonBubbleTimer -= dt;
      if (this.poisonBubbleTimer <= 0) {
        this.poisonBubbleTimer = 0.22;
        const b = this.add
          .image(this.player.x + Phaser.Math.Between(-24, 24), this.player.y - 10, 'fx_bubble')
          .setScale(0.32)
          .setTint(0x7bff6b)
          .setDepth(124);
        this.tweens.add({
          targets: b,
          y: b.y - 36,
          alpha: 0,
          duration: 420,
          onComplete: () => b.destroy(),
        });
      }
      if (this.poisonTimer <= 0) {
        this.applyPlayerCustomization();
      }
    }

    if (this.inkTimer > 0) {
      this.inkTimer = Math.max(0, this.inkTimer - dt);
      const fade = this.inkTimer < 0.7 ? this.inkTimer / 0.7 : 1;
      this.drawInkSplatter(fade);
    }
  }

  // ===========================================================================
  // --- COLLECTIBLE PINK CURRENCY PEARLS & BONUS BUBBLES ---
  // ===========================================================================
  private spawnPearlPickup(
    x: number,
    y: number,
    value = 1,
    isBubbleBonus = false,
    vx = 0,
    vy = 35,
    fromMermaid = false
  ): void {
    const isBigPink = !isBubbleBonus && value >= 3;
    const glowHex = isBubbleBonus ? 0x6bffea : isBigPink ? 0xff5ce6 : 0xff8ce0;
    const glow = this.add.circle(x, y, isBigPink ? 34 : 26, glowHex, 0.34).setDepth(116);
    const sprite = this.add
      .image(x, y, isBubbleBonus ? 'fx_bubble' : 'pearl_gem')
      .setScale(isBubbleBonus ? 0.85 : isBigPink ? 0.24 : 0.19)
      .setDepth(118);

    if (!isBubbleBonus) {
      // Vibrant Pink Currency Pearls!
      sprite.setTint(isBigPink ? 0xff6ee6 : 0xff94e3);
    } else {
      sprite.setTint(Phaser.Utils.Array.GetRandom([0x8cf8ff, 0xff9de2, 0xffe66b, 0x7effb0]));
    }

    this.pearls.push({
      sprite,
      glow,
      value,
      scoreBonus: isBubbleBonus ? 65 : value * 120,
      isBubbleBonus,
      isSkyPearl: false,
      fromMermaid,
      vx,
      vy,
      baseY: y,
      phase: Math.random() * Math.PI * 2,
      life: 13.5,
    });
  }

  private updatePearls(dt: number, t: number): void {
    const magnet = this.evoBonuses.pearlMagnetBonusPx +
      (this.companion?.who === 'dot' && this.companion.hearts > 0 && this.companion.role === 'help' ? 75 : 0);
    const playerRad = (SIZE_TIERS[this.tier]?.targetHeightPx ?? 64) * 0.62;
    const views = getWasmViews();

    if (views && views.exports.step_pearls_batch && this.pearls.length > 0) {
      const count = Math.min(this.pearls.length, WASM_MAX_PEARLS);
      const f32 = views.pearlsF32;
      const u32 = views.pearlsU32;

      for (let i = 0; i < count; i++) {
        const p = this.pearls[i];
        const fb = i * WASM_PEARL_F32_STRIDE;
        const ub = i * WASM_PEARL_U32_STRIDE;

        f32[fb + 0] = p.sprite.x;
        f32[fb + 1] = p.sprite.y;
        f32[fb + 2] = p.vx;
        f32[fb + 3] = p.vy;
        f32[fb + 4] = p.baseY;
        f32[fb + 5] = p.phase;
        f32[fb + 6] = p.life;
        f32[fb + 7] = 1.0;

        let flagsIn = 0;
        if (p.isBubbleBonus) flagsIn |= 1;
        if (p.isSkyPearl) flagsIn |= 2;

        u32[ub + 0] = p.value;
        u32[ub + 1] = p.scoreBonus;
        u32[ub + 2] = flagsIn;
        u32[ub + 3] = 0;
      }

      views.exports.step_pearls_batch(
        count,
        this.player.x,
        this.player.y,
        playerRad,
        magnet,
        this.airborne ? 1 : 0,
        dt,
        t
      );

      for (let i = count - 1; i >= 0; i--) {
        const p = this.pearls[i];
        const fb = i * WASM_PEARL_F32_STRIDE;
        const ub = i * WASM_PEARL_U32_STRIDE;

        p.sprite.x = f32[fb + 0];
        p.sprite.y = f32[fb + 1];
        p.vx = f32[fb + 2];
        p.vy = f32[fb + 3];
        p.baseY = f32[fb + 4];
        p.life = f32[fb + 6];
        const pulse = f32[fb + 7];

        p.glow.setPosition(p.sprite.x, p.sprite.y).setScale(pulse);

        const outFlags = u32[ub + 3];
        if (outFlags & 1) {
          this.score += p.scoreBonus;
          if (!p.isBubbleBonus && p.value > 0) {
            this.saveData.pearls += p.value;
            this.levelPearlsEarned += p.value;
            this.audio.playChomp(Math.min(12, this.levelPearlsEarned + 3));
            this.spawnScorePopup(
              p.sprite.x,
              p.sprite.y,
              `+${p.value} PEARL${p.value > 1 ? 'S' : ''}!`,
              p.value >= 3 ? '#FFE047' : '#9BF9FF',
              p.value >= 3 ? 30 : 25
            );
            if (Math.random() < 0.35) {
              this.spawnSpeechBubble(this.player, 'Ooh, shiny pearl!', true, 1.15);
            }
            this.spawnBubbleBurst(p.sprite.x, p.sprite.y, 10, p.value >= 3 ? 0xffe047 : 0x9bf9ff);
            this.saveRecords();
          } else {
            this.audio.playChomp(6);
            this.spawnScorePopup(p.sprite.x, p.sprite.y, `+${p.scoreBonus}`, '#6BFFEA', 24);
            this.spawnBubbleBurst(p.sprite.x, p.sprite.y, 6, 0x9bf9ff);
          }

          p.glow.destroy();
          p.sprite.destroy();
          this.pearls.splice(i, 1);
          continue;
        }

        if (outFlags & 2) {
          p.glow.destroy();
          p.sprite.destroy();
          this.pearls.splice(i, 1);
        }
      }
      return;
    }

    for (let i = this.pearls.length - 1; i >= 0; i--) {
      const p = this.pearls[i];
      p.life -= dt;

      if (p.isSkyPearl) {
        p.sprite.y = p.baseY + Math.sin(t * 3.5 + p.phase) * 10;
      } else if (p.fromMermaid) {
        // Mermaid bonus pearls & bubbles cascade downward briskly for snappy collection!
        p.vx *= Math.max(0, 1 - 2.2 * dt);
        const targetFallVy = p.isBubbleBonus ? 205 : 185;
        p.vy = Phaser.Math.Linear(p.vy, targetFallVy, Math.min(1, 4.2 * dt));
        const swayX = Math.sin(t * 4.5 + p.phase) * (p.isBubbleBonus ? 38 : 16);
        p.sprite.x = Phaser.Math.Clamp(p.sprite.x + (p.vx + swayX) * dt, 70, WORLD_WIDTH - 70);
        p.sprite.y = Phaser.Math.Clamp(
          p.sprite.y + p.vy * dt,
          WATER_SURFACE_Y + 30,
          WORLD_HEIGHT - SEABED_MARGIN - 24
        );
      } else if (p.isBubbleBonus) {
        p.sprite.y -= 28 * dt;
        p.sprite.x += Math.sin(t * 3.6 + p.phase) * 34 * dt;
      } else {
        p.vx *= Math.max(0, 1 - 1.8 * dt);
        p.vy = Phaser.Math.Linear(p.vy, 26, Math.min(1, 2.2 * dt));
        p.sprite.x = Phaser.Math.Clamp(p.sprite.x + p.vx * dt, 70, WORLD_WIDTH - 70);
        p.sprite.y = Phaser.Math.Clamp(
          p.sprite.y + p.vy * dt + Math.sin(t * 4 + p.phase) * 18 * dt,
          WATER_SURFACE_Y + 30,
          WORLD_HEIGHT - SEABED_MARGIN - 24
        );
      }

      const pulse = 1 + Math.sin(t * 6 + p.phase) * 0.1;
      p.glow.setPosition(p.sprite.x, p.sprite.y).setScale(pulse);

      const shopMagnetBonus = this.saveData.ownedItems.includes('ability_magnet') ? 110 : 0;
      const totalMagnet = magnet + shopMagnetBonus;
      const canInteractSky = !p.isSkyPearl || this.airborne;
      const dist = Phaser.Math.Distance.Between(p.sprite.x, p.sprite.y, this.player.x, this.player.y);
      const magnetRange = p.isSkyPearl
        ? playerRad + 72 + totalMagnet * 0.5
        : playerRad + 95 + totalMagnet;
      if (canInteractSky && dist < magnetRange && dist > 1) {
        const pull = (380 + (totalMagnet > 0 ? 120 : 0)) * dt;
        p.sprite.x += ((this.player.x - p.sprite.x) / dist) * pull;
        if (p.isSkyPearl) {
          p.baseY += ((this.player.y - p.sprite.y) / dist) * pull;
          p.sprite.y = p.baseY;
        } else {
          p.sprite.y += ((this.player.y - p.sprite.y) / dist) * pull;
        }
      }

      if (canInteractSky && dist < playerRad + 36) {
        this.score += p.scoreBonus;
        if (!p.isBubbleBonus && p.value > 0) {
          this.saveData.pearls += p.value;
          this.levelPearlsEarned += p.value;
          this.audio.playChomp(Math.min(12, this.levelPearlsEarned + 3));
          this.spawnScorePopup(
            p.sprite.x,
            p.sprite.y,
            `+${p.value} PEARL${p.value > 1 ? 'S' : ''}!`,
            p.value >= 3 ? '#FFE047' : '#9BF9FF',
            p.value >= 3 ? 30 : 25
          );
          if (Math.random() < 0.35) {
            this.spawnSpeechBubble(this.player, 'Ooh, shiny pearl!', true, 1.15);
          }
          this.spawnBubbleBurst(p.sprite.x, p.sprite.y, 10, p.value >= 3 ? 0xffe047 : 0x9bf9ff);
          this.saveRecords();
        } else {
          this.audio.playChomp(6);
          this.spawnScorePopup(p.sprite.x, p.sprite.y, `+${p.scoreBonus}`, '#6BFFEA', 24);
          this.spawnBubbleBurst(p.sprite.x, p.sprite.y, 6, 0x9bf9ff);
        }

        p.glow.destroy();
        p.sprite.destroy();
        this.pearls.splice(i, 1);
        continue;
      }

      if (p.life <= 0 || (!p.isSkyPearl && p.sprite.y < WATER_SURFACE_Y - 25)) {
        p.glow.destroy();
        p.sprite.destroy();
        this.pearls.splice(i, 1);
      }
    }
  }

  // ===========================================================================
  // --- BOSS FIGHT SYSTEM (LEVELS 3 & 6) ---
  // ===========================================================================
  private loadBossMotion(cfg: BossConfig): void {
    if (cfg.textureKey !== cfg.id) return;
    const key = cfg.id + '-motion';
    if (!this.textures.exists(key)) {
      this.load.image(key, 'assets/swim/' + cfg.id + '.webp');
      if (!this.load.isLoading()) this.load.start();
    }
  }

  private startBossFight(bossCfg: BossConfig): void {
    this.loadBossMotion(bossCfg);
    if (this.gameMode === 'campaign' && this.currentLevel.id <= MAIN_LEVEL_COUNT) {
      this.lives = MAX_LIVES + this.evoBonuses.bonusMaxLives;
      this.invulnTimer = Math.max(this.invulnTimer, 2);
    }
    for (const f of this.fishes) {
      if (f.config.predator) f.fleeing = true;
    }
    for (const w of this.whirlpools) w.sprite.destroy();
    this.whirlpools = [];
    for (const s of this.submarines) s.sprite.destroy();
    this.submarines = [];
    for (const d of this.depthCharges) {
      d.blinkRing.destroy();
      d.sprite.destroy();
    }
    this.depthCharges = [];

    const view = this.cameras.main.worldView;
    const spawnX = Math.min(WORLD_WIDTH - 90, view.right + 160);
    const spawnY = Phaser.Math.Clamp(this.player.y, WATER_SURFACE_Y + 180, WORLD_HEIGHT - 240);

    const frame = this.textures.getFrame(bossCfg.textureKey);
    const baseScale = bossCfg.targetHeightPx / bossCfg.opaqueHeightPx;
    const displayScale = bossCfg.textureKey === bossCfg.id && frame
      ? Math.min(bossCfg.targetHeightPx / frame.height, 370 / frame.width)
      : baseScale;
    const sprite = this.add
      .image(spawnX, spawnY, bossCfg.textureKey)
      .setOrigin(0.5, 0.5)
      .setScale(displayScale)
      .setFlipX(true)
      .setDepth(118);

    const shieldGfx = this.add.graphics().setDepth(123);
    const telegraphGfx = this.add.graphics().setDepth(112);
    const stunStarsText = this.add
      .text(spawnX, spawnY - bossCfg.targetHeightPx * 0.65, '★ DIZZY! CHOMP! ★', {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '22px',
        color: '#FFE047',
        stroke: '#0B2340',
        strokeThickness: 6,
      })
      .setOrigin(0.5)
      .setResolution(getGameDpr())
      .setDepth(136)
      .setVisible(false);

    this.boss = {
      config: bossCfg,
      sprite,
      shieldGfx,
      telegraphGfx,
      stunStarsText,
      hp: bossCfg.maxHp,
      maxHp: bossCfg.maxHp,
      phase: 'enter',
      phaseTimer: 1.8,
      vx: -240,
      vy: 0,
      dir: -1,
      kinematics: createSwimKinematics(0),
      strikeTime: 0,
      blinkTimer: 2.4,
      shielded: true,
      hurtCooldown: 0,
      chargeTargetX: this.player.x,
      chargeTargetY: this.player.y,
      orbSpawnTimer: 2.2,
      attackCycle: 0,
      laserAngle: Math.PI,
      laserSweepDir: 1,
      subTimer: 0,
      zigzagTargets: [],
      zigzagIdx: 0,
      jawOpenAnim: 0,
    };

    this.cameras.main.shake(320, 0.01);
    this.audio.playBoom();
    this.hud.showBanner(`WARNING! ${bossCfg.name}!`, '#FF5C8A');
    this.spawnSpeechBubble(this.player, 'Whoa! Boss time!', true, 1.5);
  }

  private spawnStunOrb(): void {
    if (!this.boss || this.stunOrbs.length >= 2) return;
    const view = this.cameras.main.worldView;
    const x = Phaser.Math.Clamp(
      view.left + Phaser.Math.Between(160, Math.max(240, Math.round(view.width) - 160)),
      180,
      WORLD_WIDTH - 180
    );
    const y = Phaser.Math.Between(WATER_SURFACE_Y + 110, WORLD_HEIGHT - SEABED_MARGIN - 120);
    const glow = this.add.circle(x, y, 36, 0x4ee1ff, 0.3).setDepth(116);
    const sprite = this.add.image(x, y, 'fx_stun_orb').setScale(0.95).setDepth(118);
    this.stunOrbs.push({ sprite, glow, baseY: y, phase: Math.random() * Math.PI * 2, life: 12 });
  }

  private updateStunOrbs(dt: number, t: number): void {
    const playerRad = (SIZE_TIERS[this.tier]?.targetHeightPx ?? 54) * 0.58;
    for (let i = this.stunOrbs.length - 1; i >= 0; i--) {
      const orb = this.stunOrbs[i];
      orb.life -= dt;
      const y = orb.baseY + Math.sin(t * 4 + orb.phase) * 14;
      orb.sprite.setPosition(orb.sprite.x, y).setAngle(Math.sin(t * 5 + orb.phase) * 15);
      orb.glow.setPosition(orb.sprite.x, y).setScale(1 + Math.sin(t * 7 + orb.phase) * 0.14);

      const dist = Phaser.Math.Distance.Between(orb.sprite.x, y, this.player.x, this.player.y);
      if (dist < playerRad + 34) {
        this.audio.playPowerup();
        this.spawnBubbleBurst(orb.sprite.x, y, 12, 0x4ee1ff);
        // Carry one hit of protection into the approach through lingering projectiles.
        if (this.gameMode === 'campaign' && this.boss) this.hasShield = true;
        if (this.boss && this.boss.phase !== 'stunned') {
          this.stunBoss(4.0, 'SHIELD SHATTERED! CHOMP NOW!');
        }
        orb.glow.destroy();
        orb.sprite.destroy();
        this.stunOrbs.splice(i, 1);
        continue;
      }

      if (orb.life <= 0) {
        orb.glow.destroy();
        orb.sprite.destroy();
        this.stunOrbs.splice(i, 1);
      }
    }
  }

  private stunBoss(duration: number, bannerMsg?: string): void {
    if (!this.boss) return;
    this.boss.phase = 'stunned';
    this.boss.phaseTimer = duration;
    this.boss.shielded = false;
    this.boss.jawOpenAnim = 0;
    this.boss.vx *= 0.2;
    this.boss.vy *= 0.2;
    this.boss.telegraphGfx.clear();
    this.spawnBubbleBurst(this.boss.sprite.x, this.boss.sprite.y, 18, 0x4ee1ff);
    if (bannerMsg) {
      this.hud.showBanner(bannerMsg, '#6BFF8A');
    }
  }

  private spawnBossProjectile(opts: {
    x: number;
    y: number;
    vx: number;
    vy: number;
    radius: number;
    color: number;
    outline?: number;
    kind: BossProjectile['kind'];
    life: number;
    gravity?: number;
    splitDelay?: number;
  }): void {
    const gfx = this.add.graphics().setPosition(opts.x, opts.y).setDepth(121);
    const p: BossProjectile = {
      gfx,
      x: opts.x,
      y: opts.y,
      vx: opts.vx,
      vy: opts.vy,
      radius: opts.radius,
      color: opts.color,
      outline: opts.outline ?? 0x101c3a,
      kind: opts.kind,
      life: opts.life,
      maxLife: opts.life,
      gravity: opts.gravity ?? 0,
      splitDelay: opts.splitDelay,
      hasSplit: false,
    };
    this.drawProjectileShape(p);
    this.bossProjectiles.push(p);
  }

  private drawProjectileShape(p: BossProjectile): void {
    const g = p.gfx;
    const r = p.radius;
    if (p.kind === 'spike') {
      g.fillStyle(p.color, 1);
      g.lineStyle(3, p.outline, 1);
      g.beginPath();
      g.moveTo(r * 1.6, 0);
      g.lineTo(-r * 0.8, r * 0.7);
      g.lineTo(-r * 0.8, -r * 0.7);
      g.closePath();
      g.fillPath();
      g.strokePath();
    } else if (p.kind === 'ice') {
      g.fillStyle(0xd8fbff, 0.95);
      g.lineStyle(3, 0x101c3a, 1);
      g.beginPath();
      g.moveTo(0, -r * 1.3);
      g.lineTo(r, 0);
      g.lineTo(0, r * 1.3);
      g.lineTo(-r, 0);
      g.closePath();
      g.fillPath();
      g.strokePath();
    } else if (p.kind === 'sludge') {
      g.fillStyle(0x9eff3b, 0.35);
      g.fillCircle(0, 0, r * 1.45);
      g.fillStyle(0x7be82e, 0.96);
      g.lineStyle(3, 0x1a2e08, 1);
      g.fillCircle(0, 0, r);
      g.strokeCircle(0, 0, r);
      g.fillStyle(0xdfff99, 0.8);
      g.fillCircle(-r * 0.3, -r * 0.3, r * 0.3);
    } else if (p.kind === 'ink') {
      g.fillStyle(0x2e124d, 0.85);
      g.lineStyle(3, 0xc58cff, 0.95);
      g.fillCircle(0, 0, r);
      g.strokeCircle(0, 0, r);
    } else if (p.kind === 'electric') {
      g.fillStyle(0x4ee1ff, 0.35);
      g.fillCircle(0, 0, r * 1.5);
      g.fillStyle(0xffe65c, 0.95);
      g.lineStyle(3, 0x101c3a, 1);
      g.fillCircle(0, 0, r);
      g.strokeCircle(0, 0, r);
    } else {
      g.fillStyle(p.color, 0.95);
      g.lineStyle(3, p.outline, 1);
      g.fillCircle(0, 0, r);
      g.strokeCircle(0, 0, r);
    }
    if (p.kind === 'spike') g.setRotation(Math.atan2(p.vy, p.vx));
  }

  private updateBossProjectiles(dt: number, t: number): void {
    const playerRad = (SIZE_TIERS[this.tier]?.targetHeightPx ?? 54) * 0.46;

    for (let i = this.bossProjectiles.length - 1; i >= 0; i--) {
      const p = this.bossProjectiles[i];
      p.life -= dt;
      if (p.gravity) p.vy += p.gravity * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;

      // Ice shard delayed split into 3 faster frost splinters!
      if (p.kind === 'ice' && p.splitDelay !== undefined && !p.hasSplit) {
        p.splitDelay -= dt;
        if (p.splitDelay <= 0) {
          p.hasSplit = true;
          const baseAng = Math.atan2(this.player.y - p.y, this.player.x - p.x);
          for (const offset of [-0.32, 0, 0.32]) {
            this.spawnBossProjectile({
              x: p.x,
              y: p.y,
              vx: Math.cos(baseAng + offset) * 340,
              vy: Math.sin(baseAng + offset) * 340,
              radius: 10,
              color: 0x9bf9ff,
              kind: 'spike',
              life: 2.2,
            });
          }
          p.life = 0;
        }
      }

      p.gfx.setPosition(p.x, p.y).setScale(1 + Math.sin(t * 14 + i) * 0.12);
      if (p.kind === 'spike') p.gfx.setRotation(Math.atan2(p.vy, p.vx));

      // Collision with Pip
      if (!this.mermaidActive && !this.skyDropping && this.screen === 'playing') {
        const dist = Phaser.Math.Distance.Between(p.x, p.y, this.player.x, this.player.y);
        if (dist < playerRad + p.radius * 0.85) {
          if (p.kind === 'ink') {
            this.triggerInkBlind();
          } else if (p.kind === 'sludge') {
            this.triggerPoison();
          } else if (p.kind === 'electric') {
            this.triggerShock(p.x, p.y);
          }
          this.damagePlayer(p.x, p.y);
          p.life = 0;
        } else if (p.life > 0 && this.companion &&
          Math.hypot(p.x - this.companion.sprite.x, p.y - this.companion.sprite.y) < p.radius + 13 &&
          this.companion.takeHit()) {
          p.life = 0;
        }
      }

      if (
        p.life <= 0 ||
        p.x < -80 ||
        p.x > WORLD_WIDTH + 80 ||
        p.y < WATER_SURFACE_Y - 80 ||
        p.y > WORLD_HEIGHT + 80
      ) {
        p.gfx.destroy();
        this.bossProjectiles.splice(i, 1);
      }
    }
  }

  private drawBossGiantJaws(
    g: Phaser.GameObjects.Graphics,
    sp: Phaser.GameObjects.Image,
    dir: number,
    rad: number,
    openAmt: number,
    t: number
  ): void {
    const snap = 0.5 + 0.5 * Math.sin(t * 28);
    const mouthX = sp.x + dir * rad * 0.78;
    const mouthY = sp.y + 6;
    const jawSpread = (16 + snap * 24) * openAmt;

    // Armored energy shield arc guarding front of snout
    g.lineStyle(7, 0x59f8ff, 0.9);
    g.beginPath();
    g.arc(
      sp.x + dir * rad * 0.35,
      sp.y,
      rad * 0.82,
      dir > 0 ? -1.15 : Math.PI - 1.15,
      dir > 0 ? 1.15 : Math.PI + 1.15
    );
    g.strokePath();

    // Giant upper & lower snapping Vector Toon teeth!
    g.fillStyle(0xffffff, 1);
    g.lineStyle(3, 0x101c3a, 1);
    for (let ti = 0; ti < 4; ti++) {
      const tx = mouthX + dir * (ti * 14 - 8);
      // Upper fang pointing down
      g.beginPath();
      g.moveTo(tx - 6, mouthY - jawSpread);
      g.lineTo(tx, mouthY - jawSpread + 15);
      g.lineTo(tx + 6, mouthY - jawSpread);
      g.closePath();
      g.fillPath();
      g.strokePath();
      // Lower fang pointing up
      g.beginPath();
      g.moveTo(tx - 6, mouthY + jawSpread);
      g.lineTo(tx, mouthY + jawSpread - 15);
      g.lineTo(tx + 6, mouthY + jawSpread);
      g.closePath();
      g.fillPath();
      g.strokePath();
    }
  }

  private applyBeamToAllyAndCheckPlayer(
    x1: number,
    y1: number,
    angle: number,
    length: number,
    halfWidth: number
  ): boolean {
    const ally = this.companion;
    if (ally) {
      const ax = ally.sprite.x - x1, ay = ally.sprite.y - y1;
      const along = ax * Math.cos(angle) + ay * Math.sin(angle);
      if (along >= 0 && along <= length && Math.abs(ay * Math.cos(angle) - ax * Math.sin(angle)) < halfWidth + 13) ally.takeHit();
    }
    const dx = this.player.x - x1;
    const dy = this.player.y - y1;
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    const proj = dx * cos + dy * sin;
    if (proj < 0 || proj > length) return false;
    const perp = Math.abs(-dx * sin + dy * cos);
    const playerRad = (SIZE_TIERS[this.tier]?.targetHeightPx ?? 54) * 0.42;
    return perp < halfWidth + playerRad;
  }

  private resolveEffectiveBossStyle(b: ActiveBoss): NonNullable<BossConfig['attackStyle']> {
    const style = b.config.attackStyle ?? 'shield_jaw_dash';
    if (style !== 'razorfin_multiphase') return style;
    // Lord Razorfin escalates across 3 distinct phases!
    if (b.hp > Math.ceil(b.maxHp * 0.68)) {
      return 'shockwave_jaw_charge';
    }
    if (b.hp > Math.ceil(b.maxHp * 0.34)) {
      return b.attackCycle % 2 === 0 ? 'laser_beam' : 'starburst_spikes';
    }
    // Enraged final phase: alternates Tide-Pearl laser beams & shielded mega-jaw charges!
    return b.attackCycle % 2 === 0 ? 'laser_beam' : 'shield_jaw_dash';
  }

  private updateBoss(dt: number, t: number): void {
    const b = this.boss;
    if (!b) return;
    const sp = b.sprite;
    const previousX = sp.x, previousY = sp.y;
    b.phaseTimer -= dt;
    if (b.hurtCooldown > 0) b.hurtCooldown = Math.max(0, b.hurtCooldown - dt);

    if (b.phase !== 'stunned') {
      b.orbSpawnTimer -= dt;
      if (b.orbSpawnTimer <= 0) {
        b.orbSpawnTimer = 5.4;
        this.spawnStunOrb();
      }
    }

    b.telegraphGfx.clear();
    b.shieldGfx.clear();

    const style = this.resolveEffectiveBossStyle(b);
    const aimedVolley = style === 'feather_volley' || style === 'crystal_fan' || style === 'kraken_crosscurrent';

    if (b.phase === 'enter') {
      sp.x += b.vx * dt;
      if (b.phaseTimer <= 0) {
        b.phase = 'patrol';
        b.phaseTimer = 2.6;
        b.shielded = true;
      }
    } else if (b.phase === 'patrol') {
      const dx = this.player.x - sp.x;
      const desiredX = this.player.x + (dx < 0 ? 350 : -350);
      const desiredY = Phaser.Math.Clamp(this.player.y, WATER_SURFACE_Y + 130, WORLD_HEIGHT - 190);
      const toX = desiredX - sp.x;
      const toY = desiredY - sp.y;
      const dist = Math.hypot(toX, toY) || 1;
      b.vx = Phaser.Math.Linear(b.vx, (toX / dist) * b.config.patrolSpeed, Math.min(1, 3.2 * dt));
      b.vy = Phaser.Math.Linear(b.vy, (toY / dist) * b.config.patrolSpeed, Math.min(1, 3.2 * dt));
      sp.x = Phaser.Math.Clamp(sp.x + b.vx * dt, 160, WORLD_WIDTH - 160);
      sp.y = Phaser.Math.Clamp(sp.y + b.vy * dt, WATER_SURFACE_Y + 110, WORLD_HEIGHT - 160);
      b.dir = this.player.x >= sp.x ? 1 : -1;
      sp.setFlipX(b.dir < 0);

      if (b.phaseTimer <= 0) {
        b.phase = 'telegraph';
        b.phaseTimer = 1.15;
        b.shielded = true;
        b.subTimer = 0;
        b.chargeTargetX = this.player.x;
        b.chargeTargetY = this.player.y;
        b.dir = b.chargeTargetX >= sp.x ? 1 : -1;
        sp.setFlipX(b.dir < 0);
        b.laserAngle = Math.atan2(this.player.y - sp.y, this.player.x - sp.x);
        b.laserSweepDir = this.player.y >= sp.y ? 1 : -1;

        if (style === 'zigzag_ambush') {
          const midX = Phaser.Math.Clamp((sp.x + this.player.x) * 0.5, 180, WORLD_WIDTH - 180);
          const midY = Phaser.Math.Clamp(
            this.player.y + (this.player.y > WORLD_HEIGHT * 0.5 ? -160 : 160),
            WATER_SURFACE_Y + 120,
            WORLD_HEIGHT - 160
          );
          b.zigzagTargets = [
            { x: midX, y: midY },
            { x: this.player.x, y: this.player.y },
            {
              x: Phaser.Math.Clamp(this.player.x + b.dir * 220, 180, WORLD_WIDTH - 180),
              y: Phaser.Math.Clamp(this.player.y - 80, WATER_SURFACE_Y + 120, WORLD_HEIGHT - 160),
            },
          ];
          b.zigzagIdx = 0;
        }
      }
    } else if (b.phase === 'telegraph') {
      const flash = Math.sin(t * 28) > 0;
      const g = b.telegraphGfx;

      if (style === 'laser_beam' || style === 'tentacle_ink_sweep') {
        // Aiming laser / ink-sweep warning sightline!
        sp.x -= b.dir * 18 * dt;
        const beamLen = 960;
        const beamCol = style === 'laser_beam' ? (flash ? 0xff385c : 0xffe047) : 0xc58cff;
        g.lineStyle(5, beamCol, 0.85);
        g.beginPath();
        g.moveTo(sp.x, sp.y);
        g.lineTo(sp.x + Math.cos(b.laserAngle) * beamLen, sp.y + Math.sin(b.laserAngle) * beamLen);
        g.strokePath();
        if (style === 'tentacle_ink_sweep') {
          g.beginPath();
          g.moveTo(sp.x, sp.y);
          g.lineTo(
            sp.x + Math.cos(b.laserAngle + 0.35) * beamLen,
            sp.y + Math.sin(b.laserAngle + 0.35) * beamLen
          );
          g.strokePath();
        }
        g.fillStyle(beamCol, 0.55);
        g.fillCircle(sp.x + b.dir * 52, sp.y, 18 + (flash ? 8 : 0));
      } else if (aimedVolley) {
        const color = style === 'feather_volley' ? 0xffe5b0 : style === 'crystal_fan' ? 0xc49bff : 0xff855c;
        g.lineStyle(4, color, 0.8);
        const angle = Math.atan2(b.chargeTargetY - sp.y, b.chargeTargetX - sp.x);
        const rays = style === 'kraken_crosscurrent' ? 4 : style === 'crystal_fan' ? 3 : 1;
        const spread = style === 'kraken_crosscurrent' ? 0.27 : 0.18;
        for (let side = -rays; side <= rays; side++) {
          const aim = angle + side * spread;
          g.lineBetween(sp.x, sp.y, sp.x + Math.cos(aim) * 310, sp.y + Math.sin(aim) * 310);
        }
      } else if (style === 'starburst_spikes' || style === 'electric_ink_coils') {
        // Spinning radial charge-up ring
        const col = style === 'starburst_spikes' ? 0xff5c8a : 0x4ee1ff;
        g.lineStyle(6, col, 0.8);
        g.strokeCircle(sp.x, sp.y, 110 + Math.sin(t * 20) * 18);
        for (let k = 0; k < 8; k++) {
          const a = (k / 8) * Math.PI * 2 + t * 2.5;
          g.lineStyle(4, 0xffe047, 0.7);
          g.beginPath();
          g.moveTo(sp.x + Math.cos(a) * 60, sp.y + Math.sin(a) * 60);
          g.lineTo(sp.x + Math.cos(a) * 145, sp.y + Math.sin(a) * 145);
          g.strokePath();
        }
      } else if (style === 'zigzag_ambush') {
        // 3-point zig-zag ambush preview path
        g.lineStyle(6, flash ? 0x6bff8a : 0xffe047, 0.8);
        g.beginPath();
        g.moveTo(sp.x, sp.y);
        for (const pt of b.zigzagTargets) {
          g.lineTo(pt.x, pt.y);
        }
        g.strokePath();
        for (const pt of b.zigzagTargets) {
          g.fillStyle(0xff9e3d, 0.4);
          g.fillCircle(pt.x, pt.y, 28);
        }
      } else if (style === 'toxic_sludge_lob') {
        // Target reticles around player for toxic barrage
        g.fillStyle(0x9eff3b, 0.25);
        g.lineStyle(4, 0x9eff3b, 0.85);
        for (let k = -1; k <= 1; k++) {
          const tx = Phaser.Math.Clamp(this.player.x + k * 140, 140, WORLD_WIDTH - 140);
          const ty = this.player.y;
          g.fillCircle(tx, ty, 38);
          g.strokeCircle(tx, ty, 38);
        }
      } else {
        // Shielded jaw-dash / shockwave-jaw-charge / ice-ram telegraph
        sp.x -= b.dir * 38 * dt;
        b.jawOpenAnim = Math.min(1, b.jawOpenAnim + dt * 2.2);
        const lineCol = style === 'ice_ram_shards' ? 0x9bf9ff : flash ? 0xff4b7d : 0xffe047;
        g.lineStyle(8, lineCol, 0.78);
        g.beginPath();
        g.moveTo(sp.x, sp.y);
        g.lineTo(b.chargeTargetX, b.chargeTargetY);
        g.strokePath();
        g.fillStyle(lineCol, 0.35);
        g.fillCircle(b.chargeTargetX, b.chargeTargetY, 48);
      }

      if (b.phaseTimer <= 0) {
        b.subTimer = 0;

        if (
          aimedVolley || style === 'laser_beam' ||
          style === 'starburst_spikes' ||
          style === 'electric_ink_coils' ||
          style === 'toxic_sludge_lob' ||
          style === 'tentacle_ink_sweep'
        ) {
          b.phase = 'attack';
          b.phaseTimer = style === 'laser_beam' || style === 'tentacle_ink_sweep' ? 1.55 : 1.15;
          b.shielded = style === 'laser_beam'; // laser sub stays shielded during beam, stunned right after
          this.audio.playBoom();
        } else {
          // Shielded jaw dash / shockwave jaw charge / ice ram / zigzag ambush
          b.phase = 'charge';
          b.phaseTimer = style === 'zigzag_ambush' ? 1.45 : 1.1;
          // Shark & Barracuda bosses KEEP their front shield up during the jaw dash!
          b.shielded = style === 'shield_jaw_dash' || style === 'shockwave_jaw_charge';
          const target =
            style === 'zigzag_ambush' && b.zigzagTargets.length > 0
              ? b.zigzagTargets[0]
              : { x: b.chargeTargetX, y: b.chargeTargetY };
          const ang = Math.atan2(target.y - sp.y, target.x - sp.x);
          const spd =
            style === 'zigzag_ambush' ? b.config.chargeSpeed * 1.18 : b.config.chargeSpeed * 1.06;
          b.vx = Math.cos(ang) * spd;
          b.vy = Math.sin(ang) * spd;
          this.audio.playDash();
        }
      }
    } else if (b.phase === 'attack') {
      const g = b.telegraphGfx;
      b.subTimer += dt;

      if (aimedVolley) {
        const elapsed = b.subTimer;
        const delay = style === 'feather_volley' ? 0.37 : 0.61;
        const wave = Math.floor(elapsed / delay);
        if (wave !== Math.floor((elapsed - dt) / delay)) {
          const angle = Math.atan2(b.chargeTargetY - sp.y, b.chargeTargetX - sp.x);
          const crystal = style === 'crystal_fan';
          const kraken = style === 'kraken_crosscurrent';
          const count = kraken ? 9 : crystal ? 7 : 3;
          for (let k = 0; k < count; k++) {
            const aim = angle + (k - (count - 1) / 2) * (kraken ? 0.27 : 0.18) + (wave % 2 ? 0.12 : 0);
            const speed = crystal ? 245 : kraken ? 300 + (k % 2) * 90 : 435;
            this.spawnBossProjectile({
              x: sp.x, y: sp.y,
              vx: Math.cos(aim) * speed, vy: Math.sin(aim) * speed,
              radius: crystal ? 14 : kraken ? 19 : 10,
              kind: crystal ? 'ice' : kraken ? 'laser_orb' : 'spike',
              color: kraken ? 0xff855c : 0xffe5b0,
              life: 2.9,
              splitDelay: crystal ? 0.82 : undefined,
            });
          }
        }
      } else if (style === 'laser_beam') {
        // Sweeping blazing mechanical laser beam!
        b.laserAngle += b.laserSweepDir * 0.52 * dt;
        const beamLen = 1050;
        const ex = sp.x + Math.cos(b.laserAngle) * beamLen;
        const ey = sp.y + Math.sin(b.laserAngle) * beamLen;
        const pulseW = 24 + Math.sin(t * 45) * 6;
        g.lineStyle(pulseW + 14, 0xff385c, 0.35);
        g.beginPath();
        g.moveTo(sp.x, sp.y);
        g.lineTo(ex, ey);
        g.strokePath();
        g.lineStyle(pulseW, 0xff6b4a, 0.9);
        g.beginPath();
        g.moveTo(sp.x, sp.y);
        g.lineTo(ex, ey);
        g.strokePath();
        g.lineStyle(10, 0xfff8c8, 1);
        g.beginPath();
        g.moveTo(sp.x, sp.y);
        g.lineTo(ex, ey);
        g.strokePath();
        g.fillStyle(0xffffff, 0.95);
        g.fillCircle(sp.x, sp.y, 22);

        if (this.applyBeamToAllyAndCheckPlayer(sp.x, sp.y, b.laserAngle, beamLen, 16)) {
          this.damagePlayer(sp.x, sp.y);
        }
      } else if (style === 'tentacle_ink_sweep') {
        // Dual sweeping violet abyssal ink-beams + ink bolts
        b.laserAngle += b.laserSweepDir * 0.45 * dt;
        const beamLen = 960;
        for (const offset of [-0.26, 0.26]) {
          const a = b.laserAngle + offset;
          const ex = sp.x + Math.cos(a) * beamLen;
          const ey = sp.y + Math.sin(a) * beamLen;
          g.lineStyle(26, 0x4b1d7a, 0.72);
          g.beginPath();
          g.moveTo(sp.x, sp.y);
          g.lineTo(ex, ey);
          g.strokePath();
          g.lineStyle(10, 0xc58cff, 0.95);
          g.beginPath();
          g.moveTo(sp.x, sp.y);
          g.lineTo(ex, ey);
          g.strokePath();
          if (this.applyBeamToAllyAndCheckPlayer(sp.x, sp.y, a, beamLen, 15)) {
            this.triggerInkBlind();
            this.damagePlayer(sp.x, sp.y);
          }
        }
      } else if (style === 'starburst_spikes') {
        // Two staggered 8-way radial spike volleys
        if (b.subTimer >= 0.08 && b.subTimer < 0.14) {
          b.subTimer = 0.2;
          for (let k = 0; k < 8; k++) {
            const a = (k / 8) * Math.PI * 2;
            this.spawnBossProjectile({
              x: sp.x,
              y: sp.y,
              vx: Math.cos(a) * 320,
              vy: Math.sin(a) * 320,
              radius: 13,
              color: 0xff5c8a,
              kind: 'spike',
              life: 3.2,
            });
          }
        } else if (b.subTimer >= 0.7 && b.subTimer < 0.76) {
          b.subTimer = 0.82;
          for (let k = 0; k < 8; k++) {
            const a = (k / 8) * Math.PI * 2 + Math.PI / 8;
            this.spawnBossProjectile({
              x: sp.x,
              y: sp.y,
              vx: Math.cos(a) * 340,
              vy: Math.sin(a) * 340,
              radius: 13,
              color: 0xffe047,
              kind: 'spike',
              life: 3.2,
            });
          }
        }
      } else if (style === 'electric_ink_coils') {
        // Expanding bio-electric shock ring + 5 aimed electric/ink orbs
        const ringR = 70 + b.subTimer * 240;
        g.lineStyle(8, 0x4ee1ff, Math.max(0, 1 - b.subTimer * 0.75));
        g.strokeCircle(sp.x, sp.y, ringR);
        if (b.subTimer >= 0.1 && b.subTimer < 0.16) {
          b.subTimer = 0.22;
          const baseAng = Math.atan2(this.player.y - sp.y, this.player.x - sp.x);
          for (let k = -2; k <= 2; k++) {
            const a = baseAng + k * 0.26;
            this.spawnBossProjectile({
              x: sp.x,
              y: sp.y,
              vx: Math.cos(a) * 290,
              vy: Math.sin(a) * 290,
              radius: 15,
              color: k % 2 === 0 ? 0xffe65c : 0x5c2c8a,
              kind: k % 2 === 0 ? 'electric' : 'ink',
              life: 3.4,
            });
          }
        }
      } else if (style === 'toxic_sludge_lob') {
        // Lobs 4 arcing toxic sludge globs with gravity
        if (b.subTimer >= 0.1 && b.subTimer < 0.16) {
          b.subTimer = 0.22;
          for (let k = 0; k < 4; k++) {
            const tx = this.player.x + (k - 1.5) * 115;
            const dx = tx - sp.x;
            this.spawnBossProjectile({
              x: sp.x,
              y: sp.y - 20,
              vx: Phaser.Math.Clamp(dx * 0.85, -360, 360),
              vy: -320 - (k % 2) * 70,
              radius: 18,
              color: 0x7be82e,
              kind: 'sludge',
              life: 3.8,
              gravity: 420,
            });
          }
        }
      }

      if (b.phaseTimer <= 0) {
        this.stunBoss(3.2);
      }
    } else if (b.phase === 'charge') {
      sp.x = Phaser.Math.Clamp(sp.x + b.vx * dt, 130, WORLD_WIDTH - 130);
      sp.y = Phaser.Math.Clamp(sp.y + b.vy * dt, WATER_SURFACE_Y + 100, WORLD_HEIGHT - 150);
      b.dir = b.vx >= 0 ? 1 : -1;
      sp.setFlipX(b.dir < 0);

      // Zig-zag ambush hops across waypoints
      if (style === 'zigzag_ambush' && b.zigzagTargets.length > 0) {
        const curTarget = b.zigzagTargets[b.zigzagIdx];
        if (curTarget && Phaser.Math.Distance.Between(sp.x, sp.y, curTarget.x, curTarget.y) < 58) {
          b.zigzagIdx += 1;
          if (b.zigzagIdx < b.zigzagTargets.length) {
            const nextT = b.zigzagTargets[b.zigzagIdx];
            const ang = Math.atan2(nextT.y - sp.y, nextT.x - sp.x);
            b.vx = Math.cos(ang) * b.config.chargeSpeed * 1.18;
            b.vy = Math.sin(ang) * b.config.chargeSpeed * 1.18;
            this.audio.playDash();
            this.spawnBubbleBurst(sp.x, sp.y, 10, 0x6bff8a);
          }
        }
      }

      // Orca Matriarch drops crystalline ice shards behind its ram!
      if (style === 'ice_ram_shards') {
        b.subTimer += dt;
        if (b.subTimer >= 0.22) {
          b.subTimer = 0;
          this.spawnBossProjectile({
            x: sp.x,
            y: sp.y,
            vx: -b.vx * 0.12,
            vy: -b.vy * 0.12,
            radius: 14,
            color: 0x9bf9ff,
            kind: 'ice',
            life: 2.0,
            splitDelay: 0.75,
          });
        }
      }

      if (b.phaseTimer <= 0) {
        // Hammerhead Hunter unleashes a radial shockwave ring on arrival!
        if (style === 'shockwave_jaw_charge') {
          this.cameras.main.shake(180, 0.008);
          this.audio.playBoom();
          for (let k = 0; k < 6; k++) {
            const a = (k / 6) * Math.PI * 2;
            this.spawnBossProjectile({
              x: sp.x,
              y: sp.y,
              vx: Math.cos(a) * 290,
              vy: Math.sin(a) * 290,
              radius: 14,
              color: 0x4ba3ff,
              kind: 'laser_orb',
              life: 2.6,
            });
          }
        }
        this.stunBoss(3.4);
      }
    } else if (b.phase === 'stunned') {
      b.vx *= Math.max(0, 1 - 3.5 * dt);
      b.vy *= Math.max(0, 1 - 3.5 * dt);
      sp.x = Phaser.Math.Clamp(sp.x + b.vx * dt, 130, WORLD_WIDTH - 130);
      sp.y = Phaser.Math.Clamp(sp.y + b.vy * dt, WATER_SURFACE_Y + 100, WORLD_HEIGHT - 150);
      if (b.phaseTimer <= 0) {
        b.attackCycle += 1;
        b.phase = 'patrol';
        b.phaseTimer = 2.6;
        b.shielded = true;
      }
    }

    const motionKey = b.config.id + '-motion';
    if (sp.texture.key !== motionKey && this.textures.exists(motionKey)) {
      const sheet = this.textures.get(motionKey);
      const frame = sheet.get('__BASE');
      const w = frame.width / 5, h = frame.height / 5;
      if (!sheet.has('0')) {
        for (let i = 0; i < 24; i++) sheet.add(String(i), 0, (i % 5) * w, Math.floor(i / 5) * h, w, h);
      }
      const scale = sp.displayWidth / (w - 32);
      sp.setTexture(motionKey, '0').setScale(scale);
    }
    const charging = b.phase === 'charge';
    const swim = stepSwimKinematics(b.kinematics,
      (sp.x - previousX) / Math.max(dt, 0.001), (sp.y - previousY) / Math.max(dt, 0.001),
      b.dir > 0, dt, { baseFreq: b.phase === 'stunned' ? 2 : 4, maxSpeed: b.config.patrolSpeed, dashing: charging });
    let pose = Math.floor(swim.swimPhase * 12 / (Math.PI * 2)) % 12;
    if (b.phase === 'telegraph') {
      pose = 12 + Phaser.Math.Clamp(Math.floor((1 - b.phaseTimer / 1.15) * 4), 0, 3);
      b.strikeTime = 0;
    } else if (charging || b.phase === 'attack') {
      // Hold the loaded pose until a volley actually fires. Recoil on each feather burst.
      const delay = aimedVolley ? (style === 'feather_volley' ? 0.37 : 0.61) : 0;
      const elapsed = b.strikeTime - delay;
      if (elapsed < 0) pose = 15;
      else {
        const sinceShot = aimedVolley ? elapsed % delay : elapsed;
        if (sinceShot < 0.32) pose = 16 + Math.min(3, Math.floor(sinceShot / 0.08));
      }
      b.strikeTime += dt;
    }
    if (b.phase === 'patrol' || b.phase === 'stunned' || b.phase === 'enter') {
      b.blinkTimer -= dt;
      if (b.blinkTimer <= 0 && b.blinkTimer > -.22) pose = 20 + Math.min(3, Math.floor(-b.blinkTimer / .055));
      if (b.blinkTimer <= -.22) b.blinkTimer = 2.8 + (b.attackCycle % 3) * .48;
    }
    if (sp.texture.key === motionKey) sp.setFrame(String(pose));
    const pitch = b.phase === 'telegraph' ? -7 * b.dir * (1 - b.phaseTimer / 1.15) :
      b.phase === 'stunned' ? 9 * b.dir : swim.angleDeg;
    sp.angle += (pitch - sp.angle) * (1 - Math.exp(-9 * dt));

    const rad = b.config.targetHeightPx * 0.68;
    const isJawBoss =
      (style === 'shield_jaw_dash' || style === 'shockwave_jaw_charge') &&
      (b.phase === 'telegraph' || b.phase === 'charge');

    if (isJawBoss) {
      this.drawBossGiantJaws(b.shieldGfx, sp, b.dir, rad, Math.max(0.75, b.jawOpenAnim), t);
    } else if (b.shielded) {
      b.shieldGfx.fillStyle(0x4ee1ff, 0.14);
      b.shieldGfx.fillCircle(sp.x, sp.y, rad);
      b.shieldGfx.lineStyle(6, 0x59f8ff, 0.85);
      b.shieldGfx.strokeCircle(sp.x, sp.y, rad);
    } else {
      const tailX = sp.x - b.dir * (sp.displayWidth * 0.32);
      const pulse = 1 + Math.sin(t * 14) * 0.18;
      b.shieldGfx.lineStyle(5, 0xffe047, 0.95);
      b.shieldGfx.strokeCircle(tailX, sp.y, 28 * pulse);
      b.shieldGfx.fillStyle(0x6bff8a, 0.28);
      b.shieldGfx.fillCircle(tailX, sp.y, 26 * pulse);
    }

    b.stunStarsText.setVisible(b.phase === 'stunned');
    if (b.phase === 'stunned') {
      b.stunStarsText.setPosition(sp.x, sp.y - b.config.targetHeightPx * 0.62 + Math.sin(t * 8) * 6);
    }



    const playerRad = (SIZE_TIERS[this.tier]?.targetHeightPx ?? 54) * 0.55;
    const tailX = sp.x - b.dir * (sp.displayWidth * 0.32);
    const distToTail = Phaser.Math.Distance.Between(this.player.x, this.player.y, tailX, sp.y);
    const atWeakPoint = !b.shielded && distToTail < playerRad + 28;
    if (this.companion && b.phase !== 'stunned' && fishTouch(this.companion.sprite, sp)) this.companion.takeHit();
    const touching = fishTouch(this.player, sp);
    if (b.hurtCooldown <= 0 && (atWeakPoint || (touching && (b.phase === 'stunned' || this.megaJawTimer > 0)))) {
      this.damageBoss();
    } else if (touching && b.phase !== 'stunned' && b.hurtCooldown <= 0) {
      this.damagePlayer(sp.x, sp.y);
    }
  }

  private damageBoss(): void {
    const b = this.boss;
    if (!b) return;
    b.hp -= 1;
    b.hurtCooldown = 0.85;
    this.invulnTimer = Math.max(this.invulnTimer, 0.9);
    this.chompPopTimer = 0.2;
    this.audio.playChomp(10);
    this.audio.playBoom();
    this.cameras.main.shake(220, 0.011);

    const ang = Math.atan2(this.player.y - b.sprite.y, this.player.x - b.sprite.x);
    this.playerVx = Math.cos(ang) * 440;
    this.playerVy = Math.sin(ang) * 440;

    b.sprite.setTint(0xff5266).setTintMode(Phaser.TintModes.FILL);
    this.time.delayedCall(150, () => {
      if (this.boss?.sprite?.active) {
        this.boss.sprite.clearTint().setTintMode(Phaser.TintModes.MULTIPLY);
      }
    });

    this.score += 350;
    this.spawnScorePopup(b.sprite.x, b.sprite.y - 30, 'BOSS HIT! +350', '#FFE047', 34);
    this.spawnSpeechBubble(this.player, 'CHOMP!', true, 1.0);
    this.spawnBubbleBurst(b.sprite.x, b.sprite.y, 16, 0xffe047);

    this.spawnPearlPickup(b.sprite.x - 24, b.sprite.y, 1, false, -110, -80);
    this.spawnPearlPickup(b.sprite.x + 24, b.sprite.y, 1, false, 110, -80);

    if (b.hp <= 0) {
      this.defeatBoss();
    } else {
      b.phase = 'patrol';
      b.phaseTimer = 2.4;
      b.shielded = true;
      b.jawOpenAnim = 0;
      b.sprite.setAngle(0);
    }
  }

  private defeatBoss(): void {
    const b = this.boss;
    if (!b) return;
    const bx = b.sprite.x;
    const by = b.sprite.y;
    const reward = b.config.pearlReward;
    const name = b.config.name;

    b.sprite.destroy();
    b.shieldGfx.destroy();
    b.telegraphGfx.destroy();
    b.stunStarsText.destroy();
    this.boss = null;
    this.bossDefeated = true;

    for (const orb of this.stunOrbs) {
      orb.glow.destroy();
      orb.sprite.destroy();
    }
    this.stunOrbs = [];

    for (const bp of this.bossProjectiles) {
      bp.gfx.destroy();
    }
    this.bossProjectiles = [];

    this.score += 1200;
    this.saveData.pearls += reward;
    this.levelPearlsEarned += reward;
    this.saveRecords();

    this.audio.playGrow();
    this.audio.playBoom();
    this.cameras.main.shake(380, 0.014);
    this.spawnBubbleBurst(bx, by, 32, 0xffe047);
    this.spawnScorePopup(bx, by - 40, `${name} DEFEATED! +${reward} PEARLS!`, '#6BFF8A', 32);

    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      this.spawnPearlPickup(bx, by, i % 2 === 0 ? 3 : 1, false, Math.cos(a) * 180, Math.sin(a) * 140);
    }

    if (this.gameMode === 'endless') {
      this.advanceEndlessWave();
    } else {
      this.startMermaidSequence();
    }
  }

  // ===========================================================================
  // --- END-OF-LEVEL MERMAID BONUS SEQUENCE ---
  // ===========================================================================
  private startMermaidSequence(): void {
    if (this.mermaidActive) return;
    this.marker.clear();
    this.captive.setVisible(false);
    this.mermaidActive = true;
    this.mermaidTimer = 7.6;
    this.mermaidDropTimer = 0.25;
    this.invulnTimer = 10.0;

    for (const f of this.fishes) {
      f.fleeing = true;
      f.chasing = false;
      if (f.alertIcon) {
        f.alertIcon.destroy();
        f.alertIcon = null;
      }
    }

    for (const w of this.whirlpools) w.sprite.destroy();
    this.whirlpools = [];
    for (const s of this.submarines) s.sprite.destroy();
    this.submarines = [];
    for (const d of this.depthCharges) {
      d.blinkRing.destroy();
      d.sprite.destroy();
    }
    this.depthCharges = [];

    for (const sw of this.swoopers) sw.visual.destroy();
    this.swoopers = [];

    const view = this.cameras.main.worldView;
    this.mermaidStartX = Math.max(40, view.left - 130);
    this.mermaidEndX = Math.min(WORLD_WIDTH - 40, view.right + 200);
    this.mermaidBaseY = Phaser.Math.Clamp(
      view.top + view.height * 0.43,
      WATER_SURFACE_Y + 165,
      WORLD_HEIGHT - SEABED_MARGIN - 200
    );
    this.mermaidPrevY = this.mermaidBaseY;

    this.mermaidVisual = new MermaidVisual(
      this,
      this.mermaidStartX,
      this.mermaidBaseY,
      119,
      1.0
    );

    this.audio.playPowerup();
    this.hud.showBanner('MERMAID BONUS! COLLECT PEARLS!', '#9BF9FF');
    this.spawnSpeechBubble(this.player, 'Yay! Pearls!', true, 1.4);
  }

  private updateMermaidSequence(dt: number, t: number): void {
    this.mermaidTimer -= dt;

    if (this.mermaidVisual?.container?.active) {
      const totalSwimTime = 6.0;
      const elapsed = 7.6 - this.mermaidTimer;
      const frac = Phaser.Math.Clamp(elapsed / totalSwimTime, 0, 1);

      const mx = Phaser.Math.Linear(this.mermaidStartX, this.mermaidEndX, frac);
      const my = this.mermaidBaseY + Math.sin(frac * Math.PI * 2) * 13;
      const vy = (my - this.mermaidPrevY) / Math.max(0.008, dt);
      this.mermaidPrevY = my;

      this.mermaidVisual.container.setPosition(mx, my);
      this.mermaidVisual.update(dt, t, vy);

      if (frac > 0.06 && frac < 0.94) {
        this.mermaidDropTimer -= dt;
        if (this.mermaidDropTimer <= 0) {
          this.mermaidDropTimer = 0.32;
          this.mermaidVisual.triggerTossGesture();
          const hand = this.mermaidVisual.getHandWorldPos();
          const isGoldenPearl = Math.random() < 0.28;
          this.spawnPearlPickup(
            hand.x,
            hand.y,
            isGoldenPearl ? 3 : 1,
            false,
            Phaser.Math.Between(12, 60),
            Phaser.Math.Between(115, 165),
            true
          );
          this.spawnPearlPickup(
            mx - 24,
            my + Phaser.Math.Between(8, 34),
            0,
            true,
            Phaser.Math.Between(-22, 22),
            Phaser.Math.Between(135, 190),
            true
          );

          const spk = this.add
            .image(hand.x, hand.y, 'fx_spark')
            .setScale(0.38)
            .setTint(isGoldenPearl ? 0xffe65c : 0x9bf9ff)
            .setDepth(121);
          this.tweens.add({
            targets: spk,
            alpha: 0,
            scale: 0.06,
            y: spk.y - 26,
            angle: 120,
            duration: 420,
            onComplete: () => spk.destroy(),
          });
        }
      }
    }

    if (this.mermaidTimer <= 0) {
      this.mermaidActive = false;
      if (this.mermaidVisual) {
        this.mermaidVisual.destroy();
        this.mermaidVisual = null;
      }
      this.finishGame(true);
    }
  }

  // ===========================================================================
  // --- HAZARDS & POWERUPS ---
  // ===========================================================================
  private spawnWhirlpool(): void {
    const view = this.cameras.main.worldView;
    const x = Phaser.Math.Clamp(
      view.left + Phaser.Math.Between(180, Math.max(240, Math.round(view.width) - 180)),
      220,
      WORLD_WIDTH - 220
    );
    const y = Phaser.Math.Clamp(
      view.top + Phaser.Math.Between(180, Math.max(240, Math.round(view.height) - 180)),
      WATER_SURFACE_Y + 120,
      WORLD_HEIGHT - SEABED_MARGIN - 120
    );
    const sprite = this.add.image(x, y, 'fx_whirlpool').setDepth(45).setScale(0.1).setAlpha(0);
    this.whirlpools.push({
      sprite,
      x,
      y,
      life: HAZARD_CONFIG.whirlpoolDuration,
      maxLife: HAZARD_CONFIG.whirlpoolDuration,
      radius: HAZARD_CONFIG.whirlpoolRadius,
    });
  }

  private updateWhirlpools(dt: number): void {
    for (let i = this.whirlpools.length - 1; i >= 0; i--) {
      const wp = this.whirlpools[i];
      wp.life -= dt;
      wp.sprite.angle += 195 * dt;
      const elapsed = wp.maxLife - wp.life;
      let scale = 1.42;
      let alpha = 0.82;
      if (elapsed < 0.7) {
        scale = Phaser.Math.Linear(0.15, 1.42, elapsed / 0.7);
        alpha = (elapsed / 0.7) * 0.82;
      } else if (wp.life < 0.9) {
        const f = Math.max(0, wp.life / 0.9);
        scale = 1.42 * f;
        alpha = 0.82 * f;
      }
      wp.sprite.setScale(scale).setAlpha(alpha);

      if (wp.life <= 0) {
        wp.sprite.destroy();
        this.whirlpools.splice(i, 1);
      }
    }
  }

  private spawnSubmarine(): void {
    const dir = Math.random() < 0.5 ? 1 : -1;
    const view = this.cameras.main.worldView;
    const x =
      dir === 1
        ? Math.max(40, view.left - 180)
        : Math.min(WORLD_WIDTH - 40, view.right + 180);
    const y = Phaser.Math.Between(
      WATER_SURFACE_Y + 75,
      Math.min(WORLD_HEIGHT * 0.45, WATER_SURFACE_Y + 260)
    );
    const sprite = this.add
      .image(x, y, 'submarine')
      .setOrigin(0.5, 0.5)
      .setScale(0.36)
      .setFlipX(dir < 0)
      .setDepth(108);

    this.submarines.push({
      sprite,
      x,
      y,
      dir,
      dropTimer: 1.8,
      bubbleTimer: 0.15,
    });
  }

  private updateSubmarines(dt: number): void {
    for (let i = this.submarines.length - 1; i >= 0; i--) {
      const sub = this.submarines[i];
      sub.x += sub.dir * HAZARD_CONFIG.subSpeed * dt;
      const bobY = sub.y + Math.sin(this.time.now * 0.003 + i) * 10;
      sub.sprite.setPosition(sub.x, bobY);

      sub.bubbleTimer -= dt;
      if (sub.bubbleTimer <= 0) {
        sub.bubbleTimer = 0.22;
        const propX = sub.x - sub.dir * 68;
        const b = this.add.image(propX, bobY + 12, 'fx_bubble').setScale(0.28).setDepth(104);
        this.tweens.add({
          targets: b,
          y: b.y - 45,
          alpha: 0,
          duration: 600,
          onComplete: () => b.destroy(),
        });
      }

      sub.dropTimer -= dt;
      if (sub.dropTimer <= 0) {
        sub.dropTimer = 3.2;
        this.spawnDepthCharge(sub.x, bobY + 46);
      }

      if (sub.x < -260 || sub.x > WORLD_WIDTH + 260) {
        sub.sprite.destroy();
        this.submarines.splice(i, 1);
      }
    }
  }

  private spawnDepthCharge(x: number, y: number): void {
    const sprite = this.add.image(x, y, 'depth_charge').setScale(0.24).setDepth(112);
    const blinkRing = this.add
      .circle(x, y, 28, 0xff3b52, 0.18)
      .setStrokeStyle(3, 0xff5468, 0.7)
      .setDepth(111);
    this.depthCharges.push({
      sprite,
      x,
      y,
      vy: 64,
      fuse: HAZARD_CONFIG.depthChargeFuse,
      maxFuse: HAZARD_CONFIG.depthChargeFuse,
      blinkRing,
    });
  }

  private updateDepthCharges(dt: number): void {
    for (let i = this.depthCharges.length - 1; i >= 0; i--) {
      const dc = this.depthCharges[i];
      dc.fuse -= dt;
      dc.y = Math.min(WORLD_HEIGHT - SEABED_MARGIN, dc.y + dc.vy * dt);
      dc.sprite.setPosition(dc.x, dc.y);
      dc.sprite.angle = Math.sin(this.time.now * 0.006 + i) * 14;

      const urgency = 1 - Math.max(0, dc.fuse / dc.maxFuse);
      const pulse = Math.sin(this.time.now * (0.012 + urgency * 0.03)) > 0;
      dc.blinkRing.setPosition(dc.x, dc.y);
      dc.blinkRing.setRadius(32 + urgency * 28);
      dc.blinkRing.setAlpha(pulse ? 0.65 : 0.15);
      dc.sprite.setScale(0.24 + (pulse && urgency > 0.55 ? 0.04 : 0));

      const distToPlayer = Phaser.Math.Distance.Between(dc.x, dc.y, this.player.x, this.player.y);
      if (dc.fuse <= 0 || distToPlayer < 46) {
        this.explodeDepthCharge(dc);
        dc.blinkRing.destroy();
        dc.sprite.destroy();
        this.depthCharges.splice(i, 1);
      }
    }
  }

  private explodeDepthCharge(dc: DepthCharge): void {
    this.audio.playBoom();
    this.cameras.main.shake(180, 0.008);

    const shock = this.add
      .circle(dc.x, dc.y, 26, 0xffd24c, 0.55)
      .setStrokeStyle(8, 0xff6238, 1)
      .setDepth(130);
    this.tweens.add({
      targets: shock,
      scale: HAZARD_CONFIG.depthChargeBlastRadius / 26,
      alpha: 0,
      duration: 340,
      ease: 'Cubic.easeOut',
      onComplete: () => shock.destroy(),
    });
    this.spawnBubbleBurst(dc.x, dc.y, 12, 0xffe484);

    const dist = Phaser.Math.Distance.Between(dc.x, dc.y, this.player.x, this.player.y);
    if (dist <= HAZARD_CONFIG.depthChargeBlastRadius) {
      this.damagePlayer(dc.x, dc.y);
    }
  }

  private spawnSwooper(anywhere = false): void {
    const dir = Math.random() < 0.5 ? 1 : -1;
    const view = this.cameras.main.worldView;
    let x: number;
    if (anywhere) {
      x = Phaser.Math.Clamp(
        this.player.x + (dir === 1 ? -Phaser.Math.Between(180, 420) : Phaser.Math.Between(180, 420)),
        140,
        WORLD_WIDTH - 140
      );
    } else {
      x =
        dir === 1
          ? Math.max(-110, view.left - 140)
          : Math.min(WORLD_WIDTH + 110, view.right + 140);
    }
    const baseY = Phaser.Math.Between(WATER_SURFACE_Y - 235, WATER_SURFACE_Y - 125);
    const speed = Phaser.Math.FloatBetween(140, 195);
    const visual = new CoastalSwooperVisual(this, x, baseY, this.currentLevel.id > 1 && Math.random() < 0.4);
    const wingPhase = Phaser.Math.FloatBetween(0, Math.PI * 2);
    visual.updateFlight(dir, wingPhase, 0);

    this.swoopers.push({
      visual,
      x,
      y: baseY,
      baseY,
      vx: dir * speed,
      dir,
      wingPhase,
      bobPhase: Phaser.Math.FloatBetween(0, Math.PI * 2),
      bobAmp: Phaser.Math.FloatBetween(10, 18),
      hitCooldown: 0,
      squawkCooldown: Phaser.Math.FloatBetween(2.5, 5.0),
    });
  }

  private updateSwoopers(dt: number, t: number): void {
    if (this.swoopers.length === 0) return;

    const playerRad = (SIZE_TIERS[this.tier]?.targetHeightPx ?? 64) * 0.46;


    for (let i = this.swoopers.length - 1; i >= 0; i--) {
      const sw = this.swoopers[i];
      const swooperRad = sw.visual.adult ? 40 : 30;
      if (sw.hitCooldown > 0) sw.hitCooldown = Math.max(0, sw.hitCooldown - dt);
      if (sw.squawkCooldown > 0) sw.squawkCooldown = Math.max(0, sw.squawkCooldown - dt);

      sw.x += sw.vx * dt;
      sw.wingPhase += (sw.visual.adult ? 6.8 : 9.5) * dt;
      const prevY = sw.y;
      sw.y = sw.baseY + Math.sin(t * 2.4 + sw.bobPhase) * sw.bobAmp;
      const vy = (sw.y - prevY) / Math.max(0.008, dt);

      sw.visual.container.setPosition(sw.x, sw.y);
      sw.visual.updateFlight(sw.dir, sw.wingPhase, vy);

      // Fierce warning shriek when player breaches near a coastal swooper
      if (
        this.airborne &&
        sw.squawkCooldown <= 0 &&
        Phaser.Math.Distance.Between(sw.x, sw.y, this.player.x, this.player.y) < 280
      ) {
        sw.squawkCooldown = 5.5;
        this.spawnSpeechBubble(
          sw.visual.container,
          Phaser.Utils.Array.GetRandom(['SKREEE!', 'DINNER!', 'MINE!']),
          false,
          1.1
        );
      }

      // Mid-air collision check with breaching player
      if (
        this.screen === 'playing' &&
        !this.mermaidActive &&
        (this.airborne || this.player.y < WATER_SURFACE_Y - 12) &&
        sw.hitCooldown <= 0
      ) {
        const dist = Phaser.Math.Distance.Between(sw.x, sw.y, this.player.x, this.player.y);
        if (dist < playerRad + swooperRad) {
          sw.hitCooldown = 0.85;
          this.spawnFeatherBurst(sw.x, sw.y);
          this.spawnSpeechBubble(sw.visual.container, 'SKREEE!', false, 1.0);
          this.damagePlayer(sw.x, sw.y, true);
          // Knock player downward back toward the waves after aerial bonk
          this.playerVy = Math.max(this.playerVy, 260);
          // Swooper hops slightly upward in reaction
          sw.baseY = Math.max(SKY_TOP_Y + 95, sw.baseY - 22);
        }
      }

      // Remove swooper once it glides well past the world bounds
      if (sw.x < -220 || sw.x > WORLD_WIDTH + 220) {
        sw.visual.destroy();
        this.swoopers.splice(i, 1);
      }
    }
  }

  private spawnFeatherBurst(x: number, y: number): void {
    const colors = [0x9baac0, 0x53647d, 0xd97b24, 0x2b3648];
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + Phaser.Math.FloatBetween(-0.3, 0.3);
      const dist = Phaser.Math.Between(34, 78);
      const feather = this.add
        .ellipse(x, y, 14, 6, colors[i % colors.length], 0.95)
        .setStrokeStyle(1.8, 0x101c3a, 1)
        .setAngle(Phaser.Math.Between(-60, 60))
        .setDepth(142);
      this.tweens.add({
        targets: feather,
        x: x + Math.cos(a) * dist,
        y: y + Math.sin(a) * dist + 28,
        angle: feather.angle + Phaser.Math.Between(-140, 140),
        alpha: 0,
        duration: Phaser.Math.Between(460, 720),
        ease: 'Quad.easeOut',
        onComplete: () => feather.destroy(),
      });
    }
  }

  private spawnPowerup(): void {
    let type: PowerupType;
    if (this.currentLevel.isBonus) {
      type = Math.random() < 0.34 ? 'frenzy' : 'starfish';
    } else {
      const megaOnScreen = this.powerups.some((p) => p.type === 'megajaw');
      const allowMega =
        this.fishEaten >= 12 && this.megaJawSpawnCooldown <= 0 && this.megaJawTimer <= 0 && !megaOnScreen;
      const roll = Math.random();
      if (allowMega && roll < 0.04) {
        type = 'megajaw';
        this.megaJawSpawnCooldown = 65;
      } else if (roll < 0.42) {
        type = 'frenzy';
      } else if (roll < 0.71) {
        type = 'shield';
      } else {
        type = 'starfish';
      }
    }
    const view = this.cameras.main.worldView;
    const x = Phaser.Math.Clamp(
      view.left + Phaser.Math.Between(140, Math.max(220, Math.round(view.width) - 140)),
      160,
      WORLD_WIDTH - 160
    );
    const y = Phaser.Math.Between(WATER_SURFACE_Y + 90, WORLD_HEIGHT - SEABED_MARGIN - 110);
    const info = POWERUP_INFO[type];
    const glow = this.add.circle(x, y, 36, info.hex, 0.24).setDepth(117);
    const sprite = this.add.image(x, y, 'powerups', info.frame).setScale(0.26).setDepth(118);

    this.powerups.push({
      sprite,
      glow,
      type,
      baseY: y,
      phase: Math.random() * Math.PI * 2,
      life: 17,
      sparkleTimer: 0.2,
    });
  }

  private updatePowerups(dt: number, t: number): void {
    const playerRad = (SIZE_TIERS[this.tier]?.targetHeightPx ?? 54) * 0.55;
    for (let i = this.powerups.length - 1; i >= 0; i--) {
      const p = this.powerups[i];
      p.life -= dt;
      const bobY = p.baseY + Math.sin(t * 3.4 + p.phase) * 14;
      const pulse = 1 + Math.sin(t * 5.2 + p.phase) * 0.08;
      p.sprite.setPosition(p.sprite.x, bobY);
      p.sprite.setScale(0.26 * pulse);
      p.sprite.setAngle(Math.sin(t * 2.6 + p.phase) * 8);
      p.glow.setPosition(p.sprite.x, bobY).setScale(pulse * 1.06);

      p.sparkleTimer -= dt;
      if (p.sparkleTimer <= 0) {
        p.sparkleTimer = 0.55;
        const spk = this.add
          .image(
            p.sprite.x + Phaser.Math.Between(-24, 24),
            bobY + Phaser.Math.Between(-22, 22),
            'fx_spark'
          )
          .setScale(0.24)
          .setTint(POWERUP_INFO[p.type].hex)
          .setDepth(119);
        this.tweens.add({
          targets: spk,
          y: spk.y - 24,
          alpha: 0,
          scale: 0.05,
          duration: 460,
          onComplete: () => spk.destroy(),
        });
      }

      const dist = Phaser.Math.Distance.Between(p.sprite.x, bobY, this.player.x, this.player.y);
      const buddy = this.companion;
      const buddyInReach = buddy && buddy.hearts > 0 && Math.hypot(p.sprite.x - buddy.sprite.x, bobY - buddy.sprite.y) < 44;
      if (dist < playerRad + 36 || buddyInReach) {
        this.activatePowerup(p.type, p.sprite.x, bobY);
        this.spawnBubbleBurst(p.sprite.x, bobY, 12, POWERUP_INFO[p.type].hex);
        p.glow.destroy();
        p.sprite.destroy();
        this.powerups.splice(i, 1);
        continue;
      }

      if (p.life <= 0) {
        p.glow.destroy();
        p.sprite.destroy();
        this.powerups.splice(i, 1);
      }
    }
  }

  private activatePowerup(type: PowerupType, px: number, py: number): void {
    this.audio.playPowerup();
    const info = POWERUP_INFO[type];

    if (this.companion && this.companion.hearts > 0) {
      this.companion.sharePowerup(type);
      this.spawnBubbleBurst(this.companion.sprite.x, this.companion.sprite.y, 5, info.hex);
    }
    if (type === 'frenzy') {
      this.frenzyTimer = Math.max(
        this.frenzyTimer,
        info.duration * this.evoBonuses.frenzyDurationMult
      );
      this.frenzyMeter = 100;
      this.hud.showBanner('FRENZY DASH!', info.color);
      this.spawnSpeechBubble(this.player, 'Turbo speed!', true, 1.2);
    } else if (type === 'shield') {
      this.hasShield = true;
      this.hud.showBanner('PEARL SHIELD!', info.color);
    } else if (type === 'megajaw') {
      this.megaJawTimer = info.duration * this.evoBonuses.frenzyDurationMult;
      this.chompingTimer = 0.28;
      this.player.play(this.activeSkinAssets.chompAnimKey, true);
      this.updatePlayerScale();
      this.hud.showBanner('MEGA JAW!', info.color);
      this.spawnSpeechBubble(this.player, 'MEGA CHOMP!', true, 1.3);
    } else if (type === 'starfish') {
      this.combo = Math.min(this.combo + 2, 12);
      this.comboTimer = COMBO_WINDOW * this.evoBonuses.comboWindowMult;
      this.frenzyMeter = Math.min(100, this.frenzyMeter + 42);
      this.bestCombo = Math.max(this.bestCombo, this.combo);
      const comboTier = getComboTier(this.combo);
      const bonus = 150 * comboTier.multiplier;
      this.score += bonus;
      this.growth += Math.round(10 * this.evoBonuses.growthGainMult);
      this.spawnScorePopup(px, py, `+${bonus} ★`, info.color, 30);
      this.hud.showBanner('STARFISH BOOST!', info.color);
      this.checkGrowthProgress();
    }
  }

  private exitMegaJawVisual(): void {
    this.player.setOrigin(0.5, 0.5);
    this.player.setTexture(
      this.activeSkinAssets.swimTexKey,
      this.activeSkinAssets.frameScaleMult === 1 ? 2 : 0
    );
    this.player.play(this.activeSkinAssets.swimAnimKey);
    this.updatePlayerScale();
    this.applyPlayerCustomization();
  }

  // ===========================================================================
  // --- NPC FISH UPDATE & CHOMPING ---
  // ===========================================================================
  private updateNpcFish(dt: number, t: number, interactive: boolean): void {
    const playerTier = this.tier;
    const playerRad =
      (SIZE_TIERS[this.tier]?.targetHeightPx ?? 54) *
      (this.megaJawTimer > 0 ? 0.72 : 0.48) *
      this.evoBonuses.chompRadiusMult;
    const view = this.cameras.main.worldView;
    const camCenterX = view.left + view.width * 0.5;

    const views = getWasmViews();
    if (views) {
      const wpCount = Math.min(this.whirlpools.length, WASM_MAX_WHIRLPOOLS);
      const wpF32 = views.whirlpoolF32;
      for (let w = 0; w < wpCount; w++) {
        const wp = this.whirlpools[w];
        const wb = w * WASM_WHIRLPOOL_F32_STRIDE;
        wpF32[wb] = wp.x;
        wpF32[wb + 1] = wp.y;
        wpF32[wb + 2] = wp.radius;
        wpF32[wb + 3] = 0;
      }

      const minY = WATER_SURFACE_Y + 20;
      const maxY = WORLD_HEIGHT - SEABED_MARGIN - 20;
      const f32 = views.npcF32;
      const u32 = views.npcU32;

      for (let start = 0; start < this.fishes.length; ) {
        const batch = Math.min(WASM_MAX_NPCS, this.fishes.length - start);
        const worldFlags =
          (this.megaJawTimer > 0 ? 1 : 0) |
          (this.invulnTimer > 0 ? 2 : 0) |
          (this.airborne ? 4 : 0) |
          (this.skyDropping ? 8 : 0) |
          (interactive ? 16 : 0) |
          (this.currentLevel.id === 1 ? 32 : 0);

        for (let k = 0; k < batch; k++) {
          const f = this.fishes[start + k];
          const obj = f.targetObj;
          const cfg = f.config;
          const fb = k * WASM_NPC_F32_STRIDE;
          const ub = k * WASM_NPC_U32_STRIDE;
          f32[fb] = obj.x;
          f32[fb + 1] = obj.y;
          f32[fb + 2] = f.vx;
          f32[fb + 3] = f.vy;
          f32[fb + 4] = f.dir;
          f32[fb + 5] = f.bobPhase;
          f32[fb + 6] = f.bobAmp;
          f32[fb + 7] = cfg.speedMin;
          f32[fb + 8] = cfg.speedMax;
          f32[fb + 9] = cfg.chaseSpeed;
          f32[fb + 10] = cfg.detectRadius;
          f32[fb + 11] = cfg.loseInterestRadius;
          const desiredHeightPx = getRelativeFishTargetHeight(cfg.tier, playerTier, cfg.targetHeightPx);
          if (Math.abs(f.currentHeightPx - desiredHeightPx) > 0.25) {
            f.currentHeightPx = Phaser.Math.Linear(
              f.currentHeightPx,
              desiredHeightPx,
              1 - Math.exp(-7.5 * dt)
            );
            f.baseScale = f.currentHeightPx / Math.max(64, cfg.opaqueHeightPx);
          }

          f32[fb + 12] = f.currentHeightPx;
          f32[fb + 13] = f.kinematics.swimPhase;
          f32[fb + 14] = f.kinematics.smoothAngle;
          f32[fb + 15] = f.kinematics.prevVx;
          f32[fb + 16] = f.kinematics.flipSquash;
          f32[fb + 17] = f.kinematics.chompAnim;

          u32[ub] = cfg.tier >>> 0;
          u32[ub + 1] =
            (cfg.predator ? 1 : 0) |
            (f.fleeing ? 2 : 0) |
            (f.chasing ? 4 : 0) |
            (cfg.animKey ? 16 : 0);
        }

        views.exports.step_npc_batch(
          batch,
          wpCount,
          this.player.x,
          this.player.y,
          playerRad,
          playerTier,
          worldFlags,
          view.left,
          view.right,
          camCenterX,
          WORLD_WIDTH,
          minY,
          maxY,
          dt,
          t
        );

        let removed = 0;
        for (let k = batch - 1; k >= 0; k--) {
          const idx = start + k;
          const f = this.fishes[idx];
          const obj = f.targetObj;
          const cfg = f.config;
          const fb = k * WASM_NPC_F32_STRIDE;
          const ub = k * WASM_NPC_U32_STRIDE;
          const outFlags = u32[ub + 2];

          obj.x = f32[fb];
          obj.y = f32[fb + 1];
          f.vx = f32[fb + 2];
          f.vy = f32[fb + 3];
          f.dir = f32[fb + 4];
          f.kinematics.swimPhase = f32[fb + 13];
          f.kinematics.smoothAngle = f32[fb + 14];
          f.kinematics.prevVx = f32[fb + 15];
          f.kinematics.flipSquash = f32[fb + 16];
          f.kinematics.chompAnim = f32[fb + 17];

          if (!f.fleeing) {
            const nowChasing = (outFlags & 1) !== 0;
            if (nowChasing && !f.chasing) {
              f.chasing = true;
              if (!f.alertIcon) {
                f.alertIcon = this.add
                  .image(obj.x, obj.y - f.currentHeightPx * 0.72, 'ui_alert_bang')
                  .setOrigin(0.5)
                  .setDepth(135);
                this.tweens.add({
                  targets: f.alertIcon,
                  scale: { from: 0.4, to: 1.05 },
                  duration: 180,
                  ease: 'Back.easeOut',
                });
              }
            } else if (!nowChasing && f.chasing) {
              f.chasing = false;
              if (f.alertIcon) {
                f.alertIcon.destroy();
                f.alertIcon = null;
              }
            }
          }

          const cullPad = Math.max(200, f.currentHeightPx * 1.5);
          const onScreen =
            obj.x >= view.left - cullPad &&
            obj.x <= view.right + cullPad &&
            obj.y >= view.top - cullPad &&
            obj.y <= view.bottom + cullPad;
          if (obj.visible !== onScreen) {
            obj.setVisible(onScreen);
          }

          if (onScreen) {
            if (f.rig) {
              f.rig.applyAnimation(
                f.dir,
                f32[fb + 18],
                f32[fb + 19],
                f32[fb + 20],
                f32[fb + 21],
                f32[fb + 22],
                f32[fb + 23],
                f32[fb + 24],
                f32[fb + 25],
                cfg.predator,
                this.nightFactor,
                dt
              );
            } else if (f.spriteRig) {
              f.spriteRig.applyAnimation(f.dir, f.baseScale, f32[fb + 18], f32[fb + 13], onScreen);
            } else if (f.sprite) {
              f.sprite.setFlipX(f.dir < 0);
              f.sprite.setAngle(f32[fb + 18]);
              f.sprite.setScale(f.baseScale * f32[fb + 19], f.baseScale * f32[fb + 20]);
              if (!f.fleeing && cfg.animKey && f.sprite.anims.isPlaying) {
                f.sprite.anims.timeScale = f32[fb + 26];
              }
            }
          }

          if (f.alertIcon) {
            f.alertIcon.setPosition(obj.x, obj.y - f.currentHeightPx * 0.68);
          }

          if ((outFlags & 2) !== 0) {
            f.alertIcon?.destroy();
            if (f.rig) f.rig.destroy();
            else if (f.spriteRig) f.spriteRig.destroy();
            else f.sprite?.destroy();
            this.fishes.splice(idx, 1);
            removed++;
            continue;
          }

          if (!f.fleeing && interactive) {
            if ((outFlags & 4) !== 0) {
              if (f.catalogEntry) this.markVariantDiscovered(f.catalogEntry, false);
              else this.markFishDiscovered(cfg.kind, false);
            }
            if (this.touchesFish(f, (outFlags & 16) !== 0)) {
              if (f.catalogEntry) this.markVariantDiscovered(f.catalogEntry, true);
              else this.markFishDiscovered(cfg.kind, true);
              const canBeEaten = (outFlags & 16) !== 0;
              if (cfg.statusEffect === 'shock' && !canBeEaten) {
                this.triggerShock(obj.x, obj.y);
              } else if (canBeEaten) {
                this.chompFish(f, idx);
                removed++;
              } else if (cfg.statusEffect === 'ink') {
                this.triggerInkBlind();
                f.fleeing = true;
              } else {
                this.damagePlayer(obj.x, obj.y);
              }
            }
          }
        }
        start += batch - removed;
      }
      return;
    }

    for (let i = this.fishes.length - 1; i >= 0; i--) {
      const f = this.fishes[i];
      const obj = f.targetObj;
      const cfg = f.config;

      if (f.fleeing) {
        const fleeDir = obj.x >= camCenterX ? 1 : -1;
        f.vx = Phaser.Math.Linear(f.vx, fleeDir * 560, Math.min(1, 6.5 * dt));
        f.vy = Phaser.Math.Linear(f.vy, Math.sin(t * 7 + f.bobPhase) * 45, Math.min(1, 4 * dt));
        obj.x += f.vx * dt;
        obj.y = Phaser.Math.Clamp(obj.y + f.vy * dt, WATER_SURFACE_Y + 20, WORLD_HEIGHT - SEABED_MARGIN - 20);
        f.dir = fleeDir;
        const kin = stepSwimKinematics(f.kinematics, f.vx, f.vy, f.dir > 0, dt, {
          baseFreq: 9.5,
          maxSpeed: 560,
          dashing: true,
        });
        const cullPad = Math.max(200, cfg.targetHeightPx * 1.5);
        const onScreen =
          obj.x >= view.left - cullPad &&
          obj.x <= view.right + cullPad &&
          obj.y >= view.top - cullPad &&
          obj.y <= view.bottom + cullPad;
        if (obj.visible !== onScreen) obj.setVisible(onScreen);

        if (onScreen) {
          if (f.rig) {
            f.rig.applyAnimation(
              f.dir,
              kin.angleDeg,
              kin.scaleMultX,
              kin.scaleMultY,
              kin.tailAngleDeg,
              kin.tailSquashX,
              kin.dorsalAngleDeg,
              kin.pectoralAngleDeg,
              0,
              cfg.predator,
              this.nightFactor,
              dt
            );
          } else if (f.spriteRig) {
            f.spriteRig.applyAnimation(f.dir, f.baseScale, kin.angleDeg, kin.swimPhase, onScreen);
          } else if (f.sprite) {
            f.sprite.setFlipX(f.dir < 0);
            f.sprite.setAngle(kin.angleDeg);
            f.sprite.setScale(f.baseScale * kin.scaleMultX, f.baseScale * kin.scaleMultY);
          }
        }
        if (obj.x < view.left - 240 || obj.x > view.right + 240) {
          f.alertIcon?.destroy();
          if (f.rig) f.rig.destroy();
          else if (f.spriteRig) f.spriteRig.destroy();
          else f.sprite?.destroy();
          this.fishes.splice(i, 1);
        }
        continue;
      }

      const canBeEaten = this.megaJawTimer > 0 || playerTier >= cfg.tier;
      const isDanger = cfg.predator && !canBeEaten;

      const dx = this.player.x - obj.x;
      const dy = this.player.y - obj.y;
      const distSq = dx * dx + dy * dy;
      const dist = Math.sqrt(distSq);

      const diff = this.difficultyProfile;
      const growthFrac =
        this.gameMode === 'endless'
          ? Phaser.Math.Clamp(this.endlessWaveKills / Math.max(1, this.endlessWaveTarget), 0, 1)
          : Phaser.Math.Clamp(this.growth / Math.max(1, this.currentLevel.goalGrowth), 0, 1);

      // Distinct tier & growth-stage speed multipliers scaled by progressive difficulty
      const tierCruiseMult =
        cfg.tier === 0 ? 1.12 : cfg.tier === 1 ? 1.02 : cfg.tier === 2 ? 0.92 : 0.84;
      const predatorTierMult = cfg.tier >= 3 ? 1.2 : cfg.tier === 2 ? 1.08 : 1.0;
      const growthChaseMult = 1 + playerTier * 0.06 + growthFrac * 0.1;

      const effDetect = cfg.detectRadius * diff.predatorDetectMult;
      const effLose = cfg.loseInterestRadius * diff.predatorDetectMult;
      const effChaseSpeed =
        cfg.chaseSpeed * predatorTierMult * growthChaseMult * diff.predatorSpeedMult;

      if (f.panicTimer > 0) {
        f.panicTimer = Math.max(0, f.panicTimer - dt);
      }

      const shouldStartChase =
        interactive &&
        isDanger &&
        this.invulnTimer <= 0 &&
        !this.airborne &&
        !this.skyDropping &&
        !f.chasing &&
        dist < effDetect;
      const shouldKeepChase =
        interactive &&
        isDanger &&
        this.invulnTimer <= 0 &&
        !this.airborne &&
        !this.skyDropping &&
        f.chasing &&
        dist < effLose;

      if (shouldStartChase || shouldKeepChase) {
        f.chasing = true;
        const ang = Math.atan2(dy, dx);
        const targetVx = Math.cos(ang) * effChaseSpeed;
        const targetVy = Math.sin(ang) * effChaseSpeed;
        const turnLerp = Math.min(1, diff.predatorTurnAgility * dt);
        f.vx = Phaser.Math.Linear(f.vx, targetVx, turnLerp);
        f.vy = Phaser.Math.Linear(f.vy, targetVy, turnLerp);
        if (!f.alertIcon) {
          f.alertIcon = this.add
            .image(obj.x, obj.y - f.currentHeightPx * 0.72, 'ui_alert_bang')
            .setOrigin(0.5)
            .setDepth(135);
          this.tweens.add({
            targets: f.alertIcon,
            scale: { from: 0.4, to: 1.05 },
            duration: 180,
            ease: 'Back.easeOut',
          });
        }
      } else {
        if (f.chasing) {
          f.chasing = false;
          if (f.alertIcon) {
            f.alertIcon.destroy();
            f.alertIcon = null;
          }
        }
        const panicDetectDist = 125 + playerTier * 14;
        if (interactive && canBeEaten && (dist < panicDetectDist || f.panicTimer > 0) && dist > 1) {
          if (dist < panicDetectDist) {
            if (f.panicTimer <= 0.05 && Math.random() < 0.3) {
              this.spawnBubbleBurst(obj.x, obj.y, 2, 0xc8fbff);
            }
            f.panicTimer = 0.36;
          }
          // Smaller edible fish try to dart away, but at a catchable speed & gentle acceleration
          const panicBurstMult = Math.max(0.86, 1.04 - cfg.tier * 0.06);
          const fleeSpeed = Math.min(cfg.speedMax * panicBurstMult, 190);
          const zigZag = Math.sin(t * 10 + f.bobPhase) * 24;
          f.vx = Phaser.Math.Linear(f.vx, (-dx / dist) * fleeSpeed, Math.min(1, 3.4 * dt));
          f.vy = Phaser.Math.Linear(
            f.vy,
            (-dy / dist) * fleeSpeed * 0.72 + zigZag,
            Math.min(1, 3.0 * dt)
          );
        } else {
          const cruiseSpeed =
            (cfg.speedMin + cfg.speedMax) *
            0.5 *
            tierCruiseMult *
            (1 + growthFrac * 0.14) *
            (cfg.predator ? Math.min(1.28, diff.predatorSpeedMult) : 1);
          const targetVx = f.dir * cruiseSpeed;
          // Gentle natural drift rather than bouncy vertical bobbing
          const targetVy = Math.cos(t * 1.7 + f.bobPhase) * f.bobAmp;
          f.vx = Phaser.Math.Linear(f.vx, targetVx, Math.min(1, 2.4 * dt));
          f.vy = Phaser.Math.Linear(f.vy, targetVy, Math.min(1, 2.4 * dt));
        }
      }

      for (let w = 0; w < this.whirlpools.length; w++) {
        const wp = this.whirlpools[w];
        const wx = wp.x - obj.x;
        const wy = wp.y - obj.y;
        const wDistSq = wx * wx + wy * wy;
        if (wDistSq < wp.radius * wp.radius && wDistSq > 144) {
          const wDist = Math.sqrt(wDistSq);
          const pull = (1 - wDist / wp.radius) * 240;
          f.vx += (wx / wDist) * pull * dt * 2;
          f.vy += (wy / wDist) * pull * dt * 2;
        }
      }

      obj.x += f.vx * dt;
      obj.y = Phaser.Math.Clamp(obj.y + f.vy * dt, WATER_SURFACE_Y + 20, WORLD_HEIGHT - SEABED_MARGIN - 20);

      if (Math.abs(f.vx) > 12) {
        const nextDir = f.vx > 0 ? 1 : -1;
        if (nextDir !== f.dir) {
          f.dir = nextDir;
          f.kinematics.flipSquash = 1;
        }
      }

      const speed = Math.hypot(f.vx, f.vy);
      const kin = stepSwimKinematics(f.kinematics, f.vx, f.vy, f.dir > 0, dt, {
        baseFreq: cfg.predator ? 5.6 : 7.0,
        maxSpeed: cfg.speedMax,
        dashing: f.chasing || f.panicTimer > 0,
        chomping: f.chasing && dist < 120,
      });

      // Smoothly maintain unmistakable relative visual scale as player grows across tiers
      const desiredHeightPx = getRelativeFishTargetHeight(cfg.tier, playerTier, cfg.targetHeightPx);
      if (Math.abs(f.currentHeightPx - desiredHeightPx) > 0.25) {
        f.currentHeightPx = Phaser.Math.Linear(
          f.currentHeightPx,
          desiredHeightPx,
          1 - Math.exp(-7.5 * dt)
        );
        f.baseScale = f.currentHeightPx / Math.max(64, cfg.opaqueHeightPx);
      }

      const cullPad = Math.max(200, cfg.targetHeightPx * 1.5);
      const onScreen =
        obj.x >= view.left - cullPad &&
        obj.x <= view.right + cullPad &&
        obj.y >= view.top - cullPad &&
        obj.y <= view.bottom + cullPad;
      if (obj.visible !== onScreen) obj.setVisible(onScreen);

      if (onScreen) {
        if (f.rig) {
          f.rig.applyAnimation(
            f.dir,
            kin.angleDeg,
            kin.scaleMultX,
            kin.scaleMultY,
            kin.tailAngleDeg,
            kin.tailSquashX,
            kin.dorsalAngleDeg,
            kin.pectoralAngleDeg,
            kin.jawOpen,
            cfg.predator,
            this.nightFactor,
            dt
          );
        } else if (f.spriteRig) {
          f.spriteRig.applyAnimation(f.dir, f.baseScale, kin.angleDeg, kin.swimPhase, onScreen);
        } else if (f.sprite) {
          f.sprite.setFlipX(f.dir < 0);
          f.sprite.setAngle(kin.angleDeg);
          f.sprite.setScale(f.baseScale * kin.scaleMultX, f.baseScale * kin.scaleMultY);
          if (cfg.animKey && f.sprite.anims.isPlaying) {
            f.sprite.anims.timeScale = Phaser.Math.Clamp(0.8 + speed / 210, 0.8, 1.75);
          }
        }
      }

      if (f.alertIcon) {
        f.alertIcon.setPosition(obj.x, obj.y - f.currentHeightPx * 0.68);
      }

      if (obj.x < -220 || obj.x > WORLD_WIDTH + 220) {
        f.alertIcon?.destroy();
        if (f.rig) f.rig.destroy();
        else if (f.spriteRig) f.spriteRig.destroy();
        else f.sprite?.destroy();
        this.fishes.splice(i, 1);
        continue;
      }

      if (interactive) {
        if (dist < 260) {
          if (f.catalogEntry) this.markVariantDiscovered(f.catalogEntry, false);
          else this.markFishDiscovered(cfg.kind, false);
        }
        if (this.touchesFish(f, canBeEaten)) {
          if (f.catalogEntry) this.markVariantDiscovered(f.catalogEntry, true);
          else this.markFishDiscovered(cfg.kind, true);
          if (cfg.statusEffect === 'shock' && !canBeEaten) {
            this.triggerShock(obj.x, obj.y);
          } else if (canBeEaten) {
            this.chompFish(f, i);
          } else if (cfg.statusEffect === 'ink') {
            this.triggerInkBlind();
            f.fleeing = true;
          } else {
            this.damagePlayer(obj.x, obj.y);
          }
        }
      }
    }
  }

  private removeEatenFish(f: NpcFish, index: number): void {
    f.alertIcon?.destroy();
    if (f.rig) f.rig.destroy();
    else if (f.spriteRig) f.spriteRig.destroy();
    else f.sprite?.destroy();
    this.fishes.splice(index, 1);

    if (f.catalogEntry) this.markVariantDiscovered(f.catalogEntry, true);
    else this.markFishDiscovered(f.config.kind, true);
  }

  private chompFish(f: NpcFish, index: number): void {
    const x = f.targetObj.x;
    const y = f.targetObj.y;
    const cfg = f.config;

    this.removeEatenFish(f, index);

    // Apply special Maldivian creature status effects on chomp (unless shielded/Mega Jaw)
    if (cfg.statusEffect === 'poison') {
      this.triggerPoison();
    } else if (cfg.statusEffect === 'ink') {
      this.triggerInkBlind();
    } else if (cfg.statusEffect === 'shock') {
      this.triggerShock(x, y);
    }

    const prevTier = getComboTier(this.combo);
    this.combo = Math.min(this.combo + 1, 15);
    this.comboTimer = COMBO_WINDOW * this.evoBonuses.comboWindowMult;
    this.frenzyMeter = Math.min(100, this.frenzyMeter + (cfg.predator ? 32 : 22));
    this.bestCombo = Math.max(this.bestCombo, this.combo);
    this.fishEaten += 1;

    const comboTier = getComboTier(this.combo);
    const gained = Math.round(cfg.score * comboTier.multiplier * this.difficultyProfile.scoreMult);
    this.score += gained;
    this.growth += Math.round(
      cfg.growth * this.evoBonuses.growthGainMult * this.difficultyProfile.growthMult
    );

    this.audio.playChomp(this.combo);

    this.chompPopTimer = 0.18;
    this.chompingTimer = 0.28;
    this.player.play(this.activeSkinAssets.chompAnimKey, true);

    if (this.combo >= 3 && Math.random() < 0.45) {
      this.spawnSpeechBubble(
        this.player,
        Phaser.Utils.Array.GetRandom(['Yum!', 'CHOMP!', 'Tasty!', 'Combo!']),
        true,
        1.0
      );
    }

    if (comboTier.multiplier > prevTier.multiplier && comboTier.multiplier >= 4) {
      this.hud.showBanner(comboTier.label, comboTier.color);
      this.spawnBubbleBurst(this.player.x, this.player.y, 12, comboTier.hex);
    }

    if (cfg.predator || this.fishEaten % 7 === 0) {
      const basePearlVal = cfg.predator ? 2 : 1;
      const pearlVal = Math.max(1, Math.round(basePearlVal * this.difficultyProfile.pearlBonusMult));
      this.spawnPearlPickup(x, y, pearlVal, false, Phaser.Math.Between(-40, 40), -50);
    }

    this.spawnBiteVfx(x, y, gained, comboTier.multiplier, comboTier.color);
    this.checkGrowthProgress();

    if (this.gameMode === 'endless' && !this.boss) {
      this.endlessWaveKills += 1;
      if (this.endlessWaveKills >= this.endlessWaveTarget) {
        this.advanceEndlessWave();
      }
    }
  }

  private clearCompanion(): void {
    this.companion?.destroy();
    this.companion = null;
  }

  private updateCompanion(dt: number): void {
    const ally = this.companion;
    if (!ally) return;
    if (ally.hearts === 0) {
      if (ally.role === 'escort') this.finishGame(false);
      else {
        this.hud.showBanner(ally.name + ' retreated!', '#ffad88');
        this.clearCompanion();
      }
      return;
    }
    const canHunt = !this.mermaidActive && !this.skyDropping && !this.airborne;
    const mega = this.megaJawTimer > 0;
    let preyIndex = -1;
    // Let escorts make a short feeding run, then regroup with Pip.
    const leash = ally.role === 'escort' ? 145 : 230;
    let nearest = 150;
    if (canHunt && ally.biteCooldown <= dt) {
      for (let i = 0; i < this.fishes.length; i++) {
        const f = this.fishes[i];
        if (!mega && (f.config.tier > ally.feedingTier || (f.config.statusEffect && f.config.statusEffect !== 'none'))) continue;
        const { x, y } = f.targetObj;
        const fromAlly = Math.hypot(x - ally.sprite.x, y - ally.sprite.y);
        if (fromAlly >= nearest) continue;
        const fromPip = Math.hypot(x - this.player.x, y - this.player.y);
        if (fromPip > leash) continue;
        const body = f.sprite ?? f.spriteRig?.mesh;
        if (!body || (!mega && !smallerPrey(ally.sprite, body))) continue;
        preyIndex = i;
        nearest = fromAlly;
      }
    }
    const prey = this.fishes[preyIndex];
    ally.follow(dt, this.player.x, this.player.y, this.facingRight, this.frenzyTimer > 0, mega, prey?.targetObj);
    if (!canHunt) return;
    const fish = prey?.sprite ?? prey?.spriteRig?.mesh;
    if (fish && (mega || smallerPrey(ally.sprite, fish)) && fishTouch(ally.sprite, fish)) {
      const { x, y } = prey.targetObj;
      this.removeEatenFish(prey, preyIndex);
      const points = Math.round(prey.config.score * this.difficultyProfile.scoreMult);
      this.score += points;
      this.audio.playChomp(1);
      this.spawnBiteVfx(x, y, points, 1, '#bcfff0');
      if (ally.eat()) {
        this.audio.playGrow();
        this.spawnSpeechBubble(ally.sprite, 'I grew!', false, 1.3);
      }
    }
    const close = Phaser.Math.Distance.Between(this.player.x, this.player.y, ally.sprite.x, ally.sprite.y) < 100;
    if (ally.role === 'help') {
      ally.showHelp(close || ally.who === 'nova' || ally.who === 'dot');
    }
    if (ally.role === 'help' && ally.who === 'marlo' && close) {
      this.dashCooldown = Math.max(0, this.dashCooldown - dt * 0.7);
    }
    const sweeping = ally.role === 'help' && ally.who === 'nova' && ally.cooldown === 0;
    const range = sweeping ? 150 : ally.role === 'escort' ? 58 : 12;
    const threatTier = sweeping ? this.tier : ally.feedingTier;
    const threat = this.fishes.find(f => !f.fleeing && f.config.tier > threatTier &&
      Math.hypot(f.targetObj.x - ally.sprite.x, f.targetObj.y - ally.sprite.y) < range + f.currentHeightPx * 0.32);
    if (ally.role === 'escort') {
      ally.guard(dt, Boolean(threat), close || this.megaJawTimer > 0);
      if (ally.hearts === 0) this.finishGame(false);
    } else if (threat && !sweeping) {
      ally.takeHit();
    } else if (threat) {
      threat.fleeing = true;
      ally.cooldown = 7;
      this.spawnBubbleBurst(threat.targetObj.x, threat.targetObj.y, 8, 0xb0f4ff);
      this.spawnSpeechBubble(ally.sprite, 'This way is clear!', false, 1.3);
    }
  }

  private touchesFish(f: NpcFish, edible: boolean): boolean {
    const fish = f.sprite ?? f.spriteRig?.mesh;
    return Boolean(fish && fishTouch(this.player, fish, edible ? this.evoBonuses.chompRadiusMult : 1));
  }

  private updateMission(dt: number, t: number): void {
    const m = this.mission;
    if (!m?.target || this.mermaidActive) return;
    const p = this.player;
    const g = this.marker.clear();
    this.captive.setVisible(false);
    if (this.skyDropping) return;
    const target = m.target;
    if (m.kind === 'current' && !this.airborne) {
      const drift = Math.sin(2.6 * t + m.completed) * (80 + this.currentLevel.mapId * 6);
      p.x = Phaser.Math.Clamp(p.x + drift * dt, 60, WORLD_WIDTH - 60);
      for (let i = 0; i < 5; i++) {
        const x = target.x + ((t * 120 + i * 73) % 260 - 130) * Math.sign(drift);
        const y = target.y + (i - 2) * 29;
        g.lineStyle(3, 0xbbfaff, 0.7).lineBetween(x, y, x + drift * 0.28, y);
      }
    }
    if (m.hold && Math.hypot(target.x - p.x, target.y - p.y) <= 86) {
      this.invulnTimer = Math.max(this.invulnTimer, 0.65);
    }
    const retries = m.retries;
    if (m.step(p.x, p.y, dt)) {
      this.spawnBubbleBurst(target.x, target.y, 15, 0x70ffdc);
      this.audio.playGrow();
      if (m.kind === 'shelter') {
        this.lives = Math.min(this.lives + 1, MAX_LIVES + this.evoBonuses.bonusMaxLives);
      }
      if (m.requiresGrowth) {
        this.growth += Math.ceil(this.currentLevel.goalGrowth * 0.45 / m.points.length);
      }
      if (!m.target) {
        // Score objective-only dives by clean runs so three stars remain attainable.
        const stars = this.currentLevel.starThresholds;
        const bonus = m.requiresGrowth ? 250 * m.points.length
          : stars[Math.max(0, Math.min(2, this.lives - 1 - m.retries))];
        this.score += bonus;
        this.hud.showBanner('Route clear! +' + bonus, '#7CFFF1');
      }
      this.checkGrowthProgress();
      return;
    }
    if (m.retries !== retries) {
      this.hud.showBanner('Try again with extra time', '#FFE047');
      return;
    }
    const { x, y } = target;
    const color = m.kind === 'escape' ? 0xffd250 : 0x74ffe3;
    g.fillStyle(0x033957, 0.42).fillCircle(x, y, 74);
    g.lineStyle(5, color, 0.9).strokeCircle(x, y, 73 + Math.sin(t * 4) * 3);
    if (m.hold && m.dwell) {
      g.lineStyle(9, 0xffffff, 1).beginPath();
      g.arc(x, y, 63, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * m.dwell / m.hold).strokePath();
    }
    if (m.kind === 'rescue' || m.kind === 'recover') this.captive.setPosition(x, y).setVisible(true);
    if (Math.hypot(x - p.x, y - p.y) > 130) {
      const angle = Math.atan2(y - p.y, x - p.x);
      const u = Math.cos(angle), v = Math.sin(angle);
      const ax = p.x + u * 105, ay = p.y + v * 105;
      g.fillStyle(color, 1).fillTriangle(ax + 18*u, ay + 18*v,
        ax - 12*u + 13*v, ay - 12*v - 13*u, ax - 12*u - 13*v, ay - 12*v + 13*u);
    }
  }

  private checkGrowthProgress(): void {
    const nextTier = SIZE_TIERS[this.tier + 1];
    const scaledThreshold = nextTier
      ? this.gameMode === 'endless'
        ? nextTier.threshold
        : getScaledTierThreshold(this.tier + 1, this.currentLevel.id)
      : Infinity;
    if (nextTier && this.growth >= scaledThreshold) {
      this.tier += 1;
      this.updatePlayerScale();
      this.audio.playGrow();
      this.cameras.main.shake(150, 0.005);
      this.spawnBubbleBurst(this.player.x, this.player.y, 16, 0xffe047);
      this.hud.showBanner(`${nextTier.name} SIZE!`, nextTier.color);
      this.spawnSpeechBubble(this.player, 'Level up!', true, 1.35);
      this.saveRecords();
    }

    if (
      this.gameMode !== 'endless' &&
      !this.currentLevel.isBonus &&
      !this.mission?.target &&
      (this.mission?.requiresGrowth === false || this.growth >= this.currentLevel.goalGrowth) &&
      !this.mermaidActive
    ) {
      if (this.currentLevel.boss && !this.bossDefeated) {
        if (!this.boss) {
          this.startBossFight(this.currentLevel.boss);
        }
      } else {
        this.startMermaidSequence();
      }
    }
  }

  private damagePlayer(fromX: number, fromY: number, ignoreFrenzyDash = false): void {
    if (
      this.invulnTimer > 0 ||
      this.mermaidActive ||
      (!ignoreFrenzyDash && this.frenzyTimer > 0 && this.dashTimer > 0)
    ) {
      return;
    }

    const ally = this.companion;
    if (!this.hasShield && ally?.who === 'pinch' && ally.hearts > 0 && ally.role === 'help' &&
      ally.cooldown === 0 && Math.hypot(ally.sprite.x - this.player.x, ally.sprite.y - this.player.y) < 110) {
      ally.cooldown = 12;
      this.invulnTimer = 1.25;
      this.spawnBubbleBurst(this.player.x, this.player.y, 10, 0xffd49b);
      this.spawnSpeechBubble(ally.sprite, 'My shell can take it!', false, 1.6);
      return;
    }
    const ang = Math.atan2(this.player.y - fromY, this.player.x - fromX);
    this.playerVx = Math.cos(ang) * 480;
    this.playerVy = Math.sin(ang) * 480;

    if (this.hasShield) {
      this.hasShield = false;
      this.invulnTimer = 1.25;
      this.audio.playPowerup();
      this.spawnBubbleBurst(this.player.x, this.player.y, 14, 0x6cf5e8);
      this.hud.showBanner('PEARL SHIELD BLOCKED!', '#6CF5E8');
      this.spawnSpeechBubble(this.player, 'Close one!', true, 1.2);
      return;
    }

    this.lives = Math.max(0, this.lives - 1);
    this.combo = 0;
    this.comboTimer = 0;
    this.frenzyMeter = 0;
    this.invulnTimer = 2.6;
    this.hurtBlinkTimer = 2.6;
    this.audio.playHurt();
    this.cameras.main.shake(220, 0.01);
    this.spawnBubbleBurst(this.player.x, this.player.y, 12, 0xff7b89);

    this.player.setTint(0xff5266).setTintMode(Phaser.TintModes.FILL);
    this.time.delayedCall(140, () => {
      if (this.player?.active) {
        this.applyPlayerCustomization();
      }
    });

    if (this.lives <= 0) {
      this.spawnSpeechBubble(this.player, 'Ouch!', true, 1.1);
      this.finishGame(false);
    } else {
      // Drop Cadet Finny back into the ocean from the sky!
      this.startSkyDropRespawn(this.player.x);
    }
  }

  private finishGame(victory: boolean): void {
    if (this.screen !== 'playing') return;
    this.marker.clear();
    this.captive.setVisible(false);
    const finale = victory && this.gameMode === 'campaign' && this.currentLevel.id === MAIN_LEVEL_COUNT;
    const firstCrown = finale && !this.saveData.levelStars[MAIN_LEVEL_COUNT];
    if (firstCrown) {
      this.saveData.pearls += 250;
      this.levelPearlsEarned += 250;
      this.saveData.growthPearls = (this.saveData.growthPearls ?? 0) + 10;
      this.levelGrowthPearlsEarned += 10;
    }
    this.screen = 'gameover';
    this.touchControls.setPlaying(false);
    this.inkOverlayGfx.setVisible(false);
    this.applyGameplayCameraZoom();
    this.victory = victory;
    let isNewBest = this.score > this.highScore;
    if (isNewBest) {
      this.highScore = this.score;
    }

    let starsEarned = 0;
    const isDotLevel = isPathDotLevelId(this.currentLevel.id);
    const isBranchBonus = isBranchBonusLevelId(this.currentLevel.id);

    if (this.gameMode === 'endless') {
      const prevEndlessScore = this.saveData.endlessHighScore ?? 0;
      const prevEndlessWave = this.saveData.endlessBestWave ?? 0;
      isNewBest = this.score > prevEndlessScore || this.endlessWave > prevEndlessWave;
      this.saveData.endlessHighScore = Math.max(prevEndlessScore, this.score);
      this.saveData.endlessBestWave = Math.max(prevEndlessWave, this.endlessWave);
    } else if (this.gameMode === 'daily' && this.activeDaily) {
      const prevDailyBest = this.saveData.dailyBestScore ?? 0;
      if (this.score > prevDailyBest) {
        this.saveData.dailyBestScore = this.score;
        isNewBest = true;
      }
      if (victory) {
        const firstClearToday = this.saveData.dailyCompletedDate !== this.activeDaily.dateKey;
        const pearlBonus = firstClearToday ? this.activeDaily.pearlReward : 5;
        this.saveData.pearls += pearlBonus;
        this.levelPearlsEarned += pearlBonus;
        if (firstClearToday) {
          this.saveData.dailyCompletedDate = this.activeDaily.dateKey;
          this.saveData.growthPearls =
            (this.saveData.growthPearls ?? 0) + this.activeDaily.growthPearlReward;
          this.levelGrowthPearlsEarned += this.activeDaily.growthPearlReward;
        }
        const [s1, s2, s3] = this.currentLevel.starThresholds;
        starsEarned = this.score >= s3 ? 3 : this.score >= s2 ? 2 : this.score >= s1 ? 1 : 1;
        this.audio.playGrow();
        this.spawnBubbleBurst(this.player.x, this.player.y, 26, 0xffe047);
      }
    } else if (victory) {
      const clearPearlBonus = isBranchBonus
        ? 8
        : isDotLevel
          ? getPathDotIndex(this.currentLevel.id) >= PATH_DOTS_PER_SEGMENT
            ? 6
            : 4
          : 5;
      this.saveData.pearls += clearPearlBonus;
      this.levelPearlsEarned += clearPearlBonus;

      const [s1, s2, s3] = this.currentLevel.starThresholds;
      starsEarned = this.score >= s3 ? 3 : this.score >= s2 ? 2 : this.score >= s1 ? 1 : 1;
      const prevStars = this.saveData.levelStars[this.currentLevel.id] ?? 0;
      this.saveData.levelStars[this.currentLevel.id] = Math.max(prevStars, starsEarned);
      const prevBest = this.saveData.levelBestScores[this.currentLevel.id] ?? 0;
      this.saveData.levelBestScores[this.currentLevel.id] = Math.max(prevBest, this.score);
      if (
        !this.currentLevel.isBonus &&
        !isDotLevel &&
        !isBranchBonus &&
        this.currentLevel.id >= this.saveData.unlockedLevel &&
        this.currentLevel.id < MAIN_LEVEL_COUNT
      ) {
        this.saveData.unlockedLevel = this.currentLevel.id + 1;
      }
      this.audio.playGrow();
      this.spawnBubbleBurst(this.player.x, this.player.y, 26, 0xffe047);
    }

    this.saveRecords();
    this.shop.updateSave(this.saveData);
    this.fishDex.updateSave(this.saveData);
    this.evolution.updateSave(this.saveData);
    this.dailyOverlay.updateSave(this.saveData);

    const hasNextForDot =
      isDotLevel &&
      (getPathDotIndex(this.currentLevel.id) < PATH_DOTS_PER_SEGMENT ||
        getPathDotParentLevelId(this.currentLevel.id) + 1 <= this.saveData.unlockedLevel);

    this.hud.setScreen('gameover', this.saveData);
    this.hud.showEndSummary({
      victory,
      gameMode: this.gameMode,
      levelId: this.currentLevel.id,
      levelName: this.currentLevel.name,
      escortLost: this.companion?.role === 'escort' && this.companion.hearts === 0 ? this.companion.name : undefined,
      hasNextLevel:
        this.gameMode === 'campaign' &&
        (hasNextForDot ||
          (!this.currentLevel.isBonus &&
            !isDotLevel &&
            !isBranchBonus &&
            this.currentLevel.id < MAIN_LEVEL_COUNT)),
      starsEarned,
      score: this.score,
      highScore:
        this.gameMode === 'endless'
          ? Math.max(this.saveData.endlessHighScore ?? 0, this.score)
          : this.highScore,
      isNewBest,
      fishEaten: this.fishEaten,
      bestCombo: this.bestCombo,
      pearlsEarned: this.levelPearlsEarned,
      totalPearls: this.saveData.pearls,
      growthPearlsEarned: this.levelGrowthPearlsEarned,
      endlessWave: this.endlessWave,
      endlessBestWave: this.saveData.endlessBestWave ?? this.endlessWave,
      dailyModifierName: this.activeDaily?.modifierName,
    });
    if (finale) this.cutscene.openFinale(this.currentLevel, this.saveData.fishName, firstCrown);
    this.syncWindowState();
  }

  private spawnBiteVfx(x: number, y: number, points: number, mult: number, color: string): void {
    const baseCount = mult >= 4 ? 9 : 6;
    const sparkCount = isFastPerformanceMode()
      ? 3
      : isMobileDevice()
        ? Math.min(4, baseCount)
        : baseCount;
    for (let i = 0; i < sparkCount; i++) {
      const a = (i / sparkCount) * Math.PI * 2 + Math.random() * 0.4;
      const spark = this.add.image(x, y, 'fx_spark').setScale(0.42).setDepth(140);
      this.tweens.add({
        targets: spark,
        x: x + Math.cos(a) * Phaser.Math.Between(36, 78),
        y: y + Math.sin(a) * Phaser.Math.Between(36, 78),
        scale: 0.06,
        alpha: 0,
        angle: Phaser.Math.Between(-120, 120),
        duration: 320,
        ease: 'Cubic.easeOut',
        onComplete: () => spark.destroy(),
      });
    }

    const label = mult >= 2 ? `+${points} x${mult}!` : `+${points}`;
    const sizePx = mult >= 4 ? 34 : mult >= 2 ? 28 : 24;
    this.spawnScorePopup(x, y, label, color, sizePx);
  }

  private spawnScorePopup(x: number, y: number, label: string, color: string, sizePx: number): void {
    const mobile = isMobileDevice();
    if (this.activeScorePopups >= (isFastPerformanceMode() ? 5 : mobile ? 7 : 12)) {
      return;
    }
    this.activeScorePopups += 1;
    const res = mobile ? Math.min(1.25, getGameDpr()) : getGameDpr();
    const popup = this.add
      .text(x, y - 14, label, {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: `${sizePx}px`,
        color,
        stroke: '#0B2340',
        strokeThickness: 6,
      })
      .setOrigin(0.5)
      .setScale(0.6)
      .setResolution(res)
      .setDepth(160);

    this.tweens.add({
      targets: popup,
      y: y - 78,
      scale: 1.18,
      alpha: 0,
      duration: 720,
      ease: 'Cubic.easeOut',
      onComplete: () => {
        this.activeScorePopups = Math.max(0, this.activeScorePopups - 1);
        popup.destroy();
      },
    });
  }

  private spawnBubbleBurst(x: number, y: number, count: number, tintHex: number): void {
    const scaledCount = isFastPerformanceMode()
      ? Math.min(count, 4)
      : isMobileDevice()
        ? Math.min(count, Math.max(3, Math.ceil(count * 0.55)))
        : count;
    for (let i = 0; i < scaledCount; i++) {
      const a = Math.random() * Math.PI * 2;
      const dist = Phaser.Math.Between(28, 92);
      const b = this.add
        .image(x, y, 'fx_bubble')
        .setScale(Phaser.Math.FloatBetween(0.28, 0.58))
        .setTint(tintHex)
        .setDepth(138);
      this.tweens.add({
        targets: b,
        x: x + Math.cos(a) * dist,
        y: y + Math.sin(a) * dist - 28,
        alpha: 0,
        scale: 0.1,
        duration: Phaser.Math.Between(360, 620),
        ease: 'Quad.easeOut',
        onComplete: () => b.destroy(),
      });
    }
  }

  private saveRecords(): void {
    this.saveData = {
      ...this.saveData,
      schemaVersion: 8,
      highScore: Math.max(this.highScore, this.score),
      bestCombo: this.bestCombo,
      muted: this.audio.isMuted(),
      settings: { ...(this.saveData.settings ?? DEFAULT_SETTINGS) },
    };
    persistSaveData(this.saveData);
  }

  private buildStateSnapshot(): GameStateSnapshot {
    const tierCfg = SIZE_TIERS[this.tier] ?? SIZE_TIERS[0];
    const nextCfg = SIZE_TIERS[this.tier + 1];
    const comboTier = getComboTier(this.combo);
    const activePowerup: PowerupType | null =
      this.megaJawTimer > 0 ? 'megajaw' : this.frenzyTimer > 0 ? 'frenzy' : null;
    const discoveredTotal =
      this.saveData.discoveredFish.length + (this.saveData.discoveredVariants?.length ?? 0);
    let clamsOpen = 0;
    for (let i = 0; i < this.clams.length; i++) {
      if (this.clams[i].state === 'open' && this.clams[i].hasPearl) clamsOpen++;
    }
    let chestsOpen = 0;
    for (let i = 0; i < this.pearlChests.length; i++) {
      const st = this.pearlChests[i].state;
      if ((st === 'open' || st === 'telegraph') && this.pearlChests[i].hasPearl) chestsOpen++;
    }
    return {
      screen: this.screen,
      gameMode: this.gameMode,
      victory: this.victory,
      fishName: sanitizeFishName(this.saveData.fishName),
      levelId: this.currentLevel.id,
      mapId: this.currentLevel.mapId,
      levelName: this.currentLevel.name,
      unlockedLevel: this.saveData.unlockedLevel,
      score: this.score,
      highScore: this.highScore,
      pearls: this.saveData.pearls,
      growthPearls: this.saveData.growthPearls ?? 0,
      levelPearlsEarned: this.levelPearlsEarned,
      levelGrowthPearlsEarned: this.levelGrowthPearlsEarned,
      lives: this.lives,
      tier: this.tier,
      tierName: tierCfg.name,
      growth: this.growth,
      nextGrowth: nextCfg
        ? getScaledTierThreshold(this.tier + 1, this.currentLevel.id)
        : this.currentLevel.goalGrowth,
      goalGrowth: this.currentLevel.goalGrowth,
      combo: this.combo,
      comboMultiplier: comboTier.multiplier,
      comboTierLabel: comboTier.label,
      frenzyMeter: Math.round(this.frenzyMeter),
      fishEaten: this.fishEaten,
      activePowerup,
      hasShield: this.hasShield,
      airborne: this.airborne,
      breachUnlocked: this.isBreachUnlocked(),
      bonusTimer: Math.round(this.bonusTimer * 10) / 10,
      shockTimer: Math.round(this.shockTimer * 10) / 10,
      poisonTimer: Math.round(this.poisonTimer * 10) / 10,
      inkTimer: Math.round(this.inkTimer * 10) / 10,
      dayPhase: this.dayPhase,
      timeOfDay: Math.round(this.timeOfDay * 100) / 100,
      clamsOpen,
      chestsOpen,
      chestsCount: this.pearlChests.length,
      mermaidActive: this.mermaidActive,
      bossActive: Boolean(this.boss),
      bossName: this.boss?.config.name ?? '',
      bossHp: this.boss?.hp ?? 0,
      bossMaxHp: this.boss?.maxHp ?? 0,
      shopOpen: this.shop?.isOpen() ?? false,
      fishDexOpen: this.fishDex?.isOpen() ?? false,
      evolutionOpen: this.evolution?.isOpen() ?? false,
      guideOpen: this.guide?.isOpen() ?? false,
      dailyOpen: this.dailyOverlay?.isOpen() ?? false,
      cutsceneOpen: this.cutscene?.isOpen() ?? false,
      dailyDate: this.activeDaily?.dateKey ?? getDailyChallenge().dateKey,
      dailyModifier: this.activeDaily?.modifierName ?? '',
      endlessWave: this.endlessWave,
      endlessWaveKills: this.endlessWaveKills,
      endlessWaveTarget: this.endlessWaveTarget,
      endlessBestWave: this.saveData.endlessBestWave ?? 0,
      endlessHighScore: this.saveData.endlessHighScore ?? 0,
      unlockedEvolutions: [...(this.saveData.unlockedEvolutions ?? [EVOLUTION_ROOT_ID])],
      activeEvolutionForm: this.saveData.activeEvolutionForm ?? EVOLUTION_ROOT_ID,
      discoveredCount: discoveredTotal,
      totalFishCount: TOTAL_FISH_SPECIES,
      equippedSkin: this.saveData.equippedSkin,
      equippedHat: this.saveData.equippedHat,
      equippedTrail: this.saveData.equippedTrail,
      tutorialStep: this.tutorialStep,
      player: {
        x: Math.round(this.player?.x ?? 0),
        y: Math.round(this.player?.y ?? 0),
        vx: Math.round(this.playerVx),
        vy: Math.round(this.playerVy),
        dashing: this.dashTimer > 0,
        invuln: this.invulnTimer > 0,
      },
    };
  }

  private syncWindowState(): void {
    if (window.game) {
      window.game.state = this.buildStateSnapshot();
    }
  }

  private registerWindowGame(): void {
    window.game = {
      state: this.buildStateSnapshot(),
      sim: (seconds: number) => {
        const steps = Math.max(1, Math.round(seconds * 60));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          this.stepSimulation(dt, i === steps - 1);
        }
        this.syncWindowState();
      },
      pause: () => {
        this.isPaused = true;
      },
      resume: () => {
        this.isPaused = false;
      },
      startGame: (levelId?: number, skipCutscene = false) => {
        this.startGame(levelId, false, skipCutscene);
      },
      startDaily: () => {
        this.startDailyChallenge();
      },
      startEndless: () => {
        this.startEndlessSurvival();
      },
      skipCutscene: () => {
        this.cutscene?.finish();
      },
      selectMapChapter: (mapId: number) => {
        this.hud?.selectMapChapter(mapId);
      },
      openMap: () => {
        this.openMap();
      },
      openShop: () => {
        this.openShop();
      },
      closeShop: () => {
        this.closeShop();
      },
      openFishDex: () => {
        this.openFishDex();
      },
      closeFishDex: () => {
        this.closeFishDex();
      },
      openEvolution: () => {
        this.openEvolution();
      },
      closeEvolution: () => {
        this.closeEvolution();
      },
      openGuide: () => {
        this.openGuide();
      },
      closeGuide: () => {
        this.closeGuide();
      },
      openDaily: () => {
        this.openDaily();
      },
      closeDaily: () => {
        this.closeDaily();
      },
      setFishName: (name: string) => {
        this.setFishName(name);
      },
      openSettings: () => {
        this.openSettings();
      },
      closeSettings: () => {
        this.closeSettings();
      },
      unlockEvolutionTest: (nodeId: string) => {
        const node = getEvolutionNode(nodeId);
        if (!node) return false;
        return this.handleUnlockEvolution(node);
      },
      addGrowthPearlsTest: (amount: number) => {
        this.saveData.growthPearls = Math.max(0, (this.saveData.growthPearls ?? 0) + amount);
        this.saveRecords();
        this.evolution?.updateSave(this.saveData);
        this.hud?.applySkinPreview(this.saveData);
        this.syncWindowState();
      },
      setTouchControlsVisible: (visible: boolean) => {
        this.touchControls?.setForceVisible(visible);
      },
      triggerMermaidTest: () => {
        if (this.screen === 'playing') {
          this.startMermaidSequence();
          this.syncWindowState();
        }
      },
      triggerBossTest: () => {
        if (this.screen === 'playing' && this.currentLevel.boss && !this.boss) {
          this.startBossFight(this.currentLevel.boss);
          this.syncWindowState();
        }
      },
      triggerStatusTest: (effect: 'shock' | 'ink' | 'poison') => {
        if (this.screen !== 'playing') return;
        this.invulnTimer = 0;
        if (effect === 'shock') this.triggerShock(this.player.x + 50, this.player.y);
        else if (effect === 'ink') this.triggerInkBlind();
        else if (effect === 'poison') this.triggerPoison();
        this.syncWindowState();
      },
      setDayPhaseTest: (phase: DayPhase) => {
        this.timeOfDay = phase === 'day' ? 0.15 : phase === 'sunset' ? 0.54 : 0.83;
        this.updateEnvironment(0.016, this.time.now * 0.001, true);
        this.syncWindowState();
      },
      triggerBreachTest: () => {
        if (this.screen !== 'playing' || !this.currentLevel.allowBreach) return;
        this.airborne = true;
        this.airSpin = 0;
        this.player.y = WATER_SURFACE_Y - 10;
        this.playerVx = 160;
        this.playerVy = -740;
        this.syncWindowState();
      },
      triggerSkyDropTest: () => {
        if (this.screen !== 'playing') return;
        this.startSkyDropRespawn(this.player.x);
        this.syncWindowState();
      },
      getChestsTest: () =>
        this.pearlChests.map((c) => ({
          x: Math.round(c.x),
          y: Math.round(c.y),
          state: c.state,
          hasPearl: c.hasPearl,
          timer: Math.round(c.timer * 100) / 100,
        })),
      testChestInteraction: (
        index = 0,
        state?: 'open' | 'telegraph' | 'snapping' | 'closed',
        movePlayer = true
      ) => {
        const ch = this.pearlChests[index];
        if (!ch || this.screen !== 'playing') return null;
        if (state) {
          ch.state = state;
          ch.hasPearl = state === 'open' || state === 'telegraph';
          ch.timer = state === 'open' ? 4.5 : state === 'telegraph' ? 0.9 : state === 'snapping' ? 0.5 : 5.0;
          ch.snapGraceTimer = 0;
          this.drawPearlChest(ch, this.time.now * 0.001);
        }
        if (movePlayer) {
          this.invulnTimer = 0;
          this.player.setPosition(ch.x, ch.y - 54);
          this.playerVx = 0;
          this.playerVy = 0;
          this.cameras.main.centerOn(ch.x, ch.y - 120);
        }
        this.syncWindowState();
        return { x: Math.round(ch.x), y: Math.round(ch.y), state: ch.state };
      },
    };
  }
}
