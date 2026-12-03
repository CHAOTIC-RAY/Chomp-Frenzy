export interface CleanSprite {
  canvas: HTMLCanvasElement;
  w: number;
  h: number;
}

const spriteCache = new Map<string, CleanSprite>();
const loadingSet = new Set<string>();
let preloadStarted = false;

const CHROMA_BLUE_FILES = new Set<string>([
  "swimming_16_6e1bc19a.png",
  "turning_ouch_animations_02_d4d81d5b.png",
  "corals_anemones_bubbles_11_de4ba9c8.png",
]);

function cleanAndTrimSprite(img: HTMLImageElement, stripChromaBlue: boolean): CleanSprite {
  const iw = img.naturalWidth || img.width;
  const ih = img.naturalHeight || img.height;
  const work = document.createElement("canvas");
  work.width = iw;
  work.height = ih;
  const g = work.getContext("2d", { willReadFrequently: true });
  if (!g || iw <= 0 || ih <= 0) {
    return { canvas: work, w: Math.max(1, iw), h: Math.max(1, ih) };
  }

  g.drawImage(img, 0, 0);
  const frame = g.getImageData(0, 0, iw, ih);
  const d = frame.data;
  const total = iw * ih;
  const visited = new Uint8Array(total);
  const queue = new Int32Array(total);

  const cornerTransparent =
    d[3] < 32 ||
    d[(iw - 1) * 4 + 3] < 32 ||
    d[(ih - 1) * iw * 4 + 3] < 32 ||
    d[((ih - 1) * iw + (iw - 1)) * 4 + 3] < 32;

  const isBgPixel = (idx: number): boolean => {
    const a = d[idx + 3];
    if (a < (cornerTransparent ? 96 : 32)) return true;
    const r = d[idx];
    const gCol = d[idx + 1];
    const b = d[idx + 2];
    const max = Math.max(r, gCol, b);
    const min = Math.min(r, gCol, b);
    // Bright neon-green chroma halo (e.g. tube sponge fringe)
    if (gCol >= 165 && gCol > r * 1.28 && gCol > b * 1.25) return true;
    if (cornerTransparent) return false;
    // White / near-white / pale anti-aliased gray backdrop (opaque sheets only)
    if (min >= 205 && max - min <= 42) return true;
    // Pale icy-cyan background static around crops (opaque sheets only)
    if (b >= 210 && gCol >= 205 && r >= 165 && max - min <= 85) return true;
    return false;
  };

  // Flood-fill from all 4 image edges so interior whites (eyes, teeth, shells, stripes) stay 100% intact
  let head = 0;
  let tail = 0;
  const tryPush = (p: number) => {
    if (visited[p] !== 0) return;
    if (!isBgPixel(p * 4)) return;
    visited[p] = 1;
    queue[tail++] = p;
  };

  for (let x = 0; x < iw; x++) {
    tryPush(x);
    tryPush((ih - 1) * iw + x);
  }
  for (let y = 1; y < ih - 1; y++) {
    tryPush(y * iw);
    tryPush(y * iw + (iw - 1));
  }

  while (head < tail) {
    const p = queue[head++];
    const px = p % iw;
    const py = (p - px) / iw;
    d[p * 4 + 3] = 0;
    if (px > 0) tryPush(p - 1);
    if (px < iw - 1) tryPush(p + 1);
    if (py > 0) tryPush(p - iw);
    if (py < ih - 1) tryPush(p + iw);
  }

  // Second pass: strip any lingering 1px semi-transparent/lime halo pixels touching transparent edges + stray specks
  const toClear: number[] = [];
  for (let y = 1; y < ih - 1; y++) {
    for (let x = 1; x < iw - 1; x++) {
      const p = y * iw + x;
      const idx = p * 4;
      const a = d[idx + 3];
      if (a === 0) continue;

      const r = d[idx];
      const gCol = d[idx + 1];
      const b = d[idx + 2];
      const max = Math.max(r, gCol, b);
      const min = Math.min(r, gCol, b);
      const touchesTrans =
        d[(p - 1) * 4 + 3] === 0 ||
        d[(p + 1) * 4 + 3] === 0 ||
        d[(p - iw) * 4 + 3] === 0 ||
        d[(p + iw) * 4 + 3] === 0;

      if (stripChromaBlue) {
        const isChromaBlue =
          b >= 160 &&
          r <= 48 &&
          gCol >= 50 &&
          gCol <= 170 &&
          b - r >= 115 &&
          b - gCol >= 40;
        if (isChromaBlue) {
          toClear.push(p);
          continue;
        }
      }

      if (touchesTrans) {
        const isLimeFringe = gCol >= 150 && gCol > r * 1.25 && gCol > b * 1.2;
        const allowPaleStrip = !cornerTransparent || a < 185;
        const isPaleFringe = allowPaleStrip && min >= 200 && max - min <= 50;
        const isCyanFringe = allowPaleStrip && b >= 205 && gCol >= 205 && r >= 155 && r <= 235;
        if (isPaleFringe || isCyanFringe || isLimeFringe) {
          toClear.push(p);
          continue;
        }
      }

      // Remove completely isolated stray light pixels
      const opaqueNeighbors =
        (d[(p - 1) * 4 + 3] > 0 ? 1 : 0) +
        (d[(p + 1) * 4 + 3] > 0 ? 1 : 0) +
        (d[(p - iw) * 4 + 3] > 0 ? 1 : 0) +
        (d[(p + iw) * 4 + 3] > 0 ? 1 : 0);
      if (opaqueNeighbors === 0 && max > 120) {
        toClear.push(p);
      }
    }
  }
  for (const p of toClear) {
    d[p * 4 + 3] = 0;
  }

  g.putImageData(frame, 0, 0);

  // Tightly trim transparent margins
  let minX = iw;
  let minY = ih;
  let maxX = -1;
  let maxY = -1;
  for (let y = 0; y < ih; y++) {
    for (let x = 0; x < iw; x++) {
      if (d[(y * iw + x) * 4 + 3] > 24) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }

  if (maxX < minX || maxY < minY) {
    return { canvas: work, w: iw, h: ih };
  }

  const cw = maxX - minX + 1;
  const ch = maxY - minY + 1;
  const trimmed = document.createElement("canvas");
  trimmed.width = cw;
  trimmed.height = ch;
  const tg = trimmed.getContext("2d");
  if (tg) {
    tg.imageSmoothingEnabled = false;
    tg.drawImage(work, minX, minY, cw, ch, 0, 0, cw, ch);
  }
  return { canvas: trimmed, w: cw, h: ch };
}

export function getCleanSprite(filename: string): CleanSprite | null {
  if (!preloadStarted) {
    preloadAllSprites();
  }
  const hit = spriteCache.get(filename);
  if (hit) return hit;

  if (!loadingSet.has(filename)) {
    loadingSet.add(filename);
    const img = new Image();
    img.decoding = "async";
    img.onload = () => {
      spriteCache.set(filename, cleanAndTrimSprite(img, CHROMA_BLUE_FILES.has(filename)));
    };
    img.onerror = () => {
      loadingSet.delete(filename);
    };
    img.src = `/assets/aistudio/${filename}`;
  }
  return null;
}

export const CORAL_SPRITE_FILES = [
  "corals_anemones_bubbles_11_de4ba9c8.png",
  "corals_anemones_bubbles_12_e300d2b2.png",
  "corals_anemones_bubbles_14_44cf51b6.png",
  "corals_anemones_bubbles_15_760e9f16.png",
  "corals_anemones_bubbles_17_59f12144.png",
  "corals_anemones_bubbles_18_44b37c0f.png",
  "corals_anemones_bubbles_20_f3754651.png",
  "corals_anemones_bubbles_22_9bf6b943.png",
  "corals_anemones_bubbles_24_fd62cd2e.png",
  "corals_anemones_bubbles_25_885edd92.png",
  "corals_anemones_bubbles_26_3a63f4ae.png",
  "corals_anemones_bubbles_27_d22d347a.png",
];

export const WRASSE_SWIM_FILES = [
  "turning_01_3f11f866.png",
  "turning_02_54e719d9.png",
  "turning_05_817ab9d1.png",
  "turning_02_54e719d9.png",
];

export const WRASSE_TURN_FILES = [
  "turning_02_54e719d9.png",
  "turning_03_7acdf0ee.png",
  "turning_04_e7fa38a8.png",
  "turning_05_817ab9d1.png",
];

export const WRASSE_BITE_FILE = "action_4_04_d9065e86.png";

export const SHARK_SWIM_FILES = [
  "swimming_19_7a7fe89c.png",
  "swimming_20_d6fd825b.png",
  "swimming_21_52dbb54e.png",
  "swimming_22_ef87e0b5.png",
];

export const SHARK_TURN_FILES = [
  "swimming_23_99b04908.png",
  "swimming_24_e6c71600.png",
  "swimming_25_21d1619e.png",
];

export const SHARK_FLASH_FILE = "turning_ouch_animations_01_fa7c9209.png";
export const SHARK_SKELETON_FILE = "turning_ouch_animations_02_d4d81d5b.png";

export const PARROT_SWIM_FILES = [
  "swimming_turning_hurt_hit_hurt_flash_hurt_skeleton_recovery_02_63999310.png",
  "swimming_turning_hurt_hit_hurt_flash_hurt_skeleton_recovery_03_fe667562.png",
  "swimming_turning_hurt_hit_hurt_flash_hurt_skeleton_recovery_04_b3ebd7e4.png",
  "swimming_turning_hurt_hit_hurt_flash_hurt_skeleton_recovery_03_fe667562.png",
];
export const PARROT_HURT_FILE =
  "swimming_turning_hurt_hit_hurt_flash_hurt_skeleton_recovery_05_a29bcf42.png";
export const PARROT_BITE_FILE =
  "swimming_turning_hurt_hit_hurt_flash_hurt_skeleton_recovery_10_04ca5e40.png";

export const MERMAID_SWIM_FILES = [
  "turn_04_d4c4b8eb.png",
  "turn_05_9fddbef9.png",
];
export const MERMAID_SWIM_FILE = "turn_04_d4c4b8eb.png";
export const MERMAID_JOY_FILES = [
  "turn_04_d4c4b8eb.png",
  "turn_05_9fddbef9.png",
];
export const MERMAID_TURN_FILES = [
  "turn_02_bda2395d.png",
  "turn_03_9232d222.png",
  "turn_04_d4c4b8eb.png",
  "turn_05_9fddbef9.png",
];

export const MANTA_SWIM_FILES = [
  "swimming_07_9ea41313.png",
  "swimming_06_31da9e25.png",
  "swimming_08_e0dcd156.png",
  "swimming_09_6dcb6c0e.png",
];

export const MANTA_TURN_FILES = [
  "swimming_16_6e1bc19a.png",
  "swimming_17_709a7b01.png",
  "swimming_18_4322571d.png",
];

export const MANTA_DOWN_TURN_FILE = "swimming_19_e0c8fe12.png";

export function preloadAllSprites(): void {
  if (preloadStarted) return;
  preloadStarted = true;
  const allFiles = [
    ...CORAL_SPRITE_FILES,
    ...WRASSE_SWIM_FILES,
    ...WRASSE_TURN_FILES,
    WRASSE_BITE_FILE,
    ...SHARK_SWIM_FILES,
    ...SHARK_TURN_FILES,
    SHARK_FLASH_FILE,
    SHARK_SKELETON_FILE,
    ...PARROT_SWIM_FILES,
    PARROT_HURT_FILE,
    PARROT_BITE_FILE,
    MERMAID_SWIM_FILE,
    ...MERMAID_JOY_FILES,
    ...MERMAID_TURN_FILES,
    ...MANTA_SWIM_FILES,
    ...MANTA_TURN_FILES,
    MANTA_DOWN_TURN_FILE,
  ];
  for (const file of new Set(allFiles)) {
    getCleanSprite(file);
  }
}
