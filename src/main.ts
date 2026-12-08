import Phaser from 'phaser';
import { BootScene } from './scenes/BootScene';
import { ReefScene } from './scenes/ReefScene';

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

async function boot(): Promise<void> {
  try {
    if (document.fonts && document.fonts.ready) {
      await Promise.race([
        document.fonts.ready,
        new Promise((resolve) => setTimeout(resolve, 600)),
      ]);
    }
  } catch {
    // Proceed cleanly if fonts API is unavailable
  }

  const container = document.getElementById('game-container') ?? document.body;
  const width = Math.max(320, container.clientWidth || window.innerWidth || 1280);
  const height = Math.max(240, container.clientHeight || window.innerHeight || 720);
  const isMobile =
    /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent) ||
    Boolean(window.matchMedia?.('(pointer: coarse)')?.matches) ||
    width <= 900;

  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game-container',
    width,
    height,
    backgroundColor: '#0A6E94',
    scale: {
      mode: Phaser.Scale.RESIZE,
      autoCenter: Phaser.Scale.NO_CENTER,
    },
    render: {
      antialias: !isMobile,
      mipmapFilter: isMobile ? 'LINEAR' : 'LINEAR_MIPMAP_LINEAR',
      powerPreference: 'high-performance',
      roundPixels: isMobile,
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
}

boot();
