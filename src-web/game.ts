import {
  createOutlinedPixelSprite,
  drawFish,
  drawIntruder,
  drawIntruderBoss,
  drawMermaid,
  drawPixelClam,
  drawPixelPearl,
  drawShrinkShroom,
  drawSpeechBubble,
  drawStar,
  HurtVisualMode,
} from "./art";
import { SfxId, SoundEngine } from "./audio";
import {
  continueLevel,
  createDefaultSave,
  formatDate,
  formatPlayTime,
  hasContinue,
  heroUnlocked,
  levelUnlocked,
  loadSave,
  N_BOARD,
  N_HEROES,
  nowSecs,
  pushBoard,
  recordLevelClear,
  resetSave,
  SaveData,
  saveGame,
  starsFor,
  unlockHeroesForProgress,
  vibrate,
} from "./persist";
import { drawPixelBubbleSprite, drawReefBackground, SURFACE_Y, THEMES } from "./reef";
import { FishLook, FishShape, getSpecies, pickSpeciesRandom, SPECIES, SPECIES_COUNT } from "./species";
import { preloadAllSprites } from "./sprites";
import { drawPopText, drawVec, drawVecForeground, setVectorArt, vecWanted } from "./vecart";

const GOAL = 50;
const T2 = 12;
const T3 = 28;

enum Ability {
  Dash = "DASH",
  Ink = "INK",
  Shock = "SHOCK",
  Magnet = "MAGNET",
  Frenzy = "FRENZY",
}

interface HeroDef {
  name: string;
  title: string;
  body: string;
  belly: string;
  fin: string;
  accent: string;
  ability: Ability;
  shape: FishShape;
  aspect: number;
  startLen: number;
  maxLen: number;
  variant: string;
  unlockHint: string;
}

const HEROES: HeroDef[] = [
  {
    name: "Boris",
    title: "the Butterfly Fish",
    body: "#ffbf35",
    belly: "#ffffff",
    fin: "#1a5ab8",
    accent: "#ffffff",
    ability: Ability.Dash,
    shape: FishShape.ButterflyDisc,
    aspect: 0.58,
    startLen: 36,
    maxLen: 96,
    variant: "hero_boris",
    unlockHint: "Starter Protagonist",
  },
  {
    name: "Layla",
    title: "the Queen Angelfish",
    body: "#3ae4ff",
    belly: "#ffd13b",
    fin: "#22b8b2",
    accent: "#0c2466",
    ability: Ability.Dash,
    shape: FishShape.ButterflyDisc,
    aspect: 0.62,
    startLen: 42,
    maxLen: 108,
    variant: "hero_layla",
    unlockHint: "Stage 3 or 100 Fish",
  },
  {
    name: "Peter",
    title: "the Pompano",
    body: "#a8d2ea",
    belly: "#ffffff",
    fin: "#f5af26",
    accent: "#1a3854",
    ability: Ability.Dash,
    shape: FishShape.AnemoneOval,
    aspect: 0.52,
    startLen: 50,
    maxLen: 122,
    variant: "hero_peter",
    unlockHint: "Stage 6 or 250 Fish",
  },
  {
    name: "Harry",
    title: "the Humphead Wrasse",
    body: "#2aa68c",
    belly: "#6be4c8",
    fin: "#13423b",
    accent: "#7afbe0",
    ability: Ability.Dash,
    shape: FishShape.Parrotfish,
    aspect: 0.54,
    startLen: 60,
    maxLen: 142,
    variant: "hero_harry",
    unlockHint: "Stage 8 or 1 Boss",
  },
  {
    name: "Goliath",
    title: "the Great White Shark",
    body: "#6f7c8f",
    belly: "#ffffff",
    fin: "#4a5360",
    accent: "#ffffff",
    ability: Ability.Dash,
    shape: FishShape.ReefShark,
    aspect: 0.44,
    startLen: 76,
    maxLen: 176,
    variant: "hero_goliath",
    unlockHint: "Stage 10 or 2 Bosses",
  },
];

interface LevelDef {
  name: string;
  hero: number;
  theme: number;
  jelly: number;
  mines: boolean;
  poison: boolean;
  boss: number;
  timed: number;
  story: string;
  displayNum?: number;
  intruderStage?: number;
  bossFeet?: number;
}

const LEVELS: LevelDef[] = [
  {
    name: "Sunlit Shallows I",
    hero: 0,
    theme: 0,
    jelly: 0,
    mines: false,
    poison: false,
    boss: 0,
    timed: 0,
    story:
      "CHAPTER 1 - SUNLIT SHALLOWS|A storm called the Great Churn has shattered the Coral Crown and scattered its glowing shards across the Maldivian atolls. Without its light, raiders roam the reef. Boris, the smallest fry of the Shallows, is done hiding. Eat, grow, and bring the Crown home!",
  },
  {
    name: "Sunlit Shallows II",
    hero: 0,
    theme: 0,
    jelly: 2,
    mines: false,
    poison: false,
    boss: 0,
    timed: 0,
    story: "",
  },
  {
    name: "Wreck Bay I",
    hero: 0,
    theme: 1,
    jelly: 0,
    mines: true,
    poison: false,
    boss: 0,
    timed: 0,
    story:
      "CHAPTER 2 - WRECK BAY|An old iron hull rests on the emerald shelf, and forgotten sea-mines still bob around its ribs. Boris hears a shard glimmering inside the wreck. Watch out for mines and toxic boxfish!",
  },
  {
    name: "Wreck Bay II",
    hero: 0,
    theme: 1,
    jelly: 1,
    mines: true,
    poison: true,
    boss: 0,
    timed: 0,
    story: "",
  },
  {
    name: "Pearl Rush",
    hero: 0,
    theme: 1,
    jelly: 0,
    mines: false,
    poison: false,
    boss: 0,
    timed: 40,
    story:
      "BONUS - PEARL RUSH|The reef oysters of Wreck Bay are grateful! Scoop up every pearl and starfish you can before the tide turns.",
  },
  {
    name: "Blue Hollow I",
    hero: 1,
    theme: 2,
    jelly: 2,
    mines: false,
    poison: true,
    boss: 0,
    timed: 0,
    story:
      "CHAPTER 3 - BLUE HOLLOW|The trail leads into a deep Maldivian thila channel, where Boris meets Layla, a regal queen angelfish who knows every current. Dart swiftly through coral corridors!",
  },
  {
    name: "Blue Hollow II",
    hero: 1,
    theme: 2,
    jelly: 2,
    mines: true,
    poison: true,
    boss: 0,
    timed: 0,
    story: "",
  },
  {
    name: "Rustfang's Lair",
    hero: 1,
    theme: 2,
    jelly: 0,
    mines: false,
    poison: false,
    boss: 1,
    timed: 0,
    story:
      "BOSS - RUSTFANG|The scarred barracuda Rustfang hoards the second shard. When he lines up a charge — dodge! When he slams into the cavern wall he turns dizzy. That is your moment to CHOMP!",
  },
  {
    name: "Midnight Trench I",
    hero: 2,
    theme: 3,
    jelly: 3,
    mines: false,
    poison: false,
    boss: 0,
    timed: 0,
    story:
      "CHAPTER 4 - MIDNIGHT TRENCH|The final shard sank into the abyssal drop-off. Peter, a swift pompano with razor instincts, joins the quest. Down here your own glow is your guide — watch for shining eyes.",
  },
  {
    name: "Midnight Trench II",
    hero: 2,
    theme: 3,
    jelly: 2,
    mines: true,
    poison: true,
    boss: 0,
    timed: 0,
    story: "",
  },
  {
    name: "Gorgemaw's Abyss",
    hero: 2,
    theme: 3,
    jelly: 0,
    mines: true,
    poison: false,
    boss: 2,
    timed: 0,
    story:
      "FINAL BOSS - GORGEMAW|The ancient anglerfish Gorgemaw swallowed the final shard and uses its blaze as a lure. Bait its charge into the trench wall, stun it with Shock, and detonate old mines near it!",
  },
  // INTRUDER CLIMAX: 5 Boss Stages (Levels 45 to 60) played in reverse protagonist order!
  {
    name: "The Alien Arrival",
    hero: 4, // Goliath (Great White Shark)
    theme: 3,
    jelly: 1,
    mines: true,
    poison: false,
    boss: 0,
    timed: 0,
    displayNum: 45,
    intruderStage: 1,
    bossFeet: 12.0,
    story:
      "STAGE 45 - THE ALIEN ARRIVAL|An extraterrestrial leviathan has emerged from the darkest abyss, casting a chilling shadow over the ocean and driving marine life into a panic! Goliath leads the defense. Rule 1: Swim behind The Intruder and bite its glowing lure (esca) to provoke a charge. Rule 2: Swim across a sea mine so the charging beast crashes directly into it, shaking free Shrink Shrooms!",
  },
  {
    name: "Vortex of the Deep",
    hero: 3, // Harry (Humphead Wrasse)
    theme: 3,
    jelly: 1,
    mines: true,
    poison: false,
    boss: 0,
    timed: 0,
    displayNum: 48,
    intruderStage: 2,
    bossFeet: 9.0,
    story:
      "STAGE 48 - VORTEX OF THE DEEP|Harry steps up as The Intruder unleashes a horrifying vacuum suction! Rule 3: Avoid the Inhale—when the Intruder opens its vortex jaws, use your Dash ability to resist the suction and swim away! Bait the lure, lead it into mines, and eat the glowing Shrink Shrooms!",
  },
  {
    name: "Abyssal Pursuit",
    hero: 2, // Peter (Pompano)
    theme: 3,
    jelly: 2,
    mines: true,
    poison: false,
    boss: 0,
    timed: 0,
    displayNum: 52,
    intruderStage: 3,
    bossFeet: 6.0,
    story:
      "STAGE 52 - ABYSSAL PURSUIT|Peter's supersonic swimming speed is tested against the enraged alien. The ocean grows even darker as panicked schools scatter. Evade the vacuum vortex, bait the antenna lure, guide the charge into spiked mines, and gobble the spores to shrink it down to 3.5 feet!",
  },
  {
    name: "Royal Reckoning",
    hero: 1, // Layla (Queen Angelfish)
    theme: 3,
    jelly: 2,
    mines: true,
    poison: false,
    boss: 0,
    timed: 0,
    displayNum: 56,
    intruderStage: 4,
    bossFeet: 3.5,
    story:
      "STAGE 56 - ROYAL RECKONING|Layla weaves between floating naval mines in the abyssal gloom. The wounded Intruder is frantic and unpredictable. Dash clear of its vacuum pulls, provoke its antenna with a sharp bite, crash it into sea mines, and prepare the final shrinkage for Boris!",
  },
  {
    name: "Monsteriffic! (Final Battle)",
    hero: 0, // Boris (Butterfly Fish)
    theme: 3,
    jelly: 1,
    mines: true,
    poison: false,
    boss: 0,
    timed: 0,
    displayNum: 60,
    intruderStage: 5,
    bossFeet: 1.5,
    story:
      "60. MONSTERIFFIC!|In which the fate of the planet is decided... After a furious swim Boris discovers The Intruder in its lair! Bait the lure, crash it into the final mines, collect the last Shrink Shrooms until it shrinks to 0.0 FEET—and CHOMP it whole to save the sea!",
  },
];

const TA_LEVEL: LevelDef = {
  name: "Time Attack",
  hero: 0,
  theme: 0,
  jelly: 1,
  mines: true,
  poison: true,
  boss: 0,
  timed: 120,
  story: "",
};

const ENDLESS_LEVEL: LevelDef = {
  name: "Endless Reef",
  hero: 0,
  theme: 0,
  jelly: 2,
  mines: true,
  poison: true,
  boss: 0,
  timed: 0,
  story:
    "ENDLESS - MALDIVIAN DEPTHS|No finish line: eat, grow, and survive wave after wave across turquoise lagoons, sunken hulls, and midnight drop-offs. Reaching max size triggers a reef shed for bonus points and tougher waves!",
};

const VICTORY_STORY =
  "THE PLANET IS SAVED!|With a mighty CHOMP, Boris swallows the 0-foot Intruder whole! The alien threat dissolves into sparkling stardust, and radiant sunbeams penetrate the deepest abyssal trenches. Boris, Layla, Peter, Harry, and Goliath are celebrated across the seven seas as the legendary heroes of the ocean!";

enum Scene {
  Menu = "Menu",
  Chapters = "Chapters",
  Customize = "Customize",
  Story = "Story",
  Play = "Play",
  Paused = "Paused",
  ReefGuide = "ReefGuide",
  Stats = "Stats",
  Settings = "Settings",
  ConfirmReset = "ConfirmReset",
  LevelDone = "LevelDone",
  GameOver = "GameOver",
  Victory = "Victory",
}

interface PlayerState {
  x: number;
  y: number;
  vx: number;
  vy: number;
  dir: number;
  turnScale: number;
  tilt: number;
  tier: 1 | 2 | 3;
  growth: number;
  mouth: number;
  phase: number;
  invuln: number;
  speed: number;
  sick: number;
  stung: number;
  dash: number;
  magnet: number;
  dead: number;
  /** Jellyfish shock timer (drives the SHOCKED sprite state). */
  shock: number;
}

interface FishEntity {
  sp: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  dir: number;
  turnScale: number;
  speed: number;
  phase: number;
  mouth: number;
  stun: number;
  confused: number;
  age: number;
  alive: boolean;
  talk: string;
  talkT: number;
  intruder: boolean;
}

interface MermaidEntity {
  x: number;
  y: number;
  dir: number;
  phase: number;
  dropT: number;
  dropsLeft: number;
  /** end-of-level bonus mermaid: 0 swim in, 1 wave, 2 throw, 3 swim off */
  stage?: number;
  st?: number;
}

type PickupKind = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7;
interface PickupEntity {
  /** 0 pearl, 1 star, 2 speed, 3 life, 4 freeze, 5 x2, 6 x3, 7 points */
  kind: PickupKind;
  x: number;
  y: number;
  ph: number;
  alive: boolean;
  vx?: number;
  vy?: number;
}

interface JellyEntity {
  x: number;
  y: number;
  ph: number;
}

interface MineEntity {
  x: number;
  y: number;
  fuse: number;
  alive: boolean;
}

interface OysterEntity {
  x: number;
  t: number;
  pearl: boolean;
}

interface BossEntity {
  kind: 1 | 2;
  x: number;
  y: number;
  vx: number;
  vy: number;
  dir: number;
  turnScale: number;
  hp: number;
  maxhp: number;
  state: 0 | 1 | 2 | 3 | 4;
  t: number;
  tx: number;
  ty: number;
  flash: number;
  phase: number;
  mouth: number;
  confused: number;
}

interface IntruderBossEntity {
  stage: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  dir: number;
  tilt: number;
  phase: number;
  turnScale: number;
  mouth: number;
  feet: number;
  maxFeet: number;
  state: "prowl" | "charge" | "inhale" | "stunned" | "defeated";
  stateTimer: number;
  chargeTarget: { x: number; y: number };
  flash: number;
  escaHitT: number;
  hitsThisStage: number;
  inhaleCooldown: number;
}

interface ShrinkShroomEntity {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  alive: boolean;
  pulse: number;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  max: number;
  size: number;
  col: string;
  kind: 0 | 1 | 2 | 3;
}

interface FloatingText {
  x: number;
  y: number;
  s: string;
  life: number;
  col: string;
  size: number;
}

interface ShockRing {
  x: number;
  y: number;
  t: number;
  col: string;
}

const BODY_COLS: Array<[string, string]> = [
  ["#f26b29", "Orange Coral"],
  ["#22b8b2", "Reef Teal"],
  ["#e03c4b", "Crimson"],
  ["#4c66d9", "Royal Indigo"],
  ["#38d69a", "Seafoam Mint"],
  ["#344054", "Midnight Slate"],
];

const BELLY_COLS: Array<[string, string]> = [
  ["#ffe49e", "Cream"],
  ["#f5faff", "Pearl"],
  ["#b9ffe1", "Mint"],
  ["#ffe66e", "Gold"],
  ["#afe1ff", "Sky"],
  ["#ffbed7", "Rose"],
];

const FIN_COLS: Array<[string, string]> = [
  ["#f05528", "Sunset Red"],
  ["#1978b9", "Deep Blue"],
  ["#f03c8c", "Hot Pink"],
  ["#37d278", "Neon Green"],
  ["#8232af", "Royal Purple"],
  ["#fac328", "Gold"],
  ["#28e1eb", "Cyan"],
  ["#374150", "Charcoal"],
];

const PATTERN_NAMES = ["Default", "Clown Bands", "Tiger Bars", "Polka Dots", "Racing Stripe", "Solid"];
const CUSTOM_PATTERN_VARIANTS = [
  "",
  "custom_clown",
  "custom_tiger",
  "custom_dots",
  "custom_stripe",
  "custom_solid",
];

const STYLE_NAMES = ["Classic Fry", "Sleek Scout", "Spiky Fin", "Angel Fin"];
const STYLE_SHAPES: Array<[FishShape, number]> = [
  [FishShape.AnemoneOval, 0.54],
  [FishShape.TrevallyPredator, 0.44],
  [FishShape.PufferGlobe, 0.66],
  [FishShape.ButterflyDisc, 0.64],
];

const HAT_NAMES = ["None", "Coral Crown", "Cool Shades", "Pirate Bandana", "Glowing Halo", "Party Horn"];

const MAP_NODE_COORDS: Array<[number, number]> = [
  // Stages 1 to 11
  [0.08, 0.78],
  [0.18, 0.56],
  [0.29, 0.72],
  [0.4, 0.46],
  [0.32, 0.24],
  [0.52, 0.64],
  [0.62, 0.42],
  [0.69, 0.22],
  [0.78, 0.52],
  [0.85, 0.78],
  [0.92, 0.46],
  // Stages 45, 48, 52, 56, 60: The Intruder Abyssal Lair
  [0.86, 0.28], // Stage 45 (Goliath)
  [0.74, 0.16], // Stage 48 (Harry)
  [0.58, 0.13], // Stage 52 (Peter)
  [0.42, 0.12], // Stage 56 (Layla)
  [0.22, 0.10], // Stage 60 (Boris - Final Battle)
];

function playerLen(heroIdx: number, tier: number, growth = 0): number {
  const hd = HEROES[heroIdx] ?? HEROES[0];
  const g = Math.max(0, Math.min(GOAL, growth));
  const span = hd.maxLen - hd.startLen;
  const t1Base = hd.startLen;
  const t1Max = hd.startLen + span * 0.38;
  const t2Base = hd.startLen + span * 0.44;
  const t2Max = hd.startLen + span * 0.76;
  const t3Base = hd.startLen + span * 0.80;
  const t3Max = hd.maxLen;

  if (tier <= 1 && g < T2) {
    const f = Math.max(0, Math.min(1, g / T2));
    return t1Base + (t1Max - t1Base) * f;
  }
  if (tier === 2 && g < T3) {
    const f = Math.max(0, Math.min(1, (g - T2) / (T3 - T2)));
    return t2Base + (t2Max - t2Base) * f;
  }
  const f = Math.max(0, Math.min(1, (g - T3) / (GOAL - T3)));
  return Math.min(t3Max, t3Base + (t3Max - t3Base) * f);
}

function heroLook(heroIdx: number, tier: number, growth = 0): FishLook {
  const hd = HEROES[heroIdx] ?? HEROES[0];
  return {
    len: playerLen(heroIdx, tier, growth),
    aspect: hd.aspect,
    body: hd.body,
    belly: hd.belly,
    fin: hd.fin,
    accent: hd.accent,
    shape: hd.shape,
    variant: hd.variant,
    tier,
    hero: hd.variant,
  };
}

function bossLook(kind: number): FishLook {
  return getSpecies(kind === 1 ? 39 : 40).look;
}

function randRange(a: number, b: number): number {
  return a + Math.random() * (b - a);
}

function dist(ax: number, ay: number, bx: number, by: number): number {
  return Math.hypot(ax - bx, ay - by);
}

export class ChompGame {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private uiRoot: HTMLElement;
  private sound = new SoundEngine();

  private scene: Scene = Scene.Menu;
  private pauseFrom: Scene = Scene.Menu;
  private guideFilter: 0 | 1 | 2 | 3 | 4 = 0;

  private vw = 1280;
  private vh = 720;
  private uk = 1;
  private hudK = 1;
  private hudCompact = false;
  private hudH = 68;
  private safeL = 0;
  private safeR = 0;
  private safeT = 0;
  private safeB = 0;
  private t = 0;
  private lastTs = 0;
  private block = 0;

  private level = 0;
  private pending = 0;
  private timeAttack = false;
  private endlessMode = false;
  private endlessWave = 0;
  private taHero = 0;
  private hero = 0;
  private theme = 0;
  private taCycle = 0;

  private p: PlayerState;
  private fish: FishEntity[] = [];
  private pickups: PickupEntity[] = [];
  private jellies: JellyEntity[] = [];
  private mines: MineEntity[] = [];
  private oysters: OysterEntity[] = [];
  private boss: BossEntity | null = null;
  private intruderBoss: IntruderBossEntity | null = null;
  private shrinkShrooms: ShrinkShroomEntity[] = [];
  private parts: Particle[] = [];
  private texts: FloatingText[] = [];
  private bubbles: Array<{ x: number; y: number; r: number }> = [];
  private rings: ShockRing[] = [];

  private score = 0;
  private levelStart = 0;
  private lives = 3;
  private chomp = 0;
  private chompLvl = 0;
  private levelUpT = 0;
  private chompT = 0;
  private lastEat = 9;
  private ability = 0.35;
  private freeze = 0;
  private timer = 0;
  private spawnT = 0.5;
  private pickT = 5;
  private mineT = 6;
  private lt = 0;
  private shake = 0;
  private doneT = 0;

  private camY = 0;
  private wasAirborne = false;
  private pTalk: { text: string; t: number } = { text: "", t: 0 };
  private mermaid: MermaidEntity | null = null;
  private mermaidT = 22;
  private mermaidVisited = false;
  /** End-of-level bonus: 0 none, 1 fish clearing, 2 mermaid bonus, 3 finishing */
  private bonusPhase = 0;
  private bonusT = 0;
  private multT = 0;
  private intruderT = 28;
  private fishTalkCooldown = 0;

  private targetX = 640;
  private targetY = 360;
  private msg: { text: string; t: number; col: string } = { text: "", t: 0, col: "#ffffff" };
  private save: SaveData = createDefaultSave();
  private saveT = 0;

  private lastTapT = -1;
  private lastTapX = 0;
  private lastTapY = 0;
  private lastPtrClientX = -1;
  private lastPtrClientY = -1;
  private keys = new Set<string>();

  private touchMode = false;
  private joyId: number | null = null;
  private joyOrigin = { x: 0, y: 0 };
  private joyPos = { x: 0, y: 0 };

  private mapSel = 0;
  private mapView: "map" | "grid" = "map";
  private custTier: 1 | 2 | 3 = 2;
  private mapCanvas: HTMLCanvasElement | null = null;

  private previewCanvases: Array<{
    canvas: HTMLCanvasElement;
    look: FishLook;
    id: number;
    unlocked: boolean;
    hat?: number;
  }> = [];

  private pixelCanvas: HTMLCanvasElement;
  private pixelCtx: CanvasRenderingContext2D;

  constructor(canvas: HTMLCanvasElement, uiRoot: HTMLElement) {
    // QA hook (only with ?qa in the URL): lets automated tests reach end-of-level states
    if (typeof location !== "undefined" && location.search.includes("qa")) (window as unknown as { __chompQA?: unknown }).__chompQA = this;
    this.canvas = canvas;
    const context = canvas.getContext("2d");
    if (!context) throw new Error("2D canvas unavailable");
    this.ctx = context;

    this.pixelCanvas = document.createElement("canvas");
    const pctx = this.pixelCanvas.getContext("2d");
    if (!pctx) throw new Error("2D pixel canvas unavailable");
    this.pixelCtx = pctx;
    this.pixelCtx.imageSmoothingEnabled = false;
    this.ctx.imageSmoothingEnabled = false;

    this.uiRoot = uiRoot;
    this.save = loadSave();
    setVectorArt(!this.save.pixelArt);
    this.taHero = this.save.taHero;
    this.mapSel = continueLevel(this.save);

    this.p = {
      x: 640,
      y: 360,
      vx: 0,
      vy: 0,
      dir: 1,
      turnScale: 1,
      tilt: 0,
      tier: 1,
      growth: 0,
      mouth: 0,
      phase: 0,
      invuln: 0,
      speed: 0,
      sick: 0,
      stung: 0,
      dash: 0,
      magnet: 0,
      dead: 0,
      shock: 0,
    };

    for (let i = 0; i < 8; i++) {
      this.bubbles.push({
        x: randRange(0, 2200),
        y: randRange(0, 1400),
        r: randRange(1.5, 3.0),
      });
    }

    preloadAllSprites();
    this.bindInputs();
    this.resize();
    this.renderUi();
    this.lastTs = performance.now();
    requestAnimationFrame((ts) => this.loop(ts));
  }

  private resize(): void {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const sw = window.innerWidth;
    const sh = Math.max(1, window.innerHeight);
    this.canvas.width = Math.floor(sw * dpr);
    this.canvas.height = Math.floor(sh * dpr);
    const asp = sw / sh;
    // Uniform scale everywhere: landscape keeps a 720-unit tall world, portrait keeps a 640-unit wide
    // world and grows it vertically (no squash).
    if (asp >= 1) {
      this.vh = 720;
      this.vw = 720 * asp;
    } else {
      this.vw = 640;
      this.vh = 640 / asp;
    }
    // world units per CSS pixel -> fixed physical size for touch controls & HUD
    this.uk = this.vw / sw;
    const ins = this.readSafeInsets();
    this.safeL = ins.l * this.uk;
    this.safeR = ins.r * this.uk;
    this.safeT = ins.t * this.uk;
    this.safeB = ins.b * this.uk;
    this.hudK = this.uk * Math.max(0.72, Math.min(1, Math.min(sw, sh) / 560));
    this.hudCompact = (this.vw - this.safeL - this.safeR) / this.hudK < 900;
    this.hudH = this.safeT + (this.hudCompact ? 104 : 68) * this.hudK;

    const pixelScale = 2;
    this.pixelCanvas.width = Math.max(320, Math.floor(this.vw / pixelScale));
    this.pixelCanvas.height = Math.max(180, Math.floor(this.vh / pixelScale));
    this.pixelCtx.imageSmoothingEnabled = false;
    this.ctx.imageSmoothingEnabled = false;
  }

  private safeProbe: HTMLDivElement | null = null;
  private readSafeInsets(): { l: number; r: number; t: number; b: number } {
    if (!this.safeProbe) {
      const d = document.createElement("div");
      d.style.cssText =
        "position:fixed;inset:0;visibility:hidden;pointer-events:none;padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)";
      document.body.appendChild(d);
      this.safeProbe = d;
    }
    const cs = getComputedStyle(this.safeProbe);
    const n = (v: string) => parseFloat(v) || 0;
    return { l: n(cs.paddingLeft), r: n(cs.paddingRight), t: n(cs.paddingTop), b: n(cs.paddingBottom) };
  }

  private toWorld(clientX: number, clientY: number): { x: number; y: number } {
    const rect = this.canvas.getBoundingClientRect();
    const x = ((clientX - rect.left) / Math.max(1, rect.width)) * this.vw;
    const y = ((clientY - rect.top) / Math.max(1, rect.height)) * this.vh;
    return { x, y };
  }

  private bindInputs(): void {
    window.addEventListener("resize", () => this.resize());

    const clampTarget = (pt: { x: number; y: number }) => {
      this.targetX = Math.max(20, Math.min(this.vw - 20, pt.x));
      // When cursor pushes right near the top waterline, allow upward breach jump target!
      const rawWorldY = pt.y + this.camY;
      const topPush = pt.y <= this.hudH + 34 ? SURFACE_Y - 120 : rawWorldY;
      this.targetY = Math.max(SURFACE_Y - 135, Math.min(this.floorY() - 10, topPush));
    };

    const pointerDown = (e: PointerEvent) => {
      this.sound.unlock();
      this.sound.syncMusic(this.save.music, this.save.volume);
      if (e.pointerType === "touch") {
        this.touchMode = true;
      } else if (e.pointerType === "mouse") {
        this.touchMode = false;
        this.joyId = null;
      }
      if (this.scene !== Scene.Play || this.block > 0) return;

      const pt = this.toWorld(e.clientX, e.clientY);
      if (e.button === 2) {
        this.useAbility();
        return;
      }

      // Pause button top-right
      const pr = this.pauseRect();
      if (pt.x >= pr.x && pt.x <= pr.x + pr.w && pt.y >= pr.y && pt.y <= pr.y + pr.h) {
        this.sfx(SfxId.Click);
        this.flushSave();
        this.go(Scene.Paused);
        return;
      }

      // Visible On-Screen Joystick pad (works with both Mouse drag and Touch!)
      if (this.save.joystick && pt.y > this.hudH) {
        const rest = this.joyRestCenter();
        if (dist(pt.x, pt.y, rest.x, rest.y) <= 68 * this.uk * (this.save.joyScale ?? 1) && this.joyId === null) {
          this.joyId = e.pointerId;
          this.joyOrigin = { x: rest.x, y: rest.y };
          this.joyPos = { x: pt.x, y: pt.y };
          return;
        }
        if (this.touchControlsOn()) {
          const stickHalf = this.stickSideIsLeft() ? pt.x < this.vw * 0.5 : pt.x >= this.vw * 0.5;
          if (stickHalf && this.joyId === null) {
            this.joyId = e.pointerId;
            this.joyOrigin = { x: pt.x, y: pt.y };
            this.joyPos = { x: pt.x, y: pt.y };
          } else if (!stickHalf) {
            this.useAbility();
          }
          return;
        }
      }

      // Desktop / non-joystick ability button
      const abc = this.abCenter();
      if (dist(pt.x, pt.y, abc.x, abc.y) < 62 * this.uk) {
        this.useAbility();
        return;
      }

      if (pt.y > this.hudH) {
        const dtap = this.t - this.lastTapT;
        if (dtap > 0.05 && dtap < 0.34 && dist(pt.x, pt.y, this.lastTapX, this.lastTapY) < 90) {
          this.useAbility();
        }
        this.lastTapT = this.t;
        this.lastTapX = pt.x;
        this.lastTapY = pt.y;
      }
      clampTarget(pt);
    };

    this.canvas.addEventListener("pointerdown", pointerDown);

    window.addEventListener("pointermove", (e) => {
      if (this.scene !== Scene.Play) return;
      if (this.joyId === e.pointerId) {
        this.joyPos = this.toWorld(e.clientX, e.clientY);
        return;
      }
      if (this.touchControlsOn()) return;
      if (
        this.lastPtrClientX >= 0 &&
        Math.hypot(e.clientX - this.lastPtrClientX, e.clientY - this.lastPtrClientY) < 1.5
      ) {
        return;
      }
      this.lastPtrClientX = e.clientX;
      this.lastPtrClientY = e.clientY;
      const pt = this.toWorld(e.clientX, e.clientY);
      const abc = this.abCenter();
      if (dist(pt.x, pt.y, abc.x, abc.y) >= 62 * this.uk) {
        clampTarget(pt);
      }
    });

    const releaseStick = (e: PointerEvent) => {
      if (this.joyId === e.pointerId) {
        this.joyId = null;
      }
    };
    window.addEventListener("pointerup", releaseStick);
    window.addEventListener("pointercancel", releaseStick);

    window.addEventListener("blur", () => {
      this.keys.clear();
      this.joyId = null;
    });

    this.canvas.addEventListener("contextmenu", (e) => e.preventDefault());

    window.addEventListener("keydown", (e) => {
      this.keys.add(e.code);
      if (e.code === "KeyM") {
        this.save.sound = !this.save.sound;
        this.flushSave();
        if (this.scene === Scene.Settings) this.renderUi();
      }
      if (this.scene === Scene.Play) {
        if (e.code === "Escape" || e.code === "KeyP") {
          this.sfx(SfxId.Click);
          this.flushSave();
          this.go(Scene.Paused);
        } else if (e.code === "Space") {
          e.preventDefault();
          this.useAbility();
        }
      } else if (this.scene === Scene.Paused) {
        if (e.code === "Escape" || e.code === "KeyP") {
          this.sfx(SfxId.Click);
          this.go(Scene.Play);
        }
      } else if (this.scene === Scene.Story) {
        if (e.code === "Space" || e.code === "Enter") {
          e.preventDefault();
          this.advanceStory();
        }
      }
    });

    window.addEventListener("keyup", (e) => {
      this.keys.delete(e.code);
    });
  }

  private customLook(heroIdx: number, tier: number, growth = 0): FishLook {
    const lk = heroLook(heroIdx, tier, growth);
    if (!this.save.heroCustom) return lk;
    lk.body = BODY_COLS[this.save.heroBody % BODY_COLS.length][0];
    lk.belly = BELLY_COLS[this.save.heroBelly % BELLY_COLS.length][0];
    lk.fin = FIN_COLS[this.save.heroFin % FIN_COLS.length][0];
    lk.accent = lk.belly;
    const patIdx = this.save.heroPattern % PATTERN_NAMES.length;
    if (patIdx > 0) {
      lk.variant = CUSTOM_PATTERN_VARIANTS[patIdx];
    }
    const [shape, aspect] = STYLE_SHAPES[this.save.heroStyle % STYLE_SHAPES.length];
    lk.shape = shape;
    lk.aspect = aspect;
    return lk;
  }

  private customHat(): number {
    return this.save.heroCustom ? this.save.heroHat % HAT_NAMES.length : 0;
  }

  private touchControlsOn(): boolean {
    return this.save.joystick && this.touchMode;
  }

  private stickSideIsLeft(): boolean {
    return !this.save.leftHanded;
  }

  private stickVector(): { x: number; y: number } | null {
    if (this.joyId === null) return null;
    const dx = this.joyPos.x - this.joyOrigin.x;
    const dy = this.joyPos.y - this.joyOrigin.y;
    const d = Math.hypot(dx, dy);
    if (d < 8 * this.uk) return null;
    const mag = Math.min(1, d / (56 * this.uk * (this.save.joyScale ?? 1)));
    return { x: (dx / d) * mag, y: (dy / d) * mag };
  }

  private sfx(id: SfxId): void {
    this.sound.play(id, this.save.sound, this.save.volume);
  }

  private flushSave(): void {
    this.save.taHero = this.taHero;
    saveGame(this.save);
    this.saveT = 0;
  }

  private buzz(ms: number): void {
    if (this.save.vibrate) vibrate(ms);
  }

  private curLevel(): LevelDef {
    if (this.endlessMode) return ENDLESS_LEVEL;
    if (this.timeAttack) return TA_LEVEL;
    return LEVELS[this.level] ?? LEVELS[0];
  }

  private joyRestCenter(): { x: number; y: number } {
    const m = 84 * this.uk;
    const baseNavX = this.stickSideIsLeft() ? m + this.safeL : this.vw - m - this.safeR;
    const baseNavY = this.vh - m - this.safeB;
    return {
      x: baseNavX + (this.save.joyPosX ?? 0) * this.uk,
      y: baseNavY + (this.save.joyPosY ?? 0) * this.uk,
    };
  }

  private abCenter(): { x: number; y: number } {
    const m = 84 * this.uk;
    const baseAbX = this.save.leftHanded ? m + this.safeL : this.vw - m - this.safeR;
    const baseAbY = this.vh - m - this.safeB;
    return {
      x: baseAbX + (this.save.abPosX ?? 0) * this.uk,
      y: baseAbY + (this.save.abPosY ?? 0) * this.uk,
    };
  }

  /** Pause button rectangle in world units (matches drawHud's HUD-space layout). */
  private pauseRect(): { x: number; y: number; w: number; h: number } {
    const hk = this.hudK;
    const hvw = (this.vw - this.safeL - this.safeR) / hk;
    return { x: this.safeL + (hvw - 68) * hk, y: this.safeT + 4 * hk, w: 64 * hk, h: 60 * hk };
  }

  private floorY(): number {
    return this.vh - 42;
  }

  private say(text: string, col: string): void {
    this.msg = { text, t: 1.8, col };
  }

  private ftext(x: number, y: number, s: string, col: string, size: number): void {
    this.texts.push({ x, y, s, life: 1.1, col, size });
  }

  private burst(x: number, y: number, n: number, col: string, spd: number, kind: 0 | 1 | 2 | 3): void {
    for (let i = 0; i < n; i++) {
      const a = randRange(0, Math.PI * 2);
      const v = randRange(0.3, 1) * spd;
      this.parts.push({
        x,
        y,
        vx: Math.cos(a) * v,
        vy: Math.sin(a) * v,
        life: randRange(0.4, 0.9),
        max: 0.9,
        size: randRange(2.5, 6.5),
        col,
        kind,
      });
    }
  }

  private go(s: Scene): void {
    this.scene = s;
    this.block = 0.22;
    if (s !== Scene.Play) {
      this.keys.clear();
      this.joyId = null;
    }
    this.renderUi();
  }

  private begin(idx: number): void {
    if (!this.timeAttack && LEVELS[idx]?.story) {
      this.pending = idx;
      this.go(Scene.Story);
    } else {
      this.startLevel(idx);
    }
  }

  private advanceStory(): void {
    this.sfx(SfxId.Click);
    const victory = this.pending >= LEVELS.length;
    if (victory) {
      this.flushSave();
      this.go(Scene.Victory);
    } else if (this.endlessMode && this.pending === 0) {
      this.startLevel(0);
    } else {
      this.startLevel(this.pending);
    }
  }

  private startLevel(idx: number): void {
    if (!this.timeAttack) this.level = idx;
    const l = this.curLevel();
    this.hero = this.timeAttack || this.endlessMode ? this.taHero : l.hero;
    this.theme = l.theme;
    this.fish = [];
    this.pickups = [];
    this.jellies = [];
    this.mines = [];
    this.oysters = [];
    this.parts = [];
    this.texts = [];
    this.rings = [];

    const hasBoss = l.boss > 0;
    this.camY = 0;
    this.wasAirborne = false;
    this.pTalk = { text: "", t: 0 };
    this.mermaid = null;
    this.mermaidT = 1.2;
    this.mermaidVisited = false;
    this.bonusPhase = 0;
    this.bonusT = 0;
    this.multT = 0;
    this.intruderT = randRange(24, 34);
    this.fishTalkCooldown = 1.5;
    this.p = {
      x: this.vw / 2,
      y: this.vh / 2,
      vx: 0,
      vy: 0,
      dir: 1,
      turnScale: 1,
      tilt: 0,
      tier: hasBoss ? 3 : 1,
      growth: hasBoss ? GOAL : 0,
      mouth: 0,
      phase: 0,
      invuln: 2,
      speed: 0,
      sick: 0,
      stung: 0,
      dash: 0,
      magnet: 0,
      dead: 0,
      shock: 0,
    };
    this.targetX = this.p.x;
    this.targetY = this.p.y;

    for (let i = 0; i < l.jelly; i++) {
      this.jellies.push({
        x: randRange(150, this.vw - 150),
        y: randRange(this.hudH + 100, this.vh - 120),
        ph: randRange(0, 6),
      });
    }

    if (!hasBoss) {
      const n = l.timed > 0 && !this.timeAttack ? 2 : 1;
      for (let i = 0; i < n; i++) {
        this.oysters.push({
          x: (this.vw * (i + 0.5)) / n + randRange(-60, 60),
          t: randRange(0, 7),
          pearl: true,
        });
      }
    }

    this.boss = hasBoss
      ? {
          kind: l.boss as 1 | 2,
          x: this.vw - 220,
          y: this.vh * 0.55,
          vx: 0,
          vy: 0,
          dir: -1,
          turnScale: -1,
          hp: l.boss === 1 ? 6 : 9,
          maxhp: l.boss === 1 ? 6 : 9,
          state: 0,
          t: 3,
          tx: 0,
          ty: 0,
          flash: 0,
          phase: 0,
          mouth: 0,
          confused: 0,
        }
      : null;

    const hasIntruder = (l.intruderStage ?? 0) > 0;
    const startFeet = l.bossFeet ?? 12.0;
    this.intruderBoss = hasIntruder
      ? {
          stage: l.intruderStage!,
          x: this.vw - 260,
          y: this.vh * 0.5,
          vx: 0,
          vy: 0,
          dir: -1,
          tilt: 0,
          phase: 0,
          turnScale: -1,
          mouth: 0,
          feet: startFeet,
          maxFeet: startFeet,
          state: "prowl",
          stateTimer: 2.8,
          chargeTarget: { x: this.vw / 2, y: this.vh / 2 },
          flash: 0,
          escaHitT: 0,
          hitsThisStage: 0,
          inhaleCooldown: randRange(8, 13),
        }
      : null;
    this.shrinkShrooms = [];

    if (hasIntruder) {
      this.p.tier = 3;
      this.p.growth = GOAL;
      // Pre-seed sea mines for immediate tactical baiting
      this.mines.push({ x: this.vw * 0.32, y: this.vh * 0.45, fuse: 0, alive: true });
      this.mines.push({ x: this.vw * 0.68, y: this.vh * 0.62, fuse: 0, alive: true });
    }

    this.chomp = 0;
    this.chompLvl = 0;
    this.lastEat = 9;
    this.ability = 0.35;
    this.freeze = 0;
    this.timer = l.timed;
    this.spawnT = 0.5;
    this.pickT = randRange(11, 16);
    this.mineT = randRange(4, 7);
    this.lt = 0;
    this.doneT = 0;
    this.taCycle = 0;
    if (this.endlessMode) this.endlessWave = 0;
    this.levelStart = this.score;

    for (let i = 0; i < 7; i++) this.spawnFish(true);
    this.say(l.name.toUpperCase(), "#fff0b4");
    this.go(Scene.Play);
  }

  private randomBonusKind(): PickupKind {
    const r = Math.random();
    return (r < 0.26 ? 0 : r < 0.44 ? 1 : r < 0.58 ? 7 : r < 0.68 ? 2 : r < 0.76 ? 4 : r < 0.87 ? 5 : r < 0.94 ? 6 : 3) as PickupKind;
  }

  /** Round cleared: remaining fish swim away, then the mermaid arrives with a shower of bonus bubbles. */
  private startBonusPhase(): void {
    this.bonusPhase = 1;
    this.bonusT = 0;
    this.mermaid = null;
    this.say("LEVEL CLEAR!", "#ffe678");
    this.sfx(SfxId.Chomp);
  }

  private updateBonusPhase(dt: number): void {
    const vw = this.vw;
    this.bonusT += dt;
    this.p.invuln = Math.max(this.p.invuln, 0.3);
    if (this.bonusPhase === 1) {
      // every fish turns tail and leaves the screen
      for (const f of this.fish) {
        const out = f.x < vw / 2 ? -1 : 1;
        f.dir = out;
        f.vx = out * Math.max(260, Math.abs(f.vx));
        f.x += out * 300 * dt;
        f.confused = Math.max(f.confused, 0.5);
        if (f.x < -260 || f.x > vw + 260) f.alive = false;
      }
      this.fish = this.fish.filter((f) => f.alive);
      if (this.fish.length === 0 || this.bonusT > 3.2) {
        for (const f of this.fish) this.burst(f.x, f.y, 6, "#dff6ff", 120, 0);
        this.fish = [];
        this.bonusPhase = 2;
        this.bonusT = 0;
        const left = this.p.x > vw / 2;
        this.mermaid = {
          x: left ? -120 : vw + 120,
          y: Math.max(this.hudH + 110, this.vh * 0.36),
          dir: left ? 1 : -1,
          phase: 0,
          dropT: 0,
          dropsLeft: 16,
          stage: 0,
          st: 0,
        };
        this.say("MERMAID BONUS!", "#8cfff0");
        this.sfx(SfxId.Powerup);
      }
      return;
    }
    const m = this.mermaid;
    if (this.bonusPhase === 2 && m) {
      m.phase += dt * 4.8;
      m.st = (m.st ?? 0) + dt;
      m.y += Math.sin(m.phase * 0.9) * 18 * dt;
      const tx = vw * (m.dir > 0 ? 0.42 : 0.58);
      if (m.stage === 0) {
        m.x += m.dir * 260 * dt;
        if ((m.dir > 0 && m.x >= tx) || (m.dir < 0 && m.x <= tx)) {
          m.stage = 1;
          m.st = 0;
        }
      } else if (m.stage === 1) {
        if ((m.st ?? 0) > 0.9) {
          m.stage = 2;
          m.st = 0;
        }
      } else if (m.stage === 2) {
        m.dropT -= dt;
        if (m.dropT <= 0 && m.dropsLeft > 0) {
          m.dropT = 0.2;
          m.dropsLeft -= 1;
          const a = randRange(-Math.PI, Math.PI);
          const sp = randRange(220, 460);
          this.pickups.push({
            kind: this.randomBonusKind(),
            x: m.x + m.dir * 30,
            y: m.y - 10,
            ph: randRange(0, 6),
            alive: true,
            vx: Math.cos(a) * sp,
            vy: Math.sin(a) * sp * 0.75,
          });
          this.burst(m.x + m.dir * 30, m.y - 10, 3, "#b4fff0", 90, 2);
          if (m.dropsLeft % 4 === 0) this.sfx(SfxId.Eat);
        }
        if (m.dropsLeft <= 0 && (m.st ?? 0) > 5.5) {
          m.stage = 3;
          m.st = 0;
        }
      } else {
        m.x += m.dir * 300 * dt;
        if (m.x < -160 || m.x > vw + 160) {
          this.mermaid = null;
          this.bonusPhase = 3;
          this.doneT = 0.8;
        }
      }
    }
  }

  private spawnFish(initial: boolean): void {
    const l = this.curLevel();
    const pt = this.p.tier;
    const r = Math.random();
    const bonus = l.timed > 0 && !this.timeAttack && !this.endlessMode;
    const late = this.timeAttack
      ? Math.min(0.08, this.lt / 120)
      : this.endlessMode
        ? Math.min(0.22, this.lt / 90) + this.endlessWave * 0.04
        : 0;

    let tier: 1 | 2 | 3 | 4;
    if (l.boss > 0 || bonus) {
      tier = r < 0.7 ? 1 : 2;
    } else if (pt === 1) {
      // mostly bite-size prey; a few bigger fish, very few predators
      tier = r < 0.8 - late ? 1 : r < 0.93 - late * 0.3 ? 2 : r < 0.985 - late * 0.2 ? 3 : 4;
    } else if (pt === 2) {
      tier = r < 0.42 ? 1 : r < 0.86 - late ? 2 : r < 0.97 - late * 0.3 ? 3 : 4;
    } else {
      tier = r < 0.3 ? 1 : r < 0.62 ? 2 : r < 0.92 - late ? 3 : 4;
    }
    // cap the number of live predators (bigger than the player) so the reef never feels crowded by big fish
    if (tier > pt && !initial) {
      let threats = 0;
      for (const f of this.fish) if (f.alive && getSpecies(f.sp).tier > pt && !getSpecies(f.sp).ambient) threats++;
      const cap = this.endlessMode ? 3 + Math.floor(this.endlessWave / 3) : 2;
      if (threats >= cap) tier = (Math.random() < 0.6 ? 1 : Math.min(pt, 2)) as 1 | 2 | 3 | 4;
    }

    const spi = pickSpeciesRandom(tier, l.poison || this.endlessMode, !this.endlessMode);
    const s = getSpecies(spi);
    const left = Math.random() < 0.5;
    const dir = left ? 1 : -1;
    const danger = s.tier > pt && !s.ambient;
    if (initial && danger) return;

    const margin = danger && !initial ? 260 + s.look.len : s.look.len;
    const x = initial && !danger ? randRange(60, this.vw - 60) : left ? -margin : this.vw + margin;
    const y = randRange(this.hudH + 55, this.vh - 75);
    const speed = s.speed * randRange(0.82, 1.22);

    this.fish.push({
      sp: spi,
      x,
      y,
      vx: dir * speed,
      vy: 0,
      dir,
      turnScale: dir,
      speed,
      phase: randRange(0, 6),
      mouth: 0,
      stun: 0,
      confused: 0,
      age: 0,
      alive: true,
      talk: "",
      talkT: 0,
      intruder: false,
    });
  }

  private killPlayer(): void {
    if (this.p.dead > 0 || this.p.invuln > 0) return;
    this.lives -= 1;
    this.p.dead = 1.6;
    this.burst(this.p.x, this.p.y, 26, "#ffffff", 220, 0);
    this.burst(this.p.x, this.p.y, 16, HEROES[this.hero].body, 170, 1);
    this.sfx(SfxId.Die);
    this.shake = 0.4;
    this.chomp = 0;
    this.chompLvl = 0;
    this.buzz(40);
  }

  private onEat(spi: number, x: number, y: number): void {
    const s = getSpecies(spi);
    this.p.mouth = 1;
    this.chompT = 0.75;
    this.p.vx += this.p.dir * 55;
    if (s.tier >= 2) this.burst(x, y, 2, "rgba(230,246,250,0.55)", 70, 0);
    this.burst(x, y, 3, s.look.accent, 110, 1);
    if (s.poison) {
      this.p.sick = 4;
      this.p.growth = Math.max(0, this.p.growth - 2);
      this.chomp = 0;
      this.chompLvl = 0;
      this.ftext(x, y, "YUCK! Toxic", "#aaff50", 26);
      this.sfx(SfxId.Zap);
      return;
    }

    this.lastEat = 0;
    this.chomp += 1;
    if (this.chomp >= 5) {
      this.chomp = 0;
      if (this.chompLvl < 2) {
        this.chompLvl += 1;
        this.say(this.chompLvl === 1 ? "CHOMP FRENZY x2!" : "MEGA CHOMP x3!", "#ffd23c");
      } else {
        this.score += 500;
        this.ftext(x, y - 28, "+500 STREAK", "#ffd23c", 28);
      }
      this.sfx(SfxId.Chomp);
    }

    const mult = 1 + this.chompLvl;
    const pts = [0, 10, 25, 50, 100][s.tier] * mult;
    this.score += pts;
    this.ftext(x, y, `+${pts}`, mult > 1 ? "#ffd23c" : "#ffffff", 24 + s.tier * 3);

    if (!this.save.discoveredIds.includes(spi)) {
      this.save.discoveredIds.push(spi);
    }
    this.save.speciesEaten[spi] = (this.save.speciesEaten[spi] ?? 0) + 1;
    this.save.fishEaten += 1;
    const prevHeroes = this.save.heroes;
    unlockHeroesForProgress(this.save);
    if (this.save.heroes !== prevHeroes) {
      this.say("NEW HERO UNLOCKED!", "#ffe678");
    }
    this.ability = Math.min(1, this.ability + 0.125);
    this.sfx(s.tier >= 2 ? SfxId.BigEat : SfxId.Eat);
    if (this.chompLvl > 0 && this.pTalk.t <= 0 && Math.random() < 0.14) {
      const lines = ["Yummy!", "Gulp!", "Tasty!", "Frenzy!", "Delicious!"];
      this.pTalk = { text: lines[Math.floor(Math.random() * lines.length)], t: 1.0 };
    } else if (s.tier >= 3 && this.pTalk.t <= 0 && Math.random() < 0.25) {
      this.pTalk = { text: "Big bite!", t: 1.0 };
    }
    this.addGrowth(s.tier);
  }

  private addGrowth(g: number): void {
    const l = this.curLevel();
    if (l.boss > 0 || (l.timed > 0 && !this.timeAttack && !this.endlessMode)) return;

    this.p.growth += g;
    const nt: 1 | 2 | 3 = this.p.growth >= T3 ? 3 : this.p.growth >= T2 ? 2 : 1;
    if (nt > this.p.tier) {
      this.p.tier = nt;
      this.say("YOU GREW!", "#8cffaa");
      this.levelUpT = 1.2;
      this.sfx(SfxId.Powerup);
      this.p.invuln = Math.max(this.p.invuln, 1);
      this.burst(this.p.x, this.p.y, 16, "#ffffc8", 180, 2);
    }

    if (this.p.growth >= GOAL) {
      if (this.endlessMode) {
        this.endlessWave += 1;
        const bonus = 1500 * (1 + Math.floor(this.endlessWave / 2));
        this.score += bonus;
        this.say(`WAVE ${this.endlessWave} — +${bonus}pts`, "#ffd23c");
        this.p.growth = 0;
        this.p.tier = 1;
        this.mermaidVisited = false;
        this.theme = this.endlessWave % 4;
        this.sfx(SfxId.Chomp);
        this.spawnT = 0.15;
        for (const f of this.fish) {
          const s = getSpecies(f.sp);
          if (s.tier > 1 && !s.ambient) f.confused = 5;
        }
      } else if (this.timeAttack) {
        this.score += 2000;
        this.taCycle += 1;
        this.say("MAX SIZE! +2000 - NEW REGION", "#ffd23c");
        this.p.growth = 0;
        this.p.tier = 1;
        this.mermaidVisited = false;
        this.theme = this.taCycle % 4;
        this.sfx(SfxId.Chomp);
        for (const f of this.fish) {
          if (getSpecies(f.sp).tier > 1) f.confused = 6;
        }
      } else if (this.doneT <= 0 && this.bonusPhase === 0) {
        this.startBonusPhase();
      }
    }
  }

  private useAbility(): void {
    if (this.ability < 1 || this.p.dead > 0) return;
    this.ability = 0;
    const ab = HEROES[this.hero].ability;

    if (ab === Ability.Dash) {
      this.p.dash = 0.7;
      this.p.invuln = Math.max(this.p.invuln, 0.75);
      const dx = this.targetX - this.p.x;
      const dy = this.targetY - this.p.y;
      const dlen = Math.hypot(dx, dy);
      const lx = dlen > 12 ? dx / dlen : this.p.dir;
      const ly = dlen > 12 ? dy / dlen : 0;
      this.p.vx += lx * 420;
      this.p.vy += ly * 420;
      if (Math.abs(lx) > 0.1) this.p.dir = Math.sign(lx);
      this.burst(this.p.x, this.p.y, 16, "#ffe696", 240, 2);
      this.burst(this.p.x, this.p.y, 5, "rgba(230,248,255,0.7)", 130, 0);
      this.pTalk = { text: "Zoom!", t: 1.05 };
    } else if (ab === Ability.Ink) {
      for (const f of this.fish) {
        if (dist(f.x, f.y, this.p.x, this.p.y) < 500) f.confused = 5;
      }
      if (this.boss) {
        this.boss.confused = 4;
        if (this.boss.state === 1 || this.boss.state === 2) {
          this.boss.state = 0;
          this.boss.t = 3;
        }
      }
      for (let i = 0; i < 38; i++) {
        const a = randRange(0, Math.PI * 2);
        const v = randRange(20, 165);
        this.parts.push({
          x: this.p.x,
          y: this.p.y,
          vx: Math.cos(a) * v,
          vy: Math.sin(a) * v,
          life: randRange(1.2, 2.2),
          max: 2.2,
          size: randRange(14, 34),
          col: "#28143c",
          kind: 3,
        });
      }
      this.pTalk = { text: "Ink cloud!", t: 1.1 };
    } else if (ab === Ability.Shock) {
      for (const f of this.fish) {
        if (dist(f.x, f.y, this.p.x, this.p.y) < 320) f.stun = 3;
      }
      if (this.boss && dist(this.boss.x, this.boss.y, this.p.x, this.p.y) < 390 && this.boss.state !== 4) {
        this.boss.state = 3;
        this.boss.t = 2.4;
        this.boss.vx *= 0.2;
        this.boss.vy *= 0.2;
      }
      this.rings.push({ x: this.p.x, y: this.p.y, t: 0, col: "#8ce6ff" });
      this.shake = 0.2;
      this.pTalk = { text: "Zap!", t: 1.05 };
    } else if (ab === Ability.Magnet) {
      this.p.magnet = 5.0;
      this.rings.push({ x: this.p.x, y: this.p.y, t: 0, col: "#78e6ff" });
      this.burst(this.p.x, this.p.y, 14, "#9be8ff", 160, 2);
      this.pTalk = { text: "Magnet!", t: 1.1 };
    } else {
      // Ability.Frenzy (Nori)
      this.chompLvl = 2;
      this.lastEat = 0;
      this.freeze = Math.max(this.freeze, 4.0);
      this.p.speed = Math.max(this.p.speed, 4.0);
      this.rings.push({ x: this.p.x, y: this.p.y, t: 0, col: "#ffbe5a" });
      this.burst(this.p.x, this.p.y, 20, "#ffd750", 210, 2);
      this.pTalk = { text: "FRENZY!", t: 1.2 };
    }

    this.say(ab, "#a0e6ff");
    this.sfx(SfxId.Zap);
  }

  private explodeMine(i: number): void {
    const mn = this.mines[i];
    if (!mn || !mn.alive) return;
    mn.alive = false;
    this.burst(mn.x, mn.y, 40, "#ffb43c", 300, 1);
    this.burst(mn.x, mn.y, 20, "#ffffff", 200, 0);
    this.rings.push({ x: mn.x, y: mn.y, t: 0, col: "#ffa03c" });
    this.sfx(SfxId.Boom);
    this.shake = 0.5;

    for (const f of this.fish) {
      if (dist(f.x, f.y, mn.x, mn.y) < 140) f.alive = false;
    }
    if (this.p.dead <= 0 && dist(this.p.x, this.p.y, mn.x, mn.y) < 120) {
      this.killPlayer();
    }
    if (this.boss && this.boss.state !== 4 && dist(this.boss.x, this.boss.y, mn.x, mn.y) < 205) {
      this.damageBoss(true);
    }
  }

  private damageBoss(fromMine: boolean): void {
    if (!this.boss) return;
    const b = this.boss;
    const mult = 1 + this.chompLvl;
    b.hp -= 1;
    b.flash = 0.35;
    if (b.hp <= 0) {
      b.state = 4;
      b.t = 2.6;
    } else {
      b.state = 3;
      b.t = fromMine ? 2.2 : 0.65;
      if (!fromMine) {
        const dx = b.x - this.p.x;
        const dy = b.y - this.p.y;
        const len = Math.hypot(dx, dy) || 1;
        b.vx = (dx / len) * 320;
        b.vy = (dy / len) * 320;
      }
    }
    this.score += 500 * mult;
    this.ftext(b.x, b.y - 60, `+${500 * mult}`, "#ff785a", 34);
    this.burst(b.x, b.y, 24, "#ff785a", 240, 1);
    this.sfx(SfxId.Hit);
    this.shake = 0.3;

    if (b.hp <= 0) {
      this.save.bossesBeaten += 1;
      this.say("BOSS DEFEATED!", "#ffe678");
      this.sfx(SfxId.Chomp);
      this.flushSave();
    }
  }

  private recordStoryClear(): void {
    if (this.timeAttack || this.endlessMode) {
      this.flushSave();
      return;
    }
    const levelScore = Math.max(0, this.score - this.levelStart);
    const stars = starsFor(levelScore, this.lives);
    recordLevelClear(this.save, this.level, levelScore, stars);
    this.flushSave();
  }

  private updatePlay(dt: number): void {
    const l = this.curLevel();
    this.lt += dt;
    this.save.playTime += dt;
    this.saveT += dt;
    if (this.saveT >= 12) this.flushSave();

    // Virtual joystick or keyboard steering (allows pushing up past surface to breach/jump!)
    const sv = this.stickVector();
    if (sv) {
      this.targetX = Math.max(24, Math.min(this.vw - 24, this.p.x + sv.x * 235));
      this.targetY = Math.max(SURFACE_Y - 135, Math.min(this.floorY() - 12, this.p.y + sv.y * 235));
    } else {
      let kx = 0;
      let ky = 0;
      if (this.keys.has("ArrowLeft") || this.keys.has("KeyA")) kx -= 1;
      if (this.keys.has("ArrowRight") || this.keys.has("KeyD")) kx += 1;
      if (this.keys.has("ArrowUp") || this.keys.has("KeyW")) ky -= 1;
      if (this.keys.has("ArrowDown") || this.keys.has("KeyS")) ky += 1;
      if (kx !== 0 || ky !== 0) {
        this.targetX = Math.max(24, Math.min(this.vw - 24, this.p.x + kx * 220));
        this.targetY = Math.max(SURFACE_Y - 135, Math.min(this.floorY() - 12, this.p.y + ky * 220));
      }
    }

    const vw = this.vw;
    const vh = this.vh;
    const fy = this.floorY();

    this.freeze -= dt;
    this.shake = Math.max(0, this.shake - dt);
    this.lastEat += dt;
    this.multT = Math.max(0, this.multT - dt);
    if (this.lastEat > 2.6 && this.multT <= 0 && (this.chomp > 0 || this.chompLvl > 0)) {
      this.chomp = 0;
      this.chompLvl = 0;
    }

    if (this.doneT > 0) {
      this.doneT -= dt;
      if (this.doneT <= 0) {
        this.sfx(SfxId.Powerup);
        this.recordStoryClear();
        this.go(Scene.LevelDone);
        return;
      }
    }

    if (l.timed > 0) {
      this.timer -= dt;
      if (this.timer <= 0 && this.bonusPhase === 0) {
        this.timer = 0;
        if (this.timeAttack) {
          pushBoard(this.save.taBoard, this.score, nowSecs());
          this.flushSave();
          this.go(Scene.GameOver);
        } else if (this.bonusPhase === 0) {
          this.startBonusPhase();
        }
        if (this.bonusPhase === 0) {
          this.sfx(SfxId.Chomp);
          return;
        }
      }
    }

    // Player physics + Surface Breach Jump
    const p = this.p;
    p.mouth = Math.max(0, p.mouth - dt * 3);
    p.invuln -= dt;
    p.speed -= dt;
    p.sick -= dt;
    p.stung -= dt;
    p.dash -= dt;
    p.shock = Math.max(0, p.shock - dt);
    this.levelUpT = Math.max(0, this.levelUpT - dt);
    this.chompT = Math.max(0, this.chompT - dt);
    p.magnet -= dt;

    if (p.dead > 0) {
      p.dead -= dt;
      this.camY += (0 - this.camY) * Math.min(1, dt * 5);
      if (p.dead <= 0) {
        if (this.lives <= 0) {
          if (this.timeAttack) pushBoard(this.save.taBoard, this.score, nowSecs());
          if (this.endlessMode) pushBoard(this.save.endlessBoard, this.score, nowSecs());
          this.flushSave();
          this.go(Scene.GameOver);
          return;
        }
        p.x = vw / 2;
        p.y = SURFACE_Y + 95;
        p.vx = 0;
        p.vy = 0;
        p.invuln = 3;
        this.wasAirborne = false;
        this.targetX = p.x;
        this.targetY = p.y;
      }
    } else {
      let maxs = 490;
      if (p.speed > 0) maxs *= 1.45;
      if (p.dash > 0) maxs *= 2.45;
      if (p.sick > 0) maxs *= 0.55;

      const prevSpd = Math.hypot(p.vx, p.vy);
      const airborne = p.y < SURFACE_Y;

      if (airborne) {
        // Ballistic sky jump arc with gravity
        const dx = this.targetX - p.x;
        p.vx += (Math.max(-280, Math.min(280, dx * 2.5)) - p.vx) * Math.min(1, dt * 3);
        p.vy += 820 * dt;
        p.x = Math.max(20, Math.min(vw - 20, p.x + p.vx * dt));
        p.y = Math.max(SURFACE_Y - 175, p.y + p.vy * dt);
      } else {
        const dx = this.targetX - p.x;
        const dy = this.targetY - p.y;
        const len = Math.hypot(dx, dy);

        if (p.stung > 0) {
          const drag = Math.exp(-3.2 * dt);
          p.vx *= drag;
          p.vy *= drag;
        } else {
          let dvx = len > 3 ? (dx / len) * Math.min(maxs, len * 9.0) : 0;
          let dvy = len > 3 ? (dy / len) * Math.min(maxs, len * 9.0) : 0;
          if (p.dash > 0 && Math.hypot(dvx, dvy) < maxs * 0.5) {
            dvx = p.dir * maxs;
            dvy = 0;
          }
          const k = len > 4 ? 1 - Math.exp(-15 * dt) : 1 - Math.exp(-9.5 * dt);
          p.vx += (dvx - p.vx) * k;
          p.vy += (dvy - p.vy) * k;
          if (Math.abs(dvx) > 22 && len > 10) p.dir = Math.sign(dvx);
        }

        const idleBob = len <= 12 && p.stung <= 0 ? Math.sin(this.t * 2.6) * 14 * dt : 0;
        p.x = Math.max(20, Math.min(vw - 20, p.x + p.vx * dt));
        p.y = Math.min(fy - 10, p.y + p.vy * dt + idleBob);

        // If swimming gently at surface without upward momentum, keep right below waterline;
        // if pushing upward briskly (vy < -170), breach into the sky!
        if (p.y < SURFACE_Y && p.vy >= -170) {
          p.y = SURFACE_Y;
          p.vy = Math.max(0, p.vy);
        }
      }

      const nowAirborne = p.y < SURFACE_Y;
      if (!this.wasAirborne && nowAirborne) {
        // Leaping out of the water!
        p.vy = Math.min(p.vy * 1.15, -390);
        this.burst(p.x, SURFACE_Y + 4, 10, "#e8fbff", 170, 0);
        this.burst(p.x, SURFACE_Y + 2, 6, "#ffffff", 140, 1);
        this.sfx(SfxId.BigEat);
        if (this.pTalk.t <= 0) this.pTalk = { text: "Splash!", t: 0.9 };
      } else if (this.wasAirborne && !nowAirborne) {
        // Splashing back into the water!
        this.burst(p.x, SURFACE_Y + 4, 10, "#e8fbff", 160, 0);
        this.sfx(SfxId.Eat);
      }
      this.wasAirborne = nowAirborne;

      // Vertical camera tracks smoothly upward ONLY when player approaches or leaps above surface
      const desiredCamY =
        p.y < SURFACE_Y + 105 ? Math.max(-185, Math.min(0, p.y - (SURFACE_Y + 105))) : 0;
      this.camY += (desiredCamY - this.camY) * Math.min(1, dt * 6.5);

      if (Math.abs(p.vx) > 28) p.dir = Math.sign(p.vx);
      p.turnScale += (p.dir - p.turnScale) * Math.min(1, dt * 16);

      const tt = Math.max(-0.68, Math.min(0.68, Math.atan(p.vy / (Math.abs(p.vx) + 125))));
      p.tilt += (tt - p.tilt) * Math.min(1, dt * 12);

      const spd = Math.hypot(p.vx, p.vy);
      const accel = Math.max(0, (spd - prevSpd) / Math.max(0.001, dt));
      p.phase += dt * (6 + spd * 0.032 + Math.min(400, accel) * 0.012);
      if (!nowAirborne && (p.dash > 0 || p.speed > 0) && Math.random() < dt * 4) {
        this.parts.push({
          x: p.x - p.dir * playerLen(this.hero, p.tier, p.growth) * 0.4,
          y: p.y + randRange(-6, 6),
          vx: -p.vx * 0.12 + randRange(-12, 12),
          vy: -20 + randRange(-8, 8),
          life: 0.32,
          max: 0.32,
          size: randRange(1.6, 2.8),
          col: "rgba(230, 245, 250, 0.5)",
          kind: 0,
        });
      }
    }

    // Spawning
    const bonus = l.timed > 0 && !this.timeAttack;
    this.spawnT -= dt;
    if (this.spawnT <= 0) {
      const diff = this.endlessMode ? Math.min(1.2, this.lt / 50) + this.endlessWave * 0.06 : 0;
      const base = l.boss > 0 ? 1.8 : bonus ? 2.0 : this.endlessMode ? 0.85 : 1.0;
      this.spawnT = randRange(0.45, 1.0) * base * Math.max(0.28, 1 - diff * 0.35);
      const cap = this.endlessMode ? 28 : 22;
      if (this.fish.length < cap && this.bonusPhase === 0) this.spawnFish(false);
    }

    this.pickT -= dt;
    if (this.pickT <= 0) {
      this.pickT = bonus ? randRange(0.95, 1.35) : randRange(14, 20);
      if (this.bonusPhase === 0 && (bonus || this.pickups.length < 2)) {
        const r = Math.random();
        // Normal stages only spawn rare utility buffs; stars & pearls come from the end-of-round Mermaid!
        const kind: PickupKind = bonus
          ? r < 0.65
            ? 0
            : 1
          : r < 0.45
            ? 2
            : r < 0.85
              ? 4
              : 3;
        this.pickups.push({
          kind,
          x: randRange(80, vw - 80),
          y: vh + 30,
          ph: randRange(0, 6),
          alive: true,
        });
      }
    }

    if (l.mines && (!this.timeAttack || this.lt > 30)) {
      this.mineT -= dt;
      if (this.mineT <= 0) {
        this.mineT = randRange(5, 9) * (l.boss > 0 ? 0.7 : 1);
        this.mines.push({ x: randRange(100, vw - 100), y: SURFACE_Y + 8, fuse: 5, alive: true });
      }
    }

    // End-of-level bonus (story levels): fish clear out, the mermaid swims in and showers bonus bubbles
    if (this.bonusPhase > 0) this.updateBonusPhase(dt);
    // Endless / Time Attack: the mermaid visits near each wave's end bringing bubbles
    else if (l.boss === 0 && (this.endlessMode || this.timeAttack)) {
      if (this.mermaid) {
        const m = this.mermaid;
        m.phase += dt * 4.8;
        m.x += m.dir * 165 * dt;
        m.y += Math.sin(m.phase * 1.1) * 32 * dt;
        m.dropT -= dt;
        if (m.dropT <= 0 && m.dropsLeft > 0) {
          m.dropT = 1.45;
          m.dropsLeft -= 1;
          const kind = this.randomBonusKind();
          this.pickups.push({
            kind,
            x: m.x - m.dir * 18,
            y: m.y + 8,
            ph: randRange(0, 6),
            alive: true,
          });
          this.parts.push({
            x: m.x - m.dir * 14,
            y: m.y,
            vx: randRange(-18, 18),
            vy: randRange(-18, 8),
            life: 0.5,
            max: 0.5,
            size: 3,
            col: "#b4fff0",
            kind: 2,
          });
        }
        if (m.x < -120 || m.x > vw + 120) this.mermaid = null;
      } else if (!this.mermaidVisited) {
        const nearEnd = bonus
          ? this.timer <= 22
          : this.timeAttack
            ? this.timer <= 35 || this.p.growth >= T3
            : this.p.growth >= T3;
        if (nearEnd) {
          this.mermaidT -= dt;
          if (this.mermaidT <= 0) {
            this.mermaidVisited = true;
            const left = Math.random() < 0.5;
            this.mermaid = {
              x: left ? -60 : vw + 60,
              y: randRange(this.hudH + 85, vh * 0.48),
              dir: left ? 1 : -1,
              phase: 0,
              dropT: 0.55,
              dropsLeft: 6,
            };
            this.say("MERMAID!", "#8cfff0");
            this.sfx(SfxId.Powerup);
          }
        }
      }
    }

    // The Intruder (rare glowing alien angler invader on Stage 3+ / Endless / Time Attack)
    if (l.boss === 0 && (this.level >= 2 || this.endlessMode || this.timeAttack)) {
      this.intruderT -= dt;
      if (this.intruderT <= 0) {
        this.intruderT = randRange(28, 40);
        const left = Math.random() < 0.5;
        const dir = left ? 1 : -1;
        this.fish.push({
          sp: 32,
          x: left ? -130 : vw + 130,
          y: randRange(this.hudH + 70, vh - 90),
          vx: dir * 175,
          vy: 0,
          dir,
          turnScale: dir,
          speed: 175,
          phase: 0,
          mouth: 0.4,
          stun: 0,
          confused: 0,
          age: 0,
          alive: true,
          talk: "INTRUDER!",
          talkT: 1.5,
          intruder: true,
        });
        this.say("INTRUDER ALERT!", "#6eff82");
        this.sfx(SfxId.BigEat);
      }
    }

    // Fish AI
    const palive = p.dead <= 0;
    const frozen = this.freeze > 0;
    const storyMode = !this.endlessMode && !this.timeAttack;
    const chaseRange = storyMode ? 210 : 320;
    const chaseSpeed = storyMode ? 1.06 : 1.28;
    const chaseMaxAge = storyMode ? 9 : 16;
    this.fishTalkCooldown = Math.max(0, this.fishTalkCooldown - dt);

    for (const f of this.fish) {
      const s = getSpecies(f.sp);
      f.phase += dt * (6 + Math.hypot(f.vx, f.vy) * 0.03);
      f.mouth = Math.max(0, f.mouth - dt * 3);
      f.age += dt;
      f.confused -= dt;
      if (f.talkT > 0) f.talkT -= dt;
      if (frozen || f.stun > 0) {
        f.stun -= dt;
        continue;
      }

      const danger = (f.intruder ? p.tier < 3 : s.tier > p.tier) && !s.ambient;
      const onscreen = f.x > 0 && f.x < vw;
      let vx = f.dir * f.speed;
      let vy = Math.sin(f.phase * 0.25) * 25;

      if (palive && onscreen && f.age < chaseMaxAge && f.confused <= 0) {
        const dx = p.x - f.x;
        const dy = p.y - f.y;
        const d = Math.hypot(dx, dy) || 1;
        const facingOrNear = Math.sign(dx) === f.dir || d < 120;
        if (danger && d < chaseRange && (!storyMode || facingOrNear)) {
          const weave = Math.cos(f.phase * 0.35) * 24;
          vx = (dx / d) * f.speed * chaseSpeed;
          vy = (dy / d) * f.speed * chaseSpeed + weave;
          if (d < 150) f.mouth = Math.max(f.mouth, 0.7);
          if (f.talkT <= 0 && this.fishTalkCooldown <= 0 && Math.random() < 0.0014) {
            const lines = ["Lunch!", "Chomp!", "Here fishy!"];
            f.talk = lines[Math.floor(Math.random() * lines.length)];
            f.talkT = 1.0;
            this.fishTalkCooldown = 4.5;
          }
        } else if (!danger && d < 150) {
          vx += (-dx / d) * f.speed * 1.15;
          vy += (-dy / d) * f.speed * 1.1;
          if (f.talkT <= 0 && this.fishTalkCooldown <= 0 && Math.random() < 0.001) {
            const lines = ["Yikes!", "Swim!", "Uh oh!"];
            f.talk = lines[Math.floor(Math.random() * lines.length)];
            f.talkT = 0.95;
            this.fishTalkCooldown = 4.5;
          }
        }
      }
      if (f.confused > 0) {
        vx = f.dir * f.speed * 0.5;
        vy = Math.sin(f.phase * 0.7) * 70;
      }
      if (palive && p.magnet > 0 && !f.intruder && s.tier <= p.tier && dist(f.x, f.y, p.x, p.y) < 330) {
        const dx = p.x - f.x;
        const dy = p.y - f.y;
        const d = Math.hypot(dx, dy) || 1;
        const pullSpd = Math.max(260, f.speed * 1.6);
        vx = (dx / d) * pullSpd;
        vy = (dy / d) * pullSpd;
      }

      const lerpK = 1 - Math.exp(-4.2 * dt);
      f.vx += (vx - f.vx) * lerpK;
      f.vy += (vy - f.vy) * lerpK;
      f.x += f.vx * dt;
      f.y = Math.max(SURFACE_Y + 22, Math.min(fy - 16, f.y + f.vy * dt));
      if (Math.abs(f.vx) > 10) f.dir = Math.sign(f.vx);
      f.turnScale += (f.dir - f.turnScale) * Math.min(1, dt * 13);
    }
    this.fish = this.fish.filter((f) => f.alive && f.x > -720 && f.x < vw + 720);

    // Collisions with fish (aspect-aware elliptical hitboxes + Intruder)
    if (palive) {
      const pl = playerLen(this.hero, p.tier, p.growth);
      const mouthX = p.x + p.dir * pl * 0.42;
      const mouthY = p.y;
      let killed = false;

      for (const f of this.fish) {
        const s = getSpecies(f.sp);
        const fl = f.intruder ? 92 : s.look.len;
        const canEat = f.intruder ? p.tier >= 3 : pl >= fl * 0.88;
        if (canEat) {
          const d = Math.hypot(mouthX - f.x, (mouthY - f.y) * 0.9);
          if (d < fl * 0.45 + pl * 0.34) p.mouth = Math.max(p.mouth, 0.65);
          if (d < fl * 0.4 + pl * 0.24) {
            f.alive = false;
            if (f.intruder) {
              this.score += 1000;
              this.ftext(f.x, f.y, "INTRUDER +1000!", "#6eff82", 32);
              this.burst(f.x, f.y, 18, "#64ff82", 210, 2);
              this.sfx(SfxId.Chomp);
              this.pTalk = { text: "Gotcha!", t: 1.2 };
            } else {
              this.onEat(f.sp, f.x, f.y);
            }
          }
        } else if (!s.ambient && p.invuln <= 0 && f.stun <= 0 && !frozen) {
          const fa = f.intruder ? 0.56 : s.look.aspect;
          const fmX = f.x + f.dir * fl * 0.4;
          const vScale = Math.max(0.55, Math.min(1.15, fa * 1.65));
          const threatDist = Math.hypot(fmX - p.x, (f.y - p.y) / vScale);
          if (threatDist < pl * 0.33 + fl * 0.11) {
            f.mouth = 1;
            killed = true;
          }
        }
      }
      if (killed) this.killPlayer();
    }

    // Jellies
    for (const j of this.jellies) {
      j.ph += dt;
      j.y -= dt * (18 + Math.sin(j.ph * 2) * 30);
      j.x += Math.sin(j.ph * 0.5) * dt * 20;
      if (j.y < SURFACE_Y - 20) {
        j.y = vh + 60;
        j.x = randRange(100, vw - 100);
      }
    }
    if (palive && p.invuln <= 0 && p.stung <= 0) {
      const pl = playerLen(this.hero, p.tier, p.growth);
      const hit = this.jellies.find((j) => dist(j.x, j.y, p.x, p.y) < 30 + pl * 0.3);
      if (hit) {
        const dx = p.x - hit.x;
        const dy = p.y - hit.y;
        const len = Math.hypot(dx, dy) || 1;
        p.stung = 1.3;
        p.shock = 1.0;
        p.vx = (dx / len) * 350;
        p.vy = (dy / len) * 350;
        p.invuln = 1.6;
        this.chomp = 0;
        this.ftext(p.x, p.y, "ZAP!", "#ff8cdc", 30);
        this.sfx(SfxId.Zap);
        this.burst(p.x, p.y, 10, "#ffa0e6", 150, 2);
      }
    }

    // Mines
    const boom: number[] = [];
    const plCur = playerLen(this.hero, p.tier, p.growth);
    for (let i = 0; i < this.mines.length; i++) {
      const mn = this.mines[i];
      if (mn.y < fy - 30) {
        mn.y += dt * 45;
      } else {
        mn.fuse -= dt;
        if (mn.fuse <= 0) {
          boom.push(i);
          continue;
        }
      }
      if (palive && dist(mn.x, mn.y, p.x, p.y) < 26 + plCur * 0.3) {
        boom.push(i);
        continue;
      }
      if (this.boss && this.boss.state === 2 && dist(mn.x, mn.y, this.boss.x, this.boss.y) < 120) {
        boom.push(i);
        continue;
      }
      if (this.fish.some((f) => getSpecies(f.sp).tier >= 3 && dist(f.x, f.y, mn.x, mn.y) < 40)) {
        boom.push(i);
      }
    }
    for (const i of boom) this.explodeMine(i);
    this.mines = this.mines.filter((m) => m.alive);

    // Oysters
    const pmX = p.x + p.dir * plCur * 0.42;
    for (const o of this.oysters) {
      const prev = o.t % 7;
      o.t += dt;
      if (o.t % 7 < prev) o.pearl = true;
      const open = o.t % 7 > 4.2;
      if (open && o.pearl && palive && dist(pmX, p.y, o.x, fy - 14) < 32 + plCur * 0.15) {
        o.pearl = false;
        const pts = 250 * (1 + this.chompLvl);
        this.score += pts;
        this.ftext(o.x, fy - 34, `PEARL +${pts}`, "#f0f0ff", 28);
        this.sfx(SfxId.Powerup);
        this.burst(o.x, fy - 14, 5, "#ffffff", 110, 2);
        this.addGrowth(1);
      }
    }

    // Pickups (with Magnet attraction!)
    for (const k of this.pickups) {
      k.ph += dt;
      if (k.vx !== undefined && k.vy !== undefined) {
        k.x += k.vx * dt;
        k.y += k.vy * dt;
        const dr = Math.exp(-2.2 * dt);
        k.vx *= dr;
        k.vy *= dr;
        k.x = Math.max(30, Math.min(vw - 30, k.x));
      }
      k.y -= dt * (this.bonusPhase > 0 ? 34 : 60);
      k.x += Math.sin(k.ph * 2) * dt * 30;
      if (palive && p.magnet > 0 && dist(k.x, k.y, p.x, p.y) < 350) {
        const dx = p.x - k.x;
        const dy = p.y - k.y;
        const d = Math.hypot(dx, dy) || 1;
        k.x += (dx / d) * 340 * dt;
        k.y += (dy / d) * 340 * dt;
      }
      if (k.y < SURFACE_Y - 12) k.alive = false;
      if (palive && k.alive && dist(k.x, k.y, p.x, p.y) < 26 + plCur * 0.35) {
        k.alive = false;
        this.burst(k.x, k.y, 4, "#dceeff", 100, 0);
        this.sfx(SfxId.Powerup);
        const mult = 1 + this.chompLvl;
        if (k.kind === 0) {
          this.score += 50 * mult;
          this.ftext(k.x, k.y, `+${50 * mult}`, "#ffffff", 24);
        } else if (k.kind === 1) {
          this.score += 100 * mult;
          this.ftext(k.x, k.y, `STAR +${100 * mult}`, "#ffc850", 26);
          this.addGrowth(2);
        } else if (k.kind === 2) {
          p.speed = 7;
          this.ftext(k.x, k.y, "SPEED UP!", "#78ffc8", 26);
        } else if (k.kind === 3) {
          this.lives += 1;
          this.ftext(k.x, k.y, "EXTRA LIFE!", "#ff78a0", 28);
        } else if (k.kind === 5 || k.kind === 6) {
          this.chompLvl = Math.max(this.chompLvl, k.kind === 5 ? 1 : 2);
          this.multT = 8;
          this.lastEat = 0;
          this.ftext(k.x, k.y, k.kind === 5 ? "SCORE x2!" : "SCORE x3!", "#ffd23c", 30);
        } else if (k.kind === 7) {
          this.score += 500 * mult;
          this.ftext(k.x, k.y, `+${500 * mult}`, "#ffe678", 30);
        } else {
          this.freeze = 5;
          this.ftext(k.x, k.y, "FREEZE!", "#a0dcff", 28);
        }
      }
    }
    this.pickups = this.pickups.filter((k) => k.alive);

    this.updateBoss(dt);
    this.updateIntruderBoss(dt);

    for (const pt of this.parts) {
      pt.life -= dt;
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      const drag = Math.max(0, 1 - dt * 2);
      pt.vx *= drag;
      pt.vy *= drag;
      if (pt.kind === 0) pt.vy -= dt * 32;
    }
    this.parts = this.parts.filter((pt) => pt.life > 0);
    for (const t of this.texts) {
      t.life -= dt;
      t.y -= dt * 50;
    }
    this.texts = this.texts.filter((t) => t.life > 0);
    for (const r of this.rings) r.t += dt;
    this.rings = this.rings.filter((r) => r.t < 0.6);
    this.msg.t -= dt;
    if (this.pTalk.t > 0) this.pTalk.t -= dt;
  }

  private updateBoss(dt: number): void {
    const b = this.boss;
    if (!b) return;
    const fy = this.floorY();
    const p = this.p;
    const palive = p.dead <= 0;
    const pl = playerLen(this.hero, p.tier, p.growth);
    const pmX = p.x + p.dir * pl * 0.42;
    const bl = bossLook(b.kind).len;
    const bh = bl * bossLook(b.kind).aspect;
    const missing = b.maxhp - b.hp;

    b.t -= dt;
    b.flash -= dt;
    b.confused -= dt;
    b.phase += dt * 5;
    b.mouth = Math.max(0, b.mouth - dt * 2);
    b.turnScale += (b.dir - b.turnScale) * Math.min(1, dt * 12);

    if (b.state === 0) {
      const dx = p.x - b.x;
      const dy = p.y - b.y;
      const len = Math.hypot(dx, dy) || 1;
      const dvx = b.confused > 0 || !palive ? b.dir * 80 : (dx / len) * (115 + 14 * missing);
      const dvy = b.confused > 0 || !palive ? Math.sin(b.phase * 0.3) * 50 : (dy / len) * (115 + 14 * missing);
      const k = Math.min(1, dt * 2);
      b.vx += (dvx - b.vx) * k;
      b.vy += (dvy - b.vy) * k;
      if (Math.abs(dx) > 40 && b.confused <= 0) b.dir = Math.sign(dx);
      if (b.t <= 0 && b.confused <= 0 && palive) {
        b.state = 1;
        b.t = 0.9 - missing * 0.04;
        b.tx = p.x;
        b.ty = p.y;
        b.mouth = 1;
      }
    } else if (b.state === 1) {
      const k = Math.max(0, 1 - dt * 6);
      b.vx *= k;
      b.vy *= k;
      b.dir = Math.sign(b.tx - b.x) || b.dir;
      if (b.t <= 0) {
        b.state = 2;
        const dx = b.tx - b.x;
        const dy = b.ty - b.y;
        const len = Math.hypot(dx, dy) || 1;
        const spd = 640 + 45 * missing;
        b.vx = (dx / len) * spd;
        b.vy = (dy / len) * spd;
        b.t = 2.2;
      }
    } else if (b.state === 2) {
      b.mouth = 1;
      if (b.t <= 0) {
        b.state = 0;
        b.t = 2;
      }
    } else if (b.state === 3) {
      const k = Math.max(0, 1 - dt * 3);
      b.vx *= k;
      b.vy *= k;
      if (b.t <= 0) {
        b.state = 0;
        b.t = randRange(1.8, 3.2) - missing * 0.1;
      }
    } else {
      b.vx = 0;
      b.vy = 40;
      if (b.t <= 0) {
        this.boss = null;
        this.recordStoryClear();
        this.go(Scene.LevelDone);
        this.sfx(SfxId.Powerup);
        return;
      }
    }

    b.x += b.vx * dt;
    b.y += b.vy * dt;
    const minx = bl * 0.35;
    const maxx = this.vw - bl * 0.35;
    const miny = this.hudH + bh * 0.5 + 60;
    const maxy = fy - 40;
    const hitWall = b.x < minx || b.x > maxx || b.y < miny || b.y > maxy;
    b.x = Math.max(minx, Math.min(maxx, b.x));
    b.y = Math.max(miny, Math.min(maxy, b.y));

    if (b.state === 2 && hitWall) {
      b.state = 3;
      b.t = 2.6;
      b.vx = -b.vx * 0.2;
      b.vy = -b.vy * 0.2;
      this.shake = 0.5;
      this.sfx(SfxId.Boom);
      this.ftext(b.x, b.y - 80, "DIZZY! BITE NOW!", "#fff078", 32);
      this.burst(b.x, b.y, 20, "#cccccc", 200, 0);
    }

    const bmouthX = b.x + b.dir * bl * 0.45;
    const bmouthY = b.y + bl * 0.03;
    if (palive && b.state < 3 && dist(bmouthX, bmouthY, p.x, p.y) < 40 + pl * 0.3) {
      b.mouth = 1;
      if (p.invuln <= 0) this.killPlayer();
    }
    if (
      palive &&
      b.state === 3 &&
      b.flash <= 0 &&
      Math.abs(pmX - b.x) < bl * 0.42 &&
      Math.abs(p.y - b.y) < bh * 0.45
    ) {
      p.mouth = 1;
      this.damageBoss(false);
    }
    for (const f of this.fish) {
      if (b.state < 3 && dist(f.x, f.y, bmouthX, bmouthY) < 40) {
        f.alive = false;
        b.mouth = 1;
      }
    }
  }

  private updateIntruderBoss(dt: number): void {
    const ib = this.intruderBoss;
    if (!ib) return;
    const fy = this.floorY();
    const p = this.p;
    const palive = p.dead <= 0;
    const pl = playerLen(this.hero, p.tier, p.growth);
    const pmX = p.x + p.dir * pl * 0.42;
    const l = Math.max(28, ib.feet * 18);
    const h = l * 0.58;

    ib.stateTimer -= dt;
    ib.flash = Math.max(0, ib.flash - dt);
    ib.escaHitT = Math.max(0, ib.escaHitT - dt);
    ib.phase += dt * 5;
    ib.mouth = Math.max(0, ib.mouth - dt * 2);
    ib.turnScale += (ib.dir - ib.turnScale) * Math.min(1, dt * 12);

    // Local marine life panic behavior when Intruder is active
    for (const f of this.fish) {
      const fdx = ib.x - f.x;
      const fdy = ib.y - f.y;
      const fd = Math.hypot(fdx, fdy) || 1;
      if (fd < 350) {
        f.vx += (fdx / fd) * dt * -140;
        f.vy += (fdy / fd) * dt * -140;
      }
    }

    // Shrink Shrooms physics
    for (const sh of this.shrinkShrooms) {
      sh.pulse += dt * 4;
      sh.x += sh.vx * dt;
      sh.y += sh.vy * dt;
      sh.vy += dt * 15; // gentle float down
      if (sh.y > fy - 20) {
        sh.y = fy - 20;
        sh.vy = -sh.vy * 0.3;
      }
      if (palive && sh.alive && dist(p.x, p.y, sh.x, sh.y) < pl * 0.4 + 18) {
        sh.alive = false;
        this.sfx(SfxId.Powerup);
        this.burst(sh.x, sh.y, 8, "#ff5566", 140, 1);
        ib.feet = Math.max(0, ib.feet - 1.8);
        this.score += 750;
        this.ftext(sh.x, sh.y, "SHRINK SHROOM -1.8 FT!", "#ff788c", 30);
        if (ib.feet <= 0.05) {
          ib.state = "defeated";
          ib.stateTimer = 3.5;
          this.shake = 0.8;
          this.sfx(SfxId.Boom);
          this.ftext(ib.x, ib.y - 60, "INTRUDER DEFEATED! CHOMP IT!", "#78ffc8", 34);
        }
      }
    }
    this.shrinkShrooms = this.shrinkShrooms.filter((sh) => sh.alive);

    switch (ib.state) {
      case "prowl": {
        const dx = p.x - ib.x;
        const dy = p.y - ib.y;
        const d = Math.hypot(dx, dy) || 1;
        ib.vx += ((dx / d) * 120 - ib.vx) * Math.min(1, dt * 3);
        ib.vy += ((dy / d) * 120 - ib.vy) * Math.min(1, dt * 3);
        if (Math.abs(dx) > 30) ib.dir = Math.sign(dx);

        // Rule 1: Bait the Lure. Swim behind The Intruder and bite the glowing tip (esca)
        const escaX = ib.x + ib.dir * l * 0.44;
        const escaY = ib.y - h * 0.78;
        if (palive && ib.escaHitT <= 0 && dist(pmX, p.y, escaX, escaY) < 45 + pl * 0.25) {
          ib.escaHitT = 2.0;
          ib.state = "charge";
          ib.stateTimer = 2.4;
          ib.chargeTarget = { x: p.x, y: p.y };
          ib.mouth = 1;
          this.sfx(SfxId.Zap);
          this.ftext(escaX, escaY - 25, "LURE BAITED! CHARGE!", "#ff4444", 28);
        }

        // Rule 3: Avoid the Inhale (Stages 48+)
        if (ib.stage >= 2) {
          ib.inhaleCooldown -= dt;
          if (ib.inhaleCooldown <= 0) {
            ib.state = "inhale";
            ib.stateTimer = 2.2;
            ib.inhaleCooldown = randRange(9, 14);
            this.sfx(SfxId.BigEat);
            this.say("INTRUDER VACUUM VORTEX!", "#ff5555");
          }
        }
        break;
      }
      case "charge": {
        const k = Math.max(0, 1 - dt * 5);
        ib.vx *= k;
        ib.vy *= k;
        ib.dir = Math.sign(ib.chargeTarget.x - ib.x) || ib.dir;
        if (ib.stateTimer <= 0) {
          ib.state = "prowl";
          ib.stateTimer = 3.0;
          const dx = ib.chargeTarget.x - ib.x;
          const dy = ib.chargeTarget.y - ib.y;
          const d = Math.hypot(dx, dy) || 1;
          ib.vx = (dx / d) * 520;
          ib.vy = (dy / d) * 520;
        }
        break;
      }
      case "inhale": {
        ib.mouth = 1;
        const dx = ib.x - p.x;
        const dy = ib.y - p.y;
        const d = Math.hypot(dx, dy) || 1;
        if (palive) {
          p.vx += (dx / d) * 280 * dt;
          p.vy += (dy / d) * 280 * dt;
          if (d < 50 && p.invuln <= 0) {
            this.killPlayer();
          }
        }
        if (ib.stateTimer <= 0) {
          ib.state = "prowl";
          ib.stateTimer = 2.5;
        }
        break;
      }
      case "stunned": {
        ib.vx *= 0.85;
        ib.vy *= 0.85;
        if (ib.stateTimer <= 0) {
          ib.state = "prowl";
          ib.stateTimer = 3.0;
        }
        break;
      }
      case "defeated": {
        ib.vx = 0;
        ib.vy = 25;
        if (palive && dist(pmX, p.y, ib.x, ib.y) < l * 0.5 + pl * 0.4) {
          this.intruderBoss = null;
          this.score += 2500;
          this.recordStoryClear();
          this.go(Scene.LevelDone);
          this.sfx(SfxId.Powerup);
        }
        break;
      }
    }

    ib.x += ib.vx * dt;
    ib.y += ib.vy * dt;
    ib.x = Math.max(100, Math.min(this.vw - 100, ib.x));
    ib.y = Math.max(this.hudH + 60, Math.min(fy - 50, ib.y));

    // Rule 2: Lead Into a Mine. Check collision with sea mines
    if (ib.state === "charge" || ib.state === "prowl") {
      for (const m of this.mines) {
        if (!m.alive) continue;
        if (dist(ib.x, ib.y, m.x, m.y) < l * 0.45 + 18) {
          m.alive = false;
          ib.state = "stunned";
          ib.stateTimer = 4.5;
          ib.flash = 4.5;
          this.shake = 0.6;
          this.sfx(SfxId.Boom);
          this.burst(m.x, m.y, 22, "#ffaa44", 220, 0);
          this.ftext(m.x, m.y - 30, "MINE CRASH! STUNNED!", "#ff3344", 32);

          // Rule 4: Spawn 5 Shrink Shrooms
          for (let s = 0; s < 5; s++) {
            const a = (s * Math.PI * 2) / 5;
            this.shrinkShrooms.push({
              x: m.x + Math.cos(a) * 24,
              y: m.y + Math.sin(a) * 24,
              vx: Math.cos(a) * randRange(60, 120),
              vy: Math.sin(a) * randRange(60, 120) - 40,
              r: 13,
              alive: true,
              pulse: randRange(0, 5),
            });
          }
        }
      }
    }

    // Player collision with Intruder body
    if (palive && ib.state !== "stunned" && ib.state !== "defeated" && dist(ib.x, ib.y, p.x, p.y) < l * 0.38 + pl * 0.25) {
      if (p.invuln <= 0) this.killPlayer();
    }
  }

  private drawWorld(ctx: CanvasRenderingContext2D): void {
    const fy = this.floorY();
    const tm = this.t;

    // Oysters (16-bit Scalloped Reef Clam + Round Shimmering Pearl)
    for (const o of this.oysters) {
      const ph = o.t % 7;
      const open = ph > 4.2 ? Math.min(1, (ph - 4.2) * 4) * Math.min(1, (7 - ph) * 4) : 0;
      drawPixelClam(ctx, o.x, fy, open, o.pearl, tm);
    }

    // Sea mines (16-bit Spiked Iron Sphere + Red Blinking LED)
    for (const mn of this.mines) {
      const wob = Math.sin(tm * 2 + mn.x) * 3;
      const my = mn.y + wob;
      if (vecWanted()) {
        const blinkV = mn.fuse < 5 ? Math.sin(tm * (14 - mn.fuse * 2)) > 0 : Math.sin(tm * 3) > 0;
        if (drawVec(ctx, blinkV ? "mine:on" : "mine:off", mn.x, my, 62, 1, Math.sin(tm + mn.x) * 0.08)) continue;
      }
      ctx.save();
      // 8 Directional Spikes
      ctx.fillStyle = "#384052";
      for (let k = 0; k < 8; k++) {
        const a = (k * Math.PI) / 4;
        const sx = mn.x + Math.cos(a) * 22;
        const sy = my + Math.sin(a) * 22;
        ctx.fillRect(sx - 3, sy - 3, 6, 6);
        ctx.strokeStyle = "#0a0e17";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(mn.x, my);
        ctx.lineTo(sx, sy);
        ctx.stroke();
      }

      // Core iron sphere
      ctx.fillStyle = "#1e2430";
      ctx.fillRect(mn.x - 18, my - 18, 36, 36);
      ctx.fillStyle = "#4a546b";
      ctx.fillRect(mn.x - 14, my - 14, 28, 28);
      ctx.fillStyle = "#8a96b5";
      ctx.fillRect(mn.x - 12, my - 12, 10, 10);
      ctx.strokeStyle = "#080c14";
      ctx.lineWidth = 2.5;
      ctx.strokeRect(mn.x - 18, my - 18, 36, 36);

      // Blinking red pixel beacon
      const blink = mn.fuse < 5 ? Math.sin(tm * (14 - mn.fuse * 2)) > 0 : Math.sin(tm * 3) > 0;
      ctx.fillStyle = blink ? "#ff3322" : "#521414";
      ctx.fillRect(mn.x - 4, my - 22, 8, 8);
      if (blink) {
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(mn.x - 2, my - 20, 4, 4);
      }
      ctx.strokeStyle = "#080c14";
      ctx.lineWidth = 1.5;
      ctx.strokeRect(mn.x - 4, my - 22, 8, 8);
      ctx.restore();
    }

    // Pickups
    for (const k of this.pickups) {
      this.drawPickup(ctx, k);
    }

    // Fish (16-bit pixel sprites + Intruder + speech bubbles + hurt wince & dizzy stars)
    for (const f of this.fish) {
      const s = getSpecies(f.sp);
      const rawTilt = Math.atan(f.vy / (Math.abs(f.vx) + 120)) * 0.45;
      const tilt = Math.max(-0.24, Math.min(0.24, rawTilt));
      const visualDir = f.turnScale >= 0 ? 1 : -1;
      const fHurt: HurtVisualMode = f.stun > 0 || f.confused > 0 ? "hurt" : "none";
      if (f.intruder) {
        drawIntruder(ctx, { x: f.x, y: f.y }, visualDir, tilt, f.phase, f.mouth, f.turnScale, fHurt);
      } else {
        drawFish(
          ctx,
          { x: f.x, y: f.y },
          visualDir,
          tilt,
          f.phase,
          f.mouth,
          s.look,
          1,
          this.freeze > 0 ? "#b4e6ff" : null,
          f.turnScale,
          fHurt
        );
      }
      if (f.stun > 0 || f.confused > 0) {
        for (let k = 0; k < 3; k++) {
          const a = tm * 4 + k * 2.1;
          drawStar(
            ctx,
            f.x + Math.cos(a) * 16,
            f.y - s.look.len * 0.3 + Math.sin(a) * 5,
            5,
            a,
            "#fff078"
          );
        }
      }
      if (f.talkT > 0 && f.talk) {
        const fl = f.intruder ? 92 : s.look.len;
        const fa = f.intruder ? 0.56 : s.look.aspect;
        drawSpeechBubble(ctx, f.x, f.y - fl * fa * 0.62 - 20, f.talk, Math.min(1, f.talkT * 2));
      }
    }

    // Mermaid bonus pearl scatterer
    if (this.mermaid) {
      drawMermaid(
        ctx,
        this.mermaid.x,
        this.mermaid.y,
        this.mermaid.dir,
        this.mermaid.phase,
        tm,
        this.mermaid.stage === undefined ? this.mermaid.dropT < 0.35 : this.mermaid.stage === 2 && this.mermaid.dropT > 0.1,
        this.mermaid.stage === 1 || (this.mermaid.stage === 2 && this.mermaid.dropsLeft <= 0)
      );
    }

    // Jellies
    for (const j of this.jellies) {
      this.drawJelly(ctx, j);
    }

    // Boss
    if (this.boss) {
      this.drawBoss(ctx, this.boss, 1);
    }

    // Intruder Boss & Shrink Shrooms
    if (this.intruderBoss) {
      const ib = this.intruderBoss;
      const ibTilt = Math.atan(ib.vy / (Math.abs(ib.vx) + 120)) * 0.45;
      const ibHurt: HurtVisualMode = ib.flash > 0 ? "flash" : ib.state === "stunned" ? "hurt" : "none";
      drawIntruderBoss(
        ctx,
        { x: ib.x, y: ib.y },
        ib.dir >= 0 ? 1 : -1,
        ibTilt,
        ib.phase,
        ib.mouth,
        ib.turnScale,
        ibHurt,
        ib.state,
        ib.feet,
        Math.max(28, ib.feet * 18),
        tm
      );

      for (const sh of this.shrinkShrooms) {
        if (sh.alive) {
          drawShrinkShroom(ctx, sh.x, sh.y, sh.r, tm + sh.pulse);
        }
      }

      // Darker eerie ambient overlay making it more serious & driving marine life into a panic
      ctx.save();
      ctx.fillStyle = "rgba(4, 12, 28, 0.38)";
      ctx.fillRect(0, 0, this.vw, this.vh);
      ctx.restore();
    }

    // Player (16-bit pixel sprite + Magnet aura + speech bubble + hurt/flash/skeleton recovery frames)
    const p = this.p;
    if (p.dead <= 0) {
      if (p.magnet > 0) {
        ctx.save();
        ctx.strokeStyle = `rgba(120, 235, 255, ${0.42 + 0.2 * Math.sin(tm * 9)})`;
        ctx.lineWidth = 2;
        ctx.setLineDash([8, 6]);
        ctx.beginPath();
        ctx.arc(Math.round(p.x), Math.round(p.y), 52 + Math.sin(tm * 8) * 6, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
      const hurtCycle = Math.floor(tm * 12) % 3;
      const hurtMode: HurtVisualMode =
        p.stung > 0
          ? hurtCycle === 0
            ? "skeleton"
            : hurtCycle === 1
              ? "flash"
              : "hurt"
          : p.invuln > 1.75
            ? hurtCycle === 0
              ? "skeleton"
              : hurtCycle === 1
                ? "flash"
                : "hurt"
            : p.sick > 0
              ? "hurt"
              : "none";
      const blink = p.invuln > 0 && p.invuln <= 1.75 && Math.sin(tm * 18) > 0;
      const tint = p.sick > 0 ? "#78dc3c" : p.stung > 0 ? "#ff96dc" : null;
      const lk = this.customLook(this.hero, p.tier, p.growth);
      const hat = this.customHat();
      const pVisualDir = p.turnScale >= 0 ? 1 : -1;
      if (p.speed > 0 || p.dash > 0) {
        for (let k = 1; k <= 3; k++) {
          drawFish(
            ctx,
            { x: p.x - p.vx * 0.03 * k, y: p.y - p.vy * 0.03 * k },
            pVisualDir,
            p.tilt,
            p.phase,
            0,
            lk,
            0.22,
            null,
            p.turnScale,
            "none",
            hat
          );
        }
      }
      const vstate =
        p.shock > 0
          ? "shocked"
          : p.stung > 0 || p.invuln > 1.75
            ? "hurt"
            : p.sick > 0
              ? "sick"
              : this.levelUpT > 0
                ? "levelup"
                : p.mouth > 0.15
                  ? "eat"
                  : this.chompT > 0
                    ? "chomp"
                    : p.dash > 0
                      ? "dash"
                      : "swim";
      drawFish(
        ctx,
        { x: p.x, y: p.y },
        pVisualDir,
        p.tilt,
        p.phase,
        p.mouth,
        lk,
        blink ? 0.5 : 1,
        vecWanted() ? null : tint,
        p.turnScale,
        hurtMode,
        hat,
        vstate
      );
      if (this.pTalk.t > 0 && this.pTalk.text) {
        drawSpeechBubble(
          ctx,
          p.x,
          p.y - lk.len * lk.aspect * 0.6 - 24,
          this.pTalk.text,
          Math.min(1, this.pTalk.t * 2)
        );
      }
    }

    if (p.dead > 0 && vecWanted()) {
      const k = 1 - p.dead / 1.6;
      const lk = this.customLook(this.hero, p.tier, p.growth);
      drawVec(ctx, `h:${HEROES[this.hero].variant}:${p.tier >= 3 ? "adult" : p.tier === 2 ? "sub" : "juv"}:ko`, p.x, p.y - k * 40, lk.len * 1.12, p.dir >= 0 ? 1 : -1, Math.PI * Math.min(1, k * 1.6), Math.max(0, 1 - k * 0.8));
    }

    // Pixel Particles
    for (const pt of this.parts) {
      const a = Math.max(0, Math.min(1, pt.life / pt.max));
      ctx.save();
      ctx.globalAlpha = pt.kind === 3 ? a * 0.72 : a;
      if (pt.kind === 0) {
        drawPixelBubbleSprite(ctx, pt.x, pt.y, Math.max(2, pt.size * 0.75), true);
      } else if (pt.kind === 2) {
        drawStar(ctx, pt.x, pt.y, pt.size * 1.3, tm * 5, pt.col);
      } else {
        const s = Math.max(3, Math.round((pt.kind === 3 ? pt.size * (1.5 - a * 0.5) : pt.size * a) * 1.7));
        ctx.fillStyle = "#090d16";
        ctx.fillRect(Math.round(pt.x - s / 2) - 1, Math.round(pt.y - s / 2) - 1, s + 2, s + 2);
        ctx.fillStyle = pt.col;
        ctx.fillRect(Math.round(pt.x - s / 2), Math.round(pt.y - s / 2), s, s);
      }
      ctx.restore();
    }

    // Pixel Shockwave rings
    for (const r of this.rings) {
      const frac = 1 - r.t / 0.6;
      const rad = Math.round(r.t * 600);
      ctx.save();
      ctx.globalAlpha = Math.max(0, frac);
      ctx.fillStyle = r.col;
      for (let seg = 0; seg < 24; seg++) {
        const ang = (seg / 24) * Math.PI * 2;
        const rx = Math.round(r.x + Math.cos(ang) * rad);
        const ry = Math.round(r.y + Math.sin(ang) * rad);
        const sz = Math.max(4, Math.round(8 * frac));
        ctx.fillRect(rx - sz / 2, ry - sz / 2, sz, sz);
      }
      ctx.restore();
    }

    // World-space floating score texts
    for (const ft of this.texts) {
      if (vecWanted()) {
        const a = Math.min(1, ft.life * 2);
        const pop = 1 + Math.max(0, ft.life - 0.9) * 2.5;
        drawPopText(ctx, ft.s, ft.x, ft.y, ft.size * 1.05 * pop, ft.col, a);
        continue;
      }
      ctx.save();
      ctx.globalAlpha = Math.min(1, ft.life * 2);
      ctx.font = `700 ${Math.round(ft.size * 0.85)}px "Silkscreen", monospace`;
      ctx.textAlign = "center";
      ctx.fillStyle = "#090d16";
      ctx.fillText(ft.s, Math.round(ft.x + 2), Math.round(ft.y + 2));
      ctx.fillStyle = ft.col;
      ctx.fillText(ft.s, Math.round(ft.x), Math.round(ft.y));
      ctx.restore();
    }
  }

  private drawPickup(ctx: CanvasRenderingContext2D, k: PickupEntity): void {
    if (vecWanted()) {
      const nm = ["pk:pearl", "pk:star", "pk:speed", "pk:life", "pk:freeze", "pk:x2", "pk:x3", "pk:pts"][k.kind] ?? "pk:pearl";
      const bob = Math.sin(this.t * 2.4 + k.ph) * 3;
      if (drawVec(ctx, nm, k.x, k.y + bob, 50 + Math.sin(this.t * 4 + k.ph) * 1.5)) return;
    }
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    // Soft low-key pixel bubble ring
    drawPixelBubbleSprite(ctx, k.x, k.y, k.kind === 0 ? 11 : 9, true);

    const cx = Math.round(k.x);
    const cy = Math.round(k.y);

    if (k.kind === 0) {
      // Luminous round mother-of-pearl sphere
      drawPixelPearl(ctx, cx, cy, 8.5, "white");
    } else if (k.kind === 1) {
      drawStar(ctx, cx, cy, 12, Math.sin(this.t + k.ph) * 0.3, "#ffaa3c");
    } else if (k.kind === 2) {
      // Pixel Speed Chevrons >>
      ctx.fillStyle = "#090d16";
      ctx.fillRect(cx - 10, cy - 8, 20, 16);
      ctx.fillStyle = "#5efcc8";
      ctx.fillRect(cx - 8, cy - 6, 4, 4);
      ctx.fillRect(cx - 5, cy - 2, 4, 4);
      ctx.fillRect(cx - 8, cy + 2, 4, 4);
      ctx.fillRect(cx + 1, cy - 6, 4, 4);
      ctx.fillRect(cx + 4, cy - 2, 4, 4);
      ctx.fillRect(cx + 1, cy + 2, 4, 4);
    } else if (k.kind >= 5) {
      ctx.font = `700 14px "Silkscreen", monospace`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = "#090d16";
      ctx.fillText(k.kind === 5 ? "x2" : k.kind === 6 ? "x3" : "$", cx + 1, cy + 1);
      ctx.fillStyle = "#ffd23c";
      ctx.fillText(k.kind === 5 ? "x2" : k.kind === 6 ? "x3" : "$", cx, cy);
    } else if (k.kind === 3) {
      const lk = this.customLook(this.hero, 1);
      lk.len = 28;
      drawFish(ctx, { x: cx, y: cy }, 1, 0, this.t * 6, 0, lk, 1, null, 1, "none", this.customHat());
    } else {
      // Pixel Freeze Snowflake
      ctx.fillStyle = "#090d16";
      ctx.fillRect(cx - 9, cy - 9, 18, 18);
      ctx.fillStyle = "#9ae6ff";
      ctx.fillRect(cx - 2, cy - 7, 4, 14);
      ctx.fillRect(cx - 7, cy - 2, 14, 4);
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(cx - 5, cy - 5, 10, 10);
    }
    ctx.restore();
  }

  private jellySprites: HTMLCanvasElement[] = [];

  private drawJelly(ctx: CanvasRenderingContext2D, j: JellyEntity): void {
    if (vecWanted()) {
      const fr = Math.floor((((j.ph * 1.5) % 1) + 1) % 1 * 4) % 4;
      const deep = (THEMES[this.theme]?.kind ?? 0) === 3;
      if (drawVec(ctx, `${deep ? "jellyd" : "jelly"}:${fr}`, j.x, j.y + 10, 78)) return;
    }
    if (this.jellySprites.length === 0) {
      for (let f = 0; f < 6; f++) {
        const pulse = Math.sin((f / 6) * Math.PI * 2) * 0.14;
        const spr = createOutlinedPixelSprite(30, 34, (g) => {
          const cx = 15;
          const cy = 13;
          // Tentacles
          g.strokeStyle = "#ff7ad9";
          g.lineWidth = 1.6;
          for (let k = -2; k <= 2; k++) {
            const x0 = cx + k * 3.2;
            g.beginPath();
            g.moveTo(x0, cy);
            for (let s = 1; s <= 4; s++) {
              g.lineTo(x0 + Math.sin((f / 6) * Math.PI * 2 + s + k) * 2.2, cy + s * 4.2);
            }
            g.stroke();
          }
          // Dome Bell
          g.fillStyle = "#e854c2";
          g.beginPath();
          g.ellipse(cx, cy, 10 * (1 + pulse), 8.5 * (1 - pulse), 0, Math.PI, 0);
          g.closePath();
          g.fill();
          // Bell highlight & spots
          g.fillStyle = "#ffd6f5";
          g.fillRect(cx - 5, cy - 6, 7, 2);
          g.fillStyle = "#9e2382";
          g.fillRect(cx - 7, cy - 2, 14, 2);
        });
        this.jellySprites.push(spr);
      }
    }

    const frameIdx = Math.floor((((j.ph * 1.5) % 1) + 1) % 1 * 6) % 6;
    const spr = this.jellySprites[frameIdx];
    const dw = spr.width * 2.4;
    const dh = spr.height * 2.4;
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(spr, Math.round(j.x - dw / 2), Math.round(j.y - dh * 0.38), dw, dh);
    ctx.restore();
  }

  private drawBoss(ctx: CanvasRenderingContext2D, b: BossEntity, alpha: number): void {
    const lk = bossLook(b.kind);
    const sx = b.state === 1 ? Math.sin(this.t * 60) * 4 : 0;
    const tilt = b.state === 4 ? 0.5 : Math.atan(b.vy / (Math.abs(b.vx) + 120)) * 0.5;
    const tint = b.flash > 0 ? "#ffffff" : b.state === 3 ? "#ffe678" : null;
    const bVisualDir = b.turnScale >= 0 ? 1 : -1;
    drawFish(
      ctx,
      { x: b.x + sx, y: b.y },
      bVisualDir,
      tilt,
      b.phase,
      b.mouth,
      lk,
      alpha,
      tint,
      b.turnScale
    );
    if (b.state === 3 || b.confused > 0) {
      for (let k = 0; k < 4; k++) {
        const a = this.t * 5 + (k * Math.PI) / 2;
        drawStar(ctx, b.x + Math.cos(a) * 38, b.y - 68 + Math.sin(a) * 10, 9, a, "#fff064");
      }
    }
    if (b.state === 1) {
      ctx.save();
      ctx.strokeStyle = "rgba(255, 80, 70, 0.65)";
      ctx.lineWidth = 4;
      ctx.setLineDash([12, 8]);
      ctx.beginPath();
      ctx.moveTo(b.x, b.y);
      ctx.lineTo(b.tx, b.ty);
      ctx.stroke();
      ctx.restore();
    }
  }

  private drawDarkOverlay(ctx: CanvasRenderingContext2D): void {
    const cx = this.p.dead > 0 ? this.vw / 2 : this.p.x;
    const cy = this.p.dead > 0 ? this.hudH + 80 : this.p.y;
    const r = 185 + this.p.tier * 46;

    // Stepped pixel darkness vignette (blocks out outer trench while leaving pixel lantern radius)
    ctx.save();
    const cell = 16;
    const minDarkY = Math.max(SURFACE_Y, this.hudH + this.camY);
    for (let y = minDarkY; y < this.vh + this.camY; y += cell) {
      for (let x = 0; x < this.vw; x += cell) {
        const d = Math.hypot(x + cell * 0.5 - cx, y + cell * 0.5 - cy);
        if (d > r * 0.45) {
          const band = d > r ? 0.95 : d > r * 0.78 ? 0.72 : 0.4;
          ctx.fillStyle = `rgba(2, 4, 14, ${band})`;
          ctx.fillRect(x, y, cell, cell);
        }
      }
    }

    for (const j of this.jellies) {
      this.drawJelly(ctx, j);
    }
    for (const f of this.fish) {
      const s = getSpecies(f.sp);
      if (s.tier > this.p.tier) {
        const ex = Math.round(f.x + f.dir * s.look.len * 0.28);
        const ey = Math.round(f.y - s.look.len * s.look.aspect * 0.11);
        ctx.fillStyle = "rgba(255, 235, 110, 0.92)";
        ctx.fillRect(ex - 3, ey - 3, 6, 6);
      }
    }
    for (const k of this.pickups) {
      this.drawPickup(ctx, k);
    }
    for (const mn of this.mines) {
      ctx.fillStyle = `rgba(255, 60, 50, ${0.5 + 0.5 * Math.sin(this.t * 6)})`;
      ctx.fillRect(Math.round(mn.x - 5), Math.round(mn.y - 22), 10, 10);
    }
    if (this.boss) {
      this.drawBoss(ctx, this.boss, 0.65);
    }
    ctx.restore();
  }

  private drawWarnings(ctx: CanvasRenderingContext2D): void {
    for (const f of this.fish) {
      const s = getSpecies(f.sp);
      if (s.tier > this.p.tier && !s.ambient && (f.x < 0 || f.x > this.vw) && f.age < 6) {
        const x = Math.round(f.x < 0 ? 32 : this.vw - 32);
        const y = Math.round(f.y);
        const a = 0.65 + 0.35 * Math.sin(this.t * 10);
        ctx.save();
        ctx.globalAlpha = a;
        ctx.fillStyle = "#090d16";
        ctx.fillRect(x - 20, y - 20, 40, 40);
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(x - 18, y - 18, 36, 36);
        ctx.fillStyle = "#e62828";
        ctx.fillRect(x - 15, y - 15, 30, 30);

        ctx.fillStyle = "#ffffff";
        ctx.font = '700 22px "Silkscreen", monospace';
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("!", x, y + 1);
        ctx.restore();
      }
    }
  }

  private drawHud(ctx: CanvasRenderingContext2D): void {
    const l = this.curLevel();
    const vw = this.vw;

    // ---- Top HUD: drawn in a uniformly-scaled "HUD space" (hudK), inset by the safe area, reflowed for narrow screens.
    const hk = this.hudK;
    const hvw = (vw - this.safeL - this.safeR) / hk;
    const compact = this.hudCompact;
    const barH = compact ? 104 : 68;
    ctx.fillStyle = "rgba(6, 20, 42, 0.9)";
    ctx.fillRect(0, 0, vw, this.hudH);
    ctx.fillStyle = "rgba(18, 56, 92, 0.55)";
    ctx.fillRect(0, 0, vw, 4);
    ctx.fillStyle = "#090d16";
    ctx.fillRect(0, this.hudH - 3, vw, 3);
    ctx.fillStyle = "rgba(116, 232, 232, 0.55)";
    ctx.fillRect(0, this.hudH - 5, vw, 2);
    ctx.save();
    ctx.translate(this.safeL, this.safeT);
    ctx.scale(hk, hk);

    // Lives
    const lifeLk = this.customLook(this.hero, 1);
    lifeLk.len = 36;
    drawFish(ctx, { x: 30, y: 32 }, 1, 0, this.t * 4, 0, lifeLk, 1, null, 1, "none", this.customHat());
    ctx.fillStyle = "#ffffff";
    ctx.font = '700 20px "Silkscreen", monospace';
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillText(`x${Math.max(0, this.lives)}`, 56, 34);

    // Growth bar (row 2 when compact)
    const x0 = compact ? 18 : 134;
    const gw = compact ? hvw - 36 : Math.max(240, Math.min(420, hvw * 0.3));
    const by = compact ? 84 : 44;
    const full = l.boss > 0 || (l.timed > 0 && !this.timeAttack && !this.endlessMode);
    const frac = full ? 1 : Math.max(0, Math.min(1, this.p.growth / GOAL));
    ctx.fillStyle = "#090d16";
    ctx.fillRect(x0 - 2, by - 2, gw + 4, 16);
    ctx.fillStyle = "#081c36";
    ctx.fillRect(x0, by, gw, 12);
    if (frac > 0) {
      const fillW = Math.max(6, Math.round((gw - 4) * frac));
      ctx.fillStyle = "#2cc4be";
      ctx.fillRect(x0 + 2, by + 2, fillW, 8);
      ctx.fillStyle = "#7cf5ea";
      ctx.fillRect(x0 + 2, by + 2, fillW, 3);
    }
    const milestones: Array<[number, number]> = [
      [0, 0],
      [10, T2 / GOAL],
      [20, T3 / GOAL],
    ];
    milestones.forEach(([spi, at], i) => {
      const mx = x0 + 18 + (gw - 36) * at;
      const ok = full || this.p.tier > i;
      const mlk = { ...getSpecies(spi).look, len: (compact ? [20, 26, 32] : [24, 32, 38])[i] };
      drawFish(ctx, { x: mx, y: by - 20 }, 1, 0, this.t * 3 + i, 0, mlk, ok ? 1 : 0.38, null);
    });

    // CHOMP frenzy tiles
    const tile = compact ? 26 : 31;
    const x1 = compact ? Math.round(hvw / 2 - (tile * 5) / 2 - 18) : x0 + gw + 28;
    const letters = ["C", "H", "O", "M", "P"];
    letters.forEach((ch, i) => {
      const lit = i < this.chomp;
      const lx = Math.round(x1 + i * tile);
      const ts = tile - 3;
      ctx.fillStyle = "#090d16";
      ctx.fillRect(lx - 1, 15, ts + 2, ts + 2);
      ctx.fillStyle = lit ? "#ffb84d" : "#113252";
      ctx.fillRect(lx + 1, 17, ts - 2, ts - 2);
      if (lit) {
        ctx.fillStyle = "#ffe8a3";
        ctx.fillRect(lx + 1, 17, ts - 2, 3);
      }
      ctx.fillStyle = lit ? "#141824" : "#89b8cc";
      ctx.font = `700 ${compact ? 13 : 15}px "Silkscreen", monospace`;
      ctx.textAlign = "center";
      ctx.fillText(ch, lx + ts / 2, 16 + ts / 2);
    });
    if (this.chompLvl > 0) {
      ctx.fillStyle = "#ffd866";
      ctx.font = '700 13px "Silkscreen", monospace';
      ctx.textAlign = "center";
      ctx.fillText(`x${this.chompLvl + 1} FRENZY`, x1 + (tile * 5) / 2, compact ? 52 : 54);
    }

    // Score
    ctx.textAlign = "right";
    ctx.fillStyle = "#9fd3e3";
    ctx.font = '700 11px "Silkscreen", monospace';
    ctx.fillText("SCORE", hvw - 76, 18);
    ctx.fillStyle = "#ffffff";
    ctx.font = `700 ${compact ? 20 : 24}px "Silkscreen", monospace`;
    ctx.fillText(String(this.score), hvw - 76, 40);

    // Pause button
    ctx.fillStyle = "#090d16";
    ctx.fillRect(hvw - 64, 10, 52, 48);
    ctx.fillStyle = "#164670";
    ctx.fillRect(hvw - 62, 12, 48, 44);
    ctx.fillStyle = "#7cf0eb";
    ctx.fillRect(hvw - 62, 12, 48, 3);
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(hvw - 46, 23, 6, 22);
    ctx.fillRect(hvw - 34, 23, 6, 22);

    // Sub-HUD info (wave / timer / boss HP), centred under the bar
    let subY = barH + 26;
    const cx = hvw / 2;
    ctx.textAlign = "center";
    if (this.endlessMode) {
      ctx.fillStyle = "#ffe696";
      ctx.font = '700 20px "Silkscreen", monospace';
      ctx.fillText(`WAVE ${Math.max(1, this.endlessWave)}`, cx, subY);
      subY += 30;
    }
    if (l.timed > 0) {
      const s = Math.ceil(this.timer);
      const mins = Math.floor(s / 60);
      const secs = String(s % 60).padStart(2, "0");
      ctx.fillStyle = s <= 10 ? "#ff7864" : "#ffffff";
      ctx.font = '700 24px "Silkscreen", monospace';
      ctx.fillText(`${mins}:${secs}`, cx, subY);
      subY += 30;
    }
    if (this.boss) {
      const bw = Math.min(380, hvw - 40);
      const bx = Math.round(cx - bw / 2);
      ctx.fillStyle = "#ffc8b4";
      ctx.font = '700 16px "Silkscreen", monospace';
      ctx.fillText(this.boss.kind === 1 ? "RUSTFANG" : "GORGEMAW", cx, subY);
      ctx.fillStyle = "#090d16";
      ctx.fillRect(bx - 2, subY + 10, bw + 4, 18);
      ctx.fillStyle = "#2b0a0e";
      ctx.fillRect(bx, subY + 12, bw, 14);
      const hpW = Math.max(0, Math.round((bw - 4) * (Math.max(0, this.boss.hp) / this.boss.maxhp)));
      ctx.fillStyle = "#eb3630";
      ctx.fillRect(bx + 2, subY + 14, hpW, 10);
      ctx.fillStyle = "#ff857a";
      ctx.fillRect(bx + 2, subY + 14, hpW, 3);
    }
    if (this.intruderBoss) {
      const ib = this.intruderBoss;
      const bw = Math.min(400, hvw - 40);
      const bx = Math.round(cx - bw / 2);
      ctx.fillStyle = "#ff788c";
      ctx.font = `700 ${compact ? 14 : 18}px "Jersey 10", monospace`;
      ctx.fillText(compact ? `INTRUDER ${ib.feet.toFixed(1)} FT (${ib.stage}/5)` : `THE INTRUDER — SIZE: ${ib.feet.toFixed(1)} FEET (STAGE ${ib.stage}/5)`, cx, subY);
      ctx.fillStyle = "#090d16";
      ctx.fillRect(bx - 2, subY + 12, bw + 4, 18);
      ctx.fillStyle = "#240810";
      ctx.fillRect(bx, subY + 14, bw, 14);
      const sizeFrac = Math.max(0, Math.min(1, ib.feet / ib.maxFeet));
      const szW = Math.max(0, Math.round((bw - 4) * sizeFrac));
      ctx.fillStyle = "#ff3355";
      ctx.fillRect(bx + 2, subY + 16, szW, 10);
      ctx.fillStyle = "#ff88a8";
      ctx.fillRect(bx + 2, subY + 16, szW, 3);
      subY += 38;
    }

    // Active status labels
    let sx = 18;
    const statusItems: Array<[boolean, string, string]> = [
      [this.p.speed > 0, "SPEED UP", "#78ffc8"],
      [this.freeze > 0, "FREEZE", "#a0dcff"],
      [this.p.magnet > 0, "MAGNET", "#78e6ff"],
      [this.p.sick > 0, "TOXIC", "#aaff50"],
    ];
    ctx.textAlign = "left";
    ctx.font = '700 14px "Silkscreen", monospace';
    for (const [on, label, col] of statusItems) {
      if (on) {
        ctx.fillStyle = col;
        ctx.fillText(label, sx, barH + 22);
        sx += 110;
      }
    }

    // Centre announcement banner (HUD space so the font keeps its physical size)
    if (this.msg.t > 0) {
      const hvh = (this.vh - this.safeT) / hk;
      ctx.save();
      ctx.globalAlpha = Math.min(1, this.msg.t);
      ctx.font = `700 ${compact ? 26 : 32}px "Silkscreen", monospace`;
      ctx.textAlign = "center";
      ctx.fillStyle = "#090d16";
      ctx.fillText(this.msg.text, Math.round(cx + 3), Math.round(hvh * 0.4 + 3));
      ctx.fillStyle = this.msg.col;
      ctx.fillText(this.msg.text, Math.round(cx), Math.round(hvh * 0.4));
      ctx.restore();
    }
    ctx.restore();
    // Pixel Ability Button + Virtual Touch Joystick
    const abc = this.abCenter();
    const touchOn = this.touchControlsOn();
    const abSc = this.save.abScale ?? 1.0;
    const uk = this.uk;
    const r = Math.round((touchOn ? 32 : 44) * abSc * uk);
    const abFull = this.ability >= 1;
    const ax = Math.round(abc.x - r);
    const ay = Math.round(abc.y - r);
    const sz = r * 2;

    ctx.fillStyle = "#090d16";
    ctx.fillRect(ax - 3, ay - 3, sz + 6, sz + 6);
    ctx.fillStyle = "rgba(8, 26, 48, 0.85)";
    ctx.fillRect(ax, ay, sz, sz);

    if (this.ability > 0) {
      const fh = Math.round(sz * Math.min(1, this.ability));
      ctx.fillStyle = abFull ? "#32c3be" : "#256eb0";
      ctx.fillRect(ax + 2, ay + sz - fh + 2, sz - 4, Math.max(0, fh - 4));
    }

    ctx.strokeStyle = abFull
      ? `rgba(204, 248, 244, ${0.7 + 0.3 * Math.sin(this.t * 6)})`
      : "rgba(180, 235, 245, 0.7)";
    ctx.lineWidth = Math.max(2, Math.round(3 * abSc * uk));
    ctx.strokeRect(ax, ay, sz, sz);

    ctx.fillStyle = "#ffffff";
    ctx.textAlign = "center";
    ctx.font = `700 ${Math.max(9, Math.round((touchOn ? 11 : 14) * abSc * uk))}px "Silkscreen", monospace`;
    ctx.fillText(HEROES[this.hero].ability, abc.x, abc.y + 1);

    if (this.save.joystick) {
      const rest = this.joyRestCenter();
      const joySc = this.save.joyScale ?? 1.0;
      const joyR = Math.round(52 * joySc * uk);
      const joyKnobR = Math.round(22 * joySc * uk);
      if (this.joyId !== null) {
        const ox = Math.round(this.joyOrigin.x);
        const oy = Math.round(this.joyOrigin.y);
        const dx = this.joyPos.x - ox;
        const dy = this.joyPos.y - oy;
        const d = Math.hypot(dx, dy);
        const scale = d > joyR ? joyR / d : 1;
        const kx = Math.round(ox + dx * scale);
        const ky = Math.round(oy + dy * scale);
        ctx.fillStyle = "rgba(8, 28, 50, 0.55)";
        ctx.beginPath();
        ctx.arc(ox, oy, joyR, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "rgba(124, 240, 235, 0.85)";
        ctx.lineWidth = Math.max(2, Math.round(3 * joySc * uk));
        ctx.beginPath();
        ctx.arc(ox, oy, joyR, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = "#090d16";
        ctx.beginPath();
        ctx.arc(kx, ky, joyKnobR, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "rgba(255, 224, 112, 0.9)";
        ctx.beginPath();
        ctx.arc(kx, ky, Math.max(4, joyKnobR - 3), 0, Math.PI * 2);
        ctx.fill();
      } else {
        const restX = Math.round(rest.x);
        const restY = Math.round(rest.y);
        const spd = Math.hypot(this.p.vx, this.p.vy);
        const kbMag = spd > 24 ? Math.min(joyR * 0.5, (spd / 490) * joyR * 0.5) : 0;
        const kx = Math.round(restX + (spd > 24 ? (this.p.vx / spd) * kbMag : 0));
        const ky = Math.round(restY + (spd > 24 ? (this.p.vy / spd) * kbMag : 0));

        ctx.fillStyle = "rgba(8, 26, 48, 0.5)";
        ctx.beginPath();
        ctx.arc(restX, restY, joyR * 0.9, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "rgba(180, 245, 255, 0.58)";
        ctx.lineWidth = Math.max(2, Math.round(2.5 * joySc * uk));
        ctx.beginPath();
        ctx.arc(restX, restY, joyR * 0.9, 0, Math.PI * 2);
        ctx.stroke();
        // Subtle directional N/S/E/W ticks on joystick pad
        ctx.fillStyle = "rgba(180, 245, 255, 0.35)";
        ctx.save();
        ctx.translate(restX, restY);
        ctx.scale(uk * joySc, uk * joySc);
        ctx.fillRect(-2, -40, 4, 6);
        ctx.fillRect(-2, 34, 4, 6);
        ctx.fillRect(-40, -2, 6, 4);
        ctx.fillRect(34, -2, 6, 4);
        ctx.restore();
        const ks = uk * joySc;

        ctx.fillStyle = "#090d16";
        ctx.beginPath();
        ctx.arc(kx, ky, 20 * ks, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "rgba(124, 232, 232, 0.85)";
        ctx.beginPath();
        ctx.arc(kx, ky, 17 * ks, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "rgba(255, 255, 255, 0.55)";
        ctx.beginPath();
        ctx.arc(kx - 4 * ks, ky - 4 * ks, 5 * ks, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = "rgba(204, 248, 244, 0.72)";
        ctx.font = `700 ${Math.round(10 * ks)}px "Silkscreen", monospace`;
        ctx.fillText("MOVE", restX, restY + 58 * ks);
      }
    }


    ctx.restore();
  }

  private loop(ts: number): void {
    const dt = Math.min(0.05, Math.max(0.001, (ts - this.lastTs) / 1000));
    this.lastTs = ts;
    this.t += dt;
    this.block -= dt;

    if (this.scene === Scene.Play) {
      const steps = dt > 0.02 ? 2 : 1;
      const subDt = dt / steps;
      for (let i = 0; i < steps; i++) {
        if (this.scene !== Scene.Play) break;
        this.updatePlay(subDt);
      }
    } else {
      // Ambient background fish animation on menu / overlays (exclude bosses & colossal whale sharks)
      if (this.fish.length < 13 && Math.random() < dt * 2.2) {
        const spi = Math.floor(Math.random() * (SPECIES_COUNT - 3));
        const s = getSpecies(spi);
        const left = Math.random() < 0.5;
        this.fish.push({
          sp: spi,
          x: left ? -s.look.len : this.vw + s.look.len,
          y: randRange(this.hudH + 30, this.vh - 90),
          vx: 0,
          vy: 0,
          dir: left ? 1 : -1,
          turnScale: left ? 1 : -1,
          speed: s.speed,
          phase: randRange(0, 6),
          mouth: 0,
          stun: 0,
          confused: 0,
          age: 0,
          alive: true,
          talk: "",
          talkT: 0,
          intruder: false,
        });
      }
      for (const f of this.fish) {
        f.vx = f.dir * f.speed;
        f.vy = Math.sin(f.phase * 0.3) * 20;
        f.x += f.vx * dt;
        f.y += f.vy * dt;
        f.phase += dt * 7;
      }
      this.fish = this.fish.filter((f) => f.x > -360 && f.x < this.vw + 360);
    }

    this.drawFrame();
    this.updatePreviewCanvases();
    this.drawTreasureMapCanvas();
    requestAnimationFrame((nextTs) => this.loop(nextTs));
  }

  private drawFrame(): void {
    const ctx = this.ctx;
    const scaleX = this.canvas.width / this.vw;
    const scaleY = this.canvas.height / this.vh;

    ctx.save();
    ctx.imageSmoothingEnabled = false;
    ctx.setTransform(scaleX, 0, 0, scaleY, 0, 0);

    if (this.scene === Scene.Play) {
      const sx = this.shake > 0 ? randRange(-6, 6) * this.shake * 2 : 0;
      const sy = this.shake > 0 ? randRange(-6, 6) * this.shake * 2 : 0;
      const effectiveLevel = this.endlessMode
        ? this.endlessWave % 11
        : this.timeAttack
          ? this.taCycle % 11
          : this.level;
      ctx.save();
      ctx.translate(sx, sy);
      const px = this.p.x - this.vw / 2;
      drawReefBackground(
        ctx,
        this.theme,
        effectiveLevel,
        px,
        this.camY,
        this.vw,
        this.vh,
        this.t,
        this.floorY(),
        this.bubbles
      );
      ctx.save();
      ctx.translate(0, -this.camY);
      this.drawWorld(ctx);
      ctx.restore();
      drawVecForeground(ctx, this.theme, px, this.camY, this.vw, this.vh, this.floorY());
      ctx.save();
      ctx.translate(0, -this.camY);
      if (THEMES[this.theme]?.dark) this.drawDarkOverlay(ctx);
      this.drawWarnings(ctx);
      ctx.restore();
      ctx.restore();
      this.drawHud(ctx);
    } else {
      const bgTheme =
        this.scene === Scene.Chapters
          ? LEVELS[Math.min(this.mapSel, LEVELS.length - 1)].theme
          : this.scene === Scene.Settings || this.scene === Scene.ConfirmReset
            ? 3
            : this.scene === Scene.Stats
              ? 1
              : this.scene === Scene.Story && this.pending < LEVELS.length && !this.endlessMode
                ? LEVELS[this.pending].theme
                : 0;
      const bgLevel =
        this.scene === Scene.Paused ||
        this.scene === Scene.LevelDone ||
        this.scene === Scene.GameOver ||
        (this.scene === Scene.ReefGuide && this.pauseFrom === Scene.Paused)
          ? this.endlessMode
            ? this.endlessWave % 11
            : this.timeAttack
              ? this.taCycle % 11
              : this.level
          : bgTheme === 2
            ? 5
            : bgTheme === 3
              ? 8
              : bgTheme === 1
                ? 2
                : 0;
      const drawCamY =
        this.scene === Scene.Paused ||
        this.scene === Scene.LevelDone ||
        this.scene === Scene.GameOver ||
        (this.scene === Scene.ReefGuide && this.pauseFrom === Scene.Paused)
          ? this.camY
          : 0;

      const px = Math.sin(this.t * 0.3) * 45;
      drawReefBackground(
        ctx,
        bgTheme,
        bgLevel,
        px,
        drawCamY,
        this.vw,
        this.vh,
        this.t,
        this.floorY(),
        this.bubbles
      );
      if (
        this.scene === Scene.Paused ||
        this.scene === Scene.LevelDone ||
        this.scene === Scene.GameOver ||
        (this.scene === Scene.ReefGuide && this.pauseFrom === Scene.Paused)
      ) {
        ctx.save();
        ctx.translate(0, -drawCamY);
        this.drawWorld(ctx);
        if (THEMES[this.theme]?.dark) this.drawDarkOverlay(ctx);
        ctx.restore();
      } else {
        for (const f of this.fish) {
          drawFish(
            ctx,
            { x: f.x, y: f.y },
            f.dir,
            0,
            f.phase,
            0,
            getSpecies(f.sp).look,
            1,
            null
          );
        }
      }
    }

    ctx.restore();
  }

  private drawTreasureMapCanvas(): void {
    const c = this.mapCanvas;
    if (!c || this.scene !== Scene.Chapters || this.mapView !== "map") return;
    const g = c.getContext("2d");
    if (!g) return;
    const w = c.width;
    const h = c.height;
    const tm = this.t;
    const sel = Math.max(0, Math.min(LEVELS.length - 1, this.mapSel));

    g.imageSmoothingEnabled = false;
    g.clearRect(0, 0, w, h);

    // Chart Ocean Gradient & Grid Lines
    const oceanGrad = g.createLinearGradient(0, 0, 0, h);
    oceanGrad.addColorStop(0, "#104c75");
    oceanGrad.addColorStop(0.55, "#0b3859");
    oceanGrad.addColorStop(1, "#07253e");
    g.fillStyle = oceanGrad;
    g.fillRect(0, 0, w, h);

    // Nautical chart lines & pixel waves
    g.fillStyle = "rgba(124, 224, 222, 0.08)";
    for (let gx = 40; gx < w; gx += 64) g.fillRect(gx, 0, 1, h);
    for (let gy = 36; gy < h; gy += 64) g.fillRect(0, gy, w, 1);

    // Warm parchment border frame
    g.strokeStyle = "#d9b066";
    g.lineWidth = 4;
    g.strokeRect(4, 4, w - 8, h - 8);
    g.strokeStyle = "#6e461f";
    g.lineWidth = 2;
    g.strokeRect(8, 8, w - 16, h - 16);

    // Pixel Landmarks: Palm Islands
    const drawIsland = (ix: number, iy: number, rad: number, palm: boolean, seed: number) => {
      g.fillStyle = "rgba(44, 210, 214, 0.28)";
      g.beginPath();
      g.arc(ix, iy + 3, rad * 1.22, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = "#b58b4e";
      g.beginPath();
      g.arc(ix, iy + 2, rad * 1.04, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = "#e6c782";
      g.beginPath();
      g.arc(ix, iy, rad, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = "#489948";
      g.beginPath();
      g.arc(ix - rad * 0.14, iy - rad * 0.1, rad * 0.58, 0, Math.PI * 2);
      g.fill();
      if (palm) {
        const tx = ix + rad * 0.12;
        const ty = iy - rad * 0.95;
        g.strokeStyle = "#784c24";
        g.lineWidth = 3;
        g.beginPath();
        g.moveTo(ix, iy - rad * 0.1);
        g.lineTo(tx, ty);
        g.stroke();
        g.strokeStyle = "#3ca844";
        g.lineWidth = 2.5;
        for (let k = 0; k < 5; k++) {
          const a = (k * Math.PI * 2) / 5 + Math.sin(tm * 1.5 + seed) * 0.1;
          g.beginPath();
          g.moveTo(tx, ty);
          g.lineTo(tx + Math.cos(a) * rad * 0.65, ty + Math.sin(a) * rad * 0.42 - 2);
          g.stroke();
        }
      }
    };
    drawIsland(w * 0.08, h * 0.25, 24, true, 0);
    drawIsland(w * 0.48, h * 0.2, 20, false, 1);
    drawIsland(w * 0.9, h * 0.22, 22, true, 2);

    // Sunken Ship landmark (Wreck Bay)
    const sx = w * 0.26;
    const sy = h * 0.42;
    g.fillStyle = "#6e4829";
    g.beginPath();
    g.moveTo(sx - 20, sy + 6);
    g.lineTo(sx + 20, sy + 9);
    g.lineTo(sx + 10, sy - 9);
    g.closePath();
    g.fill();
    g.fillRect(sx - 2, sy - 24, 3, 24);

    // Skull Rock landmark (Blue Hollow)
    const krx = w * 0.59;
    const kry = h * 0.18;
    g.fillStyle = "#767c8a";
    g.beginPath();
    g.arc(krx, kry, 13, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = "#1d212b";
    g.fillRect(krx - 6, kry - 3, 4, 4);
    g.fillRect(krx + 2, kry - 3, 4, 4);

    // Treasure Chest landmark (Abyss Finish)
    const chx = w * 0.91;
    const chy = h * 0.72;
    g.fillStyle = "#8a5424";
    g.fillRect(chx - 13, chy - 8, 26, 16);
    g.fillStyle = "#ffd644";
    g.fillRect(chx - 11, chy - 10, 22, 5);

    const nodes = MAP_NODE_COORDS.map(([nx, ny]) => ({ x: nx * w, y: ny * h }));

    // Pearl trail dots between nodes
    for (let i = 0; i < nodes.length - 1; i++) {
      const a = nodes[i];
      const b = nodes[i + 1];
      const unlocked = levelUnlocked(this.save, i + 1);
      for (let step = 1; step <= 4; step++) {
        const f = step / 5;
        const px = Math.round(a.x + (b.x - a.x) * f);
        const py = Math.round(a.y + (b.y - a.y) * f);
        if (unlocked) {
          g.fillStyle = "rgba(255, 230, 100, 0.28)";
          g.beginPath();
          g.arc(px, py, 6, 0, Math.PI * 2);
          g.fill();
          g.fillStyle = "#ffe882";
          g.beginPath();
          g.arc(px, py, 3.5, 0, Math.PI * 2);
          g.fill();
        } else {
          g.fillStyle = "rgba(140, 175, 200, 0.28)";
          g.beginPath();
          g.arc(px, py, 2.5, 0, Math.PI * 2);
          g.fill();
        }
      }
    }

    // Draw 11 Pearl Level Nodes
    const nodeR = 17;
    nodes.forEach((pos, i) => {
      const lv = LEVELS[i];
      const unlocked = levelUnlocked(this.save, i);
      const cleared = (this.save.storyCleared & (1 << i)) !== 0;
      const isSel = i === sel;

      if (isSel) {
        const pulse = 1 + Math.sin(tm * 5) * 0.1;
        g.fillStyle = "rgba(255, 232, 100, 0.28)";
        g.beginPath();
        g.arc(pos.x, pos.y, nodeR * 1.48 * pulse, 0, Math.PI * 2);
        g.fill();
        g.strokeStyle = "#fff08c";
        g.lineWidth = 2.5;
        g.beginPath();
        g.arc(pos.x, pos.y, nodeR * 1.36 * pulse, 0, Math.PI * 2);
        g.stroke();
      }

      const baseCol = !unlocked
        ? "#465569"
        : lv.boss > 0
          ? "#eb5f4b"
          : lv.timed > 0
            ? "#78dcff"
            : cleared
              ? "#ffe16e"
              : "#fff5c8";

      g.fillStyle = "rgba(0, 0, 0, 0.35)";
      g.beginPath();
      g.arc(pos.x + 2, pos.y + 3, nodeR, 0, Math.PI * 2);
      g.fill();

      g.fillStyle = baseCol;
      g.beginPath();
      g.arc(pos.x, pos.y, nodeR, 0, Math.PI * 2);
      g.fill();

      // Spherical lower-right crescent shade + pearlescent center
      g.save();
      g.beginPath();
      g.arc(pos.x, pos.y, nodeR, 0, Math.PI * 2);
      g.clip();
      g.fillStyle = unlocked ? "rgba(96, 62, 18, 0.24)" : "rgba(18, 28, 42, 0.35)";
      g.beginPath();
      g.arc(pos.x + nodeR * 0.35, pos.y + nodeR * 0.35, nodeR * 0.95, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = unlocked ? "rgba(255, 255, 255, 0.32)" : "rgba(255, 255, 255, 0.12)";
      g.beginPath();
      g.arc(pos.x - nodeR * 0.2, pos.y - nodeR * 0.2, nodeR * 0.72, 0, Math.PI * 2);
      g.fill();
      g.restore();

      g.fillStyle = unlocked ? "rgba(255, 255, 255, 0.75)" : "rgba(255, 255, 255, 0.24)";
      g.beginPath();
      g.arc(pos.x - nodeR * 0.32, pos.y - nodeR * 0.32, nodeR * 0.24, 0, Math.PI * 2);
      g.fill();

      g.strokeStyle = isSel ? "#ffffff" : "#61411d";
      g.lineWidth = 2;
      g.beginPath();
      g.arc(pos.x, pos.y, nodeR, 0, Math.PI * 2);
      g.stroke();

      g.fillStyle = unlocked ? "#28190a" : "#aab9c8";
      g.font = '700 14px "Silkscreen", monospace';
      g.textAlign = "center";
      g.textBaseline = "middle";
      g.fillText(String(i + 1), pos.x, pos.y + 1);

      const stars = this.save.levelStars[i] ?? 0;
      if (stars > 0) {
        g.fillStyle = "#ffe150";
        g.font = '700 12px "Silkscreen", monospace';
        g.fillText("★".repeat(stars), pos.x, pos.y + nodeR + 12);
      } else if (lv.boss > 0) {
        g.fillStyle = "#ff9682";
        g.font = '700 10px "Silkscreen", monospace';
        g.fillText("BOSS", pos.x, pos.y + nodeR + 11);
      } else if (lv.timed > 0) {
        g.fillStyle = "#a0ebff";
        g.font = '700 10px "Silkscreen", monospace';
        g.fillText("BONUS", pos.x, pos.y + nodeR + 11);
      }
    });

    // Customized hero fish hovering above the selected pearl
    const sp = nodes[sel];
    const hl = this.customLook(LEVELS[sel].hero, 2);
    hl.len = 46;
    drawFish(
      g,
      { x: sp.x, y: sp.y - nodeR - 22 + Math.sin(tm * 3.5) * 4 },
      1,
      0,
      tm * 6,
      0,
      hl,
      1,
      null,
      1,
      "none",
      this.customHat()
    );
  }

  private updatePreviewCanvases(): void {
    for (const item of this.previewCanvases) {
      const c = item.canvas;
      const pctx = c.getContext("2d");
      if (!pctx) continue;
      pctx.imageSmoothingEnabled = false;
      pctx.clearRect(0, 0, c.width, c.height);
      const scaledLook: FishLook = {
        ...item.look,
        len: Math.min(c.width * 0.62, Math.max(36, c.height * 0.78)),
      };
      const bob = item.id === 777 ? Math.sin(this.t * 2.5) * 4 : 0;
      const mouth = item.id === 777 && Math.sin(this.t * 2) > 0.7 ? 0.65 : 0;
      drawFish(
        pctx,
        { x: c.width * 0.5, y: c.height * 0.52 + bob },
        1,
        0,
        this.t * 5 + item.id,
        mouth,
        scaledLook,
        item.unlocked ? 1 : 0.25,
        item.unlocked ? null : "#08121f",
        1,
        "none",
        item.hat ?? 0
      );
    }
  }

  private createFishPreviewCanvas(
    className: string,
    look: FishLook,
    id: number,
    unlocked = true,
    hat = 0
  ): HTMLCanvasElement {
    const c = document.createElement("canvas");
    c.className = className;
    c.width = 140;
    c.height = 84;
    this.previewCanvases.push({ canvas: c, look, id, unlocked, hat });
    return c;
  }

  private el<K extends keyof HTMLElementTagNameMap>(
    tag: K,
    className?: string,
    text?: string
  ): HTMLElementTagNameMap[K] {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  private makeBtn(label: string, cls: string, onClick: () => void, disabled = false): HTMLButtonElement {
    const btn = this.el("button", `btn ${cls}`, label);
    btn.type = "button";
    btn.disabled = disabled;
    btn.addEventListener("click", () => {
      this.sound.unlock();
      this.sound.syncMusic(this.save.music, this.save.volume);
      this.sfx(SfxId.Click);
      onClick();
    });
    return btn;
  }

  private renderUi(): void {
    this.previewCanvases = [];
    this.mapCanvas = null;
    this.uiRoot.innerHTML = "";
    const isInteractive = this.scene !== Scene.Play;
    this.uiRoot.className = isInteractive ? "ui-root interactive" : "ui-root";

    if (this.scene === Scene.Play) return;

    const backdrop = this.el(
      "div",
      `screen-backdrop${this.scene !== Scene.Menu ? " dim" : ""}`
    );

    switch (this.scene) {
      case Scene.Menu: {
        const stack = this.el("div", "menu-stack");

        const hero = this.el("div", "logo-hero");
        const wordmark = this.el("h1", "chomp-wordmark");
        wordmark.setAttribute("aria-label", "CHOMP");
        const letters = ["C", "H", "O", "M", "P"];
        letters.forEach((ch, idx) => {
          const span = this.el("span", `chomp-letter chomp-letter-${idx}`, ch);
          span.setAttribute("aria-hidden", "true");
          wordmark.appendChild(span);
        });
        const tag = this.el("p", "tagline", "Eat. Grow. Rule the Maldivian Reef.");
        hero.append(wordmark, tag);
        stack.appendChild(hero);

        const panel = this.el("div", "menu-panel");
        if (hasContinue(this.save)) {
          panel.appendChild(
            this.makeBtn("Continue Story", "btn-primary", () => {
              this.timeAttack = false;
              this.endlessMode = false;
              this.score = 0;
              this.lives = 3;
              this.begin(continueLevel(this.save));
            })
          );
        }

        const row1 = this.el("div", "btn-row");
        row1.appendChild(
          this.makeBtn(
            "Play Story",
            hasContinue(this.save) ? "" : "btn-primary",
            () => {
              this.timeAttack = false;
              this.endlessMode = false;
              this.score = 0;
              this.lives = 3;
              this.begin(0);
            }
          )
        );
        row1.appendChild(
          this.makeBtn("Reef Map", "", () => {
            this.mapSel = continueLevel(this.save);
            this.mapView = "map";
            this.go(Scene.Chapters);
          })
        );
        panel.appendChild(row1);

        const row2 = this.el("div", "btn-row");
        row2.appendChild(
          this.makeBtn("Endless Reef", "", () => {
            if (!heroUnlocked(this.save, this.taHero)) this.taHero = 0;
            this.timeAttack = false;
            this.endlessMode = true;
            this.endlessWave = 0;
            this.score = 0;
            this.lives = 3;
            this.hero = this.taHero;
            this.pending = 0;
            this.go(Scene.Story);
          })
        );
        row2.appendChild(
          this.makeBtn("Time Attack", "", () => {
            if (!heroUnlocked(this.save, this.taHero)) this.taHero = 0;
            this.timeAttack = true;
            this.endlessMode = false;
            this.score = 0;
            this.lives = 3;
            this.startLevel(0);
          })
        );
        panel.appendChild(row2);

        // Intruder Boss Climax (Levels 45-60)
        panel.appendChild(
          this.makeBtn("The Intruder Climax (Levels 45-60)", "btn-primary", () => {
            this.timeAttack = false;
            this.endlessMode = false;
            this.score = 0;
            this.lives = 3;
            this.begin(11); // Stage 45 index
          })
        );

        const row3 = this.el("div", "btn-row-3");
        row3.appendChild(
          this.makeBtn("Reef Guide", "btn-ghost", () => {
            this.pauseFrom = Scene.Menu;
            this.go(Scene.ReefGuide);
          })
        );
        row3.appendChild(
          this.makeBtn("Stats", "btn-ghost", () => {
            this.pauseFrom = Scene.Menu;
            this.go(Scene.Stats);
          })
        );
        row3.appendChild(
          this.makeBtn("Settings", "btn-ghost", () => {
            this.pauseFrom = Scene.Menu;
            this.go(Scene.Settings);
          })
        );
        panel.appendChild(row3);

        // 5-Hero Interactive Roster Strip + Customize Button
        const roster = this.el("div", "hero-roster");
        for (let hi = 0; hi < N_HEROES; hi++) {
          const unlocked = heroUnlocked(this.save, hi);
          const selected = hi === this.taHero;
          const card = this.el(
            "button",
            `hero-badge${selected ? " selected" : ""}${unlocked ? "" : " locked"}`
          );
          card.type = "button";
          const look = selected ? this.customLook(hi, 2) : heroLook(hi, 2);
          const c = this.createFishPreviewCanvas(
            "hero-badge-canvas",
            look,
            100 + hi,
            unlocked,
            selected ? this.customHat() : 0
          );
          card.append(c, this.el("span", "hero-badge-name", HEROES[hi].name));
          card.addEventListener("click", () => {
            this.sfx(SfxId.Click);
            this.taHero = hi;
            this.flushSave();
            this.renderUi();
          });
          roster.appendChild(card);
        }
        panel.appendChild(roster);

        const sel = this.el("div", "hero-selector");
        const hInfo = this.el("div", "hero-info");
        const isHeroOpen = heroUnlocked(this.save, this.taHero);
        const hText = this.el("div");
        const hd = HEROES[this.taHero];
        hText.append(
          this.el("div", "hero-name", `${hd.name} · ${hd.ability}`),
          this.el(
            "div",
            "hero-meta",
            isHeroOpen
              ? `${hd.title} (Max ${hd.maxLen}px · Endless / Time Attack)`
              : `Locked · Unlock: ${hd.unlockHint}`
          )
        );
        hInfo.appendChild(hText);
        sel.appendChild(hInfo);
        sel.appendChild(
          this.makeBtn("Customize", "btn-ghost", () => {
            this.pauseFrom = Scene.Menu;
            this.go(Scene.Customize);
          })
        );
        panel.appendChild(sel);

        if (this.save.taBoard[0].score > 0 || this.save.endlessBoard[0].score > 0) {
          const strip = this.el("div", "records-strip");
          if (this.save.taBoard[0].score > 0) {
            strip.appendChild(this.el("span", "", `Best Time Attack: ${this.save.taBoard[0].score}`));
          }
          if (this.save.endlessBoard[0].score > 0) {
            strip.appendChild(this.el("span", "", `Best Endless: ${this.save.endlessBoard[0].score}`));
          }
          panel.appendChild(strip);
        }

        stack.appendChild(panel);
        stack.appendChild(
          this.el(
            "div",
            "controls-bar",
            "Move: Mouse / Touch / WASD · Ability: Space / Right-Click · Mute: M · Pause: P / Esc"
          )
        );
        backdrop.appendChild(stack);
        break;
      }

      case Scene.Chapters: {
        const sel = Math.max(0, Math.min(LEVELS.length - 1, this.mapSel));
        const curLv = LEVELS[sel];
        const card = this.makeModalCard(
          "Maldivian Reef Map",
          this.mapView === "map"
            ? "Tap a golden pearl to select or replay a stage"
            : "Select any unlocked Maldivian reef stage"
        );
        const header = card.querySelector(".modal-header");
        if (header) {
          header.appendChild(
            this.makeBtn(
              this.mapView === "map" ? "Stage Grid" : "Pearl Map",
              "btn-ghost",
              () => {
                this.mapView = this.mapView === "map" ? "grid" : "map";
                this.renderUi();
              }
            )
          );
        }

        if (this.mapView === "map") {
          const mapWrap = this.el("div", "reef-map-wrap");
          const mc = document.createElement("canvas");
          mc.className = "reef-map-canvas";
          mc.width = 780;
          mc.height = 320;
          this.mapCanvas = mc;
          mc.addEventListener("click", (e) => {
            const rect = mc.getBoundingClientRect();
            const mx = ((e.clientX - rect.left) / Math.max(1, rect.width)) * mc.width;
            const my = ((e.clientY - rect.top) / Math.max(1, rect.height)) * mc.height;
            for (let i = 0; i < MAP_NODE_COORDS.length; i++) {
              const nx = MAP_NODE_COORDS[i][0] * mc.width;
              const ny = MAP_NODE_COORDS[i][1] * mc.height;
              if (levelUnlocked(this.save, i) && Math.hypot(mx - nx, my - ny) <= 28) {
                this.sfx(SfxId.Click);
                if (this.mapSel === i) {
                  this.timeAttack = false;
                  this.endlessMode = false;
                  this.score = 0;
                  this.lives = 3;
                  this.begin(i);
                } else {
                  this.mapSel = i;
                  this.renderUi();
                }
                break;
              }
            }
          });
          mapWrap.appendChild(mc);
          card.appendChild(mapWrap);

          const best = this.save.levelBest[sel] ?? 0;
          const stars = this.save.levelStars[sel] ?? 0;
          const tag = curLv.boss > 0 ? " [BOSS]" : curLv.timed > 0 ? " [BONUS]" : "";
          const infoBox = this.el("div", "map-stage-info");
          infoBox.append(
            this.el(
              "div",
              "map-stage-title",
              `Stage ${sel + 1}: ${curLv.name}${tag}${stars > 0 ? `  ${"★".repeat(stars)}` : ""}`
            ),
            this.el(
              "div",
              "map-stage-sub",
              `Hero: ${HEROES[curLv.hero].name} (${HEROES[curLv.hero].ability})${best > 0 ? ` · Best Score: ${best}` : ""}`
            )
          );
          card.appendChild(infoBox);

          const foot = this.el("div", "btn-row-3");
          foot.append(
            this.makeBtn("Back", "btn-ghost", () => this.go(Scene.Menu)),
            this.makeBtn("Customize", "", () => {
              this.pauseFrom = Scene.Chapters;
              this.go(Scene.Customize);
            }),
            this.makeBtn(
              "Play Stage",
              "btn-primary",
              () => {
                this.timeAttack = false;
                this.endlessMode = false;
                this.score = 0;
                this.lives = 3;
                this.begin(sel);
              },
              !levelUnlocked(this.save, sel)
            )
          );
          card.appendChild(foot);
          this.drawTreasureMapCanvas();
        } else {
          const grid = this.el("div", "chapters-grid");
          LEVELS.forEach((lv, i) => {
            const unlocked = levelUnlocked(this.save, i);
            const stars = this.save.levelStars[i] ?? 0;
            const best = this.save.levelBest[i] ?? 0;
            const tag = !unlocked
              ? "Locked"
              : lv.boss > 0
                ? "Boss Fight"
                : lv.timed > 0
                  ? "Bonus"
                  : THEMES[lv.theme].dark
                    ? "Midnight"
                    : HEROES[lv.hero].name;

            const btn = this.el("button", "chapter-card");
            btn.type = "button";
            btn.disabled = !unlocked;
            btn.append(
              this.el("div", "chapter-num", `STAGE ${String(i + 1).padStart(2, "0")} · ${tag}`),
              this.el("div", "chapter-name", unlocked ? lv.name : "Locked Stage"),
              this.el(
                "div",
                "chapter-meta",
                unlocked && best > 0 ? `Best ${best}` : `Hero: ${HEROES[lv.hero].name}`
              )
            );
            if (stars > 0) {
              btn.appendChild(this.el("div", "chapter-stars", "★".repeat(stars)));
            }
            btn.addEventListener("click", () => {
              this.sfx(SfxId.Click);
              this.timeAttack = false;
              this.endlessMode = false;
              this.score = 0;
              this.lives = 3;
              this.begin(i);
            });
            grid.appendChild(btn);
          });
          const body = this.el("div", "scroll-body");
          body.appendChild(grid);
          card.appendChild(body);
          card.appendChild(this.makeBtn("Back", "btn-ghost", () => this.go(Scene.Menu)));
        }

        backdrop.appendChild(card);
        break;
      }

      case Scene.Customize: {
        const prevHero = heroUnlocked(this.save, this.taHero) ? this.taHero : 0;
        const card = this.makeModalCard(
          "Customize Hero",
          `Personalize ${HEROES[prevHero].name}'s reef look & hat`,
          "medium"
        );

        const stage = this.el("div", "customize-preview-stage");
        const prevCanvas = this.createFishPreviewCanvas(
          "customize-fish-canvas",
          this.customLook(prevHero, this.custTier),
          777,
          true,
          this.customHat()
        );
        prevCanvas.width = 210;
        prevCanvas.height = 110;
        stage.appendChild(prevCanvas);
        stage.appendChild(
          this.makeBtn(`Preview Size: Tier ${this.custTier}`, "btn-ghost", () => {
            this.custTier = ((this.custTier % 3) + 1) as 1 | 2 | 3;
            this.renderUi();
          })
        );
        card.appendChild(stage);

        const rows: Array<{
          label: string;
          val: string;
          swatch?: string;
          step: (delta: number) => void;
        }> = [
          {
            label: "Body",
            val: BODY_COLS[this.save.heroBody % BODY_COLS.length][1],
            swatch: BODY_COLS[this.save.heroBody % BODY_COLS.length][0],
            step: (d) => {
              this.save.heroBody = (this.save.heroBody + BODY_COLS.length + d) % BODY_COLS.length;
            },
          },
          {
            label: "Belly",
            val: BELLY_COLS[this.save.heroBelly % BELLY_COLS.length][1],
            swatch: BELLY_COLS[this.save.heroBelly % BELLY_COLS.length][0],
            step: (d) => {
              this.save.heroBelly = (this.save.heroBelly + BELLY_COLS.length + d) % BELLY_COLS.length;
            },
          },
          {
            label: "Fins",
            val: FIN_COLS[this.save.heroFin % FIN_COLS.length][1],
            swatch: FIN_COLS[this.save.heroFin % FIN_COLS.length][0],
            step: (d) => {
              this.save.heroFin = (this.save.heroFin + FIN_COLS.length + d) % FIN_COLS.length;
            },
          },
          {
            label: "Pattern",
            val: PATTERN_NAMES[this.save.heroPattern % PATTERN_NAMES.length],
            step: (d) => {
              this.save.heroPattern =
                (this.save.heroPattern + PATTERN_NAMES.length + d) % PATTERN_NAMES.length;
            },
          },
          {
            label: "Shape",
            val: STYLE_NAMES[this.save.heroStyle % STYLE_NAMES.length],
            step: (d) => {
              this.save.heroStyle =
                (this.save.heroStyle + STYLE_NAMES.length + d) % STYLE_NAMES.length;
            },
          },
          {
            label: "Hat",
            val: HAT_NAMES[this.save.heroHat % HAT_NAMES.length],
            step: (d) => {
              this.save.heroHat = (this.save.heroHat + HAT_NAMES.length + d) % HAT_NAMES.length;
            },
          },
        ];

        const grid = this.el("div", "customize-grid");
        for (const r of rows) {
          const row = this.el("div", "customize-row");
          row.appendChild(
            this.makeBtn("<", "btn-ghost", () => {
              this.save.heroCustom = true;
              r.step(-1);
              this.flushSave();
              this.renderUi();
            })
          );
          const mid = this.el("div", "customize-val");
          if (r.swatch && this.save.heroCustom) {
            const dot = document.createElement("canvas");
            dot.className = "customize-swatch";
            dot.width = 16;
            dot.height = 16;
            const dctx = dot.getContext("2d");
            if (dctx) {
              dctx.fillStyle = "#090d16";
              dctx.fillRect(0, 0, 16, 16);
              dctx.fillStyle = r.swatch;
              dctx.fillRect(2, 2, 12, 12);
              dctx.fillStyle = "rgba(255,255,255,0.35)";
              dctx.fillRect(2, 2, 12, 2);
            }
            mid.appendChild(dot);
          }
          mid.appendChild(
            this.el("span", "", `${r.label}: ${this.save.heroCustom ? r.val : "Default"}`)
          );
          row.appendChild(mid);
          row.appendChild(
            this.makeBtn(">", "btn-ghost", () => {
              this.save.heroCustom = true;
              r.step(1);
              this.flushSave();
              this.renderUi();
            })
          );
          grid.appendChild(row);
        }
        card.appendChild(grid);

        const foot = this.el("div", "btn-row-3");
        foot.append(
          this.makeBtn("Randomize", "", () => {
            this.save.heroCustom = true;
            this.save.heroBody = Math.floor(Math.random() * BODY_COLS.length);
            this.save.heroBelly = Math.floor(Math.random() * BELLY_COLS.length);
            this.save.heroFin = Math.floor(Math.random() * FIN_COLS.length);
            this.save.heroPattern = Math.floor(Math.random() * PATTERN_NAMES.length);
            this.save.heroStyle = Math.floor(Math.random() * STYLE_NAMES.length);
            this.save.heroHat = Math.floor(Math.random() * HAT_NAMES.length);
            this.flushSave();
            this.renderUi();
          }),
          this.makeBtn("Reset Default", "btn-ghost", () => {
            this.save.heroCustom = false;
            this.save.heroBody = 0;
            this.save.heroBelly = 0;
            this.save.heroFin = 0;
            this.save.heroPattern = 0;
            this.save.heroStyle = 0;
            this.save.heroHat = 0;
            this.flushSave();
            this.renderUi();
          }),
          this.makeBtn("Done", "btn-primary", () => {
            this.flushSave();
            this.go(this.pauseFrom === Scene.Chapters ? Scene.Chapters : Scene.Menu);
          })
        );
        card.appendChild(foot);
        backdrop.appendChild(card);
        break;
      }

      case Scene.Story: {
        const victory = this.pending >= LEVELS.length;
        const endlessIntro = this.endlessMode && this.pending === 0;
        const raw = victory
          ? VICTORY_STORY
          : endlessIntro
            ? ENDLESS_LEVEL.story
            : LEVELS[this.pending].story;
        const [title, bodyText] = raw.split("|");
        const card = this.makeModalCard(title, undefined, "medium");

        const stage = this.el("div", "story-hero-stage");
        const heroIds = victory ? [0, 1, 2, 3, 4] : [endlessIntro ? this.taHero : LEVELS[this.pending].hero];
        heroIds.forEach((hId) => {
          stage.appendChild(
            this.createFishPreviewCanvas(
              "story-fish-canvas",
              this.customLook(hId, 3),
              200 + hId,
              true,
              this.customHat()
            )
          );
        });
        card.appendChild(stage);

        if (!victory) {
          const hd = HEROES[heroIds[0]];
          card.appendChild(
            this.el("p", "story-sub", `${hd.name} ${hd.title} · Ability: ${hd.ability}`)
          );
        }
        card.appendChild(this.el("p", "story-body", bodyText ?? ""));
        card.appendChild(
          this.makeBtn("Continue", "btn-primary", () => this.advanceStory())
        );
        backdrop.appendChild(card);
        break;
      }

      case Scene.Paused: {
        const card = this.makeModalCard("Paused", this.curLevel().name, "narrow");
        card.appendChild(this.makeBtn("Resume", "btn-primary", () => this.go(Scene.Play)));
        card.appendChild(
          this.makeBtn("Reef Guide", "", () => {
            this.pauseFrom = Scene.Paused;
            this.go(Scene.ReefGuide);
          })
        );
        card.appendChild(
          this.makeBtn("Stats", "", () => {
            this.pauseFrom = Scene.Paused;
            this.go(Scene.Stats);
          })
        );
        card.appendChild(
          this.makeBtn("Settings", "", () => {
            this.pauseFrom = Scene.Paused;
            this.go(Scene.Settings);
          })
        );
        card.appendChild(
          this.makeBtn("Main Menu", "btn-ghost", () => {
            this.flushSave();
            this.fish = [];
            this.endlessMode = false;
            this.go(Scene.Menu);
          })
        );
        backdrop.appendChild(card);
        break;
      }

      case Scene.ReefGuide: {
        const foundCount = this.save.discoveredIds.length;
        const card = this.makeModalCard(
          "Maldivian Reef Guide",
          `${foundCount} of ${SPECIES_COUNT} species catalogued (iNaturalist Maldives)`
        );

        const tabs = this.el("div", "guide-tabs");
        const tabLabels: Array<[0 | 1 | 2 | 3 | 4, string]> = [
          [0, "All Species"],
          [1, "Tier 1 · Fry"],
          [2, "Tier 2 · Reef"],
          [3, "Tier 3 · Hunter"],
          [4, "Tier 4 · Apex"],
        ];
        for (const [tierVal, label] of tabLabels) {
          const tb = this.el(
            "button",
            `guide-tab${this.guideFilter === tierVal ? " active" : ""}`,
            label
          );
          tb.type = "button";
          tb.addEventListener("click", () => {
            this.sfx(SfxId.Click);
            this.guideFilter = tierVal;
            this.renderUi();
          });
          tabs.appendChild(tb);
        }
        card.appendChild(tabs);

        const body = this.el("div", "scroll-body");
        const grid = this.el("div", "guide-grid");
        SPECIES.forEach((sp) => {
          if (this.guideFilter !== 0 && sp.tier !== this.guideFilter) return;
          const discovered = this.save.discoveredIds.includes(sp.id) || sp.id >= 39;
          const entry = this.el("div", `guide-card${discovered ? "" : " undiscovered"}`);
          entry.appendChild(
            this.createFishPreviewCanvas("guide-thumb", sp.look, sp.id, discovered)
          );
          const info = this.el("div", "guide-info");
          info.append(
            this.el("div", "guide-common", discovered ? sp.common : "Undiscovered Species"),
            this.el("div", "guide-sci", discovered ? sp.scientific : `Tier ${sp.tier} Maldivian Fish`),
            this.el(
              "div",
              "guide-meta",
              discovered
                ? `Tier ${sp.tier}${sp.poison ? " · Toxic" : sp.ambient ? " · Ambient" : ""} · Eaten ${this.save.speciesEaten[sp.id] ?? 0}`
                : "Eat this species in the reef to unlock"
            )
          );
          entry.appendChild(info);
          grid.appendChild(entry);
        });
        body.appendChild(grid);
        card.appendChild(body);
        card.appendChild(
          this.makeBtn("Back", "btn-ghost", () =>
            this.go(this.pauseFrom === Scene.Paused ? Scene.Paused : Scene.Menu)
          )
        );
        backdrop.appendChild(card);
        break;
      }

      case Scene.Stats: {
        const card = this.makeModalCard("Stats & Records", "Lifetime Maldivian reef progress");
        const body = this.el("div", "scroll-body");

        const statsGrid = this.el("div", "stats-grid");
        const kpis: Array<[string, string]> = [
          ["Fish Eaten", String(this.save.fishEaten)],
          ["Play Time", formatPlayTime(this.save.playTime)],
          ["Bosses Beaten", String(this.save.bossesBeaten)],
          ["Species Found", `${this.save.discoveredIds.length} / ${SPECIES_COUNT}`],
        ];
        for (const [lbl, val] of kpis) {
          const box = this.el("div", "stat-box");
          box.append(this.el("div", "stat-label", lbl), this.el("div", "stat-value", val));
          statsGrid.appendChild(box);
        }
        body.appendChild(statsGrid);

        const boards = this.el("div", "boards-split");
        const makeBoard = (title: string, entries: Array<{ score: number; at: number }>) => {
          const sec = this.el("div", "board-section");
          sec.appendChild(this.el("h3", "", title));
          const list = this.el("ul", "board-list");
          for (let i = 0; i < N_BOARD; i++) {
            const e = entries[i];
            const li = this.el("li", "board-item");
            li.append(
              this.el("span", "", e && e.score > 0 ? `#${i + 1} · ${e.score}` : `#${i + 1} · —`),
              this.el("span", "", e && e.score > 0 ? formatDate(e.at) : "")
            );
            list.appendChild(li);
          }
          sec.appendChild(list);
          return sec;
        };
        boards.append(
          makeBoard("Time Attack Top 5", this.save.taBoard),
          makeBoard("Endless Reef Top 5", this.save.endlessBoard)
        );
        body.appendChild(boards);

        const storySec = this.el("div", "board-section");
        storySec.appendChild(this.el("h3", "", "Story Stage Records"));
        const storyList = this.el("ul", "board-list story-records-grid");
        LEVELS.forEach((lv, i) => {
          const best = this.save.levelBest[i] ?? 0;
          const stars = this.save.levelStars[i] ?? 0;
          const unlocked = levelUnlocked(this.save, i);
          const li = this.el("li", "board-item");
          li.append(
            this.el("span", "", `${i + 1}. ${unlocked ? lv.name : "Locked"}`),
            this.el(
              "span",
              "",
              best > 0 ? `${best}${stars > 0 ? ` · ${"★".repeat(stars)}` : ""}` : "—"
            )
          );
          storyList.appendChild(li);
        });
        storySec.appendChild(storyList);
        body.appendChild(storySec);

        card.appendChild(body);
        card.appendChild(this.makeBtn("Back", "btn-ghost", () => this.go(this.pauseFrom)));
        backdrop.appendChild(card);
        break;
      }

      case Scene.Settings: {
        const card = this.makeModalCard("Settings", "Audio, controls, and save data", "narrow");
        const list = this.el("div", "settings-list");
        list.appendChild(
          this.makeBtn(`Sound Effects: ${this.save.sound ? "ON" : "OFF"}`, "", () => {
            this.save.sound = !this.save.sound;
            this.flushSave();
            this.renderUi();
          })
        );
        list.appendChild(
          this.makeBtn(`Lagoon Music: ${this.save.music ? "ON" : "OFF"}`, "", () => {
            this.save.music = !this.save.music;
            this.sound.syncMusic(this.save.music, this.save.volume);
            this.flushSave();
            this.renderUi();
          })
        );

        const volRow = this.el("div", "volume-row");
        volRow.appendChild(this.el("span", "volume-label", `Volume: ${this.save.volume}%`));
        const vc = this.el("div", "volume-controls");
        vc.appendChild(
          this.makeBtn("-", "btn-ghost", () => {
            this.save.volume = Math.max(0, this.save.volume - 10);
            this.sound.syncMusic(this.save.music, this.save.volume);
            this.flushSave();
            this.renderUi();
          })
        );
        vc.appendChild(
          this.makeBtn("+", "btn-ghost", () => {
            this.save.volume = Math.min(100, this.save.volume + 10);
            this.sound.syncMusic(this.save.music, this.save.volume);
            this.flushSave();
            this.renderUi();
          })
        );
        volRow.appendChild(vc);
        list.appendChild(volRow);

        list.appendChild(
          this.makeBtn(`Visual: ${this.save.pixelArt ? "16-bit Pixel" : "Glossy Cartoon"}`, "", () => {
            this.save.pixelArt = !this.save.pixelArt;
            setVectorArt(!this.save.pixelArt);
            this.flushSave();
            this.renderUi();
          })
        );
        list.appendChild(
          this.makeBtn(`On-Screen Joystick: ${this.save.joystick ? "ON" : "OFF"}`, "", () => {
            this.save.joystick = !this.save.joystick;
            this.flushSave();
            this.renderUi();
          })
        );
        list.appendChild(
          this.makeBtn(
            `Controls: ${this.save.leftHanded ? "Left-Handed" : "Right-Handed"}`,
            "",
            () => {
              this.save.leftHanded = !this.save.leftHanded;
              this.flushSave();
              this.renderUi();
            }
          )
        );

        // Joystick Size & Position customizers
        const joyScaleRow = this.el("div", "volume-row");
        joyScaleRow.appendChild(this.el("span", "volume-label", `Joystick Size: ${Math.round(this.save.joyScale * 100)}%`));
        const jsc = this.el("div", "volume-controls");
        jsc.appendChild(
          this.makeBtn("-", "btn-ghost", () => {
            this.save.joyScale = Math.max(0.7, Number((this.save.joyScale - 0.1).toFixed(1)));
            this.flushSave();
            this.renderUi();
          })
        );
        jsc.appendChild(
          this.makeBtn("+", "btn-ghost", () => {
            this.save.joyScale = Math.min(1.6, Number((this.save.joyScale + 0.1).toFixed(1)));
            this.flushSave();
            this.renderUi();
          })
        );
        joyScaleRow.appendChild(jsc);
        list.appendChild(joyScaleRow);

        const joyPosRow = this.el("div", "volume-row");
        joyPosRow.appendChild(this.el("span", "volume-label", `Joystick Offset X/Y: ${this.save.joyPosX}, ${this.save.joyPosY}`));
        const jpc = this.el("div", "volume-controls");
        jpc.appendChild(
          this.makeBtn("Left", "btn-ghost", () => {
            this.save.joyPosX -= 15;
            this.flushSave();
            this.renderUi();
          })
        );
        jpc.appendChild(
          this.makeBtn("Right", "btn-ghost", () => {
            this.save.joyPosX += 15;
            this.flushSave();
            this.renderUi();
          })
        );
        jpc.appendChild(
          this.makeBtn("Up", "btn-ghost", () => {
            this.save.joyPosY -= 15;
            this.flushSave();
            this.renderUi();
          })
        );
        jpc.appendChild(
          this.makeBtn("Down", "btn-ghost", () => {
            this.save.joyPosY += 15;
            this.flushSave();
            this.renderUi();
          })
        );
        joyPosRow.appendChild(jpc);
        list.appendChild(joyPosRow);

        // Special Skill Button Size & Position customizers
        const abScaleRow = this.el("div", "volume-row");
        abScaleRow.appendChild(this.el("span", "volume-label", `Skill Button Size: ${Math.round(this.save.abScale * 100)}%`));
        const asc = this.el("div", "volume-controls");
        asc.appendChild(
          this.makeBtn("-", "btn-ghost", () => {
            this.save.abScale = Math.max(0.7, Number((this.save.abScale - 0.1).toFixed(1)));
            this.flushSave();
            this.renderUi();
          })
        );
        asc.appendChild(
          this.makeBtn("+", "btn-ghost", () => {
            this.save.abScale = Math.min(1.6, Number((this.save.abScale + 0.1).toFixed(1)));
            this.flushSave();
            this.renderUi();
          })
        );
        abScaleRow.appendChild(asc);
        list.appendChild(abScaleRow);

        const abPosRow = this.el("div", "volume-row");
        abPosRow.appendChild(this.el("span", "volume-label", `Skill Offset X/Y: ${this.save.abPosX}, ${this.save.abPosY}`));
        const apc = this.el("div", "volume-controls");
        apc.appendChild(
          this.makeBtn("Left", "btn-ghost", () => {
            this.save.abPosX -= 15;
            this.flushSave();
            this.renderUi();
          })
        );
        apc.appendChild(
          this.makeBtn("Right", "btn-ghost", () => {
            this.save.abPosX += 15;
            this.flushSave();
            this.renderUi();
          })
        );
        apc.appendChild(
          this.makeBtn("Up", "btn-ghost", () => {
            this.save.abPosY -= 15;
            this.flushSave();
            this.renderUi();
          })
        );
        apc.appendChild(
          this.makeBtn("Down", "btn-ghost", () => {
            this.save.abPosY += 15;
            this.flushSave();
            this.renderUi();
          })
        );
        abPosRow.appendChild(apc);
        list.appendChild(abPosRow);
        list.appendChild(
          this.makeBtn(`Vibration: ${this.save.vibrate ? "ON" : "OFF"}`, "", () => {
            this.save.vibrate = !this.save.vibrate;
            this.flushSave();
            if (this.save.vibrate) this.buzz(25);
            this.renderUi();
          })
        );
        list.appendChild(
          this.makeBtn("Reset Save Data", "btn-danger", () => this.go(Scene.ConfirmReset))
        );
        card.appendChild(list);
        card.appendChild(
          this.makeBtn("Back", "btn-ghost", () => {
            this.flushSave();
            this.go(this.pauseFrom);
          })
        );
        backdrop.appendChild(card);
        break;
      }

      case Scene.ConfirmReset: {
        const card = this.makeModalCard(
          "Reset Save Data?",
          "This erases story progress, high scores, and your Reef Guide.",
          "narrow"
        );
        const row = this.el("div", "btn-row");
        row.appendChild(
          this.makeBtn("Yes, Reset", "btn-danger", () => {
            this.save = resetSave();
            this.taHero = 0;
            this.sfx(SfxId.Die);
            this.go(Scene.Settings);
          })
        );
        row.appendChild(this.makeBtn("Cancel", "btn-ghost", () => this.go(Scene.Settings)));
        card.appendChild(row);
        backdrop.appendChild(card);
        break;
      }

      case Scene.LevelDone: {
        const lv = this.curLevel();
        const levelScore = Math.max(0, this.score - this.levelStart);
        const stars = Math.max(1, this.save.levelStars[this.level] ?? 1);
        const card = this.makeModalCard("Level Clear!", lv.name, "narrow");
        const sum = this.el("div", "summary-stats");
        sum.append(
          this.el("div", "summary-stars", "★".repeat(stars)),
          this.el("div", "summary-score", `Score ${levelScore}`),
          this.el("div", "modal-subtitle", `Total Score: ${this.score}`)
        );
        card.appendChild(sum);
        card.appendChild(
          this.makeBtn("Continue", "btn-primary", () => {
            const next = this.level + 1;
            if (next >= LEVELS.length) {
              this.pending = LEVELS.length;
              this.fish = [];
              this.go(Scene.Story);
            } else {
              this.begin(next);
            }
          })
        );
        backdrop.appendChild(card);
        break;
      }

      case Scene.GameOver: {
        const taEnd = this.timeAttack && this.lives > 0;
        const card = this.makeModalCard(taEnd ? "Time Up!" : "Game Over", undefined, "narrow");
        const sum = this.el("div", "summary-stats");
        sum.appendChild(this.el("div", "summary-score", `Score ${this.score}`));
        if (this.timeAttack) {
          sum.appendChild(this.el("div", "modal-subtitle", `Best Time Attack: ${this.save.taBoard[0].score}`));
        }
        if (this.endlessMode) {
          sum.appendChild(this.el("div", "modal-subtitle", `Best Endless: ${this.save.endlessBoard[0].score}`));
        }
        card.appendChild(sum);
        const row = this.el("div", "btn-row");
        row.appendChild(
          this.makeBtn("Retry", "btn-primary", () => {
            this.lives = 3;
            if (this.timeAttack) {
              this.score = 0;
              this.endlessMode = false;
              this.startLevel(0);
            } else if (this.endlessMode) {
              this.score = 0;
              this.endlessWave = 0;
              this.startLevel(0);
            } else {
              this.score = this.levelStart;
              this.startLevel(this.level);
            }
          })
        );
        row.appendChild(
          this.makeBtn("Main Menu", "btn-ghost", () => {
            this.flushSave();
            this.fish = [];
            this.go(Scene.Menu);
          })
        );
        card.appendChild(row);
        backdrop.appendChild(card);
        break;
      }

      case Scene.Victory: {
        const card = this.makeModalCard("The Crown Shines Again!", "Thanks for playing CHOMP", "narrow");
        const sum = this.el("div", "summary-stats");
        sum.append(
          this.el("div", "summary-stars", "★★★"),
          this.el("div", "summary-score", `Final Score ${this.score}`)
        );
        card.appendChild(sum);
        card.appendChild(
          this.makeBtn("Main Menu", "btn-primary", () => {
            this.flushSave();
            this.go(Scene.Menu);
          })
        );
        backdrop.appendChild(card);
        break;
      }
    }

    this.uiRoot.appendChild(backdrop);
  }

  private makeModalCard(title: string, subtitle?: string, widthClass = ""): HTMLElement {
    const card = this.el("div", `modal-card ${widthClass}`.trim());
    const header = this.el("div", "modal-header");
    const wrap = this.el("div", "modal-title-wrap");
    const icon = this.createFishPreviewCanvas(
      "modal-emblem-canvas",
      this.customLook(this.hero, 1),
      900 + this.hero,
      true,
      this.customHat()
    );
    const titles = this.el("div");
    titles.appendChild(this.el("h2", "modal-title", title));
    if (subtitle) titles.appendChild(this.el("p", "modal-subtitle", subtitle));
    wrap.append(icon, titles);
    header.appendChild(wrap);
    card.appendChild(header);
    return card;
  }
}
