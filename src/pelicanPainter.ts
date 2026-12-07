import Phaser from 'phaser';

const OUTLINE = '#101C3A';
const PELICAN_TEX_KEY = 'vec_pelican_atlas_v1';
const SUPERSAMPLE = 2;

/**
 * Generates a crisp 2x supersampled Vector Toon Pelican spritesheet atlas:
 *   - body:      (0,   0, 256, 200) -> center (128, 108)
 *   - frontWing: (256, 0, 160, 144) -> shoulder pivot (82, 102)
 *   - backWing:  (256, 144, 160, 112) -> shoulder pivot (82, 86)
 *
 * Uses the exact same Vector Toon palette, cel-shading, glossy eye, and
 * normalized ~2.0 px screen outline weight as the game's fish sprites.
 */
function ensurePelicanTexture(scene: Phaser.Scene): void {
  if (scene.textures.exists(PELICAN_TEX_KEY)) return;

  const tex = scene.textures.createCanvas(PELICAN_TEX_KEY, 512, 256);
  if (!tex) return;

  const ctx = tex.context;
  ctx.clearRect(0, 0, 512, 256);

  // Target display height is ~76px, drawn at local height ~72 -> baseScale ~1.05
  // Normalized outline weight ~1.95px on screen => local lineWidth ~1.85
  const lwBody = 1.85;
  const lwWing = 1.7;
  const lwDetail = 1.4;

  // --- 1. Main Pelican Body, Big Golden Bill, Throat Pouch, Feet & Cute Eye ---
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, 256, 200);
  ctx.clip();
  ctx.translate(128, 108);
  ctx.scale(SUPERSAMPLE, SUPERSAMPLE);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // Tucked webbed orange feet trailing under belly
  const drawFoot = (fx: number, fy: number, rot: number) => {
    ctx.save();
    ctx.translate(fx, fy);
    ctx.rotate(rot);
    ctx.fillStyle = '#FF9336';
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = lwDetail;
    ctx.beginPath();
    ctx.moveTo(4, -2);
    ctx.lineTo(-10, 4);
    ctx.quadraticCurveTo(-13, 8, -7, 9);
    ctx.quadraticCurveTo(-3, 7, 1, 9);
    ctx.quadraticCurveTo(6, 7, 5, 2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  };
  drawFoot(-18, 16, 0.25);
  drawFoot(-10, 18, 0.14);

  // Tail feathers (crisp white with slate tips)
  const traceTail = () => {
    ctx.beginPath();
    ctx.moveTo(-24, -4);
    ctx.bezierCurveTo(-36, -12, -46, -10, -49, -4);
    ctx.bezierCurveTo(-45, 0, -48, 5, -44, 8);
    ctx.bezierCurveTo(-36, 11, -28, 8, -22, 4);
    ctx.closePath();
  };
  traceTail();
  const tailGrad = ctx.createLinearGradient(-24, -6, -49, 4);
  tailGrad.addColorStop(0, '#FFFDF7');
  tailGrad.addColorStop(0.6, '#E2EEF8');
  tailGrad.addColorStop(1, '#3B567A');
  ctx.fillStyle = tailGrad;
  ctx.fill();
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = lwWing;
  ctx.stroke();

  // Iconic sagging pelican throat pouch (warm golden-peach cel-shaded)
  const tracePouch = () => {
    ctx.beginPath();
    ctx.moveTo(14, 1);
    ctx.bezierCurveTo(22, 22, 44, 21, 52, 4);
    ctx.bezierCurveTo(46, 2, 28, 1, 14, 1);
    ctx.closePath();
  };
  tracePouch();
  const pouchGrad = ctx.createLinearGradient(26, 0, 34, 20);
  pouchGrad.addColorStop(0, '#FFD45C');
  pouchGrad.addColorStop(0.55, '#FFA447');
  pouchGrad.addColorStop(1, '#E86E3C');
  ctx.fillStyle = pouchGrad;
  ctx.fill();

  // Pouch glossy highlight
  ctx.save();
  tracePouch();
  ctx.clip();
  ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
  ctx.beginPath();
  ctx.ellipse(31, 8, 11, 3.6, 0.08, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  tracePouch();
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = lwWing;
  ctx.stroke();

  // Long golden-orange upper pelican beak with cute hooked tip
  const traceBeak = () => {
    ctx.beginPath();
    ctx.moveTo(16, -9);
    ctx.bezierCurveTo(32, -9, 46, -5, 55, 1);
    ctx.quadraticCurveTo(57, 4, 53, 6);
    ctx.quadraticCurveTo(50, 4, 48, 3);
    ctx.bezierCurveTo(36, 3, 24, 3, 14, 1);
    ctx.closePath();
  };
  traceBeak();
  const beakGrad = ctx.createLinearGradient(16, -10, 52, 4);
  beakGrad.addColorStop(0, '#FFE36E');
  beakGrad.addColorStop(0.55, '#FFBA3B');
  beakGrad.addColorStop(1, '#F28629');
  ctx.fillStyle = beakGrad;
  ctx.fill();

  // Glossy specular ribbon along upper bill
  ctx.save();
  traceBeak();
  ctx.clip();
  ctx.fillStyle = 'rgba(255, 255, 255, 0.52)';
  ctx.beginPath();
  ctx.ellipse(34, -4.5, 13, 2.2, 0.14, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  traceBeak();
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = lwWing;
  ctx.stroke();

  // Plump Vector Toon Pelican Body + Neck + Rounded Head
  const traceBody = () => {
    ctx.beginPath();
    // Start at forehead
    ctx.moveTo(19, -11);
    // Cute rounded head crown & tufted crest feather
    ctx.bezierCurveTo(18, -22, 6, -26, -1, -20);
    ctx.quadraticCurveTo(-7, -25, -9, -18);
    // Smooth neck into plump horizontal flying torso
    ctx.bezierCurveTo(-14, -14, -22, -11, -28, -4);
    ctx.bezierCurveTo(-32, 3, -24, 14, -10, 17);
    ctx.bezierCurveTo(4, 19, 17, 13, 19, 1);
    ctx.bezierCurveTo(21, -4, 21, -8, 19, -11);
    ctx.closePath();
  };

  traceBody();
  const bodyGrad = ctx.createLinearGradient(0, -24, 0, 18);
  bodyGrad.addColorStop(0, '#FFFFFF');
  bodyGrad.addColorStop(0.62, '#F4FAFF');
  bodyGrad.addColorStop(1, '#C9E1F5');
  ctx.fillStyle = bodyGrad;
  ctx.fill();

  // Clipped interior shading (sky-blue belly crescent + warm cheek blush)
  ctx.save();
  traceBody();
  ctx.clip();

  ctx.fillStyle = 'rgba(134, 178, 219, 0.36)';
  ctx.beginPath();
  ctx.ellipse(-4, 16, 26, 9, -0.06, 0, Math.PI * 2);
  ctx.fill();

  // Soft glossy highlight on crown & back
  ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
  ctx.beginPath();
  ctx.ellipse(6, -18, 6.5, 2.6, -0.2, 0, Math.PI * 2);
  ctx.fill();

  // Rosy cheek blush
  const blush = ctx.createRadialGradient(11, -3, 0.5, 11, -3, 5.5);
  blush.addColorStop(0, 'rgba(255, 112, 146, 0.62)');
  blush.addColorStop(1, 'rgba(255, 112, 146, 0)');
  ctx.fillStyle = blush;
  ctx.beginPath();
  ctx.ellipse(11, -3, 5.5, 3.2, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();

  traceBody();
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = lwBody;
  ctx.stroke();

  // Expressive Cartoon Eye (matching fishPainter style!)
  const ex = 11.5;
  const ey = -11.5;
  const er = 5.4;
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.ellipse(ex, ey, er * 0.94, er * 1.04, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#0D1E42';
  ctx.beginPath();
  ctx.arc(ex + 1.0, ey + 0.2, er * 0.62, 0, Math.PI * 2);
  ctx.fill();

  // Crisp glossy catchlights
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.arc(ex - 0.5, ey - 1.5, er * 0.28, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(ex + 2.0, ey + 1.4, er * 0.14, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = lwDetail;
  ctx.beginPath();
  ctx.ellipse(ex, ey, er * 0.94, er * 1.04, 0, 0, Math.PI * 2);
  ctx.stroke();

  // Cheeky determined cartoon brow (gives the pelican mischievous aerial hazard personality!)
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 1.65;
  ctx.beginPath();
  ctx.moveTo(ex - 4.8, ey - 6.6);
  ctx.quadraticCurveTo(ex + 0.6, ey - 5.8, ex + 5.2, ey - 4.4);
  ctx.stroke();

  ctx.restore();

  // --- 2. Articulated Front Flapping Wing (shoulder pivot at local 82, 102) ---
  ctx.save();
  ctx.beginPath();
  ctx.rect(256, 0, 160, 144);
  ctx.clip();
  ctx.translate(256 + 82, 102);
  ctx.scale(SUPERSAMPLE, SUPERSAMPLE);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  const traceFrontWing = () => {
    ctx.beginPath();
    ctx.moveTo(8, 2);
    ctx.bezierCurveTo(6, -18, -8, -36, -24, -40);
    ctx.bezierCurveTo(-31, -41, -34, -34, -27, -26);
    ctx.bezierCurveTo(-34, -25, -35, -18, -26, -13);
    ctx.bezierCurveTo(-31, -10, -29, -3, -20, -2);
    ctx.bezierCurveTo(-12, 4, 0, 6, 8, 2);
    ctx.closePath();
  };
  traceFrontWing();
  const fwGrad = ctx.createLinearGradient(6, 2, -30, -38);
  fwGrad.addColorStop(0, '#FFFFFF');
  fwGrad.addColorStop(0.58, '#E6F2FC');
  fwGrad.addColorStop(0.84, '#4F6C91');
  fwGrad.addColorStop(1, '#2D4363');
  ctx.fillStyle = fwGrad;
  ctx.fill();

  // Soft feather highlight
  ctx.save();
  traceFrontWing();
  ctx.clip();
  ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
  ctx.beginPath();
  ctx.ellipse(-6, -15, 11, 4.5, 0.85, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  traceFrontWing();
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = lwWing;
  ctx.stroke();
  ctx.restore();

  // --- 3. Articulated Back Flapping Wing (shoulder pivot at local 82, 86) ---
  ctx.save();
  ctx.beginPath();
  ctx.rect(256, 144, 160, 112);
  ctx.clip();
  ctx.translate(256 + 82, 144 + 86);
  ctx.scale(SUPERSAMPLE, SUPERSAMPLE);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  const traceBackWing = () => {
    ctx.beginPath();
    ctx.moveTo(6, 2);
    ctx.bezierCurveTo(8, -14, 0, -30, -14, -35);
    ctx.bezierCurveTo(-20, -36, -22, -28, -16, -22);
    ctx.bezierCurveTo(-22, -20, -22, -13, -14, -10);
    ctx.bezierCurveTo(-8, -2, 0, 4, 6, 2);
    ctx.closePath();
  };
  traceBackWing();
  const bwGrad = ctx.createLinearGradient(4, 2, -18, -34);
  bwGrad.addColorStop(0, '#D4E6F7');
  bwGrad.addColorStop(0.65, '#8FAAC7');
  bwGrad.addColorStop(1, '#344B6E');
  ctx.fillStyle = bwGrad;
  ctx.fill();
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = lwWing;
  ctx.stroke();
  ctx.restore();

  tex.add('body', 0, 0, 0, 256, 200);
  tex.add('frontWing', 0, 256, 0, 160, 144);
  tex.add('backWing', 0, 256, 144, 160, 112);
  tex.refresh();
}

/**
 * Animated Vector Toon Pelican Bird container for aerial sky-breach hazards.
 */
export class PelicanVisual {
  public readonly container: Phaser.GameObjects.Container;
  private backWing: Phaser.GameObjects.Image;
  private body: Phaser.GameObjects.Image;
  private frontWing: Phaser.GameObjects.Image;
  private baseScale: number;

  constructor(scene: Phaser.Scene, x: number, y: number, depth = 119, scale = 1.05) {
    ensurePelicanTexture(scene);
    this.baseScale = scale;
    const invS = 1 / SUPERSAMPLE;

    this.container = scene.add.container(x, y).setDepth(depth);

    this.backWing = scene.add
      .image(2, -6, PELICAN_TEX_KEY, 'backWing')
      .setOrigin(82 / 160, 86 / 112)
      .setScale(invS);

    this.body = scene.add
      .image(0, 0, PELICAN_TEX_KEY, 'body')
      .setOrigin(128 / 256, 108 / 200)
      .setScale(invS);

    this.frontWing = scene.add
      .image(-4, -2, PELICAN_TEX_KEY, 'frontWing')
      .setOrigin(82 / 160, 102 / 144)
      .setScale(invS);

    this.container.add([this.backWing, this.body, this.frontWing]);
    this.container.setScale(this.baseScale);
  }

  public updateFlight(dir: number, wingPhase: number, vy: number): void {
    const flipSign = dir < 0 ? -1 : 1;
    const flap = Math.sin(wingPhase);
    const invS = 1 / SUPERSAMPLE;

    this.container.setScale(this.baseScale * flipSign, this.baseScale);
    this.container.setAngle(Phaser.Math.Clamp(vy * 0.06, -12, 12) * flipSign + flap * 3.5);

    // Smooth flapping wing articulation (front & back wings slightly phase-offset)
    this.frontWing.setAngle(flap * 34 - 6);
    this.frontWing.setScale(invS, invS * (0.72 + Math.cos(wingPhase) * 0.28));

    const backFlap = Math.sin(wingPhase + 0.35);
    this.backWing.setAngle(backFlap * 26 - 10);
    this.backWing.setScale(invS, invS * (0.76 + Math.cos(wingPhase + 0.35) * 0.24));
  }

  public destroy(): void {
    this.container.destroy();
  }
}
