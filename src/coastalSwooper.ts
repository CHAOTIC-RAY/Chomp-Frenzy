import Phaser from 'phaser';

const SWOOPER_TEX_KEY = 'coastal_swooper';
const SWOOPER_OPAQUE_H = 212;
// Opaque trim box of coastal_swooper.png (512x256): 448x212+32+40 -> visual center Y = 146
const SWOOPER_ORIGIN_Y = 146 / 256;

/**
 * Fierce image-generated Vector Toon Coastal Swooper seabird for aerial sky-breach hazards.
 * Animates with dynamic aerodynamic wingbeat stretch/compression and velocity-linked banking pitch.
 */
export class CoastalSwooperVisual {
  public readonly container: Phaser.GameObjects.Container;
  private sprite: Phaser.GameObjects.Image;
  private baseScale: number;
  private baseSpriteScale: number;

  constructor(scene: Phaser.Scene, x: number, y: number, depth = 119, scale = 1.0) {
    this.baseScale = scale;
    this.container = scene.add.container(x, y).setDepth(depth);

    // Target a bold ~108px tall aerial silhouette (approx 228px wide)
    const targetHeightPx = 108;
    this.baseSpriteScale = targetHeightPx / SWOOPER_OPAQUE_H;

    this.sprite = scene.add
      .image(0, 0, SWOOPER_TEX_KEY)
      .setOrigin(0.5, SWOOPER_ORIGIN_Y)
      .setScale(this.baseSpriteScale);

    this.container.add(this.sprite);
    this.container.setScale(this.baseScale);
  }

  public updateFlight(dir: number, wingPhase: number, vy: number): void {
    const flipSign = dir < 0 ? -1 : 1;
    const flap = Math.sin(wingPhase);
    const flapCos = Math.cos(wingPhase);

    // Rhythmic raptor wingbeat compression/extension + velocity-linked dive/climb pitch
    const flapScaleX = 1 + flapCos * 0.045;
    const flapScaleY = 1 - flap * 0.11;

    this.container.setScale(
      this.baseScale * flipSign * flapScaleX,
      this.baseScale * flapScaleY
    );
    this.container.setAngle(
      Phaser.Math.Clamp(vy * 0.08, -16, 16) * flipSign + flap * 5.2 * flipSign
    );
  }

  public destroy(): void {
    this.container.destroy();
  }
}
