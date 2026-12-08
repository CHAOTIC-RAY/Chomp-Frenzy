import {
  BossConfig,
  ComboTierConfig,
  FishKind,
  FishSpeciesConfig,
  LevelConfig,
  PowerupType,
  ShopItemConfig,
  SizeTierConfig,
} from './types';

export const WORLD_WIDTH = 2200;
export const WORLD_HEIGHT = 1100;
export const WATER_SURFACE_Y = 95;
export const SKY_TOP_Y = -340;
export const SEABED_MARGIN = 90;

export const MAX_LIVES = 3;

export const PLAYER_BASE_OPAQUE_H = 228;
export const PLAYER_BASE_OPAQUE_W = 306;
export const PLAYER_MEGAJAW_SCALE_RATIO = 228 / 321;
export const PLAYER_BASE_SPEED = 435;
export const PLAYER_DASH_SPEED = 870;
export const PLAYER_DASH_DURATION = 0.26;
export const PLAYER_DASH_COOLDOWN = 1.55;
export const COMBO_WINDOW = 2.8;

export const COMBO_TIERS: ComboTierConfig[] = [
  { minCombo: 1, multiplier: 1, label: '', color: '#FFE65C', hex: 0xffe65c },
  { minCombo: 2, multiplier: 2, label: 'x2 CHOMP!', color: '#6BFF8A', hex: 0x6bff8a },
  { minCombo: 4, multiplier: 3, label: 'x3 SUPER CHOMP!', color: '#4EE1FF', hex: 0x4ee1ff },
  { minCombo: 6, multiplier: 4, label: 'x4 FRENZY!', color: '#FF9E3D', hex: 0xff9e3d },
  { minCombo: 9, multiplier: 5, label: 'x5 MEGA CHOMP!', color: '#FF5CB8', hex: 0xff5cb8 },
];

export function getComboTier(combo: number): ComboTierConfig {
  let result = COMBO_TIERS[0];
  for (const tier of COMBO_TIERS) {
    if (combo >= tier.minCombo) {
      result = tier;
    }
  }
  return result;
}

export const SIZE_TIERS: SizeTierConfig[] = [
  {
    tier: 0,
    name: 'SMALL',
    threshold: 0,
    targetHeightPx: 56,
    speedMultiplier: 1.0,
    color: '#4EE1FF',
  },
  {
    tier: 1,
    name: 'MEDIUM',
    threshold: 85,
    targetHeightPx: 86,
    speedMultiplier: 1.04,
    color: '#FFE047',
  },
  {
    tier: 2,
    name: 'LARGE',
    threshold: 220,
    targetHeightPx: 122,
    speedMultiplier: 1.08,
    color: '#FF9838',
  },
  {
    tier: 3,
    name: 'MEGA',
    threshold: 420,
    targetHeightPx: 166,
    speedMultiplier: 1.12,
    color: '#FF4B7D',
  },
];

const NOMINAL_TIER_HEIGHTS = [30, 66, 102, 150];

/**
 * Computes a clear, unmistakable visual height for a wild fish relative to the
 * player's current size tier so:
 *  - Edible fish (fishTier <= playerTier) are visibly smaller than the player.
 *  - Dangerous fish (fishTier > playerTier) are visibly larger than the player.
 */
export function getRelativeFishTargetHeight(
  fishTier: number,
  playerTier: number,
  baseTargetHeightPx: number
): number {
  const playerH = SIZE_TIERS[playerTier]?.targetHeightPx ?? SIZE_TIERS[0].targetHeightPx;
  const tierDiff = fishTier - playerTier;

  let ratio: number;
  if (tierDiff <= -3) ratio = 0.28;
  else if (tierDiff === -2) ratio = 0.36;
  else if (tierDiff === -1) ratio = 0.46;
  else if (tierDiff === 0) ratio = 0.58; // Same tier (EDIBLE) -> clearly smaller than player
  else if (tierDiff === 1) ratio = 1.48; // +1 tier (DANGEROUS) -> clearly larger than player
  else if (tierDiff === 2) ratio = 1.82; // +2 tiers -> huge predator/threat
  else ratio = 2.15; // +3 tiers -> apex giant

  const nominalH = NOMINAL_TIER_HEIGHTS[Math.max(0, Math.min(3, fishTier))] ?? 66;
  const speciesVar = Math.max(0.94, Math.min(1.06, baseTargetHeightPx / nominalH));

  return Math.max(22, Math.min(235, Math.round(playerH * ratio * speciesVar)));
}

/**
 * Scales tier growth thresholds progressively higher on later campaign levels
 * so players must eat more fish as they advance through the ocean.
 */
export function getScaledTierThreshold(tier: number, levelId: number): number {
  const cfg = SIZE_TIERS[tier];
  if (!cfg || tier <= 0) return 0;
  let effectiveLevel = levelId;
  if (isPathDotLevelId(levelId)) {
    const parentId = getPathDotParentLevelId(levelId);
    const dotIdx = getPathDotIndex(levelId);
    effectiveLevel = parentId + (dotIdx - 1) * 0.16;
  } else if (isBranchBonusLevelId(levelId)) {
    effectiveLevel = getBranchBonusParentLevelId(levelId);
  }
  const lvl = Math.max(1, Math.min(84, effectiveLevel));
  const scale = 1 + (lvl - 1) * 0.048;
  return Math.round(cfg.threshold * scale);
}

export const FISH_SPECIES: Record<FishKind, FishSpeciesConfig> = {
  minnow: {
    kind: 'minnow',
    label: 'Blue-Green Chromis',
    bio: 'Shimmering tiny reef schooling fish found in every Maldivian lagoon.',
    iconFile: 'assets/sprites/minnow.png',
    textureKey: 'minnow',
    tier: 0,
    predator: false,
    statusEffect: 'none',
    score: 15,
    growth: 5,
    targetHeightPx: 28,
    opaqueHeightPx: 205,
    opaqueWidthPx: 241,
    speedMin: 95,
    speedMax: 160,
    chaseSpeed: 0,
    detectRadius: 0,
    loseInterestRadius: 0,
  },
  seahorse: {
    kind: 'seahorse',
    label: 'Atoll Seahorse',
    bio: 'Bouncy golden seahorse that drifts peacefully among shallow seagrass.',
    iconFile: 'assets/sprites/seahorse.png',
    textureKey: 'seahorse',
    tier: 0,
    predator: false,
    statusEffect: 'none',
    score: 22,
    growth: 6,
    targetHeightPx: 32,
    opaqueHeightPx: 248,
    opaqueWidthPx: 162,
    speedMin: 72,
    speedMax: 120,
    chaseSpeed: 0,
    detectRadius: 0,
    loseInterestRadius: 0,
  },
  clownfish: {
    kind: 'clownfish',
    label: 'Maldivian Anemonefish',
    bio: 'Iconic bright-orange Maldivian reef clownfish with crisp white stripes.',
    iconFile: 'assets/sprites/clownfish.png',
    textureKey: 'clownfish',
    tier: 1,
    predator: false,
    statusEffect: 'none',
    score: 30,
    growth: 9,
    targetHeightPx: 66,
    opaqueHeightPx: 203,
    opaqueWidthPx: 274,
    speedMin: 105,
    speedMax: 170,
    chaseSpeed: 0,
    detectRadius: 0,
    loseInterestRadius: 0,
  },
  powder_tang: {
    kind: 'powder_tang',
    label: 'Powder Blue Tang',
    bio: 'Signature sky-blue Maldivian surgeonfish with a sunny-yellow dorsal fin!',
    iconFile: 'assets/sprites/powder_tang.png',
    textureKey: 'powder_tang',
    tier: 1,
    predator: false,
    statusEffect: 'none',
    score: 38,
    growth: 9,
    targetHeightPx: 66,
    opaqueHeightPx: 190,
    opaqueWidthPx: 248,
    speedMin: 118,
    speedMax: 190,
    chaseSpeed: 0,
    detectRadius: 0,
    loseInterestRadius: 0,
  },
  butterflyfish: {
    kind: 'butterflyfish',
    label: 'Moorish Butterflyfish',
    bio: 'Cheerful yellow-and-white striped coral browser of sunlit Maldivian atolls.',
    iconFile: 'assets/sprites/butterflyfish.png',
    textureKey: 'butterflyfish',
    tier: 1,
    predator: false,
    statusEffect: 'none',
    score: 36,
    growth: 9,
    targetHeightPx: 68,
    opaqueHeightPx: 217,
    opaqueWidthPx: 248,
    speedMin: 115,
    speedMax: 185,
    chaseSpeed: 0,
    detectRadius: 0,
    loseInterestRadius: 0,
  },
  lanternfish: {
    kind: 'lanternfish',
    label: 'Atoll Lanternfish',
    bio: 'Bioluminescent night swimmer that lights up deep Maldivian channels.',
    iconFile: 'assets/sprites/lanternfish.png',
    textureKey: 'lanternfish',
    tier: 1,
    predator: false,
    statusEffect: 'none',
    score: 42,
    growth: 10,
    targetHeightPx: 64,
    opaqueHeightPx: 171,
    opaqueWidthPx: 248,
    speedMin: 100,
    speedMax: 165,
    chaseSpeed: 0,
    detectRadius: 0,
    loseInterestRadius: 0,
  },
  angelfish: {
    kind: 'angelfish',
    label: 'Regal Angelfish',
    bio: 'Vibrant ribbon-striped reef royalty gliding over coral drop-offs.',
    iconFile: 'assets/sprites/angelfish.png',
    textureKey: 'angelfish',
    tier: 2,
    predator: false,
    statusEffect: 'none',
    score: 55,
    growth: 13,
    targetHeightPx: 102,
    opaqueHeightPx: 200,
    opaqueWidthPx: 264,
    speedMin: 115,
    speedMax: 180,
    chaseSpeed: 0,
    detectRadius: 0,
    loseInterestRadius: 0,
  },
  pufferfish: {
    kind: 'pufferfish',
    label: 'Spiny Atoll Puffer',
    bio: 'Bouncy spiky puffer! Eating without a shield briefly slows you with POISON.',
    iconFile: 'assets/sprites/pufferfish.png',
    textureKey: 'pufferfish',
    tier: 2,
    predator: false,
    statusEffect: 'poison',
    score: 72,
    growth: 14,
    targetHeightPx: 98,
    opaqueHeightPx: 217,
    opaqueWidthPx: 248,
    speedMin: 82,
    speedMax: 138,
    chaseSpeed: 0,
    detectRadius: 0,
    loseInterestRadius: 0,
  },
  lionfish: {
    kind: 'lionfish',
    label: 'Red Lionfish',
    bio: 'Feathery venomous fins! Chomping it unshielded triggers brief POISON slow.',
    iconFile: 'assets/sprites/lionfish.png',
    textureKey: 'lionfish',
    tier: 2,
    predator: false,
    statusEffect: 'poison',
    score: 85,
    growth: 15,
    targetHeightPx: 102,
    opaqueHeightPx: 231,
    opaqueWidthPx: 248,
    speedMin: 88,
    speedMax: 142,
    chaseSpeed: 0,
    detectRadius: 0,
    loseInterestRadius: 0,
  },
  electric_ray: {
    kind: 'electric_ray',
    label: 'Torpedo Electric Ray',
    bio: 'Crackling Maldivian ray! Bumping it unleashes a brief SHOCK stun zap!',
    iconFile: 'assets/sprites/electric_ray.png',
    textureKey: 'electric_ray',
    tier: 2,
    predator: false,
    statusEffect: 'shock',
    score: 95,
    growth: 16,
    targetHeightPx: 98,
    opaqueHeightPx: 154,
    opaqueWidthPx: 320,
    speedMin: 112,
    speedMax: 168,
    chaseSpeed: 0,
    detectRadius: 0,
    loseInterestRadius: 0,
  },
  octopus: {
    kind: 'octopus',
    label: 'Maldivian Reef Octopus',
    bio: 'Clever coral octopus! Squirts a cartoon INK BLIND splatter when chomped!',
    iconFile: 'assets/sprites/octopus.png',
    textureKey: 'octopus',
    tier: 2,
    predator: false,
    statusEffect: 'ink',
    score: 90,
    growth: 15,
    targetHeightPx: 104,
    opaqueHeightPx: 199,
    opaqueWidthPx: 320,
    speedMin: 105,
    speedMax: 162,
    chaseSpeed: 0,
    detectRadius: 0,
    loseInterestRadius: 0,
  },
  barracuda: {
    kind: 'barracuda',
    label: 'Chevron Barracuda',
    bio: 'Fast silver atoll hunter that patrols reef channels in swift bursts.',
    iconFile: 'assets/sprites/barracuda.png',
    textureKey: 'barracuda_swim',
    animKey: 'barracuda-swim',
    tier: 2,
    predator: true,
    statusEffect: 'none',
    score: 95,
    growth: 18,
    targetHeightPx: 108,
    opaqueHeightPx: 194,
    opaqueWidthPx: 473,
    speedMin: 165,
    speedMax: 225,
    chaseSpeed: 285,
    detectRadius: 205,
    loseInterestRadius: 275,
  },
  swordfish: {
    kind: 'swordfish',
    label: 'Indian Ocean Sailfish',
    bio: 'Cobalt-blue speedster with a razor bill—one of the fastest fish in the ocean!',
    iconFile: 'assets/sprites/swordfish.png',
    textureKey: 'swordfish',
    tier: 2,
    predator: true,
    statusEffect: 'none',
    score: 110,
    growth: 19,
    targetHeightPx: 104,
    opaqueHeightPx: 182,
    opaqueWidthPx: 384,
    speedMin: 185,
    speedMax: 245,
    chaseSpeed: 305,
    detectRadius: 215,
    loseInterestRadius: 285,
  },
  shark: {
    kind: 'shark',
    label: 'Blacktip Reef Shark',
    bio: 'Apex predator of the Maldivian lagoons. Reach MEGA size to chomp it!',
    iconFile: 'assets/sprites/shark.png',
    textureKey: 'shark_swim',
    animKey: 'shark-swim',
    tier: 3,
    predator: true,
    statusEffect: 'none',
    score: 185,
    growth: 26,
    targetHeightPx: 150,
    opaqueHeightPx: 205,
    opaqueWidthPx: 374,
    speedMin: 145,
    speedMax: 200,
    chaseSpeed: 265,
    detectRadius: 235,
    loseInterestRadius: 315,
  },
};

export interface GeneratedFishSpriteMeta {
  textureKey: string;
  iconFile: string;
  animKey?: string;
  opaqueHeightPx: number;
  opaqueWidthPx: number;
}

/**
 * 10 additional image-generated Vector Toon fish sprites so every reef family
 * uses crisp, richly illustrated raster art matching the base species & predators.
 */
export const EXTRA_FISH_SPRITES: Record<string, GeneratedFishSpriteMeta> = {
  fish_chromis: {
    textureKey: 'fish_chromis',
    iconFile: 'assets/sprites/fish_chromis.png',
    opaqueWidthPx: 384,
    opaqueHeightPx: 279,
  },
  fish_parrotfish: {
    textureKey: 'fish_parrotfish',
    iconFile: 'assets/sprites/fish_parrotfish.png',
    opaqueWidthPx: 384,
    opaqueHeightPx: 270,
  },
  fish_wrasse: {
    textureKey: 'fish_wrasse',
    iconFile: 'assets/sprites/fish_wrasse.png',
    opaqueWidthPx: 384,
    opaqueHeightPx: 217,
  },
  fish_bannerfish: {
    textureKey: 'fish_bannerfish',
    iconFile: 'assets/sprites/fish_bannerfish.png',
    opaqueWidthPx: 384,
    opaqueHeightPx: 340,
  },
  fish_triggerfish: {
    textureKey: 'fish_triggerfish',
    iconFile: 'assets/sprites/fish_triggerfish.png',
    opaqueWidthPx: 384,
    opaqueHeightPx: 278,
  },
  fish_dartfish: {
    textureKey: 'fish_dartfish',
    iconFile: 'assets/sprites/fish_dartfish.png',
    opaqueWidthPx: 372,
    opaqueHeightPx: 248,
  },
  fish_boxfish: {
    textureKey: 'fish_boxfish',
    iconFile: 'assets/sprites/fish_boxfish.png',
    opaqueWidthPx: 384,
    opaqueHeightPx: 258,
  },
  fish_manta: {
    textureKey: 'fish_manta',
    iconFile: 'assets/sprites/fish_manta.png',
    opaqueWidthPx: 384,
    opaqueHeightPx: 272,
  },
  fish_grouper: {
    textureKey: 'fish_grouper',
    iconFile: 'assets/sprites/fish_grouper.png',
    opaqueWidthPx: 384,
    opaqueHeightPx: 276,
  },
  fish_hammerhead: {
    textureKey: 'fish_hammerhead',
    iconFile: 'assets/sprites/fish_hammerhead.png',
    opaqueWidthPx: 504,
    opaqueHeightPx: 301,
  },
  fish_mandarinfish: {
    textureKey: 'fish_mandarinfish',
    iconFile: 'assets/sprites/fish_mandarinfish.png',
    opaqueWidthPx: 384,
    opaqueHeightPx: 248,
  },
  fish_moorish_idol: {
    textureKey: 'fish_moorish_idol',
    iconFile: 'assets/sprites/fish_moorish_idol.png',
    opaqueWidthPx: 384,
    opaqueHeightPx: 310,
  },
  fish_moray: {
    textureKey: 'fish_moray',
    iconFile: 'assets/sprites/fish_moray.png',
    opaqueWidthPx: 384,
    opaqueHeightPx: 196,
  },
  fish_sunfish: {
    textureKey: 'fish_sunfish',
    iconFile: 'assets/sprites/fish_sunfish.png',
    opaqueWidthPx: 290,
    opaqueHeightPx: 384,
  },
  fish_marlin: {
    textureKey: 'fish_marlin',
    iconFile: 'assets/sprites/fish_marlin.png',
    opaqueWidthPx: 480,
    opaqueHeightPx: 218,
  },
  fish_coelacanth: {
    textureKey: 'fish_coelacanth',
    iconFile: 'assets/sprites/fish_coelacanth.png',
    opaqueWidthPx: 384,
    opaqueHeightPx: 204,
  },
  fish_nautilus: {
    textureKey: 'fish_nautilus',
    iconFile: 'assets/sprites/fish_nautilus.png',
    opaqueWidthPx: 353,
    opaqueHeightPx: 288,
  },
  fish_whale_shark: {
    textureKey: 'fish_whale_shark',
    iconFile: 'assets/sprites/fish_whale_shark.png',
    opaqueWidthPx: 480,
    opaqueHeightPx: 173,
  },
};

export const ALL_FISH_KINDS: FishKind[] = Object.keys(FISH_SPECIES) as FishKind[];

export const BOSS_SUB: BossConfig = {
  id: 'boss_sub',
  name: 'IRONCLAD SUB-BOSS',
  subtitle: 'Clockwork Angler Mech',
  textureKey: 'boss_sub',
  attackStyle: 'laser_beam',
  maxHp: 5,
  targetHeightPx: 188,
  opaqueHeightPx: 318,
  opaqueWidthPx: 448,
  pearlReward: 15,
  patrolSpeed: 185,
  chargeSpeed: 560,
};

export const BOSS_TYRANT: BossConfig = {
  id: 'boss_tyrant',
  name: 'THE ABYSSAL TYRANT',
  subtitle: 'Ancient Trench Leviathan',
  textureKey: 'boss_tyrant',
  attackStyle: 'razorfin_multiphase',
  maxHp: 6,
  targetHeightPx: 210,
  opaqueHeightPx: 302,
  opaqueWidthPx: 448,
  pearlReward: 25,
  patrolSpeed: 205,
  chargeSpeed: 620,
};

export const POWERUP_INFO: Record<
  PowerupType,
  { frame: number; label: string; color: string; hex: number; duration: number }
> = {
  frenzy: {
    frame: 0,
    label: 'FRENZY DASH',
    color: '#FFCA4A',
    hex: 0xffca4a,
    duration: 7.5,
  },
  shield: {
    frame: 1,
    label: 'PEARL SHIELD',
    color: '#6CF5E8',
    hex: 0x6cf5e8,
    duration: 18.0,
  },
  megajaw: {
    frame: 2,
    label: 'MEGA JAW',
    color: '#FF7096',
    hex: 0xff7096,
    duration: 4.0,
  },
  starfish: {
    frame: 3,
    label: 'STARFISH BOOST!',
    color: '#D59BFF',
    hex: 0xd59bff,
    duration: 0,
  },
};

export const SHOP_ITEMS: ShopItemConfig[] = [
  // --- ABILITIES ---
  {
    id: 'ability_breach',
    category: 'ability',
    name: 'Sky Breach Fin',
    description: 'Dash upward at the ocean surface to leap into the air & grab Sky Pearls!',
    price: 5,
    previewColor: '#4EE1FF',
  },
  {
    id: 'ability_magnet',
    category: 'ability',
    name: 'Pearl Magnet Fin',
    description: 'Pulls nearby loose pearls toward Pip from further away!',
    price: 12,
    previewColor: '#FFE047',
  },
  // --- INTEGRATED BODY SKINS ---
  {
    id: 'skin_cadet',
    category: 'skin',
    name: 'Cadet Teal',
    description: 'Pip’s classic sunlit ocean-cadet scales.',
    price: 0,
    tintHex: 0xffffff,
    skinPattern: 'cadet',
    previewColor: '#3FE2D0',
  },
  {
    id: 'skin_tiger',
    category: 'skin',
    name: 'Tiger Reef',
    description: 'Fiery orange scales with bold curved dark tiger stripes & cream belly!',
    price: 8,
    tintHex: 0xffffff,
    skinPattern: 'tiger',
    previewColor: '#FF7824',
  },
  {
    id: 'skin_koi',
    category: 'skin',
    name: 'Imperial Koi',
    description: 'Snow-white scales with vermilion & sumi-ink calico koi markings!',
    price: 10,
    tintHex: 0xffffff,
    skinPattern: 'koi',
    previewColor: '#F23827',
  },
  {
    id: 'skin_golden',
    category: 'skin',
    name: 'Sunburst Gold',
    description: 'Radiant gilded scales with sunburst rays & pearl belly!',
    price: 10,
    tintHex: 0xffffff,
    skinPattern: 'golden',
    previewColor: '#FFE047',
  },
  {
    id: 'skin_coral',
    category: 'skin',
    name: 'Coral Sunset',
    description: 'Tropical peach-magenta ombré with turquoise reef chevrons!',
    price: 12,
    tintHex: 0xffffff,
    skinPattern: 'coral',
    previewColor: '#FF5E7E',
  },
  {
    id: 'skin_emerald',
    category: 'skin',
    name: 'Kelp Camo',
    description: 'Lush emerald-jade scales with forest kelp markings & lime accents!',
    price: 12,
    tintHex: 0xffffff,
    skinPattern: 'emerald',
    previewColor: '#32CC70',
  },
  {
    id: 'skin_frost',
    category: 'skin',
    name: 'Glacier Crystal',
    description: 'Arctic ice-blue scales etched with shimmering frost facets!',
    price: 14,
    tintHex: 0xffffff,
    skinPattern: 'frost',
    previewColor: '#7CF8FF',
  },
  {
    id: 'skin_cosmic',
    category: 'skin',
    name: 'Biolume Abyss',
    description: 'Deep-sea indigo scales lit with glowing neon-cyan & magenta circuits!',
    price: 16,
    tintHex: 0xffffff,
    skinPattern: 'neon',
    previewColor: '#3BF7FF',
  },
  {
    id: 'skin_ruby',
    category: 'skin',
    name: 'Crimson Reef',
    description: 'Bold ruby champion scales accented with golden pearl spots!',
    price: 18,
    tintHex: 0xffffff,
    skinPattern: 'ruby',
    previewColor: '#E83B5C',
  },
  {
    id: 'skin_volcanic',
    category: 'skin',
    name: 'Magma Ember',
    description: 'Obsidian scales laced with glowing molten lava cracks!',
    price: 20,
    tintHex: 0xffffff,
    skinPattern: 'volcanic',
    previewColor: '#FF6B1A',
  },
  {
    id: 'skin_royal',
    category: 'skin',
    name: 'Royal Armor',
    description: 'Regal sapphire scales plated with shimmering golden scalloped armor!',
    price: 24,
    tintHex: 0xffffff,
    skinPattern: 'royal',
    previewColor: '#FFD84D',
  },
  // --- HATS & COSMETIC ACCESSORIES ---
  {
    id: 'hat_none',
    category: 'hat',
    name: 'Star Crest',
    description: 'Pip’s natural golden starfish crest.',
    price: 0,
    hatFrame: -1,
    previewColor: '#FFE047',
  },
  {
    id: 'hat_shades',
    category: 'hat',
    name: 'Cool Reef Shades',
    description: 'Sleek tinted sunglasses perched right over Pip’s eyes!',
    price: 6,
    cosmeticKey: 'shades',
    previewColor: '#4EE1FF',
  },
  {
    id: 'hat_bow',
    category: 'hat',
    name: 'Coral Ribbon Bow',
    description: 'Glossy pink-coral reef bow with a pearl knot!',
    price: 7,
    cosmeticKey: 'bow',
    previewColor: '#FF5C93',
  },
  {
    id: 'hat_snorkel',
    category: 'hat',
    name: 'Bubble Snorkel',
    description: 'Bright reef-explorer diving mask!',
    price: 8,
    hatFrame: 3,
    previewColor: '#FF9E3D',
  },
  {
    id: 'hat_goggles',
    category: 'hat',
    name: 'Explorer Goggles',
    description: 'Brass & cyan deep-sea goggles.',
    price: 10,
    hatFrame: 1,
    previewColor: '#4EE1FF',
  },
  {
    id: 'hat_chef',
    category: 'hat',
    name: 'Reef Chef Toque',
    description: 'Fluffy white chef hat for a fish with a big appetite!',
    price: 10,
    cosmeticKey: 'chef',
    previewColor: '#FFFFFF',
  },
  {
    id: 'hat_captain',
    category: 'hat',
    name: 'Admiral Cap',
    description: 'Crisp nautical captain’s cap with gold braid!',
    price: 12,
    cosmeticKey: 'captain',
    previewColor: '#1D356B',
  },
  {
    id: 'hat_crown',
    category: 'hat',
    name: 'Reef Crown',
    description: 'Royal golden crown with ruby gem!',
    price: 14,
    hatFrame: 0,
    previewColor: '#FFD84D',
  },
  {
    id: 'hat_bandana',
    category: 'hat',
    name: 'Pirate Bandana',
    description: 'Swashbuckling polka-dot scarf!',
    price: 15,
    hatFrame: 2,
    previewColor: '#FF5A72',
  },
  {
    id: 'hat_viking',
    category: 'hat',
    name: 'Reef Viking Helm',
    description: 'Polished iron helm with curved ivory horns!',
    price: 16,
    cosmeticKey: 'viking',
    previewColor: '#D4E4F7',
  },
  {
    id: 'hat_tophat',
    category: 'hat',
    name: 'Dapper Top Hat',
    description: 'Sleek midnight top hat with crimson ribbon & gold buckle!',
    price: 18,
    cosmeticKey: 'tophat',
    previewColor: '#E83B5C',
  },
  {
    id: 'hat_wizard',
    category: 'hat',
    name: 'Tide Wizard Hat',
    description: 'Starry indigo wizard hat imbued with ocean magic!',
    price: 20,
    cosmeticKey: 'wizard',
    previewColor: '#8D5CFF',
  },
  {
    id: 'hat_halo',
    category: 'hat',
    name: 'Pearl Halo',
    description: 'Luminous floating golden halo that bobs above Pip!',
    price: 22,
    cosmeticKey: 'halo',
    previewColor: '#FFE65C',
  },
  // --- SWIM TRAILS ---
  {
    id: 'trail_bubbles',
    category: 'trail',
    name: 'Classic Bubbles',
    description: 'Crisp ocean bubbles on every dash.',
    price: 0,
    trailKind: 'bubbles',
    previewColor: '#9BF9FF',
  },
  {
    id: 'trail_rainbow',
    category: 'trail',
    name: 'Rainbow Bubbles',
    description: 'Colorful prismatic bubbles as you swim!',
    price: 10,
    trailKind: 'rainbow',
    previewColor: '#FF8AE2',
  },
  {
    id: 'trail_sparkles',
    category: 'trail',
    name: 'Starlight Sparkles',
    description: 'Twinkling golden star trail!',
    price: 14,
    trailKind: 'sparkles',
    previewColor: '#FFE65C',
  },
  {
    id: 'trail_hearts',
    category: 'trail',
    name: 'Reef Hearts',
    description: 'Adorable floating pink hearts!',
    price: 16,
    trailKind: 'hearts',
    previewColor: '#FF6B9D',
  },
  {
    id: 'trail_lightning',
    category: 'trail',
    name: 'Volt Sparks',
    description: 'Crackling electric-cyan lightning trail!',
    price: 18,
    trailKind: 'lightning',
    previewColor: '#4EE1FF',
  },
  {
    id: 'trail_fire',
    category: 'trail',
    name: 'Thermal Embers',
    description: 'Blazing molten-gold underwater ember wake!',
    price: 20,
    trailKind: 'fire',
    previewColor: '#FF7B29',
  },
  {
    id: 'trail_pearls',
    category: 'trail',
    name: 'Pearl Shimmer',
    description: 'Luminous iridescent pearl wake!',
    price: 22,
    trailKind: 'pearls',
    previewColor: '#B8FFF5',
  },
];

export function getShopItem(id: string): ShopItemConfig | undefined {
  return SHOP_ITEMS.find((item) => item.id === id);
}

export {
  CAMPAIGN_LEVELS as LEVELS,
  getLevelsForMap,
  getStoryMapConfig,
  MAIN_LEVEL_COUNT,
  STORY_MAPS,
} from './storyCampaign';
import { CAMPAIGN_LEVELS } from './storyCampaign';

export const PATH_DOTS_PER_SEGMENT = 5;
export const PATH_DOT_LETTERS = ['', 'A', 'B', 'C', 'D', 'E'] as const;

export function getPathDotLevelId(fromLevelId: number, dotIndex: number): number {
  return 1000 + fromLevelId * 10 + dotIndex;
}

export function isPathDotLevelId(levelId: number): boolean {
  return levelId >= 1000 && levelId < 2000;
}

export function getPathDotParentLevelId(levelId: number): number {
  return Math.floor((levelId - 1000) / 10);
}

export function getPathDotIndex(levelId: number): number {
  return (levelId - 1000) % 10;
}

export function getBranchBonusLevelId(parentLevelId: number): number {
  return 2000 + parentLevelId;
}

export function isBranchBonusLevelId(levelId: number): boolean {
  return levelId >= 2000 && levelId < 2500;
}

export function getBranchBonusParentLevelId(levelId: number): number {
  return levelId - 2000;
}

export interface BranchBonusSpec {
  parentStageIdx: number; // 0-based index within chapterLevels (e.g. 0 = Stage 1, 4 = Stage 5)
  parentLevelId: number;
  bonusLevelId: number;
  mapX: number;
  mapY: number;
  portraitSide: 'left' | 'right';
  bonusKind: 'pearl_frenzy' | 'sky_breach';
  shortLabel: string;
}

interface BranchBonusLayoutEntry {
  parentStageIdx: number; // 0..2 for first branch, 3..5 for second branch
  mapX: number;
  mapY: number;
  portraitSide: 'left' | 'right';
}

const MAP_BRANCH_BONUS_LAYOUTS: Record<number, [BranchBonusLayoutEntry, BranchBonusLayoutEntry]> = {
  1: [
    { parentStageIdx: 1, mapX: 0.48, mapY: 0.23, portraitSide: 'left' },
    { parentStageIdx: 3, mapX: 0.50, mapY: 0.67, portraitSide: 'right' },
  ],
  2: [
    { parentStageIdx: 1, mapX: 0.15, mapY: 0.24, portraitSide: 'left' },
    { parentStageIdx: 4, mapX: 0.90, mapY: 0.24, portraitSide: 'right' },
  ],
  3: [
    { parentStageIdx: 2, mapX: 0.63, mapY: 0.23, portraitSide: 'right' },
    { parentStageIdx: 4, mapX: 0.86, mapY: 0.66, portraitSide: 'left' },
  ],
  4: [
    { parentStageIdx: 1, mapX: 0.43, mapY: 0.23, portraitSide: 'left' },
    { parentStageIdx: 4, mapX: 0.87, mapY: 0.25, portraitSide: 'right' },
  ],
  5: [
    { parentStageIdx: 0, mapX: 0.12, mapY: 0.66, portraitSide: 'right' },
    { parentStageIdx: 3, mapX: 0.74, mapY: 0.24, portraitSide: 'left' },
  ],
  6: [
    { parentStageIdx: 1, mapX: 0.09, mapY: 0.24, portraitSide: 'left' },
    { parentStageIdx: 3, mapX: 0.89, mapY: 0.26, portraitSide: 'right' },
  ],
  7: [
    { parentStageIdx: 0, mapX: 0.38, mapY: 0.66, portraitSide: 'right' },
    { parentStageIdx: 4, mapX: 0.57, mapY: 0.23, portraitSide: 'left' },
  ],
  8: [
    { parentStageIdx: 1, mapX: 0.63, mapY: 0.23, portraitSide: 'left' },
    { parentStageIdx: 4, mapX: 0.87, mapY: 0.66, portraitSide: 'right' },
  ],
  9: [
    { parentStageIdx: 0, mapX: 0.38, mapY: 0.23, portraitSide: 'right' },
    { parentStageIdx: 4, mapX: 0.89, mapY: 0.24, portraitSide: 'left' },
  ],
  10: [
    { parentStageIdx: 0, mapX: 0.35, mapY: 0.66, portraitSide: 'right' },
    { parentStageIdx: 3, mapX: 0.91, mapY: 0.24, portraitSide: 'left' },
  ],
  11: [
    { parentStageIdx: 0, mapX: 0.10, mapY: 0.24, portraitSide: 'right' },
    { parentStageIdx: 5, mapX: 0.58, mapY: 0.23, portraitSide: 'left' },
  ],
  12: [
    { parentStageIdx: 0, mapX: 0.08, mapY: 0.40, portraitSide: 'right' },
    { parentStageIdx: 4, mapX: 0.92, mapY: 0.66, portraitSide: 'left' },
  ],
};

export function getBranchBonusSpecsForMap(mapId: number): BranchBonusSpec[] {
  if (mapId <= 0) return [];
  const chapter = CAMPAIGN_LEVELS.filter((l) => l.mapId === mapId);
  if (chapter.length < 6) return [];

  const layout = MAP_BRANCH_BONUS_LAYOUTS[mapId] ?? MAP_BRANCH_BONUS_LAYOUTS[1];
  const firstEntry = layout[0];
  const secondEntry = layout[1];
  const firstParent = chapter[firstEntry.parentStageIdx] ?? chapter[0];
  const secondParent = chapter[secondEntry.parentStageIdx] ?? chapter[4];
  const secondKind: 'pearl_frenzy' | 'sky_breach' = secondParent.allowBreach ? 'sky_breach' : 'pearl_frenzy';

  return [
    {
      parentStageIdx: firstEntry.parentStageIdx,
      parentLevelId: firstParent.id,
      bonusLevelId: getBranchBonusLevelId(firstParent.id),
      mapX: firstEntry.mapX,
      mapY: firstEntry.mapY,
      portraitSide: firstEntry.portraitSide,
      bonusKind: 'pearl_frenzy',
      shortLabel: 'Pearl Cove',
    },
    {
      parentStageIdx: secondEntry.parentStageIdx,
      parentLevelId: secondParent.id,
      bonusLevelId: getBranchBonusLevelId(secondParent.id),
      mapX: secondEntry.mapX,
      mapY: secondEntry.mapY,
      portraitSide: secondEntry.portraitSide,
      bonusKind: secondKind,
      shortLabel: secondKind === 'sky_breach' ? 'Sky Atoll' : 'Pearl Vault',
    },
  ];
}

const PATH_DOT_CACHE = new Map<number, LevelConfig>();
const BRANCH_BONUS_CACHE = new Map<number, LevelConfig>();

export function getLevelConfig(levelId: number): LevelConfig {
  if (isBranchBonusLevelId(levelId)) {
    const cached = BRANCH_BONUS_CACHE.get(levelId);
    if (cached) return cached;

    const parentId = getBranchBonusParentLevelId(levelId);
    const base = CAMPAIGN_LEVELS.find((l) => l.id === parentId) ?? CAMPAIGN_LEVELS[0];
    const isSecondBranch = base.stageIndex >= 4;
    const bonusKind: 'pearl_frenzy' | 'sky_breach' =
      isSecondBranch && base.allowBreach ? 'sky_breach' : 'pearl_frenzy';
    const isSky = bonusKind === 'sky_breach';
    const duration = isSky ? 30 + Math.min(6, Math.floor(base.mapId / 2)) : 28 + Math.min(6, Math.floor(base.mapId / 2));

    const name = isSky
      ? `${base.biome} Sky Atoll`
      : isSecondBranch
        ? `${base.biome} Pearl Vault`
        : `${base.biome} Pearl Cove`;

    const story = isSky
      ? `SIDE BONUS! An off-path aerial lagoon connected to ${base.name}—dash upward through the waves for ${duration}s of Sky Pearls!`
      : `SIDE BONUS! A hidden predator-free cove branching off ${base.name}—scoop drifting Pearls & Starfish boosts for ${duration}s!`;

    const s1 = Math.round(900 + base.mapId * 140);
    const s2 = Math.round(s1 * 1.9);
    const s3 = Math.round(s1 * 3.0);

    const branchBonus: LevelConfig = {
      ...base,
      id: levelId,
      name,
      story,
      cutsceneBeats: [],
      goalGrowth: 9999,
      isBonus: true,
      bonusKind,
      bonusDuration: duration,
      allowBreach: isSky ? true : base.allowBreach,
      boss: undefined,
      unlockRequirement: base.id,
      whirlpoolInterval: 0,
      subInterval: 0,
      maxPredators: 0,
      hasSharks: false,
      powerupInterval: 4.4,
      badgeColor: isSky ? '#4EE1FF' : '#FFE047',
      starThresholds: [s1, s2, s3],
    };
    BRANCH_BONUS_CACHE.set(levelId, branchBonus);
    return branchBonus;
  }

  if (isPathDotLevelId(levelId)) {
    const cached = PATH_DOT_CACHE.get(levelId);
    if (cached) return cached;

    const parentId = getPathDotParentLevelId(levelId);
    const dotIndex = getPathDotIndex(levelId); // 1..5
    const base = CAMPAIGN_LEVELS.find((l) => l.id === parentId) ?? CAMPAIGN_LEVELS[0];
    const letter = PATH_DOT_LETTERS[dotIndex] ?? `${dotIndex}`;

    let name: string;
    let story: string;
    let goalGrowth = Math.max(55, Math.round(base.goalGrowth * 0.48));
    let isBonus = false;
    let bonusKind: LevelConfig['bonusKind'] = undefined;
    let bonusDuration: number | undefined = undefined;
    let maxPredators = Math.max(1, base.maxPredators - 1);
    let whirlpoolInterval = base.whirlpoolInterval > 0 ? base.whirlpoolInterval * 1.2 : 0;
    let subInterval = base.subInterval > 0 ? base.subInterval * 1.25 : 0;
    let starScale = 0.5;

    if (dotIndex === 1) {
      name = `Reef Sprint ${base.id}-${letter}`;
      story = `A brisk stepping-stone reef run! Gobble schools fast to grow and claim bonus pearls past ${base.name}.`;
      goalGrowth = Math.max(55, Math.round(base.goalGrowth * 0.42));
      maxPredators = Math.max(1, base.maxPredators - 1);
      whirlpoolInterval = 0;
      subInterval = 0;
      starScale = 0.46;
    } else if (dotIndex === 2) {
      name = `Pearl Current ${base.id}-${letter}`;
      story = `A shimmering current packed with drifting pearls! Scoop as many pearls as you can in 22 seconds!`;
      isBonus = true;
      bonusKind = 'pearl_frenzy';
      bonusDuration = 22;
      goalGrowth = 9999;
      maxPredators = 0;
      whirlpoolInterval = 0;
      subInterval = 0;
      starScale = 0.52;
    } else if (dotIndex === 3) {
      name = `Chomp Rush ${base.id}-${letter}`;
      story = `Dense fish schools surge through the channel! Chain big combos to outgrow the reef at top speed!`;
      goalGrowth = Math.max(65, Math.round(base.goalGrowth * 0.5));
      maxPredators = Math.max(1, base.maxPredators);
      starScale = 0.56;
    } else if (dotIndex === 4) {
      if (base.allowBreach) {
        name = `Wave Leap ${base.id}-${letter}`;
        story = `Sunlit swells ahead! Dash upward through the surface to snag floating Sky Pearls for 24 seconds!`;
        isBonus = true;
        bonusKind = 'sky_breach';
        bonusDuration = 24;
        goalGrowth = 9999;
        maxPredators = 0;
        whirlpoolInterval = 0;
        subInterval = 0;
      } else {
        name = `Current Drift ${base.id}-${letter}`;
        story = `Swirling ocean currents carry extra powerups and swift schools—ride the flow and grow fast!`;
        goalGrowth = Math.max(70, Math.round(base.goalGrowth * 0.56));
        maxPredators = Math.max(1, base.maxPredators);
      }
      starScale = 0.6;
    } else {
      name = `Predator Dash ${base.id}-${letter}`;
      story = `Swift predators patrol this final stepping-stone crossing—use Frenzy Dashes to break through for extra pearls!`;
      goalGrowth = Math.max(78, Math.round(base.goalGrowth * 0.64));
      maxPredators = Math.max(2, base.maxPredators);
      starScale = 0.66;
    }

    const dotLevel: LevelConfig = {
      ...base,
      id: levelId,
      name,
      story,
      cutsceneBeats: [], // Quick arcade stepping-stone stages jump straight into action!
      goalGrowth,
      isBonus,
      bonusKind,
      bonusDuration,
      boss: undefined,
      unlockRequirement: base.id,
      whirlpoolInterval,
      subInterval,
      maxPredators,
      powerupInterval: Math.max(6.2, base.powerupInterval * 0.78),
      starThresholds: [
        Math.round(base.starThresholds[0] * starScale),
        Math.round(base.starThresholds[1] * (starScale + 0.05)),
        Math.round(base.starThresholds[2] * (starScale + 0.1)),
      ],
    };
    PATH_DOT_CACHE.set(levelId, dotLevel);
    return dotLevel;
  }

  return CAMPAIGN_LEVELS.find((l) => l.id === levelId) ?? CAMPAIGN_LEVELS[0];
}

export const HAZARD_CONFIG = {
  whirlpoolDuration: 6.0,
  whirlpoolRadius: 230,
  whirlpoolPull: 320,
  subSpeed: 145,
  depthChargeFuse: 3.1,
  depthChargeBlastRadius: 140,
};
