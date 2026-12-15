export type GameScreen = 'title' | 'map' | 'playing' | 'gameover';

export type GameMode = 'campaign' | 'daily' | 'endless';

export type DailyModifierId =
  | 'turbo_tides'
  | 'predator_frenzy'
  | 'pearl_storm'
  | 'giant_appetite'
  | 'hazard_gauntlet'
  | 'glass_cannon';

export interface DailyChallengeConfig {
  dateKey: string;
  seed: number;
  title: string;
  biomeTitle: string;
  mapId: number;
  modifierId: DailyModifierId;
  modifierName: string;
  modifierDesc: string;
  badgeColor: string;
  pearlReward: number;
  growthPearlReward: number;
  playerSpeedMult: number;
  predatorSpeedMult: number;
  scoreMult: number;
  growthMult: number;
  pearlBonusMult: number;
  maxLivesOverride?: number;
  level: LevelConfig;
}

export interface EndlessWaveConfig {
  wave: number;
  title: string;
  mapId: number;
  biomeTitle: string;
  fishQuota: number;
  maxPredators: number;
  hasSharks: boolean;
  whirlpoolInterval: number;
  subInterval: number;
  predatorSpeedMult: number;
  predatorDetectMult: number;
  predatorSpawnBias: number;
  isBossWave: boolean;
  boss?: BossConfig;
  pearlBonus: number;
}

export interface DifficultyProfile {
  predatorSpeedMult: number;
  predatorDetectMult: number;
  predatorTurnAgility: number;
  predatorSpawnBias: number;
  maxWhirlpools: number;
  maxSubmarines: number;
  maxSwoopers: number;
  playerSpeedMult: number;
  scoreMult: number;
  growthMult: number;
  pearlBonusMult: number;
}

export type DayPhase = 'day' | 'sunset' | 'night';

export type FishKind =
  | 'minnow'
  | 'seahorse'
  | 'clownfish'
  | 'butterflyfish'
  | 'powder_tang'
  | 'lanternfish'
  | 'angelfish'
  | 'pufferfish'
  | 'lionfish'
  | 'electric_ray'
  | 'octopus'
  | 'barracuda'
  | 'swordfish'
  | 'shark';

export type FishStatusEffect = 'none' | 'shock' | 'ink' | 'poison';

export type PowerupType = 'frenzy' | 'shield' | 'megajaw' | 'starfish';

export type ShopCategory = 'skin' | 'hat' | 'trail' | 'ability';

export type TrailKind = 'bubbles' | 'rainbow' | 'sparkles' | 'pearls' | 'hearts' | 'lightning' | 'fire';

export type SkinPatternKind =
  | 'cadet'
  | 'tiger'
  | 'koi'
  | 'neon'
  | 'royal'
  | 'golden'
  | 'coral'
  | 'emerald'
  | 'frost'
  | 'volcanic'
  | 'ruby';

export type BossAttackStyle =
  | 'laser_beam'
  | 'shield_jaw_dash'
  | 'starburst_spikes'
  | 'zigzag_ambush'
  | 'electric_ink_coils'
  | 'shockwave_jaw_charge'
  | 'ice_ram_shards'
  | 'toxic_sludge_lob'
  | 'tentacle_ink_sweep'
  | 'razorfin_multiphase'
  | 'feather_volley'
  | 'crystal_fan'
  | 'kraken_crosscurrent';

export type FishBodyShape =
  | 'reef_oval'
  | 'tang_disc'
  | 'butterfly_kite'
  | 'long_dart'
  | 'puffer_round'
  | 'angel_tall'
  | 'lantern_deep'
  | 'banner_crest'
  | 'trigger_wedge'
  | 'wrasse_sleek'
  | 'ray_glide'
  | 'shark_torpedo';

export type FishTailStyle = 'forked' | 'fan' | 'crescent' | 'ribbon' | 'spade' | 'whip';

export type FishFinStyle = 'wave' | 'spiky' | 'sail' | 'plume' | 'stubby' | 'winged';

export type FishPatternStyle =
  | 'stripes'
  | 'spots'
  | 'chevron'
  | 'saddle'
  | 'sunburst'
  | 'gradient'
  | 'biolum'
  | 'mosaic';

export interface FishPalette {
  name: string;
  bodyHex: number;
  bodyCss: string;
  accentHex: number;
  accentCss: string;
  bellyHex: number;
  bellyCss: string;
  finHex: number;
  finCss: string;
  glowHex: number;
  glowCss: string;
}

export interface FishCatalogEntry {
  dexNumber: number; // 1..1118
  id: string; // FishKind for 1..14, or 'v_0015'..'v_1118'
  isBaseRaster: boolean;
  baseKind?: FishKind;
  label: string;
  bio: string;
  biomeIds: number[]; // Levels 1..8 where this species appears
  tier: number; // 0..3
  predator: boolean;
  statusEffect: FishStatusEffect;
  score: number;
  growth: number;
  targetHeightPx: number;
  speedMin: number;
  speedMax: number;
  chaseSpeed: number;
  detectRadius: number;
  loseInterestRadius: number;
  // Image-generated Vector Toon raster sprite metadata (used in-game and in FishDex)
  spriteKey?: string;
  iconFile?: string;
  animKey?: string;
  opaqueHeightPx?: number;
  opaqueWidthPx?: number;
  // Modular traits retained for catalog metadata & FishDex filtering
  bodyShape: FishBodyShape;
  tailStyle: FishTailStyle;
  finStyle: FishFinStyle;
  pattern: FishPatternStyle;
  palette: FishPalette;
  bioluminescent: boolean;
}

export interface ShopItemConfig {
  id: string;
  category: ShopCategory;
  name: string;
  description: string;
  price: number;
  tintHex?: number;
  skinPattern?: SkinPatternKind;
  hatFrame?: number;
  cosmeticKey?: string;
  trailKind?: TrailKind;
  previewColor: string;
}

export interface BossConfig {
  id: string;
  name: string;
  subtitle: string;
  textureKey: string;
  attackStyle?: BossAttackStyle;
  maxHp: number;
  targetHeightPx: number;
  opaqueHeightPx: number;
  opaqueWidthPx: number;
  pearlReward: number;
  patrolSpeed: number;
  chargeSpeed: number;
}

export interface SizeTierConfig {
  tier: number;
  name: string;
  threshold: number;
  targetHeightPx: number;
  speedMultiplier: number;
  color: string;
}

export interface ComboTierConfig {
  minCombo: number;
  multiplier: number;
  label: string;
  color: string;
  hex: number;
}

export interface FishSpeciesConfig {
  kind: FishKind;
  label: string;
  bio: string;
  iconFile: string;
  textureKey: string;
  animKey?: string;
  tier: number; // Player tier needed to eat (0..3)
  predator: boolean;
  statusEffect: FishStatusEffect;
  score: number;
  growth: number;
  targetHeightPx: number;
  opaqueHeightPx: number;
  opaqueWidthPx: number;
  speedMin: number;
  speedMax: number;
  chaseSpeed: number;
  detectRadius: number;
  loseInterestRadius: number;
}

export interface CutsceneBeat {
  speaker: string;
  text: string;
  cameraZoom?: number;
  cameraPanX?: number;
  mood?: 'calm' | 'tense' | 'action' | 'mystery' | 'triumph';
}

export interface StoryMapConfig {
  mapId: number;
  title: string;
  subtitle: string;
  story: string;
  badgeColor: string;
  mapTintHex: number;
  bgTextureKey: string;
  farTint: number;
  midTint: number;
  midAlpha: number;
  beamColor: number;
  bubbleTint: number;
  biomeFish: FishKind[];
  allowBreach?: boolean;
  hasShipwreckProp?: boolean;
  hasThermalVents?: boolean;
  boss: BossConfig;
}

export interface LevelConfig {
  id: number;
  mapId: number;
  stageIndex: number; // 1..7 within map (or 1..2 for bonus)
  name: string;
  biome: string;
  story: string;
  cutsceneScene: string;
  cutsceneBeats: CutsceneBeat[];
  goalGrowth: number;
  mapX: number;
  mapY: number;
  bgTextureKey: string;
  farTint: number;
  midTint: number;
  midAlpha: number;
  beamColor: number;
  bubbleTint: number;
  biomeFish: FishKind[];
  boss?: BossConfig;
  allowBreach?: boolean;
  hasShipwreckProp?: boolean;
  hasThermalVents?: boolean;
  isBonus?: boolean;
  bonusKind?: 'pearl_frenzy' | 'sky_breach';
  bonusDuration?: number;
  unlockRequirement?: number;
  whirlpoolInterval: number;
  subInterval: number;
  powerupInterval: number;
  maxPredators: number;
  hasSharks: boolean;
  badgeColor: string;
  starThresholds: [number, number, number];
}

export type EvolutionBranch = 'root' | 'agility' | 'chomp' | 'survival';

export interface EvolutionNodeConfig {
  id: string;
  name: string;
  branch: EvolutionBranch;
  tier: number;
  cost: number;
  prereqId: string | null;
  isForm: boolean;
  formLabel?: string;
  shortPerk: string;
  description: string;
  accentColor: string;
  accentHex: number;
  iconSymbol: string;
  posX: number;
  posY: number;
}

export interface EvolutionBonuses {
  swimSpeedMult: number;
  dashSpeedMult: number;
  dashCooldownMult: number;
  chompRadiusMult: number;
  frenzyDurationMult: number;
  comboWindowMult: number;
  growthGainMult: number;
  pearlMagnetBonusPx: number;
  startWithShield: boolean;
  statusDurationMult: number;
  extraGrowthPearlsPerClam: number;
  bonusMaxLives: number;
}

export type TouchControlsMode = 'auto' | 'always' | 'off';

export type GraphicsQualityMode = 'auto' | 'high' | 'fast';

export interface PlayerSettings {
  touchMode: TouchControlsMode;
  joystickX: number | null;
  joystickY: number | null;
  dashX: number | null;
  dashY: number | null;
  controlsScale: number;
  cameraZoomScale: number;
  qualityMode: GraphicsQualityMode;
}

export interface SaveData {
  schemaVersion: number;
  highScore: number;
  bestCombo: number;
  muted: boolean;
  unlockedLevel: number;
  levelBestScores: Record<number, number>;
  levelStars: Record<number, number>;
  pearls: number;
  growthPearls: number;
  ownedItems: string[];
  equippedSkin: string;
  equippedHat: string;
  equippedTrail: string;
  discoveredFish: FishKind[];
  discoveredVariants: number[]; // dexNumber (15..1118) for procedural rigged species
  unlockedEvolutions: string[];
  activeEvolutionForm: string;
  fishName: string;
  dailyCompletedDate?: string;
  dailyBestScore?: number;
  endlessHighScore?: number;
  endlessBestWave?: number;
  settings?: PlayerSettings;
}

export interface GameStateSnapshot {
  screen: GameScreen;
  gameMode: GameMode;
  victory: boolean;
  fishName: string;
  levelId: number;
  mapId: number;
  levelName: string;
  unlockedLevel: number;
  score: number;
  highScore: number;
  pearls: number;
  growthPearls: number;
  levelPearlsEarned: number;
  levelGrowthPearlsEarned: number;
  lives: number;
  tier: number;
  tierName: string;
  growth: number;
  nextGrowth: number;
  goalGrowth: number;
  combo: number;
  comboMultiplier: number;
  comboTierLabel: string;
  frenzyMeter: number;
  fishEaten: number;
  activePowerup: PowerupType | null;
  hasShield: boolean;
  airborne: boolean;
  breachUnlocked: boolean;
  bonusTimer: number;
  shockTimer: number;
  poisonTimer: number;
  inkTimer: number;
  dayPhase: DayPhase;
  timeOfDay: number;
  clamsOpen: number;
  chestsOpen: number;
  chestsCount: number;
  mermaidActive: boolean;
  bossActive: boolean;
  bossName: string;
  bossHp: number;
  bossMaxHp: number;
  shopOpen: boolean;
  fishDexOpen: boolean;
  evolutionOpen: boolean;
  guideOpen: boolean;
  dailyOpen: boolean;
  cutsceneOpen: boolean;
  dailyDate: string;
  dailyModifier: string;
  endlessWave: number;
  endlessWaveKills: number;
  endlessWaveTarget: number;
  endlessBestWave: number;
  endlessHighScore: number;
  unlockedEvolutions: string[];
  activeEvolutionForm: string;
  discoveredCount: number;
  totalFishCount: number;
  equippedSkin: string;
  equippedHat: string;
  equippedTrail: string;
  tutorialStep?: number;
  player: {
    x: number;
    y: number;
    vx: number;
    vy: number;
    dashing: boolean;
    invuln: boolean;
  };
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startGame(levelId?: number, skipCutscene?: boolean): void;
  startDaily?: () => void;
  startEndless?: () => void;
  skipCutscene?: () => void;
  selectMapChapter?: (mapId: number) => void;
  openMap(): void;
  openShop(): void;
  closeShop(): void;
  openFishDex(): void;
  closeFishDex(): void;
  openEvolution?: () => void;
  closeEvolution?: () => void;
  openGuide?: () => void;
  closeGuide?: () => void;
  openDaily?: () => void;
  closeDaily?: () => void;
  setFishName?: (name: string) => void;
  openSettings?: () => void;
  closeSettings?: () => void;
  unlockEvolutionTest?: (nodeId: string) => boolean;
  addGrowthPearlsTest?: (amount: number) => void;
  setTouchControlsVisible?: (visible: boolean) => void;
  triggerMermaidTest?: () => void;
  triggerBossTest?: () => void;
  triggerStatusTest?: (effect: 'shock' | 'ink' | 'poison') => void;
  setDayPhaseTest?: (phase: DayPhase) => void;
  triggerBreachTest?: () => void;
  triggerSkyDropTest?: () => void;
  getChestsTest?: () => { x: number; y: number; state: string; hasPearl: boolean; timer: number }[];
  testChestInteraction?: (
    index?: number,
    state?: 'open' | 'telegraph' | 'snapping' | 'closed',
    movePlayer?: boolean
  ) => { x: number; y: number; state: string } | null;
}

declare global {
  interface Window {
    game?: GameHandle;
    pillowfort?: {
      storage?: {
        get<T = unknown>(key: string, defaultValue?: T): Promise<T | null>;
        set<T>(key: string, value: T): Promise<T>;
        delete(key: string): Promise<void>;
        onAutoSave?: (
          callback: (reason: string) => Record<string, unknown> | void,
          options?: { intervalMs?: number; key?: string }
        ) => () => void;
      };
      gamepad?: {
        setControls?: (config: unknown) => void;
      };
    };
  }
}
