import Phaser from 'phaser';

const OUTLINE = '#101C3A';
const MERMAID_TEX_KEY = 'vec_mermaid_atlas_v1';
const SUPERSAMPLE = 2;

/**
 * Generates a crisp 2x supersampled Vector Toon articulated Mermaid atlas (512x512):
 * Matches the Saturday-morning cartoon aesthetic of mermaid.png:
 *   - torsoHead:  (0,   0,   256, 256) -> hip/waist pivot (118, 152)
 *   - tailUpper:  (256, 0,   128, 128) -> hip pivot (102, 64)
 *   - tailMid:    (384, 0,   128, 128) -> knee pivot (102, 64)
 *   - tailFluke:  (256, 128, 160, 144) -> peduncle pivot (126, 72)
 *   - hairBack:   (0,   256, 192, 128) -> crown/neck pivot (164, 58)
 *   - hairTop:    (0,   384, 192, 128) -> crown pivot (164, 58)
 *   - frontArm:   (192, 256, 160, 112) -> shoulder pivot (36, 56)
 *   - backArm:    (192, 368, 160, 112) -> shoulder pivot (122, 52)
 *   - blinkEye:   (352, 272, 64,  64)  -> centered at (32, 32)
 */
function ensureMermaidTexture(scene: Phaser.Scene): void {
  if (scene.textures.exists(MERMAID_TEX_KEY)) return;

  const tex = scene.textures.createCanvas(MERMAID_TEX_KEY, 512, 512);
  if (!tex) return;
  const ctx = tex.context;
  ctx.clearRect(0, 0, 512, 512);

  const lwBody = 2.1;
  const lwDetail = 1.5;

  // -------------------------------------------------------------------------
  // 1. Flowing Back Hair Layer (pivot at 164, 58 -> extends left/back)
  // -------------------------------------------------------------------------
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 256, 192, 128);
  ctx.clip();
  ctx.translate(164, 256 + 58);
  ctx.scale(SUPERSAMPLE, SUPERSAMPLE);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  const traceHairBack = () => {
    ctx.beginPath();
    ctx.moveTo(4, -14);
    ctx.bezierCurveTo(-18, -22, -46, -12, -68, -16);
    ctx.bezierCurveTo(-56, -4, -74, 4, -78, 14);
    ctx.bezierCurveTo(-60, 16, -48, 28, -28, 22);
    ctx.bezierCurveTo(-12, 18, 2, 12, 6, 4);
    ctx.closePath();
  };
  traceHairBack();
  const hbGrad = ctx.createLinearGradient(0, -18, -76, 18);
  hbGrad.addColorStop(0, '#F06A5E');
  hbGrad.addColorStop(1, '#C44148');
  ctx.fillStyle = hbGrad;
  ctx.fill();
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = lwBody;
  ctx.stroke();

  // Flowing hair wave lines
  ctx.strokeStyle = 'rgba(130, 26, 42, 0.35)';
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.moveTo(-8, -4);
  ctx.bezierCurveTo(-28, -8, -46, 2, -66, -2);
  ctx.moveTo(-12, 8);
  ctx.bezierCurveTo(-30, 14, -46, 6, -64, 12);
  ctx.stroke();
  ctx.restore();

  // -------------------------------------------------------------------------
  // 2. Flowing Upper Hair Waves (pivot at 164, 58 -> extends left/back)
  // -------------------------------------------------------------------------
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 384, 192, 128);
  ctx.clip();
  ctx.translate(164, 384 + 58);
  ctx.scale(SUPERSAMPLE, SUPERSAMPLE);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  const traceHairTop = () => {
    ctx.beginPath();
    ctx.moveTo(6, -16);
    ctx.bezierCurveTo(-14, -24, -36, -10, -56, -18);
    ctx.bezierCurveTo(-68, -22, -74, -8, -62, -2);
    ctx.bezierCurveTo(-76, 4, -74, 20, -56, 16);
    ctx.bezierCurveTo(-40, 12, -22, 22, -4, 12);
    ctx.bezierCurveTo(6, 6, 10, -8, 6, -16);
    ctx.closePath();
  };
  traceHairTop();
  const htGrad = ctx.createLinearGradient(6, -20, -68, 16);
  htGrad.addColorStop(0, '#FFA38A');
  htGrad.addColorStop(0.5, '#FF7D6B');
  htGrad.addColorStop(1, '#E05252');
  ctx.fillStyle = htGrad;
  ctx.fill();

  // Glossy hair highlight ribbons
  ctx.save();
  traceHairTop();
  ctx.clip();
  ctx.strokeStyle = 'rgba(255, 228, 204, 0.62)';
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.moveTo(-4, -12);
  ctx.bezierCurveTo(-20, -14, -38, -4, -56, -10);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255, 210, 188, 0.45)';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(-10, 2);
  ctx.bezierCurveTo(-28, 6, -42, -2, -58, 6);
  ctx.stroke();
  ctx.restore();

  traceHairTop();
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = lwBody;
  ctx.stroke();
  ctx.restore();

  // -------------------------------------------------------------------------
  // 3. Upper Tail Segment (hip pivot at 102, 64 -> extends left)
  // -------------------------------------------------------------------------
  ctx.save();
  ctx.beginPath();
  ctx.rect(256, 0, 128, 128);
  ctx.clip();
  ctx.translate(256 + 102, 64);
  ctx.scale(SUPERSAMPLE, SUPERSAMPLE);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  const traceUpperTail = () => {
    ctx.beginPath();
    ctx.moveTo(6, -15);
    ctx.bezierCurveTo(-12, -18, -30, -13, -44, -9);
    ctx.bezierCurveTo(-48, -2, -48, 6, -44, 11);
    ctx.bezierCurveTo(-28, 17, -10, 19, 6, 14);
    ctx.bezierCurveTo(10, 5, 10, -6, 6, -15);
    ctx.closePath();
  };
  traceUpperTail();
  const utGrad = ctx.createLinearGradient(0, -16, 0, 18);
  utGrad.addColorStop(0, '#38F2B8');
  utGrad.addColorStop(0.55, '#12C498');
  utGrad.addColorStop(1, '#0A7E78');
  ctx.fillStyle = utGrad;
  ctx.fill();

  ctx.save();
  traceUpperTail();
  ctx.clip();
  // Glossy scale sheen along top of tail
  ctx.fillStyle = 'rgba(220, 255, 245, 0.55)';
  ctx.beginPath();
  ctx.ellipse(-18, -8, 14, 4.2, 0.12, 0, Math.PI * 2);
  ctx.fill();
  // Subtle scalloped mermaid scales
  ctx.strokeStyle = 'rgba(6, 72, 74, 0.3)';
  ctx.lineWidth = 1.2;
  for (let sx = -32; sx <= -6; sx += 9) {
    for (let sy = -5; sy <= 6; sy += 7) {
      ctx.beginPath();
      ctx.arc(sx, sy, 4.2, -Math.PI * 0.45, Math.PI * 0.45);
      ctx.stroke();
    }
  }
  ctx.restore();

  traceUpperTail();
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = lwBody;
  ctx.stroke();
  ctx.restore();

  // -------------------------------------------------------------------------
  // 4. Mid Tail Segment (knee pivot at 102, 64 -> extends left)
  // -------------------------------------------------------------------------
  ctx.save();
  ctx.beginPath();
  ctx.rect(384, 0, 128, 128);
  ctx.clip();
  ctx.translate(384 + 102, 64);
  ctx.scale(SUPERSAMPLE, SUPERSAMPLE);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  const traceMidTail = () => {
    ctx.beginPath();
    ctx.moveTo(5, -10.5);
    ctx.bezierCurveTo(-12, -10, -26, -7, -40, -5);
    ctx.bezierCurveTo(-43, 0, -43, 4, -40, 6);
    ctx.bezierCurveTo(-26, 9, -12, 11.5, 5, 10.5);
    ctx.bezierCurveTo(8, 4, 8, -4, 5, -10.5);
    ctx.closePath();
  };
  traceMidTail();
  const mtGrad = ctx.createLinearGradient(0, -11, 0, 11);
  mtGrad.addColorStop(0, '#3DF2BC');
  mtGrad.addColorStop(0.58, '#10BA92');
  mtGrad.addColorStop(1, '#087570');
  ctx.fillStyle = mtGrad;
  ctx.fill();

  ctx.save();
  traceMidTail();
  ctx.clip();
  ctx.fillStyle = 'rgba(220, 255, 245, 0.5)';
  ctx.beginPath();
  ctx.ellipse(-18, -4.8, 11, 2.8, 0.08, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  traceMidTail();
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = lwBody;
  ctx.stroke();
  ctx.restore();

  // -------------------------------------------------------------------------
  // 5. Sweeping Emerald-Teal Fluke Fin (peduncle pivot at 126, 72 -> extends left)
  // -------------------------------------------------------------------------
  ctx.save();
  ctx.beginPath();
  ctx.rect(256, 128, 160, 144);
  ctx.clip();
  ctx.translate(256 + 126, 128 + 72);
  ctx.scale(SUPERSAMPLE, SUPERSAMPLE);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  const traceFluke = () => {
    ctx.beginPath();
    ctx.moveTo(4, -5);
    ctx.bezierCurveTo(-12, -24, -36, -34, -50, -24);
    ctx.bezierCurveTo(-44, -10, -34, -4, -22, 0);
    ctx.bezierCurveTo(-34, 4, -48, 10, -54, 24);
    ctx.bezierCurveTo(-38, 34, -14, 24, 4, 5);
    ctx.closePath();
  };
  traceFluke();
  const flGrad = ctx.createLinearGradient(4, -26, -54, 26);
  flGrad.addColorStop(0, '#5EFFD2');
  flGrad.addColorStop(0.5, '#19C9A0');
  flGrad.addColorStop(1, '#0C8780');
  ctx.fillStyle = flGrad;
  ctx.fill();

  ctx.save();
  traceFluke();
  ctx.clip();
  // Translucent fin rays + shimmer highlights
  ctx.strokeStyle = 'rgba(225, 255, 248, 0.55)';
  ctx.lineWidth = 1.6;
  for (const [ex, ey] of [
    [-42, -20],
    [-34, -10],
    [-34, 10],
    [-44, 20],
  ]) {
    ctx.beginPath();
    ctx.moveTo(-2, 0);
    ctx.quadraticCurveTo(ex * 0.45, ey * 0.35, ex, ey);
    ctx.stroke();
  }
  ctx.restore();

  traceFluke();
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = lwBody;
  ctx.stroke();
  ctx.restore();

  // -------------------------------------------------------------------------
  // 6. Back Trailing Arm (shoulder pivot at 122, 52 -> extends left)
  // -------------------------------------------------------------------------
  ctx.save();
  ctx.beginPath();
  ctx.rect(192, 368, 160, 112);
  ctx.clip();
  ctx.translate(192 + 122, 368 + 52);
  ctx.scale(SUPERSAMPLE, SUPERSAMPLE);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // Violet puffed sleeve + peach trailing arm
  ctx.fillStyle = '#FFBA94';
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = lwBody;
  ctx.beginPath();
  ctx.moveTo(0, -4.5);
  ctx.bezierCurveTo(-14, -4, -28, 2, -40, 4);
  ctx.bezierCurveTo(-46, 5, -48, 9, -42, 10.5);
  ctx.bezierCurveTo(-36, 12, -28, 10, -24, 12);
  ctx.bezierCurveTo(-14, 10, -6, 6, 2, 5);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Violet sleeve cuff
  ctx.fillStyle = '#B87BFF';
  ctx.beginPath();
  ctx.ellipse(2, 0, 8.5, 6.5, -0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // -------------------------------------------------------------------------
  // 7. Front Pearl-Tossing Arm (shoulder pivot at 36, 56 -> extends right)
  // -------------------------------------------------------------------------
  ctx.save();
  ctx.beginPath();
  ctx.rect(192, 256, 160, 112);
  ctx.clip();
  ctx.translate(192 + 36, 256 + 56);
  ctx.scale(SUPERSAMPLE, SUPERSAMPLE);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  ctx.fillStyle = '#FFC29E';
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = lwBody;
  ctx.beginPath();
  ctx.moveTo(-2, -4);
  ctx.bezierCurveTo(10, 0, 22, 2, 36, -3);
  ctx.bezierCurveTo(42, -5, 48, -3, 46, 1.5);
  ctx.bezierCurveTo(42, 5, 34, 7, 26, 8.5);
  ctx.bezierCurveTo(14, 9, 4, 7, -3, 4.5);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Sleeve cuff + golden trim
  ctx.fillStyle = '#C48CFF';
  ctx.beginPath();
  ctx.ellipse(0, 0, 8, 6.5, 0.25, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = '#FFD94A';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.arc(4, 1, 6, -0.9, 1.1);
  ctx.stroke();
  ctx.restore();

  // -------------------------------------------------------------------------
  // 8. Main Torso, Violet/Gold Tunic, Expressive Head & Starfish Crown
  //    (hip/waist pivot at 118, 152)
  // -------------------------------------------------------------------------
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, 256, 256);
  ctx.clip();
  ctx.translate(118, 152);
  ctx.scale(SUPERSAMPLE, SUPERSAMPLE);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // Golden waist belt & tunic body
  const traceTunic = () => {
    ctx.beginPath();
    ctx.moveTo(-6, -12);
    ctx.bezierCurveTo(6, -24, 20, -24, 28, -14);
    ctx.bezierCurveTo(32, -6, 26, 8, 16, 14);
    ctx.bezierCurveTo(6, 17, -6, 12, -10, 4);
    ctx.bezierCurveTo(-12, -2, -10, -8, -6, -12);
    ctx.closePath();
  };
  traceTunic();
  const tunGrad = ctx.createLinearGradient(0, -24, 22, 16);
  tunGrad.addColorStop(0, '#D29BFF');
  tunGrad.addColorStop(0.55, '#A966F5');
  tunGrad.addColorStop(1, '#7B3CC9');
  ctx.fillStyle = tunGrad;
  ctx.fill();
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = lwBody;
  ctx.stroke();

  // Gold V-collar & waist trim
  ctx.strokeStyle = '#FFE04A';
  ctx.lineWidth = 3.6;
  ctx.beginPath();
  ctx.moveTo(14, -20);
  ctx.lineTo(18, -6);
  ctx.lineTo(26, -13);
  ctx.stroke();
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 1.2;
  ctx.stroke();

  ctx.strokeStyle = '#FFE04A';
  ctx.lineWidth = 4.2;
  ctx.beginPath();
  ctx.moveTo(-9, 3);
  ctx.quadraticCurveTo(4, 15, 17, 12);
  ctx.stroke();
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 1.4;
  ctx.stroke();

  // Neck
  ctx.fillStyle = '#FFC29E';
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = lwBody;
  ctx.beginPath();
  ctx.roundRect(14, -28, 11, 12, 4);
  ctx.fill();
  ctx.stroke();

  // Head / Face (facing right, joyful smile)
  const hx = 28;
  const hy = -39;
  const traceHead = () => {
    ctx.beginPath();
    ctx.moveTo(hx - 14, hy - 10);
    ctx.bezierCurveTo(hx - 10, hy - 22, hx + 10, hy - 22, hx + 16, hy - 8);
    ctx.bezierCurveTo(hx + 18, hy - 2, hx + 20, hy + 2, hx + 17, hy + 5);
    ctx.bezierCurveTo(hx + 16, hy + 13, hx + 9, hy + 18, hx - 2, hy + 17);
    ctx.bezierCurveTo(hx - 13, hy + 16, hx - 18, hy + 4, hx - 14, hy - 10);
    ctx.closePath();
  };
  traceHead();
  const faceGrad = ctx.createLinearGradient(hx, hy - 18, hx, hy + 18);
  faceGrad.addColorStop(0, '#FFD4B8');
  faceGrad.addColorStop(0.65, '#FFBA94');
  faceGrad.addColorStop(1, '#F29B74');
  ctx.fillStyle = faceGrad;
  ctx.fill();
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = lwBody;
  ctx.stroke();

  // Rosy cheek blush
  ctx.fillStyle = 'rgba(255, 110, 138, 0.45)';
  ctx.beginPath();
  ctx.ellipse(hx + 4, hy + 5, 5.2, 3.0, -0.1, 0, Math.PI * 2);
  ctx.fill();

  // Glossy Cartoon Eye (emerald-teal iris!)
  const ex = hx + 8.5;
  const ey = hy - 2.5;
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.ellipse(ex, ey, 4.8, 5.8, 0.05, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#0F8E8A';
  ctx.beginPath();
  ctx.ellipse(ex + 0.8, ey + 0.2, 3.4, 4.4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#0B1A33';
  ctx.beginPath();
  ctx.ellipse(ex + 1.1, ey, 2.0, 2.8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.arc(ex + 2.0, ey - 1.8, 1.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(ex - 0.6, ey + 1.8, 0.85, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.ellipse(ex, ey, 4.8, 5.8, 0.05, 0, Math.PI * 2);
  ctx.stroke();

  // Eyebrow
  ctx.strokeStyle = '#9E383C';
  ctx.lineWidth = 1.7;
  ctx.beginPath();
  ctx.moveTo(ex - 4.5, ey - 7.5);
  ctx.quadraticCurveTo(ex + 0.5, ey - 9.8, ex + 4.8, ey - 7.2);
  ctx.stroke();

  // Happy smile
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 1.65;
  ctx.beginPath();
  ctx.moveTo(hx + 9, hy + 8.5);
  ctx.quadraticCurveTo(hx + 13.5, hy + 11.2, hx + 16.5, hy + 8.2);
  ctx.stroke();

  // Front hair bangs framing forehead + ear
  const traceBangs = () => {
    ctx.beginPath();
    ctx.moveTo(hx - 15, hy - 6);
    ctx.bezierCurveTo(hx - 18, hy - 22, hx + 4, hy - 28, hx + 19, hy - 18);
    ctx.bezierCurveTo(hx + 23, hy - 14, hx + 20, hy - 6, hx + 14, hy - 8);
    ctx.bezierCurveTo(hx + 8, hy - 14, hx - 2, hy - 12, hx - 7, hy - 4);
    ctx.bezierCurveTo(hx - 10, hy + 2, hx - 14, hy + 1, hx - 15, hy - 6);
    ctx.closePath();
  };
  traceBangs();
  const bangGrad = ctx.createLinearGradient(hx, hy - 26, hx, hy - 4);
  bangGrad.addColorStop(0, '#FFA38A');
  bangGrad.addColorStop(0.55, '#FF7D6B');
  bangGrad.addColorStop(1, '#E05252');
  ctx.fillStyle = bangGrad;
  ctx.fill();
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = lwBody;
  ctx.stroke();

  // Cute ear
  ctx.fillStyle = '#FFBA94';
  ctx.beginPath();
  ctx.ellipse(hx - 10, hy + 2, 4.2, 5.2, -0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Golden Crown
  ctx.fillStyle = '#FFE047';
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = lwDetail;
  ctx.beginPath();
  ctx.moveTo(hx - 8, hy - 19);
  ctx.lineTo(hx - 7, hy - 31);
  ctx.lineTo(hx - 1, hy - 25);
  ctx.lineTo(hx + 4, hy - 34);
  ctx.lineTo(hx + 8, hy - 24);
  ctx.lineTo(hx + 13, hy - 29);
  ctx.lineTo(hx + 12, hy - 18);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Starfish Hairpin
  const sx = hx - 9;
  const sy = hy - 16;
  ctx.fillStyle = '#FFBC3B';
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = (i * Math.PI) / 5 - Math.PI / 2;
    const r = i % 2 === 0 ? 7.5 : 3.5;
    const px = sx + Math.cos(a) * r;
    const py = sy + Math.sin(a) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // -------------------------------------------------------------------------
  // 9. Blinking Happy Eye Overlay (352, 272, 64, 64 -> center 32, 32)
  // -------------------------------------------------------------------------
  ctx.save();
  ctx.beginPath();
  ctx.rect(352, 272, 64, 64);
  ctx.clip();
  ctx.translate(352 + 32, 272 + 32);
  ctx.scale(SUPERSAMPLE, SUPERSAMPLE);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  // Skin patch covering open eye
  ctx.fillStyle = '#FFC29E';
  ctx.beginPath();
  ctx.ellipse(0, 0, 6.2, 7.2, 0.05, 0, Math.PI * 2);
  ctx.fill();
  // Cute happy closed-eye arch
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.0;
  ctx.beginPath();
  ctx.arc(0, 1.8, 4.4, Math.PI * 1.12, Math.PI * 1.88);
  ctx.stroke();
  ctx.restore();

  // Register frames
  tex.add('torsoHead', 0, 0, 0, 256, 256);
  tex.add('tailUpper', 0, 256, 0, 128, 128);
  tex.add('tailMid', 0, 384, 0, 128, 128);
  tex.add('tailFluke', 0, 256, 128, 160, 144);
  tex.add('hairBack', 0, 0, 256, 192, 128);
  tex.add('hairTop', 0, 0, 384, 192, 128);
  tex.add('frontArm', 0, 192, 256, 160, 112);
  tex.add('backArm', 0, 192, 368, 160, 112);
  tex.add('blinkEye', 0, 352, 272, 64, 64);
  tex.refresh();
}

/**
 * Articulated animated Mermaid for the end-of-level bonus sequence:
 * - 3-segment undulating tail (upper tail -> mid tail -> sweeping fluke fin)
 * - 2-layer flowing coral hair waves with progressive phase lag
 * - Articulated back & pearl-tossing front arms with glowing held pearl
 * - Periodic joyful eye blinks & gentle bob/tilt synced to swim velocity
 */
export class MermaidVisual {
  public readonly container: Phaser.GameObjects.Container;
  private scene: Phaser.Scene;

  private hairBack: Phaser.GameObjects.Image;
  private hairTop: Phaser.GameObjects.Image;
  private backArm: Phaser.GameObjects.Image;

  private tailUpperWrap: Phaser.GameObjects.Container;
  private tailMidWrap: Phaser.GameObjects.Container;
  private tailFlukeWrap: Phaser.GameObjects.Container;

  private torsoHead: Phaser.GameObjects.Image;
  private blinkOverlay: Phaser.GameObjects.Image;
  private frontArmWrap: Phaser.GameObjects.Container;
  private heldPearlGlow: Phaser.GameObjects.Arc;
  private heldPearl: Phaser.GameObjects.Image;

  private tossAnim = 0;
  private blinkTimer = 1.6;
  private blinkHold = 0;
  private trailTimer = 0;

  constructor(scene: Phaser.Scene, x: number, y: number, depth = 119, scale = 1.38) {
    this.scene = scene;
    ensureMermaidTexture(scene);

    const invS = 1 / SUPERSAMPLE;
    this.container = scene.add.container(x, y).setDepth(depth).setScale(scale);

    // 1. Flowing Hair Back (attached near crown/neck at local 14, -44)
    this.hairBack = scene.add
      .image(16, -42, MERMAID_TEX_KEY, 'hairBack')
      .setOrigin(164 / 192, 58 / 128)
      .setScale(invS);

    // 2. Back Trailing Arm (attached near back shoulder at local 2, -12)
    this.backArm = scene.add
      .image(2, -10, MERMAID_TEX_KEY, 'backArm')
      .setOrigin(122 / 160, 52 / 112)
      .setScale(invS);

    // 3. Multi-segment Articulated Tail Hierarchy: Hip -> Mid -> Fluke
    this.tailUpperWrap = scene.add.container(-4, 2);
    const tailUpperImg = scene.add
      .image(0, 0, MERMAID_TEX_KEY, 'tailUpper')
      .setOrigin(102 / 128, 64 / 128)
      .setScale(invS);

    this.tailMidWrap = scene.add.container(-41, 1);
    const tailMidImg = scene.add
      .image(0, 0, MERMAID_TEX_KEY, 'tailMid')
      .setOrigin(102 / 128, 64 / 128)
      .setScale(invS);

    this.tailFlukeWrap = scene.add.container(-38, 1);
    const tailFlukeImg = scene.add
      .image(0, 0, MERMAID_TEX_KEY, 'tailFluke')
      .setOrigin(126 / 160, 72 / 144)
      .setScale(invS);

    this.tailFlukeWrap.add(tailFlukeImg);
    this.tailMidWrap.add([tailMidImg, this.tailFlukeWrap]);
    this.tailUpperWrap.add([tailUpperImg, this.tailMidWrap]);

    // 4. Main Torso & Expressive Head
    this.torsoHead = scene.add
      .image(0, 0, MERMAID_TEX_KEY, 'torsoHead')
      .setOrigin(118 / 256, 152 / 256)
      .setScale(invS);

    // Blink overlay right over her eye (local 28 + 8.5 = 36.5, -39 - 2.5 = -41.5)
    this.blinkOverlay = scene.add
      .image(36.5, -41.5, MERMAID_TEX_KEY, 'blinkEye')
      .setOrigin(0.5, 0.5)
      .setScale(invS)
      .setVisible(false);

    // 5. Flowing Upper Hair Layer
    this.hairTop = scene.add
      .image(16, -45, MERMAID_TEX_KEY, 'hairTop')
      .setOrigin(164 / 192, 58 / 128)
      .setScale(invS);

    // 6. Front Pearl-Tossing Arm + Glowing Held Pearl
    this.frontArmWrap = scene.add.container(18, -10);
    const frontArmImg = scene.add
      .image(0, 0, MERMAID_TEX_KEY, 'frontArm')
      .setOrigin(36 / 160, 56 / 112)
      .setScale(invS);

    this.heldPearlGlow = scene.add.circle(46, -9, 13, 0x9bf9ff, 0.42);
    this.heldPearl = scene.add
      .image(46, -9, 'pearl_gem')
      .setScale(0.11)
      .setTint(0xffb5f0);

    this.frontArmWrap.add([frontArmImg, this.heldPearlGlow, this.heldPearl]);

    this.container.add([
      this.hairBack,
      this.backArm,
      this.tailUpperWrap,
      this.torsoHead,
      this.blinkOverlay,
      this.hairTop,
      this.frontArmWrap,
    ]);
  }

  /** Trigger a graceful pearl-tossing arm gesture */
  public triggerTossGesture(): void {
    this.tossAnim = 1.0;
  }

  /** World position of her outstretched pearl-tossing hand */
  public getHandWorldPos(): { x: number; y: number } {
    const sc = this.container.scaleX;
    const bodyRad = Phaser.Math.DegToRad(this.container.angle);
    const armRad = Phaser.Math.DegToRad(this.frontArmWrap.angle);
    const localHandX = this.frontArmWrap.x + Math.cos(armRad) * 46 - Math.sin(armRad) * -9;
    const localHandY = this.frontArmWrap.y + Math.sin(armRad) * 46 + Math.cos(armRad) * -9;
    const rx = (localHandX * Math.cos(bodyRad) - localHandY * Math.sin(bodyRad)) * sc;
    const ry = (localHandX * Math.sin(bodyRad) + localHandY * Math.cos(bodyRad)) * sc;
    return { x: this.container.x + rx, y: this.container.y + ry };
  }

  public update(dt: number, t: number, vy: number): void {
    const wavePhase = t * 5.2;

    // 1. Progressive 3-segment S-wave tail & fluke undulation
    const seg1 = Math.sin(wavePhase) * 14;
    const seg2 = Math.sin(wavePhase - 0.85) * 20;
    const seg3 = Math.sin(wavePhase - 1.65) * 28;
    this.tailUpperWrap.setAngle(seg1 - 4);
    this.tailMidWrap.setAngle(seg2);
    this.tailFlukeWrap.setAngle(seg3);

    // 2. Flowing layered coral hair waves
    this.hairTop.setAngle(Math.sin(t * 4.4 - 0.5) * 9 - 2);
    this.hairTop.setScale(
      (1 / SUPERSAMPLE) * (1 + Math.sin(t * 3.8) * 0.045),
      1 / SUPERSAMPLE
    );
    this.hairBack.setAngle(Math.sin(t * 4.0 - 1.1) * 12 + 3);

    // 3. Gentle back arm rowing motion
    this.backArm.setAngle(Math.sin(t * 3.6 + 0.6) * 11);

    // 4. Front pearl-tossing arm gesture
    if (this.tossAnim > 0) {
      this.tossAnim = Math.max(0, this.tossAnim - dt * 3.2);
    }
    const tossSwing = Math.sin(this.tossAnim * Math.PI) * -28;
    const idleArm = Math.sin(t * 3.2) * 7;
    this.frontArmWrap.setAngle(idleArm + tossSwing);

    // Held pearl shimmers and hides briefly right after toss
    const showHeld = this.tossAnim < 0.35;
    this.heldPearl.setVisible(showHeld);
    this.heldPearlGlow.setVisible(showHeld);
    if (showHeld) {
      const pulse = 1 + Math.sin(t * 9) * 0.14;
      this.heldPearlGlow.setScale(pulse);
    }

    // 5. Subtle velocity-linked body pitch tilt + breathing
    const pitchTilt = Phaser.Math.Clamp(vy * 0.075, -14, 14) + Math.sin(wavePhase + 0.4) * 2.5;
    this.container.setAngle(pitchTilt);

    // 6. Periodic joyful blink
    if (this.blinkHold > 0) {
      this.blinkHold -= dt;
      if (this.blinkHold <= 0) {
        this.blinkOverlay.setVisible(false);
      }
    } else {
      this.blinkTimer -= dt;
      if (this.blinkTimer <= 0) {
        this.blinkTimer = Phaser.Math.FloatBetween(2.0, 3.8);
        this.blinkHold = 0.15;
        this.blinkOverlay.setVisible(true);
      }
    }

    // 7. Sparkling stardust & bubble trail streaming behind tail & hair
    this.trailTimer -= dt;
    if (this.trailTimer <= 0) {
      this.trailTimer = 0.085;
      const sc = this.container.scaleX;
      const tailX = this.container.x - 95 * sc + Phaser.Math.Between(-16, 16);
      const tailY = this.container.y + Phaser.Math.Between(-24, 24);
      const isSpark = Math.random() < 0.62;
      const p = this.scene.add
        .image(tailX, tailY, isSpark ? 'fx_spark' : 'fx_bubble')
        .setScale(isSpark ? Phaser.Math.FloatBetween(0.2, 0.36) : Phaser.Math.FloatBetween(0.22, 0.42))
        .setTint(
          Phaser.Utils.Array.GetRandom([0x9bf9ff, 0xffe66b, 0xff9ef0, 0x6bffd9, 0xffffff])
        )
        .setDepth(115);

      this.scene.tweens.add({
        targets: p,
        x: tailX - Phaser.Math.Between(18, 46),
        y: tailY + Phaser.Math.Between(-26, 12),
        angle: isSpark ? Phaser.Math.Between(-140, 140) : 0,
        alpha: 0,
        scale: 0.04,
        duration: Phaser.Math.Between(420, 680),
        ease: 'Quad.easeOut',
        onComplete: () => p.destroy(),
      });
    }
  }

  public destroy(): void {
    this.container.destroy();
  }
}
