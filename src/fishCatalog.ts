import { ALL_FISH_KINDS, EXTRA_FISH_SPRITES, FISH_SPECIES } from './config';
import {
  FishBodyShape,
  FishCatalogEntry,
  FishFinStyle,
  FishPalette,
  FishPatternStyle,
  FishStatusEffect,
  FishTailStyle,
} from './types';

export const TOTAL_PROCEDURAL_VARIANTS = 3168; // 48 prefixes x 66 families
export const TOTAL_FISH_SPECIES = ALL_FISH_KINDS.length + TOTAL_PROCEDURAL_VARIANTS; // 3,182 species!

const BODY_SHAPES: FishBodyShape[] = [
  'reef_oval',
  'tang_disc',
  'butterfly_kite',
  'long_dart',
  'puffer_round',
  'angel_tall',
  'lantern_deep',
  'banner_crest',
  'trigger_wedge',
  'wrasse_sleek',
  'ray_glide',
  'shark_torpedo',
];

const TAIL_STYLES: FishTailStyle[] = ['forked', 'fan', 'crescent', 'ribbon', 'spade', 'whip'];
const FIN_STYLES: FishFinStyle[] = ['wave', 'spiky', 'sail', 'plume', 'stubby', 'winged'];
const PATTERN_STYLES: FishPatternStyle[] = [
  'stripes',
  'spots',
  'chevron',
  'saddle',
  'sunburst',
  'gradient',
  'biolum',
  'mosaic',
];

const PALETTES: FishPalette[] = [
  {
    name: 'Atoll Turquoise',
    bodyHex: 0x35d6c8,
    bodyCss: '#35D6C8',
    accentHex: 0xffe047,
    accentCss: '#FFE047',
    bellyHex: 0xc8fff9,
    bellyCss: '#C8FFF9',
    finHex: 0x1e9bc2,
    finCss: '#1E9BC2',
    glowHex: 0x7cf8ff,
    glowCss: '#7CF8FF',
  },
  {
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
  },
  {
    name: 'Sunburst Gold',
    bodyHex: 0xffcc29,
    bodyCss: '#FFCC29',
    accentHex: 0xff6b35,
    accentCss: '#FF6B35',
    bellyHex: 0xfff6bf,
    bellyCss: '#FFF6BF',
    finHex: 0xf5921d,
    finCss: '#F5921D',
    glowHex: 0xffe875,
    glowCss: '#FFE875',
  },
  {
    name: 'Biolume Violet',
    bodyHex: 0x8d5cff,
    bodyCss: '#8D5CFF',
    accentHex: 0x59f8ff,
    accentCss: '#59F8FF',
    bellyHex: 0xdccbff,
    bellyCss: '#DCCBFF',
    finHex: 0x5a32bd,
    finCss: '#5A32BD',
    glowHex: 0x7cf5ff,
    glowCss: '#7CF5FF',
  },
  {
    name: 'Kelp Emerald',
    bodyHex: 0x32cc70,
    bodyCss: '#32CC70',
    accentHex: 0xc2ff59,
    accentCss: '#C2FF59',
    bellyHex: 0xcbffdc,
    bellyCss: '#CBFFDC',
    finHex: 0x178c56,
    finCss: '#178C56',
    glowHex: 0x8cff9b,
    glowCss: '#8CFF9B',
  },
  {
    name: 'Crimson Reef',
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
  {
    name: 'Royal Cobalt',
    bodyHex: 0x2b7bff,
    bodyCss: '#2B7BFF',
    accentHex: 0xffe44d,
    accentCss: '#FFE44D',
    bellyHex: 0xbfe0ff,
    bellyCss: '#BFE0FF',
    finHex: 0x1745a8,
    finCss: '#1745A8',
    glowHex: 0x73c2ff,
    glowCss: '#73C2FF',
  },
  {
    name: 'Starfish Peach',
    bodyHex: 0xff9b7a,
    bodyCss: '#FF9B7A',
    accentHex: 0x5ae6d8,
    accentCss: '#5AE6D8',
    bellyHex: 0xffe6db,
    bellyCss: '#FFE6DB',
    finHex: 0xe86452,
    finCss: '#E86452',
    glowHex: 0xffc4a8,
    glowCss: '#FFC4A8',
  },
  {
    name: 'Lagoon Mint',
    bodyHex: 0x5be8b5,
    bodyCss: '#5BE8B5',
    accentHex: 0xff70a6,
    accentCss: '#FF70A6',
    bellyHex: 0xd9fff0,
    bellyCss: '#D9FFF0',
    finHex: 0x26a686,
    finCss: '#26A686',
    glowHex: 0x99ffe0,
    glowCss: '#99FFE0',
  },
  {
    name: 'Anemone Magenta',
    bodyHex: 0xe84dc4,
    bodyCss: '#E84DC4',
    accentHex: 0xfff078,
    accentCss: '#FFF078',
    bellyHex: 0xffc7f2,
    bellyCss: '#FFC7F2',
    finHex: 0xa6238a,
    finCss: '#A6238A',
    glowHex: 0xff94ea,
    glowCss: '#FF94EA',
  },
  {
    name: 'Amber Dusk',
    bodyHex: 0xf28b24,
    bodyCss: '#F28B24',
    accentHex: 0x4ee1ff,
    accentCss: '#4EE1FF',
    bellyHex: 0xffe2b8,
    bellyCss: '#FFE2B8',
    finHex: 0xb85212,
    finCss: '#B85212',
    glowHex: 0xffbc66,
    glowCss: '#FFBC66',
  },
  {
    name: 'Electric Cyan',
    bodyHex: 0x1fc8ff,
    bodyCss: '#1FC8FF',
    accentHex: 0xffffff,
    accentCss: '#FFFFFF',
    bellyHex: 0xd6f6ff,
    bellyCss: '#D6F6FF',
    finHex: 0x1174b8,
    finCss: '#1174B8',
    glowHex: 0x8cf4ff,
    glowCss: '#8CF4FF',
  },
  {
    name: 'Pearl Ivory',
    bodyHex: 0xf2f7ff,
    bodyCss: '#F2F7FF',
    accentHex: 0xff7ab8,
    accentCss: '#FF7AB8',
    bellyHex: 0xffffff,
    bellyCss: '#FFFFFF',
    finHex: 0x85c8eb,
    finCss: '#85C8EB',
    glowHex: 0xd9f9ff,
    glowCss: '#D9F9FF',
  },
  {
    name: 'Abyssal Indigo',
    bodyHex: 0x3b48b8,
    bodyCss: '#3B48B8',
    accentHex: 0x6bffea,
    accentCss: '#6BFFEA',
    bellyHex: 0x9aa6ff,
    bellyCss: '#9AA6FF',
    finHex: 0x222773,
    finCss: '#222773',
    glowHex: 0x6bffea,
    glowCss: '#6BFFEA',
  },
  {
    name: 'Mango Tang',
    bodyHex: 0xffa62b,
    bodyCss: '#FFA62B',
    accentHex: 0x2862d9,
    accentCss: '#2862D9',
    bellyHex: 0xfff0b8,
    bellyCss: '#FFF0B8',
    finHex: 0xd96614,
    finCss: '#D96614',
    glowHex: 0xffd970,
    glowCss: '#FFD970',
  },
  {
    name: 'Volcanic Ember',
    bodyHex: 0xd94826,
    bodyCss: '#D94826',
    accentHex: 0xffe45c,
    accentCss: '#FFE45C',
    bellyHex: 0xffbfa3,
    bellyCss: '#FFBFA3',
    finHex: 0x852014,
    finCss: '#852014',
    glowHex: 0xff914d,
    glowCss: '#FF914D',
  },
  {
    name: 'Glacier Frost',
    bodyHex: 0x7ef2ff,
    bodyCss: '#7EF2FF',
    accentHex: 0x3266d6,
    accentCss: '#3266D6',
    bellyHex: 0xe8fdff,
    bellyCss: '#E8FDFF',
    finHex: 0x40b8e6,
    finCss: '#40B8E6',
    glowHex: 0xb8fbff,
    glowCss: '#B8FBFF',
  },
  {
    name: 'Orchid Bloom',
    bodyHex: 0xc86bff,
    bodyCss: '#C86BFF',
    accentHex: 0xffea61,
    accentCss: '#FFEA61',
    bellyHex: 0xf2d9ff,
    bellyCss: '#F2D9FF',
    finHex: 0x8a34c9,
    finCss: '#8A34C9',
    glowHex: 0xe2a8ff,
    glowCss: '#E2A8FF',
  },
  {
    name: 'Seagrass Jade',
    bodyHex: 0x21b88a,
    bodyCss: '#21B88A',
    accentHex: 0xffcf54,
    accentCss: '#FFCF54',
    bellyHex: 0xc2ffeb,
    bellyCss: '#C2FFEB',
    finHex: 0x117a65,
    finCss: '#117A65',
    glowHex: 0x70ffd4,
    glowCss: '#70FFD4',
  },
  {
    name: 'Tangerine Spark',
    bodyHex: 0xff6e2e,
    bodyCss: '#FF6E2E',
    accentHex: 0x3ef2ff,
    accentCss: '#3EF2FF',
    bellyHex: 0xffdfc4,
    bellyCss: '#FFDFC4',
    finHex: 0xc93b12,
    finCss: '#C93B12',
    glowHex: 0xffad73,
    glowCss: '#FFAD73',
  },
  {
    name: 'Starry Sapphire',
    bodyHex: 0x1e54c8,
    bodyCss: '#1E54C8',
    accentHex: 0x9bf9ff,
    accentCss: '#9BF9FF',
    bellyHex: 0xa8c8ff,
    bellyCss: '#A8C8FF',
    finHex: 0x102d78,
    finCss: '#102D78',
    glowHex: 0x7ac8ff,
    glowCss: '#7AC8FF',
  },
  {
    name: 'Rose Quartz',
    bodyHex: 0xff7da8,
    bodyCss: '#FF7DA8',
    accentHex: 0xfff5a8,
    accentCss: '#FFF5A8',
    bellyHex: 0xffe0eb,
    bellyCss: '#FFE0EB',
    finHex: 0xd14274,
    finCss: '#D14274',
    glowHex: 0xffb8d0,
    glowCss: '#FFB8D0',
  },
  {
    name: 'Citrus Lime',
    bodyHex: 0x99e62e,
    bodyCss: '#99E62E',
    accentHex: 0x1fc8ff,
    accentCss: '#1FC8FF',
    bellyHex: 0xe6ffb8,
    bellyCss: '#E6FFB8',
    finHex: 0x5ca612,
    finCss: '#5CA612',
    glowHex: 0xccff70,
    glowCss: '#CCFF70',
  },
  {
    name: 'Midnight Opal',
    bodyHex: 0x26326b,
    bodyCss: '#26326B',
    accentHex: 0xff6be0,
    accentCss: '#FF6BE0',
    bellyHex: 0x7e8fd4,
    bellyCss: '#7E8FD4',
    finHex: 0x141b42,
    finCss: '#141B42',
    glowHex: 0xff94ec,
    glowCss: '#FF94EC',
  },
];

// 48 Maldivian atoll & ocean prefixes x 66 distinctive species families = 3,168 unique variants!
const PREFIXES = [
  'Ari',
  'Baa',
  'Vaavu',
  'Lhaviyani',
  'Addu',
  'Kaafu',
  'Noonu',
  'Raa',
  'Meemu',
  'Faafu',
  'Thaa',
  'Gaafu',
  'Sunlit',
  'Starlight',
  'Coral',
  'Pearl',
  'Lagoon',
  'Atoll',
  'Abyssal',
  'Golden',
  'Velvet',
  'Neon',
  'Thermal',
  'Monsoon',
  'Shaviyani',
  'Haa',
  'Laamu',
  'Alifu',
  'Dhaalu',
  'Gnaviyani',
  'Azure',
  'Prism',
  'Tidal',
  'Drift',
  'Sunken',
  'Radiant',
  'Crystal',
  'Opal',
  'Emerald',
  'Sapphire',
  'Aurora',
  'Twilight',
  'Zephyr',
  'Shimmer',
  'Glacier',
  'Tempest',
  'Celestial',
  'Tropical',
];

const FAMILIES: {
  name: string;
  shape: FishBodyShape;
  spriteId: string;
  tier: number;
  predator?: boolean;
  status?: FishStatusEffect;
  biomeHint: number[];
}[] = [
  // --- TIER 0 (SMALL PREY) ---
  { name: 'Chromis', shape: 'reef_oval', spriteId: 'fish_chromis', tier: 0, biomeHint: [1, 2, 7, 8] },
  { name: 'Anthias', shape: 'reef_oval', spriteId: 'fish_chromis', tier: 0, biomeHint: [1, 2, 3, 7] },
  { name: 'Damselfish', shape: 'tang_disc', spriteId: 'powder_tang', tier: 0, biomeHint: [1, 2, 4, 8] },
  { name: 'Goby', shape: 'wrasse_sleek', spriteId: 'fish_wrasse', tier: 0, biomeHint: [1, 2, 5, 7] },
  { name: 'Blenny', shape: 'wrasse_sleek', spriteId: 'fish_wrasse', tier: 0, biomeHint: [1, 2, 4, 5] },
  { name: 'Dartfish', shape: 'long_dart', spriteId: 'fish_dartfish', tier: 0, biomeHint: [1, 3, 7, 8] },
  { name: 'Cardinalfish', shape: 'reef_oval', spriteId: 'fish_chromis', tier: 0, biomeHint: [1, 3, 5, 6] },
  { name: 'Fusilier', shape: 'long_dart', spriteId: 'fish_dartfish', tier: 0, biomeHint: [1, 2, 4, 8] },
  { name: 'Glassfish', shape: 'lantern_deep', spriteId: 'lanternfish', tier: 0, biomeHint: [2, 3, 6, 7] },
  { name: 'Sprat', shape: 'long_dart', spriteId: 'minnow', tier: 0, biomeHint: [1, 2, 7, 8] },
  { name: 'Dottyback', shape: 'wrasse_sleek', spriteId: 'fish_wrasse', tier: 0, biomeHint: [1, 3, 4, 5] },
  { name: 'Pipefish', shape: 'long_dart', spriteId: 'seahorse', tier: 0, biomeHint: [2, 3, 5, 7] },
  { name: 'Mandarinfish', shape: 'reef_oval', spriteId: 'fish_mandarinfish', tier: 0, biomeHint: [1, 2, 3, 7] },
  { name: 'Dragonet', shape: 'reef_oval', spriteId: 'fish_mandarinfish', tier: 0, biomeHint: [1, 2, 5, 8] },
  { name: 'Firefish', shape: 'long_dart', spriteId: 'fish_dartfish', tier: 0, biomeHint: [1, 3, 5, 7] },
  { name: 'Jawfish', shape: 'wrasse_sleek', spriteId: 'fish_chromis', tier: 0, biomeHint: [1, 2, 4, 6] },
  { name: 'Pygmy Seahorse', shape: 'long_dart', spriteId: 'seahorse', tier: 0, biomeHint: [1, 2, 3, 8] },
  { name: 'Neon Tetra', shape: 'long_dart', spriteId: 'minnow', tier: 0, biomeHint: [1, 3, 6, 7] },

  // --- TIER 1 (MEDIUM REEF FISH) ---
  { name: 'Tang', shape: 'tang_disc', spriteId: 'powder_tang', tier: 1, biomeHint: [1, 2, 4, 7, 8] },
  { name: 'Surgeonfish', shape: 'tang_disc', spriteId: 'powder_tang', tier: 1, biomeHint: [1, 2, 4, 5] },
  { name: 'Butterflyfish', shape: 'butterfly_kite', spriteId: 'butterflyfish', tier: 1, biomeHint: [1, 2, 3, 7] },
  { name: 'Bannerfish', shape: 'banner_crest', spriteId: 'fish_bannerfish', tier: 1, biomeHint: [1, 2, 5, 8] },
  { name: 'Wrasse', shape: 'wrasse_sleek', spriteId: 'fish_wrasse', tier: 1, biomeHint: [1, 2, 4, 5] },
  { name: 'Parrotfish', shape: 'reef_oval', spriteId: 'fish_parrotfish', tier: 1, biomeHint: [1, 2, 4, 5] },
  { name: 'Snapper', shape: 'reef_oval', spriteId: 'fish_parrotfish', tier: 1, biomeHint: [1, 2, 4, 5] },
  { name: 'Sweetlips', shape: 'reef_oval', spriteId: 'clownfish', tier: 1, biomeHint: [2, 3, 4, 5] },
  { name: 'Squirrelfish', shape: 'lantern_deep', spriteId: 'lanternfish', tier: 1, biomeHint: [3, 4, 5, 6] },
  { name: 'Soldierfish', shape: 'reef_oval', spriteId: 'fish_parrotfish', tier: 1, biomeHint: [3, 4, 5, 6] },
  { name: 'Hawkfish', shape: 'wrasse_sleek', spriteId: 'fish_wrasse', tier: 1, biomeHint: [1, 2, 4, 5] },
  { name: 'Goatfish', shape: 'wrasse_sleek', spriteId: 'fish_dartfish', tier: 1, biomeHint: [1, 2, 4, 5] },
  { name: 'Rabbitfish', shape: 'tang_disc', spriteId: 'powder_tang', tier: 1, status: 'poison', biomeHint: [2, 4, 5] },
  { name: 'Boxfish', shape: 'puffer_round', spriteId: 'fish_boxfish', tier: 1, biomeHint: [1, 3, 4, 7] },
  { name: 'Filefish', shape: 'trigger_wedge', spriteId: 'fish_triggerfish', tier: 1, biomeHint: [2, 3, 4, 5] },
  { name: 'Lanternfish', shape: 'lantern_deep', spriteId: 'lanternfish', tier: 1, biomeHint: [3, 5, 6, 7] },
  { name: 'Flashlightfish', shape: 'lantern_deep', spriteId: 'lanternfish', tier: 1, biomeHint: [3, 5, 6] },
  { name: 'Nautilus', shape: 'puffer_round', spriteId: 'fish_nautilus', tier: 1, biomeHint: [2, 3, 5, 6] },
  { name: 'Anemonefish', shape: 'reef_oval', spriteId: 'clownfish', tier: 1, biomeHint: [1, 2, 7, 8] },
  { name: 'Crested Idol', shape: 'banner_crest', spriteId: 'fish_moorish_idol', tier: 1, biomeHint: [1, 2, 3, 8] },
  { name: 'Cowfish', shape: 'puffer_round', spriteId: 'fish_boxfish', tier: 1, biomeHint: [1, 2, 4, 7] },
  { name: 'Scooter Blenny', shape: 'reef_oval', spriteId: 'fish_mandarinfish', tier: 1, biomeHint: [1, 2, 5, 7] },

  // --- TIER 2 (LARGE FISH & MID-PREDATORS) ---
  { name: 'Angelfish', shape: 'angel_tall', spriteId: 'angelfish', tier: 2, biomeHint: [1, 2, 3, 5] },
  { name: 'Batfish', shape: 'angel_tall', spriteId: 'angelfish', tier: 2, biomeHint: [2, 3, 4, 5] },
  { name: 'Triggerfish', shape: 'trigger_wedge', spriteId: 'fish_triggerfish', tier: 2, biomeHint: [1, 2, 4, 5] },
  { name: 'Unicornfish', shape: 'banner_crest', spriteId: 'fish_bannerfish', tier: 2, biomeHint: [2, 3, 4, 5] },
  { name: 'Puffer', shape: 'puffer_round', spriteId: 'pufferfish', tier: 2, status: 'poison', biomeHint: [1, 4, 5] },
  { name: 'Porcupinefish', shape: 'puffer_round', spriteId: 'pufferfish', tier: 2, status: 'poison', biomeHint: [2, 4, 5, 6] },
  { name: 'Scorpionfish', shape: 'trigger_wedge', spriteId: 'lionfish', tier: 2, status: 'poison', biomeHint: [4, 5, 6] },
  { name: 'Moorish Idol', shape: 'banner_crest', spriteId: 'fish_moorish_idol', tier: 2, biomeHint: [1, 2, 3, 5] },
  { name: 'Grouper', shape: 'reef_oval', spriteId: 'fish_grouper', tier: 2, biomeHint: [2, 4, 5, 6] },
  { name: 'Trevally', shape: 'long_dart', spriteId: 'swordfish', tier: 2, predator: true, biomeHint: [2, 4, 5, 6] },
  { name: 'Tuna', shape: 'shark_torpedo', spriteId: 'barracuda', tier: 2, predator: true, biomeHint: [2, 4, 5, 6] },
  { name: 'Manta', shape: 'ray_glide', spriteId: 'fish_manta', tier: 2, biomeHint: [2, 3, 5, 6] },
  { name: 'Stingray', shape: 'ray_glide', spriteId: 'electric_ray', tier: 2, status: 'shock', biomeHint: [2, 3, 5, 6] },
  { name: 'Cuttlefish', shape: 'puffer_round', spriteId: 'octopus', tier: 2, status: 'ink', biomeHint: [3, 4, 5, 6] },
  { name: 'Barracuda', shape: 'long_dart', spriteId: 'barracuda', tier: 2, predator: true, biomeHint: [3, 4, 5, 6] },
  { name: 'Moray Eel', shape: 'wrasse_sleek', spriteId: 'fish_moray', tier: 2, predator: true, biomeHint: [2, 4, 5, 6] },
  { name: 'Coelacanth', shape: 'reef_oval', spriteId: 'fish_coelacanth', tier: 2, biomeHint: [3, 5, 6, 8] },
  { name: 'Ribbon Eel', shape: 'wrasse_sleek', spriteId: 'fish_moray', tier: 2, biomeHint: [1, 2, 3, 7] },
  { name: 'Spiral Nautilus', shape: 'puffer_round', spriteId: 'fish_nautilus', tier: 2, biomeHint: [3, 5, 6, 8] },
  { name: 'Coral Hind', shape: 'reef_oval', spriteId: 'fish_grouper', tier: 2, biomeHint: [1, 2, 4, 5] },

  // --- TIER 3 (APEX & OCEAN GIANTS) ---
  { name: 'Hammerhead', shape: 'shark_torpedo', spriteId: 'fish_hammerhead', tier: 3, predator: true, biomeHint: [3, 4, 5, 6] },
  { name: 'Reef Shark', shape: 'shark_torpedo', spriteId: 'shark', tier: 3, predator: true, biomeHint: [3, 4, 5, 6] },
  { name: 'Ocean Sunfish', shape: 'angel_tall', spriteId: 'fish_sunfish', tier: 3, biomeHint: [2, 3, 5, 8] },
  { name: 'Blue Marlin', shape: 'long_dart', spriteId: 'fish_marlin', tier: 3, predator: true, biomeHint: [2, 4, 5, 6] },
  { name: 'Whale Shark', shape: 'shark_torpedo', spriteId: 'fish_whale_shark', tier: 3, biomeHint: [1, 2, 3, 8] },
  { name: 'Ancient Coelacanth', shape: 'reef_oval', spriteId: 'fish_coelacanth', tier: 3, predator: true, biomeHint: [3, 5, 6] },
];

const HABITAT_NOTES = [
  'glides through sunlit Maldivian coral gardens.',
  'weaves gracefully among swaying seagrass meadows.',
  'shimmers along bioluminescent lagoon drop-offs.',
  'patrols sunken galleon hulls in swift formations.',
  'hovers near warm volcanic thermal currents.',
  'sparkles beneath moonlit tropical atoll waves.',
  'darts between sea fans with nimble tail strokes.',
  'gathers in dazzling schools above pearl-rich seabeds.',
  'cruises effortlessly along turquoise outer reef walls.',
  'dances through golden sunbeams in crystal-clear shallows.',
  'explores hidden coral arches and sparkling sea caves.',
  'drifts serenely over pastel staghorn coral terraces.',
  'surges through brisk oceanic channels with vibrant fins.',
  'twinkles like a jewel in deep sapphire twilight waters.',
];

function resolveSpriteMeta(spriteId: string): {
  spriteKey: string;
  iconFile: string;
  animKey?: string;
  opaqueHeightPx: number;
  opaqueWidthPx: number;
} {
  const extra = EXTRA_FISH_SPRITES[spriteId];
  if (extra) {
    return {
      spriteKey: extra.textureKey,
      iconFile: extra.iconFile,
      animKey: extra.animKey,
      opaqueHeightPx: extra.opaqueHeightPx,
      opaqueWidthPx: extra.opaqueWidthPx,
    };
  }
  const base = FISH_SPECIES[spriteId as keyof typeof FISH_SPECIES];
  if (base) {
    return {
      spriteKey: base.textureKey,
      iconFile: base.iconFile,
      animKey: base.animKey,
      opaqueHeightPx: base.opaqueHeightPx,
      opaqueWidthPx: base.opaqueWidthPx,
    };
  }
  return {
    spriteKey: 'fish_chromis',
    iconFile: 'assets/sprites/fish_chromis.png',
    opaqueHeightPx: 279,
    opaqueWidthPx: 384,
  };
}

// Deterministic integer hash for varied but reproducible traits
function hashInt(n: number): number {
  let x = (n ^ 0x45d9f3b) >>> 0;
  x = Math.imul(x ^ (x >>> 16), 0x45d9f3b) >>> 0;
  x = Math.imul(x ^ (x >>> 16), 0x45d9f3b) >>> 0;
  return (x ^ (x >>> 16)) >>> 0;
}

const CATALOG: FishCatalogEntry[] = [];
const BY_ID = new Map<string, FishCatalogEntry>();
const BY_DEX = new Map<number, FishCatalogEntry>();
const BY_BIOME_AND_TIER = new Map<string, FishCatalogEntry[]>();

function buildCatalog(): void {
  if (CATALOG.length > 0) return;

  // 1. Add the 14 iconic base Maldivian raster species (#0001..#0014)
  for (let i = 0; i < ALL_FISH_KINDS.length; i++) {
    const kind = ALL_FISH_KINDS[i];
    const sp = FISH_SPECIES[kind];
    const entry: FishCatalogEntry = {
      dexNumber: i + 1,
      id: kind,
      isBaseRaster: true,
      baseKind: kind,
      label: sp.label,
      bio: sp.bio,
      biomeIds: [1, 2, 3, 4, 5, 6],
      tier: sp.tier,
      predator: sp.predator,
      statusEffect: sp.statusEffect,
      score: sp.score,
      growth: sp.growth,
      targetHeightPx: sp.targetHeightPx,
      speedMin: sp.speedMin,
      speedMax: sp.speedMax,
      chaseSpeed: sp.chaseSpeed,
      detectRadius: sp.detectRadius,
      loseInterestRadius: sp.loseInterestRadius,
      spriteKey: sp.textureKey,
      iconFile: sp.iconFile,
      animKey: sp.animKey,
      opaqueHeightPx: sp.opaqueHeightPx,
      opaqueWidthPx: sp.opaqueWidthPx,
      bodyShape: BODY_SHAPES[i % BODY_SHAPES.length],
      tailStyle: TAIL_STYLES[i % TAIL_STYLES.length],
      finStyle: FIN_STYLES[i % FIN_STYLES.length],
      pattern: PATTERN_STYLES[i % PATTERN_STYLES.length],
      palette: PALETTES[i % PALETTES.length],
      bioluminescent: kind === 'lanternfish' || kind === 'electric_ray',
    };
    CATALOG.push(entry);
    BY_ID.set(entry.id, entry);
    BY_DEX.set(entry.dexNumber, entry);
  }

  // 2. Generate 1,104 unique catalog species (#0015..#1118) backed by image-generated Vector Toon sprites
  let dex = ALL_FISH_KINDS.length + 1;
  for (let pIdx = 0; pIdx < PREFIXES.length; pIdx++) {
    for (let fIdx = 0; fIdx < FAMILIES.length; fIdx++) {
      const h = hashInt(dex * 7919 + pIdx * 131 + fIdx * 37);
      const fam = FAMILIES[fIdx];
      const prefix = PREFIXES[pIdx];
      const palette = PALETTES[h % PALETTES.length];
      const tailStyle = TAIL_STYLES[(h >>> 4) % TAIL_STYLES.length];
      const finStyle = FIN_STYLES[(h >>> 8) % FIN_STYLES.length];
      const pattern = PATTERN_STYLES[(h >>> 12) % PATTERN_STYLES.length];
      const bioluminescent =
        pattern === 'biolum' || prefix === 'Neon' || prefix === 'Abyssal' || prefix === 'Starlight' || (h & 7) === 0;

      const tier = fam.tier;
      const predator = Boolean(fam.predator);
      const statusEffect: FishStatusEffect = fam.status ?? 'none';

      const baseTargetH = tier === 0 ? 32 : tier === 1 ? 68 : tier === 2 ? 104 : 150;
      const heightJitter = ((h >>> 16) % 5) - 2;
      const targetHeightPx = baseTargetH + heightJitter;

      const speedBase = predator ? 168 : tier === 0 ? 112 : tier === 1 ? 124 : 108;
      const speedMin = speedBase + ((h >>> 20) % 24);
      const speedMax = speedMin + 55 + ((h >>> 24) % 25);

      const score =
        (tier === 0 ? 20 : tier === 1 ? 40 : tier === 2 ? 78 : 175) + ((h >>> 18) % 16);
      const growth = tier === 0 ? 5 : tier === 1 ? 9 : tier === 2 ? 14 : 26;

      const habitatNote = HABITAT_NOTES[(h >>> 10) % HABITAT_NOTES.length];
      const id = `v_${String(dex).padStart(4, '0')}`;
      const label = `${prefix} ${fam.name}`;
      const bio = `A ${palette.name.toLowerCase()} ${fam.name.toLowerCase()} with ${pattern} markings that ${habitatNote}`;
      const spriteMeta = resolveSpriteMeta(fam.spriteId);

      const entry: FishCatalogEntry = {
        dexNumber: dex,
        id,
        isBaseRaster: false,
        label,
        bio,
        biomeIds: fam.biomeHint,
        tier,
        predator,
        statusEffect,
        score,
        growth,
        targetHeightPx,
        speedMin,
        speedMax,
        chaseSpeed: predator ? speedMax + 60 : 0,
        detectRadius: predator ? (tier >= 3 ? 230 : 200) : 0,
        loseInterestRadius: predator ? (tier >= 3 ? 310 : 270) : 0,
        spriteKey: spriteMeta.spriteKey,
        iconFile: spriteMeta.iconFile,
        animKey: spriteMeta.animKey,
        opaqueHeightPx: spriteMeta.opaqueHeightPx,
        opaqueWidthPx: spriteMeta.opaqueWidthPx,
        bodyShape: fam.shape,
        tailStyle,
        finStyle,
        pattern,
        palette,
        bioluminescent,
      };

      CATALOG.push(entry);
      BY_ID.set(entry.id, entry);
      BY_DEX.set(entry.dexNumber, entry);

      for (const bId of entry.biomeIds) {
        const key = `${bId}:${entry.tier}:${entry.predator ? 'P' : 'N'}`;
        let list = BY_BIOME_AND_TIER.get(key);
        if (!list) {
          list = [];
          BY_BIOME_AND_TIER.set(key, list);
        }
        list.push(entry);
      }

      dex += 1;
    }
  }
}

buildCatalog();

export function getAllFishCatalog(): readonly FishCatalogEntry[] {
  return CATALOG;
}

export function getCatalogEntryById(id: string): FishCatalogEntry | undefined {
  return BY_ID.get(id);
}

export function getCatalogEntryByDex(dexNumber: number): FishCatalogEntry | undefined {
  return BY_DEX.get(dexNumber);
}

function isRareProceduralEntry(entry: FishCatalogEntry): boolean {
  return (
    entry.bioluminescent ||
    entry.statusEffect !== 'none' ||
    entry.bodyShape === 'lantern_deep' ||
    entry.bodyShape === 'ray_glide' ||
    entry.bodyShape === 'puffer_round'
  );
}

export function pickProceduralFishForBiome(
  levelId: number,
  targetTier: number,
  allowPredator: boolean
): FishCatalogEntry {
  const biomeBucket = ((Math.max(1, levelId) - 1) % 8) + 1;
  const predKey = allowPredator ? 'P' : 'N';
  let pool = BY_BIOME_AND_TIER.get(`${biomeBucket}:${targetTier}:${predKey}`);
  if (!pool || pool.length === 0) {
    pool = BY_BIOME_AND_TIER.get(`${biomeBucket}:${targetTier}:N`);
  }
  if (!pool || pool.length === 0) {
    // Fallback to any procedural fish of that tier
    const fallback = CATALOG.filter(
      (c) => !c.isBaseRaster && c.tier === targetTier && (allowPredator || !c.predator)
    );
    return fallback[Math.floor(Math.random() * fallback.length)] ?? CATALOG[14];
  }

  // Make special/exotic species (bioluminescent, status-effect, deep/ray/puffer) noticeably rarer (~18%)
  const commonPool = pool.filter((e) => !isRareProceduralEntry(e));
  const rarePool = pool.filter((e) => isRareProceduralEntry(e));
  if (commonPool.length > 0 && rarePool.length > 0) {
    const chosenPool = Math.random() < 0.18 ? rarePool : commonPool;
    return chosenPool[Math.floor(Math.random() * chosenPool.length)];
  }
  return pool[Math.floor(Math.random() * pool.length)];
}

import { paintFishThumbnail } from './fishPainter';

/**
 * Renders a crisp, detailed Vector Toon thumbnail of any procedural rigged fish
 * onto a 2D Canvas for the FishDex encyclopedia cards.
 */
export function drawCatalogFishThumbnail(
  canvas: HTMLCanvasElement,
  entry: FishCatalogEntry,
  silhouetted: boolean
): void {
  paintFishThumbnail(canvas, entry, silhouetted);
}
