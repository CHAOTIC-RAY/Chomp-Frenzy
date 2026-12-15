import { CutsceneBeat, LevelConfig, StoryMapConfig } from './types';

export const STORY_MAPS: StoryMapConfig[] = [
  {
    mapId: 1,
    title: 'Sunlit Lagoon',
    subtitle: "Pip's Quiet Home",
    story:
      "Pip's quiet home. Pip must grow up fast when a mysterious trawler tears the school apart. Pip is the only one who escapes.",
    badgeColor: '#4EE1FF',
    mapTintHex: 0x05243b,
    bgTextureKey: 'reef_far',
    farTint: 0xffffff,
    midTint: 0xffffff,
    midAlpha: 0.9,
    beamColor: 0xfff7b8,
    bubbleTint: 0xbcf7ff,
    biomeFish: ['minnow', 'seahorse', 'clownfish', 'powder_tang', 'butterflyfish', 'pufferfish', 'barracuda'],
    allowBreach: true,
    boss: {
      id: 'boss_gull_captain',
      name: 'GULL CAPTAIN',
      subtitle: 'Lagoon Sky Raider',
      textureKey: 'boss_gull_captain',
      attackStyle: 'feather_volley',
      maxHp: 4,
      targetHeightPx: 174,
      opaqueHeightPx: 318,
      opaqueWidthPx: 448,
      pearlReward: 12,
      patrolSpeed: 175,
      chargeSpeed: 500,
    },
  },
  {
    mapId: 2,
    title: 'Seagrass Meadows',
    subtitle: "Marlo's Whispering Shallows",
    story:
      "Pip meets Marlo, a nervous seahorse who saw where the net went. Marlo needs help finding his missing family and trades what he knows for Pip's protection.",
    badgeColor: '#6BFF8A',
    mapTintHex: 0x08332a,
    bgTextureKey: 'bg_kelp',
    farTint: 0xd8fff0,
    midTint: 0x8ef5c8,
    midAlpha: 0.42,
    beamColor: 0xc8ffde,
    bubbleTint: 0xa6ffde,
    biomeFish: ['minnow', 'seahorse', 'clownfish', 'butterflyfish', 'powder_tang', 'octopus', 'barracuda'],
    allowBreach: true,
    boss: {
      id: 'boss_barracuda_bruiser',
      name: 'BARRACUDA BRUISER',
      subtitle: 'Meadow Enforcer',
      textureKey: 'boss_barracuda_bruiser',
      attackStyle: 'shield_jaw_dash',
      maxHp: 4,
      targetHeightPx: 170,
      opaqueHeightPx: 188,
      opaqueWidthPx: 361,
      pearlReward: 14,
      patrolSpeed: 215,
      chargeSpeed: 560,
    },
  },
  {
    mapId: 3,
    title: 'Coral Reef',
    subtitle: 'The Fading Atoll',
    story:
      'The reef is losing its color. Old Pinch, a grumpy hermit crab, reveals the Tide Pearl has been stolen, which is why the ocean is dying.',
    badgeColor: '#FF85A1',
    mapTintHex: 0x3b1830,
    bgTextureKey: 'bg_lagoon',
    farTint: 0xffe4ec,
    midTint: 0xffb3c8,
    midAlpha: 0.38,
    beamColor: 0xffe0c8,
    bubbleTint: 0xffd0e0,
    biomeFish: ['minnow', 'clownfish', 'powder_tang', 'butterflyfish', 'angelfish', 'pufferfish', 'lionfish', 'barracuda'],
    allowBreach: true,
    boss: {
      id: 'boss_starfish_queen',
      name: 'STARFISH QUEEN',
      subtitle: 'Crown-of-Thorns Tyrant',
      textureKey: 'boss_starfish_queen',
      attackStyle: 'starburst_spikes',
      maxHp: 5,
      targetHeightPx: 188,
      opaqueHeightPx: 302,
      opaqueWidthPx: 448,
      pearlReward: 16,
      patrolSpeed: 185,
      chargeSpeed: 540,
    },
  },
  {
    mapId: 4,
    title: 'Kelp Forest',
    subtitle: 'Shadow of the Otter Gang',
    story:
      "Cold currents have driven hungry predators into the forest. Lord Razorfin hired an otter gang to watch the waters, and Pip must sneak past them for proof.",
    badgeColor: '#48E59B',
    mapTintHex: 0x062b22,
    bgTextureKey: 'bg_kelp',
    farTint: 0xa6f0c8,
    midTint: 0x56c98e,
    midAlpha: 0.48,
    beamColor: 0xb2ffcf,
    bubbleTint: 0x9effd0,
    biomeFish: ['minnow', 'seahorse', 'powder_tang', 'angelfish', 'lionfish', 'electric_ray', 'swordfish', 'barracuda'],
    allowBreach: false,
    boss: {
      id: 'boss_slick_otter',
      name: 'SLICK THE OTTER BOSS',
      subtitle: 'Kelp Gang Leader',
      textureKey: 'boss_slick_otter',
      attackStyle: 'zigzag_ambush',
      maxHp: 5,
      targetHeightPx: 186,
      opaqueHeightPx: 318,
      opaqueWidthPx: 448,
      pearlReward: 18,
      patrolSpeed: 205,
      chargeSpeed: 575,
    },
  },
  {
    mapId: 5,
    title: 'Sunken Shipwreck',
    subtitle: 'Inside the Rotting Trawler',
    story:
      "Inside the rotting trawler, Pip uncovers the captain's log proving Lord Razorfin paid humans and sea creatures to herd schools into the deep.",
    badgeColor: '#FFBA47',
    mapTintHex: 0x33200a,
    bgTextureKey: 'bg_shipwreck',
    farTint: 0xffe4bd,
    midTint: 0xd9a86c,
    midAlpha: 0.28,
    beamColor: 0xffe89e,
    bubbleTint: 0xfff0b3,
    biomeFish: ['minnow', 'clownfish', 'pufferfish', 'lanternfish', 'octopus', 'lionfish', 'electric_ray', 'barracuda', 'shark'],
    allowBreach: false,
    hasShipwreckProp: true,
    boss: {
      id: 'boss_madame_mora',
      name: 'MADAME MORA',
      subtitle: 'Electric Wreck Octopus',
      textureKey: 'boss_madame_mora',
      attackStyle: 'electric_ink_coils',
      maxHp: 5,
      targetHeightPx: 196,
      opaqueHeightPx: 302,
      opaqueWidthPx: 448,
      pearlReward: 20,
      patrolSpeed: 195,
      chargeSpeed: 585,
    },
  },
  {
    mapId: 6,
    title: 'Open Ocean',
    subtitle: 'The Great Tuna Migration',
    story:
      "Pip joins a tuna migration traveling toward the Abyss. It's a race against time, and against sharks that hunt the weak and the slow.",
    badgeColor: '#4BA3FF',
    mapTintHex: 0x062047,
    bgTextureKey: 'bg_clockwork',
    farTint: 0x99d6ff,
    midTint: 0x5caeff,
    midAlpha: 0.24,
    beamColor: 0xa8e6ff,
    bubbleTint: 0xb8ecff,
    biomeFish: ['minnow', 'powder_tang', 'butterflyfish', 'angelfish', 'electric_ray', 'swordfish', 'barracuda', 'shark'],
    allowBreach: true,
    boss: {
      id: 'boss_hammerhead',
      name: 'HAMMERHEAD HUNTER',
      subtitle: 'Open-Sea Apex Stalker',
      textureKey: 'boss_hammerhead',
      attackStyle: 'shockwave_jaw_charge',
      maxHp: 5,
      targetHeightPx: 198,
      opaqueHeightPx: 263,
      opaqueWidthPx: 363,
      pearlReward: 22,
      patrolSpeed: 215,
      chargeSpeed: 610,
    },
  },
  {
    mapId: 7,
    title: 'Frozen Waters',
    subtitle: "Nova's Glacial Shortcut",
    story:
      'The missing Tide Pearl has turned the sea to ice. Pip meets Nova, a kind narwhal who knows a hidden path to the trench, patrolled by orcas serving Lord Razorfin.',
    badgeColor: '#9BF9FF',
    mapTintHex: 0x0c304a,
    bgTextureKey: 'bg_ruins',
    farTint: 0xc8f4ff,
    midTint: 0x9beaff,
    midAlpha: 0.34,
    beamColor: 0xdffbff,
    bubbleTint: 0xe6fbff,
    biomeFish: ['minnow', 'seahorse', 'powder_tang', 'lanternfish', 'pufferfish', 'electric_ray', 'swordfish', 'shark'],
    allowBreach: true,
    boss: {
      id: 'boss_orca_matriarch',
      name: 'ORCA MATRIARCH',
      subtitle: 'Glacial Pack Commander',
      textureKey: 'boss_orca_matriarch',
      attackStyle: 'ice_ram_shards',
      maxHp: 6,
      targetHeightPx: 204,
      opaqueHeightPx: 302,
      opaqueWidthPx: 448,
      pearlReward: 24,
      patrolSpeed: 210,
      chargeSpeed: 615,
    },
  },
  {
    mapId: 8,
    title: 'Toxic Dumping Grounds',
    subtitle: 'Factory Ship Wasteland',
    story:
      "Lord Razorfin's factory ships poison the water and twist sea life into mutated enforcers. Pip's captured school-mate Dot is held here.",
    badgeColor: '#A6FF4D',
    mapTintHex: 0x1a2e08,
    bgTextureKey: 'bg_trench',
    farTint: 0xb8f078,
    midTint: 0x7acc3b,
    midAlpha: 0.34,
    beamColor: 0xc2ff6b,
    bubbleTint: 0xc8ff82,
    biomeFish: ['minnow', 'lanternfish', 'pufferfish', 'lionfish', 'octopus', 'electric_ray', 'barracuda', 'shark'],
    allowBreach: false,
    hasShipwreckProp: true,
    boss: {
      id: 'boss_sludge_gulper',
      name: 'SLUDGE GULPER',
      subtitle: 'Mutated Waste Behemoth',
      textureKey: 'boss_sludge_gulper',
      attackStyle: 'toxic_sludge_lob',
      maxHp: 6,
      targetHeightPx: 206,
      opaqueHeightPx: 318,
      opaqueWidthPx: 448,
      pearlReward: 26,
      patrolSpeed: 200,
      chargeSpeed: 600,
    },
  },
  {
    mapId: 9,
    title: 'The Abyss',
    subtitle: 'Total Deep-Sea Darkness',
    story:
      'Total darkness, enormous creatures, and the stolen school locked in cages. Pip is finally strong enough to survive where only glowing creatures give light.',
    badgeColor: '#C58CFF',
    mapTintHex: 0x120a33,
    bgTextureKey: 'bg_abyss',
    farTint: 0xc8c0ff,
    midTint: 0x7068cc,
    midAlpha: 0.28,
    beamColor: 0x73e8ff,
    bubbleTint: 0xa89cff,
    biomeFish: ['minnow', 'lanternfish', 'lionfish', 'electric_ray', 'octopus', 'swordfish', 'barracuda', 'shark'],
    allowBreach: false,
    hasThermalVents: true,
    boss: {
      id: 'boss_squid_warden',
      name: 'GIANT SQUID WARDEN',
      subtitle: 'Keeper of the Deep Cages',
      textureKey: 'boss_squid_warden',
      attackStyle: 'tentacle_ink_sweep',
      maxHp: 6,
      targetHeightPx: 208,
      opaqueHeightPx: 199,
      opaqueWidthPx: 320,
      pearlReward: 28,
      patrolSpeed: 205,
      chargeSpeed: 620,
    },
  },
  {
    mapId: 10,
    title: "Lord Razorfin's Lair",
    subtitle: 'The Final Showdown',
    story:
      'Pip leads every ally met along the way—Marlo, Old Pinch, Nova, the tuna, Dot, and the rescued school—against Lord Razorfin to retake the Tide Pearl!',
    badgeColor: '#FF5C8A',
    mapTintHex: 0x330816,
    bgTextureKey: 'bg_thermal',
    farTint: 0xffb3c2,
    midTint: 0xcc476a,
    midAlpha: 0.28,
    beamColor: 0xff9470,
    bubbleTint: 0xff9ec2,
    biomeFish: ['minnow', 'lanternfish', 'pufferfish', 'lionfish', 'electric_ray', 'octopus', 'swordfish', 'barracuda', 'shark'],
    allowBreach: false,
    hasThermalVents: true,
    boss: {
      id: 'boss_lord_razorfin',
      name: 'LORD RAZORFIN',
      subtitle: 'Tyrant of the Stolen Tide Pearl',
      textureKey: 'boss_lord_razorfin',
      attackStyle: 'razorfin_multiphase',
      maxHp: 7,
      targetHeightPx: 222,
      opaqueHeightPx: 302,
      opaqueWidthPx: 448,
      pearlReward: 40,
      patrolSpeed: 225,
      chargeSpeed: 650,
    },
  },
  {
    mapId: 11,
    title: 'Crystal Caverns',
    subtitle: 'The Shimmering Rift',
    story:
      'Beyond the lair lies a hidden crystal gorge glowing with fragments of the Tide Pearl! Pip dives into the prism caves to gather the lost shards.',
    badgeColor: '#7CF8FF',
    mapTintHex: 0x0b2c4a,
    bgTextureKey: 'bg_ruins',
    farTint: 0xd0f7ff,
    midTint: 0x7ce8ff,
    midAlpha: 0.34,
    beamColor: 0xb8f8ff,
    bubbleTint: 0xd4fbff,
    biomeFish: ['minnow', 'lanternfish', 'powder_tang', 'angelfish', 'pufferfish', 'electric_ray', 'swordfish', 'barracuda', 'shark'],
    allowBreach: false,
    hasThermalVents: true,
    boss: {
      id: 'boss_crystal_leviathan',
      name: 'CRYSTAL LEVIATHAN',
      subtitle: 'Prism Rift Guardian',
      textureKey: 'boss_crystal_leviathan',
      attackStyle: 'crystal_fan',
      maxHp: 7,
      targetHeightPx: 218,
      opaqueHeightPx: 302,
      opaqueWidthPx: 448,
      pearlReward: 34,
      patrolSpeed: 225,
      chargeSpeed: 650,
    },
  },
  {
    mapId: 12,
    title: 'Sunken Citadel',
    subtitle: 'Crown of the Ancient Sea',
    story:
      'In the legendary Sunken Citadel, ancient tide-engines wait for the restored Pearl. Pip must pass the final guardian trials to awaken the Golden Current!',
    badgeColor: '#FFD84D',
    mapTintHex: 0x1a2645,
    bgTextureKey: 'bg_clockwork',
    farTint: 0xffeec2,
    midTint: 0x8cc8ff,
    midAlpha: 0.3,
    beamColor: 0xffe894,
    bubbleTint: 0xfff2c2,
    biomeFish: ['minnow', 'seahorse', 'clownfish', 'angelfish', 'lionfish', 'octopus', 'electric_ray', 'swordfish', 'barracuda', 'shark'],
    allowBreach: true,
    hasShipwreckProp: true,
    hasThermalVents: true,
    boss: {
      id: 'boss_emperor_kraken',
      name: 'EMPEROR KRAKEN',
      subtitle: 'Ancient Citadel Sovereign',
      textureKey: 'boss_emperor_kraken',
      attackStyle: 'kraken_crosscurrent',
      maxHp: 8,
      targetHeightPx: 226,
      opaqueHeightPx: 199,
      opaqueWidthPx: 320,
      pearlReward: 50,
      patrolSpeed: 235,
      chargeSpeed: 675,
    },
  },
];

interface StageDef {
  name: string;
  story: string;
  scene: string;
  beats: CutsceneBeat[];
  isBoss?: boolean;
  allowBreachOverride?: boolean;
  hasThermalVentsOverride?: boolean;
  hasShipwreckOverride?: boolean;
}

const MAP_STAGES: Record<number, StageDef[]> = {
  // MAP 1: SUNLIT LAGOON
  1: [
    {
      name: 'First Bite',
      story: 'Pip hatches in the warm shallows and learns to eat drifting plankton.',
      scene: 'hatch_plankton',
      beats: [
        { speaker: 'NARRATOR', text: "At first light, Pip poked his nose into the current. Something tiny drifted past, bright as a star.", mood: 'calm', cameraZoom: 1.0 },
        { speaker: 'PIP', text: "Come back, little spark. I haven’t had breakfast yet.", mood: 'calm', cameraZoom: 1.08 },
      ],
    },
    {
      name: 'Playground',
      story: 'Pip races school friends through the shallows and practices growing bigger.',
      scene: 'school_race',
      beats: [
        { speaker: 'PIP', text: "Cove! First one through the arch gets to pick the next race.", mood: 'calm', cameraZoom: 1.0 },
        { speaker: 'NARRATOR', text: "Pip followed the silver bubbles. His friend was already turning to see if he’d kept up.", mood: 'calm', cameraZoom: 1.06 },
      ],
    },
    {
      name: 'Shadow Overhead',
      story: 'A strange hulking shadow passes over the lagoon and every fish goes quiet.',
      scene: 'trawler_shadow',
      beats: [
        { speaker: 'NARRATOR', text: "The shadow reached the reef before the sound did. Even the shrimp stopped clicking.", mood: 'mystery', cameraZoom: 1.0 },
        { speaker: 'PIP', text: "Stay close. I can’t see who’s at the back.", mood: 'tense', cameraZoom: 1.1 },
      ],
    },
    {
      name: 'The Net Falls',
      story: 'Chaos! Dodge the giant trawler net and the panicking crowd.',
      scene: 'net_chaos',
      beats: [
        { speaker: 'NARRATOR', text: "A rope brushed Pip’s cheek. Beyond it, the whole school rose together.", mood: 'action', cameraZoom: 1.05 },
        { speaker: 'PIP', text: "This way! There’s a hole by the knot. Can you hear me?", mood: 'action', cameraZoom: 1.12 },
      ],
    },
    {
      name: 'Left Behind',
      story: 'Pip searches the quiet lagoon and finds the reef completely empty.',
      scene: 'empty_lagoon',
      beats: [
        { speaker: 'NARRATOR', text: "The arch was just where they’d left it. Nobody came through.", mood: 'mystery', cameraZoom: 1.0 },
        { speaker: 'PIP', text: "I know which way the rope went.", mood: 'tense', cameraZoom: 1.08 },
      ],
    },
    {
      name: 'Crab Patrol',
      story: 'Hungry crabs and swooping gulls close in on the lone survivor.',
      scene: 'crab_gull_patrol',
      beats: [
        { speaker: 'NARRATOR', text: "A crab walked sideways into the empty channel. Above it, two wings held still.", mood: 'tense', cameraZoom: 1.02 },
        { speaker: 'PIP', text: "One eye on the sand. One eye on the sky.", mood: 'action', cameraZoom: 1.09 },
      ],
    },
    {
      name: 'Boss: Gull Captain',
      story: 'Defeat the Gull Captain to escape the lagoon and uncover a torn net scrap stamped with a razor-fin symbol.',
      scene: 'boss_gull',
      isBoss: true,
      beats: [
        { speaker: 'GULL CAPTAIN', text: "Your school went up in the net. Swim between my feathers if you want to follow.", mood: 'action', cameraZoom: 1.04 },
        { speaker: 'NARRATOR', text: "A scrap of net caught on the coral. The knot carried a mark shaped like a fin.", mood: 'tense', cameraZoom: 1.12 },
      ],
    },
  ],

  // MAP 2: SEAGRASS MEADOWS
  2: [
    {
      name: 'Whispering Grass',
      story: 'Pip meets Marlo, a nervous seahorse who hides at every rustle in the seagrass.',
      scene: 'marlo_grass',
      beats: [
        { speaker: 'MARLO', text: "Your friend slipped out of the net. He's been hiding under my leaf all night.", mood: 'mystery', cameraZoom: 1.0 },
        { speaker: 'PIP', text: "Cove! I went back to the arch for you. Come on, Marlo. There's room for three.", mood: 'calm', cameraZoom: 1.08 },
      ],
    },
    {
      name: 'Jelly Drift',
      story: 'Weave past glowing stinging jellyfish drifting on the meadow tide.',
      scene: 'jelly_drift',
      beats: [
        { speaker: 'MARLO', text: "Wait for the bells to close. See that gap?", mood: 'tense', cameraZoom: 1.0 },
        { speaker: 'PIP', text: "I see two. You take the wide one.", mood: 'action', cameraZoom: 1.08 },
      ],
    },
    {
      name: "Marlo's Map",
      story: 'Collect shimmering shells that piece together Marlo’s hand-drawn route map.',
      scene: 'shell_map',
      beats: [
        { speaker: 'MARLO', text: "I scratched our route into shells. The tide took them apart.", mood: 'calm', cameraZoom: 1.0 },
        { speaker: 'NARRATOR', text: "Two broken edges fitted together. A channel appeared between them.", mood: 'mystery', cameraZoom: 1.07 },
      ],
    },
    {
      name: 'The Empty Nest',
      story: 'Pip and Marlo find Marlo’s abandoned seagrass home.',
      scene: 'empty_nest',
      beats: [
        { speaker: 'MARLO', text: "This is my door. I used to have to squeeze past everybody.", mood: 'mystery', cameraZoom: 1.02 },
        { speaker: 'PIP', text: "Take your time, Marlo. I'll wait outside.", mood: 'calm', cameraZoom: 1.08 },
      ],
    },
    {
      name: 'Snapper Ambush',
      story: 'A gang of territorial snappers guards the narrow exit out of the meadow.',
      scene: 'snapper_ambush',
      beats: [
        { speaker: 'MARLO', text: "The snappers always watch the wide channel.", mood: 'action', cameraZoom: 1.04 },
        { speaker: 'PIP', text: "Good. I like the little one.", mood: 'action', cameraZoom: 1.1 },
      ],
    },
    {
      name: 'Night in the Meadow',
      story: 'Hide among the dark blades from glowing nocturnal hunters.',
      scene: 'night_meadow',
      beats: [
        { speaker: 'NARRATOR', text: "In the dark, each blade of grass cast two shadows. One of them moved.", mood: 'tense', cameraZoom: 1.0 },
        { speaker: 'MARLO', text: "Pip? If that's your fin, wiggle it twice.", mood: 'mystery', cameraZoom: 1.08 },
      ],
    },
    {
      name: 'Boss: Barracuda Bruiser',
      story: 'Beat the Barracuda Bruiser to uncover a trail of bleached, lifeless water leading to the reef.',
      scene: 'boss_barracuda',
      isBoss: true,
      beats: [
        { speaker: 'BARRACUDA BRUISER', text: "Come out of the grass. Once my jaw guard locks, I'm coming straight through.", mood: 'action', cameraZoom: 1.05 },
        { speaker: 'NARRATOR', text: "Beyond the barracuda's patrol, the green water faded to chalk.", mood: 'tense', cameraZoom: 1.12 },
      ],
    },
  ],

  // MAP 3: CORAL REEF
  3: [
    {
      name: 'Fading Colors',
      story: 'Pip arrives at the once-vibrant reef, now turning pale and silent.',
      scene: 'bleaching_reef',
      beats: [
        { speaker: 'NARRATOR', text: "The coral still had all its branches. Only the color had gone.", mood: 'mystery', cameraZoom: 1.0 },
        { speaker: 'PIP', text: "Marlo, was it like this on your map?", mood: 'tense', cameraZoom: 1.08 },
      ],
    },
    {
      name: 'Old Pinch',
      story: 'Meet Old Pinch, a grumpy hermit crab who barks orders and reveals the stolen Tide Pearl.',
      scene: 'old_pinch',
      beats: [
        { speaker: 'OLD PINCH', text: "Mind the little pink tip. That's the last living bit on this branch.", mood: 'tense', cameraZoom: 1.03 },
        { speaker: 'OLD PINCH', text: "When they took the Tide Pearl, the color went with it.", mood: 'action', cameraZoom: 1.1 },
      ],
    },
    {
      name: 'Pearl Legends',
      story: 'Collect glowing coral fragments that reveal the ancient history of the Tide Pearl.',
      scene: 'pearl_legends',
      beats: [
        { speaker: 'OLD PINCH', text: "Hold that piece against the light. Turn it. There.", mood: 'mystery', cameraZoom: 1.0 },
        { speaker: 'NARRATOR', text: "In the coral, a pearl shone above a reef bright enough to see from the surface.", mood: 'calm', cameraZoom: 1.08 },
      ],
    },
    {
      name: 'Starfish Swarm',
      story: 'Spiky crown-of-thorns starfish are devouring the weakened coral.',
      scene: 'starfish_swarm',
      beats: [
        { speaker: 'OLD PINCH', text: "Look underneath the stars. See the white tracks?", mood: 'action', cameraZoom: 1.04 },
        { speaker: 'PIP', text: "They're eating the last patch. I'll draw them away.", mood: 'action', cameraZoom: 1.1 },
      ],
    },
    {
      name: 'Clownfish Rescue',
      story: 'Save a frightened fish family trapped inside a collapsing anemone.',
      scene: 'clownfish_rescue',
      beats: [
        { speaker: 'MARLO', text: "There's a little orange face in there. Two, actually.", mood: 'tense', cameraZoom: 1.04 },
        { speaker: 'PIP', text: "Follow my star. Both of you. I've got room.", mood: 'action', cameraZoom: 1.1 },
      ],
    },
    {
      name: 'Reef Run',
      story: 'Race through narrowing coral tunnels before the currents shift.',
      scene: 'reef_run',
      beats: [
        { speaker: 'OLD PINCH', text: "Feel that pull? The tide's about to change its mind.", mood: 'action', cameraZoom: 1.05 },
        { speaker: 'PIP', text: "Then we take the short tunnel together.", mood: 'action', cameraZoom: 1.12 },
      ],
    },
    {
      name: 'Boss: Starfish Queen',
      story: 'Defeat the Starfish Queen, bribed by Lord Razorfin. Old Pinch joins the crew and points toward the kelp coast.',
      scene: 'boss_starfish',
      isBoss: true,
      beats: [
        { speaker: 'STARFISH QUEEN', text: "He promised me this reef. Now dance between my spines.", mood: 'action', cameraZoom: 1.06 },
        { speaker: 'OLD PINCH', text: "Razorfin paid her in promises. Come on. His trail runs through the kelp.", mood: 'triumph', cameraZoom: 1.12 },
      ],
    },
  ],

  // MAP 4: KELP FOREST
  4: [
    {
      name: 'Into the Green',
      story: 'Pip enters the towering, swaying emerald walls of the Kelp Forest.',
      scene: 'kelp_green',
      beats: [
        { speaker: 'NARRATOR', text: "A single blade rose so high that Pip lost sight of its tip.", mood: 'mystery', cameraZoom: 1.0 },
        { speaker: 'OLD PINCH', text: "Down here you can hear an otter before you see one.", mood: 'tense', cameraZoom: 1.08 },
      ],
    },
    {
      name: 'Sneak Mode',
      story: 'Weave through the swaying kelp fronds to slip past patrolling otters.',
      scene: 'kelp_sneak',
      beats: [
        { speaker: 'MARLO', text: "There's a pawprint in the silt. The edges haven't settled.", mood: 'tense', cameraZoom: 1.02 },
        { speaker: 'PIP', text: "When the kelp leans, we go with it.", mood: 'mystery', cameraZoom: 1.09 },
      ],
    },
    {
      name: 'Seal Stampede',
      story: 'Dodge a hungry seal pack charging through the forest canopy.',
      scene: 'seal_stampede',
      beats: [
        { speaker: 'OLD PINCH', text: "Hear that thumping? That's a whole pack coming through.", mood: 'action', cameraZoom: 1.06 },
        { speaker: 'PIP', text: "Under the roots! Leave the channel to them.", mood: 'action', cameraZoom: 1.12 },
      ],
    },
    {
      name: 'The Shiny Scale',
      story: 'Pip discovers a giant scarred scale glinting on the forest floor.',
      scene: 'shiny_scale',
      beats: [
        { speaker: 'PIP', text: "This scale is bigger than my face. Look at the notch.", mood: 'mystery', cameraZoom: 1.04 },
        { speaker: 'OLD PINCH', text: "Same cut as the mark on the net. Keep it.", mood: 'tense', cameraZoom: 1.12 },
      ],
    },
    {
      name: 'Otter Hideout',
      story: 'Infiltrate the otter gang’s hidden stash of stolen fish and clues.',
      scene: 'otter_hideout',
      beats: [
        { speaker: 'MARLO', text: "They've tucked everything away behind those stems.", mood: 'tense', cameraZoom: 1.03 },
        { speaker: 'PIP', text: "Even the missing fish? Let's look before we leave.", mood: 'action', cameraZoom: 1.1 },
      ],
    },
    {
      name: 'Kelp Collapse',
      story: 'The otters slice the giant kelp stalks to trap Pip in a falling tangle.',
      scene: 'kelp_collapse',
      beats: [
        { speaker: 'NARRATOR', text: "One stalk tipped. Then the next. The otters had cut a whole row.", mood: 'action', cameraZoom: 1.06 },
        { speaker: 'PIP', text: "Marlo, follow the bubbles. There's daylight above us.", mood: 'action', cameraZoom: 1.12 },
      ],
    },
    {
      name: 'Boss: Slick the Otter Boss',
      story: 'Outmaneuver Slick to claim a map of Lord Razorfin’s route and a sunken wreck marked on it.',
      scene: 'boss_otter',
      isBoss: true,
      beats: [
        { speaker: 'SLICK', text: "Looking for my map? You'll have to keep up when I change direction.", mood: 'action', cameraZoom: 1.05 },
        { speaker: 'NARRATOR', text: "One corner of Slick's chart showed a broken hull. Someone had circled it twice.", mood: 'triumph', cameraZoom: 1.12 },
      ],
    },
  ],

  // MAP 5: SUNKEN SHIPWRECK
  5: [
    {
      name: 'Rust and Bubbles',
      story: 'Pip swims into the creaking, broken hull of the rotting trawler.',
      scene: 'wreck_hull',
      beats: [
        { speaker: 'NARRATOR', text: "A slow knock came from inside the hull. Then three bubbles slipped through a seam.", mood: 'mystery', cameraZoom: 1.0 },
        { speaker: 'PIP', text: "That's the boat from our lagoon. I remember that sound.", mood: 'tense', cameraZoom: 1.09 },
      ],
    },
    {
      name: 'Pufferfish Pals',
      story: 'A prickly gang of pufferfish blocks the corridor and demands payment.',
      scene: 'puffer_pals',
      beats: [
        { speaker: 'OLD PINCH', text: "Puffers want a toll. Typical. I haven't even got pockets.", mood: 'tense', cameraZoom: 1.02 },
        { speaker: 'PIP', text: "Would a pearl get all three of us through?", mood: 'action', cameraZoom: 1.08 },
      ],
    },
    {
      name: 'The Engine Room',
      story: 'Squeeze through tight, rattling machinery and drifting whirlpools.',
      scene: 'engine_room',
      beats: [
        { speaker: 'MARLO', text: "That wheel keeps turning after the water stops.", mood: 'action', cameraZoom: 1.04 },
        { speaker: 'PIP', text: "Count the spokes. We go after the bent one.", mood: 'action', cameraZoom: 1.1 },
      ],
    },
    {
      name: "Captain's Quarters",
      story: 'Search the sunken cabin for the logbook while moray eels lurk in the shadows.',
      scene: 'captains_quarters',
      beats: [
        { speaker: 'NARRATOR', text: "A logbook lay open under a brass lamp. Two yellow eyes watched from the wall.", mood: 'mystery', cameraZoom: 1.02 },
        { speaker: 'OLD PINCH', text: "Take the book by its spine. Leave those eyes alone.", mood: 'tense', cameraZoom: 1.1 },
      ],
    },
    {
      name: 'Flooded Cargo',
      story: 'Navigate a shifting maze of drifting crates and loose anchor chains.',
      scene: 'flooded_cargo',
      beats: [
        { speaker: 'MARLO', text: "The crates move every time the chain lifts.", mood: 'tense', cameraZoom: 1.03 },
        { speaker: 'PIP', text: "Hold here. That heavy one will clear us a path.", mood: 'action', cameraZoom: 1.09 },
      ],
    },
    {
      name: 'The Log',
      story: 'Pip reads proof that Lord Razorfin is herding every captured school down to the Abyss.',
      scene: 'the_log',
      beats: [
        { speaker: 'PIP', text: "Every school. Every date. Here, Marlo. This one's mine.", mood: 'mystery', cameraZoom: 1.05 },
        { speaker: 'OLD PINCH', text: "And every line ends at the Abyss. Now we know where to go.", mood: 'tense', cameraZoom: 1.12 },
      ],
    },
    {
      name: 'Boss: Madame Mora',
      story: 'Madame Mora fights to keep the log and collapses the wreck as Pip escapes into open water.',
      scene: 'boss_mora',
      isBoss: true,
      beats: [
        { speaker: 'MADAME MORA', text: "Set that book down. One shock from my arms could split this hull.", mood: 'action', cameraZoom: 1.06 },
        { speaker: 'NARRATOR', text: "A beam split behind them. Pip carried the log into open water.", mood: 'action', cameraZoom: 1.12 },
      ],
    },
  ],

  // MAP 6: OPEN OCEAN
  6: [
    {
      name: 'Wide Blue',
      story: 'Pip bursts into the endless blue and meets a swift tuna migration crew.',
      scene: 'tuna_migration',
      beats: [
        { speaker: 'NARRATOR', text: "Without reef or wreck, the blue went on in every direction. Then it flashed silver.", mood: 'calm', cameraZoom: 1.0 },
        { speaker: 'TUNA CAPTAIN', text: "Take the last spot in our line. We'll make room.", mood: 'calm', cameraZoom: 1.08 },
      ],
    },
    {
      name: 'Draft Behind the Fast',
      story: 'Swim in the tuna crew’s slipstream wake to conserve energy and build speed.',
      scene: 'tuna_draft',
      beats: [
        { speaker: 'TUNA CAPTAIN', text: "Stay just behind my tail. Feel the water ease?", mood: 'action', cameraZoom: 1.03 },
        { speaker: 'PIP', text: "I could swim like this all morning.", mood: 'triumph', cameraZoom: 1.1 },
      ],
    },
    {
      name: 'Longline Alley',
      story: 'Weave carefully around dangling fishing hooks and drifting lines.',
      scene: 'longline_alley',
      beats: [
        { speaker: 'MARLO', text: "The bait's still fresh. That's what worries me.", mood: 'tense', cameraZoom: 1.02 },
        { speaker: 'PIP', text: "Look up before you bite. Every one has a line.", mood: 'action', cameraZoom: 1.09 },
      ],
    },
    {
      name: 'Storm Surge',
      story: 'Fight through roaring ocean swells and swirling storm currents.',
      scene: 'storm_surge',
      beats: [
        { speaker: 'NARRATOR', text: "The swell lifted the school until the sea floor vanished below them.", mood: 'action', cameraZoom: 1.05 },
        { speaker: 'OLD PINCH', text: "Let it carry you up. Save your strength for the way down.", mood: 'action', cameraZoom: 1.12 },
      ],
    },
    {
      name: 'Shark Pack',
      story: 'Survive coordinated attacks from open-ocean sharks stalking the migration.',
      scene: 'shark_pack',
      beats: [
        { speaker: 'TUNA CAPTAIN', text: "Count your neighbors. The sharks want a gap in our line.", mood: 'tense', cameraZoom: 1.05 },
        { speaker: 'PIP', text: "I've got the outside. Nobody breaks away.", mood: 'action', cameraZoom: 1.12 },
      ],
    },
    {
      name: 'Lost Straggler',
      story: 'Rescue a stranded baby tuna and earn the lasting respect of the migration crew.',
      scene: 'baby_tuna',
      beats: [
        { speaker: 'PIP', text: "We're one short. I saw the little one fall behind.", mood: 'action', cameraZoom: 1.04 },
        { speaker: 'TUNA CAPTAIN', text: "Bring her back to my fin. We'll hold the line for you.", mood: 'triumph', cameraZoom: 1.1 },
      ],
    },
    {
      name: 'Boss: Hammerhead Hunter',
      story: 'Outsmart the Hammerhead Hunter and the tuna point Pip toward the freezing north.',
      scene: 'boss_hammerhead',
      isBoss: true,
      beats: [
        { speaker: 'HAMMERHEAD HUNTER', text: "That last place looks lonely. Let's see how you handle the wake when I ram.", mood: 'action', cameraZoom: 1.06 },
        { speaker: 'TUNA CAPTAIN', text: "When the hunter turns, swim north. I'll keep him watching me.", mood: 'tense', cameraZoom: 1.12 },
      ],
    },
  ],

  // MAP 7: FROZEN WATERS
  7: [
    {
      name: 'Cold Snap',
      story: 'The missing Tide Pearl has frozen the northern sea thick with drifting ice.',
      scene: 'cold_snap',
      beats: [
        { speaker: 'NARRATOR', text: "The first ice sounded like a shell cracking. Then the sound spread across the sea.", mood: 'mystery', cameraZoom: 1.0 },
        { speaker: 'PIP', text: "I can see the sky. Why can't I reach it?", mood: 'tense', cameraZoom: 1.08 },
      ],
    },
    {
      name: 'Meet Nova',
      story: 'Nova, a kind narwhal, offers to guide Pip through a secret path to the trench.',
      scene: 'meet_nova',
      beats: [
        { speaker: 'NOVA', text: "I'm Nova. That white line in the ice is air.", mood: 'calm', cameraZoom: 1.02 },
        { speaker: 'NOVA', text: "It runs all the way to the trench. Follow my tusk.", mood: 'tense', cameraZoom: 1.09 },
      ],
    },
    {
      name: 'Ice Floe Hop',
      story: 'Dart through narrow sunlit gaps between shifting sheets of glacial ice.',
      scene: 'ice_floe',
      beats: [
        { speaker: 'NOVA', text: "When two floes touch, the gap opens somewhere else.", mood: 'action', cameraZoom: 1.03 },
        { speaker: 'PIP', text: "There! A stripe of sunlight, just past your tail.", mood: 'action', cameraZoom: 1.1 },
      ],
    },
    {
      name: 'Breathing Holes',
      story: 'Slip between safe pockets of open water while orca scouts prowl nearby.',
      scene: 'breathing_holes',
      beats: [
        { speaker: 'NOVA', text: "This hole is safe. Listen before we try the next.", mood: 'tense', cameraZoom: 1.04 },
        { speaker: 'MARLO', text: "I hear a breath that isn't yours.", mood: 'tense', cameraZoom: 1.1 },
      ],
    },
    {
      name: 'Penguin Patrol',
      story: 'Rowdy diving penguins squabble over scraps and tumble right into Pip’s path.',
      scene: 'penguin_patrol',
      beats: [
        { speaker: 'OLD PINCH', text: "Look at those penguins. Six of them after one scrap.", mood: 'action', cameraZoom: 1.03 },
        { speaker: 'PIP', text: "Wait until they all dive. Then the path is ours.", mood: 'calm', cameraZoom: 1.09 },
      ],
    },
    {
      name: 'Frozen School',
      story: 'Pip discovers a school of fish trapped in ice and shatters their prison.',
      scene: 'frozen_school',
      beats: [
        { speaker: 'PIP', text: "They're still in there. That little fin just moved.", mood: 'tense', cameraZoom: 1.04 },
        { speaker: 'NOVA', text: "Put your star where they can see it. I'll work on the ice.", mood: 'triumph', cameraZoom: 1.1 },
      ],
    },
    {
      name: 'Boss: Orca Matriarch',
      story: 'Defeat the Orca Matriarch as Nova rams through the ice to open a path south to the polluted trench.',
      scene: 'boss_orca',
      isBoss: true,
      beats: [
        { speaker: 'ORCA MATRIARCH', text: "Every opening belongs to my family. Even the ice behind me bites.", mood: 'action', cameraZoom: 1.06 },
        { speaker: 'NOVA', text: "Just one more crack, Pip. Then we can slip south.", mood: 'triumph', cameraZoom: 1.12 },
      ],
    },
  ],

  // MAP 8: TOXIC DUMPING GROUNDS
  8: [
    {
      name: 'Oil Slick',
      story: 'Pip enters murky green waters poisoned by Lord Razorfin’s factory ships.',
      scene: 'oil_slick',
      beats: [
        { speaker: 'NARRATOR', text: "The ice gave way to a rainbow skin on the water. Nothing stirred beneath it.", mood: 'mystery', cameraZoom: 1.0 },
        { speaker: 'OLD PINCH', text: "Keep your mouth shut through this stretch. Even the bubbles taste of oil.", mood: 'tense', cameraZoom: 1.08 },
      ],
    },
    {
      name: 'Barrel Maze',
      story: 'Weave through leaking toxic barrels drifting down from the factory fleet.',
      scene: 'barrel_maze',
      beats: [
        { speaker: 'MARLO', text: "That barrel is leaking. So is the one behind it.", mood: 'tense', cameraZoom: 1.03 },
        { speaker: 'PIP', text: "We'll take the clear water along the wall.", mood: 'action', cameraZoom: 1.1 },
      ],
    },
    {
      name: 'Mutant Minnows',
      story: 'Battle unnaturally large, neon-glowing mutated fish.',
      scene: 'mutant_minnows',
      beats: [
        { speaker: 'PIP', text: "Those minnows keep circling the same patch. Are they hurt?", mood: 'action', cameraZoom: 1.04 },
        { speaker: 'OLD PINCH', text: "Give them room, little one. This water's changed them.", mood: 'action', cameraZoom: 1.1 },
      ],
    },
    {
      name: 'The Prisoner',
      story: 'Pip finds Dot, a captured school-mate from the Sunlit Lagoon, locked in a cage!',
      scene: 'dot_prisoner',
      beats: [
        { speaker: 'DOT', text: "Pip? I thought I'd forgotten what your star looked like.", mood: 'triumph', cameraZoom: 1.05 },
        { speaker: 'PIP', text: "Dot! Keep talking. I'll follow your voice to the latch.", mood: 'action', cameraZoom: 1.12 },
      ],
    },
    {
      name: 'Sludge Rapids',
      story: 'Outswim a roaring flood of toxic waste surging through the trench.',
      scene: 'sludge_rapids',
      beats: [
        { speaker: 'DOT', text: "The current pulls hardest where the sludge turns black.", mood: 'action', cameraZoom: 1.05 },
        { speaker: 'PIP', text: "Get behind me. We'll cross at the thin streak.", mood: 'action', cameraZoom: 1.12 },
      ],
    },
    {
      name: 'Cleanup Crew',
      story: 'Pip and Marlo clear a blocked passage by chomping pollution-feeding algae.',
      scene: 'cleanup_crew',
      beats: [
        { speaker: 'MARLO', text: "It's clear enough to see my tail again.", mood: 'calm', cameraZoom: 1.02 },
        { speaker: 'PIP', text: "A little farther. There's a whole school waiting for clean water.", mood: 'triumph', cameraZoom: 1.09 },
      ],
    },
    {
      name: 'Boss: Sludge Gulper',
      story: 'Defeat the Sludge Gulper! Dot confirms the school is still alive, and the way down to the Abyss opens.',
      scene: 'boss_sludge',
      isBoss: true,
      beats: [
        { speaker: 'SLUDGE GULPER', text: "Everything that sinks is mine. Watch what's about to fall.", mood: 'action', cameraZoom: 1.06 },
        { speaker: 'DOT', text: "Even he has to breathe. Look for the gap when he rises.", mood: 'triumph', cameraZoom: 1.12 },
      ],
    },
  ],

  // MAP 9: THE ABYSS
  9: [
    {
      name: 'Dark Descent',
      story: 'Pip dives past the last ray of sunlight into the crushing darkness of the Abyss.',
      scene: 'dark_descent',
      beats: [
        { speaker: 'NARRATOR', text: "The last ribbon of daylight narrowed to a thread and slipped away.", mood: 'mystery', cameraZoom: 1.0 },
        { speaker: 'PIP', text: "Dot, tap my fin if I get too far ahead.", mood: 'tense', cameraZoom: 1.09 },
      ],
    },
    {
      name: 'Glow Trail',
      story: 'Follow gentle bioluminescent lanternfish lighting the safe path through the dark.',
      scene: 'glow_trail',
      beats: [
        { speaker: 'DOT', text: "See the little lights? We used to leave them for each other.", mood: 'calm', cameraZoom: 1.02 },
        { speaker: 'NARRATOR', text: "One light became two. For the first time, the dark had a path.", mood: 'mystery', cameraZoom: 1.09 },
      ],
    },
    {
      name: 'Anglerfish Trap',
      story: 'Resist deceptive deep-sea lures that glow just like safety.',
      scene: 'angler_trap',
      beats: [
        { speaker: 'OLD PINCH', text: "That light moved against the current. Fish do that. Lanterns don't.", mood: 'tense', cameraZoom: 1.04 },
        { speaker: 'PIP', text: "I can see the teeth behind it now.", mood: 'action', cameraZoom: 1.1 },
      ],
    },
    {
      name: 'Hydrothermal Vents',
      story: 'Ride warm volcanic heat vents as glowing stepping stones across the chasm.',
      scene: 'hydrothermal_vents',
      hasThermalVentsOverride: true,
      beats: [
        { speaker: 'NOVA', text: "Wait for the vent to go quiet. You'll feel it through your fins.", mood: 'action', cameraZoom: 1.04 },
        { speaker: 'PIP', text: "Now. Stay close to the rock.", mood: 'triumph', cameraZoom: 1.1 },
      ],
    },
    {
      name: 'The Cages',
      story: 'Pip finally finds the captive Sunlit Lagoon school locked inside deep-sea cages.',
      scene: 'the_cages',
      beats: [
        { speaker: 'PIP', text: "That tapping. We used to do it under the coral arch.", mood: 'triumph', cameraZoom: 1.05 },
        { speaker: 'MARLO', text: "Tap back, Pip. Let them know it's you.", mood: 'action', cameraZoom: 1.12 },
      ],
    },
    {
      name: 'Jailbreak',
      story: 'Free the captive schools while abyssal guards sound the alarm!',
      scene: 'jailbreak',
      beats: [
        { speaker: 'NARRATOR', text: "The first latch lifted. Fins appeared behind the next three doors.", mood: 'action', cameraZoom: 1.06 },
        { speaker: 'PIP', text: "Follow Dot's lights. I'll stay until the last cage is empty.", mood: 'action', cameraZoom: 1.12 },
      ],
    },
    {
      name: 'Boss: Giant Squid Warden',
      story: 'Defeat the Giant Squid Warden! The school is free, and Pip learns the Tide Pearl is in Lord Razorfin’s lair.',
      scene: 'boss_squid',
      isBoss: true,
      beats: [
        { speaker: 'GIANT SQUID WARDEN', text: "I counted every fish that came in. Let's see you slip between my arms.", mood: 'action', cameraZoom: 1.06 },
        { speaker: 'DOT', text: "Then count us together. Pip, the exit's behind his arms.", mood: 'triumph', cameraZoom: 1.12 },
      ],
    },
  ],

  // MAP 10: LORD RAZORFIN'S LAIR
  10: [
    {
      name: 'The Gate',
      story: 'Allies from every single map arrive together at the gates of Lord Razorfin’s fortress!',
      scene: 'the_gate',
      beats: [
        { speaker: 'NARRATOR', text: "Two stone jaws framed the gate. Beyond them, a light beat like a heart.", mood: 'triumph', cameraZoom: 1.02 },
        { speaker: 'PIP', text: "That's the Pearl. I can feel it from here.", mood: 'triumph', cameraZoom: 1.1 },
      ],
    },
    {
      name: 'Guard Gauntlet',
      story: 'Battle through every enemy type from across the ten seas.',
      scene: 'guard_gauntlet',
      beats: [
        { speaker: 'OLD PINCH', text: "Watch the guards' eyes. They all turn at the same bell.", mood: 'action', cameraZoom: 1.05 },
        { speaker: 'PIP', text: "Then that's when the smallest of us goes through.", mood: 'action', cameraZoom: 1.12 },
      ],
    },
    {
      name: 'Treasure Hall',
      story: 'Storm Lord Razorfin’s hoard of stolen treasures and reunite lost keepsakes with their owners.',
      scene: 'treasure_hall',
      beats: [
        { speaker: 'MARLO', text: "That's my shell! I drew the crooked line myself.", mood: 'mystery', cameraZoom: 1.03 },
        { speaker: 'PIP', text: "Take it, Marlo. We'll find the owners of the others.", mood: 'triumph', cameraZoom: 1.1 },
      ],
    },
    {
      name: 'The Pearl Chamber',
      story: 'Pip beholds the radiant Tide Pearl pulsing inside a fortified vault.',
      scene: 'pearl_chamber',
      beats: [
        { speaker: 'NARRATOR', text: "Behind the vault bars, the Tide Pearl lit each face in turn.", mood: 'mystery', cameraZoom: 1.04 },
        { speaker: 'NOVA', text: "The ice moved with that rhythm once. Lift it gently.", mood: 'triumph', cameraZoom: 1.12 },
      ],
    },
    {
      name: 'Betrayal',
      story: 'Slick the Otter Boss and the Gull Captain return for one last ambush to stop Pip!',
      scene: 'betrayal',
      beats: [
        { speaker: 'SLICK', text: "Miss me? The Captain and I kept your way out nice and narrow.", mood: 'action', cameraZoom: 1.06 },
        { speaker: 'PIP', text: "I remember both of you. I remember the way under, too.", mood: 'action', cameraZoom: 1.12 },
      ],
    },
    {
      name: 'Rising Tide',
      story: 'The fortress floods with wild currents—race to keep your allies together!',
      scene: 'rising_tide',
      beats: [
        { speaker: 'OLD PINCH', text: "Water's coming in faster than these old claws can climb.", mood: 'action', cameraZoom: 1.05 },
        { speaker: 'PIP', text: "Hang on to my fin. Nobody swims alone today.", mood: 'action', cameraZoom: 1.12 },
      ],
    },
    {
      name: 'Boss: Lord Razorfin',
      story: 'Grow huge enough to outgrow Lord Razorfin, retake the Tide Pearl, and heal every ocean biome!',
      scene: 'boss_razorfin',
      isBoss: true,
      beats: [
        { speaker: 'LORD RAZORFIN', text: "I have the Tide Pearl. If my charge misses, its light will find you.", mood: 'action', cameraZoom: 1.06 },
        { speaker: 'PIP', text: "I tapped on one cage. Listen to how many tapped back.", mood: 'triumph', cameraZoom: 1.12 },
      ],
    },
  ],

  // MAP 11: CRYSTAL CAVERNS
  11: [
    {
      name: 'Prism Entry',
      story: 'Sunlight refracts into rainbows inside the shimmering crystal caves beyond the lair.',
      scene: 'pearl_legends',
      beats: [
        { speaker: 'NARRATOR', text: "When the color returned, a new light slipped through a crack in the reef.", mood: 'mystery', cameraZoom: 1.0 },
        { speaker: 'PIP', text: "Look, a rainbow on the sand. It goes right inside.", mood: 'calm', cameraZoom: 1.08 },
      ],
    },
    {
      name: 'Echoing Grotto',
      story: 'Every chomp echoes through the vaulted crystal domes, drawing curious deep-reef schools.',
      scene: 'glow_trail',
      beats: [
        { speaker: 'MARLO', text: "Was that you calling me? It sounded like six of you.", mood: 'calm', cameraZoom: 1.02 },
        { speaker: 'PIP', text: "Just one. Listen for the bubbles after my voice.", mood: 'action', cameraZoom: 1.09 },
      ],
    },
    {
      name: 'Quartz Current',
      story: 'Zip through crystalline vortex currents surging between giant amethyst pillars.',
      scene: 'reef_run',
      beats: [
        { speaker: 'OLD PINCH', text: "That quartz has worn smooth. Water's been racing past it for years.", mood: 'tense', cameraZoom: 1.04 },
        { speaker: 'PIP', text: "I'll follow the polished side. Meet you at the next pillar.", mood: 'action', cameraZoom: 1.1 },
      ],
    },
    {
      name: 'Mirror School',
      story: 'Dazzling prism reflections confuse patrolling predators while tiny chromis dart in formation.',
      scene: 'school_race',
      beats: [
        { speaker: 'NOVA', text: "Three schools in front of us. Only one casts a shadow.", mood: 'mystery', cameraZoom: 1.03 },
        { speaker: 'PIP', text: "I've got it. Follow the fins that stir the sand.", mood: 'action', cameraZoom: 1.1 },
      ],
    },
    {
      name: 'Geode Maze',
      story: 'Thread through hollow geodes brimming with glowing seabed pearls and lurking rays.',
      scene: 'hydrothermal_vents',
      hasThermalVentsOverride: true,
      beats: [
        { speaker: 'DOT', text: "Those little pearl lights are real. The ones behind them have tails.", mood: 'tense', cameraZoom: 1.04 },
        { speaker: 'PIP', text: "Let the rays pass first. The pearls can wait.", mood: 'triumph', cameraZoom: 1.1 },
      ],
    },
    {
      name: 'Shattered Vault',
      story: 'Ancient crystal pillars tremble as the rift’s guardian awakens beneath the vault.',
      scene: 'rising_tide',
      beats: [
        { speaker: 'ORACLE', text: "Listen to the falling shards. Something below is answering them.", mood: 'mystery', cameraZoom: 1.05 },
        { speaker: 'PIP', text: "Then we should find out what we woke.", mood: 'action', cameraZoom: 1.12 },
      ],
    },
    {
      name: 'Boss: Crystal Leviathan',
      story: 'Outmaneuver the Prism Rift Guardian to restore the final crystal shards and reveal the Sunken Citadel!',
      scene: 'boss_orca',
      isBoss: true,
      beats: [
        { speaker: 'CRYSTAL LEVIATHAN', text: "These shards hold the rift together. Watch the gaps when I fan them out.", mood: 'action', cameraZoom: 1.06 },
        { speaker: 'PIP', text: "Tell me where the missing piece goes. I'll carry it.", mood: 'triumph', cameraZoom: 1.12 },
      ],
    },
  ],

  // MAP 12: SUNKEN CITADEL
  12: [
    {
      name: 'Sunken Archway',
      story: 'Golden sandstone arches rise from azure waters at the entrance to the legendary Sunken Citadel.',
      scene: 'the_gate',
      beats: [
        { speaker: 'ORACLE', text: "When light reaches the last arch, the city wakes.", mood: 'triumph', cameraZoom: 1.0 },
        { speaker: 'PIP', text: "It's reached the sand. Come see, everyone.", mood: 'triumph', cameraZoom: 1.09 },
      ],
    },
    {
      name: 'Tidal Colosseum',
      story: 'Swift reef champions gather in the sunlit arena for a high-speed frenzy trial.',
      scene: 'guard_gauntlet',
      beats: [
        { speaker: 'TUNA CAPTAIN', text: "You still remember how to take the last place in line?", mood: 'action', cameraZoom: 1.04 },
        { speaker: 'PIP', text: "I remember. This time I'll lead the turn.", mood: 'triumph', cameraZoom: 1.1 },
      ],
    },
    {
      name: 'Clockwork Aqueduct',
      story: 'Weave past brass tide-wheels and mechanical submarines patrolling the golden channels.',
      scene: 'engine_room',
      beats: [
        { speaker: 'OLD PINCH', text: "There's a tooth missing from that brass wheel. Hear the pause?", mood: 'tense', cameraZoom: 1.04 },
        { speaker: 'PIP', text: "That's our opening. Through on the quiet beat.", mood: 'action', cameraZoom: 1.1 },
      ],
    },
    {
      name: 'Guardian Pillars',
      story: 'Soar above the turquoise waves between towering temple columns and dodge apex hunters.',
      scene: 'storm_surge',
      allowBreachOverride: true,
      beats: [
        { speaker: 'NOVA', text: "From the surface you'll see which pillar catches the light.", mood: 'calm', cameraZoom: 1.03 },
        { speaker: 'PIP', text: "Wait for my splash. I'll show you the channel.", mood: 'triumph', cameraZoom: 1.1 },
      ],
    },
    {
      name: 'Pearl Sanctum',
      story: 'Place the restored Tide Pearl onto the sunlit altar as the citadel begins to glow.',
      scene: 'pearl_chamber',
      beats: [
        { speaker: 'ORACLE', text: "Set the Pearl into the hollow. The stone remembers its shape.", mood: 'triumph', cameraZoom: 1.05 },
        { speaker: 'MARLO', text: "Pip, look down. The light's running between the tiles.", mood: 'triumph', cameraZoom: 1.12 },
      ],
    },
    {
      name: 'Maelstrom Spire',
      story: 'Ride roaring thermal vents and swirling maelstroms up toward the Sovereign’s throne.',
      scene: 'rising_tide',
      hasThermalVentsOverride: true,
      beats: [
        { speaker: 'DOT', text: "Each vent carries you a little higher. Don't fight the turn.", mood: 'action', cameraZoom: 1.06 },
        { speaker: 'PIP', text: "I can see the throne now. One more lift.", mood: 'action', cameraZoom: 1.12 },
      ],
    },
    {
      name: 'Boss: Emperor Kraken',
      story: 'Best the Ancient Citadel Sovereign in the grand finale and become the legendary Champion of CHOMP!',
      scene: 'boss_squid',
      isBoss: true,
      beats: [
        { speaker: 'EMPEROR KRAKEN', text: "Swim between my tide waves, little champion. What will you carry home?", mood: 'action', cameraZoom: 1.06 },
        { speaker: 'PIP', text: "A story for the little fish under the arch. And everyone who helped me get back.", mood: 'triumph', cameraZoom: 1.14 },
      ],
    },
  ],
};

// Distinct 7-stage node layouts tailored to each of the 12 story map backgrounds
const MAP_STAGE_NODE_COORDS: Record<number, [number, number][]> = {
  // Map 1: Sunlit Lagoon — Quincunx tropical atoll island-hopping loop
  1: [
    [0.10, 0.50],
    [0.25, 0.28],
    [0.25, 0.68],
    [0.50, 0.48],
    [0.72, 0.28],
    [0.73, 0.68],
    [0.91, 0.48],
  ],
  // Map 2: Seagrass Meadows — Sweeping diagonal wave rising across sandbars
  2: [
    [0.08, 0.67],
    [0.24, 0.46],
    [0.42, 0.66],
    [0.52, 0.31],
    [0.70, 0.36],
    [0.76, 0.68],
    [0.92, 0.48],
  ],
  // Map 3: Coral Reef — Double-crescent horseshoe arc tracing the coral rings
  3: [
    [0.10, 0.66],
    [0.14, 0.30],
    [0.38, 0.26],
    [0.35, 0.56],
    [0.59, 0.66],
    [0.76, 0.46],
    [0.92, 0.32],
  ],
  // Map 4: Kelp Forest — Descending canyon cascade through central channel crossroads
  4: [
    [0.10, 0.26],
    [0.29, 0.38],
    [0.15, 0.66],
    [0.45, 0.50],
    [0.64, 0.28],
    [0.70, 0.66],
    [0.90, 0.52],
  ],
  // Map 5: Sunken Shipwreck — Bow-to-stern hull trail weaving across masts & wreckage
  5: [
    [0.10, 0.36],
    [0.29, 0.28],
    [0.33, 0.62],
    [0.54, 0.30],
    [0.61, 0.65],
    [0.81, 0.58],
    [0.91, 0.32],
  ],
  // Map 6: Open Ocean — Grand northern ocean-current arch sweeping down to volcanic peak
  6: [
    [0.12, 0.64],
    [0.24, 0.38],
    [0.44, 0.25],
    [0.66, 0.27],
    [0.50, 0.56],
    [0.72, 0.52],
    [0.91, 0.66],
  ],
  // Map 7: Frozen Waters — Glacial diamond hopping between corner ice floes & center pack
  7: [
    [0.14, 0.66],
    [0.16, 0.34],
    [0.42, 0.26],
    [0.48, 0.56],
    [0.72, 0.32],
    [0.78, 0.66],
    [0.92, 0.45],
  ],
  // Map 8: Toxic Dumping Grounds — Sinuous murky channel snake around the central sludge pool
  8: [
    [0.09, 0.46],
    [0.25, 0.28],
    [0.44, 0.35],
    [0.31, 0.64],
    [0.58, 0.67],
    [0.76, 0.46],
    [0.91, 0.32],
  ],
  // Map 9: The Abyss — Counter-clockwise abyssal crater spiral descending into the central trench boss
  9: [
    [0.10, 0.30],
    [0.15, 0.64],
    [0.41, 0.68],
    [0.69, 0.65],
    [0.88, 0.46],
    [0.66, 0.28],
    [0.45, 0.44],
  ],
  // Map 10: Lord Razorfin's Lair — Clockwise volcanic encirclement converging on the central caldera
  10: [
    [0.11, 0.65],
    [0.17, 0.30],
    [0.45, 0.24],
    [0.76, 0.28],
    [0.89, 0.58],
    [0.64, 0.68],
    [0.48, 0.46],
  ],
  // Map 11: Crystal Caverns — Counter-clockwise crystal lagoon circuit ending at the inner prism isle
  11: [
    [0.24, 0.28],
    [0.11, 0.56],
    [0.32, 0.68],
    [0.58, 0.67],
    [0.84, 0.64],
    [0.86, 0.32],
    [0.54, 0.44],
  ],
  // Map 12: Sunken Citadel — Ancient temple ascent crossing the grand coral aqueduct to the eastern throne
  12: [
    [0.18, 0.64],
    [0.34, 0.30],
    [0.54, 0.37],
    [0.48, 0.66],
    [0.76, 0.66],
    [0.77, 0.28],
    [0.93, 0.48],
  ],
};

export const MAIN_LEVEL_COUNT = 84;

function buildCampaignLevels(): LevelConfig[] {
  const levels: LevelConfig[] = [];
  let globalId = 1;

  for (const mapCfg of STORY_MAPS) {
    const stages = MAP_STAGES[mapCfg.mapId] ?? [];
    const mapCoords = MAP_STAGE_NODE_COORDS[mapCfg.mapId] ?? MAP_STAGE_NODE_COORDS[1];
    for (let sIdx = 0; sIdx < stages.length; sIdx++) {
      const stage = stages[sIdx];
      const stageNum = sIdx + 1; // 1..7
      const progress = (globalId - 1) / (MAIN_LEVEL_COUNT - 1); // 0..1
      const [mapX, mapY] = mapCoords[sIdx] ?? [0.5, 0.5];

      // Noticeably scaling growth goal, predator density & hazards across 12 maps / 84 levels
      const baseGoal =
        globalId === 1
          ? 240
          : Math.round(
              215 +
                mapCfg.mapId * 64 +
                stageNum * 28 +
                Math.pow(mapCfg.mapId, 1.42) * 12 +
                (stage.isBoss ? 85 : 0)
            );
      const s1 = Math.round(380 + globalId * 46);
      const s2 = Math.round(s1 * 2.05);
      const s3 = Math.round(s1 * 3.35);

      const maxPredators = stage.isBoss
        ? Math.min(7, 2 + Math.floor(mapCfg.mapId * 0.45))
        : Math.min(7, Math.max(1, Math.floor(1 + mapCfg.mapId * 0.46 + (stageNum >= 4 ? 0.6 : 0))));

      const whirlpoolInterval =
        mapCfg.mapId >= 2 && (stageNum >= 2 || stage.isBoss)
          ? Math.max(5.6, 13.8 - progress * 7.8)
          : 0;

      const subInterval =
        mapCfg.mapId >= 4 && (stageNum >= 2 || stage.isBoss)
          ? Math.max(6.4, 13.6 - progress * 6.8)
          : 0;

      levels.push({
        id: globalId,
        mapId: mapCfg.mapId,
        stageIndex: stageNum,
        name: stage.name,
        biome: mapCfg.title,
        story: stage.story,
        cutsceneScene: stage.scene,
        cutsceneBeats: stage.beats,
        goalGrowth: baseGoal,
        mapX,
        mapY,
        bgTextureKey: mapCfg.bgTextureKey,
        farTint: mapCfg.farTint,
        midTint: mapCfg.midTint,
        midAlpha: mapCfg.midAlpha,
        beamColor: mapCfg.beamColor,
        bubbleTint: mapCfg.bubbleTint,
        biomeFish: mapCfg.biomeFish,
        boss: stage.isBoss ? mapCfg.boss : undefined,
        allowBreach: stage.allowBreachOverride ?? mapCfg.allowBreach,
        hasShipwreckProp: stage.hasShipwreckOverride ?? mapCfg.hasShipwreckProp,
        hasThermalVents: stage.hasThermalVentsOverride ?? mapCfg.hasThermalVents,
        whirlpoolInterval,
        subInterval,
        powerupInterval: stage.isBoss ? 8.4 : Math.min(11.2, 9.2 + progress * 1.8),
        maxPredators,
        hasSharks: mapCfg.mapId >= 4 || (mapCfg.mapId >= 3 && Boolean(stage.isBoss)),
        badgeColor: mapCfg.badgeColor,
        starThresholds: [s1, s2, s3],
      });
      globalId++;
    }
  }

  // 4 Bonus Atolls accessible on the ★ Bonus tab (IDs 85..88, mapId = 0)
  levels.push(
    {
      id: 85,
      mapId: 0,
      stageIndex: 1,
      name: 'Sunken Ruins Pearl Frenzy',
      biome: 'Bonus Treasure Atoll',
      story:
        'BONUS ATOLL! Zero predators—just 32 seconds of nonstop glowing Pearls, Starfish boosts, and Powder Blue Tangs!',
      cutsceneScene: 'pearl_legends',
      cutsceneBeats: [
        { speaker: 'NARRATOR', text: 'Pip stumbles upon a secret Maldivian treasure atoll overflowing with glowing pearls!', mood: 'triumph', cameraZoom: 1.0 },
        { speaker: 'PIP', text: 'Zero predators and endless pearls?! Best detour EVER!', mood: 'triumph', cameraZoom: 1.08 },
      ],
      goalGrowth: 9999,
      mapX: 0.17,
      mapY: 0.44,
      bgTextureKey: 'bg_ruins',
      farTint: 0xffffff,
      midTint: 0x9de8e0,
      midAlpha: 0.26,
      beamColor: 0xffe670,
      bubbleTint: 0xffc8f0,
      biomeFish: ['minnow', 'seahorse', 'powder_tang', 'butterflyfish', 'lanternfish'],
      isBonus: true,
      bonusKind: 'pearl_frenzy',
      bonusDuration: 32,
      unlockRequirement: 1,
      whirlpoolInterval: 0,
      subInterval: 0,
      powerupInterval: 4.5,
      maxPredators: 0,
      hasSharks: false,
      badgeColor: '#FFE047',
      starThresholds: [1200, 2600, 4500],
    },
    {
      id: 86,
      mapId: 0,
      stageIndex: 2,
      name: 'Sky-Breach Pearl Bash',
      biome: 'Bonus Aerial Atoll',
      story:
        'BONUS ATOLL! Dash upward through the sunlit waves to flip through the air and snag arcs of golden Sky Pearls!',
      cutsceneScene: 'school_race',
      cutsceneBeats: [
        { speaker: 'NARRATOR', text: 'Warm turquoise waves sparkle beneath arcs of floating golden Sky Pearls!', mood: 'calm', cameraZoom: 1.0 },
        { speaker: 'PIP', text: 'Dash upward through the waves to leap into the sky and grab ’em all!', mood: 'triumph', cameraZoom: 1.08 },
      ],
      goalGrowth: 9999,
      mapX: 0.39,
      mapY: 0.58,
      bgTextureKey: 'reef_far',
      farTint: 0xffffff,
      midTint: 0x9bf9ff,
      midAlpha: 0.45,
      beamColor: 0xfff7b8,
      bubbleTint: 0xbcf7ff,
      biomeFish: ['minnow', 'seahorse', 'clownfish', 'powder_tang'],
      allowBreach: true,
      isBonus: true,
      bonusKind: 'sky_breach',
      bonusDuration: 36,
      unlockRequirement: 1,
      whirlpoolInterval: 0,
      subInterval: 0,
      powerupInterval: 5.0,
      maxPredators: 0,
      hasSharks: false,
      badgeColor: '#4EE1FF',
      starThresholds: [1500, 3200, 5200],
    },
    {
      id: 87,
      mapId: 0,
      stageIndex: 3,
      name: 'Crystal Drift Pearl Dash',
      biome: 'Bonus Prism Grotto',
      story:
        'BONUS ATOLL! Glide through a shimmering crystal cavern packed with luminous pearls and nonstop speed boosts!',
      cutsceneScene: 'glow_trail',
      cutsceneBeats: [
        { speaker: 'NARRATOR', text: 'A secret crystal cove shimmers with drifting clusters of glowing pearls!', mood: 'mystery', cameraZoom: 1.0 },
        { speaker: 'PIP', text: 'Sparkles everywhere! Let’s scoop up a mountain of pearls!', mood: 'triumph', cameraZoom: 1.08 },
      ],
      goalGrowth: 9999,
      mapX: 0.61,
      mapY: 0.44,
      bgTextureKey: 'bg_abyss',
      farTint: 0xd0f7ff,
      midTint: 0x7ce8ff,
      midAlpha: 0.34,
      beamColor: 0x9bf9ff,
      bubbleTint: 0xd4fbff,
      biomeFish: ['minnow', 'lanternfish', 'butterflyfish', 'angelfish'],
      isBonus: true,
      bonusKind: 'pearl_frenzy',
      bonusDuration: 34,
      unlockRequirement: 1,
      whirlpoolInterval: 0,
      subInterval: 0,
      powerupInterval: 4.0,
      maxPredators: 0,
      hasSharks: false,
      badgeColor: '#7CF8FF',
      starThresholds: [1600, 3400, 5600],
    },
    {
      id: 88,
      mapId: 0,
      stageIndex: 4,
      name: 'Citadel Sky-Leap Sprint',
      biome: 'Bonus Golden Lagoon',
      story:
        'BONUS ATOLL! Soar high above the Sunken Citadel arches to chain mega aerial flips and golden pearl rings!',
      cutsceneScene: 'the_gate',
      cutsceneBeats: [
        { speaker: 'NARRATOR', text: 'Golden sunlight crowns the Sunken Citadel as rings of Sky Pearls dance above the waves!', mood: 'triumph', cameraZoom: 1.0 },
        { speaker: 'PIP', text: 'Time to fly! Let’s set a brand-new aerial pearl record!', mood: 'triumph', cameraZoom: 1.08 },
      ],
      goalGrowth: 9999,
      mapX: 0.83,
      mapY: 0.58,
      bgTextureKey: 'bg_clockwork',
      farTint: 0xffeec2,
      midTint: 0xffe07d,
      midAlpha: 0.32,
      beamColor: 0xffe894,
      bubbleTint: 0xfff2c2,
      biomeFish: ['minnow', 'clownfish', 'powder_tang', 'angelfish'],
      allowBreach: true,
      isBonus: true,
      bonusKind: 'sky_breach',
      bonusDuration: 38,
      unlockRequirement: 1,
      whirlpoolInterval: 0,
      subInterval: 0,
      powerupInterval: 4.5,
      maxPredators: 0,
      hasSharks: false,
      badgeColor: '#FFD84D',
      starThresholds: [1800, 3800, 6200],
    }
  );

  return levels;
}

export const CAMPAIGN_LEVELS: LevelConfig[] = buildCampaignLevels();

export function getStoryMapConfig(mapId: number): StoryMapConfig {
  return STORY_MAPS.find((m) => m.mapId === mapId) ?? STORY_MAPS[0];
}

export function getLevelsForMap(mapId: number): LevelConfig[] {
  return CAMPAIGN_LEVELS.filter((l) => l.mapId === mapId);
}
