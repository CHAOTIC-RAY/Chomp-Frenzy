import { drawVecBackground } from "./vecart";
import { createOutlinedPixelSprite, mixHex } from "./art";
import { CORAL_SPRITE_FILES, getCleanSprite } from "./sprites";

export const SURFACE_Y = 64;

export interface ReefTheme {
  top: string;
  midWater: string;
  bot: string;
  strata: string[];
  skyTop: string;
  skyBot: string;
  cloudMain: string;
  cloudShadow: string;
  foam: string;
  farRidge: string;
  midRidge: string;
  sandDeep: string;
  sandMid: string;
  sandTop: string;
  sandBot: string;
  kelpDark: string;
  kelpLight: string;
  dark: boolean;
  kind: 0 | 1 | 2 | 3;
}

export const THEMES: ReefTheme[] = [
  // 0: Sunlit Atoll Shallows
  {
    top: "#62eaee",
    midWater: "#1e90c9",
    bot: "#0a2863",
    skyTop: "#2ea4d4",
    skyBot: "#58c9ed",
    cloudMain: "#eefbff",
    cloudShadow: "#bde8f7",
    foam: "#ffffff",
    strata: [
      "#65eaee",
      "#47d8e8",
      "#2ebce0",
      "#219cd1",
      "#197bbf",
      "#135ea8",
      "#0e458c",
      "#0a2f6e",
      "#071e4f",
    ],
    farRidge: "#0d3d73",
    midRidge: "#092a54",
    sandDeep: "#cbb892",
    sandMid: "#e3d2ab",
    sandTop: "#f5e8c4",
    sandBot: "#b0996e",
    kelpDark: "#145e45",
    kelpLight: "#42c280",
    dark: false,
    kind: 0,
  },
  // 1: Wreck Bay
  {
    top: "#59e0d9",
    midWater: "#1a8899",
    bot: "#083047",
    skyTop: "#36a6c9",
    skyBot: "#65cfe0",
    cloudMain: "#eefbff",
    cloudShadow: "#c4edf2",
    foam: "#f5ffff",
    strata: [
      "#5be0d6",
      "#3ec9c6",
      "#29afb5",
      "#1d92a1",
      "#15748a",
      "#105873",
      "#0c415c",
      "#082e47",
      "#051d33",
    ],
    farRidge: "#114657",
    midRidge: "#0a303d",
    sandDeep: "#c2b58b",
    sandMid: "#dbd0a4",
    sandTop: "#efe4be",
    sandBot: "#9e9064",
    kelpDark: "#1a5e3c",
    kelpLight: "#4fb060",
    dark: false,
    kind: 1,
  },
  // 2: Blue Hollow
  {
    top: "#3b88e3",
    midWater: "#134a99",
    bot: "#051945",
    skyTop: "#1a3c73",
    skyBot: "#3a70b8",
    cloudMain: "#b8d6f5",
    cloudShadow: "#739fd1",
    foam: "#cfeaff",
    strata: [
      "#3b88e3",
      "#2c72cf",
      "#205cb8",
      "#18499e",
      "#123985",
      "#0d2b6b",
      "#092054",
      "#06163d",
      "#040e29",
    ],
    farRidge: "#0e3269",
    midRidge: "#071f47",
    sandDeep: "#65799e",
    sandMid: "#7d92b5",
    sandTop: "#9db0d1",
    sandBot: "#47597d",
    kelpDark: "#144c68",
    kelpLight: "#2e92b5",
    dark: false,
    kind: 2,
  },
  // 3: Midnight Trench
  {
    top: "#1b2f66",
    midWater: "#0a1438",
    bot: "#02040f",
    skyTop: "#060b21",
    skyBot: "#121f4a",
    cloudMain: "#2b3e73",
    cloudShadow: "#19264d",
    foam: "#80a8e6",
    strata: [
      "#1a2e63",
      "#152654",
      "#101e47",
      "#0c173b",
      "#091230",
      "#060d24",
      "#04091a",
      "#030612",
      "#02040a",
    ],
    farRidge: "#111b40",
    midRidge: "#070c24",
    sandDeep: "#222740",
    sandMid: "#2e3454",
    sandTop: "#3c4468",
    sandBot: "#15192e",
    kelpDark: "#123447",
    kelpLight: "#225d78",
    dark: true,
    kind: 3,
  },
];

function pxStep(val: number, step = 3): number {
  return Math.round(val / step) * step;
}

function ridgeWave(x: number): number {
  return (
    Math.sin(x * 0.0085) * 0.5 +
    Math.sin(x * 0.022 + 1.4) * 0.32 +
    Math.sin(x * 0.052 + 0.6) * 0.18
  );
}

function getLevelPaletteTint(t: ReefTheme, levelIdx: number): {
  skyTop: string;
  skyBot: string;
  strata: string[];
  sandTop: string;
  sandMid: string;
  sandDeep: string;
} {
  // Subtle per-level palette variation so each of the 11 stages feels distinct
  if (levelIdx === 1) {
    return {
      skyTop: "#2596cc",
      skyBot: "#5ee0ec",
      strata: t.strata.map((c, i) => (i < 4 ? mixHex(c, "#25d4c8", 0.18) : c)),
      sandTop: "#f7e7be",
      sandMid: "#e3cca1",
      sandDeep: "#c4ad80",
    };
  }
  if (levelIdx === 3) {
    return {
      skyTop: "#2d8aa6",
      skyBot: "#5bb5bf",
      strata: t.strata.map((c) => mixHex(c, "#0e4742", 0.2)),
      sandTop: "#d9cf9e",
      sandMid: "#bfb484",
      sandDeep: "#9e9468",
    };
  }
  if (levelIdx === 4) {
    // Pearl Rush golden sunlit lagoon
    return {
      skyTop: "#38a9d6",
      skyBot: "#9ef2e8",
      strata: t.strata.map((c, i) => (i < 3 ? mixHex(c, "#8cf7e0", 0.25) : mixHex(c, "#1a8899", 0.15))),
      sandTop: "#faeec7",
      sandMid: "#ebdaa9",
      sandDeep: "#cfb984",
    };
  }
  if (levelIdx === 6) {
    // Blue Hollow II deeper indigo-violet glow
    return {
      skyTop: "#152f66",
      skyBot: "#325aa8",
      strata: t.strata.map((c) => mixHex(c, "#22246e", 0.22)),
      sandTop: "#8da2cc",
      sandMid: "#7084b0",
      sandDeep: "#566994",
    };
  }
  if (levelIdx === 7) {
    // Rustfang's Lair dramatic dusk-crimson tint
    return {
      skyTop: "#3b1c36",
      skyBot: "#7d3545",
      strata: t.strata.map((c, i) => (i > 4 ? mixHex(c, "#381224", 0.24) : mixHex(c, "#243b6b", 0.2))),
      sandTop: "#857a8f",
      sandMid: "#695f73",
      sandDeep: "#4d4557",
    };
  }
  if (levelIdx === 9) {
    // Midnight Trench II hydrothermal deep teal-amber contrast
    return {
      skyTop: "#050d1c",
      skyBot: "#102845",
      strata: t.strata.map((c) => mixHex(c, "#0b2936", 0.25)),
      sandTop: "#384759",
      sandMid: "#293545",
      sandDeep: "#1d2533",
    };
  }
  if (levelIdx === 10) {
    // Gorgemaw's Abyss dark violet sanctum
    return {
      skyTop: "#070514",
      skyBot: "#1d1240",
      strata: t.strata.map((c) => mixHex(c, "#1e0d38", 0.28)),
      sandTop: "#423763",
      sandMid: "#30274a",
      sandDeep: "#201936",
    };
  }
  return {
    skyTop: t.skyTop,
    skyBot: t.skyBot,
    strata: t.strata,
    sandTop: t.sandTop,
    sandMid: t.sandMid,
    sandDeep: t.sandDeep,
  };
}

let oceanBuf: HTMLCanvasElement | null = null;
let oceanCtx: CanvasRenderingContext2D | null = null;

function drawWavyOceanStrata(
  ctx: CanvasRenderingContext2D,
  t: ReefTheme,
  levelIdx: number,
  px: number,
  camY: number,
  vw: number,
  vh: number,
  tm: number
): void {
  const texel = 4;
  const gw = Math.max(80, Math.ceil(vw / texel));
  const gh = Math.max(45, Math.ceil(vh / texel));

  if (!oceanBuf) {
    oceanBuf = document.createElement("canvas");
    oceanCtx = oceanBuf.getContext("2d");
  }
  if (oceanBuf.width !== gw || oceanBuf.height !== gh) {
    oceanBuf.width = gw;
    oceanBuf.height = gh;
  }
  const g = oceanCtx;
  if (!g) return;
  g.imageSmoothingEnabled = false;

  const pal = getLevelPaletteTint(t, levelIdx);
  // World surface is at SURFACE_Y; on screen that maps to (SURFACE_Y - camY)
  const surfaceScreenPx = SURFACE_Y - camY;
  const waterLineY = Math.round(surfaceScreenPx / texel);
  const skyVisible = waterLineY > 16; // below HUD when camera pans up

  // Base sky fill if waterline moved below top
  if (waterLineY > 0) {
    g.fillStyle = pal.skyTop;
    g.fillRect(0, 0, gw, waterLineY + 3);
    g.fillStyle = pal.skyBot;
    g.fillRect(0, Math.floor(waterLineY * 0.42), gw, waterLineY + 2);

    if (skyVisible) {
      if (t.dark) {
        // Starlit night sky + crescent moon for Midnight Trench jump!
        g.fillStyle = "#e8f2ff";
        for (let i = 0; i < 24; i++) {
          const sx = (i * 47 + 19) % gw;
          const sy = (i * 29 + 11) % Math.max(20, waterLineY - 6);
          if (Math.sin(tm * 3 + i) > -0.3) {
            g.fillRect(sx, sy, 1, 1);
          }
        }
        const moonX = Math.round(gw * 0.8);
        const moonY = Math.max(22, Math.round(waterLineY * 0.48));
        g.fillStyle = "#fff5cc";
        g.beginPath();
        g.arc(moonX, moonY, 6, 0, Math.PI * 2);
        g.fill();
        g.fillStyle = pal.skyBot;
        g.beginPath();
        g.arc(moonX + 3, moonY - 1, 5, 0, Math.PI * 2);
        g.fill();
      } else {
        // Fluffy pixel-stepped clouds drifting above surface
        const cloudScroll = Math.floor(px * 0.015);
        const drawCloudBank = (cxBase: number, scale: number, yOffset: number) => {
          const cx = (((cxBase - cloudScroll) % (gw + 100)) + (gw + 100)) % (gw + 100) - 50;
          const cy = Math.max(18, waterLineY - yOffset);
          const puffs = [
            { dx: -14, dy: -2, r: 9 },
            { dx: -5, dy: -6, r: 12 },
            { dx: 6, dy: -5, r: 11 },
            { dx: 16, dy: -1, r: 8 },
          ];
          g.fillStyle = t.cloudShadow;
          for (const pf of puffs) {
            g.beginPath();
            g.arc(cx + pf.dx * scale, cy + pf.dy * scale + 2, pf.r * scale, 0, Math.PI * 2);
            g.fill();
          }
          g.fillStyle = t.cloudMain;
          for (const pf of puffs) {
            g.beginPath();
            g.arc(cx + pf.dx * scale, cy + pf.dy * scale, pf.r * scale * 0.9, 0, Math.PI * 2);
            g.fill();
          }
        };
        drawCloudBank(gw * 0.16, 1.05, 8);
        drawCloudBank(gw * 0.52, 0.9, 14);
        drawCloudBank(gw * 0.84, 1.15, 7);
      }
    }
  }

  // Underwater wavy depth strata (always covers full underwater span)
  const strata = pal.strata;
  const n = strata.length;
  const worldSpanH = Math.round((vh - SURFACE_Y) / texel) + 12;
  const scrollX = px * 0.04;

  // Fill deep base below waterline first
  const oceanStart = Math.max(0, waterLineY - 2);
  g.fillStyle = strata[n - 1];
  g.fillRect(0, oceanStart, gw, gh - oceanStart);

  for (let i = 0; i < n; i++) {
    const bandTop = waterLineY + Math.floor((i / n) * worldSpanH);
    if (bandTop >= gh + 4) continue;
    g.fillStyle = strata[i];

    g.beginPath();
    g.moveTo(0, gh);
    for (let x = 0; x <= gw; x += 3) {
      const wx = x + scrollX;
      const wave =
        i === 0
          ? Math.sin(wx * 0.18 + tm * 2.2) * 1.4 + Math.cos(wx * 0.34 - tm * 1.6) * 0.8
          : Math.sin(wx * 0.08 + i * 1.7 + tm * 0.55) * 2.2 +
            Math.cos(wx * 0.19 - i * 0.9 - tm * 0.4) * 1.3;
      g.lineTo(x, Math.round(bandTop + wave));
    }
    g.lineTo(gw, gh);
    g.closePath();
    g.fill();

    // Subtle ripple flecks along each stratum crest
    if (i > 0 && bandTop > 12) {
      g.fillStyle = mixHex(strata[i - 1], "#ffffff", t.dark ? 0.03 : 0.08);
      for (let x = (i * 11) % 20; x < gw; x += 20) {
        const wx = x + scrollX;
        const wy = Math.round(bandTop + Math.sin(wx * 0.08 + i * 1.7 + tm * 0.55) * 2);
        g.fillRect(x, wy + 2, 5 + ((x + i) % 4), 1);
      }
    }
  }

  // Sparkling wave meniscus foam when surface is visible
  if (waterLineY >= 4 && waterLineY < gh) {
    g.fillStyle = mixHex(t.foam, strata[0], 0.35);
    for (let x = 0; x < gw; x += 2) {
      const wx = x + scrollX;
      const wy = Math.round(waterLineY + Math.sin(wx * 0.18 + tm * 2.2) * 1.4);
      g.fillRect(x, wy, 2, 2);
    }
    g.fillStyle = t.foam;
    for (let x = 0; x < gw; x += 9) {
      const wx = x + scrollX;
      const wy = Math.round(waterLineY + Math.sin(wx * 0.18 + tm * 2.2) * 1.4);
      if (Math.sin(wx * 0.18 + tm * 2.2) < -0.2) {
        g.fillRect(x, wy - 1, 4, 1);
      }
    }
  }

  ctx.save();
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(oceanBuf, 0, 0, vw, vh);
  ctx.restore();
}

function drawSunbeamsAndMotes(
  ctx: CanvasRenderingContext2D,
  t: ReefTheme,
  levelIdx: number,
  px: number,
  camY: number,
  vw: number,
  vh: number,
  tm: number
): void {
  const surfaceScreenY = SURFACE_Y - camY;
  // Sunlit diagonal pixel god-rays on sunlit & blue hollow levels
  if (!t.dark) {
    ctx.save();
    const rayAlpha = t.kind === 2 ? 0.035 : levelIdx === 4 ? 0.085 : 0.06;
    ctx.fillStyle = levelIdx === 4 ? `rgba(255, 248, 200, ${rayAlpha})` : `rgba(205, 252, 255, ${rayAlpha})`;
    const rayStartY = Math.max(0, surfaceScreenY);
    for (let r = 0; r < 5; r++) {
      const base = (((r * 290 - px * 0.08 + Math.sin(tm * 0.6 + r) * 35) % (vw + 320)) + (vw + 320)) % (vw + 320) - 160;
      const topW = 28 + (r % 3) * 14;
      const botW = topW * 2.6;
      const slant = 95 + r * 10;
      ctx.beginPath();
      ctx.moveTo(base, rayStartY);
      ctx.lineTo(base + topW, rayStartY);
      ctx.lineTo(base + slant + botW, vh);
      ctx.lineTo(base + slant, vh);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  // Gentle drifting plankton / bioluminescent motes
  ctx.save();
  const moteCount = t.dark ? 26 : 16;
  for (let m = 0; m < moteCount; m++) {
    const mx = pxStep((((m * 137 - px * 0.16 + Math.sin(tm * 0.8 + m) * 24) % vw) + vw) % vw, 3);
    const my = pxStep((((m * 83 + Math.cos(tm * 0.7 + m * 1.4) * 28 - camY * 0.8) % vh) + vh) % vh, 3);
    if (my < surfaceScreenY + 8) continue;
    const pulse = 0.25 + 0.3 * Math.sin(tm * 2.4 + m * 1.9);
    ctx.fillStyle = t.dark
      ? m % 3 === 0
        ? `rgba(120, 255, 235, ${pulse})`
        : `rgba(175, 130, 255, ${pulse})`
      : `rgba(230, 252, 255, ${pulse * 0.55})`;
    const sz = m % 4 === 0 ? 4 : 2;
    ctx.fillRect(mx, my, sz, sz);
  }
  ctx.restore();
}

// Sprite Cache for Corals, Sponges, Reef Mounds, Anemones, and Bubbles
const propCache = new Map<string, HTMLCanvasElement>();

function getCachedProp(key: string, builder: () => HTMLCanvasElement): HTMLCanvasElement {
  let spr = propCache.get(key);
  if (!spr) {
    spr = builder();
    propCache.set(key, spr);
  }
  return spr;
}

/**
 * Muted, low-saturation seafoam-ice pixel bubbles:
 * - ambient/particle bubbles (`subtle = true`): soft translucent white-ice tint, NO heavy black outline!
 * - pickup casings (`subtle = false`): clean soft pale-aqua ring so pickups stay readable.
 */
export function drawPixelBubbleSprite(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  subtle = true
): void {
  const pr = Math.max(2, Math.round(r));
  const key = `bub2|${pr}|${subtle ? 1 : 0}`;
  const spr = getCachedProp(key, () => {
    const dim = pr * 2 + 4;
    const mid = dim / 2;
    if (subtle) {
      const c = document.createElement("canvas");
      c.width = dim;
      c.height = dim;
      const g = c.getContext("2d");
      if (g) {
        g.imageSmoothingEnabled = false;
        // Soft translucent pale seafoam ring (no dark border, low color)
        g.strokeStyle = "rgba(225, 244, 248, 0.72)";
        g.lineWidth = 1;
        g.beginPath();
        g.arc(mid, mid, pr, 0, Math.PI * 2);
        g.stroke();

        g.fillStyle = "rgba(210, 235, 242, 0.24)";
        g.beginPath();
        g.arc(mid, mid, Math.max(1, pr - 0.6), 0, Math.PI * 2);
        g.fill();

        // Crisp 1px white glint
        g.fillStyle = "rgba(255, 255, 255, 0.85)";
        g.fillRect(Math.round(mid - pr * 0.45), Math.round(mid - pr * 0.45), 1, 1);
      }
      return c;
    }

    return createOutlinedPixelSprite(
      dim,
      dim,
      (g) => {
        g.fillStyle = "rgba(182, 224, 238, 0.48)";
        g.beginPath();
        g.arc(mid, mid, pr, 0, Math.PI * 2);
        g.fill();

        g.strokeStyle = "#d9f4fa";
        g.lineWidth = 1.2;
        g.beginPath();
        g.arc(mid, mid, pr - 0.5, 0, Math.PI * 2);
        g.stroke();

        g.fillStyle = "#ffffff";
        g.fillRect(Math.round(mid - pr * 0.45), Math.round(mid - pr * 0.45), 2, 2);
      },
      [95, 148, 176],
      70
    );
  });

  const texel = 2;
  const dw = spr.width * texel;
  const dh = spr.height * texel;
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  ctx.globalAlpha = subtle ? 0.36 : 0.78;
  ctx.drawImage(spr, Math.round(x - dw / 2), Math.round(y - dh / 2), dw, dh);
  ctx.restore();
}

// 1. Branching Staghorn Coral
function getStaghornSprite(col: string, hi: string, sh: string, variant: number): HTMLCanvasElement {
  return getCachedProp(`stag|${col}|${variant}`, () => {
    const w = 36;
    const h = 38;
    const cx = 18;
    const by = 35;
    return createOutlinedPixelSprite(w, h, (g) => {
      g.lineCap = "round";
      g.lineJoin = "round";
      const strokes: Array<[number, number, number, number, number]> =
        variant % 2 === 0
          ? [
              [cx, by, cx, by - 14, 4.2],
              [cx, by - 11, cx - 9, by - 25, 3.2],
              [cx - 5, by - 19, cx - 12, by - 20, 2.4],
              [cx - 8, by - 23, cx - 6, by - 31, 2.4],
              [cx, by - 14, cx + 1, by - 30, 3.0],
              [cx + 1, by - 22, cx - 3, by - 27, 2.2],
              [cx, by - 10, cx + 9, by - 24, 3.2],
              [cx + 6, by - 18, cx + 12, by - 20, 2.4],
              [cx + 8, by - 22, cx + 6, by - 30, 2.3],
            ]
          : [
              [cx, by, cx - 1, by - 12, 4.2],
              [cx - 1, by - 10, cx - 10, by - 22, 3.0],
              [cx - 6, by - 16, cx - 13, by - 16, 2.4],
              [cx - 9, by - 20, cx - 10, by - 29, 2.3],
              [cx - 1, by - 13, cx + 3, by - 29, 2.8],
              [cx + 2, by - 20, cx - 2, by - 26, 2.2],
              [cx, by - 9, cx + 10, by - 21, 3.0],
              [cx + 7, by - 16, cx + 12, by - 26, 2.4],
            ];
      g.strokeStyle = sh;
      for (const [x1, y1, x2, y2, lw] of strokes) {
        g.lineWidth = lw;
        g.beginPath();
        g.moveTo(x1, y1);
        g.lineTo(x2, y2);
        g.stroke();
      }
      g.strokeStyle = col;
      for (const [x1, y1, x2, y2, lw] of strokes) {
        g.lineWidth = Math.max(1.4, lw - 1.2);
        g.beginPath();
        g.moveTo(x1 - 0.4, y1 - 0.5);
        g.lineTo(x2 - 0.4, y2 - 0.5);
        g.stroke();
      }
      g.fillStyle = hi;
      for (const [, , x2, y2] of strokes) {
        g.fillRect(Math.round(x2 - 1), Math.round(y2 - 1), 2, 2);
      }
    });
  });
}

// 2. Brain Coral Dome
function getBrainCoralSprite(col: string, hi: string, sh: string): HTMLCanvasElement {
  return getCachedProp(`brain|${col}`, () => {
    const w = 38;
    const h = 28;
    const cx = 19;
    const by = 25;
    return createOutlinedPixelSprite(w, h, (g) => {
      g.save();
      g.beginPath();
      g.ellipse(cx, by - 4, 15, 16, 0, Math.PI, 0);
      g.quadraticCurveTo(cx + 16, by, cx, by);
      g.quadraticCurveTo(cx - 16, by, cx - 15, by - 4);
      g.closePath();
      g.fillStyle = col;
      g.fill();
      g.clip();

      g.fillStyle = hi;
      g.beginPath();
      g.ellipse(cx - 2, by - 14, 10, 6, 0, 0, Math.PI * 2);
      g.fill();

      g.fillStyle = sh;
      g.fillRect(0, by - 4, w, 6);

      g.strokeStyle = sh;
      g.lineWidth = 1.4;
      const paths: Array<Array<[number, number]>> = [
        [[7, 19], [10, 14], [14, 15], [14, 11], [19, 10]],
        [[22, 10], [26, 12], [25, 16], [30, 15], [32, 19]],
        [[11, 21], [15, 19], [18, 22], [23, 19], [27, 22]],
        [[17, 13], [20, 16], [16, 18]],
      ];
      for (const pts of paths) {
        g.beginPath();
        pts.forEach(([px, py], idx) => (idx === 0 ? g.moveTo(px, py) : g.lineTo(px, py)));
        g.stroke();
      }
      g.restore();
    });
  });
}

// 3. Scalloped Sea Fan
function getSeaFanSprite(col: string, hi: string, sh: string): HTMLCanvasElement {
  return getCachedProp(`fan|${col}`, () => {
    const w = 36;
    const h = 36;
    const cx = 18;
    const by = 33;
    return createOutlinedPixelSprite(w, h, (g) => {
      g.fillStyle = sh;
      g.fillRect(cx - 2, by - 7, 4, 7);
      for (let i = -3; i <= 3; i++) {
        const ang = -Math.PI / 2 + i * 0.3;
        const tx = cx + Math.cos(ang) * 14;
        const ty = by - 8 + Math.sin(ang) * 18;
        g.lineWidth = 4.2;
        g.lineCap = "round";
        g.strokeStyle = col;
        g.beginPath();
        g.moveTo(cx, by - 5);
        g.lineTo(tx, ty);
        g.stroke();

        g.lineWidth = 1.1;
        g.strokeStyle = sh;
        g.beginPath();
        g.moveTo(cx + i * 0.5, by - 6);
        g.lineTo(tx, ty + 1);
        g.stroke();

        g.fillStyle = hi;
        g.fillRect(Math.round(tx - 1), Math.round(ty - 1), 2, 2);
      }
    });
  });
}

// 4. Clustered Hollow Tube Sponges
function getTubeSpongeSprite(col: string, hi: string, sh: string): HTMLCanvasElement {
  return getCachedProp(`tube|${col}`, () => {
    const w = 36;
    const h = 38;
    const by = 35;
    const tubes = [
      { x: 10, th: 16, tw: 5 },
      { x: 26, th: 18, tw: 5 },
      { x: 15, th: 26, tw: 6 },
      { x: 22, th: 23, tw: 6 },
      { x: 18, th: 14, tw: 5.5 },
    ];
    return createOutlinedPixelSprite(w, h, (g) => {
      for (const tb of tubes) {
        const ty = by - tb.th;
        g.fillStyle = col;
        g.fillRect(tb.x - tb.tw / 2, ty, tb.tw, tb.th);
        g.fillStyle = sh;
        g.fillRect(tb.x + tb.tw * 0.15, ty + 1, tb.tw * 0.35, tb.th - 1);
        g.fillStyle = hi;
        g.fillRect(tb.x - tb.tw * 0.45, ty, 1.5, tb.th - 2);
        g.fillStyle = hi;
        g.beginPath();
        g.ellipse(tb.x, ty, tb.tw * 0.52, 2.2, 0, 0, Math.PI * 2);
        g.fill();
        g.fillStyle = "#160d1f";
        g.beginPath();
        g.ellipse(tb.x, ty, tb.tw * 0.32, 1.2, 0, 0, Math.PI * 2);
        g.fill();
      }
    });
  });
}

// 5. Coral-Encrusted Reef Rock Mound
function getReefMoundSprite(variant: number): HTMLCanvasElement {
  return getCachedProp(`mound|${variant}`, () => {
    const w = 64;
    const h = 40;
    const by = 37;
    return createOutlinedPixelSprite(w, h, (g) => {
      g.fillStyle = "#4d454d";
      g.beginPath();
      g.moveTo(4, by);
      g.quadraticCurveTo(10, by - 16, 22, by - 19);
      g.quadraticCurveTo(34, by - 25, 44, by - 16);
      g.quadraticCurveTo(56, by - 14, 60, by);
      g.closePath();
      g.fill();

      g.fillStyle = "#7a6f75";
      g.fillRect(18, by - 18, 18, 4);
      g.fillRect(10, by - 12, 12, 3);
      g.fillStyle = "#2b242c";
      g.fillRect(8, by - 5, 48, 5);

      if (variant % 2 === 0) {
        g.strokeStyle = "#b845e6";
        g.lineWidth = 2;
        g.beginPath();
        g.moveTo(16, by - 16);
        g.lineTo(12, by - 28);
        g.moveTo(15, by - 22);
        g.lineTo(20, by - 27);
        g.stroke();

        g.strokeStyle = "#f5c22c";
        g.beginPath();
        g.moveTo(38, by - 18);
        g.lineTo(35, by - 29);
        g.moveTo(38, by - 22);
        g.lineTo(44, by - 28);
        g.stroke();

        g.fillStyle = "#ff992b";
        g.beginPath();
        g.arc(14, by - 7, 5, Math.PI, 0);
        g.fill();
        g.fillStyle = "#9646d9";
        g.beginPath();
        g.arc(27, by - 6, 6, Math.PI, 0);
        g.fill();
        g.fillStyle = "#3ad46d";
        g.beginPath();
        g.arc(44, by - 7, 5, Math.PI, 0);
        g.fill();
      } else {
        g.strokeStyle = "#ff5c42";
        g.lineWidth = 2;
        g.beginPath();
        g.moveTo(18, by - 17);
        g.lineTo(14, by - 28);
        g.moveTo(17, by - 22);
        g.lineTo(23, by - 26);
        g.stroke();

        g.strokeStyle = "#2ec46b";
        g.beginPath();
        g.moveTo(46, by - 15);
        g.lineTo(50, by - 26);
        g.moveTo(47, by - 20);
        g.lineTo(42, by - 25);
        g.stroke();

        g.fillStyle = "#f04c8c";
        g.beginPath();
        g.arc(50, by - 6, 5, Math.PI, 0);
        g.fill();
        g.fillStyle = "#f5c22c";
        g.beginPath();
        g.arc(32, by - 14, 5, Math.PI, 0);
        g.fill();
      }
    });
  });
}

// 6. Sea Anemone
function getAnemoneSprite(trunkCol: string, tentCol: string, frame: number): HTMLCanvasElement {
  return getCachedProp(`anem|${trunkCol}|${tentCol}|${frame}`, () => {
    const w = 28;
    const h = 28;
    const cx = 14;
    const by = 25;
    const sway = Math.sin((frame / 6) * Math.PI * 2) * 2.2;
    return createOutlinedPixelSprite(w, h, (g) => {
      g.fillStyle = trunkCol;
      g.beginPath();
      g.moveTo(cx - 7, by);
      g.lineTo(cx - 5, by - 10);
      g.lineTo(cx + 5, by - 10);
      g.lineTo(cx + 7, by);
      g.closePath();
      g.fill();

      g.fillStyle = mixHex(trunkCol, "#ffffff", 0.3);
      g.fillRect(cx - 5, by - 6, 10, 2);

      g.strokeStyle = tentCol;
      g.lineWidth = 1.8;
      g.lineCap = "round";
      for (let i = -4; i <= 4; i++) {
        const tx = cx + i * 2.2 + sway;
        const ty = by - 17 - (i % 2 === 0 ? 3 : 0);
        g.beginPath();
        g.moveTo(cx + i * 1.1, by - 9);
        g.lineTo(tx, ty);
        g.stroke();
      }
    });
  });
}

// 7. Glowing Crystal Cluster (for Blue Hollow / Midnight Trench)
function getCrystalSprite(col: string, hi: string): HTMLCanvasElement {
  return getCachedProp(`crys|${col}`, () => {
    const w = 34;
    const h = 36;
    const cx = 17;
    const by = 33;
    return createOutlinedPixelSprite(w, h, (g) => {
      const shards: Array<[number, number, number]> = [
        [-8, -14, -4],
        [7, -16, 4],
        [0, -24, 0],
      ];
      for (const [dx, topY, lean] of shards) {
        g.fillStyle = col;
        g.beginPath();
        g.moveTo(cx + dx - 4, by);
        g.lineTo(cx + dx + lean - 2, by + topY);
        g.lineTo(cx + dx + lean + 2, by + topY - 3);
        g.lineTo(cx + dx + 4, by);
        g.closePath();
        g.fill();

        g.fillStyle = hi;
        g.beginPath();
        g.moveTo(cx + dx - 3, by - 1);
        g.lineTo(cx + dx + lean - 1, by + topY);
        g.lineTo(cx + dx + lean, by + topY - 2);
        g.lineTo(cx + dx, by - 1);
        g.closePath();
        g.fill();
      }
    });
  });
}

// Slender organic swaying seagrass tuft (rooted cleanly in sand)
function drawSeagrassTuft(
  ctx: CanvasRenderingContext2D,
  baseX: number,
  baseY: number,
  h: number,
  darkCol: string,
  lightCol: string,
  tm: number,
  seed: number
): void {
  const bx = pxStep(baseX, 3);
  const by = pxStep(baseY, 3);
  ctx.save();
  // Sand root shadow
  ctx.fillStyle = "rgba(8, 22, 34, 0.25)";
  ctx.fillRect(bx - 12, by - 3, 24, 6);

  const blades = 3;
  for (let b = 0; b < blades; b++) {
    const bh = h * (0.72 + (b === 1 ? 0.28 : 0.1));
    const offset = (b - 1) * 7;
    const segs = 6;
    const segH = bh / segs;
    for (let s = 0; s < segs; s++) {
      const frac = (s + 1) / segs;
      const sway = Math.sin(tm * 2.1 + seed + b * 0.9 + s * 0.6) * (7 * frac);
      const sx = pxStep(bx + offset + sway, 3);
      const sy = pxStep(by - s * segH, 3);
      const bw = Math.max(3, Math.round(7 - frac * 4));
      ctx.fillStyle = "#08121f";
      ctx.fillRect(sx - 1, sy - Math.ceil(segH) - 1, bw + 2, Math.ceil(segH) + 2);
      ctx.fillStyle = s % 2 === 0 ? darkCol : lightCol;
      ctx.fillRect(sx, sy - Math.ceil(segH), bw, Math.ceil(segH) + 1);
    }
  }
  ctx.restore();
}

function drawLevelLandmarks(
  ctx: CanvasRenderingContext2D,
  t: ReefTheme,
  levelIdx: number,
  px: number,
  floorY: number,
  vw: number,
  tm: number
): void {
  const wy = pxStep(floorY + 2, 3);
  if (t.kind === 1 && (levelIdx === 2 || levelIdx === 3)) {
    // Wreck Bay I & II: sunken hull, portholes, mast, plus anchor & crates on stage 4 (idx 3)
    const wx = pxStep(vw * 0.56 - px * 0.14, 3);
    ctx.save();
    ctx.fillStyle = "#091d28";
    ctx.fillRect(wx - 210, wy - 64, 410, 68);
    ctx.fillStyle = "#164454";
    ctx.fillRect(wx - 202, wy - 58, 394, 56);
    for (let p = -3; p <= 3; p++) {
      ctx.fillStyle = "#2b6f82";
      ctx.fillRect(wx + p * 50, wy - 36, 16, 16);
      ctx.fillStyle = "#081721";
      ctx.fillRect(wx + p * 50 + 3, wy - 33, 10, 10);
    }
    ctx.fillStyle = "#0c2530";
    ctx.fillRect(wx - 22, wy - 196, 12, 140);
    ctx.fillRect(wx - 68, wy - 130, 104, 8);

    if (levelIdx === 3) {
      // Sunken iron anchor + wooden crates
      const ax = pxStep(wx - 265, 3);
      ctx.fillStyle = "#091521";
      ctx.fillRect(ax - 4, wy - 56, 8, 52);
      ctx.fillRect(ax - 16, wy - 16, 32, 8);
      ctx.fillRect(ax - 18, wy - 44, 36, 6);
      ctx.fillStyle = "#2d4c5e";
      ctx.fillRect(ax - 2, wy - 54, 4, 48);

      // Cargo crate
      ctx.fillStyle = "#0b1a24";
      ctx.fillRect(wx + 225, wy - 34, 34, 34);
      ctx.fillStyle = "#5c422c";
      ctx.fillRect(wx + 228, wy - 31, 28, 28);
      ctx.fillStyle = "#7a593d";
      ctx.fillRect(wx + 230, wy - 29, 24, 6);
    }
    ctx.restore();
  } else if (t.kind === 2) {
    // Blue Hollow I, II & Rustfang's Lair: basalt stalagmites & cavern arches
    ctx.save();
    const col = levelIdx === 7 ? "#2e1a30" : "#0b2859";
    const hi = levelIdx === 7 ? "#4d2745" : "#164385";
    for (let i = 0; i < 4; i++) {
      const px0 = pxStep((((i * 380 + 120 - px * 0.14) % (vw + 300)) + (vw + 300)) % (vw + 300) - 150, 3);
      const ph = 120 + (i % 3) * 45;
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.moveTo(px0 - 38, wy + 12);
      ctx.lineTo(px0 - 16, wy - ph);
      ctx.lineTo(px0 + 16, wy - ph + 14);
      ctx.lineTo(px0 + 42, wy + 12);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = hi;
      ctx.fillRect(px0 - 10, wy - ph + 10, 8, ph - 12);
    }
    ctx.restore();
  } else if (t.kind === 3 && (levelIdx === 9 || levelIdx === 10)) {
    // Midnight Trench II: hydrothermal vents; Gorgemaw's Abyss: giant skeletal rib arches
    ctx.save();
    for (let i = 0; i < 4; i++) {
      const vx = pxStep((((i * 340 + 140 - px * 0.16) % (vw + 280)) + (vw + 280)) % (vw + 280) - 140, 3);
      if (levelIdx === 9) {
        // Hydrothermal chimney + rising glowing amber/cyan puff
        ctx.fillStyle = "#161d2e";
        ctx.beginPath();
        ctx.moveTo(vx - 26, wy + 10);
        ctx.lineTo(vx - 12, wy - 64);
        ctx.lineTo(vx + 12, wy - 64);
        ctx.lineTo(vx + 26, wy + 10);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = "#ff8533";
        ctx.fillRect(vx - 7, wy - 64, 14, 4);
        const puffY = wy - 76 - ((tm * 32 + i * 40) % 90);
        ctx.fillStyle = "rgba(255, 175, 90, 0.25)";
        ctx.fillRect(vx - 8, Math.round(puffY), 16, 12);
      } else {
        // Leviathan rib arch
        ctx.strokeStyle = "#3b345c";
        ctx.lineWidth = 10;
        ctx.beginPath();
        ctx.moveTo(vx - 12, wy + 8);
        ctx.quadraticCurveTo(vx + 28, wy - 120, vx - 28, wy - 155);
        ctx.stroke();
      }
    }
    ctx.restore();
  }
}

function drawImprovedSeabed(
  ctx: CanvasRenderingContext2D,
  t: ReefTheme,
  levelIdx: number,
  px: number,
  floorY: number,
  vw: number,
  vh: number,
  tm: number
): void {
  const pal = getLevelPaletteTint(t, levelIdx);

  ctx.save();
  // Layer 1: Smooth undulating deep sand dune (crisp pixel path, no blocky vertical rectangles)
  ctx.fillStyle = pal.sandDeep;
  ctx.beginPath();
  ctx.moveTo(0, vh + 20);
  for (let x = -12; x <= vw + 24; x += 12) {
    const sy = pxStep(floorY - 9 + 6 * ridgeWave(x + px * 0.12), 3);
    ctx.lineTo(x, sy);
  }
  ctx.lineTo(vw + 24, vh + 20);
  ctx.closePath();
  ctx.fill();

  // Layer 2: Mid sand dune bank
  ctx.fillStyle = pal.sandMid;
  ctx.beginPath();
  ctx.moveTo(0, vh + 20);
  for (let x = -12; x <= vw + 24; x += 9) {
    const sy = pxStep(floorY - 3 + 6 * Math.cos((x + px * 0.2) * 0.015 + 1.1), 3);
    ctx.lineTo(x, sy);
  }
  ctx.lineTo(vw + 24, vh + 20);
  ctx.closePath();
  ctx.fill();

  // Layer 3: Sunlit foreground sand crest + soft shaded trough
  ctx.fillStyle = pal.sandTop;
  ctx.beginPath();
  ctx.moveTo(0, vh + 20);
  for (let x = -9; x <= vw + 24; x += 6) {
    const sy = pxStep(floorY + 3 + 5 * ridgeWave((x + px * 0.34) * 1.4), 3);
    ctx.lineTo(x, sy);
  }
  ctx.lineTo(vw + 24, vh + 20);
  ctx.closePath();
  ctx.fill();

  // Soft curved sand ripple grooves (clean, natural depth without stripes)
  ctx.fillStyle = mixHex(pal.sandMid, t.sandBot, 0.32);
  for (let r = 0; r < 9; r++) {
    const rx = pxStep((((r * 195 + 40 - px * 0.34) % (vw + 180)) + (vw + 180)) % (vw + 180) - 90, 3);
    const ry = pxStep(floorY + 12 + (r % 3) * 8, 3);
    const rw = 36 + (r % 3) * 14;
    ctx.fillRect(rx, ry, rw, 3);
    ctx.fillRect(rx + 6, ry + 3, rw - 12, 2);
  }

  // Scattered buried pebbles & small reef stones
  for (let p = 0; p < 12; p++) {
    const sx = pxStep((((p * 142 + 25 - px * 0.34) % (vw + 140)) + (vw + 140)) % (vw + 140) - 70, 3);
    const sy = pxStep(floorY + 8 + (p % 4) * 7, 3);
    const pw = 6 + (p % 3) * 3;
    ctx.fillStyle = mixHex(pal.sandDeep, "#1c2838", 0.42);
    ctx.fillRect(sx, sy, pw, 4);
    ctx.fillStyle = mixHex(pal.sandTop, "#ffffff", 0.22);
    ctx.fillRect(sx + 1, sy, Math.max(2, pw - 3), 2);
  }

  // Crisp small starfish & seashell accents
  for (let s = 0; s < 5; s++) {
    const sx = pxStep((((s * 260 + 55 - px * 0.34) % (vw + 140)) + (vw + 140)) % (vw + 140) - 70, 3);
    const sy = pxStep(floorY + 13 + (s % 2) * 8, 3);
    ctx.fillStyle = "#090d16";
    ctx.fillRect(sx - 1, sy - 1, 8, 8);
    ctx.fillStyle = s % 2 === 0 ? (t.dark ? "#9266d9" : "#ff8552") : "#f2e0b6";
    ctx.fillRect(sx, sy, 6, 6);
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(sx + 1, sy + 1, 2, 2);
  }

  // Soft animated caustics on sunlit sand
  if (!t.dark) {
    ctx.fillStyle = levelIdx === 4 ? "rgba(255, 252, 220, 0.38)" : "rgba(255, 255, 240, 0.28)";
    for (let c = 0; c < 7; c++) {
      const cx = pxStep(
        (((c * 195 + Math.sin(tm * 1.6 + c) * 30 - px * 0.38) % (vw + 160)) + (vw + 160)) % (vw + 160) - 80,
        3
      );
      const cy = pxStep(floorY + 9 + (c % 3) * 7, 3);
      const len = 42 + (c % 3) * 14;
      ctx.fillRect(cx - len * 0.4, cy, len * 0.45, 3);
      ctx.fillRect(cx, cy - 3, len * 0.4, 2);
    }
  }
  ctx.restore();
}

export function drawReefBackground(
  ctx: CanvasRenderingContext2D,
  thIdx: number,
  levelIdx: number,
  px: number,
  camY: number,
  vw: number,
  vh: number,
  tm: number,
  floorY: number,
  bubbles: Array<{ x: number; y: number; r: number }>
): void {
  const t = THEMES[thIdx] ?? THEMES[0];
  if (drawVecBackground(ctx, t.kind, levelIdx, px, camY, vw, vh, tm, floorY, SURFACE_Y, bubbles)) return;
  const worldFloorY = floorY - camY;

  // 1. 16-bit Pixel Sky (revealed only as camera pans up) & Wavy Ocean Depth Strata
  drawWavyOceanStrata(ctx, t, levelIdx, px, camY, vw, vh, tm);

  // 2. Dynamic Sunbeams & Drifting Water Motes
  drawSunbeamsAndMotes(ctx, t, levelIdx, px, camY, vw, vh, tm);

  // 3. Parallax Stepped Atoll Ridges (shifted cleanly by camY)
  ctx.save();
  ctx.fillStyle = t.farRidge;
  const farOff = -px * 0.08;
  for (let x = -16; x <= vw + 24; x += 12) {
    const rx = pxStep(x, 6);
    const rh = pxStep(140 + 54 * ridgeWave(rx - farOff + 300 + levelIdx * 70), 6);
    const topY = Math.max(SURFACE_Y - camY + 12, worldFloorY + 42 - rh);
    if (topY < vh) ctx.fillRect(rx, topY, 12, vh - topY + 20);
  }

  ctx.fillStyle = t.midRidge;
  const midOff = -px * 0.14;
  for (let x = -12; x <= vw + 24; x += 9) {
    const rx = pxStep(x, 3);
    const rh = pxStep(90 + 40 * ridgeWave(rx - midOff + 940 + levelIdx * 110), 3);
    const topY = Math.max(SURFACE_Y - camY + 18, worldFloorY + 42 - rh);
    if (topY < vh) ctx.fillRect(rx, topY, 9, vh - topY + 20);
  }
  ctx.restore();

  // 4. Per-Level Landmarks (Wreck hull/anchor, Hollow pillars, Trench vents/ribs)
  drawLevelLandmarks(ctx, t, levelIdx, px, worldFloorY, vw, tm);

  // 5. Pixel-Art Corals, Tube Sponges, Brain Corals, Sea Fans, Crystals & Anemones
  const wrapW = vw + 320;
  const propCount = t.dark ? 7 : 10;
  const spriteScale = 2.4;

  ctx.save();
  ctx.imageSmoothingEnabled = false;
  for (let i = 0; i < propCount; i++) {
    const worldX = i * 190 - px * 0.22;
    const cx = pxStep((((worldX % wrapW) + wrapW) % wrapW) - 160, 3);
    const cy = pxStep(worldFloorY + 4, 3);

    // Use crystal clusters intermittently in Midnight Trench & Blue Hollow for luminous depth
    const useCrystal =
      (t.dark && (i + levelIdx) % 3 === 2) ||
      (!t.dark && t.kind === 2 && (i + levelIdx) % 4 === 0);

    const coralFile = CORAL_SPRITE_FILES[(i * 5 + levelIdx * 3) % CORAL_SPRITE_FILES.length];
    const customCoral = useCrystal ? null : getCleanSprite(coralFile);

    if (customCoral) {
      const targetH = t.dark ? 58 + (i % 3) * 10 : 66 + (i % 4) * 11;
      const dw = Math.round(targetH * (customCoral.w / Math.max(1, customCoral.h)));
      const dh = Math.round(targetH);
      const flip = (i + levelIdx) % 2 === 0 ? 1 : -1;
      // Subtle root contact shadow so coral rests firmly in sand
      ctx.fillStyle = "rgba(8, 20, 32, 0.28)";
      ctx.fillRect(Math.round(cx - dw * 0.36), Math.round(cy - 3), Math.round(dw * 0.72), 6);

      ctx.save();
      ctx.globalAlpha = t.dark ? 0.65 : 0.96;
      ctx.translate(cx, cy);
      ctx.scale(flip, 1);
      ctx.drawImage(customCoral.canvas, Math.round(-dw / 2), -dh, dw, dh);
      ctx.restore();
      continue;
    }

    let spr: HTMLCanvasElement;
    if (t.dark) {
      const darkPick = (i + levelIdx) % 3;
      if (darkPick === 0) {
        spr = getTubeSpongeSprite("#7e38c2", "#b985f2", "#3a1663");
      } else if (darkPick === 1) {
        spr = getSeaFanSprite("#9d44bf", "#d88aff", "#451859");
      } else {
        spr = getCrystalSprite("#2aa8b8", "#88f7ff");
      }
    } else if (useCrystal) {
      spr = getCrystalSprite(levelIdx === 7 ? "#d94e67" : "#2db5e3", levelIdx === 7 ? "#ff9eab" : "#96f2ff");
    } else {
      const kind = (i + levelIdx) % 6;
      if (kind === 0) {
        spr = getReefMoundSprite(i + levelIdx);
      } else if (kind === 1) {
        const stagCols: Array<[string, string, string]> = [
          ["#e63939", "#ff8266", "#8c161c"],
          ["#ff4f93", "#ffa8cc", "#94184d"],
          ["#ff7b29", "#ffc273", "#9c380e"],
        ];
        const [c, hi, sh] = stagCols[(i + levelIdx) % stagCols.length];
        spr = getStaghornSprite(c, hi, sh, i);
      } else if (kind === 2) {
        const tubeCols: Array<[string, string, string]> = [
          ["#2bc46c", "#7df59e", "#126938"],
          ["#ebaa26", "#ffe37a", "#8f5c0d"],
          ["#9b4ee8", "#d49eff", "#4c1c85"],
          ["#ff6b26", "#ffb370", "#9e310c"],
        ];
        const [c, hi, sh] = tubeCols[(i + levelIdx) % tubeCols.length];
        spr = getTubeSpongeSprite(c, hi, sh);
      } else if (kind === 3) {
        const brainCols: Array<[string, string, string]> = [
          ["#f58229", "#ffc178", "#943b10"],
          ["#eb5496", "#ffa6cf", "#8c1d52"],
        ];
        const [c, hi, sh] = brainCols[i % brainCols.length];
        spr = getBrainCoralSprite(c, hi, sh);
      } else if (kind === 4) {
        spr = getSeaFanSprite("#9c49e3", "#d49eff", "#4f1e82");
      } else {
        const animFrame = Math.floor(((tm * 3 + i) % 6 + 6) % 6);
        spr =
          i % 2 === 0
            ? getAnemoneSprite("#ff4f93", "#ffa6cf", animFrame)
            : getAnemoneSprite("#ff7b29", "#4de378", animFrame);
      }
    }

    const dw = spr.width * spriteScale;
    const dh = spr.height * spriteScale;
    // Rooted sand contact shadow so props rest naturally in the sand
    ctx.fillStyle = "rgba(8, 20, 32, 0.28)";
    ctx.fillRect(Math.round(cx - dw * 0.36), Math.round(cy - 3), Math.round(dw * 0.72), 6);
    ctx.drawImage(spr, Math.round(cx - dw / 2), Math.round(cy - dh), dw, dh);
  }
  ctx.restore();

  // 6. Swaying Organic Seagrass Tufts
  const grassCount = Math.ceil(vw / 150) + 2;
  for (let k = 0; k < grassCount; k++) {
    const gx = pxStep(k * 150 + 42 - ((px * 0.25) % 150), 3);
    const gh = 68 + ((k + levelIdx) % 4) * 18;
    drawSeagrassTuft(ctx, gx, worldFloorY + 4, gh, t.kelpDark, t.kelpLight, tm, k + levelIdx * 0.7);
  }

  // 7. Smooth Undulating Pixel Sand Seabed
  drawImprovedSeabed(ctx, t, levelIdx, px, worldFloorY, vw, vh, tm);

  // 8. Subtle Pale Seafoam-Ice Ambient Bubbles (kept strictly underwater below surface)
  const minBubY = Math.max(10, SURFACE_Y - camY + 6);
  for (let i = 0; i < bubbles.length; i++) {
    const b = bubbles[i];
    const span = Math.max(120, worldFloorY - minBubY + 20);
    const by = minBubY + ((((b.y - tm * 22 * b.r) % span) + span) % span);
    const bx = (b.x % vw) + Math.sin(tm * 1.4 + b.x) * 5;
    drawPixelBubbleSprite(ctx, bx, by, Math.min(4.2, b.r + 0.6), true);
  }
}
