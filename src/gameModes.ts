import { STORY_MAPS } from './storyCampaign';
import {
  DailyChallengeConfig,
  DailyModifierId,
  DifficultyProfile,
  EndlessWaveConfig,
  GameMode,
  LevelConfig,
} from './types';

export const DAILY_LEVEL_ID = 900;
export const ENDLESS_LEVEL_ID = 901;

function hashDateKey(dateKey: string): number {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < dateKey.length; i++) {
    h ^= dateKey.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function getTodayDateKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

interface DailyModifierTemplate {
  id: DailyModifierId;
  name: string;
  badgeColor: string;
  description: string;
  playerSpeedMult: number;
  predatorSpeedMult: number;
  predatorBonusCount: number;
  scoreMult: number;
  growthMult: number;
  pearlBonusMult: number;
  whirlpoolMult: number;
  subMult: number;
  maxLivesOverride?: number;
  goalMult: number;
}

const DAILY_MODIFIERS: DailyModifierTemplate[] = [
  {
    id: 'turbo_tides',
    name: 'TURBO TIDES',
    badgeColor: '#4EE1FF',
    description: 'High-speed currents! +25% swim speed & faster predators, +35% score.',
    playerSpeedMult: 1.25,
    predatorSpeedMult: 1.22,
    predatorBonusCount: 1,
    scoreMult: 1.35,
    growthMult: 1.0,
    pearlBonusMult: 1.25,
    whirlpoolMult: 0.78,
    subMult: 1.0,
    goalMult: 1.12,
  },
  {
    id: 'predator_frenzy',
    name: 'PREDATOR FRENZY',
    badgeColor: '#FF5C8A',
    description: 'Apex hunters swarm the reef! Extra predators & sharks, +50% score.',
    playerSpeedMult: 1.05,
    predatorSpeedMult: 1.18,
    predatorBonusCount: 2,
    scoreMult: 1.5,
    growthMult: 1.05,
    pearlBonusMult: 1.4,
    whirlpoolMult: 0.9,
    subMult: 0.9,
    goalMult: 1.05,
  },
  {
    id: 'pearl_storm',
    name: 'PEARL STORM',
    badgeColor: '#FFE047',
    description: 'Shimmering pearl currents! 2x pearl drops & brisk growth target.',
    playerSpeedMult: 1.08,
    predatorSpeedMult: 1.08,
    predatorBonusCount: 1,
    scoreMult: 1.25,
    growthMult: 1.0,
    pearlBonusMult: 2.0,
    whirlpoolMult: 0.85,
    subMult: 1.0,
    goalMult: 1.18,
  },
  {
    id: 'giant_appetite',
    name: 'GIANT APPETITE',
    badgeColor: '#6BFF8A',
    description: 'Feast big! Higher growth goal, +25% growth per fish & bigger combos.',
    playerSpeedMult: 1.04,
    predatorSpeedMult: 1.12,
    predatorBonusCount: 1,
    scoreMult: 1.4,
    growthMult: 1.25,
    pearlBonusMult: 1.3,
    whirlpoolMult: 0.92,
    subMult: 0.92,
    goalMult: 1.45,
  },
  {
    id: 'hazard_gauntlet',
    name: 'HAZARD GAUNTLET',
    badgeColor: '#FF9E3D',
    description: 'Frequent whirlpools & depth-charge subs! Dodge hazards for +60% score.',
    playerSpeedMult: 1.1,
    predatorSpeedMult: 1.1,
    predatorBonusCount: 1,
    scoreMult: 1.6,
    growthMult: 1.0,
    pearlBonusMult: 1.5,
    whirlpoolMult: 0.62,
    subMult: 0.65,
    goalMult: 1.08,
  },
  {
    id: 'glass_cannon',
    name: 'GLASS CANNON',
    badgeColor: '#D094FF',
    description: 'Only 2 Hearts, but 2x Score & +20% swim speed! High risk, huge reward.',
    playerSpeedMult: 1.2,
    predatorSpeedMult: 1.15,
    predatorBonusCount: 1,
    scoreMult: 2.0,
    growthMult: 1.1,
    pearlBonusMult: 1.6,
    whirlpoolMult: 0.85,
    subMult: 0.85,
    maxLivesOverride: 2,
    goalMult: 1.0,
  },
];

const DAILY_ADJECTIVES = [
  'Tidal',
  'Sunlit',
  'Riptide',
  'Gilded',
  'Abyssal',
  'Emerald',
  'Crimson',
  'Starlight',
  'Tempest',
  'Sovereign',
];

const DAILY_NOUNS = [
  'Gauntlet',
  'Current',
  'Frenzy',
  'Run',
  'Dive',
  'Surge',
  'Reef Trial',
  'Odyssey',
];

const DAILY_CACHE = new Map<string, DailyChallengeConfig>();

export function getDailyChallenge(dateKey: string = getTodayDateKey()): DailyChallengeConfig {
  const cached = DAILY_CACHE.get(dateKey);
  if (cached) return cached;

  const seed = hashDateKey(`chomp_daily_${dateKey}`);
  const rng = mulberry32(seed);

  const mapIdx = Math.floor(rng() * STORY_MAPS.length);
  const mapCfg = STORY_MAPS[mapIdx] ?? STORY_MAPS[0];
  const modIdx = Math.floor(rng() * DAILY_MODIFIERS.length);
  const mod = DAILY_MODIFIERS[modIdx] ?? DAILY_MODIFIERS[0];

  const adj = DAILY_ADJECTIVES[Math.floor(rng() * DAILY_ADJECTIVES.length)];
  const noun = DAILY_NOUNS[Math.floor(rng() * DAILY_NOUNS.length)];
  const stageTitle = `${adj} ${noun}`;

  const baseGoal = Math.round((460 + Math.floor(rng() * 180)) * mod.goalMult);
  const baseWhirlpool = Math.max(5.8, (11.5 - rng() * 2.5) * mod.whirlpoolMult);
  const baseSub = Math.max(6.8, (13.0 - rng() * 2.5) * mod.subMult);
  const maxPredators = Math.min(7, 3 + Math.floor(rng() * 2) + mod.predatorBonusCount);

  const s1 = Math.round(1400 * mod.scoreMult);
  const s2 = Math.round(s1 * 1.9);
  const s3 = Math.round(s1 * 3.1);

  const level: LevelConfig = {
    id: DAILY_LEVEL_ID,
    mapId: mapCfg.mapId,
    stageIndex: 1,
    name: `Daily: ${stageTitle}`,
    biome: mapCfg.title,
    story: `DAILY CHALLENGE (${dateKey}) • ${mod.name}: ${mod.description}`,
    cutsceneScene: 'daily',
    cutsceneBeats: [],
    goalGrowth: baseGoal,
    mapX: 0.5,
    mapY: 0.5,
    bgTextureKey: mapCfg.bgTextureKey,
    farTint: mapCfg.farTint,
    midTint: mapCfg.midTint,
    midAlpha: mapCfg.midAlpha,
    beamColor: mapCfg.beamColor,
    bubbleTint: mapCfg.bubbleTint,
    biomeFish: mapCfg.biomeFish,
    allowBreach: mapCfg.allowBreach,
    hasShipwreckProp: mapCfg.hasShipwreckProp,
    hasThermalVents: mapCfg.hasThermalVents,
    whirlpoolInterval: baseWhirlpool,
    subInterval: baseSub,
    powerupInterval: 10.2,
    maxPredators,
    hasSharks: true,
    badgeColor: mod.badgeColor,
    starThresholds: [s1, s2, s3],
  };

  const config: DailyChallengeConfig = {
    dateKey,
    seed,
    title: stageTitle,
    biomeTitle: mapCfg.title,
    mapId: mapCfg.mapId,
    modifierId: mod.id,
    modifierName: mod.name,
    modifierDesc: mod.description,
    badgeColor: mod.badgeColor,
    pearlReward: 15,
    growthPearlReward: 2,
    playerSpeedMult: mod.playerSpeedMult,
    predatorSpeedMult: mod.predatorSpeedMult,
    scoreMult: mod.scoreMult,
    growthMult: mod.growthMult,
    pearlBonusMult: mod.pearlBonusMult,
    maxLivesOverride: mod.maxLivesOverride,
    level,
  };

  DAILY_CACHE.set(dateKey, config);
  return config;
}

const ENDLESS_WAVE_TITLES = [
  'Sunlit Warmup',
  'Rising Currents',
  'Hunter Patrol',
  'Shark Territory',
  'BOSS WAVE: APEX CLASH',
  'Whirlpool Surge',
  'Deep Ambush',
  'Submarine Sweep',
  'Abyssal Frenzy',
  'BOSS WAVE: LEVIATHAN',
];

export function getEndlessWaveConfig(wave: number): EndlessWaveConfig {
  const w = Math.max(1, Math.floor(wave));
  const mapIdx = (w - 1) % STORY_MAPS.length;
  const mapCfg = STORY_MAPS[mapIdx] ?? STORY_MAPS[0];
  const isBossWave = w % 5 === 0;

  const title = isBossWave
    ? `BOSS WAVE ${w}: ${mapCfg.boss.name}`
    : ENDLESS_WAVE_TITLES[(w - 1) % ENDLESS_WAVE_TITLES.length];

  return {
    wave: w,
    title,
    mapId: mapCfg.mapId,
    biomeTitle: mapCfg.title,
    fishQuota: isBossWave ? 8 + Math.min(20, w) : 10 + w * 3,
    maxPredators: Math.min(8, 1 + Math.floor(w * 0.75)),
    hasSharks: w >= 3,
    whirlpoolInterval: w >= 2 ? Math.max(5.0, 13.0 - w * 0.65) : 0,
    subInterval: w >= 4 ? Math.max(6.2, 14.5 - (w - 3) * 0.75) : 0,
    predatorSpeedMult: 1 + Math.min(0.55, (w - 1) * 0.055),
    predatorDetectMult: 1 + Math.min(0.5, (w - 1) * 0.045),
    predatorSpawnBias: Math.min(0.28, (w - 1) * 0.028),
    isBossWave,
    boss: isBossWave
      ? {
          ...mapCfg.boss,
          maxHp: Math.min(9, 4 + Math.floor(w / 5)),
          patrolSpeed: Math.round(mapCfg.boss.patrolSpeed * (1 + Math.min(0.35, w * 0.02))),
          chargeSpeed: Math.round(mapCfg.boss.chargeSpeed * (1 + Math.min(0.3, w * 0.018))),
        }
      : undefined,
    pearlBonus: isBossWave ? 8 : 2 + Math.floor(w / 3),
  };
}

export function buildEndlessLevelConfig(wave: number): LevelConfig {
  const wCfg = getEndlessWaveConfig(wave);
  const mapCfg = STORY_MAPS[(wCfg.mapId - 1) % STORY_MAPS.length] ?? STORY_MAPS[0];
  return {
    id: ENDLESS_LEVEL_ID,
    mapId: mapCfg.mapId,
    stageIndex: wave,
    name: `Endless Wave ${wave}`,
    biome: mapCfg.title,
    story: 'Survive escalating ocean waves and climb the Endless leaderboard!',
    cutsceneScene: 'endless',
    cutsceneBeats: [],
    goalGrowth: 999999,
    mapX: 0.5,
    mapY: 0.5,
    bgTextureKey: mapCfg.bgTextureKey,
    farTint: mapCfg.farTint,
    midTint: mapCfg.midTint,
    midAlpha: mapCfg.midAlpha,
    beamColor: mapCfg.beamColor,
    bubbleTint: mapCfg.bubbleTint,
    biomeFish: mapCfg.biomeFish,
    boss: wCfg.boss,
    allowBreach: mapCfg.allowBreach,
    hasShipwreckProp: mapCfg.hasShipwreckProp,
    hasThermalVents: mapCfg.hasThermalVents,
    whirlpoolInterval: wCfg.whirlpoolInterval,
    subInterval: wCfg.subInterval,
    powerupInterval: Math.max(8.5, 11.2 - Math.min(2.2, wave * 0.12)),
    maxPredators: wCfg.maxPredators,
    hasSharks: wCfg.hasSharks,
    badgeColor: '#FF6B4A',
    starThresholds: [2000, 5000, 10000],
  };
}

/**
 * Computes progressive difficulty scaling across Campaign maps/levels,
 * Daily Challenges, and Endless Survival waves.
 */
export function getDifficultyProfile(
  level: LevelConfig,
  mode: GameMode,
  endlessWave: number,
  daily?: DailyChallengeConfig | null
): DifficultyProfile {
  if (mode === 'endless') {
    const w = getEndlessWaveConfig(endlessWave);
    return {
      predatorSpeedMult: w.predatorSpeedMult,
      predatorDetectMult: w.predatorDetectMult,
      predatorTurnAgility: Math.min(7.2, 4.4 + (endlessWave - 1) * 0.24),
      predatorSpawnBias: w.predatorSpawnBias,
      maxWhirlpools: endlessWave >= 6 ? 3 : 2,
      maxSubmarines: endlessWave >= 8 ? 2 : 1,
      maxSwoopers: endlessWave >= 5 ? 3 : 2,
      playerSpeedMult: 1.0,
      scoreMult: 1 + Math.min(1.5, (endlessWave - 1) * 0.1),
      growthMult: 1.0,
      pearlBonusMult: 1.0,
    };
  }

  if (mode === 'daily' && daily) {
    return {
      predatorSpeedMult: 1.12 * daily.predatorSpeedMult,
      predatorDetectMult: 1.16,
      predatorTurnAgility: 5.5,
      predatorSpawnBias: 0.12,
      maxWhirlpools: daily.modifierId === 'hazard_gauntlet' ? 3 : 2,
      maxSubmarines: daily.modifierId === 'hazard_gauntlet' ? 2 : 1,
      maxSwoopers: 2,
      playerSpeedMult: daily.playerSpeedMult,
      scoreMult: daily.scoreMult,
      growthMult: daily.growthMult,
      pearlBonusMult: daily.pearlBonusMult,
    };
  }

  // Campaign progressive scaling across Maps 1..12 and Stages 1..7
  if (level.id === 1) {
    return {
      predatorSpeedMult: 0.84,
      predatorDetectMult: 0.76,
      predatorTurnAgility: 3.9,
      predatorSpawnBias: 0,
      maxWhirlpools: 1,
      maxSubmarines: 1,
      maxSwoopers: 1,
      playerSpeedMult: 1.0,
      scoreMult: 1.0,
      growthMult: 1.0,
      pearlBonusMult: 1.0,
    };
  }

  const mapNorm = Math.max(0, Math.min(1, (Math.max(1, level.mapId) - 1) / 11)); // 0..1 across 12 maps
  const stageNorm = Math.max(0, Math.min(1, (Math.max(1, level.stageIndex) - 1) / 6)); // 0..1 across 7 stages
  const combined = Math.min(1, mapNorm * 0.82 + stageNorm * 0.18);

  return {
    predatorSpeedMult: 0.96 + combined * 0.38, // 0.96x -> 1.34x
    predatorDetectMult: 0.95 + combined * 0.42, // 0.95x -> 1.37x
    predatorTurnAgility: 4.3 + combined * 2.5, // 4.3 -> 6.8
    predatorSpawnBias: combined * 0.2, // +0% -> +20% predator spawn pressure
    maxWhirlpools: level.mapId >= 7 ? 3 : 2,
    maxSubmarines: level.mapId >= 9 ? 2 : 1,
    maxSwoopers: level.mapId >= 6 ? 3 : 2,
    playerSpeedMult: 1.0,
    scoreMult: 1.0,
    growthMult: 1.0,
    pearlBonusMult: 1.0,
  };
}
