import { EvolutionBonuses, EvolutionNodeConfig } from './types';

export const EVOLUTION_ROOT_ID = 'evo_root';

export const EVOLUTION_NODES: EvolutionNodeConfig[] = [
  {
    id: 'evo_root',
    name: 'Reef Cadet Finny',
    branch: 'root',
    tier: 0,
    cost: 0,
    prereqId: null,
    isForm: true,
    formLabel: 'Classic Cadet',
    shortPerk: 'Starting Form',
    description:
      'Your classic teal ocean cadet! Collect White Growth Pearls from seabed clams to evolve permanent traits and apex forms.',
    accentColor: '#4EE1FF',
    accentHex: 0x4ee1ff,
    iconSymbol: '★',
    posX: 0.13,
    posY: 0.5,
  },

  // --- AGILITY / CURRENT BRANCH (TOP) ---
  {
    id: 'evo_fins_1',
    name: 'Hydro-Stream Fins',
    branch: 'agility',
    tier: 1,
    cost: 2,
    prereqId: 'evo_root',
    isForm: false,
    shortPerk: '+12% Swim Speed',
    description:
      'Sleek sculpted fins cut cleanly through reef currents, permanently boosting your base swimming speed by 12%.',
    accentColor: '#3FE2FF',
    accentHex: 0x3fe2ff,
    iconSymbol: '≈',
    posX: 0.38,
    posY: 0.19,
  },
  {
    id: 'evo_dash_2',
    name: 'Turbo Jet Tail',
    branch: 'agility',
    tier: 2,
    cost: 3,
    prereqId: 'evo_fins_1',
    isForm: false,
    shortPerk: '-28% Dash Cooldown',
    description:
      'Powerful muscular tail strokes recharge your Dash 28% faster for nonstop chases, escapes, and sky breaches.',
    accentColor: '#29C5FF',
    accentHex: 0x29c5ff,
    iconSymbol: '⚡',
    posX: 0.63,
    posY: 0.19,
  },
  {
    id: 'evo_form_zephyr',
    name: 'Zephyr Sailfin',
    branch: 'agility',
    tier: 3,
    cost: 5,
    prereqId: 'evo_dash_2',
    isForm: true,
    formLabel: 'Zephyr Sailfin',
    shortPerk: 'Form • +15% Dash & +8% Speed',
    description:
      'Evolved high-velocity form! Grants a sweeping electric-cyan sailfin crest, +15% Dash speed, and +8% extra swim speed.',
    accentColor: '#6CF8FF',
    accentHex: 0x6cf8ff,
    iconSymbol: '➤',
    posX: 0.87,
    posY: 0.19,
  },

  // --- CHOMP / APEX BRANCH (MIDDLE) ---
  {
    id: 'evo_jaw_1',
    name: 'Wide Reef Jaw',
    branch: 'chomp',
    tier: 1,
    cost: 2,
    prereqId: 'evo_root',
    isForm: false,
    shortPerk: '+18% Chomp Radius',
    description:
      'Expand your bite reach by 18%, making it easier to snap up darting schools and chain big combo multipliers.',
    accentColor: '#FF9E3D',
    accentHex: 0xff9e3d,
    iconSymbol: '◈',
    posX: 0.38,
    posY: 0.5,
  },
  {
    id: 'evo_frenzy_2',
    name: 'Frenzy Appetite',
    branch: 'chomp',
    tier: 2,
    cost: 3,
    prereqId: 'evo_jaw_1',
    isForm: false,
    shortPerk: '+35% Frenzy & Mega Jaw',
    description:
      'Frenzy Dash and Mega Jaw powerups last 35% longer, and your combo timer stays active 25% longer between bites.',
    accentColor: '#FF6B4A',
    accentHex: 0xff6b4a,
    iconSymbol: '✦',
    posX: 0.63,
    posY: 0.5,
  },
  {
    id: 'evo_form_titan',
    name: 'Coral Titan',
    branch: 'chomp',
    tier: 3,
    cost: 5,
    prereqId: 'evo_frenzy_2',
    isForm: true,
    formLabel: 'Coral Titan',
    shortPerk: 'Form • +18% Growth & +10% Bite',
    description:
      'Evolved apex chomper! Unlocks golden-coral dorsal armor, +18% faster size growth from every fish, and +10% chomp radius.',
    accentColor: '#FFE047',
    accentHex: 0xffe047,
    iconSymbol: '♛',
    posX: 0.87,
    posY: 0.5,
  },

  // --- SURVIVAL / PEARL BRANCH (BOTTOM) ---
  {
    id: 'evo_magnet_1',
    name: 'Pearl Vortex',
    branch: 'survival',
    tier: 1,
    cost: 2,
    prereqId: 'evo_root',
    isForm: false,
    shortPerk: 'Pearl & Clam Magnet',
    description:
      'Creates a gentle hydro-vortex that pulls Pink Pearls from 85px farther away and harvests open seabed clams from a wider reach.',
    accentColor: '#5BE8B5',
    accentHex: 0x5be8b5,
    iconSymbol: '◎',
    posX: 0.38,
    posY: 0.81,
  },
  {
    id: 'evo_shield_2',
    name: 'Nacre Carapace',
    branch: 'survival',
    tier: 2,
    cost: 3,
    prereqId: 'evo_magnet_1',
    isForm: false,
    shortPerk: 'Start Shield & -40% Status',
    description:
      'Begin every dive protected by a shimmering Pearl Shield, and shrug off Shock, Poison, and Ink effects 40% faster.',
    accentColor: '#6BFF8A',
    accentHex: 0x6bff8a,
    iconSymbol: '⛨',
    posX: 0.63,
    posY: 0.81,
  },
  {
    id: 'evo_form_lumina',
    name: 'Biolume Sovereign',
    branch: 'survival',
    tier: 3,
    cost: 5,
    prereqId: 'evo_shield_2',
    isForm: true,
    formLabel: 'Biolume Sovereign',
    shortPerk: 'Form • +1 Heart & 2x Clam Pearls',
    description:
      'Evolved bioluminescent guardian! Shines with an orbiting pearl halo, grants +1 Max Heart (4 total), and doubles White Growth Pearls from clams.',
    accentColor: '#D094FF',
    accentHex: 0xd094ff,
    iconSymbol: '✧',
    posX: 0.87,
    posY: 0.81,
  },
];

const NODE_BY_ID = new Map<string, EvolutionNodeConfig>(
  EVOLUTION_NODES.map((node) => [node.id, node])
);

export function getEvolutionNode(id: string): EvolutionNodeConfig | undefined {
  return NODE_BY_ID.get(id);
}

export function isValidEvolutionId(id: string): boolean {
  return NODE_BY_ID.has(id);
}

export function isValidEvolutionFormId(id: string): boolean {
  const node = NODE_BY_ID.get(id);
  return Boolean(node && node.isForm);
}

export function canUnlockEvolution(
  nodeId: string,
  unlockedIds: readonly string[],
  growthPearls: number
): boolean {
  const node = NODE_BY_ID.get(nodeId);
  if (!node) return false;
  if (unlockedIds.includes(node.id)) return false;
  if (node.prereqId && !unlockedIds.includes(node.prereqId)) return false;
  return growthPearls >= node.cost;
}

export function computeEvolutionBonuses(unlockedIds: readonly string[]): EvolutionBonuses {
  const set = new Set(unlockedIds);

  let swimSpeedMult = 1.0;
  let dashSpeedMult = 1.0;
  let dashCooldownMult = 1.0;
  let chompRadiusMult = 1.0;
  let frenzyDurationMult = 1.0;
  let comboWindowMult = 1.0;
  let growthGainMult = 1.0;
  let pearlMagnetBonusPx = 0;
  let startWithShield = false;
  let statusDurationMult = 1.0;
  let extraGrowthPearlsPerClam = 0;
  let bonusMaxLives = 0;

  if (set.has('evo_fins_1')) swimSpeedMult += 0.12;
  if (set.has('evo_dash_2')) dashCooldownMult *= 0.72;
  if (set.has('evo_form_zephyr')) {
    dashSpeedMult += 0.15;
    swimSpeedMult += 0.08;
  }

  if (set.has('evo_jaw_1')) chompRadiusMult += 0.18;
  if (set.has('evo_frenzy_2')) {
    frenzyDurationMult += 0.35;
    comboWindowMult += 0.25;
  }
  if (set.has('evo_form_titan')) {
    growthGainMult += 0.18;
    chompRadiusMult += 0.1;
  }

  if (set.has('evo_magnet_1')) pearlMagnetBonusPx += 85;
  if (set.has('evo_shield_2')) {
    startWithShield = true;
    statusDurationMult *= 0.6;
  }
  if (set.has('evo_form_lumina')) {
    extraGrowthPearlsPerClam += 1;
    bonusMaxLives += 1;
  }

  return {
    swimSpeedMult,
    dashSpeedMult,
    dashCooldownMult,
    chompRadiusMult,
    frenzyDurationMult,
    comboWindowMult,
    growthGainMult,
    pearlMagnetBonusPx,
    startWithShield,
    statusDurationMult,
    extraGrowthPearlsPerClam,
    bonusMaxLives,
  };
}
