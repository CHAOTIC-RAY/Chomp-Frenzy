import { ALL_FISH_KINDS, getShopItem, LEVELS } from './config';
import {
  EVOLUTION_ROOT_ID,
  isValidEvolutionFormId,
  isValidEvolutionId,
} from './evolutionTree';
import { TOTAL_FISH_SPECIES } from './fishCatalog';
import { FishKind, GraphicsQualityMode, PlayerSettings, SaveData, TouchControlsMode } from './types';

const STORAGE_KEY = 'chomp_records_v1';
const memoryFallback = new Map<string, string>();

const BASE_OWNED_ITEMS = ['skin_cadet', 'hat_none', 'trail_bubbles'];
const BASE_DISCOVERED_FISH: FishKind[] = ['minnow', 'clownfish'];
const BASE_UNLOCKED_EVOLUTIONS: string[] = [EVOLUTION_ROOT_ID];

export const DEFAULT_FISH_NAME = 'Pip';

export function sanitizeFishName(raw: unknown): string {
  if (typeof raw !== 'string') return DEFAULT_FISH_NAME;
  const cleaned = raw.replace(/[^a-zA-Z0-9 '\-!]/g, '').trim().slice(0, 16);
  return cleaned.length > 0 ? cleaned : DEFAULT_FISH_NAME;
}

export function applyFishName(text: string, fishName: string): string {
  const name = sanitizeFishName(fishName);
  if (name === DEFAULT_FISH_NAME) return text;
  return text
    .replace(/\bPIP\b/g, name.toUpperCase())
    .replace(/\bPip\b/g, name);
}

export const DEFAULT_SETTINGS: PlayerSettings = {
  touchMode: 'auto',
  joystickX: null,
  joystickY: null,
  dashX: null,
  dashY: null,
  controlsScale: 1,
  cameraZoomScale: 1,
  qualityMode: 'auto',
};

export const DEFAULT_SAVE: SaveData = {
  schemaVersion: 7,
  highScore: 0,
  bestCombo: 1,
  muted: false,
  unlockedLevel: 1,
  levelBestScores: {},
  levelStars: {},
  pearls: 5,
  growthPearls: 3,
  ownedItems: [...BASE_OWNED_ITEMS],
  equippedSkin: 'skin_cadet',
  equippedHat: 'hat_none',
  equippedTrail: 'trail_bubbles',
  discoveredFish: [...BASE_DISCOVERED_FISH],
  discoveredVariants: [],
  unlockedEvolutions: [...BASE_UNLOCKED_EVOLUTIONS],
  activeEvolutionForm: EVOLUTION_ROOT_ID,
  fishName: DEFAULT_FISH_NAME,
  settings: { ...DEFAULT_SETTINGS },
};

function readLocalFallback(key: string): unknown | null {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    const mem = memoryFallback.get(key);
    return mem ? JSON.parse(mem) : null;
  }
}

function writeLocalFallback(key: string, value: unknown): void {
  const serialized = JSON.stringify(value);
  try {
    window.localStorage.setItem(key, serialized);
  } catch {
    memoryFallback.set(key, serialized);
  }
}

function sanitizeNumberRecord(input: unknown): Record<number, number> {
  const out: Record<number, number> = {};
  if (!input || typeof input !== 'object') return out;
  for (const [k, v] of Object.entries(input as Record<string, unknown>)) {
    const id = Number(k);
    if (
      Number.isInteger(id) &&
      ((id >= 1 && id <= LEVELS.length) || (id >= 1000 && id <= 2500)) &&
      typeof v === 'number' &&
      Number.isFinite(v)
    ) {
      out[id] = Math.max(0, Math.floor(v));
    }
  }
  return out;
}

function sanitizeOwnedItems(input: unknown): string[] {
  const set = new Set<string>(BASE_OWNED_ITEMS);
  if (Array.isArray(input)) {
    for (const item of input) {
      if (typeof item === 'string' && getShopItem(item)) {
        set.add(item);
      }
    }
  }
  return Array.from(set);
}

function sanitizeDiscoveredFish(input: unknown): FishKind[] {
  const valid = new Set<string>(ALL_FISH_KINDS);
  const set = new Set<FishKind>(BASE_DISCOVERED_FISH);
  if (Array.isArray(input)) {
    for (const item of input) {
      if (typeof item === 'string' && valid.has(item)) {
        set.add(item as FishKind);
      }
    }
  }
  return Array.from(set);
}

function sanitizeDiscoveredVariants(input: unknown): number[] {
  const set = new Set<number>();
  if (Array.isArray(input)) {
    for (const item of input) {
      if (
        typeof item === 'number' &&
        Number.isInteger(item) &&
        item > ALL_FISH_KINDS.length &&
        item <= TOTAL_FISH_SPECIES
      ) {
        set.add(item);
      }
    }
  }
  return Array.from(set);
}

function sanitizeUnlockedEvolutions(input: unknown): string[] {
  const set = new Set<string>(BASE_UNLOCKED_EVOLUTIONS);
  if (Array.isArray(input)) {
    for (const item of input) {
      if (typeof item === 'string' && isValidEvolutionId(item)) {
        set.add(item);
      }
    }
  }
  return Array.from(set);
}

function sanitizeCoord(val: unknown): number | null {
  if (typeof val !== 'number' || !Number.isFinite(val)) return null;
  return Math.max(0.06, Math.min(0.94, val));
}

export function sanitizeSettings(input: unknown): PlayerSettings {
  if (!input || typeof input !== 'object') {
    return { ...DEFAULT_SETTINGS };
  }
  const obj = input as Record<string, unknown>;
  const touchMode: TouchControlsMode =
    obj.touchMode === 'always' || obj.touchMode === 'off' || obj.touchMode === 'auto'
      ? obj.touchMode
      : 'auto';
  const controlsScale =
    typeof obj.controlsScale === 'number' && Number.isFinite(obj.controlsScale)
      ? Math.max(0.75, Math.min(1.35, obj.controlsScale))
      : 1;
  const cameraZoomScale =
    typeof obj.cameraZoomScale === 'number' && Number.isFinite(obj.cameraZoomScale)
      ? Math.max(0.75, Math.min(1.25, obj.cameraZoomScale))
      : 1;
  const qualityMode: GraphicsQualityMode =
    obj.qualityMode === 'high' || obj.qualityMode === 'fast' || obj.qualityMode === 'auto'
      ? obj.qualityMode
      : 'auto';
  return {
    touchMode,
    joystickX: sanitizeCoord(obj.joystickX),
    joystickY: sanitizeCoord(obj.joystickY),
    dashX: sanitizeCoord(obj.dashX),
    dashY: sanitizeCoord(obj.dashY),
    controlsScale,
    cameraZoomScale,
    qualityMode,
  };
}

export async function loadSaveData(): Promise<SaveData> {
  const storage = window.pillowfort?.storage;
  let raw: unknown = null;
  try {
    if (storage) {
      raw = await Promise.race([
        storage.get(STORAGE_KEY, null),
        new Promise<null>((resolve) => setTimeout(() => resolve(null), 800)),
      ]);
    }
  } catch {
    raw = null;
  }

  if (!raw || typeof raw !== 'object') {
    raw = readLocalFallback(STORAGE_KEY);
  }

  if (!raw || typeof raw !== 'object') {
    return {
      ...DEFAULT_SAVE,
      levelBestScores: {},
      levelStars: {},
      ownedItems: [...BASE_OWNED_ITEMS],
      discoveredFish: [...BASE_DISCOVERED_FISH],
      discoveredVariants: [],
      unlockedEvolutions: [...BASE_UNLOCKED_EVOLUTIONS],
      activeEvolutionForm: EVOLUTION_ROOT_ID,
      settings: { ...DEFAULT_SETTINGS },
    };
  }
  const obj = raw as Record<string, unknown>;
  const unlocked =
    typeof obj.unlockedLevel === 'number' && Number.isFinite(obj.unlockedLevel)
      ? Math.max(1, Math.min(LEVELS.length, Math.floor(obj.unlockedLevel)))
      : 1;

  const ownedItems = sanitizeOwnedItems(obj.ownedItems);
  const ownedSet = new Set(ownedItems);

  const equippedSkin =
    typeof obj.equippedSkin === 'string' && ownedSet.has(obj.equippedSkin)
      ? obj.equippedSkin
      : DEFAULT_SAVE.equippedSkin;
  const equippedHat =
    typeof obj.equippedHat === 'string' && ownedSet.has(obj.equippedHat)
      ? obj.equippedHat
      : DEFAULT_SAVE.equippedHat;
  const equippedTrail =
    typeof obj.equippedTrail === 'string' && ownedSet.has(obj.equippedTrail)
      ? obj.equippedTrail
      : DEFAULT_SAVE.equippedTrail;

  const unlockedEvolutions = sanitizeUnlockedEvolutions(obj.unlockedEvolutions);
  const activeEvolutionForm =
    typeof obj.activeEvolutionForm === 'string' &&
    isValidEvolutionFormId(obj.activeEvolutionForm) &&
    unlockedEvolutions.includes(obj.activeEvolutionForm)
      ? obj.activeEvolutionForm
      : EVOLUTION_ROOT_ID;

  return {
    schemaVersion: 8,
    highScore:
      typeof obj.highScore === 'number' && Number.isFinite(obj.highScore)
        ? Math.max(0, Math.floor(obj.highScore))
        : 0,
    bestCombo:
      typeof obj.bestCombo === 'number' && Number.isFinite(obj.bestCombo)
        ? Math.max(1, Math.floor(obj.bestCombo))
        : 1,
    muted: typeof obj.muted === 'boolean' ? obj.muted : false,
    unlockedLevel: unlocked,
    levelBestScores: sanitizeNumberRecord(obj.levelBestScores),
    levelStars: sanitizeNumberRecord(obj.levelStars),
    pearls:
      typeof obj.pearls === 'number' && Number.isFinite(obj.pearls)
        ? Math.max(0, Math.floor(obj.pearls))
        : DEFAULT_SAVE.pearls,
    growthPearls:
      typeof obj.growthPearls === 'number' && Number.isFinite(obj.growthPearls)
        ? Math.max(0, Math.floor(obj.growthPearls))
        : DEFAULT_SAVE.growthPearls,
    ownedItems,
    equippedSkin,
    equippedHat,
    equippedTrail,
    discoveredFish: sanitizeDiscoveredFish(obj.discoveredFish),
    discoveredVariants: sanitizeDiscoveredVariants(obj.discoveredVariants),
    unlockedEvolutions,
    activeEvolutionForm,
    fishName: sanitizeFishName(obj.fishName),
    dailyCompletedDate:
      typeof obj.dailyCompletedDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(obj.dailyCompletedDate)
        ? obj.dailyCompletedDate
        : '',
    dailyBestScore:
      typeof obj.dailyBestScore === 'number' && Number.isFinite(obj.dailyBestScore)
        ? Math.max(0, Math.floor(obj.dailyBestScore))
        : 0,
    endlessHighScore:
      typeof obj.endlessHighScore === 'number' && Number.isFinite(obj.endlessHighScore)
        ? Math.max(0, Math.floor(obj.endlessHighScore))
        : 0,
    endlessBestWave:
      typeof obj.endlessBestWave === 'number' && Number.isFinite(obj.endlessBestWave)
        ? Math.max(0, Math.floor(obj.endlessBestWave))
        : 0,
    settings: sanitizeSettings(obj.settings),
  };
}

export function persistSaveData(data: SaveData): void {
  writeLocalFallback(STORAGE_KEY, data);
  const storage = window.pillowfort?.storage;
  if (storage) {
    storage.set(STORAGE_KEY, data).catch(() => {});
  }
}

export function registerAutoSave(getSnapshot: () => SaveData): () => void {
  const saveSnapshot = () => {
    try {
      const snap = getSnapshot();
      if (snap) {
        persistSaveData(snap);
      }
    } catch {}
  };

  const intervalId = window.setInterval(saveSnapshot, 12000);
  const onVisibility = () => {
    if (document.visibilityState === 'hidden') saveSnapshot();
  };
  const onPageHide = () => {
    saveSnapshot();
  };
  document.addEventListener('visibilitychange', onVisibility);
  window.addEventListener('pagehide', onPageHide);

  let unsubPf: (() => void) | null = null;
  const storage = window.pillowfort?.storage;
  if (storage?.onAutoSave) {
    try {
      unsubPf = storage.onAutoSave(
        () => ({ [STORAGE_KEY]: getSnapshot() }),
        { intervalMs: 12000 }
      );
    } catch {}
  }

  return () => {
    window.clearInterval(intervalId);
    document.removeEventListener('visibilitychange', onVisibility);
    window.removeEventListener('pagehide', onPageHide);
    if (unsubPf) {
      try {
        unsubPf();
      } catch {}
    }
  };
}
