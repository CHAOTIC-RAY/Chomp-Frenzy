import clips from '../swimClips.json';
import {
  drawBodyAndFace,
  drawDorsalFin,
  drawPectoralFin,
  drawTailFin,
  getFishGeometry,
  getFishOutlineWeights,
} from '../fishPainter';
import { applyFishName, DEFAULT_FISH_NAME } from '../platform';
import { getStoryMapConfig } from '../storyCampaign';
import { CutsceneBeat, FishCatalogEntry, LevelConfig } from '../types';

export interface StoryCutsceneCallbacks {
  onComplete: () => void;
  onClickSfx?: () => void;
}

const OUTLINE = '#101C3A';

const SPEAKER_COLORS: Record<string, string> = {
  NARRATOR: '#FFE047',
  PIP: '#4EE1FF',
  MARLO: '#6BFF8A',
  'OLD PINCH': '#FF9E57',
  NOVA: '#9BF9FF',
  DOT: '#FFE66B',
  'TUNA CAPTAIN': '#73C2FF',
  'LORD RAZORFIN': '#FF5C8A',
  'CRYSTAL LEVIATHAN': '#7CF8FF',
  'EMPEROR KRAKEN': '#FFD84D',
  ORACLE: '#E5B8FF',
};

const BIOME_BG_PATHS: Record<number, string> = {
  1: 'assets/backgrounds/cutscene_lagoon.png',
  2: 'assets/backgrounds/cutscene_seagrass.png',
  3: 'assets/backgrounds/cutscene_coral_reef.png',
  4: 'assets/backgrounds/bg_kelp.png',
  5: 'assets/backgrounds/cutscene_shipwreck.png',
  6: 'assets/backgrounds/cutscene_open_ocean.png',
  7: 'assets/backgrounds/cutscene_frozen.png',
  8: 'assets/backgrounds/cutscene_toxic.png',
  9: 'assets/backgrounds/bg_abyss.png',
  10: 'assets/backgrounds/cutscene_lair.png',
  11: 'assets/backgrounds/bg_ruins.png',
  12: 'assets/backgrounds/bg_clockwork.png',
};

const SPRITE_PATHS: Record<string, string> = {
  pip: 'assets/sprites/player_fish.png',
  youngGull: 'assets/swim/young-swooper.webp',
  adultGull: 'assets/swim/adult-swooper.webp',
  marlo: 'assets/sprites/seahorse.png',
  clownfish: 'assets/sprites/clownfish.png',
  minnow: 'assets/sprites/minnow.png',
  powder_tang: 'assets/sprites/powder_tang.png',
  butterflyfish: 'assets/sprites/butterflyfish.png',
  angelfish: 'assets/sprites/angelfish.png',
  pufferfish: 'assets/sprites/pufferfish.png',
  barracuda: 'assets/sprites/barracuda.png',
  shark: 'assets/sprites/shark.png',
  octopus: 'assets/sprites/octopus.png',
  boss_tyrant: 'assets/sprites/boss_tyrant.png',
  boss_sub: 'assets/sprites/boss_sub.png',
  pearl: 'assets/sprites/pearl.png',
  shipwreck_prop: 'assets/sprites/shipwreck_prop.png',
};

// Reusable rigged Vector Toon FishCatalogEntry templates for story cast & schoolmates
function makeRigEntry(
  id: string,
  bodyShape: FishCatalogEntry['bodyShape'],
  tailStyle: FishCatalogEntry['tailStyle'],
  finStyle: FishCatalogEntry['finStyle'],
  pattern: FishCatalogEntry['pattern'],
  palette: FishCatalogEntry['palette'],
  predator = false,
  targetHeightPx = 68,
  bioluminescent = false
): FishCatalogEntry {
  return {
    dexNumber: 101,
    id,
    isBaseRaster: false,
    label: id,
    bio: '',
    biomeIds: [1],
    tier: predator ? 2 : 1,
    predator,
    statusEffect: 'none',
    score: 20,
    growth: 10,
    targetHeightPx,
    speedMin: 100,
    speedMax: 150,
    chaseSpeed: 0,
    detectRadius: 0,
    loseInterestRadius: 0,
    bodyShape,
    tailStyle,
    finStyle,
    pattern,
    palette,
    bioluminescent,
  };
}

const RIG_CAST: Record<string, FishCatalogEntry> = {
  dot: makeRigEntry('dot', 'reef_oval', 'fan', 'wave', 'spots', {
    name: 'Dot Gold',
    bodyHex: 0xffd84d,
    bodyCss: '#FFD84D',
    accentHex: 0xff7a45,
    accentCss: '#FF7A45',
    bellyHex: 0xfff8cc,
    bellyCss: '#FFF8CC',
    finHex: 0xffa62b,
    finCss: '#FFA62B',
    glowHex: 0xffe875,
    glowCss: '#FFE875',
  }),
  school_coral: makeRigEntry('school_coral', 'reef_oval', 'fan', 'wave', 'stripes', {
    name: 'Coral Sunset',
    bodyHex: 0xff7a59,
    bodyCss: '#FF7A59',
    accentHex: 0xfff08a,
    accentCss: '#FFF08A',
    bellyHex: 0xffd7c4,
    bellyCss: '#FFD7C4',
    finHex: 0xe64566,
    finCss: '#E64566',
    glowHex: 0xffb38a,
    glowCss: '#FFB38A',
  }),
  school_pink: makeRigEntry('school_pink', 'butterfly_kite', 'forked', 'sail', 'chevron', {
    name: 'Anemone Magenta',
    bodyHex: 0xff74b8,
    bodyCss: '#FF74B8',
    accentHex: 0xfff078,
    accentCss: '#FFF078',
    bellyHex: 0xffd9ec,
    bellyCss: '#FFD9EC',
    finHex: 0xd93b8a,
    finCss: '#D93B8A',
    glowHex: 0xff94ea,
    glowCss: '#FF94EA',
  }),
  school_aqua: makeRigEntry('school_aqua', 'tang_disc', 'forked', 'wave', 'sunburst', {
    name: 'Atoll Aqua',
    bodyHex: 0x45d8ff,
    bodyCss: '#45D8FF',
    accentHex: 0xffe44d,
    accentCss: '#FFE44D',
    bellyHex: 0xd4f8ff,
    bellyCss: '#D4F8FF',
    finHex: 0x1a8fd9,
    finCss: '#1A8FD9',
    glowHex: 0x8cf4ff,
    glowCss: '#8CF4FF',
  }),
  snapper: makeRigEntry(
    'snapper',
    'trigger_wedge',
    'forked',
    'spiky',
    'stripes',
    {
      name: 'Crimson Snapper',
      bodyHex: 0xe83b5c,
      bodyCss: '#E83B5C',
      accentHex: 0xffd15c,
      accentCss: '#FFD15C',
      bellyHex: 0xffc2ce,
      bellyCss: '#FFC2CE',
      finHex: 0xa61d40,
      finCss: '#A61D40',
      glowHex: 0xff7a96,
      glowCss: '#FF7A96',
    },
    true,
    82
  ),
  tuna: makeRigEntry(
    'tuna',
    'shark_torpedo',
    'crescent',
    'stubby',
    'gradient',
    {
      name: 'Ocean Tuna',
      bodyHex: 0x2e8eff,
      bodyCss: '#2E8EFF',
      accentHex: 0x7df9ff,
      accentCss: '#7DF9FF',
      bellyHex: 0xdcf4ff,
      bellyCss: '#DCF4FF',
      finHex: 0x1752b8,
      finCss: '#1752B8',
      glowHex: 0x73e8ff,
      glowCss: '#73E8FF',
    },
    false,
    86
  ),
  angler: makeRigEntry(
    'angler',
    'lantern_deep',
    'ribbon',
    'spiky',
    'biolum',
    {
      name: 'Abyssal Angler',
      bodyHex: 0x5c36a8,
      bodyCss: '#5C36A8',
      accentHex: 0x6bffea,
      accentCss: '#6BFFEA',
      bellyHex: 0x9c82d9,
      bellyCss: '#9C82D9',
      finHex: 0x351b70,
      finCss: '#351B70',
      glowHex: 0x6bffea,
      glowCss: '#6BFFEA',
    },
    true,
    98,
    true
  ),
  sludge_beast: makeRigEntry(
    'sludge_beast',
    'trigger_wedge',
    'spade',
    'spiky',
    'spots',
    {
      name: 'Sludge Mutant',
      bodyHex: 0x80d926,
      bodyCss: '#80D926',
      accentHex: 0xeaff6b,
      accentCss: '#EAFF6B',
      bellyHex: 0xd9ff9e,
      bellyCss: '#D9FF9E',
      finHex: 0x458014,
      finCss: '#458014',
      glowHex: 0xa6ff4d,
      glowCss: '#A6FF4D',
    },
    true,
    108,
    true
  ),
};

export class StoryCutsceneOverlay {
  private root: HTMLDivElement;
  private styleEl: HTMLStyleElement;
  private headerEl: HTMLDivElement;
  private subbarEl: HTMLDivElement;
  private badgeEl: HTMLSpanElement;
  private titleEl: HTMLDivElement;
  private dotsEl: HTMLDivElement;
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private speakerEl: HTMLSpanElement;
  private subtitleEl: HTMLDivElement;
  private nextBtn: HTMLButtonElement;
  private skipBtn: HTMLButtonElement;

  private callbacks: StoryCutsceneCallbacks;
  private visible = false;
  private currentLevel: LevelConfig | null = null;
  private beats: CutsceneBeat[] = [];
  private beatIndex = 0;

  private readonly panels = new Map<string, HTMLImageElement>();
  private finale = false;
  private readonly endingPanels = ['84-2', 'return-tide', 'homecoming'];
  private readonly openingPanels = [
    ['first-light', 'first-bite'],
    ['meet-at-the-arch', 'through-the-arch'],
  ];
  private keyHandler: (e: KeyboardEvent) => void;
  private resizeHandler: () => void;

  private swimImages = new Map<string, HTMLImageElement>();
  private bgImages = new Map<number, HTMLImageElement>();
  private spriteImages = new Map<string, HTMLImageElement>();

  constructor(callbacks: StoryCutsceneCallbacks) {
    this.callbacks = callbacks;


    this.styleEl = document.createElement('style');
    this.styleEl.textContent = `
      .chomp-cutscene-backdrop {
        position: fixed;
        inset: 0;
        width: 100vw;
        height: 100dvh;
        z-index: 940;
        display: none;
        background: #062845;
        font-family: 'VarelaRound', sans-serif;
        pointer-events: auto;
        overflow: hidden;
      }
      .chomp-cutscene-backdrop.open {
        display: block;
      }
      .chomp-cutscene-stage {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        cursor: pointer;
        overflow: hidden;
      }
      .chomp-cutscene-canvas {
        display: block;
        width: 100%;
        height: 100%;
      }
      @media (prefers-reduced-motion: no-preference) {
        .chomp-finale .chomp-cutscene-stage::after {
          content: '';
          position: absolute;
          inset: 0;
          pointer-events: none;
          background-image: radial-gradient(circle, #fff6b5 1px, #ffdf7b60 2px, transparent 5px),
            radial-gradient(circle, white 1px, transparent 2px);
          background-size: 191px 251px, 113px 173px;
          animation: chomp-tide 12s linear infinite;
        }
        @keyframes chomp-tide {
          to { background-position: 0 -251px, 0 -346px; }
        }
      }
      .chomp-cutscene-header {
        position: absolute;
        top: 0;
        left: 0;
        right: 0;
        z-index: 10;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        padding: max(10px, env(safe-area-inset-top)) 18px 10px;
        background:
          repeating-linear-gradient(
            180deg,
            rgba(62, 30, 12, 0.14) 0px,
            rgba(62, 30, 12, 0.14) 3px,
            transparent 3px,
            transparent 24px
          ),
          linear-gradient(180deg, #b5733c 0%, #864d24 100%);
        border-bottom: 4px solid #2e1608;
        box-shadow: 0 5px 0 rgba(20, 9, 3, 0.45), inset 0 3px 0 rgba(255, 224, 178, 0.28);
        flex-wrap: wrap;
        color: #fff6e5;
      }
      .chomp-cutscene-head-left {
        display: flex;
        align-items: center;
        gap: 10px;
        flex-wrap: wrap;
        min-width: 0;
      }
      .chomp-cutscene-badge {
        padding: 4px 12px;
        border-radius: 999px;
        background: #3d1e0c;
        border: 2.5px solid #2e1608;
        font-family: 'LilitaOne', sans-serif;
        font-size: clamp(11px, 1.8vw, 14px);
        letter-spacing: 0.4px;
        color: #4EE1FF;
        white-space: nowrap;
        box-shadow: inset 0 2px 0 rgba(255, 255, 255, 0.08);
      }
      .chomp-cutscene-title {
        font-family: 'LilitaOne', sans-serif;
        font-size: clamp(18px, 2.8vw, 28px);
        color: #FFE66B;
        text-shadow: 0 3px 0 #2e1608, -1.5px -1.5px 0 #2e1608, 1.5px -1.5px 0 #2e1608, -1.5px 1.5px 0 #2e1608, 1.5px 1.5px 0 #2e1608;
      }
      .chomp-cutscene-head-right {
        display: flex;
        align-items: center;
        gap: 12px;
      }
      .chomp-cutscene-dots {
        display: flex;
        align-items: center;
        gap: 7px;
      }
      .chomp-cutscene-dot {
        width: 11px;
        height: 11px;
        border-radius: 50%;
        background: #47240f;
        border: 2px solid #2e1608;
        transition: transform 0.2s, background 0.2s;
      }
      .chomp-cutscene-dot.active {
        background: #FFE047;
        transform: scale(1.24);
        box-shadow: 0 0 8px rgba(255, 224, 71, 0.7);
      }
      .chomp-cutscene-skip {
        font-family: 'LilitaOne', sans-serif;
        font-size: clamp(13px, 2vw, 16px);
        color: #fff6e5;
        background: linear-gradient(180deg, #e0823c 0%, #a34d17 100%);
        border: 3px solid #2e1608;
        border-radius: 12px;
        padding: 6px 14px;
        cursor: pointer;
        box-shadow: 0 3px 0 #2e1608;
        text-shadow: 0 2px 0 #2e1608;
        transition: transform 0.12s ease;
      }
      .chomp-cutscene-skip:hover { transform: scale(1.05); }
      .chomp-cutscene-skip:active { transform: translateY(2px); }

      .chomp-cutscene-subwrap {
        position: absolute;
        left: 0;
        right: 0;
        bottom: 0;
        z-index: 10;
        display: flex;
        flex-direction: column;
        pointer-events: none;
      }
      .chomp-cutscene-tap-hint {
        align-self: flex-end;
        margin: 0 16px 8px 0;
        font-family: 'LilitaOne', sans-serif;
        font-size: 12px;
        letter-spacing: 0.4px;
        color: rgba(255, 248, 236, 0.92);
        background: rgba(11, 35, 64, 0.72);
        padding: 4px 11px;
        border-radius: 999px;
        border: 2px solid rgba(255, 255, 255, 0.28);
        pointer-events: none;
        box-shadow: 0 3px 8px rgba(0, 0, 0, 0.35);
      }
      .chomp-cutscene-subbar {
        pointer-events: auto;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 16px;
        padding: 14px 20px max(14px, env(safe-area-inset-bottom));
        background:
          repeating-linear-gradient(
            180deg,
            rgba(62, 30, 12, 0.14) 0px,
            rgba(62, 30, 12, 0.14) 3px,
            transparent 3px,
            transparent 24px
          ),
          linear-gradient(180deg, #9a6032 0%, #643515 100%);
        border-top: 4px solid #2e1608;
        box-shadow: 0 -6px 18px rgba(6, 18, 34, 0.45), inset 0 3px 0 rgba(255, 224, 178, 0.25);
        min-height: 98px;
        cursor: pointer;
        color: #fff6e5;
      }
      .chomp-cutscene-subcontent {
        flex: 1;
        min-width: 0;
        max-width: 960px;
        display: flex;
        flex-direction: column;
        gap: 6px;
      }
      .chomp-cutscene-speaker {
        align-self: flex-start;
        font-family: 'LilitaOne', sans-serif;
        font-size: clamp(13px, 1.9vw, 15px);
        letter-spacing: 0.6px;
        padding: 3px 12px;
        border-radius: 9px;
        background: #361909;
        border: 2.5px solid #2e1608;
        color: #FFE047;
        text-shadow: 0 1.5px 0 #1f0d04;
      }
      .chomp-cutscene-text {
        font-size: clamp(15px, 2.2vw, 19px);
        line-height: 1.38;
        color: #FFF8EC;
        text-shadow: 0 2px 3px rgba(20, 9, 3, 0.85);
        min-height: 2.4em;
      }
      .chomp-cutscene-next {
        flex-shrink: 0;
        font-family: 'LilitaOne', sans-serif;
        font-size: clamp(17px, 2.4vw, 22px);
        color: #fff;
        background: linear-gradient(180deg, #47e874 0%, #1d9e44 100%);
        border: 3.5px solid #2e1608;
        border-radius: 15px;
        padding: 12px 24px;
        cursor: pointer;
        box-shadow: 0 4px 0 #2e1608, inset 0 3px 0 rgba(255, 255, 255, 0.28);
        text-shadow: 0 2px 0 #1f0d04;
        white-space: nowrap;
        transition: transform 0.12s ease;
      }
      .chomp-cutscene-next:hover { transform: scale(1.05); }
      .chomp-cutscene-next:active { transform: translateY(2px); }

      @media (max-width: 600px) {
        .chomp-cutscene-header {
          padding: max(8px, env(safe-area-inset-top)) 12px 8px;
          gap: 6px;
        }
        .chomp-cutscene-tap-hint {
          display: none;
        }
        .chomp-cutscene-subbar {
          flex-direction: column;
          align-items: stretch;
          gap: 10px;
          padding: 11px 14px max(12px, env(safe-area-inset-bottom));
          min-height: 0;
        }
        .chomp-cutscene-text {
          min-height: 2.2em;
        }
        .chomp-cutscene-next {
          width: 100%;
          text-align: center;
          padding: 10px 14px;
        }
      }

      /* Mobile Landscape (short viewport) */
      @media (max-height: 500px) {
        .chomp-cutscene-header {
          padding: max(5px, env(safe-area-inset-top)) 12px 5px;
          gap: 6px;
        }
        .chomp-cutscene-badge {
          padding: 2px 9px;
          font-size: 11px;
        }
        .chomp-cutscene-title {
          font-size: 17px;
        }
        .chomp-cutscene-skip {
          font-size: 12.5px;
          padding: 4px 10px;
        }
        .chomp-cutscene-tap-hint {
          display: none;
        }
        .chomp-cutscene-subbar {
          flex-direction: row;
          align-items: center;
          gap: 12px;
          padding: 8px 14px max(8px, env(safe-area-inset-bottom));
          min-height: 62px;
        }
        .chomp-cutscene-subcontent {
          gap: 3px;
        }
        .chomp-cutscene-speaker {
          font-size: 12px;
          padding: 2px 9px;
        }
        .chomp-cutscene-text {
          font-size: 14px;
          line-height: 1.28;
          min-height: 1.6em;
        }
        .chomp-cutscene-next {
          width: auto;
          font-size: 15px;
          padding: 8px 16px;
        }
      }
      .chomp-cutscene-title, .chomp-cutscene-text, .chomp-cutscene-badge,
      .chomp-cutscene-speaker { text-shadow: none; overflow-wrap: anywhere; }
      .chomp-cutscene-text { font: 500 clamp(15px,2.3vw,21px)/1.4 VarelaRound,sans-serif; }
      .chomp-cutscene-backdrop { width: 100%; }
      @media (max-width: 600px) {
        .chomp-cutscene-header { display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: 6px; }
        .chomp-cutscene-head-left { flex-direction: column; align-items: flex-start; gap: 3px; }
        .chomp-cutscene-head-right { flex-direction: column-reverse; gap: 4px; }
        .chomp-cutscene-badge { max-width: 100%; white-space: normal; }
        .chomp-cutscene-text { min-height: 0; }
      }
      .chomp-cutscene-tap-hint { display:none; }
    `;
    document.head.appendChild(this.styleEl);

    this.root = document.createElement('div');
    this.root.className = 'chomp-cutscene-backdrop';
    this.root.innerHTML = `
      <div class="chomp-cutscene-stage">
        <canvas class="chomp-cutscene-canvas"></canvas>
      </div>
      <div class="chomp-cutscene-header">
        <div class="chomp-cutscene-head-left">
          <span class="chomp-cutscene-badge">MAP 1 • SUNLIT LAGOON</span>
          <div class="chomp-cutscene-title">LEVEL 1: FIRST BITE</div>
        </div>
        <div class="chomp-cutscene-head-right">
          <div class="chomp-cutscene-dots"></div>
          <button type="button" class="chomp-cutscene-skip">SKIP ⏭</button>
        </div>
      </div>
      <div class="chomp-cutscene-subwrap">
        <div class="chomp-cutscene-tap-hint">TAP OR SPACE TO ADVANCE</div>
        <div class="chomp-cutscene-subbar">
          <div class="chomp-cutscene-subcontent">
            <span class="chomp-cutscene-speaker">NARRATOR</span>
            <div class="chomp-cutscene-text"></div>
          </div>
          <button type="button" class="chomp-cutscene-next">NEXT ▶</button>
        </div>
      </div>
    `;
    document.body.appendChild(this.root);

    this.headerEl = this.root.querySelector('.chomp-cutscene-header') as HTMLDivElement;
    this.subbarEl = this.root.querySelector('.chomp-cutscene-subbar') as HTMLDivElement;
    this.badgeEl = this.root.querySelector('.chomp-cutscene-badge') as HTMLSpanElement;
    this.titleEl = this.root.querySelector('.chomp-cutscene-title') as HTMLDivElement;
    this.dotsEl = this.root.querySelector('.chomp-cutscene-dots') as HTMLDivElement;
    this.canvas = this.root.querySelector('.chomp-cutscene-canvas') as HTMLCanvasElement;
    this.ctx = this.canvas.getContext('2d') as CanvasRenderingContext2D;
    this.speakerEl = this.root.querySelector('.chomp-cutscene-speaker') as HTMLSpanElement;
    this.subtitleEl = this.root.querySelector('.chomp-cutscene-text') as HTMLDivElement;
    this.nextBtn = this.root.querySelector('.chomp-cutscene-next') as HTMLButtonElement;
    this.skipBtn = this.root.querySelector('.chomp-cutscene-skip') as HTMLButtonElement;

    const stage = this.root.querySelector('.chomp-cutscene-stage') as HTMLDivElement;

    this.skipBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      this.finish();
    });
    this.nextBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      this.advanceOrFinish();
    });
    stage.addEventListener('click', () => this.advanceOrFinish());
    this.subbarEl.addEventListener('click', () => this.advanceOrFinish());

    this.keyHandler = (e: KeyboardEvent) => {
      if (!this.visible) return;
      if (e.code === 'Escape') {
        e.preventDefault();
        this.finish();
      } else if (e.code === 'Space' || e.code === 'Enter') {
        e.preventDefault();
        this.advanceOrFinish();
      }
    };
    window.addEventListener('keydown', this.keyHandler);

    this.resizeHandler = () => {
      if (this.visible) {
        this.resizeCanvas();
        this.drawPage();
      }
    };
    window.addEventListener('resize', this.resizeHandler);
  }

  private preloadAssets(mapId: number): void {
    const id = BIOME_BG_PATHS[mapId] ? mapId : 1;
    if (!this.bgImages.has(id)) {
      const img = new Image();
      img.decoding = 'async';
      img.onload = () => this.drawPage();
      img.src = BIOME_BG_PATHS[id];
      this.bgImages.set(id, img);
    }
    if (this.spriteImages.size) return;
    for (const [key, src] of Object.entries(SPRITE_PATHS)) {
      const img = new Image();
      img.onload = () => this.drawPage();
      img.src = src;
      this.spriteImages.set(key, img);
      const swimKey = key === 'marlo' ? 'seahorse' : key;
      if (swimKey in clips) {
        const swim = new Image();
        swim.onload = () => this.drawPage();
        swim.src = 'assets/swim/' + swimKey + '.webp';
        this.swimImages.set(key, swim);
      }
    }
  }

  private resizeCanvas(): void {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const cssW = Math.max(320, window.innerWidth);
    const cssH = Math.max(240, window.innerHeight);
    const targetW = Math.round(cssW * dpr);
    const targetH = Math.round(cssH * dpr);
    if (this.canvas.width !== targetW || this.canvas.height !== targetH) {
      this.canvas.width = targetW;
      this.canvas.height = targetH;
    }
  }

  public isOpen(): boolean {
    return this.visible;
  }

  public openFinale(level: LevelConfig, fishName: string, first: boolean): void {
    this.open({ ...level, cutsceneBeats: [
      { speaker: 'DOT', text: 'The tide turned! Look, Pip. Every light on those steps is a way home.', mood: 'triumph' },
      { speaker: 'NOVA', text: 'See that flash of pink, Pip? The arch is blooming again. Race you there!', mood: 'calm' },
      { speaker: 'PIP', text: first
        ? 'Gather round! Our story starts right here, under this arch. • +250 pearls and +10 growth pearls!'
        : 'You want the Kraken story again? All right. But this time Old Pinch gets to do the voices!', mood: 'triumph' },
    ] }, fishName, true);
  }

  public open(level: LevelConfig, fishName = DEFAULT_FISH_NAME, ending = false): void {
    this.finale = ending;
    this.root.classList.toggle('chomp-finale', ending);
    this.panels.clear();
    this.currentLevel = level;
    const rawBeats =
      level.cutsceneBeats && level.cutsceneBeats.length > 0
        ? level.cutsceneBeats
        : [{ speaker: 'NARRATOR', text: level.story, mood: 'calm' as const }];
    this.beats = rawBeats.map((b) => ({
      ...b,
      speaker: applyFishName(b.speaker, fishName),
      text: applyFishName(b.text, fishName),
    }));
    this.beatIndex = 0;
    this.visible = true;

    const mapCfg = level.isBonus ? null : getStoryMapConfig(level.mapId);
    this.badgeEl.textContent = level.isBonus
      ? 'BONUS ATOLL'
      : `MAP ${level.mapId} • ${(mapCfg?.title ?? level.biome).toUpperCase()}`;
    this.badgeEl.style.color = level.badgeColor;

    const stageLabel = level.isBonus
      ? level.name.toUpperCase()
      : `LEVEL ${level.id}: ${level.name.toUpperCase()}`;
    this.titleEl.textContent = ending ? 'THE WAY HOME' : stageLabel;
    if (ending) this.badgeEl.textContent = 'REEF CHAMPION';

    this.refreshBeatUI();
    this.root.classList.add('open');
    this.resizeCanvas();

    this.drawPage();
  }

  public close(): void {
    this.visible = false;
    this.root.classList.remove('open');
  }

  public destroy(): void {
    window.removeEventListener('keydown', this.keyHandler);
    window.removeEventListener('resize', this.resizeHandler);
    this.root.remove();
    this.styleEl.remove();
  }

  private advanceOrFinish(): void {
    if (!this.visible) return;
    this.callbacks.onClickSfx?.();
    if (this.beatIndex < this.beats.length - 1) {
      this.beatIndex++;
      this.refreshBeatUI();
      this.drawPage();
    } else {
      this.finish();
    }
  }

  public finish(): void {
    if (!this.visible) return;
    this.callbacks.onClickSfx?.();
    this.close();
    if (!this.finale) this.callbacks.onComplete();
  }

  private refreshBeatUI(): void {
    const beat = this.beats[this.beatIndex] ?? this.beats[0];
    if (!beat) return;

    const speaker = beat.speaker.toUpperCase();
    this.speakerEl.textContent = speaker;
    this.speakerEl.style.color =
      SPEAKER_COLORS[speaker] ??
      (speaker.includes('BOSS') ||
      speaker.includes('GULL') ||
      speaker.includes('BRUISER') ||
      speaker.includes('QUEEN') ||
      speaker.includes('SLICK') ||
      speaker.includes('MORA') ||
      speaker.includes('HAMMERHEAD') ||
      speaker.includes('ORCA') ||
      speaker.includes('SLUDGE') ||
      speaker.includes('WARDEN')
        ? '#FF6B7D'
        : '#FFE047');

    this.subtitleEl.textContent = beat.text;
    this.subtitleEl.setAttribute('aria-live', 'polite');
    const isLast = this.beatIndex >= this.beats.length - 1;
    this.nextBtn.textContent = isLast ? 'DIVE IN! ▶' : 'NEXT ▶';

    if (this.finale) {
      this.nextBtn.textContent = isLast ? 'REWARDS' : 'NEXT ›';
      if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        this.canvas.animate([{opacity: 0}, {opacity: 1}], {duration: 650, easing: 'ease-out'});
      }
    }
    this.dotsEl.innerHTML = '';
    for (let i = 0; i < this.beats.length; i++) {
      const dot = document.createElement('span');
      dot.className = `chomp-cutscene-dot${i === this.beatIndex ? ' active' : ''}`;
      this.dotsEl.appendChild(dot);
    }
  }

  private drawPage(): void {
    if (!this.visible || !this.currentLevel) return;
    this.resizeCanvas();
    const { width, height } = this.canvas;
    const pixelRatio = height / Math.max(1, this.canvas.clientHeight);
    const top = Math.round(this.headerEl.getBoundingClientRect().height * pixelRatio);
    const room = Math.max(1, height - top - Math.round(this.subbarEl.getBoundingClientRect().height * pixelRatio));
    const level = this.currentLevel;
    const portrait = width < room;
    const loadPanel = (index: number) => {
      const name = this.finale ? this.endingPanels[index] : this.openingPanels[level.id - 1]?.[index] ?? `${level.id}-${index + 1}`;
      const path = 'assets/story/' + (portrait ? 'portrait/' : '') + name + '.webp';
      let image = this.panels.get(path);
      if (!image) {
        image = new Image();
        image.decoding = 'async';
        image.onload = image.onerror = () => {
          if (this.visible && this.currentLevel === level && this.beatIndex === index) this.drawPage();
        };
        this.panels.set(path, image);
        image.src = path;
      }
      return image;
    };
    const image = loadPanel(this.beatIndex);
    if (this.beatIndex + 1 < this.beats.length) loadPanel(this.beatIndex + 1);
    if (!image.naturalWidth) {
      if (image.complete) {
        this.preloadAssets(level.mapId);
        this.renderFrame(0.6 + this.beatIndex * 1.9);
      } else {
        this.ctx.fillStyle = '#103b4b';
        this.ctx.fillRect(0, 0, width, height);
      }
      return;
    }
    // Keep the whole illustration visible, including characters near the edges on wide phones.
    const cover = Math.max(width / image.naturalWidth, room / image.naturalHeight);
    const scale = Math.min(width / image.naturalWidth, room / image.naturalHeight);
    const ctx = this.ctx;
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, top, width, room);
    ctx.clip();
    const bw = image.naturalWidth * cover, bh = image.naturalHeight * cover;
    ctx.drawImage(image, (width - bw) / 2, top + (room - bh) / 2, bw, bh);
    ctx.fillStyle = 'rgba(2, 23, 44, 0.84)';
    ctx.fillRect(0, top, width, room);
    ctx.restore();
    const w = image.naturalWidth * scale, h = image.naturalHeight * scale;
    this.ctx.drawImage(image, (width - w) / 2, top + (room - h) / 2, w, h);
  }

  private renderFrame(t: number): void {
    const ctx = this.ctx;
    const level = this.currentLevel;
    if (!level) return;

    this.resizeCanvas();
    const cw = this.canvas.width;
    const ch = this.canvas.height;
    const dpr = Math.min(2, window.devicePixelRatio || 1);

    const beat = this.beats[this.beatIndex] ?? this.beats[0];
    const mapId = level.mapId || 1;
    const scene = level.cutsceneScene || 'hatch_plankton';

    // Measure docked bars so character staging always stays centered in the open viewport
    const topSafe = (this.headerEl.offsetHeight || 58) * dpr;
    const bottomSafe = (this.subbarEl.offsetHeight || 104) * dpr;
    const openH = Math.max(160, ch - topSafe - bottomSafe);
    const openCenterY = topSafe + openH * 0.5;

    // Smooth camera pan & gentle zoom per beat
    const targetZoom = beat?.cameraZoom ?? 1.0;
    const zoomEase = targetZoom;
    const breatheZoom = zoomEase + Math.sin(t * 0.65) * 0.012;
    const panNorm = Math.sin(t * 0.45) * 0.014 + ((beat?.cameraPanX ?? 0) / 640) * 0.04;

    ctx.save();
    ctx.clearRect(0, 0, cw, ch);

    // 1. Full-screen generated Vector Toon background (with subtle parallax & overscan)
    this.drawGeneratedBiomeBackdrop(ctx, cw, ch, mapId, scene, t, breatheZoom, panNorm);

    // 2. Story characters & props mapped cleanly into the safe viewport stage (virtual 640x320)
    const VW = 640;
    const VH = 320;
    const stageScale = Math.min((cw * 0.96) / VW, (openH * 0.94) / VH) * (0.96 + (breatheZoom - 1) * 0.7);
    ctx.save();
    ctx.translate(cw * 0.5 + panNorm * cw * 0.45, openCenterY);
    ctx.scale(stageScale, stageScale);
    ctx.translate(-VW * 0.5, -VH * 0.5);
    this.drawStoryScene(ctx, VW, VH, mapId, scene, t);
    ctx.restore();

    // 3. Full-screen foreground bubbles, light caustics & cinematic depth vignette
    this.drawForegroundAtmosphere(ctx, cw, ch, mapId, scene, t, dpr);

    ctx.restore();
  }

  private drawGeneratedBiomeBackdrop(
    ctx: CanvasRenderingContext2D,
    cw: number,
    ch: number,
    mapId: number,
    scene: string,
    t: number,
    zoom: number,
    panNorm: number
  ): void {
    const img = this.bgImages.get(mapId) ?? this.bgImages.get(1);
    const hasImg = img && img.complete && img.naturalWidth > 0;

    if (hasImg) {
      // Cover-fit with 8% overscan so gentle pan/zoom never exposes canvas edges
      const imgAspect = img.naturalWidth / img.naturalHeight;
      const viewAspect = cw / ch;
      let drawW: number;
      let drawH: number;
      if (viewAspect > imgAspect) {
        drawW = cw * 1.08 * zoom;
        drawH = drawW / imgAspect;
      } else {
        drawH = ch * 1.08 * zoom;
        drawW = drawH * imgAspect;
      }
      const dx = (cw - drawW) * 0.5 + panNorm * cw * 0.65;
      const dy = (ch - drawH) * 0.5 + Math.cos(t * 0.4) * ch * 0.008;
      ctx.drawImage(img, dx, dy, drawW, drawH);
    } else {
      // Fallback vibrant biome gradient while image decodes
      const palettes: Record<number, [string, string, string]> = {
        1: ['#38C6F4', '#0F7BB0', '#063C66'],
        2: ['#2AC79E', '#0F7A68', '#063D38'],
        3: ['#53B8E8', '#226FA3', '#153B6B'],
        4: ['#1FA37A', '#0D5E4C', '#052E28'],
        5: ['#3B6E8C', '#1D3E54', '#0E1F2E'],
        6: ['#2E9BFF', '#0E5BB8', '#052963'],
        7: ['#8AE3FF', '#2C86B8', '#0C375E'],
        8: ['#669933', '#2F571B', '#14290A'],
        9: ['#181242', '#0D092B', '#050314'],
        10: ['#591433', '#2B091D', '#12030D'],
      };
      const [top, mid, bot] = palettes[mapId] ?? palettes[1];
      const grad = ctx.createLinearGradient(0, 0, 0, ch);
      grad.addColorStop(0, top);
      grad.addColorStop(0.55, mid);
      grad.addColorStop(1, bot);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, cw, ch);
    }

    // Midground parallax shipwreck hull for Map 5 (Sunken Shipwreck)
    if (mapId === 5) {
      const wreck = this.spriteImages.get('shipwreck_prop');
      if (wreck && wreck.complete && wreck.naturalWidth > 0) {
        ctx.save();
        ctx.globalAlpha = 0.88;
        const propW = Math.min(cw * 0.52, ch * 0.78);
        const propH = propW * (wreck.naturalHeight / wreck.naturalWidth);
        const wx = cw * 0.68 - propW * 0.5 + panNorm * cw * 0.9;
        const wy = ch * 0.64 - propH * 0.5;
        ctx.drawImage(wreck, wx, wy, propW, propH);
        ctx.restore();
      }
    }

    // Story mood atmosphere tints (bleaching coral, night meadow, dark descent)
    if (scene === 'bleaching_reef') {
      ctx.save();
      ctx.fillStyle = 'rgba(218, 232, 240, 0.34)';
      ctx.fillRect(0, 0, cw, ch);
      ctx.restore();
    } else if (scene === 'night_meadow' || scene === 'dark_descent') {
      ctx.save();
      ctx.fillStyle = 'rgba(5, 14, 38, 0.48)';
      ctx.fillRect(0, 0, cw, ch);
      ctx.restore();
    } else if (scene === 'trawler_shadow') {
      ctx.save();
      ctx.fillStyle = 'rgba(4, 18, 36, 0.28)';
      ctx.fillRect(0, 0, cw, ch);
      ctx.restore();
    }

    // Animated swaying volumetric sunbeams over sunlit/semi-lit scenes
    const isDark = mapId === 9 || scene === 'night_meadow' || scene === 'dark_descent';
    if (!isDark) {
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      const rayColor =
        mapId === 8
          ? 'rgba(182, 255, 102, 0.12)'
          : mapId === 10
            ? 'rgba(255, 132, 112, 0.11)'
            : mapId === 7
              ? 'rgba(215, 250, 255, 0.14)'
              : 'rgba(255, 248, 198, 0.13)';
      for (let i = 0; i < 5; i++) {
        const bx = cw * (0.12 + i * 0.2) + Math.sin(t * 0.6 + i * 1.3) * cw * 0.03;
        const topW = cw * 0.045;
        const botW = cw * 0.12;
        const rayGrad = ctx.createLinearGradient(bx, 0, bx + cw * 0.05, ch * 0.9);
        rayGrad.addColorStop(0, rayColor);
        rayGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
        ctx.fillStyle = rayGrad;
        ctx.beginPath();
        ctx.moveTo(bx - topW, 0);
        ctx.lineTo(bx + topW, 0);
        ctx.lineTo(bx + botW + cw * 0.05, ch);
        ctx.lineTo(bx - botW * 0.6 + cw * 0.05, ch);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    }
  }

  private drawForegroundAtmosphere(
    ctx: CanvasRenderingContext2D,
    cw: number,
    ch: number,
    mapId: number,
    scene: string,
    t: number,
    dpr: number
  ): void {
    const isDark = mapId === 9 || scene === 'night_meadow' || scene === 'dark_descent';

    // Bioluminescent motes in dark or abyss scenes
    if (isDark || mapId === 10) {
      ctx.save();
      for (let i = 0; i < 24; i++) {
        const px = ((i * 137 + t * 22 * dpr) % (cw + 40)) - 20;
        const py = ((i * 89) % Math.max(100, ch - 80)) + Math.sin(t * 2.1 + i) * 14 * dpr;
        const alpha = 0.35 + Math.sin(t * 3.2 + i) * 0.28;
        const r = (2.5 + (i % 3) * 1.4) * dpr;
        ctx.fillStyle =
          mapId === 10
            ? `rgba(255, 162, 86, ${alpha})`
            : i % 2 === 0
              ? `rgba(107, 255, 234, ${alpha})`
              : `rgba(197, 140, 255, ${alpha})`;
        ctx.beginPath();
        ctx.arc(px, py, r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // Glossy Vector Toon rising bubbles
    ctx.save();
    const tint = mapId === 8 ? 'rgba(190, 255, 110, 0.55)' : 'rgba(220, 252, 255, 0.55)';
    for (let i = 0; i < 16; i++) {
      const r = (3.5 + (i % 4) * 2.2) * dpr;
      const bx = (((i * 173) % cw) + Math.sin(t * 1.6 + i * 1.1) * 22 * dpr + cw) % cw;
      const speed = (28 + (i % 5) * 12) * dpr;
      const by = ch - (((t * speed + i * 91 * dpr) % (ch + 40 * dpr)) - 20 * dpr);

      ctx.fillStyle = mapId === 8 ? 'rgba(166, 255, 77, 0.14)' : 'rgba(175, 245, 255, 0.16)';
      ctx.strokeStyle = tint;
      ctx.lineWidth = 1.6 * dpr;
      ctx.beginPath();
      ctx.arc(bx, by, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Glossy specular bubble dot
      ctx.fillStyle = 'rgba(255, 255, 255, 0.78)';
      ctx.beginPath();
      ctx.arc(bx - r * 0.32, by - r * 0.32, r * 0.28, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // Subtle cinematic edge vignette so characters pop cleanly
    const vig = ctx.createRadialGradient(cw * 0.5, ch * 0.5, Math.min(cw, ch) * 0.34, cw * 0.5, ch * 0.5, Math.max(cw, ch) * 0.74);
    vig.addColorStop(0, 'rgba(0, 0, 0, 0)');
    vig.addColorStop(1, 'rgba(3, 15, 32, 0.32)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, cw, ch);
  }

  // ===========================================================================
  // --- STORY SCENE CHOREOGRAPHY ---
  // ===========================================================================
  private drawStoryScene(
    ctx: CanvasRenderingContext2D,
    W: number,
    H: number,
    mapId: number,
    scene: string,
    t: number
  ): void {
    const bob = Math.sin(t * 3.1) * 2;
    const pipX = 185 + Math.sin(t * 1.4) * 16;
    const pipY = 172 + bob;

    // --- MAP 1: SUNLIT LAGOON ---
    if (scene === 'hatch_plankton') {
      for (let i = 0; i < 14; i++) {
        const px = 285 + ((i * 41 + t * 24) % 280);
        const py = 90 + Math.sin(t * 2.1 + i) * 50 + (i % 4) * 26;
        this.drawPlankton(ctx, px, py, 5.5 + (i % 3) * 1.4, t + i);
      }
      this.drawPip(ctx, pipX, pipY, 0.95, 1, t, true);
    } else if (scene === 'school_race') {
      const friends = [RIG_CAST.school_coral, RIG_CAST.school_pink, RIG_CAST.dot, RIG_CAST.school_aqua];
      for (let i = 0; i < friends.length; i++) {
        const fx = 285 + i * 74 + Math.sin(t * 3 + i) * 18;
        const fy = 96 + i * 38 + Math.cos(t * 3.4 + i) * 10;
        this.drawRiggedFish(ctx, friends[i], fx, fy, 0.62, 1, t + i * 0.7);
      }
      this.drawPip(ctx, 178 + Math.sin(t * 2.2) * 24, 168 + bob, 1.05, 1, t, true);
    } else if (scene === 'trawler_shadow') {
      const shipX = -45 + Math.sin(t * 0.7) * 24;
      const hullGrad = ctx.createLinearGradient(0, 0, 0, 86);
      hullGrad.addColorStop(0, 'rgba(6, 18, 36, 0.94)');
      hullGrad.addColorStop(1, 'rgba(12, 32, 58, 0.78)');
      ctx.fillStyle = hullGrad;
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(shipX, -10);
      ctx.lineTo(shipX + 560, -10);
      ctx.lineTo(shipX + 490, 78);
      ctx.lineTo(shipX + 48, 78);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      const school = [RIG_CAST.school_aqua, RIG_CAST.dot, RIG_CAST.school_coral, RIG_CAST.school_pink];
      for (let i = 0; i < school.length; i++) {
        this.drawRiggedFish(ctx, school[i], 315 + i * 64, 182 + (i % 2) * 34, 0.56, 1, t * 0.35 + i);
      }
      this.drawPip(ctx, 175, 192 + bob * 0.4, 1.0, 1, t * 0.5, false);
    } else if (scene === 'net_chaos') {
      const netY = 22 + Math.sin(t * 1.9) * 20;
      this.drawNet(ctx, 250, netY, 320, 220);
      const trapped = [RIG_CAST.dot, RIG_CAST.school_coral, RIG_CAST.school_aqua, RIG_CAST.school_pink, RIG_CAST.dot];
      for (let i = 0; i < trapped.length; i++) {
        this.drawRiggedFish(
          ctx,
          trapped[i],
          305 + i * 48 + Math.sin(t * 7 + i) * 7,
          112 + (i % 3) * 42,
          0.52,
          -1,
          t * 2.4 + i
        );
      }
      this.drawPip(ctx, 145 + Math.sin(t * 4) * 14, 196 + bob, 1.0, -1, t * 1.6, false);
    } else if (scene === 'empty_lagoon') {
      this.drawPip(ctx, W * 0.46 + Math.sin(t) * 18, 172 + bob, 1.05, 1, t * 0.7, false);
    } else if (scene === 'crab_gull_patrol') {
      this.drawPip(ctx, 175, 184 + bob, 1.05, 1, t, true);
      this.drawCrab(ctx, 435 + Math.sin(t * 2.5) * 24, H - 56, 1.05, t, false);
      this.drawGull(ctx, 455 + Math.cos(t * 2.2) * 42, 82 + Math.sin(t * 3) * 12, 0.95, false);
    } else if (scene === 'boss_gull') {
      this.drawPip(ctx, 158, 186 + bob, 1.1, 1, t, true);
      this.drawGull(ctx, 448 + Math.cos(t * 2.5) * 32, 114 + Math.sin(t * 3.2) * 15, 1.48, true);
      this.drawRazorfinScrap(ctx, 320, 242 + Math.sin(t * 2) * 6);
    }
    // --- MAP 2: SEAGRASS MEADOWS ---
    else if (scene === 'marlo_grass' || scene === 'empty_nest') {
      this.drawPip(ctx, 185, 170 + bob, 1.05, 1, t, true);
      this.drawMarlo(ctx, 425 + Math.sin(t * 2.3) * 10, 172 - bob, 1.18, -1, t);
    } else if (scene === 'jelly_drift') {
      this.drawPip(ctx, 160, 180 + bob, 1.05, 1, t, false);
      this.drawMarlo(ctx, 248, 206 - bob * 0.6, 0.88, 1, t);
      for (let i = 0; i < 3; i++) {
        this.drawJellyfish(ctx, 378 + i * 86, 114 + (i % 2) * 66 + Math.sin(t * 2.4 + i) * 15, t + i);
      }
    } else if (scene === 'shell_map') {
      this.drawPip(ctx, 175, 170 + bob, 1.05, 1, t, true);
      this.drawMarlo(ctx, 305, 165 - bob, 1.02, 1, t);
      for (let i = 0; i < 3; i++) {
        this.drawGlowOrb(ctx, 430 + i * 54, 138 + (i % 2) * 56 + Math.sin(t * 3 + i) * 8, 15, '#FFE66B', t + i);
      }
    } else if (scene === 'snapper_ambush' || scene === 'night_meadow') {
      this.drawPip(ctx, 170, 174 + bob, 1.05, 1, t, false);
      this.drawMarlo(ctx, 98, 195 - bob * 0.5, 0.85, 1, t);
      for (let i = 0; i < 3; i++) {
        this.drawRiggedFish(ctx, RIG_CAST.snapper, 422 + i * 56, 110 + i * 50 + Math.sin(t * 3 + i) * 8, 0.85, -1, t * 1.4 + i);
      }
    } else if (scene === 'boss_barracuda') {
      this.drawPip(ctx, 155, 176 + bob, 1.1, 1, t, true);
      this.drawSpriteCharacter(ctx, 'barracuda', 462 + Math.sin(t * 2.8) * 22, 164 - bob, 188, -1, t, 1.0);
    }
    // --- MAP 3: CORAL REEF ---
    else if (scene === 'bleaching_reef') {
      this.drawPip(ctx, 212, 165 + bob, 1.05, 1, t, false);
      this.drawMarlo(ctx, 128, 185 - bob, 0.88, 1, t);
    } else if (scene === 'old_pinch') {
      this.drawPip(ctx, 185, 166 + bob, 1.05, 1, t, true);
      this.drawCrab(ctx, 438, H - 62, 1.38, t, true);
    } else if (scene === 'pearl_legends') {
      this.drawPip(ctx, 175, 170 + bob, 1.05, 1, t, true);
      this.drawTidePearl(ctx, 435, 152 + Math.sin(t * 2.4) * 10, 42, t);
    } else if (scene === 'starfish_swarm' || scene === 'boss_starfish') {
      this.drawPip(ctx, 162, 175 + bob, 1.08, 1, t, true);
      this.drawCrab(ctx, 98, H - 56, 0.98, t, true);
      const count = scene === 'boss_starfish' ? 1 : 3;
      for (let i = 0; i < count; i++) {
        this.drawStarfish(
          ctx,
          scene === 'boss_starfish' ? 452 : 372 + i * 76,
          scene === 'boss_starfish' ? 160 + bob : 118 + i * 48,
          scene === 'boss_starfish' ? 66 : 30,
          t + i,
          scene === 'boss_starfish'
        );
      }
    } else if (scene === 'clownfish_rescue' || scene === 'reef_run') {
      this.drawPip(ctx, 175, 170 + bob, 1.05, 1, t, true);
      for (let i = 0; i < 3; i++) {
        this.drawSpriteCharacter(
          ctx,
          'clownfish',
          395 + i * 54,
          140 + (i % 2) * 52 + Math.sin(t * 3 + i) * 8,
          62,
          -1,
          t + i,
          0.9
        );
      }
    }
    // --- MAP 4: KELP FOREST ---
    else if (
      scene === 'kelp_green' ||
      scene === 'kelp_sneak' ||
      scene === 'seal_stampede' ||
      scene === 'otter_hideout' ||
      scene === 'kelp_collapse' ||
      scene === 'boss_otter'
    ) {
      this.drawPip(ctx, 165, 184 + bob, 1.05, 1, t, true);
      this.drawOtter(
        ctx,
        446 + Math.sin(t * 2.4) * 24,
        152 + Math.cos(t * 2.1) * 14,
        scene === 'boss_otter' ? 1.32 : 1.02,
        t,
        scene === 'boss_otter'
      );
      if (scene === 'seal_stampede' || scene === 'otter_hideout') {
        this.drawOtter(ctx, 355 + Math.cos(t * 2.8) * 18, 218, 0.84, t + 1, false);
      }
    } else if (scene === 'shiny_scale') {
      this.drawPip(ctx, 195, 166 + bob, 1.05, 1, t, false);
      this.drawRazorfinScrap(ctx, 432, 224);
    }
    // --- MAP 5: SUNKEN SHIPWRECK ---
    else if (scene === 'puffer_pals') {
      this.drawPip(ctx, 165, 175 + bob, 1.05, 1, t, false);
      for (let i = 0; i < 2; i++) {
        this.drawSpriteCharacter(ctx, 'pufferfish', 404 + i * 96, 152 + i * 38 + Math.sin(t * 3 + i) * 10, 76, -1, t + i, 1.1);
      }
    } else if (scene === 'the_log') {
      this.drawPip(ctx, 185, 170 + bob, 1.05, 1, t, true);
      this.drawCaptainsLog(ctx, 432, 166 + Math.sin(t * 2.2) * 8);
    } else if (scene === 'boss_mora' || scene === 'captains_quarters') {
      this.drawPip(ctx, 160, 175 + bob, 1.08, 1, t, true);
      this.drawMorayBoss(ctx, 456, 166 + bob * 0.6, scene === 'boss_mora' ? 1.32 : 0.98, t);
    } else if (scene === 'wreck_hull' || scene === 'engine_room' || scene === 'flooded_cargo') {
      this.drawPip(ctx, 195 + Math.sin(t * 1.8) * 20, 174 + bob, 1.05, 1, t, true);
      this.drawCrab(ctx, 108, H - 56, 0.94, t, true);
    }
    // --- MAP 6: OPEN OCEAN ---
    else if (scene === 'tuna_migration' || scene === 'tuna_draft' || scene === 'baby_tuna') {
      for (let i = 0; i < 4; i++) {
        const tx = ((340 + i * 74 + t * 72) % (W + 140)) - 70;
        const scale = scene === 'baby_tuna' && i === 3 ? 0.56 : 0.92;
        this.drawRiggedFish(ctx, RIG_CAST.tuna, tx, 98 + i * 42, scale, 1, t * 2 + i);
      }
      this.drawPip(ctx, 185, 175 + bob, 1.08, 1, t, true);
    } else if (scene === 'longline_alley') {
      this.drawPip(ctx, 175, 185 + bob, 1.05, 1, t, false);
      for (let i = 0; i < 4; i++) {
        const hx = 300 + i * 82;
        const hy = 134 + (i % 2) * 46 + Math.sin(t * 2.4 + i) * 10;
        ctx.strokeStyle = 'rgba(220, 240, 255, 0.85)';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(hx, -20);
        ctx.lineTo(hx, hy);
        ctx.stroke();
        ctx.strokeStyle = OUTLINE;
        ctx.lineWidth = 7;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.arc(hx + 8, hy, 8, Math.PI, 0, true);
        ctx.stroke();
        ctx.strokeStyle = '#FFE047';
        ctx.lineWidth = 3.8;
        ctx.stroke();
      }
    } else if (scene === 'shark_pack' || scene === 'boss_hammerhead' || scene === 'storm_surge') {
      this.drawPip(ctx, 158, 180 + bob, 1.08, 1, t, true);
      this.drawSpriteCharacter(
        ctx,
        'shark',
        458 + Math.sin(t * 2.6) * 22,
        162 - bob,
        scene === 'boss_hammerhead' ? 196 : 158,
        -1,
        t,
        1.0
      );
    }
    // --- MAP 7: FROZEN WATERS ---
    else if (
      scene === 'cold_snap' ||
      scene === 'meet_nova' ||
      scene === 'ice_floe' ||
      scene === 'breathing_holes' ||
      scene === 'penguin_patrol' ||
      scene === 'frozen_school'
    ) {
      this.drawPip(ctx, 175, 180 + bob, 1.05, 1, t, true);
      this.drawNova(ctx, 438 + Math.sin(t * 1.8) * 16, 165 - bob * 0.7, 1.15, t);
    } else if (scene === 'boss_orca') {
      this.drawPip(ctx, 145, 184 + bob, 1.08, 1, t, true);
      this.drawNova(ctx, 238, 214 - bob * 0.5, 0.82, t);
      this.drawOrcaBoss(ctx, 468 + Math.sin(t * 2.5) * 18, 156 + bob, 1.25, t);
    }
    // --- MAP 8: TOXIC DUMPING GROUNDS ---
    else if (scene === 'dot_prisoner') {
      this.drawPip(ctx, 175, 175 + bob, 1.08, 1, t, true);
      this.drawCage(ctx, 446, 168 + Math.sin(t * 2) * 5, 1, t);
    } else if (scene === 'oil_slick' || scene === 'barrel_maze' || scene === 'sludge_rapids' || scene === 'cleanup_crew') {
      this.drawPip(ctx, 170, 180 + bob, 1.08, 1, t, true);
      for (let i = 0; i < 3; i++) {
        this.drawToxicBarrel(ctx, 360 + i * 88, 126 + (i % 2) * 74 + Math.sin(t * 2.2 + i) * 10, t + i);
      }
    } else if (scene === 'mutant_minnows' || scene === 'boss_sludge') {
      this.drawPip(ctx, 160, 180 + bob, 1.1, 1, t, true);
      this.drawRiggedFish(
        ctx,
        RIG_CAST.sludge_beast,
        458 + Math.sin(t * 2.6) * 18,
        164 - bob,
        scene === 'boss_sludge' ? 1.55 : 1.12,
        -1,
        t * 1.2
      );
    }
    // --- MAP 9: THE ABYSS ---
    else if (scene === 'the_cages' || scene === 'jailbreak') {
      this.drawPip(ctx, 165, 175 + bob, 1.12, 1, t, true);
      this.drawCage(ctx, 396, 150 + Math.sin(t * 2) * 6, 3, t);
      this.drawCage(ctx, 522, 186 - Math.sin(t * 2) * 6, 2, t + 1);
    } else if (scene === 'boss_squid') {
      this.drawPip(ctx, 155, 180 + bob, 1.12, 1, t, true);
      this.drawSpriteCharacter(ctx, 'octopus', 462, 160 + bob, 184, -1, t, 1.1);
    } else if (scene === 'angler_trap') {
      this.drawPip(ctx, 170, 185 + bob, 1.1, 1, t, false);
      this.drawGlowOrb(ctx, 362, 145 + Math.sin(t * 3) * 10, 15, '#7CF8FF', t);
      this.drawRiggedFish(ctx, RIG_CAST.angler, 476, 172 + bob * 0.6, 1.38, -1, t * 1.2);
    } else if (scene === 'dark_descent' || scene === 'glow_trail' || scene === 'hydrothermal_vents') {
      this.drawPip(ctx, 185, 175 + bob, 1.1, 1, t, true);
      for (let i = 0; i < 4; i++) {
        this.drawGlowOrb(ctx, 320 + i * 74, 120 + (i % 2) * 70 + Math.sin(t * 2.8 + i) * 12, 13, '#6BFFEA', t + i);
      }
    }
    // --- MAP 10: LORD RAZORFIN'S LAIR ---
    else if (scene === 'the_gate' || scene === 'guard_gauntlet' || scene === 'rising_tide') {
      this.drawMarlo(ctx, 88, 142 - bob * 0.6, 0.85, 1, t);
      this.drawCrab(ctx, 112, H - 56, 0.94, t, true);
      this.drawNova(ctx, 150, 92 + bob * 0.4, 0.74, t);
      this.drawPip(ctx, 250, 176 + bob, 1.15, 1, t, true);
      this.drawSpriteCharacter(ctx, 'boss_tyrant', 482, 164 - bob, 186, -1, t, 1.0);
    } else if (scene === 'treasure_hall' || scene === 'pearl_chamber') {
      this.drawPip(ctx, 175, 178 + bob, 1.12, 1, t, true);
      this.drawTidePearl(ctx, 448, 155 + Math.sin(t * 2.6) * 10, 48, t);
    } else if (scene === 'betrayal') {
      this.drawPip(ctx, 165, 180 + bob, 1.12, 1, t, true);
      this.drawOtter(ctx, 426, 196 + bob * 0.6, 1.06, t, true);
      this.drawGull(ctx, 476, 102 - bob * 0.6, 1.08, true);
    } else if (scene === 'boss_razorfin') {
      this.drawPip(ctx, 158, 182 + bob, 1.22, 1, t, true);
      this.drawTidePearl(ctx, 320, 84 + Math.sin(t * 3) * 7, 32, t);
      this.drawSpriteCharacter(ctx, 'boss_tyrant', 474 + Math.sin(t * 2.8) * 16, 170 - bob, 224, -1, t, 1.15);
    } else {
      this.drawPip(ctx, pipX, pipY, 1.05, 1, t, true);
      if (mapId >= 1) this.drawTidePearl(ctx, 440, 160, 34, t);
    }
  }

  // ===========================================================================
  // --- SHARED VECTOR TOON SPRITE & RIGGED FISH RENDERERS ---
  // ===========================================================================
  private drawSpriteCharacter(
    ctx: CanvasRenderingContext2D,
    key: string,
    x: number,
    y: number,
    targetWidth: number,
    dir: number,
    t: number,
    bounceAmp = 1.0
  ): boolean {
    const img = this.spriteImages.get(key);
    if (!img || !img.complete || img.naturalWidth === 0) return false;

    const aspect = img.naturalHeight / img.naturalWidth;
    const w = targetWidth;
    const h = w * aspect;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(dir, 1);
    const clip = clips[(key === 'marlo' ? 'seahorse' : key) as keyof typeof clips];
    const sheet = this.swimImages.get(key);
    if (clip && sheet?.complete && sheet.naturalWidth) {
      const frame = Math.floor(t * 12 * bounceAmp) % 12;
      const scale = w / img.naturalWidth * clip.scale;
      ctx.drawImage(sheet, (frame % 4) * clip.width, Math.floor(frame / 4) * clip.height,
        clip.width, clip.height, -clip.width * scale / 2, -clip.height * scale / 2,
        clip.width * scale, clip.height * scale);
    } else {
      ctx.drawImage(img, -w * 0.5, -h * 0.5, w, h);
    }
    ctx.restore();
    return true;
  }

  private drawRiggedFish(
    ctx: CanvasRenderingContext2D,
    entry: FishCatalogEntry,
    x: number,
    y: number,
    scale: number,
    dir: number,
    t: number
  ): void {
    const geom = getFishGeometry(entry);
    const weights = getFishOutlineWeights(entry, geom, 2.4 / Math.max(0.5, scale));
    const tailWag = Math.sin(t * 9.5) * 0.24;
    const dorsalWave = Math.sin(t * 6.5 - 0.8) * 0.09;
    const pecFlutter = Math.sin(t * 8.2 + 0.5) * 0.22;
    const pitch = Math.sin(t * 3.0) * 0.05;

    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(pitch * dir);
    ctx.scale(dir * scale, scale);

    // Subtle bioluminescent halo if bioluminescent
    if (entry.bioluminescent) {
      const aura = ctx.createRadialGradient(0, 0, geom.ry * 0.2, 0, 0, Math.max(geom.rx, geom.ry) * 1.45);
      aura.addColorStop(0, `${entry.palette.glowCss}55`);
      aura.addColorStop(1, `${entry.palette.glowCss}00`);
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(0, 0, Math.max(geom.rx, geom.ry) * 1.45, 0, Math.PI * 2);
      ctx.fill();
    }

    // 1. Animated Tail Fin
    ctx.save();
    ctx.translate(geom.tailX, geom.tailY);
    ctx.rotate(tailWag);
    drawTailFin(ctx, entry, geom, false, weights);
    ctx.restore();

    // 2. Animated Dorsal Fin
    ctx.save();
    ctx.translate(geom.dorsalX, geom.dorsalY);
    ctx.rotate(dorsalWave);
    drawDorsalFin(ctx, entry, geom, false, weights);
    ctx.restore();

    // 3. Detailed Cel-Shaded Body + Expressive Face (friendly for story companions, fierce for villains)
    drawBodyAndFace(ctx, entry, geom, false, weights, { friendly: !entry.predator });

    // 4. Animated Pectoral Fin
    ctx.save();
    ctx.translate(geom.pecX, geom.pecY);
    ctx.rotate(pecFlutter);
    drawPectoralFin(ctx, entry, geom, false, weights);
    ctx.restore();

    ctx.restore();
  }

  private drawGlossyEye(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    r: number,
    irisColor = '#1E73D8',
    fierce = false
  ): void {
    ctx.save();
    // Outer glossy sclera
    ctx.fillStyle = '#FFFFFF';
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = Math.max(2, r * 0.32);
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Rich deep iris
    ctx.fillStyle = fierce ? '#FFE047' : '#0D1E3D';
    ctx.beginPath();
    ctx.arc(x + r * 0.08, y, r * 0.68, 0, Math.PI * 2);
    ctx.fill();

    if (!fierce) {
      // Bright lower iris crescent glow
      ctx.fillStyle = irisColor;
      ctx.beginPath();
      ctx.arc(x + r * 0.1, y + r * 0.24, r * 0.36, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = OUTLINE;
      ctx.beginPath();
      ctx.arc(x + r * 0.1, y, r * 0.34, 0, Math.PI * 2);
      ctx.fill();
    }

    // Twin crisp specular catchlights
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(x - r * 0.2, y - r * 0.24, r * 0.28, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(x + r * 0.26, y + r * 0.22, r * 0.13, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // ===========================================================================
  // --- HERO & SUPPORTING CHARACTER RENDERERS ---
  // ===========================================================================
  private drawPip(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    scale: number,
    dir: number,
    t: number,
    happy: boolean
  ): void {
    const drew = this.drawSpriteCharacter(ctx, 'pip', x, y, 108 * scale, dir, t, 1.0);
    if (!drew) {
      // High-craft rigged fallback if sprite is still decoding
      this.drawRiggedFish(ctx, RIG_CAST.school_aqua, x, y, scale * 1.15, dir, t);
    }

    // Subtle cartoon emotion cue when tense/worried (cute anime sweat-drop)
    if (!happy) {
      ctx.save();
      const dropX = x + dir * 24 * scale;
      const dropY = y - 28 * scale + Math.sin(t * 5) * 3;
      ctx.fillStyle = '#9BF9FF';
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(dropX, dropY - 8);
      ctx.quadraticCurveTo(dropX + 6, dropY + 2, dropX, dropY + 7);
      ctx.quadraticCurveTo(dropX - 6, dropY + 2, dropX, dropY - 8);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
  }

  private drawMarlo(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    scale: number,
    dir: number,
    t: number
  ): void {
    const drew = this.drawSpriteCharacter(ctx, 'marlo', x, y, 76 * scale, dir, t, 0.9);
    if (!drew) {
      this.drawRiggedFish(ctx, RIG_CAST.dot, x, y, scale * 0.8, dir, t);
    }
  }

  private drawCrab(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    scale: number,
    t: number,
    isOldPinch: boolean
  ): void {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    const wave = Math.sin(t * 5.8) * 0.25;

    // Animated little crab legs
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 5.5;
    for (let i = 0; i < 3; i++) {
      const lx = -14 + i * 11;
      const kick = Math.sin(t * 7 + i * 1.2) * 3;
      ctx.beginPath();
      ctx.moveTo(lx, 10);
      ctx.quadraticCurveTo(lx - 4, 20 + kick, lx - 9, 24 + kick);
      ctx.stroke();
      ctx.strokeStyle = '#FF5A4E';
      ctx.lineWidth = 2.5;
      ctx.stroke();
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 5.5;
    }

    // Cel-shaded spiral hermit shell for Old Pinch
    if (isOldPinch) {
      const shellGrad = ctx.createRadialGradient(4, -22, 4, 14, -14, 30);
      shellGrad.addColorStop(0, '#FFD49B');
      shellGrad.addColorStop(0.55, '#D98E4E');
      shellGrad.addColorStop(1, '#8C4C1D');
      ctx.fillStyle = shellGrad;
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.ellipse(14, -14, 26, 23, -0.15, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Gloss highlight on shell
      ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
      ctx.beginPath();
      ctx.ellipse(6, -24, 11, 5, -0.35, 0, Math.PI * 2);
      ctx.fill();

      // Spiral grooves
      ctx.strokeStyle = '#5E2E0C';
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.arc(16, -13, 14, 0.2, Math.PI * 1.55);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(18, -13, 7, 0.4, Math.PI * 1.45);
      ctx.stroke();
    }

    // Cel-shaded plump crab body
    const bodyGrad = ctx.createLinearGradient(0, -16, 0, 16);
    bodyGrad.addColorStop(0, '#FF8570');
    bodyGrad.addColorStop(0.55, '#FF5349');
    bodyGrad.addColorStop(1, '#BD2828');
    ctx.fillStyle = bodyGrad;
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.ellipse(-5, 0, 23, 15.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Glossy body highlight
    ctx.fillStyle = 'rgba(255, 255, 255, 0.34)';
    ctx.beginPath();
    ctx.ellipse(-9, -7, 10, 4, -0.15, 0, Math.PI * 2);
    ctx.fill();

    // Waving cartoon claw
    ctx.save();
    ctx.translate(-23, -4);
    ctx.rotate(wave - 0.35);
    const clawGrad = ctx.createLinearGradient(-16, -14, 0, 8);
    clawGrad.addColorStop(0, '#FF947A');
    clawGrad.addColorStop(1, '#D6322E');
    ctx.fillStyle = clawGrad;
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(-9, -6, 11.5, 0.35, Math.PI * 1.72);
    ctx.lineTo(-8, -6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Rosy cheeks
    ctx.fillStyle = 'rgba(255, 130, 165, 0.55)';
    ctx.beginPath();
    ctx.ellipse(-18, 2, 4.5, 2.4, 0, 0, Math.PI * 2);
    ctx.ellipse(5, 2, 4.5, 2.4, 0, 0, Math.PI * 2);
    ctx.fill();

    // Glossy stalked cartoon eyes
    this.drawGlossyEye(ctx, -13, -14, 6.2, '#35C8FF', false);
    this.drawGlossyEye(ctx, 1, -14, 6.2, '#35C8FF', false);

    if (isOldPinch) {
      // Bushy grumpy eyebrows & handlebar mustache vibe
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(-20, -21);
      ctx.lineTo(-7, -17);
      ctx.moveTo(8, -21);
      ctx.lineTo(-4, -17);
      ctx.stroke();
    }

    // Grumpy / cheeky mouth
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    if (isOldPinch) {
      ctx.moveTo(-12, 5);
      ctx.quadraticCurveTo(-6, 2, 0, 5);
    } else {
      ctx.arc(-6, 3, 5, 0.15 * Math.PI, 0.85 * Math.PI);
    }
    ctx.stroke();
    ctx.restore();
  }

  private drawGull(ctx: CanvasRenderingContext2D, x: number, y: number, scale: number, adult: boolean): void {
    const sheet = this.spriteImages.get(adult ? 'adultGull' : 'youngGull');
    if (!sheet?.naturalWidth) return;
    const cel = 384;
    const size = 142 * scale;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(-1, 1);
    ctx.drawImage(sheet, cel, 0, cel, cel, -size / 2, -size * 0.52, size, size);
    ctx.restore();
  }

  private drawNova(ctx: CanvasRenderingContext2D, x: number, y: number, scale: number, t: number): void {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    const wag = Math.sin(t * 4.8) * 7;

    // Spiraled golden narwhal tusk with shimmer
    const tuskGrad = ctx.createLinearGradient(-42, -6, -104, -12);
    tuskGrad.addColorStop(0, '#FFF4B8');
    tuskGrad.addColorStop(0.5, '#FFE047');
    tuskGrad.addColorStop(1, '#F5A623');
    ctx.fillStyle = tuskGrad;
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-42, -8);
    ctx.lineTo(-104, -13 + Math.sin(t * 4) * 2);
    ctx.lineTo(-42, 2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Tusk spiral stripes
    ctx.strokeStyle = '#C97B10';
    ctx.lineWidth = 1.8;
    for (let sx = -52; sx >= -88; sx -= 10) {
      ctx.beginPath();
      ctx.moveTo(sx, -8);
      ctx.lineTo(sx - 4, -2);
      ctx.stroke();
    }

    // Tail fluke
    const bodyGrad = ctx.createLinearGradient(0, -26, 0, 26);
    bodyGrad.addColorStop(0, '#C4F5FF');
    bodyGrad.addColorStop(0.5, '#7AD9F5');
    bodyGrad.addColorStop(1, '#449EC9');
    ctx.fillStyle = bodyGrad;
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(42, 0);
    ctx.quadraticCurveTo(60, -18 + wag, 72, -16 + wag);
    ctx.quadraticCurveTo(64, wag * 0.4, 72, 16 + wag);
    ctx.quadraticCurveTo(60, 18 + wag, 42, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Plump cel-shaded narwhal body
    ctx.fillStyle = bodyGrad;
    ctx.beginPath();
    ctx.ellipse(0, 0, 48, 25.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Soft cream belly & glossy top highlight
    ctx.fillStyle = 'rgba(236, 253, 255, 0.82)';
    ctx.beginPath();
    ctx.ellipse(-6, 12, 32, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
    ctx.beginPath();
    ctx.ellipse(-8, -14, 24, 6, -0.06, 0, Math.PI * 2);
    ctx.fill();

    // Cute side flipper
    ctx.fillStyle = '#64C6EB';
    ctx.beginPath();
    ctx.ellipse(-8, 16, 13, 7, 0.35 + Math.sin(t * 4) * 0.12, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Rosy cheek + kind glossy eye + gentle smile
    ctx.fillStyle = 'rgba(255, 118, 158, 0.5)';
    ctx.beginPath();
    ctx.ellipse(-28, 4, 5.5, 2.8, 0, 0, Math.PI * 2);
    ctx.fill();
    this.drawGlossyEye(ctx, -26, -5, 6.2, '#7CF8FF', false);
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.arc(-36, 4, 6, 0.15 * Math.PI, 0.78 * Math.PI);
    ctx.stroke();

    ctx.restore();
  }

  private drawOtter(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    scale: number,
    t: number,
    isBoss: boolean
  ): void {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    const furGrad = ctx.createLinearGradient(0, -22, 0, 22);
    furGrad.addColorStop(0, '#B87644');
    furGrad.addColorStop(0.55, '#8A5028');
    furGrad.addColorStop(1, '#593014');

    // Wagging otter tail
    const wag = Math.sin(t * 6) * 8;
    ctx.fillStyle = furGrad;
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(32, 0);
    ctx.quadraticCurveTo(56, -8 + wag, 66, 2 + wag);
    ctx.quadraticCurveTo(54, 14 + wag, 32, 6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Sleek body
    ctx.beginPath();
    ctx.ellipse(0, 0, 38, 19, Math.sin(t * 3) * 0.06, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Cream belly
    ctx.fillStyle = '#EBCBA6';
    ctx.beginPath();
    ctx.ellipse(-2, 7, 25, 9, 0, 0, Math.PI * 2);
    ctx.fill();

    // Head + cute round ears
    ctx.fillStyle = furGrad;
    ctx.beginPath();
    ctx.arc(-26, -18, 6, 0, Math.PI * 2);
    ctx.arc(-38, -14, 5.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(-32, -4, 17, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Snout & nose
    ctx.fillStyle = '#F2D5B3';
    ctx.beginPath();
    ctx.ellipse(-38, 2, 10, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = OUTLINE;
    ctx.beginPath();
    ctx.ellipse(-44, -1, 3.8, 2.6, 0, 0, Math.PI * 2);
    ctx.fill();

    // Boss bandana for Slick!
    if (isBoss) {
      ctx.fillStyle = '#E83B5C';
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.roundRect(-45, -17, 26, 7, 3);
      ctx.fill();
      ctx.stroke();
    }

    this.drawGlossyEye(ctx, -35, -7, 5, '#FFE047', true);
    ctx.restore();
  }

  private drawJellyfish(ctx: CanvasRenderingContext2D, x: number, y: number, t: number): void {
    ctx.save();
    ctx.translate(x, y);
    const pulse = 1 + Math.sin(t * 4.5) * 0.08;
    ctx.scale(pulse, 2 - pulse);
    ctx.lineCap = 'round';

    // Bioluminescent outer glow
    const glow = ctx.createRadialGradient(0, 0, 6, 0, 0, 40);
    glow.addColorStop(0, 'rgba(255, 130, 232, 0.45)');
    glow.addColorStop(1, 'rgba(255, 130, 232, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, 4, 40, 0, Math.PI * 2);
    ctx.fill();

    // Wavy glowing tentacles
    for (let i = -2; i <= 2; i++) {
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 5.5;
      ctx.beginPath();
      ctx.moveTo(i * 7, 6);
      ctx.quadraticCurveTo(i * 7 + Math.sin(t * 5 + i) * 8, 26, i * 6, 46);
      ctx.stroke();
      ctx.strokeStyle = '#FF9EF0';
      ctx.lineWidth = 3;
      ctx.stroke();
    }

    // Cel-shaded translucent dome
    const bellGrad = ctx.createRadialGradient(-6, -12, 3, 0, 0, 26);
    bellGrad.addColorStop(0, '#FFD6FA');
    bellGrad.addColorStop(0.55, '#FF75E6');
    bellGrad.addColorStop(1, '#B82DA8');
    ctx.fillStyle = bellGrad;
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.arc(0, 6, 24, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Glossy dome highlight
    ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
    ctx.beginPath();
    ctx.ellipse(-9, -6, 8, 4, -0.45, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  private drawStarfish(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, t: number, isQueen: boolean): void {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(Math.sin(t * 2.2) * 0.14);
    ctx.lineJoin = 'round';

    const grad = ctx.createRadialGradient(-r * 0.15, -r * 0.15, r * 0.1, 0, 0, r);
    grad.addColorStop(0, '#FF85B3');
    grad.addColorStop(0.55, '#D93B7A');
    grad.addColorStop(1, '#7A1645');
    ctx.fillStyle = grad;
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 3.5;

    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = (i * Math.PI) / 5 - Math.PI / 2;
      const rad = i % 2 === 0 ? r : r * 0.46;
      const px = Math.cos(a) * rad;
      const py = Math.sin(a) * rad;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Golden crown for Starfish Queen
    if (isQueen) {
      ctx.fillStyle = '#FFE047';
      ctx.beginPath();
      ctx.moveTo(-18, -r * 0.42);
      ctx.lineTo(-14, -r * 0.72);
      ctx.lineTo(-5, -r * 0.55);
      ctx.lineTo(0, -r * 0.8);
      ctx.lineTo(5, -r * 0.55);
      ctx.lineTo(14, -r * 0.72);
      ctx.lineTo(18, -r * 0.42);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    this.drawGlossyEye(ctx, -r * 0.18, -r * 0.06, Math.max(4.5, r * 0.14), '#FFE047', true);
    this.drawGlossyEye(ctx, r * 0.18, -r * 0.06, Math.max(4.5, r * 0.14), '#FFE047', true);
    ctx.restore();
  }

  private drawMorayBoss(ctx: CanvasRenderingContext2D, x: number, y: number, scale: number, t: number): void {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    const waveY = Math.sin(t * 3.8) * 14;
    // Outer outline
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 40;
    ctx.beginPath();
    ctx.moveTo(85, 58);
    ctx.bezierCurveTo(45, -30 + waveY, 5, 32 - waveY * 0.5, -34, -2);
    ctx.stroke();

    // Rich emerald body
    ctx.strokeStyle = '#2BB86E';
    ctx.lineWidth = 31;
    ctx.stroke();

    // Lime belly highlight ribbon
    ctx.strokeStyle = '#85F2A6';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(78, 62);
    ctx.bezierCurveTo(42, -18 + waveY, 6, 38 - waveY * 0.5, -26, 6);
    ctx.stroke();

    // Fierce glossy eye & grin
    this.drawGlossyEye(ctx, -34, -8, 6.5, '#FFE047', true);
    ctx.fillStyle = '#FFFFFF';
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-48, 4);
    ctx.lineTo(-43, 12);
    ctx.lineTo(-38, 4);
    ctx.lineTo(-33, 12);
    ctx.lineTo(-28, 4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  private drawOrcaBoss(ctx: CanvasRenderingContext2D, x: number, y: number, scale: number, t: number): void {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    ctx.lineJoin = 'round';
    const wag = Math.sin(t * 6) * 8;

    // Tail fluke
    ctx.fillStyle = '#1B2538';
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(46, 0);
    ctx.quadraticCurveTo(68, -24 + wag, 78, -22 + wag);
    ctx.quadraticCurveTo(66, wag * 0.5, 78, 22 + wag);
    ctx.quadraticCurveTo(68, 24 + wag, 46, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Tall orca dorsal fin
    ctx.beginPath();
    ctx.moveTo(-8, -24);
    ctx.quadraticCurveTo(10, -58, 24, -22);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Sleek dark body
    const bodyGrad = ctx.createLinearGradient(0, -30, 0, 30);
    bodyGrad.addColorStop(0, '#334663');
    bodyGrad.addColorStop(0.55, '#1B263B');
    bodyGrad.addColorStop(1, '#0F1726');
    ctx.fillStyle = bodyGrad;
    ctx.beginPath();
    ctx.ellipse(0, 0, 56, 28, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Signature white orca belly & eye patch
    ctx.fillStyle = '#F2FAFF';
    ctx.beginPath();
    ctx.ellipse(-10, 15, 36, 11, -0.05, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(-20, -10, 12, 6, -0.25, 0, Math.PI * 2);
    ctx.fill();

    this.drawGlossyEye(ctx, -30, -5, 6.2, '#7CF8FF', true);
    ctx.restore();
  }

  // ===========================================================================
  // --- VECTOR TOON STORY PROPS ---
  // ===========================================================================
  private drawPlankton(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, t: number): void {
    ctx.save();
    const pulse = 1 + Math.sin(t * 4) * 0.14;
    const glow = ctx.createRadialGradient(x, y, 1, x, y, r * 2.3 * pulse);
    glow.addColorStop(0, 'rgba(182, 255, 118, 0.72)');
    glow.addColorStop(1, 'rgba(182, 255, 118, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(x, y, r * 2.3 * pulse, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#B8FF78';
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(x - r * 0.3, y - r * 0.3, r * 0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  private drawNet(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number): void {
    ctx.save();
    ctx.fillStyle = 'rgba(24, 38, 56, 0.22)';
    ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 6;
    ctx.strokeRect(x, y, w, h);
    ctx.strokeStyle = '#EBD4A2';
    ctx.lineWidth = 3;
    ctx.strokeRect(x, y, w, h);
    for (let gx = x + 28; gx < x + w; gx += 28) {
      ctx.beginPath();
      ctx.moveTo(gx, y);
      ctx.lineTo(gx, y + h);
      ctx.stroke();
    }
    for (let gy = y + 28; gy < y + h; gy += 28) {
      ctx.beginPath();
      ctx.moveTo(x, gy);
      ctx.lineTo(x + w, gy);
      ctx.stroke();
    }
    ctx.restore();
  }

  private drawRazorfinScrap(ctx: CanvasRenderingContext2D, x: number, y: number): void {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(-0.08);
    ctx.fillStyle = '#F0D9AC';
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.roundRect(-28, -20, 56, 40, 7);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#E82E59';
    ctx.beginPath();
    ctx.moveTo(-12, 11);
    ctx.lineTo(0, -14);
    ctx.lineTo(13, 11);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  private drawCaptainsLog(ctx: CanvasRenderingContext2D, x: number, y: number): void {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(0.06);
    const bookGrad = ctx.createLinearGradient(-30, -36, 30, 36);
    bookGrad.addColorStop(0, '#9E5827');
    bookGrad.addColorStop(1, '#5E2E0E');
    ctx.fillStyle = bookGrad;
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.roundRect(-30, -36, 60, 72, 9);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#FFE047';
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(-18, -20, 36, 11, 3);
    ctx.fill();
    ctx.stroke();
    ctx.fillRect(-16, 0, 28, 6);
    ctx.restore();
  }

  private drawToxicBarrel(ctx: CanvasRenderingContext2D, x: number, y: number, t: number): void {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(Math.sin(t * 2) * 0.14);
    const bGrad = ctx.createLinearGradient(-22, 0, 22, 0);
    bGrad.addColorStop(0, '#6B854E');
    bGrad.addColorStop(0.5, '#4A5E36');
    bGrad.addColorStop(1, '#2D3B20');
    ctx.fillStyle = bGrad;
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.roundRect(-22, -30, 44, 60, 8);
    ctx.fill();
    ctx.stroke();

    // Glowing toxic emblem
    const glow = ctx.createRadialGradient(0, 0, 2, 0, 0, 18);
    glow.addColorStop(0, 'rgba(182, 255, 77, 0.95)');
    glow.addColorStop(1, 'rgba(182, 255, 77, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, 0, 18, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#B6FF4D';
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(0, 0, 9.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  private drawCage(ctx: CanvasRenderingContext2D, x: number, y: number, fishCount: number, t: number): void {
    ctx.save();
    ctx.translate(x, y);
    const cast = [RIG_CAST.dot, RIG_CAST.school_coral, RIG_CAST.school_aqua];
    for (let i = 0; i < fishCount; i++) {
      this.drawRiggedFish(
        ctx,
        cast[i % cast.length],
        (i - (fishCount - 1) / 2) * 24,
        (i % 2) * 14 - 4,
        0.48,
        -1,
        t + i
      );
    }
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 7;
    ctx.strokeRect(-48, -40, 96, 80);
    ctx.strokeStyle = '#9BB4CC';
    ctx.lineWidth = 3.5;
    ctx.strokeRect(-48, -40, 96, 80);
    for (let bx = -28; bx <= 28; bx += 18) {
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 5.5;
      ctx.beginPath();
      ctx.moveTo(bx, -40);
      ctx.lineTo(bx, 40);
      ctx.stroke();
      ctx.strokeStyle = '#9BB4CC';
      ctx.lineWidth = 2.6;
      ctx.stroke();
    }
    ctx.restore();
  }

  private drawTidePearl(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, t: number): void {
    const pulse = 1 + Math.sin(t * 3.8) * 0.08;
    const halo = ctx.createRadialGradient(x, y, r * 0.2, x, y, r * 2.2 * pulse);
    halo.addColorStop(0, 'rgba(255, 255, 255, 0.95)');
    halo.addColorStop(0.45, 'rgba(118, 248, 255, 0.58)');
    halo.addColorStop(1, 'rgba(118, 248, 255, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(x, y, r * 2.2 * pulse, 0, Math.PI * 2);
    ctx.fill();

    const drew = this.drawSpriteCharacter(ctx, 'pearl', x, y, r * 2.2, 1, t, 0.45);
    if (!drew) {
      ctx.fillStyle = '#F2FDFF';
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  }

  private drawGlowOrb(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    r: number,
    color: string,
    t: number
  ): void {
    ctx.save();
    const pulse = 1 + Math.sin(t * 4) * 0.12;
    const glow = ctx.createRadialGradient(x, y, 2, x, y, r * 2.2 * pulse);
    glow.addColorStop(0, '#FFFFFF');
    glow.addColorStop(0.4, color);
    glow.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(x, y, r * 2.2 * pulse, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = color;
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(x - r * 0.3, y - r * 0.3, r * 0.28, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}
