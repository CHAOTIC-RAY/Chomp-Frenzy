import Phaser from 'phaser';

const MERMAID_TEX_KEY = 'mermaid_majestic';
const MERMAID_OPAQUE_H = 333;
// Opaque trim box of mermaid_majestic.png (512x512): 504x333+4+175 -> visual center Y = 341.5
const MERMAID_ORIGIN_Y = 341.5 / 512;
// Outstretched hand holding glowing pearl in 512x512 texture: center around (483, 321)
const HAND_TEX_DX = 483 - 256;
const HAND_TEX_DY = 321 - 341.5;

/**
 * Majestic image-generated Vector Toon Mermaid for the end-of-level bonus sequence:
 * - High-detail Vector Toon mermaid sprite with luminous aqua-gold magic aura
 * - Smooth harmonic swimming undulation, gentle velocity-linked pitch tilt & bob
 * - Shimmering glowing pearl aura at her outstretched hand with graceful toss pop
 * - Sparkling stardust & pearl-bubble trail streaming behind her gossamer tail fluke
 */
export class MermaidVisual {
  public readonly container: Phaser.GameObjects.Container;
  private scene: Phaser.Scene;

  private outerAura: Phaser.GameObjects.Arc;
  private innerAura: Phaser.GameObjects.Arc;
  private sprite: Phaser.GameObjects.Image;
  private heldPearlGlow: Phaser.GameObjects.Arc;
  private heldPearlSpark: Phaser.GameObjects.Image;

  private baseSpriteScale: number;
  private tossAnim = 0;
  private trailTimer = 0;

  constructor(scene: Phaser.Scene, x: number, y: number, depth = 119, scale = 1.0) {
    this.scene = scene;
    this.container = scene.add.container(x, y).setDepth(depth).setScale(scale);

    // Target a majestic ~196px visual height on screen
    const targetHeightPx = 196;
    this.baseSpriteScale = targetHeightPx / MERMAID_OPAQUE_H;

    // Soft radiant magical ocean aura behind her
    this.outerAura = scene.add.circle(0, 0, 118, 0x6bffea, 0.16);
    this.innerAura = scene.add.circle(16, -6, 74, 0xffe680, 0.18);

    const texKey = scene.textures.exists(MERMAID_TEX_KEY) ? MERMAID_TEX_KEY : 'mermaid';
    this.sprite = scene.add
      .image(0, 0, texKey)
      .setOrigin(0.5, MERMAID_ORIGIN_Y)
      .setScale(this.baseSpriteScale);

    // Luminous glow & sparkle perched right at her outstretched pearl hand
    const handLocalX = HAND_TEX_DX * this.baseSpriteScale;
    const handLocalY = HAND_TEX_DY * this.baseSpriteScale;
    this.heldPearlGlow = scene.add.circle(handLocalX, handLocalY, 20, 0xffa8f2, 0.42);
    this.heldPearlSpark = scene.add
      .image(handLocalX, handLocalY, 'fx_spark')
      .setScale(0.32)
      .setTint(0xfff4a8)
      .setAlpha(0.85);

    this.container.add([
      this.outerAura,
      this.innerAura,
      this.sprite,
      this.heldPearlGlow,
      this.heldPearlSpark,
    ]);
  }

  /** Trigger a graceful pearl-tossing shimmer & pop gesture */
  public triggerTossGesture(): void {
    this.tossAnim = 1.0;
  }

  /** World position of her outstretched pearl-tossing hand */
  public getHandWorldPos(): { x: number; y: number } {
    const sc = this.container.scaleX;
    const bodyRad = Phaser.Math.DegToRad(this.container.angle);
    const localHandX = HAND_TEX_DX * this.baseSpriteScale;
    const localHandY = HAND_TEX_DY * this.baseSpriteScale;
    const rx = (localHandX * Math.cos(bodyRad) - localHandY * Math.sin(bodyRad)) * sc;
    const ry = (localHandX * Math.sin(bodyRad) + localHandY * Math.cos(bodyRad)) * sc;
    return { x: this.container.x + rx, y: this.container.y + ry };
  }

  public update(dt: number, t: number, vy: number): void {
    const wavePhase = t * 4.4;

    if (this.tossAnim > 0) {
      this.tossAnim = Math.max(0, this.tossAnim - dt * 3.4);
    }
    const tossPop = Math.sin(this.tossAnim * Math.PI);

    // 1. Gentle majestic swimming undulation (hydrodynamic stretch + toss pop)
    const swimStretchX = 1 + Math.sin(wavePhase) * 0.032 + tossPop * 0.055;
    const swimStretchY = 1 - Math.sin(wavePhase) * 0.026 + tossPop * 0.04;
    this.sprite.setScale(
      this.baseSpriteScale * swimStretchX,
      this.baseSpriteScale * swimStretchY
    );

    // 2. Smooth velocity-linked pitch tilt + subtle harmonic sway + toss lift
    const pitchTilt =
      Phaser.Math.Clamp(vy * 0.06, -12, 12) +
      Math.sin(wavePhase + 0.5) * 3.2 -
      tossPop * 4.5;
    this.container.setAngle(pitchTilt);

    // 3. Radiant pulsing magical aura
    this.outerAura.setScale(1 + Math.sin(t * 3.2) * 0.09);
    this.outerAura.setAlpha(0.14 + Math.sin(t * 2.6) * 0.05);
    this.innerAura.setScale(1 + Math.cos(t * 4.0) * 0.1 + tossPop * 0.18);
    this.innerAura.setAlpha(0.16 + tossPop * 0.18);

    // 4. Shimmering pearl glow & twinkling star at her outstretched hand
    const pearlPulse = 1 + Math.sin(t * 8.5) * 0.18 + tossPop * 0.55;
    this.heldPearlGlow.setScale(pearlPulse);
    this.heldPearlGlow.setAlpha(0.36 + tossPop * 0.42);
    this.heldPearlSpark.setScale(0.28 + Math.sin(t * 7.2) * 0.08 + tossPop * 0.25);
    this.heldPearlSpark.setAngle(t * 55);

    // 5. Sparkling stardust & pearl-bubble trail streaming behind her gossamer tail
    this.trailTimer -= dt;
    if (this.trailTimer <= 0) {
      this.trailTimer = 0.075;
      const sc = this.container.scaleX;
      const tailX = this.container.x - 125 * sc + Phaser.Math.Between(-18, 18);
      const tailY = this.container.y + Phaser.Math.Between(-28, 28);
      const isSpark = Math.random() < 0.65;
      const p = this.scene.add
        .image(tailX, tailY, isSpark ? 'fx_spark' : 'fx_bubble')
        .setScale(
          isSpark ? Phaser.Math.FloatBetween(0.22, 0.4) : Phaser.Math.FloatBetween(0.24, 0.45)
        )
        .setTint(
          Phaser.Utils.Array.GetRandom([0x9bf9ff, 0xffe66b, 0xff9ef0, 0x6bffd9, 0xffffff])
        )
        .setDepth(115);

      this.scene.tweens.add({
        targets: p,
        x: tailX - Phaser.Math.Between(22, 54),
        y: tailY + Phaser.Math.Between(-24, 18),
        alpha: 0,
        scale: 0.04,
        angle: isSpark ? Phaser.Math.Between(-110, 110) : 0,
        duration: Phaser.Math.Between(500, 780),
        ease: 'Quad.easeOut',
        onComplete: () => p.destroy(),
      });
    }
  }

  public destroy(): void {
    this.container.destroy();
  }
}
