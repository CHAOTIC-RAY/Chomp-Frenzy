import { campaignBossTextures } from '../bossArt';
import Phaser from 'phaser';
import { getGameDpr } from '../main';

export class BootScene extends Phaser.Scene {
  constructor() {
    super('BootScene');
  }

  public preload(): void {
    const { width, height } = this.scale;
    const dpr = getGameDpr();
    const bg = this.add.rectangle(width / 2, height / 2, width, height, 0x0b6b8f);
    const barW = 280 * dpr;
    const barH = 22 * dpr;
    const barBg = this.add
      .rectangle(width / 2, height / 2 + 24 * dpr, barW, barH, 0x062f47)
      .setStrokeStyle(4 * dpr, 0x041e30);
    const barFill = this.add
      .rectangle(width / 2 - 134 * dpr, height / 2 + 24 * dpr, 4 * dpr, 14 * dpr, 0xffd84d)
      .setOrigin(0, 0.5);
    const title = this.add
      .text(width / 2, height / 2 - 22 * dpr, 'CHOMP!', {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '44px',
        color: '#FFE047',
        stroke: '#0B2340',
        strokeThickness: 8,
      })
      .setOrigin(0.5)
      .setResolution(dpr)
      .setScale(dpr);

    this.load.on('progress', (val: number) => {
      barFill.width = Math.max(4 * dpr, 268 * dpr * val);
    });
    this.load.once('complete', () => {
      bg.destroy();
      barBg.destroy();
      barFill.destroy();
      title.destroy();
    });

    // Core backgrounds (extra biome map backgrounds preload in the background once ReefScene boots)
    for (const key of campaignBossTextures) {
      this.load.image(key, 'assets/bosses/' + key + '.webp');
    }
    this.load.spritesheet('living-reef', 'assets/backgrounds/living-reef.webp', { frameWidth: 192, frameHeight: 192 });
    this.load.image('shipwreck_prop', 'assets/sprites/shipwreck_prop.png');
    this.load.image('reef_far', 'assets/backgrounds/reef_far.png');
    this.load.image('reef_mid', 'assets/backgrounds/reef-shelf.webp');
    this.load.image('reef_map', 'assets/backgrounds/lagoon-chart.webp');

    // Static sprites (original + 5 new fish varieties + mermaid + 2 bosses + pearl)
    this.load.image('pip-portrait', 'assets/sprites/pip-portrait.webp');
    for (const name of ['marlo', 'pinch', 'nova', 'dot']) {
      this.load.spritesheet('ally-' + name, 'assets/swim/ally-' + name + '.webp', { frameWidth: 256, frameHeight: 208 });
    }
    for (const habitat of ['coral', 'grass', 'sponge', 'sandstone']) {
      this.load.image('bed-' + habitat, 'assets/backgrounds/bed-' + habitat + '.webp');
    }
    this.load.image('player_fish', 'assets/sprites/player_fish.png');
    this.load.image('minnow', 'assets/sprites/minnow.png');
    this.load.image('seahorse', 'assets/sprites/seahorse.png');
    this.load.image('clownfish', 'assets/sprites/clownfish.png');
    this.load.image('powder_tang', 'assets/sprites/powder_tang.png');
    this.load.image('butterflyfish', 'assets/sprites/butterflyfish.png');
    this.load.image('lanternfish', 'assets/sprites/lanternfish.png');
    this.load.image('angelfish', 'assets/sprites/angelfish.png');
    this.load.image('pufferfish', 'assets/sprites/pufferfish.png');
    this.load.image('lionfish', 'assets/sprites/lionfish.png');
    this.load.image('electric_ray', 'assets/sprites/electric_ray.png');
    this.load.image('octopus', 'assets/sprites/octopus.png');
    this.load.image('barracuda', 'assets/sprites/barracuda.png');
    this.load.image('swordfish', 'assets/sprites/swordfish.png');
    this.load.image('shark', 'assets/sprites/shark.png');
    this.load.image('fish_chromis', 'assets/sprites/fish_chromis.png');
    this.load.image('mermaid_majestic', 'assets/sprites/mermaid_majestic.png');
    for (const age of ['young', 'adult']) {
      const key = age + '-swooper';
      this.load.spritesheet(key, 'assets/swim/' + key + '.webp', { frameWidth: 384, frameHeight: 384 });
    }
    this.load.image('pearl_gem', 'assets/sprites/pearl_gem.png');
    this.load.image('chomp_logo', 'assets/sprites/chomp_logo.png');

    // Spritesheets
    this.load.spritesheet('seabed_clam', 'assets/sprites/seabed_clam_4x1.png', {
      frameWidth: 512,
      frameHeight: 512,
    });
    this.load.spritesheet('pearl_chest', 'assets/sprites/pearl_chest_4x1.png', {
      frameWidth: 1024,
      frameHeight: 1024,
    });
    this.load.spritesheet('powerups', 'assets/sprites/powerups_4x1.png', {
      frameWidth: 256,
      frameHeight: 256,
    });
    this.load.spritesheet('hats', 'assets/sprites/hats_4x1.png', {
      frameWidth: 512,
      frameHeight: 512,
    });
    this.load.spritesheet('player_swim', 'assets/swim/pip-swim.webp', {
      frameWidth: 512,
      frameHeight: 512,
    });
    this.load.spritesheet('player_chomp', 'assets/sprites/player_chomp_8x4.png', {
      frameWidth: 512,
      frameHeight: 512,
    });
    // Audio
    this.load.audio('bgm_reef', 'assets/audio/bgm_reef.mp3');
    this.load.audio('sfx_chomp', 'assets/audio/sfx_chomp.wav');
    this.load.audio('sfx_chime', 'assets/audio/sfx_chime.wav');
    this.load.audio('sfx_dash', 'assets/audio/sfx_dash.wav');
    this.load.audio('sfx_powerup', 'assets/audio/sfx_powerup.wav');
    this.load.audio('sfx_grow', 'assets/audio/sfx_grow.wav');
    this.load.audio('sfx_hurt', 'assets/audio/sfx_hurt.wav');
    this.load.audio('sfx_boom', 'assets/audio/sfx_boom.wav');
    this.load.audio('sfx_click', 'assets/audio/sfx_click.wav');
  }

  public create(): void {
    this.createProceduralTextures();
    this.createAnimations();
    this.scene.start('ReefScene');
  }

  private createProceduralTextures(): void {
    // Glossy cartoon bubble
    if (!this.textures.exists('fx_bubble')) {
      const g = this.add.graphics();
      g.fillStyle(0xbcf7ff, 0.35);
      g.fillCircle(24, 24, 20);
      g.lineStyle(3, 0xffffff, 0.85);
      g.strokeCircle(24, 24, 20);
      g.fillStyle(0xffffff, 0.9);
      g.fillEllipse(17, 15, 10, 6);
      g.generateTexture('fx_bubble', 48, 48);
      g.destroy();
    }

    // Glowing electric-cyan Stun Orb for boss fights
    if (!this.textures.exists('fx_stun_orb')) {
      const canvasTex = this.textures.createCanvas('fx_stun_orb', 64, 64);
      if (canvasTex) {
        const ctx = canvasTex.context;
        ctx.clearRect(0, 0, 64, 64);
        const grad = ctx.createRadialGradient(32, 32, 4, 32, 32, 28);
        grad.addColorStop(0, '#FFFFFF');
        grad.addColorStop(0.45, '#59F8FF');
        grad.addColorStop(0.85, '#199BFF');
        grad.addColorStop(1, 'rgba(25, 155, 255, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(32, 32, 28, 0, Math.PI * 2);
        ctx.fill();

        // Crisp lightning bolt in center
        ctx.fillStyle = '#FFE65C';
        ctx.strokeStyle = '#0B2340';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(36, 13);
        ctx.lineTo(22, 34);
        ctx.lineTo(31, 34);
        ctx.lineTo(26, 51);
        ctx.lineTo(42, 29);
        ctx.lineTo(33, 29);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        canvasTex.refresh();
      }
    }

    // Bite crunch star spark
    if (!this.textures.exists('fx_spark')) {
      const g = this.add.graphics();
      g.fillStyle(0xfff176, 1);
      g.lineStyle(3, 0x0b2340, 1);
      const cx = 24;
      const cy = 24;
      const pts: Phaser.Math.Vector2[] = [];
      for (let i = 0; i < 10; i++) {
        const a = (i * Math.PI) / 5 - Math.PI / 2;
        const r = i % 2 === 0 ? 18 : 8;
        pts.push(new Phaser.Math.Vector2(cx + Math.cos(a) * r, cy + Math.sin(a) * r));
      }
      g.fillPoints(pts, true);
      g.strokePoints(pts, true);
      g.generateTexture('fx_spark', 48, 48);
      g.destroy();
    }

    // Whirlpool spiral vortex texture
    if (!this.textures.exists('fx_whirlpool')) {
      const canvasTex = this.textures.createCanvas('fx_whirlpool', 256, 256);
      if (canvasTex) {
        const ctx = canvasTex.context;
        ctx.clearRect(0, 0, 256, 256);
        const cx = 128;
        const cy = 128;
        const grad = ctx.createRadialGradient(cx, cy, 8, cx, cy, 120);
        grad.addColorStop(0, 'rgba(6, 52, 92, 0.72)');
        grad.addColorStop(0.45, 'rgba(34, 198, 232, 0.38)');
        grad.addColorStop(1, 'rgba(125, 245, 255, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(cx, cy, 120, 0, Math.PI * 2);
        ctx.fill();

        for (let arm = 0; arm < 4; arm++) {
          ctx.beginPath();
          const baseAngle = (arm * Math.PI) / 2;
          for (let t = 0; t <= 44; t++) {
            const frac = t / 44;
            const r = 10 + frac * 106;
            const a = baseAngle + frac * Math.PI * 2.15;
            const x = cx + Math.cos(a) * r;
            const y = cy + Math.sin(a) * r;
            if (t === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.strokeStyle =
            arm % 2 === 0 ? 'rgba(220, 252, 255, 0.85)' : 'rgba(84, 224, 255, 0.65)';
          ctx.lineWidth = 7;
          ctx.lineCap = 'round';
          ctx.stroke();
        }
        canvasTex.refresh();
      }
    }

    // Cartoon heart icon (full & empty)
    const drawHeart = (key: string, fillHex: string) => {
      if (this.textures.exists(key)) return;
      const canvasTex = this.textures.createCanvas(key, 48, 48);
      if (!canvasTex) return;
      const ctx = canvasTex.context;
      ctx.clearRect(0, 0, 48, 48);
      ctx.beginPath();
      ctx.moveTo(24, 41);
      ctx.bezierCurveTo(6, 30, 4, 14, 14, 9);
      ctx.bezierCurveTo(20, 6, 24, 12, 24, 14);
      ctx.bezierCurveTo(24, 12, 28, 6, 34, 9);
      ctx.bezierCurveTo(44, 14, 42, 30, 24, 41);
      ctx.closePath();
      ctx.fillStyle = fillHex;
      ctx.fill();
      ctx.lineWidth = 4;
      ctx.strokeStyle = '#0B2340';
      ctx.stroke();
      if (fillHex !== '#3A5872') {
        ctx.fillStyle = 'rgba(255,255,255,0.65)';
        ctx.beginPath();
        ctx.ellipse(15, 16, 4.5, 2.8, -0.5, 0, Math.PI * 2);
        ctx.fill();
      }
      canvasTex.refresh();
    };
    drawHeart('ui_heart', '#FF567D');
    drawHeart('ui_heart_empty', '#3A5872');

    // Cartoon star icons (gold & dim) for Level Map and Victory summary
    const drawStar = (key: string, fillHex: string, shine: boolean) => {
      if (this.textures.exists(key)) return;
      const canvasTex = this.textures.createCanvas(key, 48, 48);
      if (!canvasTex) return;
      const ctx = canvasTex.context;
      ctx.clearRect(0, 0, 48, 48);
      ctx.beginPath();
      for (let i = 0; i < 10; i++) {
        const a = (i * Math.PI) / 5 - Math.PI / 2;
        const r = i % 2 === 0 ? 19 : 9.5;
        const x = 24 + Math.cos(a) * r;
        const y = 25 + Math.sin(a) * r;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.fillStyle = fillHex;
      ctx.fill();
      ctx.lineWidth = 3.5;
      ctx.strokeStyle = '#0B2340';
      ctx.lineJoin = 'round';
      ctx.stroke();
      if (shine) {
        ctx.fillStyle = 'rgba(255,255,255,0.75)';
        ctx.beginPath();
        ctx.ellipse(21, 18, 4, 2.4, -0.4, 0, Math.PI * 2);
        ctx.fill();
      }
      canvasTex.refresh();
    };
    drawStar('ui_star_gold', '#FFE047', true);
    drawStar('ui_star_dim', '#2C4D6B', false);

    // Cute cartoon padlock icon for locked map nodes
    if (!this.textures.exists('ui_lock')) {
      const canvasTex = this.textures.createCanvas('ui_lock', 48, 48);
      if (canvasTex) {
        const ctx = canvasTex.context;
        ctx.clearRect(0, 0, 48, 48);
        ctx.strokeStyle = '#0B2340';
        ctx.lineWidth = 7;
        ctx.beginPath();
        ctx.arc(24, 19, 9, Math.PI, 0);
        ctx.stroke();
        ctx.strokeStyle = '#B8D4E8';
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.arc(24, 19, 9, Math.PI, 0);
        ctx.stroke();

        ctx.fillStyle = '#7AA1BE';
        ctx.strokeStyle = '#0B2340';
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.roundRect(12, 20, 24, 20, 6);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#0B2340';
        ctx.beginPath();
        ctx.arc(24, 29, 3.2, 0, Math.PI * 2);
        ctx.fill();
        canvasTex.refresh();
      }
    }

    // Luminous White Growth Pearl UI icon
    if (!this.textures.exists('ui_growth_pearl')) {
      const canvasTex = this.textures.createCanvas('ui_growth_pearl', 48, 48);
      if (canvasTex) {
        const ctx = canvasTex.context;
        ctx.clearRect(0, 0, 48, 48);
        const halo = ctx.createRadialGradient(24, 24, 8, 24, 24, 23);
        halo.addColorStop(0, 'rgba(255, 255, 255, 0.55)');
        halo.addColorStop(1, 'rgba(180, 244, 255, 0)');
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(24, 24, 23, 0, Math.PI * 2);
        ctx.fill();

        const grad = ctx.createRadialGradient(18, 17, 2, 24, 24, 16);
        grad.addColorStop(0, '#FFFFFF');
        grad.addColorStop(0.6, '#ECFAFF');
        grad.addColorStop(1, '#B3E3F5');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(24, 24, 15, 0, Math.PI * 2);
        ctx.fill();
        ctx.lineWidth = 3.5;
        ctx.strokeStyle = '#0B2340';
        ctx.stroke();

        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.ellipse(18, 17, 4.5, 2.8, -0.5, 0, Math.PI * 2);
        ctx.fill();
        canvasTex.refresh();
      }
    }

    // Pre-baked crisp Vector Toon '!' predator chase alert badge (avoids runtime Text creation stalls)
    if (!this.textures.exists('ui_alert_bang')) {
      const canvasTex = this.textures.createCanvas('ui_alert_bang', 48, 56);
      if (canvasTex) {
        const ctx = canvasTex.context;
        ctx.clearRect(0, 0, 48, 56);
        ctx.lineJoin = 'round';
        ctx.lineCap = 'round';
        // Exclamation bar
        ctx.beginPath();
        ctx.moveTo(18, 8);
        ctx.lineTo(30, 8);
        ctx.lineTo(27, 33);
        ctx.lineTo(21, 33);
        ctx.closePath();
        ctx.lineWidth = 7;
        ctx.strokeStyle = '#0B2340';
        ctx.stroke();
        ctx.fillStyle = '#FF5A72';
        ctx.fill();
        // Specular gleam
        ctx.fillStyle = 'rgba(255,255,255,0.45)';
        ctx.fillRect(20, 11, 4, 14);
        // Dot
        ctx.beginPath();
        ctx.arc(24, 45, 5.5, 0, Math.PI * 2);
        ctx.lineWidth = 7;
        ctx.strokeStyle = '#0B2340';
        ctx.stroke();
        ctx.fillStyle = '#FF5A72';
        ctx.fill();
        canvasTex.refresh();
      }
    }
  }

  private createAnimations(): void {
    if (!this.anims.exists('player-swim')) {
      this.anims.create({
        key: 'player-swim',
        frames: this.anims.generateFrameNumbers('player_swim', { start: 2, end: 15 }),
        frameRate: 12,
        repeat: -1,
      });
    }
    if (!this.anims.exists('player-chomp')) {
      this.anims.create({
        key: 'player-chomp',
        frames: this.anims.generateFrameNumbers('player_chomp', {
          frames: [5, 7, 9, 11, 13, 15],
        }),
        frameRate: 18,
        repeat: 0,
      });
    }
  }
}
