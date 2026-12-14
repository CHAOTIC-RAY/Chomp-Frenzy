import Phaser from 'phaser';

export class CoastalSwooperVisual {
  public readonly container: Phaser.GameObjects.Container;
  private readonly sprite: Phaser.GameObjects.Image;

  constructor(scene: Phaser.Scene, x: number, y: number, public readonly adult: boolean) {
    this.container = scene.add.container(x, y).setDepth(119);
    this.sprite = scene.add.image(0, 0, adult ? 'adult-swooper' : 'young-swooper', 1)
      .setOrigin(0.5, 0.52).setScale(adult ? 0.72 : 0.52);
    this.container.add(this.sprite);
  }

  public updateFlight(dir: number, phase: number, vy: number): void {
    // Hold the level-wing pose between strokes, especially on the heavier adult.
    const cycle = (phase / (2 * Math.PI)) % 1;
    const flap = cycle / (this.adult ? 0.55 : 0.78);
    this.sprite.setFrame(flap < 1 ? Math.floor(flap * 4) : 1).setFlipX(dir < 0);
    this.container.setAngle(Phaser.Math.Clamp(vy * 0.08, -14, 14) * dir);
  }

  public destroy(): void {
    this.container.destroy();
  }
}
