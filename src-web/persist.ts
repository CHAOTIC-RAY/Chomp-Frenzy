import { SPECIES_COUNT } from "./species";

export const SAVE_VERSION = 2;
export const SAVE_KEY = "chomp_save_v1";
const LEGACY_REEF_KEY = "reef_rampage_save_v1";

export const N_LEVELS = 16;
export const N_BOARD = 5;
export const N_HEROES = 5;

export interface ScoreEntry {
  score: number;
  at: number; // unix seconds
}

export interface SaveData {
  version: number;
  storyFurthest: number;
  storyCleared: number;
  levelBest: number[];
  levelStars: number[];
  heroes: number; // bitmask
  taBoard: ScoreEntry[];
  endlessBoard: ScoreEntry[];
  speciesEaten: number[];
  discoveredIds: number[];
  fishEaten: number;
  playTime: number;
  bossesBeaten: number;
  sound: boolean;
  music: boolean;
  volume: number;
  vibrate: boolean;
  joystick: boolean;
  leftHanded: boolean;
  joyScale: number; // 0.7 to 1.5
  joyPosX: number; // pixels offset from default
  joyPosY: number;
  abScale: number; // 0.7 to 1.5
  abPosX: number; // pixels offset from default
  abPosY: number;
  taHero: number;
  heroCustom: boolean;
  heroBody: number;
  heroBelly: number;
  heroFin: number;
  heroPattern: number;
  heroStyle: number;
  heroHat: number;
  /** Legacy 16-bit pixel art instead of the glossy vector art (default off). */
  pixelArt: boolean;
}

export function createDefaultSave(): SaveData {
  return {
    version: SAVE_VERSION,
    storyFurthest: 0,
    storyCleared: 0,
    levelBest: new Array(N_LEVELS).fill(0),
    levelStars: new Array(N_LEVELS).fill(0),
    heroes: 0b001,
    taBoard: Array.from({ length: N_BOARD }, () => ({ score: 0, at: 0 })),
    endlessBoard: Array.from({ length: N_BOARD }, () => ({ score: 0, at: 0 })),
    speciesEaten: new Array(SPECIES_COUNT).fill(0),
    discoveredIds: [],
    fishEaten: 0,
    playTime: 0,
    bossesBeaten: 0,
    sound: true,
    music: true,
    volume: 80,
    vibrate: true,
    joystick: true,
    leftHanded: false,
    joyScale: 1.0,
    joyPosX: 0,
    joyPosY: 0,
    abScale: 1.0,
    abPosX: 0,
    abPosY: 0,
    taHero: 0,
    heroCustom: false,
    heroBody: 0,
    heroBelly: 0,
    heroFin: 0,
    heroPattern: 0,
    heroStyle: 0,
    heroHat: 0,
    pixelArt: false,
  };
}

export function unlockHeroesForProgress(d: SaveData): void {
  d.heroes |= 0b00001;
  if (d.storyFurthest >= 2 || (d.storyCleared & (1 << 2)) !== 0 || d.fishEaten >= 100) {
    d.heroes |= 0b00010;
  }
  if (d.storyFurthest >= 5 || (d.storyCleared & (1 << 5)) !== 0 || d.fishEaten >= 250) {
    d.heroes |= 0b00100;
  }
  if (d.storyFurthest >= 7 || (d.storyCleared & (1 << 7)) !== 0 || d.bossesBeaten >= 1) {
    d.heroes |= 0b01000;
  }
  if (d.storyFurthest >= 9 || (d.storyCleared & (1 << 9)) !== 0 || d.bossesBeaten >= 2) {
    d.heroes |= 0b10000;
  }
}

export function hasContinue(d: SaveData): boolean {
  return d.storyFurthest > 0 || d.storyCleared !== 0;
}

export function continueLevel(d: SaveData): number {
  const max = Math.min(d.storyFurthest, N_LEVELS - 1);
  for (let i = 0; i <= max; i++) {
    if ((d.storyCleared & (1 << i)) === 0) return i;
  }
  return max;
}

export function levelUnlocked(d: SaveData, i: number): boolean {
  if (i < 0 || i >= N_LEVELS) return false;
  if (i === 11) return true; // Intruder Campaign starting point (Stage 45)
  return i <= d.storyFurthest;
}

export function heroUnlocked(d: SaveData, i: number): boolean {
  return i >= 0 && i < N_HEROES && (d.heroes & (1 << i)) !== 0;
}

export function recordLevelClear(
  d: SaveData,
  idx: number,
  score: number,
  stars: number
): void {
  if (idx < 0 || idx >= N_LEVELS) return;
  d.storyCleared |= 1 << idx;
  if (d.levelBest[idx] < score) d.levelBest[idx] = score;
  if (d.levelStars[idx] < stars) d.levelStars[idx] = Math.min(3, stars);
  const next = Math.min(idx + 1, N_LEVELS - 1);
  if (next > d.storyFurthest) d.storyFurthest = next;
  if (idx + 1 >= N_LEVELS) d.storyFurthest = N_LEVELS - 1;
  unlockHeroesForProgress(d);
}

export function pushBoard(board: ScoreEntry[], score: number, at: number): void {
  if (score <= 0) return;
  if (board.some((e) => e.score === score && e.at === at)) return;
  const entries = board.filter((e) => e.score > 0);
  entries.push({ score, at });
  entries.sort((a, b) => b.score - a.score || b.at - a.at);
  entries.length = Math.min(entries.length, N_BOARD);
  for (let i = 0; i < N_BOARD; i++) {
    board[i] = entries[i] ?? { score: 0, at: 0 };
  }
}

export function starsFor(levelScore: number, lives: number): number {
  let s = 1;
  if (levelScore >= 600) s++;
  if (lives >= 3 || levelScore >= 1500) s++;
  return Math.min(3, s);
}

export function nowSecs(): number {
  return Math.floor(Date.now() / 1000);
}

function parseLegacyRustSave(text: string): SaveData | null {
  const d = createDefaultSave();
  let sawV = false;
  for (const rawLine of text.split("\n")) {
    const line = rawLine.trim();
    if (!line) continue;
    const eq = line.indexOf("=");
    if (eq < 0) continue;
    const k = line.slice(0, eq);
    const v = line.slice(eq + 1);
    switch (k) {
      case "v":
        sawV = true;
        break;
      case "sf":
        d.storyFurthest = Math.min(N_LEVELS - 1, Math.max(0, parseInt(v, 10) || 0));
        break;
      case "sc":
        d.storyCleared = parseInt(v, 10) || 0;
        break;
      case "lb":
        v.split(",").slice(0, N_LEVELS).forEach((x, i) => (d.levelBest[i] = parseInt(x, 10) || 0));
        break;
      case "ls":
        v.split(",").slice(0, N_LEVELS).forEach((x, i) => (d.levelStars[i] = parseInt(x, 10) || 0));
        break;
      case "h":
        d.heroes = (parseInt(v, 10) || 1) | 1;
        break;
      case "fe":
        d.fishEaten = parseInt(v, 10) || 0;
        break;
      case "pt":
        d.playTime = parseFloat(v) || 0;
        break;
      case "bb":
        d.bossesBeaten = parseInt(v, 10) || 0;
        break;
      case "snd":
        d.sound = v !== "0";
        break;
      case "mus":
        d.music = v !== "0";
        break;
      case "vol":
        d.volume = Math.min(100, Math.max(0, parseInt(v, 10) || 80));
        break;
      case "vib":
        d.vibrate = v !== "0";
        break;
      case "joy":
        d.joystick = v !== "0";
        break;
      case "lh":
        d.leftHanded = v !== "0";
        break;
      case "th":
        d.taHero = Math.min(N_HEROES - 1, Math.max(0, parseInt(v, 10) || 0));
        break;
      case "hc":
        d.heroCustom = v !== "0";
        break;
      case "hb":
        d.heroBody = Math.max(0, parseInt(v, 10) || 0) % 6;
        break;
      case "hl":
        d.heroBelly = Math.max(0, parseInt(v, 10) || 0) % 6;
        break;
      case "hf":
        d.heroFin = Math.max(0, parseInt(v, 10) || 0) % 8;
        break;
      case "hp":
        d.heroPattern = Math.max(0, parseInt(v, 10) || 0) % 6;
        break;
      case "hs":
        d.heroStyle = Math.max(0, parseInt(v, 10) || 0) % 4;
        break;
      case "hh":
        d.heroHat = Math.max(0, parseInt(v, 10) || 0) % 6;
        break;
    }
  }
  if (!sawV) return null;
  unlockHeroesForProgress(d);
  return d;
}

/** Clamp numeric fields so a corrupt/hand-edited save can never feed NaN/huge values into the game. */
function sanitizeSave(d: SaveData, def: SaveData): void {
  const num = (v: unknown, lo: number, hi: number, fb: number): number => {
    const n = Number(v);
    return Number.isFinite(n) ? Math.min(hi, Math.max(lo, n)) : fb;
  };
  d.volume = num(d.volume, 0, 100, def.volume);
  d.joyScale = num(d.joyScale, 0.7, 1.5, 1);
  d.abScale = num(d.abScale, 0.7, 1.5, 1);
  d.joyPosX = num(d.joyPosX, -600, 600, 0);
  d.joyPosY = num(d.joyPosY, -600, 600, 0);
  d.abPosX = num(d.abPosX, -600, 600, 0);
  d.abPosY = num(d.abPosY, -600, 600, 0);
  d.storyFurthest = Math.floor(num(d.storyFurthest, 0, N_LEVELS, 0));
  d.storyCleared = Math.floor(num(d.storyCleared, 0, N_LEVELS, 0));
  d.taHero = Math.floor(num(d.taHero, 0, N_HEROES - 1, 0));
  d.heroes = Math.floor(num(d.heroes, 1, (1 << N_HEROES) - 1, 1)) | 1;
  d.fishEaten = Math.max(0, Math.floor(num(d.fishEaten, 0, 1e12, 0)));
  d.playTime = num(d.playTime, 0, 1e12, 0);
  d.bossesBeaten = Math.floor(num(d.bossesBeaten, 0, 1e6, 0));
  d.levelBest = d.levelBest.map((v) => num(v, 0, 1e12, 0));
  d.levelStars = d.levelStars.map((v) => Math.floor(num(v, 0, 3, 0)));
  d.speciesEaten = d.speciesEaten.map((v) => Math.floor(num(v, 0, 1e9, 0)));
  d.taBoard = d.taBoard.map((e) => ({ score: num(e?.score, 0, 1e12, 0), at: num(e?.at, 0, 1e12, 0) }));
  d.endlessBoard = d.endlessBoard.map((e) => ({ score: num(e?.score, 0, 1e12, 0), at: num(e?.at, 0, 1e12, 0) }));
  d.discoveredIds = d.discoveredIds.filter((i) => Number.isInteger(i) && i >= 0 && i < SPECIES_COUNT);
  d.pixelArt = d.pixelArt === true;
  d.sound = d.sound !== false;
  d.music = d.music !== false;
}

export function loadSave(): SaveData {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<SaveData>;
      const def = createDefaultSave();
      const merged: SaveData = {
        ...def,
        ...parsed,
        levelBest: Array.isArray(parsed.levelBest)
          ? def.levelBest.map((_, i) => parsed.levelBest![i] ?? 0)
          : def.levelBest,
        levelStars: Array.isArray(parsed.levelStars)
          ? def.levelStars.map((_, i) => parsed.levelStars![i] ?? 0)
          : def.levelStars,
        taBoard: Array.isArray(parsed.taBoard)
          ? def.taBoard.map((_, i) => parsed.taBoard![i] ?? { score: 0, at: 0 })
          : def.taBoard,
        endlessBoard: Array.isArray(parsed.endlessBoard)
          ? def.endlessBoard.map((_, i) => parsed.endlessBoard![i] ?? { score: 0, at: 0 })
          : def.endlessBoard,
        speciesEaten: Array.isArray(parsed.speciesEaten)
          ? def.speciesEaten.map((_, i) => parsed.speciesEaten![i] ?? 0)
          : def.speciesEaten,
        discoveredIds: Array.isArray(parsed.discoveredIds) ? parsed.discoveredIds : [],
        heroBody: Math.max(0, Number(parsed.heroBody) || 0) % 6,
        heroBelly: Math.max(0, Number(parsed.heroBelly) || 0) % 6,
        heroFin: Math.max(0, Number(parsed.heroFin) || 0) % 8,
        heroPattern: Math.max(0, Number(parsed.heroPattern) || 0) % 6,
        heroStyle: Math.max(0, Number(parsed.heroStyle) || 0) % 4,
        heroHat: Math.max(0, Number(parsed.heroHat) || 0) % 6,
      };
      sanitizeSave(merged, def);
      unlockHeroesForProgress(merged);
      return merged;
    }

    const legacy = localStorage.getItem(LEGACY_REEF_KEY);
    if (legacy) {
      const d = parseLegacyRustSave(legacy);
      if (d) {
        saveGame(d);
        return d;
      }
    }
  } catch {
    // ignore storage failures
  }
  return createDefaultSave();
}

export function saveGame(d: SaveData): void {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(d));
  } catch {
    // ignore storage failures
  }
}

export function resetSave(): SaveData {
  try {
    localStorage.removeItem(SAVE_KEY);
    localStorage.removeItem(LEGACY_REEF_KEY);
  } catch {
    // ignore
  }
  const fresh = createDefaultSave();
  saveGame(fresh);
  return fresh;
}

export function vibrate(ms: number): void {
  try {
    if (typeof navigator !== "undefined" && typeof navigator.vibrate === "function") {
      navigator.vibrate(ms);
    }
  } catch {
    // ignore
  }
}

export function formatDate(at: number): string {
  if (!at) return "—";
  const dt = new Date(at * 1000);
  const y = dt.getUTCFullYear();
  const m = String(dt.getUTCMonth() + 1).padStart(2, "0");
  const day = String(dt.getUTCDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function formatPlayTime(secs: number): string {
  const t = Math.max(0, Math.floor(secs));
  const h = Math.floor(t / 3600);
  const m = Math.floor((t % 3600) / 60);
  const s = t % 60;
  return h > 0 ? `${h}h ${String(m).padStart(2, "0")}m` : `${m}m ${String(s).padStart(2, "0")}s`;
}
