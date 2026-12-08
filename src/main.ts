import Phaser from 'phaser';
import { BootScene } from './scenes/BootScene';
import { ReefScene } from './scenes/ReefScene';
import { GraphicsQualityMode } from './types';
import { initWasmEngine } from './wasmEngine';

// Polyfill CanvasRenderingContext2D.prototype.roundRect for older mobile WebViews / Safari < 15.4 / Chrome < 99
if (typeof CanvasRenderingContext2D !== 'undefined' && !CanvasRenderingContext2D.prototype.roundRect) {
  CanvasRenderingContext2D.prototype.roundRect = function (
    x: number,
    y: number,
    w: number,
    h: number,
    radii?: number | DOMPointInit | (number | DOMPointInit)[]
  ) {
    let r = 0;
    if (typeof radii === 'number') {
      r = radii;
    } else if (Array.isArray(radii) && radii.length > 0) {
      const first = radii[0];
      r = typeof first === 'number' ? first : (first?.x ?? 0);
    } else if (radii && typeof radii === 'object' && 'x' in radii) {
      r = radii.x ?? 0;
    }
    const maxR = Math.min(Math.abs(w), Math.abs(h)) * 0.5;
    r = Math.max(0, Math.min(r, maxR));
    if (w < 0) {
      x += w;
      w = -w;
    }
    if (h < 0) {
      y += h;
      h = -h;
    }
    this.moveTo(x + r, y);
    this.arcTo(x + w, y, x + w, y + h, r);
    this.arcTo(x + w, y + h, x, y + h, r);
    this.arcTo(x, y + h, x, y, r);
    this.arcTo(x, y, x + w, y, r);
    this.closePath();
  };
}

let activeQualityMode: GraphicsQualityMode = 'auto';
let adaptiveLowPerf = false;

export function isMobileDevice(): boolean {
  if (typeof window === 'undefined') return false;
  return (
    window.matchMedia?.('(pointer: coarse)')?.matches ||
    (typeof navigator !== 'undefined' && navigator.maxTouchPoints > 0) ||
    window.innerWidth <= 900 ||
    window.innerHeight > window.innerWidth
  );
}

export function isLowEndDevice(): boolean {
  if (typeof navigator === 'undefined') return false;
  const cores = navigator.hardwareConcurrency ?? 4;
  const mem = (navigator as unknown as { deviceMemory?: number }).deviceMemory ?? 4;
  const mobile = isMobileDevice();
  return (mobile && (cores <= 4 || mem <= 3)) || cores <= 2 || mem <= 2;
}

export function setGraphicsQualityMode(mode: GraphicsQualityMode): void {
  if (activeQualityMode === mode) return;
  activeQualityMode = mode;
  if (mode !== 'auto') {
    adaptiveLowPerf = mode === 'fast';
  }
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('chomp:quality-changed'));
  }
}

export function setAdaptiveLowPerf(low: boolean): void {
  if (adaptiveLowPerf === low) return;
  adaptiveLowPerf = low;
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('chomp:quality-changed'));
  }
}

export function isFastPerformanceMode(): boolean {
  if (activeQualityMode === 'fast') return true;
  if (activeQualityMode === 'high') return false;
  return adaptiveLowPerf || isLowEndDevice();
}

export function getGameDpr(): number {
  if (typeof window === 'undefined') return 1;
  const rawDpr = Math.max(1, window.devicePixelRatio || 1);
  const mobile = isMobileDevice();

  if (activeQualityMode === 'fast') {
    return mobile ? 1 : Math.min(1.25, rawDpr);
  }
  if (activeQualityMode === 'high') {
    return Math.min(2, rawDpr);
  }
  // 'auto' mode: crisp yet light on mobile GPU fill rate
  if (mobile) {
    if (adaptiveLowPerf || isLowEndDevice()) return 1;
    return Math.min(1.25, rawDpr);
  }
  if (adaptiveLowPerf) return Math.min(1.25, rawDpr);
  return Math.min(2, rawDpr);
}

function enableTileSpriteHardwareRepeat(game: Phaser.Game): void {
  const renderer = game.renderer as unknown as {
    renderNodes?: { getNode?: (name: string) => any };
  };
  const nodes = renderer?.renderNodes;
  const submitter = nodes?.getNode?.('SubmitterTileSprite');
  const texturer = nodes?.getNode?.('TexturerTileSprite');
  if (!submitter || !texturer || texturer._hwRepeatPatched) return;
  texturer._hwRepeatPatched = true;
  const origRun = texturer.run;
  texturer.run = function (ctx: unknown, go: any, el: unknown) {
    origRun.call(this, ctx, go, el);
    const f = this.frame;
    const glTex = f?.source?.glTexture;
    const hwRepeat =
      !go.isCropped &&
      glTex?.wrapS === Phaser.Textures.WrapMode.REPEAT &&
      glTex?.wrapT === Phaser.Textures.WrapMode.REPEAT &&
      f.u0 === 0 &&
      f.v0 === 1 &&
      f.u1 === 1 &&
      f.v1 === 0;
    submitter._renderOptions.wrapFrame = !hwRepeat;
    if (hwRepeat) {
      const q = this.uvMatrix.quad;
      q[1] = 1 - q[1];
      q[3] = 1 - q[3];
      q[5] = 1 - q[5];
      q[7] = 1 - q[7];
    }
  };
}

async function waitForCustomFonts(): Promise<void> {
  try {
    if (document.fonts) {
      const loaders = [
        document.fonts.load('400 24px LilitaOne'),
        document.fonts.load('400 18px VarelaRound'),
        document.fonts.ready,
      ];
      await Promise.race([
        Promise.all(loaders),
        new Promise((resolve) => setTimeout(resolve, 2200)),
      ]);
      document.fonts.ready
        .then(() => {
          window.dispatchEvent(new CustomEvent('chomp:fonts-loaded'));
        })
        .catch(() => {});
    }
  } catch {
    // Proceed cleanly if fonts API is unavailable
  }
}

async function boot(): Promise<void> {
  await Promise.all([waitForCustomFonts(), initWasmEngine()]);

  const container = document.getElementById('game-container') ?? document.body;
  const mobile = isMobileDevice();
  const fastMode = isFastPerformanceMode();
  const dpr = getGameDpr();
  const cssW = Math.max(320, container.clientWidth || window.innerWidth || 1280);
  const cssH = Math.max(240, container.clientHeight || window.innerHeight || 720);

  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game-container',
    width: Math.round(cssW * dpr),
    height: Math.round(cssH * dpr),
    backgroundColor: '#0A6E94',
    scale: {
      mode: Phaser.Scale.NONE,
      autoCenter: Phaser.Scale.NO_CENTER,
    },
    render: {
      antialias: !mobile,
      mipmapFilter: mobile ? 'LINEAR' : 'LINEAR_MIPMAP_LINEAR',
      roundPixels: fastMode,
      batchSize: mobile ? 2048 : 4096,
      powerPreference: 'high-performance',
    },
    callbacks: {
      postBoot: (bootedGame) => {
        enableTileSpriteHardwareRepeat(bootedGame);
        const canvas = bootedGame.canvas;
        if (canvas) {
          canvas.addEventListener('webglcontextlost', (e) => {
            e.preventDefault();
          });
        }
      },
    },
    scene: [BootScene, ReefScene],
  });

  const syncSize = () => {
    const nextDpr = getGameDpr();
    const w = Math.max(320, container.clientWidth || window.innerWidth || 1280);
    const h = Math.max(240, container.clientHeight || window.innerHeight || 720);
    const targetW = Math.round(w * nextDpr);
    const targetH = Math.round(h * nextDpr);
    if (game.scale.width !== targetW || game.scale.height !== targetH) {
      game.scale.resize(targetW, targetH);
    }
  };

  window.addEventListener('resize', syncSize);
  window.addEventListener('chomp:quality-changed', syncSize);
  window.addEventListener('orientationchange', () => {
    setTimeout(syncSize, 120);
  });
  if (typeof ResizeObserver !== 'undefined') {
    const ro = new ResizeObserver(() => syncSize());
    ro.observe(container);
  }
}

boot();
