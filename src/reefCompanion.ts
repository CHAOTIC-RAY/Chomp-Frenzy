import Phaser from 'phaser';
import { SEABED_MARGIN, WATER_SURFACE_Y, WORLD_HEIGHT, WORLD_WIDTH } from './config';

type Ally = 'marlo' | 'pinch' | 'nova' | 'dot';
type Role = 'escort' | 'help';
const cast = {
  marlo: { name: 'Marlo', height: 47, help: 'Follow my current for a quicker dash.' },
  pinch: { name: 'Old Pinch', height: 39, help: 'Stay near my shell. I can block a hit.' },
  nova: { name: 'Nova', height: 50, help: "I'll scatter predators with my tusk." },
  dot: { name: 'Dot', height: 37, help: "My lights will draw pearls closer." },
};

// Companions enter after their introduction, take turns helping, and sit out solo story beats.
const missions: [Ally, Role, number[]][] = [
  ['marlo', 'escort', [8, 11, 13, 15]],
  ['marlo', 'help', [9, 10, 12, 14, 19, 20, 26, 31, 46, 55, 61, 66, 72, 82]],
  ['pinch', 'escort', [17, 27, 33, 69, 73]],
  ['pinch', 'help', [16, 18, 21, 23, 25, 28, 30, 32, 34, 35, 47, 50, 52, 59, 65, 80]],
  ['nova', 'help', [44, 45, 48, 49, 60, 64, 67, 70, 74, 81]],
  ['dot', 'escort', [54, 57, 62]],
  ['dot', 'help', [56, 58, 63, 75, 83, 84]],
];

export class ReefCompanion {
  static forLevel(scene: Phaser.Scene, id: number, x: number, y: number) {
    const mission = missions.find(([, , ids]) => ids.includes(id));
    return mission ? new ReefCompanion(scene, mission[0], mission[1], x, y) : null;
  }

  readonly sprite: Phaser.GameObjects.Image;
  private readonly label: Phaser.GameObjects.Text;
  readonly name: string;
  readonly instruction: string;
  hearts = 3;
  cooldown = 0;
  private exposure = 0;

  private constructor(scene: Phaser.Scene, readonly who: Ally, readonly role: Role, x: number, y: number) {
    const model = cast[who];
    this.name = model.name;
    this.instruction = role === 'escort' ? 'Stay close to guard ' + model.name + '.' : model.help;
    this.sprite = scene.add.image(x - 46, y + 14, 'ally-' + who).setDepth(120);
    this.sprite.setScale(model.height / this.sprite.height);
    this.label = scene.add.text(0, 0, '', {
      fontFamily: 'VarelaRound, sans-serif', fontSize: '13px', color: '#fff6dd',
      backgroundColor: '#3c2d26', padding: { x: 5, y: 2 },
    }).setOrigin(0.5, 1).setResolution(2).setDepth(121);
    this.caption();
    this.follow(0, x, y, true);
  }

  follow(dt: number, x: number, y: number, right: boolean): void {
    this.cooldown = Math.max(0, this.cooldown - dt);
    const tx = Phaser.Math.Clamp(x + (right ? -54 : 54), 26, WORLD_WIDTH - 26);
    const ty = Phaser.Math.Clamp(y + 17, WATER_SURFACE_Y + 34, WORLD_HEIGHT - SEABED_MARGIN);
    const dx = tx - this.sprite.x, dy = ty - this.sprite.y;
    const distance = Math.hypot(dx, dy);
    const fraction = Math.min(1 - Math.exp(-4.2 * dt), 460 * dt / Math.max(1, distance));
    this.sprite.x += dx * fraction;
    this.sprite.y += dy * fraction;
    if (Math.abs(dx) > 8) this.sprite.setFlipX(dx < 0);
    this.sprite.setAngle(Phaser.Math.Clamp(dy * (this.sprite.flipX ? -0.14 : 0.14), -14, 14));
    this.label.setPosition(this.sprite.x, this.sprite.y - this.sprite.displayHeight * 0.52 - 3);
  }

  guard(dt: number, threatened: boolean, protectedByPip: boolean): void {
    const warning = threatened && !protectedByPip && this.cooldown === 0;
    if (warning !== (this.exposure > 0)) this.caption(warning);
    this.exposure = warning ? this.exposure + dt : 0;
    if (this.exposure >= 0.65) {
      this.hearts--;
      this.exposure = 0;
      this.cooldown = 3;
      this.caption();
    }
  }

  private caption(warning = false): void {
    this.label.setText(this.role === 'help' ? this.name :
      (warning ? 'Guard ' : '') + this.name + ' ' + '♥'.repeat(this.hearts));
    this.label.setColor(warning ? '#ffae82' : '#fff6dd');
  }

  destroy(): void {
    this.sprite.destroy();
    this.label.destroy();
  }
}
