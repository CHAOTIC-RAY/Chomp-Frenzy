(() => {
  var __create = Object.create;
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __getProtoOf = Object.getPrototypeOf;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __commonJS = (cb, mod) => function __require() {
    return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
    // If the importer is in node compatibility mode or this is not an ESM
    // file that has been converted to a CommonJS file using a Babel-
    // compatible transform (i.e. "__esModule" has not been set), then set
    // "default" to the CommonJS "module.exports" for node compatibility.
    isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
    mod
  ));

  // phaser-global:phaser
  var require_phaser = __commonJS({
    "phaser-global:phaser"(exports, module) {
      module.exports = window.Phaser;
    }
  });

  // src/main.ts
  var import_phaser10 = __toESM(require_phaser());

  // src/bossArt.ts
  var campaignBossTextures = [
    "boss_gull_captain",
    "boss_barracuda_bruiser",
    "boss_starfish_queen",
    "boss_slick_otter",
    "boss_madame_mora",
    "boss_hammerhead",
    "boss_orca_matriarch",
    "boss_sludge_gulper",
    "boss_squid_warden",
    "boss_lord_razorfin",
    "boss_crystal_leviathan",
    "boss_emperor_kraken"
  ];

  // src/scenes/BootScene.ts
  var import_phaser = __toESM(require_phaser());
  var BootScene = class extends import_phaser.default.Scene {
    constructor() {
      super("BootScene");
    }
    preload() {
      const { width, height } = this.scale;
      const dpr = getGameDpr();
      const bg = this.add.rectangle(width / 2, height / 2, width, height, 748431);
      const barW = 280 * dpr;
      const barH = 22 * dpr;
      const barBg = this.add.rectangle(width / 2, height / 2 + 24 * dpr, barW, barH, 405319).setStrokeStyle(4 * dpr, 269872);
      const barFill = this.add.rectangle(width / 2 - 134 * dpr, height / 2 + 24 * dpr, 4 * dpr, 14 * dpr, 16767053).setOrigin(0, 0.5);
      const title = this.add.text(width / 2, height / 2 - 22 * dpr, "CHOMP!", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "44px",
        color: "#FFE047",
        stroke: "#0B2340",
        strokeThickness: 8
      }).setOrigin(0.5).setResolution(dpr).setScale(dpr);
      this.load.on("progress", (val) => {
        barFill.width = Math.max(4 * dpr, 268 * dpr * val);
      });
      this.load.once("complete", () => {
        bg.destroy();
        barBg.destroy();
        barFill.destroy();
        title.destroy();
      });
      for (const key of campaignBossTextures) {
        this.load.image(key, "assets/bosses/" + key + ".webp");
      }
      this.load.spritesheet("living-reef", "assets/backgrounds/living-reef.webp", { frameWidth: 192, frameHeight: 192 });
      this.load.image("shipwreck_prop", "assets/sprites/shipwreck_prop.png");
      this.load.image("reef_far", "assets/backgrounds/reef_far.png");
      this.load.image("reef_mid", "assets/backgrounds/reef-shelf.webp");
      this.load.image("reef_map", "assets/backgrounds/lagoon-chart.webp");
      this.load.image("pip-portrait", "assets/sprites/pip-portrait.webp");
      for (const name of ["marlo", "pinch", "nova", "dot"]) {
        this.load.spritesheet("ally-" + name, "assets/swim/ally-" + name + ".webp", { frameWidth: 256, frameHeight: 208 });
      }
      for (const habitat of ["coral", "grass", "sponge", "sandstone"]) {
        this.load.image("bed-" + habitat, "assets/backgrounds/bed-" + habitat + ".webp");
      }
      this.load.image("player_fish", "assets/sprites/player_fish.png");
      this.load.image("minnow", "assets/sprites/minnow.png");
      this.load.image("seahorse", "assets/sprites/seahorse.png");
      this.load.image("clownfish", "assets/sprites/clownfish.png");
      this.load.image("powder_tang", "assets/sprites/powder_tang.png");
      this.load.image("butterflyfish", "assets/sprites/butterflyfish.png");
      this.load.image("lanternfish", "assets/sprites/lanternfish.png");
      this.load.image("angelfish", "assets/sprites/angelfish.png");
      this.load.image("pufferfish", "assets/sprites/pufferfish.png");
      this.load.image("lionfish", "assets/sprites/lionfish.png");
      this.load.image("electric_ray", "assets/sprites/electric_ray.png");
      this.load.image("octopus", "assets/sprites/octopus.png");
      this.load.image("barracuda", "assets/sprites/barracuda.png");
      this.load.image("swordfish", "assets/sprites/swordfish.png");
      this.load.image("shark", "assets/sprites/shark.png");
      this.load.image("fish_chromis", "assets/sprites/fish_chromis.png");
      this.load.image("mermaid_majestic", "assets/sprites/mermaid_majestic.png");
      for (const age of ["young", "adult"]) {
        const key = age + "-swooper";
        this.load.spritesheet(key, "assets/swim/" + key + ".webp", { frameWidth: 384, frameHeight: 384 });
      }
      this.load.image("pearl_gem", "assets/sprites/pearl_gem.png");
      this.load.image("chomp_logo", "assets/sprites/chomp_logo.png");
      this.load.spritesheet("seabed_clam", "assets/sprites/seabed_clam_4x1.png", {
        frameWidth: 512,
        frameHeight: 512
      });
      this.load.spritesheet("pearl_chest", "assets/sprites/pearl_chest_4x1.png", {
        frameWidth: 1024,
        frameHeight: 1024
      });
      this.load.spritesheet("powerups", "assets/sprites/powerups_4x1.png", {
        frameWidth: 256,
        frameHeight: 256
      });
      this.load.spritesheet("hats", "assets/sprites/hats_4x1.png", {
        frameWidth: 512,
        frameHeight: 512
      });
      this.load.spritesheet("player_swim", "assets/swim/pip-swim.webp", {
        frameWidth: 512,
        frameHeight: 512
      });
      this.load.spritesheet("player_chomp", "assets/sprites/player_chomp_8x4.png", {
        frameWidth: 512,
        frameHeight: 512
      });
      this.load.audio("bgm_reef", "assets/audio/bgm_reef.mp3");
      this.load.audio("sfx_chomp", "assets/audio/sfx_chomp.wav");
      this.load.audio("sfx_chime", "assets/audio/sfx_chime.wav");
      this.load.audio("sfx_dash", "assets/audio/sfx_dash.wav");
      this.load.audio("sfx_powerup", "assets/audio/sfx_powerup.wav");
      this.load.audio("sfx_grow", "assets/audio/sfx_grow.wav");
      this.load.audio("sfx_hurt", "assets/audio/sfx_hurt.wav");
      this.load.audio("sfx_boom", "assets/audio/sfx_boom.wav");
      this.load.audio("sfx_click", "assets/audio/sfx_click.wav");
    }
    create() {
      this.createProceduralTextures();
      this.createAnimations();
      this.scene.start("ReefScene");
    }
    createProceduralTextures() {
      if (!this.textures.exists("fx_bubble")) {
        const g = this.add.graphics();
        g.fillStyle(12384255, 0.35);
        g.fillCircle(24, 24, 20);
        g.lineStyle(3, 16777215, 0.85);
        g.strokeCircle(24, 24, 20);
        g.fillStyle(16777215, 0.9);
        g.fillEllipse(17, 15, 10, 6);
        g.generateTexture("fx_bubble", 48, 48);
        g.destroy();
      }
      if (!this.textures.exists("fx_stun_orb")) {
        const canvasTex = this.textures.createCanvas("fx_stun_orb", 64, 64);
        if (canvasTex) {
          const ctx = canvasTex.context;
          ctx.clearRect(0, 0, 64, 64);
          const grad = ctx.createRadialGradient(32, 32, 4, 32, 32, 28);
          grad.addColorStop(0, "#FFFFFF");
          grad.addColorStop(0.45, "#59F8FF");
          grad.addColorStop(0.85, "#199BFF");
          grad.addColorStop(1, "rgba(25, 155, 255, 0)");
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(32, 32, 28, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "#FFE65C";
          ctx.strokeStyle = "#0B2340";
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
      if (!this.textures.exists("fx_spark")) {
        const g = this.add.graphics();
        g.fillStyle(16773494, 1);
        g.lineStyle(3, 729920, 1);
        const cx = 24;
        const cy = 24;
        const pts = [];
        for (let i = 0; i < 10; i++) {
          const a = i * Math.PI / 5 - Math.PI / 2;
          const r = i % 2 === 0 ? 18 : 8;
          pts.push(new import_phaser.default.Math.Vector2(cx + Math.cos(a) * r, cy + Math.sin(a) * r));
        }
        g.fillPoints(pts, true);
        g.strokePoints(pts, true);
        g.generateTexture("fx_spark", 48, 48);
        g.destroy();
      }
      if (!this.textures.exists("fx_whirlpool")) {
        const canvasTex = this.textures.createCanvas("fx_whirlpool", 256, 256);
        if (canvasTex) {
          const ctx = canvasTex.context;
          ctx.clearRect(0, 0, 256, 256);
          const cx = 128;
          const cy = 128;
          const grad = ctx.createRadialGradient(cx, cy, 8, cx, cy, 120);
          grad.addColorStop(0, "rgba(6, 52, 92, 0.72)");
          grad.addColorStop(0.45, "rgba(34, 198, 232, 0.38)");
          grad.addColorStop(1, "rgba(125, 245, 255, 0)");
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(cx, cy, 120, 0, Math.PI * 2);
          ctx.fill();
          for (let arm = 0; arm < 4; arm++) {
            ctx.beginPath();
            const baseAngle = arm * Math.PI / 2;
            for (let t = 0; t <= 44; t++) {
              const frac = t / 44;
              const r = 10 + frac * 106;
              const a = baseAngle + frac * Math.PI * 2.15;
              const x = cx + Math.cos(a) * r;
              const y = cy + Math.sin(a) * r;
              if (t === 0) ctx.moveTo(x, y);
              else ctx.lineTo(x, y);
            }
            ctx.strokeStyle = arm % 2 === 0 ? "rgba(220, 252, 255, 0.85)" : "rgba(84, 224, 255, 0.65)";
            ctx.lineWidth = 7;
            ctx.lineCap = "round";
            ctx.stroke();
          }
          canvasTex.refresh();
        }
      }
      const drawHeart = (key, fillHex) => {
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
        ctx.strokeStyle = "#0B2340";
        ctx.stroke();
        if (fillHex !== "#3A5872") {
          ctx.fillStyle = "rgba(255,255,255,0.65)";
          ctx.beginPath();
          ctx.ellipse(15, 16, 4.5, 2.8, -0.5, 0, Math.PI * 2);
          ctx.fill();
        }
        canvasTex.refresh();
      };
      drawHeart("ui_heart", "#FF567D");
      drawHeart("ui_heart_empty", "#3A5872");
      const drawStar = (key, fillHex, shine) => {
        if (this.textures.exists(key)) return;
        const canvasTex = this.textures.createCanvas(key, 48, 48);
        if (!canvasTex) return;
        const ctx = canvasTex.context;
        ctx.clearRect(0, 0, 48, 48);
        ctx.beginPath();
        for (let i = 0; i < 10; i++) {
          const a = i * Math.PI / 5 - Math.PI / 2;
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
        ctx.strokeStyle = "#0B2340";
        ctx.lineJoin = "round";
        ctx.stroke();
        if (shine) {
          ctx.fillStyle = "rgba(255,255,255,0.75)";
          ctx.beginPath();
          ctx.ellipse(21, 18, 4, 2.4, -0.4, 0, Math.PI * 2);
          ctx.fill();
        }
        canvasTex.refresh();
      };
      drawStar("ui_star_gold", "#FFE047", true);
      drawStar("ui_star_dim", "#2C4D6B", false);
      if (!this.textures.exists("ui_lock")) {
        const canvasTex = this.textures.createCanvas("ui_lock", 48, 48);
        if (canvasTex) {
          const ctx = canvasTex.context;
          ctx.clearRect(0, 0, 48, 48);
          ctx.strokeStyle = "#0B2340";
          ctx.lineWidth = 7;
          ctx.beginPath();
          ctx.arc(24, 19, 9, Math.PI, 0);
          ctx.stroke();
          ctx.strokeStyle = "#B8D4E8";
          ctx.lineWidth = 3.5;
          ctx.beginPath();
          ctx.arc(24, 19, 9, Math.PI, 0);
          ctx.stroke();
          ctx.fillStyle = "#7AA1BE";
          ctx.strokeStyle = "#0B2340";
          ctx.lineWidth = 3.5;
          ctx.beginPath();
          ctx.roundRect(12, 20, 24, 20, 6);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = "#0B2340";
          ctx.beginPath();
          ctx.arc(24, 29, 3.2, 0, Math.PI * 2);
          ctx.fill();
          canvasTex.refresh();
        }
      }
      if (!this.textures.exists("ui_growth_pearl")) {
        const canvasTex = this.textures.createCanvas("ui_growth_pearl", 48, 48);
        if (canvasTex) {
          const ctx = canvasTex.context;
          ctx.clearRect(0, 0, 48, 48);
          const halo = ctx.createRadialGradient(24, 24, 8, 24, 24, 23);
          halo.addColorStop(0, "rgba(255, 255, 255, 0.55)");
          halo.addColorStop(1, "rgba(180, 244, 255, 0)");
          ctx.fillStyle = halo;
          ctx.beginPath();
          ctx.arc(24, 24, 23, 0, Math.PI * 2);
          ctx.fill();
          const grad = ctx.createRadialGradient(18, 17, 2, 24, 24, 16);
          grad.addColorStop(0, "#FFFFFF");
          grad.addColorStop(0.6, "#ECFAFF");
          grad.addColorStop(1, "#B3E3F5");
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(24, 24, 15, 0, Math.PI * 2);
          ctx.fill();
          ctx.lineWidth = 3.5;
          ctx.strokeStyle = "#0B2340";
          ctx.stroke();
          ctx.fillStyle = "#FFFFFF";
          ctx.beginPath();
          ctx.ellipse(18, 17, 4.5, 2.8, -0.5, 0, Math.PI * 2);
          ctx.fill();
          canvasTex.refresh();
        }
      }
      if (!this.textures.exists("ui_alert_bang")) {
        const canvasTex = this.textures.createCanvas("ui_alert_bang", 48, 56);
        if (canvasTex) {
          const ctx = canvasTex.context;
          ctx.clearRect(0, 0, 48, 56);
          ctx.lineJoin = "round";
          ctx.lineCap = "round";
          ctx.beginPath();
          ctx.moveTo(18, 8);
          ctx.lineTo(30, 8);
          ctx.lineTo(27, 33);
          ctx.lineTo(21, 33);
          ctx.closePath();
          ctx.lineWidth = 7;
          ctx.strokeStyle = "#0B2340";
          ctx.stroke();
          ctx.fillStyle = "#FF5A72";
          ctx.fill();
          ctx.fillStyle = "rgba(255,255,255,0.45)";
          ctx.fillRect(20, 11, 4, 14);
          ctx.beginPath();
          ctx.arc(24, 45, 5.5, 0, Math.PI * 2);
          ctx.lineWidth = 7;
          ctx.strokeStyle = "#0B2340";
          ctx.stroke();
          ctx.fillStyle = "#FF5A72";
          ctx.fill();
          canvasTex.refresh();
        }
      }
    }
    createAnimations() {
      if (!this.anims.exists("player-swim")) {
        this.anims.create({
          key: "player-swim",
          frames: this.anims.generateFrameNumbers("player_swim", { start: 2, end: 15 }),
          frameRate: 12,
          repeat: -1
        });
      }
      if (!this.anims.exists("player-chomp")) {
        this.anims.create({
          key: "player-chomp",
          frames: this.anims.generateFrameNumbers("player_chomp", {
            frames: [5, 7, 9, 11, 13, 15]
          }),
          frameRate: 18,
          repeat: 0
        });
      }
    }
  };

  // src/fishContact.ts
  var cells = 40;
  var silhouettes = /* @__PURE__ */ new WeakMap();
  var sampler = null;
  function silhouette(frame) {
    const cached = silhouettes.get(frame);
    if (cached) return cached;
    if (!sampler) {
      const canvas = document.createElement("canvas");
      canvas.width = canvas.height = cells;
      sampler = canvas.getContext("2d", { willReadFrequently: true });
    }
    sampler.clearRect(0, 0, cells, cells);
    sampler.drawImage(
      frame.source.image,
      frame.cutX,
      frame.cutY,
      frame.cutWidth,
      frame.cutHeight,
      0,
      0,
      cells,
      cells
    );
    const pixels = sampler.getImageData(0, 0, cells, cells).data;
    const mask = new Uint8Array(cells * cells);
    let left = cells, right = -1, top = cells, bottom = -1, filled = 0;
    for (let i = 0; i < mask.length; i++) {
      if (pixels[4 * i + 3] < 96) continue;
      mask[i] = 1;
      const x = i % cells, y = Math.floor(i / cells);
      left = Math.min(left, x);
      right = Math.max(right, x);
      top = Math.min(top, y);
      bottom = Math.max(bottom, y);
      filled++;
    }
    const shape = {
      mask,
      width: Math.max(0, right - left + 1) / cells,
      height: Math.max(0, bottom - top + 1) / cells,
      area: filled / (cells * cells)
    };
    silhouettes.set(frame, shape);
    return shape;
  }
  function smallerPrey(hunter, prey) {
    const h = silhouette(hunter.frame), p = silhouette(prey.frame);
    const hunterSpan = Math.max(h.width * hunter.displayWidth, h.height * hunter.displayHeight);
    const preySpan = Math.max(p.width * prey.displayWidth, p.height * prey.displayHeight);
    return p.area > 0 && preySpan <= hunterSpan * 0.95 && p.area * prey.displayWidth * prey.displayHeight < h.area * hunter.displayWidth * hunter.displayHeight;
  }
  function worldMask(sprite, reach) {
    const { mask } = silhouette(sprite.frame);
    const cos = Math.cos(sprite.rotation), sin = Math.sin(sprite.rotation);
    const w = sprite.displayWidth * reach, h = sprite.displayHeight * reach;
    return (x, y) => {
      const dx = x - sprite.x, dy = y - sprite.y;
      const u = Math.floor((sprite.originX + (cos * dx + sin * dy) / w * (sprite.flipX ? -1 : 1)) * cells);
      const v = Math.floor((sprite.originY + (cos * dy - sin * dx) / h * (sprite.flipY ? -1 : 1)) * cells);
      return u >= 0 && u < cells && v >= 0 && v < cells && mask[v * cells + u] === 1;
    };
  }
  function fishTouch(a, b, biteReach = 1) {
    const radius = (Math.hypot(a.displayWidth, a.displayHeight) * biteReach + Math.hypot(b.displayWidth, b.displayHeight)) / 2;
    if (Math.abs(a.x - b.x) > radius || Math.abs(a.y - b.y) > radius) return false;
    const p = a.getBounds(), q = b.getBounds();
    const growX = p.width * (biteReach - 1) / 2, growY = p.height * (biteReach - 1) / 2;
    const left = Math.max(p.left - growX, q.left), top = Math.max(p.top - growY, q.top);
    const right = Math.min(p.right + growX, q.right), bottom = Math.min(p.bottom + growY, q.bottom);
    if (left >= right || top >= bottom) return false;
    const inPlayer = worldMask(a, biteReach), inFish = worldMask(b, 1);
    const step = Math.max(1, Math.min(5, a.displayHeight / 20, b.displayHeight / 20));
    for (let y = top + Math.min(step, bottom - top) / 2; y < bottom; y += step) {
      for (let x = left + Math.min(step, right - left) / 2; x < right; x += step) {
        if (inPlayer(x, y) && inFish(x, y)) return true;
      }
    }
    return false;
  }

  // src/reefCompanion.ts
  var import_phaser2 = __toESM(require_phaser());

  // src/storyCampaign.ts
  var STORY_MAPS = [
    {
      mapId: 1,
      title: "Sunlit Lagoon",
      subtitle: "Pip's Quiet Home",
      story: "Pip's quiet home. Pip must grow up fast when a mysterious trawler tears the school apart. Pip is the only one who escapes.",
      badgeColor: "#4EE1FF",
      mapTintHex: 336955,
      bgTextureKey: "reef_far",
      farTint: 16777215,
      midTint: 16777215,
      midAlpha: 0.9,
      beamColor: 16775096,
      bubbleTint: 12384255,
      biomeFish: ["minnow", "seahorse", "clownfish", "powder_tang", "butterflyfish", "pufferfish", "barracuda"],
      allowBreach: true,
      boss: {
        id: "boss_gull_captain",
        name: "GULL CAPTAIN",
        subtitle: "Lagoon Sky Raider",
        textureKey: "boss_gull_captain",
        attackStyle: "feather_volley",
        maxHp: 4,
        targetHeightPx: 174,
        opaqueHeightPx: 318,
        opaqueWidthPx: 448,
        pearlReward: 12,
        patrolSpeed: 175,
        chargeSpeed: 500
      }
    },
    {
      mapId: 2,
      title: "Seagrass Meadows",
      subtitle: "Marlo's Whispering Shallows",
      story: "Pip meets Marlo, a nervous seahorse who saw where the net went. Marlo needs help finding his missing family and trades what he knows for Pip's protection.",
      badgeColor: "#6BFF8A",
      mapTintHex: 537386,
      bgTextureKey: "bg_kelp",
      farTint: 14221296,
      midTint: 9369032,
      midAlpha: 0.42,
      beamColor: 13172702,
      bubbleTint: 10944478,
      biomeFish: ["minnow", "seahorse", "clownfish", "butterflyfish", "powder_tang", "octopus", "barracuda"],
      allowBreach: true,
      boss: {
        id: "boss_barracuda_bruiser",
        name: "BARRACUDA BRUISER",
        subtitle: "Meadow Enforcer",
        textureKey: "boss_barracuda_bruiser",
        attackStyle: "shield_jaw_dash",
        maxHp: 4,
        targetHeightPx: 170,
        opaqueHeightPx: 188,
        opaqueWidthPx: 361,
        pearlReward: 14,
        patrolSpeed: 215,
        chargeSpeed: 560
      }
    },
    {
      mapId: 3,
      title: "Coral Reef",
      subtitle: "The Fading Atoll",
      story: "The reef is losing its color. Old Pinch, a grumpy hermit crab, reveals the Tide Pearl has been stolen, which is why the ocean is dying.",
      badgeColor: "#FF85A1",
      mapTintHex: 3872816,
      bgTextureKey: "bg_lagoon",
      farTint: 16770284,
      midTint: 16757704,
      midAlpha: 0.38,
      beamColor: 16769224,
      bubbleTint: 16765152,
      biomeFish: ["minnow", "clownfish", "powder_tang", "butterflyfish", "angelfish", "pufferfish", "lionfish", "barracuda"],
      allowBreach: true,
      boss: {
        id: "boss_starfish_queen",
        name: "STARFISH QUEEN",
        subtitle: "Crown-of-Thorns Tyrant",
        textureKey: "boss_starfish_queen",
        attackStyle: "starburst_spikes",
        maxHp: 5,
        targetHeightPx: 188,
        opaqueHeightPx: 302,
        opaqueWidthPx: 448,
        pearlReward: 16,
        patrolSpeed: 185,
        chargeSpeed: 540
      }
    },
    {
      mapId: 4,
      title: "Kelp Forest",
      subtitle: "Shadow of the Otter Gang",
      story: "Cold currents have driven hungry predators into the forest. Lord Razorfin hired an otter gang to watch the waters, and Pip must sneak past them for proof.",
      badgeColor: "#48E59B",
      mapTintHex: 404258,
      bgTextureKey: "bg_kelp",
      farTint: 10940616,
      midTint: 5687694,
      midAlpha: 0.48,
      beamColor: 11730895,
      bubbleTint: 10420176,
      biomeFish: ["minnow", "seahorse", "powder_tang", "angelfish", "lionfish", "electric_ray", "swordfish", "barracuda"],
      allowBreach: false,
      boss: {
        id: "boss_slick_otter",
        name: "SLICK THE OTTER BOSS",
        subtitle: "Kelp Gang Leader",
        textureKey: "boss_slick_otter",
        attackStyle: "zigzag_ambush",
        maxHp: 5,
        targetHeightPx: 186,
        opaqueHeightPx: 318,
        opaqueWidthPx: 448,
        pearlReward: 18,
        patrolSpeed: 205,
        chargeSpeed: 575
      }
    },
    {
      mapId: 5,
      title: "Sunken Shipwreck",
      subtitle: "Inside the Rotting Trawler",
      story: "Inside the rotting trawler, Pip uncovers the captain's log proving Lord Razorfin paid humans and sea creatures to herd schools into the deep.",
      badgeColor: "#FFBA47",
      mapTintHex: 3350538,
      bgTextureKey: "bg_shipwreck",
      farTint: 16770237,
      midTint: 14264428,
      midAlpha: 0.28,
      beamColor: 16771230,
      bubbleTint: 16773299,
      biomeFish: ["minnow", "clownfish", "pufferfish", "lanternfish", "octopus", "lionfish", "electric_ray", "barracuda", "shark"],
      allowBreach: false,
      hasShipwreckProp: true,
      boss: {
        id: "boss_madame_mora",
        name: "MADAME MORA",
        subtitle: "Electric Wreck Octopus",
        textureKey: "boss_madame_mora",
        attackStyle: "electric_ink_coils",
        maxHp: 5,
        targetHeightPx: 196,
        opaqueHeightPx: 302,
        opaqueWidthPx: 448,
        pearlReward: 20,
        patrolSpeed: 195,
        chargeSpeed: 585
      }
    },
    {
      mapId: 6,
      title: "Open Ocean",
      subtitle: "The Great Tuna Migration",
      story: "Pip joins a tuna migration traveling toward the Abyss. It's a race against time, and against sharks that hunt the weak and the slow.",
      badgeColor: "#4BA3FF",
      mapTintHex: 401479,
      bgTextureKey: "bg_clockwork",
      farTint: 10082047,
      midTint: 6074111,
      midAlpha: 0.24,
      beamColor: 11069183,
      bubbleTint: 12119295,
      biomeFish: ["minnow", "powder_tang", "butterflyfish", "angelfish", "electric_ray", "swordfish", "barracuda", "shark"],
      allowBreach: true,
      boss: {
        id: "boss_hammerhead",
        name: "HAMMERHEAD HUNTER",
        subtitle: "Open-Sea Apex Stalker",
        textureKey: "boss_hammerhead",
        attackStyle: "shockwave_jaw_charge",
        maxHp: 5,
        targetHeightPx: 198,
        opaqueHeightPx: 263,
        opaqueWidthPx: 363,
        pearlReward: 22,
        patrolSpeed: 215,
        chargeSpeed: 610
      }
    },
    {
      mapId: 7,
      title: "Frozen Waters",
      subtitle: "Nova's Glacial Shortcut",
      story: "The missing Tide Pearl has turned the sea to ice. Pip meets Nova, a kind narwhal who knows a hidden path to the trench, patrolled by orcas serving Lord Razorfin.",
      badgeColor: "#9BF9FF",
      mapTintHex: 798794,
      bgTextureKey: "bg_ruins",
      farTint: 13169919,
      midTint: 10218239,
      midAlpha: 0.34,
      beamColor: 14679039,
      bubbleTint: 15137791,
      biomeFish: ["minnow", "seahorse", "powder_tang", "lanternfish", "pufferfish", "electric_ray", "swordfish", "shark"],
      allowBreach: true,
      boss: {
        id: "boss_orca_matriarch",
        name: "ORCA MATRIARCH",
        subtitle: "Glacial Pack Commander",
        textureKey: "boss_orca_matriarch",
        attackStyle: "ice_ram_shards",
        maxHp: 6,
        targetHeightPx: 204,
        opaqueHeightPx: 302,
        opaqueWidthPx: 448,
        pearlReward: 24,
        patrolSpeed: 210,
        chargeSpeed: 615
      }
    },
    {
      mapId: 8,
      title: "Toxic Dumping Grounds",
      subtitle: "Factory Ship Wasteland",
      story: "Lord Razorfin's factory ships poison the water and twist sea life into mutated enforcers. Pip's captured school-mate Dot is held here.",
      badgeColor: "#A6FF4D",
      mapTintHex: 1715720,
      bgTextureKey: "bg_trench",
      farTint: 12120184,
      midTint: 8047675,
      midAlpha: 0.34,
      beamColor: 12779371,
      bubbleTint: 13172610,
      biomeFish: ["minnow", "lanternfish", "pufferfish", "lionfish", "octopus", "electric_ray", "barracuda", "shark"],
      allowBreach: false,
      hasShipwreckProp: true,
      boss: {
        id: "boss_sludge_gulper",
        name: "SLUDGE GULPER",
        subtitle: "Mutated Waste Behemoth",
        textureKey: "boss_sludge_gulper",
        attackStyle: "toxic_sludge_lob",
        maxHp: 6,
        targetHeightPx: 206,
        opaqueHeightPx: 318,
        opaqueWidthPx: 448,
        pearlReward: 26,
        patrolSpeed: 200,
        chargeSpeed: 600
      }
    },
    {
      mapId: 9,
      title: "The Abyss",
      subtitle: "Total Deep-Sea Darkness",
      story: "Total darkness, enormous creatures, and the stolen school locked in cages. Pip is finally strong enough to survive where only glowing creatures give light.",
      badgeColor: "#C58CFF",
      mapTintHex: 1182259,
      bgTextureKey: "bg_abyss",
      farTint: 13156607,
      midTint: 7366860,
      midAlpha: 0.28,
      beamColor: 7596287,
      bubbleTint: 11050239,
      biomeFish: ["minnow", "lanternfish", "lionfish", "electric_ray", "octopus", "swordfish", "barracuda", "shark"],
      allowBreach: false,
      hasThermalVents: true,
      boss: {
        id: "boss_squid_warden",
        name: "GIANT SQUID WARDEN",
        subtitle: "Keeper of the Deep Cages",
        textureKey: "boss_squid_warden",
        attackStyle: "tentacle_ink_sweep",
        maxHp: 6,
        targetHeightPx: 208,
        opaqueHeightPx: 199,
        opaqueWidthPx: 320,
        pearlReward: 28,
        patrolSpeed: 205,
        chargeSpeed: 620
      }
    },
    {
      mapId: 10,
      title: "Lord Razorfin's Lair",
      subtitle: "The Final Showdown",
      story: "Pip leads every ally met along the way\u2014Marlo, Old Pinch, Nova, the tuna, Dot, and the rescued school\u2014against Lord Razorfin to retake the Tide Pearl!",
      badgeColor: "#FF5C8A",
      mapTintHex: 3344406,
      bgTextureKey: "bg_thermal",
      farTint: 16757698,
      midTint: 13387626,
      midAlpha: 0.28,
      beamColor: 16749680,
      bubbleTint: 16752322,
      biomeFish: ["minnow", "lanternfish", "pufferfish", "lionfish", "electric_ray", "octopus", "swordfish", "barracuda", "shark"],
      allowBreach: false,
      hasThermalVents: true,
      boss: {
        id: "boss_lord_razorfin",
        name: "LORD RAZORFIN",
        subtitle: "Tyrant of the Stolen Tide Pearl",
        textureKey: "boss_lord_razorfin",
        attackStyle: "razorfin_multiphase",
        maxHp: 7,
        targetHeightPx: 222,
        opaqueHeightPx: 302,
        opaqueWidthPx: 448,
        pearlReward: 40,
        patrolSpeed: 225,
        chargeSpeed: 650
      }
    },
    {
      mapId: 11,
      title: "Crystal Caverns",
      subtitle: "The Shimmering Rift",
      story: "Beyond the lair lies a hidden crystal gorge glowing with fragments of the Tide Pearl! Pip dives into the prism caves to gather the lost shards.",
      badgeColor: "#7CF8FF",
      mapTintHex: 732234,
      bgTextureKey: "bg_ruins",
      farTint: 13694975,
      midTint: 8186111,
      midAlpha: 0.34,
      beamColor: 12122367,
      bubbleTint: 13958143,
      biomeFish: ["minnow", "lanternfish", "powder_tang", "angelfish", "pufferfish", "electric_ray", "swordfish", "barracuda", "shark"],
      allowBreach: false,
      hasThermalVents: true,
      boss: {
        id: "boss_crystal_leviathan",
        name: "CRYSTAL LEVIATHAN",
        subtitle: "Prism Rift Guardian",
        textureKey: "boss_crystal_leviathan",
        attackStyle: "crystal_fan",
        maxHp: 7,
        targetHeightPx: 218,
        opaqueHeightPx: 302,
        opaqueWidthPx: 448,
        pearlReward: 34,
        patrolSpeed: 225,
        chargeSpeed: 650
      }
    },
    {
      mapId: 12,
      title: "Sunken Citadel",
      subtitle: "Crown of the Ancient Sea",
      story: "In the legendary Sunken Citadel, ancient tide-engines wait for the restored Pearl. Pip must pass the final guardian trials to awaken the Golden Current!",
      badgeColor: "#FFD84D",
      mapTintHex: 1713733,
      bgTextureKey: "bg_clockwork",
      farTint: 16772802,
      midTint: 9226495,
      midAlpha: 0.3,
      beamColor: 16771220,
      bubbleTint: 16773826,
      biomeFish: ["minnow", "seahorse", "clownfish", "angelfish", "lionfish", "octopus", "electric_ray", "swordfish", "barracuda", "shark"],
      allowBreach: true,
      hasShipwreckProp: true,
      hasThermalVents: true,
      boss: {
        id: "boss_emperor_kraken",
        name: "EMPEROR KRAKEN",
        subtitle: "Ancient Citadel Sovereign",
        textureKey: "boss_emperor_kraken",
        attackStyle: "kraken_crosscurrent",
        maxHp: 8,
        targetHeightPx: 226,
        opaqueHeightPx: 199,
        opaqueWidthPx: 320,
        pearlReward: 50,
        patrolSpeed: 235,
        chargeSpeed: 675
      }
    }
  ];
  var MAP_STAGES = {
    // MAP 1: SUNLIT LAGOON
    1: [
      {
        name: "First Bite",
        story: "Pip hatches in the warm shallows and learns to eat drifting plankton.",
        scene: "hatch_plankton",
        beats: [
          { speaker: "NARRATOR", text: "At first light, Pip poked his nose into the current. Something tiny drifted past, bright as a star.", mood: "calm", cameraZoom: 1 },
          { speaker: "PIP", text: "Come back, little spark. I haven\u2019t had breakfast yet.", mood: "calm", cameraZoom: 1.08 }
        ]
      },
      {
        name: "Playground",
        story: "Pip races school friends through the shallows and practices growing bigger.",
        scene: "school_race",
        beats: [
          { speaker: "PIP", text: "Cove! First one through the arch gets to pick the next race.", mood: "calm", cameraZoom: 1 },
          { speaker: "NARRATOR", text: "Pip followed the silver bubbles. His friend was already turning to see if he\u2019d kept up.", mood: "calm", cameraZoom: 1.06 }
        ]
      },
      {
        name: "Shadow Overhead",
        story: "A strange hulking shadow passes over the lagoon and every fish goes quiet.",
        scene: "trawler_shadow",
        beats: [
          { speaker: "NARRATOR", text: "The shadow reached the reef before the sound did. Even the shrimp stopped clicking.", mood: "mystery", cameraZoom: 1 },
          { speaker: "PIP", text: "Stay close. I can\u2019t see who\u2019s at the back.", mood: "tense", cameraZoom: 1.1 }
        ]
      },
      {
        name: "The Net Falls",
        story: "Chaos! Dodge the giant trawler net and the panicking crowd.",
        scene: "net_chaos",
        beats: [
          { speaker: "NARRATOR", text: "A rope brushed Pip\u2019s cheek. Beyond it, the whole school rose together.", mood: "action", cameraZoom: 1.05 },
          { speaker: "PIP", text: "This way! There\u2019s a hole by the knot. Can you hear me?", mood: "action", cameraZoom: 1.12 }
        ]
      },
      {
        name: "Left Behind",
        story: "Pip searches the quiet lagoon and finds the reef completely empty.",
        scene: "empty_lagoon",
        beats: [
          { speaker: "NARRATOR", text: "The arch was just where they\u2019d left it. Nobody came through.", mood: "mystery", cameraZoom: 1 },
          { speaker: "PIP", text: "I know which way the rope went.", mood: "tense", cameraZoom: 1.08 }
        ]
      },
      {
        name: "Crab Patrol",
        story: "Hungry crabs and swooping gulls close in on the lone survivor.",
        scene: "crab_gull_patrol",
        beats: [
          { speaker: "NARRATOR", text: "A crab walked sideways into the empty channel. Above it, two wings held still.", mood: "tense", cameraZoom: 1.02 },
          { speaker: "PIP", text: "One eye on the sand. One eye on the sky.", mood: "action", cameraZoom: 1.09 }
        ]
      },
      {
        name: "Boss: Gull Captain",
        story: "Defeat the Gull Captain to escape the lagoon and uncover a torn net scrap stamped with a razor-fin symbol.",
        scene: "boss_gull",
        isBoss: true,
        beats: [
          { speaker: "GULL CAPTAIN", text: "Your school went up in the net. Swim between my feathers if you want to follow.", mood: "action", cameraZoom: 1.04 },
          { speaker: "NARRATOR", text: "A scrap of net caught on the coral. The knot carried a mark shaped like a fin.", mood: "tense", cameraZoom: 1.12 }
        ]
      }
    ],
    // MAP 2: SEAGRASS MEADOWS
    2: [
      {
        name: "Whispering Grass",
        story: "Pip meets Marlo, a nervous seahorse who hides at every rustle in the seagrass.",
        scene: "marlo_grass",
        beats: [
          { speaker: "MARLO", text: "Your friend slipped out of the net. He's been hiding under my leaf all night.", mood: "mystery", cameraZoom: 1 },
          { speaker: "PIP", text: "Cove! I went back to the arch for you. Come on, Marlo. There's room for three.", mood: "calm", cameraZoom: 1.08 }
        ]
      },
      {
        name: "Jelly Drift",
        story: "Weave past glowing stinging jellyfish drifting on the meadow tide.",
        scene: "jelly_drift",
        beats: [
          { speaker: "MARLO", text: "Wait for the bells to close. See that gap?", mood: "tense", cameraZoom: 1 },
          { speaker: "PIP", text: "I see two. You take the wide one.", mood: "action", cameraZoom: 1.08 }
        ]
      },
      {
        name: "Marlo's Map",
        story: "Collect shimmering shells that piece together Marlo\u2019s hand-drawn route map.",
        scene: "shell_map",
        beats: [
          { speaker: "MARLO", text: "I scratched our route into shells. The tide took them apart.", mood: "calm", cameraZoom: 1 },
          { speaker: "NARRATOR", text: "Two broken edges fitted together. A channel appeared between them.", mood: "mystery", cameraZoom: 1.07 }
        ]
      },
      {
        name: "The Empty Nest",
        story: "Pip and Marlo find Marlo\u2019s abandoned seagrass home.",
        scene: "empty_nest",
        beats: [
          { speaker: "MARLO", text: "This is my door. I used to have to squeeze past everybody.", mood: "mystery", cameraZoom: 1.02 },
          { speaker: "PIP", text: "Take your time, Marlo. I'll wait outside.", mood: "calm", cameraZoom: 1.08 }
        ]
      },
      {
        name: "Snapper Ambush",
        story: "A gang of territorial snappers guards the narrow exit out of the meadow.",
        scene: "snapper_ambush",
        beats: [
          { speaker: "MARLO", text: "The snappers always watch the wide channel.", mood: "action", cameraZoom: 1.04 },
          { speaker: "PIP", text: "Good. I like the little one.", mood: "action", cameraZoom: 1.1 }
        ]
      },
      {
        name: "Night in the Meadow",
        story: "Hide among the dark blades from glowing nocturnal hunters.",
        scene: "night_meadow",
        beats: [
          { speaker: "NARRATOR", text: "In the dark, each blade of grass cast two shadows. One of them moved.", mood: "tense", cameraZoom: 1 },
          { speaker: "MARLO", text: "Pip? If that's your fin, wiggle it twice.", mood: "mystery", cameraZoom: 1.08 }
        ]
      },
      {
        name: "Boss: Barracuda Bruiser",
        story: "Beat the Barracuda Bruiser to uncover a trail of bleached, lifeless water leading to the reef.",
        scene: "boss_barracuda",
        isBoss: true,
        beats: [
          { speaker: "BARRACUDA BRUISER", text: "Come out of the grass. Once my jaw guard locks, I'm coming straight through.", mood: "action", cameraZoom: 1.05 },
          { speaker: "NARRATOR", text: "Beyond the barracuda's patrol, the green water faded to chalk.", mood: "tense", cameraZoom: 1.12 }
        ]
      }
    ],
    // MAP 3: CORAL REEF
    3: [
      {
        name: "Fading Colors",
        story: "Pip arrives at the once-vibrant reef, now turning pale and silent.",
        scene: "bleaching_reef",
        beats: [
          { speaker: "NARRATOR", text: "The coral still had all its branches. Only the color had gone.", mood: "mystery", cameraZoom: 1 },
          { speaker: "PIP", text: "Marlo, was it like this on your map?", mood: "tense", cameraZoom: 1.08 }
        ]
      },
      {
        name: "Old Pinch",
        story: "Meet Old Pinch, a grumpy hermit crab who barks orders and reveals the stolen Tide Pearl.",
        scene: "old_pinch",
        beats: [
          { speaker: "OLD PINCH", text: "Mind the little pink tip. That's the last living bit on this branch.", mood: "tense", cameraZoom: 1.03 },
          { speaker: "OLD PINCH", text: "When they took the Tide Pearl, the color went with it.", mood: "action", cameraZoom: 1.1 }
        ]
      },
      {
        name: "Pearl Legends",
        story: "Collect glowing coral fragments that reveal the ancient history of the Tide Pearl.",
        scene: "pearl_legends",
        beats: [
          { speaker: "OLD PINCH", text: "Hold that piece against the light. Turn it. There.", mood: "mystery", cameraZoom: 1 },
          { speaker: "NARRATOR", text: "In the coral, a pearl shone above a reef bright enough to see from the surface.", mood: "calm", cameraZoom: 1.08 }
        ]
      },
      {
        name: "Starfish Swarm",
        story: "Spiky crown-of-thorns starfish are devouring the weakened coral.",
        scene: "starfish_swarm",
        beats: [
          { speaker: "OLD PINCH", text: "Look underneath the stars. See the white tracks?", mood: "action", cameraZoom: 1.04 },
          { speaker: "PIP", text: "They're eating the last patch. I'll draw them away.", mood: "action", cameraZoom: 1.1 }
        ]
      },
      {
        name: "Clownfish Rescue",
        story: "Save a frightened fish family trapped inside a collapsing anemone.",
        scene: "clownfish_rescue",
        beats: [
          { speaker: "MARLO", text: "There's a little orange face in there. Two, actually.", mood: "tense", cameraZoom: 1.04 },
          { speaker: "PIP", text: "Follow my star. Both of you. I've got room.", mood: "action", cameraZoom: 1.1 }
        ]
      },
      {
        name: "Reef Run",
        story: "Race through narrowing coral tunnels before the currents shift.",
        scene: "reef_run",
        beats: [
          { speaker: "OLD PINCH", text: "Feel that pull? The tide's about to change its mind.", mood: "action", cameraZoom: 1.05 },
          { speaker: "PIP", text: "Then we take the short tunnel together.", mood: "action", cameraZoom: 1.12 }
        ]
      },
      {
        name: "Boss: Starfish Queen",
        story: "Defeat the Starfish Queen, bribed by Lord Razorfin. Old Pinch joins the crew and points toward the kelp coast.",
        scene: "boss_starfish",
        isBoss: true,
        beats: [
          { speaker: "STARFISH QUEEN", text: "He promised me this reef. Now dance between my spines.", mood: "action", cameraZoom: 1.06 },
          { speaker: "OLD PINCH", text: "Razorfin paid her in promises. Come on. His trail runs through the kelp.", mood: "triumph", cameraZoom: 1.12 }
        ]
      }
    ],
    // MAP 4: KELP FOREST
    4: [
      {
        name: "Into the Green",
        story: "Pip enters the towering, swaying emerald walls of the Kelp Forest.",
        scene: "kelp_green",
        beats: [
          { speaker: "NARRATOR", text: "A single blade rose so high that Pip lost sight of its tip.", mood: "mystery", cameraZoom: 1 },
          { speaker: "OLD PINCH", text: "Down here you can hear an otter before you see one.", mood: "tense", cameraZoom: 1.08 }
        ]
      },
      {
        name: "Sneak Mode",
        story: "Weave through the swaying kelp fronds to slip past patrolling otters.",
        scene: "kelp_sneak",
        beats: [
          { speaker: "MARLO", text: "There's a pawprint in the silt. The edges haven't settled.", mood: "tense", cameraZoom: 1.02 },
          { speaker: "PIP", text: "When the kelp leans, we go with it.", mood: "mystery", cameraZoom: 1.09 }
        ]
      },
      {
        name: "Seal Stampede",
        story: "Dodge a hungry seal pack charging through the forest canopy.",
        scene: "seal_stampede",
        beats: [
          { speaker: "OLD PINCH", text: "Hear that thumping? That's a whole pack coming through.", mood: "action", cameraZoom: 1.06 },
          { speaker: "PIP", text: "Under the roots! Leave the channel to them.", mood: "action", cameraZoom: 1.12 }
        ]
      },
      {
        name: "The Shiny Scale",
        story: "Pip discovers a giant scarred scale glinting on the forest floor.",
        scene: "shiny_scale",
        beats: [
          { speaker: "PIP", text: "This scale is bigger than my face. Look at the notch.", mood: "mystery", cameraZoom: 1.04 },
          { speaker: "OLD PINCH", text: "Same cut as the mark on the net. Keep it.", mood: "tense", cameraZoom: 1.12 }
        ]
      },
      {
        name: "Otter Hideout",
        story: "Infiltrate the otter gang\u2019s hidden stash of stolen fish and clues.",
        scene: "otter_hideout",
        beats: [
          { speaker: "MARLO", text: "They've tucked everything away behind those stems.", mood: "tense", cameraZoom: 1.03 },
          { speaker: "PIP", text: "Even the missing fish? Let's look before we leave.", mood: "action", cameraZoom: 1.1 }
        ]
      },
      {
        name: "Kelp Collapse",
        story: "The otters slice the giant kelp stalks to trap Pip in a falling tangle.",
        scene: "kelp_collapse",
        beats: [
          { speaker: "NARRATOR", text: "One stalk tipped. Then the next. The otters had cut a whole row.", mood: "action", cameraZoom: 1.06 },
          { speaker: "PIP", text: "Marlo, follow the bubbles. There's daylight above us.", mood: "action", cameraZoom: 1.12 }
        ]
      },
      {
        name: "Boss: Slick the Otter Boss",
        story: "Outmaneuver Slick to claim a map of Lord Razorfin\u2019s route and a sunken wreck marked on it.",
        scene: "boss_otter",
        isBoss: true,
        beats: [
          { speaker: "SLICK", text: "Looking for my map? You'll have to keep up when I change direction.", mood: "action", cameraZoom: 1.05 },
          { speaker: "NARRATOR", text: "One corner of Slick's chart showed a broken hull. Someone had circled it twice.", mood: "triumph", cameraZoom: 1.12 }
        ]
      }
    ],
    // MAP 5: SUNKEN SHIPWRECK
    5: [
      {
        name: "Rust and Bubbles",
        story: "Pip swims into the creaking, broken hull of the rotting trawler.",
        scene: "wreck_hull",
        beats: [
          { speaker: "NARRATOR", text: "A slow knock came from inside the hull. Then three bubbles slipped through a seam.", mood: "mystery", cameraZoom: 1 },
          { speaker: "PIP", text: "That's the boat from our lagoon. I remember that sound.", mood: "tense", cameraZoom: 1.09 }
        ]
      },
      {
        name: "Pufferfish Pals",
        story: "A prickly gang of pufferfish blocks the corridor and demands payment.",
        scene: "puffer_pals",
        beats: [
          { speaker: "OLD PINCH", text: "Puffers want a toll. Typical. I haven't even got pockets.", mood: "tense", cameraZoom: 1.02 },
          { speaker: "PIP", text: "Would a pearl get all three of us through?", mood: "action", cameraZoom: 1.08 }
        ]
      },
      {
        name: "The Engine Room",
        story: "Squeeze through tight, rattling machinery and drifting whirlpools.",
        scene: "engine_room",
        beats: [
          { speaker: "MARLO", text: "That wheel keeps turning after the water stops.", mood: "action", cameraZoom: 1.04 },
          { speaker: "PIP", text: "Count the spokes. We go after the bent one.", mood: "action", cameraZoom: 1.1 }
        ]
      },
      {
        name: "Captain's Quarters",
        story: "Search the sunken cabin for the logbook while moray eels lurk in the shadows.",
        scene: "captains_quarters",
        beats: [
          { speaker: "NARRATOR", text: "A logbook lay open under a brass lamp. Two yellow eyes watched from the wall.", mood: "mystery", cameraZoom: 1.02 },
          { speaker: "OLD PINCH", text: "Take the book by its spine. Leave those eyes alone.", mood: "tense", cameraZoom: 1.1 }
        ]
      },
      {
        name: "Flooded Cargo",
        story: "Navigate a shifting maze of drifting crates and loose anchor chains.",
        scene: "flooded_cargo",
        beats: [
          { speaker: "MARLO", text: "The crates move every time the chain lifts.", mood: "tense", cameraZoom: 1.03 },
          { speaker: "PIP", text: "Hold here. That heavy one will clear us a path.", mood: "action", cameraZoom: 1.09 }
        ]
      },
      {
        name: "The Log",
        story: "Pip reads proof that Lord Razorfin is herding every captured school down to the Abyss.",
        scene: "the_log",
        beats: [
          { speaker: "PIP", text: "Every school. Every date. Here, Marlo. This one's mine.", mood: "mystery", cameraZoom: 1.05 },
          { speaker: "OLD PINCH", text: "And every line ends at the Abyss. Now we know where to go.", mood: "tense", cameraZoom: 1.12 }
        ]
      },
      {
        name: "Boss: Madame Mora",
        story: "Madame Mora fights to keep the log and collapses the wreck as Pip escapes into open water.",
        scene: "boss_mora",
        isBoss: true,
        beats: [
          { speaker: "MADAME MORA", text: "Set that book down. One shock from my arms could split this hull.", mood: "action", cameraZoom: 1.06 },
          { speaker: "NARRATOR", text: "A beam split behind them. Pip carried the log into open water.", mood: "action", cameraZoom: 1.12 }
        ]
      }
    ],
    // MAP 6: OPEN OCEAN
    6: [
      {
        name: "Wide Blue",
        story: "Pip bursts into the endless blue and meets a swift tuna migration crew.",
        scene: "tuna_migration",
        beats: [
          { speaker: "NARRATOR", text: "Without reef or wreck, the blue went on in every direction. Then it flashed silver.", mood: "calm", cameraZoom: 1 },
          { speaker: "TUNA CAPTAIN", text: "Take the last spot in our line. We'll make room.", mood: "calm", cameraZoom: 1.08 }
        ]
      },
      {
        name: "Draft Behind the Fast",
        story: "Swim in the tuna crew\u2019s slipstream wake to conserve energy and build speed.",
        scene: "tuna_draft",
        beats: [
          { speaker: "TUNA CAPTAIN", text: "Stay just behind my tail. Feel the water ease?", mood: "action", cameraZoom: 1.03 },
          { speaker: "PIP", text: "I could swim like this all morning.", mood: "triumph", cameraZoom: 1.1 }
        ]
      },
      {
        name: "Longline Alley",
        story: "Weave carefully around dangling fishing hooks and drifting lines.",
        scene: "longline_alley",
        beats: [
          { speaker: "MARLO", text: "The bait's still fresh. That's what worries me.", mood: "tense", cameraZoom: 1.02 },
          { speaker: "PIP", text: "Look up before you bite. Every one has a line.", mood: "action", cameraZoom: 1.09 }
        ]
      },
      {
        name: "Storm Surge",
        story: "Fight through roaring ocean swells and swirling storm currents.",
        scene: "storm_surge",
        beats: [
          { speaker: "NARRATOR", text: "The swell lifted the school until the sea floor vanished below them.", mood: "action", cameraZoom: 1.05 },
          { speaker: "OLD PINCH", text: "Let it carry you up. Save your strength for the way down.", mood: "action", cameraZoom: 1.12 }
        ]
      },
      {
        name: "Shark Pack",
        story: "Survive coordinated attacks from open-ocean sharks stalking the migration.",
        scene: "shark_pack",
        beats: [
          { speaker: "TUNA CAPTAIN", text: "Count your neighbors. The sharks want a gap in our line.", mood: "tense", cameraZoom: 1.05 },
          { speaker: "PIP", text: "I've got the outside. Nobody breaks away.", mood: "action", cameraZoom: 1.12 }
        ]
      },
      {
        name: "Lost Straggler",
        story: "Rescue a stranded baby tuna and earn the lasting respect of the migration crew.",
        scene: "baby_tuna",
        beats: [
          { speaker: "PIP", text: "We're one short. I saw the little one fall behind.", mood: "action", cameraZoom: 1.04 },
          { speaker: "TUNA CAPTAIN", text: "Bring her back to my fin. We'll hold the line for you.", mood: "triumph", cameraZoom: 1.1 }
        ]
      },
      {
        name: "Boss: Hammerhead Hunter",
        story: "Outsmart the Hammerhead Hunter and the tuna point Pip toward the freezing north.",
        scene: "boss_hammerhead",
        isBoss: true,
        beats: [
          { speaker: "HAMMERHEAD HUNTER", text: "That last place looks lonely. Let's see how you handle the wake when I ram.", mood: "action", cameraZoom: 1.06 },
          { speaker: "TUNA CAPTAIN", text: "When the hunter turns, swim north. I'll keep him watching me.", mood: "tense", cameraZoom: 1.12 }
        ]
      }
    ],
    // MAP 7: FROZEN WATERS
    7: [
      {
        name: "Cold Snap",
        story: "The missing Tide Pearl has frozen the northern sea thick with drifting ice.",
        scene: "cold_snap",
        beats: [
          { speaker: "NARRATOR", text: "The first ice sounded like a shell cracking. Then the sound spread across the sea.", mood: "mystery", cameraZoom: 1 },
          { speaker: "PIP", text: "I can see the sky. Why can't I reach it?", mood: "tense", cameraZoom: 1.08 }
        ]
      },
      {
        name: "Meet Nova",
        story: "Nova, a kind narwhal, offers to guide Pip through a secret path to the trench.",
        scene: "meet_nova",
        beats: [
          { speaker: "NOVA", text: "I'm Nova. That white line in the ice is air.", mood: "calm", cameraZoom: 1.02 },
          { speaker: "NOVA", text: "It runs all the way to the trench. Follow my tusk.", mood: "tense", cameraZoom: 1.09 }
        ]
      },
      {
        name: "Ice Floe Hop",
        story: "Dart through narrow sunlit gaps between shifting sheets of glacial ice.",
        scene: "ice_floe",
        beats: [
          { speaker: "NOVA", text: "When two floes touch, the gap opens somewhere else.", mood: "action", cameraZoom: 1.03 },
          { speaker: "PIP", text: "There! A stripe of sunlight, just past your tail.", mood: "action", cameraZoom: 1.1 }
        ]
      },
      {
        name: "Breathing Holes",
        story: "Slip between safe pockets of open water while orca scouts prowl nearby.",
        scene: "breathing_holes",
        beats: [
          { speaker: "NOVA", text: "This hole is safe. Listen before we try the next.", mood: "tense", cameraZoom: 1.04 },
          { speaker: "MARLO", text: "I hear a breath that isn't yours.", mood: "tense", cameraZoom: 1.1 }
        ]
      },
      {
        name: "Penguin Patrol",
        story: "Rowdy diving penguins squabble over scraps and tumble right into Pip\u2019s path.",
        scene: "penguin_patrol",
        beats: [
          { speaker: "OLD PINCH", text: "Look at those penguins. Six of them after one scrap.", mood: "action", cameraZoom: 1.03 },
          { speaker: "PIP", text: "Wait until they all dive. Then the path is ours.", mood: "calm", cameraZoom: 1.09 }
        ]
      },
      {
        name: "Frozen School",
        story: "Pip discovers a school of fish trapped in ice and shatters their prison.",
        scene: "frozen_school",
        beats: [
          { speaker: "PIP", text: "They're still in there. That little fin just moved.", mood: "tense", cameraZoom: 1.04 },
          { speaker: "NOVA", text: "Put your star where they can see it. I'll work on the ice.", mood: "triumph", cameraZoom: 1.1 }
        ]
      },
      {
        name: "Boss: Orca Matriarch",
        story: "Defeat the Orca Matriarch as Nova rams through the ice to open a path south to the polluted trench.",
        scene: "boss_orca",
        isBoss: true,
        beats: [
          { speaker: "ORCA MATRIARCH", text: "Every opening belongs to my family. Even the ice behind me bites.", mood: "action", cameraZoom: 1.06 },
          { speaker: "NOVA", text: "Just one more crack, Pip. Then we can slip south.", mood: "triumph", cameraZoom: 1.12 }
        ]
      }
    ],
    // MAP 8: TOXIC DUMPING GROUNDS
    8: [
      {
        name: "Oil Slick",
        story: "Pip enters murky green waters poisoned by Lord Razorfin\u2019s factory ships.",
        scene: "oil_slick",
        beats: [
          { speaker: "NARRATOR", text: "The ice gave way to a rainbow skin on the water. Nothing stirred beneath it.", mood: "mystery", cameraZoom: 1 },
          { speaker: "OLD PINCH", text: "Keep your mouth shut through this stretch. Even the bubbles taste of oil.", mood: "tense", cameraZoom: 1.08 }
        ]
      },
      {
        name: "Barrel Maze",
        story: "Weave through leaking toxic barrels drifting down from the factory fleet.",
        scene: "barrel_maze",
        beats: [
          { speaker: "MARLO", text: "That barrel is leaking. So is the one behind it.", mood: "tense", cameraZoom: 1.03 },
          { speaker: "PIP", text: "We'll take the clear water along the wall.", mood: "action", cameraZoom: 1.1 }
        ]
      },
      {
        name: "Mutant Minnows",
        story: "Battle unnaturally large, neon-glowing mutated fish.",
        scene: "mutant_minnows",
        beats: [
          { speaker: "PIP", text: "Those minnows keep circling the same patch. Are they hurt?", mood: "action", cameraZoom: 1.04 },
          { speaker: "OLD PINCH", text: "Give them room, little one. This water's changed them.", mood: "action", cameraZoom: 1.1 }
        ]
      },
      {
        name: "The Prisoner",
        story: "Pip finds Dot, a captured school-mate from the Sunlit Lagoon, locked in a cage!",
        scene: "dot_prisoner",
        beats: [
          { speaker: "DOT", text: "Pip? I thought I'd forgotten what your star looked like.", mood: "triumph", cameraZoom: 1.05 },
          { speaker: "PIP", text: "Dot! Keep talking. I'll follow your voice to the latch.", mood: "action", cameraZoom: 1.12 }
        ]
      },
      {
        name: "Sludge Rapids",
        story: "Outswim a roaring flood of toxic waste surging through the trench.",
        scene: "sludge_rapids",
        beats: [
          { speaker: "DOT", text: "The current pulls hardest where the sludge turns black.", mood: "action", cameraZoom: 1.05 },
          { speaker: "PIP", text: "Get behind me. We'll cross at the thin streak.", mood: "action", cameraZoom: 1.12 }
        ]
      },
      {
        name: "Cleanup Crew",
        story: "Pip and Marlo clear a blocked passage by chomping pollution-feeding algae.",
        scene: "cleanup_crew",
        beats: [
          { speaker: "MARLO", text: "It's clear enough to see my tail again.", mood: "calm", cameraZoom: 1.02 },
          { speaker: "PIP", text: "A little farther. There's a whole school waiting for clean water.", mood: "triumph", cameraZoom: 1.09 }
        ]
      },
      {
        name: "Boss: Sludge Gulper",
        story: "Defeat the Sludge Gulper! Dot confirms the school is still alive, and the way down to the Abyss opens.",
        scene: "boss_sludge",
        isBoss: true,
        beats: [
          { speaker: "SLUDGE GULPER", text: "Everything that sinks is mine. Watch what's about to fall.", mood: "action", cameraZoom: 1.06 },
          { speaker: "DOT", text: "Even he has to breathe. Look for the gap when he rises.", mood: "triumph", cameraZoom: 1.12 }
        ]
      }
    ],
    // MAP 9: THE ABYSS
    9: [
      {
        name: "Dark Descent",
        story: "Pip dives past the last ray of sunlight into the crushing darkness of the Abyss.",
        scene: "dark_descent",
        beats: [
          { speaker: "NARRATOR", text: "The last ribbon of daylight narrowed to a thread and slipped away.", mood: "mystery", cameraZoom: 1 },
          { speaker: "PIP", text: "Dot, tap my fin if I get too far ahead.", mood: "tense", cameraZoom: 1.09 }
        ]
      },
      {
        name: "Glow Trail",
        story: "Follow gentle bioluminescent lanternfish lighting the safe path through the dark.",
        scene: "glow_trail",
        beats: [
          { speaker: "DOT", text: "See the little lights? We used to leave them for each other.", mood: "calm", cameraZoom: 1.02 },
          { speaker: "NARRATOR", text: "One light became two. For the first time, the dark had a path.", mood: "mystery", cameraZoom: 1.09 }
        ]
      },
      {
        name: "Anglerfish Trap",
        story: "Resist deceptive deep-sea lures that glow just like safety.",
        scene: "angler_trap",
        beats: [
          { speaker: "OLD PINCH", text: "That light moved against the current. Fish do that. Lanterns don't.", mood: "tense", cameraZoom: 1.04 },
          { speaker: "PIP", text: "I can see the teeth behind it now.", mood: "action", cameraZoom: 1.1 }
        ]
      },
      {
        name: "Hydrothermal Vents",
        story: "Ride warm volcanic heat vents as glowing stepping stones across the chasm.",
        scene: "hydrothermal_vents",
        hasThermalVentsOverride: true,
        beats: [
          { speaker: "NOVA", text: "Wait for the vent to go quiet. You'll feel it through your fins.", mood: "action", cameraZoom: 1.04 },
          { speaker: "PIP", text: "Now. Stay close to the rock.", mood: "triumph", cameraZoom: 1.1 }
        ]
      },
      {
        name: "The Cages",
        story: "Pip finally finds the captive Sunlit Lagoon school locked inside deep-sea cages.",
        scene: "the_cages",
        beats: [
          { speaker: "PIP", text: "That tapping. We used to do it under the coral arch.", mood: "triumph", cameraZoom: 1.05 },
          { speaker: "MARLO", text: "Tap back, Pip. Let them know it's you.", mood: "action", cameraZoom: 1.12 }
        ]
      },
      {
        name: "Jailbreak",
        story: "Free the captive schools while abyssal guards sound the alarm!",
        scene: "jailbreak",
        beats: [
          { speaker: "NARRATOR", text: "The first latch lifted. Fins appeared behind the next three doors.", mood: "action", cameraZoom: 1.06 },
          { speaker: "PIP", text: "Follow Dot's lights. I'll stay until the last cage is empty.", mood: "action", cameraZoom: 1.12 }
        ]
      },
      {
        name: "Boss: Giant Squid Warden",
        story: "Defeat the Giant Squid Warden! The school is free, and Pip learns the Tide Pearl is in Lord Razorfin\u2019s lair.",
        scene: "boss_squid",
        isBoss: true,
        beats: [
          { speaker: "GIANT SQUID WARDEN", text: "I counted every fish that came in. Let's see you slip between my arms.", mood: "action", cameraZoom: 1.06 },
          { speaker: "DOT", text: "Then count us together. Pip, the exit's behind his arms.", mood: "triumph", cameraZoom: 1.12 }
        ]
      }
    ],
    // MAP 10: LORD RAZORFIN'S LAIR
    10: [
      {
        name: "The Gate",
        story: "Allies from every single map arrive together at the gates of Lord Razorfin\u2019s fortress!",
        scene: "the_gate",
        beats: [
          { speaker: "NARRATOR", text: "Two stone jaws framed the gate. Beyond them, a light beat like a heart.", mood: "triumph", cameraZoom: 1.02 },
          { speaker: "PIP", text: "That's the Pearl. I can feel it from here.", mood: "triumph", cameraZoom: 1.1 }
        ]
      },
      {
        name: "Guard Gauntlet",
        story: "Battle through every enemy type from across the ten seas.",
        scene: "guard_gauntlet",
        beats: [
          { speaker: "OLD PINCH", text: "Watch the guards' eyes. They all turn at the same bell.", mood: "action", cameraZoom: 1.05 },
          { speaker: "PIP", text: "Then that's when the smallest of us goes through.", mood: "action", cameraZoom: 1.12 }
        ]
      },
      {
        name: "Treasure Hall",
        story: "Storm Lord Razorfin\u2019s hoard of stolen treasures and reunite lost keepsakes with their owners.",
        scene: "treasure_hall",
        beats: [
          { speaker: "MARLO", text: "That's my shell! I drew the crooked line myself.", mood: "mystery", cameraZoom: 1.03 },
          { speaker: "PIP", text: "Take it, Marlo. We'll find the owners of the others.", mood: "triumph", cameraZoom: 1.1 }
        ]
      },
      {
        name: "The Pearl Chamber",
        story: "Pip beholds the radiant Tide Pearl pulsing inside a fortified vault.",
        scene: "pearl_chamber",
        beats: [
          { speaker: "NARRATOR", text: "Behind the vault bars, the Tide Pearl lit each face in turn.", mood: "mystery", cameraZoom: 1.04 },
          { speaker: "NOVA", text: "The ice moved with that rhythm once. Lift it gently.", mood: "triumph", cameraZoom: 1.12 }
        ]
      },
      {
        name: "Betrayal",
        story: "Slick the Otter Boss and the Gull Captain return for one last ambush to stop Pip!",
        scene: "betrayal",
        beats: [
          { speaker: "SLICK", text: "Miss me? The Captain and I kept your way out nice and narrow.", mood: "action", cameraZoom: 1.06 },
          { speaker: "PIP", text: "I remember both of you. I remember the way under, too.", mood: "action", cameraZoom: 1.12 }
        ]
      },
      {
        name: "Rising Tide",
        story: "The fortress floods with wild currents\u2014race to keep your allies together!",
        scene: "rising_tide",
        beats: [
          { speaker: "OLD PINCH", text: "Water's coming in faster than these old claws can climb.", mood: "action", cameraZoom: 1.05 },
          { speaker: "PIP", text: "Hang on to my fin. Nobody swims alone today.", mood: "action", cameraZoom: 1.12 }
        ]
      },
      {
        name: "Boss: Lord Razorfin",
        story: "Grow huge enough to outgrow Lord Razorfin, retake the Tide Pearl, and heal every ocean biome!",
        scene: "boss_razorfin",
        isBoss: true,
        beats: [
          { speaker: "LORD RAZORFIN", text: "I have the Tide Pearl. If my charge misses, its light will find you.", mood: "action", cameraZoom: 1.06 },
          { speaker: "PIP", text: "I tapped on one cage. Listen to how many tapped back.", mood: "triumph", cameraZoom: 1.12 }
        ]
      }
    ],
    // MAP 11: CRYSTAL CAVERNS
    11: [
      {
        name: "Prism Entry",
        story: "Sunlight refracts into rainbows inside the shimmering crystal caves beyond the lair.",
        scene: "pearl_legends",
        beats: [
          { speaker: "NARRATOR", text: "When the color returned, a new light slipped through a crack in the reef.", mood: "mystery", cameraZoom: 1 },
          { speaker: "PIP", text: "Look, a rainbow on the sand. It goes right inside.", mood: "calm", cameraZoom: 1.08 }
        ]
      },
      {
        name: "Echoing Grotto",
        story: "Every chomp echoes through the vaulted crystal domes, drawing curious deep-reef schools.",
        scene: "glow_trail",
        beats: [
          { speaker: "MARLO", text: "Was that you calling me? It sounded like six of you.", mood: "calm", cameraZoom: 1.02 },
          { speaker: "PIP", text: "Just one. Listen for the bubbles after my voice.", mood: "action", cameraZoom: 1.09 }
        ]
      },
      {
        name: "Quartz Current",
        story: "Zip through crystalline vortex currents surging between giant amethyst pillars.",
        scene: "reef_run",
        beats: [
          { speaker: "OLD PINCH", text: "That quartz has worn smooth. Water's been racing past it for years.", mood: "tense", cameraZoom: 1.04 },
          { speaker: "PIP", text: "I'll follow the polished side. Meet you at the next pillar.", mood: "action", cameraZoom: 1.1 }
        ]
      },
      {
        name: "Mirror School",
        story: "Dazzling prism reflections confuse patrolling predators while tiny chromis dart in formation.",
        scene: "school_race",
        beats: [
          { speaker: "NOVA", text: "Three schools in front of us. Only one casts a shadow.", mood: "mystery", cameraZoom: 1.03 },
          { speaker: "PIP", text: "I've got it. Follow the fins that stir the sand.", mood: "action", cameraZoom: 1.1 }
        ]
      },
      {
        name: "Geode Maze",
        story: "Thread through hollow geodes brimming with glowing seabed pearls and lurking rays.",
        scene: "hydrothermal_vents",
        hasThermalVentsOverride: true,
        beats: [
          { speaker: "DOT", text: "Those little pearl lights are real. The ones behind them have tails.", mood: "tense", cameraZoom: 1.04 },
          { speaker: "PIP", text: "Let the rays pass first. The pearls can wait.", mood: "triumph", cameraZoom: 1.1 }
        ]
      },
      {
        name: "Shattered Vault",
        story: "Ancient crystal pillars tremble as the rift\u2019s guardian awakens beneath the vault.",
        scene: "rising_tide",
        beats: [
          { speaker: "ORACLE", text: "Listen to the falling shards. Something below is answering them.", mood: "mystery", cameraZoom: 1.05 },
          { speaker: "PIP", text: "Then we should find out what we woke.", mood: "action", cameraZoom: 1.12 }
        ]
      },
      {
        name: "Boss: Crystal Leviathan",
        story: "Outmaneuver the Prism Rift Guardian to restore the final crystal shards and reveal the Sunken Citadel!",
        scene: "boss_orca",
        isBoss: true,
        beats: [
          { speaker: "CRYSTAL LEVIATHAN", text: "These shards hold the rift together. Watch the gaps when I fan them out.", mood: "action", cameraZoom: 1.06 },
          { speaker: "PIP", text: "Tell me where the missing piece goes. I'll carry it.", mood: "triumph", cameraZoom: 1.12 }
        ]
      }
    ],
    // MAP 12: SUNKEN CITADEL
    12: [
      {
        name: "Sunken Archway",
        story: "Golden sandstone arches rise from azure waters at the entrance to the legendary Sunken Citadel.",
        scene: "the_gate",
        beats: [
          { speaker: "ORACLE", text: "When light reaches the last arch, the city wakes.", mood: "triumph", cameraZoom: 1 },
          { speaker: "PIP", text: "It's reached the sand. Come see, everyone.", mood: "triumph", cameraZoom: 1.09 }
        ]
      },
      {
        name: "Tidal Colosseum",
        story: "Swift reef champions gather in the sunlit arena for a high-speed frenzy trial.",
        scene: "guard_gauntlet",
        beats: [
          { speaker: "TUNA CAPTAIN", text: "You still remember how to take the last place in line?", mood: "action", cameraZoom: 1.04 },
          { speaker: "PIP", text: "I remember. This time I'll lead the turn.", mood: "triumph", cameraZoom: 1.1 }
        ]
      },
      {
        name: "Clockwork Aqueduct",
        story: "Weave past brass tide-wheels and mechanical submarines patrolling the golden channels.",
        scene: "engine_room",
        beats: [
          { speaker: "OLD PINCH", text: "There's a tooth missing from that brass wheel. Hear the pause?", mood: "tense", cameraZoom: 1.04 },
          { speaker: "PIP", text: "That's our opening. Through on the quiet beat.", mood: "action", cameraZoom: 1.1 }
        ]
      },
      {
        name: "Guardian Pillars",
        story: "Soar above the turquoise waves between towering temple columns and dodge apex hunters.",
        scene: "storm_surge",
        allowBreachOverride: true,
        beats: [
          { speaker: "NOVA", text: "From the surface you'll see which pillar catches the light.", mood: "calm", cameraZoom: 1.03 },
          { speaker: "PIP", text: "Wait for my splash. I'll show you the channel.", mood: "triumph", cameraZoom: 1.1 }
        ]
      },
      {
        name: "Pearl Sanctum",
        story: "Place the restored Tide Pearl onto the sunlit altar as the citadel begins to glow.",
        scene: "pearl_chamber",
        beats: [
          { speaker: "ORACLE", text: "Set the Pearl into the hollow. The stone remembers its shape.", mood: "triumph", cameraZoom: 1.05 },
          { speaker: "MARLO", text: "Pip, look down. The light's running between the tiles.", mood: "triumph", cameraZoom: 1.12 }
        ]
      },
      {
        name: "Maelstrom Spire",
        story: "Ride roaring thermal vents and swirling maelstroms up toward the Sovereign\u2019s throne.",
        scene: "rising_tide",
        hasThermalVentsOverride: true,
        beats: [
          { speaker: "DOT", text: "Each vent carries you a little higher. Don't fight the turn.", mood: "action", cameraZoom: 1.06 },
          { speaker: "PIP", text: "I can see the throne now. One more lift.", mood: "action", cameraZoom: 1.12 }
        ]
      },
      {
        name: "Boss: Emperor Kraken",
        story: "Best the Ancient Citadel Sovereign in the grand finale and become the legendary Champion of CHOMP!",
        scene: "boss_squid",
        isBoss: true,
        beats: [
          { speaker: "EMPEROR KRAKEN", text: "Swim between my tide waves, little champion. What will you carry home?", mood: "action", cameraZoom: 1.06 },
          { speaker: "PIP", text: "A story for the little fish under the arch. And everyone who helped me get back.", mood: "triumph", cameraZoom: 1.14 }
        ]
      }
    ]
  };
  var MAP_STAGE_NODE_COORDS = {
    // Map 1: Sunlit Lagoon — Quincunx tropical atoll island-hopping loop
    1: [
      [0.1, 0.5],
      [0.25, 0.28],
      [0.25, 0.68],
      [0.5, 0.48],
      [0.72, 0.28],
      [0.73, 0.68],
      [0.91, 0.48]
    ],
    // Map 2: Seagrass Meadows — Sweeping diagonal wave rising across sandbars
    2: [
      [0.08, 0.67],
      [0.24, 0.46],
      [0.42, 0.66],
      [0.52, 0.31],
      [0.7, 0.36],
      [0.76, 0.68],
      [0.92, 0.48]
    ],
    // Map 3: Coral Reef — Double-crescent horseshoe arc tracing the coral rings
    3: [
      [0.1, 0.66],
      [0.14, 0.3],
      [0.38, 0.26],
      [0.35, 0.56],
      [0.59, 0.66],
      [0.76, 0.46],
      [0.92, 0.32]
    ],
    // Map 4: Kelp Forest — Descending canyon cascade through central channel crossroads
    4: [
      [0.1, 0.26],
      [0.29, 0.38],
      [0.15, 0.66],
      [0.45, 0.5],
      [0.64, 0.28],
      [0.7, 0.66],
      [0.9, 0.52]
    ],
    // Map 5: Sunken Shipwreck — Bow-to-stern hull trail weaving across masts & wreckage
    5: [
      [0.1, 0.36],
      [0.29, 0.28],
      [0.33, 0.62],
      [0.54, 0.3],
      [0.61, 0.65],
      [0.81, 0.58],
      [0.91, 0.32]
    ],
    // Map 6: Open Ocean — Grand northern ocean-current arch sweeping down to volcanic peak
    6: [
      [0.12, 0.64],
      [0.24, 0.38],
      [0.44, 0.25],
      [0.66, 0.27],
      [0.5, 0.56],
      [0.72, 0.52],
      [0.91, 0.66]
    ],
    // Map 7: Frozen Waters — Glacial diamond hopping between corner ice floes & center pack
    7: [
      [0.14, 0.66],
      [0.16, 0.34],
      [0.42, 0.26],
      [0.48, 0.56],
      [0.72, 0.32],
      [0.78, 0.66],
      [0.92, 0.45]
    ],
    // Map 8: Toxic Dumping Grounds — Sinuous murky channel snake around the central sludge pool
    8: [
      [0.09, 0.46],
      [0.25, 0.28],
      [0.44, 0.35],
      [0.31, 0.64],
      [0.58, 0.67],
      [0.76, 0.46],
      [0.91, 0.32]
    ],
    // Map 9: The Abyss — Counter-clockwise abyssal crater spiral descending into the central trench boss
    9: [
      [0.1, 0.3],
      [0.15, 0.64],
      [0.41, 0.68],
      [0.69, 0.65],
      [0.88, 0.46],
      [0.66, 0.28],
      [0.45, 0.44]
    ],
    // Map 10: Lord Razorfin's Lair — Clockwise volcanic encirclement converging on the central caldera
    10: [
      [0.11, 0.65],
      [0.17, 0.3],
      [0.45, 0.24],
      [0.76, 0.28],
      [0.89, 0.58],
      [0.64, 0.68],
      [0.48, 0.46]
    ],
    // Map 11: Crystal Caverns — Counter-clockwise crystal lagoon circuit ending at the inner prism isle
    11: [
      [0.24, 0.28],
      [0.11, 0.56],
      [0.32, 0.68],
      [0.58, 0.67],
      [0.84, 0.64],
      [0.86, 0.32],
      [0.54, 0.44]
    ],
    // Map 12: Sunken Citadel — Ancient temple ascent crossing the grand coral aqueduct to the eastern throne
    12: [
      [0.18, 0.64],
      [0.34, 0.3],
      [0.54, 0.37],
      [0.48, 0.66],
      [0.76, 0.66],
      [0.77, 0.28],
      [0.93, 0.48]
    ]
  };
  var MAIN_LEVEL_COUNT = 84;
  function buildCampaignLevels() {
    const levels = [];
    let globalId = 1;
    for (const mapCfg of STORY_MAPS) {
      const stages = MAP_STAGES[mapCfg.mapId] ?? [];
      const mapCoords = MAP_STAGE_NODE_COORDS[mapCfg.mapId] ?? MAP_STAGE_NODE_COORDS[1];
      for (let sIdx = 0; sIdx < stages.length; sIdx++) {
        const stage = stages[sIdx];
        const stageNum = sIdx + 1;
        const progress = (globalId - 1) / (MAIN_LEVEL_COUNT - 1);
        const [mapX, mapY] = mapCoords[sIdx] ?? [0.5, 0.5];
        const baseGoal = globalId === 1 ? 240 : Math.round(
          215 + mapCfg.mapId * 64 + stageNum * 28 + Math.pow(mapCfg.mapId, 1.42) * 12 + (stage.isBoss ? 85 : 0)
        );
        const s1 = Math.round(380 + globalId * 46);
        const s2 = Math.round(s1 * 2.05);
        const s3 = Math.round(s1 * 3.35);
        const maxPredators = stage.isBoss ? Math.min(7, 2 + Math.floor(mapCfg.mapId * 0.45)) : Math.min(7, Math.max(1, Math.floor(1 + mapCfg.mapId * 0.46 + (stageNum >= 4 ? 0.6 : 0))));
        const whirlpoolInterval = mapCfg.mapId >= 2 && (stageNum >= 2 || stage.isBoss) ? Math.max(5.6, 13.8 - progress * 7.8) : 0;
        const subInterval = mapCfg.mapId >= 4 && (stageNum >= 2 || stage.isBoss) ? Math.max(6.4, 13.6 - progress * 6.8) : 0;
        levels.push({
          id: globalId,
          mapId: mapCfg.mapId,
          stageIndex: stageNum,
          name: stage.name,
          biome: mapCfg.title,
          story: stage.story,
          cutsceneScene: stage.scene,
          cutsceneBeats: stage.beats,
          goalGrowth: baseGoal,
          mapX,
          mapY,
          bgTextureKey: mapCfg.bgTextureKey,
          farTint: mapCfg.farTint,
          midTint: mapCfg.midTint,
          midAlpha: mapCfg.midAlpha,
          beamColor: mapCfg.beamColor,
          bubbleTint: mapCfg.bubbleTint,
          biomeFish: mapCfg.biomeFish,
          boss: stage.isBoss ? mapCfg.boss : void 0,
          allowBreach: stage.allowBreachOverride ?? mapCfg.allowBreach,
          hasShipwreckProp: stage.hasShipwreckOverride ?? mapCfg.hasShipwreckProp,
          hasThermalVents: stage.hasThermalVentsOverride ?? mapCfg.hasThermalVents,
          whirlpoolInterval,
          subInterval,
          powerupInterval: stage.isBoss ? 8.4 : Math.min(11.2, 9.2 + progress * 1.8),
          maxPredators,
          hasSharks: mapCfg.mapId >= 4 || mapCfg.mapId >= 3 && Boolean(stage.isBoss),
          badgeColor: mapCfg.badgeColor,
          starThresholds: [s1, s2, s3]
        });
        globalId++;
      }
    }
    levels.push(
      {
        id: 85,
        mapId: 0,
        stageIndex: 1,
        name: "Sunken Ruins Pearl Frenzy",
        biome: "Bonus Treasure Atoll",
        story: "BONUS ATOLL! Zero predators\u2014just 32 seconds of nonstop glowing Pearls, Starfish boosts, and Powder Blue Tangs!",
        cutsceneScene: "pearl_legends",
        cutsceneBeats: [
          { speaker: "NARRATOR", text: "Pip stumbles upon a secret Maldivian treasure atoll overflowing with glowing pearls!", mood: "triumph", cameraZoom: 1 },
          { speaker: "PIP", text: "Zero predators and endless pearls?! Best detour EVER!", mood: "triumph", cameraZoom: 1.08 }
        ],
        goalGrowth: 9999,
        mapX: 0.17,
        mapY: 0.44,
        bgTextureKey: "bg_ruins",
        farTint: 16777215,
        midTint: 10348768,
        midAlpha: 0.26,
        beamColor: 16770672,
        bubbleTint: 16763120,
        biomeFish: ["minnow", "seahorse", "powder_tang", "butterflyfish", "lanternfish"],
        isBonus: true,
        bonusKind: "pearl_frenzy",
        bonusDuration: 32,
        unlockRequirement: 1,
        whirlpoolInterval: 0,
        subInterval: 0,
        powerupInterval: 4.5,
        maxPredators: 0,
        hasSharks: false,
        badgeColor: "#FFE047",
        starThresholds: [1200, 2600, 4500]
      },
      {
        id: 86,
        mapId: 0,
        stageIndex: 2,
        name: "Sky-Breach Pearl Bash",
        biome: "Bonus Aerial Atoll",
        story: "BONUS ATOLL! Dash upward through the sunlit waves to flip through the air and snag arcs of golden Sky Pearls!",
        cutsceneScene: "school_race",
        cutsceneBeats: [
          { speaker: "NARRATOR", text: "Warm turquoise waves sparkle beneath arcs of floating golden Sky Pearls!", mood: "calm", cameraZoom: 1 },
          { speaker: "PIP", text: "Dash upward through the waves to leap into the sky and grab \u2019em all!", mood: "triumph", cameraZoom: 1.08 }
        ],
        goalGrowth: 9999,
        mapX: 0.39,
        mapY: 0.58,
        bgTextureKey: "reef_far",
        farTint: 16777215,
        midTint: 10222079,
        midAlpha: 0.45,
        beamColor: 16775096,
        bubbleTint: 12384255,
        biomeFish: ["minnow", "seahorse", "clownfish", "powder_tang"],
        allowBreach: true,
        isBonus: true,
        bonusKind: "sky_breach",
        bonusDuration: 36,
        unlockRequirement: 1,
        whirlpoolInterval: 0,
        subInterval: 0,
        powerupInterval: 5,
        maxPredators: 0,
        hasSharks: false,
        badgeColor: "#4EE1FF",
        starThresholds: [1500, 3200, 5200]
      },
      {
        id: 87,
        mapId: 0,
        stageIndex: 3,
        name: "Crystal Drift Pearl Dash",
        biome: "Bonus Prism Grotto",
        story: "BONUS ATOLL! Glide through a shimmering crystal cavern packed with luminous pearls and nonstop speed boosts!",
        cutsceneScene: "glow_trail",
        cutsceneBeats: [
          { speaker: "NARRATOR", text: "A secret crystal cove shimmers with drifting clusters of glowing pearls!", mood: "mystery", cameraZoom: 1 },
          { speaker: "PIP", text: "Sparkles everywhere! Let\u2019s scoop up a mountain of pearls!", mood: "triumph", cameraZoom: 1.08 }
        ],
        goalGrowth: 9999,
        mapX: 0.61,
        mapY: 0.44,
        bgTextureKey: "bg_abyss",
        farTint: 13694975,
        midTint: 8186111,
        midAlpha: 0.34,
        beamColor: 10222079,
        bubbleTint: 13958143,
        biomeFish: ["minnow", "lanternfish", "butterflyfish", "angelfish"],
        isBonus: true,
        bonusKind: "pearl_frenzy",
        bonusDuration: 34,
        unlockRequirement: 1,
        whirlpoolInterval: 0,
        subInterval: 0,
        powerupInterval: 4,
        maxPredators: 0,
        hasSharks: false,
        badgeColor: "#7CF8FF",
        starThresholds: [1600, 3400, 5600]
      },
      {
        id: 88,
        mapId: 0,
        stageIndex: 4,
        name: "Citadel Sky-Leap Sprint",
        biome: "Bonus Golden Lagoon",
        story: "BONUS ATOLL! Soar high above the Sunken Citadel arches to chain mega aerial flips and golden pearl rings!",
        cutsceneScene: "the_gate",
        cutsceneBeats: [
          { speaker: "NARRATOR", text: "Golden sunlight crowns the Sunken Citadel as rings of Sky Pearls dance above the waves!", mood: "triumph", cameraZoom: 1 },
          { speaker: "PIP", text: "Time to fly! Let\u2019s set a brand-new aerial pearl record!", mood: "triumph", cameraZoom: 1.08 }
        ],
        goalGrowth: 9999,
        mapX: 0.83,
        mapY: 0.58,
        bgTextureKey: "bg_clockwork",
        farTint: 16772802,
        midTint: 16769149,
        midAlpha: 0.32,
        beamColor: 16771220,
        bubbleTint: 16773826,
        biomeFish: ["minnow", "clownfish", "powder_tang", "angelfish"],
        allowBreach: true,
        isBonus: true,
        bonusKind: "sky_breach",
        bonusDuration: 38,
        unlockRequirement: 1,
        whirlpoolInterval: 0,
        subInterval: 0,
        powerupInterval: 4.5,
        maxPredators: 0,
        hasSharks: false,
        badgeColor: "#FFD84D",
        starThresholds: [1800, 3800, 6200]
      }
    );
    return levels;
  }
  var CAMPAIGN_LEVELS = buildCampaignLevels();
  function getStoryMapConfig(mapId) {
    return STORY_MAPS.find((m) => m.mapId === mapId) ?? STORY_MAPS[0];
  }
  function getLevelsForMap(mapId) {
    return CAMPAIGN_LEVELS.filter((l) => l.mapId === mapId);
  }

  // src/config.ts
  var WORLD_WIDTH = 2200;
  var WORLD_HEIGHT = 1100;
  var WATER_SURFACE_Y = 95;
  var SKY_TOP_Y = -340;
  var SEABED_MARGIN = 90;
  var MAX_LIVES = 3;
  var PLAYER_BASE_OPAQUE_H = 312;
  var PLAYER_BASE_SPEED = 435;
  var PLAYER_DASH_SPEED = 870;
  var PLAYER_DASH_DURATION = 0.26;
  var PLAYER_DASH_COOLDOWN = 1.55;
  var COMBO_WINDOW = 2.8;
  var COMBO_TIERS = [
    { minCombo: 1, multiplier: 1, label: "", color: "#FFE65C", hex: 16770652 },
    { minCombo: 2, multiplier: 2, label: "x2 CHOMP!", color: "#6BFF8A", hex: 7077770 },
    { minCombo: 4, multiplier: 3, label: "x3 SUPER CHOMP!", color: "#4EE1FF", hex: 5169663 },
    { minCombo: 6, multiplier: 4, label: "x4 FRENZY!", color: "#FF9E3D", hex: 16752189 },
    { minCombo: 15, multiplier: 5, label: "x5 MEGA CHOMP!", color: "#FF5CB8", hex: 16735416 }
  ];
  function getComboTier(combo) {
    let result = COMBO_TIERS[0];
    for (const tier of COMBO_TIERS) {
      if (combo >= tier.minCombo) {
        result = tier;
      }
    }
    return result;
  }
  var SIZE_TIERS = [
    {
      tier: 0,
      name: "SMALL",
      threshold: 0,
      targetHeightPx: 52,
      speedMultiplier: 1,
      color: "#4EE1FF"
    },
    {
      tier: 1,
      name: "MEDIUM",
      threshold: 85,
      targetHeightPx: 80,
      speedMultiplier: 1.04,
      color: "#FFE047"
    },
    {
      tier: 2,
      name: "LARGE",
      threshold: 220,
      targetHeightPx: 114,
      speedMultiplier: 1.08,
      color: "#FF9838"
    },
    {
      tier: 3,
      name: "MEGA",
      threshold: 420,
      targetHeightPx: 154,
      speedMultiplier: 1.12,
      color: "#FF4B7D"
    }
  ];
  var NOMINAL_TIER_HEIGHTS = [30, 66, 102, 150];
  function getRelativeFishTargetHeight(fishTier, playerTier, baseTargetHeightPx) {
    const playerH = SIZE_TIERS[playerTier]?.targetHeightPx ?? SIZE_TIERS[0].targetHeightPx;
    const tierDiff = fishTier - playerTier;
    let ratio;
    if (tierDiff <= -3) ratio = 0.28;
    else if (tierDiff === -2) ratio = 0.36;
    else if (tierDiff === -1) ratio = 0.46;
    else if (tierDiff === 0) ratio = 0.58;
    else if (tierDiff === 1) ratio = 1.48;
    else if (tierDiff === 2) ratio = 1.82;
    else ratio = 2.15;
    const nominalH = NOMINAL_TIER_HEIGHTS[Math.max(0, Math.min(3, fishTier))] ?? 66;
    const speciesVar = Math.max(0.94, Math.min(1.06, baseTargetHeightPx / nominalH));
    return Math.max(22, Math.min(235, Math.round(playerH * ratio * speciesVar)));
  }
  function getScaledTierThreshold(tier, levelId) {
    const cfg = SIZE_TIERS[tier];
    if (!cfg || tier <= 0) return 0;
    let effectiveLevel = levelId;
    if (isPathDotLevelId(levelId)) {
      const parentId = getPathDotParentLevelId(levelId);
      const dotIdx = getPathDotIndex(levelId);
      effectiveLevel = parentId + (dotIdx - 1) * 0.16;
    } else if (isBranchBonusLevelId(levelId)) {
      effectiveLevel = getBranchBonusParentLevelId(levelId);
    }
    const lvl = Math.max(1, Math.min(84, effectiveLevel));
    const scale = 1 + (lvl - 1) * 0.048;
    return Math.round(cfg.threshold * scale);
  }
  var FISH_SPECIES = {
    minnow: {
      kind: "minnow",
      label: "Blue-Green Chromis",
      bio: "Shimmering tiny reef schooling fish found in every Maldivian lagoon.",
      iconFile: "assets/sprites/minnow.png",
      textureKey: "minnow",
      tier: 0,
      predator: false,
      statusEffect: "none",
      score: 15,
      growth: 5,
      targetHeightPx: 28,
      opaqueHeightPx: 224,
      opaqueWidthPx: 241,
      speedMin: 95,
      speedMax: 160,
      chaseSpeed: 0,
      detectRadius: 0,
      loseInterestRadius: 0
    },
    seahorse: {
      kind: "seahorse",
      label: "Atoll Seahorse",
      bio: "Bouncy golden seahorse that drifts peacefully among shallow seagrass.",
      iconFile: "assets/sprites/seahorse.png",
      textureKey: "seahorse",
      tier: 0,
      predator: false,
      statusEffect: "none",
      score: 22,
      growth: 6,
      targetHeightPx: 32,
      opaqueHeightPx: 248,
      opaqueWidthPx: 162,
      speedMin: 72,
      speedMax: 120,
      chaseSpeed: 0,
      detectRadius: 0,
      loseInterestRadius: 0
    },
    clownfish: {
      kind: "clownfish",
      label: "Maldivian Anemonefish",
      bio: "Iconic bright-orange Maldivian reef clownfish with crisp white stripes.",
      iconFile: "assets/sprites/clownfish.png",
      textureKey: "clownfish",
      tier: 1,
      predator: false,
      statusEffect: "none",
      score: 30,
      growth: 9,
      targetHeightPx: 66,
      opaqueHeightPx: 274,
      opaqueWidthPx: 320,
      speedMin: 105,
      speedMax: 170,
      chaseSpeed: 0,
      detectRadius: 0,
      loseInterestRadius: 0
    },
    powder_tang: {
      kind: "powder_tang",
      label: "Powder Blue Tang",
      bio: "Signature sky-blue Maldivian surgeonfish with a sunny-yellow dorsal fin!",
      iconFile: "assets/sprites/powder_tang.png",
      textureKey: "powder_tang",
      tier: 1,
      predator: false,
      statusEffect: "none",
      score: 38,
      growth: 9,
      targetHeightPx: 66,
      opaqueHeightPx: 190,
      opaqueWidthPx: 248,
      speedMin: 118,
      speedMax: 190,
      chaseSpeed: 0,
      detectRadius: 0,
      loseInterestRadius: 0
    },
    butterflyfish: {
      kind: "butterflyfish",
      label: "Moorish Butterflyfish",
      bio: "Cheerful yellow-and-white striped coral browser of sunlit Maldivian atolls.",
      iconFile: "assets/sprites/butterflyfish.png",
      textureKey: "butterflyfish",
      tier: 1,
      predator: false,
      statusEffect: "none",
      score: 36,
      growth: 9,
      targetHeightPx: 68,
      opaqueHeightPx: 217,
      opaqueWidthPx: 248,
      speedMin: 115,
      speedMax: 185,
      chaseSpeed: 0,
      detectRadius: 0,
      loseInterestRadius: 0
    },
    lanternfish: {
      kind: "lanternfish",
      label: "Atoll Lanternfish",
      bio: "Bioluminescent night swimmer that lights up deep Maldivian channels.",
      iconFile: "assets/sprites/lanternfish.png",
      textureKey: "lanternfish",
      tier: 1,
      predator: false,
      statusEffect: "none",
      score: 42,
      growth: 10,
      targetHeightPx: 64,
      opaqueHeightPx: 171,
      opaqueWidthPx: 248,
      speedMin: 100,
      speedMax: 165,
      chaseSpeed: 0,
      detectRadius: 0,
      loseInterestRadius: 0
    },
    angelfish: {
      kind: "angelfish",
      label: "Regal Angelfish",
      bio: "Vibrant ribbon-striped reef royalty gliding over coral drop-offs.",
      iconFile: "assets/sprites/angelfish.png",
      textureKey: "angelfish",
      tier: 2,
      predator: false,
      statusEffect: "none",
      score: 55,
      growth: 13,
      targetHeightPx: 102,
      opaqueHeightPx: 279,
      opaqueWidthPx: 320,
      speedMin: 115,
      speedMax: 180,
      chaseSpeed: 0,
      detectRadius: 0,
      loseInterestRadius: 0
    },
    pufferfish: {
      kind: "pufferfish",
      label: "Spiny Atoll Puffer",
      bio: "Bouncy spiky puffer! Eating without a shield briefly slows you with POISON.",
      iconFile: "assets/sprites/pufferfish.png",
      textureKey: "pufferfish",
      tier: 2,
      predator: false,
      statusEffect: "poison",
      score: 72,
      growth: 14,
      targetHeightPx: 98,
      opaqueHeightPx: 217,
      opaqueWidthPx: 248,
      speedMin: 82,
      speedMax: 138,
      chaseSpeed: 0,
      detectRadius: 0,
      loseInterestRadius: 0
    },
    lionfish: {
      kind: "lionfish",
      label: "Red Lionfish",
      bio: "Feathery venomous fins! Chomping it unshielded triggers brief POISON slow.",
      iconFile: "assets/sprites/lionfish.png",
      textureKey: "lionfish",
      tier: 2,
      predator: false,
      statusEffect: "poison",
      score: 85,
      growth: 15,
      targetHeightPx: 102,
      opaqueHeightPx: 231,
      opaqueWidthPx: 248,
      speedMin: 88,
      speedMax: 142,
      chaseSpeed: 0,
      detectRadius: 0,
      loseInterestRadius: 0
    },
    electric_ray: {
      kind: "electric_ray",
      label: "Torpedo Electric Ray",
      bio: "Crackling Maldivian ray! Bumping it unleashes a brief SHOCK stun zap!",
      iconFile: "assets/sprites/electric_ray.png",
      textureKey: "electric_ray",
      tier: 2,
      predator: false,
      statusEffect: "shock",
      score: 95,
      growth: 16,
      targetHeightPx: 98,
      opaqueHeightPx: 154,
      opaqueWidthPx: 320,
      speedMin: 112,
      speedMax: 168,
      chaseSpeed: 0,
      detectRadius: 0,
      loseInterestRadius: 0
    },
    octopus: {
      kind: "octopus",
      label: "Maldivian Reef Octopus",
      bio: "Clever coral octopus! Squirts a cartoon INK BLIND splatter when chomped!",
      iconFile: "assets/sprites/octopus.png",
      textureKey: "octopus",
      tier: 2,
      predator: false,
      statusEffect: "ink",
      score: 90,
      growth: 15,
      targetHeightPx: 104,
      opaqueHeightPx: 199,
      opaqueWidthPx: 320,
      speedMin: 105,
      speedMax: 162,
      chaseSpeed: 0,
      detectRadius: 0,
      loseInterestRadius: 0
    },
    barracuda: {
      kind: "barracuda",
      label: "Chevron Barracuda",
      bio: "Fast silver atoll hunter that patrols reef channels in swift bursts.",
      iconFile: "assets/sprites/barracuda.png",
      textureKey: "barracuda",
      tier: 2,
      predator: true,
      statusEffect: "none",
      score: 95,
      growth: 18,
      targetHeightPx: 108,
      opaqueHeightPx: 174,
      opaqueWidthPx: 740,
      speedMin: 165,
      speedMax: 225,
      chaseSpeed: 285,
      detectRadius: 205,
      loseInterestRadius: 275
    },
    swordfish: {
      kind: "swordfish",
      label: "Indian Ocean Sailfish",
      bio: "Cobalt-blue speedster with a razor bill\u2014one of the fastest fish in the ocean!",
      iconFile: "assets/sprites/swordfish.png",
      textureKey: "swordfish",
      tier: 2,
      predator: true,
      statusEffect: "none",
      score: 110,
      growth: 19,
      targetHeightPx: 104,
      opaqueHeightPx: 182,
      opaqueWidthPx: 384,
      speedMin: 185,
      speedMax: 245,
      chaseSpeed: 305,
      detectRadius: 215,
      loseInterestRadius: 285
    },
    shark: {
      kind: "shark",
      label: "Blacktip Reef Shark",
      bio: "Apex predator of the Maldivian lagoons. Reach MEGA size to chomp it!",
      iconFile: "assets/sprites/shark.png",
      textureKey: "shark",
      tier: 3,
      predator: true,
      statusEffect: "none",
      score: 185,
      growth: 26,
      targetHeightPx: 150,
      opaqueHeightPx: 205,
      opaqueWidthPx: 374,
      speedMin: 145,
      speedMax: 200,
      chaseSpeed: 265,
      detectRadius: 235,
      loseInterestRadius: 315
    }
  };
  var EXTRA_FISH_SPRITES = {
    fish_chromis: {
      textureKey: "fish_chromis",
      iconFile: "assets/sprites/fish_chromis.png",
      opaqueWidthPx: 384,
      opaqueHeightPx: 279
    },
    fish_parrotfish: {
      textureKey: "fish_parrotfish",
      iconFile: "assets/sprites/fish_parrotfish.png",
      opaqueWidthPx: 384,
      opaqueHeightPx: 270
    },
    fish_wrasse: {
      textureKey: "fish_wrasse",
      iconFile: "assets/sprites/fish_wrasse.png",
      opaqueWidthPx: 384,
      opaqueHeightPx: 217
    },
    fish_bannerfish: {
      textureKey: "fish_bannerfish",
      iconFile: "assets/sprites/fish_bannerfish.png",
      opaqueWidthPx: 384,
      opaqueHeightPx: 340
    },
    fish_triggerfish: {
      textureKey: "fish_triggerfish",
      iconFile: "assets/sprites/fish_triggerfish.png",
      opaqueWidthPx: 384,
      opaqueHeightPx: 278
    },
    fish_dartfish: {
      textureKey: "fish_dartfish",
      iconFile: "assets/sprites/fish_dartfish.png",
      opaqueWidthPx: 372,
      opaqueHeightPx: 248
    },
    fish_boxfish: {
      textureKey: "fish_boxfish",
      iconFile: "assets/sprites/fish_boxfish.png",
      opaqueWidthPx: 384,
      opaqueHeightPx: 258
    },
    fish_manta: {
      textureKey: "fish_manta",
      iconFile: "assets/sprites/fish_manta.png",
      opaqueWidthPx: 384,
      opaqueHeightPx: 272
    },
    fish_grouper: {
      textureKey: "fish_grouper",
      iconFile: "assets/sprites/fish_grouper.png",
      opaqueWidthPx: 384,
      opaqueHeightPx: 276
    },
    fish_hammerhead: {
      textureKey: "fish_hammerhead",
      iconFile: "assets/sprites/fish_hammerhead.png",
      opaqueWidthPx: 504,
      opaqueHeightPx: 301
    },
    fish_mandarinfish: {
      textureKey: "fish_mandarinfish",
      iconFile: "assets/sprites/fish_mandarinfish.png",
      opaqueWidthPx: 384,
      opaqueHeightPx: 248
    },
    fish_moorish_idol: {
      textureKey: "fish_moorish_idol",
      iconFile: "assets/sprites/fish_moorish_idol.png",
      opaqueWidthPx: 384,
      opaqueHeightPx: 310
    },
    fish_moray: {
      textureKey: "fish_moray",
      iconFile: "assets/sprites/fish_moray.png",
      opaqueWidthPx: 430,
      opaqueHeightPx: 113
    },
    fish_sunfish: {
      textureKey: "fish_sunfish",
      iconFile: "assets/sprites/fish_sunfish.png",
      opaqueWidthPx: 290,
      opaqueHeightPx: 384
    },
    fish_marlin: {
      textureKey: "fish_marlin",
      iconFile: "assets/sprites/fish_marlin.png",
      opaqueWidthPx: 480,
      opaqueHeightPx: 218
    },
    fish_coelacanth: {
      textureKey: "fish_coelacanth",
      iconFile: "assets/sprites/fish_coelacanth.png",
      opaqueWidthPx: 384,
      opaqueHeightPx: 204
    },
    fish_nautilus: {
      textureKey: "fish_nautilus",
      iconFile: "assets/sprites/fish_nautilus.png",
      opaqueWidthPx: 353,
      opaqueHeightPx: 288
    },
    fish_whale_shark: {
      textureKey: "fish_whale_shark",
      iconFile: "assets/sprites/fish_whale_shark.png",
      opaqueWidthPx: 480,
      opaqueHeightPx: 173
    }
  };
  var ALL_FISH_KINDS = Object.keys(FISH_SPECIES);
  var POWERUP_INFO = {
    frenzy: {
      frame: 0,
      label: "FRENZY DASH",
      color: "#FFCA4A",
      hex: 16763466,
      duration: 7.5
    },
    shield: {
      frame: 1,
      label: "PEARL SHIELD",
      color: "#6CF5E8",
      hex: 7140840,
      duration: 18
    },
    megajaw: {
      frame: 2,
      label: "MEGA JAW",
      color: "#FFD268",
      hex: 16765544,
      duration: 4
    },
    starfish: {
      frame: 3,
      label: "STARFISH BOOST!",
      color: "#D59BFF",
      hex: 13999103,
      duration: 0
    }
  };
  var SHOP_ITEMS = [
    // --- ABILITIES ---
    {
      id: "ability_breach",
      category: "ability",
      name: "Sky Breach Fin",
      description: "Dash upward at the ocean surface to leap into the air & grab Sky Pearls!",
      price: 5,
      previewColor: "#4EE1FF"
    },
    {
      id: "ability_magnet",
      category: "ability",
      name: "Pearl Magnet Fin",
      description: "Pulls nearby loose pearls toward Pip from further away!",
      price: 12,
      previewColor: "#FFE047"
    },
    // --- INTEGRATED BODY SKINS ---
    {
      id: "skin_cadet",
      category: "skin",
      name: "Cadet Teal",
      description: "Pip\u2019s classic sunlit ocean-cadet scales.",
      price: 0,
      tintHex: 16777215,
      skinPattern: "cadet",
      previewColor: "#3FE2D0"
    },
    {
      id: "skin_tiger",
      category: "skin",
      name: "Tiger Reef",
      description: "Fiery orange scales with bold curved dark tiger stripes & cream belly!",
      price: 8,
      tintHex: 16777215,
      skinPattern: "tiger",
      previewColor: "#FF7824"
    },
    {
      id: "skin_koi",
      category: "skin",
      name: "Imperial Koi",
      description: "Snow-white scales with vermilion & sumi-ink calico koi markings!",
      price: 10,
      tintHex: 16777215,
      skinPattern: "koi",
      previewColor: "#F23827"
    },
    {
      id: "skin_golden",
      category: "skin",
      name: "Sunburst Gold",
      description: "Radiant gilded scales with sunburst rays & pearl belly!",
      price: 10,
      tintHex: 16777215,
      skinPattern: "golden",
      previewColor: "#FFE047"
    },
    {
      id: "skin_coral",
      category: "skin",
      name: "Coral Sunset",
      description: "Tropical peach-magenta ombr\xE9 with turquoise reef chevrons!",
      price: 12,
      tintHex: 16777215,
      skinPattern: "coral",
      previewColor: "#FF5E7E"
    },
    {
      id: "skin_emerald",
      category: "skin",
      name: "Kelp Camo",
      description: "Lush emerald-jade scales with forest kelp markings & lime accents!",
      price: 12,
      tintHex: 16777215,
      skinPattern: "emerald",
      previewColor: "#32CC70"
    },
    {
      id: "skin_frost",
      category: "skin",
      name: "Glacier Crystal",
      description: "Arctic ice-blue scales etched with shimmering frost facets!",
      price: 14,
      tintHex: 16777215,
      skinPattern: "frost",
      previewColor: "#7CF8FF"
    },
    {
      id: "skin_cosmic",
      category: "skin",
      name: "Biolume Abyss",
      description: "Deep-sea indigo scales lit with glowing neon-cyan & magenta circuits!",
      price: 16,
      tintHex: 16777215,
      skinPattern: "neon",
      previewColor: "#3BF7FF"
    },
    {
      id: "skin_ruby",
      category: "skin",
      name: "Crimson Reef",
      description: "Bold ruby champion scales accented with golden pearl spots!",
      price: 18,
      tintHex: 16777215,
      skinPattern: "ruby",
      previewColor: "#E83B5C"
    },
    {
      id: "skin_volcanic",
      category: "skin",
      name: "Magma Ember",
      description: "Obsidian scales laced with glowing molten lava cracks!",
      price: 20,
      tintHex: 16777215,
      skinPattern: "volcanic",
      previewColor: "#FF6B1A"
    },
    {
      id: "skin_royal",
      category: "skin",
      name: "Royal Armor",
      description: "Regal sapphire scales plated with shimmering golden scalloped armor!",
      price: 24,
      tintHex: 16777215,
      skinPattern: "royal",
      previewColor: "#FFD84D"
    },
    // --- HATS & COSMETIC ACCESSORIES ---
    {
      id: "hat_none",
      category: "hat",
      name: "Star Crest",
      description: "Pip\u2019s natural golden starfish crest.",
      price: 0,
      hatFrame: -1,
      previewColor: "#FFE047"
    },
    {
      id: "hat_shades",
      category: "hat",
      name: "Cool Reef Shades",
      description: "Sleek tinted sunglasses perched right over Pip\u2019s eyes!",
      price: 6,
      cosmeticKey: "shades",
      previewColor: "#4EE1FF"
    },
    {
      id: "hat_bow",
      category: "hat",
      name: "Coral Ribbon Bow",
      description: "Glossy pink-coral reef bow with a pearl knot!",
      price: 7,
      cosmeticKey: "bow",
      previewColor: "#FF5C93"
    },
    {
      id: "hat_snorkel",
      category: "hat",
      name: "Bubble Snorkel",
      description: "Bright reef-explorer diving mask!",
      price: 8,
      hatFrame: 3,
      previewColor: "#FF9E3D"
    },
    {
      id: "hat_goggles",
      category: "hat",
      name: "Explorer Goggles",
      description: "Brass & cyan deep-sea goggles.",
      price: 10,
      hatFrame: 1,
      previewColor: "#4EE1FF"
    },
    {
      id: "hat_chef",
      category: "hat",
      name: "Reef Chef Toque",
      description: "Fluffy white chef hat for a fish with a big appetite!",
      price: 10,
      cosmeticKey: "chef",
      previewColor: "#FFFFFF"
    },
    {
      id: "hat_captain",
      category: "hat",
      name: "Admiral Cap",
      description: "Crisp nautical captain\u2019s cap with gold braid!",
      price: 12,
      cosmeticKey: "captain",
      previewColor: "#1D356B"
    },
    {
      id: "hat_crown",
      category: "hat",
      name: "Reef Crown",
      description: "Royal golden crown with ruby gem!",
      price: 14,
      hatFrame: 0,
      previewColor: "#FFD84D"
    },
    {
      id: "hat_bandana",
      category: "hat",
      name: "Pirate Bandana",
      description: "Swashbuckling polka-dot scarf!",
      price: 15,
      hatFrame: 2,
      previewColor: "#FF5A72"
    },
    {
      id: "hat_viking",
      category: "hat",
      name: "Reef Viking Helm",
      description: "Polished iron helm with curved ivory horns!",
      price: 16,
      cosmeticKey: "viking",
      previewColor: "#D4E4F7"
    },
    {
      id: "hat_tophat",
      category: "hat",
      name: "Dapper Top Hat",
      description: "Sleek midnight top hat with crimson ribbon & gold buckle!",
      price: 18,
      cosmeticKey: "tophat",
      previewColor: "#E83B5C"
    },
    {
      id: "hat_wizard",
      category: "hat",
      name: "Tide Wizard Hat",
      description: "Starry indigo wizard hat imbued with ocean magic!",
      price: 20,
      cosmeticKey: "wizard",
      previewColor: "#8D5CFF"
    },
    {
      id: "hat_halo",
      category: "hat",
      name: "Pearl Halo",
      description: "Luminous floating golden halo that bobs above Pip!",
      price: 22,
      cosmeticKey: "halo",
      previewColor: "#FFE65C"
    },
    // --- SWIM TRAILS ---
    {
      id: "trail_bubbles",
      category: "trail",
      name: "Classic Bubbles",
      description: "Crisp ocean bubbles on every dash.",
      price: 0,
      trailKind: "bubbles",
      previewColor: "#9BF9FF"
    },
    {
      id: "trail_rainbow",
      category: "trail",
      name: "Rainbow Bubbles",
      description: "Colorful prismatic bubbles as you swim!",
      price: 10,
      trailKind: "rainbow",
      previewColor: "#FF8AE2"
    },
    {
      id: "trail_sparkles",
      category: "trail",
      name: "Starlight Sparkles",
      description: "Twinkling golden star trail!",
      price: 14,
      trailKind: "sparkles",
      previewColor: "#FFE65C"
    },
    {
      id: "trail_hearts",
      category: "trail",
      name: "Reef Hearts",
      description: "Adorable floating pink hearts!",
      price: 16,
      trailKind: "hearts",
      previewColor: "#FF6B9D"
    },
    {
      id: "trail_lightning",
      category: "trail",
      name: "Volt Sparks",
      description: "Crackling electric-cyan lightning trail!",
      price: 18,
      trailKind: "lightning",
      previewColor: "#4EE1FF"
    },
    {
      id: "trail_fire",
      category: "trail",
      name: "Thermal Embers",
      description: "Blazing molten-gold underwater ember wake!",
      price: 20,
      trailKind: "fire",
      previewColor: "#FF7B29"
    },
    {
      id: "trail_pearls",
      category: "trail",
      name: "Pearl Shimmer",
      description: "Luminous iridescent pearl wake!",
      price: 22,
      trailKind: "pearls",
      previewColor: "#B8FFF5"
    }
  ];
  function getShopItem(id) {
    return SHOP_ITEMS.find((item) => item.id === id);
  }
  var PATH_DOTS_PER_SEGMENT = 5;
  var PATH_DOT_LETTERS = ["", "A", "B", "C", "D", "E"];
  function getPathDotLevelId(fromLevelId, dotIndex) {
    return 1e3 + fromLevelId * 10 + dotIndex;
  }
  function isPathDotLevelId(levelId) {
    return levelId >= 1e3 && levelId < 2e3;
  }
  function getPathDotParentLevelId(levelId) {
    return Math.floor((levelId - 1e3) / 10);
  }
  function getPathDotIndex(levelId) {
    return (levelId - 1e3) % 10;
  }
  function getBranchBonusLevelId(parentLevelId) {
    return 2e3 + parentLevelId;
  }
  function isBranchBonusLevelId(levelId) {
    return levelId >= 2e3 && levelId < 2500;
  }
  function getBranchBonusParentLevelId(levelId) {
    return levelId - 2e3;
  }
  var MAP_BRANCH_BONUS_LAYOUTS = {
    1: [
      { parentStageIdx: 1, mapX: 0.48, mapY: 0.23, portraitSide: "left" },
      { parentStageIdx: 3, mapX: 0.5, mapY: 0.67, portraitSide: "right" }
    ],
    2: [
      { parentStageIdx: 1, mapX: 0.15, mapY: 0.24, portraitSide: "left" },
      { parentStageIdx: 4, mapX: 0.9, mapY: 0.24, portraitSide: "right" }
    ],
    3: [
      { parentStageIdx: 2, mapX: 0.63, mapY: 0.23, portraitSide: "right" },
      { parentStageIdx: 4, mapX: 0.86, mapY: 0.66, portraitSide: "left" }
    ],
    4: [
      { parentStageIdx: 1, mapX: 0.43, mapY: 0.23, portraitSide: "left" },
      { parentStageIdx: 4, mapX: 0.87, mapY: 0.25, portraitSide: "right" }
    ],
    5: [
      { parentStageIdx: 0, mapX: 0.12, mapY: 0.66, portraitSide: "right" },
      { parentStageIdx: 3, mapX: 0.74, mapY: 0.24, portraitSide: "left" }
    ],
    6: [
      { parentStageIdx: 1, mapX: 0.09, mapY: 0.24, portraitSide: "left" },
      { parentStageIdx: 3, mapX: 0.89, mapY: 0.26, portraitSide: "right" }
    ],
    7: [
      { parentStageIdx: 0, mapX: 0.38, mapY: 0.66, portraitSide: "right" },
      { parentStageIdx: 4, mapX: 0.57, mapY: 0.23, portraitSide: "left" }
    ],
    8: [
      { parentStageIdx: 1, mapX: 0.63, mapY: 0.23, portraitSide: "left" },
      { parentStageIdx: 4, mapX: 0.87, mapY: 0.66, portraitSide: "right" }
    ],
    9: [
      { parentStageIdx: 0, mapX: 0.38, mapY: 0.23, portraitSide: "right" },
      { parentStageIdx: 4, mapX: 0.89, mapY: 0.24, portraitSide: "left" }
    ],
    10: [
      { parentStageIdx: 0, mapX: 0.35, mapY: 0.66, portraitSide: "right" },
      { parentStageIdx: 3, mapX: 0.91, mapY: 0.24, portraitSide: "left" }
    ],
    11: [
      { parentStageIdx: 0, mapX: 0.1, mapY: 0.24, portraitSide: "right" },
      { parentStageIdx: 5, mapX: 0.58, mapY: 0.23, portraitSide: "left" }
    ],
    12: [
      { parentStageIdx: 0, mapX: 0.08, mapY: 0.4, portraitSide: "right" },
      { parentStageIdx: 4, mapX: 0.92, mapY: 0.66, portraitSide: "left" }
    ]
  };
  function getBranchBonusSpecsForMap(mapId) {
    if (mapId <= 0) return [];
    const chapter = CAMPAIGN_LEVELS.filter((l) => l.mapId === mapId);
    if (chapter.length < 6) return [];
    const layout = MAP_BRANCH_BONUS_LAYOUTS[mapId] ?? MAP_BRANCH_BONUS_LAYOUTS[1];
    const firstEntry = layout[0];
    const secondEntry = layout[1];
    const firstParent = chapter[firstEntry.parentStageIdx] ?? chapter[0];
    const secondParent = chapter[secondEntry.parentStageIdx] ?? chapter[4];
    const secondKind = secondParent.allowBreach ? "sky_breach" : "pearl_frenzy";
    return [
      {
        parentStageIdx: firstEntry.parentStageIdx,
        parentLevelId: firstParent.id,
        bonusLevelId: getBranchBonusLevelId(firstParent.id),
        mapX: firstEntry.mapX,
        mapY: firstEntry.mapY,
        portraitSide: firstEntry.portraitSide,
        bonusKind: "pearl_frenzy",
        shortLabel: "Pearl Cove"
      },
      {
        parentStageIdx: secondEntry.parentStageIdx,
        parentLevelId: secondParent.id,
        bonusLevelId: getBranchBonusLevelId(secondParent.id),
        mapX: secondEntry.mapX,
        mapY: secondEntry.mapY,
        portraitSide: secondEntry.portraitSide,
        bonusKind: secondKind,
        shortLabel: secondKind === "sky_breach" ? "Sky Atoll" : "Pearl Vault"
      }
    ];
  }
  var PATH_DOT_CACHE = /* @__PURE__ */ new Map();
  var BRANCH_BONUS_CACHE = /* @__PURE__ */ new Map();
  function getLevelConfig(levelId) {
    if (isBranchBonusLevelId(levelId)) {
      const cached = BRANCH_BONUS_CACHE.get(levelId);
      if (cached) return cached;
      const parentId = getBranchBonusParentLevelId(levelId);
      const base = CAMPAIGN_LEVELS.find((l) => l.id === parentId) ?? CAMPAIGN_LEVELS[0];
      const isSecondBranch = base.stageIndex >= 4;
      const bonusKind = isSecondBranch && base.allowBreach ? "sky_breach" : "pearl_frenzy";
      const isSky = bonusKind === "sky_breach";
      const duration = isSky ? 30 + Math.min(6, Math.floor(base.mapId / 2)) : 28 + Math.min(6, Math.floor(base.mapId / 2));
      const name = isSky ? `${base.biome} Sky Atoll` : isSecondBranch ? `${base.biome} Pearl Vault` : `${base.biome} Pearl Cove`;
      const story = isSky ? `SIDE BONUS! An off-path aerial lagoon connected to ${base.name}\u2014dash upward through the waves for ${duration}s of Sky Pearls!` : `SIDE BONUS! A hidden predator-free cove branching off ${base.name}\u2014scoop drifting Pearls & Starfish boosts for ${duration}s!`;
      const s1 = Math.round(900 + base.mapId * 140);
      const s2 = Math.round(s1 * 1.9);
      const s3 = Math.round(s1 * 3);
      const branchBonus = {
        ...base,
        id: levelId,
        name,
        story,
        cutsceneBeats: [],
        goalGrowth: 9999,
        isBonus: true,
        bonusKind,
        bonusDuration: duration,
        allowBreach: isSky ? true : base.allowBreach,
        boss: void 0,
        unlockRequirement: base.id,
        whirlpoolInterval: 0,
        subInterval: 0,
        maxPredators: 0,
        hasSharks: false,
        powerupInterval: 4.4,
        badgeColor: isSky ? "#4EE1FF" : "#FFE047",
        starThresholds: [s1, s2, s3]
      };
      BRANCH_BONUS_CACHE.set(levelId, branchBonus);
      return branchBonus;
    }
    if (isPathDotLevelId(levelId)) {
      const cached = PATH_DOT_CACHE.get(levelId);
      if (cached) return cached;
      const parentId = getPathDotParentLevelId(levelId);
      const dotIndex = getPathDotIndex(levelId);
      const base = CAMPAIGN_LEVELS.find((l) => l.id === parentId) ?? CAMPAIGN_LEVELS[0];
      const letter = PATH_DOT_LETTERS[dotIndex] ?? `${dotIndex}`;
      let name;
      let story;
      let goalGrowth = Math.max(55, Math.round(base.goalGrowth * 0.48));
      let isBonus = false;
      let bonusKind = void 0;
      let bonusDuration = void 0;
      let maxPredators = Math.max(1, base.maxPredators - 1);
      let whirlpoolInterval = base.whirlpoolInterval > 0 ? base.whirlpoolInterval * 1.2 : 0;
      let subInterval = base.subInterval > 0 ? base.subInterval * 1.25 : 0;
      let starScale = 0.5;
      if (dotIndex === 1) {
        name = `Reef Sprint ${base.id}-${letter}`;
        story = `A brisk stepping-stone reef run! Gobble schools fast to grow and claim bonus pearls past ${base.name}.`;
        goalGrowth = Math.max(55, Math.round(base.goalGrowth * 0.42));
        maxPredators = Math.max(1, base.maxPredators - 1);
        whirlpoolInterval = 0;
        subInterval = 0;
        starScale = 0.46;
      } else if (dotIndex === 2) {
        name = `Pearl Current ${base.id}-${letter}`;
        story = `A shimmering current packed with drifting pearls! Scoop as many pearls as you can in 22 seconds!`;
        isBonus = true;
        bonusKind = "pearl_frenzy";
        bonusDuration = 22;
        goalGrowth = 9999;
        maxPredators = 0;
        whirlpoolInterval = 0;
        subInterval = 0;
        starScale = 0.52;
      } else if (dotIndex === 3) {
        name = `Chomp Rush ${base.id}-${letter}`;
        story = `Dense fish schools surge through the channel! Chain big combos to outgrow the reef at top speed!`;
        goalGrowth = Math.max(65, Math.round(base.goalGrowth * 0.5));
        maxPredators = Math.max(1, base.maxPredators);
        starScale = 0.56;
      } else if (dotIndex === 4) {
        if (base.allowBreach) {
          name = `Wave Leap ${base.id}-${letter}`;
          story = `Sunlit swells ahead! Dash upward through the surface to snag floating Sky Pearls for 24 seconds!`;
          isBonus = true;
          bonusKind = "sky_breach";
          bonusDuration = 24;
          goalGrowth = 9999;
          maxPredators = 0;
          whirlpoolInterval = 0;
          subInterval = 0;
        } else {
          name = `Current Drift ${base.id}-${letter}`;
          story = `Swirling ocean currents carry extra powerups and swift schools\u2014ride the flow and grow fast!`;
          goalGrowth = Math.max(70, Math.round(base.goalGrowth * 0.56));
          maxPredators = Math.max(1, base.maxPredators);
        }
        starScale = 0.6;
      } else {
        name = `Predator Dash ${base.id}-${letter}`;
        story = `Swift predators patrol this final stepping-stone crossing\u2014use Frenzy Dashes to break through for extra pearls!`;
        goalGrowth = Math.max(78, Math.round(base.goalGrowth * 0.64));
        maxPredators = Math.max(2, base.maxPredators);
        starScale = 0.66;
      }
      const dotLevel = {
        ...base,
        id: levelId,
        name,
        story,
        cutsceneBeats: [],
        // Quick arcade stepping-stone stages jump straight into action!
        goalGrowth,
        isBonus,
        bonusKind,
        bonusDuration,
        boss: void 0,
        unlockRequirement: base.id,
        whirlpoolInterval,
        subInterval,
        maxPredators,
        powerupInterval: Math.max(6.2, base.powerupInterval * 0.78),
        starThresholds: [
          Math.round(base.starThresholds[0] * starScale),
          Math.round(base.starThresholds[1] * (starScale + 0.05)),
          Math.round(base.starThresholds[2] * (starScale + 0.1))
        ]
      };
      PATH_DOT_CACHE.set(levelId, dotLevel);
      return dotLevel;
    }
    return CAMPAIGN_LEVELS.find((l) => l.id === levelId) ?? CAMPAIGN_LEVELS[0];
  }
  var HAZARD_CONFIG = {
    whirlpoolDuration: 6,
    whirlpoolRadius: 230,
    whirlpoolPull: 320,
    subSpeed: 145,
    depthChargeFuse: 3.1,
    depthChargeBlastRadius: 140
  };

  // src/reefCompanion.ts
  var cast = {
    marlo: { artHeight: 170, cadence: 1.7, ability: "Dash boost", name: "Marlo", height: 47, help: "Follow my current for a quicker dash." },
    pinch: { artHeight: 166, cadence: 1.1, ability: "Shell guard", name: "Old Pinch", height: 39, help: "Stay near my shell. I can block a hit." },
    nova: { artHeight: 88, cadence: 0.65, ability: "Predator sweep", name: "Nova", height: 50, help: "I'll scatter predators with my tusk." },
    dot: { artHeight: 170, cadence: 2, ability: "Pearl pull", name: "Dot", height: 37, help: "My lights will draw pearls closer." }
  };
  var missions = [
    ["marlo", "escort", [8, 11, 13, 15]],
    ["marlo", "help", [9, 10, 12, 14, 19, 20, 26, 31, 46, 55, 61, 66, 72, 82]],
    ["pinch", "escort", [17, 27, 33, 69, 73]],
    ["pinch", "help", [16, 18, 21, 23, 25, 28, 30, 32, 34, 35, 47, 50, 52, 59, 65, 80]],
    ["nova", "help", [44, 45, 48, 49, 60, 64, 67, 70, 74, 81]],
    ["dot", "escort", [54, 57, 62]],
    ["dot", "help", [56, 58, 63, 75, 83, 84]]
  ];
  var ReefCompanion = class _ReefCompanion {
    constructor(scene, who, role, x, y) {
      this.who = who;
      this.role = role;
      const model = cast[who];
      this.name = model.name;
      this.instruction = role === "escort" ? "Stay close to guard " + model.name + "." : model.help;
      this.sprite = scene.add.image(x - 46, y + 14, "ally-" + who, 0).setDepth(120);
      this.sprite.setScale(model.height / model.artHeight);
      this.label = scene.add.text(0, 0, "", {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: "13px",
        color: "#fff6dd",
        align: "center",
        backgroundColor: "#3c2d26",
        padding: { x: 5, y: 2 }
      }).setOrigin(0.5, 1).setResolution(2).setDepth(121);
      this.shieldRing = scene.add.circle(x, y, model.height * 0.68, 7861486, 0.12).setStrokeStyle(2, 10878970, 0.9).setDepth(119).setVisible(false);
      this.caption();
      this.follow(0, x, y, true);
    }
    static forLevel(scene, id, x, y) {
      const mission = missions.find(([, , ids]) => ids.includes(id));
      return mission ? new _ReefCompanion(scene, mission[0], mission[1], x, y) : null;
    }
    sprite;
    label;
    name;
    instruction;
    hearts = 3;
    meals = 0;
    feedingTier = 0;
    biteCooldown = 0;
    static milestones = [3, 7, 12];
    shielded = false;
    mega = false;
    shieldRing;
    hurtCooldown = 0;
    cooldown = 0;
    exposure = 0;
    phase = 0;
    lastCaption = "";
    follow(dt, x, y, right, frenzy = false, mega = false, prey) {
      this.mega = mega;
      const size = (1 + this.feedingTier * 0.2) * (mega ? 1.35 : 1);
      this.sprite.setScale(cast[this.who].height / cast[this.who].artHeight * size);
      this.shieldRing.setScale(size);
      this.biteCooldown = Math.max(0, this.biteCooldown - dt);
      this.hurtCooldown = Math.max(0, this.hurtCooldown - dt);
      this.sprite.setAlpha(this.hurtCooldown > 2.6 ? 0.65 : 1);
      this.cooldown = Math.max(0, this.cooldown - dt);
      const tx = import_phaser2.default.Math.Clamp(prey?.x ?? x + (right ? -54 : 54), 26, WORLD_WIDTH - 26);
      const ty = import_phaser2.default.Math.Clamp(prey?.y ?? y + 17, WATER_SURFACE_Y + 34, WORLD_HEIGHT - SEABED_MARGIN);
      const dx = tx - this.sprite.x, dy = ty - this.sprite.y;
      const distance = Math.hypot(dx, dy);
      const step = (frenzy ? 760 : 460) * dt / Math.max(1, distance);
      const fraction = Math.min(prey ? 1 : 1 - Math.exp(-(frenzy ? 7 : 4.2) * dt), step);
      const speed = dt > 0 ? distance * fraction / dt : 0;
      this.phase = (this.phase + dt * cast[this.who].cadence * (0.58 + Math.min(1, speed / 290))) % 1;
      const frame = Math.floor(this.phase * 16);
      if (Number(this.sprite.frame.name) !== frame) this.sprite.setFrame(frame);
      this.sprite.x += dx * fraction;
      this.sprite.y += dy * fraction;
      this.shieldRing.setPosition(this.sprite.x, this.sprite.y).setVisible(this.shielded);
      if (Math.abs(dx) > 8) this.sprite.setFlipX(dx < 0);
      this.sprite.setAngle(import_phaser2.default.Math.Clamp(dy * (this.sprite.flipX ? -0.14 : 0.14), -14, 14));
      const view = this.sprite.scene.cameras.main.worldView;
      const inset = this.label.width / 2 + 4;
      const labelX = import_phaser2.default.Math.Clamp(this.sprite.x, view.left + inset, view.right - inset);
      this.label.setPosition(labelX, this.sprite.y - cast[this.who].height * size * 0.52 - 3);
    }
    guard(dt, threatened, protectedByPip) {
      const warning = threatened && !protectedByPip && this.hurtCooldown === 0;
      this.caption(warning, protectedByPip);
      this.exposure = warning ? this.exposure + dt : 0;
      if (this.exposure >= 0.65) {
        this.takeHit();
      }
    }
    eat() {
      this.biteCooldown = 0.65;
      this.meals++;
      const grew = this.meals === _ReefCompanion.milestones[this.feedingTier];
      if (grew) this.feedingTier++;
      this.caption();
      return grew;
    }
    sharePowerup(type) {
      if (type === "shield") this.shielded = true;
      if (type === "megajaw") this.mega = true;
      if (type === "starfish") this.hearts = Math.min(3, this.hearts + 1);
      this.caption();
    }
    takeHit() {
      if (this.mega || this.hurtCooldown > 0 || this.hearts === 0) return false;
      if (this.shielded) {
        this.shielded = false;
        this.shieldRing.setVisible(false);
      } else this.hearts--;
      this.hurtCooldown = 3;
      this.exposure = 0;
      this.caption();
      return true;
    }
    get healthText() {
      return "\u2665".repeat(this.hearts) + "\u2661".repeat(3 - this.hearts);
    }
    showHelp(inRange) {
      const ability = cast[this.who].ability;
      const detail = this.cooldown > 0 ? ability + " \xB7 " + Math.ceil(this.cooldown) + "s" : inRange ? ability : "Swim closer";
      this.setCaption(this.name + " " + this.healthText + "\n" + detail, "#bcfff0");
    }
    caption(warning = false, near = true) {
      if (this.role === "help") {
        this.showHelp(true);
        return;
      }
      const cue = warning ? "Danger! Guard " : near ? "Guard " : "Stay near ";
      this.setCaption(cue + this.name + " " + this.healthText, warning ? "#ffad88" : "#ffdf98");
    }
    setCaption(text, color) {
      if (this.meals > 0) {
        const next = _ReefCompanion.milestones[this.feedingTier];
        text += next ? "  \u2022  " + this.meals + "/" + next : "  \u2022  Full grown";
      }
      if (text === this.lastCaption) return;
      this.lastCaption = text;
      this.label.setText(text).setColor(color);
    }
    destroy() {
      this.sprite.destroy();
      this.label.destroy();
      this.shieldRing.destroy();
    }
  };

  // src/swimClips.json
  var swimClips_default = {
    angelfish: {
      width: 192,
      height: 144,
      scale: 2.40451
    },
    barracuda: {
      width: 448,
      height: 192,
      scale: 1.71296
    },
    butterflyfish: {
      width: 192,
      height: 144,
      scale: 1.85764
    },
    clownfish: {
      width: 192,
      height: 144,
      scale: 2.36111
    },
    electric_ray: {
      width: 192,
      height: 144,
      scale: 1.8125
    },
    fish_bannerfish: {
      width: 192,
      height: 144,
      scale: 2.91667
    },
    fish_boxfish: {
      width: 192,
      height: 144,
      scale: 2.19618
    },
    fish_chromis: {
      width: 192,
      height: 144,
      scale: 2.38715
    },
    fish_coelacanth: {
      width: 192,
      height: 144,
      scale: 2.15909
    },
    fish_dartfish: {
      width: 192,
      height: 144,
      scale: 2.12674
    },
    fish_grouper: {
      width: 192,
      height: 144,
      scale: 2.34375
    },
    fish_hammerhead: {
      width: 192,
      height: 144,
      scale: 2.82955
    },
    fish_mandarinfish: {
      width: 192,
      height: 144,
      scale: 2.15909
    },
    fish_manta: {
      width: 192,
      height: 144,
      scale: 2.32639
    },
    fish_marlin: {
      width: 192,
      height: 144,
      scale: 2.69886
    },
    fish_moorish_idol: {
      width: 192,
      height: 144,
      scale: 2.66493
    },
    fish_moray: {
      width: 192,
      height: 144,
      scale: 2.44318
    },
    fish_nautilus: {
      width: 192,
      height: 144,
      scale: 2.47396
    },
    fish_parrotfish: {
      width: 192,
      height: 144,
      scale: 2.30903
    },
    fish_sunfish: {
      width: 192,
      height: 144,
      scale: 3.29861
    },
    fish_triggerfish: {
      width: 192,
      height: 144,
      scale: 2.37847
    },
    fish_whale_shark: {
      width: 192,
      height: 144,
      scale: 2.70455
    },
    fish_wrasse: {
      width: 192,
      height: 144,
      scale: 2.15909
    },
    lanternfish: {
      width: 192,
      height: 144,
      scale: 1.46701
    },
    lionfish: {
      width: 192,
      height: 144,
      scale: 1.98785
    },
    mermaid_majestic: {
      width: 384,
      height: 176,
      scale: 1.36957
    },
    minnow: {
      width: 192,
      height: 144,
      scale: 1.92708
    },
    octopus: {
      width: 192,
      height: 144,
      scale: 1.80114
    },
    powder_tang: {
      width: 192,
      height: 144,
      scale: 1.62326
    },
    pufferfish: {
      width: 192,
      height: 144,
      scale: 1.85764
    },
    seahorse: {
      width: 192,
      height: 144,
      scale: 2.13542
    },
    shark: {
      width: 192,
      height: 144,
      scale: 2.86364
    },
    swordfish: {
      width: 192,
      height: 144,
      scale: 2.15909
    }
  };

  // src/campaignMission.ts
  var routes = {
    rescue: [5, 11, 19, 30, 41, 48, 53, 61, 74],
    escape: [4, 12, 20, 24, 27, 38, 51, 62, 65, 75, 79],
    current: [9, 22, 31, 37, 39, 45, 54, 60, 69, 73, 80, 83],
    recover: [2, 10, 17, 25, 32, 34, 55, 58, 66, 67, 71, 76, 82],
    shelter: [3, 13, 18, 23, 33, 40, 46, 50, 59, 68, 72, 81]
  };
  var byId = /* @__PURE__ */ new Map();
  for (const [kind, ids] of Object.entries(routes)) {
    for (const id of ids) byId.set(id, kind);
  }
  var instructions = {
    rescue: "Stay inside each bubble to free the trapped fish",
    escape: "Race through the rings before time runs out",
    current: "Cross the currents through each gate",
    recover: "Collect the marked pearl fragments",
    shelter: "Rest in each shelter to recover a heart"
  };
  function missionHint(id) {
    const kind = byId.get(id);
    return kind ? instructions[kind] + (needsGrowth(kind) ? " and fill the growth bar." : ".") : "";
  }
  function needsGrowth(kind) {
    return kind !== "rescue" && kind !== "escape";
  }
  var CampaignMission = class _CampaignMission {
    constructor(kind, level) {
      this.kind = kind;
      const count = 3 + Math.floor((level.mapId - 1) / 4) + Number(kind === "escape");
      this.hold = kind === "rescue" ? 0.55 : kind === "shelter" ? 1.6 : 0;
      this.texture = kind === "rescue" ? level.id === 11 ? "seahorse" : level.id === 30 ? "pufferfish" : level.id === 19 ? "clownfish" : level.id === 61 ? "lanternfish" : "minnow" : "pearl_gem";
      const direction = level.id % 2 ? -1 : 1;
      const path = kind === "escape" ? [285, 690, 440, -170, -690, -370] : kind === "current" ? [285, -280, 530, -500, 690] : kind === "shelter" ? [285, 610, 30, -510, -220] : [285, 720, 120, -560, -780];
      this.points = Array.from({ length: count }, (_, i) => ({
        x: 1100 + direction * path[i],
        y: 280 + (level.id * 137 + i * 307) % 550
      }));
      this.limit = 7 + count * 2 - Math.floor(level.mapId / 4);
      this.seconds = this.limit;
    }
    static forLevel(level) {
      const kind = byId.get(level.id);
      return kind && !level.boss && !level.isBonus ? new _CampaignMission(kind, level) : null;
    }
    points;
    limit;
    hold;
    texture;
    completed = 0;
    dwell = 0;
    seconds = 0;
    retries = 0;
    get requiresGrowth() {
      return needsGrowth(this.kind);
    }
    get progress() {
      return this.completed / this.points.length;
    }
    get target() {
      return this.points[this.completed];
    }
    get label() {
      const verb = { rescue: "FREE", escape: "RACE", current: "GATES", recover: "FIND", shelter: "HOLD" }[this.kind];
      const clock = this.kind === "escape" ? " \xB7 " + Math.ceil(this.seconds) + "s" : "";
      return verb + " " + this.completed + "/" + this.points.length + clock;
    }
    step(x, y, dt) {
      const target = this.target;
      if (!target) return false;
      if (this.kind === "escape" && this.completed && (this.seconds -= dt) <= 0) {
        this.completed = 0;
        this.seconds = this.limit + 5 * ++this.retries;
        return false;
      }
      if (Math.hypot(target.x - x, target.y - y) > 86) {
        this.dwell = 0;
        return false;
      }
      this.dwell += dt;
      if (this.dwell < this.hold) return false;
      this.dwell = 0;
      this.completed++;
      return true;
    }
  };

  // src/scenes/ReefScene.ts
  var import_phaser9 = __toESM(require_phaser());

  // src/audio.ts
  var import_phaser3 = __toESM(require_phaser());
  var BIOME_AUDIO_PROFILES = {
    // 0: Bonus Atoll (bright festive)
    0: {
      filterType: "lowpass",
      filterFreq: 300,
      filterQ: 1.2,
      ambientGain: 0.048,
      bgmRate: 1.06,
      bgmDetune: 80,
      chimeScaleCents: [0, 200, 400, 700, 900, 1200, 1400],
      cueKind: "marimba",
      cueIntervalMs: 1450,
      cueNotes: [523.25, 659.25, 783.99, 1046.5]
    },
    // 1: Sunlit Lagoon (warm cheerful reef)
    1: {
      filterType: "lowpass",
      filterFreq: 240,
      filterQ: 1.3,
      ambientGain: 0.052,
      bgmRate: 1,
      bgmDetune: 0,
      chimeScaleCents: [0, 200, 400, 700, 900, 1200],
      cueKind: "marimba",
      cueIntervalMs: 1750,
      cueNotes: [392, 440, 523.25, 587.33, 659.25]
    },
    // 2: Seagrass Meadows (breezy pastoral)
    2: {
      filterType: "bandpass",
      filterFreq: 280,
      filterQ: 1.8,
      ambientGain: 0.056,
      bgmRate: 0.98,
      bgmDetune: -40,
      chimeScaleCents: [0, 200, 500, 700, 900, 1200],
      cueKind: "kelp",
      cueIntervalMs: 1900,
      cueNotes: [329.63, 392, 440, 523.25]
    },
    // 3: Coral Reef (vibrant Lydian tropical)
    3: {
      filterType: "lowpass",
      filterFreq: 265,
      filterQ: 1.5,
      ambientGain: 0.054,
      bgmRate: 1.03,
      bgmDetune: 50,
      chimeScaleCents: [0, 200, 400, 600, 700, 900, 1100, 1200],
      cueKind: "marimba",
      cueIntervalMs: 1650,
      cueNotes: [440, 493.88, 554.37, 659.25, 739.99]
    },
    // 4: Kelp Forest (swaying Dorian mystery)
    4: {
      filterType: "bandpass",
      filterFreq: 220,
      filterQ: 2.2,
      ambientGain: 0.06,
      bgmRate: 0.95,
      bgmDetune: -90,
      chimeScaleCents: [0, 200, 300, 500, 700, 900, 1e3, 1200],
      cueKind: "kelp",
      cueIntervalMs: 1850,
      cueNotes: [293.66, 349.23, 392, 440, 523.25]
    },
    // 5: Sunken Shipwreck (hollow wooden/metallic sonar)
    5: {
      filterType: "bandpass",
      filterFreq: 190,
      filterQ: 2.8,
      ambientGain: 0.064,
      bgmRate: 0.93,
      bgmDetune: -130,
      chimeScaleCents: [0, 100, 300, 500, 700, 800, 1e3, 1200],
      cueKind: "sonar",
      cueIntervalMs: 2100,
      cueNotes: [311.13, 392, 466.16, 622.25]
    },
    // 6: Open Ocean (deep blue whale swells)
    6: {
      filterType: "lowpass",
      filterFreq: 175,
      filterQ: 1.6,
      ambientGain: 0.068,
      bgmRate: 1.02,
      bgmDetune: -30,
      chimeScaleCents: [0, 200, 400, 700, 900, 1100, 1200],
      cueKind: "whale",
      cueIntervalMs: 2400,
      cueNotes: [196, 246.94, 293.66, 329.63]
    },
    // 7: Frozen Waters (icy high crystalline sparkle)
    7: {
      filterType: "bandpass",
      filterFreq: 420,
      filterQ: 2.4,
      ambientGain: 0.048,
      bgmRate: 0.97,
      bgmDetune: 110,
      chimeScaleCents: [0, 200, 400, 600, 900, 1100, 1200],
      cueKind: "crystal",
      cueIntervalMs: 1600,
      cueNotes: [880, 1046.5, 1174.66, 1318.51, 1567.98]
    },
    // 8: Toxic Dumping Grounds (murky bubbling hazard)
    8: {
      filterType: "bandpass",
      filterFreq: 160,
      filterQ: 3.2,
      ambientGain: 0.066,
      bgmRate: 0.94,
      bgmDetune: -180,
      chimeScaleCents: [0, 100, 400, 600, 700, 1e3, 1200],
      cueKind: "toxic",
      cueIntervalMs: 1650,
      cueNotes: [185, 220, 261.63, 277.18]
    },
    // 9: The Abyss (deep sub-bass sonar & pressure)
    9: {
      filterType: "lowpass",
      filterFreq: 120,
      filterQ: 2.4,
      ambientGain: 0.075,
      bgmRate: 0.89,
      bgmDetune: -240,
      chimeScaleCents: [0, 100, 300, 600, 700, 800, 1200],
      cueKind: "abyss",
      cueIntervalMs: 2300,
      cueNotes: [130.81, 164.81, 196, 246.94]
    },
    // 10: Lord Razorfin's Lair (volcanic intense minor)
    10: {
      filterType: "lowpass",
      filterFreq: 145,
      filterQ: 2.6,
      ambientGain: 0.072,
      bgmRate: 1.07,
      bgmDetune: -150,
      chimeScaleCents: [0, 100, 400, 500, 700, 800, 1100, 1200],
      cueKind: "abyss",
      cueIntervalMs: 1700,
      cueNotes: [146.83, 174.61, 220, 261.63]
    },
    // 11: Crystal Caverns (luminous prism chime echo)
    11: {
      filterType: "bandpass",
      filterFreq: 520,
      filterQ: 2.6,
      ambientGain: 0.05,
      bgmRate: 1.01,
      bgmDetune: 140,
      chimeScaleCents: [0, 200, 400, 700, 900, 1200, 1400],
      cueKind: "crystal",
      cueIntervalMs: 1500,
      cueNotes: [783.99, 987.77, 1174.66, 1479.98]
    },
    // 12: Sunken Citadel (majestic ancient bells)
    12: {
      filterType: "lowpass",
      filterFreq: 210,
      filterQ: 1.9,
      ambientGain: 0.06,
      bgmRate: 1.04,
      bgmDetune: 60,
      chimeScaleCents: [0, 200, 400, 700, 900, 1100, 1200],
      cueKind: "citadel",
      cueIntervalMs: 1950,
      cueNotes: [523.25, 659.25, 783.99, 987.77, 1046.5]
    }
  };
  var AudioManager = class {
    scene;
    bgm = null;
    muted = false;
    unlocked = false;
    // Procedural WebAudio underwater ambience (biome-reactive filter + ambient cues)
    ambientGain = null;
    ambientFilter = null;
    ambientSource = null;
    ambientBubbleTimer = null;
    activeProfile = BIOME_AUDIO_PROFILES[1];
    activeMode = "campaign";
    activeWave = 1;
    constructor(scene, initialMuted = false) {
      this.scene = scene;
      this.muted = initialMuted;
      this.scene.sound.mute = this.muted;
    }
    isMuted() {
      return this.muted;
    }
    getAudioContext() {
      const soundMgr = this.scene.sound;
      return soundMgr?.context ?? null;
    }
    setBiomeSoundscape(mapId, mode = "campaign", endlessWave = 1) {
      this.activeProfile = BIOME_AUDIO_PROFILES[mapId] ?? BIOME_AUDIO_PROFILES[1];
      this.activeMode = mode;
      this.activeWave = endlessWave;
      const ctx = this.getAudioContext();
      if (ctx && this.ambientFilter && this.ambientGain) {
        try {
          const now = ctx.currentTime;
          this.ambientFilter.type = this.activeProfile.filterType;
          this.ambientFilter.frequency.setTargetAtTime(this.activeProfile.filterFreq, now, 0.35);
          this.ambientFilter.Q.setTargetAtTime(this.activeProfile.filterQ, now, 0.35);
          this.ambientGain.gain.setTargetAtTime(
            this.muted ? 0 : this.activeProfile.ambientGain,
            now,
            0.35
          );
        } catch {
        }
      }
      if (this.bgm) {
        const rateBoost = mode === "endless" ? Math.min(0.14, (endlessWave - 1) * 0.014) : mode === "daily" ? 0.04 : 0;
        const webSound = this.bgm;
        if (typeof webSound.setRate === "function") {
          webSound.setRate(import_phaser3.default.Math.Clamp(this.activeProfile.bgmRate + rateBoost, 0.85, 1.22));
        }
        if (typeof webSound.setDetune === "function") {
          webSound.setDetune(this.activeProfile.bgmDetune);
        }
      }
      this.restartAmbientCueTimer();
    }
    unlockAndStartMusic() {
      this.unlocked = true;
      const ctx = this.getAudioContext();
      if (ctx && ctx.state === "suspended") {
        ctx.resume().catch(() => {
        });
      }
      this.scene.sound.mute = this.muted;
      if (!this.bgm && this.scene.cache.audio.exists("bgm_reef")) {
        this.bgm = this.scene.sound.add("bgm_reef", {
          loop: true,
          volume: 0.3
        });
      }
      if (this.bgm && !this.bgm.isPlaying) {
        try {
          this.bgm.play();
        } catch {
        }
      }
      this.ensureUnderwaterAmbience();
      this.setBiomeSoundscape(1, this.activeMode, this.activeWave);
    }
    ensureUnderwaterAmbience() {
      const ctx = this.getAudioContext();
      if (!ctx || this.ambientSource) return;
      try {
        const sampleRate = ctx.sampleRate;
        const len = sampleRate * 2;
        const buf = ctx.createBuffer(1, len, sampleRate);
        const data = buf.getChannelData(0);
        let lastOut = 0;
        for (let i = 0; i < len; i++) {
          const white = Math.random() * 2 - 1;
          lastOut = (lastOut + 0.02 * white) / 1.02;
          data[i] = lastOut * 2.4;
        }
        const src = ctx.createBufferSource();
        src.buffer = buf;
        src.loop = true;
        const filter = ctx.createBiquadFilter();
        filter.type = this.activeProfile.filterType;
        filter.frequency.value = this.activeProfile.filterFreq;
        filter.Q.value = this.activeProfile.filterQ;
        const gain = ctx.createGain();
        gain.gain.value = this.muted ? 0 : this.activeProfile.ambientGain;
        src.connect(filter);
        filter.connect(gain);
        gain.connect(ctx.destination);
        src.start();
        this.ambientSource = src;
        this.ambientFilter = filter;
        this.ambientGain = gain;
        this.restartAmbientCueTimer();
      } catch {
      }
    }
    restartAmbientCueTimer() {
      if (this.ambientBubbleTimer !== null) {
        window.clearInterval(this.ambientBubbleTimer);
        this.ambientBubbleTimer = null;
      }
      if (!this.ambientSource) return;
      const intervalMs = this.activeMode === "endless" ? Math.max(1150, this.activeProfile.cueIntervalMs - (this.activeWave - 1) * 55) : this.activeProfile.cueIntervalMs;
      this.ambientBubbleTimer = window.setInterval(() => {
        if (this.muted || !this.unlocked) return;
        const roll = Math.random();
        if (roll < 0.36) {
          this.playBubblePop(0.028);
        } else if (roll < 0.78) {
          this.playBiomeAmbientCue();
        }
      }, intervalMs);
    }
    playBiomeAmbientCue() {
      const ctx = this.getAudioContext();
      if (!ctx) return;
      const p = this.activeProfile;
      const note = p.cueNotes[Math.floor(Math.random() * p.cueNotes.length)] ?? 440;
      try {
        const now = ctx.currentTime;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        if (p.cueKind === "marimba") {
          osc.type = "triangle";
          osc.frequency.setValueAtTime(note, now);
          gain.gain.setValueAtTime(1e-3, now);
          gain.gain.exponentialRampToValueAtTime(0.03, now + 0.015);
          gain.gain.exponentialRampToValueAtTime(8e-4, now + 0.28);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(now);
          osc.stop(now + 0.3);
        } else if (p.cueKind === "kelp") {
          osc.type = "sine";
          osc.frequency.setValueAtTime(note, now);
          osc.frequency.linearRampToValueAtTime(note * 1.04, now + 0.45);
          gain.gain.setValueAtTime(1e-3, now);
          gain.gain.exponentialRampToValueAtTime(0.024, now + 0.14);
          gain.gain.exponentialRampToValueAtTime(8e-4, now + 0.55);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(now);
          osc.stop(now + 0.58);
        } else if (p.cueKind === "sonar") {
          osc.type = "sine";
          osc.frequency.setValueAtTime(note * 1.5, now);
          gain.gain.setValueAtTime(1e-3, now);
          gain.gain.exponentialRampToValueAtTime(0.028, now + 0.02);
          gain.gain.exponentialRampToValueAtTime(6e-4, now + 0.72);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(now);
          osc.stop(now + 0.75);
        } else if (p.cueKind === "whale") {
          osc.type = "sine";
          osc.frequency.setValueAtTime(note, now);
          osc.frequency.exponentialRampToValueAtTime(note * 1.32, now + 0.42);
          osc.frequency.exponentialRampToValueAtTime(note * 0.88, now + 0.95);
          gain.gain.setValueAtTime(1e-3, now);
          gain.gain.exponentialRampToValueAtTime(0.026, now + 0.25);
          gain.gain.exponentialRampToValueAtTime(6e-4, now + 0.98);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(now);
          osc.stop(now + 1);
        } else if (p.cueKind === "crystal") {
          osc.type = "sine";
          osc.frequency.setValueAtTime(note, now);
          gain.gain.setValueAtTime(1e-3, now);
          gain.gain.exponentialRampToValueAtTime(0.022, now + 0.012);
          gain.gain.exponentialRampToValueAtTime(6e-4, now + 0.52);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(now);
          osc.stop(now + 0.54);
        } else if (p.cueKind === "toxic") {
          osc.type = "sawtooth";
          const lp = ctx.createBiquadFilter();
          lp.type = "lowpass";
          lp.frequency.setValueAtTime(420, now);
          osc.frequency.setValueAtTime(note, now);
          osc.frequency.exponentialRampToValueAtTime(note * 1.65, now + 0.14);
          gain.gain.setValueAtTime(1e-3, now);
          gain.gain.exponentialRampToValueAtTime(0.022, now + 0.03);
          gain.gain.exponentialRampToValueAtTime(8e-4, now + 0.2);
          osc.connect(lp);
          lp.connect(gain);
          gain.connect(ctx.destination);
          osc.start(now);
          osc.stop(now + 0.22);
        } else if (p.cueKind === "abyss") {
          osc.type = "sine";
          osc.frequency.setValueAtTime(note, now);
          osc.frequency.exponentialRampToValueAtTime(note * 0.78, now + 0.85);
          gain.gain.setValueAtTime(1e-3, now);
          gain.gain.exponentialRampToValueAtTime(0.036, now + 0.18);
          gain.gain.exponentialRampToValueAtTime(6e-4, now + 0.92);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(now);
          osc.stop(now + 0.95);
        } else {
          osc.type = "triangle";
          osc.frequency.setValueAtTime(note, now);
          gain.gain.setValueAtTime(1e-3, now);
          gain.gain.exponentialRampToValueAtTime(0.028, now + 0.025);
          gain.gain.exponentialRampToValueAtTime(6e-4, now + 0.68);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(now);
          osc.stop(now + 0.7);
        }
      } catch {
      }
    }
    playWaveStart(wave) {
      if (this.muted || !this.unlocked) return;
      const ctx = this.getAudioContext();
      if (!ctx) {
        this.playGrow();
        return;
      }
      try {
        const now = ctx.currentTime;
        const base = 392 + Math.min(wave, 12) * 18;
        const freqs = [base, base * 1.25, base * 1.5, base * 2];
        freqs.forEach((f, idx) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = idx === freqs.length - 1 ? "triangle" : "sine";
          const t0 = now + idx * 0.065;
          osc.frequency.setValueAtTime(f, t0);
          gain.gain.setValueAtTime(1e-3, t0);
          gain.gain.exponentialRampToValueAtTime(0.085, t0 + 0.02);
          gain.gain.exponentialRampToValueAtTime(8e-4, t0 + 0.34);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(t0);
          osc.stop(t0 + 0.36);
        });
      } catch {
      }
    }
    playDailyStart() {
      if (this.muted || !this.unlocked) return;
      const ctx = this.getAudioContext();
      if (!ctx) {
        this.playPowerup();
        return;
      }
      try {
        const now = ctx.currentTime;
        const freqs = [523.25, 659.25, 783.99, 1046.5, 1318.51];
        freqs.forEach((f, idx) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = "triangle";
          const t0 = now + idx * 0.05;
          osc.frequency.setValueAtTime(f, t0);
          gain.gain.setValueAtTime(1e-3, t0);
          gain.gain.exponentialRampToValueAtTime(0.08, t0 + 0.018);
          gain.gain.exponentialRampToValueAtTime(8e-4, t0 + 0.3);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(t0);
          osc.stop(t0 + 0.32);
        });
      } catch {
      }
    }
    toggleMute() {
      this.muted = !this.muted;
      this.scene.sound.mute = this.muted;
      if (this.ambientGain) {
        this.ambientGain.gain.value = this.muted ? 0 : this.activeProfile.ambientGain;
      }
      if (!this.muted && this.unlocked) {
        this.unlockAndStartMusic();
      }
      return this.muted;
    }
    playChomp(comboCount) {
      if (this.muted || !this.unlocked) return;
      if (this.scene.cache.audio.exists("sfx_chomp")) {
        this.scene.sound.play("sfx_chomp", {
          volume: 0.52,
          detune: import_phaser3.default.Math.Between(-90, 110) + Math.round(this.activeProfile.bgmDetune * 0.35)
        });
      }
      this.playCrunchLayer(comboCount);
      if (this.scene.cache.audio.exists("sfx_chime")) {
        const scale = this.activeProfile.chimeScaleCents;
        const idx = Math.max(0, comboCount - 1);
        const octave = Math.floor(idx / scale.length);
        const degree = scale[idx % scale.length] ?? 0;
        const detuneCents = Math.min(1600, octave * 1200 + degree + Math.round(this.activeProfile.bgmDetune * 0.4));
        this.scene.sound.play("sfx_chime", {
          volume: 0.46,
          detune: detuneCents
        });
      }
    }
    playDash() {
      this.playOneShot("sfx_dash", 0.42, import_phaser3.default.Math.Between(-60, 90));
      this.playWaterWhoosh(0.11, 220, 640, 0.22);
    }
    playSwimTurn() {
      if (this.muted || !this.unlocked) return;
      this.playWaterWhoosh(0.045, 160, 340, 0.12);
    }
    playClamOpen() {
      if (this.muted || !this.unlocked) return;
      const ctx = this.getAudioContext();
      if (!ctx) return;
      try {
        const now = ctx.currentTime;
        const notes = [523.25, 659.25, 783.99];
        notes.forEach((freq, idx) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = "sine";
          osc.frequency.setValueAtTime(freq, now + idx * 0.055);
          gain.gain.setValueAtTime(1e-3, now + idx * 0.055);
          gain.gain.exponentialRampToValueAtTime(0.055, now + idx * 0.055 + 0.02);
          gain.gain.exponentialRampToValueAtTime(8e-4, now + idx * 0.055 + 0.24);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(now + idx * 0.055);
          osc.stop(now + idx * 0.055 + 0.26);
        });
      } catch {
      }
    }
    playPearlChime(isWhiteGrowthPearl = false) {
      if (this.muted || !this.unlocked) return;
      const ctx = this.getAudioContext();
      if (!ctx) {
        this.playOneShot("sfx_chime", 0.5, isWhiteGrowthPearl ? 240 : 120);
        return;
      }
      try {
        const now = ctx.currentTime;
        const chord = isWhiteGrowthPearl ? [587.33, 880, 1174.66, 1567.98] : [659.25, 987.77, 1318.51];
        chord.forEach((freq, idx) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = "triangle";
          osc.frequency.setValueAtTime(freq, now + idx * 0.045);
          gain.gain.setValueAtTime(1e-3, now + idx * 0.045);
          gain.gain.exponentialRampToValueAtTime(0.075, now + idx * 0.045 + 0.02);
          gain.gain.exponentialRampToValueAtTime(8e-4, now + idx * 0.045 + 0.32);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(now + idx * 0.045);
          osc.stop(now + idx * 0.045 + 0.34);
        });
      } catch {
      }
    }
    playChestBonus() {
      if (this.muted || !this.unlocked) return;
      this.playOneShot("sfx_chime", 0.52, 220);
      const ctx = this.getAudioContext();
      if (!ctx) return;
      try {
        const now = ctx.currentTime;
        const notes = [523.25, 659.25, 783.99, 1046.5, 1318.51, 1567.98];
        notes.forEach((freq, idx) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = idx % 2 === 0 ? "triangle" : "sine";
          const t0 = now + idx * 0.042;
          osc.frequency.setValueAtTime(freq, t0);
          osc.frequency.exponentialRampToValueAtTime(freq * 1.03, t0 + 0.14);
          gain.gain.setValueAtTime(1e-3, t0);
          gain.gain.exponentialRampToValueAtTime(0.085, t0 + 0.018);
          gain.gain.exponentialRampToValueAtTime(8e-4, t0 + 0.3);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(t0);
          osc.stop(t0 + 0.32);
        });
      } catch {
      }
    }
    playChestSnap() {
      if (this.muted || !this.unlocked) return;
      const ctx = this.getAudioContext();
      if (!ctx) {
        this.playOneShot("sfx_chomp", 0.55, -180);
        return;
      }
      try {
        const now = ctx.currentTime;
        const thump = ctx.createOscillator();
        const thumpGain = ctx.createGain();
        thump.type = "triangle";
        thump.frequency.setValueAtTime(240, now);
        thump.frequency.exponentialRampToValueAtTime(62, now + 0.11);
        thumpGain.gain.setValueAtTime(0.14, now);
        thumpGain.gain.exponentialRampToValueAtTime(1e-3, now + 0.13);
        thump.connect(thumpGain);
        thumpGain.connect(ctx.destination);
        thump.start(now);
        thump.stop(now + 0.14);
        const len = Math.floor(ctx.sampleRate * 0.07);
        const buf = ctx.createBuffer(1, len, ctx.sampleRate);
        const data = buf.getChannelData(0);
        for (let i = 0; i < len; i++) {
          data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (len * 0.25));
        }
        const noise = ctx.createBufferSource();
        noise.buffer = buf;
        const bp = ctx.createBiquadFilter();
        bp.type = "bandpass";
        bp.frequency.setValueAtTime(1450, now);
        bp.Q.value = 2.4;
        const nGain = ctx.createGain();
        nGain.gain.setValueAtTime(0.24, now);
        nGain.gain.exponentialRampToValueAtTime(1e-3, now + 0.07);
        noise.connect(bp);
        bp.connect(nGain);
        nGain.connect(ctx.destination);
        noise.start(now);
        noise.stop(now + 0.075);
        const bite = ctx.createOscillator();
        const biteGain = ctx.createGain();
        bite.type = "square";
        bite.frequency.setValueAtTime(520, now);
        bite.frequency.exponentialRampToValueAtTime(150, now + 0.085);
        biteGain.gain.setValueAtTime(0.045, now);
        biteGain.gain.exponentialRampToValueAtTime(1e-3, now + 0.09);
        bite.connect(biteGain);
        biteGain.connect(ctx.destination);
        bite.start(now);
        bite.stop(now + 0.095);
      } catch {
      }
    }
    playChestRattle() {
      if (this.muted || !this.unlocked) return;
      const ctx = this.getAudioContext();
      if (!ctx) return;
      try {
        const now = ctx.currentTime;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(340 + Math.random() * 70, now);
        osc.frequency.exponentialRampToValueAtTime(190, now + 0.035);
        gain.gain.setValueAtTime(0.032, now);
        gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.04);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.045);
      } catch {
      }
    }
    playStatusEffect(effect) {
      if (this.muted || !this.unlocked) return;
      const ctx = this.getAudioContext();
      if (!ctx) return;
      try {
        const now = ctx.currentTime;
        if (effect === "shock") {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = "sawtooth";
          osc.frequency.setValueAtTime(620, now);
          osc.frequency.linearRampToValueAtTime(140, now + 0.09);
          osc.frequency.linearRampToValueAtTime(520, now + 0.16);
          osc.frequency.linearRampToValueAtTime(110, now + 0.25);
          gain.gain.setValueAtTime(0.07, now);
          gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.26);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(now);
          osc.stop(now + 0.27);
        } else if (effect === "poison") {
          for (let i = 0; i < 3; i++) {
            this.playBubblePop(0.06, 240 + i * 75, now + i * 0.065);
          }
        } else {
          this.playWaterWhoosh(0.11, 480, 95, 0.26);
        }
      } catch {
      }
    }
    playPowerup() {
      this.playOneShot("sfx_powerup", 0.58, 0);
    }
    playGrow() {
      this.playOneShot("sfx_grow", 0.65, 0);
    }
    playHurt() {
      this.playOneShot("sfx_hurt", 0.62, 0);
    }
    playBoom() {
      this.playOneShot("sfx_boom", 0.65, import_phaser3.default.Math.Between(-80, 40));
    }
    playClick() {
      this.playOneShot("sfx_click", 0.5, 0);
    }
    playCrunchLayer(comboCount) {
      const ctx = this.getAudioContext();
      if (!ctx) return;
      try {
        const now = ctx.currentTime;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "triangle";
        const startFreq = 260 + Math.min(comboCount, 10) * 28;
        osc.frequency.setValueAtTime(startFreq, now);
        osc.frequency.exponentialRampToValueAtTime(88, now + 0.075);
        gain.gain.setValueAtTime(0.06, now);
        gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.08);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.085);
      } catch {
      }
    }
    playWaterWhoosh(volume, startFreq, endFreq, dur) {
      if (this.muted || !this.unlocked) return;
      const ctx = this.getAudioContext();
      if (!ctx) return;
      try {
        const now = ctx.currentTime;
        const len = Math.floor(ctx.sampleRate * dur);
        const buf = ctx.createBuffer(1, len, ctx.sampleRate);
        const data = buf.getChannelData(0);
        for (let i = 0; i < len; i++) {
          data[i] = Math.random() * 2 - 1;
        }
        const src = ctx.createBufferSource();
        src.buffer = buf;
        const filter = ctx.createBiquadFilter();
        filter.type = "bandpass";
        filter.frequency.setValueAtTime(startFreq, now);
        filter.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + dur);
        filter.Q.value = 1.8;
        const gain = ctx.createGain();
        gain.gain.setValueAtTime(1e-3, now);
        gain.gain.exponentialRampToValueAtTime(volume, now + dur * 0.25);
        gain.gain.exponentialRampToValueAtTime(1e-3, now + dur);
        src.connect(filter);
        filter.connect(gain);
        gain.connect(ctx.destination);
        src.start(now);
        src.stop(now + dur + 0.02);
      } catch {
      }
    }
    playBubblePop(volume = 0.04, baseFreq = 320, startTime) {
      const ctx = this.getAudioContext();
      if (!ctx) return;
      try {
        const now = startTime ?? ctx.currentTime;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        const f = baseFreq + Math.random() * 140;
        osc.frequency.setValueAtTime(f, now);
        osc.frequency.exponentialRampToValueAtTime(f * 2.1, now + 0.085);
        gain.gain.setValueAtTime(1e-3, now);
        gain.gain.exponentialRampToValueAtTime(volume, now + 0.015);
        gain.gain.exponentialRampToValueAtTime(8e-4, now + 0.09);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.095);
      } catch {
      }
    }
    playOneShot(key, volume, detune) {
      if (this.muted || !this.unlocked) return;
      if (this.scene.cache.audio.exists(key)) {
        this.scene.sound.play(key, { volume, detune });
      }
    }
    destroy() {
      if (this.ambientBubbleTimer !== null) {
        window.clearInterval(this.ambientBubbleTimer);
        this.ambientBubbleTimer = null;
      }
      if (this.ambientSource) {
        try {
          this.ambientSource.stop();
        } catch {
        }
        this.ambientSource.disconnect();
        this.ambientSource = null;
      }
      if (this.ambientFilter) {
        this.ambientFilter.disconnect();
        this.ambientFilter = null;
      }
      if (this.ambientGain) {
        this.ambientGain.disconnect();
        this.ambientGain = null;
      }
      if (this.bgm) {
        this.bgm.stop();
        this.bgm.destroy();
        this.bgm = null;
      }
    }
  };

  // src/evolutionTree.ts
  var EVOLUTION_ROOT_ID = "evo_root";
  var EVOLUTION_NODES = [
    {
      id: "evo_root",
      name: "Reef Cadet Finny",
      branch: "root",
      tier: 0,
      cost: 0,
      prereqId: null,
      isForm: true,
      formLabel: "Classic Cadet",
      shortPerk: "Starting Form",
      description: "Your classic teal ocean cadet! Collect White Growth Pearls from seabed clams to evolve permanent traits and apex forms.",
      accentColor: "#4EE1FF",
      accentHex: 5169663,
      iconSymbol: "\u2605",
      posX: 0.13,
      posY: 0.5
    },
    // --- AGILITY / CURRENT BRANCH (TOP) ---
    {
      id: "evo_fins_1",
      name: "Hydro-Stream Fins",
      branch: "agility",
      tier: 1,
      cost: 2,
      prereqId: "evo_root",
      isForm: false,
      shortPerk: "+12% Swim Speed",
      description: "Sleek sculpted fins cut cleanly through reef currents, permanently boosting your base swimming speed by 12%.",
      accentColor: "#3FE2FF",
      accentHex: 4186879,
      iconSymbol: "\u2248",
      posX: 0.38,
      posY: 0.19
    },
    {
      id: "evo_dash_2",
      name: "Turbo Jet Tail",
      branch: "agility",
      tier: 2,
      cost: 3,
      prereqId: "evo_fins_1",
      isForm: false,
      shortPerk: "-28% Dash Cooldown",
      description: "Powerful muscular tail strokes recharge your Dash 28% faster for nonstop chases, escapes, and sky breaches.",
      accentColor: "#29C5FF",
      accentHex: 2737663,
      iconSymbol: "\u26A1",
      posX: 0.63,
      posY: 0.19
    },
    {
      id: "evo_form_zephyr",
      name: "Zephyr Sailfin",
      branch: "agility",
      tier: 3,
      cost: 5,
      prereqId: "evo_dash_2",
      isForm: true,
      formLabel: "Zephyr Sailfin",
      shortPerk: "Form \u2022 +15% Dash & +8% Speed",
      description: "Evolved high-velocity form! Grants a sweeping electric-cyan sailfin crest, +15% Dash speed, and +8% extra swim speed.",
      accentColor: "#6CF8FF",
      accentHex: 7141631,
      iconSymbol: "\u27A4",
      posX: 0.87,
      posY: 0.19
    },
    // --- CHOMP / APEX BRANCH (MIDDLE) ---
    {
      id: "evo_jaw_1",
      name: "Wide Reef Jaw",
      branch: "chomp",
      tier: 1,
      cost: 2,
      prereqId: "evo_root",
      isForm: false,
      shortPerk: "+18% Chomp Radius",
      description: "Expand your bite reach by 18%, making it easier to snap up darting schools and chain big combo multipliers.",
      accentColor: "#FF9E3D",
      accentHex: 16752189,
      iconSymbol: "\u25C8",
      posX: 0.38,
      posY: 0.5
    },
    {
      id: "evo_frenzy_2",
      name: "Frenzy Appetite",
      branch: "chomp",
      tier: 2,
      cost: 3,
      prereqId: "evo_jaw_1",
      isForm: false,
      shortPerk: "+35% Frenzy & Mega Jaw",
      description: "Frenzy Dash and Mega Jaw powerups last 35% longer, and your combo timer stays active 25% longer between bites.",
      accentColor: "#FF6B4A",
      accentHex: 16739146,
      iconSymbol: "\u2726",
      posX: 0.63,
      posY: 0.5
    },
    {
      id: "evo_form_titan",
      name: "Coral Titan",
      branch: "chomp",
      tier: 3,
      cost: 5,
      prereqId: "evo_frenzy_2",
      isForm: true,
      formLabel: "Coral Titan",
      shortPerk: "Form \u2022 +18% Growth & +10% Bite",
      description: "Evolved apex chomper! Unlocks golden-coral dorsal armor, +18% faster size growth from every fish, and +10% chomp radius.",
      accentColor: "#FFE047",
      accentHex: 16769095,
      iconSymbol: "\u265B",
      posX: 0.87,
      posY: 0.5
    },
    // --- SURVIVAL / PEARL BRANCH (BOTTOM) ---
    {
      id: "evo_magnet_1",
      name: "Pearl Vortex",
      branch: "survival",
      tier: 1,
      cost: 2,
      prereqId: "evo_root",
      isForm: false,
      shortPerk: "Pearl & Clam Magnet",
      description: "Creates a gentle hydro-vortex that pulls Pink Pearls from 85px farther away and harvests open seabed clams from a wider reach.",
      accentColor: "#5BE8B5",
      accentHex: 6023349,
      iconSymbol: "\u25CE",
      posX: 0.38,
      posY: 0.81
    },
    {
      id: "evo_shield_2",
      name: "Nacre Carapace",
      branch: "survival",
      tier: 2,
      cost: 3,
      prereqId: "evo_magnet_1",
      isForm: false,
      shortPerk: "Start Shield & -40% Status",
      description: "Begin every dive protected by a shimmering Pearl Shield, and shrug off Shock, Poison, and Ink effects 40% faster.",
      accentColor: "#6BFF8A",
      accentHex: 7077770,
      iconSymbol: "\u26E8",
      posX: 0.63,
      posY: 0.81
    },
    {
      id: "evo_form_lumina",
      name: "Biolume Sovereign",
      branch: "survival",
      tier: 3,
      cost: 5,
      prereqId: "evo_shield_2",
      isForm: true,
      formLabel: "Biolume Sovereign",
      shortPerk: "Form \u2022 +1 Heart & 2x Clam Pearls",
      description: "Evolved bioluminescent guardian! Shines with an orbiting pearl halo, grants +1 Max Heart (4 total), and doubles White Growth Pearls from clams.",
      accentColor: "#D094FF",
      accentHex: 13669631,
      iconSymbol: "\u2727",
      posX: 0.87,
      posY: 0.81
    }
  ];
  var NODE_BY_ID = new Map(
    EVOLUTION_NODES.map((node) => [node.id, node])
  );
  function getEvolutionNode(id) {
    return NODE_BY_ID.get(id);
  }
  function isValidEvolutionId(id) {
    return NODE_BY_ID.has(id);
  }
  function isValidEvolutionFormId(id) {
    const node = NODE_BY_ID.get(id);
    return Boolean(node && node.isForm);
  }
  function canUnlockEvolution(nodeId, unlockedIds, growthPearls) {
    const node = NODE_BY_ID.get(nodeId);
    if (!node) return false;
    if (unlockedIds.includes(node.id)) return false;
    if (node.prereqId && !unlockedIds.includes(node.prereqId)) return false;
    return growthPearls >= node.cost;
  }
  function computeEvolutionBonuses(unlockedIds) {
    const set = new Set(unlockedIds);
    let swimSpeedMult = 1;
    let dashSpeedMult = 1;
    let dashCooldownMult = 1;
    let chompRadiusMult = 1;
    let frenzyDurationMult = 1;
    let comboWindowMult = 1;
    let growthGainMult = 1;
    let pearlMagnetBonusPx = 0;
    let startWithShield = false;
    let statusDurationMult = 1;
    let extraGrowthPearlsPerClam = 0;
    let bonusMaxLives = 0;
    if (set.has("evo_fins_1")) swimSpeedMult += 0.12;
    if (set.has("evo_dash_2")) dashCooldownMult *= 0.72;
    if (set.has("evo_form_zephyr")) {
      dashSpeedMult += 0.15;
      swimSpeedMult += 0.08;
    }
    if (set.has("evo_jaw_1")) chompRadiusMult += 0.18;
    if (set.has("evo_frenzy_2")) {
      frenzyDurationMult += 0.35;
      comboWindowMult += 0.25;
    }
    if (set.has("evo_form_titan")) {
      growthGainMult += 0.18;
      chompRadiusMult += 0.1;
    }
    if (set.has("evo_magnet_1")) pearlMagnetBonusPx += 85;
    if (set.has("evo_shield_2")) {
      startWithShield = true;
      statusDurationMult *= 0.6;
    }
    if (set.has("evo_form_lumina")) {
      extraGrowthPearlsPerClam += 1;
      bonusMaxLives += 1;
    }
    return {
      swimSpeedMult,
      dashSpeedMult,
      dashCooldownMult,
      chompRadiusMult,
      frenzyDurationMult,
      comboWindowMult,
      growthGainMult,
      pearlMagnetBonusPx,
      startWithShield,
      statusDurationMult,
      extraGrowthPearlsPerClam,
      bonusMaxLives
    };
  }

  // src/fishPainter.ts
  var OUTLINE = "#101C3A";
  function getFishOutlineWeights(entry, geom, overrideBodyWidth) {
    let body;
    if (overrideBodyWidth !== void 0) {
      body = overrideBodyWidth;
    } else {
      const baseScale = entry.targetHeightPx / Math.max(24, geom.ry * 2.45);
      const targetScreenPx = Math.max(
        1.42,
        Math.min(2.25, 1.42 + (entry.targetHeightPx - 36) * 0.0105)
      );
      body = targetScreenPx / Math.max(0.45, baseScale);
    }
    return {
      body,
      fin: body * 0.88,
      eye: body * 0.78,
      eyeLid: body * 0.96,
      detail: body * 0.64,
      fine: body * 0.46
    };
  }
  function hexToRgb(hex) {
    const clean = hex.replace("#", "");
    const num = parseInt(clean, 16);
    return [num >> 16 & 255, num >> 8 & 255, num & 255];
  }
  function rgbToHex(r, g, b) {
    const cr = Math.max(0, Math.min(255, Math.round(r)));
    const cg = Math.max(0, Math.min(255, Math.round(g)));
    const cb = Math.max(0, Math.min(255, Math.round(b)));
    return "#" + (1 << 24 | cr << 16 | cg << 8 | cb).toString(16).slice(1);
  }
  function rgbToHsl(r, g, b) {
    const rn = r / 255;
    const gn = g / 255;
    const bn = b / 255;
    const max = Math.max(rn, gn, bn);
    const min = Math.min(rn, gn, bn);
    const l = (max + min) / 2;
    if (max === min) return [0, 0, l];
    const d = max - min;
    const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    let h = 0;
    if (max === rn) h = ((gn - bn) / d + (gn < bn ? 6 : 0)) / 6;
    else if (max === gn) h = ((bn - rn) / d + 2) / 6;
    else h = ((rn - gn) / d + 4) / 6;
    return [h, s, l];
  }
  function hslToRgb(h, s, l) {
    const hn = (h % 1 + 1) % 1;
    if (s === 0) {
      const v = l * 255;
      return [v, v, v];
    }
    const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
    const p = 2 * l - q;
    const hue2rgb = (t) => {
      let tn = t;
      if (tn < 0) tn += 1;
      if (tn > 1) tn -= 1;
      if (tn < 1 / 6) return p + (q - p) * 6 * tn;
      if (tn < 1 / 2) return q;
      if (tn < 2 / 3) return p + (q - p) * (2 / 3 - tn) * 6;
      return p;
    };
    return [hue2rgb(hn + 1 / 3) * 255, hue2rgb(hn) * 255, hue2rgb(hn - 1 / 3) * 255];
  }
  function mixHex(a, b, t) {
    const [ar, ag, ab] = hexToRgb(a);
    const [br, bg, bb] = hexToRgb(b);
    return rgbToHex(ar + (br - ar) * t, ag + (bg - ag) * t, ab + (bb - ab) * t);
  }
  function lighten(hex, amount) {
    return mixHex(hex, "#FFFDF5", amount);
  }
  function richShade(hex, amount) {
    const [r, g, b] = hexToRgb(hex);
    const [h, s, l] = rgbToHsl(r, g, b);
    const hueShift = h < 0.22 || h > 0.85 ? -0.028 * amount : 0.032 * amount;
    const nextS = Math.min(1, s + amount * 0.14);
    const nextL = Math.max(0.13, l * (1 - amount * 0.56));
    const [nr, ng, nb] = hslToRgb(h + hueShift, nextS, nextL);
    return rgbToHex(nr, ng, nb);
  }
  function hexAlpha(hex, alpha) {
    const [r, g, b] = hexToRgb(hex);
    return `rgba(${r},${g},${b},${alpha})`;
  }
  function getFishGeometry(entry) {
    let rx = 35;
    let ry = 22.5;
    let eyeXFrac = 0.42;
    let eyeYFrac = -0.22;
    let mouthXFrac = 0.84;
    let mouthYFrac = 0.2;
    let gillXFrac = 0.16;
    let peduncleHalfH = 5.2;
    let dorsalXFrac = -0.1;
    let pecXFrac = 0.08;
    let pecYFrac = 0.28;
    switch (entry.bodyShape) {
      case "tang_disc":
        rx = 32;
        ry = 25;
        eyeXFrac = 0.4;
        eyeYFrac = -0.22;
        mouthXFrac = 0.84;
        mouthYFrac = 0.18;
        gillXFrac = 0.14;
        peduncleHalfH = 4.6;
        dorsalXFrac = -0.12;
        pecXFrac = 0.06;
        pecYFrac = 0.24;
        break;
      case "butterfly_kite":
        rx = 31.5;
        ry = 26;
        eyeXFrac = 0.36;
        eyeYFrac = -0.22;
        mouthXFrac = 0.88;
        mouthYFrac = 0.15;
        gillXFrac = 0.12;
        peduncleHalfH = 4.4;
        dorsalXFrac = -0.14;
        pecXFrac = 0.04;
        pecYFrac = 0.24;
        break;
      case "banner_crest":
        rx = 31;
        ry = 26.5;
        eyeXFrac = 0.36;
        eyeYFrac = -0.24;
        mouthXFrac = 0.88;
        mouthYFrac = 0.16;
        gillXFrac = 0.11;
        peduncleHalfH = 4.3;
        dorsalXFrac = -0.06;
        pecXFrac = 0.04;
        pecYFrac = 0.26;
        break;
      case "angel_tall":
        rx = 29.5;
        ry = 28.5;
        eyeXFrac = 0.38;
        eyeYFrac = -0.22;
        mouthXFrac = 0.84;
        mouthYFrac = 0.18;
        gillXFrac = 0.12;
        peduncleHalfH = 4.6;
        dorsalXFrac = -0.16;
        pecXFrac = 0.04;
        pecYFrac = 0.22;
        break;
      case "long_dart":
        rx = 41;
        ry = 17.5;
        eyeXFrac = 0.46;
        eyeYFrac = -0.22;
        mouthXFrac = 0.86;
        mouthYFrac = 0.22;
        gillXFrac = 0.22;
        peduncleHalfH = 3.9;
        dorsalXFrac = -0.14;
        pecXFrac = 0.14;
        pecYFrac = 0.32;
        break;
      case "wrasse_sleek":
        rx = 38.5;
        ry = 19;
        eyeXFrac = 0.44;
        eyeYFrac = -0.22;
        mouthXFrac = 0.86;
        mouthYFrac = 0.2;
        gillXFrac = 0.18;
        peduncleHalfH = 4.5;
        dorsalXFrac = -0.1;
        pecXFrac = 0.1;
        pecYFrac = 0.3;
        break;
      case "puffer_round":
        rx = 31;
        ry = 25.5;
        eyeXFrac = 0.4;
        eyeYFrac = -0.22;
        mouthXFrac = 0.84;
        mouthYFrac = 0.16;
        gillXFrac = 0.12;
        peduncleHalfH = 4.8;
        dorsalXFrac = -0.24;
        pecXFrac = 0.05;
        pecYFrac = 0.2;
        break;
      case "lantern_deep":
        rx = 34;
        ry = 22;
        eyeXFrac = 0.42;
        eyeYFrac = -0.24;
        mouthXFrac = 0.82;
        mouthYFrac = 0.26;
        gillXFrac = 0.14;
        peduncleHalfH = 4.2;
        dorsalXFrac = -0.2;
        pecXFrac = 0.06;
        pecYFrac = 0.3;
        break;
      case "trigger_wedge":
        rx = 35;
        ry = 23;
        eyeXFrac = 0.36;
        eyeYFrac = -0.28;
        mouthXFrac = 0.86;
        mouthYFrac = 0.18;
        gillXFrac = 0.12;
        peduncleHalfH = 4.4;
        dorsalXFrac = -0.18;
        pecXFrac = 0.04;
        pecYFrac = 0.26;
        break;
      case "ray_glide":
        rx = 38;
        ry = 21;
        eyeXFrac = 0.44;
        eyeYFrac = -0.22;
        mouthXFrac = 0.84;
        mouthYFrac = 0.24;
        gillXFrac = 0.16;
        peduncleHalfH = 3.6;
        dorsalXFrac = -0.18;
        pecXFrac = 0.06;
        pecYFrac = 0.26;
        break;
      case "shark_torpedo":
        rx = 42;
        ry = 18.5;
        eyeXFrac = 0.46;
        eyeYFrac = -0.22;
        mouthXFrac = 0.8;
        mouthYFrac = 0.32;
        gillXFrac = 0.2;
        peduncleHalfH = 3.8;
        dorsalXFrac = -0.06;
        pecXFrac = 0.12;
        pecYFrac = 0.4;
        break;
      default:
        rx = 35;
        ry = 22.5;
        break;
    }
    const eyeR = Math.max(4.5, Math.min(5.8, ry * 0.235));
    return {
      rx,
      ry,
      tailX: -rx + 3,
      tailY: 0,
      dorsalX: rx * dorsalXFrac,
      dorsalY: -ry + 4,
      pecX: rx * pecXFrac,
      pecY: ry * pecYFrac,
      eyeX: rx * eyeXFrac,
      eyeY: ry * eyeYFrac,
      eyeR,
      mouthX: rx * mouthXFrac,
      mouthY: ry * mouthYFrac,
      gillX: rx * gillXFrac,
      peduncleHalfH
    };
  }
  function traceBodyPath(ctx, shape, rx, ry, pedH = 4.6) {
    ctx.beginPath();
    if (shape === "puffer_round") {
      ctx.moveTo(rx * 1.04, ry * 0.04);
      ctx.bezierCurveTo(rx * 0.96, -ry * 0.42, rx * 0.62, -ry * 0.98, 0, -ry * 1);
      ctx.bezierCurveTo(-rx * 0.56, -ry * 1, -rx * 0.84, -ry * 0.44, -rx * 0.98, -pedH);
      ctx.lineTo(-rx * 0.98, pedH);
      ctx.bezierCurveTo(-rx * 0.84, ry * 0.48, -rx * 0.52, ry * 1.02, rx * 0.06, ry * 1.02);
      ctx.bezierCurveTo(rx * 0.68, ry * 1.02, rx * 0.96, ry * 0.52, rx * 1.04, ry * 0.04);
    } else if (shape === "butterfly_kite" || shape === "banner_crest") {
      ctx.moveTo(rx * 1.12, ry * 0.08);
      ctx.bezierCurveTo(rx * 0.96, -ry * 0.08, rx * 0.84, -ry * 0.34, rx * 0.64, -ry * 0.64);
      ctx.bezierCurveTo(rx * 0.34, -ry * 1.04, -rx * 0.16, -ry * 1.05, -rx * 0.54, -ry * 0.78);
      ctx.bezierCurveTo(-rx * 0.8, -ry * 0.56, -rx * 0.88, -ry * 0.24, -rx * 0.98, -pedH);
      ctx.lineTo(-rx * 0.98, pedH);
      ctx.bezierCurveTo(-rx * 0.86, ry * 0.26, -rx * 0.76, ry * 0.64, -rx * 0.44, ry * 0.88);
      ctx.bezierCurveTo(-rx * 0.06, ry * 1.06, rx * 0.46, ry * 0.96, rx * 0.78, ry * 0.54);
      ctx.bezierCurveTo(rx * 0.92, ry * 0.34, rx * 1.02, ry * 0.22, rx * 1.12, ry * 0.08);
    } else if (shape === "angel_tall") {
      ctx.moveTo(rx * 1.06, ry * 0.06);
      ctx.bezierCurveTo(rx * 0.94, -ry * 0.24, rx * 0.66, -ry * 0.78, rx * 0.12, -ry * 1.04);
      ctx.bezierCurveTo(-rx * 0.36, -ry * 1.08, -rx * 0.74, -ry * 0.76, -rx * 0.98, -pedH);
      ctx.lineTo(-rx * 0.98, pedH);
      ctx.bezierCurveTo(-rx * 0.74, ry * 0.76, -rx * 0.34, ry * 1.08, rx * 0.14, ry * 1.02);
      ctx.bezierCurveTo(rx * 0.64, ry * 0.82, rx * 0.96, ry * 0.4, rx * 1.06, ry * 0.06);
    } else if (shape === "shark_torpedo") {
      ctx.moveTo(rx * 1.1, -ry * 0.04);
      ctx.bezierCurveTo(rx * 0.92, -ry * 0.56, rx * 0.38, -ry * 1.02, -rx * 0.12, -ry * 0.96);
      ctx.bezierCurveTo(-rx * 0.56, -ry * 0.86, -rx * 0.82, -ry * 0.38, -rx * 0.99, -pedH);
      ctx.lineTo(-rx * 0.99, pedH);
      ctx.bezierCurveTo(-rx * 0.8, ry * 0.38, -rx * 0.46, ry * 0.92, rx * 0.08, ry * 0.98);
      ctx.bezierCurveTo(rx * 0.48, ry * 1.02, rx * 0.76, ry * 0.78, rx * 0.88, ry * 0.42);
      ctx.bezierCurveTo(rx * 0.96, ry * 0.24, rx * 1.06, ry * 0.14, rx * 1.1, -ry * 0.04);
    } else if (shape === "long_dart") {
      ctx.moveTo(rx * 1.12, ry * 0.02);
      ctx.bezierCurveTo(rx * 0.92, -ry * 0.52, rx * 0.42, -ry * 0.98, -rx * 0.1, -ry * 0.96);
      ctx.bezierCurveTo(-rx * 0.56, -ry * 0.92, -rx * 0.84, -ry * 0.38, -rx * 0.99, -pedH);
      ctx.lineTo(-rx * 0.99, pedH);
      ctx.bezierCurveTo(-rx * 0.82, ry * 0.42, -rx * 0.52, ry * 0.94, -rx * 0.04, ry * 0.98);
      ctx.bezierCurveTo(rx * 0.48, ry * 1.02, rx * 0.92, ry * 0.62, rx * 1.12, ry * 0.02);
    } else if (shape === "wrasse_sleek") {
      ctx.moveTo(rx * 1.08, ry * 0.04);
      ctx.bezierCurveTo(rx * 0.96, -ry * 0.48, rx * 0.5, -ry * 1.02, -rx * 0.06, -ry * 0.98);
      ctx.bezierCurveTo(-rx * 0.56, -ry * 0.92, -rx * 0.84, -ry * 0.44, -rx * 0.98, -pedH);
      ctx.lineTo(-rx * 0.98, pedH);
      ctx.bezierCurveTo(-rx * 0.84, ry * 0.46, -rx * 0.54, ry * 0.96, 0, ry * 1);
      ctx.bezierCurveTo(rx * 0.52, ry * 1.02, rx * 0.94, ry * 0.58, rx * 1.08, ry * 0.04);
    } else if (shape === "trigger_wedge") {
      ctx.moveTo(rx * 1.1, ry * 0.1);
      ctx.bezierCurveTo(rx * 0.86, -ry * 0.28, rx * 0.42, -ry * 0.92, -rx * 0.08, -ry * 1.02);
      ctx.bezierCurveTo(-rx * 0.52, -ry * 0.96, -rx * 0.82, -ry * 0.48, -rx * 0.98, -pedH);
      ctx.lineTo(-rx * 0.98, pedH);
      ctx.bezierCurveTo(-rx * 0.82, ry * 0.5, -rx * 0.48, ry * 0.98, -rx * 0.02, ry * 1.02);
      ctx.bezierCurveTo(rx * 0.48, ry * 1, rx * 0.88, ry * 0.52, rx * 1.1, ry * 0.1);
    } else if (shape === "lantern_deep") {
      ctx.moveTo(rx * 1.04, ry * 0.02);
      ctx.bezierCurveTo(rx * 0.94, -ry * 0.62, rx * 0.48, -ry * 1.04, -rx * 0.04, -ry * 0.94);
      ctx.bezierCurveTo(-rx * 0.52, -ry * 0.84, -rx * 0.82, -ry * 0.36, -rx * 0.99, -pedH);
      ctx.lineTo(-rx * 0.99, pedH);
      ctx.bezierCurveTo(-rx * 0.8, ry * 0.38, -rx * 0.46, ry * 0.84, rx * 0.12, ry * 1.02);
      ctx.bezierCurveTo(rx * 0.64, ry * 1.12, rx * 1.02, ry * 0.68, rx * 1.04, ry * 0.02);
    } else if (shape === "ray_glide") {
      ctx.moveTo(rx * 1.06, ry * 0.06);
      ctx.bezierCurveTo(rx * 0.92, -ry * 0.56, rx * 0.34, -ry * 1.08, -rx * 0.16, -ry * 0.96);
      ctx.bezierCurveTo(-rx * 0.62, -ry * 0.82, -rx * 0.86, -ry * 0.32, -rx * 0.99, -pedH);
      ctx.lineTo(-rx * 0.99, pedH);
      ctx.bezierCurveTo(-rx * 0.84, ry * 0.34, -rx * 0.56, ry * 0.86, -rx * 0.1, ry * 0.98);
      ctx.bezierCurveTo(rx * 0.42, ry * 1.08, rx * 0.94, ry * 0.62, rx * 1.06, ry * 0.06);
    } else if (shape === "tang_disc") {
      ctx.moveTo(rx * 1.08, ry * 0.06);
      ctx.bezierCurveTo(rx * 0.96, -ry * 0.44, rx * 0.54, -ry * 1.04, -rx * 0.06, -ry * 1.02);
      ctx.bezierCurveTo(-rx * 0.58, -ry * 0.96, -rx * 0.84, -ry * 0.44, -rx * 0.98, -pedH);
      ctx.lineTo(-rx * 0.98, pedH);
      ctx.bezierCurveTo(-rx * 0.84, ry * 0.46, -rx * 0.56, ry * 0.98, -rx * 0.02, ry * 1.02);
      ctx.bezierCurveTo(rx * 0.54, ry * 1.04, rx * 0.96, ry * 0.52, rx * 1.08, ry * 0.06);
    } else {
      ctx.moveTo(rx * 1.08, ry * 0.04);
      ctx.bezierCurveTo(rx * 0.96, -ry * 0.48, rx * 0.5, -ry * 1.02, -rx * 0.06, -ry * 0.98);
      ctx.bezierCurveTo(-rx * 0.56, -ry * 0.92, -rx * 0.84, -ry * 0.42, -rx * 0.98, -pedH);
      ctx.lineTo(-rx * 0.98, pedH);
      ctx.bezierCurveTo(-rx * 0.84, ry * 0.44, -rx * 0.54, ry * 0.94, 0, ry * 1);
      ctx.bezierCurveTo(rx * 0.54, ry * 1.04, rx * 0.96, ry * 0.56, rx * 1.08, ry * 0.04);
    }
    ctx.closePath();
  }
  function drawTailFin(ctx, entry, geom, silhouetted, weights) {
    const ow = weights ?? getFishOutlineWeights(entry, geom);
    const pal = entry.palette;
    const pedH = Math.max(3.6, geom.peduncleHalfH * 0.95);
    const h = Math.max(16.5, Math.min(27, geom.ry * 0.96));
    const len = Math.max(20, Math.min(31, geom.rx * 0.68));
    ctx.save();
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    const baseCol = silhouetted ? "#0B1D2E" : pal.finCss;
    const tipCol = silhouetted ? "#0B1D2E" : mixHex(pal.finCss, pal.accentCss, 0.44);
    const grad = ctx.createLinearGradient(3, 0, -len - 2, 0);
    if (silhouetted) {
      grad.addColorStop(0, baseCol);
      grad.addColorStop(1, baseCol);
    } else {
      grad.addColorStop(0, richShade(baseCol, 0.12));
      grad.addColorStop(0.45, hexAlpha(baseCol, 0.94));
      grad.addColorStop(0.84, hexAlpha(lighten(tipCol, 0.14), 0.84));
      grad.addColorStop(1, hexAlpha(lighten(tipCol, 0.28), 0.74));
    }
    const traceTail = () => {
      ctx.beginPath();
      if (entry.tailStyle === "crescent") {
        const topBoost = entry.bodyShape === "shark_torpedo" ? 1.18 : 1.04;
        const botBoost = entry.bodyShape === "shark_torpedo" ? 0.92 : 1;
        ctx.moveTo(3, -pedH);
        ctx.bezierCurveTo(-len * 0.25, -h * 0.62 * topBoost, -len * 0.72, -h * 1.14 * topBoost, -len * 1.1, -h * 0.92 * topBoost);
        ctx.bezierCurveTo(-len * 0.84, -h * 0.46, -len * 0.56, -h * 0.14, -len * 0.36, 0);
        ctx.bezierCurveTo(-len * 0.56, h * 0.14, -len * 0.8, h * 0.46, -len * 1.02, h * 0.88 * botBoost);
        ctx.bezierCurveTo(-len * 0.66, h * 1.08 * botBoost, -len * 0.24, h * 0.58 * botBoost, 3, pedH);
        ctx.closePath();
      } else if (entry.tailStyle === "forked") {
        ctx.moveTo(3, -pedH);
        ctx.bezierCurveTo(-len * 0.28, -h * 0.74, -len * 0.78, -h * 1.1, -len * 1.06, -h * 0.78);
        ctx.bezierCurveTo(-len * 0.92, -h * 0.36, -len * 0.62, -h * 0.12, -len * 0.44, 0);
        ctx.bezierCurveTo(-len * 0.62, h * 0.12, -len * 0.92, h * 0.36, -len * 1.06, h * 0.78);
        ctx.bezierCurveTo(-len * 0.78, h * 1.1, -len * 0.28, h * 0.74, 3, pedH);
        ctx.closePath();
      } else if (entry.tailStyle === "ribbon") {
        ctx.moveTo(3, -pedH);
        ctx.bezierCurveTo(-len * 0.35, -h * 0.88, -len * 0.86, -h * 1.04, -len * 1.22, -h * 0.62);
        ctx.bezierCurveTo(-len * 0.94, -h * 0.24, -len * 0.68, -h * 0.08, -len * 0.5, 0);
        ctx.bezierCurveTo(-len * 0.68, h * 0.08, -len * 0.94, h * 0.26, -len * 1.2, h * 0.64);
        ctx.bezierCurveTo(-len * 0.84, h * 1.04, -len * 0.35, h * 0.86, 3, pedH);
        ctx.closePath();
      } else if (entry.tailStyle === "whip") {
        ctx.moveTo(3, -pedH * 0.9);
        ctx.bezierCurveTo(-len * 0.36, -h * 0.62, -len * 0.82, -h * 0.36, -len * 1.24, 0);
        ctx.bezierCurveTo(-len * 0.82, h * 0.36, -len * 0.36, h * 0.62, 3, pedH * 0.9);
        ctx.closePath();
      } else if (entry.tailStyle === "spade") {
        ctx.moveTo(3, -pedH);
        ctx.bezierCurveTo(-len * 0.32, -h * 0.88, -len * 0.92, -h * 0.76, -len * 1.06, 0);
        ctx.bezierCurveTo(-len * 0.92, h * 0.76, -len * 0.32, h * 0.88, 3, pedH);
        ctx.closePath();
      } else {
        ctx.moveTo(3, -pedH);
        ctx.bezierCurveTo(-len * 0.3, -h * 0.86, -len * 0.86, -h * 1, -len * 1, -h * 0.42);
        ctx.bezierCurveTo(-len * 1.06, -h * 0.14, -len * 1.06, h * 0.14, -len * 1, h * 0.42);
        ctx.bezierCurveTo(-len * 0.86, h * 1, -len * 0.3, h * 0.86, 3, pedH);
        ctx.closePath();
      }
    };
    traceTail();
    ctx.fillStyle = grad;
    ctx.fill();
    if (!silhouetted) {
      ctx.save();
      traceTail();
      ctx.clip();
      ctx.fillStyle = hexAlpha(richShade(pal.finCss, 0.45), 0.3);
      ctx.beginPath();
      ctx.ellipse(2, 0, len * 0.28, h * 0.48, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = hexAlpha(richShade(pal.finCss, 0.48), 0.28);
      ctx.beginPath();
      ctx.ellipse(-len * 0.48, h * 0.66, len * 0.68, h * 0.44, -0.14, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = hexAlpha(lighten(pal.accentCss, 0.22), 0.52);
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(-len * 0.96, -h * 0.85);
      ctx.quadraticCurveTo(-len * 0.76, 0, -len * 0.96, h * 0.85);
      ctx.stroke();
      const rayAngles = entry.tailStyle === "whip" ? [-0.22, -0.08, 0.08, 0.22] : [-0.62, -0.38, -0.14, 0.14, 0.38, 0.62];
      for (let i = 0; i < rayAngles.length; i++) {
        const a = rayAngles[i];
        const ex = -Math.cos(a) * len * 0.96;
        const ey = Math.sin(a) * h * 0.92;
        ctx.strokeStyle = hexAlpha(richShade(pal.finCss, 0.56), 0.42);
        ctx.lineWidth = ow.fine * 0.95;
        ctx.beginPath();
        ctx.moveTo(-1, Math.sin(a) * pedH * 0.55);
        ctx.quadraticCurveTo(ex * 0.5, ey * 0.42, ex, ey);
        ctx.stroke();
        if (a <= 0.15) {
          ctx.strokeStyle = "rgba(255,255,255,0.28)";
          ctx.lineWidth = ow.fine * 0.65;
          ctx.beginPath();
          ctx.moveTo(-1, Math.sin(a) * pedH * 0.55 - 0.8);
          ctx.quadraticCurveTo(ex * 0.5, ey * 0.42 - 0.8, ex * 0.88, ey * 0.88 - 0.8);
          ctx.stroke();
        }
      }
      ctx.fillStyle = "rgba(255,255,255,0.42)";
      ctx.beginPath();
      ctx.ellipse(-len * 0.52, -h * 0.56, len * 0.3, h * 0.12, 0.46, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    traceTail();
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = ow.fin;
    ctx.stroke();
    ctx.restore();
  }
  function drawDorsalFin(ctx, entry, geom, silhouetted, weights) {
    const ow = weights ?? getFishOutlineWeights(entry, geom);
    const pal = entry.palette;
    const span = Math.min(34, geom.rx * 0.94);
    const fh = entry.finStyle === "sail" || entry.bodyShape === "banner_crest" ? 26 : entry.finStyle === "plume" ? 22 : entry.finStyle === "stubby" ? 17 : entry.finStyle === "spiky" ? 19 : 18;
    ctx.save();
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    const baseCol = silhouetted ? "#0B1D2E" : pal.finCss;
    const topCol = silhouetted ? "#0B1D2E" : mixHex(pal.finCss, lighten(pal.accentCss, 0.18), 0.44);
    const grad = ctx.createLinearGradient(0, 5, 0, -fh - 2);
    if (silhouetted) {
      grad.addColorStop(0, baseCol);
      grad.addColorStop(1, baseCol);
    } else {
      grad.addColorStop(0, richShade(baseCol, 0.18));
      grad.addColorStop(0.5, hexAlpha(baseCol, 0.92));
      grad.addColorStop(1, hexAlpha(lighten(topCol, 0.2), 0.78));
    }
    const traceDorsal = () => {
      ctx.beginPath();
      if (entry.finStyle === "sail" || entry.bodyShape === "banner_crest") {
        ctx.moveTo(-span * 0.62, 5);
        ctx.bezierCurveTo(-span * 0.56, -fh * 0.54, -span * 0.34, -fh * 0.94, -span * 0.1, -fh * 1.18);
        ctx.bezierCurveTo(span * 0.18, -fh * 1.12, span * 0.44, -fh * 0.62, span * 0.52, 5);
        ctx.closePath();
      } else if (entry.finStyle === "spiky") {
        ctx.moveTo(-span * 0.62, 5);
        ctx.bezierCurveTo(-span * 0.68, -fh * 0.56, -span * 0.44, -fh * 0.92, -span * 0.28, -fh * 0.64);
        ctx.lineTo(-span * 0.18, -fh * 0.98);
        ctx.lineTo(-span * 0.04, -fh * 0.72);
        ctx.lineTo(span * 0.1, -fh * 1.06);
        ctx.lineTo(span * 0.22, -fh * 0.76);
        ctx.lineTo(span * 0.36, -fh * 0.98);
        ctx.bezierCurveTo(span * 0.48, -fh * 0.64, span * 0.52, -fh * 0.22, span * 0.48, 5);
        ctx.closePath();
      } else if (entry.finStyle === "plume") {
        ctx.moveTo(-span * 0.64, 5);
        ctx.bezierCurveTo(-span * 0.7, -fh * 0.78, -span * 0.38, -fh * 1.14, -span * 0.2, -fh * 0.68);
        ctx.bezierCurveTo(-span * 0.06, -fh * 1.2, span * 0.2, -fh * 1.1, span * 0.26, -fh * 0.62);
        ctx.bezierCurveTo(span * 0.42, -fh * 0.88, span * 0.54, -fh * 0.36, span * 0.5, 5);
        ctx.closePath();
      } else if (entry.finStyle === "stubby" || entry.bodyShape === "shark_torpedo") {
        ctx.moveTo(-span * 0.36, 5);
        ctx.bezierCurveTo(-span * 0.24, -fh * 0.48, -span * 0.28, -fh * 0.94, -span * 0.34, -fh * 1.12);
        ctx.bezierCurveTo(span * 0.04, -fh * 1.02, span * 0.32, -fh * 0.54, span * 0.42, 5);
        ctx.closePath();
      } else if (entry.finStyle === "winged") {
        ctx.moveTo(-span * 0.64, 5);
        ctx.bezierCurveTo(-span * 0.5, -fh * 0.44, -span * 0.44, -fh * 0.98, -span * 0.36, -fh * 1.1);
        ctx.bezierCurveTo(span * 0.06, -fh * 0.92, span * 0.38, -fh * 0.52, span * 0.5, 5);
        ctx.closePath();
      } else {
        ctx.moveTo(-span * 0.64, 5);
        ctx.bezierCurveTo(-span * 0.68, -fh * 0.62, -span * 0.38, -fh * 0.96, -span * 0.12, -fh * 0.86);
        ctx.bezierCurveTo(span * 0.14, -fh * 1.12, span * 0.44, -fh * 0.96, span * 0.5, -fh * 0.34);
        ctx.quadraticCurveTo(span * 0.54, -fh * 0.04, span * 0.48, 5);
        ctx.closePath();
      }
    };
    traceDorsal();
    ctx.fillStyle = grad;
    ctx.fill();
    if (!silhouetted) {
      ctx.save();
      traceDorsal();
      ctx.clip();
      ctx.fillStyle = hexAlpha(richShade(pal.finCss, 0.5), 0.28);
      ctx.fillRect(-span * 0.7, -2, span * 1.4, 9);
      ctx.strokeStyle = hexAlpha(lighten(pal.accentCss, 0.3), 0.55);
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(-span * 0.54, -fh * 0.48);
      ctx.quadraticCurveTo(0, -fh * 1.02, span * 0.42, -fh * 0.46);
      ctx.stroke();
      const rayFracs = entry.finStyle === "stubby" || entry.bodyShape === "shark_torpedo" ? [-0.14, 0.04, 0.2] : [-0.42, -0.24, -0.06, 0.12, 0.28, 0.4];
      for (const frac of rayFracs) {
        const bx = frac * span;
        ctx.strokeStyle = hexAlpha(richShade(pal.finCss, 0.54), 0.42);
        ctx.lineWidth = ow.fine * 0.95;
        ctx.beginPath();
        ctx.moveTo(bx, 4);
        ctx.quadraticCurveTo(bx - 2.2, -fh * 0.48, bx - 5.2, -fh * 0.94);
        ctx.stroke();
        ctx.strokeStyle = "rgba(255,255,255,0.24)";
        ctx.lineWidth = ow.fine * 0.6;
        ctx.beginPath();
        ctx.moveTo(bx + 0.9, 3);
        ctx.quadraticCurveTo(bx - 1.3, -fh * 0.46, bx - 4.1, -fh * 0.86);
        ctx.stroke();
      }
      ctx.strokeStyle = "rgba(255,255,255,0.42)";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(span * 0.44, 0);
      ctx.quadraticCurveTo(span * 0.26, -fh * 0.62, span * 0.04, -fh * 0.82);
      ctx.stroke();
      ctx.restore();
    }
    traceDorsal();
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = ow.fin;
    ctx.stroke();
    ctx.restore();
  }
  function drawPectoralFin(ctx, entry, geom, silhouetted, weights) {
    const ow = weights ?? getFishOutlineWeights(entry, geom);
    const pal = entry.palette;
    const isSwept = entry.bodyShape === "shark_torpedo" || entry.bodyShape === "long_dart" || entry.bodyShape === "ray_glide";
    const fw = isSwept ? Math.max(17, Math.min(24, geom.rx * 0.5)) : Math.max(13.5, Math.min(20, geom.rx * 0.44));
    const fh = isSwept ? Math.max(11, Math.min(15, geom.ry * 0.68)) : Math.max(11, Math.min(16, geom.ry * 0.56));
    ctx.save();
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    const baseCol = silhouetted ? "#0B1D2E" : pal.finCss;
    const tipCol = silhouetted ? "#0B1D2E" : mixHex(pal.finCss, pal.bellyCss, 0.4);
    const grad = ctx.createLinearGradient(3, -fh * 0.2, -fw, fh * 0.9);
    if (silhouetted) {
      grad.addColorStop(0, baseCol);
      grad.addColorStop(1, baseCol);
    } else {
      grad.addColorStop(0, lighten(baseCol, 0.16));
      grad.addColorStop(0.55, hexAlpha(baseCol, 0.88));
      grad.addColorStop(1, hexAlpha(tipCol, 0.72));
    }
    const tracePec = () => {
      ctx.beginPath();
      if (isSwept) {
        ctx.moveTo(2.5, -2.5);
        ctx.bezierCurveTo(-fw * 0.32, -fh * 0.28, -fw * 0.88, fh * 0.08, -fw * 1.06, fh * 0.56);
        ctx.bezierCurveTo(-fw * 0.72, fh * 0.92, -fw * 0.24, fh * 0.72, 1.5, fh * 0.34);
        ctx.quadraticCurveTo(4.2, fh * 0.08, 2.5, -2.5);
      } else {
        ctx.moveTo(2, -3);
        ctx.bezierCurveTo(-fw * 0.26, -fh * 0.58, -fw * 0.92, -fh * 0.44, -fw * 1, fh * 0.14);
        ctx.bezierCurveTo(-fw * 1.04, fh * 0.72, -fw * 0.48, fh * 0.98, 0.5, fh * 0.46);
        ctx.quadraticCurveTo(4, fh * 0.1, 2, -3);
      }
      ctx.closePath();
    };
    tracePec();
    ctx.fillStyle = grad;
    ctx.fill();
    if (!silhouetted) {
      ctx.save();
      tracePec();
      ctx.clip();
      const rayFracs = isSwept ? [0.18, 0.42, 0.66] : [-0.12, 0.16, 0.44, 0.68];
      ctx.strokeStyle = hexAlpha(richShade(pal.finCss, 0.52), 0.42);
      ctx.lineWidth = ow.fine * 0.9;
      for (const frac of rayFracs) {
        ctx.beginPath();
        ctx.moveTo(1, 0.5);
        ctx.quadraticCurveTo(-fw * 0.44, fh * (frac * 0.56), -fw * 0.88, fh * frac);
        ctx.stroke();
      }
      ctx.fillStyle = "rgba(255,255,255,0.42)";
      ctx.beginPath();
      ctx.ellipse(-fw * 0.44, isSwept ? fh * 0.08 : -fh * 0.08, fw * 0.3, fh * 0.14, isSwept ? -0.35 : -0.18, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    tracePec();
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = ow.fin;
    ctx.stroke();
    ctx.restore();
  }
  function drawBodyAndFace(ctx, entry, geom, silhouetted, weights, options) {
    const ow = weights ?? getFishOutlineWeights(entry, geom);
    const { rx, ry, eyeX, eyeY, eyeR, mouthX, mouthY, gillX, peduncleHalfH } = geom;
    const pal = entry.palette;
    const h = entry.dexNumber;
    const isFriendly = Boolean(options?.friendly);
    ctx.save();
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    const finBase = silhouetted ? "#0B1D2E" : pal.finCss;
    const finTip = silhouetted ? "#0B1D2E" : mixHex(pal.finCss, pal.accentCss, 0.35);
    const drawLowerFin = (fx, fy, w, drop, tilt, sweptRear) => {
      ctx.save();
      ctx.translate(fx, fy);
      ctx.rotate(tilt);
      const g = ctx.createLinearGradient(0, -2, 0, drop + 2);
      if (silhouetted) {
        g.addColorStop(0, finBase);
        g.addColorStop(1, finBase);
      } else {
        g.addColorStop(0, richShade(finBase, 0.14));
        g.addColorStop(0.55, hexAlpha(finBase, 0.92));
        g.addColorStop(1, hexAlpha(lighten(finTip, 0.15), 0.78));
      }
      const traceLower = () => {
        ctx.beginPath();
        if (sweptRear) {
          ctx.moveTo(-w * 0.56, -2);
          ctx.bezierCurveTo(-w * 0.64, drop * 0.72, -w * 0.14, drop * 1.18, w * 0.32, drop * 0.74);
          ctx.quadraticCurveTo(w * 0.56, drop * 0.3, w * 0.52, -2);
        } else {
          ctx.moveTo(-w * 0.48, -2);
          ctx.bezierCurveTo(-w * 0.62, drop * 0.88, -w * 0.08, drop * 1.12, w * 0.44, drop * 0.48);
          ctx.quadraticCurveTo(w * 0.54, drop * 0.08, w * 0.38, -2);
        }
        ctx.closePath();
      };
      traceLower();
      ctx.fillStyle = g;
      ctx.fill();
      if (!silhouetted) {
        ctx.save();
        traceLower();
        ctx.clip();
        ctx.strokeStyle = hexAlpha(richShade(pal.finCss, 0.52), 0.38);
        ctx.lineWidth = ow.fine * 0.88;
        for (const rf of [-0.24, 0.04, 0.26]) {
          ctx.beginPath();
          ctx.moveTo(w * rf, -1);
          ctx.quadraticCurveTo(w * rf - 1.5, drop * 0.45, w * rf - 3.2, drop * 0.85);
          ctx.stroke();
        }
        ctx.fillStyle = "rgba(255,255,255,0.26)";
        ctx.beginPath();
        ctx.ellipse(w * 0.08, drop * 0.25, w * 0.22, drop * 0.14, 0.15, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      traceLower();
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = ow.fin;
      ctx.stroke();
      ctx.restore();
    };
    const analDrop = entry.bodyShape === "angel_tall" ? 13 : 10.5;
    drawLowerFin(-rx * 0.44, ry * 0.72, rx * 0.42, analDrop, 0.2, true);
    drawLowerFin(rx * 0.1, ry * 0.86, rx * 0.28, 9.5, -0.22, false);
    if (entry.bodyShape === "shark_torpedo" || entry.bodyShape === "long_dart") {
      ctx.save();
      ctx.translate(-rx * 0.68, -ry * 0.44);
      ctx.fillStyle = silhouetted ? "#0B1D2E" : hexAlpha(pal.finCss, 0.92);
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = ow.fin * 0.9;
      ctx.beginPath();
      ctx.moveTo(-6, 3);
      ctx.quadraticCurveTo(-4, -7, 3, -5);
      ctx.quadraticCurveTo(6, -2, 5, 3);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
    if (entry.bodyShape === "puffer_round") {
      ctx.fillStyle = silhouetted ? "#0B1D2E" : lighten(pal.accentCss, 0.18);
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = ow.detail;
      const spineAngles = [-2.42, -2.02, -1.62, -1.22, -0.84, 1.08, 1.5, 1.92, 2.34];
      for (const a of spineAngles) {
        const bx = Math.cos(a) * (rx * 0.88);
        const by = Math.sin(a) * (ry * 0.88);
        const tx = Math.cos(a) * (rx * 1.12);
        const ty = Math.sin(a) * (ry * 1.12);
        const px = -Math.sin(a) * 3;
        const py = Math.cos(a) * 3;
        ctx.beginPath();
        ctx.moveTo(bx + px, by + py);
        ctx.quadraticCurveTo(tx, ty, bx - px, by - py);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
    }
    if (entry.bodyShape === "lantern_deep") {
      const baseX = rx * 0.38;
      const baseY = -ry * 0.78;
      const tipX = rx * 0.98;
      const tipY = -ry * 0.88;
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = ow.body * 1.45;
      ctx.beginPath();
      ctx.moveTo(baseX, baseY);
      ctx.bezierCurveTo(rx * 0.56, -ry * 1.42, rx * 1, -ry * 1.32, tipX, tipY);
      ctx.stroke();
      ctx.strokeStyle = silhouetted ? "#0E2438" : pal.finCss;
      ctx.lineWidth = ow.detail;
      ctx.stroke();
      if (!silhouetted) {
        const orbGlow = ctx.createRadialGradient(tipX, tipY, 1, tipX, tipY, 12);
        orbGlow.addColorStop(0, "#FFFFFF");
        orbGlow.addColorStop(0.42, hexAlpha(pal.glowCss, 0.88));
        orbGlow.addColorStop(1, hexAlpha(pal.glowCss, 0));
        ctx.fillStyle = orbGlow;
        ctx.beginPath();
        ctx.arc(tipX, tipY, 12, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = silhouetted ? "#142F47" : lighten(pal.glowCss, 0.45);
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = ow.eye;
      ctx.beginPath();
      ctx.arc(tipX, tipY, 4.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    traceBodyPath(ctx, entry.bodyShape, rx, ry, peduncleHalfH);
    if (silhouetted) {
      ctx.fillStyle = "#0E2438";
      ctx.fill();
    } else {
      const bodyGrad = ctx.createLinearGradient(0, -ry, 0, ry);
      bodyGrad.addColorStop(0, richShade(pal.bodyCss, 0.22));
      bodyGrad.addColorStop(0.24, lighten(pal.bodyCss, 0.1));
      bodyGrad.addColorStop(0.58, pal.bodyCss);
      bodyGrad.addColorStop(0.86, mixHex(pal.bodyCss, pal.bellyCss, 0.45));
      bodyGrad.addColorStop(1, richShade(pal.bodyCss, 0.16));
      ctx.fillStyle = bodyGrad;
      ctx.fill();
      ctx.save();
      traceBodyPath(ctx, entry.bodyShape, rx, ry, peduncleHalfH);
      ctx.clip();
      const bellyGrad = ctx.createRadialGradient(
        rx * 0.16,
        ry * 0.72,
        2,
        rx * 0.12,
        ry * 0.68,
        rx * 0.96
      );
      bellyGrad.addColorStop(0, hexAlpha(pal.bellyCss, 0.94));
      bellyGrad.addColorStop(0.56, hexAlpha(pal.bellyCss, 0.58));
      bellyGrad.addColorStop(1, hexAlpha(pal.bellyCss, 0));
      ctx.fillStyle = bellyGrad;
      ctx.beginPath();
      ctx.ellipse(rx * 0.1, ry * 0.76, rx * 0.96, ry * 0.56, -0.04, 0, Math.PI * 2);
      ctx.fill();
      const showScales = entry.bodyShape !== "shark_torpedo" && entry.bodyShape !== "ray_glide" && entry.bodyShape !== "puffer_round" && h % 5 !== 0;
      if (showScales) {
        const scaleR = Math.max(4, Math.min(5.6, ry * 0.22));
        const scaleAlpha = entry.pattern === "stripes" ? 0.16 : 0.28;
        ctx.lineWidth = ow.fine * 0.88;
        for (let row = -2; row <= 2; row++) {
          const sy = row * scaleR * 1.06;
          const offsetX = row % 2 === 0 ? 0 : scaleR * 0.58;
          for (let col = -4; col <= 0; col++) {
            const sx = col * scaleR * 1.24 + offsetX - rx * 0.08;
            if (sx > gillX - scaleR * 0.7 || sx < -rx * 0.88) continue;
            if (row <= 0) {
              ctx.fillStyle = `rgba(255,255,255,${scaleAlpha * 0.55})`;
              ctx.beginPath();
              ctx.arc(sx, sy, scaleR * 0.66, -Math.PI * 0.42, Math.PI * 0.42);
              ctx.fill();
            }
            ctx.strokeStyle = hexAlpha(richShade(pal.bodyCss, 0.52), scaleAlpha);
            ctx.beginPath();
            ctx.arc(sx, sy, scaleR * 0.66, -Math.PI * 0.4, Math.PI * 0.4);
            ctx.stroke();
          }
        }
      }
      drawSpeciesPattern(ctx, entry, rx, ry, gillX);
      ctx.strokeStyle = "rgba(255,255,255,0.34)";
      ctx.lineWidth = Math.max(1, ow.fine * 0.95);
      ctx.beginPath();
      ctx.moveTo(gillX - 2, -ry * 0.16);
      ctx.bezierCurveTo(
        -rx * 0.16,
        -ry * 0.34,
        -rx * 0.56,
        -ry * 0.12,
        -rx * 0.94,
        0
      );
      ctx.stroke();
      if (entry.bodyShape === "shark_torpedo" || entry.bodyShape === "long_dart") {
        ctx.strokeStyle = hexAlpha(richShade(pal.bodyCss, 0.55), 0.36);
        ctx.lineWidth = ow.fine * 1.1;
        ctx.beginPath();
        ctx.moveTo(-rx * 0.62, 0);
        ctx.lineTo(-rx * 0.96, 0);
        ctx.stroke();
      }
      if (entry.bodyShape === "tang_disc") {
        ctx.fillStyle = lighten(pal.accentCss, 0.35);
        ctx.strokeStyle = OUTLINE;
        ctx.lineWidth = ow.fine;
        ctx.beginPath();
        ctx.moveTo(-rx * 0.84, 0);
        ctx.lineTo(-rx * 0.68, -2.2);
        ctx.lineTo(-rx * 0.72, 2.2);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
      ctx.fillStyle = hexAlpha(richShade(pal.bodyCss, 0.52), 0.32);
      ctx.beginPath();
      ctx.ellipse(-rx * 0.04, ry * 0.94, rx * 1.06, ry * 0.38, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = hexAlpha(lighten(pal.bellyCss, 0.35), 0.42);
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(-rx * 0.58, ry * 0.78);
      ctx.quadraticCurveTo(rx * 0.12, ry * 0.95, rx * 0.72, ry * 0.56);
      ctx.stroke();
      const glossGrad = ctx.createLinearGradient(0, -ry * 0.96, 0, -ry * 0.24);
      glossGrad.addColorStop(0, "rgba(255,255,255,0.54)");
      glossGrad.addColorStop(0.62, "rgba(255,255,255,0.2)");
      glossGrad.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = glossGrad;
      ctx.beginPath();
      ctx.moveTo(-rx * 0.54, -ry * 0.38);
      ctx.bezierCurveTo(-rx * 0.18, -ry * 0.88, rx * 0.34, -ry * 0.92, rx * 0.68, -ry * 0.44);
      ctx.bezierCurveTo(rx * 0.34, -ry * 0.66, -rx * 0.14, -ry * 0.62, -rx * 0.54, -ry * 0.38);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "rgba(255,255,255,0.68)";
      ctx.beginPath();
      ctx.ellipse(rx * 0.02, -ry * 0.68, rx * 0.16, ry * 0.08, -0.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "rgba(255,255,255,0.72)";
      ctx.beginPath();
      ctx.ellipse(-rx * 0.24, -ry * 0.58, rx * 0.055, ry * 0.045, -0.24, 0, Math.PI * 2);
      ctx.fill();
      if (entry.bodyShape === "shark_torpedo" || entry.bodyShape === "ray_glide") {
        for (let g = 0; g < 4; g++) {
          const gx = gillX + 2 - g * 3.6;
          ctx.strokeStyle = "rgba(255,255,255,0.28)";
          ctx.lineWidth = ow.fine * 1.1;
          ctx.beginPath();
          ctx.arc(gx + 0.8, ry * 0.08, ry * 0.32, -0.44, 0.52);
          ctx.stroke();
          ctx.strokeStyle = hexAlpha(OUTLINE, 0.62);
          ctx.lineWidth = ow.fine * 1.25;
          ctx.beginPath();
          ctx.arc(gx, ry * 0.08, ry * 0.32, -0.44, 0.52);
          ctx.stroke();
        }
      } else {
        const gillR = ry * 0.56;
        const gillCenterX = gillX + gillR * 0.88;
        ctx.strokeStyle = hexAlpha(richShade(pal.bodyCss, 0.58), 0.38);
        ctx.lineWidth = ow.detail * 1.6;
        ctx.beginPath();
        ctx.arc(gillCenterX - 1.2, ry * 0.06, gillR, Math.PI * 0.7, Math.PI * 1.26);
        ctx.stroke();
        ctx.strokeStyle = "rgba(255,255,255,0.34)";
        ctx.lineWidth = ow.detail * 1.15;
        ctx.beginPath();
        ctx.arc(gillCenterX + 1.2, ry * 0.06, gillR, Math.PI * 0.74, Math.PI * 1.22);
        ctx.stroke();
        ctx.strokeStyle = hexAlpha(OUTLINE, 0.68);
        ctx.lineWidth = ow.detail;
        ctx.beginPath();
        ctx.arc(gillCenterX, ry * 0.06, gillR, Math.PI * 0.72, Math.PI * 1.24);
        ctx.stroke();
      }
      ctx.restore();
    }
    traceBodyPath(ctx, entry.bodyShape, rx, ry, peduncleHalfH);
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = ow.body;
    ctx.stroke();
    if (!silhouetted) {
      drawFishFace(ctx, entry, eyeX, eyeY, eyeR, mouthX, mouthY, rx, ry, ow, isFriendly);
    }
    ctx.restore();
  }
  function drawSpeciesPattern(ctx, entry, rx, ry, gillX) {
    const pal = entry.palette;
    ctx.save();
    if (entry.pattern === "stripes") {
      const stripeXs = [-rx * 0.54, -rx * 0.16, gillX + rx * 0.04];
      for (let i = 0; i < stripeXs.length; i++) {
        const sx = stripeXs[i];
        const sw = i === 1 ? rx * 0.19 : rx * 0.14;
        ctx.beginPath();
        ctx.moveTo(sx - sw * 0.25, -ry * 1.15);
        ctx.quadraticCurveTo(sx + sw * 0.68, 0, sx - sw * 0.28, ry * 1.15);
        ctx.lineTo(sx - sw * 0.96, ry * 1.15);
        ctx.quadraticCurveTo(sx - sw * 0.04, 0, sx - sw * 0.96, -ry * 1.15);
        ctx.closePath();
        ctx.fillStyle = hexAlpha(pal.accentCss, 0.88);
        ctx.fill();
        ctx.strokeStyle = hexAlpha(richShade(pal.bodyCss, 0.45), 0.34);
        ctx.lineWidth = 1.25;
        ctx.stroke();
      }
    } else if (entry.pattern === "spots") {
      const spots = [
        [-rx * 0.56, -ry * 0.24, Math.min(4.8, ry * 0.21)],
        [-rx * 0.24, -ry * 0.4, Math.min(5.6, ry * 0.24)],
        [-rx * 0.32, ry * 0.14, Math.min(4.4, ry * 0.19)],
        [-rx * 0.02, -ry * 0.22, Math.min(4.6, ry * 0.2)],
        [-rx * 0.72, ry * 0.04, Math.min(3.3, ry * 0.15)],
        [-rx * 0.1, ry * 0.2, Math.min(3.6, ry * 0.16)]
      ];
      for (const [px, py, pr] of spots) {
        ctx.fillStyle = hexAlpha(pal.accentCss, 0.88);
        ctx.beginPath();
        ctx.arc(px, py, pr, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = hexAlpha(richShade(pal.bodyCss, 0.48), 0.32);
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.fillStyle = "rgba(255,255,255,0.38)";
        ctx.beginPath();
        ctx.arc(px - pr * 0.25, py - pr * 0.25, pr * 0.32, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (entry.pattern === "biolum") {
      const pts = [
        [-rx * 0.62, -ry * 0.14, 3.2],
        [-rx * 0.38, -ry * 0.34, 4],
        [-rx * 0.14, -ry * 0.26, 3.6],
        [-rx * 0.48, ry * 0.22, 3],
        [-rx * 0.22, ry * 0.28, 3.4],
        [rx * 0.04, ry * 0.18, 2.8]
      ];
      for (const [px, py, pr] of pts) {
        const g = ctx.createRadialGradient(px, py, 0.4, px, py, pr * 2.1);
        g.addColorStop(0, "#FFFFFF");
        g.addColorStop(0.36, hexAlpha(pal.glowCss, 0.9));
        g.addColorStop(1, hexAlpha(pal.glowCss, 0));
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(px, py, pr * 2.1, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (entry.pattern === "chevron") {
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      for (const sx of [-rx * 0.56, -rx * 0.28, 0]) {
        ctx.strokeStyle = hexAlpha(pal.accentCss, 0.86);
        ctx.lineWidth = 4.2;
        ctx.beginPath();
        ctx.moveTo(sx - 5.5, -ry * 0.72);
        ctx.quadraticCurveTo(sx + 5.5, -ry * 0.06, sx - 4.5, ry * 0.56);
        ctx.stroke();
        ctx.strokeStyle = "rgba(255,255,255,0.32)";
        ctx.lineWidth = 1.4;
        ctx.stroke();
      }
    } else if (entry.pattern === "saddle") {
      const g = ctx.createLinearGradient(0, -ry, 0, ry * 0.12);
      g.addColorStop(0, hexAlpha(pal.accentCss, 0.92));
      g.addColorStop(1, hexAlpha(mixHex(pal.accentCss, pal.bodyCss, 0.35), 0.7));
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.ellipse(-rx * 0.16, -ry * 0.52, rx * 0.56, ry * 0.54, -0.06, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "rgba(255,255,255,0.4)";
      ctx.lineWidth = 1.5;
      ctx.stroke();
    } else if (entry.pattern === "sunburst") {
      const cx = -rx * 0.16;
      const cy = -ry * 0.08;
      ctx.fillStyle = hexAlpha(pal.accentCss, 0.38);
      for (let i = 0; i < 6; i++) {
        const a = i / 6 * Math.PI * 2 - 0.3;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.arc(cx, cy, rx * 0.84, a, a + 0.24);
        ctx.closePath();
        ctx.fill();
      }
    } else if (entry.pattern === "mosaic") {
      const patches = [
        [-rx * 0.54, -ry * 0.16, 4.8],
        [-rx * 0.28, -ry * 0.34, 5.4],
        [-rx * 0.3, ry * 0.14, 4.5],
        [-rx * 0.06, -ry * 0.14, 4.8]
      ];
      for (const [dx, dy, dr] of patches) {
        ctx.fillStyle = hexAlpha(pal.accentCss, 0.78);
        ctx.beginPath();
        ctx.ellipse(dx, dy, dr * 1.18, dr * 0.82, -0.14, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "rgba(255,255,255,0.34)";
        ctx.beginPath();
        ctx.ellipse(dx - dr * 0.22, dy - dr * 0.18, dr * 0.4, dr * 0.26, -0.2, 0, Math.PI * 2);
        ctx.fill();
      }
    } else {
      const grad = ctx.createLinearGradient(-rx * 0.8, -ry, rx * 0.4, ry * 0.45);
      grad.addColorStop(0, hexAlpha(pal.accentCss, 0.72));
      grad.addColorStop(0.52, hexAlpha(pal.accentCss, 0.24));
      grad.addColorStop(1, hexAlpha(pal.accentCss, 0));
      ctx.fillStyle = grad;
      ctx.fillRect(-rx, -ry, rx * 2, ry * 2);
      ctx.fillStyle = "rgba(255,255,255,0.48)";
      ctx.beginPath();
      ctx.arc(-rx * 0.38, -ry * 0.28, 2.2, 0, Math.PI * 2);
      ctx.arc(-rx * 0.2, -ry * 0.38, 1.8, 0, Math.PI * 2);
      ctx.arc(-rx * 0.04, -ry * 0.26, 2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
  function drawSingleEye(ctx, cx, cy, erX, erY, irisGlow, isPred, isLarge, isFriendly, ow, isFarEye) {
    ctx.save();
    ctx.translate(cx, cy);
    if (!isFriendly) {
      ctx.rotate(isFarEye ? -0.07 : 0.07);
    }
    ctx.fillStyle = "rgba(16, 28, 58, 0.16)";
    ctx.beginPath();
    ctx.ellipse(0, 0.7, erX + 1.1, erY + 1, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = isFriendly ? "#FFFFFF" : isPred ? "#FFF7CC" : "#F4F8FC";
    ctx.beginPath();
    ctx.ellipse(0, 0, erX, erY * 0.95, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(0, 0, Math.max(1, erX - 0.35), Math.max(1, erY * 0.95 - 0.35), 0, 0, Math.PI * 2);
    ctx.clip();
    ctx.fillStyle = isFriendly ? "rgba(16, 28, 58, 0.14)" : "rgba(16, 28, 58, 0.28)";
    ctx.beginPath();
    ctx.ellipse(
      0,
      -erY * (isFriendly ? 0.68 : 0.56),
      erX * 1.15,
      erY * 0.62,
      isFriendly ? 0 : isFarEye ? -0.22 : 0.22,
      0,
      Math.PI * 2
    );
    ctx.fill();
    const ix = erX * (isFarEye ? 0.06 : 0.14);
    const iy = erY * (isFriendly ? 0.02 : 0.06);
    const irX = erX * (isFriendly ? 0.72 : isPred ? 0.68 : 0.7);
    const irY = erY * (isFriendly ? 0.76 : 0.74);
    const irisGrad = ctx.createRadialGradient(ix, iy, 0.4, ix, iy, Math.max(irX, irY));
    if (isFriendly) {
      irisGrad.addColorStop(0, "#4EE1FF");
      irisGrad.addColorStop(0.55, "#1B6AD4");
      irisGrad.addColorStop(1, "#0C1E42");
    } else if (isPred) {
      irisGrad.addColorStop(0, "#FFEB55");
      irisGrad.addColorStop(0.55, "#FF5C26");
      irisGrad.addColorStop(1, "#6E0A1E");
    } else if (isLarge) {
      irisGrad.addColorStop(0, "#FFE45E");
      irisGrad.addColorStop(0.6, "#FF7B29");
      irisGrad.addColorStop(1, "#3D1030");
    } else {
      irisGrad.addColorStop(0, "#FFF08A");
      irisGrad.addColorStop(0.58, mixHex("#FF8A2B", irisGlow, 0.34));
      irisGrad.addColorStop(1, "#1A244D");
    }
    ctx.fillStyle = irisGrad;
    ctx.beginPath();
    ctx.ellipse(ix, iy, irX, irY, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#070B18";
    ctx.beginPath();
    if (!isFriendly && isPred) {
      ctx.ellipse(ix + irX * 0.05, iy, irX * 0.3, irY * 0.76, 0.06, 0, Math.PI * 2);
    } else {
      ctx.ellipse(ix + irX * 0.05, iy, irX * 0.46, irY * 0.52, 0, 0, Math.PI * 2);
    }
    ctx.fill();
    ctx.fillStyle = "#FFFFFF";
    ctx.beginPath();
    ctx.arc(
      ix + (isFriendly ? -irX * 0.22 : irX * 0.22),
      iy - irY * 0.28,
      Math.min(irX, irY) * (isFriendly ? 0.32 : 0.24),
      0,
      Math.PI * 2
    );
    ctx.fill();
    if (isFriendly) {
      ctx.beginPath();
      ctx.arc(ix + irX * 0.24, iy + irY * 0.24, Math.min(irX, irY) * 0.15, 0, Math.PI * 2);
      ctx.fill();
    }
    if (!isFriendly) {
      ctx.fillStyle = isPred ? "#1E2A48" : "#263659";
      ctx.beginPath();
      if (isFarEye) {
        ctx.moveTo(-erX * 1.2, -erY * 0.16);
        ctx.lineTo(erX * 1.2, -erY * 0.78);
        ctx.lineTo(erX * 1.2, -erY * 1.3);
        ctx.lineTo(-erX * 1.2, -erY * 1.3);
      } else {
        ctx.moveTo(-erX * 1.2, -erY * 0.78);
        ctx.lineTo(erX * 1.2, -erY * 0.12);
        ctx.lineTo(erX * 1.2, -erY * 1.3);
        ctx.lineTo(-erX * 1.2, -erY * 1.3);
      }
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = isFarEye ? ow.eye * 0.92 : ow.eye * 1.05;
    ctx.beginPath();
    ctx.ellipse(0, 0, erX, erY * 0.95, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
  function getFarEyeCoords(entry, rx, ry, ey, erX, erY) {
    const isNarrowSnout = entry.bodyShape === "butterfly_kite" || entry.bodyShape === "banner_crest" || entry.bodyShape === "trigger_wedge" || entry.bodyShape === "long_dart" || entry.bodyShape === "shark_torpedo";
    const farEx = rx * (isNarrowSnout ? 0.76 : 0.82);
    const farEy = ey + ry * 0.02;
    const farErX = erX * 0.48;
    const farErY = erY * 0.84;
    return { farEx, farEy, farErX, farErY };
  }
  function drawFishFace(ctx, entry, ex, ey, er, mx, my, rx, ry, ow, isFriendly) {
    const pal = entry.palette;
    const isPred = entry.predator && !isFriendly;
    const isLarge = entry.tier >= 2 && !isFriendly;
    const erX = er * 0.94;
    const erY = er * 0.96;
    const { farEx, farEy, farErX, farErY } = getFarEyeCoords(entry, rx, ry, ey, erX, erY);
    const irisGlow = isPred ? "#FF5E2B" : mixHex(pal.glowCss, "#FFB347", 0.55);
    drawSingleEye(ctx, farEx, farEy, farErX, farErY, irisGlow, isPred, isLarge, isFriendly, ow, true);
    drawSingleEye(ctx, ex, ey, erX, erY, irisGlow, isPred, isLarge, isFriendly, ow, false);
    const narisX = (ex + farEx) * 0.52 + erX * 0.45;
    const narisY = ey + erY * 0.34;
    ctx.fillStyle = hexAlpha(OUTLINE, 0.55);
    ctx.beginPath();
    ctx.ellipse(narisX, narisY, 1.2, 0.8, 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = OUTLINE;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    if (isFriendly) {
      ctx.lineWidth = ow.eyeLid * 0.92;
      ctx.beginPath();
      ctx.moveTo(ex - erX * 0.62, ey - erY * 1.12);
      ctx.quadraticCurveTo(ex, ey - erY * 1.42, ex + erX * 0.58, ey - erY * 1.06);
      ctx.stroke();
      ctx.fillStyle = "rgba(255, 132, 168, 0.42)";
      ctx.beginPath();
      ctx.ellipse(ex - erX * 0.35, ey + erY * 1.25, erX * 0.6, erY * 0.32, 0, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.lineWidth = isPred ? ow.eyeLid * 1.5 : ow.eyeLid * 1.24;
      ctx.beginPath();
      ctx.moveTo(ex - erX * 0.92, ey - erY * 1.02);
      ctx.lineTo(ex + erX * 0.94, ey - erY * 0.24);
      ctx.moveTo(farEx - farErX * 0.92, farEy - farErY * 0.28);
      ctx.lineTo(farEx + farErX * 0.86, farEy - farErY * 0.96);
      ctx.stroke();
      if (isPred || isLarge) {
        ctx.lineWidth = ow.detail * 0.9;
        ctx.beginPath();
        ctx.moveTo(ex + erX * 1.04, ey - erY * 0.5);
        ctx.lineTo(ex + erX * 1.26, ey - erY * 0.16);
        ctx.stroke();
      }
    }
    const eyeBottomY = Math.max(ey + erY, farEy + farErY) + ow.eye * 0.5;
    const mouthY = Math.min(ry * 0.58, Math.max(my, eyeBottomY + Math.max(2.4, ry * 0.1)));
    const mouthCenterX = Math.min(rx * 0.88, Math.max(mx, ex + erX * 1.25));
    ctx.strokeStyle = OUTLINE;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    if (isFriendly) {
      const halfW = Math.min(5.2, rx * 0.15);
      ctx.lineWidth = ow.eye * 0.98;
      ctx.beginPath();
      ctx.moveTo(mouthCenterX - halfW, mouthY - 0.6);
      ctx.quadraticCurveTo(mouthCenterX + halfW * 0.1, mouthY + 3.2, mouthCenterX + halfW, mouthY - 0.8);
      ctx.stroke();
    } else if (isPred || isLarge) {
      const halfW = Math.min(7.2, rx * 0.19);
      ctx.fillStyle = "#520B24";
      ctx.beginPath();
      ctx.moveTo(mouthCenterX - halfW, mouthY + 1);
      ctx.quadraticCurveTo(mouthCenterX, mouthY - 2.6, mouthCenterX + halfW * 0.92, mouthY + 0.6);
      ctx.quadraticCurveTo(mouthCenterX, mouthY + 4.4, mouthCenterX - halfW, mouthY + 1);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#FFFFFF";
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = ow.fine;
      const toothCount = isPred ? 3 : 2;
      for (let ti = 0; ti < toothCount; ti++) {
        const frac = toothCount === 3 ? (ti - 1) * 0.56 : ti === 0 ? -0.44 : 0.44;
        const fx = mouthCenterX + halfW * frac;
        ctx.beginPath();
        ctx.moveTo(fx - 1.35, mouthY - 0.3);
        ctx.lineTo(fx, mouthY + (isPred ? 3.1 : 2.4));
        ctx.lineTo(fx + 1.35, mouthY - 0.3);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = ow.eye * 0.95;
      ctx.beginPath();
      ctx.moveTo(mouthCenterX - halfW, mouthY + 1);
      ctx.quadraticCurveTo(mouthCenterX, mouthY - 2.6, mouthCenterX + halfW * 0.92, mouthY + 0.6);
      ctx.stroke();
    } else {
      const halfW = Math.min(4.6, rx * 0.135);
      ctx.lineWidth = ow.eye * 0.94;
      ctx.beginPath();
      ctx.moveTo(mouthCenterX - halfW, mouthY + 1.4);
      ctx.quadraticCurveTo(mouthCenterX, mouthY - 1.8, mouthCenterX + halfW, mouthY + 1);
      ctx.stroke();
      ctx.strokeStyle = hexAlpha(OUTLINE, 0.35);
      ctx.lineWidth = ow.fine;
      ctx.beginPath();
      ctx.moveTo(mouthCenterX - halfW * 0.55, mouthY + 2.6);
      ctx.quadraticCurveTo(mouthCenterX, mouthY + 3.4, mouthCenterX + halfW * 0.55, mouthY + 2.4);
      ctx.stroke();
      ctx.fillStyle = "#FFFFFF";
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = ow.fine * 0.9;
      ctx.beginPath();
      ctx.moveTo(mouthCenterX + halfW * 0.14, mouthY + 0.1);
      ctx.lineTo(mouthCenterX + halfW * 0.42, mouthY + 2.3);
      ctx.lineTo(mouthCenterX + halfW * 0.68, mouthY + 0.4);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
  }
  function paintFishThumbnail(canvas, entry, silhouetted) {
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);
    const geom = getFishGeometry(entry);
    const tailReach = Math.max(22, Math.min(34, geom.rx * 0.78));
    const totalW = geom.rx * 2.25 + tailReach + 14;
    const totalH = geom.ry * 2.2 + 44;
    const scale = Math.min(w * 0.84 / totalW, h * 0.8 / totalH);
    const thumbWeights = getFishOutlineWeights(entry, geom, 3.2 / Math.max(0.5, scale));
    ctx.save();
    ctx.translate(w * 0.56, h * 0.53);
    ctx.scale(scale, scale);
    if (!silhouetted && entry.bioluminescent) {
      const aura = ctx.createRadialGradient(
        0,
        0,
        geom.ry * 0.3,
        0,
        0,
        Math.max(geom.rx, geom.ry) * 1.35
      );
      aura.addColorStop(0, hexAlpha(entry.palette.glowCss, 0.34));
      aura.addColorStop(1, hexAlpha(entry.palette.glowCss, 0));
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(0, 0, Math.max(geom.rx, geom.ry) * 1.35, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.save();
    ctx.translate(geom.tailX, geom.tailY);
    drawTailFin(ctx, entry, geom, silhouetted, thumbWeights);
    ctx.restore();
    ctx.save();
    ctx.translate(geom.dorsalX, geom.dorsalY);
    drawDorsalFin(ctx, entry, geom, silhouetted, thumbWeights);
    ctx.restore();
    drawBodyAndFace(ctx, entry, geom, silhouetted, thumbWeights);
    ctx.save();
    ctx.translate(geom.pecX, geom.pecY);
    drawPectoralFin(ctx, entry, geom, silhouetted, thumbWeights);
    ctx.restore();
    ctx.restore();
  }

  // src/fishCatalog.ts
  var TOTAL_PROCEDURAL_VARIANTS = 3168;
  var TOTAL_FISH_SPECIES = ALL_FISH_KINDS.length + TOTAL_PROCEDURAL_VARIANTS;
  var BODY_SHAPES = [
    "reef_oval",
    "tang_disc",
    "butterfly_kite",
    "long_dart",
    "puffer_round",
    "angel_tall",
    "lantern_deep",
    "banner_crest",
    "trigger_wedge",
    "wrasse_sleek",
    "ray_glide",
    "shark_torpedo"
  ];
  var TAIL_STYLES = ["forked", "fan", "crescent", "ribbon", "spade", "whip"];
  var FIN_STYLES = ["wave", "spiky", "sail", "plume", "stubby", "winged"];
  var PATTERN_STYLES = [
    "stripes",
    "spots",
    "chevron",
    "saddle",
    "sunburst",
    "gradient",
    "biolum",
    "mosaic"
  ];
  var PALETTES = [
    {
      name: "Atoll Turquoise",
      bodyHex: 3528392,
      bodyCss: "#35D6C8",
      accentHex: 16769095,
      accentCss: "#FFE047",
      bellyHex: 13172729,
      bellyCss: "#C8FFF9",
      finHex: 2005954,
      finCss: "#1E9BC2",
      glowHex: 8190207,
      glowCss: "#7CF8FF"
    },
    {
      name: "Coral Sunset",
      bodyHex: 16743001,
      bodyCss: "#FF7A59",
      accentHex: 16773258,
      accentCss: "#FFF08A",
      bellyHex: 16766916,
      bellyCss: "#FFD7C4",
      finHex: 15091046,
      finCss: "#E64566",
      glowHex: 16757642,
      glowCss: "#FFB38A"
    },
    {
      name: "Sunburst Gold",
      bodyHex: 16763945,
      bodyCss: "#FFCC29",
      accentHex: 16739125,
      accentCss: "#FF6B35",
      bellyHex: 16774847,
      bellyCss: "#FFF6BF",
      finHex: 16093725,
      finCss: "#F5921D",
      glowHex: 16771189,
      glowCss: "#FFE875"
    },
    {
      name: "Biolume Violet",
      bodyHex: 9264383,
      bodyCss: "#8D5CFF",
      accentHex: 5896447,
      accentCss: "#59F8FF",
      bellyHex: 14470143,
      bellyCss: "#DCCBFF",
      finHex: 5911229,
      finCss: "#5A32BD",
      glowHex: 8189439,
      glowCss: "#7CF5FF"
    },
    {
      name: "Kelp Emerald",
      bodyHex: 3329136,
      bodyCss: "#32CC70",
      accentHex: 12779353,
      accentCss: "#C2FF59",
      bellyHex: 13369308,
      bellyCss: "#CBFFDC",
      finHex: 1543254,
      finCss: "#178C56",
      glowHex: 9240475,
      glowCss: "#8CFF9B"
    },
    {
      name: "Crimson Reef",
      bodyHex: 15219548,
      bodyCss: "#E83B5C",
      accentHex: 16765276,
      accentCss: "#FFD15C",
      bellyHex: 16761550,
      bellyCss: "#FFC2CE",
      finHex: 10886464,
      finCss: "#A61D40",
      glowHex: 16743062,
      glowCss: "#FF7A96"
    },
    {
      name: "Royal Cobalt",
      bodyHex: 2849791,
      bodyCss: "#2B7BFF",
      accentHex: 16770125,
      accentCss: "#FFE44D",
      bellyHex: 12574975,
      bellyCss: "#BFE0FF",
      finHex: 1525160,
      finCss: "#1745A8",
      glowHex: 7586559,
      glowCss: "#73C2FF"
    },
    {
      name: "Starfish Peach",
      bodyHex: 16751482,
      bodyCss: "#FF9B7A",
      accentHex: 5957336,
      accentCss: "#5AE6D8",
      bellyHex: 16770779,
      bellyCss: "#FFE6DB",
      finHex: 15230034,
      finCss: "#E86452",
      glowHex: 16762024,
      glowCss: "#FFC4A8"
    },
    {
      name: "Lagoon Mint",
      bodyHex: 6023349,
      bodyCss: "#5BE8B5",
      accentHex: 16740518,
      accentCss: "#FF70A6",
      bellyHex: 14286832,
      bellyCss: "#D9FFF0",
      finHex: 2532998,
      finCss: "#26A686",
      glowHex: 10092512,
      glowCss: "#99FFE0"
    },
    {
      name: "Anemone Magenta",
      bodyHex: 15224260,
      bodyCss: "#E84DC4",
      accentHex: 16773240,
      accentCss: "#FFF078",
      bellyHex: 16762866,
      bellyCss: "#FFC7F2",
      finHex: 10888074,
      finCss: "#A6238A",
      glowHex: 16749802,
      glowCss: "#FF94EA"
    },
    {
      name: "Amber Dusk",
      bodyHex: 15895332,
      bodyCss: "#F28B24",
      accentHex: 5169663,
      accentCss: "#4EE1FF",
      bellyHex: 16769720,
      bellyCss: "#FFE2B8",
      finHex: 12079634,
      finCss: "#B85212",
      glowHex: 16759910,
      glowCss: "#FFBC66"
    },
    {
      name: "Electric Cyan",
      bodyHex: 2083071,
      bodyCss: "#1FC8FF",
      accentHex: 16777215,
      accentCss: "#FFFFFF",
      bellyHex: 14087935,
      bellyCss: "#D6F6FF",
      finHex: 1143992,
      finCss: "#1174B8",
      glowHex: 9237759,
      glowCss: "#8CF4FF"
    },
    {
      name: "Pearl Ivory",
      bodyHex: 15923199,
      bodyCss: "#F2F7FF",
      accentHex: 16743096,
      accentCss: "#FF7AB8",
      bellyHex: 16777215,
      bellyCss: "#FFFFFF",
      finHex: 8767723,
      finCss: "#85C8EB",
      glowHex: 14285311,
      glowCss: "#D9F9FF"
    },
    {
      name: "Abyssal Indigo",
      bodyHex: 3885240,
      bodyCss: "#3B48B8",
      accentHex: 7077866,
      accentCss: "#6BFFEA",
      bellyHex: 10135295,
      bellyCss: "#9AA6FF",
      finHex: 2238323,
      finCss: "#222773",
      glowHex: 7077866,
      glowCss: "#6BFFEA"
    },
    {
      name: "Mango Tang",
      bodyHex: 16754219,
      bodyCss: "#FFA62B",
      accentHex: 2646745,
      accentCss: "#2862D9",
      bellyHex: 16773304,
      bellyCss: "#FFF0B8",
      finHex: 14247444,
      finCss: "#D96614",
      glowHex: 16767344,
      glowCss: "#FFD970"
    },
    {
      name: "Volcanic Ember",
      bodyHex: 14239782,
      bodyCss: "#D94826",
      accentHex: 16770140,
      accentCss: "#FFE45C",
      bellyHex: 16760739,
      bellyCss: "#FFBFA3",
      finHex: 8724500,
      finCss: "#852014",
      glowHex: 16748877,
      glowCss: "#FF914D"
    },
    {
      name: "Glacier Frost",
      bodyHex: 8319743,
      bodyCss: "#7EF2FF",
      accentHex: 3303126,
      accentCss: "#3266D6",
      bellyHex: 15269375,
      bellyCss: "#E8FDFF",
      finHex: 4241638,
      finCss: "#40B8E6",
      glowHex: 12123135,
      glowCss: "#B8FBFF"
    },
    {
      name: "Orchid Bloom",
      bodyHex: 13134847,
      bodyCss: "#C86BFF",
      accentHex: 16771681,
      accentCss: "#FFEA61",
      bellyHex: 15915519,
      bellyCss: "#F2D9FF",
      finHex: 9057481,
      finCss: "#8A34C9",
      glowHex: 14854399,
      glowCss: "#E2A8FF"
    },
    {
      name: "Seagrass Jade",
      bodyHex: 2209930,
      bodyCss: "#21B88A",
      accentHex: 16764756,
      accentCss: "#FFCF54",
      bellyHex: 12779499,
      bellyCss: "#C2FFEB",
      finHex: 1145445,
      finCss: "#117A65",
      glowHex: 7405524,
      glowCss: "#70FFD4"
    },
    {
      name: "Tangerine Spark",
      bodyHex: 16739886,
      bodyCss: "#FF6E2E",
      accentHex: 4125439,
      accentCss: "#3EF2FF",
      bellyHex: 16768964,
      bellyCss: "#FFDFC4",
      finHex: 13187858,
      finCss: "#C93B12",
      glowHex: 16756083,
      glowCss: "#FFAD73"
    },
    {
      name: "Starry Sapphire",
      bodyHex: 1987784,
      bodyCss: "#1E54C8",
      accentHex: 10222079,
      accentCss: "#9BF9FF",
      bellyHex: 11061503,
      bellyCss: "#A8C8FF",
      finHex: 1060216,
      finCss: "#102D78",
      glowHex: 8046847,
      glowCss: "#7AC8FF"
    },
    {
      name: "Rose Quartz",
      bodyHex: 16743848,
      bodyCss: "#FF7DA8",
      accentHex: 16774568,
      accentCss: "#FFF5A8",
      bellyHex: 16769259,
      bellyCss: "#FFE0EB",
      finHex: 13714036,
      finCss: "#D14274",
      glowHex: 16758992,
      glowCss: "#FFB8D0"
    },
    {
      name: "Citrus Lime",
      bodyHex: 10085934,
      bodyCss: "#99E62E",
      accentHex: 2083071,
      accentCss: "#1FC8FF",
      bellyHex: 15138744,
      bellyCss: "#E6FFB8",
      finHex: 6071826,
      finCss: "#5CA612",
      glowHex: 13434736,
      glowCss: "#CCFF70"
    },
    {
      name: "Midnight Opal",
      bodyHex: 2503275,
      bodyCss: "#26326B",
      accentHex: 16739296,
      accentCss: "#FF6BE0",
      bellyHex: 8294356,
      bellyCss: "#7E8FD4",
      finHex: 1317698,
      finCss: "#141B42",
      glowHex: 16749804,
      glowCss: "#FF94EC"
    }
  ];
  var PREFIXES = [
    "Ari",
    "Baa",
    "Vaavu",
    "Lhaviyani",
    "Addu",
    "Kaafu",
    "Noonu",
    "Raa",
    "Meemu",
    "Faafu",
    "Thaa",
    "Gaafu",
    "Sunlit",
    "Starlight",
    "Coral",
    "Pearl",
    "Lagoon",
    "Atoll",
    "Abyssal",
    "Golden",
    "Velvet",
    "Neon",
    "Thermal",
    "Monsoon",
    "Shaviyani",
    "Haa",
    "Laamu",
    "Alifu",
    "Dhaalu",
    "Gnaviyani",
    "Azure",
    "Prism",
    "Tidal",
    "Drift",
    "Sunken",
    "Radiant",
    "Crystal",
    "Opal",
    "Emerald",
    "Sapphire",
    "Aurora",
    "Twilight",
    "Zephyr",
    "Shimmer",
    "Glacier",
    "Tempest",
    "Celestial",
    "Tropical"
  ];
  var FAMILIES = [
    // --- TIER 0 (SMALL PREY) ---
    { name: "Chromis", shape: "reef_oval", spriteId: "fish_chromis", tier: 0, biomeHint: [1, 2, 7, 8] },
    { name: "Anthias", shape: "reef_oval", spriteId: "fish_chromis", tier: 0, biomeHint: [1, 2, 3, 7] },
    { name: "Damselfish", shape: "tang_disc", spriteId: "powder_tang", tier: 0, biomeHint: [1, 2, 4, 8] },
    { name: "Goby", shape: "wrasse_sleek", spriteId: "fish_wrasse", tier: 0, biomeHint: [1, 2, 5, 7] },
    { name: "Blenny", shape: "wrasse_sleek", spriteId: "fish_wrasse", tier: 0, biomeHint: [1, 2, 4, 5] },
    { name: "Dartfish", shape: "long_dart", spriteId: "fish_dartfish", tier: 0, biomeHint: [1, 3, 7, 8] },
    { name: "Cardinalfish", shape: "reef_oval", spriteId: "fish_chromis", tier: 0, biomeHint: [1, 3, 5, 6] },
    { name: "Fusilier", shape: "long_dart", spriteId: "fish_dartfish", tier: 0, biomeHint: [1, 2, 4, 8] },
    { name: "Glassfish", shape: "lantern_deep", spriteId: "lanternfish", tier: 0, biomeHint: [2, 3, 6, 7] },
    { name: "Sprat", shape: "long_dart", spriteId: "minnow", tier: 0, biomeHint: [1, 2, 7, 8] },
    { name: "Dottyback", shape: "wrasse_sleek", spriteId: "fish_wrasse", tier: 0, biomeHint: [1, 3, 4, 5] },
    { name: "Pipefish", shape: "long_dart", spriteId: "seahorse", tier: 0, biomeHint: [2, 3, 5, 7] },
    { name: "Mandarinfish", shape: "reef_oval", spriteId: "fish_mandarinfish", tier: 0, biomeHint: [1, 2, 3, 7] },
    { name: "Dragonet", shape: "reef_oval", spriteId: "fish_mandarinfish", tier: 0, biomeHint: [1, 2, 5, 8] },
    { name: "Firefish", shape: "long_dart", spriteId: "fish_dartfish", tier: 0, biomeHint: [1, 3, 5, 7] },
    { name: "Jawfish", shape: "wrasse_sleek", spriteId: "fish_chromis", tier: 0, biomeHint: [1, 2, 4, 6] },
    { name: "Pygmy Seahorse", shape: "long_dart", spriteId: "seahorse", tier: 0, biomeHint: [1, 2, 3, 8] },
    { name: "Neon Tetra", shape: "long_dart", spriteId: "minnow", tier: 0, biomeHint: [1, 3, 6, 7] },
    // --- TIER 1 (MEDIUM REEF FISH) ---
    { name: "Tang", shape: "tang_disc", spriteId: "powder_tang", tier: 1, biomeHint: [1, 2, 4, 7, 8] },
    { name: "Surgeonfish", shape: "tang_disc", spriteId: "powder_tang", tier: 1, biomeHint: [1, 2, 4, 5] },
    { name: "Butterflyfish", shape: "butterfly_kite", spriteId: "butterflyfish", tier: 1, biomeHint: [1, 2, 3, 7] },
    { name: "Bannerfish", shape: "banner_crest", spriteId: "fish_bannerfish", tier: 1, biomeHint: [1, 2, 5, 8] },
    { name: "Wrasse", shape: "wrasse_sleek", spriteId: "fish_wrasse", tier: 1, biomeHint: [1, 2, 4, 5] },
    { name: "Parrotfish", shape: "reef_oval", spriteId: "fish_parrotfish", tier: 1, biomeHint: [1, 2, 4, 5] },
    { name: "Snapper", shape: "reef_oval", spriteId: "fish_parrotfish", tier: 1, biomeHint: [1, 2, 4, 5] },
    { name: "Sweetlips", shape: "reef_oval", spriteId: "clownfish", tier: 1, biomeHint: [2, 3, 4, 5] },
    { name: "Squirrelfish", shape: "lantern_deep", spriteId: "lanternfish", tier: 1, biomeHint: [3, 4, 5, 6] },
    { name: "Soldierfish", shape: "reef_oval", spriteId: "fish_parrotfish", tier: 1, biomeHint: [3, 4, 5, 6] },
    { name: "Hawkfish", shape: "wrasse_sleek", spriteId: "fish_wrasse", tier: 1, biomeHint: [1, 2, 4, 5] },
    { name: "Goatfish", shape: "wrasse_sleek", spriteId: "fish_dartfish", tier: 1, biomeHint: [1, 2, 4, 5] },
    { name: "Rabbitfish", shape: "tang_disc", spriteId: "powder_tang", tier: 1, status: "poison", biomeHint: [2, 4, 5] },
    { name: "Boxfish", shape: "puffer_round", spriteId: "fish_boxfish", tier: 1, biomeHint: [1, 3, 4, 7] },
    { name: "Filefish", shape: "trigger_wedge", spriteId: "fish_triggerfish", tier: 1, biomeHint: [2, 3, 4, 5] },
    { name: "Lanternfish", shape: "lantern_deep", spriteId: "lanternfish", tier: 1, biomeHint: [3, 5, 6, 7] },
    { name: "Flashlightfish", shape: "lantern_deep", spriteId: "lanternfish", tier: 1, biomeHint: [3, 5, 6] },
    { name: "Nautilus", shape: "puffer_round", spriteId: "fish_nautilus", tier: 1, biomeHint: [2, 3, 5, 6] },
    { name: "Anemonefish", shape: "reef_oval", spriteId: "clownfish", tier: 1, biomeHint: [1, 2, 7, 8] },
    { name: "Crested Idol", shape: "banner_crest", spriteId: "fish_moorish_idol", tier: 1, biomeHint: [1, 2, 3, 8] },
    { name: "Cowfish", shape: "puffer_round", spriteId: "fish_boxfish", tier: 1, biomeHint: [1, 2, 4, 7] },
    { name: "Scooter Blenny", shape: "reef_oval", spriteId: "fish_mandarinfish", tier: 1, biomeHint: [1, 2, 5, 7] },
    // --- TIER 2 (LARGE FISH & MID-PREDATORS) ---
    { name: "Angelfish", shape: "angel_tall", spriteId: "angelfish", tier: 2, biomeHint: [1, 2, 3, 5] },
    { name: "Batfish", shape: "angel_tall", spriteId: "angelfish", tier: 2, biomeHint: [2, 3, 4, 5] },
    { name: "Triggerfish", shape: "trigger_wedge", spriteId: "fish_triggerfish", tier: 2, biomeHint: [1, 2, 4, 5] },
    { name: "Unicornfish", shape: "banner_crest", spriteId: "fish_bannerfish", tier: 2, biomeHint: [2, 3, 4, 5] },
    { name: "Puffer", shape: "puffer_round", spriteId: "pufferfish", tier: 2, status: "poison", biomeHint: [1, 4, 5] },
    { name: "Porcupinefish", shape: "puffer_round", spriteId: "pufferfish", tier: 2, status: "poison", biomeHint: [2, 4, 5, 6] },
    { name: "Scorpionfish", shape: "trigger_wedge", spriteId: "lionfish", tier: 2, status: "poison", biomeHint: [4, 5, 6] },
    { name: "Moorish Idol", shape: "banner_crest", spriteId: "fish_moorish_idol", tier: 2, biomeHint: [1, 2, 3, 5] },
    { name: "Grouper", shape: "reef_oval", spriteId: "fish_grouper", tier: 2, biomeHint: [2, 4, 5, 6] },
    { name: "Trevally", shape: "long_dart", spriteId: "swordfish", tier: 2, predator: true, biomeHint: [2, 4, 5, 6] },
    { name: "Tuna", shape: "shark_torpedo", spriteId: "barracuda", tier: 2, predator: true, biomeHint: [2, 4, 5, 6] },
    { name: "Manta", shape: "ray_glide", spriteId: "fish_manta", tier: 2, biomeHint: [2, 3, 5, 6] },
    { name: "Stingray", shape: "ray_glide", spriteId: "electric_ray", tier: 2, status: "shock", biomeHint: [2, 3, 5, 6] },
    { name: "Cuttlefish", shape: "puffer_round", spriteId: "octopus", tier: 2, status: "ink", biomeHint: [3, 4, 5, 6] },
    { name: "Barracuda", shape: "long_dart", spriteId: "barracuda", tier: 2, predator: true, biomeHint: [3, 4, 5, 6] },
    { name: "Moray Eel", shape: "wrasse_sleek", spriteId: "fish_moray", tier: 2, predator: true, biomeHint: [2, 4, 5, 6] },
    { name: "Coelacanth", shape: "reef_oval", spriteId: "fish_coelacanth", tier: 2, biomeHint: [3, 5, 6, 8] },
    { name: "Ribbon Eel", shape: "wrasse_sleek", spriteId: "fish_moray", tier: 2, biomeHint: [1, 2, 3, 7] },
    { name: "Spiral Nautilus", shape: "puffer_round", spriteId: "fish_nautilus", tier: 2, biomeHint: [3, 5, 6, 8] },
    { name: "Coral Hind", shape: "reef_oval", spriteId: "fish_grouper", tier: 2, biomeHint: [1, 2, 4, 5] },
    // --- TIER 3 (APEX & OCEAN GIANTS) ---
    { name: "Hammerhead", shape: "shark_torpedo", spriteId: "fish_hammerhead", tier: 3, predator: true, biomeHint: [3, 4, 5, 6] },
    { name: "Reef Shark", shape: "shark_torpedo", spriteId: "shark", tier: 3, predator: true, biomeHint: [3, 4, 5, 6] },
    { name: "Ocean Sunfish", shape: "angel_tall", spriteId: "fish_sunfish", tier: 3, biomeHint: [2, 3, 5, 8] },
    { name: "Blue Marlin", shape: "long_dart", spriteId: "fish_marlin", tier: 3, predator: true, biomeHint: [2, 4, 5, 6] },
    { name: "Whale Shark", shape: "shark_torpedo", spriteId: "fish_whale_shark", tier: 3, biomeHint: [1, 2, 3, 8] },
    { name: "Ancient Coelacanth", shape: "reef_oval", spriteId: "fish_coelacanth", tier: 3, predator: true, biomeHint: [3, 5, 6] }
  ];
  var HABITAT_NOTES = [
    "glides through sunlit Maldivian coral gardens.",
    "weaves gracefully among swaying seagrass meadows.",
    "shimmers along bioluminescent lagoon drop-offs.",
    "patrols sunken galleon hulls in swift formations.",
    "hovers near warm volcanic thermal currents.",
    "sparkles beneath moonlit tropical atoll waves.",
    "darts between sea fans with nimble tail strokes.",
    "gathers in dazzling schools above pearl-rich seabeds.",
    "cruises effortlessly along turquoise outer reef walls.",
    "dances through golden sunbeams in crystal-clear shallows.",
    "explores hidden coral arches and sparkling sea caves.",
    "drifts serenely over pastel staghorn coral terraces.",
    "surges through brisk oceanic channels with vibrant fins.",
    "twinkles like a jewel in deep sapphire twilight waters."
  ];
  function resolveSpriteMeta(spriteId) {
    const extra = EXTRA_FISH_SPRITES[spriteId];
    if (extra) {
      return {
        spriteKey: extra.textureKey,
        iconFile: extra.iconFile,
        animKey: extra.animKey,
        opaqueHeightPx: extra.opaqueHeightPx,
        opaqueWidthPx: extra.opaqueWidthPx
      };
    }
    const base = FISH_SPECIES[spriteId];
    if (base) {
      return {
        spriteKey: base.textureKey,
        iconFile: base.iconFile,
        animKey: base.animKey,
        opaqueHeightPx: base.opaqueHeightPx,
        opaqueWidthPx: base.opaqueWidthPx
      };
    }
    return {
      spriteKey: "fish_chromis",
      iconFile: "assets/sprites/fish_chromis.png",
      opaqueHeightPx: 279,
      opaqueWidthPx: 384
    };
  }
  function hashInt(n) {
    let x = (n ^ 73244475) >>> 0;
    x = Math.imul(x ^ x >>> 16, 73244475) >>> 0;
    x = Math.imul(x ^ x >>> 16, 73244475) >>> 0;
    return (x ^ x >>> 16) >>> 0;
  }
  var CATALOG = [];
  var BY_ID = /* @__PURE__ */ new Map();
  var BY_DEX = /* @__PURE__ */ new Map();
  var BY_BIOME_AND_TIER = /* @__PURE__ */ new Map();
  function buildCatalog() {
    if (CATALOG.length > 0) return;
    for (let i = 0; i < ALL_FISH_KINDS.length; i++) {
      const kind = ALL_FISH_KINDS[i];
      const sp = FISH_SPECIES[kind];
      const entry = {
        dexNumber: i + 1,
        id: kind,
        isBaseRaster: true,
        baseKind: kind,
        label: sp.label,
        bio: sp.bio,
        biomeIds: [1, 2, 3, 4, 5, 6],
        tier: sp.tier,
        predator: sp.predator,
        statusEffect: sp.statusEffect,
        score: sp.score,
        growth: sp.growth,
        targetHeightPx: sp.targetHeightPx,
        speedMin: sp.speedMin,
        speedMax: sp.speedMax,
        chaseSpeed: sp.chaseSpeed,
        detectRadius: sp.detectRadius,
        loseInterestRadius: sp.loseInterestRadius,
        spriteKey: sp.textureKey,
        iconFile: sp.iconFile,
        animKey: sp.animKey,
        opaqueHeightPx: sp.opaqueHeightPx,
        opaqueWidthPx: sp.opaqueWidthPx,
        bodyShape: BODY_SHAPES[i % BODY_SHAPES.length],
        tailStyle: TAIL_STYLES[i % TAIL_STYLES.length],
        finStyle: FIN_STYLES[i % FIN_STYLES.length],
        pattern: PATTERN_STYLES[i % PATTERN_STYLES.length],
        palette: PALETTES[i % PALETTES.length],
        bioluminescent: kind === "lanternfish" || kind === "electric_ray"
      };
      CATALOG.push(entry);
      BY_ID.set(entry.id, entry);
      BY_DEX.set(entry.dexNumber, entry);
    }
    let dex = ALL_FISH_KINDS.length + 1;
    for (let pIdx = 0; pIdx < PREFIXES.length; pIdx++) {
      for (let fIdx = 0; fIdx < FAMILIES.length; fIdx++) {
        const h = hashInt(dex * 7919 + pIdx * 131 + fIdx * 37);
        const fam = FAMILIES[fIdx];
        const prefix = PREFIXES[pIdx];
        const palette = PALETTES[h % PALETTES.length];
        const tailStyle = TAIL_STYLES[(h >>> 4) % TAIL_STYLES.length];
        const finStyle = FIN_STYLES[(h >>> 8) % FIN_STYLES.length];
        const pattern = PATTERN_STYLES[(h >>> 12) % PATTERN_STYLES.length];
        const bioluminescent = pattern === "biolum" || prefix === "Neon" || prefix === "Abyssal" || prefix === "Starlight" || (h & 7) === 0;
        const tier = fam.tier;
        const predator = Boolean(fam.predator);
        const statusEffect = fam.status ?? "none";
        const baseTargetH = tier === 0 ? 32 : tier === 1 ? 68 : tier === 2 ? 104 : 150;
        const heightJitter = (h >>> 16) % 5 - 2;
        const targetHeightPx = baseTargetH + heightJitter;
        const speedBase = predator ? 168 : tier === 0 ? 112 : tier === 1 ? 124 : 108;
        const speedMin = speedBase + (h >>> 20) % 24;
        const speedMax = speedMin + 55 + (h >>> 24) % 25;
        const score = (tier === 0 ? 20 : tier === 1 ? 40 : tier === 2 ? 78 : 175) + (h >>> 18) % 16;
        const growth = tier === 0 ? 5 : tier === 1 ? 9 : tier === 2 ? 14 : 26;
        const habitatNote = HABITAT_NOTES[(h >>> 10) % HABITAT_NOTES.length];
        const id = `v_${String(dex).padStart(4, "0")}`;
        const label = `${prefix} ${fam.name}`;
        const bio = `A ${palette.name.toLowerCase()} ${fam.name.toLowerCase()} with ${pattern} markings that ${habitatNote}`;
        const spriteMeta = resolveSpriteMeta(fam.spriteId);
        const entry = {
          dexNumber: dex,
          id,
          isBaseRaster: false,
          label,
          bio,
          biomeIds: fam.biomeHint,
          tier,
          predator,
          statusEffect,
          score,
          growth,
          targetHeightPx,
          speedMin,
          speedMax,
          chaseSpeed: predator ? speedMax + 60 : 0,
          detectRadius: predator ? tier >= 3 ? 230 : 200 : 0,
          loseInterestRadius: predator ? tier >= 3 ? 310 : 270 : 0,
          spriteKey: spriteMeta.spriteKey,
          iconFile: spriteMeta.iconFile,
          animKey: spriteMeta.animKey,
          opaqueHeightPx: spriteMeta.opaqueHeightPx,
          opaqueWidthPx: spriteMeta.opaqueWidthPx,
          bodyShape: fam.shape,
          tailStyle,
          finStyle,
          pattern,
          palette,
          bioluminescent
        };
        CATALOG.push(entry);
        BY_ID.set(entry.id, entry);
        BY_DEX.set(entry.dexNumber, entry);
        for (const bId of entry.biomeIds) {
          const key = `${bId}:${entry.tier}:${entry.predator ? "P" : "N"}`;
          let list = BY_BIOME_AND_TIER.get(key);
          if (!list) {
            list = [];
            BY_BIOME_AND_TIER.set(key, list);
          }
          list.push(entry);
        }
        dex += 1;
      }
    }
  }
  buildCatalog();
  function getAllFishCatalog() {
    return CATALOG;
  }
  function isRareProceduralEntry(entry) {
    return entry.bioluminescent || entry.statusEffect !== "none" || entry.bodyShape === "lantern_deep" || entry.bodyShape === "ray_glide" || entry.bodyShape === "puffer_round";
  }
  function pickProceduralFishForBiome(levelId, targetTier, allowPredator) {
    const biomeBucket = (Math.max(1, levelId) - 1) % 8 + 1;
    const predKey = allowPredator ? "P" : "N";
    let pool = BY_BIOME_AND_TIER.get(`${biomeBucket}:${targetTier}:${predKey}`);
    if (!pool || pool.length === 0) {
      pool = BY_BIOME_AND_TIER.get(`${biomeBucket}:${targetTier}:N`);
    }
    if (!pool || pool.length === 0) {
      const fallback = CATALOG.filter(
        (c) => !c.isBaseRaster && c.tier === targetTier && (allowPredator || !c.predator)
      );
      return fallback[Math.floor(Math.random() * fallback.length)] ?? CATALOG[14];
    }
    const commonPool = pool.filter((e) => !isRareProceduralEntry(e));
    const rarePool = pool.filter((e) => isRareProceduralEntry(e));
    if (commonPool.length > 0 && rarePool.length > 0) {
      const chosenPool = Math.random() < 0.18 ? rarePool : commonPool;
      return chosenPool[Math.floor(Math.random() * chosenPool.length)];
    }
    return pool[Math.floor(Math.random() * pool.length)];
  }
  function drawCatalogFishThumbnail(canvas, entry, silhouetted) {
    paintFishThumbnail(canvas, entry, silhouetted);
  }

  // src/fishRig.ts
  var import_phaser4 = __toESM(require_phaser());

  // src/wasmEngine.ts
  var WASM_MAX_NPCS = 64;
  var WASM_NPC_F32_STRIDE = 28;
  var WASM_NPC_U32_STRIDE = 4;
  var WASM_MAX_WHIRLPOOLS = 32;
  var WASM_WHIRLPOOL_F32_STRIDE = 4;
  var WASM_MAX_PARTICLES = 96;
  var WASM_PARTICLE_F32_STRIDE = 8;
  var WASM_MAX_FLORA = 64;
  var WASM_FLORA_F32_STRIDE = 8;
  var WASM_FLORA_U32_STRIDE = 8;
  var WASM_MAX_PEARLS = 48;
  var WASM_PEARL_F32_STRIDE = 8;
  var WASM_PEARL_U32_STRIDE = 4;
  var WASM_MAX_CLAMS = 8;
  var WASM_CLAM_F32_STRIDE = 8;
  var WASM_CLAM_U32_STRIDE = 4;
  var WASM_MAX_CHESTS = 4;
  var WASM_CHEST_F32_STRIDE = 8;
  var WASM_CHEST_U32_STRIDE = 4;
  var OP_FILL_STYLE = 1;
  var OP_LINE_STYLE = 2;
  var OP_FILL_ELLIPSE = 3;
  var OP_STROKE_ELLIPSE = 4;
  var OP_FILL_CIRCLE = 5;
  var OP_LINE_BETWEEN = 6;
  var OP_FILL_POLY = 7;
  var OP_STROKE_POLY = 8;
  var wasmExports = null;
  var initPromise = null;
  var cachedBuffer = null;
  var cachedViews = null;
  var syncedFloraRef = null;
  var singleKinResult = {
    angleDeg: 0,
    scaleMultX: 1,
    scaleMultY: 1,
    tailAngleDeg: 0,
    tailSquashX: 1,
    dorsalAngleDeg: 0,
    pectoralAngleDeg: 0,
    jawOpen: 0
  };
  function refreshViews() {
    if (!wasmExports) return null;
    const buf = wasmExports.memory.buffer;
    if (cachedViews && cachedBuffer === buf) {
      return cachedViews;
    }
    cachedBuffer = buf;
    cachedViews = {
      exports: wasmExports,
      npcF32: new Float32Array(buf, wasmExports.get_npc_f32_ptr(), WASM_MAX_NPCS * WASM_NPC_F32_STRIDE),
      npcU32: new Uint32Array(buf, wasmExports.get_npc_u32_ptr(), WASM_MAX_NPCS * WASM_NPC_U32_STRIDE),
      whirlpoolF32: new Float32Array(
        buf,
        wasmExports.get_whirlpool_f32_ptr(),
        WASM_MAX_WHIRLPOOLS * WASM_WHIRLPOOL_F32_STRIDE
      ),
      particleF32: new Float32Array(
        buf,
        wasmExports.get_particle_f32_ptr(),
        WASM_MAX_PARTICLES * WASM_PARTICLE_F32_STRIDE
      ),
      playerKinF32: new Float32Array(buf, wasmExports.get_player_kin_f32_ptr(), 16),
      floraF32: new Float32Array(buf, wasmExports.get_flora_f32_ptr(), WASM_MAX_FLORA * WASM_FLORA_F32_STRIDE),
      floraU32: new Uint32Array(buf, wasmExports.get_flora_u32_ptr(), WASM_MAX_FLORA * WASM_FLORA_U32_STRIDE),
      cmdU32: new Uint32Array(buf, wasmExports.get_cmd_u32_ptr(), 32768),
      cmdF32: new Float32Array(buf, wasmExports.get_cmd_f32_ptr(), 65536),
      rasterU8: new Uint8ClampedArray(buf, wasmExports.get_raster_ptr(), 256 * 256 * 4),
      playerStateF32: new Float32Array(buf, wasmExports.get_player_state_f32_ptr(), 32),
      playerOutKinF32: new Float32Array(buf, wasmExports.get_player_out_kin_f32_ptr(), 8),
      pearlsF32: new Float32Array(buf, wasmExports.get_pearls_f32_ptr(), WASM_MAX_PEARLS * WASM_PEARL_F32_STRIDE),
      pearlsU32: new Uint32Array(buf, wasmExports.get_pearls_u32_ptr(), WASM_MAX_PEARLS * WASM_PEARL_U32_STRIDE),
      clamsF32: new Float32Array(buf, wasmExports.get_clams_f32_ptr(), WASM_MAX_CLAMS * WASM_CLAM_F32_STRIDE),
      clamsU32: new Uint32Array(buf, wasmExports.get_clams_u32_ptr(), WASM_MAX_CLAMS * WASM_CLAM_U32_STRIDE),
      chestsF32: new Float32Array(buf, wasmExports.get_chests_f32_ptr(), WASM_MAX_CHESTS * WASM_CHEST_F32_STRIDE),
      chestsU32: new Uint32Array(buf, wasmExports.get_chests_u32_ptr(), WASM_MAX_CHESTS * WASM_CHEST_U32_STRIDE),
      bossStateF32: new Float32Array(buf, wasmExports.get_boss_state_f32_ptr(), 16)
    };
    return cachedViews;
  }
  function initWasmEngine() {
    if (wasmExports) return Promise.resolve(true);
    if (initPromise) return initPromise;
    initPromise = (async () => {
      if (typeof WebAssembly === "undefined" || typeof fetch !== "function") {
        return false;
      }
      try {
        const resp = await fetch("assets/wasm/chomp_engine.wasm");
        if (!resp.ok) return false;
        let inst;
        if (typeof WebAssembly.instantiateStreaming === "function") {
          try {
            inst = await WebAssembly.instantiateStreaming(resp.clone(), {});
          } catch {
            const buf = await resp.arrayBuffer();
            inst = await WebAssembly.instantiate(buf, {});
          }
        } else {
          const buf = await resp.arrayBuffer();
          inst = await WebAssembly.instantiate(buf, {});
        }
        wasmExports = inst.instance.exports;
        refreshViews();
        return true;
      } catch {
        return false;
      }
    })();
    return initPromise;
  }
  function getWasmViews() {
    return refreshViews();
  }
  var BAKED_FX_SPECS = [
    { key: "fx_wasm_sun_ray", kind: 0 },
    { key: "fx_wasm_caustic_pool", kind: 1 },
    { key: "fx_wasm_glow_soft", kind: 2 },
    { key: "fx_wasm_shield_bubble", kind: 3 },
    { key: "fx_wasm_white_pearl", kind: 4 },
    { key: "fx_wasm_gold_pearl", kind: 5 },
    { key: "fx_wasm_warn_badge", kind: 6 },
    { key: "fx_wasm_ink_blotch", kind: 7 },
    { key: "fx_wasm_chest_ray", kind: 8 },
    { key: "fx_wasm_snap_ring", kind: 9 },
    { key: "fx_wasm_thermal_plume", kind: 10 }
  ];
  function createFallbackFxTexture(scene, key, kind) {
    if (scene.textures.exists(key)) return;
    const dims = {
      0: [96, 512],
      1: [128, 48],
      2: [128, 128],
      3: [160, 160],
      4: [64, 64],
      5: [72, 72],
      6: [48, 48],
      7: [160, 160],
      8: [64, 96],
      9: [128, 128],
      10: [128, 256]
    };
    const [w, h] = dims[kind] ?? [64, 64];
    const tex = scene.textures.createCanvas(key, w, h);
    if (!tex) return;
    const ctx = tex.context;
    ctx.clearRect(0, 0, w, h);
    if (kind === 6) {
      ctx.beginPath();
      ctx.arc(24, 24, 17.5, 0, Math.PI * 2);
      ctx.fillStyle = "#101C3A";
      ctx.fill();
      ctx.beginPath();
      ctx.arc(24, 24, 14.5, 0, Math.PI * 2);
      ctx.fillStyle = "#FFE047";
      ctx.fill();
      ctx.fillStyle = "#101C3A";
      ctx.fillRect(21.4, 15.5, 5.2, 10.2);
      ctx.beginPath();
      ctx.arc(24, 29.8, 2.8, 0, Math.PI * 2);
      ctx.fill();
    } else if (kind === 4 || kind === 5) {
      const cx = w * 0.5;
      const cy = h * 0.5;
      const r = kind === 5 ? 17.5 : 15;
      const halo = ctx.createRadialGradient(cx, cy, r * 0.4, cx, cy, cx - 2);
      halo.addColorStop(0, kind === 5 ? "rgba(255,230,112,0.55)" : "rgba(255,255,255,0.45)");
      halo.addColorStop(1, "rgba(126,248,255,0)");
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(cx, cy, cx - 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fillStyle = kind === 5 ? "#FFFDF2" : "#FFFFFF";
      ctx.fill();
      ctx.lineWidth = 3.2;
      ctx.strokeStyle = "#101C3A";
      ctx.stroke();
    } else if (kind === 3) {
      ctx.beginPath();
      ctx.arc(80, 80, 70, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(108, 245, 232, 0.24)";
      ctx.fill();
      ctx.lineWidth = 5.2;
      ctx.strokeStyle = "rgba(168, 255, 246, 0.94)";
      ctx.stroke();
    } else if (kind === 9) {
      ctx.beginPath();
      ctx.arc(64, 64, 56, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(255, 255, 255, 0.18)";
      ctx.fill();
      ctx.lineWidth = 6;
      ctx.strokeStyle = "rgba(255, 255, 255, 0.95)";
      ctx.stroke();
    } else if (kind === 7) {
      ctx.fillStyle = "rgba(22, 11, 46, 0.9)";
      ctx.beginPath();
      ctx.arc(80, 80, 52, 0, Math.PI * 2);
      ctx.fill();
    } else {
      const cx = w * 0.5;
      const cy = h * 0.5;
      const rad = Math.min(cx, cy) - 2;
      const grad = ctx.createRadialGradient(cx, cy, 2, cx, cy, rad);
      grad.addColorStop(0, "rgba(255,255,255,0.65)");
      grad.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
    }
    tex.refresh();
  }
  function wasmEnsureFxTextures(scene) {
    const views = refreshViews();
    if (views) {
      for (const spec of BAKED_FX_SPECS) {
        if (scene.textures.exists(spec.key)) continue;
        const packed = views.exports.bake_fx_rgba(spec.kind);
        const w = packed & 65535;
        const h = packed >>> 16 & 65535;
        if (w === 0 || h === 0) continue;
        const tex = scene.textures.createCanvas(spec.key, w, h);
        if (!tex) continue;
        const ctx = tex.context;
        const imgData = ctx.createImageData(w, h);
        const len = w * h * 4;
        imgData.data.set(views.rasterU8.subarray(0, len));
        ctx.putImageData(imgData, 0, 0);
        tex.refresh();
      }
    }
    for (const spec of BAKED_FX_SPECS) {
      if (!scene.textures.exists(spec.key)) {
        createFallbackFxTexture(scene, spec.key, spec.kind);
      }
    }
  }
  function wasmStepSwimKinematics(state, vx, vy, facingRight, dt, baseFreq, maxSpeed, dashing, chomping) {
    const views = refreshViews();
    if (!views) return null;
    const k = views.playerKinF32;
    k[0] = state.swimPhase;
    k[1] = state.smoothAngle;
    k[2] = state.prevVx;
    k[3] = state.flipSquash;
    k[4] = state.chompAnim;
    k[5] = vx;
    k[6] = vy;
    k[7] = facingRight ? 1 : 0;
    k[8] = dt;
    k[9] = baseFreq;
    k[10] = maxSpeed;
    k[11] = (dashing ? 1 : 0) | (chomping ? 2 : 0);
    views.exports.step_single_kinematics();
    state.swimPhase = k[0];
    state.smoothAngle = k[1];
    state.prevVx = k[2];
    state.flipSquash = k[3];
    state.chompAnim = k[4];
    singleKinResult.angleDeg = k[5];
    singleKinResult.scaleMultX = k[6];
    singleKinResult.scaleMultY = k[7];
    singleKinResult.tailAngleDeg = k[8];
    singleKinResult.tailSquashX = k[9];
    singleKinResult.dorsalAngleDeg = k[10];
    singleKinResult.pectoralAngleDeg = k[11];
    singleKinResult.jawOpen = k[12];
    return singleKinResult;
  }
  function dayPhaseToU32(phase) {
    if (phase === "sunset") return 1;
    if (phase === "night") return 2;
    return 0;
  }
  function floraKindToU32(kind) {
    switch (kind) {
      case "staghorn_coral":
        return 0;
      case "brain_coral":
        return 1;
      case "sea_anemone":
        return 2;
      case "sea_fan":
        return 3;
      default:
        return 4;
    }
  }
  function wasmSyncFlora(items) {
    const views = refreshViews();
    if (!views) return false;
    const count = Math.min(items.length, WASM_MAX_FLORA);
    const f32 = views.floraF32;
    const u32 = views.floraU32;
    for (let i = 0; i < count; i++) {
      const it = items[i];
      const fb = i * WASM_FLORA_F32_STRIDE;
      const ub = i * WASM_FLORA_U32_STRIDE;
      f32[fb] = it.x;
      f32[fb + 1] = it.baseY;
      f32[fb + 2] = it.height;
      f32[fb + 3] = it.width;
      f32[fb + 4] = it.phase;
      f32[fb + 5] = it.swaySpeed;
      f32[fb + 6] = it.swayAmp;
      f32[fb + 7] = 0;
      u32[ub] = floraKindToU32(it.kind);
      u32[ub + 1] = it.baseColor >>> 0;
      u32[ub + 2] = it.shadeColor >>> 0;
      u32[ub + 3] = it.highlightColor >>> 0;
      u32[ub + 4] = it.glowColor >>> 0;
      u32[ub + 5] = it.biolum ? 1 : 0;
      u32[ub + 6] = it.seed >>> 0;
      u32[ub + 7] = 0;
    }
    views.exports.set_flora_count(count);
    syncedFloraRef = items;
    return true;
  }
  function executeGraphicsCmds(g, views, cmdU32Len) {
    const cu = views.cmdU32;
    const cf = views.cmdF32;
    let ui = 0;
    let fi = 0;
    while (ui < cmdU32Len) {
      const op = cu[ui++];
      switch (op) {
        case OP_FILL_STYLE: {
          const color = cu[ui++];
          const alpha = cf[fi++];
          g.fillStyle(color, alpha);
          break;
        }
        case OP_LINE_STYLE: {
          const color = cu[ui++];
          const width = cf[fi++];
          const alpha = cf[fi++];
          g.lineStyle(width, color, alpha);
          break;
        }
        case OP_FILL_ELLIPSE: {
          const cx = cf[fi++];
          const cy = cf[fi++];
          const w = cf[fi++];
          const h = cf[fi++];
          g.fillEllipse(cx, cy, w, h);
          break;
        }
        case OP_STROKE_ELLIPSE: {
          const cx = cf[fi++];
          const cy = cf[fi++];
          const w = cf[fi++];
          const h = cf[fi++];
          g.strokeEllipse(cx, cy, w, h);
          break;
        }
        case OP_FILL_CIRCLE: {
          const cx = cf[fi++];
          const cy = cf[fi++];
          const r = cf[fi++];
          g.fillCircle(cx, cy, r);
          break;
        }
        case OP_LINE_BETWEEN: {
          const x0 = cf[fi++];
          const y0 = cf[fi++];
          const x1 = cf[fi++];
          const y1 = cf[fi++];
          g.lineBetween(x0, y0, x1, y1);
          break;
        }
        case OP_FILL_POLY: {
          const count = cu[ui++];
          if (count > 0) {
            g.beginPath();
            g.moveTo(cf[fi++], cf[fi++]);
            for (let k = 1; k < count; k++) {
              g.lineTo(cf[fi++], cf[fi++]);
            }
            g.closePath();
            g.fillPath();
          }
          break;
        }
        case OP_STROKE_POLY: {
          const count = cu[ui++];
          if (count > 0) {
            g.beginPath();
            g.moveTo(cf[fi++], cf[fi++]);
            for (let k = 1; k < count; k++) {
              g.lineTo(cf[fi++], cf[fi++]);
            }
            g.strokePath();
          }
          break;
        }
        default:
          return;
      }
    }
  }
  function wasmRenderSunRays(g, camScrollX, viewW, viewH, t, dayPhase, beamMult, nightFactor, biomeBeamColor, lowDetail) {
    const views = refreshViews();
    if (!views) return false;
    g.clear();
    const len = views.exports.build_sun_rays_cmds(
      camScrollX,
      viewW,
      viewH,
      t,
      dayPhaseToU32(dayPhase),
      beamMult,
      nightFactor,
      biomeBeamColor >>> 0,
      lowDetail ? 1 : 0
    );
    executeGraphicsCmds(g, views, len);
    return true;
  }
  function wasmRenderSeabedCausticsAndFlora(causticsGfx, floraGfx, items, worldWidth, worldHeight, minX, maxX, t, dayPhase, beamMult, nightFactor, lowDetail) {
    const views = refreshViews();
    if (!views) return false;
    if (syncedFloraRef !== items) {
      wasmSyncFlora(items);
    }
    const phaseU32 = dayPhaseToU32(dayPhase);
    const lowU32 = lowDetail ? 1 : 0;
    causticsGfx.clear();
    const cLen = views.exports.build_seabed_caustics_cmds(
      worldWidth,
      worldHeight,
      minX,
      maxX,
      t,
      phaseU32,
      beamMult,
      nightFactor,
      lowU32
    );
    executeGraphicsCmds(causticsGfx, views, cLen);
    floraGfx.clear();
    const fLen = views.exports.build_seabed_flora_cmds(
      minX,
      maxX,
      t,
      phaseU32,
      beamMult,
      nightFactor,
      lowU32
    );
    executeGraphicsCmds(floraGfx, views, fLen);
    return true;
  }
  function wasmStepPlankton(particles, activeCount, dt, t, nightFactor, waterSurfaceY, worldWidth, worldHeight) {
    const views = refreshViews();
    if (!views) return false;
    const f32 = views.particleF32;
    const count = Math.min(activeCount, particles.length);
    for (let offset = 0; offset < count; offset += WASM_MAX_PARTICLES) {
      const batch = Math.min(WASM_MAX_PARTICLES, count - offset);
      for (let i = 0; i < batch; i++) {
        const p = particles[offset + i];
        const b = i * WASM_PARTICLE_F32_STRIDE;
        f32[b] = p.dot.x;
        f32[b + 1] = p.dot.y;
        f32[b + 2] = p.vx;
        f32[b + 3] = p.vy;
        f32[b + 4] = p.phase;
      }
      views.exports.step_particles(
        batch,
        0,
        dt,
        t,
        nightFactor,
        waterSurfaceY,
        worldWidth,
        worldHeight
      );
      for (let i = 0; i < batch; i++) {
        const p = particles[offset + i];
        const b = i * WASM_PARTICLE_F32_STRIDE;
        if (!p.dot.visible) p.dot.setVisible(true);
        p.dot.x = f32[b];
        p.dot.y = f32[b + 1];
        p.dot.setAlpha(f32[b + 6]);
        p.dot.setScale(f32[b + 7]);
      }
    }
    return true;
  }
  function wasmStepBubbles(bubbles, activeCount, dt, t, waterSurfaceY, worldWidth, worldHeight) {
    const views = refreshViews();
    if (!views) return false;
    const f32 = views.particleF32;
    const count = Math.min(activeCount, bubbles.length);
    for (let offset = 0; offset < count; offset += WASM_MAX_PARTICLES) {
      const batch = Math.min(WASM_MAX_PARTICLES, count - offset);
      for (let i = 0; i < batch; i++) {
        const bItem = bubbles[offset + i];
        const b = i * WASM_PARTICLE_F32_STRIDE;
        f32[b] = bItem.img.x;
        f32[b + 1] = bItem.img.y;
        f32[b + 3] = bItem.vy;
        f32[b + 4] = bItem.phase;
        f32[b + 5] = bItem.sway;
      }
      views.exports.step_particles(batch, 1, dt, t, 0, waterSurfaceY, worldWidth, worldHeight);
      for (let i = 0; i < batch; i++) {
        const bItem = bubbles[offset + i];
        const b = i * WASM_PARTICLE_F32_STRIDE;
        bItem.img.x = f32[b];
        bItem.img.y = f32[b + 1];
      }
    }
    return true;
  }

  // src/fishRig.ts
  function createSwimKinematics(initialPhase = Math.random() * Math.PI * 2) {
    return {
      swimPhase: initialPhase,
      smoothAngle: 0,
      prevVx: 0,
      flipSquash: 0,
      chompAnim: 0
    };
  }
  function stepSwimKinematics(state, vx, vy, facingRight, dt, options = {}) {
    const baseFreq = options.baseFreq ?? 6.2;
    const maxSpeed = options.maxSpeed ?? 260;
    const wasmOut = wasmStepSwimKinematics(
      state,
      vx,
      vy,
      facingRight,
      dt,
      baseFreq,
      maxSpeed,
      Boolean(options.dashing),
      Boolean(options.chomping)
    );
    if (wasmOut) {
      const speedRatio2 = import_phaser4.default.Math.Clamp(Math.hypot(vx, vy) / Math.max(1, maxSpeed), 0, 1.8);
      return { ...wasmOut, swimPhase: state.swimPhase, speedRatio: speedRatio2 };
    }
    const speed = Math.hypot(vx, vy);
    const speedRatio = import_phaser4.default.Math.Clamp(speed / Math.max(1, maxSpeed), 0, 1.8);
    const freq = baseFreq + speedRatio * (options.dashing ? 11.5 : 7.5);
    state.swimPhase += freq * dt;
    const accelX = (vx - state.prevVx) / Math.max(8e-3, dt);
    state.prevVx = vx;
    if (state.flipSquash > 0) {
      state.flipSquash = Math.max(0, state.flipSquash - dt * 5.2);
    }
    if (options.chomping) {
      state.chompAnim = Math.min(1, state.chompAnim + dt * 10);
    } else if (state.chompAnim > 0) {
      state.chompAnim = Math.max(0, state.chompAnim - dt * 7);
    }
    const dirSign = facingRight ? 1 : -1;
    const climbPitch = import_phaser4.default.Math.Clamp(
      Math.atan2(vy, Math.max(95, Math.abs(vx))) * import_phaser4.default.Math.RAD_TO_DEG * 0.72,
      -28,
      28
    );
    const turnBank = import_phaser4.default.Math.Clamp(accelX / 1600 * 6, -8, 8);
    const undulateAmp = 2.6 + speedRatio * 3.8;
    const bodyWave = Math.sin(state.swimPhase) * undulateAmp;
    const targetAngle = (climbPitch + turnBank) * dirSign + bodyWave;
    const damp = 1 - Math.exp(-10.5 * dt);
    state.smoothAngle = import_phaser4.default.Math.Linear(state.smoothAngle, targetAngle, damp);
    const tailSwingAmp = 16 + speedRatio * 18 + (options.dashing ? 10 : 0);
    const tailAngleDeg = Math.sin(state.swimPhase - 0.55) * tailSwingAmp;
    const tailSquashX = 1 - Math.abs(Math.sin(state.swimPhase - 0.55)) * (0.14 + speedRatio * 0.08);
    const dorsalAngleDeg = Math.sin(state.swimPhase - 0.25) * (6 + speedRatio * 6);
    const pectoralAngleDeg = Math.sin(state.swimPhase * 1.15 + 0.9) * (15 + speedRatio * 10);
    const surge = Math.cos(state.swimPhase * 2) * (0.018 + speedRatio * 0.016);
    const speedStretch = Math.min(0.14, speedRatio * 0.065) + (options.dashing ? 0.1 : 0);
    const flipDip = Math.sin(state.flipSquash * Math.PI) * 0.28;
    const scaleMultX = (1 + speedStretch + surge) * (1 - flipDip);
    const scaleMultY = (1 - speedStretch * 0.55 - surge * 0.45) * (1 + flipDip * 0.35);
    return {
      angleDeg: state.smoothAngle,
      scaleMultX,
      scaleMultY,
      tailAngleDeg,
      tailSquashX,
      dorsalAngleDeg,
      pectoralAngleDeg,
      jawOpen: state.chompAnim,
      swimPhase: state.swimPhase,
      speedRatio
    };
  }
  var ATLAS_COLS = 4;
  var ATLAS_ROWS = 8;
  var MAX_SLOTS = ATLAS_COLS * ATLAS_ROWS;
  var activeSupersample = 2;
  function configureFishRigAtlas(lowMem) {
    const nextSample = lowMem ? 1 : 2;
    if (nextSample === activeSupersample) return;
    if (speciesToSlot.size === 0) {
      activeSupersample = nextSample;
    }
  }
  var atlasSlots = new Array(MAX_SLOTS).fill(null);
  var speciesToSlot = /* @__PURE__ */ new Map();
  var RiggedSpriteFish = class {
    mesh;
    clipKey;
    clipScale;
    constructor(scene, x, y, key, depth, scale, dir) {
      this.clipKey = "swim-" + key;
      this.clipScale = swimClips_default[key]?.scale ?? 1;
      this.mesh = scene.add.image(x, y, key).setDepth(depth);
      this.applyAnimation(dir, scale, 0, 0, true);
    }
    applyAnimation(dir, scale, angle, phase, visible) {
      if (!visible) return;
      if (this.mesh.texture.key !== this.clipKey && this.mesh.scene.textures.exists(this.clipKey)) {
        this.mesh.setTexture(this.clipKey, 0);
      }
      if (this.mesh.texture.key === this.clipKey) {
        const frame = Math.floor(phase * 12 / (2 * Math.PI)) % 12;
        this.mesh.setFrame((frame + 12) % 12);
        scale *= this.clipScale;
      }
      this.mesh.setFlipX(dir < 0).setAngle(angle * 0.85).setScale(scale);
    }
    destroy() {
      this.mesh.destroy();
    }
  };

  // src/mermaidPainter.ts
  var import_phaser5 = __toESM(require_phaser());
  var BODY_WIDTH = 296;
  var HAND_X = 0.454 * BODY_WIDTH;
  var HAND_Y = 0.02 * BODY_WIDTH;
  var MermaidVisual = class {
    container;
    scene;
    outerAura;
    innerAura;
    sprite;
    heldPearlGlow;
    heldPearlSpark;
    baseSpriteScale;
    tossAnim = 0;
    trailTimer = 0;
    constructor(scene, x, y, depth = 119, scale = 1) {
      this.scene = scene;
      this.container = scene.add.container(x, y).setDepth(depth).setScale(scale);
      this.baseSpriteScale = BODY_WIDTH / 504;
      this.outerAura = scene.add.circle(0, 0, 118, 7077866, 0.16);
      this.innerAura = scene.add.circle(16, -6, 74, 16770688, 0.18);
      const texKey = "mermaid_majestic";
      this.sprite = scene.add.image(0, 0, texKey).setOrigin(0.5).setScale(this.baseSpriteScale);
      const handLocalX = HAND_X;
      const handLocalY = HAND_Y;
      this.heldPearlGlow = scene.add.circle(handLocalX, handLocalY, 20, 16754930, 0.42);
      this.heldPearlSpark = scene.add.image(handLocalX, handLocalY, "fx_spark").setScale(0.32).setTint(16774312).setAlpha(0.85);
      this.container.add([
        this.outerAura,
        this.innerAura,
        this.sprite,
        this.heldPearlGlow,
        this.heldPearlSpark
      ]);
    }
    /** Trigger a graceful pearl-tossing shimmer & pop gesture */
    triggerTossGesture() {
      this.tossAnim = 1;
    }
    /** World position of her outstretched pearl-tossing hand */
    getHandWorldPos() {
      const sc = this.container.scaleX;
      const bodyRad = import_phaser5.default.Math.DegToRad(this.container.angle);
      const localHandX = HAND_X;
      const localHandY = HAND_Y;
      const rx = (localHandX * Math.cos(bodyRad) - localHandY * Math.sin(bodyRad)) * sc;
      const ry = (localHandX * Math.sin(bodyRad) + localHandY * Math.cos(bodyRad)) * sc;
      return { x: this.container.x + rx, y: this.container.y + ry };
    }
    update(dt, t, vy) {
      if (this.sprite.texture.key !== "swim-mermaid_majestic" && this.scene.textures.exists("swim-mermaid_majestic")) {
        this.sprite.setTexture("swim-mermaid_majestic", 0).setScale(BODY_WIDTH / 368);
      }
      if (this.sprite.texture.key === "swim-mermaid_majestic") {
        this.sprite.setFrame(Math.floor(t * 11) % 12);
      }
      if (this.tossAnim > 0) {
        this.tossAnim = Math.max(0, this.tossAnim - dt * 3.4);
      }
      const tossPop = Math.sin(this.tossAnim * Math.PI);
      this.container.setAngle(import_phaser5.default.Math.Clamp(vy * 0.035, -5, 5));
      this.outerAura.setAlpha(0.045);
      this.innerAura.setAlpha(0.04 + tossPop * 0.07);
      const pearlPulse = 1 + Math.sin(t * 8.5) * 0.18 + tossPop * 0.55;
      this.heldPearlGlow.setScale(pearlPulse);
      this.heldPearlGlow.setAlpha(0.36 + tossPop * 0.42);
      this.heldPearlSpark.setScale(0.28 + Math.sin(t * 7.2) * 0.08 + tossPop * 0.25);
      this.heldPearlSpark.setAngle(t * 55);
      this.trailTimer -= dt;
      if (this.trailTimer <= 0) {
        this.trailTimer = 0.22;
        const sc = this.container.scaleX;
        const tailX = this.container.x - 125 * sc + import_phaser5.default.Math.Between(-18, 18);
        const tailY = this.container.y + import_phaser5.default.Math.Between(-28, 28);
        const isSpark = Math.random() < 0.65;
        const p = this.scene.add.image(tailX, tailY, isSpark ? "fx_spark" : "fx_bubble").setScale(
          isSpark ? import_phaser5.default.Math.FloatBetween(0.22, 0.4) : import_phaser5.default.Math.FloatBetween(0.24, 0.45)
        ).setTint(
          import_phaser5.default.Utils.Array.GetRandom([10222079, 16770667, 16752368, 7077849, 16777215])
        ).setDepth(115);
        this.scene.tweens.add({
          targets: p,
          x: tailX - import_phaser5.default.Math.Between(22, 54),
          y: tailY + import_phaser5.default.Math.Between(-24, 18),
          alpha: 0,
          scale: 0.04,
          angle: isSpark ? import_phaser5.default.Math.Between(-110, 110) : 0,
          duration: import_phaser5.default.Math.Between(500, 780),
          ease: "Quad.easeOut",
          onComplete: () => p.destroy()
        });
      }
    }
    destroy() {
      this.container.destroy();
    }
  };

  // src/coastalSwooper.ts
  var import_phaser6 = __toESM(require_phaser());
  var CoastalSwooperVisual = class {
    constructor(scene, x, y, adult) {
      this.adult = adult;
      this.container = scene.add.container(x, y).setDepth(119);
      this.sprite = scene.add.image(0, 0, adult ? "adult-swooper" : "young-swooper", 1).setOrigin(0.5, 0.52).setScale(adult ? 0.72 : 0.52);
      this.container.add(this.sprite);
    }
    container;
    sprite;
    updateFlight(dir, phase, vy) {
      const cycle = phase / (2 * Math.PI) % 1;
      const flap = cycle / (this.adult ? 0.55 : 0.78);
      this.sprite.setFrame(flap < 1 ? Math.floor(flap * 4) : 1).setFlipX(dir < 0);
      this.container.setAngle(import_phaser6.default.Math.Clamp(vy * 0.08, -14, 14) * dir);
    }
    destroy() {
      this.container.destroy();
    }
  };

  // src/platform.ts
  var STORAGE_KEY = "chomp_records_v1";
  var memoryFallback = /* @__PURE__ */ new Map();
  var BASE_OWNED_ITEMS = ["skin_cadet", "hat_none", "trail_bubbles"];
  var BASE_DISCOVERED_FISH = ["minnow", "clownfish"];
  var BASE_UNLOCKED_EVOLUTIONS = [EVOLUTION_ROOT_ID];
  var DEFAULT_FISH_NAME = "Pip";
  function sanitizeFishName(raw) {
    if (typeof raw !== "string") return DEFAULT_FISH_NAME;
    const cleaned = raw.replace(/[^a-zA-Z0-9 '\-!]/g, "").trim().slice(0, 16);
    return cleaned.length > 0 ? cleaned : DEFAULT_FISH_NAME;
  }
  function applyFishName(text, fishName) {
    const name = sanitizeFishName(fishName);
    if (name === DEFAULT_FISH_NAME) return text;
    return text.replace(/\bPIP\b/g, name.toUpperCase()).replace(/\bPip\b/g, name);
  }
  var DEFAULT_SETTINGS = {
    touchMode: "auto",
    joystickX: null,
    joystickY: null,
    dashX: null,
    dashY: null,
    controlsScale: 1,
    cameraZoomScale: 1,
    qualityMode: "auto"
  };
  var DEFAULT_SAVE = {
    schemaVersion: 7,
    highScore: 0,
    bestCombo: 1,
    muted: false,
    unlockedLevel: 1,
    levelBestScores: {},
    levelStars: {},
    pearls: 5,
    growthPearls: 3,
    ownedItems: [...BASE_OWNED_ITEMS],
    equippedSkin: "skin_cadet",
    equippedHat: "hat_none",
    equippedTrail: "trail_bubbles",
    discoveredFish: [...BASE_DISCOVERED_FISH],
    discoveredVariants: [],
    unlockedEvolutions: [...BASE_UNLOCKED_EVOLUTIONS],
    activeEvolutionForm: EVOLUTION_ROOT_ID,
    fishName: DEFAULT_FISH_NAME,
    settings: { ...DEFAULT_SETTINGS }
  };
  function readLocalFallback(key) {
    try {
      const raw = window.localStorage.getItem(key);
      return raw ? JSON.parse(raw) : null;
    } catch {
      const mem = memoryFallback.get(key);
      return mem ? JSON.parse(mem) : null;
    }
  }
  function writeLocalFallback(key, value) {
    const serialized = JSON.stringify(value);
    try {
      window.localStorage.setItem(key, serialized);
    } catch {
      memoryFallback.set(key, serialized);
    }
  }
  function sanitizeNumberRecord(input) {
    const out = {};
    if (!input || typeof input !== "object") return out;
    for (const [k, v] of Object.entries(input)) {
      const id = Number(k);
      if (Number.isInteger(id) && (id >= 1 && id <= CAMPAIGN_LEVELS.length || id >= 1e3 && id <= 2500) && typeof v === "number" && Number.isFinite(v)) {
        out[id] = Math.max(0, Math.floor(v));
      }
    }
    return out;
  }
  function sanitizeOwnedItems(input) {
    const set = new Set(BASE_OWNED_ITEMS);
    if (Array.isArray(input)) {
      for (const item of input) {
        if (typeof item === "string" && getShopItem(item)) {
          set.add(item);
        }
      }
    }
    return Array.from(set);
  }
  function sanitizeDiscoveredFish(input) {
    const valid = new Set(ALL_FISH_KINDS);
    const set = new Set(BASE_DISCOVERED_FISH);
    if (Array.isArray(input)) {
      for (const item of input) {
        if (typeof item === "string" && valid.has(item)) {
          set.add(item);
        }
      }
    }
    return Array.from(set);
  }
  function sanitizeDiscoveredVariants(input) {
    const set = /* @__PURE__ */ new Set();
    if (Array.isArray(input)) {
      for (const item of input) {
        if (typeof item === "number" && Number.isInteger(item) && item > ALL_FISH_KINDS.length && item <= TOTAL_FISH_SPECIES) {
          set.add(item);
        }
      }
    }
    return Array.from(set);
  }
  function sanitizeUnlockedEvolutions(input) {
    const set = new Set(BASE_UNLOCKED_EVOLUTIONS);
    if (Array.isArray(input)) {
      for (const item of input) {
        if (typeof item === "string" && isValidEvolutionId(item)) {
          set.add(item);
        }
      }
    }
    return Array.from(set);
  }
  function sanitizeCoord(val) {
    if (typeof val !== "number" || !Number.isFinite(val)) return null;
    return Math.max(0.06, Math.min(0.94, val));
  }
  function sanitizeSettings(input) {
    if (!input || typeof input !== "object") {
      return { ...DEFAULT_SETTINGS };
    }
    const obj = input;
    const touchMode = obj.touchMode === "always" || obj.touchMode === "off" || obj.touchMode === "auto" ? obj.touchMode : "auto";
    const controlsScale = typeof obj.controlsScale === "number" && Number.isFinite(obj.controlsScale) ? Math.max(0.75, Math.min(1.35, obj.controlsScale)) : 1;
    const cameraZoomScale = typeof obj.cameraZoomScale === "number" && Number.isFinite(obj.cameraZoomScale) ? Math.max(0.75, Math.min(1.25, obj.cameraZoomScale)) : 1;
    const qualityMode = obj.qualityMode === "high" || obj.qualityMode === "fast" || obj.qualityMode === "auto" ? obj.qualityMode : "auto";
    return {
      touchMode,
      joystickX: sanitizeCoord(obj.joystickX),
      joystickY: sanitizeCoord(obj.joystickY),
      dashX: sanitizeCoord(obj.dashX),
      dashY: sanitizeCoord(obj.dashY),
      controlsScale,
      cameraZoomScale,
      qualityMode
    };
  }
  async function loadSaveData() {
    const storage = window.pillowfort?.storage;
    let raw = null;
    try {
      if (storage) {
        raw = await Promise.race([
          storage.get(STORAGE_KEY, null),
          new Promise((resolve) => setTimeout(() => resolve(null), 800))
        ]);
      }
    } catch {
      raw = null;
    }
    if (!raw || typeof raw !== "object") {
      raw = readLocalFallback(STORAGE_KEY);
    }
    if (!raw || typeof raw !== "object") {
      return {
        ...DEFAULT_SAVE,
        levelBestScores: {},
        levelStars: {},
        ownedItems: [...BASE_OWNED_ITEMS],
        discoveredFish: [...BASE_DISCOVERED_FISH],
        discoveredVariants: [],
        unlockedEvolutions: [...BASE_UNLOCKED_EVOLUTIONS],
        activeEvolutionForm: EVOLUTION_ROOT_ID,
        settings: { ...DEFAULT_SETTINGS }
      };
    }
    const obj = raw;
    const unlocked = typeof obj.unlockedLevel === "number" && Number.isFinite(obj.unlockedLevel) ? Math.max(1, Math.min(CAMPAIGN_LEVELS.length, Math.floor(obj.unlockedLevel))) : 1;
    const ownedItems = sanitizeOwnedItems(obj.ownedItems);
    const ownedSet = new Set(ownedItems);
    const equippedSkin = typeof obj.equippedSkin === "string" && ownedSet.has(obj.equippedSkin) ? obj.equippedSkin : DEFAULT_SAVE.equippedSkin;
    const equippedHat = typeof obj.equippedHat === "string" && ownedSet.has(obj.equippedHat) ? obj.equippedHat : DEFAULT_SAVE.equippedHat;
    const equippedTrail = typeof obj.equippedTrail === "string" && ownedSet.has(obj.equippedTrail) ? obj.equippedTrail : DEFAULT_SAVE.equippedTrail;
    const unlockedEvolutions = sanitizeUnlockedEvolutions(obj.unlockedEvolutions);
    const activeEvolutionForm = typeof obj.activeEvolutionForm === "string" && isValidEvolutionFormId(obj.activeEvolutionForm) && unlockedEvolutions.includes(obj.activeEvolutionForm) ? obj.activeEvolutionForm : EVOLUTION_ROOT_ID;
    return {
      schemaVersion: 8,
      highScore: typeof obj.highScore === "number" && Number.isFinite(obj.highScore) ? Math.max(0, Math.floor(obj.highScore)) : 0,
      bestCombo: typeof obj.bestCombo === "number" && Number.isFinite(obj.bestCombo) ? Math.max(1, Math.floor(obj.bestCombo)) : 1,
      muted: typeof obj.muted === "boolean" ? obj.muted : false,
      unlockedLevel: unlocked,
      levelBestScores: sanitizeNumberRecord(obj.levelBestScores),
      levelStars: sanitizeNumberRecord(obj.levelStars),
      pearls: typeof obj.pearls === "number" && Number.isFinite(obj.pearls) ? Math.max(0, Math.floor(obj.pearls)) : DEFAULT_SAVE.pearls,
      growthPearls: typeof obj.growthPearls === "number" && Number.isFinite(obj.growthPearls) ? Math.max(0, Math.floor(obj.growthPearls)) : DEFAULT_SAVE.growthPearls,
      ownedItems,
      equippedSkin,
      equippedHat,
      equippedTrail,
      discoveredFish: sanitizeDiscoveredFish(obj.discoveredFish),
      discoveredVariants: sanitizeDiscoveredVariants(obj.discoveredVariants),
      unlockedEvolutions,
      activeEvolutionForm,
      fishName: sanitizeFishName(obj.fishName),
      dailyCompletedDate: typeof obj.dailyCompletedDate === "string" && /^\d{4}-\d{2}-\d{2}$/.test(obj.dailyCompletedDate) ? obj.dailyCompletedDate : "",
      dailyBestScore: typeof obj.dailyBestScore === "number" && Number.isFinite(obj.dailyBestScore) ? Math.max(0, Math.floor(obj.dailyBestScore)) : 0,
      endlessHighScore: typeof obj.endlessHighScore === "number" && Number.isFinite(obj.endlessHighScore) ? Math.max(0, Math.floor(obj.endlessHighScore)) : 0,
      endlessBestWave: typeof obj.endlessBestWave === "number" && Number.isFinite(obj.endlessBestWave) ? Math.max(0, Math.floor(obj.endlessBestWave)) : 0,
      settings: sanitizeSettings(obj.settings)
    };
  }
  function persistSaveData(data) {
    writeLocalFallback(STORAGE_KEY, data);
    const storage = window.pillowfort?.storage;
    if (storage) {
      storage.set(STORAGE_KEY, data).catch(() => {
      });
    }
  }
  function registerAutoSave(getSnapshot) {
    const saveSnapshot = () => {
      try {
        const snap = getSnapshot();
        if (snap) {
          persistSaveData(snap);
        }
      } catch {
      }
    };
    const intervalId = window.setInterval(saveSnapshot, 12e3);
    const onVisibility = () => {
      if (document.visibilityState === "hidden") saveSnapshot();
    };
    const onPageHide = () => {
      saveSnapshot();
    };
    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("pagehide", onPageHide);
    let unsubPf = null;
    const storage = window.pillowfort?.storage;
    if (storage?.onAutoSave) {
      try {
        unsubPf = storage.onAutoSave(
          () => ({ [STORAGE_KEY]: getSnapshot() }),
          { intervalMs: 12e3 }
        );
      } catch {
      }
    }
    return () => {
      window.clearInterval(intervalId);
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("pagehide", onPageHide);
      if (unsubPf) {
        try {
          unsubPf();
        } catch {
        }
      }
    };
  }

  // src/playerSkinPainter.ts
  var OUTLINE2 = "#101C3A";
  var COSMETICS_ATLAS_KEY = "vec_cosmetics_atlas_v1";
  var COSMETIC_ANCHORS = {
    // Original hats_4x1.png frames (keyed by item id)
    hat_crown: { anchorX: 0.08, anchorY: -0.44, scaleMult: 0.66, angleOffsetDeg: -6 },
    hat_goggles: { anchorX: 0.25, anchorY: -0.09, scaleMult: 0.62, angleOffsetDeg: 0 },
    hat_bandana: { anchorX: 0.06, anchorY: -0.4, scaleMult: 0.7, angleOffsetDeg: -8 },
    hat_snorkel: { anchorX: 0.23, anchorY: -0.1, scaleMult: 0.64, angleOffsetDeg: 0 },
    // New procedural Vector Toon cosmetics (drawn at 128x128 in COSMETICS_ATLAS_KEY)
    hat_viking: { anchorX: 0.06, anchorY: -0.44, scaleMult: 0.78, angleOffsetDeg: -5 },
    hat_wizard: { anchorX: 0.03, anchorY: -0.52, scaleMult: 0.84, angleOffsetDeg: -10 },
    hat_shades: { anchorX: 0.26, anchorY: -0.08, scaleMult: 0.56, angleOffsetDeg: 2 },
    hat_halo: { anchorX: 0.06, anchorY: -0.62, scaleMult: 0.66, angleOffsetDeg: -4, bobAmp: 3.5 },
    hat_bow: { anchorX: -0.04, anchorY: -0.45, scaleMult: 0.64, angleOffsetDeg: -14 },
    hat_captain: { anchorX: 0.09, anchorY: -0.45, scaleMult: 0.72, angleOffsetDeg: -4 },
    hat_tophat: { anchorX: 0.07, anchorY: -0.5, scaleMult: 0.74, angleOffsetDeg: -7 },
    hat_chef: { anchorX: 0.06, anchorY: -0.5, scaleMult: 0.74, angleOffsetDeg: -6 }
  };
  function getCosmeticAnchor(hatId) {
    return COSMETIC_ANCHORS[hatId] ?? {
      anchorX: 0.08,
      anchorY: -0.44,
      scaleMult: 0.68,
      angleOffsetDeg: -5
    };
  }
  var SKIN_SPECS = {
    cadet: {
      baseTop: "#4EE1FF",
      baseMid: "#24B5D9",
      baseBottom: "#147AA8",
      bellyColor: "#C8FFF9",
      accentColor: "#FFE047",
      pattern: "cadet"
    },
    tiger: {
      baseTop: "#FF9A2E",
      baseMid: "#FF6B1A",
      baseBottom: "#D94314",
      bellyColor: "#FFF0C4",
      accentColor: "#2B140C",
      accentSecondary: "#FFE066",
      pattern: "tiger"
    },
    koi: {
      baseTop: "#FFFFFF",
      baseMid: "#F5F7FA",
      baseBottom: "#DCE4F0",
      bellyColor: "#FFFFFF",
      accentColor: "#F23827",
      accentSecondary: "#1B2233",
      pattern: "koi"
    },
    neon: {
      baseTop: "#241B6B",
      baseMid: "#18144D",
      baseBottom: "#0E0A33",
      bellyColor: "#3B2E8C",
      accentColor: "#3BF7FF",
      accentSecondary: "#FF4FD8",
      pattern: "neon"
    },
    royal: {
      baseTop: "#5B34C9",
      baseMid: "#3C1E99",
      baseBottom: "#231066",
      bellyColor: "#F7DC88",
      accentColor: "#FFD84D",
      accentSecondary: "#FFF5B8",
      pattern: "royal"
    },
    golden: {
      baseTop: "#FFF078",
      baseMid: "#FFC426",
      baseBottom: "#D98212",
      bellyColor: "#FFFBE0",
      accentColor: "#FFFFFF",
      accentSecondary: "#FF8C1A",
      pattern: "golden"
    },
    coral: {
      baseTop: "#FF9B85",
      baseMid: "#FF5E7E",
      baseBottom: "#C92E63",
      bellyColor: "#FFE2D6",
      accentColor: "#54FFE2",
      accentSecondary: "#FFE478",
      pattern: "coral"
    },
    emerald: {
      baseTop: "#6BFF8A",
      baseMid: "#22B86B",
      baseBottom: "#0D754A",
      bellyColor: "#D6FFE3",
      accentColor: "#C8FF4D",
      accentSecondary: "#0A4D38",
      pattern: "emerald"
    },
    frost: {
      baseTop: "#B8F6FF",
      baseMid: "#59C8FF",
      baseBottom: "#2B78D9",
      bellyColor: "#F0FCFF",
      accentColor: "#FFFFFF",
      accentSecondary: "#7CF8FF",
      pattern: "frost"
    },
    volcanic: {
      baseTop: "#3B3645",
      baseMid: "#241F2B",
      baseBottom: "#14101A",
      bellyColor: "#592C28",
      accentColor: "#FF6B1A",
      accentSecondary: "#FFE047",
      pattern: "volcanic"
    },
    ruby: {
      baseTop: "#FF5C8A",
      baseMid: "#D9234B",
      baseBottom: "#8C1133",
      bellyColor: "#FFD6E2",
      accentColor: "#FFE680",
      accentSecondary: "#FFFFFF",
      pattern: "ruby"
    }
  };
  var skinScratchOff = null;
  var skinScratchOffCtx = null;
  var skinScratchOutline = null;
  var skinScratchOutlineCtx = null;
  function getSkinScratchCanvases(w, h) {
    if (!skinScratchOff) {
      skinScratchOff = document.createElement("canvas");
      skinScratchOff.width = w;
      skinScratchOff.height = h;
      skinScratchOffCtx = skinScratchOff.getContext("2d", { willReadFrequently: true });
    } else if (skinScratchOff.width !== w || skinScratchOff.height !== h) {
      skinScratchOff.width = w;
      skinScratchOff.height = h;
      skinScratchOffCtx = skinScratchOff.getContext("2d", { willReadFrequently: true });
    }
    if (!skinScratchOutline) {
      skinScratchOutline = document.createElement("canvas");
      skinScratchOutline.width = w;
      skinScratchOutline.height = h;
      skinScratchOutlineCtx = skinScratchOutline.getContext("2d");
    } else if (skinScratchOutline.width !== w || skinScratchOutline.height !== h) {
      skinScratchOutline.width = w;
      skinScratchOutline.height = h;
      skinScratchOutlineCtx = skinScratchOutline.getContext("2d");
    }
    if (skinScratchOffCtx) {
      skinScratchOffCtx.globalCompositeOperation = "source-over";
      skinScratchOffCtx.globalAlpha = 1;
      skinScratchOffCtx.clearRect(0, 0, w, h);
    }
    if (skinScratchOutlineCtx) {
      skinScratchOutlineCtx.clearRect(0, 0, w, h);
    }
    return {
      off: skinScratchOff,
      octx: skinScratchOffCtx,
      outlineCanvas: skinScratchOutline,
      outCtx: skinScratchOutlineCtx
    };
  }
  function paintIntegratedSkinFrame(ctx, src, sx, sy, sw, sh, dx, dy, dw, dh, skinPattern) {
    const spec = SKIN_SPECS[skinPattern] ?? SKIN_SPECS.cadet;
    const w = Math.max(1, Math.round(dw));
    const h = Math.max(1, Math.round(dh));
    const { off, octx, outlineCanvas, outCtx } = getSkinScratchCanvases(w, h);
    if (!octx) {
      ctx.drawImage(src, sx, sy, sw, sh, dx, dy, dw, dh);
      return;
    }
    const cx = w * 0.5;
    const cy = h * 0.52;
    octx.drawImage(src, sx, sy, sw, sh, 0, 0, w, h);
    if (outCtx) {
      const imgData = octx.getImageData(0, 0, w, h);
      const d = imgData.data;
      const outData = outCtx.createImageData(w, h);
      const od = outData.data;
      for (let i = 0; i < d.length; i += 4) {
        const a = d[i + 3];
        if (a > 40) {
          const lum = d[i] * 0.299 + d[i + 1] * 0.587 + d[i + 2] * 0.114;
          if (lum < 86) {
            od[i] = d[i];
            od[i + 1] = d[i + 1];
            od[i + 2] = d[i + 2];
            od[i + 3] = a;
          }
        }
      }
      outCtx.putImageData(outData, 0, 0);
    }
    octx.save();
    octx.globalCompositeOperation = "source-atop";
    if (skinPattern === "cadet") {
      const counterShade = octx.createLinearGradient(0, h * 0.16, 0, h * 0.86);
      counterShade.addColorStop(0, "rgba(10, 68, 122, 0.24)");
      counterShade.addColorStop(0.28, "rgba(78, 225, 255, 0.08)");
      counterShade.addColorStop(0.62, "rgba(255, 255, 255, 0)");
      counterShade.addColorStop(0.86, "rgba(218, 255, 250, 0.34)");
      counterShade.addColorStop(1, "rgba(12, 60, 108, 0.24)");
      octx.fillStyle = counterShade;
      octx.fillRect(0, 0, w, h);
    } else {
      const bodyGrad = octx.createLinearGradient(0, h * 0.16, 0, h * 0.86);
      bodyGrad.addColorStop(0, spec.baseBottom);
      bodyGrad.addColorStop(0.22, spec.baseTop);
      bodyGrad.addColorStop(0.56, spec.baseMid);
      bodyGrad.addColorStop(0.88, spec.baseBottom);
      bodyGrad.addColorStop(1, spec.baseBottom);
      octx.globalAlpha = 1;
      octx.fillStyle = bodyGrad;
      octx.fillRect(0, 0, w, h);
      octx.globalAlpha = 0.82;
      const bellyGrad = octx.createRadialGradient(
        cx + w * 0.04,
        cy + h * 0.24,
        w * 0.02,
        cx + w * 0.04,
        cy + h * 0.24,
        w * 0.36
      );
      bellyGrad.addColorStop(0, spec.bellyColor);
      bellyGrad.addColorStop(0.62, spec.bellyColor);
      bellyGrad.addColorStop(1, "rgba(255,255,255,0)");
      octx.fillStyle = bellyGrad;
      octx.beginPath();
      octx.ellipse(cx + w * 0.04, cy + h * 0.24, w * 0.34, h * 0.16, -0.05, 0, Math.PI * 2);
      octx.fill();
      octx.globalAlpha = 1;
      drawIntegratedPatternDetails(octx, w, h, spec);
    }
    octx.globalAlpha = 1;
    octx.lineCap = "round";
    octx.strokeStyle = "rgba(16, 28, 58, 0.22)";
    octx.lineWidth = Math.max(1.8, w * 0.014);
    octx.beginPath();
    octx.arc(cx + w * 0.12, cy + h * 0.02, h * 0.22, Math.PI * 0.72, Math.PI * 1.24);
    octx.stroke();
    octx.strokeStyle = "rgba(255, 255, 255, 0.28)";
    octx.lineWidth = Math.max(1.2, w * 9e-3);
    octx.beginPath();
    octx.arc(cx + w * 0.132, cy + h * 0.02, h * 0.22, Math.PI * 0.74, Math.PI * 1.22);
    octx.stroke();
    octx.strokeStyle = "rgba(255, 255, 255, 0.32)";
    octx.lineWidth = Math.max(1.2, w * 85e-4);
    octx.beginPath();
    octx.moveTo(cx + w * 0.03, cy - h * 0.06);
    octx.bezierCurveTo(cx - w * 0.08, cy - h * 0.13, cx - w * 0.2, cy - h * 0.04, cx - w * 0.31, cy + h * 0.02);
    octx.stroke();
    const gloss = octx.createLinearGradient(0, h * 0.18, 0, h * 0.44);
    gloss.addColorStop(0, "rgba(255,255,255,0.46)");
    gloss.addColorStop(0.65, "rgba(255,255,255,0.14)");
    gloss.addColorStop(1, "rgba(255,255,255,0)");
    octx.fillStyle = gloss;
    octx.beginPath();
    octx.ellipse(cx - w * 0.03, cy - h * 0.19, w * 0.23, h * 0.072, -0.1, 0, Math.PI * 2);
    octx.fill();
    octx.strokeStyle = "rgba(230, 255, 252, 0.32)";
    octx.lineWidth = Math.max(1.4, w * 0.01);
    octx.beginPath();
    octx.moveTo(cx - w * 0.18, cy + h * 0.25);
    octx.quadraticCurveTo(cx + w * 0.02, cy + h * 0.32, cx + w * 0.2, cy + h * 0.2);
    octx.stroke();
    octx.globalCompositeOperation = "source-over";
    octx.save();
    octx.beginPath();
    octx.ellipse(w * 0.655, h * 0.465, w * 0.1, h * 0.11, 0, 0, Math.PI * 2);
    octx.clip();
    octx.globalAlpha = 0.98;
    octx.drawImage(src, sx, sy, sw, sh, 0, 0, w, h);
    octx.restore();
    octx.globalCompositeOperation = "source-over";
    octx.globalAlpha = 1;
    octx.drawImage(outlineCanvas, 0, 0);
    octx.globalCompositeOperation = "destination-in";
    octx.globalAlpha = 1;
    octx.drawImage(src, sx, sy, sw, sh, 0, 0, w, h);
    octx.restore();
    ctx.clearRect(dx, dy, dw, dh);
    ctx.drawImage(off, dx, dy);
  }
  function drawIntegratedPatternDetails(ctx, w, h, spec) {
    const cx = w * 0.5;
    const cy = h * 0.52;
    ctx.save();
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    switch (spec.pattern) {
      case "tiger": {
        ctx.fillStyle = spec.accentColor;
        ctx.globalAlpha = 0.86;
        const stripes = [
          { x: cx - w * 0.2, wTop: w * 0.055, hLen: h * 0.32, curve: -0.04 },
          { x: cx - w * 0.09, wTop: w * 0.068, hLen: h * 0.38, curve: -0.03 },
          { x: cx + w * 0.02, wTop: w * 0.062, hLen: h * 0.34, curve: -0.02 },
          { x: cx + w * 0.12, wTop: w * 0.044, hLen: h * 0.22, curve: -0.01 }
        ];
        for (const s of stripes) {
          ctx.beginPath();
          ctx.moveTo(s.x - s.wTop * 0.5, cy - h * 0.32);
          ctx.quadraticCurveTo(s.x + w * s.curve, cy - h * 0.08, s.x - w * 0.015, cy - h * 0.32 + s.hLen);
          ctx.quadraticCurveTo(s.x + s.wTop * 0.35, cy - h * 0.1, s.x + s.wTop * 0.5, cy - h * 0.32);
          ctx.closePath();
          ctx.fill();
        }
        ctx.fillStyle = spec.accentSecondary ?? "#FFE066";
        ctx.globalAlpha = 0.55;
        ctx.beginPath();
        ctx.ellipse(cx - w * 0.34, cy, w * 0.1, h * 0.18, 0, 0, Math.PI * 2);
        ctx.fill();
        break;
      }
      case "koi": {
        ctx.fillStyle = spec.accentColor;
        ctx.globalAlpha = 0.92;
        const redPatches = [
          [cx - w * 0.14, cy - h * 0.12, w * 0.12, h * 0.11, -0.3],
          [cx + w * 0.05, cy - h * 0.16, w * 0.09, h * 0.085, 0.25],
          [cx - w * 0.28, cy + h * 0.04, w * 0.085, h * 0.1, 0.15],
          [cx + w * 0.18, cy - h * 0.08, w * 0.06, h * 0.055, -0.2]
        ];
        for (const [px, py, rx, ry, rot] of redPatches) {
          ctx.beginPath();
          ctx.ellipse(px, py, rx, ry, rot, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.fillStyle = spec.accentSecondary ?? "#1B2233";
        ctx.globalAlpha = 0.88;
        const blackSpots = [
          [cx - w * 0.04, cy + h * 0.02, w * 0.042, h * 0.036],
          [cx - w * 0.21, cy - h * 0.03, w * 0.036, h * 0.032],
          [cx + w * 0.01, cy - h * 0.22, w * 0.032, h * 0.025]
        ];
        for (const [px, py, rx, ry] of blackSpots) {
          ctx.beginPath();
          ctx.ellipse(px, py, rx, ry, 0.2, 0, Math.PI * 2);
          ctx.fill();
        }
        break;
      }
      case "neon": {
        ctx.strokeStyle = spec.accentColor;
        ctx.lineWidth = Math.max(2.5, w * 0.022);
        ctx.globalAlpha = 0.92;
        ctx.beginPath();
        ctx.moveTo(cx - w * 0.34, cy);
        ctx.bezierCurveTo(cx - w * 0.18, cy - h * 0.12, cx - w * 0.02, cy + h * 0.1, cx + w * 0.12, cy - h * 0.04);
        ctx.stroke();
        const nodes = [
          [cx - w * 0.22, cy - h * 0.1, w * 0.045, spec.accentColor],
          [cx - w * 0.1, cy - h * 0.14, w * 0.052, spec.accentSecondary ?? "#FF4FD8"],
          [cx - w * 0.14, cy + h * 0.08, w * 0.04, spec.accentSecondary ?? "#FF4FD8"],
          [cx + w * 0.02, cy - h * 0.08, w * 0.044, spec.accentColor],
          [cx - w * 0.32, cy - h * 0.08, w * 0.038, spec.accentSecondary ?? "#FF4FD8"],
          [cx - w * 0.32, cy + h * 0.09, w * 0.038, spec.accentColor]
        ];
        for (const [nx, ny, nr, col] of nodes) {
          const g = ctx.createRadialGradient(nx, ny, 0.5, nx, ny, nr);
          g.addColorStop(0, "#FFFFFF");
          g.addColorStop(0.4, col);
          g.addColorStop(1, "rgba(0,0,0,0)");
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(nx, ny, nr, 0, Math.PI * 2);
          ctx.fill();
        }
        break;
      }
      case "royal": {
        const r = w * 0.046;
        ctx.lineWidth = Math.max(1.8, w * 0.012);
        for (let row = -2; row <= 2; row++) {
          const sy = cy + row * r * 1.15;
          const xOff = row % 2 === 0 ? 0 : r * 0.65;
          for (let col = -4; col <= 1; col++) {
            const sx = cx + col * r * 1.25 + xOff - w * 0.04;
            ctx.fillStyle = "rgba(255, 224, 92, 0.24)";
            ctx.beginPath();
            ctx.arc(sx, sy, r * 0.72, -Math.PI * 0.45, Math.PI * 0.45);
            ctx.fill();
            ctx.strokeStyle = spec.accentColor;
            ctx.globalAlpha = 0.85;
            ctx.stroke();
          }
        }
        ctx.strokeStyle = spec.accentSecondary ?? "#FFF5B8";
        ctx.lineWidth = Math.max(3, w * 0.022);
        ctx.beginPath();
        ctx.moveTo(cx - w * 0.22, cy - h * 0.2);
        ctx.quadraticCurveTo(cx - w * 0.04, cy - h * 0.28, cx + w * 0.14, cy - h * 0.18);
        ctx.stroke();
        break;
      }
      case "golden": {
        ctx.fillStyle = "rgba(255, 255, 255, 0.36)";
        for (let i = 0; i < 6; i++) {
          const a = -0.9 + i * 0.32;
          ctx.beginPath();
          ctx.moveTo(cx - w * 0.06, cy);
          ctx.arc(cx - w * 0.06, cy, w * 0.38, a, a + 0.14);
          ctx.closePath();
          ctx.fill();
        }
        ctx.fillStyle = "rgba(255, 252, 210, 0.55)";
        ctx.beginPath();
        ctx.ellipse(cx - w * 0.06, cy - h * 0.1, w * 0.24, h * 0.06, -0.18, 0, Math.PI * 2);
        ctx.fill();
        break;
      }
      case "coral": {
        ctx.lineWidth = Math.max(3.5, w * 0.032);
        for (let i = 0; i < 3; i++) {
          const sx = cx - w * 0.22 + i * w * 0.13;
          ctx.strokeStyle = i % 2 === 0 ? spec.accentColor : spec.accentSecondary ?? "#FFE478";
          ctx.globalAlpha = 0.85;
          ctx.beginPath();
          ctx.moveTo(sx - w * 0.03, cy - h * 0.24);
          ctx.quadraticCurveTo(sx + w * 0.05, cy, sx - w * 0.03, cy + h * 0.22);
          ctx.stroke();
        }
        break;
      }
      case "emerald": {
        ctx.fillStyle = spec.accentSecondary ?? "#0A4D38";
        ctx.globalAlpha = 0.55;
        for (const [bx, by, brx, bry, rot] of [
          [cx - w * 0.18, cy - h * 0.12, w * 0.09, h * 0.055, -0.4],
          [cx - w * 0.04, cy + h * 0.04, w * 0.1, h * 0.055, 0.3],
          [cx + w * 0.06, cy - h * 0.14, w * 0.08, h * 0.048, -0.25]
        ]) {
          ctx.beginPath();
          ctx.ellipse(bx, by, brx, bry, rot, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.strokeStyle = spec.accentColor;
        ctx.lineWidth = Math.max(2, w * 0.016);
        ctx.globalAlpha = 0.8;
        ctx.beginPath();
        ctx.moveTo(cx - w * 0.26, cy - h * 0.04);
        ctx.quadraticCurveTo(cx - w * 0.08, cy - h * 0.18, cx + w * 0.1, cy - h * 0.08);
        ctx.stroke();
        break;
      }
      case "frost": {
        ctx.fillStyle = "rgba(255, 255, 255, 0.45)";
        ctx.strokeStyle = "rgba(220, 252, 255, 0.85)";
        ctx.lineWidth = Math.max(1.5, w * 0.01);
        const facets = [
          [cx - w * 0.16, cy - h * 0.1, w * 0.08],
          [cx - w * 0.02, cy - h * 0.14, w * 0.075],
          [cx - w * 0.08, cy + h * 0.05, w * 0.07],
          [cx + w * 0.07, cy + h * 0.01, w * 0.06]
        ];
        for (const [fx, fy, fr] of facets) {
          ctx.beginPath();
          ctx.moveTo(fx, fy - fr);
          ctx.lineTo(fx + fr * 0.85, fy);
          ctx.lineTo(fx, fy + fr);
          ctx.lineTo(fx - fr * 0.85, fy);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        }
        break;
      }
      case "volcanic": {
        ctx.strokeStyle = spec.accentColor;
        ctx.lineWidth = Math.max(3.2, w * 0.026);
        ctx.globalAlpha = 0.92;
        const cracks = [
          [cx - w * 0.24, cy - h * 0.16, cx - w * 0.14, cy - h * 0.02, cx - w * 0.18, cy + h * 0.16],
          [cx - w * 0.1, cy - h * 0.2, cx - w * 0.02, cy - h * 0.04, cx + w * 0.06, cy + h * 0.14],
          [cx - w * 0.14, cy - h * 0.02, cx + w * 0, cy - h * 0.05, cx + w * 0.12, cy - h * 0.14]
        ];
        for (const [x0, y0, x1, y1, x2, y2] of cracks) {
          ctx.beginPath();
          ctx.moveTo(x0, y0);
          ctx.lineTo(x1, y1);
          ctx.lineTo(x2, y2);
          ctx.stroke();
        }
        ctx.strokeStyle = spec.accentSecondary ?? "#FFE047";
        ctx.lineWidth = Math.max(1.5, w * 0.011);
        for (const [x0, y0, x1, y1, x2, y2] of cracks) {
          ctx.beginPath();
          ctx.moveTo(x0, y0);
          ctx.lineTo(x1, y1);
          ctx.lineTo(x2, y2);
          ctx.stroke();
        }
        break;
      }
      case "ruby": {
        const spots = [
          [cx - w * 0.18, cy - h * 0.1, w * 0.042],
          [cx - w * 0.05, cy - h * 0.15, w * 0.048],
          [cx - w * 0.09, cy + h * 0.06, w * 0.038],
          [cx + w * 0.06, cy - h * 0.06, w * 0.036],
          [cx - w * 0.28, cy + h * 0.02, w * 0.034]
        ];
        for (const [sx, sy, sr] of spots) {
          ctx.fillStyle = spec.accentColor;
          ctx.globalAlpha = 0.9;
          ctx.beginPath();
          ctx.arc(sx, sy, sr, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "#FFFFFF";
          ctx.globalAlpha = 0.65;
          ctx.beginPath();
          ctx.arc(sx - sr * 0.26, sy - sr * 0.26, sr * 0.34, 0, Math.PI * 2);
          ctx.fill();
        }
        break;
      }
      default:
        break;
    }
    ctx.restore();
  }
  function ensurePlayerSkinAssets(scene, skinPattern, compactSize = false) {
    const FSIZE = compactSize ? 192 : 256;
    const swimTexKey = `player_swim_${skinPattern}_v2_${FSIZE}`;
    const swimAnimKey = `player-swim-${skinPattern}-v2-${FSIZE}`;
    const chompTexKey = `player_chomp_${skinPattern}_v2_${FSIZE}`;
    const chompAnimKey = `player-chomp-${skinPattern}-v2-${FSIZE}`;
    if (!scene.textures.exists(swimTexKey) && scene.textures.exists("player_swim")) {
      const srcImg = scene.textures.get("player_swim").getSourceImage();
      if (srcImg) {
        const tex = scene.textures.createCanvas(swimTexKey, FSIZE * 4, FSIZE * 4);
        if (tex) {
          const ctx = tex.context;
          ctx.clearRect(0, 0, FSIZE * 4, FSIZE * 4);
          for (let i = 0; i < 14; i++) {
            const origIdx = i + 2;
            const origCol = origIdx % 8;
            const origRow = Math.floor(origIdx / 8);
            const dstCol = i % 4;
            const dstRow = Math.floor(i / 4);
            paintIntegratedSkinFrame(
              ctx,
              srcImg,
              origCol * 512,
              origRow * 512,
              512,
              512,
              dstCol * FSIZE,
              dstRow * FSIZE,
              FSIZE,
              FSIZE,
              skinPattern
            );
            tex.add(i, 0, dstCol * FSIZE, dstRow * FSIZE, FSIZE, FSIZE);
          }
          tex.refresh();
        }
      }
    }
    if (!scene.anims.exists(swimAnimKey) && scene.textures.exists(swimTexKey)) {
      scene.anims.create({
        key: swimAnimKey,
        frames: Array.from({ length: 14 }, (_, i) => ({ key: swimTexKey, frame: i })),
        frameRate: 12,
        repeat: -1
      });
    }
    const chompSrcFrames = [5, 7, 9, 11, 13, 15];
    if (!scene.textures.exists(chompTexKey) && scene.textures.exists("player_chomp")) {
      const srcImg = scene.textures.get("player_chomp").getSourceImage();
      if (srcImg) {
        const tex = scene.textures.createCanvas(chompTexKey, FSIZE * chompSrcFrames.length, FSIZE);
        if (tex) {
          const ctx = tex.context;
          ctx.clearRect(0, 0, FSIZE * chompSrcFrames.length, FSIZE);
          for (let i = 0; i < chompSrcFrames.length; i++) {
            const origIdx = chompSrcFrames[i];
            const origCol = origIdx % 8;
            const origRow = Math.floor(origIdx / 8);
            paintIntegratedSkinFrame(
              ctx,
              srcImg,
              origCol * 512,
              origRow * 512,
              512,
              512,
              i * FSIZE,
              0,
              FSIZE,
              FSIZE,
              skinPattern
            );
            tex.add(i, 0, i * FSIZE, 0, FSIZE, FSIZE);
          }
          tex.refresh();
        }
      }
    }
    if (!scene.anims.exists(chompAnimKey) && scene.textures.exists(chompTexKey)) {
      scene.anims.create({
        key: chompAnimKey,
        frames: Array.from({ length: chompSrcFrames.length }, (_, i) => ({
          key: chompTexKey,
          frame: i
        })),
        frameRate: 18,
        repeat: 0
      });
    }
    return {
      swimTexKey,
      swimAnimKey,
      chompTexKey,
      chompAnimKey,
      frameScaleMult: 512 / FSIZE
    };
  }
  var COSMETIC_KEYS = [
    "viking",
    "wizard",
    "shades",
    "halo",
    "bow",
    "captain",
    "tophat",
    "chef"
  ];
  function drawProceduralCosmetic(ctx, key, cx, cy, size) {
    ctx.save();
    ctx.translate(cx, cy);
    const s = size / 100;
    ctx.scale(s, s);
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    const lw = 3.8;
    if (key === "viking") {
      const drawHorn = (sign) => {
        ctx.save();
        ctx.scale(sign, 1);
        const hg = ctx.createLinearGradient(16, 0, 44, -36);
        hg.addColorStop(0, "#FFF8E0");
        hg.addColorStop(1, "#D9B882");
        ctx.fillStyle = hg;
        ctx.strokeStyle = OUTLINE2;
        ctx.lineWidth = lw;
        ctx.beginPath();
        ctx.moveTo(20, 4);
        ctx.bezierCurveTo(36, 0, 46, -16, 40, -34);
        ctx.bezierCurveTo(34, -22, 26, -14, 16, -10);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      };
      drawHorn(-1);
      drawHorn(1);
      const dg = ctx.createLinearGradient(0, -28, 0, 18);
      dg.addColorStop(0, "#D4E4F7");
      dg.addColorStop(0.55, "#7E96B5");
      dg.addColorStop(1, "#445773");
      ctx.fillStyle = dg;
      ctx.strokeStyle = OUTLINE2;
      ctx.lineWidth = lw;
      ctx.beginPath();
      ctx.arc(0, 8, 25, Math.PI, 0);
      ctx.lineTo(27, 16);
      ctx.lineTo(-27, 16);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#FFD84D";
      ctx.beginPath();
      ctx.roundRect(-28, 8, 56, 10, 4);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.roundRect(-5, -18, 10, 34, 4);
      ctx.fill();
      ctx.stroke();
    } else if (key === "wizard") {
      const bg = ctx.createLinearGradient(-42, 16, 42, 24);
      bg.addColorStop(0, "#3C2A8A");
      bg.addColorStop(0.5, "#593EC4");
      bg.addColorStop(1, "#261863");
      ctx.fillStyle = bg;
      ctx.strokeStyle = OUTLINE2;
      ctx.lineWidth = lw;
      ctx.beginPath();
      ctx.ellipse(0, 18, 42, 11, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-24, 16);
      ctx.bezierCurveTo(-18, -10, -4, -34, -18, -42);
      ctx.bezierCurveTo(6, -34, 18, -8, 24, 16);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#FFE047";
      ctx.beginPath();
      ctx.roundRect(-23, 8, 46, 9, 3);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#FFF078";
      ctx.beginPath();
      for (let i = 0; i < 10; i++) {
        const a = i * Math.PI / 5 - Math.PI / 2;
        const r = i % 2 === 0 ? 8.5 : 3.8;
        const px = 2 + Math.cos(a) * r;
        const py = -10 + Math.sin(a) * r;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (key === "shades") {
      ctx.strokeStyle = OUTLINE2;
      ctx.lineWidth = 4.2;
      ctx.beginPath();
      ctx.moveTo(-36, -6);
      ctx.lineTo(-14, -4);
      ctx.stroke();
      const drawLens = (lx, ly, rx, ry) => {
        const lg = ctx.createLinearGradient(lx, ly - ry, lx, ly + ry);
        lg.addColorStop(0, "#182442");
        lg.addColorStop(0.55, "#0B1226");
        lg.addColorStop(1, "#1E466E");
        ctx.fillStyle = lg;
        ctx.strokeStyle = OUTLINE2;
        ctx.lineWidth = lw;
        ctx.beginPath();
        ctx.roundRect(lx - rx, ly - ry, rx * 2, ry * 2, [4, 4, 10, 10]);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "rgba(130, 245, 255, 0.72)";
        ctx.beginPath();
        ctx.moveTo(lx - rx * 0.55, ly - ry * 0.65);
        ctx.lineTo(lx - rx * 0.05, ly - ry * 0.65);
        ctx.lineTo(lx - rx * 0.45, ly + ry * 0.55);
        ctx.lineTo(lx - rx * 0.72, ly + ry * 0.55);
        ctx.closePath();
        ctx.fill();
      };
      drawLens(28, 0, 13, 13);
      ctx.strokeStyle = "#FFE047";
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(8, -5);
      ctx.lineTo(16, -5);
      ctx.stroke();
      ctx.strokeStyle = OUTLINE2;
      ctx.lineWidth = 2.4;
      ctx.stroke();
      drawLens(-5, 1, 18, 15);
    } else if (key === "halo") {
      const glow = ctx.createRadialGradient(0, 0, 8, 0, 0, 42);
      glow.addColorStop(0, "rgba(255, 236, 120, 0.55)");
      glow.addColorStop(1, "rgba(255, 236, 120, 0)");
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.ellipse(0, 0, 44, 20, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = OUTLINE2;
      ctx.lineWidth = 12;
      ctx.beginPath();
      ctx.ellipse(0, 0, 32, 11, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = "#FFE65C";
      ctx.lineWidth = 6.5;
      ctx.beginPath();
      ctx.ellipse(0, 0, 32, 11, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = "#FFFFFF";
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.ellipse(0, -1, 30, 9.5, 0, Math.PI * 1.15, Math.PI * 1.85);
      ctx.stroke();
      ctx.fillStyle = "#FFFFFF";
      ctx.beginPath();
      ctx.arc(-26, -12, 3.8, 0, Math.PI * 2);
      ctx.arc(28, -9, 3, 0, Math.PI * 2);
      ctx.fill();
    } else if (key === "bow") {
      const drawLoop = (sign) => {
        ctx.save();
        ctx.scale(sign, 1);
        const lg = ctx.createLinearGradient(0, -24, 34, 22);
        lg.addColorStop(0, "#FFA3C4");
        lg.addColorStop(0.55, "#FF5C93");
        lg.addColorStop(1, "#CC2B66");
        ctx.fillStyle = lg;
        ctx.strokeStyle = OUTLINE2;
        ctx.lineWidth = lw;
        ctx.beginPath();
        ctx.moveTo(4, 0);
        ctx.bezierCurveTo(16, -26, 40, -24, 38, -2);
        ctx.bezierCurveTo(38, 22, 16, 24, 4, 4);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "rgba(255,255,255,0.45)";
        ctx.beginPath();
        ctx.ellipse(22, -7, 8, 4, 0.25, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      };
      drawLoop(-1);
      drawLoop(1);
      ctx.fillStyle = "#FFF5F8";
      ctx.strokeStyle = OUTLINE2;
      ctx.lineWidth = lw;
      ctx.beginPath();
      ctx.arc(0, 1, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (key === "captain") {
      ctx.fillStyle = "#142447";
      ctx.strokeStyle = OUTLINE2;
      ctx.lineWidth = lw;
      ctx.beginPath();
      ctx.moveTo(8, 12);
      ctx.quadraticCurveTo(32, 10, 42, 20);
      ctx.quadraticCurveTo(24, 24, 6, 20);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      const cg = ctx.createLinearGradient(0, -28, 0, 12);
      cg.addColorStop(0, "#FFFFFF");
      cg.addColorStop(1, "#D8E8F8");
      ctx.fillStyle = cg;
      ctx.beginPath();
      ctx.moveTo(-26, 8);
      ctx.bezierCurveTo(-34, -14, -22, -26, 0, -24);
      ctx.bezierCurveTo(24, -26, 36, -14, 26, 8);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#1D356B";
      ctx.beginPath();
      ctx.roundRect(-26, 5, 52, 14, 4);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = "#FFE047";
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(-24, 10);
      ctx.lineTo(24, 10);
      ctx.stroke();
      ctx.fillStyle = "#FFE047";
      ctx.strokeStyle = OUTLINE2;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(6, -6, 6.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (key === "tophat") {
      ctx.fillStyle = "#1C263B";
      ctx.strokeStyle = OUTLINE2;
      ctx.lineWidth = lw;
      ctx.beginPath();
      ctx.ellipse(0, 18, 38, 9, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-22, 16);
      ctx.lineTo(-26, -28);
      ctx.quadraticCurveTo(0, -34, 26, -28);
      ctx.lineTo(22, 16);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#E83B5C";
      ctx.beginPath();
      ctx.roundRect(-23, 3, 46, 11, 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#FFE047";
      ctx.beginPath();
      ctx.roundRect(2, 2, 11, 13, 2);
      ctx.fill();
      ctx.stroke();
    } else if (key === "chef") {
      ctx.fillStyle = "#FFFFFF";
      ctx.strokeStyle = OUTLINE2;
      ctx.lineWidth = lw;
      ctx.beginPath();
      ctx.moveTo(-22, 10);
      ctx.bezierCurveTo(-34, 2, -36, -18, -18, -22);
      ctx.bezierCurveTo(-14, -36, 14, -36, 18, -22);
      ctx.bezierCurveTo(36, -18, 34, 2, 22, 10);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#FF5266";
      ctx.beginPath();
      ctx.roundRect(-23, 6, 46, 13, 4);
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  }
  function ensureCosmeticsAtlas(scene) {
    if (scene.textures.exists(COSMETICS_ATLAS_KEY)) return;
    const cell = 128;
    const cols = 4;
    const rows = 2;
    const tex = scene.textures.createCanvas(COSMETICS_ATLAS_KEY, cell * cols, cell * rows);
    if (!tex) return;
    const ctx = tex.context;
    ctx.clearRect(0, 0, cell * cols, cell * rows);
    for (let i = 0; i < COSMETIC_KEYS.length; i++) {
      const key = COSMETIC_KEYS[i];
      const col = i % cols;
      const row = Math.floor(i / cols);
      const ox = col * cell;
      const oy = row * cell;
      drawProceduralCosmetic(ctx, key, ox + cell / 2, oy + cell / 2, cell * 0.88);
      tex.add(key, 0, ox, oy, cell, cell);
    }
    tex.refresh();
  }

  // src/seabedPainter.ts
  var OUTLINE3 = 1055802;
  function buildSeabedFloraItems(worldWidth, getSeabedY, clamXs) {
    const items = [];
    const palettes = {
      staghorn_coral: [
        { base: 16735882, shade: 12856675, hi: 16757708, glow: 16743136, biolum: true },
        { base: 16747079, shade: 13193764, hi: 16765593, glow: 16758891, biolum: false },
        { base: 10183935, shade: 6435258, hi: 14270463, glow: 13208831, biolum: true },
        { base: 2541529, shade: 1146524, hi: 10418431, glow: 6224127, biolum: true }
      ],
      brain_coral: [
        { base: 16751421, shade: 13196826, hi: 16769172, glow: 16761948, biolum: false },
        { base: 15228318, shade: 10693736, hi: 16759003, glow: 16743129, biolum: true },
        { base: 4573603, shade: 1998955, hi: 11075556, glow: 7077850, biolum: true }
      ],
      sea_anemone: [
        { base: 13131519, shade: 8071608, hi: 15713023, glow: 14912255, biolum: true },
        { base: 16739194, shade: 12529222, hi: 16762060, glow: 16745894, biolum: true },
        { base: 3527878, shade: 1410437, hi: 11796471, glow: 7077866, biolum: true }
      ],
      lush_kelp: [
        { base: 2406509, shade: 1078601, hi: 9240496, glow: 7077816, biolum: false },
        { base: 2009238, shade: 945e3, hi: 8323051, glow: 5896447, biolum: true }
      ],
      sea_fan: [
        { base: 16740956, shade: 12203821, hi: 16762803, glow: 16749688, biolum: false },
        { base: 8154367, shade: 4733109, hi: 13091583, glow: 10390783, biolum: true }
      ]
    };
    let idx = 0;
    const kindOrder = [
      "staghorn_coral",
      "lush_kelp",
      "brain_coral",
      "sea_anemone",
      "sea_fan",
      "lush_kelp",
      "staghorn_coral",
      "brain_coral"
    ];
    for (let x = 68; x < worldWidth - 52; x += 107) {
      const px = x + Math.sin(x * 0.038) * 33;
      if (clamXs.some((cx) => Math.abs(cx - px) < 72)) continue;
      if (px > worldWidth - 40) continue;
      const kind = kindOrder[idx % kindOrder.length];
      const palList = palettes[kind];
      const pal = palList[idx % palList.length];
      const height = kind === "lush_kelp" ? 110 + idx * 31 % 62 : kind === "staghorn_coral" ? 74 + idx * 23 % 34 : kind === "sea_fan" ? 72 + idx * 19 % 28 : kind === "sea_anemone" ? 52 + idx * 17 % 22 : 44 + idx * 13 % 20;
      const width = kind === "brain_coral" ? 76 + idx * 17 % 28 : kind === "staghorn_coral" ? 64 : kind === "sea_fan" ? 62 : kind === "sea_anemone" ? 52 : 32;
      items.push({
        x: px,
        baseY: getSeabedY(px) + 12 + idx % 3 * 4,
        kind,
        height: height * (0.5 + 0.22 * Math.sin(x)),
        width: width * 0.76,
        phase: idx * 0.92,
        swaySpeed: kind === "lush_kelp" ? 1.75 : kind === "sea_anemone" ? 2.25 : kind === "sea_fan" ? 1.3 : kind === "staghorn_coral" ? 0.95 : 0.7,
        swayAmp: kind === "lush_kelp" ? 17 : kind === "sea_anemone" ? 10 : kind === "sea_fan" ? 8.5 : kind === "staghorn_coral" ? 4.2 : 1.5,
        baseColor: pal.base,
        shadeColor: pal.shade,
        highlightColor: pal.hi,
        glowColor: pal.glow,
        biolum: pal.biolum,
        seed: idx * 17 + 7
      });
      idx += 1;
    }
    return items;
  }
  function sampleQuad(x0, y0, cx, cy, x1, y1, steps = 7) {
    const pts = [];
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const inv = 1 - u;
      pts.push({
        x: inv * inv * x0 + 2 * inv * u * cx + u * u * x1,
        y: inv * inv * y0 + 2 * inv * u * cy + u * u * y1
      });
    }
    return pts;
  }
  function strokePolyline(g, pts, width, color, alpha = 1) {
    if (pts.length < 2) return;
    g.lineStyle(width, color, alpha);
    g.beginPath();
    g.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i < pts.length; i++) {
      g.lineTo(pts[i].x, pts[i].y);
    }
    g.strokePath();
  }
  function drawTaperedBranch(g, pts, baseR, tipR, color, alpha = 1) {
    const n = pts.length;
    if (n < 2) return;
    const leftSide = [];
    const rightSide = [];
    for (let i = 0; i < n; i++) {
      const frac = i / (n - 1);
      const r = baseR + (tipR - baseR) * frac;
      const prev = pts[Math.max(0, i - 1)];
      const next = pts[Math.min(n - 1, i + 1)];
      const dx = next.x - prev.x;
      const dy = next.y - prev.y;
      const len = Math.hypot(dx, dy) || 1;
      const nx = -dy / len;
      const ny = dx / len;
      leftSide.push({ x: pts[i].x + nx * r, y: pts[i].y + ny * r });
      rightSide.push({ x: pts[i].x - nx * r, y: pts[i].y - ny * r });
    }
    g.fillStyle(color, alpha);
    g.beginPath();
    g.moveTo(leftSide[0].x, leftSide[0].y);
    for (let i = 1; i < n; i++) g.lineTo(leftSide[i].x, leftSide[i].y);
    for (let i = n - 1; i >= 0; i--) g.lineTo(rightSide[i].x, rightSide[i].y);
    g.closePath();
    g.fillPath();
    g.fillCircle(pts[0].x, pts[0].y, baseR);
    g.fillCircle(pts[n - 1].x, pts[n - 1].y, tipR);
  }
  function drawVolumetricSunRays(g, camScrollX, viewW, viewH, t, dayPhase, beamMult, nightFactor, biomeBeamColor, lowDetail = false) {
    if (wasmRenderSunRays(
      g,
      camScrollX,
      viewW,
      viewH,
      t,
      dayPhase,
      beamMult,
      nightFactor,
      biomeBeamColor,
      lowDetail
    )) {
      return;
    }
    g.clear();
    const isNight = dayPhase === "night";
    const isSunset = dayPhase === "sunset";
    const outerColor = isNight ? 5945599 : isSunset ? 16751181 : biomeBeamColor;
    const coreColor = isNight ? 11922687 : isSunset ? 16769172 : 16776416;
    const intensity = isNight ? Math.max(0.22, 0.36 * (0.65 + 0.35 * nightFactor)) : isSunset ? 0.78 * beamMult : 1 * beamMult;
    const slant = isSunset ? 210 : isNight ? 115 : 155;
    const raySpacing = lowDetail ? Math.max(240, viewW / 3.8) : Math.max(170, viewW / 6.2);
    const rayCount = Math.ceil(viewW / raySpacing) + 2;
    const parallaxOffset = (camScrollX * 0.18 % raySpacing + raySpacing) % raySpacing;
    for (let i = -1; i < rayCount; i++) {
      const idx = i + Math.floor(camScrollX * 0.18 / raySpacing);
      const wave = Math.sin(t * 0.85 + idx * 1.45);
      const shimmer = 0.5 + 0.5 * Math.sin(t * 1.9 + idx * 2.3);
      const topX = i * raySpacing - parallaxOffset + wave * 28;
      const topW = 46 + Math.abs(idx) * 23 % 44 + shimmer * 14;
      const botW = topW * 2.45;
      const botX = topX + slant + Math.sin(t * 0.55 + idx) * 22;
      const rayH = viewH + 40;
      const outerAlpha = (0.065 + shimmer * 0.045) * intensity;
      g.fillStyle(outerColor, outerAlpha);
      g.beginPath();
      g.moveTo(topX - topW * 0.5, -16);
      g.lineTo(topX + topW * 0.5, -16);
      g.lineTo(botX + botW * 0.5, rayH);
      g.lineTo(botX - botW * 0.5, rayH);
      g.closePath();
      g.fillPath();
      const innerAlpha = (0.055 + shimmer * 0.055) * intensity;
      g.fillStyle(coreColor, innerAlpha);
      g.beginPath();
      g.moveTo(topX - topW * 0.22, -16);
      g.lineTo(topX + topW * 0.22, -16);
      g.lineTo(botX + botW * 0.19, rayH * 0.96);
      g.lineTo(botX - botW * 0.19, rayH * 0.96);
      g.closePath();
      g.fillPath();
      if (!lowDetail) {
        const filShift = Math.sin(t * 2.4 + idx * 1.7) * (topW * 0.24);
        g.fillStyle(16777215, (0.045 + shimmer * 0.055) * intensity);
        g.beginPath();
        g.moveTo(topX + filShift - 5, -16);
        g.lineTo(topX + filShift + 5, -16);
        g.lineTo(botX + filShift * 1.8 + 14, rayH * 0.92);
        g.lineTo(botX + filShift * 1.8 - 14, rayH * 0.92);
        g.closePath();
        g.fillPath();
      }
    }
  }
  function drawSeabedFloraAndCaustics(causticsGfx, floraGfx, items, getSeabedY, worldWidth, minX, maxX, t, dayPhase, beamMult, nightFactor, lowDetail = false) {
    if (wasmRenderSeabedCausticsAndFlora(
      causticsGfx,
      floraGfx,
      items,
      worldWidth,
      WORLD_HEIGHT,
      minX,
      maxX,
      t,
      dayPhase,
      beamMult,
      nightFactor,
      lowDetail
    )) {
      return;
    }
    causticsGfx.clear();
    const isNight = dayPhase === "night";
    const isSunset = dayPhase === "sunset";
    const causticAlpha = isNight ? Math.max(0.08, 0.16 * (0.65 + 0.35 * nightFactor)) : Math.max(0.08, 0.3 * beamMult);
    const causticColor = isSunset ? 16765317 : isNight ? 9169151 : 16775888;
    const stepCx = lowDetail ? 144 : 96;
    const startCx = Math.max(40, Math.floor(minX / stepCx) * stepCx);
    for (let x = startCx; x <= Math.min(worldWidth - 40, maxX); x += stepCx) {
      const drift = Math.sin(t * 1.4 + x * 0.014) * 26;
      const cx = x + drift;
      const sy = getSeabedY(cx);
      const pulse = 0.65 + Math.sin(t * 2.3 + x * 0.025) * 0.35;
      const rx = (34 + x * 7 % 26) * (0.88 + pulse * 0.18);
      const ry = 7.5 + x * 3 % 5;
      const py = sy + 18 + x * 11 % 24;
      causticsGfx.fillStyle(causticColor, causticAlpha * pulse * 0.85);
      causticsGfx.fillEllipse(cx, py, rx * 2, ry * 2);
      causticsGfx.lineStyle(2.4, 16777215, causticAlpha * pulse * (isNight ? 0.65 : 0.95));
      causticsGfx.strokeEllipse(cx - 4, py - 2, rx * 1.45, ry * 1.35);
      if (!lowDetail) {
        causticsGfx.fillStyle(731722, 0.09 * (0.6 + nightFactor * 0.4) * (1.15 - pulse * 0.35));
        causticsGfx.fillEllipse(cx + 36, sy + 34 + x * 5 % 18, rx * 1.35, ry * 1.3);
      }
    }
    floraGfx.clear();
    const sunTint = isSunset ? 16765578 : isNight ? 8190207 : 16775620;
    for (const item of items) {
      if (item.x < minX || item.x > maxX) continue;
      const sway = Math.sin(t * item.swaySpeed + item.phase) * item.swayAmp;
      const sway2 = Math.cos(t * (item.swaySpeed * 0.72) + item.phase * 1.4) * (item.swayAmp * 0.45);
      const beamWave = 0.5 + 0.5 * Math.sin(t * 1.45 + item.x * 85e-4);
      const lightIntensity = (0.38 + 0.62 * beamWave) * beamMult;
      const shadowShift = 5 + sway * 0.25;
      floraGfx.fillStyle(1058877, 0.26 + nightFactor * 0.14);
      floraGfx.fillEllipse(item.x + shadowShift, item.baseY + 4, item.width * 1.25, 13);
      if (item.biolum && nightFactor > 0.12) {
        floraGfx.fillStyle(item.glowColor, 0.2 * nightFactor * (0.8 + beamWave * 0.2));
        floraGfx.fillCircle(item.x + sway * 0.35, item.baseY - item.height * 0.45, item.height * 0.62);
      }
      if (item.kind === "brain_coral") {
        drawBrainCoral(floraGfx, item, t, lightIntensity, nightFactor, sunTint, lowDetail);
      } else if (item.kind === "staghorn_coral") {
        drawStaghornCoral(floraGfx, item, sway, sway2, lightIntensity, nightFactor, sunTint, lowDetail);
      } else if (item.kind === "sea_anemone") {
        drawSeaAnemone(floraGfx, item, t, sway, lightIntensity, nightFactor, sunTint, lowDetail);
      } else if (item.kind === "sea_fan") {
        drawSeaFan(floraGfx, item, sway, lightIntensity, nightFactor, sunTint, lowDetail);
      } else {
        drawLushKelp(floraGfx, item, t, sway, sway2, lightIntensity, sunTint, lowDetail);
      }
    }
  }
  function drawBrainCoral(g, item, t, lightIntensity, nightFactor, sunTint, lowDetail = false) {
    const breathe = 1 + Math.sin(t * 1.6 + item.phase) * 0.025;
    const rx = item.width * 0.5 * breathe;
    const ry = item.height * 0.72 * (2 - breathe);
    const cx = item.x;
    const cy = item.baseY - ry * 0.32;
    const lobes = [
      { x: cx - rx * 0.52, y: cy + ry * 0.14, rx: rx * 0.52, ry: ry * 0.68 },
      { x: cx + rx * 0.52, y: cy + ry * 0.18, rx: rx * 0.48, ry: ry * 0.62 },
      { x: cx, y: cy - ry * 0.06, rx: rx * 0.74, ry: ry * 0.88 }
    ];
    g.fillStyle(OUTLINE3, 1);
    for (const l of lobes) {
      g.fillEllipse(l.x, l.y, l.rx * 2 + 6, l.ry * 2 + 6);
    }
    g.fillStyle(item.shadeColor, 1);
    for (const l of lobes) {
      g.fillEllipse(l.x, l.y, l.rx * 2, l.ry * 2);
    }
    g.fillStyle(item.baseColor, 1);
    for (const l of lobes) {
      g.fillEllipse(l.x - 1.5, l.y - 3.5, l.rx * 1.88, l.ry * 1.82);
    }
    g.fillStyle(item.highlightColor, 0.52 + lightIntensity * 0.34);
    g.fillEllipse(cx - rx * 0.14, cy - ry * 0.44, rx * 0.85, ry * 0.48);
    if (!lowDetail && lightIntensity > 0.5) {
      g.fillStyle(sunTint, (lightIntensity - 0.45) * 0.42);
      g.fillEllipse(cx - rx * 0.18, cy - ry * 0.52, rx * 0.52, ry * 0.26);
    }
    const gSteps = lowDetail ? 3 : 6;
    const grooves = lowDetail ? [
      sampleQuad(cx - rx * 0.55, cy + ry * 0.08, cx - rx * 0.2, cy - ry * 0.25, cx + rx * 0.05, cy + ry * 0.04, gSteps),
      sampleQuad(cx - rx * 0.15, cy - ry * 0.44, cx + rx * 0.16, cy - ry * 0.62, cx + rx * 0.42, cy - ry * 0.22, gSteps),
      sampleQuad(cx - rx * 0.34, cy - ry * 0.2, cx + rx * 0.04, cy - ry * 0.04, cx + rx * 0.48, cy + ry * 0.16, gSteps)
    ] : [
      sampleQuad(cx - rx * 0.55, cy + ry * 0.08, cx - rx * 0.2, cy - ry * 0.25, cx + rx * 0.05, cy + ry * 0.04, gSteps),
      sampleQuad(cx - rx * 0.15, cy - ry * 0.44, cx + rx * 0.16, cy - ry * 0.62, cx + rx * 0.42, cy - ry * 0.22, gSteps),
      sampleQuad(cx - rx * 0.34, cy - ry * 0.2, cx + rx * 0.04, cy - ry * 0.04, cx + rx * 0.48, cy + ry * 0.16, gSteps),
      sampleQuad(cx - rx * 0.62, cy + ry * 0.28, cx - rx * 0.35, cy + ry * 0.12, cx - rx * 0.1, cy + ry * 0.32, 5),
      sampleQuad(cx + rx * 0.1, cy + ry * 0.28, cx + rx * 0.35, cy + ry * 0.14, cx + rx * 0.58, cy + ry * 0.3, 5)
    ];
    for (const pts of grooves) {
      strokePolyline(g, pts, 4.2, item.shadeColor, 0.85);
      if (!lowDetail) {
        strokePolyline(
          g,
          pts.map((p) => ({ x: p.x, y: p.y - 2.2 })),
          1.8,
          item.biolum && nightFactor > 0.25 ? item.glowColor : item.highlightColor,
          0.55 + nightFactor * 0.35
        );
      }
    }
  }
  function drawStaghornCoral(g, item, sway, sway2, lightIntensity, nightFactor, sunTint, lowDetail = false) {
    const bx = item.x;
    const by = item.baseY + 2;
    const h = item.height;
    const flip = item.seed % 2 === 0 ? 1 : -1;
    const steps = lowDetail ? 4 : 7;
    const trunkMidX = bx - flip * 8 + sway2 * 0.45;
    const trunkMidY = by - h * 0.46;
    const rightForkX = bx + flip * 16 + sway * 0.35;
    const rightForkY = by - h * 0.34;
    const leftForkX = bx - flip * 20 + sway * 0.45;
    const leftForkY = by - h * 0.56;
    const branches = [
      {
        pts: sampleQuad(bx, by, trunkMidX, trunkMidY, bx - flip * 6 + sway, by - h, steps),
        r0: 10.2,
        r1: 4.6
      },
      {
        pts: sampleQuad(bx - flip * 3, by - h * 0.14, leftForkX, leftForkY + 6, bx - flip * 36 + sway * 0.85, by - h * 0.72, steps),
        r0: 8,
        r1: 4.2
      },
      {
        pts: sampleQuad(leftForkX, leftForkY, bx - flip * 24 + sway * 0.7, by - h * 0.74, bx - flip * 20 + sway * 0.95, by - h * 0.9, steps),
        r0: 5.5,
        r1: 3.5
      },
      {
        pts: sampleQuad(bx + flip * 4, by - h * 0.08, rightForkX, rightForkY, bx + flip * 34 + sway * 0.75, by - h * 0.62, steps),
        r0: 8.4,
        r1: 4.3
      },
      {
        pts: sampleQuad(rightForkX, rightForkY, bx + flip * 14 + sway * 0.55, by - h * 0.6, bx + flip * 18 + sway * 0.88, by - h * 0.84, steps),
        r0: 5.8,
        r1: 3.6
      },
      ...lowDetail ? [] : [
        {
          pts: sampleQuad(trunkMidX, trunkMidY - h * 0.14, bx + flip * 6 + sway * 0.6, by - h * 0.72, bx + flip * 8 + sway * 0.9, by - h * 0.82, steps),
          r0: 5,
          r1: 3.2
        }
      ]
    ];
    for (const br of branches) {
      drawTaperedBranch(g, br.pts, br.r0 + 3, br.r1 + 2.8, OUTLINE3, 1);
    }
    g.fillStyle(OUTLINE3, 1);
    g.fillEllipse(bx, by - 2, 34, 15);
    if (!lowDetail) {
      for (const br of branches) {
        drawTaperedBranch(g, br.pts, br.r0, br.r1, item.shadeColor, 1);
      }
      g.fillStyle(item.shadeColor, 1);
      g.fillEllipse(bx, by - 2, 28, 11);
    }
    for (const br of branches) {
      const shifted = lowDetail ? br.pts : br.pts.map((p) => ({ x: p.x - 1.5, y: p.y - 1.5 }));
      drawTaperedBranch(g, shifted, br.r0 * 0.85, br.r1 * 0.85, item.baseColor, 1);
    }
    for (const br of branches) {
      const tip = br.pts[br.pts.length - 1];
      const mid = br.pts[Math.floor(br.pts.length * 0.55)];
      g.fillStyle(
        item.biolum && nightFactor > 0.25 ? item.glowColor : item.highlightColor,
        0.55 + lightIntensity * 0.35 + nightFactor * 0.25
      );
      g.fillCircle(tip.x - 1, tip.y - 1, br.r1 * 0.62);
      if (!lowDetail) {
        g.fillStyle(sunTint, 0.25 + lightIntensity * 0.42);
        g.fillCircle(mid.x - 1.8, mid.y - 1.2, br.r0 * 0.26);
      }
    }
  }
  function drawSeaAnemone(g, item, t, sway, lightIntensity, nightFactor, sunTint, lowDetail = false) {
    const bx = item.x;
    const by = item.baseY + 2;
    const h = item.height;
    const tentacleCount = lowDetail ? 5 : 7;
    const steps = lowDetail ? 3 : 6;
    const tentacles = [];
    for (let i = 0; i < tentacleCount; i++) {
      const u = i / (tentacleCount - 1) * 2 - 1;
      const baseOff = u * 16;
      const tSway = sway * (0.75 + 0.35 * Math.sin(i * 1.7 + t * 2.1)) + Math.sin(t * 2.8 + item.phase + i) * 5;
      const th = h * (0.76 + (1 - Math.abs(u)) * 0.32);
      const tipX = bx + u * 28 + tSway;
      const tipY = by - th;
      const ctrlX = bx + baseOff + u * 10 + tSway * 0.35;
      const ctrlY = by - th * 0.52;
      tentacles.push({
        pts: sampleQuad(bx + baseOff, by - 8, ctrlX, ctrlY, tipX, tipY, steps),
        r0: 5,
        r1: 3.4
      });
    }
    for (const tn of tentacles) {
      drawTaperedBranch(g, tn.pts, tn.r0 + 2.6, tn.r1 + 2.5, OUTLINE3, 1);
    }
    for (const tn of tentacles) {
      if (!lowDetail) {
        drawTaperedBranch(g, tn.pts, tn.r0, tn.r1, item.shadeColor, 1);
      }
      const shifted = lowDetail ? tn.pts : tn.pts.map((p) => ({ x: p.x - 1, y: p.y - 1 }));
      drawTaperedBranch(g, shifted, tn.r0 * 0.85, tn.r1 * 0.85, item.baseColor, 1);
      const tip = tn.pts[tn.pts.length - 1];
      g.fillStyle(OUTLINE3, 1);
      g.fillCircle(tip.x, tip.y, 5.8);
      g.fillStyle(item.biolum && nightFactor > 0.2 ? item.glowColor : item.highlightColor, 1);
      g.fillCircle(tip.x, tip.y, 3.8);
      if (!lowDetail) {
        g.fillStyle(16777215, 0.72 + lightIntensity * 0.25);
        g.fillCircle(tip.x - 1, tip.y - 1, 1.5);
      }
    }
    g.fillStyle(OUTLINE3, 1);
    g.fillEllipse(bx, by - 6, 44, 24);
    g.fillStyle(item.shadeColor, 1);
    g.fillEllipse(bx, by - 6, 38, 18);
    g.fillStyle(item.baseColor, 1);
    g.fillEllipse(bx - 1, by - 8, 34, 14);
    if (!lowDetail) {
      g.fillStyle(sunTint, 0.28 + lightIntensity * 0.35);
      g.fillEllipse(bx - 5, by - 10, 14, 5);
    }
  }
  function drawSeaFan(g, item, sway, lightIntensity, nightFactor, sunTint, lowDetail = false) {
    const bx = item.x;
    const by = item.baseY + 2;
    const h = item.height;
    const steps = lowDetail ? 3 : 6;
    const ribs = [];
    for (let r = -2; r <= 2; r++) {
      const spread = r * 14;
      const rh = h * (1 - Math.abs(r) * 0.11);
      const tipX = bx + spread * 1.45 + sway;
      const tipY = by - rh;
      const ctrlX = bx + spread * 0.55 + sway * 0.42;
      const ctrlY = by - rh * 0.55;
      ribs.push(sampleQuad(bx, by, ctrlX, ctrlY, tipX, tipY, steps));
    }
    for (const pts of ribs) {
      drawTaperedBranch(g, pts, 5.6, 3.6, OUTLINE3, 1);
    }
    const crossIndices = lowDetail ? [2] : [2, 4];
    for (let i = 0; i < ribs.length - 1; i++) {
      for (const k of crossIndices) {
        const a = ribs[i][k];
        const b = ribs[i + 1][k];
        g.lineStyle(5.2, OUTLINE3, 1);
        g.lineBetween(a.x, a.y, b.x, b.y);
      }
    }
    for (const pts of ribs) {
      drawTaperedBranch(g, pts, 3.6, 2.1, item.baseColor, 1);
    }
    for (let i = 0; i < ribs.length - 1; i++) {
      for (const k of crossIndices) {
        const a = ribs[i][k];
        const b = ribs[i + 1][k];
        g.lineStyle(2.4, item.highlightColor, 0.92);
        g.lineBetween(a.x, a.y, b.x, b.y);
      }
    }
    for (const pts of ribs) {
      const tip = pts[pts.length - 1];
      g.fillStyle(
        item.biolum && nightFactor > 0.25 ? item.glowColor : sunTint,
        0.55 + lightIntensity * 0.4
      );
      g.fillCircle(tip.x, tip.y, 3.2);
    }
  }
  function drawLushKelp(g, item, t, sway, sway2, lightIntensity, sunTint, lowDetail = false) {
    const segs = lowDetail ? 3 : 5;
    const leafSteps = lowDetail ? 3 : 5;
    const pts = [];
    for (let s = 0; s <= segs; s++) {
      const frac = s / segs;
      const wave = Math.sin(t * item.swaySpeed + item.phase - frac * 2.1) * item.swayAmp * frac;
      const bend = frac * frac * sway * 0.55 + wave + Math.sin(frac * Math.PI) * sway2 * 0.35;
      pts.push({
        x: item.x + bend,
        y: item.baseY - item.height * frac
      });
    }
    for (let s = 1; s <= segs; s++) {
      const p = pts[s];
      const side = s % 2 === 0 ? 1 : -1;
      const leafLen = (22 + (segs - s) * 3.5) * (s === segs ? 0.8 : 1);
      const droop = Math.sin(t * 2.4 + item.phase + s) * 4;
      const tipX = p.x + side * leafLen + sway * 0.22;
      const tipY = p.y - 8 + droop;
      const ctrlX = p.x + side * leafLen * 0.55;
      const ctrlY = p.y - 12 + droop * 0.5;
      const leafPts = sampleQuad(p.x, p.y, ctrlX, ctrlY, tipX, tipY, leafSteps);
      drawTaperedBranch(g, leafPts, 5.8, 2.4, OUTLINE3, 1);
      if (!lowDetail) {
        drawTaperedBranch(g, leafPts, 3.6, 1.3, item.shadeColor, 1);
        const hiPts = leafPts.map((pt) => ({ x: pt.x, y: pt.y - 1.2 }));
        drawTaperedBranch(g, hiPts, 2.9, 1, item.baseColor, 1);
        if (lightIntensity > 0.45) {
          strokePolyline(g, hiPts.slice(1, 5), 1.8, sunTint, (lightIntensity - 0.4) * 0.65);
        }
      } else {
        drawTaperedBranch(g, leafPts, 3.4, 1.2, item.baseColor, 1);
      }
    }
    drawTaperedBranch(g, pts, 5.5, 2.6, OUTLINE3, 1);
    drawTaperedBranch(g, pts, 3.3, 1.4, item.baseColor, 1);
    if (!lowDetail) {
      strokePolyline(
        g,
        pts.map((p) => ({ x: p.x - 1, y: p.y })),
        1.5,
        item.highlightColor,
        0.55 + lightIntensity * 0.35
      );
    }
  }

  // src/gameModes.ts
  var DAILY_LEVEL_ID = 900;
  var ENDLESS_LEVEL_ID = 901;
  function hashDateKey(dateKey) {
    let h = 2166136261 >>> 0;
    for (let i = 0; i < dateKey.length; i++) {
      h ^= dateKey.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }
  function mulberry32(seed) {
    let a = seed >>> 0;
    return () => {
      a = a + 1831565813 >>> 0;
      let t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  function getTodayDateKey() {
    const now = /* @__PURE__ */ new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, "0");
    const d = String(now.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
  }
  var DAILY_MODIFIERS = [
    {
      id: "turbo_tides",
      name: "TURBO TIDES",
      badgeColor: "#4EE1FF",
      description: "High-speed currents! +25% swim speed & faster predators, +35% score.",
      playerSpeedMult: 1.25,
      predatorSpeedMult: 1.22,
      predatorBonusCount: 1,
      scoreMult: 1.35,
      growthMult: 1,
      pearlBonusMult: 1.25,
      whirlpoolMult: 0.78,
      subMult: 1,
      goalMult: 1.12
    },
    {
      id: "predator_frenzy",
      name: "PREDATOR FRENZY",
      badgeColor: "#FF5C8A",
      description: "Apex hunters swarm the reef! Extra predators & sharks, +50% score.",
      playerSpeedMult: 1.05,
      predatorSpeedMult: 1.18,
      predatorBonusCount: 2,
      scoreMult: 1.5,
      growthMult: 1.05,
      pearlBonusMult: 1.4,
      whirlpoolMult: 0.9,
      subMult: 0.9,
      goalMult: 1.05
    },
    {
      id: "pearl_storm",
      name: "PEARL STORM",
      badgeColor: "#FFE047",
      description: "Shimmering pearl currents! 2x pearl drops & brisk growth target.",
      playerSpeedMult: 1.08,
      predatorSpeedMult: 1.08,
      predatorBonusCount: 1,
      scoreMult: 1.25,
      growthMult: 1,
      pearlBonusMult: 2,
      whirlpoolMult: 0.85,
      subMult: 1,
      goalMult: 1.18
    },
    {
      id: "giant_appetite",
      name: "GIANT APPETITE",
      badgeColor: "#6BFF8A",
      description: "Feast big! Higher growth goal, +25% growth per fish & bigger combos.",
      playerSpeedMult: 1.04,
      predatorSpeedMult: 1.12,
      predatorBonusCount: 1,
      scoreMult: 1.4,
      growthMult: 1.25,
      pearlBonusMult: 1.3,
      whirlpoolMult: 0.92,
      subMult: 0.92,
      goalMult: 1.45
    },
    {
      id: "hazard_gauntlet",
      name: "HAZARD GAUNTLET",
      badgeColor: "#FF9E3D",
      description: "Frequent whirlpools & depth-charge subs! Dodge hazards for +60% score.",
      playerSpeedMult: 1.1,
      predatorSpeedMult: 1.1,
      predatorBonusCount: 1,
      scoreMult: 1.6,
      growthMult: 1,
      pearlBonusMult: 1.5,
      whirlpoolMult: 0.62,
      subMult: 0.65,
      goalMult: 1.08
    },
    {
      id: "glass_cannon",
      name: "GLASS CANNON",
      badgeColor: "#D094FF",
      description: "Only 2 Hearts, but 2x Score & +20% swim speed! High risk, huge reward.",
      playerSpeedMult: 1.2,
      predatorSpeedMult: 1.15,
      predatorBonusCount: 1,
      scoreMult: 2,
      growthMult: 1.1,
      pearlBonusMult: 1.6,
      whirlpoolMult: 0.85,
      subMult: 0.85,
      maxLivesOverride: 2,
      goalMult: 1
    }
  ];
  var DAILY_ADJECTIVES = [
    "Tidal",
    "Sunlit",
    "Riptide",
    "Gilded",
    "Abyssal",
    "Emerald",
    "Crimson",
    "Starlight",
    "Tempest",
    "Sovereign"
  ];
  var DAILY_NOUNS = [
    "Gauntlet",
    "Current",
    "Frenzy",
    "Run",
    "Dive",
    "Surge",
    "Reef Trial",
    "Odyssey"
  ];
  var DAILY_CACHE = /* @__PURE__ */ new Map();
  function getDailyChallenge(dateKey = getTodayDateKey()) {
    const cached = DAILY_CACHE.get(dateKey);
    if (cached) return cached;
    const seed = hashDateKey(`chomp_daily_${dateKey}`);
    const rng = mulberry32(seed);
    const mapIdx = Math.floor(rng() * STORY_MAPS.length);
    const mapCfg = STORY_MAPS[mapIdx] ?? STORY_MAPS[0];
    const modIdx = Math.floor(rng() * DAILY_MODIFIERS.length);
    const mod = DAILY_MODIFIERS[modIdx] ?? DAILY_MODIFIERS[0];
    const adj = DAILY_ADJECTIVES[Math.floor(rng() * DAILY_ADJECTIVES.length)];
    const noun = DAILY_NOUNS[Math.floor(rng() * DAILY_NOUNS.length)];
    const stageTitle = `${adj} ${noun}`;
    const baseGoal = Math.round((460 + Math.floor(rng() * 180)) * mod.goalMult);
    const baseWhirlpool = Math.max(5.8, (11.5 - rng() * 2.5) * mod.whirlpoolMult);
    const baseSub = Math.max(6.8, (13 - rng() * 2.5) * mod.subMult);
    const maxPredators = Math.min(7, 3 + Math.floor(rng() * 2) + mod.predatorBonusCount);
    const s1 = Math.round(1400 * mod.scoreMult);
    const s2 = Math.round(s1 * 1.9);
    const s3 = Math.round(s1 * 3.1);
    const level = {
      id: DAILY_LEVEL_ID,
      mapId: mapCfg.mapId,
      stageIndex: 1,
      name: `Daily: ${stageTitle}`,
      biome: mapCfg.title,
      story: `DAILY CHALLENGE (${dateKey}) \u2022 ${mod.name}: ${mod.description}`,
      cutsceneScene: "daily",
      cutsceneBeats: [],
      goalGrowth: baseGoal,
      mapX: 0.5,
      mapY: 0.5,
      bgTextureKey: mapCfg.bgTextureKey,
      farTint: mapCfg.farTint,
      midTint: mapCfg.midTint,
      midAlpha: mapCfg.midAlpha,
      beamColor: mapCfg.beamColor,
      bubbleTint: mapCfg.bubbleTint,
      biomeFish: mapCfg.biomeFish,
      allowBreach: mapCfg.allowBreach,
      hasShipwreckProp: mapCfg.hasShipwreckProp,
      hasThermalVents: mapCfg.hasThermalVents,
      whirlpoolInterval: baseWhirlpool,
      subInterval: baseSub,
      powerupInterval: 10.2,
      maxPredators,
      hasSharks: true,
      badgeColor: mod.badgeColor,
      starThresholds: [s1, s2, s3]
    };
    const config = {
      dateKey,
      seed,
      title: stageTitle,
      biomeTitle: mapCfg.title,
      mapId: mapCfg.mapId,
      modifierId: mod.id,
      modifierName: mod.name,
      modifierDesc: mod.description,
      badgeColor: mod.badgeColor,
      pearlReward: 15,
      growthPearlReward: 2,
      playerSpeedMult: mod.playerSpeedMult,
      predatorSpeedMult: mod.predatorSpeedMult,
      scoreMult: mod.scoreMult,
      growthMult: mod.growthMult,
      pearlBonusMult: mod.pearlBonusMult,
      maxLivesOverride: mod.maxLivesOverride,
      level
    };
    DAILY_CACHE.set(dateKey, config);
    return config;
  }
  var ENDLESS_WAVE_TITLES = [
    "Sunlit Warmup",
    "Rising Currents",
    "Hunter Patrol",
    "Shark Territory",
    "BOSS WAVE: APEX CLASH",
    "Whirlpool Surge",
    "Deep Ambush",
    "Submarine Sweep",
    "Abyssal Frenzy",
    "BOSS WAVE: LEVIATHAN"
  ];
  function getEndlessWaveConfig(wave) {
    const w = Math.max(1, Math.floor(wave));
    const mapIdx = (w - 1) % STORY_MAPS.length;
    const mapCfg = STORY_MAPS[mapIdx] ?? STORY_MAPS[0];
    const isBossWave = w % 5 === 0;
    const title = isBossWave ? `BOSS WAVE ${w}: ${mapCfg.boss.name}` : ENDLESS_WAVE_TITLES[(w - 1) % ENDLESS_WAVE_TITLES.length];
    return {
      wave: w,
      title,
      mapId: mapCfg.mapId,
      biomeTitle: mapCfg.title,
      fishQuota: isBossWave ? 8 + Math.min(20, w) : 10 + w * 3,
      maxPredators: Math.min(8, 1 + Math.floor(w * 0.75)),
      hasSharks: w >= 3,
      whirlpoolInterval: w >= 2 ? Math.max(5, 13 - w * 0.65) : 0,
      subInterval: w >= 4 ? Math.max(6.2, 14.5 - (w - 3) * 0.75) : 0,
      predatorSpeedMult: 1 + Math.min(0.55, (w - 1) * 0.055),
      predatorDetectMult: 1 + Math.min(0.5, (w - 1) * 0.045),
      predatorSpawnBias: Math.min(0.28, (w - 1) * 0.028),
      isBossWave,
      boss: isBossWave ? {
        ...mapCfg.boss,
        maxHp: Math.min(9, 4 + Math.floor(w / 5)),
        patrolSpeed: Math.round(mapCfg.boss.patrolSpeed * (1 + Math.min(0.35, w * 0.02))),
        chargeSpeed: Math.round(mapCfg.boss.chargeSpeed * (1 + Math.min(0.3, w * 0.018)))
      } : void 0,
      pearlBonus: isBossWave ? 8 : 2 + Math.floor(w / 3)
    };
  }
  function buildEndlessLevelConfig(wave) {
    const wCfg = getEndlessWaveConfig(wave);
    const mapCfg = STORY_MAPS[(wCfg.mapId - 1) % STORY_MAPS.length] ?? STORY_MAPS[0];
    return {
      id: ENDLESS_LEVEL_ID,
      mapId: mapCfg.mapId,
      stageIndex: wave,
      name: `Endless Wave ${wave}`,
      biome: mapCfg.title,
      story: "Survive escalating ocean waves and climb the Endless leaderboard!",
      cutsceneScene: "endless",
      cutsceneBeats: [],
      goalGrowth: 999999,
      mapX: 0.5,
      mapY: 0.5,
      bgTextureKey: mapCfg.bgTextureKey,
      farTint: mapCfg.farTint,
      midTint: mapCfg.midTint,
      midAlpha: mapCfg.midAlpha,
      beamColor: mapCfg.beamColor,
      bubbleTint: mapCfg.bubbleTint,
      biomeFish: mapCfg.biomeFish,
      boss: wCfg.boss,
      allowBreach: mapCfg.allowBreach,
      hasShipwreckProp: mapCfg.hasShipwreckProp,
      hasThermalVents: mapCfg.hasThermalVents,
      whirlpoolInterval: wCfg.whirlpoolInterval,
      subInterval: wCfg.subInterval,
      powerupInterval: Math.max(8.5, 11.2 - Math.min(2.2, wave * 0.12)),
      maxPredators: wCfg.maxPredators,
      hasSharks: wCfg.hasSharks,
      badgeColor: "#FF6B4A",
      starThresholds: [2e3, 5e3, 1e4]
    };
  }
  function getDifficultyProfile(level, mode, endlessWave, daily) {
    if (mode === "endless") {
      const w = getEndlessWaveConfig(endlessWave);
      return {
        predatorSpeedMult: w.predatorSpeedMult,
        predatorDetectMult: w.predatorDetectMult,
        predatorTurnAgility: Math.min(7.2, 4.4 + (endlessWave - 1) * 0.24),
        predatorSpawnBias: w.predatorSpawnBias,
        maxWhirlpools: endlessWave >= 6 ? 3 : 2,
        maxSubmarines: endlessWave >= 8 ? 2 : 1,
        maxSwoopers: endlessWave >= 5 ? 3 : 2,
        playerSpeedMult: 1,
        scoreMult: 1 + Math.min(1.5, (endlessWave - 1) * 0.1),
        growthMult: 1,
        pearlBonusMult: 1
      };
    }
    if (mode === "daily" && daily) {
      return {
        predatorSpeedMult: 1.12 * daily.predatorSpeedMult,
        predatorDetectMult: 1.16,
        predatorTurnAgility: 5.5,
        predatorSpawnBias: 0.12,
        maxWhirlpools: daily.modifierId === "hazard_gauntlet" ? 3 : 2,
        maxSubmarines: daily.modifierId === "hazard_gauntlet" ? 2 : 1,
        maxSwoopers: 2,
        playerSpeedMult: daily.playerSpeedMult,
        scoreMult: daily.scoreMult,
        growthMult: daily.growthMult,
        pearlBonusMult: daily.pearlBonusMult
      };
    }
    if (level.id === 1) {
      return {
        predatorSpeedMult: 0.84,
        predatorDetectMult: 0.76,
        predatorTurnAgility: 3.9,
        predatorSpawnBias: 0,
        maxWhirlpools: 1,
        maxSubmarines: 1,
        maxSwoopers: 1,
        playerSpeedMult: 1,
        scoreMult: 1,
        growthMult: 1,
        pearlBonusMult: 1
      };
    }
    const mapNorm = Math.max(0, Math.min(1, (Math.max(1, level.mapId) - 1) / 11));
    const stageNorm = Math.max(0, Math.min(1, (Math.max(1, level.stageIndex) - 1) / 6));
    const combined = Math.min(1, mapNorm * 0.82 + stageNorm * 0.18);
    return {
      predatorSpeedMult: 0.96 + combined * 0.38,
      // 0.96x -> 1.34x
      predatorDetectMult: 0.95 + combined * 0.42,
      // 0.95x -> 1.37x
      predatorTurnAgility: 4.3 + combined * 2.5,
      // 4.3 -> 6.8
      predatorSpawnBias: combined * 0.2,
      // +0% -> +20% predator spawn pressure
      maxWhirlpools: level.mapId >= 7 ? 3 : 2,
      maxSubmarines: level.mapId >= 9 ? 2 : 1,
      maxSwoopers: level.mapId >= 6 ? 3 : 2,
      playerSpeedMult: 1,
      scoreMult: 1,
      growthMult: 1,
      pearlBonusMult: 1
    };
  }

  // src/scenes/DailyChallengeOverlay.ts
  var DailyChallengeOverlay = class {
    root;
    styleEl;
    datePillEl;
    stageTitleEl;
    biomeEl;
    modBadgeEl;
    modDescEl;
    statsGridEl;
    statusBannerEl;
    playBtn;
    save;
    callbacks;
    visible = false;
    activeDaily;
    constructor(initialSave, callbacks) {
      this.save = initialSave;
      this.callbacks = callbacks;
      this.activeDaily = getDailyChallenge();
      this.styleEl = document.createElement("style");
      this.styleEl.textContent = `
      .chomp-daily-backdrop {
        position: fixed;
        inset: 0;
        z-index: 925;
        display: none;
        align-items: center;
        justify-content: center;
        background: rgba(5, 22, 42, 0.78);
        padding: 14px;
        font-family: 'VarelaRound', sans-serif;
        pointer-events: auto;
      }
      .chomp-daily-backdrop.open { display: flex; }
      .chomp-daily-modal {
        width: min(560px, 100%);
        max-height: min(620px, 94dvh);
        background:
          repeating-linear-gradient(
            180deg,
            rgba(62, 30, 12, 0.14) 0px,
            rgba(62, 30, 12, 0.14) 3px,
            transparent 3px,
            transparent 26px
          ),
          linear-gradient(180deg, #9a6032 0%, #6f3f1d 100%);
        border: 5px solid #2e1608;
        border-radius: 22px;
        box-shadow: 0 12px 0 #200e04, inset 0 4px 0 rgba(255, 224, 178, 0.28);
        display: flex;
        flex-direction: column;
        overflow: hidden;
        color: #fff6e5;
      }
      .chomp-daily-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        padding: 12px 16px;
        background: linear-gradient(180deg, #b5733c 0%, #864d24 100%);
        border-bottom: 4px solid #2e1608;
      }
      .chomp-daily-title {
        font-family: 'LilitaOne', sans-serif;
        font-size: clamp(20px, 4vw, 29px);
        color: #FFE66B;
        text-shadow: 0 3px 0 #2e1608, -2px -2px 0 #2e1608, 2px -2px 0 #2e1608, -2px 2px 0 #2e1608, 2px 2px 0 #2e1608;
      }
      .chomp-daily-close {
        font-family: 'LilitaOne', sans-serif;
        font-size: 17px;
        color: #fff;
        background: linear-gradient(180deg, #e05246 0%, #a82c22 100%);
        border: 3.5px solid #2e1608;
        border-radius: 12px;
        padding: 5px 14px;
        cursor: pointer;
        box-shadow: 0 4px 0 #2e1608;
        text-shadow: 0 2px 0 #2e1608;
      }
      .chomp-daily-body {
        padding: 14px 18px 18px;
        display: flex;
        flex-direction: column;
        gap: 11px;
        overflow-y: auto;
      }
      .chomp-daily-toprow {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        flex-wrap: wrap;
      }
      .chomp-daily-date {
        font-family: 'LilitaOne', sans-serif;
        font-size: 13px;
        padding: 4px 11px;
        border-radius: 999px;
        background: #3d210f;
        border: 2.5px solid #2e1608;
        color: #9BF9FF;
      }
      .chomp-daily-stage-card {
        background: radial-gradient(circle at 50% 20%, #146394 0%, #092f52 100%);
        border: 3.5px solid #2e1608;
        border-radius: 16px;
        padding: 13px 15px;
        display: flex;
        flex-direction: column;
        gap: 7px;
        box-shadow: inset 0 3px 10px rgba(0, 0, 0, 0.35);
      }
      .chomp-daily-stage-name {
        font-family: 'LilitaOne', sans-serif;
        font-size: 24px;
        color: #FFE66B;
        text-shadow: 0 2.5px 0 #0b2340;
      }
      .chomp-daily-biome {
        font-family: 'LilitaOne', sans-serif;
        font-size: 14px;
        color: #9BF9FF;
      }
      .chomp-daily-mod-badge {
        align-self: flex-start;
        font-family: 'LilitaOne', sans-serif;
        font-size: 13px;
        padding: 3px 11px;
        border-radius: 999px;
        border: 2.5px solid #2e1608;
        color: #0b2340;
      }
      .chomp-daily-mod-desc {
        font-size: 13.5px;
        line-height: 1.38;
        color: #eef9ff;
      }
      .chomp-daily-stats {
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 8px;
      }
      .chomp-daily-stat {
        background: rgba(46, 22, 8, 0.42);
        border: 2.5px solid #2e1608;
        border-radius: 12px;
        padding: 8px 6px;
        text-align: center;
      }
      .chomp-daily-stat-lbl {
        font-family: 'LilitaOne', sans-serif;
        font-size: 11px;
        color: #ffd88a;
      }
      .chomp-daily-stat-val {
        font-family: 'LilitaOne', sans-serif;
        font-size: 16px;
        color: #ffffff;
        margin-top: 2px;
      }
      .chomp-daily-status {
        font-family: 'LilitaOne', sans-serif;
        font-size: 14px;
        text-align: center;
        padding: 7px 10px;
        border-radius: 11px;
        border: 2.5px solid #2e1608;
        background: #3d210f;
        color: #FFE047;
      }
      .chomp-daily-status.done {
        background: #1b6636;
        color: #b8ffcb;
      }
      .chomp-daily-play {
        width: 100%;
        font-family: 'LilitaOne', sans-serif;
        font-size: 23px;
        padding: 12px 16px;
        border-radius: 14px;
        border: 4px solid #2e1608;
        background: linear-gradient(180deg, #4ce072 0%, #239945 100%);
        color: #ffffff;
        text-shadow: 0 2.5px 0 #1b4d25;
        box-shadow: 0 5px 0 #2e1608;
        cursor: pointer;
        transition: transform 0.1s ease;
      }
      .chomp-daily-play:hover { transform: scale(1.02); }
      .chomp-daily-play:active { transform: translateY(2px) scale(0.98); }
      @media (max-width: 520px) {
        .chomp-daily-stats { grid-template-columns: 1fr; }
      }
    `;
      document.head.appendChild(this.styleEl);
      this.root = document.createElement("div");
      this.root.className = "chomp-daily-backdrop";
      this.root.setAttribute("role", "dialog");
      this.root.setAttribute("aria-label", "Daily Challenge Stage");
      const modal = document.createElement("div");
      modal.className = "chomp-daily-modal";
      const header = document.createElement("div");
      header.className = "chomp-daily-header";
      const title = document.createElement("div");
      title.className = "chomp-daily-title";
      title.textContent = "DAILY CHALLENGE";
      const closeBtn = document.createElement("button");
      closeBtn.className = "chomp-daily-close";
      closeBtn.textContent = "CLOSE";
      closeBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        this.close();
        this.callbacks.onClose();
      });
      header.append(title, closeBtn);
      const body = document.createElement("div");
      body.className = "chomp-daily-body";
      const topRow = document.createElement("div");
      topRow.className = "chomp-daily-toprow";
      this.datePillEl = document.createElement("span");
      this.datePillEl.className = "chomp-daily-date";
      topRow.appendChild(this.datePillEl);
      const stageCard = document.createElement("div");
      stageCard.className = "chomp-daily-stage-card";
      this.stageTitleEl = document.createElement("div");
      this.stageTitleEl.className = "chomp-daily-stage-name";
      this.biomeEl = document.createElement("div");
      this.biomeEl.className = "chomp-daily-biome";
      this.modBadgeEl = document.createElement("span");
      this.modBadgeEl.className = "chomp-daily-mod-badge";
      this.modDescEl = document.createElement("div");
      this.modDescEl.className = "chomp-daily-mod-desc";
      stageCard.append(this.stageTitleEl, this.biomeEl, this.modBadgeEl, this.modDescEl);
      this.statsGridEl = document.createElement("div");
      this.statsGridEl.className = "chomp-daily-stats";
      this.statusBannerEl = document.createElement("div");
      this.statusBannerEl.className = "chomp-daily-status";
      this.playBtn = document.createElement("button");
      this.playBtn.type = "button";
      this.playBtn.className = "chomp-daily-play";
      this.playBtn.textContent = "DIVE INTO DAILY STAGE!";
      this.playBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        this.close();
        this.callbacks.onStartDaily(this.activeDaily);
      });
      body.append(topRow, stageCard, this.statsGridEl, this.statusBannerEl, this.playBtn);
      modal.append(header, body);
      this.root.appendChild(modal);
      this.root.addEventListener("pointerdown", (e) => e.stopPropagation());
      this.root.addEventListener("click", (e) => {
        e.stopPropagation();
        if (e.target === this.root) {
          this.close();
          this.callbacks.onClose();
        }
      });
      document.body.appendChild(this.root);
      this.refreshUI();
    }
    isOpen() {
      return this.visible;
    }
    open(save) {
      this.save = save;
      this.activeDaily = getDailyChallenge();
      this.visible = true;
      this.root.classList.add("open");
      this.refreshUI();
    }
    close() {
      this.visible = false;
      this.root.classList.remove("open");
    }
    updateSave(save) {
      this.save = save;
      if (this.visible) this.refreshUI();
    }
    refreshUI() {
      const d = this.activeDaily;
      const completedToday = this.save.dailyCompletedDate === d.dateKey;
      this.datePillEl.textContent = `DAILY SEED \u2022 ${d.dateKey}`;
      this.stageTitleEl.textContent = d.title.toUpperCase();
      this.biomeEl.textContent = `BIOME: ${d.biomeTitle.toUpperCase()}  \u2022  GOAL: ${d.level.goalGrowth} GROWTH`;
      this.modBadgeEl.textContent = `MODIFIER: ${d.modifierName}`;
      this.modBadgeEl.style.background = d.badgeColor;
      this.modDescEl.textContent = d.modifierDesc;
      this.statsGridEl.innerHTML = `
      <div class="chomp-daily-stat">
        <div class="chomp-daily-stat-lbl">SCORE MULT</div>
        <div class="chomp-daily-stat-val">x${d.scoreMult.toFixed(2)}</div>
      </div>
      <div class="chomp-daily-stat">
        <div class="chomp-daily-stat-lbl">FIRST CLEAR BONUS</div>
        <div class="chomp-daily-stat-val">+${d.pearlReward}P \u2022 +${d.growthPearlReward}GP</div>
      </div>
      <div class="chomp-daily-stat">
        <div class="chomp-daily-stat-lbl">DAILY BEST</div>
        <div class="chomp-daily-stat-val">${(this.save.dailyBestScore ?? 0).toLocaleString()}</div>
      </div>
    `;
      if (completedToday) {
        this.statusBannerEl.className = "chomp-daily-status done";
        this.statusBannerEl.textContent = "\u2713 TODAY\u2019S BONUS CLAIMED! REPLAY FOR HIGH SCORE!";
        this.playBtn.textContent = "REPLAY DAILY STAGE";
      } else {
        this.statusBannerEl.className = "chomp-daily-status";
        this.statusBannerEl.textContent = `\u2605 CLEAR TODAY FOR +${d.pearlReward} PEARLS & +${d.growthPearlReward} GROWTH PEARLS!`;
        this.playBtn.textContent = "DIVE INTO DAILY STAGE!";
      }
    }
    destroy() {
      this.root.remove();
      this.styleEl.remove();
    }
  };

  // src/scenes/EvolutionOverlay.ts
  var WHITE_PEARL_SVG = `
  <svg viewBox="0 0 28 28" width="22" height="22" aria-hidden="true" style="display:block;flex-shrink:0;">
    <defs>
      <radialGradient id="wpGrad" cx="35%" cy="32%" r="65%">
        <stop offset="0%" stop-color="#FFFFFF"/>
        <stop offset="55%" stop-color="#EAF9FF"/>
        <stop offset="100%" stop-color="#B5E3F5"/>
      </radialGradient>
    </defs>
    <circle cx="14" cy="14" r="11" fill="url(#wpGrad)" stroke="#2E1608" stroke-width="2.8"/>
    <ellipse cx="10.5" cy="10" rx="3.4" ry="2.2" transform="rotate(-25 10.5 10)" fill="#FFFFFF" opacity="0.95"/>
    <circle cx="17.5" cy="17.5" r="1.7" fill="#FFFFFF" opacity="0.7"/>
  </svg>
`;
  var BRANCH_LABELS = {
    root: { label: "ORIGIN", color: "#4EE1FF" },
    agility: { label: "AGILITY", color: "#3FE2FF" },
    chomp: { label: "CHOMP", color: "#FF9E3D" },
    survival: { label: "SURVIVAL", color: "#6BFF8A" }
  };
  var EvolutionOverlay = class {
    root;
    styleEl;
    pearlCountEl;
    summaryBarEl;
    laneTags = /* @__PURE__ */ new Map();
    treeSvg;
    nodesLayer;
    previewCanvas;
    detailBranchEl;
    detailNameEl;
    detailPerkEl;
    detailDescEl;
    detailPrereqEl;
    detailActionBtn;
    detailHintEl;
    nodeButtons = /* @__PURE__ */ new Map();
    save;
    callbacks;
    visible = false;
    selectedNodeId = "evo_fins_1";
    fishImg;
    constructor(initialSave, callbacks) {
      this.save = initialSave;
      this.callbacks = callbacks;
      this.fishImg = new Image();
      this.fishImg.src = "assets/sprites/player_fish.png";
      this.fishImg.onload = () => this.renderPreview();
      this.styleEl = document.createElement("style");
      this.styleEl.textContent = `
      .chomp-evo-backdrop {
        position: fixed;
        inset: 0;
        z-index: 920;
        display: none;
        align-items: center;
        justify-content: center;
        background: rgba(4, 22, 42, 0.76);
        padding: 12px;
        font-family: 'VarelaRound', sans-serif;
        pointer-events: auto;
      }
      .chomp-evo-backdrop.open {
        display: flex;
      }
      .chomp-evo-modal {
        width: min(940px, 100%);
        max-height: min(650px, 95dvh);
        background:
          repeating-linear-gradient(
            180deg,
            rgba(62, 30, 12, 0.14) 0px,
            rgba(62, 30, 12, 0.14) 3px,
            transparent 3px,
            transparent 26px
          ),
          linear-gradient(180deg, #9a6032 0%, #6f3f1d 100%);
        border: 5px solid #2e1608;
        border-radius: 22px;
        box-shadow: 0 12px 0 #200e04, inset 0 4px 0 rgba(255, 224, 178, 0.28);
        display: flex;
        flex-direction: column;
        overflow: hidden;
        color: #fff6e5;
      }
      .chomp-evo-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        padding: 10px 16px;
        background: linear-gradient(180deg, #b5733c 0%, #864d24 100%);
        border-bottom: 4px solid #2e1608;
        flex-wrap: wrap;
      }
      .chomp-evo-title {
        font-family: 'LilitaOne', sans-serif;
        font-size: clamp(20px, 3.6vw, 31px);
        color: #FFE66B;
        text-shadow: 0 3px 0 #2e1608, -2px -2px 0 #2e1608, 2px -2px 0 #2e1608, -2px 2px 0 #2e1608, 2px 2px 0 #2e1608;
        letter-spacing: 0.5px;
      }
      .chomp-evo-header-right {
        display: flex;
        align-items: center;
        gap: 10px;
      }
      .chomp-evo-pearl-pill {
        display: inline-flex;
        align-items: center;
        gap: 7px;
        padding: 5px 13px;
        background: #3d210f;
        border: 3px solid #2e1608;
        border-radius: 999px;
        font-family: 'LilitaOne', sans-serif;
        font-size: 20px;
        color: #FFFFFF;
        box-shadow: inset 0 2px 0 rgba(255, 255, 255, 0.16);
      }
      .chomp-evo-pearl-sub {
        font-size: 11px;
        color: #B8F2FF;
        letter-spacing: 0.4px;
      }
      .chomp-evo-close {
        font-family: 'LilitaOne', sans-serif;
        font-size: 19px;
        color: #fff;
        background: linear-gradient(180deg, #e05246 0%, #a82c22 100%);
        border: 3.5px solid #2e1608;
        border-radius: 12px;
        padding: 6px 15px;
        cursor: pointer;
        box-shadow: 0 4px 0 #2e1608;
        text-shadow: 0 2px 0 #2e1608;
        transition: transform 0.1s ease;
      }
      .chomp-evo-close:hover { transform: scale(1.05); }
      .chomp-evo-close:active { transform: translateY(2px) scale(0.97); }

      .chomp-evo-summary-bar {
        display: flex;
        align-items: center;
        flex-wrap: wrap;
        gap: 6px;
        padding: 7px 14px;
        background: rgba(34, 16, 6, 0.48);
        border-bottom: 3px solid #2e1608;
      }
      .chomp-evo-stat-chip {
        font-family: 'LilitaOne', sans-serif;
        font-size: 11.5px;
        padding: 3px 10px;
        border-radius: 999px;
        background: rgba(11, 35, 64, 0.88);
        border: 2px solid rgba(155, 249, 255, 0.34);
        color: #d8f8ff;
        letter-spacing: 0.3px;
      }
      .chomp-evo-stat-chip.highlight {
        background: #3d210f;
        border-color: #FFE65C;
        color: #FFE65C;
      }
      @keyframes chompEvoFlow {
        from { stroke-dashoffset: 48; }
        to { stroke-dashoffset: 0; }
      }
      .chomp-evo-flow-line {
        animation: chompEvoFlow 1.4s linear infinite;
      }

      .chomp-evo-body {
        display: grid;
        grid-template-columns: 1fr 278px;
        gap: 12px;
        padding: 12px 14px;
        flex: 1;
        min-height: 0;
        overflow: hidden;
      }

      .chomp-evo-tree-wrap {
        position: relative;
        background:
          radial-gradient(circle at 22% 18%, rgba(112, 232, 255, 0.24) 0%, transparent 45%),
          radial-gradient(circle at 82% 80%, rgba(168, 118, 255, 0.22) 0%, transparent 48%),
          linear-gradient(180deg, #105e8d 0%, #09355c 52%, #06213d 100%);
        border: 4px solid #2e1608;
        border-radius: 18px;
        box-shadow: inset 0 5px 16px rgba(0, 0, 0, 0.42);
        overflow: hidden;
        min-height: 360px;
      }
      .chomp-evo-lane-tag {
        position: absolute;
        left: 10px;
        font-family: 'LilitaOne', sans-serif;
        font-size: 11px;
        letter-spacing: 0.7px;
        padding: 2px 8px;
        border-radius: 999px;
        background: rgba(6, 28, 52, 0.78);
        border: 2px solid rgba(255, 255, 255, 0.22);
        pointer-events: none;
        z-index: 2;
      }
      .chomp-evo-svg {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        pointer-events: none;
        z-index: 1;
      }
      .chomp-evo-nodes {
        position: absolute;
        inset: 0;
        z-index: 3;
      }

      .chomp-evo-node {
        position: absolute;
        transform: translate(-50%, -50%);
        background: none;
        border: none;
        padding: 0;
        cursor: pointer;
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 4px;
        width: 112px;
        outline: none;
        transition: transform 0.14s ease;
      }
      .chomp-evo-node:hover {
        transform: translate(-50%, -50%) scale(1.07);
        z-index: 8;
      }
      .chomp-evo-node-orb {
        position: relative;
        width: 54px;
        height: 54px;
        border-radius: 50%;
        border: 4px solid #2e1608;
        display: flex;
        align-items: center;
        justify-content: center;
        font-family: 'LilitaOne', sans-serif;
        font-size: 24px;
        color: #FFFFFF;
        text-shadow: 0 2px 0 #0B2340;
        box-shadow: 0 5px 0 #1b0c04, inset 0 4px 0 rgba(255, 255, 255, 0.35);
        background: #234766;
        transition: box-shadow 0.15s ease, filter 0.15s ease;
      }
      .chomp-evo-node.is-form .chomp-evo-node-orb {
        width: 62px;
        height: 62px;
        border-radius: 18px;
        font-size: 27px;
      }
      .chomp-evo-node.state-unlocked .chomp-evo-node-orb {
        box-shadow: 0 0 14px var(--node-accent), 0 5px 0 #1b0c04, inset 0 4px 0 rgba(255, 255, 255, 0.45);
      }
      .chomp-evo-node.state-available .chomp-evo-node-orb {
        animation: chompEvoPulse 1.5s infinite ease-in-out;
      }
      .chomp-evo-node.state-locked .chomp-evo-node-orb {
        background: #1b344d !important;
        color: #82a4bf;
        filter: saturate(0.4);
      }
      .chomp-evo-node.selected .chomp-evo-node-orb {
        outline: 4px solid #FFE65C;
        outline-offset: 2px;
      }
      @keyframes chompEvoPulse {
        0%, 100% { box-shadow: 0 0 6px #FFE65C, 0 5px 0 #1b0c04; }
        50% { box-shadow: 0 0 20px #FFE65C, 0 5px 0 #1b0c04; }
      }

      .chomp-evo-badge {
        position: absolute;
        top: -8px;
        right: -10px;
        min-width: 26px;
        height: 22px;
        padding: 0 6px;
        border-radius: 999px;
        border: 2.5px solid #2e1608;
        font-family: 'LilitaOne', sans-serif;
        font-size: 12px;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 3px;
        box-shadow: 0 2px 0 #1b0c04;
      }
      .chomp-evo-badge.cost {
        background: #fff9eb;
        color: #2e1608;
      }
      .chomp-evo-badge.owned {
        background: #39d966;
        color: #0b2340;
      }
      .chomp-evo-badge.active {
        background: #FFE047;
        color: #2e1608;
      }
      .chomp-evo-badge.locked {
        background: #48647d;
        color: #d6e9f8;
      }

      .chomp-evo-node-label {
        font-family: 'LilitaOne', sans-serif;
        font-size: 12px;
        line-height: 1.15;
        color: #FFF9EB;
        text-align: center;
        background: rgba(11, 35, 64, 0.86);
        border: 2px solid #2e1608;
        border-radius: 8px;
        padding: 2px 6px;
        text-shadow: 0 1.5px 0 #0B2340;
        max-width: 112px;
        white-space: normal;
        overflow-wrap: break-word;
      }

      /* Right / Bottom Inspector Panel */
      .chomp-evo-inspector {
        background: linear-gradient(180deg, #b06f3b 0%, #824a21 100%);
        border: 4px solid #2e1608;
        border-radius: 18px;
        padding: 12px;
        display: flex;
        flex-direction: column;
        gap: 8px;
        box-shadow: inset 0 2px 0 rgba(255, 224, 178, 0.24);
        overflow-y: auto;
      }
      .chomp-evo-preview-frame {
        background: radial-gradient(circle at 50% 45%, #1d7db5 0%, #0b3a63 88%);
        border: 3.5px solid #2e1608;
        border-radius: 14px;
        padding: 6px;
        display: flex;
        align-items: center;
        justify-content: center;
        box-shadow: inset 0 4px 10px rgba(0, 0, 0, 0.35);
      }
      .chomp-evo-preview-canvas {
        width: 196px;
        height: 126px;
        display: block;
      }
      .chomp-evo-branch-pill {
        align-self: flex-start;
        font-family: 'LilitaOne', sans-serif;
        font-size: 12px;
        padding: 3px 10px;
        border-radius: 999px;
        border: 2.5px solid #2e1608;
        color: #0b2340;
      }
      .chomp-evo-detail-name {
        font-family: 'LilitaOne', sans-serif;
        font-size: 21px;
        line-height: 1.12;
        color: #FFE66B;
        text-shadow: 0 2px 0 #2e1608;
        overflow-wrap: break-word;
      }
      .chomp-evo-detail-perk {
        font-family: 'LilitaOne', sans-serif;
        font-size: 13.5px;
        color: #9BF9FF;
        background: rgba(11, 35, 64, 0.72);
        border: 2.5px solid #2e1608;
        border-radius: 10px;
        padding: 5px 9px;
        text-shadow: 0 1.5px 0 #0b2340;
        overflow-wrap: break-word;
      }
      .chomp-evo-detail-prereq {
        font-family: 'LilitaOne', sans-serif;
        font-size: 11.5px;
        color: #ffd88a;
        letter-spacing: 0.3px;
      }
      .chomp-evo-detail-desc {
        font-size: 13px;
        line-height: 1.38;
        color: #FFF4E0;
        flex: 1;
        overflow-wrap: break-word;
      }
      .chomp-evo-action-btn {
        width: 100%;
        font-family: 'LilitaOne', sans-serif;
        font-size: 16px;
        padding: 10px 10px;
        border-radius: 12px;
        border: 3.5px solid #2e1608;
        cursor: pointer;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        flex-wrap: wrap;
        gap: 6px;
        box-shadow: 0 4px 0 #2e1608;
        color: #FFFFFF;
        text-shadow: 0 2px 0 #2e1608;
        text-align: center;
        line-height: 1.15;
        transition: transform 0.1s ease;
      }
      .chomp-evo-action-btn:hover:not(:disabled) { transform: scale(1.03); }
      .chomp-evo-action-btn:active:not(:disabled) { transform: translateY(2px) scale(0.98); }
      .chomp-evo-action-btn.unlock {
        background: linear-gradient(180deg, #4ce072 0%, #239945 100%);
      }
      .chomp-evo-action-btn.equip {
        background: linear-gradient(180deg, #44bce8 0%, #1c719e 100%);
      }
      .chomp-evo-action-btn.equipped {
        background: linear-gradient(180deg, #ffe047 0%, #e09c1a 100%);
        color: #2e1608;
        text-shadow: none;
        cursor: default;
      }
      .chomp-evo-action-btn.locked {
        background: #593925;
        color: #d6bfa9;
        cursor: not-allowed;
        opacity: 0.88;
      }
      .chomp-evo-tip {
        font-size: 11.5px;
        color: #f7dfc0;
        text-align: center;
        background: rgba(46, 22, 8, 0.34);
        border-radius: 10px;
        padding: 6px 8px;
        line-height: 1.3;
        overflow-wrap: break-word;
      }

      /* Mobile / Portrait / Narrow Responsive Layout */
      @media (max-width: 720px) {
        .chomp-evo-backdrop {
          padding: 8px;
        }
        .chomp-evo-modal {
          max-height: 95dvh;
          border-width: 4px;
          border-radius: 16px;
        }
        .chomp-evo-header {
          padding: 8px 12px;
          gap: 6px;
        }
        .chomp-evo-title {
          font-size: 20px;
        }
        .chomp-evo-pearl-pill {
          font-size: 16px;
          padding: 4px 10px;
        }
        .chomp-evo-close {
          font-size: 16px;
          padding: 5px 12px;
        }
        .chomp-evo-body {
          grid-template-columns: 1fr;
          grid-template-rows: minmax(220px, 1fr) auto;
          gap: 8px;
          padding: 8px 10px;
        }
        .chomp-evo-tree-wrap {
          min-height: 220px;
          overflow-x: auto;
          -webkit-overflow-scrolling: touch;
        }
        .chomp-evo-svg, .chomp-evo-nodes {
          min-width: 520px;
        }
        .chomp-evo-node {
          width: 88px;
        }
        .chomp-evo-node-orb {
          width: 44px;
          height: 44px;
          font-size: 19px;
        }
        .chomp-evo-node.is-form .chomp-evo-node-orb {
          width: 50px;
          height: 50px;
          font-size: 21px;
        }
        .chomp-evo-node-label {
          font-size: 10.5px;
          max-width: 86px;
        }
        .chomp-evo-inspector {
          padding: 9px 10px;
          gap: 5px;
          max-height: 42dvh;
        }
        .chomp-evo-preview-frame {
          display: none;
        }
        .chomp-evo-detail-name {
          font-size: 17px;
        }
        .chomp-evo-detail-desc {
          font-size: 12px;
        }
        .chomp-evo-tip {
          display: none;
        }
      }

      /* Mobile Landscape (short viewport) */
      @media (max-height: 500px) {
        .chomp-evo-backdrop {
          padding: 6px;
        }
        .chomp-evo-modal {
          max-height: 96dvh;
          border-width: 4px;
          border-radius: 16px;
        }
        .chomp-evo-header {
          padding: 6px 12px;
        }
        .chomp-evo-title {
          font-size: 19px;
        }
        .chomp-evo-pearl-pill {
          font-size: 15px;
          padding: 3px 10px;
        }
        .chomp-evo-close {
          font-size: 15px;
          padding: 4px 12px;
        }
        .chomp-evo-body {
          grid-template-columns: 1fr 224px;
          grid-template-rows: 1fr;
          gap: 8px;
          padding: 8px 10px;
        }
        .chomp-evo-tree-wrap {
          min-height: 0;
          overflow-x: auto;
        }
        .chomp-evo-node {
          width: 86px;
        }
        .chomp-evo-node-orb {
          width: 42px;
          height: 42px;
          font-size: 18px;
        }
        .chomp-evo-node.is-form .chomp-evo-node-orb {
          width: 48px;
          height: 48px;
          font-size: 20px;
        }
        .chomp-evo-node-label {
          font-size: 10px;
          max-width: 84px;
        }
        .chomp-evo-inspector {
          padding: 8px;
          gap: 5px;
          max-height: none;
        }
        .chomp-evo-preview-frame {
          display: none;
        }
        .chomp-evo-detail-name {
          font-size: 16px;
        }
        .chomp-evo-detail-perk {
          font-size: 12px;
        }
        .chomp-evo-detail-desc {
          font-size: 11.5px;
        }
        .chomp-evo-action-btn {
          padding: 7px 8px;
          font-size: 14px;
        }
        .chomp-evo-tip {
          display: none;
        }
      }
    `;
      document.head.appendChild(this.styleEl);
      this.root = document.createElement("div");
      this.root.className = "chomp-evo-backdrop";
      this.root.setAttribute("role", "dialog");
      this.root.setAttribute("aria-label", "Fish Evolution Tree");
      const modal = document.createElement("div");
      modal.className = "chomp-evo-modal";
      const header = document.createElement("div");
      header.className = "chomp-evo-header";
      const title = document.createElement("div");
      title.className = "chomp-evo-title";
      title.textContent = "FISH EVOLUTION TREE";
      const headerRight = document.createElement("div");
      headerRight.className = "chomp-evo-header-right";
      const pearlPill = document.createElement("div");
      pearlPill.className = "chomp-evo-pearl-pill";
      pearlPill.innerHTML = WHITE_PEARL_SVG;
      this.pearlCountEl = document.createElement("span");
      this.pearlCountEl.textContent = `${initialSave.growthPearls ?? 0}`;
      const pearlSub = document.createElement("span");
      pearlSub.className = "chomp-evo-pearl-sub";
      pearlSub.textContent = "GROWTH";
      pearlPill.append(this.pearlCountEl, pearlSub);
      const closeBtn = document.createElement("button");
      closeBtn.className = "chomp-evo-close";
      closeBtn.textContent = "DONE";
      closeBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        this.close();
        this.callbacks.onClose();
      });
      headerRight.append(pearlPill, closeBtn);
      header.append(title, headerRight);
      this.summaryBarEl = document.createElement("div");
      this.summaryBarEl.className = "chomp-evo-summary-bar";
      const body = document.createElement("div");
      body.className = "chomp-evo-body";
      const treeWrap = document.createElement("div");
      treeWrap.className = "chomp-evo-tree-wrap";
      const laneDefs = [
        { branch: "agility", text: "AGILITY BRANCH", top: "3%", color: "#6CF8FF" },
        { branch: "chomp", text: "CHOMP BRANCH", top: "35%", color: "#FFE047" },
        { branch: "survival", text: "SURVIVAL BRANCH", top: "67%", color: "#6BFF8A" }
      ];
      for (const lane of laneDefs) {
        const tag = document.createElement("div");
        tag.className = "chomp-evo-lane-tag";
        tag.textContent = lane.text;
        tag.style.top = lane.top;
        tag.style.left = "27%";
        tag.style.color = lane.color;
        this.laneTags.set(lane.branch, tag);
        treeWrap.appendChild(tag);
      }
      this.treeSvg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      this.treeSvg.setAttribute("viewBox", "0 0 1000 500");
      this.treeSvg.setAttribute("preserveAspectRatio", "none");
      this.treeSvg.classList.add("chomp-evo-svg");
      this.nodesLayer = document.createElement("div");
      this.nodesLayer.className = "chomp-evo-nodes";
      treeWrap.append(this.treeSvg, this.nodesLayer);
      for (const node of EVOLUTION_NODES) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "chomp-evo-node" + (node.isForm ? " is-form" : "");
        btn.style.left = `${node.posX * 100}%`;
        btn.style.top = `${node.posY * 100}%`;
        btn.style.setProperty("--node-accent", node.accentColor);
        btn.dataset.nodeId = node.id;
        btn.addEventListener("click", (e) => {
          e.stopPropagation();
          this.selectedNodeId = node.id;
          this.refreshUI();
        });
        this.nodeButtons.set(node.id, btn);
        this.nodesLayer.appendChild(btn);
      }
      const inspector = document.createElement("div");
      inspector.className = "chomp-evo-inspector";
      const previewFrame = document.createElement("div");
      previewFrame.className = "chomp-evo-preview-frame";
      this.previewCanvas = document.createElement("canvas");
      this.previewCanvas.width = 240;
      this.previewCanvas.height = 152;
      this.previewCanvas.className = "chomp-evo-preview-canvas";
      previewFrame.appendChild(this.previewCanvas);
      this.detailBranchEl = document.createElement("span");
      this.detailBranchEl.className = "chomp-evo-branch-pill";
      this.detailNameEl = document.createElement("div");
      this.detailNameEl.className = "chomp-evo-detail-name";
      this.detailPerkEl = document.createElement("div");
      this.detailPerkEl.className = "chomp-evo-detail-perk";
      this.detailPrereqEl = document.createElement("div");
      this.detailPrereqEl.className = "chomp-evo-detail-prereq";
      this.detailDescEl = document.createElement("div");
      this.detailDescEl.className = "chomp-evo-detail-desc";
      this.detailActionBtn = document.createElement("button");
      this.detailActionBtn.type = "button";
      this.detailActionBtn.className = "chomp-evo-action-btn";
      this.detailActionBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        const node = getEvolutionNode(this.selectedNodeId);
        if (!node) return;
        const unlocked = this.save.unlockedEvolutions.includes(node.id);
        if (unlocked && node.isForm) {
          this.callbacks.onSelectForm(node.id);
          this.refreshUI();
        } else if (!unlocked && canUnlockEvolution(node.id, this.save.unlockedEvolutions, this.save.growthPearls)) {
          if (this.callbacks.onUnlockNode(node)) {
            this.refreshUI();
          }
        }
      });
      this.detailHintEl = document.createElement("div");
      this.detailHintEl.className = "chomp-evo-tip";
      this.detailHintEl.textContent = "Collect White Growth Pearls from open Seabed Clams or Daily Challenges to evolve!";
      inspector.append(
        previewFrame,
        this.detailBranchEl,
        this.detailNameEl,
        this.detailPerkEl,
        this.detailPrereqEl,
        this.detailDescEl,
        this.detailActionBtn,
        this.detailHintEl
      );
      body.append(treeWrap, inspector);
      modal.append(header, this.summaryBarEl, body);
      this.root.appendChild(modal);
      this.root.addEventListener("pointerdown", (e) => e.stopPropagation());
      this.root.addEventListener("click", (e) => {
        e.stopPropagation();
        if (e.target === this.root) {
          this.close();
          this.callbacks.onClose();
        }
      });
      document.body.appendChild(this.root);
      this.refreshUI();
    }
    isOpen() {
      return this.visible;
    }
    open(save) {
      this.save = save;
      this.visible = true;
      this.root.classList.add("open");
      const current = getEvolutionNode(this.selectedNodeId);
      if (!current) {
        this.selectedNodeId = EVOLUTION_ROOT_ID;
      }
      this.refreshUI();
    }
    close() {
      this.visible = false;
      this.root.classList.remove("open");
    }
    updateSave(save) {
      this.save = save;
      if (this.visible) {
        this.refreshUI();
      }
    }
    refreshUI() {
      const unlockedList = this.save.unlockedEvolutions ?? [EVOLUTION_ROOT_ID];
      const unlockedSet = new Set(unlockedList);
      const growthPearls = this.save.growthPearls ?? 0;
      const activeForm = this.save.activeEvolutionForm ?? EVOLUTION_ROOT_ID;
      this.pearlCountEl.textContent = `${growthPearls}`;
      const bonuses = computeEvolutionBonuses(unlockedList);
      const spdPct = Math.round((bonuses.swimSpeedMult - 1) * 100);
      const bitePct = Math.round((bonuses.chompRadiusMult - 1) * 100);
      const dashCdPct = Math.round((1 - bonuses.dashCooldownMult) * 100);
      const activeFormNode = getEvolutionNode(activeForm);
      this.summaryBarEl.innerHTML = `
      <span class="chomp-evo-stat-chip highlight">EVOLVED: ${unlockedSet.size}/${EVOLUTION_NODES.length}</span>
      <span class="chomp-evo-stat-chip">FORM: ${(activeFormNode?.formLabel ?? "Classic Cadet").toUpperCase()}</span>
      <span class="chomp-evo-stat-chip">SWIM +${spdPct}%</span>
      <span class="chomp-evo-stat-chip">BITE +${bitePct}%</span>
      <span class="chomp-evo-stat-chip">DASH CD -${dashCdPct}%</span>
      <span class="chomp-evo-stat-chip">MAX HEARTS: ${3 + bonuses.bonusMaxLives}</span>
      ${bonuses.startWithShield ? '<span class="chomp-evo-stat-chip highlight">START SHIELD</span>' : ""}
    `;
      for (const branch of ["agility", "chomp", "survival"]) {
        const tag = this.laneTags.get(branch);
        if (!tag) continue;
        const branchNodes = EVOLUTION_NODES.filter((n) => n.branch === branch);
        const count = branchNodes.filter((n) => unlockedSet.has(n.id)).length;
        tag.textContent = `${BRANCH_LABELS[branch].label} BRANCH \u2022 ${count}/${branchNodes.length}`;
      }
      this.treeSvg.innerHTML = "";
      for (const divY of [172, 328]) {
        const divider = document.createElementNS("http://www.w3.org/2000/svg", "line");
        divider.setAttribute("x1", "220");
        divider.setAttribute("y1", String(divY));
        divider.setAttribute("x2", "980");
        divider.setAttribute("y2", String(divY));
        divider.setAttribute("stroke", "rgba(155, 249, 255, 0.12)");
        divider.setAttribute("stroke-width", "2");
        divider.setAttribute("stroke-dasharray", "10 10");
        this.treeSvg.appendChild(divider);
      }
      for (const node of EVOLUTION_NODES) {
        if (!node.prereqId) continue;
        const parent = getEvolutionNode(node.prereqId);
        if (!parent) continue;
        const x1 = parent.posX * 1e3;
        const y1 = parent.posY * 500;
        const x2 = node.posX * 1e3;
        const y2 = node.posY * 500;
        const midX = (x1 + x2) * 0.5;
        const d = `M ${x1} ${y1} C ${midX} ${y1}, ${midX} ${y2}, ${x2} ${y2}`;
        const isUnlocked2 = unlockedSet.has(node.id);
        const isAvail = !isUnlocked2 && unlockedSet.has(parent.id);
        if (isUnlocked2) {
          const glowPath = document.createElementNS("http://www.w3.org/2000/svg", "path");
          glowPath.setAttribute("d", d);
          glowPath.setAttribute("fill", "none");
          glowPath.setAttribute("stroke", node.accentColor);
          glowPath.setAttribute("stroke-width", "18");
          glowPath.setAttribute("stroke-linecap", "round");
          glowPath.setAttribute("opacity", "0.24");
          this.treeSvg.appendChild(glowPath);
        }
        const bgPath = document.createElementNS("http://www.w3.org/2000/svg", "path");
        bgPath.setAttribute("d", d);
        bgPath.setAttribute("fill", "none");
        bgPath.setAttribute("stroke", "#0B2340");
        bgPath.setAttribute("stroke-width", isUnlocked2 ? "14" : "11");
        bgPath.setAttribute("stroke-linecap", "round");
        bgPath.setAttribute("opacity", isUnlocked2 ? "0.95" : "0.65");
        this.treeSvg.appendChild(bgPath);
        const fgPath = document.createElementNS("http://www.w3.org/2000/svg", "path");
        fgPath.setAttribute("d", d);
        fgPath.setAttribute("fill", "none");
        fgPath.setAttribute("stroke", isUnlocked2 ? node.accentColor : isAvail ? "#FFE65C" : "#416380");
        fgPath.setAttribute("stroke-width", isUnlocked2 ? "7" : "5");
        fgPath.setAttribute("stroke-linecap", "round");
        if (!isUnlocked2) {
          fgPath.setAttribute("stroke-dasharray", isAvail ? "14 10" : "8 10");
          if (isAvail) {
            fgPath.classList.add("chomp-evo-flow-line");
          }
        }
        fgPath.setAttribute("opacity", isUnlocked2 ? "1" : isAvail ? "0.92" : "0.45");
        this.treeSvg.appendChild(fgPath);
      }
      for (const node of EVOLUTION_NODES) {
        const btn = this.nodeButtons.get(node.id);
        if (!btn) continue;
        const isUnlocked2 = unlockedSet.has(node.id);
        const prereqMet2 = !node.prereqId || unlockedSet.has(node.prereqId);
        const canBuy2 = !isUnlocked2 && prereqMet2 && growthPearls >= node.cost;
        const isActiveForm2 = node.isForm && activeForm === node.id;
        btn.classList.toggle("state-unlocked", isUnlocked2);
        btn.classList.toggle("state-available", canBuy2);
        btn.classList.toggle("state-locked", !isUnlocked2 && !prereqMet2);
        btn.classList.toggle("selected", node.id === this.selectedNodeId);
        const orbBg = isUnlocked2 ? `linear-gradient(180deg, ${node.accentColor} 0%, #195e85 100%)` : prereqMet2 ? `linear-gradient(180deg, #2d6f9e 0%, #143f63 100%)` : "#1b344d";
        let badgeHtml = "";
        if (isActiveForm2) {
          badgeHtml = `<span class="chomp-evo-badge active">\u2605 ON</span>`;
        } else if (isUnlocked2) {
          badgeHtml = `<span class="chomp-evo-badge owned">\u2713</span>`;
        } else if (prereqMet2) {
          badgeHtml = `<span class="chomp-evo-badge cost"><span style="width:9px;height:9px;border-radius:50%;background:#fff;border:2px solid #2e1608;display:inline-block;"></span>${node.cost}</span>`;
        } else {
          badgeHtml = `<span class="chomp-evo-badge locked">\u{1F512}${node.cost}</span>`;
        }
        btn.innerHTML = `
        <div class="chomp-evo-node-orb" style="background:${orbBg};">
          <span>${node.iconSymbol}</span>
          ${badgeHtml}
        </div>
        <div class="chomp-evo-node-label">${node.name}</div>
      `;
      }
      const sel = getEvolutionNode(this.selectedNodeId) ?? EVOLUTION_NODES[0];
      const isUnlocked = unlockedSet.has(sel.id);
      const prereqMet = !sel.prereqId || unlockedSet.has(sel.prereqId);
      const canBuy = !isUnlocked && prereqMet && growthPearls >= sel.cost;
      const isActiveForm = sel.isForm && activeForm === sel.id;
      const branchMeta = BRANCH_LABELS[sel.branch];
      const parentNode = sel.prereqId ? getEvolutionNode(sel.prereqId) : void 0;
      this.detailBranchEl.textContent = sel.isForm ? `${branchMeta.label} \u2022 EVOLVED FORM` : `${branchMeta.label} \u2022 TIER ${sel.tier}`;
      this.detailBranchEl.style.background = sel.accentColor;
      this.detailNameEl.textContent = sel.name;
      this.detailPerkEl.textContent = `PERK: ${sel.shortPerk}`;
      this.detailPrereqEl.textContent = parentNode ? prereqMet ? `\u2713 REQUIRES: ${parentNode.name.toUpperCase()}` : `\u{1F512} REQUIRES: ${parentNode.name.toUpperCase()}` : "\u2605 STARTING ORIGIN NODE";
      this.detailDescEl.textContent = sel.description;
      this.detailActionBtn.className = "chomp-evo-action-btn";
      if (isActiveForm) {
        this.detailActionBtn.classList.add("equipped");
        this.detailActionBtn.textContent = "\u2605 ACTIVE FORM";
        this.detailActionBtn.disabled = true;
      } else if (isUnlocked && sel.isForm) {
        this.detailActionBtn.classList.add("equip");
        this.detailActionBtn.textContent = "EQUIP EVOLVED FORM";
        this.detailActionBtn.disabled = false;
      } else if (isUnlocked) {
        this.detailActionBtn.classList.add("equipped");
        this.detailActionBtn.textContent = "\u2713 PERK UNLOCKED";
        this.detailActionBtn.disabled = true;
      } else if (canBuy) {
        this.detailActionBtn.classList.add("unlock");
        this.detailActionBtn.innerHTML = `EVOLVE ${WHITE_PEARL_SVG} ${sel.cost}`;
        this.detailActionBtn.disabled = false;
      } else if (prereqMet) {
        this.detailActionBtn.classList.add("locked");
        this.detailActionBtn.innerHTML = `NEED ${WHITE_PEARL_SVG} ${sel.cost}`;
        this.detailActionBtn.disabled = true;
      } else {
        this.detailActionBtn.classList.add("locked");
        this.detailActionBtn.textContent = parentNode ? `UNLOCK ${parentNode.name.toUpperCase()} FIRST` : "LOCKED";
        this.detailActionBtn.disabled = true;
      }
      this.renderPreview();
    }
    renderPreview() {
      const ctx = this.previewCanvas.getContext("2d");
      if (!ctx) return;
      const w = this.previewCanvas.width;
      const h = this.previewCanvas.height;
      ctx.clearRect(0, 0, w, h);
      const sel = getEvolutionNode(this.selectedNodeId) ?? EVOLUTION_NODES[0];
      const previewFormId = sel.isForm ? sel.id : this.save.activeEvolutionForm ?? EVOLUTION_ROOT_ID;
      const cx = w * 0.52;
      const cy = h * 0.54;
      if (previewFormId === "evo_form_zephyr") {
        const grad = ctx.createRadialGradient(cx, cy, 10, cx, cy, 68);
        grad.addColorStop(0, "rgba(108, 248, 255, 0.58)");
        grad.addColorStop(1, "rgba(108, 248, 255, 0)");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(cx, cy, 68, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "rgba(108, 248, 255, 0.78)";
        ctx.lineWidth = 3;
        ctx.lineCap = "round";
        for (const [x1, y1, len] of [
          [22, 46, 40],
          [14, 76, 48],
          [28, 106, 36]
        ]) {
          ctx.beginPath();
          ctx.moveTo(x1, y1);
          ctx.lineTo(x1 + len, y1);
          ctx.stroke();
        }
      } else if (previewFormId === "evo_form_titan") {
        const grad = ctx.createRadialGradient(cx, cy, 12, cx, cy, 70);
        grad.addColorStop(0, "rgba(255, 224, 71, 0.52)");
        grad.addColorStop(0.6, "rgba(255, 112, 74, 0.25)");
        grad.addColorStop(1, "rgba(255, 112, 74, 0)");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(cx, cy, 70, 0, Math.PI * 2);
        ctx.fill();
      } else if (previewFormId === "evo_form_lumina") {
        const grad = ctx.createRadialGradient(cx, cy, 10, cx, cy, 72);
        grad.addColorStop(0, "rgba(208, 148, 255, 0.58)");
        grad.addColorStop(0.6, "rgba(107, 255, 234, 0.24)");
        grad.addColorStop(1, "rgba(107, 255, 234, 0)");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(cx, cy, 72, 0, Math.PI * 2);
        ctx.fill();
        for (let i = 0; i < 6; i++) {
          const a = i / 6 * Math.PI * 2;
          const mx = cx + Math.cos(a) * 58;
          const my = cy + Math.sin(a) * 44;
          ctx.fillStyle = i % 2 === 0 ? "#FFFFFF" : "#7CF8FF";
          ctx.beginPath();
          ctx.arc(mx, my, 4.5, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      if (previewFormId === "evo_form_zephyr") {
        const cg = ctx.createLinearGradient(cx, cy - 66, cx, cy - 18);
        cg.addColorStop(0, "#B8FCFF");
        cg.addColorStop(0.55, "#5BF4FF");
        cg.addColorStop(1, "#1A9FD9");
        ctx.fillStyle = cg;
        ctx.strokeStyle = "#101C3A";
        ctx.lineWidth = 3.5;
        ctx.lineJoin = "round";
        ctx.beginPath();
        ctx.moveTo(cx - 28, cy - 26);
        ctx.quadraticCurveTo(cx - 10, cy - 66, cx + 22, cy - 30);
        ctx.lineTo(cx - 4, cy - 18);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.strokeStyle = "rgba(16, 28, 58, 0.35)";
        ctx.lineWidth = 1.6;
        for (const ox of [-12, -2, 8]) {
          ctx.beginPath();
          ctx.moveTo(cx + ox, cy - 22);
          ctx.quadraticCurveTo(cx + ox - 4, cy - 38, cx + ox - 8, cy - 48);
          ctx.stroke();
        }
      } else if (previewFormId === "evo_form_titan") {
        const cg = ctx.createLinearGradient(cx, cy - 56, cx, cy - 22);
        cg.addColorStop(0, "#FFF6A8");
        cg.addColorStop(0.55, "#FFE047");
        cg.addColorStop(1, "#E07A1A");
        ctx.fillStyle = cg;
        ctx.strokeStyle = "#101C3A";
        ctx.lineWidth = 3.5;
        ctx.lineJoin = "round";
        ctx.beginPath();
        ctx.moveTo(cx - 32, cy - 22);
        ctx.lineTo(cx - 18, cy - 52);
        ctx.lineTo(cx - 4, cy - 30);
        ctx.lineTo(cx + 8, cy - 56);
        ctx.lineTo(cx + 22, cy - 24);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      } else if (previewFormId === "evo_form_lumina") {
        ctx.strokeStyle = "#E5C4FF";
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.ellipse(cx + 4, cy - 44, 24, 8, -0.08, 0, Math.PI * 2);
        ctx.stroke();
      }
      if (this.fishImg.complete && this.fishImg.naturalWidth > 0) {
        const skin = getShopItem(this.save.equippedSkin);
        paintIntegratedSkinFrame(
          ctx,
          this.fishImg,
          0,
          0,
          this.fishImg.naturalWidth,
          this.fishImg.naturalHeight,
          cx - 72,
          cy - 72,
          144,
          144,
          skin?.skinPattern ?? "cadet"
        );
      }
    }
    destroy() {
      this.root.remove();
      this.styleEl.remove();
    }
  };

  // src/scenes/FishDexOverlay.ts
  var PAGE_SIZE = 24;
  var FishDexOverlay = class {
    root;
    styleEl;
    countEl;
    progressFillEl;
    searchInput;
    clearSearchBtn;
    biomeSelect;
    filterButtons = /* @__PURE__ */ new Map();
    detailDrawerEl;
    gridEl;
    pageInfoEl;
    prevBtn;
    nextBtn;
    activeFilter = "all";
    activeBiomeId = 0;
    // 0 = all biomes
    searchQuery = "";
    currentPage = 0;
    selectedDexNum = null;
    save;
    onClose;
    visible = false;
    constructor(initialSave, onClose) {
      this.save = initialSave;
      this.onClose = onClose;
      this.styleEl = document.createElement("style");
      this.styleEl.textContent = `
      .chomp-dex-backdrop {
        position: fixed;
        inset: 0;
        z-index: 910;
        display: none;
        align-items: center;
        justify-content: center;
        background: rgba(6, 18, 34, 0.76);
        padding: 14px;
        font-family: 'VarelaRound', sans-serif;
        pointer-events: auto;
      }
      .chomp-dex-backdrop.open {
        display: flex;
      }
      .chomp-dex-modal {
        width: min(940px, 100%);
        max-height: min(680px, 94dvh);
        background:
          repeating-linear-gradient(
            180deg,
            rgba(62, 30, 12, 0.14) 0px,
            rgba(62, 30, 12, 0.14) 3px,
            transparent 3px,
            transparent 26px
          ),
          linear-gradient(180deg, #9a6032 0%, #6f3f1d 100%);
        border: 5px solid #2e1608;
        border-radius: 22px;
        box-shadow: 0 12px 0 #200e04, inset 0 4px 0 rgba(255, 224, 178, 0.28);
        display: flex;
        flex-direction: column;
        overflow: hidden;
        color: #fff6e5;
      }
      .chomp-dex-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        padding: 11px 18px;
        background: linear-gradient(180deg, #b5733c 0%, #864d24 100%);
        border-bottom: 4px solid #2e1608;
        flex-wrap: wrap;
      }
      .chomp-dex-title-wrap {
        display: flex;
        flex-direction: column;
        gap: 4px;
      }
      .chomp-dex-title {
        font-family: 'LilitaOne', sans-serif;
        font-size: clamp(22px, 3.6vw, 31px);
        color: #FFE66B;
        text-shadow: 0 3px 0 #2e1608, -2px -2px 0 #2e1608, 2px -2px 0 #2e1608, -2px 2px 0 #2e1608, 2px 2px 0 #2e1608;
        letter-spacing: 0.5px;
        line-height: 1;
      }
      .chomp-dex-progress-track {
        width: min(240px, 52vw);
        height: 10px;
        border-radius: 999px;
        background: #3d210f;
        border: 2px solid #2e1608;
        overflow: hidden;
      }
      .chomp-dex-progress-fill {
        height: 100%;
        width: 0%;
        background: linear-gradient(90deg, #4EE1FF 0%, #6BFF8A 100%);
        border-radius: 999px;
        transition: width 0.25s ease;
      }
      .chomp-dex-right {
        display: flex;
        align-items: center;
        gap: 10px;
      }
      .chomp-dex-count {
        padding: 6px 14px;
        background: #47240f;
        border: 3px solid #2e1608;
        border-radius: 999px;
        font-family: 'LilitaOne', sans-serif;
        font-size: 15px;
        color: #FFE66B;
      }
      .chomp-dex-close {
        font-family: 'LilitaOne', sans-serif;
        font-size: 18px;
        color: #fff;
        background: linear-gradient(180deg, #e05246 0%, #a82c22 100%);
        border: 3.5px solid #2e1608;
        border-radius: 12px;
        padding: 6px 16px;
        cursor: pointer;
        box-shadow: 0 4px 0 #2e1608;
        text-shadow: 0 2px 0 #2e1608;
      }
      .chomp-dex-close:hover { transform: scale(1.05); }
      .chomp-dex-toolbar {
        display: flex;
        flex-direction: column;
        gap: 8px;
        padding: 10px 16px;
        background: rgba(46, 22, 8, 0.38);
        border-bottom: 3px solid #2e1608;
      }
      .chomp-dex-search-row {
        display: flex;
        align-items: center;
        gap: 8px;
        flex-wrap: wrap;
      }
      .chomp-dex-search-wrap {
        position: relative;
        flex: 1 1 200px;
        min-width: 150px;
        display: flex;
        align-items: center;
      }
      .chomp-dex-search {
        width: 100%;
        padding: 7px 32px 7px 12px;
        border-radius: 10px;
        border: 3px solid #2e1608;
        background: #fff6e5;
        color: #2e1608;
        font-family: 'VarelaRound', sans-serif;
        font-size: 14px;
        font-weight: 700;
        outline: none;
      }
      .chomp-dex-search-clear {
        position: absolute;
        right: 7px;
        width: 22px;
        height: 22px;
        border-radius: 50%;
        border: none;
        background: #864d24;
        color: #fff;
        font-family: 'LilitaOne', sans-serif;
        font-size: 12px;
        cursor: pointer;
        display: none;
        align-items: center;
        justify-content: center;
      }
      .chomp-dex-search-clear.visible { display: flex; }
      .chomp-dex-biome-select {
        padding: 7px 10px;
        border-radius: 10px;
        border: 3px solid #2e1608;
        background: #47240f;
        color: #FFE66B;
        font-family: 'LilitaOne', sans-serif;
        font-size: 13px;
        cursor: pointer;
        outline: none;
      }
      .chomp-dex-filters {
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
      }
      .chomp-dex-filter {
        font-family: 'LilitaOne', sans-serif;
        font-size: 12.5px;
        padding: 5px 10px;
        border-radius: 10px;
        border: 2.5px solid #2e1608;
        background: #5b3116;
        color: #f7dfc0;
        cursor: pointer;
        box-shadow: 0 2px 0 #2e1608;
        transition: transform 0.1s ease;
      }
      .chomp-dex-filter:hover { transform: translateY(-1px); }
      .chomp-dex-filter.active {
        background: linear-gradient(180deg, #ffe45c 0%, #e5a324 100%);
        color: #2e1608;
      }
      .chomp-dex-detail {
        display: none;
        align-items: center;
        gap: 14px;
        padding: 10px 16px;
        background: linear-gradient(180deg, #12507d 0%, #0b2f50 100%);
        border-bottom: 3.5px solid #2e1608;
        position: relative;
      }
      .chomp-dex-detail.open { display: flex; }
      .chomp-dex-detail-art {
        width: 96px;
        height: 70px;
        border-radius: 12px;
        border: 3px solid #2e1608;
        background: radial-gradient(circle at 50% 45%, #2387c4 0%, #0b3354 95%);
        display: flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
        padding: 6px;
      }
      .chomp-dex-detail-art img, .chomp-dex-detail-art canvas {
        max-width: 100%;
        max-height: 100%;
        object-fit: contain;
      }
      .chomp-dex-detail-info {
        flex: 1;
        min-width: 0;
        display: flex;
        flex-direction: column;
        gap: 4px;
      }
      .chomp-dex-detail-name {
        font-family: 'LilitaOne', sans-serif;
        font-size: 19px;
        color: #FFE66B;
        text-shadow: 0 2px 0 #0b2340;
      }
      .chomp-dex-detail-stats {
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
      }
      .chomp-dex-stat-chip {
        font-family: 'LilitaOne', sans-serif;
        font-size: 11.5px;
        padding: 2px 8px;
        border-radius: 999px;
        background: rgba(5, 22, 42, 0.72);
        border: 2px solid rgba(155, 249, 255, 0.35);
        color: #d6f7ff;
      }
      .chomp-dex-detail-bio {
        font-size: 12.5px;
        color: #eef9ff;
        line-height: 1.35;
      }
      .chomp-dex-detail-close {
        position: absolute;
        top: 8px;
        right: 10px;
        width: 26px;
        height: 26px;
        border-radius: 8px;
        border: 2px solid #2e1608;
        background: #c73c32;
        color: #fff;
        font-family: 'LilitaOne', sans-serif;
        font-size: 13px;
        cursor: pointer;
      }
      .chomp-dex-grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(164px, 1fr));
        grid-auto-rows: max-content;
        align-content: start;
        align-items: stretch;
        gap: 11px;
        padding: 13px 16px;
        overflow-y: auto;
        -webkit-overflow-scrolling: touch;
        flex: 1;
        min-height: 0;
      }
      .chomp-dex-empty {
        grid-column: 1 / -1;
        text-align: center;
        padding: 36px 16px;
        font-family: 'LilitaOne', sans-serif;
        font-size: 18px;
        color: #ffe2b3;
        background: rgba(46, 22, 8, 0.34);
        border: 3px dashed rgba(255, 224, 178, 0.35);
        border-radius: 16px;
      }
      .chomp-dex-card {
        position: relative;
        background: linear-gradient(180deg, #b06f3b 0%, #824a21 100%);
        border: 3.5px solid #2e1608;
        border-radius: 15px;
        padding: 10px 9px 10px;
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 6px;
        text-align: center;
        box-shadow: 0 4px 0 #2e1608, inset 0 2px 0 rgba(255, 224, 178, 0.25);
        min-width: 0;
        height: auto;
        overflow: hidden;
        transition: transform 0.12s ease, box-shadow 0.12s ease;
        cursor: pointer;
      }
      .chomp-dex-card::before {
        content: '';
        position: absolute;
        top: 0;
        left: 0;
        right: 0;
        height: 5px;
        background: var(--tier-accent, #4EE1FF);
      }
      .chomp-dex-card:hover {
        transform: translateY(-2px);
        box-shadow: 0 6px 0 #2e1608, inset 0 2px 0 rgba(255, 224, 178, 0.35);
      }
      .chomp-dex-card.selected {
        outline: 3.5px solid #FFE65C;
        outline-offset: 1px;
      }
      .chomp-dex-card.locked {
        background: linear-gradient(180deg, #693b1d 0%, #4a2610 100%);
        opacity: 0.9;
        cursor: default;
      }
      .chomp-dex-card.locked:hover {
        transform: none;
        box-shadow: 0 4px 0 #2e1608;
      }
      .chomp-dex-card-top {
        width: 100%;
        display: flex;
        align-items: center;
        justify-content: space-between;
        margin-top: 2px;
      }
      .chomp-dex-score-tag {
        font-family: 'LilitaOne', sans-serif;
        font-size: 11px;
        color: #9BF9FF;
      }
      .chomp-dex-num {
        font-family: 'LilitaOne', sans-serif;
        font-size: 11px;
        color: #ffd88a;
        line-height: 1;
      }
      .chomp-dex-art {
        width: 100%;
        max-width: 126px;
        height: 80px;
        padding: 7px;
        box-sizing: border-box;
        border-radius: 12px;
        border: 3px solid #2e1608;
        background: radial-gradient(circle at 50% 45%, #1d75ad 0%, #0b3354 95%);
        display: flex;
        align-items: center;
        justify-content: center;
        overflow: hidden;
        flex-shrink: 0;
      }
      .chomp-dex-art img, .chomp-dex-art canvas {
        max-width: 100%;
        max-height: 100%;
        width: auto;
        height: auto;
        object-fit: contain;
        display: block;
      }
      .chomp-dex-card.locked .chomp-dex-art img {
        filter: brightness(0) opacity(0.55);
      }
      .chomp-dex-name {
        font-family: 'LilitaOne', sans-serif;
        font-size: 14.5px;
        line-height: 1.18;
        color: #FFF9EB;
        text-shadow: 0 2px 0 #2e1608;
        width: 100%;
        overflow-wrap: break-word;
      }
      .chomp-dex-badges {
        display: flex;
        flex-wrap: wrap;
        justify-content: center;
        gap: 4px;
        max-width: 100%;
      }
      .chomp-dex-pill {
        font-family: 'LilitaOne', sans-serif;
        font-size: 10.5px;
        padding: 2px 7px;
        border-radius: 999px;
        border: 2px solid #2e1608;
        color: #2e1608;
      }
      .chomp-dex-bio {
        font-size: 11.5px;
        color: #f7e6cc;
        line-height: 1.3;
        width: 100%;
        overflow-wrap: break-word;
      }
      .chomp-dex-footer {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: center;
        gap: 10px;
        padding: 9px 14px;
        background: linear-gradient(180deg, #864d24 0%, #633616 100%);
        border-top: 4px solid #2e1608;
        flex-shrink: 0;
      }
      .chomp-dex-page-btn {
        font-family: 'LilitaOne', sans-serif;
        font-size: 14px;
        padding: 7px 14px;
        min-height: 36px;
        border-radius: 10px;
        border: 3px solid #2e1608;
        background: linear-gradient(180deg, #d89652 0%, #a8642b 100%);
        color: #fff;
        text-shadow: 0 2px 0 #2e1608;
        cursor: pointer;
        box-shadow: 0 3px 0 #2e1608;
      }
      .chomp-dex-page-btn:disabled {
        opacity: 0.45;
        cursor: default;
      }
      .chomp-dex-page-info {
        font-family: 'LilitaOne', sans-serif;
        font-size: 14px;
        color: #FFE66B;
        text-shadow: 0 2px 0 #2e1608;
        text-align: center;
      }

      /* Mobile Portrait */
      @media (max-width: 600px) {
        .chomp-dex-backdrop { padding: 8px; }
        .chomp-dex-modal { max-height: 95dvh; border-width: 4px; border-radius: 16px; }
        .chomp-dex-header { padding: 8px 12px; gap: 6px; }
        .chomp-dex-title { font-size: 20px; }
        .chomp-dex-count { font-size: 12px; padding: 4px 10px; }
        .chomp-dex-close { font-size: 15px; padding: 6px 12px; }
        .chomp-dex-toolbar { padding: 8px 10px; gap: 6px; }
        .chomp-dex-biome-select { width: 100%; font-size: 12.5px; }
        .chomp-dex-filters {
          width: 100%;
          flex-wrap: nowrap;
          overflow-x: auto;
          -webkit-overflow-scrolling: touch;
          padding-bottom: 2px;
        }
        .chomp-dex-filter { flex-shrink: 0; font-size: 11.5px; padding: 5px 9px; }
        .chomp-dex-detail { flex-direction: column; align-items: flex-start; padding: 9px 12px; gap: 8px; }
        .chomp-dex-detail-art { width: 76px; height: 54px; }
        .chomp-dex-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; padding: 10px; }
        .chomp-dex-card { padding: 8px 7px 9px; gap: 5px; }
        .chomp-dex-art { height: 68px; padding: 5px; }
        .chomp-dex-name { font-size: 13.5px; }
        .chomp-dex-bio { font-size: 11px; }
        .chomp-dex-footer { padding: 7px 10px; gap: 8px; }
        .chomp-dex-page-info { font-size: 12px; }
      }

      /* Mobile Landscape (short viewport) */
      @media (max-height: 500px) {
        .chomp-dex-backdrop { padding: 6px; }
        .chomp-dex-modal { max-height: 96dvh; border-width: 4px; border-radius: 16px; }
        .chomp-dex-header { padding: 6px 12px; }
        .chomp-dex-title { font-size: 19px; }
        .chomp-dex-progress-track { display: none; }
        .chomp-dex-toolbar { padding: 6px 12px; gap: 5px; }
        .chomp-dex-filters { flex-wrap: nowrap; overflow-x: auto; }
        .chomp-dex-filter { flex-shrink: 0; font-size: 11px; padding: 4px 8px; }
        .chomp-dex-grid { grid-template-columns: repeat(auto-fill, minmax(146px, 1fr)); gap: 8px; padding: 8px 12px; }
        .chomp-dex-art { height: 64px; padding: 5px; }
        .chomp-dex-footer { padding: 5px 10px; gap: 8px; }
        .chomp-dex-page-btn { font-size: 12.5px; padding: 4px 10px; min-height: 30px; }
      }
    `;
      document.head.appendChild(this.styleEl);
      this.root = document.createElement("div");
      this.root.className = "chomp-dex-backdrop";
      this.root.setAttribute("role", "dialog");
      this.root.setAttribute("aria-label", "Maldivian FishDex");
      const modal = document.createElement("div");
      modal.className = "chomp-dex-modal";
      const header = document.createElement("div");
      header.className = "chomp-dex-header";
      const titleWrap = document.createElement("div");
      titleWrap.className = "chomp-dex-title-wrap";
      const title = document.createElement("div");
      title.className = "chomp-dex-title";
      title.textContent = "MALDIVIAN FISHDEX";
      const progressTrack = document.createElement("div");
      progressTrack.className = "chomp-dex-progress-track";
      this.progressFillEl = document.createElement("div");
      this.progressFillEl.className = "chomp-dex-progress-fill";
      progressTrack.appendChild(this.progressFillEl);
      titleWrap.append(title, progressTrack);
      const right = document.createElement("div");
      right.className = "chomp-dex-right";
      this.countEl = document.createElement("span");
      this.countEl.className = "chomp-dex-count";
      const closeBtn = document.createElement("button");
      closeBtn.className = "chomp-dex-close";
      closeBtn.textContent = "DONE";
      closeBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        this.close();
        this.onClose();
      });
      right.append(this.countEl, closeBtn);
      header.append(titleWrap, right);
      const toolbar = document.createElement("div");
      toolbar.className = "chomp-dex-toolbar";
      const searchRow = document.createElement("div");
      searchRow.className = "chomp-dex-search-row";
      const searchWrap = document.createElement("div");
      searchWrap.className = "chomp-dex-search-wrap";
      this.searchInput = document.createElement("input");
      this.searchInput.className = "chomp-dex-search";
      this.searchInput.type = "text";
      this.searchInput.placeholder = `Search ${TOTAL_FISH_SPECIES.toLocaleString()} reef species by name, # or color...`;
      this.searchInput.addEventListener("input", () => {
        this.searchQuery = this.searchInput.value.trim().toLowerCase();
        this.clearSearchBtn.classList.toggle("visible", this.searchQuery.length > 0);
        this.currentPage = 0;
        this.refreshUI();
      });
      this.clearSearchBtn = document.createElement("button");
      this.clearSearchBtn.type = "button";
      this.clearSearchBtn.className = "chomp-dex-search-clear";
      this.clearSearchBtn.textContent = "\u2715";
      this.clearSearchBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        this.searchInput.value = "";
        this.searchQuery = "";
        this.clearSearchBtn.classList.remove("visible");
        this.currentPage = 0;
        this.refreshUI();
      });
      searchWrap.append(this.searchInput, this.clearSearchBtn);
      this.biomeSelect = document.createElement("select");
      this.biomeSelect.className = "chomp-dex-biome-select";
      const allOpt = document.createElement("option");
      allOpt.value = "0";
      allOpt.textContent = "ALL BIOMES";
      this.biomeSelect.appendChild(allOpt);
      for (const m of STORY_MAPS) {
        const opt = document.createElement("option");
        opt.value = String(m.mapId);
        opt.textContent = `MAP ${m.mapId}: ${m.title.toUpperCase()}`;
        this.biomeSelect.appendChild(opt);
      }
      this.biomeSelect.addEventListener("change", () => {
        this.activeBiomeId = Number(this.biomeSelect.value) || 0;
        this.currentPage = 0;
        this.refreshUI();
      });
      searchRow.append(searchWrap, this.biomeSelect);
      const filtersWrap = document.createElement("div");
      filtersWrap.className = "chomp-dex-filters";
      const filterDefs = [
        { id: "all", label: "ALL" },
        { id: "found", label: "FOUND" },
        { id: "missing", label: "MISSING" },
        { id: "predators", label: "PREDATORS" },
        { id: "special", label: "SPECIAL FX" },
        { id: "tier0", label: "SMALL" },
        { id: "tier1", label: "MEDIUM" },
        { id: "tier2", label: "LARGE" },
        { id: "tier3", label: "MEGA" }
      ];
      for (const def of filterDefs) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "chomp-dex-filter" + (def.id === this.activeFilter ? " active" : "");
        btn.textContent = def.label;
        btn.addEventListener("click", (e) => {
          e.stopPropagation();
          this.activeFilter = def.id;
          this.currentPage = 0;
          this.refreshUI();
        });
        this.filterButtons.set(def.id, btn);
        filtersWrap.appendChild(btn);
      }
      toolbar.append(searchRow, filtersWrap);
      this.detailDrawerEl = document.createElement("div");
      this.detailDrawerEl.className = "chomp-dex-detail";
      this.gridEl = document.createElement("div");
      this.gridEl.className = "chomp-dex-grid";
      const footer = document.createElement("div");
      footer.className = "chomp-dex-footer";
      this.prevBtn = document.createElement("button");
      this.prevBtn.className = "chomp-dex-page-btn";
      this.prevBtn.textContent = "\u25C0 PREV";
      this.prevBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        if (this.currentPage > 0) {
          this.currentPage -= 1;
          this.refreshUI();
        }
      });
      this.pageInfoEl = document.createElement("span");
      this.pageInfoEl.className = "chomp-dex-page-info";
      this.nextBtn = document.createElement("button");
      this.nextBtn.className = "chomp-dex-page-btn";
      this.nextBtn.textContent = "NEXT \u25B6";
      this.nextBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        this.currentPage += 1;
        this.refreshUI();
      });
      footer.append(this.prevBtn, this.pageInfoEl, this.nextBtn);
      modal.append(header, toolbar, this.detailDrawerEl, this.gridEl, footer);
      this.root.appendChild(modal);
      this.root.addEventListener("pointerdown", (e) => e.stopPropagation());
      this.root.addEventListener("click", (e) => {
        e.stopPropagation();
        if (e.target === this.root) {
          this.close();
          this.onClose();
        }
      });
      document.body.appendChild(this.root);
      this.refreshUI();
    }
    isOpen() {
      return this.visible;
    }
    open(save) {
      this.save = save;
      this.visible = true;
      this.root.classList.add("open");
      this.refreshUI();
    }
    close() {
      this.visible = false;
      this.root.classList.remove("open");
    }
    updateSave(save) {
      this.save = save;
      if (this.visible) this.refreshUI();
    }
    isDiscovered(entry, baseSet, varSet) {
      if (entry.isBaseRaster && entry.baseKind) {
        return baseSet.has(entry.baseKind);
      }
      return varSet.has(entry.dexNumber);
    }
    renderDetailDrawer(entry) {
      if (!entry) {
        this.detailDrawerEl.classList.remove("open");
        this.detailDrawerEl.innerHTML = "";
        return;
      }
      const tierCfg = SIZE_TIERS[entry.tier] ?? SIZE_TIERS[0];
      this.detailDrawerEl.classList.add("open");
      this.detailDrawerEl.innerHTML = "";
      const art = document.createElement("div");
      art.className = "chomp-dex-detail-art";
      const iconSrc = entry.isBaseRaster && entry.baseKind ? FISH_SPECIES[entry.baseKind].iconFile : entry.iconFile;
      if (iconSrc) {
        const img = document.createElement("img");
        img.src = iconSrc;
        img.alt = entry.label;
        art.appendChild(img);
      } else {
        const canvas = document.createElement("canvas");
        canvas.width = 208;
        canvas.height = 144;
        drawCatalogFishThumbnail(canvas, entry, false);
        art.appendChild(canvas);
      }
      const info = document.createElement("div");
      info.className = "chomp-dex-detail-info";
      const name = document.createElement("div");
      name.className = "chomp-dex-detail-name";
      name.textContent = `#${String(entry.dexNumber).padStart(4, "0")}  ${entry.label}`;
      const stats = document.createElement("div");
      stats.className = "chomp-dex-detail-stats";
      const fxLabel = entry.statusEffect !== "none" ? entry.statusEffect.toUpperCase() : entry.predator ? "PREDATOR" : "PEACEFUL";
      const biomeList = entry.biomeIds.slice(0, 3).map((id) => STORY_MAPS.find((m) => m.mapId === id)?.title ?? `Map ${id}`).join(", ");
      stats.innerHTML = `
      <span class="chomp-dex-stat-chip">TIER: ${tierCfg.name}</span>
      <span class="chomp-dex-stat-chip">SCORE: +${entry.score}</span>
      <span class="chomp-dex-stat-chip">GROWTH: +${entry.growth}</span>
      <span class="chomp-dex-stat-chip">TRAIT: ${fxLabel}</span>
      ${biomeList ? `<span class="chomp-dex-stat-chip">HABITAT: ${biomeList}</span>` : ""}
    `;
      const bio = document.createElement("div");
      bio.className = "chomp-dex-detail-bio";
      bio.textContent = entry.bio;
      info.append(name, stats, bio);
      const closeDrawer = document.createElement("button");
      closeDrawer.type = "button";
      closeDrawer.className = "chomp-dex-detail-close";
      closeDrawer.textContent = "\u2715";
      closeDrawer.addEventListener("click", (e) => {
        e.stopPropagation();
        this.selectedDexNum = null;
        this.refreshUI();
      });
      this.detailDrawerEl.append(art, info, closeDrawer);
    }
    refreshUI() {
      const baseSet = new Set(this.save.discoveredFish);
      const varSet = new Set(this.save.discoveredVariants ?? []);
      const totalFound = baseSet.size + varSet.size;
      const pct = Math.min(100, Math.round(totalFound / Math.max(1, TOTAL_FISH_SPECIES) * 100));
      this.countEl.textContent = `${totalFound} / ${TOTAL_FISH_SPECIES} (${pct}%)`;
      this.progressFillEl.style.width = `${Math.max(2, pct)}%`;
      for (const [id, btn] of this.filterButtons.entries()) {
        btn.classList.toggle("active", id === this.activeFilter);
      }
      const catalog = getAllFishCatalog();
      const selectedEntry = this.selectedDexNum !== null ? catalog.find(
        (e) => e.dexNumber === this.selectedDexNum && this.isDiscovered(e, baseSet, varSet)
      ) ?? null : null;
      this.renderDetailDrawer(selectedEntry);
      const filtered = catalog.filter((entry) => {
        const found = this.isDiscovered(entry, baseSet, varSet);
        if (this.activeFilter === "found" && !found) return false;
        if (this.activeFilter === "missing" && found) return false;
        if (this.activeFilter === "predators" && !entry.predator) return false;
        if (this.activeFilter === "special" && entry.statusEffect === "none") return false;
        if (this.activeFilter === "tier0" && entry.tier !== 0) return false;
        if (this.activeFilter === "tier1" && entry.tier !== 1) return false;
        if (this.activeFilter === "tier2" && entry.tier !== 2) return false;
        if (this.activeFilter === "tier3" && entry.tier !== 3) return false;
        if (this.activeBiomeId > 0) {
          const mappedBiome = (this.activeBiomeId - 1) % 8 + 1;
          if (!entry.biomeIds.includes(this.activeBiomeId) && !entry.biomeIds.includes(mappedBiome)) {
            return false;
          }
        }
        if (this.searchQuery) {
          const hay = `${entry.dexNumber} ${entry.label} ${entry.palette.name} ${entry.pattern} ${entry.statusEffect}`.toLowerCase();
          if (!hay.includes(this.searchQuery)) return false;
        }
        return true;
      });
      const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
      this.currentPage = Math.max(0, Math.min(this.currentPage, totalPages - 1));
      const start = this.currentPage * PAGE_SIZE;
      const pageItems = filtered.slice(start, start + PAGE_SIZE);
      this.prevBtn.disabled = this.currentPage <= 0;
      this.nextBtn.disabled = this.currentPage >= totalPages - 1;
      this.pageInfoEl.textContent = `PAGE ${this.currentPage + 1} / ${totalPages}  (${filtered.length} SPECIES)`;
      this.gridEl.innerHTML = "";
      if (pageItems.length === 0) {
        const empty = document.createElement("div");
        empty.className = "chomp-dex-empty";
        empty.textContent = "No species match your current filter. Try clearing the search or choosing another tab!";
        this.gridEl.appendChild(empty);
        return;
      }
      for (const entry of pageItems) {
        const isFound = this.isDiscovered(entry, baseSet, varSet);
        const tierCfg = SIZE_TIERS[entry.tier] ?? SIZE_TIERS[0];
        const card = document.createElement("div");
        card.className = "chomp-dex-card" + (isFound ? "" : " locked") + (isFound && this.selectedDexNum === entry.dexNumber ? " selected" : "");
        card.style.setProperty("--tier-accent", tierCfg.color);
        if (isFound) {
          card.addEventListener("click", (e) => {
            e.stopPropagation();
            this.selectedDexNum = this.selectedDexNum === entry.dexNumber ? null : entry.dexNumber;
            this.refreshUI();
          });
        }
        const topRow = document.createElement("div");
        topRow.className = "chomp-dex-card-top";
        const scoreTag = document.createElement("span");
        scoreTag.className = "chomp-dex-score-tag";
        scoreTag.textContent = isFound ? `+${entry.score} PTS` : "LOCKED";
        const num = document.createElement("span");
        num.className = "chomp-dex-num";
        num.textContent = `#${String(entry.dexNumber).padStart(4, "0")}`;
        topRow.append(scoreTag, num);
        const art = document.createElement("div");
        art.className = "chomp-dex-art";
        const iconSrc = entry.isBaseRaster && entry.baseKind ? FISH_SPECIES[entry.baseKind].iconFile : entry.iconFile;
        if (iconSrc) {
          const img = document.createElement("img");
          img.src = iconSrc;
          img.alt = isFound ? entry.label : "Undiscovered fish";
          art.appendChild(img);
        } else {
          const canvas = document.createElement("canvas");
          canvas.width = 208;
          canvas.height = 144;
          drawCatalogFishThumbnail(canvas, entry, !isFound);
          art.appendChild(canvas);
        }
        const name = document.createElement("div");
        name.className = "chomp-dex-name";
        name.textContent = isFound ? entry.label : "???";
        const badges = document.createElement("div");
        badges.className = "chomp-dex-badges";
        const tierPill = document.createElement("span");
        tierPill.className = "chomp-dex-pill";
        tierPill.style.background = tierCfg.color;
        tierPill.textContent = tierCfg.name;
        badges.appendChild(tierPill);
        const fxPill = document.createElement("span");
        fxPill.className = "chomp-dex-pill";
        if (entry.statusEffect === "shock") {
          fxPill.style.background = "#FFE047";
          fxPill.textContent = "\u26A1 SHOCK";
        } else if (entry.statusEffect === "ink") {
          fxPill.style.background = "#C58CFF";
          fxPill.textContent = "\u25CF INK";
        } else if (entry.statusEffect === "poison") {
          fxPill.style.background = "#7BFF6B";
          fxPill.textContent = "\u2726 POISON";
        } else if (entry.predator) {
          fxPill.style.background = "#FF6B85";
          fxPill.style.color = "#FFFFFF";
          fxPill.textContent = "PREDATOR";
        } else {
          fxPill.style.background = "#9BF9FF";
          fxPill.textContent = "REEF";
        }
        badges.appendChild(fxPill);
        const bio = document.createElement("div");
        bio.className = "chomp-dex-bio";
        bio.textContent = isFound ? entry.bio : "Swim through the ocean biomes to discover!";
        card.append(topRow, art, name, badges, bio);
        this.gridEl.appendChild(card);
      }
    }
    destroy() {
      this.root.remove();
      this.styleEl.remove();
    }
  };

  // src/scenes/GuideOverlay.ts
  var GUIDE_SECTIONS = {
    basics: {
      heading: "CONTROLS & GROWTH",
      intro: "Swim smoothly, chomp smaller sea life to grow larger, and chain combos to rack up huge scores!",
      cards: [
        {
          icon: "\u{1F5B1}\uFE0F",
          badge: "MOVEMENT",
          badgeColor: "#4EE1FF",
          title: "Swim & Steer",
          body: "Move your mouse or drag on touch screens to swim. You can also steer with WASD / Arrow keys or a gamepad left stick."
        },
        {
          icon: "\u26A1",
          badge: "DASH",
          badgeColor: "#6BFF8A",
          title: "Burst Dash",
          body: "Click, tap the Dash button, press Space, or press Gamepad A to burst forward! Great for catching fast prey or escaping predators."
        },
        {
          icon: "\u{1F41F}",
          badge: "SIZE TIERS",
          badgeColor: "#FFE047",
          title: "Small \u2192 Medium \u2192 Large \u2192 Mega",
          body: 'Fish smaller than you are edible (green slot on the HUD). Larger predators marked with "!" will hurt you until you outgrow them!'
        },
        {
          icon: "\u{1F525}",
          badge: "COMBOS",
          badgeColor: "#FF9E3D",
          title: "Chomp Multipliers",
          body: "Keep biting before the combo timer runs out. A streak of 15 earns the x5 Mega Chomp multiplier."
        },
        {
          icon: "\u{1F41A}",
          badge: "COMPANIONS",
          badgeColor: "#FFD268",
          title: "Swim Together",
          body: "When hearts appear by a friend, keep close to guard them from bigger fish. On other dives Marlo speeds up dash recovery, Old Pinch blocks a hit, Nova scatters predators, and Dot draws pearls closer."
        }
      ]
    },
    powerups: {
      heading: "POWERUPS, CLAMS & CHESTS",
      intro: "Grab glowing pickups and seabed treasures to turn the tide and unlock permanent upgrades.",
      cards: [
        {
          icon: "\u{1F4A8}",
          badge: "FRENZY DASH",
          badgeColor: "#FFCA4A",
          title: "Unlimited Turbo Dash",
          body: "Zero dash cooldown and blazing speed! Dashing during Frenzy lets you plow safely past hazards."
        },
        {
          icon: "\u{1F6E1}\uFE0F",
          badge: "PEARL SHIELD",
          badgeColor: "#6CF5E8",
          title: "Hit & Status Protection",
          body: "Absorbs one predator bite or hazard hit and shields you from Shock, Poison, and Ink status effects."
        },
        {
          icon: "\u{1F9B7}",
          badge: "RARE \u2022 MEGA JAW",
          badgeColor: "#FFD268",
          title: "Eat Any Fish",
          body: "Eat at least 12 fish to give Mega Jaw a chance to appear. Its golden glow lets Pip eat even giant sharks for a short time."
        },
        {
          icon: "\u{1F9AA}",
          badge: "SEABED CLAMS",
          badgeColor: "#FFFFFF",
          title: "White Growth Pearls",
          body: "Clams slowly grow White Growth Pearls on the ocean floor. Spend them in the EVOLVE tree for permanent perks & apex forms!"
        },
        {
          icon: "\u{1F9F0}",
          badge: "PEARL CHESTS",
          badgeColor: "#FFE047",
          title: "Timed Treasure Risk",
          body: "Open chests hold huge bonus pearls\u2014but when a chest rattles and flashes red, swim back before the lid snaps shut!"
        },
        {
          icon: "\u2B50",
          badge: "STARFISH BOOST",
          badgeColor: "#D59BFF",
          title: "Instant Combo & Growth",
          body: "Instantly boosts your combo streak, fills the Frenzy meter, and adds bonus score and growth."
        }
      ]
    },
    hazards: {
      heading: "HAZARDS & STATUS EFFECTS",
      intro: "Later ocean maps bring smarter predators, swirling currents, mechanical subs, and tricky sea creatures.",
      cards: [
        {
          icon: "\u{1F988}",
          badge: "PREDATORS",
          badgeColor: "#FF5C8A",
          title: "Barracudas, Sailfish & Sharks",
          body: 'Watch for the red "!" alert above chasing hunters. Predators grow faster and sharper in deeper maps\u2014dash away until you reach their tier!'
        },
        {
          icon: "\u{1F300}",
          badge: "WHIRLPOOLS",
          badgeColor: "#4EE1FF",
          title: "Swirling Currents",
          body: "Pulls nearby fish and Pip toward the vortex center. Use Dash to break free if caught near the edge."
        },
        {
          icon: "\u{1F6A2}",
          badge: "SUBMARINES",
          badgeColor: "#FF9E3D",
          title: "Depth Charges",
          body: "Quirky subs cruise the reef and drop blinking depth charges. Stay clear of the expanding red blast ring!"
        },
        {
          icon: "\u26A1",
          badge: "STATUS EFFECTS",
          badgeColor: "#C58CFF",
          title: "Shock, Poison & Ink",
          body: "Electric Rays briefly stun you, Pufferfish & Lionfish slow you with Poison, and Octopuses squirt Ink across the screen. Pearl Shield blocks them!"
        }
      ]
    },
    modes: {
      heading: "BREACHING, BOSSES & MODES",
      intro: "Master sky leaps, topple biome bosses, and test your skills in Daily Challenges and Endless Waves!",
      cards: [
        {
          icon: "\u{1F30A}",
          badge: "SKY BREACH",
          badgeColor: "#6BFFEA",
          title: "Leap Above the Waves",
          body: "Unlock the Sky Breach Fin in the Shop (or reach Level 3) to dash upward through sunlit waves for arcs of Sky Pearls\u2014watch out for Coastal Swoopers!"
        },
        {
          icon: "\u{1F451}",
          badge: "BOSS BATTLES",
          badgeColor: "#FFE047",
          title: "Stun Orbs & Tail Chomps",
          body: "At Stage 7 of every map, a Biome Boss arrives! Grab glowing Stun Orbs or chomp the boss from behind when its shield drops."
        },
        {
          icon: "\u{1F4C5}",
          badge: "DAILY CHALLENGE",
          badgeColor: "#FFBA47",
          title: "New Seed Every Day",
          body: "A unique daily biome and gameplay modifier (Turbo Tides, Pearl Storm, Glass Cannon & more) with bonus Pink & Growth Pearl rewards!"
        },
        {
          icon: "\u267E\uFE0F",
          badge: "ENDLESS SURVIVAL",
          badgeColor: "#FF6B4A",
          title: "Escalating Ocean Waves",
          body: "Survive wave after wave of tougher predators, shifting biomes, and Boss Waves every 5 rounds. Chase your highest wave & score!"
        }
      ]
    }
  };
  var GuideOverlay = class {
    root;
    styleEl;
    tabButtons = /* @__PURE__ */ new Map();
    contentEl;
    activeTab = "basics";
    visible = false;
    onClose;
    constructor(onClose) {
      this.onClose = onClose;
      this.styleEl = document.createElement("style");
      this.styleEl.textContent = `
      .chomp-guide-backdrop {
        position: fixed;
        inset: 0;
        z-index: 930;
        display: none;
        align-items: center;
        justify-content: center;
        background: rgba(5, 22, 40, 0.78);
        padding: 14px;
        font-family: 'VarelaRound', sans-serif;
        pointer-events: auto;
      }
      .chomp-guide-backdrop.open { display: flex; }
      .chomp-guide-modal {
        width: min(880px, 100%);
        max-height: min(650px, 94dvh);
        background:
          repeating-linear-gradient(
            180deg,
            rgba(62, 30, 12, 0.14) 0px,
            rgba(62, 30, 12, 0.14) 3px,
            transparent 3px,
            transparent 26px
          ),
          linear-gradient(180deg, #9a6032 0%, #6f3f1d 100%);
        border: 5px solid #2e1608;
        border-radius: 22px;
        box-shadow: 0 12px 0 #200e04, inset 0 4px 0 rgba(255, 224, 178, 0.28);
        display: flex;
        flex-direction: column;
        overflow: hidden;
        color: #fff6e5;
      }
      .chomp-guide-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        padding: 12px 18px;
        background: linear-gradient(180deg, #b5733c 0%, #864d24 100%);
        border-bottom: 4px solid #2e1608;
      }
      .chomp-guide-title {
        font-family: 'LilitaOne', sans-serif;
        font-size: clamp(20px, 3.6vw, 31px);
        color: #FFE66B;
        text-shadow: 0 3px 0 #2e1608, -2px -2px 0 #2e1608, 2px -2px 0 #2e1608, -2px 2px 0 #2e1608, 2px 2px 0 #2e1608;
        letter-spacing: 0.5px;
      }
      .chomp-guide-close {
        font-family: 'LilitaOne', sans-serif;
        font-size: 18px;
        color: #fff;
        background: linear-gradient(180deg, #e05246 0%, #a82c22 100%);
        border: 3.5px solid #2e1608;
        border-radius: 12px;
        padding: 6px 16px;
        cursor: pointer;
        box-shadow: 0 4px 0 #2e1608;
        text-shadow: 0 2px 0 #2e1608;
      }
      .chomp-guide-close:hover { transform: scale(1.05); }
      .chomp-guide-tabs {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
        padding: 10px 16px;
        background: rgba(46, 22, 8, 0.34);
        border-bottom: 3px solid #2e1608;
      }
      .chomp-guide-tab {
        font-family: 'LilitaOne', sans-serif;
        font-size: 14px;
        padding: 7px 14px;
        border-radius: 11px;
        border: 3px solid #2e1608;
        background: #5b3116;
        color: #f7dfc0;
        cursor: pointer;
        box-shadow: 0 3px 0 #2e1608;
        transition: transform 0.1s ease;
      }
      .chomp-guide-tab:hover { transform: translateY(-1px); }
      .chomp-guide-tab.active {
        background: linear-gradient(180deg, #ffe45c 0%, #e5a324 100%);
        color: #2e1608;
      }
      .chomp-guide-body {
        padding: 14px 16px 18px;
        overflow-y: auto;
        -webkit-overflow-scrolling: touch;
        flex: 1;
        min-height: 0;
      }
      .chomp-guide-intro {
        font-size: 14px;
        color: #fff4df;
        background: rgba(11, 35, 64, 0.55);
        border: 2.5px solid #2e1608;
        border-radius: 12px;
        padding: 9px 13px;
        margin-bottom: 12px;
        line-height: 1.4;
      }
      .chomp-guide-grid {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 11px;
      }
      .chomp-guide-card {
        background: linear-gradient(180deg, #b06f3b 0%, #824a21 100%);
        border: 3.5px solid #2e1608;
        border-radius: 15px;
        padding: 11px 12px;
        box-shadow: 0 4px 0 #2e1608, inset 0 2px 0 rgba(255, 224, 178, 0.25);
        display: flex;
        flex-direction: column;
        gap: 6px;
      }
      .chomp-guide-card-top {
        display: flex;
        align-items: center;
        gap: 8px;
      }
      .chomp-guide-icon {
        width: 34px;
        height: 34px;
        border-radius: 10px;
        background: rgba(11, 35, 64, 0.72);
        border: 2.5px solid #2e1608;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 18px;
        flex-shrink: 0;
      }
      .chomp-guide-badge {
        font-family: 'LilitaOne', sans-serif;
        font-size: 11px;
        padding: 2px 9px;
        border-radius: 999px;
        border: 2px solid #2e1608;
        color: #0b2340;
      }
      .chomp-guide-card-title {
        font-family: 'LilitaOne', sans-serif;
        font-size: 16.5px;
        color: #FFE66B;
        text-shadow: 0 2px 0 #2e1608;
        line-height: 1.15;
      }
      .chomp-guide-card-text {
        font-size: 13px;
        line-height: 1.38;
        color: #fff3de;
      }
      @media (max-width: 600px) {
        .chomp-guide-backdrop { padding: 8px; }
        .chomp-guide-header { padding: 9px 12px; }
        .chomp-guide-tabs {
          padding: 8px 10px;
          flex-wrap: nowrap;
          overflow-x: auto;
        }
        .chomp-guide-tab {
          flex-shrink: 0;
          font-size: 12.5px;
          padding: 6px 11px;
        }
        .chomp-guide-grid { grid-template-columns: 1fr; }
      }
      @media (max-height: 500px) {
        .chomp-guide-backdrop { padding: 6px; }
        .chomp-guide-header { padding: 6px 12px; }
        .chomp-guide-tabs { padding: 6px 10px; }
        .chomp-guide-body { padding: 10px 12px; }
      }
    `;
      document.head.appendChild(this.styleEl);
      this.root = document.createElement("div");
      this.root.className = "chomp-guide-backdrop";
      this.root.setAttribute("role", "dialog");
      this.root.setAttribute("aria-label", "How to Play Guide");
      const modal = document.createElement("div");
      modal.className = "chomp-guide-modal";
      const header = document.createElement("div");
      header.className = "chomp-guide-header";
      const title = document.createElement("div");
      title.className = "chomp-guide-title";
      title.textContent = "CADET REEF GUIDE";
      const closeBtn = document.createElement("button");
      closeBtn.className = "chomp-guide-close";
      closeBtn.textContent = "DONE";
      closeBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        this.close();
        this.onClose();
      });
      header.append(title, closeBtn);
      const tabs = document.createElement("div");
      tabs.className = "chomp-guide-tabs";
      const tabDefs = [
        { id: "basics", label: "CONTROLS & GROWTH" },
        { id: "powerups", label: "POWERUPS & CLAMS" },
        { id: "hazards", label: "HAZARDS & STATUS" },
        { id: "modes", label: "MODES & BOSSES" }
      ];
      for (const def of tabDefs) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "chomp-guide-tab" + (def.id === this.activeTab ? " active" : "");
        btn.textContent = def.label;
        btn.addEventListener("click", (e) => {
          e.stopPropagation();
          this.activeTab = def.id;
          this.renderTab();
        });
        this.tabButtons.set(def.id, btn);
        tabs.appendChild(btn);
      }
      this.contentEl = document.createElement("div");
      this.contentEl.className = "chomp-guide-body";
      modal.append(header, tabs, this.contentEl);
      this.root.appendChild(modal);
      this.root.addEventListener("pointerdown", (e) => e.stopPropagation());
      this.root.addEventListener("click", (e) => {
        e.stopPropagation();
        if (e.target === this.root) {
          this.close();
          this.onClose();
        }
      });
      document.body.appendChild(this.root);
      this.renderTab();
    }
    isOpen() {
      return this.visible;
    }
    open() {
      this.visible = true;
      this.root.classList.add("open");
      this.renderTab();
    }
    close() {
      this.visible = false;
      this.root.classList.remove("open");
    }
    renderTab() {
      for (const [id, btn] of this.tabButtons.entries()) {
        btn.classList.toggle("active", id === this.activeTab);
      }
      const section = GUIDE_SECTIONS[this.activeTab];
      this.contentEl.innerHTML = "";
      const intro = document.createElement("div");
      intro.className = "chomp-guide-intro";
      intro.textContent = section.intro;
      this.contentEl.appendChild(intro);
      const grid = document.createElement("div");
      grid.className = "chomp-guide-grid";
      for (const item of section.cards) {
        const card = document.createElement("div");
        card.className = "chomp-guide-card";
        const top = document.createElement("div");
        top.className = "chomp-guide-card-top";
        const icon = document.createElement("div");
        icon.className = "chomp-guide-icon";
        icon.textContent = item.icon;
        const badge = document.createElement("span");
        badge.className = "chomp-guide-badge";
        badge.style.background = item.badgeColor;
        badge.textContent = item.badge;
        top.append(icon, badge);
        const h = document.createElement("div");
        h.className = "chomp-guide-card-title";
        h.textContent = item.title;
        const p = document.createElement("div");
        p.className = "chomp-guide-card-text";
        p.textContent = item.body;
        card.append(top, h, p);
        grid.appendChild(card);
      }
      this.contentEl.appendChild(grid);
    }
    destroy() {
      this.root.remove();
      this.styleEl.remove();
    }
  };

  // src/scenes/mapLayout.ts
  var import_phaser7 = __toESM(require_phaser());
  var portraitPatterns = [
    [0.24, 0.72, 0.28, 0.74, 0.26, 0.72, 0.5],
    // S-wave left-start
    [0.74, 0.28, 0.72, 0.26, 0.74, 0.3, 0.5],
    // S-wave right-start
    [0.26, 0.52, 0.76, 0.62, 0.34, 0.24, 0.54],
    // Sweeping C-arc
    [0.72, 0.48, 0.24, 0.38, 0.66, 0.76, 0.46],
    // Reverse C-arc
    [0.22, 0.46, 0.74, 0.5, 0.26, 0.54, 0.76],
    // Ascending cascade
    [0.76, 0.52, 0.24, 0.5, 0.74, 0.46, 0.24]
    // Descending cascade
  ];
  function mapNodePosition(i, count, mapId, mapX, mapY, width, mapTop, mapBottom, nodeScale, isPortrait) {
    const usableH = Math.max(110, mapBottom - mapTop);
    const pattern = portraitPatterns[Math.max(0, mapId - 1) % portraitPatterns.length];
    let nx;
    let ny;
    if (isPortrait) {
      if (count <= 2) {
        nx = width * (i === 0 ? 0.32 : 0.68);
        ny = mapTop + usableH * (i === 0 ? 0.38 : 0.64);
      } else {
        const frac = i / (count - 1);
        nx = width * (pattern[i % pattern.length] ?? 0.5);
        ny = mapTop + 34 + (usableH - 76) * frac;
      }
    } else {
      nx = width * (0.08 + mapX * 0.84);
      ny = mapTop + usableH * ((mapY - 0.16) / 0.62);
    }
    const marginTop = Math.round(46 * nodeScale) + 8;
    const marginBot = Math.round(44 * nodeScale) + 6;
    const clampedY = import_phaser7.default.Math.Clamp(ny, mapTop + marginTop, Math.max(mapTop + marginTop, mapBottom - marginBot));
    return { x: nx, y: clampedY };
  }

  // src/scenes/HudOverlay.ts
  var import_phaser8 = __toESM(require_phaser());
  var HudOverlay = class {
    scene;
    callbacks;
    // =========================================================================
    // --- UPGRADED TOP IN-GAME HUD BAR ---
    // =========================================================================
    hudContainer;
    hudBarBg;
    // Zone 1 (Left): MENU + SFX + Hearts
    menuGroup;
    muteLabel;
    heartIcons = [];
    // Zone 2 (Left-Center): GROWTH Bar + Level's Fish Menu
    growthGroup;
    growthBg;
    growthFill;
    growthHeaderText;
    fishMenuSlots = [];
    // Zone 3 (Center): "CHOMP!" Bonus/Combo Meter (or Boss HP Bar)
    chompMeterGroup;
    chompMeterBg;
    chompMeterFill;
    chompMeterTitle;
    chompMeterSub;
    bossBarContainer;
    bossBarBg;
    bossBarFill;
    bossNameText;
    bossHintText;
    lastBossHpRatio = -1;
    // Zone 4 (Right-Center): SCORE + PEARLS
    scoreGroup;
    scoreText;
    hudPearlText;
    // Zone 5 (Far Right): ABILITY Meter (Dash + Sky Breach + Active Powerup)
    abilityGroup;
    dashFill;
    dashLabel;
    breachBadge;
    powerupContainer;
    powerupBg;
    powerupIcon;
    powerupText;
    powerupBar;
    bannerText;
    // Floating Level 1 Tutorial Prompt (wood/cartoon plank style)
    tutorialContainer;
    tutorialBg;
    tutorialBadgeBg;
    tutorialBadgeText;
    tutorialMsgText;
    tutorialProgressBg;
    tutorialProgressText;
    tutorialVisible = false;
    lastTutorialKey = "";
    // =========================================================================
    // --- POLISHED MAIN MENU / TITLE OVERLAY ---
    // =========================================================================
    titleContainer;
    titleScrim;
    titleTopBar;
    titlePearlText;
    titleGrowthPearlText;
    titleMuteLabel;
    titleCard;
    titleLogoImg;
    titleHeroSprite;
    titleHighScore;
    playBtn;
    titleDailyBtn;
    titleEndlessBtn;
    titleEvolveBtn;
    titleShopBtn;
    titleFishDexBtn;
    titleGuideBtn;
    // =========================================================================
    // --- FULL-SCREEN INTERACTIVE 10-MAP REEF ADVENTURE MAP ---
    // =========================================================================
    mapContainer;
    mapBgImage;
    mapTintOverlay;
    mapPathGfx;
    mapHeaderBg;
    mapHeaderTitle;
    mapBackBtn;
    mapEvolveBtn;
    mapShopBtn;
    mapPearlPill;
    mapPearlText;
    mapMuteBtn;
    mapMuteLabel;
    mapSetBtn;
    mapChapterBar;
    prevChapterBtn;
    nextChapterBtn;
    mapChapterTabs = [];
    mapChapterBanner;
    mapNodes = [];
    mapBranchBonusNodes = [];
    mapPathDots = [];
    mapSelectRing;
    mapFinnyAvatar;
    activeMapId = 1;
    // 1..12 for story maps, 0 for bonus atolls
    transitioning = false;
    transitionVeil;
    storyBarContainer;
    storyBarBg;
    storyPortraitRing;
    storyPortrait;
    storyLevelTitle;
    storyText;
    storyMetaText;
    diveInBtn;
    diveInLockedOverlay;
    isPortraitStoryLayout = false;
    storyTitleMaxW = 502;
    storyTextMaxW = 502;
    storyTextMaxH = 46;
    storyMetaMaxW = 502;
    currentDpr = 1;
    appliedTextDpr = 0;
    lastLayoutCssW = 1280;
    lastLayoutCssH = 720;
    fontRefreshHandler = null;
    // =========================================================================
    // --- GAME OVER / VICTORY OVERLAY ---
    // =========================================================================
    endContainer;
    endScrim;
    endCard;
    endHeader;
    endSub;
    endStars = [];
    endScoreVal;
    endBestVal;
    endPearlsVal;
    endStatsText;
    endNewBest;
    nextLevelBtn;
    playAgainBtn;
    endMapBtn;
    // Cached draw state
    lastGrowthRatio = -1;
    lastFrenzyRatio = -1;
    lastFrenzyHex = 16770652;
    lastDashRatio = -1;
    lastPowerupRatio = -1;
    lastPowerupHex = 16763466;
    lastComboTierMult = 1;
    lastFishMenuLevelId = -1;
    lastFishMenuTier = -1;
    lastFishMenuMega = false;
    lastScoreTextVal = -1;
    lastPearlsTextVal = -1;
    lastLivesVal = -1;
    lastMaxHeartsVal = -1;
    lastGrowthHeaderStr = "";
    lastGrowthColorStr = "";
    lastBossNameStr = "";
    lastBossHintStr = "";
    lastBossHintColor = "";
    lastChompTitleStr = "";
    lastChompTitleColor = "";
    lastChompSubStr = "";
    lastDashLabelStr = "";
    lastBreachBadgeStr = "";
    lastBreachBadgeColor = "";
    lastPowerupTextStr = "";
    lastPowerupColorStr = "";
    selectedLevelId = 1;
    currentSave = {
      ...DEFAULT_SAVE,
      levelBestScores: {},
      levelStars: {},
      ownedItems: [...DEFAULT_SAVE.ownedItems]
    };
    constructor(scene, callbacks, initialMuted) {
      this.scene = scene;
      this.callbacks = callbacks;
      this.hudContainer = scene.add.container(0, 0).setDepth(500);
      this.hudBarBg = scene.add.graphics();
      this.hudContainer.add(this.hudBarBg);
      this.menuGroup = scene.add.container(0, 0);
      const menuBtn = this.createCartoonButton(
        40,
        20,
        78,
        36,
        "MENU",
        3909862,
        1794964,
        () => this.callbacks.onOpenMap(),
        "16px"
      );
      const muteBtn = scene.add.container(110, 20);
      const muteBg = scene.add.graphics();
      this.drawCartoonPill(muteBg, -26, -18, 52, 36, 731722, 1858964, 3);
      this.muteLabel = scene.add.text(0, 0, initialMuted ? "OFF" : "SFX", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "15px",
        color: initialMuted ? "#FF7B89" : "#7BF2FF",
        stroke: "#0B2340",
        strokeThickness: 4
      }).setOrigin(0.5);
      const muteHit = scene.add.rectangle(0, 0, 56, 40, 0, 0).setInteractive({ useHandCursor: true }).setScrollFactor(0);
      muteHit.on("pointerdown", (pointer) => {
        pointer.event?.stopPropagation();
        const nowMuted = this.callbacks.onToggleMute();
        this.setMutedVisual(nowMuted);
      });
      muteBtn.add([muteBg, this.muteLabel, muteHit]);
      const hudSetBtn = this.createCartoonButton(
        160,
        20,
        44,
        36,
        "SET",
        3909862,
        1794964,
        () => this.callbacks.onOpenSettings(),
        "14px"
      );
      this.menuGroup.add([menuBtn, muteBtn, hudSetBtn]);
      for (let i = 0; i < MAX_LIVES + 1; i++) {
        const heart = scene.add.image(18 + i * 28, 54, "ui_heart").setScale(0.52).setVisible(i < MAX_LIVES);
        this.heartIcons.push(heart);
        this.menuGroup.add(heart);
      }
      this.hudContainer.add(this.menuGroup);
      this.growthGroup = scene.add.container(0, 0);
      this.growthBg = scene.add.graphics();
      this.drawCartoonPill(this.growthBg, 0, 0, 236, 68, 731722, 1195622, 3.5);
      this.growthHeaderText = scene.add.text(12, 11, "GROWTH \u2022 SMALL", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "12px",
        color: "#9BF9FF",
        stroke: "#0B2340",
        strokeThickness: 3
      }).setOrigin(0, 0.5);
      this.growthFill = scene.add.graphics();
      this.growthGroup.add([this.growthBg, this.growthHeaderText, this.growthFill]);
      for (let i = 0; i < 4; i++) {
        const slot = scene.add.container(32 + i * 56, 48);
        const ring = scene.add.graphics();
        const icon = scene.add.image(0, 0, "minnow").setDisplaySize(32, 24);
        const warnText = scene.add.text(14, -12, "!", {
          fontFamily: "LilitaOne, sans-serif",
          fontSize: "15px",
          color: "#FF5266",
          stroke: "#0B2340",
          strokeThickness: 4
        }).setOrigin(0.5).setVisible(false);
        slot.add([ring, icon, warnText]);
        this.growthGroup.add(slot);
        this.fishMenuSlots.push({
          container: slot,
          ring,
          icon,
          warnText,
          kind: null,
          tier: 0
        });
      }
      this.hudContainer.add(this.growthGroup);
      this.chompMeterGroup = scene.add.container(0, 0);
      this.chompMeterBg = scene.add.graphics();
      this.drawCartoonPill(this.chompMeterBg, -112, 0, 224, 66, 731722, 1395064, 4);
      this.chompMeterFill = scene.add.graphics();
      this.chompMeterTitle = scene.add.text(0, 17, "CHOMP!", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "23px",
        color: "#FFE047",
        stroke: "#0B2340",
        strokeThickness: 6
      }).setOrigin(0.5);
      this.chompMeterSub = scene.add.text(0, 47, "COMBO METER", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "13px",
        color: "#D8F8FF",
        stroke: "#0B2340",
        strokeThickness: 4
      }).setOrigin(0.5);
      this.chompMeterGroup.add([
        this.chompMeterBg,
        this.chompMeterFill,
        this.chompMeterTitle,
        this.chompMeterSub
      ]);
      this.hudContainer.add(this.chompMeterGroup);
      this.bossBarContainer = scene.add.container(0, 0).setVisible(false);
      this.bossBarBg = scene.add.graphics();
      this.drawCartoonPill(this.bossBarBg, -155, 0, 310, 66, 731722, 4527152, 4);
      this.bossBarFill = scene.add.graphics();
      this.bossNameText = scene.add.text(0, 15, "BOSS: IRONCLAD SUB-BOSS", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "15px",
        color: "#FFE047",
        stroke: "#0B2340",
        strokeThickness: 4
      }).setOrigin(0.5);
      this.bossHintText = scene.add.text(0, 52, "GRAB STUN ORB OR CHOMP TAIL!", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "12px",
        color: "#9BF9FF",
        stroke: "#0B2340",
        strokeThickness: 3
      }).setOrigin(0.5);
      this.bossBarContainer.add([this.bossBarBg, this.bossBarFill, this.bossNameText, this.bossHintText]);
      this.hudContainer.add(this.bossBarContainer);
      this.scoreGroup = scene.add.container(0, 0);
      const scorePlate = scene.add.graphics();
      this.drawCartoonPill(scorePlate, 0, 0, 166, 66, 731722, 1264248, 3.5);
      const scoreLbl = scene.add.text(12, 12, "SCORE", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "11px",
        color: "#9BF9FF",
        stroke: "#0B2340",
        strokeThickness: 3
      }).setOrigin(0, 0.5);
      this.scoreText = scene.add.text(12, 34, "0", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "26px",
        color: "#FFE65C",
        stroke: "#0B2340",
        strokeThickness: 5
      }).setOrigin(0, 0.5);
      const pearlDivider = scene.add.rectangle(104, 33, 2, 46, 4859408);
      const hudPearlIcon = scene.add.image(135, 22, "pearl_gem").setDisplaySize(22, 22);
      this.hudPearlText = scene.add.text(135, 46, "5", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "18px",
        color: "#FFF4C2",
        stroke: "#2E1608",
        strokeThickness: 4
      }).setOrigin(0.5, 0.5);
      this.scoreGroup.add([
        scorePlate,
        scoreLbl,
        this.scoreText,
        pearlDivider,
        hudPearlIcon,
        this.hudPearlText
      ]);
      this.hudContainer.add(this.scoreGroup);
      this.abilityGroup = scene.add.container(0, 0);
      const abilityBg = scene.add.graphics();
      this.drawCartoonPill(abilityBg, 0, 0, 128, 66, 731722, 1460856, 3.5);
      const abTitle = scene.add.text(64, 12, "ABILITY", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "11px",
        color: "#9BF9FF",
        stroke: "#0B2340",
        strokeThickness: 3
      }).setOrigin(0.5);
      this.dashFill = scene.add.graphics();
      this.dashLabel = scene.add.text(64, 32, "DASH!", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "15px",
        color: "#FFFFFF",
        stroke: "#0B2340",
        strokeThickness: 4
      }).setOrigin(0.5);
      this.breachBadge = scene.add.text(64, 53, "BREACH LOCKED", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "11px",
        color: "#93B8D4",
        stroke: "#0B2340",
        strokeThickness: 3
      }).setOrigin(0.5);
      this.abilityGroup.add([abilityBg, abTitle, this.dashFill, this.dashLabel, this.breachBadge]);
      this.hudContainer.add(this.abilityGroup);
      this.powerupContainer = scene.add.container(0, 0).setVisible(false);
      this.powerupBg = scene.add.graphics();
      this.drawCartoonPill(this.powerupBg, -110, 0, 220, 38, 731722, 1592442, 3);
      this.powerupBar = scene.add.graphics();
      this.powerupIcon = scene.add.image(-86, 19, "powerups", 0).setDisplaySize(28, 28);
      this.powerupText = scene.add.text(-64, 14, "FRENZY DASH", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "14px",
        color: "#FFE65C",
        stroke: "#0B2340",
        strokeThickness: 4
      }).setOrigin(0, 0.5);
      this.powerupContainer.add([
        this.powerupBg,
        this.powerupBar,
        this.powerupIcon,
        this.powerupText
      ]);
      this.hudContainer.add(this.powerupContainer);
      this.bannerText = scene.add.text(0, 0, "", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "40px",
        color: "#FFE65C",
        stroke: "#0B2340",
        strokeThickness: 10,
        align: "center"
      }).setOrigin(0.5).setAlpha(0).setDepth(520).setScrollFactor(0);
      this.tutorialContainer = scene.add.container(0, 0).setDepth(515).setVisible(false).setAlpha(0);
      this.tutorialBg = scene.add.graphics();
      this.drawCartoonPill(this.tutorialBg, -280, -34, 560, 68, 3020296, 10379312, 4.5, 0.96);
      this.tutorialBadgeBg = scene.add.graphics();
      this.tutorialBadgeText = scene.add.text(-206, 0, "SWIM", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "17px",
        color: "#FFF9EC",
        stroke: "#2E1608",
        strokeThickness: 4
      }).setOrigin(0.5);
      this.tutorialMsgText = scene.add.text(14, 0, "Move your mouse or finger to swim!", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "21px",
        color: "#FFF8EC",
        stroke: "#2E1608",
        strokeThickness: 5,
        align: "center"
      }).setOrigin(0.5);
      this.tutorialProgressBg = scene.add.graphics();
      this.tutorialProgressText = scene.add.text(236, 0, "1/4", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "17px",
        color: "#FFE65C",
        stroke: "#2E1608",
        strokeThickness: 4
      }).setOrigin(0.5);
      this.tutorialContainer.add([
        this.tutorialBg,
        this.tutorialBadgeBg,
        this.tutorialBadgeText,
        this.tutorialMsgText,
        this.tutorialProgressBg,
        this.tutorialProgressText
      ]);
      this.tutorialContainer.setScrollFactor(0, 0, true);
      this.hudContainer.setScrollFactor(0, 0, true);
      this.titleContainer = scene.add.container(0, 0).setDepth(600);
      this.titleScrim = scene.add.rectangle(0, 0, 100, 100, 271677, 0.12).setOrigin(0, 0);
      this.titleTopBar = scene.add.container(0, 0);
      const gpBg = scene.add.graphics();
      this.drawCartoonPill(gpBg, -340, -21, 94, 42, 731722, 1264248, 4);
      const gpIcon = scene.add.image(-316, 0, "ui_growth_pearl").setDisplaySize(24, 24);
      this.titleGrowthPearlText = scene.add.text(-296, 0, "3", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "21px",
        color: "#FFFFFF",
        stroke: "#2E1608",
        strokeThickness: 4
      }).setOrigin(0, 0.5);
      const tpBg = scene.add.graphics();
      this.drawCartoonPill(tpBg, -238, -21, 96, 42, 731722, 1264248, 4);
      const tpIcon = scene.add.image(-214, 0, "pearl_gem").setDisplaySize(24, 24);
      this.titlePearlText = scene.add.text(-194, 0, "5", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "21px",
        color: "#FFF4C2",
        stroke: "#2E1608",
        strokeThickness: 4
      }).setOrigin(0, 0.5);
      const titleSetBtn = this.createCartoonButton(
        -102,
        0,
        62,
        42,
        "SET",
        3909862,
        1794964,
        () => this.callbacks.onOpenSettings(),
        "16px"
      );
      const tMuteBg = scene.add.graphics();
      this.drawCartoonPill(tMuteBg, -62, -21, 62, 42, 731722, 1858964, 4);
      this.titleMuteLabel = scene.add.text(-31, 0, initialMuted ? "OFF" : "SFX", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "17px",
        color: initialMuted ? "#FF7B89" : "#7BF2FF",
        stroke: "#0B2340",
        strokeThickness: 4
      }).setOrigin(0.5);
      const tMuteHit = scene.add.rectangle(-31, 0, 66, 46, 0, 0).setInteractive({ useHandCursor: true }).setScrollFactor(0);
      tMuteHit.on("pointerdown", (pointer) => {
        pointer.event?.stopPropagation();
        const nowMuted = this.callbacks.onToggleMute();
        this.setMutedVisual(nowMuted);
      });
      this.titleTopBar.add([
        gpBg,
        gpIcon,
        this.titleGrowthPearlText,
        tpBg,
        tpIcon,
        this.titlePearlText,
        titleSetBtn,
        tMuteBg,
        this.titleMuteLabel,
        tMuteHit
      ]);
      this.titleCard = scene.add.container(0, 0);
      const sparkL = scene.add.image(-254, -126, "fx_spark").setScale(0.68);
      const sparkR = scene.add.image(252, -98, "fx_spark").setScale(0.56);
      scene.tweens.add({
        targets: [sparkL, sparkR],
        angle: 360,
        scale: 0.82,
        duration: 2400,
        yoyo: true,
        repeat: -1,
        ease: "Sine.easeInOut"
      });
      this.titleLogoImg = scene.add.image(0, -118, "chomp_logo").setScale(0.6);
      this.titleHeroSprite = scene.add.image(230, -144, "pip-portrait").setScale(0.22).setFlipX(true);
      scene.tweens.add({
        targets: this.titleHeroSprite,
        y: -158,
        angle: -6,
        duration: 1200,
        yoyo: true,
        repeat: -1,
        ease: "Sine.easeInOut"
      });
      this.titleDailyBtn = this.createCartoonButton(
        -178,
        20,
        138,
        58,
        "DAILY",
        11036984,
        6832162,
        () => this.callbacks.onOpenDaily(),
        "22px"
      );
      this.playBtn = this.createCartoonButton(
        0,
        18,
        194,
        70,
        "PLAY",
        3791206,
        1874242,
        () => {
          if (this.currentSave.unlockedLevel === 1 && !this.currentSave.levelStars[1]) {
            this.callbacks.onStartLevel(1);
          } else {
            this.playTitleToMapTransition();
          }
        },
        "35px"
      );
      this.titleEndlessBtn = this.createCartoonButton(
        178,
        20,
        138,
        58,
        "ENDLESS",
        11036984,
        6832162,
        () => this.callbacks.onStartEndless(),
        "20px"
      );
      this.titleEvolveBtn = this.createCartoonButton(
        -198,
        102,
        122,
        54,
        "EVOLVE",
        11036984,
        6832162,
        () => this.callbacks.onOpenEvolution(),
        "19px"
      );
      this.titleShopBtn = this.createCartoonButton(
        -66,
        102,
        122,
        54,
        "SHOP",
        11036984,
        6832162,
        () => this.callbacks.onOpenShop(),
        "20px"
      );
      this.titleFishDexBtn = this.createCartoonButton(
        66,
        102,
        122,
        54,
        "FISHDEX",
        11036984,
        6832162,
        () => this.callbacks.onOpenFishDex(),
        "18px"
      );
      this.titleGuideBtn = this.createCartoonButton(
        198,
        102,
        122,
        54,
        "GUIDE",
        11036984,
        6832162,
        () => this.callbacks.onOpenGuide(),
        "20px"
      );
      this.titleHighScore = scene.add.text(0, 158, "", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "17px",
        color: "#FFE047",
        stroke: "#0B2340",
        strokeThickness: 5
      }).setOrigin(0.5).setVisible(false);
      this.titleCard.add([
        sparkL,
        sparkR,
        this.titleLogoImg,
        this.titleHeroSprite,
        this.titleDailyBtn,
        this.playBtn,
        this.titleEndlessBtn,
        this.titleEvolveBtn,
        this.titleShopBtn,
        this.titleFishDexBtn,
        this.titleGuideBtn,
        this.titleHighScore
      ]);
      this.titleContainer.add([this.titleScrim, this.titleCard, this.titleTopBar]);
      this.titleContainer.setScrollFactor(0, 0, true);
      this.mapContainer = scene.add.container(0, 0).setDepth(620).setVisible(false);
      this.mapBgImage = scene.add.image(0, 0, "reef_map").setOrigin(0.5, 0.5);
      this.mapTintOverlay = scene.add.rectangle(0, 0, 100, 100, 336955, 0.14).setOrigin(0, 0);
      this.mapPathGfx = scene.add.graphics();
      this.mapSelectRing = scene.add.graphics();
      this.mapContainer.add([this.mapBgImage, this.mapTintOverlay, this.mapPathGfx, this.mapSelectRing]);
      this.mapHeaderBg = scene.add.graphics();
      this.mapHeaderTitle = scene.add.text(0, 0, "MALDIVIAN ISLANDS MAP", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "28px",
        color: "#FFE65C",
        stroke: "#0B2340",
        strokeThickness: 8
      }).setOrigin(0.5);
      this.mapBackBtn = this.createCartoonButton(
        0,
        0,
        100,
        44,
        "BACK",
        3909862,
        1794964,
        () => this.callbacks.onBackToTitle(),
        "18px"
      );
      this.mapEvolveBtn = this.createCartoonButton(
        0,
        0,
        112,
        44,
        "EVOLVE",
        10182117,
        6171813,
        () => this.callbacks.onOpenEvolution(),
        "18px"
      );
      this.mapPearlPill = scene.add.container(0, 0);
      const mpBg = scene.add.graphics();
      this.drawCartoonPill(mpBg, -46, -21, 92, 42, 731722, 1264248, 4);
      const mpIcon = scene.add.image(-24, 0, "pearl_gem").setDisplaySize(26, 26);
      this.mapPearlText = scene.add.text(-4, 0, "5", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "20px",
        color: "#9BF9FF",
        stroke: "#0B2340",
        strokeThickness: 4
      }).setOrigin(0, 0.5);
      this.mapPearlPill.add([mpBg, mpIcon, this.mapPearlText]);
      this.mapShopBtn = this.createCartoonButton(
        0,
        0,
        106,
        44,
        "SHOP",
        16758832,
        13204240,
        () => this.callbacks.onOpenShop(),
        "19px"
      );
      this.mapMuteBtn = scene.add.container(0, 0);
      const mapMuteBg = scene.add.graphics();
      this.drawCartoonPill(mapMuteBg, -28, -22, 56, 44, 731722, 1858964, 4);
      this.mapMuteLabel = scene.add.text(0, 0, initialMuted ? "OFF" : "SFX", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "17px",
        color: initialMuted ? "#FF7B89" : "#7BF2FF",
        stroke: "#0B2340",
        strokeThickness: 4
      }).setOrigin(0.5);
      const mapMuteHit = scene.add.rectangle(0, 0, 60, 48, 0, 0).setInteractive({ useHandCursor: true }).setScrollFactor(0);
      mapMuteHit.on("pointerdown", (pointer) => {
        pointer.event?.stopPropagation();
        const nowMuted = this.callbacks.onToggleMute();
        this.setMutedVisual(nowMuted);
      });
      this.mapMuteBtn.add([mapMuteBg, this.mapMuteLabel, mapMuteHit]);
      this.mapSetBtn = this.createCartoonButton(
        0,
        0,
        58,
        44,
        "SET",
        3909862,
        1794964,
        () => this.callbacks.onOpenSettings(),
        "16px"
      );
      this.mapContainer.add([
        this.mapHeaderBg,
        this.mapHeaderTitle,
        this.mapBackBtn,
        this.mapEvolveBtn,
        this.mapPearlPill,
        this.mapShopBtn,
        this.mapSetBtn,
        this.mapMuteBtn
      ]);
      this.mapChapterBar = scene.add.container(0, 0);
      this.prevChapterBtn = this.createCartoonButton(
        -278,
        0,
        40,
        34,
        "\u25C0",
        3909862,
        1794964,
        () => this.stepMapChapter(-1),
        "17px"
      );
      this.nextChapterBtn = this.createCartoonButton(
        278,
        0,
        40,
        34,
        "\u25B6",
        3909862,
        1794964,
        () => this.stepMapChapter(1),
        "17px"
      );
      this.mapChapterBar.add([this.prevChapterBtn, this.nextChapterBtn]);
      const tabOrder = [...STORY_MAPS.map((m) => m.mapId), 0];
      const tabSpacing = 39;
      const tabStartX = -((tabOrder.length - 1) * tabSpacing) * 0.5;
      for (let i = 0; i < tabOrder.length; i++) {
        const mId = tabOrder[i];
        const tabC = scene.add.container(tabStartX + i * tabSpacing, 0);
        const bg = scene.add.graphics();
        const lbl = scene.add.text(0, -1, mId === 0 ? "\u2605" : `${mId}`, {
          fontFamily: "LilitaOne, sans-serif",
          fontSize: mId === 0 ? "17px" : "15px",
          color: "#FFF9EC",
          stroke: "#2E1608",
          strokeThickness: 4
        }).setOrigin(0.5);
        const hit = scene.add.rectangle(0, 0, 36, 34, 0, 0).setInteractive({ useHandCursor: true }).setScrollFactor(0);
        hit.on("pointerdown", (pointer) => {
          pointer.event?.stopPropagation();
          this.selectMapChapter(mId);
        });
        tabC.add([bg, lbl, hit]);
        this.mapChapterBar.add(tabC);
        this.mapChapterTabs.push({ mapId: mId, container: tabC, bg, label: lbl });
      }
      this.mapChapterBanner = scene.add.text(0, 0, "", {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: "13px",
        color: "#FFF8EC",
        stroke: "#0B2340",
        strokeThickness: 2,
        lineSpacing: 3,
        backgroundColor: "rgba(11, 35, 64, 0.78)",
        padding: { x: 10, y: 5 },
        align: "center"
      }).setOrigin(0.5);
      this.mapContainer.add([this.mapChapterBar, this.mapChapterBanner]);
      for (let slotIdx = 0; slotIdx < 7; slotIdx++) {
        const nodeContainer = scene.add.container(0, 0);
        const pearlBg = scene.add.graphics();
        const numText = scene.add.text(0, -1, `${slotIdx + 1}`, {
          fontFamily: "LilitaOne, sans-serif",
          fontSize: "26px",
          color: "#FFFFFF",
          stroke: "#0B2340",
          strokeThickness: 6
        }).setOrigin(0.5);
        const lockIcon = scene.add.image(0, 0, "ui_lock").setScale(0.66).setVisible(false);
        const namePill = scene.add.text(0, 36, "", {
          fontFamily: "VarelaRound, sans-serif",
          fontSize: "16px",
          color: "#FFFFFF",
          stroke: "#0B2340",
          strokeThickness: 0,
          backgroundColor: "rgba(8, 42, 54, 0.94)",
          padding: { x: 8, y: 3 }
        }).setOrigin(0.5, 0);
        const tagPill = scene.add.text(0, -54, "BOSS", {
          fontFamily: "LilitaOne, sans-serif",
          fontSize: "12px",
          color: "#FFE047",
          stroke: "#0B2340",
          strokeThickness: 4,
          backgroundColor: "#C92A4C",
          padding: { x: 7, y: 2 }
        }).setOrigin(0.5, 0.5).setVisible(false);
        const stars = [];
        for (let s = 0; s < 3; s++) {
          const star = scene.add.image((s - 1) * 18, -34, "ui_star_dim").setScale(0.4);
          stars.push(star);
        }
        const hit = scene.add.circle(0, 0, 34, 0, 0).setInteractive({ useHandCursor: true }).setScrollFactor(0);
        const nodeRef = {
          levelId: slotIdx + 1,
          isBonus: false,
          container: nodeContainer,
          pearlBg,
          numText,
          namePill,
          tagPill,
          lockIcon,
          stars,
          hit
        };
        hit.on("pointerdown", (pointer) => {
          pointer.event?.stopPropagation();
          this.selectMapLevel(nodeRef.levelId, true);
        });
        hit.on("pointerover", () => {
          nodeContainer.setScale(nodeContainer.scaleX * 1.07);
        });
        hit.on("pointerout", () => {
          const baseScale = nodeContainer.getData("baseScale") ?? 1;
          nodeContainer.setScale(baseScale);
        });
        nodeContainer.add([pearlBg, numText, lockIcon, namePill, ...stars, tagPill, hit]);
        this.mapContainer.add(nodeContainer);
        this.mapNodes.push(nodeRef);
      }
      const totalPathDots = 6 * PATH_DOTS_PER_SEGMENT;
      for (let d = 0; d < totalPathDots; d++) {
        const dotContainer = scene.add.container(0, 0).setVisible(false);
        const gfx = scene.add.graphics();
        const starIcon = scene.add.text(0, -1, "\u2605", {
          fontFamily: "LilitaOne, sans-serif",
          fontSize: "11px",
          color: "#0B2340"
        }).setOrigin(0.5).setVisible(false);
        const dotHit = scene.add.zone(0, 0, 26, 26).setScrollFactor(0).setInteractive({ useHandCursor: true });
        const dotRef = {
          levelId: 1011,
          dotIndex: d % PATH_DOTS_PER_SEGMENT + 1,
          container: dotContainer,
          gfx,
          starIcon
        };
        dotHit.on("pointerdown", (pointer) => {
          pointer.event?.stopPropagation();
          const lvl = getLevelConfig(dotRef.levelId);
          if (this.selectedLevelId === dotRef.levelId && this.isLevelUnlocked(lvl)) {
            this.playMapDiveTransition(dotRef.levelId);
          } else {
            this.selectMapLevel(dotRef.levelId, true);
          }
        });
        dotHit.on("pointerover", () => {
          const baseScale = dotContainer.getData("baseScale") ?? 1;
          dotContainer.setScale(baseScale * 1.24);
        });
        dotHit.on("pointerout", () => {
          const baseScale = dotContainer.getData("baseScale") ?? 1;
          dotContainer.setScale(baseScale);
        });
        dotContainer.add([gfx, starIcon, dotHit]);
        this.mapContainer.add(dotContainer);
        this.mapPathDots.push(dotRef);
      }
      for (let bIdx = 0; bIdx < 2; bIdx++) {
        const bonusContainer = scene.add.container(0, 0).setVisible(false);
        const pearlBg = scene.add.graphics();
        const numText = scene.add.text(0, -1, "\u2605", {
          fontFamily: "LilitaOne, sans-serif",
          fontSize: "23px",
          color: "#0B2340",
          stroke: "#FFF6C2",
          strokeThickness: 4
        }).setOrigin(0.5);
        const lockIcon = scene.add.image(0, 0, "ui_lock").setScale(0.54).setVisible(false);
        const namePill = scene.add.text(0, 27, "Pearl Cove", {
          fontFamily: "VarelaRound, sans-serif",
          fontSize: "15px",
          color: "#FFE65C",
          stroke: "#0B2340",
          strokeThickness: 0,
          backgroundColor: "rgba(8, 42, 54, 0.94)",
          padding: { x: 6, y: 2 }
        }).setOrigin(0.5, 0);
        const tagPill = scene.add.text(0, -40, "BONUS", {
          fontFamily: "LilitaOne, sans-serif",
          fontSize: "10.5px",
          color: "#0B2340",
          stroke: "#FFF6C2",
          strokeThickness: 3,
          backgroundColor: "#FFE047",
          padding: { x: 6, y: 1.5 }
        }).setOrigin(0.5, 0.5);
        const stars = [];
        for (let s = 0; s < 3; s++) {
          const star = scene.add.image((s - 1) * 14, -24, "ui_star_dim").setScale(0.32);
          stars.push(star);
        }
        const hit = scene.add.circle(0, 0, 28, 0, 0).setInteractive({ useHandCursor: true }).setScrollFactor(0);
        const bonusRef = {
          levelId: 2001,
          isBonus: true,
          container: bonusContainer,
          pearlBg,
          numText,
          namePill,
          tagPill,
          lockIcon,
          stars,
          hit
        };
        hit.on("pointerdown", (pointer) => {
          pointer.event?.stopPropagation();
          const lvl = getLevelConfig(bonusRef.levelId);
          if (this.selectedLevelId === bonusRef.levelId && this.isLevelUnlocked(lvl)) {
            this.playMapDiveTransition(bonusRef.levelId);
          } else {
            this.selectMapLevel(bonusRef.levelId, true);
          }
        });
        hit.on("pointerover", () => {
          const baseScale = bonusContainer.getData("baseScale") ?? 1;
          bonusContainer.setScale(baseScale * 1.1);
        });
        hit.on("pointerout", () => {
          const baseScale = bonusContainer.getData("baseScale") ?? 1;
          bonusContainer.setScale(baseScale);
        });
        bonusContainer.add([pearlBg, numText, lockIcon, namePill, ...stars, tagPill, hit]);
        this.mapContainer.add(bonusContainer);
        this.mapBranchBonusNodes.push(bonusRef);
      }
      this.mapFinnyAvatar = scene.add.image(0, 0, "pip-portrait").setScale(0.16);
      this.mapContainer.add(this.mapFinnyAvatar);
      for (const n of this.mapNodes) {
        this.mapContainer.bringToTop(n.container);
      }
      for (const b of this.mapBranchBonusNodes) {
        this.mapContainer.bringToTop(b.container);
      }
      this.mapContainer.bringToTop(this.mapFinnyAvatar);
      scene.tweens.add({
        targets: this.mapFinnyAvatar,
        angle: 6,
        duration: 750,
        yoyo: true,
        repeat: -1,
        ease: "Sine.easeInOut"
      });
      this.storyBarContainer = scene.add.container(0, 0);
      this.storyBarBg = scene.add.graphics();
      this.storyPortraitRing = scene.add.graphics();
      this.storyPortrait = scene.add.image(-366, 0, "pip-portrait").setScale(0.155);
      this.storyLevelTitle = scene.add.text(-308, -42, "MAP 1 \u2022 LEVEL 1: FIRST BITE", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "21px",
        color: "#FFE65C",
        stroke: "#2E1608",
        strokeThickness: 5
      }).setOrigin(0, 0.5);
      this.storyText = scene.add.text(-308, 0, "", {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: "13.5px",
        color: "#FFF8EC",
        stroke: "#2E1608",
        strokeThickness: 2,
        lineSpacing: 3,
        wordWrap: { width: 500, useAdvancedWrap: true }
      }).setOrigin(0, 0.5);
      this.storyMetaText = scene.add.text(-308, 44, "", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "13px",
        color: "#7CF2FF",
        stroke: "#2E1608",
        strokeThickness: 3
      }).setOrigin(0, 0.5);
      this.diveInBtn = this.createCartoonButton(
        316,
        0,
        180,
        68,
        "DIVE IN!",
        3791206,
        1874242,
        () => {
          const lvl = getLevelConfig(this.selectedLevelId);
          if (this.isLevelUnlocked(lvl)) {
            this.playMapDiveTransition(this.selectedLevelId);
          }
        },
        "28px"
      );
      this.diveInLockedOverlay = scene.add.container(316, 0).setVisible(false);
      const lockPlate = scene.add.graphics();
      this.drawCartoonPill(lockPlate, -90, -34, 180, 68, 3020296, 3889264, 4, 0.96);
      const lockLbl = scene.add.text(0, 0, "LOCKED", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "24px",
        color: "#C7D8E8",
        stroke: "#2E1608",
        strokeThickness: 5
      }).setOrigin(0.5);
      this.diveInLockedOverlay.add([lockPlate, lockLbl]);
      this.storyBarContainer.add([
        this.storyBarBg,
        this.storyPortraitRing,
        this.storyPortrait,
        this.storyLevelTitle,
        this.storyText,
        this.storyMetaText,
        this.diveInBtn,
        this.diveInLockedOverlay
      ]);
      this.mapContainer.add(this.storyBarContainer);
      this.mapContainer.setScrollFactor(0, 0, true);
      this.endContainer = scene.add.container(0, 0).setDepth(650).setVisible(false);
      this.endScrim = scene.add.rectangle(0, 0, 100, 100, 269619, 0.58).setOrigin(0, 0);
      this.endCard = scene.add.container(0, 0);
      const endPanel = scene.add.graphics();
      this.drawCartoonPill(endPanel, -255, -212, 510, 428, 731722, 1264248, 6);
      this.endHeader = scene.add.text(0, -162, "FIN-ISHED!", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "50px",
        color: "#FFE047",
        stroke: "#0B2340",
        strokeThickness: 0
      }).setOrigin(0.5);
      this.endSub = scene.add.text(0, -112, "Watch out for bigger predators!", {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: "19px",
        color: "#C9F3FF",
        stroke: "#0B2340",
        strokeThickness: 0,
        align: "center",
        wordWrap: { width: 452, useAdvancedWrap: true }
      }).setOrigin(0.5);
      for (let s = 0; s < 3; s++) {
        const star = scene.add.image((s - 1) * 52, -70, "ui_star_dim").setScale(0.92);
        this.endStars.push(star);
      }
      this.endScoreVal = scene.add.text(0, -18, "SCORE: 0", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "40px",
        color: "#FFFFFF",
        stroke: "#0B2340",
        strokeThickness: 0
      }).setOrigin(0.5);
      this.endBestVal = scene.add.text(0, 18, "HIGH SCORE: 0", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "21px",
        color: "#FFE047",
        stroke: "#0B2340",
        strokeThickness: 0
      }).setOrigin(0.5);
      this.endNewBest = scene.add.text(146, 18, "NEW!", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "20px",
        color: "#6BFF8A",
        stroke: "#0B2340",
        strokeThickness: 0
      }).setOrigin(0.5).setVisible(false);
      this.endPearlsVal = scene.add.text(0, 52, "PEARLS EARNED: +0  \u2022  TOTAL: 0", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "20px",
        color: "#9BF9FF",
        stroke: "#0B2340",
        strokeThickness: 0
      }).setOrigin(0.5);
      this.endStatsText = scene.add.text(0, 82, "Fish Chomped: 0  \u2022  Best Combo: x1", {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: "19px",
        color: "#C9F3FF",
        stroke: "#0B2340",
        strokeThickness: 0
      }).setOrigin(0.5);
      this.nextLevelBtn = this.createCartoonButton(
        -98,
        150,
        200,
        62,
        "NEXT LEVEL",
        3791206,
        1874242,
        () => this.callbacks.onNextLevel(),
        "26px"
      );
      this.playAgainBtn = this.createCartoonButton(
        -98,
        150,
        200,
        62,
        "TRY AGAIN",
        3791206,
        1874242,
        () => this.callbacks.onReplayLevel(),
        "26px"
      );
      this.endMapBtn = this.createCartoonButton(
        114,
        150,
        176,
        62,
        "REEF MAP",
        3909862,
        1794964,
        () => this.callbacks.onOpenMap(),
        "24px"
      );
      this.endCard.add([
        endPanel,
        this.endHeader,
        this.endSub,
        ...this.endStars,
        this.endScoreVal,
        this.endBestVal,
        this.endNewBest,
        this.endPearlsVal,
        this.endStatsText,
        this.nextLevelBtn,
        this.playAgainBtn,
        this.endMapBtn
      ]);
      this.endContainer.add([this.endScrim, this.endCard]);
      this.endContainer.setScrollFactor(0, 0, true);
      this.transitionVeil = scene.add.rectangle(0, 0, 100, 100, 408414, 1).setOrigin(0, 0).setDepth(660).setScrollFactor(0).setAlpha(0).setVisible(false);
      for (const obj of this.getScreenObjects()) {
        obj.setData("screenUI", true);
      }
      const dpr = getGameDpr();
      this.layout(
        Math.max(320, scene.scale.width / dpr),
        Math.max(240, scene.scale.height / dpr),
        dpr
      );
      this.fontRefreshHandler = () => {
        this.refreshAllTexts();
      };
      window.addEventListener("chomp:fonts-loaded", this.fontRefreshHandler);
    }
    getScreenObjects() {
      return [
        this.hudContainer,
        this.titleContainer,
        this.mapContainer,
        this.endContainer,
        this.bannerText,
        this.tutorialContainer,
        this.transitionVeil
      ];
    }
    destroy() {
      if (this.fontRefreshHandler) {
        window.removeEventListener("chomp:fonts-loaded", this.fontRefreshHandler);
        this.fontRefreshHandler = null;
      }
    }
    walkTexts(node, fn) {
      if (node instanceof import_phaser8.default.GameObjects.Text) {
        fn(node);
        return;
      }
      if (node instanceof import_phaser8.default.GameObjects.Container) {
        for (const child of node.list) {
          this.walkTexts(child, fn);
        }
      }
    }
    applyTextResolution(dpr) {
      if (Math.abs(this.appliedTextDpr - dpr) < 0.05) return;
      this.appliedTextDpr = dpr;
      for (const root of this.getScreenObjects()) {
        this.walkTexts(root, (txt) => {
          txt.setResolution(Math.max(1.5, Math.min(2, dpr)));
        });
      }
    }
    refreshAllTexts() {
      for (const root of this.getScreenObjects()) {
        this.walkTexts(root, (txt) => {
          txt.updateText();
        });
      }
      this.layout(this.lastLayoutCssW, this.lastLayoutCssH, this.currentDpr);
    }
    isLevelUnlocked(lvl) {
      if (isBranchBonusLevelId(lvl.id)) {
        const parentId = getBranchBonusParentLevelId(lvl.id);
        return this.currentSave.unlockedLevel >= parentId;
      }
      if (isPathDotLevelId(lvl.id)) {
        const parentId = getPathDotParentLevelId(lvl.id);
        if (this.currentSave.unlockedLevel < parentId) return false;
        const dotIdx = getPathDotIndex(lvl.id);
        if (dotIdx <= 1 || this.currentSave.unlockedLevel > parentId) return true;
        const prevDotId = getPathDotLevelId(parentId, dotIdx - 1);
        return (this.currentSave.levelStars[prevDotId] ?? 0) > 0;
      }
      if (lvl.isBonus) {
        return this.currentSave.unlockedLevel >= (lvl.unlockRequirement ?? 1);
      }
      return lvl.id <= this.currentSave.unlockedLevel;
    }
    setMapChromeAlpha(alpha) {
      this.mapHeaderBg.setAlpha(alpha);
      this.mapHeaderTitle.setAlpha(alpha);
      this.mapBackBtn.setAlpha(alpha);
      this.mapEvolveBtn.setAlpha(alpha);
      this.mapPearlPill.setAlpha(alpha);
      this.mapShopBtn.setAlpha(alpha);
      this.mapSetBtn.setAlpha(alpha);
      this.mapMuteBtn.setAlpha(alpha);
      this.mapChapterBar.setAlpha(alpha);
      this.mapChapterBanner.setAlpha(alpha);
      this.storyBarContainer.setAlpha(alpha);
    }
    /** Smooth Main Menu -> Map transition: simultaneous cross-fade + gentle zoom-settle (zero gaps or dark dip) */
    playTitleToMapTransition() {
      if (this.transitioning) return;
      this.transitioning = true;
      const viewW = this.scene.scale.width;
      const viewH = this.scene.scale.height;
      const origX = this.titleHeroSprite.x;
      const origY = this.titleHeroSprite.y;
      const origScaleX = this.titleHeroSprite.scaleX;
      const origScaleY = this.titleHeroSprite.scaleY;
      const cardBaseScale = this.titleCard.scaleX;
      this.scene.tweens.killTweensOf(this.titleHeroSprite);
      this.scene.tweens.killTweensOf(this.titleCard);
      this.scene.tweens.killTweensOf(this.titleContainer);
      this.scene.tweens.killTweensOf(this.mapContainer);
      this.scene.tweens.add({
        targets: this.titleHeroSprite,
        x: origX + Math.min(260, viewW * 0.34),
        y: origY - 22,
        angle: -10,
        scaleX: origScaleX * 1.12,
        scaleY: origScaleY * 0.92,
        duration: 360,
        ease: "Cubic.easeInOut"
      });
      this.scene.tweens.add({
        targets: this.titleCard,
        scale: cardBaseScale * 1.07,
        duration: 380,
        ease: "Cubic.easeInOut"
      });
      this.scene.tweens.add({
        targets: this.titleContainer,
        alpha: 0,
        duration: 340,
        delay: 40,
        ease: "Cubic.easeInOut",
        onComplete: () => {
          this.titleHeroSprite.setPosition(origX, origY).setScale(origScaleX, origScaleY).setAngle(0);
          this.titleCard.setScale(cardBaseScale);
          this.titleContainer.setAlpha(1).setVisible(false);
        }
      });
      this.scene.time.delayedCall(120, () => {
        this.callbacks.onOpenMap();
        this.titleContainer.setVisible(true);
        const baseDpr = this.currentDpr || getGameDpr();
        const relStart = 1.08;
        const startScale = baseDpr * relStart;
        const startX = viewW * 0.5 * (1 - relStart);
        const startY = viewH * 0.5 * (1 - relStart);
        this.mapContainer.setVisible(true).setAlpha(0).setScale(startScale).setPosition(startX, startY);
        this.setMapChromeAlpha(1);
        this.scene.tweens.add({
          targets: this.mapContainer,
          alpha: 1,
          scale: baseDpr,
          x: 0,
          y: 0,
          duration: 480,
          ease: "Quint.easeOut",
          onComplete: () => {
            this.mapContainer.setScale(this.currentDpr).setPosition(0, 0).setAlpha(1);
            this.transitioning = false;
          }
        });
        if (this.mapFinnyAvatar.visible) {
          const targetScale = this.mapFinnyAvatar.scaleX;
          this.mapFinnyAvatar.setScale(0.02);
          this.scene.tweens.add({
            targets: this.mapFinnyAvatar,
            scale: targetScale,
            duration: 420,
            delay: 140,
            ease: "Back.easeOut"
          });
        }
      });
    }
    /** Smooth Map -> Level Dive-In transition: clamped Quintic zoom into node + ocean cross-fade (zero exposed borders!) */
    playMapDiveTransition(levelId) {
      if (this.transitioning) return;
      this.transitioning = true;
      const mainNode = this.mapNodes.find((n) => n.container.visible && n.levelId === levelId);
      const bonusNode = !mainNode ? this.mapBranchBonusNodes.find((b) => b.container.visible && b.levelId === levelId) : void 0;
      const dotNode = !mainNode && !bonusNode ? this.mapPathDots.find((d) => d.container.visible && d.levelId === levelId) : void 0;
      const targetContainer = mainNode?.container ?? bonusNode?.container ?? dotNode?.container;
      if (!targetContainer) {
        this.transitioning = false;
        this.callbacks.onStartLevel(levelId);
        return;
      }
      const tx = targetContainer.x;
      const ty = targetContainer.y;
      const viewW = this.scene.scale.width;
      const viewH = this.scene.scale.height;
      this.scene.tweens.killTweensOf(this.mapFinnyAvatar);
      this.scene.tweens.killTweensOf(this.mapContainer);
      this.scene.tweens.killTweensOf(this.transitionVeil);
      const startX = this.mapFinnyAvatar.x;
      const startY = this.mapFinnyAvatar.y;
      const midX = (startX + tx) * 0.5;
      const peakY = Math.min(startY, ty) - 44;
      this.scene.tweens.add({
        targets: this.mapFinnyAvatar,
        x: midX,
        y: peakY,
        angle: -22,
        duration: 180,
        ease: "Cubic.easeOut",
        onComplete: () => {
          this.scene.tweens.add({
            targets: this.mapFinnyAvatar,
            x: tx,
            y: ty,
            angle: 46,
            scale: 0.03,
            alpha: 0,
            duration: 240,
            ease: "Cubic.easeIn"
          });
        }
      });
      const baseDpr = this.currentDpr || getGameDpr();
      for (let r = 0; r < 2; r++) {
        const splashRing = this.scene.add.circle(tx * baseDpr, ty * baseDpr, (12 + r * 6) * baseDpr, 10222079, 0).setStrokeStyle((4 - r) * baseDpr, 16777215, 0.92).setDepth(655).setScrollFactor(0);
        this.scene.tweens.add({
          targets: splashRing,
          scale: 3.6 + r * 0.9,
          alpha: 0,
          delay: 160 + r * 70,
          duration: 380,
          ease: "Cubic.easeOut",
          onComplete: () => splashRing.destroy()
        });
      }
      const chromeTargets = [
        this.mapHeaderBg,
        this.mapHeaderTitle,
        this.mapBackBtn,
        this.mapEvolveBtn,
        this.mapPearlPill,
        this.mapShopBtn,
        this.mapSetBtn,
        this.mapMuteBtn,
        this.mapChapterBar,
        this.mapChapterBanner,
        this.storyBarContainer
      ];
      this.scene.tweens.add({
        targets: chromeTargets,
        alpha: 0,
        duration: 240,
        ease: "Cubic.easeOut"
      });
      const relZoom = 1.12;
      const zoomScale = baseDpr * relZoom;
      const rawZoomX = viewW * 0.5 - tx * zoomScale;
      const rawZoomY = viewH * 0.5 - ty * zoomScale;
      const minZoomX = viewW - viewW * relZoom;
      const minZoomY = viewH - viewH * relZoom;
      const zoomX = import_phaser8.default.Math.Clamp(rawZoomX, minZoomX, 0);
      const zoomY = import_phaser8.default.Math.Clamp(rawZoomY, minZoomY, 0);
      this.transitionVeil.setSize(viewW, viewH).setAlpha(0).setVisible(true);
      this.scene.tweens.add({
        targets: this.transitionVeil,
        alpha: 0.62,
        delay: 240,
        duration: 320,
        ease: "Cubic.easeInOut"
      });
      this.scene.tweens.add({
        targets: this.mapContainer,
        scale: zoomScale,
        x: zoomX,
        y: zoomY,
        delay: 90,
        duration: 500,
        ease: "Quint.easeInOut",
        onComplete: () => {
          this.mapContainer.setVisible(false).setScale(this.currentDpr).setPosition(0, 0).setAlpha(1);
          this.mapFinnyAvatar.setAlpha(1);
          this.setMapChromeAlpha(1);
          this.transitioning = false;
          this.callbacks.onStartLevel(levelId);
          this.scene.tweens.killTweensOf(this.transitionVeil);
          this.scene.tweens.add({
            targets: this.transitionVeil,
            alpha: 0,
            duration: 360,
            ease: "Cubic.easeOut",
            onComplete: () => {
              this.transitionVeil.setVisible(false);
            }
          });
        }
      });
    }
    fitTextWidth(txt, maxW, maxH) {
      txt.setScale(1);
      const w = txt.width || 1;
      const h = txt.height || 1;
      let scale = w > maxW ? maxW / w : 1;
      if (maxH !== void 0 && h * scale > maxH) {
        scale = Math.min(scale, maxH / h);
      }
      txt.setScale(scale);
      return scale;
    }
    createCartoonButton(x, y, w, h, label, topColor, shadowColor, onClick, fontSize = "34px") {
      const btn = this.scene.add.container(x, y);
      const gfx = this.scene.add.graphics();
      const hoverColor = import_phaser8.default.Display.Color.IntegerToColor(topColor).brighten(16).color;
      const drawBtn = (fill) => {
        gfx.clear();
        const left = -w / 2;
        const top = -h / 2;
        const r = 12;
        gfx.fillStyle(shadowColor, 1);
        gfx.fillRoundedRect(left, top + 5, w, h, r);
        gfx.lineStyle(4, 3020296, 1);
        gfx.strokeRoundedRect(left, top + 5, w, h, r);
        gfx.fillStyle(fill, 1);
        gfx.fillRoundedRect(left, top, w, h - 4, r);
        gfx.fillStyle(16773583, 0.28);
        gfx.fillRoundedRect(left + 7, top + 4, w - 14, Math.max(7, h * 0.2), 5);
        gfx.lineStyle(1.8, 3020296, 0.22);
        const grainY1 = top + h * 0.42;
        const grainY2 = top + h * 0.68;
        gfx.lineBetween(left + 12, grainY1, left + w * 0.44, grainY1);
        gfx.lineBetween(left + w * 0.56, grainY1 + 2, left + w - 12, grainY1 + 2);
        gfx.lineBetween(left + 16, grainY2, left + w - 18, grainY2);
        gfx.fillStyle(3020296, 0.55);
        gfx.fillTriangle(left + 1, top + h * 0.45, left + 7, top + h * 0.5, left + 1, top + h * 0.56);
        gfx.fillTriangle(left + w - 1, top + h * 0.36, left + w - 7, top + h * 0.42, left + w - 1, top + h * 0.48);
        const nailInset = 9;
        gfx.fillStyle(4005388, 0.78);
        gfx.fillCircle(left + nailInset, top + nailInset, 2.5);
        gfx.fillCircle(left + w - nailInset, top + nailInset, 2.5);
        gfx.fillCircle(left + nailInset, top + h - 4 - nailInset, 2.5);
        gfx.fillCircle(left + w - nailInset, top + h - 4 - nailInset, 2.5);
        gfx.lineStyle(4, 3020296, 1);
        gfx.strokeRoundedRect(left, top, w, h - 4, r);
      };
      drawBtn(topColor);
      const txt = this.scene.add.text(0, -2, label, {
        fontFamily: "VarelaRound, sans-serif",
        fontStyle: "bold",
        fontSize,
        color: "#FFF9EC",
        stroke: "#452612",
        strokeThickness: 2
      }).setOrigin(0.5);
      this.fitTextWidth(txt, Math.max(24, w - 22), Math.max(18, h - 14));
      const hit = this.scene.add.rectangle(0, 0, w, h, 0, 0).setInteractive({ useHandCursor: true }).setScrollFactor(0);
      hit.on("pointerover", () => {
        drawBtn(hoverColor);
      });
      hit.on("pointerout", () => {
        drawBtn(topColor);
      });
      hit.on("pointerdown", (pointer) => {
        pointer.event?.stopPropagation();
        onClick();
      });
      btn.add([gfx, txt, hit]);
      return btn;
    }
    drawCartoonPill(gfx, x, y, w, h, _borderColor, fillColor, strokeW, alpha = 0.96) {
      gfx.clear();
      const isBossTint = fillColor === 4527152;
      const baseWood = isBossTint ? 7218218 : fillColor === 999273 ? 9261607 : 10379312;
      const lowerWood = isBossTint ? 4854809 : 7487260;
      const highlightWood = isBossTint ? 10699594 : 14063192;
      const darkBorder = 3020296;
      const radius = Math.min(14, h * 0.28);
      gfx.fillStyle(darkBorder, alpha * 0.65);
      gfx.fillRoundedRect(x, y + 3, w, h, radius);
      gfx.fillStyle(baseWood, alpha);
      gfx.fillRoundedRect(x, y, w, h, radius);
      gfx.fillStyle(lowerWood, alpha * 0.65);
      gfx.fillRoundedRect(x + 2, y + h * 0.56, w - 4, h * 0.44 - 2, Math.max(4, radius - 3));
      gfx.fillStyle(highlightWood, alpha * 0.42);
      gfx.fillRoundedRect(x + 6, y + 3, w - 12, Math.max(5, Math.min(12, h * 0.18)), 4);
      gfx.lineStyle(1.6, darkBorder, 0.22 * alpha);
      const grainRows = h > 120 ? 5 : h > 55 ? 2 : 1;
      for (let i = 1; i <= grainRows; i++) {
        const gy = y + h / (grainRows + 1) * i;
        gfx.lineBetween(x + 12, gy, x + w * 0.46, gy);
        gfx.lineBetween(x + w * 0.54, gy + 1.5, x + w - 12, gy + 1.5);
      }
      if (w >= 110 && h >= 40) {
        gfx.fillStyle(darkBorder, 0.5 * alpha);
        gfx.fillTriangle(x + 1, y + h * 0.38, x + 6, y + h * 0.44, x + 1, y + h * 0.5);
        gfx.fillTriangle(x + w - 1, y + h * 0.52, x + w - 6, y + h * 0.58, x + w - 1, y + h * 0.64);
      }
      if (w >= 60 && h >= 32) {
        const inset = 8;
        gfx.fillStyle(3808266, 0.8 * alpha);
        gfx.fillCircle(x + inset, y + inset, 2.3);
        gfx.fillCircle(x + w - inset, y + inset, 2.3);
        gfx.fillCircle(x + inset, y + h - inset, 2.3);
        gfx.fillCircle(x + w - inset, y + h - inset, 2.3);
      }
      gfx.lineStyle(strokeW, darkBorder, 1);
      gfx.strokeRoundedRect(x, y, w, h, radius);
    }
    layout(width, height, dpr = this.currentDpr) {
      this.currentDpr = dpr;
      this.lastLayoutCssW = width;
      this.lastLayoutCssH = height;
      this.applyTextResolution(dpr);
      this.hudContainer.setScale(dpr);
      this.titleContainer.setScale(dpr);
      this.mapContainer.setScale(dpr);
      this.endContainer.setScale(dpr);
      const isPortrait = height > width || width < 600;
      const isShortLandscape = !isPortrait && height < 500;
      const pad = isPortrait ? 8 : isShortLandscape ? 8 : width < 680 ? 8 : 14;
      if (isPortrait) {
        const pPad = 5;
        const rowScale = Math.min(0.62, Math.max(0.44, (width - pPad * 2) / 506));
        const row1Y = 5;
        const row2Scale = Math.min(0.6, Math.max(0.42, (width - pPad * 2) / 468));
        const row2Y = row1Y + Math.round(69 * rowScale);
        const totalBarH = row2Y + Math.round(68 * row2Scale);
        this.hudBarBg.clear();
        this.menuGroup.setPosition(pPad, row1Y).setScale(rowScale);
        const abilityW = 128 * rowScale;
        const abilityX = width - pPad - abilityW;
        this.abilityGroup.setPosition(abilityX, row1Y).setScale(rowScale);
        const scoreW = 166 * rowScale;
        this.scoreGroup.setPosition(abilityX - 6 * rowScale - scoreW, row1Y).setScale(rowScale);
        this.growthGroup.setPosition(pPad, row2Y).setScale(row2Scale);
        const centerX = width - pPad - 114 * row2Scale;
        this.chompMeterGroup.setPosition(centerX, row2Y).setScale(row2Scale);
        const growthRight = pPad + 236 * row2Scale;
        const bossSlotLeft = growthRight + 6;
        const bossAvailW = Math.max(120, width - pPad - bossSlotLeft);
        const bossScale = Math.min(row2Scale * 1.04, bossAvailW / 310);
        this.bossBarContainer.setPosition(bossSlotLeft + bossAvailW * 0.5, row2Y).setScale(bossScale);
        this.powerupContainer.setPosition(width * 0.5, totalBarH + 5).setScale(row2Scale * 1.05);
      } else {
        const hudScale = Math.min(
          1,
          (width - pad * 2) / 1110,
          isShortLandscape ? Math.max(0.54, height / 520) : 1
        );
        this.hudBarBg.clear();
        const topY = Math.round(pad * 0.7);
        this.menuGroup.setPosition(pad, topY).setScale(hudScale);
        this.growthGroup.setPosition(pad + 194 * hudScale, topY).setScale(hudScale);
        const centerX = width * 0.5;
        this.chompMeterGroup.setPosition(centerX, topY).setScale(hudScale);
        this.powerupContainer.setPosition(centerX, topY + 74 * hudScale).setScale(hudScale);
        const abilityW = 128 * hudScale;
        const abilityX = width - pad - abilityW;
        this.abilityGroup.setPosition(abilityX, topY).setScale(hudScale);
        const scoreW = 166 * hudScale;
        this.scoreGroup.setPosition(abilityX - 10 * hudScale - scoreW, topY).setScale(hudScale);
        const bossLeft = this.growthGroup.x + 236 * hudScale + 6;
        const bossRight = this.scoreGroup.x - 6;
        const bossScale = Math.min(hudScale, (bossRight - bossLeft) / 310);
        const bossX = import_phaser8.default.Math.Clamp(centerX, bossLeft + 155 * bossScale, bossRight - 155 * bossScale);
        this.bossBarContainer.setPosition(bossX, topY).setScale(bossScale);
      }
      this.bannerText.setPosition(width / 2 * dpr, height * 0.3 * dpr).setWordWrapWidth(Math.max(240, width - 40), true).setScale(dpr);
      const tutLayout = this.getTutorialLayout(width, height);
      this.tutorialContainer.setPosition(width / 2 * dpr, tutLayout.y * dpr).setScale(tutLayout.scale * dpr);
      this.titleScrim.setSize(width, height);
      const topBarScale = Math.min(
        isPortrait ? 0.84 : isShortLandscape ? 0.8 : 1,
        (width - 20) / 356
      );
      this.titleTopBar.setPosition(width - 10, isShortLandscape ? 26 : 34).setScale(topBarScale);
      const titleFit = Math.min(
        1,
        (width - 24) / (isPortrait ? 510 : 540),
        (height - (isShortLandscape ? 44 : 64)) / 410
      );
      this.titleCard.setPosition(width / 2, height * (isShortLandscape ? 0.55 : 0.52)).setScale(titleFit);
      this.layoutMap(width, height);
      this.endScrim.setSize(width, height);
      this.transitionVeil.setSize(width, height);
      const endFit = Math.min(1, (width - 24) / 540, (height - 28) / 460);
      this.endCard.setPosition(width / 2, height / 2).setScale(endFit);
    }
    getTutorialLayout(width, height) {
      const isPortrait = height > width || width < 600;
      const isShortLandscape = !isPortrait && height < 500;
      const maxTutW = isShortLandscape ? Math.max(260, width - 220) : width - 24;
      const scale = isPortrait ? Math.min(0.68, Math.max(0.48, maxTutW / 580)) : Math.min(1, Math.max(0.5, maxTutW / 580));
      const y = isPortrait ? Math.max(148, height - 196) : height - Math.round(54 * scale) - (isShortLandscape ? 8 : 10);
      return { scale, y };
    }
    mapBgQueued = /* @__PURE__ */ new Set();
    getMapBgAsset(mapId) {
      const MAP_BG_TABLE = {
        1: { key: "reef_map", path: "assets/backgrounds/lagoon-chart.webp" },
        2: { key: "map_seagrass", path: "assets/backgrounds/map_seagrass.png" },
        3: { key: "map_coral_reef", path: "assets/backgrounds/map_coral_reef.png" },
        4: { key: "map_kelp", path: "assets/backgrounds/map_kelp.png" },
        5: { key: "map_shipwreck", path: "assets/backgrounds/map_shipwreck.png" },
        6: { key: "map_open_ocean", path: "assets/backgrounds/map_open_ocean.png" },
        7: { key: "map_frozen", path: "assets/backgrounds/map_frozen.png" },
        8: { key: "map_toxic", path: "assets/backgrounds/map_toxic.png" },
        9: { key: "map_abyss", path: "assets/backgrounds/map_abyss.png" },
        10: { key: "map_lair", path: "assets/backgrounds/map_lair.png" },
        11: { key: "map_crystal", path: "assets/backgrounds/map_crystal.png" },
        12: { key: "map_citadel", path: "assets/backgrounds/map_citadel.png" },
        0: { key: "map_bonus", path: "assets/backgrounds/map_bonus.png" }
      };
      return MAP_BG_TABLE[mapId] ?? MAP_BG_TABLE[1];
    }
    preloadAllMapBackgrounds() {
      const mapIds = [this.activeMapId, (this.activeMapId + 1) % (STORY_MAPS.length + 1)];
      let queuedAny = false;
      for (const id of mapIds) {
        const asset = this.getMapBgAsset(id);
        if (this.scene.textures.exists(asset.key) || this.mapBgQueued.has(asset.key)) continue;
        this.mapBgQueued.add(asset.key);
        this.scene.load.image(asset.key, asset.path);
        this.scene.load.once(`filecomplete-image-${asset.key}`, () => {
          if (this.getMapBgAsset(this.activeMapId).key === asset.key) {
            this.applyMapBackgroundForActiveChapter();
          }
        });
        queuedAny = true;
      }
      if (queuedAny && !this.scene.load.isLoading()) {
        this.scene.load.start();
      }
    }
    applyMapBackgroundForActiveChapter() {
      const asset = this.getMapBgAsset(this.activeMapId);
      const applyTex = (key) => {
        if (!this.mapBgImage || !this.scene.textures.exists(key)) return;
        this.mapBgImage.setTexture(key);
        this.fitMapArt(this.lastLayoutCssW, this.lastLayoutCssH);
      };
      if (this.scene.textures.exists(asset.key)) {
        applyTex(asset.key);
        return;
      }
      if (!this.mapBgQueued.has(asset.key)) {
        this.mapBgQueued.add(asset.key);
        this.scene.load.image(asset.key, asset.path);
      }
      const targetMapId = this.activeMapId;
      this.scene.load.once(`filecomplete-image-${asset.key}`, () => {
        if (this.activeMapId === targetMapId) {
          applyTex(asset.key);
        }
      });
      if (!this.scene.load.isLoading()) {
        this.scene.load.start();
      }
    }
    fitMapArt(width, height) {
      const frame = this.mapBgImage.frame;
      const scale = Math.max(width / frame.width, height / frame.height) * 1.04;
      const overflow = Math.max(0, frame.width * scale - width);
      const offset = height > width && this.mapBgImage.texture.key === "reef_map" ? overflow * 0.32 : 0;
      this.mapBgImage.setPosition(width / 2 + offset, height / 2).setScale(scale);
    }
    layoutMap(width, height) {
      this.mapTintOverlay.setSize(width, height);
      this.fitMapArt(width, height);
      const isPortrait = height > width;
      const isShortLandscape = !isPortrait && height < 500;
      const isTwoRowHeader = isPortrait || width < 640 && !isShortLandscape;
      let chapterBarY = 78;
      if (isTwoRowHeader) {
        const headerScale = Math.min(0.94, Math.max(0.58, (width - 24) / 360));
        const headerW = Math.min(width - 20, 356 * headerScale);
        this.mapHeaderBg.clear();
        this.drawCartoonPill(
          this.mapHeaderBg,
          width / 2 - headerW / 2,
          8,
          headerW,
          40,
          731722,
          1264248,
          4
        );
        this.mapHeaderTitle.setPosition(width / 2, 28);
        this.fitTextWidth(this.mapHeaderTitle, headerW - 22, 28);
        const btnScale = Math.min(0.84, Math.max(0.48, (width - 16) / 568));
        const rowY = 70;
        this.mapBackBtn.setPosition(8 + 50 * btnScale, rowY).setScale(btnScale);
        this.mapEvolveBtn.setPosition(8 + (100 + 5 + 56) * btnScale, rowY).setScale(btnScale);
        this.mapMuteBtn.setPosition(width - 8 - 28 * btnScale, rowY).setScale(btnScale);
        this.mapSetBtn.setPosition(width - 8 - (56 + 5 + 29) * btnScale, rowY).setScale(btnScale);
        this.mapShopBtn.setPosition(width - 8 - (56 + 5 + 58 + 5 + 53) * btnScale, rowY).setScale(btnScale);
        this.mapPearlPill.setPosition(width - 8 - (56 + 5 + 58 + 5 + 106 + 5 + 46) * btnScale, rowY).setScale(btnScale);
        chapterBarY = 108;
      } else {
        const btnScale = isShortLandscape ? Math.min(0.76, Math.max(0.5, width / 980)) : width < 960 ? Math.max(0.66, width / 1020) : 1;
        const topPad = isShortLandscape ? 8 : 12;
        const headerH = isShortLandscape ? 38 : 46;
        const btnY = topPad + headerH * 0.5;
        const availCenter = Math.max(170, width - 590 * btnScale);
        const headerW = Math.min(370, availCenter - 12);
        this.mapHeaderBg.clear();
        this.drawCartoonPill(
          this.mapHeaderBg,
          width / 2 - headerW / 2,
          topPad,
          headerW,
          headerH,
          731722,
          1264248,
          4
        );
        this.mapHeaderTitle.setPosition(width / 2, btnY);
        this.fitTextWidth(this.mapHeaderTitle, headerW - 22, headerH - 12);
        this.mapBackBtn.setPosition(12 + 50 * btnScale, btnY).setScale(btnScale);
        this.mapEvolveBtn.setPosition(12 + (100 + 8 + 56) * btnScale, btnY).setScale(btnScale);
        this.mapMuteBtn.setPosition(width - 12 - 28 * btnScale, btnY).setScale(btnScale);
        this.mapSetBtn.setPosition(width - 12 - (56 + 6 + 29) * btnScale, btnY).setScale(btnScale);
        this.mapShopBtn.setPosition(width - 12 - (56 + 6 + 58 + 6 + 53) * btnScale, btnY).setScale(btnScale);
        this.mapPearlPill.setPosition(width - 12 - (56 + 6 + 58 + 6 + 106 + 6 + 46) * btnScale, btnY).setScale(btnScale);
        chapterBarY = isShortLandscape ? 64 : 82;
      }
      const chapterScale = isPortrait ? Math.min(1, (width - 20) / 160) : Math.min(
        isShortLandscape ? 0.84 : 1,
        Math.max(0.54, (width - 16) / 590)
      );
      this.prevChapterBtn.setX(isPortrait ? -62 : -278).setScale(isPortrait ? 1.25 : 1);
      this.nextChapterBtn.setX(isPortrait ? 62 : 278).setScale(isPortrait ? 1.25 : 1);
      for (const tab of this.mapChapterTabs) {
        tab.container.setVisible(!isPortrait || tab.mapId === this.activeMapId);
        if (isPortrait) tab.container.setX(0);
        else tab.container.setX((this.mapChapterTabs.indexOf(tab) - 6) * 39);
      }
      this.mapChapterBar.setPosition(width / 2, chapterBarY).setScale(chapterScale);
      const showChapterBanner = !isPortrait && !(isShortLandscape && height < 440);
      this.mapChapterBanner.setVisible(showChapterBanner);
      const bannerTop = chapterBarY + Math.round(22 * chapterScale) + 6;
      let bannerBottom = bannerTop;
      if (showChapterBanner) {
        this.mapChapterBanner.setFontSize(isPortrait ? 11.5 : 13);
        this.mapChapterBanner.setScale(1);
        this.mapChapterBanner.setWordWrapWidth(
          Math.min(720, width - (isPortrait ? 24 : 28)),
          true
        );
        const bannerH = Math.max(22, this.mapChapterBanner.height);
        const bannerY = bannerTop + bannerH * 0.5;
        this.mapChapterBanner.setPosition(width / 2, bannerY);
        bannerBottom = bannerTop + bannerH;
      }
      const mapTop = showChapterBanner ? bannerBottom + (isPortrait ? 14 : 10) : bannerTop + 8;
      let mapBottom;
      this.isPortraitStoryLayout = isPortrait;
      if (isPortrait) {
        const cardW = Math.min(width - 16, 460);
        const cardH = 142;
        this.storyBarBg.clear();
        this.drawCartoonPill(
          this.storyBarBg,
          -cardW / 2,
          -cardH / 2,
          cardW,
          cardH,
          731722,
          1064294,
          4.5,
          0.96
        );
        const pX = -cardW / 2 + 28;
        const pY = -8;
        this.storyPortraitRing.clear();
        this.storyPortraitRing.fillStyle(737131, 1);
        this.storyPortraitRing.fillCircle(pX, pY, 19);
        this.storyPortraitRing.lineStyle(3, 3020296, 1);
        this.storyPortraitRing.strokeCircle(pX, pY, 19);
        this.storyPortraitRing.lineStyle(2, 8188671, 0.75);
        this.storyPortraitRing.strokeCircle(pX, pY, 15.5);
        this.storyPortrait.setPosition(pX, pY).setScale(28 / this.storyPortrait.width);
        const btnScale = 0.64;
        const btnW = 180 * btnScale;
        const btnX = cardW / 2 - 10 - btnW * 0.5;
        const btnY = cardH / 2 - 29;
        this.diveInBtn.setPosition(btnX, btnY).setScale(btnScale);
        this.diveInLockedOverlay.setPosition(btnX, btnY).setScale(btnScale);
        const titleLeft = -cardW / 2 + 12;
        const textLeft = -cardW / 2 + 54;
        const textRight = cardW / 2 - 14;
        this.storyTitleMaxW = cardW - 24;
        this.storyTextMaxW = textRight - textLeft;
        this.storyTextMaxH = 44;
        this.storyMetaMaxW = btnX - btnW * 0.5 - 10 - titleLeft;
        this.storyLevelTitle.setFontSize(16).setStroke("#102b36", 1).setPosition(titleLeft, -cardH / 2 + 19);
        this.storyText.setFontSize(15).setStroke("#102b36", 0).setPosition(textLeft, -8).setWordWrapWidth(this.storyTextMaxW, true);
        this.storyMetaText.setFontSize(13).setStroke("#102b36", 0).setPosition(titleLeft, btnY);
        this.storyBarContainer.setPosition(width / 2, height - cardH * 0.5 - 8).setScale(1);
        mapBottom = height - cardH - 16;
      } else {
        const storyFit = Math.min(
          1,
          (width - 16) / 880,
          height * (isShortLandscape ? 0.25 : 0.24) / 138
        );
        const storyBarH = 134 * storyFit;
        mapBottom = height - storyBarH - (isShortLandscape ? 12 : 20);
        this.storyBarBg.clear();
        this.drawCartoonPill(this.storyBarBg, -430, -67, 860, 134, 731722, 1064294, 5, 0.96);
        this.storyPortraitRing.clear();
        this.storyPortraitRing.fillStyle(737131, 1);
        this.storyPortraitRing.fillCircle(-366, 0, 38);
        this.storyPortraitRing.lineStyle(4, 3020296, 1);
        this.storyPortraitRing.strokeCircle(-366, 0, 38);
        this.storyPortraitRing.lineStyle(2.5, 8188671, 0.75);
        this.storyPortraitRing.strokeCircle(-366, 0, 33);
        this.storyPortrait.setPosition(-366, 0).setScale(54 / this.storyPortrait.width);
        this.diveInBtn.setPosition(316, 0).setScale(1);
        this.diveInLockedOverlay.setPosition(316, 0).setScale(1);
        this.storyTitleMaxW = 502;
        this.storyTextMaxW = 502;
        this.storyTextMaxH = 46;
        this.storyMetaMaxW = 502;
        this.storyLevelTitle.setFontSize(21).setStroke("#2E1608", 5).setPosition(-308, -42);
        this.storyText.setFontSize(13.5).setStroke("#102b36", 0).setPosition(-308, 0).setWordWrapWidth(500, true);
        this.storyMetaText.setFontSize(13).setStroke("#2E1608", 3).setPosition(-308, 44);
        this.storyBarContainer.setPosition(width / 2, height - storyBarH * 0.5 - (isShortLandscape ? 8 : 12)).setScale(storyFit);
      }
      const usableH = Math.max(110, mapBottom - mapTop);
      const chapterLevels = getLevelsForMap(this.activeMapId);
      const nodePositions = [];
      const nodeScale = isPortrait ? Math.min(0.88, Math.max(0.68, Math.min(width / 440, usableH / 560))) : isShortLandscape ? Math.min(0.76, Math.max(0.56, height / 520)) : Math.min(1, Math.max(0.64, Math.min(width / 980, height / 660)));
      for (let i = 0; i < this.mapNodes.length; i++) {
        const nodeUI = this.mapNodes[i];
        const lvl = chapterLevels[i];
        if (!lvl) {
          nodeUI.container.setVisible(false);
          continue;
        }
        nodeUI.container.setVisible(true);
        const { x: nx, y: clampedY } = mapNodePosition(
          i,
          chapterLevels.length,
          this.activeMapId,
          lvl.mapX,
          lvl.mapY,
          width,
          mapTop,
          mapBottom,
          nodeScale,
          isPortrait
        );
        nodePositions.push({ x: nx, y: clampedY });
        nodeUI.container.setPosition(nx, clampedY).setScale(nodeScale);
        nodeUI.container.setData("baseScale", nodeScale);
        const halfPillW = nodeUI.namePill.width * nodeScale * 0.5;
        let pillOffsetX = 0;
        if (nx - halfPillW < 8) {
          pillOffsetX = (8 - (nx - halfPillW)) / nodeScale;
        } else if (nx + halfPillW > width - 8) {
          pillOffsetX = (width - 8 - (nx + halfPillW)) / nodeScale;
        }
        nodeUI.namePill.setX(pillOffsetX);
      }
      this.mapPathGfx.clear();
      for (const d of this.mapPathDots) {
        d.container.setVisible(false);
      }
      for (const b of this.mapBranchBonusNodes) {
        b.container.setVisible(false);
      }
      const dotPalette = [7077866, 16747744, 7077770, 16769126, 16751444];
      let dotPoolIdx = 0;
      const drawSwimRoute = (a, b, fromLvl, nextUnlocked, curveSign, isBonusRoute = false) => {
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const dist = Math.hypot(dx, dy);
        const len = Math.max(1, dist);
        const perpX = -dy / len;
        const perpY = dx / len;
        const arcMag = Math.min(18, len * 0.11) * curveSign * nodeScale;
        const hasSteppingDots = Boolean(fromLvl && !isBonusRoute && !fromLvl.isBonus);
        const dotPoints = [];
        if (hasSteppingDots) {
          const tStart = 0.22;
          const tEnd = 0.78;
          for (let k = 1; k <= PATH_DOTS_PER_SEGMENT; k++) {
            const frac = PATH_DOTS_PER_SEGMENT > 1 ? import_phaser8.default.Math.Linear(tStart, tEnd, (k - 1) / (PATH_DOTS_PER_SEGMENT - 1)) : 0.5;
            const arcLift = Math.sin(frac * Math.PI) * arcMag;
            const px = import_phaser8.default.Math.Linear(a.x, b.x, frac) + perpX * arcLift;
            const py = import_phaser8.default.Math.Linear(a.y, b.y, frac) + perpY * arcLift;
            dotPoints.push({ x: px, y: py, frac });
          }
        }
        const microSteps = Math.max(10, Math.round(dist / (18 * nodeScale)));
        const minClearance = 13.5 * nodeScale;
        for (let s = 1; s < microSteps; s++) {
          const frac = s / microSteps;
          const arcLift = Math.sin(frac * Math.PI) * arcMag;
          const px = import_phaser8.default.Math.Linear(a.x, b.x, frac) + perpX * arcLift;
          const py = import_phaser8.default.Math.Linear(a.y, b.y, frac) + perpY * arcLift;
          if (hasSteppingDots && dotPoints.some((dp) => import_phaser8.default.Math.Distance.Between(px, py, dp.x, dp.y) < minClearance)) {
            continue;
          }
          if (import_phaser8.default.Math.Distance.Between(px, py, a.x, a.y) < 30 * nodeScale || import_phaser8.default.Math.Distance.Between(px, py, b.x, b.y) < 30 * nodeScale) {
            continue;
          }
          this.mapPathGfx.fillStyle(729920, 0.62);
          this.mapPathGfx.fillCircle(px, py, 3.2 * nodeScale);
          this.mapPathGfx.fillStyle(
            nextUnlocked ? isBonusRoute ? 16770652 : 13171711 : 8037567,
            nextUnlocked ? 0.88 : 0.5
          );
          this.mapPathGfx.fillCircle(px, py, 1.9 * nodeScale);
        }
        if (hasSteppingDots && fromLvl) {
          const dotScale = nodeScale * (dist < 165 ? 0.86 : 1);
          for (let k = 1; k <= PATH_DOTS_PER_SEGMENT; k++) {
            const dotUI = this.mapPathDots[dotPoolIdx++];
            if (!dotUI) break;
            const pt = dotPoints[k - 1];
            const dotLevelId = getPathDotLevelId(fromLvl.id, k);
            const dotCfg = getLevelConfig(dotLevelId);
            const dotUnlocked = this.isLevelUnlocked(dotCfg);
            const cleared = (this.currentSave.levelStars[dotLevelId] ?? 0) > 0;
            const accentColor = dotPalette[(k - 1) % dotPalette.length] ?? 7077866;
            dotUI.levelId = dotLevelId;
            dotUI.dotIndex = k;
            dotUI.container.setPosition(pt.x, pt.y).setScale(dotScale).setVisible(true);
            dotUI.container.setData("baseScale", dotScale);
            dotUI.gfx.clear();
            if (dotUnlocked) {
              dotUI.gfx.fillStyle(cleared ? 16769095 : accentColor, 0.32);
              dotUI.gfx.fillCircle(0, 0, 12.8);
            }
            dotUI.gfx.fillStyle(729920, 0.96);
            dotUI.gfx.fillCircle(0, 0, 9.6);
            dotUI.gfx.fillStyle(
              cleared ? 16769095 : dotUnlocked ? accentColor : 5665932,
              dotUnlocked ? 1 : 0.78
            );
            dotUI.gfx.fillCircle(0, 0, 6.6);
            dotUI.gfx.fillStyle(16777215, dotUnlocked ? 0.62 : 0.22);
            dotUI.gfx.fillCircle(-2.2, -2.4, 2);
            dotUI.starIcon.setVisible(cleared);
          }
        }
      };
      for (let i = 0; i < nodePositions.length - 1; i++) {
        const fromLvl = chapterLevels[i];
        const nextLvl = chapterLevels[i + 1];
        drawSwimRoute(
          nodePositions[i],
          nodePositions[i + 1],
          fromLvl,
          nextLvl ? this.isLevelUnlocked(nextLvl) : false,
          i % 2 === 0 ? -1 : 1,
          this.activeMapId === 0
        );
      }
      const branchSpecs = getBranchBonusSpecsForMap(this.activeMapId);
      const branchScale = nodeScale * (isPortrait ? 0.84 : 0.92);
      const placedBonusPositions = [];
      for (let bIdx = 0; bIdx < this.mapBranchBonusNodes.length; bIdx++) {
        const bonusUI = this.mapBranchBonusNodes[bIdx];
        const spec = branchSpecs[bIdx];
        const parentPos = spec ? nodePositions[spec.parentStageIdx] : void 0;
        if (!spec || !parentPos) {
          bonusUI.container.setVisible(false);
          continue;
        }
        const marginTop = Math.round(46 * branchScale) + 8;
        const marginBot = Math.round(42 * branchScale) + 8;
        const minBy = mapTop + marginTop;
        const maxBy = Math.max(minBy, mapBottom - marginBot);
        const minBx = 38 * branchScale + 8;
        const maxBx = Math.max(minBx, width - 38 * branchScale - 8);
        let bx;
        let by;
        if (isPortrait) {
          const prefNormX = spec.portraitSide === "left" ? 0.19 : 0.81;
          const altNormX = spec.portraitSide === "left" ? 0.81 : 0.19;
          const candidates = [
            { cx: width * prefNormX, cy: parentPos.y - 8 },
            { cx: width * prefNormX, cy: parentPos.y - 44 },
            { cx: width * prefNormX, cy: parentPos.y + 42 },
            { cx: width * (spec.portraitSide === "left" ? 0.15 : 0.85), cy: parentPos.y },
            { cx: width * altNormX, cy: parentPos.y - 8 },
            { cx: width * altNormX, cy: parentPos.y - 44 },
            { cx: width * altNormX, cy: parentPos.y + 42 }
          ];
          let bestX = width * prefNormX;
          let bestY = parentPos.y - 8;
          let bestScore = -Infinity;
          for (const cand of candidates) {
            const cx = import_phaser8.default.Math.Clamp(cand.cx, minBx, maxBx);
            const cy = import_phaser8.default.Math.Clamp(cand.cy, minBy, maxBy);
            let minDist = Infinity;
            for (const np of nodePositions) {
              minDist = Math.min(minDist, Math.hypot(cx - np.x, (cy - np.y) * 0.92));
            }
            for (const bp of placedBonusPositions) {
              minDist = Math.min(minDist, Math.hypot(cx - bp.x, cy - bp.y));
            }
            if (minDist > bestScore) {
              bestScore = minDist;
              bestX = cx;
              bestY = cy;
            }
          }
          bx = bestX;
          by = bestY;
        } else {
          bx = width * (0.08 + spec.mapX * 0.84);
          by = mapTop + usableH * ((spec.mapY - 0.16) / 0.62);
        }
        const clampedBy = import_phaser8.default.Math.Clamp(by, minBy, maxBy);
        const clampedBx = import_phaser8.default.Math.Clamp(bx, minBx, maxBx);
        placedBonusPositions.push({ x: clampedBx, y: clampedBy });
        bonusUI.container.setPosition(clampedBx, clampedBy).setScale(branchScale).setVisible(true);
        bonusUI.container.setData("baseScale", branchScale);
        bonusUI.tagPill?.setVisible(!isPortrait);
        const halfPillW = bonusUI.namePill.width * branchScale * 0.5;
        let pillOffsetX = 0;
        if (clampedBx - halfPillW < 8) {
          pillOffsetX = (8 - (clampedBx - halfPillW)) / branchScale;
        } else if (clampedBx + halfPillW > width - 8) {
          pillOffsetX = (width - 8 - (clampedBx + halfPillW)) / branchScale;
        }
        bonusUI.namePill.setX(pillOffsetX);
        const bonusLvl = getLevelConfig(spec.bonusLevelId);
        const branchUnlocked = this.isLevelUnlocked(bonusLvl);
        const bdx = clampedBx - parentPos.x;
        const bdy = clampedBy - parentPos.y;
        const bDist = Math.hypot(bdx, bdy);
        const bLen = Math.max(1, bDist);
        const bPerpX = -bdy / bLen;
        const bPerpY = bdx / bLen;
        const bSteps = Math.max(6, Math.round(bDist / (16 * nodeScale)));
        const curveDir = bIdx % 2 === 0 ? -1 : 1;
        const bArcMag = Math.min(14, bLen * 0.1) * curveDir * nodeScale;
        for (let s = 1; s < bSteps; s++) {
          const frac = s / bSteps;
          if (frac < 0.16 || frac > 0.84) continue;
          const arcShift = Math.sin(frac * Math.PI) * bArcMag;
          const px = import_phaser8.default.Math.Linear(parentPos.x, clampedBx, frac) + bPerpX * arcShift;
          const py = import_phaser8.default.Math.Linear(parentPos.y, clampedBy, frac) + bPerpY * arcShift;
          this.mapPathGfx.fillStyle(729920, 0.78);
          this.mapPathGfx.fillCircle(px, py, 4.4 * nodeScale);
          this.mapPathGfx.fillStyle(
            branchUnlocked ? spec.bonusKind === "sky_breach" ? 7077866 : 16769095 : 9348021,
            branchUnlocked ? 0.96 : 0.58
          );
          this.mapPathGfx.fillCircle(px, py, 2.7 * nodeScale);
        }
      }
      this.refreshMapSelectionVisuals(false);
    }
    applySkinPreview(save) {
      this.currentSave = save;
      const skin = getShopItem(save.equippedSkin);
      let tint = skin?.tintHex ?? 16777215;
      if (save.equippedSkin === "skin_cadet") {
        if (save.activeEvolutionForm === "evo_form_zephyr") tint = 10418431;
        else if (save.activeEvolutionForm === "evo_form_titan") tint = 16766853;
        else if (save.activeEvolutionForm === "evo_form_lumina") tint = 14599423;
      }
      const apply = (img) => {
        if (tint === 16777215) img.clearTint();
        else img.setTint(tint);
      };
      apply(this.titleHeroSprite);
      apply(this.mapFinnyAvatar);
      apply(this.storyPortrait);
      this.titlePearlText.setText(`${save.pearls}`);
      this.fitTextWidth(this.titlePearlText, 48);
      this.titleGrowthPearlText.setText(`${save.growthPearls ?? 0}`);
      this.fitTextWidth(this.titleGrowthPearlText, 46);
      this.mapPearlText.setText(`${save.pearls}`);
      this.fitTextWidth(this.mapPearlText, 44);
      this.hudPearlText.setText(`${save.pearls}`);
      this.fitTextWidth(this.hudPearlText, 48);
    }
    stepMapChapter(delta) {
      const order = [...STORY_MAPS.map((m) => m.mapId), 0];
      const idx = Math.max(0, order.indexOf(this.activeMapId));
      const nextIdx = (idx + delta + order.length) % order.length;
      this.selectMapChapter(order[nextIdx]);
    }
    selectMapChapter(mapId) {
      const changed = this.activeMapId !== mapId;
      this.activeMapId = mapId;
      const chapterLevels = getLevelsForMap(mapId);
      if (chapterLevels.length > 0) {
        const unlockedInChapter = chapterLevels.filter((l) => this.isLevelUnlocked(l));
        const pick = unlockedInChapter.length > 0 ? unlockedInChapter[unlockedInChapter.length - 1] : chapterLevels[0];
        this.selectedLevelId = pick.id;
      }
      this.refreshMapNodesForActiveChapter();
      this.layoutMap(this.lastLayoutCssW, this.lastLayoutCssH);
      if (changed && this.mapContainer.visible && !this.transitioning) {
        const targetScale = this.mapBgImage.scaleX;
        this.scene.tweens.killTweensOf(this.mapBgImage);
        this.mapBgImage.setScale(targetScale * 1.035).setAlpha(0.76);
        this.scene.tweens.add({
          targets: this.mapBgImage,
          scale: targetScale,
          alpha: 1,
          duration: 240,
          ease: "Cubic.easeOut"
        });
      }
    }
    refreshMapNodesForActiveChapter() {
      const isBonusTab = this.activeMapId === 0;
      const mapCfg = isBonusTab ? null : getStoryMapConfig(this.activeMapId);
      this.applyMapBackgroundForActiveChapter();
      this.mapTintOverlay.setFillStyle(mapCfg ? mapCfg.mapTintHex : 336955, 0.08);
      this.mapHeaderTitle.setText(
        isBonusTab ? "BONUS ATOLLS \u2605" : `MAP ${mapCfg.mapId}/${STORY_MAPS.length} \u2022 ${mapCfg.title.toUpperCase()}`
      );
      const stages = getLevelsForMap(this.activeMapId);
      const cleared = stages.filter((l) => this.currentSave.levelStars[l.id] > 0).length;
      this.mapHeaderTitle.setText(this.mapHeaderTitle.text + "  \xB7  " + cleared + "/" + stages.length);
      this.mapChapterBanner.setText(
        isBonusTab ? "Special predator-free bonus islands packed with extra Pearls & Sky-Breach arcs!" : applyFishName(mapCfg.story, this.currentSave.fishName)
      );
      for (const tab of this.mapChapterTabs) {
        const isSelected = tab.mapId === this.activeMapId;
        const tabLevels = getLevelsForMap(tab.mapId);
        const anyUnlocked = tabLevels.some((l) => this.isLevelUnlocked(l));
        const allCleared = tabLevels.length > 0 && tabLevels.every((l) => (this.currentSave.levelStars[l.id] ?? 0) > 0);
        tab.bg.clear();
        const fill = isSelected ? tab.mapId === 0 ? 16767053 : import_phaser8.default.Display.Color.HexStringToColor(
          STORY_MAPS.find((m) => m.mapId === tab.mapId)?.badgeColor ?? "#4EE1FF"
        ).color : allCleared ? 2926684 : anyUnlocked ? 9261607 : 3886430;
        tab.bg.fillStyle(fill, isSelected ? 1 : 0.94);
        tab.bg.fillRoundedRect(-16, -15, 32, 30, 8);
        tab.bg.lineStyle(isSelected ? 3.2 : 2.2, isSelected ? 16770652 : 3020296, 1);
        tab.bg.strokeRoundedRect(-16, -15, 32, 30, 8);
        tab.label.setColor(isSelected ? "#FFFFFF" : anyUnlocked ? "#FFF4D6" : "#A9BED0");
      }
      const chapterLevels = getLevelsForMap(this.activeMapId);
      for (let i = 0; i < this.mapNodes.length; i++) {
        const node = this.mapNodes[i];
        const lvl = chapterLevels[i];
        if (!lvl) {
          node.container.setVisible(false);
          continue;
        }
        node.container.setVisible(true);
        node.levelId = lvl.id;
        node.isBonus = Boolean(lvl.isBonus);
        const unlocked = this.isLevelUnlocked(lvl);
        const stars = this.currentSave.levelStars[lvl.id] ?? 0;
        const badgeHex = import_phaser8.default.Display.Color.HexStringToColor(lvl.badgeColor).color;
        node.numText.setText(lvl.isBonus ? "\u2605" : `${lvl.id}`);
        node.namePill.setText(lvl.name);
        node.namePill.setColor(lvl.isBonus ? "#FFE65C" : "#FFFFFF");
        if (node.tagPill) {
          if (lvl.boss || lvl.isBonus) {
            node.tagPill.setVisible(true);
            node.tagPill.setText(lvl.isBonus ? "BONUS" : "BOSS");
            node.tagPill.setBackgroundColor(lvl.isBonus ? "#FFE047" : "#C92A4C");
            node.tagPill.setColor(lvl.isBonus ? "#0B2340" : "#FFE047");
            node.tagPill.setAlpha(unlocked ? 1 : 0.68);
          } else {
            node.tagPill.setVisible(false);
          }
        }
        node.pearlBg.clear();
        node.pearlBg.fillStyle(lvl.boss ? 16731005 : lvl.isBonus ? 16769095 : 729920, 1);
        node.pearlBg.fillCircle(0, 0, lvl.boss || lvl.isBonus ? 32 : 31);
        node.pearlBg.fillStyle(729920, 1);
        node.pearlBg.fillCircle(0, 0, 29);
        node.pearlBg.fillStyle(unlocked ? badgeHex : 3889264, 1);
        node.pearlBg.fillCircle(0, 0, 25);
        node.pearlBg.fillStyle(16777215, unlocked ? 0.42 : 0.16);
        node.pearlBg.fillEllipse(-8, -10, 14, 9);
        node.numText.setVisible(unlocked);
        node.lockIcon.setVisible(!unlocked);
        node.namePill.setAlpha(unlocked ? 1 : 0.7);
        for (let s = 0; s < 3; s++) {
          node.stars[s].setVisible(unlocked);
          node.stars[s].setTexture(s < stars ? "ui_star_gold" : "ui_star_dim");
        }
      }
      const branchSpecs = getBranchBonusSpecsForMap(this.activeMapId);
      for (let bIdx = 0; bIdx < this.mapBranchBonusNodes.length; bIdx++) {
        const bNode = this.mapBranchBonusNodes[bIdx];
        const spec = branchSpecs[bIdx];
        if (!spec) {
          bNode.container.setVisible(false);
          continue;
        }
        const bLvl = getLevelConfig(spec.bonusLevelId);
        const unlocked = this.isLevelUnlocked(bLvl);
        const stars = this.currentSave.levelStars[bLvl.id] ?? 0;
        const isSky = spec.bonusKind === "sky_breach";
        const fillHex = isSky ? 5169663 : 16769095;
        const rimHex = isSky ? 10222079 : 16755243;
        bNode.container.setVisible(true);
        bNode.levelId = bLvl.id;
        bNode.isBonus = true;
        bNode.namePill.setText(spec.shortLabel);
        bNode.namePill.setColor(isSky ? "#9BF9FF" : "#FFE65C");
        bNode.namePill.setAlpha(unlocked ? 1 : 0.72);
        if (bNode.tagPill) {
          bNode.tagPill.setVisible(this.lastLayoutCssW >= this.lastLayoutCssH);
          bNode.tagPill.setText(isSky ? "SKY BONUS" : "BONUS");
          bNode.tagPill.setBackgroundColor(isSky ? "#4EE1FF" : "#FFE047");
          bNode.tagPill.setColor("#0B2340");
          bNode.tagPill.setAlpha(unlocked ? 1 : 0.68);
        }
        bNode.pearlBg.clear();
        if (unlocked) {
          bNode.pearlBg.fillStyle(fillHex, 0.28);
          bNode.pearlBg.fillCircle(0, 0, 29);
        }
        bNode.pearlBg.fillStyle(rimHex, 1);
        bNode.pearlBg.fillCircle(0, 0, 24.5);
        bNode.pearlBg.fillStyle(729920, 1);
        bNode.pearlBg.fillCircle(0, 0, 22);
        bNode.pearlBg.fillStyle(unlocked ? fillHex : 3889264, 1);
        bNode.pearlBg.fillCircle(0, 0, 18.5);
        bNode.pearlBg.fillStyle(16777215, unlocked ? 0.45 : 0.16);
        bNode.pearlBg.fillEllipse(-6, -7, 10, 6.5);
        bNode.numText.setVisible(unlocked);
        bNode.lockIcon.setVisible(!unlocked);
        for (let s = 0; s < 3; s++) {
          bNode.stars[s].setVisible(unlocked);
          bNode.stars[s].setTexture(s < stars ? "ui_star_gold" : "ui_star_dim");
        }
      }
    }
    refreshMapData(save, preferredLevelId) {
      this.currentSave = save;
      this.applySkinPreview(save);
      if (preferredLevelId) {
        const pref = getLevelConfig(preferredLevelId);
        this.selectedLevelId = pref.id;
        this.activeMapId = pref.mapId;
      } else {
        const cur = getLevelConfig(this.selectedLevelId);
        this.activeMapId = cur.mapId;
      }
      this.refreshMapNodesForActiveChapter();
      this.layoutMap(this.lastLayoutCssW, this.lastLayoutCssH);
    }
    selectMapLevel(levelId, animate = true) {
      const lvl = getLevelConfig(levelId);
      this.selectedLevelId = lvl.id;
      this.refreshMapSelectionVisuals(animate);
    }
    refreshMapSelectionVisuals(animate) {
      const lvl = getLevelConfig(this.selectedLevelId);
      const unlocked = this.isLevelUnlocked(lvl);
      const isDot = isPathDotLevelId(lvl.id);
      const isBranchBonus = isBranchBonusLevelId(lvl.id);
      const node = this.mapNodes.find((n) => n.container.visible && n.levelId === this.selectedLevelId);
      const branchNode = !node ? this.mapBranchBonusNodes.find((b) => b.container.visible && b.levelId === this.selectedLevelId) : void 0;
      const dot = !node && !branchNode ? this.mapPathDots.find((d) => d.container.visible && d.levelId === this.selectedLevelId) : void 0;
      const targetContainer = node?.container ?? branchNode?.container ?? dot?.container;
      if (targetContainer) {
        const tx = targetContainer.x;
        const ty = targetContainer.y;
        const sc = targetContainer.getData("baseScale") ?? targetContainer.scaleX;
        const ringR = isDot ? 15.5 * sc : isBranchBonus ? 30 * sc : 38 * sc;
        this.mapSelectRing.clear();
        this.mapSelectRing.lineStyle(isDot ? 3.5 : 5, unlocked ? 16770652 : 10204617, 1);
        this.mapSelectRing.strokeCircle(tx, ty, ringR);
        this.mapSelectRing.lineStyle(2.5, 16777215, 0.85);
        this.mapSelectRing.strokeCircle(tx, ty, ringR + 4 * sc);
        const avatarX = isDot || isBranchBonus ? tx : Math.max(36, tx - 4 * sc);
        const avatarY = isDot ? ty - 23 * sc : isBranchBonus ? ty - 29 * sc : ty - 34 * sc;
        if (animate) {
          this.scene.tweens.killTweensOf(this.mapFinnyAvatar);
          this.scene.tweens.add({
            targets: this.mapFinnyAvatar,
            x: avatarX,
            y: avatarY,
            duration: 300,
            ease: "Back.easeOut"
          });
        } else {
          this.mapFinnyAvatar.setPosition(avatarX, avatarY);
        }
        this.mapFinnyAvatar.setScale(36 * sc / this.mapFinnyAvatar.width).setVisible(true);
      } else {
        this.mapSelectRing.clear();
        this.mapFinnyAvatar.setVisible(false);
      }
      this.diveInBtn.setVisible(unlocked);
      this.diveInLockedOverlay.setVisible(!unlocked);
      const best = this.currentSave.levelBestScores[lvl.id] ?? 0;
      const stars = this.currentSave.levelStars[lvl.id] ?? 0;
      const prefix = isDot ? `PATH STAGE` : isBranchBonus ? `SIDE BONUS \u2022 MAP ${lvl.mapId}` : lvl.isBonus ? "BONUS ATOLL" : `MAP ${lvl.mapId} \u2022 LVL ${lvl.id}`;
      const extraTag = lvl.boss ? ` \u2022 BOSS` : (isDot || isBranchBonus) && lvl.bonusKind === "sky_breach" ? " \u2022 SKY BREACH" : (isDot || isBranchBonus) && lvl.isBonus ? " \u2022 PEARL RUSH" : lvl.allowBreach ? " \u2022 SKY BREACH" : "";
      this.storyLevelTitle.setText(`${prefix}  \u2022  ${lvl.name.toUpperCase()}`);
      this.storyLevelTitle.setColor(lvl.badgeColor);
      this.fitTextWidth(this.storyLevelTitle, this.storyTitleMaxW);
      const objective = missionHint(lvl.id);
      this.storyText.setText(objective || applyFishName(lvl.story, this.currentSave.fishName));
      this.storyText.setWordWrapWidth(this.storyTextMaxW, true);
      this.fitTextWidth(this.storyText, this.storyTextMaxW, this.storyTextMaxH);
      let lockHint;
      if (isBranchBonus) {
        const reqId = getBranchBonusParentLevelId(lvl.id);
        lockHint = `UNLOCK LEVEL ${reqId} FIRST  \u2022  ${lvl.biome.toUpperCase()}`;
      } else if (isDot) {
        const parentId = getPathDotParentLevelId(lvl.id);
        const dotIdx = getPathDotIndex(lvl.id);
        if (this.currentSave.unlockedLevel < parentId || dotIdx <= 1) {
          lockHint = `UNLOCK LEVEL ${parentId} FIRST  \u2022  ${lvl.biome.toUpperCase()}`;
        } else {
          const prevLetter = PATH_DOT_LETTERS[dotIdx - 1] ?? `${dotIdx - 1}`;
          lockHint = `CLEAR PATH ${parentId}-${prevLetter} OR LVL ${parentId} FIRST`;
        }
      } else {
        const reqId = Math.max(1, lvl.id - 1);
        lockHint = `UNLOCK LEVEL ${reqId} FIRST  \u2022  ${lvl.biome.toUpperCase()}`;
      }
      this.storyMetaText.setText(
        unlocked ? `${lvl.biome.toUpperCase()}${extraTag}  \u2022  BEST: ${best} (${stars}/3 \u2605)` : lockHint
      );
      this.fitTextWidth(this.storyMetaText, this.storyMetaMaxW);
    }
    getSelectedLevelId() {
      return this.selectedLevelId;
    }
    setScreen(screen, save) {
      this.currentSave = save;
      this.transitioning = false;
      this.titleContainer.setAlpha(1);
      this.mapContainer.setScale(this.currentDpr).setPosition(0, 0).setAlpha(1);
      this.setMapChromeAlpha(1);
      this.mapFinnyAvatar.setAlpha(1);
      this.applySkinPreview(save);
      this.titleContainer.setVisible(screen === "title");
      this.mapContainer.setVisible(screen === "map");
      this.hudContainer.setVisible(screen === "playing");
      this.endContainer.setVisible(screen === "gameover");
      if (screen !== "playing") {
        this.hideTutorialPrompt(true);
      }
      if (screen === "title") {
        const parts = [];
        if (save.highScore > 0) parts.push(`BEST SCORE: ${save.highScore}`);
        if ((save.endlessBestWave ?? 0) > 0) {
          parts.push(`ENDLESS: WAVE ${save.endlessBestWave} (${save.endlessHighScore ?? 0})`);
        }
        if (parts.length > 0) {
          this.titleHighScore.setText(parts.join("  \u2022  ")).setVisible(true);
          this.fitTextWidth(this.titleHighScore, 500);
        } else {
          this.titleHighScore.setVisible(false);
        }
      } else if (screen === "map") {
        this.refreshMapData(save);
      }
    }
    showEndSummary(params) {
      const mode = params.gameMode ?? "campaign";
      if (mode === "endless") {
        this.endHeader.setText(`WAVE ${params.endlessWave ?? 1} SURVIVED!`);
        this.endHeader.setColor("#FF9E3D");
      } else if (mode === "daily") {
        this.endHeader.setText(params.victory ? "DAILY CLEARED!" : "DAILY ENDED!");
        this.endHeader.setColor(params.victory ? "#6BFF8A" : "#FFE047");
      } else {
        this.endHeader.setText(params.victory ? params.levelId === MAIN_LEVEL_COUNT ? "Reef Champion!" : "Level clear" : "Dive complete");
        this.endHeader.setColor(params.victory ? "#6BFF8A" : "#FFE047");
      }
      this.fitTextWidth(this.endHeader, 456);
      if (mode === "endless") {
        this.endSub.setText(
          `Best Wave: ${params.endlessBestWave ?? params.endlessWave ?? 1} \u2022 Keep climbing the Endless ocean!`
        );
      } else if (mode === "daily") {
        this.endSub.setText(
          params.victory ? `Cleared ${params.levelName} (${params.dailyModifierName ?? "Daily"})!` : `Try today\u2019s Daily Challenge (${params.dailyModifierName ?? "Daily"}) again!`
        );
      } else {
        this.endSub.setText(
          params.victory ? params.hasNextLevel ? params.levelName : "You mastered the reef! Evolve & customize Finny!" : params.escortLost ? `Swim close to guard ${params.escortLost} from predators.` : `Watch out for nearby predators in ${params.levelName}!`
        );
      }
      this.fitTextWidth(this.endSub, 456, 40);
      for (let s = 0; s < 3; s++) {
        this.endStars[s].setVisible(params.victory && mode !== "endless");
        this.endStars[s].setTexture(s < params.starsEarned ? "ui_star_gold" : "ui_star_dim");
      }
      this.endScoreVal.setText(`Score  ${params.score.toLocaleString()}`);
      this.fitTextWidth(this.endScoreVal, 456);
      this.endBestVal.setText(
        mode === "endless" ? `ENDLESS BEST: ${params.highScore} (WAVE ${params.endlessBestWave ?? 1})` : `Personal best  ${params.highScore.toLocaleString()}`
      );
      this.fitTextWidth(this.endBestVal, params.isNewBest ? 360 : 456);
      this.endNewBest.setVisible(params.isNewBest);
      if (params.isNewBest) {
        this.endNewBest.setX(Math.min(204, this.endBestVal.displayWidth * 0.5 + 36));
      }
      const gpEarned = params.growthPearlsEarned ?? 0;
      this.endPearlsVal.setText(
        gpEarned > 0 ? `PEARLS: +${params.pearlsEarned}  \u2022  GROWTH PEARLS: +${gpEarned}` : `PEARLS EARNED: +${params.pearlsEarned}   \u2022   TOTAL: ${params.totalPearls}`
      );
      this.fitTextWidth(this.endPearlsVal, 456);
      this.endStatsText.setText(
        `Fish Chomped: ${params.fishEaten}  \u2022  Best Combo: x${params.bestCombo}`
      );
      this.fitTextWidth(this.endStatsText, 456);
      const showNext = params.victory && params.hasNextLevel && mode === "campaign";
      this.nextLevelBtn.setVisible(showNext);
      this.playAgainBtn.setVisible(!showNext);
      this.endContainer.setVisible(true);
      this.scene.tweens.killTweensOf(this.endCard);
      const targetScale = Math.min(
        1,
        (this.lastLayoutCssW - 32) / 540,
        (this.lastLayoutCssH - 32) / 460
      );
      this.endCard.setScale(targetScale * 0.98);
      this.scene.tweens.add({
        targets: this.endCard,
        scale: targetScale,
        duration: 280,
        ease: "Back.easeOut"
      });
    }
    setMutedVisual(muted) {
      const lbl = muted ? "OFF" : "SFX";
      const col = muted ? "#FF7B89" : "#7BF2FF";
      this.muteLabel.setText(lbl).setColor(col);
      this.mapMuteLabel.setText(lbl).setColor(col);
      this.titleMuteLabel.setText(lbl).setColor(col);
    }
    refreshFishMenu(level, playerTier, megaJawActive) {
      const picks = [];
      for (const targetTier of [0, 1, 2, 3]) {
        const candidate = level.biomeFish.find((k) => FISH_SPECIES[k].tier === targetTier);
        if (candidate) picks.push(candidate);
      }
      for (const k of level.biomeFish) {
        if (picks.length >= 4) break;
        if (!picks.includes(k)) picks.push(k);
      }
      for (let i = 0; i < this.fishMenuSlots.length; i++) {
        const slot = this.fishMenuSlots[i];
        const kind = picks[i] ?? null;
        if (!kind) {
          slot.container.setVisible(false);
          continue;
        }
        slot.container.setVisible(true);
        const cfg = FISH_SPECIES[kind];
        const iconKey = kind === "barracuda" ? "barracuda" : kind === "shark" ? "shark" : cfg.textureKey;
        slot.icon.setTexture(iconKey);
        const aspect = cfg.opaqueWidthPx / Math.max(1, cfg.opaqueHeightPx);
        const drawH = aspect > 1.5 ? 20 : 24;
        const drawW = Math.min(36, drawH * aspect);
        slot.icon.setDisplaySize(drawW, drawH);
        const canEat = megaJawActive || playerTier >= cfg.tier;
        const isDanger = cfg.predator && !canEat;
        slot.ring.clear();
        slot.ring.fillStyle(isDanger ? 5051428 : canEat ? 803410 : 1716295, 0.9);
        slot.ring.fillRoundedRect(-22, -14, 44, 28, 8);
        slot.ring.lineStyle(2.5, isDanger ? 16731501 : canEat ? 5767066 : 6260134, 1);
        slot.ring.strokeRoundedRect(-22, -14, 44, 28, 8);
        slot.icon.setAlpha(canEat ? 1 : isDanger ? 0.92 : 0.52);
        slot.warnText.setVisible(isDanger);
      }
    }
    updateHud(params) {
      if (params.score !== this.lastScoreTextVal) {
        this.lastScoreTextVal = params.score;
        this.scoreText.setText(`${params.score}`);
        this.fitTextWidth(this.scoreText, 84);
      }
      if (params.pearls !== this.lastPearlsTextVal) {
        this.lastPearlsTextVal = params.pearls;
        this.hudPearlText.setText(`${params.pearls}`);
        this.fitTextWidth(this.hudPearlText, 48);
      }
      const maxHearts = params.maxLives ?? MAX_LIVES;
      if (params.lives !== this.lastLivesVal || maxHearts !== this.lastMaxHeartsVal) {
        this.lastLivesVal = params.lives;
        this.lastMaxHeartsVal = maxHearts;
        for (let i = 0; i < this.heartIcons.length; i++) {
          this.heartIcons[i].setVisible(i < maxHearts);
          this.heartIcons[i].setTexture(i < params.lives ? "ui_heart" : "ui_heart_empty");
        }
      }
      const megaActive = params.activePowerup === "megajaw";
      if (params.level.id !== this.lastFishMenuLevelId || params.tier !== this.lastFishMenuTier || megaActive !== this.lastFishMenuMega) {
        this.lastFishMenuLevelId = params.level.id;
        this.lastFishMenuTier = params.tier;
        this.lastFishMenuMega = megaActive;
        this.refreshFishMenu(params.level, params.tier, megaActive);
      }
      const tierCfg = SIZE_TIERS[params.tier] ?? SIZE_TIERS[0];
      let ratio;
      let growthHeaderStr = "";
      let growthColorStr = "";
      if (params.gameMode === "endless") {
        const target = Math.max(1, params.endlessWaveTarget ?? 12);
        const kills = params.endlessWaveKills ?? 0;
        ratio = import_phaser8.default.Math.Clamp(kills / target, 0, 1);
        growthHeaderStr = `WAVE ${params.endlessWave ?? 1} \u2022 ${kills}/${target} \u2022 ${tierCfg.name}`;
        growthColorStr = "#FF9E3D";
      } else if (params.level.isBonus && params.level.bonusDuration) {
        ratio = import_phaser8.default.Math.Clamp(params.bonusTimer / params.level.bonusDuration, 0, 1);
        growthHeaderStr = `BONUS \u2022 ${Math.ceil(params.bonusTimer)}s LEFT`;
        growthColorStr = "#FFE047";
      } else if (params.mermaidActive) {
        ratio = 1;
        growthHeaderStr = "MERMAID BONUS! GRAB PEARLS!";
        growthColorStr = "#9BF9FF";
      } else {
        ratio = import_phaser8.default.Math.Clamp(params.growth / Math.max(1, params.goalGrowth), 0, 1);
        const customName = sanitizeFishName(this.currentSave.fishName).toUpperCase();
        growthHeaderStr = `${customName} \u2022 ${tierCfg.name}`;
        growthColorStr = tierCfg.color;
      }
      if (params.missionLabel) {
        growthHeaderStr = params.missionLabel;
        if (params.missionProgress !== void 0) ratio = params.missionProgress;
        else growthHeaderStr += " \xB7 GROW " + Math.floor(100 * ratio) + "%";
        growthColorStr = "#82FFEC";
      }
      if (growthHeaderStr !== this.lastGrowthHeaderStr || growthColorStr !== this.lastGrowthColorStr) {
        this.lastGrowthHeaderStr = growthHeaderStr;
        this.lastGrowthColorStr = growthColorStr;
        this.growthHeaderText.setText(growthHeaderStr).setColor(growthColorStr);
        this.fitTextWidth(this.growthHeaderText, 212);
      }
      if (Math.abs(ratio - this.lastGrowthRatio) > 5e-3) {
        this.lastGrowthRatio = ratio;
        this.growthFill.clear();
        this.growthFill.fillStyle(467e3, 1);
        this.growthFill.fillRoundedRect(10, 20, 216, 10, 5);
        if (ratio > 0.01) {
          const fillHex = params.gameMode === "endless" ? 16743239 : params.level.isBonus ? 16769095 : import_phaser8.default.Display.Color.HexStringToColor(tierCfg.color).color;
          this.growthFill.fillStyle(fillHex, 1);
          this.growthFill.fillRoundedRect(10, 20, Math.max(10, 216 * ratio), 10, 5);
        }
      }
      if (params.bossActive) {
        this.chompMeterGroup.setVisible(false);
        this.bossBarContainer.setVisible(true);
        const bName = `BOSS: ${params.bossName}`;
        if (bName !== this.lastBossNameStr) {
          this.lastBossNameStr = bName;
          this.bossNameText.setText(bName);
          this.fitTextWidth(this.bossNameText, 282);
        }
        const bHint = params.bossStunned ? "CHOMP NOW!" : params.bossAttackHint ?? "GRAB A STUN ORB";
        const bColor = params.bossStunned ? "#6BFF8A" : "#9BF9FF";
        if (bHint !== this.lastBossHintStr || bColor !== this.lastBossHintColor) {
          this.lastBossHintStr = bHint;
          this.lastBossHintColor = bColor;
          this.bossHintText.setText(bHint).setColor(bColor);
          this.fitTextWidth(this.bossHintText, 282);
        }
        const hpRatio = import_phaser8.default.Math.Clamp(params.bossHp / Math.max(1, params.bossMaxHp), 0, 1);
        if (Math.abs(hpRatio - this.lastBossHpRatio) > 5e-3) {
          this.lastBossHpRatio = hpRatio;
          this.bossBarFill.clear();
          this.bossBarFill.fillStyle(2033430, 1);
          this.bossBarFill.fillRoundedRect(-140, 27, 280, 14, 7);
          if (hpRatio > 1e-3) {
            this.bossBarFill.fillStyle(hpRatio > 0.35 ? 16731005 : 16752189, 1);
            this.bossBarFill.fillRoundedRect(-140, 27, Math.max(12, 280 * hpRatio), 14, 7);
          }
        }
      } else {
        this.bossBarContainer.setVisible(false);
        this.chompMeterGroup.setVisible(true);
        const comboTier = getComboTier(params.combo);
        const frenzyRatio = import_phaser8.default.Math.Clamp(params.frenzyMeter / 100, 0, 1);
        const frenzyHex = params.combo >= 2 ? comboTier.hex : 4114687;
        if (params.combo >= 2) {
          if (comboTier.label !== this.lastChompTitleStr || comboTier.color !== this.lastChompTitleColor) {
            this.lastChompTitleStr = comboTier.label;
            this.lastChompTitleColor = comboTier.color;
            this.chompMeterTitle.setText(comboTier.label).setColor(comboTier.color);
            const fittedScale = this.fitTextWidth(this.chompMeterTitle, 198);
            if (comboTier.multiplier > this.lastComboTierMult) {
              this.scene.tweens.killTweensOf(this.chompMeterTitle);
              this.chompMeterTitle.setScale(fittedScale * 1.18);
              this.scene.tweens.add({
                targets: this.chompMeterTitle,
                scale: fittedScale,
                duration: 240,
                ease: "Back.easeOut"
              });
            }
          }
          const subStr = `COMBO x${comboTier.multiplier}`;
          if (subStr !== this.lastChompSubStr) {
            this.lastChompSubStr = subStr;
            this.chompMeterSub.setText(subStr);
            this.fitTextWidth(this.chompMeterSub, 198);
          }
        } else {
          const titleStr = params.gameMode === "endless" ? `WAVE ${params.endlessWave ?? 1}` : params.gameMode === "daily" ? "DAILY!" : "CHOMP!";
          const titleColor = params.gameMode === "endless" ? "#FF9E3D" : "#FFE047";
          if (titleStr !== this.lastChompTitleStr || titleColor !== this.lastChompTitleColor) {
            this.lastChompTitleStr = titleStr;
            this.lastChompTitleColor = titleColor;
            this.chompMeterTitle.setText(titleStr).setColor(titleColor);
            this.fitTextWidth(this.chompMeterTitle, 198);
          }
          const phaseTag = params.dayPhase === "night" ? "\u2605 NIGHT" : params.dayPhase === "sunset" ? "\u2600 SUNSET" : "\u2600 DAY";
          const subStr = params.mermaidActive ? "MERMAID BONUS!" : params.gameMode === "endless" ? `${params.level.biome.toUpperCase()}` : params.gameMode === "daily" ? `${params.dailyModifierName ?? "DAILY"} \u2022 ${phaseTag}` : isBranchBonusLevelId(params.level.id) ? `BONUS \u2022 ${phaseTag}` : isPathDotLevelId(params.level.id) ? `PATH \u2022 ${phaseTag}` : `LVL ${params.level.id} \u2022 ${phaseTag}`;
          if (subStr !== this.lastChompSubStr) {
            this.lastChompSubStr = subStr;
            this.chompMeterSub.setText(subStr);
            this.fitTextWidth(this.chompMeterSub, 198);
          }
        }
        this.lastComboTierMult = comboTier.multiplier;
        if (Math.abs(frenzyRatio - this.lastFrenzyRatio) > 8e-3 || frenzyHex !== this.lastFrenzyHex) {
          this.lastFrenzyRatio = frenzyRatio;
          this.lastFrenzyHex = frenzyHex;
          this.chompMeterFill.clear();
          this.chompMeterFill.fillStyle(467e3, 1);
          this.chompMeterFill.fillRoundedRect(-98, 34, 196, 10, 5);
          if (frenzyRatio > 0.01) {
            this.chompMeterFill.fillStyle(frenzyHex, 1);
            this.chompMeterFill.fillRoundedRect(-98, 34, Math.max(10, 196 * frenzyRatio), 10, 5);
          }
        }
      }
      if (Math.abs(params.dashReadyRatio - this.lastDashRatio) > 0.01) {
        this.lastDashRatio = params.dashReadyRatio;
        this.dashFill.clear();
        const ready = params.dashReadyRatio >= 0.99;
        this.dashFill.fillStyle(467e3, 1);
        this.dashFill.fillRoundedRect(10, 21, 108, 22, 8);
        this.dashFill.fillStyle(ready ? 3791206 : 3381708, 0.95);
        this.dashFill.fillRoundedRect(10, 21, Math.max(8, 108 * params.dashReadyRatio), 22, 8);
        const dashLabelStr = ready ? "DASH READY" : "CHARGING";
        if (dashLabelStr !== this.lastDashLabelStr) {
          this.lastDashLabelStr = dashLabelStr;
          this.dashLabel.setText(dashLabelStr);
          this.fitTextWidth(this.dashLabel, 98);
        }
      }
      let breachStr = "DEEP REEF";
      let breachCol = "#8EB4D0";
      if (params.level.allowBreach) {
        if (params.breachUnlocked) {
          breachStr = "\u26A1 SKY BREACH";
          breachCol = "#6BFFEA";
        } else {
          breachStr = "BREACH: SHOP";
          breachCol = "#FFE047";
        }
      }
      if (breachStr !== this.lastBreachBadgeStr || breachCol !== this.lastBreachBadgeColor) {
        this.lastBreachBadgeStr = breachStr;
        this.lastBreachBadgeColor = breachCol;
        this.breachBadge.setText(breachStr).setColor(breachCol);
        this.fitTextWidth(this.breachBadge, 112);
      }
      if (params.activePowerup) {
        const info = POWERUP_INFO[params.activePowerup];
        this.powerupContainer.setVisible(true);
        this.powerupIcon.setFrame(info.frame);
        if (info.label !== this.lastPowerupTextStr || info.color !== this.lastPowerupColorStr) {
          this.lastPowerupTextStr = info.label;
          this.lastPowerupColorStr = info.color;
          this.powerupText.setText(info.label).setColor(info.color);
          this.fitTextWidth(this.powerupText, 158);
        }
        if (Math.abs(params.powerupRatio - this.lastPowerupRatio) > 0.01 || info.hex !== this.lastPowerupHex) {
          this.lastPowerupRatio = params.powerupRatio;
          this.lastPowerupHex = info.hex;
          this.powerupBar.clear();
          this.powerupBar.fillStyle(467e3, 1);
          this.powerupBar.fillRoundedRect(-64, 25, 160, 8, 4);
          this.powerupBar.fillStyle(info.hex, 1);
          this.powerupBar.fillRoundedRect(-64, 25, Math.max(6, 160 * params.powerupRatio), 8, 4);
        }
      } else if (params.hasShield) {
        const info = POWERUP_INFO.shield;
        this.powerupContainer.setVisible(true);
        this.powerupIcon.setFrame(info.frame);
        if ("PEARL SHIELD" !== this.lastPowerupTextStr || info.color !== this.lastPowerupColorStr) {
          this.lastPowerupTextStr = "PEARL SHIELD";
          this.lastPowerupColorStr = info.color;
          this.powerupText.setText("PEARL SHIELD").setColor(info.color);
          this.fitTextWidth(this.powerupText, 158);
        }
        if (this.lastPowerupHex !== info.hex || this.lastPowerupRatio !== 1) {
          this.lastPowerupHex = info.hex;
          this.lastPowerupRatio = 1;
          this.powerupBar.clear();
          this.powerupBar.fillStyle(info.hex, 1);
          this.powerupBar.fillRoundedRect(-64, 25, 160, 8, 4);
        }
      } else {
        this.powerupContainer.setVisible(false);
        this.lastPowerupTextStr = "";
      }
    }
    showBanner(text, color = "#FFE65C") {
      this.scene.tweens.killTweensOf(this.bannerText);
      const dpr = this.currentDpr;
      const baseY = this.lastLayoutCssH * 0.3 * dpr;
      this.bannerText.setWordWrapWidth(Math.min(920, this.lastLayoutCssW * 1.65)).setText(text).setColor(color);
      const scale = Math.min(1.04, (this.lastLayoutCssW - 28) / Math.max(1, this.bannerText.width)) * dpr;
      this.bannerText.setAlpha(1).setScale(scale * 0.5);
      this.bannerText.setY(baseY);
      this.scene.tweens.add({
        targets: this.bannerText,
        scale,
        duration: 240,
        ease: "Back.easeOut",
        onComplete: () => {
          this.scene.tweens.add({
            targets: this.bannerText,
            alpha: 0,
            y: baseY - 24 * dpr,
            delay: 1150,
            duration: 380,
            onComplete: () => {
              this.bannerText.setY(baseY);
            }
          });
        }
      });
    }
    showTutorialPrompt(badgeLabel, message, progressText, accentHex, completed = false) {
      const key = `${badgeLabel}|${message}|${progressText}|${completed ? 1 : 0}`;
      if (this.tutorialVisible && key === this.lastTutorialKey) return;
      const isNewStep = !this.tutorialVisible || this.lastTutorialKey.split("|")[0] !== badgeLabel || completed;
      this.lastTutorialKey = key;
      const badgeFill = completed ? 3066204 : accentHex;
      this.tutorialBadgeBg.clear();
      this.tutorialBadgeBg.fillStyle(badgeFill, 1);
      this.tutorialBadgeBg.fillRoundedRect(-264, -20, 116, 40, 10);
      this.tutorialBadgeBg.lineStyle(3.5, 3020296, 1);
      this.tutorialBadgeBg.strokeRoundedRect(-264, -20, 116, 40, 10);
      this.tutorialBadgeBg.fillStyle(16777215, 0.25);
      this.tutorialBadgeBg.fillRoundedRect(-258, -16, 104, 10, 4);
      this.tutorialBadgeText.setText(completed ? "NICE!" : badgeLabel);
      this.fitTextWidth(this.tutorialBadgeText, 102, 26);
      this.tutorialMsgText.setText(message).setColor(completed ? "#9BFFB0" : "#FFF8EC");
      this.fitTextWidth(this.tutorialMsgText, 326, 34);
      this.tutorialProgressBg.clear();
      this.tutorialProgressBg.fillStyle(completed ? 1935935 : 6041620, 0.95);
      this.tutorialProgressBg.fillRoundedRect(200, -18, 66, 36, 10);
      this.tutorialProgressBg.lineStyle(3, completed ? 7077770 : 3020296, 1);
      this.tutorialProgressBg.strokeRoundedRect(200, -18, 66, 36, 10);
      this.tutorialProgressText.setText(completed ? "\u2713" : progressText).setColor(completed ? "#6BFF8A" : "#FFE65C");
      this.fitTextWidth(this.tutorialProgressText, 54, 24);
      this.tutorialContainer.setVisible(true);
      if (isNewStep) {
        this.scene.tweens.killTweensOf(this.tutorialContainer);
        const dpr = this.currentDpr;
        const tutLayout = this.getTutorialLayout(this.lastLayoutCssW, this.lastLayoutCssH);
        const targetScale = tutLayout.scale * dpr;
        this.tutorialContainer.setPosition(this.lastLayoutCssW / 2 * dpr, tutLayout.y * dpr);
        this.tutorialContainer.setAlpha(this.tutorialVisible ? 1 : 0);
        this.tutorialContainer.setScale(targetScale * (completed ? 1.06 : 0.88));
        this.scene.tweens.add({
          targets: this.tutorialContainer,
          alpha: 1,
          scale: targetScale,
          duration: 240,
          ease: "Back.easeOut"
        });
      } else {
        this.tutorialContainer.setAlpha(1);
      }
      this.tutorialVisible = true;
    }
    hideTutorialPrompt(immediate = false) {
      if (!this.tutorialVisible && !this.tutorialContainer.visible) return;
      this.tutorialVisible = false;
      this.lastTutorialKey = "";
      this.scene.tweens.killTweensOf(this.tutorialContainer);
      if (immediate) {
        this.tutorialContainer.setVisible(false).setAlpha(0);
        return;
      }
      this.scene.tweens.add({
        targets: this.tutorialContainer,
        alpha: 0,
        duration: 280,
        ease: "Quad.easeOut",
        onComplete: () => {
          if (!this.tutorialVisible) {
            this.tutorialContainer.setVisible(false);
          }
        }
      });
    }
  };

  // src/scenes/SettingsOverlay.ts
  var SettingsOverlay = class {
    root;
    styleEl;
    modeButtons = /* @__PURE__ */ new Map();
    qualityButtons = /* @__PURE__ */ new Map();
    scaleInput;
    scaleValEl;
    zoomInput;
    zoomValEl;
    posSummaryEl;
    muteBtn;
    settings = { ...DEFAULT_SETTINGS };
    muted = false;
    visible = false;
    callbacks;
    constructor(initialSave, callbacks) {
      this.settings = { ...initialSave.settings ?? DEFAULT_SETTINGS };
      this.muted = initialSave.muted;
      this.callbacks = callbacks;
      this.styleEl = document.createElement("style");
      this.styleEl.textContent = `
      .chomp-set-backdrop {
        position: fixed;
        inset: 0;
        z-index: 930;
        display: none;
        align-items: center;
        justify-content: center;
        background: rgba(4, 22, 42, 0.76);
        padding: 12px;
        font-family: 'VarelaRound', sans-serif;
        pointer-events: auto;
      }
      .chomp-set-backdrop.open {
        display: flex;
      }
      .chomp-set-modal {
        width: min(560px, 100%);
        max-height: min(640px, 94dvh);
        background:
          repeating-linear-gradient(
            180deg,
            rgba(62, 30, 12, 0.14) 0px,
            rgba(62, 30, 12, 0.14) 3px,
            transparent 3px,
            transparent 26px
          ),
          linear-gradient(180deg, #9a6032 0%, #6f3f1d 100%);
        border: 5px solid #2e1608;
        border-radius: 22px;
        box-shadow: 0 12px 0 #200e04, inset 0 4px 0 rgba(255, 224, 178, 0.28);
        display: flex;
        flex-direction: column;
        overflow: hidden;
        color: #fff6e5;
      }
      .chomp-set-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        padding: 12px 16px;
        background: linear-gradient(180deg, #b5733c 0%, #864d24 100%);
        border-bottom: 4px solid #2e1608;
      }
      .chomp-set-title {
        font-family: 'LilitaOne', sans-serif;
        font-size: clamp(22px, 4vw, 30px);
        color: #FFE66B;
        text-shadow: 0 3px 0 #2e1608, -2px -2px 0 #2e1608, 2px -2px 0 #2e1608, -2px 2px 0 #2e1608, 2px 2px 0 #2e1608;
      }
      .chomp-set-close {
        font-family: 'LilitaOne', sans-serif;
        font-size: 18px;
        color: #fff;
        background: linear-gradient(180deg, #42e070 0%, #1da849 100%);
        border: 3.5px solid #2e1608;
        border-radius: 12px;
        padding: 7px 16px;
        cursor: pointer;
        box-shadow: 0 4px 0 #2e1608;
        text-shadow: 0 2px 0 #2e1608;
      }
      .chomp-set-body {
        padding: 14px 16px 18px;
        overflow-y: auto;
        display: flex;
        flex-direction: column;
        gap: 12px;
      }
      .chomp-set-card {
        background: rgba(50, 24, 9, 0.56);
        border: 3px solid #2e1608;
        border-radius: 14px;
        padding: 11px 13px;
        display: flex;
        flex-direction: column;
        gap: 8px;
      }
      .chomp-set-label-row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
      }
      .chomp-set-label {
        font-family: 'LilitaOne', sans-serif;
        font-size: 17px;
        color: #FFE66B;
        text-shadow: 0 2px 0 #2e1608;
      }
      .chomp-set-val {
        font-family: 'LilitaOne', sans-serif;
        font-size: 15px;
        color: #7CF2FF;
        text-shadow: 0 1.5px 0 #2e1608;
      }
      .chomp-set-hint {
        font-size: 13px;
        color: #f4dfc4;
        line-height: 1.35;
      }
      .chomp-set-seg {
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        gap: 8px;
      }
      .chomp-set-seg-btn {
        font-family: 'LilitaOne', sans-serif;
        font-size: 14px;
        padding: 8px 6px;
        border-radius: 10px;
        border: 3px solid #2e1608;
        background: #5a3116;
        color: #e6cbb0;
        cursor: pointer;
        box-shadow: 0 3px 0 #2e1608;
      }
      .chomp-set-seg-btn.active {
        background: linear-gradient(180deg, #3ba8e6 0%, #1b6394 100%);
        color: #ffffff;
        border-color: #ffe65c;
      }
      .chomp-set-actions {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
      }
      .chomp-set-btn {
        font-family: 'LilitaOne', sans-serif;
        font-size: 15px;
        color: #fff;
        border: 3px solid #2e1608;
        border-radius: 11px;
        padding: 9px 13px;
        cursor: pointer;
        box-shadow: 0 3.5px 0 #2e1608;
        text-shadow: 0 1.5px 0 #2e1608;
      }
      .chomp-set-btn.primary {
        flex: 1 1 200px;
        background: linear-gradient(180deg, #42e070 0%, #1da849 100%);
      }
      .chomp-set-btn.preset {
        flex: 1 1 100px;
        background: linear-gradient(180deg, #ffb830 0%, #c97b10 100%);
      }
      .chomp-set-btn.secondary {
        flex: 1 1 100px;
        background: linear-gradient(180deg, #3ba8e6 0%, #1b6394 100%);
      }
      .chomp-set-range {
        width: 100%;
        accent-color: #ffe65c;
        height: 24px;
        cursor: pointer;
      }
    `;
      document.head.appendChild(this.styleEl);
      this.root = document.createElement("div");
      this.root.className = "chomp-set-backdrop";
      const modal = document.createElement("div");
      modal.className = "chomp-set-modal";
      modal.addEventListener("pointerdown", (e) => e.stopPropagation());
      const header = document.createElement("div");
      header.className = "chomp-set-header";
      const title = document.createElement("div");
      title.className = "chomp-set-title";
      title.textContent = "CONTROLS & SETTINGS";
      const doneBtn = document.createElement("button");
      doneBtn.type = "button";
      doneBtn.className = "chomp-set-close";
      doneBtn.textContent = "DONE";
      doneBtn.addEventListener("click", () => this.close());
      header.append(title, doneBtn);
      const body = document.createElement("div");
      body.className = "chomp-set-body";
      const posCard = document.createElement("div");
      posCard.className = "chomp-set-card";
      const posHead = document.createElement("div");
      posHead.className = "chomp-set-label-row";
      const posLbl = document.createElement("div");
      posLbl.className = "chomp-set-label";
      posLbl.textContent = "JOYSTICK & DASH LOCATION";
      posHead.appendChild(posLbl);
      this.posSummaryEl = document.createElement("div");
      this.posSummaryEl.className = "chomp-set-hint";
      const posActions = document.createElement("div");
      posActions.className = "chomp-set-actions";
      const moveBtn = document.createElement("button");
      moveBtn.type = "button";
      moveBtn.className = "chomp-set-btn primary";
      moveBtn.textContent = "MOVE JOYSTICK & DASH";
      moveBtn.addEventListener("click", () => {
        this.close(false);
        this.callbacks.onEnterLayoutEditor();
      });
      const raisedBtn = document.createElement("button");
      raisedBtn.type = "button";
      raisedBtn.className = "chomp-set-btn preset";
      raisedBtn.textContent = "RAISED THUMB";
      raisedBtn.addEventListener("click", () => {
        this.applyPatch({
          joystickX: 0.16,
          joystickY: 0.72,
          dashX: 0.84,
          dashY: 0.72
        });
      });
      const leftyBtn = document.createElement("button");
      leftyBtn.type = "button";
      leftyBtn.className = "chomp-set-btn preset";
      leftyBtn.textContent = "SWAP SIDES";
      leftyBtn.addEventListener("click", () => {
        this.applyPatch({
          joystickX: 0.83,
          joystickY: 0.82,
          dashX: 0.17,
          dashY: 0.82
        });
      });
      const resetPosBtn = document.createElement("button");
      resetPosBtn.type = "button";
      resetPosBtn.className = "chomp-set-btn secondary";
      resetPosBtn.textContent = "DEFAULT";
      resetPosBtn.addEventListener("click", () => {
        this.applyPatch({
          joystickX: null,
          joystickY: null,
          dashX: null,
          dashY: null
        });
      });
      posActions.append(moveBtn, raisedBtn, leftyBtn, resetPosBtn);
      posCard.append(posHead, this.posSummaryEl, posActions);
      const touchCard = document.createElement("div");
      touchCard.className = "chomp-set-card";
      const touchLbl = document.createElement("div");
      touchLbl.className = "chomp-set-label";
      touchLbl.textContent = "ON-SCREEN TOUCH JOYSTICK";
      const seg = document.createElement("div");
      seg.className = "chomp-set-seg";
      const modes = [
        { id: "auto", label: "AUTO" },
        { id: "always", label: "ALWAYS ON" },
        { id: "off", label: "OFF" }
      ];
      for (const m of modes) {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "chomp-set-seg-btn";
        b.textContent = m.label;
        b.addEventListener("click", () => this.applyPatch({ touchMode: m.id }));
        this.modeButtons.set(m.id, b);
        seg.appendChild(b);
      }
      const scaleRow = document.createElement("div");
      scaleRow.className = "chomp-set-label-row";
      const scaleLbl = document.createElement("div");
      scaleLbl.className = "chomp-set-hint";
      scaleLbl.textContent = "Joystick & Dash Size";
      this.scaleValEl = document.createElement("span");
      this.scaleValEl.className = "chomp-set-val";
      scaleRow.append(scaleLbl, this.scaleValEl);
      this.scaleInput = document.createElement("input");
      this.scaleInput.type = "range";
      this.scaleInput.min = "75";
      this.scaleInput.max = "135";
      this.scaleInput.step = "5";
      this.scaleInput.className = "chomp-set-range";
      this.scaleInput.addEventListener("input", () => {
        const nextScale = Number(this.scaleInput.value) / 100;
        this.applyPatch({ controlsScale: nextScale });
      });
      touchCard.append(touchLbl, seg, scaleRow, this.scaleInput);
      const viewCard = document.createElement("div");
      viewCard.className = "chomp-set-card";
      const zoomRow = document.createElement("div");
      zoomRow.className = "chomp-set-label-row";
      const zoomLbl = document.createElement("div");
      zoomLbl.className = "chomp-set-label";
      zoomLbl.textContent = "GAMEPLAY CAMERA ZOOM";
      this.zoomValEl = document.createElement("span");
      this.zoomValEl.className = "chomp-set-val";
      zoomRow.append(zoomLbl, this.zoomValEl);
      const zoomHint = document.createElement("div");
      zoomHint.className = "chomp-set-hint";
      zoomHint.textContent = "Lower zoom shows more of the ocean around your fish.";
      this.zoomInput = document.createElement("input");
      this.zoomInput.type = "range";
      this.zoomInput.min = "75";
      this.zoomInput.max = "125";
      this.zoomInput.step = "5";
      this.zoomInput.className = "chomp-set-range";
      this.zoomInput.addEventListener("input", () => {
        const nextZoom = Number(this.zoomInput.value) / 100;
        this.applyPatch({ cameraZoomScale: nextZoom });
      });
      const qualityRow = document.createElement("div");
      qualityRow.className = "chomp-set-label-row";
      qualityRow.style.marginTop = "4px";
      const qualityLbl = document.createElement("div");
      qualityLbl.className = "chomp-set-label";
      qualityLbl.textContent = "GRAPHICS QUALITY";
      qualityRow.append(qualityLbl);
      const qualityHint = document.createElement("div");
      qualityHint.className = "chomp-set-hint";
      qualityHint.textContent = "Use FAST on older phones for smoother framerate & battery life.";
      const qualitySeg = document.createElement("div");
      qualitySeg.className = "chomp-set-seg";
      const qualities = [
        { id: "auto", label: "AUTO" },
        { id: "high", label: "HIGH" },
        { id: "fast", label: "FAST" }
      ];
      for (const q of qualities) {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "chomp-set-seg-btn";
        b.textContent = q.label;
        b.addEventListener("click", () => this.applyPatch({ qualityMode: q.id }));
        this.qualityButtons.set(q.id, b);
        qualitySeg.appendChild(b);
      }
      const audioRow = document.createElement("div");
      audioRow.className = "chomp-set-label-row";
      audioRow.style.marginTop = "4px";
      const audioLbl = document.createElement("div");
      audioLbl.className = "chomp-set-label";
      audioLbl.textContent = "MUSIC & SFX";
      this.muteBtn = document.createElement("button");
      this.muteBtn.type = "button";
      this.muteBtn.className = "chomp-set-btn secondary";
      this.muteBtn.style.flex = "0 0 auto";
      this.muteBtn.addEventListener("click", () => {
        this.muted = this.callbacks.onToggleMute();
        this.refreshUI();
      });
      audioRow.append(audioLbl, this.muteBtn);
      viewCard.append(zoomRow, zoomHint, this.zoomInput, qualityRow, qualityHint, qualitySeg, audioRow);
      body.append(posCard, touchCard, viewCard);
      modal.append(header, body);
      this.root.appendChild(modal);
      this.root.addEventListener("click", (e) => {
        if (e.target === this.root) this.close();
      });
      document.body.appendChild(this.root);
      this.refreshUI();
    }
    applyPatch(patch) {
      this.settings = { ...this.settings, ...patch };
      this.refreshUI();
      this.callbacks.onUpdateSettings({ ...this.settings });
    }
    updateSave(save) {
      this.settings = { ...save.settings ?? DEFAULT_SETTINGS };
      this.muted = save.muted;
      this.refreshUI();
    }
    refreshUI() {
      for (const [mode, btn] of this.modeButtons) {
        btn.classList.toggle("active", mode === this.settings.touchMode);
      }
      const activeQuality = this.settings.qualityMode ?? "auto";
      for (const [qMode, btn] of this.qualityButtons) {
        btn.classList.toggle("active", qMode === activeQuality);
      }
      const scalePct = Math.round((this.settings.controlsScale || 1) * 100);
      this.scaleInput.value = `${scalePct}`;
      this.scaleValEl.textContent = `${scalePct}%`;
      const zoomPct = Math.round((this.settings.cameraZoomScale || 1) * 100);
      this.zoomInput.value = `${zoomPct}`;
      this.zoomValEl.textContent = zoomPct === 100 ? "100% (AUTO)" : `${zoomPct}%`;
      const hasCustom = this.settings.joystickX !== null || this.settings.dashX !== null;
      this.posSummaryEl.textContent = hasCustom ? 'Custom position saved. Tap "MOVE JOYSTICK & DASH" to drag them anywhere on screen.' : 'Using default bottom corners. Tap "MOVE JOYSTICK & DASH" to drag them anywhere on screen.';
      this.muteBtn.textContent = this.muted ? "MUTED (OFF)" : "SOUND ON";
    }
    isOpen() {
      return this.visible;
    }
    open(save) {
      this.updateSave(save);
      this.visible = true;
      this.root.classList.add("open");
    }
    close(notify = true) {
      if (!this.visible) return;
      this.visible = false;
      this.root.classList.remove("open");
      if (notify) this.callbacks.onClose();
    }
    destroy() {
      this.root.remove();
      this.styleEl.remove();
    }
  };

  // src/scenes/ShopOverlay.ts
  var ShopOverlay = class {
    root;
    styleEl;
    pearlCountEl;
    gridEl;
    previewLabelEl;
    previewCanvas;
    previewCaptionEl;
    nameInputEl;
    tabButtons = /* @__PURE__ */ new Map();
    activeCategory = "skin";
    save;
    callbacks;
    visible = false;
    fishImg;
    hatsImg;
    constructor(initialSave, callbacks) {
      this.save = initialSave;
      this.callbacks = callbacks;
      this.fishImg = new Image();
      this.fishImg.src = "assets/sprites/player_fish.png";
      this.fishImg.onload = () => {
        if (this.gridEl) this.refreshUI();
        else this.renderPreview();
      };
      this.hatsImg = new Image();
      this.hatsImg.src = "assets/sprites/hats_4x1.png";
      this.hatsImg.onload = () => {
        if (this.gridEl) this.refreshUI();
        else this.renderPreview();
      };
      this.styleEl = document.createElement("style");
      this.styleEl.textContent = `
      .chomp-shop-backdrop {
        position: fixed;
        inset: 0;
        z-index: 900;
        display: none;
        align-items: center;
        justify-content: center;
        background: rgba(4, 24, 44, 0.72);
        padding: 14px;
        font-family: 'VarelaRound', sans-serif;
        pointer-events: auto;
      }
      .chomp-shop-backdrop.open {
        display: flex;
      }
      .chomp-shop-modal {
        width: min(820px, 100%);
        max-height: min(620px, 94dvh);
        background:
          repeating-linear-gradient(
            180deg,
            rgba(62, 30, 12, 0.14) 0px,
            rgba(62, 30, 12, 0.14) 3px,
            transparent 3px,
            transparent 26px
          ),
          linear-gradient(180deg, #9a6032 0%, #6f3f1d 100%);
        border: 5px solid #2e1608;
        border-radius: 22px;
        box-shadow: 0 12px 0 #200e04, inset 0 4px 0 rgba(255, 224, 178, 0.28);
        display: flex;
        flex-direction: column;
        overflow: hidden;
        color: #fff6e5;
      }
      .chomp-shop-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        padding: 12px 18px;
        background: linear-gradient(180deg, #b5733c 0%, #864d24 100%);
        border-bottom: 4px solid #2e1608;
        flex-wrap: wrap;
      }
      .chomp-shop-title {
        font-family: 'LilitaOne', sans-serif;
        font-size: clamp(24px, 4vw, 34px);
        color: #FFE66B;
        text-shadow: 0 3px 0 #2e1608, -2px -2px 0 #2e1608, 2px -2px 0 #2e1608, -2px 2px 0 #2e1608, 2px 2px 0 #2e1608;
        letter-spacing: 0.5px;
      }
      .chomp-shop-right {
        display: flex;
        align-items: center;
        gap: 10px;
      }
      .chomp-pearl-pill {
        display: inline-flex;
        align-items: center;
        gap: 7px;
        padding: 6px 14px;
        background: #47240f;
        border: 3px solid #2e1608;
        border-radius: 999px;
        font-family: 'LilitaOne', sans-serif;
        font-size: 22px;
        color: #FFE66B;
        box-shadow: inset 0 2px 0 rgba(255,224,178,0.16);
      }
      .chomp-pearl-pill img {
        width: 24px;
        height: 24px;
        object-fit: contain;
      }
      .chomp-close-btn {
        font-family: 'LilitaOne', sans-serif;
        font-size: 20px;
        color: #fff;
        background: linear-gradient(180deg, #e05246 0%, #a82c22 100%);
        border: 3.5px solid #2e1608;
        border-radius: 12px;
        padding: 7px 16px;
        cursor: pointer;
        box-shadow: 0 4px 0 #2e1608;
        text-shadow: 0 2px 0 #2e1608;
        transition: transform 0.1s ease;
      }
      .chomp-close-btn:hover { transform: scale(1.05); }
      .chomp-close-btn:active { transform: translateY(2px) scale(0.97); }
      .chomp-shop-body {
        display: grid;
        grid-template-columns: 205px 1fr;
        gap: 14px;
        padding: 14px 16px;
        overflow: hidden;
        flex: 1;
        min-height: 0;
      }
      @media (max-width: 660px) {
        .chomp-shop-body {
          grid-template-columns: 1fr;
          grid-template-rows: auto 1fr;
        }
      }
      .chomp-preview-box {
        background: radial-gradient(circle at 50% 42%, #1d7db5 0%, #0b3a63 85%);
        border: 4px solid #2e1608;
        border-radius: 18px;
        padding: 10px;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 8px;
        box-shadow: inset 0 4px 12px rgba(0,0,0,0.32);
      }
      .chomp-preview-label {
        font-family: 'LilitaOne', sans-serif;
        font-size: 16px;
        color: #FFE65C;
        text-shadow: 0 2px 0 #2e1608;
      }
      .chomp-preview-canvas {
        width: 170px;
        height: 132px;
        display: block;
      }
      .chomp-preview-caption {
        font-size: 12px;
        color: #D8F8FF;
        text-align: center;
        line-height: 1.35;
      }
      .chomp-shop-right-col {
        display: flex;
        flex-direction: column;
        gap: 10px;
        min-height: 0;
      }
      .chomp-tabs {
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
      }
      .chomp-tab {
        flex: 1 1 82px;
        font-family: 'LilitaOne', sans-serif;
        font-size: clamp(14px, 2.8vw, 17px);
        padding: 7px 8px;
        border-radius: 12px;
        border: 3.5px solid #2e1608;
        background: #5b3116;
        color: #f7dfc0;
        cursor: pointer;
        box-shadow: 0 3px 0 #2e1608;
        text-shadow: 0 2px 0 #2e1608;
        transition: transform 0.1s ease, background 0.12s ease;
        white-space: nowrap;
      }
      .chomp-tab.active {
        background: linear-gradient(180deg, #ffe45c 0%, #e5a324 100%);
        color: #2e1608;
        text-shadow: none;
      }
      .chomp-tab:hover { transform: translateY(-1px); }
      .chomp-grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
        grid-auto-rows: max-content;
        align-content: start;
        align-items: stretch;
        gap: 10px;
        overflow-y: auto;
        -webkit-overflow-scrolling: touch;
        padding: 2px 4px 8px 2px;
        flex: 1;
        min-height: 0;
      }
      .chomp-card {
        background: linear-gradient(180deg, #b06f3b 0%, #824a21 100%);
        border: 3.5px solid #2e1608;
        border-radius: 16px;
        padding: 10px;
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 6px;
        text-align: center;
        box-shadow: 0 4px 0 #2e1608, inset 0 2px 0 rgba(255, 224, 178, 0.22);
        min-width: 0;
        height: auto;
      }
      .chomp-card.equipped {
        border-color: #FFE047;
        box-shadow: 0 0 0 2px #2e1608, 0 4px 0 #2e1608;
      }
      .chomp-card-swatch {
        width: 56px;
        height: 56px;
        border-radius: 12px;
        border: 3px solid #2e1608;
        display: flex;
        align-items: center;
        justify-content: center;
        background: rgba(46, 22, 8, 0.45);
        overflow: hidden;
        flex-shrink: 0;
      }
      .chomp-card-name {
        font-family: 'LilitaOne', sans-serif;
        font-size: 15px;
        color: #FFF9EB;
        text-shadow: 0 2px 0 #2e1608;
        width: 100%;
        overflow-wrap: break-word;
      }
      .chomp-card-desc {
        font-size: 12px;
        color: #f7e6cc;
        line-height: 1.25;
        min-height: 30px;
        width: 100%;
        overflow-wrap: break-word;
      }
      .chomp-card-btn {
        width: 100%;
        font-family: 'LilitaOne', sans-serif;
        font-size: 15px;
        padding: 8px 10px;
        min-height: 38px;
        border-radius: 10px;
        border: 3px solid #2e1608;
        cursor: pointer;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 5px;
        box-shadow: 0 3px 0 #2e1608;
        color: #fff;
        text-shadow: 0 1.5px 0 #2e1608;
        margin-top: auto;
      }
      .chomp-card-btn.buy {
        background: linear-gradient(180deg, #52c968 0%, #2a8a3d 100%);
      }
      .chomp-card-btn.equip {
        background: linear-gradient(180deg, #3ba8c4 0%, #1c6b82 100%);
      }
      .chomp-card-btn.equipped {
        background: linear-gradient(180deg, #ffe047 0%, #e09c1a 100%);
        color: #2e1608;
        text-shadow: none;
        cursor: default;
      }
      .chomp-card-btn.locked {
        background: #593925;
        color: #ccb39c;
        cursor: not-allowed;
        opacity: 0.85;
      }
      .chomp-card-btn img {
        width: 18px;
        height: 18px;
        object-fit: contain;
      }

      /* Mobile Portrait */
      @media (max-width: 660px) {
        .chomp-shop-backdrop {
          padding: 8px;
        }
        .chomp-shop-modal {
          max-height: 95dvh;
          border-width: 4px;
          border-radius: 16px;
        }
        .chomp-shop-header {
          padding: 8px 12px;
          gap: 6px;
        }
        .chomp-shop-title {
          font-size: 20px;
        }
        .chomp-pearl-pill {
          font-size: 17px;
          padding: 4px 10px;
        }
        .chomp-close-btn {
          font-size: 16px;
          padding: 6px 12px;
        }
        .chomp-shop-body {
          padding: 10px;
          gap: 10px;
        }
        .chomp-preview-box {
          flex-direction: row;
          justify-content: flex-start;
          padding: 6px 10px;
          gap: 10px;
        }
        .chomp-preview-label {
          display: none;
        }
        .chomp-preview-canvas {
          width: 92px;
          height: 70px;
          flex-shrink: 0;
        }
        .chomp-preview-caption {
          text-align: left;
          font-size: 12px;
        }
        .chomp-grid {
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 8px;
        }
        .chomp-card {
          padding: 8px;
        }
      }

      /* Mobile Landscape (short viewport) */
      @media (max-height: 500px) {
        .chomp-shop-backdrop {
          padding: 6px;
        }
        .chomp-shop-modal {
          max-height: 96dvh;
          border-width: 4px;
          border-radius: 16px;
        }
        .chomp-shop-header {
          padding: 6px 12px;
        }
        .chomp-shop-title {
          font-size: 20px;
        }
        .chomp-pearl-pill {
          font-size: 16px;
          padding: 4px 10px;
        }
        .chomp-close-btn {
          font-size: 15px;
          padding: 4px 12px;
        }
        .chomp-shop-body {
          grid-template-columns: 156px 1fr;
          grid-template-rows: 1fr;
          padding: 8px 10px;
          gap: 10px;
        }
        .chomp-preview-box {
          flex-direction: column;
          padding: 6px;
          gap: 4px;
        }
        .chomp-preview-label {
          display: block;
          font-size: 13px;
        }
        .chomp-preview-canvas {
          width: 124px;
          height: 96px;
        }
        .chomp-preview-caption {
          text-align: center;
          font-size: 11px;
        }
        .chomp-tab {
          padding: 5px 6px;
          font-size: 13px;
        }
        .chomp-grid {
          grid-template-columns: repeat(auto-fill, minmax(134px, 1fr));
          gap: 8px;
        }
      }
    `;
      document.head.appendChild(this.styleEl);
      this.root = document.createElement("div");
      this.root.className = "chomp-shop-backdrop";
      this.root.setAttribute("role", "dialog");
      this.root.setAttribute("aria-label", "Reef Customization Shop");
      const modal = document.createElement("div");
      modal.className = "chomp-shop-modal";
      const header = document.createElement("div");
      header.className = "chomp-shop-header";
      const title = document.createElement("div");
      title.className = "chomp-shop-title";
      title.textContent = "REEF CUSTOMIZATION SHOP";
      const right = document.createElement("div");
      right.className = "chomp-shop-right";
      const pearlPill = document.createElement("div");
      pearlPill.className = "chomp-pearl-pill";
      const pearlIcon = document.createElement("img");
      pearlIcon.src = "assets/sprites/pearl_gem.png";
      pearlIcon.alt = "Pearls";
      this.pearlCountEl = document.createElement("span");
      this.pearlCountEl.textContent = `${initialSave.pearls}`;
      pearlPill.append(pearlIcon, this.pearlCountEl);
      const closeBtn = document.createElement("button");
      closeBtn.className = "chomp-close-btn";
      closeBtn.textContent = "DONE";
      closeBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        this.close();
        this.callbacks.onClose();
      });
      right.append(pearlPill, closeBtn);
      header.append(title, right);
      const body = document.createElement("div");
      body.className = "chomp-shop-body";
      const previewBox = document.createElement("div");
      previewBox.className = "chomp-preview-box";
      this.previewLabelEl = document.createElement("div");
      this.previewLabelEl.className = "chomp-preview-label";
      this.previewLabelEl.textContent = `CADET ${sanitizeFishName(this.save.fishName).toUpperCase()}`;
      this.previewCanvas = document.createElement("canvas");
      this.previewCanvas.width = 220;
      this.previewCanvas.height = 170;
      this.previewCanvas.className = "chomp-preview-canvas";
      this.previewCaptionEl = document.createElement("div");
      this.previewCaptionEl.className = "chomp-preview-caption";
      const renameRow = document.createElement("div");
      renameRow.style.cssText = "display:flex;gap:5px;width:100%;margin-top:6px;align-items:center;justify-content:center;";
      this.nameInputEl = document.createElement("input");
      this.nameInputEl.type = "text";
      this.nameInputEl.maxLength = 16;
      this.nameInputEl.placeholder = "Fish name...";
      this.nameInputEl.value = sanitizeFishName(this.save.fishName);
      this.nameInputEl.setAttribute("aria-label", "Fish name");
      this.nameInputEl.style.cssText = "flex:1;min-width:0;padding:5px 8px;border-radius:8px;border:2.5px solid #2e1608;background:#fff6e5;color:#2e1608;font-family:'VarelaRound',sans-serif;font-size:13px;font-weight:700;outline:none;";
      this.nameInputEl.addEventListener("keydown", (e) => {
        e.stopPropagation();
        if (e.key === "Enter") {
          commitRename();
        }
      });
      const renameBtn = document.createElement("button");
      renameBtn.type = "button";
      renameBtn.textContent = "SAVE";
      renameBtn.style.cssText = "font-family:'LilitaOne',sans-serif;font-size:12px;padding:5px 9px;border-radius:8px;border:2.5px solid #2e1608;background:linear-gradient(180deg,#52e078 0%,#249e48 100%);color:#fff;text-shadow:0 1.5px 0 #2e1608;cursor:pointer;box-shadow:0 2px 0 #2e1608;flex-shrink:0;";
      const commitRename = () => {
        const next = sanitizeFishName(this.nameInputEl.value);
        this.nameInputEl.value = next;
        this.save.fishName = next;
        this.previewLabelEl.textContent = `CADET ${next.toUpperCase()}`;
        this.callbacks.onRenameFish?.(next);
        renameBtn.textContent = "SAVED!";
        setTimeout(() => {
          renameBtn.textContent = "SAVE";
        }, 900);
      };
      renameBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        commitRename();
      });
      renameRow.append(this.nameInputEl, renameBtn);
      previewBox.append(this.previewLabelEl, this.previewCanvas, this.previewCaptionEl, renameRow);
      const rightCol = document.createElement("div");
      rightCol.className = "chomp-shop-right-col";
      const tabs = document.createElement("div");
      tabs.className = "chomp-tabs";
      const cats = [
        { id: "ability", label: "ABILITIES" },
        { id: "skin", label: "SKINS" },
        { id: "hat", label: "HATS" },
        { id: "trail", label: "TRAILS" }
      ];
      for (const c of cats) {
        const btn = document.createElement("button");
        btn.className = "chomp-tab" + (c.id === this.activeCategory ? " active" : "");
        btn.textContent = c.label;
        btn.addEventListener("click", (e) => {
          e.stopPropagation();
          this.activeCategory = c.id;
          this.refreshUI();
        });
        this.tabButtons.set(c.id, btn);
        tabs.appendChild(btn);
      }
      this.gridEl = document.createElement("div");
      this.gridEl.className = "chomp-grid";
      rightCol.append(tabs, this.gridEl);
      body.append(previewBox, rightCol);
      modal.append(header, body);
      this.root.appendChild(modal);
      this.root.addEventListener("pointerdown", (e) => e.stopPropagation());
      this.root.addEventListener("click", (e) => {
        e.stopPropagation();
        if (e.target === this.root) {
          this.close();
          this.callbacks.onClose();
        }
      });
      document.body.appendChild(this.root);
      this.refreshUI();
    }
    isOpen() {
      return this.visible;
    }
    open(save) {
      this.save = save;
      this.visible = true;
      this.root.classList.add("open");
      this.refreshUI();
    }
    close() {
      this.visible = false;
      this.root.classList.remove("open");
    }
    updateSave(save) {
      this.save = save;
      if (this.visible) {
        this.refreshUI();
      }
    }
    refreshUI() {
      this.pearlCountEl.textContent = `${this.save.pearls}`;
      const fishName = sanitizeFishName(this.save.fishName);
      this.previewLabelEl.textContent = `CADET ${fishName.toUpperCase()}`;
      if (document.activeElement !== this.nameInputEl) {
        this.nameInputEl.value = fishName;
      }
      this.tabButtons.forEach((btn, cat) => {
        btn.classList.toggle("active", cat === this.activeCategory);
      });
      const owned = new Set(this.save.ownedItems);
      const items = SHOP_ITEMS.filter((it) => it.category === this.activeCategory);
      this.gridEl.innerHTML = "";
      for (const item of items) {
        const isOwned = owned.has(item.id);
        const isEquipped = item.category === "ability" && isOwned || item.category === "skin" && this.save.equippedSkin === item.id || item.category === "hat" && this.save.equippedHat === item.id || item.category === "trail" && this.save.equippedTrail === item.id;
        const canAfford = this.save.pearls >= item.price;
        const card = document.createElement("div");
        card.className = "chomp-card" + (isEquipped ? " equipped" : "");
        const swatch = document.createElement("div");
        swatch.className = "chomp-card-swatch";
        if (item.category === "skin") {
          const skinCanvas = document.createElement("canvas");
          skinCanvas.width = 56;
          skinCanvas.height = 56;
          const sctx = skinCanvas.getContext("2d");
          if (sctx && this.fishImg.complete && this.fishImg.naturalWidth > 0) {
            paintIntegratedSkinFrame(
              sctx,
              this.fishImg,
              0,
              0,
              this.fishImg.naturalWidth,
              this.fishImg.naturalHeight,
              2,
              2,
              52,
              52,
              item.skinPattern ?? "cadet"
            );
          } else {
            const dot = document.createElement("div");
            dot.style.width = "36px";
            dot.style.height = "36px";
            dot.style.borderRadius = "50%";
            dot.style.background = item.previewColor;
            dot.style.border = "3px solid #0B2340";
            swatch.appendChild(dot);
          }
          if (this.fishImg.complete && this.fishImg.naturalWidth > 0) {
            swatch.appendChild(skinCanvas);
          }
        } else if (item.category === "hat" && item.cosmeticKey) {
          const hatCanvas = document.createElement("canvas");
          hatCanvas.width = 56;
          hatCanvas.height = 56;
          const hctx = hatCanvas.getContext("2d");
          if (hctx) {
            drawProceduralCosmetic(hctx, item.cosmeticKey, 28, 30, 48);
          }
          swatch.appendChild(hatCanvas);
        } else if (item.category === "hat" && typeof item.hatFrame === "number" && item.hatFrame >= 0) {
          const hatCanvas = document.createElement("canvas");
          hatCanvas.width = 56;
          hatCanvas.height = 56;
          const hctx = hatCanvas.getContext("2d");
          if (hctx && this.hatsImg.complete && this.hatsImg.naturalWidth > 0) {
            hctx.drawImage(this.hatsImg, item.hatFrame * 512, 0, 512, 512, 2, 2, 52, 52);
          }
          swatch.appendChild(hatCanvas);
        } else {
          const badge = document.createElement("div");
          badge.style.fontFamily = "'LilitaOne', sans-serif";
          badge.style.fontSize = "26px";
          badge.style.color = item.previewColor;
          badge.style.textShadow = "0 2px 0 #0B2340";
          badge.textContent = item.category === "ability" ? item.id === "ability_magnet" ? "\u{1F9F2}" : "\u26A1" : item.category === "hat" ? "\u2605" : item.trailKind === "hearts" ? "\u2665" : item.trailKind === "sparkles" ? "\u2726" : item.trailKind === "lightning" ? "\u26A1" : item.trailKind === "fire" ? "\u{1F525}" : "\u25CF";
          swatch.appendChild(badge);
        }
        const nameEl = document.createElement("div");
        nameEl.className = "chomp-card-name";
        nameEl.textContent = item.name;
        const descEl = document.createElement("div");
        descEl.className = "chomp-card-desc";
        descEl.textContent = item.description;
        const btn = document.createElement("button");
        if (isEquipped) {
          btn.className = "chomp-card-btn equipped";
          btn.textContent = item.category === "ability" ? "UNLOCKED" : "EQUIPPED";
          btn.disabled = true;
        } else if (isOwned) {
          btn.className = "chomp-card-btn equip";
          btn.textContent = "EQUIP";
        } else if (canAfford) {
          btn.className = "chomp-card-btn buy";
          const pImg = document.createElement("img");
          pImg.src = "assets/sprites/pearl_gem.png";
          pImg.alt = "";
          btn.append(document.createTextNode(`BUY ${item.price}`), pImg);
        } else {
          btn.className = "chomp-card-btn locked";
          const pImg = document.createElement("img");
          pImg.src = "assets/sprites/pearl_gem.png";
          pImg.alt = "";
          btn.append(document.createTextNode(`${item.price}`), pImg);
          btn.disabled = true;
        }
        btn.addEventListener("click", (e) => {
          e.stopPropagation();
          if (this.callbacks.onPurchaseOrEquip(item)) {
            this.refreshUI();
          }
        });
        card.append(swatch, nameEl, descEl, btn);
        this.gridEl.appendChild(card);
      }
      this.renderPreview();
    }
    renderPreview() {
      const ctx = this.previewCanvas.getContext("2d");
      if (!ctx) return;
      const w = this.previewCanvas.width;
      const h = this.previewCanvas.height;
      ctx.clearRect(0, 0, w, h);
      const skin = getShopItem(this.save.equippedSkin);
      const hat = getShopItem(this.save.equippedHat);
      const trail = getShopItem(this.save.equippedTrail);
      ctx.fillStyle = trail?.previewColor ?? "#9BF9FF";
      ctx.globalAlpha = 0.55;
      for (const [bx, by, br] of [
        [34, 112, 10],
        [52, 90, 6],
        [24, 76, 5]
      ]) {
        ctx.beginPath();
        ctx.arc(bx, by, br, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      const fishDrawX = 34;
      const fishDrawY = 18;
      const fishDrawSize = 152;
      const fishCenterX = fishDrawX + fishDrawSize * 0.5;
      const fishCenterY = fishDrawY + fishDrawSize * 0.5;
      const previewBodyH = 88;
      if (this.fishImg.complete && this.fishImg.naturalWidth > 0) {
        paintIntegratedSkinFrame(
          ctx,
          this.fishImg,
          0,
          0,
          this.fishImg.naturalWidth,
          this.fishImg.naturalHeight,
          fishDrawX,
          fishDrawY,
          fishDrawSize,
          fishDrawSize,
          skin?.skinPattern ?? "cadet"
        );
      }
      if (hat && hat.id !== "hat_none") {
        const anchor = getCosmeticAnchor(hat.id);
        const cx = fishCenterX + anchor.anchorX * previewBodyH;
        const cy = fishCenterY + anchor.anchorY * previewBodyH;
        const drawSize = previewBodyH * anchor.scaleMult;
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(anchor.angleOffsetDeg * Math.PI / 180);
        if (hat.cosmeticKey) {
          drawProceduralCosmetic(ctx, hat.cosmeticKey, 0, 0, drawSize);
        } else if (typeof hat.hatFrame === "number" && hat.hatFrame >= 0 && this.hatsImg.complete && this.hatsImg.naturalWidth > 0) {
          ctx.drawImage(
            this.hatsImg,
            hat.hatFrame * 512,
            0,
            512,
            512,
            -drawSize * 0.5,
            -drawSize * 0.5,
            drawSize,
            drawSize
          );
        }
        ctx.restore();
      }
      this.previewCaptionEl.textContent = `${skin?.name ?? "Cadet Teal"} \u2022 ${hat?.name ?? "Star Crest"} \u2022 ${trail?.name ?? "Classic Bubbles"}`;
    }
    destroy() {
      this.root.remove();
      this.styleEl.remove();
    }
  };

  // src/scenes/StoryCutsceneOverlay.ts
  var OUTLINE4 = "#101C3A";
  var SPEAKER_COLORS = {
    NARRATOR: "#FFE047",
    PIP: "#4EE1FF",
    MARLO: "#6BFF8A",
    "OLD PINCH": "#FF9E57",
    NOVA: "#9BF9FF",
    DOT: "#FFE66B",
    "TUNA CAPTAIN": "#73C2FF",
    "LORD RAZORFIN": "#FF5C8A",
    "CRYSTAL LEVIATHAN": "#7CF8FF",
    "EMPEROR KRAKEN": "#FFD84D",
    ORACLE: "#E5B8FF"
  };
  var BIOME_BG_PATHS = {
    1: "assets/backgrounds/cutscene_lagoon.png",
    2: "assets/backgrounds/cutscene_seagrass.png",
    3: "assets/backgrounds/cutscene_coral_reef.png",
    4: "assets/backgrounds/bg_kelp.png",
    5: "assets/backgrounds/cutscene_shipwreck.png",
    6: "assets/backgrounds/cutscene_open_ocean.png",
    7: "assets/backgrounds/cutscene_frozen.png",
    8: "assets/backgrounds/cutscene_toxic.png",
    9: "assets/backgrounds/bg_abyss.png",
    10: "assets/backgrounds/cutscene_lair.png",
    11: "assets/backgrounds/bg_ruins.png",
    12: "assets/backgrounds/bg_clockwork.png"
  };
  var SPRITE_PATHS = {
    pip: "assets/sprites/player_fish.png",
    youngGull: "assets/swim/young-swooper.webp",
    adultGull: "assets/swim/adult-swooper.webp",
    marlo: "assets/sprites/seahorse.png",
    clownfish: "assets/sprites/clownfish.png",
    minnow: "assets/sprites/minnow.png",
    powder_tang: "assets/sprites/powder_tang.png",
    butterflyfish: "assets/sprites/butterflyfish.png",
    angelfish: "assets/sprites/angelfish.png",
    pufferfish: "assets/sprites/pufferfish.png",
    barracuda: "assets/sprites/barracuda.png",
    shark: "assets/sprites/shark.png",
    octopus: "assets/sprites/octopus.png",
    boss_tyrant: "assets/sprites/boss_tyrant.png",
    boss_sub: "assets/sprites/boss_sub.png",
    pearl: "assets/sprites/pearl.png",
    shipwreck_prop: "assets/sprites/shipwreck_prop.png"
  };
  function makeRigEntry(id, bodyShape, tailStyle, finStyle, pattern, palette, predator = false, targetHeightPx = 68, bioluminescent = false) {
    return {
      dexNumber: 101,
      id,
      isBaseRaster: false,
      label: id,
      bio: "",
      biomeIds: [1],
      tier: predator ? 2 : 1,
      predator,
      statusEffect: "none",
      score: 20,
      growth: 10,
      targetHeightPx,
      speedMin: 100,
      speedMax: 150,
      chaseSpeed: 0,
      detectRadius: 0,
      loseInterestRadius: 0,
      bodyShape,
      tailStyle,
      finStyle,
      pattern,
      palette,
      bioluminescent
    };
  }
  var RIG_CAST = {
    dot: makeRigEntry("dot", "reef_oval", "fan", "wave", "spots", {
      name: "Dot Gold",
      bodyHex: 16767053,
      bodyCss: "#FFD84D",
      accentHex: 16742981,
      accentCss: "#FF7A45",
      bellyHex: 16775372,
      bellyCss: "#FFF8CC",
      finHex: 16754219,
      finCss: "#FFA62B",
      glowHex: 16771189,
      glowCss: "#FFE875"
    }),
    school_coral: makeRigEntry("school_coral", "reef_oval", "fan", "wave", "stripes", {
      name: "Coral Sunset",
      bodyHex: 16743001,
      bodyCss: "#FF7A59",
      accentHex: 16773258,
      accentCss: "#FFF08A",
      bellyHex: 16766916,
      bellyCss: "#FFD7C4",
      finHex: 15091046,
      finCss: "#E64566",
      glowHex: 16757642,
      glowCss: "#FFB38A"
    }),
    school_pink: makeRigEntry("school_pink", "butterfly_kite", "forked", "sail", "chevron", {
      name: "Anemone Magenta",
      bodyHex: 16741560,
      bodyCss: "#FF74B8",
      accentHex: 16773240,
      accentCss: "#FFF078",
      bellyHex: 16767468,
      bellyCss: "#FFD9EC",
      finHex: 14236554,
      finCss: "#D93B8A",
      glowHex: 16749802,
      glowCss: "#FF94EA"
    }),
    school_aqua: makeRigEntry("school_aqua", "tang_disc", "forked", "wave", "sunburst", {
      name: "Atoll Aqua",
      bodyHex: 4577535,
      bodyCss: "#45D8FF",
      accentHex: 16770125,
      accentCss: "#FFE44D",
      bellyHex: 13957375,
      bellyCss: "#D4F8FF",
      finHex: 1740761,
      finCss: "#1A8FD9",
      glowHex: 9237759,
      glowCss: "#8CF4FF"
    }),
    snapper: makeRigEntry(
      "snapper",
      "trigger_wedge",
      "forked",
      "spiky",
      "stripes",
      {
        name: "Crimson Snapper",
        bodyHex: 15219548,
        bodyCss: "#E83B5C",
        accentHex: 16765276,
        accentCss: "#FFD15C",
        bellyHex: 16761550,
        bellyCss: "#FFC2CE",
        finHex: 10886464,
        finCss: "#A61D40",
        glowHex: 16743062,
        glowCss: "#FF7A96"
      },
      true,
      82
    ),
    tuna: makeRigEntry(
      "tuna",
      "shark_torpedo",
      "crescent",
      "stubby",
      "gradient",
      {
        name: "Ocean Tuna",
        bodyHex: 3051263,
        bodyCss: "#2E8EFF",
        accentHex: 8255999,
        accentCss: "#7DF9FF",
        bellyHex: 14480639,
        bellyCss: "#DCF4FF",
        finHex: 1528504,
        finCss: "#1752B8",
        glowHex: 7596287,
        glowCss: "#73E8FF"
      },
      false,
      86
    ),
    angler: makeRigEntry(
      "angler",
      "lantern_deep",
      "ribbon",
      "spiky",
      "biolum",
      {
        name: "Abyssal Angler",
        bodyHex: 6043304,
        bodyCss: "#5C36A8",
        accentHex: 7077866,
        accentCss: "#6BFFEA",
        bellyHex: 10257113,
        bellyCss: "#9C82D9",
        finHex: 3480432,
        finCss: "#351B70",
        glowHex: 7077866,
        glowCss: "#6BFFEA"
      },
      true,
      98,
      true
    ),
    sludge_beast: makeRigEntry(
      "sludge_beast",
      "trigger_wedge",
      "spade",
      "spiky",
      "spots",
      {
        name: "Sludge Mutant",
        bodyHex: 8444198,
        bodyCss: "#80D926",
        accentHex: 15400811,
        accentCss: "#EAFF6B",
        bellyHex: 14286750,
        bellyCss: "#D9FF9E",
        finHex: 4554772,
        finCss: "#458014",
        glowHex: 10944333,
        glowCss: "#A6FF4D"
      },
      true,
      108,
      true
    )
  };
  var StoryCutsceneOverlay = class {
    root;
    styleEl;
    headerEl;
    subbarEl;
    badgeEl;
    titleEl;
    dotsEl;
    canvas;
    ctx;
    speakerEl;
    subtitleEl;
    nextBtn;
    skipBtn;
    callbacks;
    visible = false;
    currentLevel = null;
    beats = [];
    beatIndex = 0;
    panels = /* @__PURE__ */ new Map();
    finale = false;
    endingPanels = ["84-2", "return-tide", "homecoming"];
    openingPanels = [
      ["first-light", "first-bite"],
      ["meet-at-the-arch", "through-the-arch"]
    ];
    keyHandler;
    resizeHandler;
    swimImages = /* @__PURE__ */ new Map();
    bgImages = /* @__PURE__ */ new Map();
    spriteImages = /* @__PURE__ */ new Map();
    constructor(callbacks) {
      this.callbacks = callbacks;
      this.styleEl = document.createElement("style");
      this.styleEl.textContent = `
      .chomp-cutscene-backdrop {
        position: fixed;
        inset: 0;
        width: 100vw;
        height: 100dvh;
        z-index: 940;
        display: none;
        background: #062845;
        font-family: 'VarelaRound', sans-serif;
        pointer-events: auto;
        overflow: hidden;
      }
      .chomp-cutscene-backdrop.open {
        display: block;
      }
      .chomp-cutscene-stage {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        cursor: pointer;
        overflow: hidden;
      }
      .chomp-cutscene-canvas {
        display: block;
        width: 100%;
        height: 100%;
      }
      @media (prefers-reduced-motion: no-preference) {
        .chomp-finale .chomp-cutscene-stage::after {
          content: '';
          position: absolute;
          inset: 0;
          pointer-events: none;
          background-image: radial-gradient(circle, #fff6b5 1px, #ffdf7b60 2px, transparent 5px),
            radial-gradient(circle, white 1px, transparent 2px);
          background-size: 191px 251px, 113px 173px;
          animation: chomp-tide 12s linear infinite;
        }
        @keyframes chomp-tide {
          to { background-position: 0 -251px, 0 -346px; }
        }
      }
      .chomp-cutscene-header {
        position: absolute;
        top: 0;
        left: 0;
        right: 0;
        z-index: 10;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        padding: max(10px, env(safe-area-inset-top)) 18px 10px;
        background:
          repeating-linear-gradient(
            180deg,
            rgba(62, 30, 12, 0.14) 0px,
            rgba(62, 30, 12, 0.14) 3px,
            transparent 3px,
            transparent 24px
          ),
          linear-gradient(180deg, #b5733c 0%, #864d24 100%);
        border-bottom: 4px solid #2e1608;
        box-shadow: 0 5px 0 rgba(20, 9, 3, 0.45), inset 0 3px 0 rgba(255, 224, 178, 0.28);
        flex-wrap: wrap;
        color: #fff6e5;
      }
      .chomp-cutscene-head-left {
        display: flex;
        align-items: center;
        gap: 10px;
        flex-wrap: wrap;
        min-width: 0;
      }
      .chomp-cutscene-badge {
        padding: 4px 12px;
        border-radius: 999px;
        background: #3d1e0c;
        border: 2.5px solid #2e1608;
        font-family: 'LilitaOne', sans-serif;
        font-size: clamp(11px, 1.8vw, 14px);
        letter-spacing: 0.4px;
        color: #4EE1FF;
        white-space: nowrap;
        box-shadow: inset 0 2px 0 rgba(255, 255, 255, 0.08);
      }
      .chomp-cutscene-title {
        font-family: 'LilitaOne', sans-serif;
        font-size: clamp(18px, 2.8vw, 28px);
        color: #FFE66B;
        text-shadow: 0 3px 0 #2e1608, -1.5px -1.5px 0 #2e1608, 1.5px -1.5px 0 #2e1608, -1.5px 1.5px 0 #2e1608, 1.5px 1.5px 0 #2e1608;
      }
      .chomp-cutscene-head-right {
        display: flex;
        align-items: center;
        gap: 12px;
      }
      .chomp-cutscene-dots {
        display: flex;
        align-items: center;
        gap: 7px;
      }
      .chomp-cutscene-dot {
        width: 11px;
        height: 11px;
        border-radius: 50%;
        background: #47240f;
        border: 2px solid #2e1608;
        transition: transform 0.2s, background 0.2s;
      }
      .chomp-cutscene-dot.active {
        background: #FFE047;
        transform: scale(1.24);
        box-shadow: 0 0 8px rgba(255, 224, 71, 0.7);
      }
      .chomp-cutscene-skip {
        font-family: 'LilitaOne', sans-serif;
        font-size: clamp(13px, 2vw, 16px);
        color: #fff6e5;
        background: linear-gradient(180deg, #e0823c 0%, #a34d17 100%);
        border: 3px solid #2e1608;
        border-radius: 12px;
        padding: 6px 14px;
        cursor: pointer;
        box-shadow: 0 3px 0 #2e1608;
        text-shadow: 0 2px 0 #2e1608;
        transition: transform 0.12s ease;
      }
      .chomp-cutscene-skip:hover { transform: scale(1.05); }
      .chomp-cutscene-skip:active { transform: translateY(2px); }

      .chomp-cutscene-subwrap {
        position: absolute;
        left: 0;
        right: 0;
        bottom: 0;
        z-index: 10;
        display: flex;
        flex-direction: column;
        pointer-events: none;
      }
      .chomp-cutscene-tap-hint {
        align-self: flex-end;
        margin: 0 16px 8px 0;
        font-family: 'LilitaOne', sans-serif;
        font-size: 12px;
        letter-spacing: 0.4px;
        color: rgba(255, 248, 236, 0.92);
        background: rgba(11, 35, 64, 0.72);
        padding: 4px 11px;
        border-radius: 999px;
        border: 2px solid rgba(255, 255, 255, 0.28);
        pointer-events: none;
        box-shadow: 0 3px 8px rgba(0, 0, 0, 0.35);
      }
      .chomp-cutscene-subbar {
        pointer-events: auto;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 16px;
        padding: 14px 20px max(14px, env(safe-area-inset-bottom));
        background:
          repeating-linear-gradient(
            180deg,
            rgba(62, 30, 12, 0.14) 0px,
            rgba(62, 30, 12, 0.14) 3px,
            transparent 3px,
            transparent 24px
          ),
          linear-gradient(180deg, #9a6032 0%, #643515 100%);
        border-top: 4px solid #2e1608;
        box-shadow: 0 -6px 18px rgba(6, 18, 34, 0.45), inset 0 3px 0 rgba(255, 224, 178, 0.25);
        min-height: 98px;
        cursor: pointer;
        color: #fff6e5;
      }
      .chomp-cutscene-subcontent {
        flex: 1;
        min-width: 0;
        max-width: 960px;
        display: flex;
        flex-direction: column;
        gap: 6px;
      }
      .chomp-cutscene-speaker {
        align-self: flex-start;
        font-family: 'LilitaOne', sans-serif;
        font-size: clamp(13px, 1.9vw, 15px);
        letter-spacing: 0.6px;
        padding: 3px 12px;
        border-radius: 9px;
        background: #361909;
        border: 2.5px solid #2e1608;
        color: #FFE047;
        text-shadow: 0 1.5px 0 #1f0d04;
      }
      .chomp-cutscene-text {
        font-size: clamp(15px, 2.2vw, 19px);
        line-height: 1.38;
        color: #FFF8EC;
        text-shadow: 0 2px 3px rgba(20, 9, 3, 0.85);
        min-height: 2.4em;
      }
      .chomp-cutscene-next {
        flex-shrink: 0;
        font-family: 'LilitaOne', sans-serif;
        font-size: clamp(17px, 2.4vw, 22px);
        color: #fff;
        background: linear-gradient(180deg, #47e874 0%, #1d9e44 100%);
        border: 3.5px solid #2e1608;
        border-radius: 15px;
        padding: 12px 24px;
        cursor: pointer;
        box-shadow: 0 4px 0 #2e1608, inset 0 3px 0 rgba(255, 255, 255, 0.28);
        text-shadow: 0 2px 0 #1f0d04;
        white-space: nowrap;
        transition: transform 0.12s ease;
      }
      .chomp-cutscene-next:hover { transform: scale(1.05); }
      .chomp-cutscene-next:active { transform: translateY(2px); }

      @media (max-width: 600px) {
        .chomp-cutscene-header {
          padding: max(8px, env(safe-area-inset-top)) 12px 8px;
          gap: 6px;
        }
        .chomp-cutscene-tap-hint {
          display: none;
        }
        .chomp-cutscene-subbar {
          flex-direction: column;
          align-items: stretch;
          gap: 10px;
          padding: 11px 14px max(12px, env(safe-area-inset-bottom));
          min-height: 0;
        }
        .chomp-cutscene-text {
          min-height: 2.2em;
        }
        .chomp-cutscene-next {
          width: 100%;
          text-align: center;
          padding: 10px 14px;
        }
      }

      /* Mobile Landscape (short viewport) */
      @media (max-height: 500px) {
        .chomp-cutscene-header {
          padding: max(5px, env(safe-area-inset-top)) 12px 5px;
          gap: 6px;
        }
        .chomp-cutscene-badge {
          padding: 2px 9px;
          font-size: 11px;
        }
        .chomp-cutscene-title {
          font-size: 17px;
        }
        .chomp-cutscene-skip {
          font-size: 12.5px;
          padding: 4px 10px;
        }
        .chomp-cutscene-tap-hint {
          display: none;
        }
        .chomp-cutscene-subbar {
          flex-direction: row;
          align-items: center;
          gap: 12px;
          padding: 8px 14px max(8px, env(safe-area-inset-bottom));
          min-height: 62px;
        }
        .chomp-cutscene-subcontent {
          gap: 3px;
        }
        .chomp-cutscene-speaker {
          font-size: 12px;
          padding: 2px 9px;
        }
        .chomp-cutscene-text {
          font-size: 14px;
          line-height: 1.28;
          min-height: 1.6em;
        }
        .chomp-cutscene-next {
          width: auto;
          font-size: 15px;
          padding: 8px 16px;
        }
      }
      .chomp-cutscene-title, .chomp-cutscene-text, .chomp-cutscene-badge,
      .chomp-cutscene-speaker { text-shadow: none; overflow-wrap: anywhere; }
      .chomp-cutscene-text { font: 500 clamp(15px,2.3vw,21px)/1.4 VarelaRound,sans-serif; }
      .chomp-cutscene-backdrop { width: 100%; }
      @media (max-width: 600px) {
        .chomp-cutscene-header { display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: 6px; }
        .chomp-cutscene-head-left { flex-direction: column; align-items: flex-start; gap: 3px; }
        .chomp-cutscene-head-right { flex-direction: column-reverse; gap: 4px; }
        .chomp-cutscene-badge { max-width: 100%; white-space: normal; }
        .chomp-cutscene-text { min-height: 0; }
      }
      .chomp-cutscene-tap-hint { display:none; }
    `;
      document.head.appendChild(this.styleEl);
      this.root = document.createElement("div");
      this.root.className = "chomp-cutscene-backdrop";
      this.root.innerHTML = `
      <div class="chomp-cutscene-stage">
        <canvas class="chomp-cutscene-canvas"></canvas>
      </div>
      <div class="chomp-cutscene-header">
        <div class="chomp-cutscene-head-left">
          <span class="chomp-cutscene-badge">MAP 1 \u2022 SUNLIT LAGOON</span>
          <div class="chomp-cutscene-title">LEVEL 1: FIRST BITE</div>
        </div>
        <div class="chomp-cutscene-head-right">
          <div class="chomp-cutscene-dots"></div>
          <button type="button" class="chomp-cutscene-skip">SKIP \u23ED</button>
        </div>
      </div>
      <div class="chomp-cutscene-subwrap">
        <div class="chomp-cutscene-tap-hint">TAP OR SPACE TO ADVANCE</div>
        <div class="chomp-cutscene-subbar">
          <div class="chomp-cutscene-subcontent">
            <span class="chomp-cutscene-speaker">NARRATOR</span>
            <div class="chomp-cutscene-text"></div>
          </div>
          <button type="button" class="chomp-cutscene-next">NEXT \u25B6</button>
        </div>
      </div>
    `;
      document.body.appendChild(this.root);
      this.headerEl = this.root.querySelector(".chomp-cutscene-header");
      this.subbarEl = this.root.querySelector(".chomp-cutscene-subbar");
      this.badgeEl = this.root.querySelector(".chomp-cutscene-badge");
      this.titleEl = this.root.querySelector(".chomp-cutscene-title");
      this.dotsEl = this.root.querySelector(".chomp-cutscene-dots");
      this.canvas = this.root.querySelector(".chomp-cutscene-canvas");
      this.ctx = this.canvas.getContext("2d");
      this.speakerEl = this.root.querySelector(".chomp-cutscene-speaker");
      this.subtitleEl = this.root.querySelector(".chomp-cutscene-text");
      this.nextBtn = this.root.querySelector(".chomp-cutscene-next");
      this.skipBtn = this.root.querySelector(".chomp-cutscene-skip");
      const stage = this.root.querySelector(".chomp-cutscene-stage");
      this.skipBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        this.finish();
      });
      this.nextBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        this.advanceOrFinish();
      });
      stage.addEventListener("click", () => this.advanceOrFinish());
      this.subbarEl.addEventListener("click", () => this.advanceOrFinish());
      this.keyHandler = (e) => {
        if (!this.visible) return;
        if (e.code === "Escape") {
          e.preventDefault();
          this.finish();
        } else if (e.code === "Space" || e.code === "Enter") {
          e.preventDefault();
          this.advanceOrFinish();
        }
      };
      window.addEventListener("keydown", this.keyHandler);
      this.resizeHandler = () => {
        if (this.visible) {
          this.resizeCanvas();
          this.drawPage();
        }
      };
      window.addEventListener("resize", this.resizeHandler);
    }
    preloadAssets(mapId) {
      const id = BIOME_BG_PATHS[mapId] ? mapId : 1;
      if (!this.bgImages.has(id)) {
        const img = new Image();
        img.decoding = "async";
        img.onload = () => this.drawPage();
        img.src = BIOME_BG_PATHS[id];
        this.bgImages.set(id, img);
      }
      if (this.spriteImages.size) return;
      for (const [key, src] of Object.entries(SPRITE_PATHS)) {
        const img = new Image();
        img.onload = () => this.drawPage();
        img.src = src;
        this.spriteImages.set(key, img);
        const swimKey = key === "marlo" ? "seahorse" : key;
        if (swimKey in swimClips_default) {
          const swim = new Image();
          swim.onload = () => this.drawPage();
          swim.src = "assets/swim/" + swimKey + ".webp";
          this.swimImages.set(key, swim);
        }
      }
    }
    resizeCanvas() {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const cssW = Math.max(320, window.innerWidth);
      const cssH = Math.max(240, window.innerHeight);
      const targetW = Math.round(cssW * dpr);
      const targetH = Math.round(cssH * dpr);
      if (this.canvas.width !== targetW || this.canvas.height !== targetH) {
        this.canvas.width = targetW;
        this.canvas.height = targetH;
      }
    }
    isOpen() {
      return this.visible;
    }
    openFinale(level, fishName, first) {
      this.open({ ...level, cutsceneBeats: [
        { speaker: "DOT", text: "The tide turned! Look, Pip. Every light on those steps is a way home.", mood: "triumph" },
        { speaker: "NOVA", text: "See that flash of pink, Pip? The arch is blooming again. Race you there!", mood: "calm" },
        { speaker: "PIP", text: first ? "Gather round! Our story starts right here, under this arch. \u2022 +250 pearls and +10 growth pearls!" : "You want the Kraken story again? All right. But this time Old Pinch gets to do the voices!", mood: "triumph" }
      ] }, fishName, true);
    }
    open(level, fishName = DEFAULT_FISH_NAME, ending = false) {
      this.finale = ending;
      this.root.classList.toggle("chomp-finale", ending);
      this.panels.clear();
      this.currentLevel = level;
      const rawBeats = level.cutsceneBeats && level.cutsceneBeats.length > 0 ? level.cutsceneBeats : [{ speaker: "NARRATOR", text: level.story, mood: "calm" }];
      this.beats = rawBeats.map((b) => ({
        ...b,
        speaker: applyFishName(b.speaker, fishName),
        text: applyFishName(b.text, fishName)
      }));
      this.beatIndex = 0;
      this.visible = true;
      const mapCfg = level.isBonus ? null : getStoryMapConfig(level.mapId);
      this.badgeEl.textContent = level.isBonus ? "BONUS ATOLL" : `MAP ${level.mapId} \u2022 ${(mapCfg?.title ?? level.biome).toUpperCase()}`;
      this.badgeEl.style.color = level.badgeColor;
      const stageLabel = level.isBonus ? level.name.toUpperCase() : `LEVEL ${level.id}: ${level.name.toUpperCase()}`;
      this.titleEl.textContent = ending ? "THE WAY HOME" : stageLabel;
      if (ending) this.badgeEl.textContent = "REEF CHAMPION";
      this.refreshBeatUI();
      this.root.classList.add("open");
      this.resizeCanvas();
      this.drawPage();
    }
    close() {
      this.visible = false;
      this.root.classList.remove("open");
    }
    destroy() {
      window.removeEventListener("keydown", this.keyHandler);
      window.removeEventListener("resize", this.resizeHandler);
      this.root.remove();
      this.styleEl.remove();
    }
    advanceOrFinish() {
      if (!this.visible) return;
      this.callbacks.onClickSfx?.();
      if (this.beatIndex < this.beats.length - 1) {
        this.beatIndex++;
        this.refreshBeatUI();
        this.drawPage();
      } else {
        this.finish();
      }
    }
    finish() {
      if (!this.visible) return;
      this.callbacks.onClickSfx?.();
      this.close();
      if (!this.finale) this.callbacks.onComplete();
    }
    refreshBeatUI() {
      const beat = this.beats[this.beatIndex] ?? this.beats[0];
      if (!beat) return;
      const speaker = beat.speaker.toUpperCase();
      this.speakerEl.textContent = speaker;
      this.speakerEl.style.color = SPEAKER_COLORS[speaker] ?? (speaker.includes("BOSS") || speaker.includes("GULL") || speaker.includes("BRUISER") || speaker.includes("QUEEN") || speaker.includes("SLICK") || speaker.includes("MORA") || speaker.includes("HAMMERHEAD") || speaker.includes("ORCA") || speaker.includes("SLUDGE") || speaker.includes("WARDEN") ? "#FF6B7D" : "#FFE047");
      this.subtitleEl.textContent = beat.text;
      this.subtitleEl.setAttribute("aria-live", "polite");
      const isLast = this.beatIndex >= this.beats.length - 1;
      this.nextBtn.textContent = isLast ? "DIVE IN! \u25B6" : "NEXT \u25B6";
      if (this.finale) {
        this.nextBtn.textContent = isLast ? "REWARDS" : "NEXT \u203A";
        if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
          this.canvas.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 650, easing: "ease-out" });
        }
      }
      this.dotsEl.innerHTML = "";
      for (let i = 0; i < this.beats.length; i++) {
        const dot = document.createElement("span");
        dot.className = `chomp-cutscene-dot${i === this.beatIndex ? " active" : ""}`;
        this.dotsEl.appendChild(dot);
      }
    }
    drawPage() {
      if (!this.visible || !this.currentLevel) return;
      this.resizeCanvas();
      const { width, height } = this.canvas;
      const pixelRatio = height / Math.max(1, this.canvas.clientHeight);
      const top = Math.round(this.headerEl.getBoundingClientRect().height * pixelRatio);
      const room = Math.max(1, height - top - Math.round(this.subbarEl.getBoundingClientRect().height * pixelRatio));
      const level = this.currentLevel;
      const portrait = width < room;
      const loadPanel = (index) => {
        const name = this.finale ? this.endingPanels[index] : this.openingPanels[level.id - 1]?.[index] ?? `${level.id}-${index + 1}`;
        const path = "assets/story/" + (portrait ? "portrait/" : "") + name + ".webp";
        let image2 = this.panels.get(path);
        if (!image2) {
          image2 = new Image();
          image2.decoding = "async";
          image2.onload = image2.onerror = () => {
            if (this.visible && this.currentLevel === level && this.beatIndex === index) this.drawPage();
          };
          this.panels.set(path, image2);
          image2.src = path;
        }
        return image2;
      };
      const image = loadPanel(this.beatIndex);
      if (this.beatIndex + 1 < this.beats.length) loadPanel(this.beatIndex + 1);
      if (!image.naturalWidth) {
        if (image.complete) {
          this.preloadAssets(level.mapId);
          this.renderFrame(0.6 + this.beatIndex * 1.9);
        } else {
          this.ctx.fillStyle = "#103b4b";
          this.ctx.fillRect(0, 0, width, height);
        }
        return;
      }
      const cover = Math.max(width / image.naturalWidth, room / image.naturalHeight);
      const scale = Math.min(width / image.naturalWidth, room / image.naturalHeight);
      const ctx = this.ctx;
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, top, width, room);
      ctx.clip();
      const bw = image.naturalWidth * cover, bh = image.naturalHeight * cover;
      ctx.drawImage(image, (width - bw) / 2, top + (room - bh) / 2, bw, bh);
      ctx.fillStyle = "rgba(2, 23, 44, 0.84)";
      ctx.fillRect(0, top, width, room);
      ctx.restore();
      const w = image.naturalWidth * scale, h = image.naturalHeight * scale;
      this.ctx.drawImage(image, (width - w) / 2, top + (room - h) / 2, w, h);
    }
    renderFrame(t) {
      const ctx = this.ctx;
      const level = this.currentLevel;
      if (!level) return;
      this.resizeCanvas();
      const cw = this.canvas.width;
      const ch = this.canvas.height;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const beat = this.beats[this.beatIndex] ?? this.beats[0];
      const mapId = level.mapId || 1;
      const scene = level.cutsceneScene || "hatch_plankton";
      const topSafe = (this.headerEl.offsetHeight || 58) * dpr;
      const bottomSafe = (this.subbarEl.offsetHeight || 104) * dpr;
      const openH = Math.max(160, ch - topSafe - bottomSafe);
      const openCenterY = topSafe + openH * 0.5;
      const targetZoom = beat?.cameraZoom ?? 1;
      const zoomEase = targetZoom;
      const breatheZoom = zoomEase + Math.sin(t * 0.65) * 0.012;
      const panNorm = Math.sin(t * 0.45) * 0.014 + (beat?.cameraPanX ?? 0) / 640 * 0.04;
      ctx.save();
      ctx.clearRect(0, 0, cw, ch);
      this.drawGeneratedBiomeBackdrop(ctx, cw, ch, mapId, scene, t, breatheZoom, panNorm);
      const VW = 640;
      const VH = 320;
      const stageScale = Math.min(cw * 0.96 / VW, openH * 0.94 / VH) * (0.96 + (breatheZoom - 1) * 0.7);
      ctx.save();
      ctx.translate(cw * 0.5 + panNorm * cw * 0.45, openCenterY);
      ctx.scale(stageScale, stageScale);
      ctx.translate(-VW * 0.5, -VH * 0.5);
      this.drawStoryScene(ctx, VW, VH, mapId, scene, t);
      ctx.restore();
      this.drawForegroundAtmosphere(ctx, cw, ch, mapId, scene, t, dpr);
      ctx.restore();
    }
    drawGeneratedBiomeBackdrop(ctx, cw, ch, mapId, scene, t, zoom, panNorm) {
      const img = this.bgImages.get(mapId) ?? this.bgImages.get(1);
      const hasImg = img && img.complete && img.naturalWidth > 0;
      if (hasImg) {
        const imgAspect = img.naturalWidth / img.naturalHeight;
        const viewAspect = cw / ch;
        let drawW;
        let drawH;
        if (viewAspect > imgAspect) {
          drawW = cw * 1.08 * zoom;
          drawH = drawW / imgAspect;
        } else {
          drawH = ch * 1.08 * zoom;
          drawW = drawH * imgAspect;
        }
        const dx = (cw - drawW) * 0.5 + panNorm * cw * 0.65;
        const dy = (ch - drawH) * 0.5 + Math.cos(t * 0.4) * ch * 8e-3;
        ctx.drawImage(img, dx, dy, drawW, drawH);
      } else {
        const palettes = {
          1: ["#38C6F4", "#0F7BB0", "#063C66"],
          2: ["#2AC79E", "#0F7A68", "#063D38"],
          3: ["#53B8E8", "#226FA3", "#153B6B"],
          4: ["#1FA37A", "#0D5E4C", "#052E28"],
          5: ["#3B6E8C", "#1D3E54", "#0E1F2E"],
          6: ["#2E9BFF", "#0E5BB8", "#052963"],
          7: ["#8AE3FF", "#2C86B8", "#0C375E"],
          8: ["#669933", "#2F571B", "#14290A"],
          9: ["#181242", "#0D092B", "#050314"],
          10: ["#591433", "#2B091D", "#12030D"]
        };
        const [top, mid, bot] = palettes[mapId] ?? palettes[1];
        const grad = ctx.createLinearGradient(0, 0, 0, ch);
        grad.addColorStop(0, top);
        grad.addColorStop(0.55, mid);
        grad.addColorStop(1, bot);
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, cw, ch);
      }
      if (mapId === 5) {
        const wreck = this.spriteImages.get("shipwreck_prop");
        if (wreck && wreck.complete && wreck.naturalWidth > 0) {
          ctx.save();
          ctx.globalAlpha = 0.88;
          const propW = Math.min(cw * 0.52, ch * 0.78);
          const propH = propW * (wreck.naturalHeight / wreck.naturalWidth);
          const wx = cw * 0.68 - propW * 0.5 + panNorm * cw * 0.9;
          const wy = ch * 0.64 - propH * 0.5;
          ctx.drawImage(wreck, wx, wy, propW, propH);
          ctx.restore();
        }
      }
      if (scene === "bleaching_reef") {
        ctx.save();
        ctx.fillStyle = "rgba(218, 232, 240, 0.34)";
        ctx.fillRect(0, 0, cw, ch);
        ctx.restore();
      } else if (scene === "night_meadow" || scene === "dark_descent") {
        ctx.save();
        ctx.fillStyle = "rgba(5, 14, 38, 0.48)";
        ctx.fillRect(0, 0, cw, ch);
        ctx.restore();
      } else if (scene === "trawler_shadow") {
        ctx.save();
        ctx.fillStyle = "rgba(4, 18, 36, 0.28)";
        ctx.fillRect(0, 0, cw, ch);
        ctx.restore();
      }
      const isDark = mapId === 9 || scene === "night_meadow" || scene === "dark_descent";
      if (!isDark) {
        ctx.save();
        ctx.globalCompositeOperation = "screen";
        const rayColor = mapId === 8 ? "rgba(182, 255, 102, 0.12)" : mapId === 10 ? "rgba(255, 132, 112, 0.11)" : mapId === 7 ? "rgba(215, 250, 255, 0.14)" : "rgba(255, 248, 198, 0.13)";
        for (let i = 0; i < 5; i++) {
          const bx = cw * (0.12 + i * 0.2) + Math.sin(t * 0.6 + i * 1.3) * cw * 0.03;
          const topW = cw * 0.045;
          const botW = cw * 0.12;
          const rayGrad = ctx.createLinearGradient(bx, 0, bx + cw * 0.05, ch * 0.9);
          rayGrad.addColorStop(0, rayColor);
          rayGrad.addColorStop(1, "rgba(255, 255, 255, 0)");
          ctx.fillStyle = rayGrad;
          ctx.beginPath();
          ctx.moveTo(bx - topW, 0);
          ctx.lineTo(bx + topW, 0);
          ctx.lineTo(bx + botW + cw * 0.05, ch);
          ctx.lineTo(bx - botW * 0.6 + cw * 0.05, ch);
          ctx.closePath();
          ctx.fill();
        }
        ctx.restore();
      }
    }
    drawForegroundAtmosphere(ctx, cw, ch, mapId, scene, t, dpr) {
      const isDark = mapId === 9 || scene === "night_meadow" || scene === "dark_descent";
      if (isDark || mapId === 10) {
        ctx.save();
        for (let i = 0; i < 24; i++) {
          const px = (i * 137 + t * 22 * dpr) % (cw + 40) - 20;
          const py = i * 89 % Math.max(100, ch - 80) + Math.sin(t * 2.1 + i) * 14 * dpr;
          const alpha = 0.35 + Math.sin(t * 3.2 + i) * 0.28;
          const r = (2.5 + i % 3 * 1.4) * dpr;
          ctx.fillStyle = mapId === 10 ? `rgba(255, 162, 86, ${alpha})` : i % 2 === 0 ? `rgba(107, 255, 234, ${alpha})` : `rgba(197, 140, 255, ${alpha})`;
          ctx.beginPath();
          ctx.arc(px, py, r, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
      ctx.save();
      const tint = mapId === 8 ? "rgba(190, 255, 110, 0.55)" : "rgba(220, 252, 255, 0.55)";
      for (let i = 0; i < 16; i++) {
        const r = (3.5 + i % 4 * 2.2) * dpr;
        const bx = (i * 173 % cw + Math.sin(t * 1.6 + i * 1.1) * 22 * dpr + cw) % cw;
        const speed = (28 + i % 5 * 12) * dpr;
        const by = ch - ((t * speed + i * 91 * dpr) % (ch + 40 * dpr) - 20 * dpr);
        ctx.fillStyle = mapId === 8 ? "rgba(166, 255, 77, 0.14)" : "rgba(175, 245, 255, 0.16)";
        ctx.strokeStyle = tint;
        ctx.lineWidth = 1.6 * dpr;
        ctx.beginPath();
        ctx.arc(bx, by, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "rgba(255, 255, 255, 0.78)";
        ctx.beginPath();
        ctx.arc(bx - r * 0.32, by - r * 0.32, r * 0.28, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
      const vig = ctx.createRadialGradient(cw * 0.5, ch * 0.5, Math.min(cw, ch) * 0.34, cw * 0.5, ch * 0.5, Math.max(cw, ch) * 0.74);
      vig.addColorStop(0, "rgba(0, 0, 0, 0)");
      vig.addColorStop(1, "rgba(3, 15, 32, 0.32)");
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, cw, ch);
    }
    // ===========================================================================
    // --- STORY SCENE CHOREOGRAPHY ---
    // ===========================================================================
    drawStoryScene(ctx, W, H, mapId, scene, t) {
      const bob = Math.sin(t * 3.1) * 2;
      const pipX = 185 + Math.sin(t * 1.4) * 16;
      const pipY = 172 + bob;
      if (scene === "hatch_plankton") {
        for (let i = 0; i < 14; i++) {
          const px = 285 + (i * 41 + t * 24) % 280;
          const py = 90 + Math.sin(t * 2.1 + i) * 50 + i % 4 * 26;
          this.drawPlankton(ctx, px, py, 5.5 + i % 3 * 1.4, t + i);
        }
        this.drawPip(ctx, pipX, pipY, 0.95, 1, t, true);
      } else if (scene === "school_race") {
        const friends = [RIG_CAST.school_coral, RIG_CAST.school_pink, RIG_CAST.dot, RIG_CAST.school_aqua];
        for (let i = 0; i < friends.length; i++) {
          const fx = 285 + i * 74 + Math.sin(t * 3 + i) * 18;
          const fy = 96 + i * 38 + Math.cos(t * 3.4 + i) * 10;
          this.drawRiggedFish(ctx, friends[i], fx, fy, 0.62, 1, t + i * 0.7);
        }
        this.drawPip(ctx, 178 + Math.sin(t * 2.2) * 24, 168 + bob, 1.05, 1, t, true);
      } else if (scene === "trawler_shadow") {
        const shipX = -45 + Math.sin(t * 0.7) * 24;
        const hullGrad = ctx.createLinearGradient(0, 0, 0, 86);
        hullGrad.addColorStop(0, "rgba(6, 18, 36, 0.94)");
        hullGrad.addColorStop(1, "rgba(12, 32, 58, 0.78)");
        ctx.fillStyle = hullGrad;
        ctx.strokeStyle = OUTLINE4;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(shipX, -10);
        ctx.lineTo(shipX + 560, -10);
        ctx.lineTo(shipX + 490, 78);
        ctx.lineTo(shipX + 48, 78);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        const school = [RIG_CAST.school_aqua, RIG_CAST.dot, RIG_CAST.school_coral, RIG_CAST.school_pink];
        for (let i = 0; i < school.length; i++) {
          this.drawRiggedFish(ctx, school[i], 315 + i * 64, 182 + i % 2 * 34, 0.56, 1, t * 0.35 + i);
        }
        this.drawPip(ctx, 175, 192 + bob * 0.4, 1, 1, t * 0.5, false);
      } else if (scene === "net_chaos") {
        const netY = 22 + Math.sin(t * 1.9) * 20;
        this.drawNet(ctx, 250, netY, 320, 220);
        const trapped = [RIG_CAST.dot, RIG_CAST.school_coral, RIG_CAST.school_aqua, RIG_CAST.school_pink, RIG_CAST.dot];
        for (let i = 0; i < trapped.length; i++) {
          this.drawRiggedFish(
            ctx,
            trapped[i],
            305 + i * 48 + Math.sin(t * 7 + i) * 7,
            112 + i % 3 * 42,
            0.52,
            -1,
            t * 2.4 + i
          );
        }
        this.drawPip(ctx, 145 + Math.sin(t * 4) * 14, 196 + bob, 1, -1, t * 1.6, false);
      } else if (scene === "empty_lagoon") {
        this.drawPip(ctx, W * 0.46 + Math.sin(t) * 18, 172 + bob, 1.05, 1, t * 0.7, false);
      } else if (scene === "crab_gull_patrol") {
        this.drawPip(ctx, 175, 184 + bob, 1.05, 1, t, true);
        this.drawCrab(ctx, 435 + Math.sin(t * 2.5) * 24, H - 56, 1.05, t, false);
        this.drawGull(ctx, 455 + Math.cos(t * 2.2) * 42, 82 + Math.sin(t * 3) * 12, 0.95, false);
      } else if (scene === "boss_gull") {
        this.drawPip(ctx, 158, 186 + bob, 1.1, 1, t, true);
        this.drawGull(ctx, 448 + Math.cos(t * 2.5) * 32, 114 + Math.sin(t * 3.2) * 15, 1.48, true);
        this.drawRazorfinScrap(ctx, 320, 242 + Math.sin(t * 2) * 6);
      } else if (scene === "marlo_grass" || scene === "empty_nest") {
        this.drawPip(ctx, 185, 170 + bob, 1.05, 1, t, true);
        this.drawMarlo(ctx, 425 + Math.sin(t * 2.3) * 10, 172 - bob, 1.18, -1, t);
      } else if (scene === "jelly_drift") {
        this.drawPip(ctx, 160, 180 + bob, 1.05, 1, t, false);
        this.drawMarlo(ctx, 248, 206 - bob * 0.6, 0.88, 1, t);
        for (let i = 0; i < 3; i++) {
          this.drawJellyfish(ctx, 378 + i * 86, 114 + i % 2 * 66 + Math.sin(t * 2.4 + i) * 15, t + i);
        }
      } else if (scene === "shell_map") {
        this.drawPip(ctx, 175, 170 + bob, 1.05, 1, t, true);
        this.drawMarlo(ctx, 305, 165 - bob, 1.02, 1, t);
        for (let i = 0; i < 3; i++) {
          this.drawGlowOrb(ctx, 430 + i * 54, 138 + i % 2 * 56 + Math.sin(t * 3 + i) * 8, 15, "#FFE66B", t + i);
        }
      } else if (scene === "snapper_ambush" || scene === "night_meadow") {
        this.drawPip(ctx, 170, 174 + bob, 1.05, 1, t, false);
        this.drawMarlo(ctx, 98, 195 - bob * 0.5, 0.85, 1, t);
        for (let i = 0; i < 3; i++) {
          this.drawRiggedFish(ctx, RIG_CAST.snapper, 422 + i * 56, 110 + i * 50 + Math.sin(t * 3 + i) * 8, 0.85, -1, t * 1.4 + i);
        }
      } else if (scene === "boss_barracuda") {
        this.drawPip(ctx, 155, 176 + bob, 1.1, 1, t, true);
        this.drawSpriteCharacter(ctx, "barracuda", 462 + Math.sin(t * 2.8) * 22, 164 - bob, 188, -1, t, 1);
      } else if (scene === "bleaching_reef") {
        this.drawPip(ctx, 212, 165 + bob, 1.05, 1, t, false);
        this.drawMarlo(ctx, 128, 185 - bob, 0.88, 1, t);
      } else if (scene === "old_pinch") {
        this.drawPip(ctx, 185, 166 + bob, 1.05, 1, t, true);
        this.drawCrab(ctx, 438, H - 62, 1.38, t, true);
      } else if (scene === "pearl_legends") {
        this.drawPip(ctx, 175, 170 + bob, 1.05, 1, t, true);
        this.drawTidePearl(ctx, 435, 152 + Math.sin(t * 2.4) * 10, 42, t);
      } else if (scene === "starfish_swarm" || scene === "boss_starfish") {
        this.drawPip(ctx, 162, 175 + bob, 1.08, 1, t, true);
        this.drawCrab(ctx, 98, H - 56, 0.98, t, true);
        const count = scene === "boss_starfish" ? 1 : 3;
        for (let i = 0; i < count; i++) {
          this.drawStarfish(
            ctx,
            scene === "boss_starfish" ? 452 : 372 + i * 76,
            scene === "boss_starfish" ? 160 + bob : 118 + i * 48,
            scene === "boss_starfish" ? 66 : 30,
            t + i,
            scene === "boss_starfish"
          );
        }
      } else if (scene === "clownfish_rescue" || scene === "reef_run") {
        this.drawPip(ctx, 175, 170 + bob, 1.05, 1, t, true);
        for (let i = 0; i < 3; i++) {
          this.drawSpriteCharacter(
            ctx,
            "clownfish",
            395 + i * 54,
            140 + i % 2 * 52 + Math.sin(t * 3 + i) * 8,
            62,
            -1,
            t + i,
            0.9
          );
        }
      } else if (scene === "kelp_green" || scene === "kelp_sneak" || scene === "seal_stampede" || scene === "otter_hideout" || scene === "kelp_collapse" || scene === "boss_otter") {
        this.drawPip(ctx, 165, 184 + bob, 1.05, 1, t, true);
        this.drawOtter(
          ctx,
          446 + Math.sin(t * 2.4) * 24,
          152 + Math.cos(t * 2.1) * 14,
          scene === "boss_otter" ? 1.32 : 1.02,
          t,
          scene === "boss_otter"
        );
        if (scene === "seal_stampede" || scene === "otter_hideout") {
          this.drawOtter(ctx, 355 + Math.cos(t * 2.8) * 18, 218, 0.84, t + 1, false);
        }
      } else if (scene === "shiny_scale") {
        this.drawPip(ctx, 195, 166 + bob, 1.05, 1, t, false);
        this.drawRazorfinScrap(ctx, 432, 224);
      } else if (scene === "puffer_pals") {
        this.drawPip(ctx, 165, 175 + bob, 1.05, 1, t, false);
        for (let i = 0; i < 2; i++) {
          this.drawSpriteCharacter(ctx, "pufferfish", 404 + i * 96, 152 + i * 38 + Math.sin(t * 3 + i) * 10, 76, -1, t + i, 1.1);
        }
      } else if (scene === "the_log") {
        this.drawPip(ctx, 185, 170 + bob, 1.05, 1, t, true);
        this.drawCaptainsLog(ctx, 432, 166 + Math.sin(t * 2.2) * 8);
      } else if (scene === "boss_mora" || scene === "captains_quarters") {
        this.drawPip(ctx, 160, 175 + bob, 1.08, 1, t, true);
        this.drawMorayBoss(ctx, 456, 166 + bob * 0.6, scene === "boss_mora" ? 1.32 : 0.98, t);
      } else if (scene === "wreck_hull" || scene === "engine_room" || scene === "flooded_cargo") {
        this.drawPip(ctx, 195 + Math.sin(t * 1.8) * 20, 174 + bob, 1.05, 1, t, true);
        this.drawCrab(ctx, 108, H - 56, 0.94, t, true);
      } else if (scene === "tuna_migration" || scene === "tuna_draft" || scene === "baby_tuna") {
        for (let i = 0; i < 4; i++) {
          const tx = (340 + i * 74 + t * 72) % (W + 140) - 70;
          const scale = scene === "baby_tuna" && i === 3 ? 0.56 : 0.92;
          this.drawRiggedFish(ctx, RIG_CAST.tuna, tx, 98 + i * 42, scale, 1, t * 2 + i);
        }
        this.drawPip(ctx, 185, 175 + bob, 1.08, 1, t, true);
      } else if (scene === "longline_alley") {
        this.drawPip(ctx, 175, 185 + bob, 1.05, 1, t, false);
        for (let i = 0; i < 4; i++) {
          const hx = 300 + i * 82;
          const hy = 134 + i % 2 * 46 + Math.sin(t * 2.4 + i) * 10;
          ctx.strokeStyle = "rgba(220, 240, 255, 0.85)";
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.moveTo(hx, -20);
          ctx.lineTo(hx, hy);
          ctx.stroke();
          ctx.strokeStyle = OUTLINE4;
          ctx.lineWidth = 7;
          ctx.lineCap = "round";
          ctx.beginPath();
          ctx.arc(hx + 8, hy, 8, Math.PI, 0, true);
          ctx.stroke();
          ctx.strokeStyle = "#FFE047";
          ctx.lineWidth = 3.8;
          ctx.stroke();
        }
      } else if (scene === "shark_pack" || scene === "boss_hammerhead" || scene === "storm_surge") {
        this.drawPip(ctx, 158, 180 + bob, 1.08, 1, t, true);
        this.drawSpriteCharacter(
          ctx,
          "shark",
          458 + Math.sin(t * 2.6) * 22,
          162 - bob,
          scene === "boss_hammerhead" ? 196 : 158,
          -1,
          t,
          1
        );
      } else if (scene === "cold_snap" || scene === "meet_nova" || scene === "ice_floe" || scene === "breathing_holes" || scene === "penguin_patrol" || scene === "frozen_school") {
        this.drawPip(ctx, 175, 180 + bob, 1.05, 1, t, true);
        this.drawNova(ctx, 438 + Math.sin(t * 1.8) * 16, 165 - bob * 0.7, 1.15, t);
      } else if (scene === "boss_orca") {
        this.drawPip(ctx, 145, 184 + bob, 1.08, 1, t, true);
        this.drawNova(ctx, 238, 214 - bob * 0.5, 0.82, t);
        this.drawOrcaBoss(ctx, 468 + Math.sin(t * 2.5) * 18, 156 + bob, 1.25, t);
      } else if (scene === "dot_prisoner") {
        this.drawPip(ctx, 175, 175 + bob, 1.08, 1, t, true);
        this.drawCage(ctx, 446, 168 + Math.sin(t * 2) * 5, 1, t);
      } else if (scene === "oil_slick" || scene === "barrel_maze" || scene === "sludge_rapids" || scene === "cleanup_crew") {
        this.drawPip(ctx, 170, 180 + bob, 1.08, 1, t, true);
        for (let i = 0; i < 3; i++) {
          this.drawToxicBarrel(ctx, 360 + i * 88, 126 + i % 2 * 74 + Math.sin(t * 2.2 + i) * 10, t + i);
        }
      } else if (scene === "mutant_minnows" || scene === "boss_sludge") {
        this.drawPip(ctx, 160, 180 + bob, 1.1, 1, t, true);
        this.drawRiggedFish(
          ctx,
          RIG_CAST.sludge_beast,
          458 + Math.sin(t * 2.6) * 18,
          164 - bob,
          scene === "boss_sludge" ? 1.55 : 1.12,
          -1,
          t * 1.2
        );
      } else if (scene === "the_cages" || scene === "jailbreak") {
        this.drawPip(ctx, 165, 175 + bob, 1.12, 1, t, true);
        this.drawCage(ctx, 396, 150 + Math.sin(t * 2) * 6, 3, t);
        this.drawCage(ctx, 522, 186 - Math.sin(t * 2) * 6, 2, t + 1);
      } else if (scene === "boss_squid") {
        this.drawPip(ctx, 155, 180 + bob, 1.12, 1, t, true);
        this.drawSpriteCharacter(ctx, "octopus", 462, 160 + bob, 184, -1, t, 1.1);
      } else if (scene === "angler_trap") {
        this.drawPip(ctx, 170, 185 + bob, 1.1, 1, t, false);
        this.drawGlowOrb(ctx, 362, 145 + Math.sin(t * 3) * 10, 15, "#7CF8FF", t);
        this.drawRiggedFish(ctx, RIG_CAST.angler, 476, 172 + bob * 0.6, 1.38, -1, t * 1.2);
      } else if (scene === "dark_descent" || scene === "glow_trail" || scene === "hydrothermal_vents") {
        this.drawPip(ctx, 185, 175 + bob, 1.1, 1, t, true);
        for (let i = 0; i < 4; i++) {
          this.drawGlowOrb(ctx, 320 + i * 74, 120 + i % 2 * 70 + Math.sin(t * 2.8 + i) * 12, 13, "#6BFFEA", t + i);
        }
      } else if (scene === "the_gate" || scene === "guard_gauntlet" || scene === "rising_tide") {
        this.drawMarlo(ctx, 88, 142 - bob * 0.6, 0.85, 1, t);
        this.drawCrab(ctx, 112, H - 56, 0.94, t, true);
        this.drawNova(ctx, 150, 92 + bob * 0.4, 0.74, t);
        this.drawPip(ctx, 250, 176 + bob, 1.15, 1, t, true);
        this.drawSpriteCharacter(ctx, "boss_tyrant", 482, 164 - bob, 186, -1, t, 1);
      } else if (scene === "treasure_hall" || scene === "pearl_chamber") {
        this.drawPip(ctx, 175, 178 + bob, 1.12, 1, t, true);
        this.drawTidePearl(ctx, 448, 155 + Math.sin(t * 2.6) * 10, 48, t);
      } else if (scene === "betrayal") {
        this.drawPip(ctx, 165, 180 + bob, 1.12, 1, t, true);
        this.drawOtter(ctx, 426, 196 + bob * 0.6, 1.06, t, true);
        this.drawGull(ctx, 476, 102 - bob * 0.6, 1.08, true);
      } else if (scene === "boss_razorfin") {
        this.drawPip(ctx, 158, 182 + bob, 1.22, 1, t, true);
        this.drawTidePearl(ctx, 320, 84 + Math.sin(t * 3) * 7, 32, t);
        this.drawSpriteCharacter(ctx, "boss_tyrant", 474 + Math.sin(t * 2.8) * 16, 170 - bob, 224, -1, t, 1.15);
      } else {
        this.drawPip(ctx, pipX, pipY, 1.05, 1, t, true);
        if (mapId >= 1) this.drawTidePearl(ctx, 440, 160, 34, t);
      }
    }
    // ===========================================================================
    // --- SHARED VECTOR TOON SPRITE & RIGGED FISH RENDERERS ---
    // ===========================================================================
    drawSpriteCharacter(ctx, key, x, y, targetWidth, dir, t, bounceAmp = 1) {
      const img = this.spriteImages.get(key);
      if (!img || !img.complete || img.naturalWidth === 0) return false;
      const aspect = img.naturalHeight / img.naturalWidth;
      const w = targetWidth;
      const h = w * aspect;
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(dir, 1);
      const clip = swimClips_default[key === "marlo" ? "seahorse" : key];
      const sheet = this.swimImages.get(key);
      if (clip && sheet?.complete && sheet.naturalWidth) {
        const frame = Math.floor(t * 12 * bounceAmp) % 12;
        const scale = w / img.naturalWidth * clip.scale;
        ctx.drawImage(
          sheet,
          frame % 4 * clip.width,
          Math.floor(frame / 4) * clip.height,
          clip.width,
          clip.height,
          -clip.width * scale / 2,
          -clip.height * scale / 2,
          clip.width * scale,
          clip.height * scale
        );
      } else {
        ctx.drawImage(img, -w * 0.5, -h * 0.5, w, h);
      }
      ctx.restore();
      return true;
    }
    drawRiggedFish(ctx, entry, x, y, scale, dir, t) {
      const geom = getFishGeometry(entry);
      const weights = getFishOutlineWeights(entry, geom, 2.4 / Math.max(0.5, scale));
      const tailWag = Math.sin(t * 9.5) * 0.24;
      const dorsalWave = Math.sin(t * 6.5 - 0.8) * 0.09;
      const pecFlutter = Math.sin(t * 8.2 + 0.5) * 0.22;
      const pitch = Math.sin(t * 3) * 0.05;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(pitch * dir);
      ctx.scale(dir * scale, scale);
      if (entry.bioluminescent) {
        const aura = ctx.createRadialGradient(0, 0, geom.ry * 0.2, 0, 0, Math.max(geom.rx, geom.ry) * 1.45);
        aura.addColorStop(0, `${entry.palette.glowCss}55`);
        aura.addColorStop(1, `${entry.palette.glowCss}00`);
        ctx.fillStyle = aura;
        ctx.beginPath();
        ctx.arc(0, 0, Math.max(geom.rx, geom.ry) * 1.45, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.save();
      ctx.translate(geom.tailX, geom.tailY);
      ctx.rotate(tailWag);
      drawTailFin(ctx, entry, geom, false, weights);
      ctx.restore();
      ctx.save();
      ctx.translate(geom.dorsalX, geom.dorsalY);
      ctx.rotate(dorsalWave);
      drawDorsalFin(ctx, entry, geom, false, weights);
      ctx.restore();
      drawBodyAndFace(ctx, entry, geom, false, weights, { friendly: !entry.predator });
      ctx.save();
      ctx.translate(geom.pecX, geom.pecY);
      ctx.rotate(pecFlutter);
      drawPectoralFin(ctx, entry, geom, false, weights);
      ctx.restore();
      ctx.restore();
    }
    drawGlossyEye(ctx, x, y, r, irisColor = "#1E73D8", fierce = false) {
      ctx.save();
      ctx.fillStyle = "#FFFFFF";
      ctx.strokeStyle = OUTLINE4;
      ctx.lineWidth = Math.max(2, r * 0.32);
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = fierce ? "#FFE047" : "#0D1E3D";
      ctx.beginPath();
      ctx.arc(x + r * 0.08, y, r * 0.68, 0, Math.PI * 2);
      ctx.fill();
      if (!fierce) {
        ctx.fillStyle = irisColor;
        ctx.beginPath();
        ctx.arc(x + r * 0.1, y + r * 0.24, r * 0.36, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillStyle = OUTLINE4;
        ctx.beginPath();
        ctx.arc(x + r * 0.1, y, r * 0.34, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = "#FFFFFF";
      ctx.beginPath();
      ctx.arc(x - r * 0.2, y - r * 0.24, r * 0.28, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(x + r * 0.26, y + r * 0.22, r * 0.13, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    // ===========================================================================
    // --- HERO & SUPPORTING CHARACTER RENDERERS ---
    // ===========================================================================
    drawPip(ctx, x, y, scale, dir, t, happy) {
      const drew = this.drawSpriteCharacter(ctx, "pip", x, y, 108 * scale, dir, t, 1);
      if (!drew) {
        this.drawRiggedFish(ctx, RIG_CAST.school_aqua, x, y, scale * 1.15, dir, t);
      }
      if (!happy) {
        ctx.save();
        const dropX = x + dir * 24 * scale;
        const dropY = y - 28 * scale + Math.sin(t * 5) * 3;
        ctx.fillStyle = "#9BF9FF";
        ctx.strokeStyle = OUTLINE4;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(dropX, dropY - 8);
        ctx.quadraticCurveTo(dropX + 6, dropY + 2, dropX, dropY + 7);
        ctx.quadraticCurveTo(dropX - 6, dropY + 2, dropX, dropY - 8);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
    }
    drawMarlo(ctx, x, y, scale, dir, t) {
      const drew = this.drawSpriteCharacter(ctx, "marlo", x, y, 76 * scale, dir, t, 0.9);
      if (!drew) {
        this.drawRiggedFish(ctx, RIG_CAST.dot, x, y, scale * 0.8, dir, t);
      }
    }
    drawCrab(ctx, x, y, scale, t, isOldPinch) {
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(scale, scale);
      ctx.lineJoin = "round";
      ctx.lineCap = "round";
      const wave = Math.sin(t * 5.8) * 0.25;
      ctx.strokeStyle = OUTLINE4;
      ctx.lineWidth = 5.5;
      for (let i = 0; i < 3; i++) {
        const lx = -14 + i * 11;
        const kick = Math.sin(t * 7 + i * 1.2) * 3;
        ctx.beginPath();
        ctx.moveTo(lx, 10);
        ctx.quadraticCurveTo(lx - 4, 20 + kick, lx - 9, 24 + kick);
        ctx.stroke();
        ctx.strokeStyle = "#FF5A4E";
        ctx.lineWidth = 2.5;
        ctx.stroke();
        ctx.strokeStyle = OUTLINE4;
        ctx.lineWidth = 5.5;
      }
      if (isOldPinch) {
        const shellGrad = ctx.createRadialGradient(4, -22, 4, 14, -14, 30);
        shellGrad.addColorStop(0, "#FFD49B");
        shellGrad.addColorStop(0.55, "#D98E4E");
        shellGrad.addColorStop(1, "#8C4C1D");
        ctx.fillStyle = shellGrad;
        ctx.strokeStyle = OUTLINE4;
        ctx.lineWidth = 3.2;
        ctx.beginPath();
        ctx.ellipse(14, -14, 26, 23, -0.15, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "rgba(255, 255, 255, 0.35)";
        ctx.beginPath();
        ctx.ellipse(6, -24, 11, 5, -0.35, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "#5E2E0C";
        ctx.lineWidth = 2.8;
        ctx.beginPath();
        ctx.arc(16, -13, 14, 0.2, Math.PI * 1.55);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(18, -13, 7, 0.4, Math.PI * 1.45);
        ctx.stroke();
      }
      const bodyGrad = ctx.createLinearGradient(0, -16, 0, 16);
      bodyGrad.addColorStop(0, "#FF8570");
      bodyGrad.addColorStop(0.55, "#FF5349");
      bodyGrad.addColorStop(1, "#BD2828");
      ctx.fillStyle = bodyGrad;
      ctx.strokeStyle = OUTLINE4;
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.ellipse(-5, 0, 23, 15.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "rgba(255, 255, 255, 0.34)";
      ctx.beginPath();
      ctx.ellipse(-9, -7, 10, 4, -0.15, 0, Math.PI * 2);
      ctx.fill();
      ctx.save();
      ctx.translate(-23, -4);
      ctx.rotate(wave - 0.35);
      const clawGrad = ctx.createLinearGradient(-16, -14, 0, 8);
      clawGrad.addColorStop(0, "#FF947A");
      clawGrad.addColorStop(1, "#D6322E");
      ctx.fillStyle = clawGrad;
      ctx.strokeStyle = OUTLINE4;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(-9, -6, 11.5, 0.35, Math.PI * 1.72);
      ctx.lineTo(-8, -6);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
      ctx.fillStyle = "rgba(255, 130, 165, 0.55)";
      ctx.beginPath();
      ctx.ellipse(-18, 2, 4.5, 2.4, 0, 0, Math.PI * 2);
      ctx.ellipse(5, 2, 4.5, 2.4, 0, 0, Math.PI * 2);
      ctx.fill();
      this.drawGlossyEye(ctx, -13, -14, 6.2, "#35C8FF", false);
      this.drawGlossyEye(ctx, 1, -14, 6.2, "#35C8FF", false);
      if (isOldPinch) {
        ctx.strokeStyle = OUTLINE4;
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.moveTo(-20, -21);
        ctx.lineTo(-7, -17);
        ctx.moveTo(8, -21);
        ctx.lineTo(-4, -17);
        ctx.stroke();
      }
      ctx.strokeStyle = OUTLINE4;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      if (isOldPinch) {
        ctx.moveTo(-12, 5);
        ctx.quadraticCurveTo(-6, 2, 0, 5);
      } else {
        ctx.arc(-6, 3, 5, 0.15 * Math.PI, 0.85 * Math.PI);
      }
      ctx.stroke();
      ctx.restore();
    }
    drawGull(ctx, x, y, scale, adult) {
      const sheet = this.spriteImages.get(adult ? "adultGull" : "youngGull");
      if (!sheet?.naturalWidth) return;
      const cel = 384;
      const size = 142 * scale;
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(-1, 1);
      ctx.drawImage(sheet, cel, 0, cel, cel, -size / 2, -size * 0.52, size, size);
      ctx.restore();
    }
    drawNova(ctx, x, y, scale, t) {
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(scale, scale);
      ctx.lineJoin = "round";
      ctx.lineCap = "round";
      const wag = Math.sin(t * 4.8) * 7;
      const tuskGrad = ctx.createLinearGradient(-42, -6, -104, -12);
      tuskGrad.addColorStop(0, "#FFF4B8");
      tuskGrad.addColorStop(0.5, "#FFE047");
      tuskGrad.addColorStop(1, "#F5A623");
      ctx.fillStyle = tuskGrad;
      ctx.strokeStyle = OUTLINE4;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-42, -8);
      ctx.lineTo(-104, -13 + Math.sin(t * 4) * 2);
      ctx.lineTo(-42, 2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = "#C97B10";
      ctx.lineWidth = 1.8;
      for (let sx = -52; sx >= -88; sx -= 10) {
        ctx.beginPath();
        ctx.moveTo(sx, -8);
        ctx.lineTo(sx - 4, -2);
        ctx.stroke();
      }
      const bodyGrad = ctx.createLinearGradient(0, -26, 0, 26);
      bodyGrad.addColorStop(0, "#C4F5FF");
      bodyGrad.addColorStop(0.5, "#7AD9F5");
      bodyGrad.addColorStop(1, "#449EC9");
      ctx.fillStyle = bodyGrad;
      ctx.strokeStyle = OUTLINE4;
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(42, 0);
      ctx.quadraticCurveTo(60, -18 + wag, 72, -16 + wag);
      ctx.quadraticCurveTo(64, wag * 0.4, 72, 16 + wag);
      ctx.quadraticCurveTo(60, 18 + wag, 42, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = bodyGrad;
      ctx.beginPath();
      ctx.ellipse(0, 0, 48, 25.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "rgba(236, 253, 255, 0.82)";
      ctx.beginPath();
      ctx.ellipse(-6, 12, 32, 10, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "rgba(255, 255, 255, 0.45)";
      ctx.beginPath();
      ctx.ellipse(-8, -14, 24, 6, -0.06, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#64C6EB";
      ctx.beginPath();
      ctx.ellipse(-8, 16, 13, 7, 0.35 + Math.sin(t * 4) * 0.12, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "rgba(255, 118, 158, 0.5)";
      ctx.beginPath();
      ctx.ellipse(-28, 4, 5.5, 2.8, 0, 0, Math.PI * 2);
      ctx.fill();
      this.drawGlossyEye(ctx, -26, -5, 6.2, "#7CF8FF", false);
      ctx.strokeStyle = OUTLINE4;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.arc(-36, 4, 6, 0.15 * Math.PI, 0.78 * Math.PI);
      ctx.stroke();
      ctx.restore();
    }
    drawOtter(ctx, x, y, scale, t, isBoss) {
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(scale, scale);
      ctx.lineJoin = "round";
      ctx.lineCap = "round";
      const furGrad = ctx.createLinearGradient(0, -22, 0, 22);
      furGrad.addColorStop(0, "#B87644");
      furGrad.addColorStop(0.55, "#8A5028");
      furGrad.addColorStop(1, "#593014");
      const wag = Math.sin(t * 6) * 8;
      ctx.fillStyle = furGrad;
      ctx.strokeStyle = OUTLINE4;
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(32, 0);
      ctx.quadraticCurveTo(56, -8 + wag, 66, 2 + wag);
      ctx.quadraticCurveTo(54, 14 + wag, 32, 6);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(0, 0, 38, 19, Math.sin(t * 3) * 0.06, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#EBCBA6";
      ctx.beginPath();
      ctx.ellipse(-2, 7, 25, 9, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = furGrad;
      ctx.beginPath();
      ctx.arc(-26, -18, 6, 0, Math.PI * 2);
      ctx.arc(-38, -14, 5.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(-32, -4, 17, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#F2D5B3";
      ctx.beginPath();
      ctx.ellipse(-38, 2, 10, 7, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = OUTLINE4;
      ctx.beginPath();
      ctx.ellipse(-44, -1, 3.8, 2.6, 0, 0, Math.PI * 2);
      ctx.fill();
      if (isBoss) {
        ctx.fillStyle = "#E83B5C";
        ctx.strokeStyle = OUTLINE4;
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.roundRect(-45, -17, 26, 7, 3);
        ctx.fill();
        ctx.stroke();
      }
      this.drawGlossyEye(ctx, -35, -7, 5, "#FFE047", true);
      ctx.restore();
    }
    drawJellyfish(ctx, x, y, t) {
      ctx.save();
      ctx.translate(x, y);
      const pulse = 1 + Math.sin(t * 4.5) * 0.08;
      ctx.scale(pulse, 2 - pulse);
      ctx.lineCap = "round";
      const glow = ctx.createRadialGradient(0, 0, 6, 0, 0, 40);
      glow.addColorStop(0, "rgba(255, 130, 232, 0.45)");
      glow.addColorStop(1, "rgba(255, 130, 232, 0)");
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(0, 4, 40, 0, Math.PI * 2);
      ctx.fill();
      for (let i = -2; i <= 2; i++) {
        ctx.strokeStyle = OUTLINE4;
        ctx.lineWidth = 5.5;
        ctx.beginPath();
        ctx.moveTo(i * 7, 6);
        ctx.quadraticCurveTo(i * 7 + Math.sin(t * 5 + i) * 8, 26, i * 6, 46);
        ctx.stroke();
        ctx.strokeStyle = "#FF9EF0";
        ctx.lineWidth = 3;
        ctx.stroke();
      }
      const bellGrad = ctx.createRadialGradient(-6, -12, 3, 0, 0, 26);
      bellGrad.addColorStop(0, "#FFD6FA");
      bellGrad.addColorStop(0.55, "#FF75E6");
      bellGrad.addColorStop(1, "#B82DA8");
      ctx.fillStyle = bellGrad;
      ctx.strokeStyle = OUTLINE4;
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.arc(0, 6, 24, Math.PI, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "rgba(255, 255, 255, 0.55)";
      ctx.beginPath();
      ctx.ellipse(-9, -6, 8, 4, -0.45, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    drawStarfish(ctx, x, y, r, t, isQueen) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(Math.sin(t * 2.2) * 0.14);
      ctx.lineJoin = "round";
      const grad = ctx.createRadialGradient(-r * 0.15, -r * 0.15, r * 0.1, 0, 0, r);
      grad.addColorStop(0, "#FF85B3");
      grad.addColorStop(0.55, "#D93B7A");
      grad.addColorStop(1, "#7A1645");
      ctx.fillStyle = grad;
      ctx.strokeStyle = OUTLINE4;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      for (let i = 0; i < 10; i++) {
        const a = i * Math.PI / 5 - Math.PI / 2;
        const rad = i % 2 === 0 ? r : r * 0.46;
        const px = Math.cos(a) * rad;
        const py = Math.sin(a) * rad;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      if (isQueen) {
        ctx.fillStyle = "#FFE047";
        ctx.beginPath();
        ctx.moveTo(-18, -r * 0.42);
        ctx.lineTo(-14, -r * 0.72);
        ctx.lineTo(-5, -r * 0.55);
        ctx.lineTo(0, -r * 0.8);
        ctx.lineTo(5, -r * 0.55);
        ctx.lineTo(14, -r * 0.72);
        ctx.lineTo(18, -r * 0.42);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
      this.drawGlossyEye(ctx, -r * 0.18, -r * 0.06, Math.max(4.5, r * 0.14), "#FFE047", true);
      this.drawGlossyEye(ctx, r * 0.18, -r * 0.06, Math.max(4.5, r * 0.14), "#FFE047", true);
      ctx.restore();
    }
    drawMorayBoss(ctx, x, y, scale, t) {
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(scale, scale);
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      const waveY = Math.sin(t * 3.8) * 14;
      ctx.strokeStyle = OUTLINE4;
      ctx.lineWidth = 40;
      ctx.beginPath();
      ctx.moveTo(85, 58);
      ctx.bezierCurveTo(45, -30 + waveY, 5, 32 - waveY * 0.5, -34, -2);
      ctx.stroke();
      ctx.strokeStyle = "#2BB86E";
      ctx.lineWidth = 31;
      ctx.stroke();
      ctx.strokeStyle = "#85F2A6";
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.moveTo(78, 62);
      ctx.bezierCurveTo(42, -18 + waveY, 6, 38 - waveY * 0.5, -26, 6);
      ctx.stroke();
      this.drawGlossyEye(ctx, -34, -8, 6.5, "#FFE047", true);
      ctx.fillStyle = "#FFFFFF";
      ctx.strokeStyle = OUTLINE4;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-48, 4);
      ctx.lineTo(-43, 12);
      ctx.lineTo(-38, 4);
      ctx.lineTo(-33, 12);
      ctx.lineTo(-28, 4);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
    drawOrcaBoss(ctx, x, y, scale, t) {
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(scale, scale);
      ctx.lineJoin = "round";
      const wag = Math.sin(t * 6) * 8;
      ctx.fillStyle = "#1B2538";
      ctx.strokeStyle = OUTLINE4;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(46, 0);
      ctx.quadraticCurveTo(68, -24 + wag, 78, -22 + wag);
      ctx.quadraticCurveTo(66, wag * 0.5, 78, 22 + wag);
      ctx.quadraticCurveTo(68, 24 + wag, 46, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-8, -24);
      ctx.quadraticCurveTo(10, -58, 24, -22);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      const bodyGrad = ctx.createLinearGradient(0, -30, 0, 30);
      bodyGrad.addColorStop(0, "#334663");
      bodyGrad.addColorStop(0.55, "#1B263B");
      bodyGrad.addColorStop(1, "#0F1726");
      ctx.fillStyle = bodyGrad;
      ctx.beginPath();
      ctx.ellipse(0, 0, 56, 28, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#F2FAFF";
      ctx.beginPath();
      ctx.ellipse(-10, 15, 36, 11, -0.05, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(-20, -10, 12, 6, -0.25, 0, Math.PI * 2);
      ctx.fill();
      this.drawGlossyEye(ctx, -30, -5, 6.2, "#7CF8FF", true);
      ctx.restore();
    }
    // ===========================================================================
    // --- VECTOR TOON STORY PROPS ---
    // ===========================================================================
    drawPlankton(ctx, x, y, r, t) {
      ctx.save();
      const pulse = 1 + Math.sin(t * 4) * 0.14;
      const glow = ctx.createRadialGradient(x, y, 1, x, y, r * 2.3 * pulse);
      glow.addColorStop(0, "rgba(182, 255, 118, 0.72)");
      glow.addColorStop(1, "rgba(182, 255, 118, 0)");
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(x, y, r * 2.3 * pulse, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#B8FF78";
      ctx.strokeStyle = OUTLINE4;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#FFFFFF";
      ctx.beginPath();
      ctx.arc(x - r * 0.3, y - r * 0.3, r * 0.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    drawNet(ctx, x, y, w, h) {
      ctx.save();
      ctx.fillStyle = "rgba(24, 38, 56, 0.22)";
      ctx.fillRect(x, y, w, h);
      ctx.strokeStyle = OUTLINE4;
      ctx.lineWidth = 6;
      ctx.strokeRect(x, y, w, h);
      ctx.strokeStyle = "#EBD4A2";
      ctx.lineWidth = 3;
      ctx.strokeRect(x, y, w, h);
      for (let gx = x + 28; gx < x + w; gx += 28) {
        ctx.beginPath();
        ctx.moveTo(gx, y);
        ctx.lineTo(gx, y + h);
        ctx.stroke();
      }
      for (let gy = y + 28; gy < y + h; gy += 28) {
        ctx.beginPath();
        ctx.moveTo(x, gy);
        ctx.lineTo(x + w, gy);
        ctx.stroke();
      }
      ctx.restore();
    }
    drawRazorfinScrap(ctx, x, y) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(-0.08);
      ctx.fillStyle = "#F0D9AC";
      ctx.strokeStyle = OUTLINE4;
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.roundRect(-28, -20, 56, 40, 7);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#E82E59";
      ctx.beginPath();
      ctx.moveTo(-12, 11);
      ctx.lineTo(0, -14);
      ctx.lineTo(13, 11);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
    drawCaptainsLog(ctx, x, y) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(0.06);
      const bookGrad = ctx.createLinearGradient(-30, -36, 30, 36);
      bookGrad.addColorStop(0, "#9E5827");
      bookGrad.addColorStop(1, "#5E2E0E");
      ctx.fillStyle = bookGrad;
      ctx.strokeStyle = OUTLINE4;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.roundRect(-30, -36, 60, 72, 9);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#FFE047";
      ctx.strokeStyle = OUTLINE4;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(-18, -20, 36, 11, 3);
      ctx.fill();
      ctx.stroke();
      ctx.fillRect(-16, 0, 28, 6);
      ctx.restore();
    }
    drawToxicBarrel(ctx, x, y, t) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(Math.sin(t * 2) * 0.14);
      const bGrad = ctx.createLinearGradient(-22, 0, 22, 0);
      bGrad.addColorStop(0, "#6B854E");
      bGrad.addColorStop(0.5, "#4A5E36");
      bGrad.addColorStop(1, "#2D3B20");
      ctx.fillStyle = bGrad;
      ctx.strokeStyle = OUTLINE4;
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.roundRect(-22, -30, 44, 60, 8);
      ctx.fill();
      ctx.stroke();
      const glow = ctx.createRadialGradient(0, 0, 2, 0, 0, 18);
      glow.addColorStop(0, "rgba(182, 255, 77, 0.95)");
      glow.addColorStop(1, "rgba(182, 255, 77, 0)");
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(0, 0, 18, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#B6FF4D";
      ctx.strokeStyle = OUTLINE4;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(0, 0, 9.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
    drawCage(ctx, x, y, fishCount, t) {
      ctx.save();
      ctx.translate(x, y);
      const cast2 = [RIG_CAST.dot, RIG_CAST.school_coral, RIG_CAST.school_aqua];
      for (let i = 0; i < fishCount; i++) {
        this.drawRiggedFish(
          ctx,
          cast2[i % cast2.length],
          (i - (fishCount - 1) / 2) * 24,
          i % 2 * 14 - 4,
          0.48,
          -1,
          t + i
        );
      }
      ctx.strokeStyle = OUTLINE4;
      ctx.lineWidth = 7;
      ctx.strokeRect(-48, -40, 96, 80);
      ctx.strokeStyle = "#9BB4CC";
      ctx.lineWidth = 3.5;
      ctx.strokeRect(-48, -40, 96, 80);
      for (let bx = -28; bx <= 28; bx += 18) {
        ctx.strokeStyle = OUTLINE4;
        ctx.lineWidth = 5.5;
        ctx.beginPath();
        ctx.moveTo(bx, -40);
        ctx.lineTo(bx, 40);
        ctx.stroke();
        ctx.strokeStyle = "#9BB4CC";
        ctx.lineWidth = 2.6;
        ctx.stroke();
      }
      ctx.restore();
    }
    drawTidePearl(ctx, x, y, r, t) {
      const pulse = 1 + Math.sin(t * 3.8) * 0.08;
      const halo = ctx.createRadialGradient(x, y, r * 0.2, x, y, r * 2.2 * pulse);
      halo.addColorStop(0, "rgba(255, 255, 255, 0.95)");
      halo.addColorStop(0.45, "rgba(118, 248, 255, 0.58)");
      halo.addColorStop(1, "rgba(118, 248, 255, 0)");
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(x, y, r * 2.2 * pulse, 0, Math.PI * 2);
      ctx.fill();
      const drew = this.drawSpriteCharacter(ctx, "pearl", x, y, r * 2.2, 1, t, 0.45);
      if (!drew) {
        ctx.fillStyle = "#F2FDFF";
        ctx.strokeStyle = OUTLINE4;
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
    }
    drawGlowOrb(ctx, x, y, r, color, t) {
      ctx.save();
      const pulse = 1 + Math.sin(t * 4) * 0.12;
      const glow = ctx.createRadialGradient(x, y, 2, x, y, r * 2.2 * pulse);
      glow.addColorStop(0, "#FFFFFF");
      glow.addColorStop(0.4, color);
      glow.addColorStop(1, "rgba(255, 255, 255, 0)");
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(x, y, r * 2.2 * pulse, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = color;
      ctx.strokeStyle = OUTLINE4;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#FFFFFF";
      ctx.beginPath();
      ctx.arc(x - r * 0.3, y - r * 0.3, r * 0.28, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  };

  // src/scenes/TouchControlsOverlay.ts
  var TouchControlsOverlay = class {
    root;
    styleEl;
    stickBase;
    stickKnob;
    stickTag;
    dashBtn;
    dashTag;
    editToolbar;
    callbacks;
    activePointerId = null;
    originX = 0;
    originY = 0;
    vecX = 0;
    vecY = 0;
    playing = false;
    forceVisible = null;
    settings = { ...DEFAULT_SETTINGS };
    editMode = false;
    dragTarget = null;
    dragPointerId = null;
    dragOffsetX = 0;
    dragOffsetY = 0;
    onEditChange = null;
    onEditDone = null;
    constructor(callbacks) {
      this.callbacks = callbacks;
      this.styleEl = document.createElement("style");
      this.styleEl.textContent = `
      .chomp-touch-layer {
        position: fixed;
        inset: 0;
        z-index: 450;
        pointer-events: none;
        display: none;
        user-select: none;
        touch-action: none;
      }
      .chomp-touch-layer.visible {
        display: block;
      }
      .chomp-touch-layer.editing {
        display: block;
        z-index: 940;
        pointer-events: auto;
        background: rgba(4, 22, 42, 0.72);
      }
      .chomp-edit-toolbar {
        position: fixed;
        top: max(14px, env(safe-area-inset-top, 14px));
        left: 50%;
        transform: translateX(-50%);
        display: none;
        align-items: center;
        gap: 10px;
        flex-wrap: wrap;
        justify-content: center;
        width: min(94vw, 520px);
        padding: 10px 14px;
        background: linear-gradient(180deg, #9a6032 0%, #6f3f1d 100%);
        border: 4px solid #2e1608;
        border-radius: 16px;
        box-shadow: 0 6px 0 #200e04;
        pointer-events: auto;
        z-index: 950;
      }
      .chomp-touch-layer.editing .chomp-edit-toolbar {
        display: flex;
      }
      .chomp-edit-title {
        font-family: 'LilitaOne', sans-serif;
        font-size: 16px;
        color: #FFE66B;
        text-shadow: 0 2px 0 #2e1608;
        text-align: center;
        flex: 1 1 180px;
      }
      .chomp-edit-btn {
        font-family: 'LilitaOne', sans-serif;
        font-size: 15px;
        color: #fff;
        border: 3px solid #2e1608;
        border-radius: 10px;
        padding: 7px 14px;
        cursor: pointer;
        box-shadow: 0 3px 0 #2e1608;
        text-shadow: 0 1.5px 0 #2e1608;
      }
      .chomp-edit-btn.reset {
        background: linear-gradient(180deg, #3ba8e6 0%, #1b6394 100%);
      }
      .chomp-edit-btn.done {
        background: linear-gradient(180deg, #42e070 0%, #1da849 100%);
      }
      .chomp-joy-base {
        position: fixed;
        left: max(18px, env(safe-area-inset-left, 18px));
        bottom: max(22px, env(safe-area-inset-bottom, 22px));
        --control-radius: 58px;
        width: 116px;
        height: 116px;
        border-radius: 50%;
        background: rgba(11, 42, 74, 0.45);
        border: 4px solid rgba(155, 249, 255, 0.72);
        box-shadow: 0 6px 16px rgba(4, 20, 36, 0.45), inset 0 0 14px rgba(155, 249, 255, 0.25);
        pointer-events: auto;
        touch-action: none;
        display: flex;
        align-items: center;
        justify-content: center;
        transform-origin: center center;
      }
      .chomp-touch-layer.editing .chomp-joy-base {
        cursor: grab;
        border: 4px dashed #FFE65C;
        box-shadow: 0 0 0 4px rgba(255, 230, 92, 0.28), 0 8px 20px rgba(0, 0, 0, 0.5);
      }
      .chomp-joy-knob {
        width: 52px;
        height: 52px;
        border-radius: 50%;
        background: radial-gradient(circle at 35% 30%, #9bf9ff 0%, #2eb7e8 75%);
        border: 3.5px solid #0B2340;
        box-shadow: 0 4px 0 #0B2340;
        transform: translate(0px, 0px);
        pointer-events: none;
      }
      .chomp-dash-btn {
        position: fixed;
        right: max(20px, env(safe-area-inset-right, 20px));
        bottom: max(28px, env(safe-area-inset-bottom, 28px));
        --control-radius: 44px;
        width: 88px;
        height: 88px;
        border-radius: 50%;
        background: linear-gradient(180deg, #42e070 0%, #1da849 100%);
        border: 4px solid #0B2340;
        box-shadow: 0 6px 0 #0B2340, inset 0 4px 0 rgba(255,255,255,0.35);
        font-family: 'LilitaOne', sans-serif;
        font-size: 21px;
        color: #FFFFFF;
        text-shadow: 0 2.5px 0 #0B2340;
        pointer-events: auto;
        touch-action: none;
        cursor: pointer;
        transform-origin: center center;
      }
      .chomp-touch-layer.editing .chomp-dash-btn {
        cursor: grab;
        border: 4px dashed #FFE65C;
        box-shadow: 0 0 0 4px rgba(255, 230, 92, 0.28), 0 6px 0 #0B2340;
      }
      .chomp-dash-btn:active {
        filter: brightness(1.06);
      }
      .chomp-drag-tag {
        display: none;
        position: absolute;
        top: -28px;
        left: 50%;
        transform: translateX(-50%);
        white-space: nowrap;
        padding: 2px 8px;
        border-radius: 999px;
        background: #FFE65C;
        color: #0B2340;
        border: 2px solid #0B2340;
        font-family: 'LilitaOne', sans-serif;
        font-size: 12px;
        pointer-events: none;
      }
      .chomp-touch-layer.editing .chomp-drag-tag {
        display: block;
      }
      @media (max-height: 500px) {
        .chomp-joy-base {
          left: max(14px, env(safe-area-inset-left, 14px));
          bottom: max(12px, env(safe-area-inset-bottom, 12px));
          --control-radius: 48px;
          width: 96px;
          height: 96px;
        }
        .chomp-joy-knob {
          width: 44px;
          height: 44px;
        }
        .chomp-dash-btn {
          right: max(16px, env(safe-area-inset-right, 16px));
          bottom: max(16px, env(safe-area-inset-bottom, 16px));
          --control-radius: 37px;
          width: 74px;
          height: 74px;
          font-size: 18px;
        }
      }
      @media (max-width: 420px) and (orientation: portrait) {
        .chomp-joy-base {
          left: max(14px, env(safe-area-inset-left, 14px));
          bottom: max(18px, env(safe-area-inset-bottom, 18px));
          --control-radius: 54px;
          width: 108px;
          height: 108px;
        }
        .chomp-joy-knob {
          width: 48px;
          height: 48px;
        }
        .chomp-dash-btn {
          right: max(16px, env(safe-area-inset-right, 16px));
          bottom: max(22px, env(safe-area-inset-bottom, 22px));
          --control-radius: 41px;
          width: 82px;
          height: 82px;
          font-size: 19px;
        }
      }
    `;
      document.head.appendChild(this.styleEl);
      this.root = document.createElement("div");
      this.root.className = "chomp-touch-layer";
      this.editToolbar = document.createElement("div");
      this.editToolbar.className = "chomp-edit-toolbar";
      const editTitle = document.createElement("div");
      editTitle.className = "chomp-edit-title";
      editTitle.textContent = "DRAG JOYSTICK & DASH ANYWHERE";
      const resetBtn = document.createElement("button");
      resetBtn.type = "button";
      resetBtn.className = "chomp-edit-btn reset";
      resetBtn.textContent = "RESET";
      const doneBtn = document.createElement("button");
      doneBtn.type = "button";
      doneBtn.className = "chomp-edit-btn done";
      doneBtn.textContent = "SAVE & DONE";
      this.editToolbar.append(editTitle, resetBtn, doneBtn);
      resetBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        this.settings.joystickX = null;
        this.settings.joystickY = null;
        this.settings.dashX = null;
        this.settings.dashY = null;
        this.applyPositionStyles();
        this.onEditChange?.({
          joystickX: null,
          joystickY: null,
          dashX: null,
          dashY: null
        });
      });
      doneBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        this.exitEditMode();
      });
      this.stickBase = document.createElement("div");
      this.stickBase.className = "chomp-joy-base";
      this.stickKnob = document.createElement("div");
      this.stickKnob.className = "chomp-joy-knob";
      this.stickTag = document.createElement("div");
      this.stickTag.className = "chomp-drag-tag";
      this.stickTag.textContent = "DRAG JOYSTICK";
      this.stickBase.append(this.stickKnob, this.stickTag);
      this.dashBtn = document.createElement("button");
      this.dashBtn.type = "button";
      this.dashBtn.className = "chomp-dash-btn";
      this.dashBtn.textContent = "DASH!";
      this.dashTag = document.createElement("div");
      this.dashTag.className = "chomp-drag-tag";
      this.dashTag.textContent = "DRAG DASH";
      this.dashBtn.appendChild(this.dashTag);
      this.root.append(this.editToolbar, this.stickBase, this.dashBtn);
      document.body.appendChild(this.root);
      this.bindEvents();
      this.applyPositionStyles();
    }
    bindEvents() {
      let maxRadius = 28;
      const startDrag = (target, el, e) => {
        this.dragTarget = target;
        this.dragPointerId = e.pointerId;
        el.setPointerCapture?.(e.pointerId);
        const rect = el.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        this.dragOffsetX = e.clientX - cx;
        this.dragOffsetY = e.clientY - cy;
      };
      const moveDrag = (e) => {
        if (!this.editMode || this.dragTarget === null || e.pointerId !== this.dragPointerId) return;
        e.stopPropagation();
        e.preventDefault();
        const vw = Math.max(320, window.innerWidth);
        const vh = Math.max(240, window.innerHeight);
        const cx = e.clientX - this.dragOffsetX;
        const cy = e.clientY - this.dragOffsetY;
        const nx = Math.max(0.08, Math.min(0.92, cx / vw));
        const ny = Math.max(0.14, Math.min(0.92, cy / vh));
        if (this.dragTarget === "stick") {
          this.settings.joystickX = nx;
          this.settings.joystickY = ny;
        } else {
          this.settings.dashX = nx;
          this.settings.dashY = ny;
        }
        this.applyPositionStyles();
      };
      const endDrag = (e) => {
        if (e.pointerId !== this.dragPointerId) return;
        if (this.dragTarget !== null) {
          this.onEditChange?.({
            joystickX: this.settings.joystickX,
            joystickY: this.settings.joystickY,
            dashX: this.settings.dashX,
            dashY: this.settings.dashY
          });
        }
        this.dragTarget = null;
        this.dragPointerId = null;
      };
      this.stickBase.addEventListener("pointerdown", (e) => {
        e.stopPropagation();
        e.preventDefault();
        if (this.editMode) {
          startDrag("stick", this.stickBase, e);
          return;
        }
        this.callbacks.onUnlockAudio?.();
        if (this.activePointerId !== null) return;
        this.activePointerId = e.pointerId;
        this.stickBase.setPointerCapture?.(e.pointerId);
        const rect = this.stickBase.getBoundingClientRect();
        maxRadius = Math.max(28, rect.width * 0.35);
        this.originX = rect.left + rect.width / 2;
        this.originY = rect.top + rect.height / 2;
        this.updateStick(e.clientX, e.clientY, maxRadius);
      });
      this.stickBase.addEventListener("pointermove", (e) => {
        if (this.editMode) {
          moveDrag(e);
          return;
        }
        if (e.pointerId !== this.activePointerId) return;
        e.stopPropagation();
        e.preventDefault();
        this.updateStick(e.clientX, e.clientY, maxRadius);
      });
      const releaseStick = (e) => {
        if (this.editMode) {
          endDrag(e);
          return;
        }
        if (e.pointerId !== this.activePointerId) return;
        e.stopPropagation();
        this.activePointerId = null;
        this.vecX = 0;
        this.vecY = 0;
        this.stickKnob.style.transform = "translate(0px, 0px)";
      };
      this.stickBase.addEventListener("pointerup", releaseStick);
      this.stickBase.addEventListener("pointercancel", releaseStick);
      this.dashBtn.addEventListener("pointerdown", (e) => {
        e.stopPropagation();
        e.preventDefault();
        if (this.editMode) {
          startDrag("dash", this.dashBtn, e);
          return;
        }
        this.callbacks.onUnlockAudio?.();
        this.callbacks.onDash();
      });
      this.dashBtn.addEventListener("pointermove", (e) => {
        if (this.editMode) moveDrag(e);
      });
      this.dashBtn.addEventListener("pointerup", (e) => {
        if (this.editMode) endDrag(e);
      });
      this.dashBtn.addEventListener("pointercancel", (e) => {
        if (this.editMode) endDrag(e);
      });
    }
    updateStick(clientX, clientY, maxRadius) {
      const dx = clientX - this.originX;
      const dy = clientY - this.originY;
      const dist = Math.hypot(dx, dy);
      const clamped = Math.min(dist, maxRadius);
      const ratio = dist > 2 ? clamped / dist : 0;
      const kx = dx * ratio;
      const ky = dy * ratio;
      this.stickKnob.style.transform = `translate(${kx}px, ${ky}px)`;
      this.vecX = kx / maxRadius;
      this.vecY = ky / maxRadius;
    }
    getVector() {
      if (this.editMode) return { x: 0, y: 0 };
      return { x: this.vecX, y: this.vecY };
    }
    applySettings(settings) {
      this.settings = { ...settings };
      this.applyPositionStyles();
      this.refreshVisibility();
    }
    applyPositionStyles() {
      const scale = this.settings.controlsScale || 1;
      const position = (fraction, start, end) => {
        const radius = `var(--control-radius) * ${scale} + 4px`;
        return `clamp(calc(env(safe-area-inset-${start}, 0px) + ${radius}), ${fraction * 100}%, calc(100% - env(safe-area-inset-${end}, 0px) - (${radius})))`;
      };
      if (this.settings.joystickX !== null && this.settings.joystickY !== null) {
        this.stickBase.style.left = position(this.settings.joystickX, "left", "right");
        this.stickBase.style.top = position(this.settings.joystickY, "top", "bottom");
        this.stickBase.style.bottom = "auto";
        this.stickBase.style.right = "auto";
        this.stickBase.style.transformOrigin = "center center";
        this.stickBase.style.transform = `translate(-50%, -50%) scale(${scale})`;
      } else {
        this.stickBase.style.left = "";
        this.stickBase.style.top = "";
        this.stickBase.style.bottom = "";
        this.stickBase.style.right = "";
        this.stickBase.style.transformOrigin = "bottom left";
        this.stickBase.style.transform = `scale(${scale})`;
      }
      if (this.settings.dashX !== null && this.settings.dashY !== null) {
        this.dashBtn.style.left = position(this.settings.dashX, "left", "right");
        this.dashBtn.style.top = position(this.settings.dashY, "top", "bottom");
        this.dashBtn.style.right = "auto";
        this.dashBtn.style.bottom = "auto";
        this.dashBtn.style.transformOrigin = "center center";
        this.dashBtn.style.transform = `translate(-50%, -50%) scale(${scale})`;
      } else {
        this.dashBtn.style.left = "";
        this.dashBtn.style.top = "";
        this.dashBtn.style.right = "";
        this.dashBtn.style.bottom = "";
        this.dashBtn.style.transformOrigin = "bottom right";
        this.dashBtn.style.transform = `scale(${scale})`;
      }
    }
    enterEditMode(onChange, onDone) {
      this.editMode = true;
      this.onEditChange = onChange;
      this.onEditDone = onDone;
      this.activePointerId = null;
      this.vecX = 0;
      this.vecY = 0;
      this.stickKnob.style.transform = "translate(0px, 0px)";
      this.root.classList.add("editing");
      this.refreshVisibility();
    }
    exitEditMode() {
      if (!this.editMode) return;
      this.editMode = false;
      this.dragTarget = null;
      this.dragPointerId = null;
      this.root.classList.remove("editing");
      this.refreshVisibility();
      const doneCb = this.onEditDone;
      this.onEditChange = null;
      this.onEditDone = null;
      doneCb?.();
    }
    isEditing() {
      return this.editMode;
    }
    setPlaying(isPlaying) {
      this.playing = isPlaying;
      if (!isPlaying) {
        this.activePointerId = null;
        this.vecX = 0;
        this.vecY = 0;
        this.stickKnob.style.transform = "translate(0px, 0px)";
      }
      this.refreshVisibility();
    }
    setForceVisible(visible) {
      this.forceVisible = visible;
      this.refreshVisibility();
    }
    refreshVisibility() {
      if (this.editMode) {
        this.root.classList.add("visible");
        return;
      }
      const isTouchOrPortrait = typeof window !== "undefined" && (window.innerHeight > window.innerWidth || window.innerWidth <= 900 || navigator.maxTouchPoints > 0 || window.matchMedia?.("(pointer: coarse)")?.matches) || false;
      let shouldShow;
      if (this.forceVisible !== null) {
        shouldShow = this.forceVisible && this.playing;
      } else if (this.settings.touchMode === "always") {
        shouldShow = this.playing;
      } else if (this.settings.touchMode === "off") {
        shouldShow = false;
      } else {
        shouldShow = this.playing && isTouchOrPortrait;
      }
      this.root.classList.toggle("visible", shouldShow);
    }
    destroy() {
      this.root.remove();
      this.styleEl.remove();
    }
  };

  // src/scenes/ReefScene.ts
  var bossAttackHints = {
    laser_beam: "Dodge the sweeping beam",
    shield_jaw_dash: "Leave the charge lane",
    starburst_spikes: "Swim between the spines",
    zigzag_ambush: "Clear the marked path",
    electric_ink_coils: "Dodge the shock and ink",
    shockwave_jaw_charge: "Dash clear of the shockwave",
    ice_ram_shards: "Keep clear of splitting ice",
    toxic_sludge_lob: "Dodge the falling sludge",
    tentacle_ink_sweep: "Swim between the ink arms",
    razorfin_multiphase: "Grab a stun orb",
    feather_volley: "Dodge the feather volleys",
    crystal_fan: "Watch for splitting crystals",
    kraken_crosscurrent: "Slip between the tide waves"
  };
  var ReefScene = class _ReefScene extends import_phaser9.default.Scene {
    screen = "title";
    victory = false;
    isPaused = false;
    currentLevel = CAMPAIGN_LEVELS[0];
    // Background parallax layers, Day-Night Cycle & Breach Sky Zone
    farBg;
    midBg;
    skyBgGfx;
    waveLineGfx;
    seabedGfx;
    seabedCausticsGfx;
    animatedFloraGfx;
    reefPlants = [];
    seabedFlora = [];
    dayNightTintRect;
    biolumeCoralsGfx;
    biolumeCoralSprites = [];
    thermalPlumeGfx;
    planktonParticles = [];
    timeOfDay = 0.14;
    // 0..1 cycle: 0-0.44 day, 0.44-0.68 sunset, 0.68-1.0 night
    dayPhase = "day";
    nightFactor = 0;
    inkOverlayGfx;
    inkBlotchSprites = [];
    shipwreckProps = [];
    sunRaysGfx;
    ambientBubbles = [];
    // Player state
    player;
    playerEvoFx;
    playerEvoActive = false;
    playerHat;
    shieldBubble;
    shieldBubbleImg;
    prewarmedBiomeRoster = [];
    playerKinematics = createSwimKinematics(0);
    playerVx = 0;
    playerVy = 0;
    facingRight = true;
    playerBaseScale = 0.28;
    flipSquashTimer = 0;
    chompingTimer = 0;
    chompPopTimer = 0;
    equippedSkinTint = 16777215;
    equippedHatFrame = -1;
    equippedHatId = "hat_none";
    equippedCosmeticKey = null;
    activeSkinAssets = {
      swimTexKey: "player_swim",
      swimAnimKey: "player-swim",
      chompTexKey: "player_chomp",
      chompAnimKey: "player-chomp",
      frameScaleMult: 1
    };
    equippedTrail = "bubbles";
    swimTrailTimer = 0;
    // Water-Breaching & Sky-Drop Respawn state
    airborne = false;
    airSpin = 0;
    skyDropping = false;
    skyDropSplashed = false;
    breachHintCooldown = 0;
    skyPearlTimer = 0;
    // Maldivian Status Effects (Shock, Poison, Ink Blind) & Chest Snap Stun
    shockTimer = 0;
    poisonTimer = 0;
    inkTimer = 0;
    poisonBubbleTimer = 0;
    chestStunTimer = 0;
    // Speech Bubbles
    speechBubbles = [];
    playerBubbleCooldown = 0;
    npcBubbleTimer = 2.8;
    // Dash / Powerup / Combat state
    dashTimer = 0;
    dashCooldown = 0;
    invulnTimer = 0;
    hurtBlinkTimer = 0;
    frenzyTimer = 0;
    megaJawTimer = 0;
    hasShield = false;
    trailTimer = 0;
    // Progression, Combo & Bonus Rounds
    score = 0;
    highScore = 0;
    bestCombo = 1;
    lives = MAX_LIVES;
    tier = 0;
    growth = 0;
    combo = 0;
    comboTimer = 0;
    frenzyMeter = 0;
    fishEaten = 0;
    levelPearlsEarned = 0;
    levelGrowthPearlsEarned = 0;
    bonusTimer = 0;
    bonusPearlSpawnTimer = 0;
    // Level 1 Interactive Tutorial state (0: Swim, 1: Eat & Grow, 2: Dash, 3: Watch Out, 4: Done)
    tutorialActive = false;
    tutorialStep = 4;
    tutorialStepTimer = 0;
    tutorialCompleteDelay = 0;
    tutorialDistMoved = 0;
    tutorialPrevX = 0;
    tutorialPrevY = 0;
    tutorialDashed = false;
    tutorialPredatorSpawned = false;
    // Boss Fight state
    boss = null;
    mission = null;
    marker;
    captive;
    bossDefeated = false;
    stunOrbs = [];
    bossProjectiles = [];
    // End-of-level Mermaid Bonus Sequence state
    mermaidActive = false;
    mermaidVisual = null;
    mermaidTimer = 0;
    mermaidDropTimer = 0;
    mermaidBaseY = 480;
    mermaidStartX = 0;
    mermaidEndX = 0;
    mermaidPrevY = 480;
    // Entities
    companion = null;
    bedOutcrops = [];
    fishes = [];
    clams = [];
    pearlChests = [];
    whirlpools = [];
    submarines = [];
    depthCharges = [];
    swoopers = [];
    powerups = [];
    pearls = [];
    // Spawners & Mode State
    gameMode = "campaign";
    activeDaily = null;
    endlessWave = 1;
    endlessWaveKills = 0;
    endlessWaveTarget = 13;
    difficultyProfile = getDifficultyProfile(CAMPAIGN_LEVELS[0], "campaign", 1);
    megaJawSpawnCooldown = 0;
    stateSyncAccum = 0;
    fishSpawnTimer = 0;
    whirlpoolSpawnTimer = 7.5;
    subSpawnTimer = 9.5;
    swooperSpawnTimer = 2.5;
    powerupSpawnTimer = 6.5;
    // Input
    pointerActive = false;
    pointerScreenX = 0;
    pointerScreenY = 0;
    cursors;
    keyW;
    keyA;
    keyS;
    keyD;
    keySpace;
    gamepadDashPrev = false;
    // Systems
    bgCamera;
    uiCamera;
    hud;
    shop;
    fishDex;
    evolution;
    guide;
    dailyOverlay;
    settingsOverlay;
    cutscene;
    pendingSkyDropAfterCutscene = false;
    touchControls;
    audio;
    evoBonuses = computeEvolutionBonuses([EVOLUTION_ROOT_ID]);
    saveData = {
      ...DEFAULT_SAVE,
      levelBestScores: {},
      levelStars: {},
      ownedItems: [...DEFAULT_SAVE.ownedItems],
      discoveredFish: [...DEFAULT_SAVE.discoveredFish],
      discoveredVariants: [...DEFAULT_SAVE.discoveredVariants],
      unlockedEvolutions: [...DEFAULT_SAVE.unlockedEvolutions],
      settings: { ...DEFAULT_SETTINGS }
    };
    unsubAutoSave = null;
    resizeHandler = null;
    preRenderHandler = null;
    qualityChangeHandler = null;
    // Mobile Performance & Adaptive Throttling
    envGfxTimer = 0;
    floraGfxTimer = 0;
    evoFxTimer = 0;
    activeScorePopups = 0;
    perfLowFrames = 0;
    perfWarmupTimer = 1.5;
    planktonHidden = false;
    constructor() {
      super("ReefScene");
    }
    create() {
      wasmEnsureFxTextures(this);
      this.screen = "title";
      this.victory = false;
      this.isPaused = false;
      this.currentLevel = CAMPAIGN_LEVELS[0];
      this.facingRight = true;
      this.playerVx = 0;
      this.playerVy = 0;
      this.score = 0;
      this.lives = MAX_LIVES;
      this.tier = 0;
      this.growth = 0;
      this.combo = 0;
      this.comboTimer = 0;
      this.frenzyMeter = 0;
      this.fishEaten = 0;
      this.levelPearlsEarned = 0;
      this.levelGrowthPearlsEarned = 0;
      this.bonusTimer = 0;
      this.tutorialActive = false;
      this.tutorialStep = 4;
      this.tutorialStepTimer = 0;
      this.tutorialCompleteDelay = 0;
      this.tutorialDistMoved = 0;
      this.tutorialDashed = false;
      this.tutorialPredatorSpawned = false;
      this.dashTimer = 0;
      this.dashCooldown = 0;
      this.invulnTimer = 0;
      this.hurtBlinkTimer = 0;
      this.frenzyTimer = 0;
      this.megaJawTimer = 0;
      this.hasShield = false;
      this.flipSquashTimer = 0;
      this.chompingTimer = 0;
      this.chompPopTimer = 0;
      this.airborne = false;
      this.airSpin = 0;
      this.skyDropping = false;
      this.skyDropSplashed = false;
      this.breachHintCooldown = 0;
      this.shockTimer = 0;
      this.poisonTimer = 0;
      this.inkTimer = 0;
      this.poisonBubbleTimer = 0;
      this.chestStunTimer = 0;
      this.playerBubbleCooldown = 0;
      this.npcBubbleTimer = 2.5;
      this.boss = null;
      this.bossDefeated = false;
      this.stunOrbs = [];
      this.bossProjectiles = [];
      ensureCosmeticsAtlas(this);
      this.mermaidActive = false;
      this.mermaidVisual = null;
      this.mermaidTimer = 0;
      this.fishes = [];
      this.clams = [];
      this.pearlChests = [];
      this.speechBubbles = [];
      this.whirlpools = [];
      this.submarines = [];
      this.depthCharges = [];
      this.swoopers = [];
      this.swooperSpawnTimer = 2.5;
      this.powerups = [];
      this.pearls = [];
      this.saveData = {
        ...DEFAULT_SAVE,
        levelBestScores: {},
        levelStars: {},
        ownedItems: [...DEFAULT_SAVE.ownedItems],
        discoveredFish: [...DEFAULT_SAVE.discoveredFish],
        discoveredVariants: [...DEFAULT_SAVE.discoveredVariants],
        unlockedEvolutions: [...DEFAULT_SAVE.unlockedEvolutions],
        settings: { ...DEFAULT_SETTINGS }
      };
      this.evoBonuses = computeEvolutionBonuses(this.saveData.unlockedEvolutions);
      this.playerKinematics = createSwimKinematics(0);
      this.timeOfDay = 0.14;
      this.dayPhase = "day";
      this.nightFactor = 0;
      this.planktonParticles = [];
      this.seabedFlora = [];
      this.shipwreckProps = [];
      this.ambientBubbles = [];
      this.pointerActive = false;
      this.envGfxTimer = 0;
      this.floraGfxTimer = 0;
      this.evoFxTimer = 0;
      this.activeScorePopups = 0;
      this.perfLowFrames = 0;
      this.perfWarmupTimer = 1.5;
      this.planktonHidden = false;
      configureFishRigAtlas(isMobileDevice() || isLowEndDevice());
      this.cameras.main.setBounds(0, 0, WORLD_WIDTH, WORLD_HEIGHT);
      this.bgCamera = this.cameras.add(0, 0, this.scale.width, this.scale.height);
      this.bgCamera.setScroll(0, 0);
      this.bgCamera.setZoom(1);
      this.bgCamera.inputEnabled = false;
      this.uiCamera = this.cameras.add(0, 0, this.scale.width, this.scale.height);
      this.uiCamera.setScroll(0, 0);
      this.uiCamera.setZoom(1);
      this.cameras.cameras = [this.bgCamera, this.cameras.main, this.uiCamera];
      const bgMask = this.cameras.main.id | this.uiCamera.id;
      const worldMask2 = this.bgCamera.id | this.uiCamera.id;
      const uiMask = this.cameras.main.id | this.bgCamera.id;
      this.preRenderHandler = () => {
        const list = this.children.list;
        for (let i = 0; i < list.length; i++) {
          const obj = list[i];
          if (!obj.data) {
            obj.cameraFilter = worldMask2;
          } else {
            const dataList = obj.data.list;
            if (dataList.screenBG) obj.cameraFilter = bgMask;
            else if (dataList.screenUI) obj.cameraFilter = uiMask;
            else obj.cameraFilter = worldMask2;
          }
        }
      };
      this.events.on(import_phaser9.default.Scenes.Events.PRE_RENDER, this.preRenderHandler);
      this.buildEnvironment();
      this.inkOverlayGfx = this.add.graphics().setScrollFactor(0).setDepth(480).setVisible(false).setData("screenUI", true);
      this.inkBlotchSprites = [];
      for (let i = 0; i < 5; i++) {
        const blotch = this.add.image(0, 0, "fx_wasm_ink_blotch").setScrollFactor(0).setDepth(480).setVisible(false).setData("screenUI", true);
        this.inkBlotchSprites.push(blotch);
      }
      this.marker = this.add.graphics().setDepth(127);
      this.captive = this.add.image(0, 0, "minnow").setDepth(128).setVisible(false);
      this.playerEvoFx = this.add.graphics().setDepth(119);
      this.player = this.add.sprite(WORLD_WIDTH * 0.5, WORLD_HEIGHT * 0.48, "player_swim", 2).setDepth(120).setOrigin(0.5, 0.5);
      this.player.play("player-swim");
      this.updatePlayerScale();
      this.playerHat = this.add.image(this.player.x, this.player.y, "hats", 0).setDepth(122).setOrigin(0.5, 0.5).setVisible(false);
      this.shieldBubble = this.add.graphics().setDepth(125).setVisible(false);
      this.shieldBubbleImg = this.add.image(this.player.x, this.player.y, "fx_wasm_shield_bubble").setDepth(125).setVisible(false);
      this.cameras.main.startFollow(this.player, true, 0.08, 0.08);
      this.cameras.main.centerOn(this.player.x, this.player.y);
      this.audio = new AudioManager(this, this.saveData.muted);
      loadSaveData().then((loaded) => {
        if (!this.sys || !this.sys.isActive()) return;
        const alreadyPlaying = this.screen === "playing";
        if (alreadyPlaying) {
          this.saveData = {
            ...loaded,
            pearls: loaded.pearls + this.levelPearlsEarned,
            growthPearls: (loaded.growthPearls ?? 0) + this.levelGrowthPearlsEarned
          };
        } else {
          this.saveData = loaded;
        }
        this.evoBonuses = computeEvolutionBonuses(this.saveData.unlockedEvolutions);
        this.highScore = Math.max(this.highScore, this.saveData.highScore);
        this.bestCombo = Math.max(this.bestCombo, this.saveData.bestCombo);
        if (this.audio.isMuted() !== this.saveData.muted) {
          this.audio.toggleMute();
        }
        const qMode = this.saveData.settings?.qualityMode ?? "auto";
        setGraphicsQualityMode(qMode);
        configureFishRigAtlas(qMode === "fast" || isMobileDevice() || isLowEndDevice());
        this.applyPlayerCustomization();
        this.hud?.setMutedVisual(this.audio.isMuted());
        this.shop?.updateSave(this.saveData);
        this.fishDex?.updateSave(this.saveData);
        this.evolution?.updateSave(this.saveData);
        this.dailyOverlay?.updateSave(this.saveData);
        this.settingsOverlay?.updateSave(this.saveData);
        this.touchControls?.applySettings(this.saveData.settings ?? DEFAULT_SETTINGS);
        this.updateParticleVisibility();
        this.applyGameplayCameraZoom();
        if (this.screen === "title" || this.screen === "map") {
          this.hud?.setScreen(this.screen, this.saveData);
        }
      });
      this.unsubAutoSave = registerAutoSave(() => ({
        ...this.saveData,
        schemaVersion: 8,
        highScore: Math.max(this.highScore, this.score),
        bestCombo: this.bestCombo,
        muted: this.audio.isMuted(),
        settings: { ...this.saveData.settings ?? DEFAULT_SETTINGS }
      }));
      this.hud = new HudOverlay(
        this,
        {
          onOpenMap: () => this.openMap(),
          onOpenShop: () => this.openShop(),
          onOpenFishDex: () => this.openFishDex(),
          onOpenEvolution: () => this.openEvolution(),
          onOpenGuide: () => this.openGuide(),
          onOpenDaily: () => this.openDaily(),
          onStartEndless: () => this.startEndlessSurvival(),
          onOpenSettings: () => this.openSettings(),
          onStartLevel: (levelId) => this.startGame(levelId),
          onBackToTitle: () => this.openTitle(),
          onNextLevel: () => {
            if (isPathDotLevelId(this.currentLevel.id)) {
              const parentId = getPathDotParentLevelId(this.currentLevel.id);
              const dotIdx = getPathDotIndex(this.currentLevel.id);
              if (dotIdx < PATH_DOTS_PER_SEGMENT) {
                this.startGame(getPathDotLevelId(parentId, dotIdx + 1), true);
                return;
              }
              const nextMain = Math.min(MAIN_LEVEL_COUNT, parentId + 1);
              if (nextMain <= this.saveData.unlockedLevel) {
                this.startGame(nextMain);
                return;
              }
              this.openMap();
              return;
            }
            const nextId = Math.min(MAIN_LEVEL_COUNT, this.currentLevel.id + 1);
            this.startGame(nextId);
          },
          onReplayLevel: () => {
            if (this.gameMode === "daily") {
              this.startDailyChallenge(this.activeDaily ?? getDailyChallenge());
            } else if (this.gameMode === "endless") {
              this.startEndlessSurvival();
            } else {
              this.startGame(this.currentLevel.id, true);
            }
          },
          onToggleMute: () => {
            const muted = this.audio.toggleMute();
            this.saveRecords();
            this.settingsOverlay?.updateSave(this.saveData);
            return muted;
          }
        },
        this.audio.isMuted()
      );
      this.hud.setScreen("title", this.saveData);
      this.load.maxParallelDownloads = 2;
      this.hud.preloadAllMapBackgrounds();
      this.preloadExtraSpritesInBackground();
      this.shop = new ShopOverlay(this.saveData, {
        onClose: () => {
          this.audio.playClick();
          this.hud.setScreen(this.screen, this.saveData);
          this.syncWindowState();
        },
        onPurchaseOrEquip: (item) => this.handleShopPurchaseOrEquip(item),
        onRenameFish: (newName) => {
          this.audio.playClick();
          this.setFishName(newName);
        }
      });
      this.fishDex = new FishDexOverlay(this.saveData, () => {
        this.audio.playClick();
        this.syncWindowState();
      });
      this.evolution = new EvolutionOverlay(this.saveData, {
        onClose: () => {
          this.audio.playClick();
          this.hud.setScreen(this.screen, this.saveData);
          this.syncWindowState();
        },
        onUnlockNode: (node) => this.handleUnlockEvolution(node),
        onSelectForm: (formId) => this.handleSelectEvolutionForm(formId)
      });
      this.guide = new GuideOverlay(() => {
        this.audio.playClick();
        this.syncWindowState();
      });
      this.dailyOverlay = new DailyChallengeOverlay(this.saveData, {
        onClose: () => {
          this.audio.playClick();
          this.syncWindowState();
        },
        onStartDaily: (daily) => this.startDailyChallenge(daily)
      });
      this.settingsOverlay = new SettingsOverlay(this.saveData, {
        onClose: () => {
          this.audio.playClick();
          this.isPaused = false;
          this.syncWindowState();
        },
        onUpdateSettings: (next) => {
          this.saveData.settings = { ...next };
          setGraphicsQualityMode(next.qualityMode ?? "auto");
          this.touchControls?.applySettings(this.saveData.settings);
          this.updateParticleVisibility();
          this.applyGameplayCameraZoom();
          this.saveRecords();
        },
        onEnterLayoutEditor: () => {
          this.audio.playClick();
          this.settingsOverlay.close(false);
          this.touchControls.enterEditMode(
            (patch) => {
              const current = this.saveData.settings ?? DEFAULT_SETTINGS;
              this.saveData.settings = { ...current, ...patch };
              this.settingsOverlay.updateSave(this.saveData);
              this.saveRecords();
            },
            () => {
              this.audio.playClick();
              this.settingsOverlay.open(this.saveData);
            }
          );
        },
        onToggleMute: () => {
          const muted = this.audio.toggleMute();
          this.hud?.setMutedVisual(muted);
          this.saveRecords();
          return muted;
        }
      });
      this.cutscene = new StoryCutsceneOverlay({
        onComplete: () => this.beginActiveGameplay(this.pendingSkyDropAfterCutscene),
        onClickSfx: () => this.audio.playClick()
      });
      this.touchControls = new TouchControlsOverlay({
        onDash: () => {
          if (this.screen === "playing" && !this.isAnyModalOpen()) {
            this.triggerDash();
          }
        },
        onUnlockAudio: () => this.audio.unlockAndStartMusic()
      });
      this.touchControls.applySettings(this.saveData.settings ?? DEFAULT_SETTINGS);
      this.applyPlayerCustomization();
      this.setupInput();
      this.seedInitialFish();
      this.resizeHandler = (gameSize) => {
        this.handleResize(gameSize.width, gameSize.height);
      };
      this.scale.on("resize", this.resizeHandler);
      this.handleResize(this.scale.width, this.scale.height);
      this.qualityChangeHandler = () => {
        if (!this.sys || !this.sys.isActive()) return;
        this.envGfxTimer = 0;
        this.floraGfxTimer = 0;
        this.updateParticleVisibility();
        this.handleResize(this.scale.width, this.scale.height);
      };
      window.addEventListener("chomp:quality-changed", this.qualityChangeHandler);
      this.registerWindowGame();
      this.events.once("shutdown", () => {
        if (this.preRenderHandler) {
          this.events.off(import_phaser9.default.Scenes.Events.PRE_RENDER, this.preRenderHandler);
          this.preRenderHandler = null;
        }
        if (this.resizeHandler) {
          this.scale.off("resize", this.resizeHandler);
          this.resizeHandler = null;
        }
        if (this.qualityChangeHandler) {
          window.removeEventListener("chomp:quality-changed", this.qualityChangeHandler);
          this.qualityChangeHandler = null;
        }
        if (this.unsubAutoSave) {
          this.unsubAutoSave();
          this.unsubAutoSave = null;
        }
        this.hud?.destroy();
        this.cutscene?.destroy();
        this.shop?.destroy();
        this.fishDex?.destroy();
        this.evolution?.destroy();
        this.guide?.destroy();
        this.dailyOverlay?.destroy();
        this.settingsOverlay?.destroy();
        this.touchControls?.destroy();
        this.audio.destroy();
      });
    }
    preloadExtraSpritesInBackground() {
      let queued = false;
      const clips = Object.entries(swimClips_default);
      this.time.addEvent({
        delay: 135,
        repeat: clips.length - 1,
        callback: () => {
          const [key, clip] = clips.shift();
          if (this.textures.exists("swim-" + key)) return;
          this.load.spritesheet("swim-" + key, "assets/swim/" + key + ".webp", {
            frameWidth: clip.width,
            frameHeight: clip.height
          });
          if (!this.load.isLoading()) this.load.start();
        }
      });
      for (const meta of Object.values(EXTRA_FISH_SPRITES)) {
        if (!this.textures.exists(meta.textureKey)) {
          this.load.image(meta.textureKey, meta.iconFile);
          queued = true;
        }
      }
      const deferredSprites = [
        ["mermaid_majestic", "assets/sprites/mermaid_majestic.png"],
        ["submarine", "assets/sprites/submarine.png"],
        ["depth_charge", "assets/sprites/depth_charge.png"],
        ["boss_sub", "assets/sprites/boss_sub.png"],
        ["boss_tyrant", "assets/sprites/boss_tyrant.png"]
      ];
      for (const [key, path] of deferredSprites) {
        if (!this.textures.exists(key)) {
          this.load.image(key, path);
          queued = true;
        }
      }
      if (queued) {
        this.load.start();
      }
    }
    setFishName(rawName) {
      const clean = sanitizeFishName(rawName);
      this.saveData.fishName = clean;
      this.saveRecords();
      this.shop?.updateSave(this.saveData);
      this.hud?.applySkinPreview(this.saveData);
      if (this.screen === "map") {
        this.hud?.refreshMapData(this.saveData);
      }
      this.syncWindowState();
    }
    buildEnvironment() {
      const viewW = this.scale.width;
      const viewH = this.scale.height;
      this.farBg = this.add.tileSprite(0, 0, viewW, viewH, "reef_far").setOrigin(0, 0).setScrollFactor(0).setDepth(0).setData("screenBG", true);
      this.skyBgGfx = this.add.graphics().setDepth(8).setVisible(false);
      this.drawSkyZone();
      this.waveLineGfx = this.add.graphics().setDepth(126).setVisible(false);
      this.sunRaysGfx = this.add.graphics().setScrollFactor(0).setDepth(6).setData("screenBG", true);
      this.midBg = this.add.tileSprite(0, viewH, viewW, 380, "reef_mid").setOrigin(0, 1).setScrollFactor(0).setDepth(15).setData("screenBG", true);
      for (let i = 0; i < 2; i++) {
        const ship = this.add.image(560 + i * 1080, WORLD_HEIGHT - 130, "shipwreck_prop").setScale(0.95).setFlipX(i % 2 === 1).setDepth(18).setVisible(false);
        this.shipwreckProps.push(ship);
      }
      this.seabedGfx = this.add.graphics().setDepth(50);
      this.seabedCausticsGfx = this.add.graphics().setDepth(51);
      this.animatedFloraGfx = this.add.graphics().setDepth(55);
      this.drawSandySeabed();
      this.bedOutcrops = [160, 388, 760, 1135, 1400, 1910, 2120].map((x, i) => this.add.image(x, this.getSeabedY(x) + (i % 2 ? 6 : 16), "bed-coral").setOrigin(0.5, 0.94).setDepth(i % 2 ? 49 : 52).setFlipX(i % 3 === 0));
      this.dressSeabed(1);
      this.buildSeabedFlora();
      this.biolumeCoralsGfx = this.add.graphics().setDepth(58);
      this.biolumeCoralSprites = [];
      const glowPalette = [5896447, 13728511, 7077786, 16743129];
      for (let i = 0; i < 12; i++) {
        const cx = 130 + i * 182;
        const cy = this.getSeabedY(cx) + 4 - i % 3 * 10;
        const col = glowPalette[i % glowPalette.length];
        const s = this.add.image(cx, cy, "fx_wasm_glow_soft").setDepth(58).setTint(col).setVisible(false);
        this.biolumeCoralSprites.push(s);
      }
      this.thermalPlumeGfx = this.add.graphics().setDepth(24).setVisible(false);
      const mobile = isMobileDevice();
      const planktonCount = mobile ? 18 : 32;
      const planktonColors = [7077866, 8188671, 13733119, 10420144, 16770667];
      for (let i = 0; i < planktonCount; i++) {
        const dot = this.add.circle(
          import_phaser9.default.Math.Between(40, WORLD_WIDTH - 40),
          import_phaser9.default.Math.Between(WATER_SURFACE_Y + 40, WORLD_HEIGHT - 50),
          import_phaser9.default.Math.FloatBetween(2.5, 5.5),
          planktonColors[i % planktonColors.length],
          0
        ).setDepth(130).setVisible(false);
        this.planktonParticles.push({
          dot,
          vx: import_phaser9.default.Math.FloatBetween(-16, 16),
          vy: import_phaser9.default.Math.FloatBetween(-14, -4),
          phase: import_phaser9.default.Math.FloatBetween(0, Math.PI * 2)
        });
      }
      this.dayNightTintRect = this.add.rectangle(0, 0, viewW, viewH, 464184, 0).setOrigin(0, 0).setScrollFactor(0).setDepth(280).setData("screenUI", true);
      const bubbleCount = mobile ? 14 : 22;
      for (let i = 0; i < bubbleCount; i++) {
        const b = this.add.image(
          import_phaser9.default.Math.Between(60, WORLD_WIDTH - 60),
          import_phaser9.default.Math.Between(WATER_SURFACE_Y, WORLD_HEIGHT - 40),
          "fx_bubble"
        ).setScale(import_phaser9.default.Math.FloatBetween(0.22, 0.65)).setAlpha(import_phaser9.default.Math.FloatBetween(0.25, 0.58)).setDepth(25);
        this.ambientBubbles.push({
          img: b,
          vy: import_phaser9.default.Math.FloatBetween(28, 68),
          sway: import_phaser9.default.Math.FloatBetween(12, 32),
          phase: import_phaser9.default.Math.FloatBetween(0, Math.PI * 2)
        });
      }
      this.updateParticleVisibility();
    }
    updateParticleVisibility() {
      const fast = isFastPerformanceMode();
      const limit = fast ? Math.ceil(this.ambientBubbles.length * 0.55) : this.ambientBubbles.length;
      for (let i = 0; i < this.ambientBubbles.length; i++) {
        this.ambientBubbles[i].img.setVisible(i < limit);
      }
    }
    getSeabedY(x) {
      return WORLD_HEIGHT - 74 + Math.sin(x * 52e-4) * 14 + Math.cos(x * 0.0135 + 1.1) * 7;
    }
    drawSandySeabed() {
      const g = this.seabedGfx;
      g.clear();
      const step = 32;
      const pts = [];
      for (let x = -step; x <= WORLD_WIDTH + step; x += step) {
        pts.push({ x, y: this.getSeabedY(x) });
      }
      const seabedBottom = WORLD_HEIGHT + 900;
      g.fillStyle(14264407, 0.94);
      g.beginPath();
      g.moveTo(-step, seabedBottom);
      for (const p of pts) {
        g.lineTo(p.x, p.y - 11 + Math.sin(p.x * 9e-3 + 2.2) * 6);
      }
      g.lineTo(WORLD_WIDTH + step, seabedBottom);
      g.closePath();
      g.fillPath();
      g.lineStyle(1.5, 12429182, 0.7);
      g.beginPath();
      for (let i = 0; i < pts.length; i++) {
        const p = pts[i];
        const ry = p.y - 11 + Math.sin(p.x * 9e-3 + 2.2) * 6;
        if (i === 0) g.moveTo(p.x, ry);
        else g.lineTo(p.x, ry);
      }
      g.strokePath();
      g.fillStyle(15912062, 1);
      g.beginPath();
      g.moveTo(-step, seabedBottom);
      for (const p of pts) {
        g.lineTo(p.x, p.y);
      }
      g.lineTo(WORLD_WIDTH + step, seabedBottom);
      g.closePath();
      g.fillPath();
      g.fillStyle(14856541, 0.88);
      g.beginPath();
      g.moveTo(-step, seabedBottom);
      for (const p of pts) {
        g.lineTo(p.x, p.y + 24 + Math.sin(p.x * 0.011 + 0.7) * 5);
      }
      g.lineTo(WORLD_WIDTH + step, seabedBottom);
      g.closePath();
      g.fillPath();
      g.fillStyle(13210178, 0.85);
      g.beginPath();
      g.moveTo(-step, seabedBottom);
      for (const p of pts) {
        g.lineTo(p.x, p.y + 52 + Math.cos(p.x * 9e-3) * 4);
      }
      g.lineTo(WORLD_WIDTH + step, seabedBottom);
      g.closePath();
      g.fillPath();
      g.lineStyle(6, 16773826, 0.72);
      g.beginPath();
      for (let i = 0; i < pts.length; i++) {
        const p = pts[i];
        if (i === 0) g.moveTo(p.x, p.y + 4);
        else g.lineTo(p.x, p.y + 4);
      }
      g.strokePath();
      for (let x = 55; x < WORLD_WIDTH - 40; x += 92) {
        const sy = this.getSeabedY(x);
        const rippleY = sy + 18 + x * 13 % 34;
        const rippleW = 24 + x * 7 % 26;
        g.lineStyle(2.5, 13078332, 0.55);
        g.beginPath();
        g.moveTo(x - rippleW * 0.5, rippleY);
        g.lineTo(x, rippleY + 4);
        g.lineTo(x + rippleW * 0.5, rippleY);
        g.strokePath();
        g.lineStyle(2, 16774092, 0.45);
        g.beginPath();
        g.moveTo(x - rippleW * 0.42, rippleY - 3);
        g.lineTo(x, rippleY + 1);
        g.lineTo(x + rippleW * 0.42, rippleY - 3);
        g.strokePath();
        if (x % 184 < 92) {
          const px = x + 36;
          const py = sy + 28 + x * 17 % 24;
          const prx = 7 + x * 3 % 5;
          const pry = 4.2 + x * 5 % 3;
          g.fillStyle(11896404, 0.9);
          g.fillEllipse(px, py, prx * 2, pry * 2);
          g.fillStyle(16771e3, 0.55);
          g.fillEllipse(px - prx * 0.25, py - pry * 0.25, prx * 0.9, pry * 0.7);
          g.lineStyle(2, 1055802, 0.85);
          g.strokeEllipse(px, py, prx * 2, pry * 2);
        }
        g.fillStyle(12090932, 0.42);
        g.fillCircle(x + 14, sy + 12 + x * 11 % 28, 2.1);
        g.fillCircle(x - 18, sy + 30 + x * 19 % 22, 1.8);
      }
      g.lineStyle(1.8, 9928279, 0.75);
      g.beginPath();
      for (let i = 0; i < pts.length; i++) {
        const p = pts[i];
        if (i === 0) g.moveTo(p.x, p.y);
        else g.lineTo(p.x, p.y);
      }
      g.strokePath();
    }
    buildSeabedFlora() {
      const clearXs = [580, 930, 1620, 1705];
      const items = buildSeabedFloraItems(
        WORLD_WIDTH,
        (x) => this.getSeabedY(x),
        clearXs
      );
      this.seabedFlora = items.filter((item) => item.kind === "brain_coral");
      this.reefPlants = items.filter((item) => item.kind !== "brain_coral").map((item, i) => {
        const row = item.kind === "sea_anemone" ? 1 : item.kind === "lush_kelp" ? i % 2 ? 3 : 0 : 2;
        const height = import_phaser9.default.Math.Clamp(item.height * 1.45, 44, 125);
        const sprite = this.add.image(item.x, item.baseY, "living-reef", row * 8).setOrigin(0.5, 0.97).setDepth(55).setFlipX(i % 3 === 0).setScale(height / 177);
        return { sprite, row, phase: item.phase };
      });
      wasmSyncFlora(this.seabedFlora);
    }
    drawSkyZone() {
      const g = this.skyBgGfx;
      g.clear();
      g.fillGradientStyle(4834047, 4834047, 12777215, 12777215, 1);
      g.fillRect(0, SKY_TOP_Y - 600, WORLD_WIDTH, WATER_SURFACE_Y - (SKY_TOP_Y - 600));
      g.fillStyle(16773494, 0.42);
      g.fillCircle(WORLD_WIDTH * 0.5, SKY_TOP_Y + 95, 96);
      g.fillStyle(16769095, 1);
      g.fillCircle(WORLD_WIDTH * 0.5, SKY_TOP_Y + 95, 58);
      g.fillStyle(16777215, 0.92);
      for (let cx = 180; cx < WORLD_WIDTH; cx += 360) {
        const cy = SKY_TOP_Y + 110 + cx / 360 % 2 * 44;
        g.fillCircle(cx, cy, 34);
        g.fillCircle(cx + 32, cy - 10, 42);
        g.fillCircle(cx + 68, cy, 32);
        g.fillRoundedRect(cx - 24, cy - 4, 114, 34, 16);
      }
    }
    dressSeabed(mapId) {
      const beds = mapId === 2 || mapId === 4 ? ["grass", "sandstone"] : [5, 7, 8, 9, 10, 11].includes(mapId) ? ["sponge", "sandstone"] : mapId === 12 ? ["sandstone", "coral"] : ["coral", "grass", "sandstone"];
      this.bedOutcrops.forEach((rock, i) => {
        rock.setTexture("bed-" + beds[i % beds.length]);
        rock.setScale((162 + i * 41 % 110) / rock.width);
        rock.setTint(i % 2 ? 10867658 : 16777215);
      });
    }
    applyBiomeTheme(level) {
      this.dressSeabed(level.mapId);
      if (this.textures.exists(level.bgTextureKey)) {
        this.farBg.setTexture(level.bgTextureKey);
      } else {
        const key = level.bgTextureKey;
        const url = `assets/backgrounds/${key}.png`;
        this.load.image(key, url);
        this.load.once(`filecomplete-image-${key}`, () => {
          if (this.currentLevel.bgTextureKey === key && this.farBg?.active) {
            this.farBg.setTexture(key);
          }
        });
        if (!this.load.isLoading()) {
          this.load.start();
        }
      }
      this.farBg.setTint(level.farTint);
      this.midBg.setTint(level.midTint).setAlpha(level.midAlpha);
      for (const b of this.ambientBubbles) {
        b.img.setTint(level.bubbleTint);
      }
      const showShip = Boolean(level.hasShipwreckProp);
      for (const ship of this.shipwreckProps) {
        ship.setVisible(showShip);
      }
      this.thermalPlumeGfx.setVisible(Boolean(level.hasThermalVents));
      const allowBreach = Boolean(level.allowBreach);
      this.skyBgGfx.setVisible(allowBreach);
      this.waveLineGfx.setVisible(allowBreach);
      this.cameras.main.setBounds(
        0,
        allowBreach ? SKY_TOP_Y : 0,
        WORLD_WIDTH,
        allowBreach ? WORLD_HEIGHT - SKY_TOP_Y : WORLD_HEIGHT
      );
      this.audio?.setBiomeSoundscape(level.mapId, this.gameMode, this.endlessWave);
      this.handleResize(this.scale.width, this.scale.height);
    }
    handleResize(w, h) {
      if (!this.farBg || !this.midBg) return;
      const dpr = getGameDpr();
      const cssW = Math.max(320, w / dpr);
      const cssH = Math.max(240, h / dpr);
      this.farBg.setSize(w, h);
      const farScale = Math.max(cssH / 1024, 0.55) * dpr;
      this.farBg.setTileScale(farScale, farScale);
      const midH = Math.min(cssH * 0.42, 360) * dpr;
      const midScale = midH / this.midBg.texture.getSourceImage().height;
      this.midBg.setPosition(0, h).setSize(w, midH).setTileScale(midScale, midScale);
      this.dayNightTintRect?.setSize(w, h);
      this.bgCamera?.setSize(w, h);
      this.cameras.main.setSize(w, h);
      this.uiCamera?.setSize(w, h);
      this.hud?.layout(cssW, cssH, dpr);
      this.touchControls?.refreshVisibility();
      this.applyGameplayCameraZoom();
      if (this.inkOverlayGfx?.visible && this.inkTimer > 0) {
        const fade = this.inkTimer < 0.7 ? this.inkTimer / 0.7 : 1;
        this.drawInkSplatter(fade);
      }
    }
    applyGameplayCameraZoom() {
      if (!this.cameras?.main) return;
      const dpr = getGameDpr();
      const cssW = Math.max(320, this.scale.width / dpr);
      const cssH = Math.max(240, this.scale.height / dpr);
      if (this.screen === "playing") {
        const isPortrait = cssH > cssW;
        const baseZoom = isPortrait ? import_phaser9.default.Math.Clamp(cssW / 560, 0.62, 1) : import_phaser9.default.Math.Clamp(Math.min(cssW / 1040, cssH / 620), 0.56, 1);
        const userScale = this.saveData.settings?.cameraZoomScale ?? 1;
        const worldZoom = import_phaser9.default.Math.Clamp(baseZoom * userScale, 0.45, 1.25);
        this.cameras.main.setZoom(dpr * worldZoom);
      } else {
        const menuZoom = cssW < 640 ? 0.72 : 1;
        this.cameras.main.setZoom(dpr * menuZoom);
      }
    }
    isAnyModalOpen() {
      return Boolean(
        this.cutscene?.isOpen() || this.shop?.isOpen() || this.fishDex?.isOpen() || this.evolution?.isOpen() || this.guide?.isOpen() || this.dailyOverlay?.isOpen() || this.settingsOverlay?.isOpen() || this.touchControls?.isEditing()
      );
    }
    setupInput() {
      const kb = this.input.keyboard;
      if (kb) {
        this.cursors = kb.createCursorKeys();
        this.keyW = kb.addKey(import_phaser9.default.Input.Keyboard.KeyCodes.W);
        this.keyA = kb.addKey(import_phaser9.default.Input.Keyboard.KeyCodes.A);
        this.keyS = kb.addKey(import_phaser9.default.Input.Keyboard.KeyCodes.S);
        this.keyD = kb.addKey(import_phaser9.default.Input.Keyboard.KeyCodes.D);
        this.keySpace = kb.addKey(import_phaser9.default.Input.Keyboard.KeyCodes.SPACE);
        this.keySpace.on("down", () => {
          if (this.screen === "playing" && !this.isAnyModalOpen()) {
            this.triggerDash();
          }
        });
      }
      this.input.on("pointermove", (pointer) => {
        if (this.isAnyModalOpen()) return;
        this.pointerActive = true;
        this.pointerScreenX = pointer.x;
        this.pointerScreenY = pointer.y;
      });
      this.input.on("pointerdown", (pointer) => {
        if (this.isAnyModalOpen()) return;
        this.audio.unlockAndStartMusic();
        this.pointerActive = true;
        this.pointerScreenX = pointer.x;
        this.pointerScreenY = pointer.y;
        if (this.screen === "playing") {
          this.triggerDash();
        }
      });
    }
    isBreachUnlocked() {
      return this.saveData.ownedItems.includes("ability_breach") || this.saveData.unlockedLevel >= 3 || this.currentLevel.bonusKind === "sky_breach";
    }
    // ===========================================================================
    // --- CUTE CARTOON FISH SPEECH BUBBLES ---
    // ===========================================================================
    spawnSpeechBubble(target, text, isPlayer, durationSec = 1.35) {
      if (isPlayer) {
        if (this.playerBubbleCooldown > 0) return;
        this.playerBubbleCooldown = 1.45;
        for (let i = this.speechBubbles.length - 1; i >= 0; i--) {
          if (this.speechBubbles[i].isPlayer) {
            this.speechBubbles[i].container.destroy();
            this.speechBubbles.splice(i, 1);
          }
        }
      } else {
        const npcCount = this.speechBubbles.filter((b) => !b.isPlayer).length;
        if (npcCount >= 2) return;
      }
      const offsetY = isPlayer ? -54 : -38;
      const container = this.add.container(target.x, target.y + offsetY).setDepth(170);
      const lbl = this.add.text(0, 0, text, {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: isPlayer ? "15px" : "13px",
        color: "#0B2340"
      }).setOrigin(0.5).setResolution(getGameDpr());
      const padX = 12;
      const padY = 6;
      const bw = Math.max(54, lbl.width + padX * 2);
      const bh = Math.max(24, lbl.height + padY * 2);
      const bg = this.add.graphics();
      bg.fillStyle(isPlayer ? 16776416 : 16777215, 0.96);
      bg.fillRoundedRect(-bw / 2, -bh / 2, bw, bh, 11);
      bg.lineStyle(3, 729920, 1);
      bg.strokeRoundedRect(-bw / 2, -bh / 2, bw, bh, 11);
      bg.fillStyle(isPlayer ? 16776416 : 16777215, 0.96);
      bg.fillTriangle(-6, bh / 2 - 2, 6, bh / 2 - 2, 0, bh / 2 + 8);
      bg.lineStyle(2.5, 729920, 1);
      bg.lineBetween(-6, bh / 2, 0, bh / 2 + 8);
      bg.lineBetween(6, bh / 2, 0, bh / 2 + 8);
      container.add([bg, lbl]);
      container.setScale(0.4);
      this.tweens.add({
        targets: container,
        scale: 1,
        duration: 160,
        ease: "Back.easeOut"
      });
      this.speechBubbles.push({
        container,
        target,
        offsetY,
        life: durationSec,
        maxLife: durationSec,
        isPlayer
      });
    }
    updateSpeechBubbles(dt) {
      if (this.playerBubbleCooldown > 0) {
        this.playerBubbleCooldown = Math.max(0, this.playerBubbleCooldown - dt);
      }
      for (let i = this.speechBubbles.length - 1; i >= 0; i--) {
        const b = this.speechBubbles[i];
        b.life -= dt;
        if (b.target && b.target.active) {
          b.container.setPosition(b.target.x, b.target.y + b.offsetY - (b.maxLife - b.life) * 8);
        }
        if (b.life < 0.25) {
          b.container.setAlpha(Math.max(0, b.life / 0.25));
        }
        if (b.life <= 0) {
          b.container.destroy();
          this.speechBubbles.splice(i, 1);
        }
      }
      if (this.screen === "playing" && !this.mermaidActive && this.fishes.length > 0) {
        this.npcBubbleTimer -= dt;
        if (this.npcBubbleTimer <= 0) {
          this.npcBubbleTimer = import_phaser9.default.Math.FloatBetween(3, 5.2);
          const view = this.cameras.main.worldView;
          const onScreen = this.fishes.filter(
            (f) => f.targetObj.x > view.left + 70 && f.targetObj.x < view.right - 70 && f.targetObj.y > view.top + 95 && f.targetObj.y < view.bottom - 60
          );
          if (onScreen.length > 0) {
            const f = import_phaser9.default.Utils.Array.GetRandom(onScreen);
            const canBeEaten = this.megaJawTimer > 0 || this.tier >= f.config.tier;
            const quip = f.chasing ? import_phaser9.default.Utils.Array.GetRandom(["Chomp!", "Lunch!", "Gotcha!"]) : canBeEaten ? import_phaser9.default.Utils.Array.GetRandom(["Bloop!", "Whoa!", "Too big!", "Swim fast!"]) : import_phaser9.default.Utils.Array.GetRandom(["Bloop!", "Glub!", "Nice reef!"]);
            this.spawnSpeechBubble(f.targetObj, quip, false, 1.25);
          }
        }
      }
    }
    // ===========================================================================
    // --- SHOP, EVOLUTION TREE & PLAYER CUSTOMIZATION ---
    // ===========================================================================
    openShop() {
      this.audio.unlockAndStartMusic();
      this.audio.playClick();
      this.fishDex.close();
      this.evolution.close();
      this.guide.close();
      this.dailyOverlay.close();
      this.settingsOverlay.close(false);
      this.syncWindowState();
    }
    closeShop() {
      this.shop.close();
      this.hud.setScreen(this.screen, this.saveData);
      this.syncWindowState();
    }
    openFishDex() {
      this.audio.unlockAndStartMusic();
      this.audio.playClick();
      this.shop.close();
      this.evolution.close();
      this.guide.close();
      this.dailyOverlay.close();
      this.settingsOverlay.close(false);
      this.fishDex.open(this.saveData);
      this.syncWindowState();
    }
    closeFishDex() {
      this.fishDex.close();
      this.syncWindowState();
    }
    openEvolution() {
      this.audio.unlockAndStartMusic();
      this.audio.playClick();
      this.shop.close();
      this.fishDex.close();
      this.guide.close();
      this.dailyOverlay.close();
      this.settingsOverlay.close(false);
      this.evolution.open(this.saveData);
      this.syncWindowState();
    }
    closeEvolution() {
      this.evolution.close();
      this.hud.setScreen(this.screen, this.saveData);
      this.syncWindowState();
    }
    openGuide() {
      this.audio.unlockAndStartMusic();
      this.audio.playClick();
      this.shop.close();
      this.fishDex.close();
      this.evolution.close();
      this.dailyOverlay.close();
      this.settingsOverlay.close(false);
      this.guide.open();
      this.syncWindowState();
    }
    closeGuide() {
      this.guide.close();
      this.syncWindowState();
    }
    openDaily() {
      this.audio.unlockAndStartMusic();
      this.audio.playClick();
      this.shop.close();
      this.fishDex.close();
      this.evolution.close();
      this.guide.close();
      this.settingsOverlay.close(false);
      this.dailyOverlay.open(this.saveData);
      this.syncWindowState();
    }
    closeDaily() {
      this.dailyOverlay.close();
      this.syncWindowState();
    }
    openSettings() {
      this.audio.unlockAndStartMusic();
      this.audio.playClick();
      this.shop.close();
      this.fishDex.close();
      this.evolution.close();
      this.guide.close();
      this.dailyOverlay.close();
      if (this.screen === "playing") {
        this.isPaused = true;
      }
      this.settingsOverlay.open(this.saveData);
      this.syncWindowState();
    }
    closeSettings() {
      this.settingsOverlay.close(true);
    }
    handleUnlockEvolution(node) {
      if (!canUnlockEvolution(node.id, this.saveData.unlockedEvolutions, this.saveData.growthPearls)) {
        return false;
      }
      this.saveData.growthPearls -= node.cost;
      this.saveData.unlockedEvolutions = [...this.saveData.unlockedEvolutions, node.id];
      if (node.isForm) {
        this.saveData.activeEvolutionForm = node.id;
      }
      this.evoBonuses = computeEvolutionBonuses(this.saveData.unlockedEvolutions);
      this.audio.playGrow();
      this.applyPlayerCustomization();
      this.saveRecords();
      this.evolution.updateSave(this.saveData);
      this.hud.applySkinPreview(this.saveData);
      this.syncWindowState();
      return true;
    }
    handleSelectEvolutionForm(formId) {
      const node = getEvolutionNode(formId);
      if (!node || !node.isForm || !this.saveData.unlockedEvolutions.includes(formId)) {
        return;
      }
      this.saveData.activeEvolutionForm = formId;
      this.audio.playClick();
      this.applyPlayerCustomization();
      this.saveRecords();
      this.evolution.updateSave(this.saveData);
      this.hud.applySkinPreview(this.saveData);
      this.syncWindowState();
    }
    markFishDiscovered(kind, showNotice = true) {
      if (this.saveData.discoveredFish.includes(kind)) return;
      this.saveData.discoveredFish.push(kind);
      this.fishDex?.updateSave(this.saveData);
      this.saveRecords();
      if (showNotice && this.screen === "playing") {
        const cfg = FISH_SPECIES[kind];
        this.spawnScorePopup(this.player.x, this.player.y - 42, `NEW FISHDEX: ${cfg.label.toUpperCase()}!`, "#7CF2FF", 22);
      }
    }
    markVariantDiscovered(entry, showNotice = true) {
      if (!this.saveData.discoveredVariants) {
        this.saveData.discoveredVariants = [];
      }
      if (this.saveData.discoveredVariants.includes(entry.dexNumber)) return;
      this.saveData.discoveredVariants.push(entry.dexNumber);
      this.fishDex?.updateSave(this.saveData);
      this.saveRecords();
      if (showNotice && this.screen === "playing") {
        this.spawnScorePopup(
          this.player.x,
          this.player.y - 44,
          `NEW #${String(entry.dexNumber).padStart(4, "0")}: ${entry.label.toUpperCase()}!`,
          "#FFE66B",
          21
        );
      }
    }
    handleShopPurchaseOrEquip(item) {
      const owned = new Set(this.saveData.ownedItems);
      if (!owned.has(item.id)) {
        if (this.saveData.pearls < item.price) {
          return false;
        }
        this.saveData.pearls -= item.price;
        owned.add(item.id);
        this.saveData.ownedItems = Array.from(owned);
        this.audio.playPowerup();
      } else {
        this.audio.playClick();
      }
      if (item.category === "skin") {
        this.saveData.equippedSkin = item.id;
      } else if (item.category === "hat") {
        this.saveData.equippedHat = item.id;
      } else if (item.category === "trail") {
        this.saveData.equippedTrail = item.id;
      }
      this.applyPlayerCustomization();
      this.saveRecords();
      this.shop.updateSave(this.saveData);
      this.hud.applySkinPreview(this.saveData);
      this.syncWindowState();
      return true;
    }
    applyPlayerCustomization() {
      const skin = getShopItem(this.saveData.equippedSkin);
      const hat = getShopItem(this.saveData.equippedHat);
      const trail = getShopItem(this.saveData.equippedTrail);
      const skinPattern = skin?.skinPattern ?? "cadet";
      this.activeSkinAssets = ensurePlayerSkinAssets(
        this,
        skinPattern,
        isMobileDevice() || isFastPerformanceMode()
      );
      let tint = 16777215;
      if (skinPattern === "cadet") {
        const form = this.saveData.activeEvolutionForm;
        if (form === "evo_form_zephyr") tint = 10418431;
        else if (form === "evo_form_titan") tint = 16766853;
        else if (form === "evo_form_lumina") tint = 14599423;
      }
      this.equippedSkinTint = tint;
      this.equippedHatId = hat?.id ?? "hat_none";
      this.equippedCosmeticKey = hat?.cosmeticKey ?? null;
      this.equippedHatFrame = typeof hat?.hatFrame === "number" ? hat.hatFrame : -1;
      this.equippedTrail = trail?.trailKind ?? "bubbles";
      if (this.player?.active) {
        if (this.chompingTimer > 0) {
          this.player.play(this.activeSkinAssets.chompAnimKey, true);
        } else {
          const curKey = this.player.anims.currentAnim?.key;
          if (curKey !== this.activeSkinAssets.swimAnimKey) {
            this.player.setTexture(this.activeSkinAssets.swimTexKey, skinPattern === "cadet" ? 2 : 0);
            this.player.play(this.activeSkinAssets.swimAnimKey);
          }
        }
        this.updatePlayerScale();
        if (this.equippedSkinTint === 16777215) {
          this.player.clearTint().setTintMode(import_phaser9.default.TintModes.MULTIPLY);
        } else {
          this.player.setTint(this.equippedSkinTint).setTintMode(import_phaser9.default.TintModes.MULTIPLY);
        }
      }
      if (this.playerHat?.active) {
        if (this.equippedCosmeticKey) {
          ensureCosmeticsAtlas(this);
          this.playerHat.setTexture(COSMETICS_ATLAS_KEY, this.equippedCosmeticKey);
          this.playerHat.setVisible(true);
        } else if (this.equippedHatFrame >= 0) {
          this.playerHat.setTexture("hats", this.equippedHatFrame);
          this.playerHat.setVisible(true);
        } else {
          this.playerHat.setVisible(false);
        }
      }
      this.hud?.applySkinPreview(this.saveData);
    }
    updatePlayerEvoVisuals(t, dt = 0.016) {
      if (!this.playerEvoFx || !this.player?.active) return;
      const form = this.saveData.activeEvolutionForm;
      if ((!form || form === EVOLUTION_ROOT_ID) && this.megaJawTimer <= 0 || !this.player.visible) {
        if (this.playerEvoActive) {
          this.playerEvoFx.clear();
          this.playerEvoActive = false;
        }
        return;
      }
      this.evoFxTimer -= dt;
      if (this.playerEvoActive && this.evoFxTimer > 0) return;
      this.evoFxTimer = isFastPerformanceMode() ? 0.042 : isMobileDevice() ? 0.03 : 0;
      this.playerEvoActive = true;
      const g = this.playerEvoFx;
      g.clear();
      const tierH = SIZE_TIERS[this.tier]?.targetHeightPx ?? 54;
      const megaMult = this.megaJawTimer > 0 ? 1.18 : 1;
      const r = tierH * 0.56 * megaMult;
      const dir = this.facingRight ? 1 : -1;
      const rad = import_phaser9.default.Math.DegToRad(this.player.angle);
      const cos = Math.cos(rad);
      const sin = Math.sin(rad);
      const px = this.player.x;
      const py = this.player.y;
      const toWorld = (lx, ly) => ({
        x: px + lx * cos - ly * sin,
        y: py + lx * sin + ly * cos
      });
      if (this.megaJawTimer > 0) {
        g.fillStyle(16762457, 0.16);
        g.fillEllipse(px, py, r * 2.65, r * 2.1);
        for (let i = 0; i < 3; i++) {
          const phase = (t * 0.85 + i / 3) % 1;
          const point = toWorld(-dir * r * (0.65 + phase * 1.2), Math.sin(i * 2 + phase * 3) * r * 0.55);
          g.fillStyle(16767602, 1 - phase);
          g.fillCircle(point.x, point.y, 1.8 + (1 - phase) * 2.4);
        }
      }
      if (form === "evo_form_zephyr") {
        const pulse = 1 + Math.sin(t * 7) * 0.06;
        g.fillStyle(5174527, 0.16);
        g.fillCircle(px, py, r * 1.18 * pulse);
        const p1 = toWorld(-dir * r * 0.48, -r * 0.42);
        const p2 = toWorld(-dir * r * 0.08, -r * 1.25 * pulse);
        const p3 = toWorld(dir * r * 0.44, -r * 0.46);
        const p4 = toWorld(-dir * r * 0.1, -r * 0.25);
        g.fillStyle(6026495, 0.92);
        g.lineStyle(2.1, 729920, 1);
        g.beginPath();
        g.moveTo(p1.x, p1.y);
        g.lineTo(p2.x, p2.y);
        g.lineTo(p3.x, p3.y);
        g.lineTo(p4.x, p4.y);
        g.closePath();
        g.fillPath();
        g.strokePath();
      } else if (form === "evo_form_titan") {
        const pulse = 1 + Math.sin(t * 5.5) * 0.07;
        g.fillStyle(16763207, 0.18);
        g.fillCircle(px, py, r * 1.22 * pulse);
        const pts = [
          toWorld(-dir * r * 0.56, -r * 0.36),
          toWorld(-dir * r * 0.3, -r * 1.02 * pulse),
          toWorld(-dir * r * 0.06, -r * 0.48),
          toWorld(dir * r * 0.16, -r * 1.1 * pulse),
          toWorld(dir * r * 0.44, -r * 0.38)
        ];
        g.fillStyle(16769095, 0.96);
        g.lineStyle(2.1, 729920, 1);
        g.beginPath();
        g.moveTo(pts[0].x, pts[0].y);
        for (let i = 1; i < pts.length; i++) g.lineTo(pts[i].x, pts[i].y);
        g.closePath();
        g.fillPath();
        g.strokePath();
      } else if (form === "evo_form_lumina") {
        const pulse = 1 + Math.sin(t * 4.5) * 0.08;
        g.fillStyle(13669631, (0.2 + this.nightFactor * 0.2) * pulse);
        g.fillCircle(px, py, r * 1.32 * pulse);
        g.lineStyle(3, 15256831, 0.72);
        g.strokeCircle(px, py, r * 1.08 * pulse);
        for (let i = 0; i < 4; i++) {
          const a = t * 2.2 + i * Math.PI / 2;
          const ox = px + Math.cos(a) * r * 1.15;
          const oy = py + Math.sin(a) * r * 0.82;
          g.fillStyle(i % 2 === 0 ? 16777215 : 8190207, 0.95);
          g.fillCircle(ox, oy, 4.5);
          g.lineStyle(1.8, 729920, 0.85);
          g.strokeCircle(ox, oy, 4.5);
        }
      }
    }
    updatePlayerHatTransform() {
      if (!this.playerHat || !this.equippedCosmeticKey && this.equippedHatFrame < 0) {
        this.playerHat?.setVisible(false);
        return;
      }
      this.playerHat.setVisible(this.player.visible);
      const tierH = SIZE_TIERS[this.tier]?.targetHeightPx ?? 54;
      const megaMult = this.megaJawTimer > 0 ? 1.18 : 1;
      const anchor = getCosmeticAnchor(this.equippedHatId);
      const dir = this.facingRight ? 1 : -1;
      const stretchX = this.playerBaseScale > 0 ? this.player.scaleX / this.playerBaseScale : 1;
      const stretchY = this.playerBaseScale > 0 ? this.player.scaleY / this.playerBaseScale : 1;
      const t = this.time.now * 1e-3;
      const bob = anchor.bobAmp ? Math.sin(t * 5.2) * anchor.bobAmp : 0;
      const localX = dir * tierH * anchor.anchorX * megaMult * stretchX;
      const localY = tierH * anchor.anchorY * megaMult * stretchY + bob;
      const rad = import_phaser9.default.Math.DegToRad(this.player.angle);
      const cos = Math.cos(rad);
      const sin = Math.sin(rad);
      this.playerHat.setPosition(
        this.player.x + localX * cos - localY * sin,
        this.player.y + localX * sin + localY * cos
      );
      this.playerHat.setAngle(this.player.angle + anchor.angleOffsetDeg * dir);
      this.playerHat.setFlipX(!this.facingRight);
      const texBaseDim = this.equippedCosmeticKey ? 128 : 512;
      const hatScale = tierH / texBaseDim * anchor.scaleMult * megaMult;
      this.playerHat.setScale(hatScale * stretchX, hatScale * stretchY);
      this.playerHat.setAlpha(this.player.alpha);
    }
    // ===========================================================================
    // --- SCREEN TRANSITIONS ---
    // ===========================================================================
    openTitle() {
      this.marker?.clear();
      this.captive?.setVisible(false);
      this.audio.unlockAndStartMusic();
      this.audio.playClick();
      this.cutscene.close();
      this.shop.close();
      this.fishDex.close();
      this.evolution.close();
      this.settingsOverlay.close(false);
      this.isPaused = false;
      this.clearCompanion();
      this.screen = "title";
      this.touchControls.setPlaying(false);
      this.inkOverlayGfx.setVisible(false);
      this.applyBiomeTheme(CAMPAIGN_LEVELS[0]);
      this.hud.setScreen("title", this.saveData);
      this.applyGameplayCameraZoom();
      this.syncWindowState();
    }
    openMap() {
      this.marker?.clear();
      this.captive?.setVisible(false);
      this.audio.unlockAndStartMusic();
      this.audio.playClick();
      this.cutscene.close();
      this.shop.close();
      this.fishDex.close();
      this.evolution.close();
      this.settingsOverlay.close(false);
      this.isPaused = false;
      this.clearCompanion();
      this.screen = "map";
      this.touchControls.setPlaying(false);
      this.inkOverlayGfx.setVisible(false);
      this.hud.refreshMapData(this.saveData, this.currentLevel.id);
      this.hud.preloadAllMapBackgrounds();
      this.hud.setScreen("map", this.saveData);
      this.applyGameplayCameraZoom();
      this.syncWindowState();
    }
    startDailyChallenge(daily) {
      const cfg = daily ?? getDailyChallenge();
      this.gameMode = "daily";
      this.activeDaily = cfg;
      this.endlessWave = 1;
      this.endlessWaveKills = 0;
      this.endlessWaveTarget = 13;
      this.startModeRun(cfg.level, false, true);
      this.audio.playDailyStart();
    }
    startEndlessSurvival() {
      this.gameMode = "endless";
      this.activeDaily = null;
      this.endlessWave = 1;
      this.endlessWaveKills = 0;
      const waveCfg = getEndlessWaveConfig(1);
      this.endlessWaveTarget = waveCfg.fishQuota;
      this.startModeRun(buildEndlessLevelConfig(1), false, true);
      this.audio.playWaveStart(1);
    }
    advanceEndlessWave() {
      const prevWaveCfg = getEndlessWaveConfig(this.endlessWave);
      const pearlReward = prevWaveCfg.pearlBonus;
      this.saveData.pearls += pearlReward;
      this.levelPearlsEarned += pearlReward;
      this.endlessWave += 1;
      this.endlessWaveKills = 0;
      const nextWaveCfg = getEndlessWaveConfig(this.endlessWave);
      this.endlessWaveTarget = nextWaveCfg.fishQuota;
      const maxLives = MAX_LIVES + this.evoBonuses.bonusMaxLives;
      if (this.endlessWave % 3 === 1 && this.lives < maxLives) {
        this.lives = Math.min(maxLives, this.lives + 1);
        this.spawnScorePopup(this.player.x, this.player.y - 64, "+1 HEART!", "#FF6B9D", 26);
      }
      this.currentLevel = buildEndlessLevelConfig(this.endlessWave);
      this.difficultyProfile = getDifficultyProfile(this.currentLevel, "endless", this.endlessWave);
      this.applyBiomeTheme(this.currentLevel);
      this.whirlpoolSpawnTimer = this.currentLevel.whirlpoolInterval > 0 ? Math.min(this.whirlpoolSpawnTimer, 5.5) : 9999;
      this.subSpawnTimer = this.currentLevel.subInterval > 0 ? Math.min(this.subSpawnTimer, 6.5) : 9999;
      this.audio.playWaveStart(this.endlessWave);
      this.spawnBubbleBurst(this.player.x, this.player.y, 18, 16769095);
      this.hud.showBanner(
        `WAVE ${this.endlessWave}: ${nextWaveCfg.title.toUpperCase()}! (+${pearlReward} PEARLS)`,
        nextWaveCfg.isBossWave ? "#FF5C8A" : "#FF9E3D"
      );
      this.spawnSpeechBubble(this.player, `Wave ${this.endlessWave}!`, true, 1.35);
      if (nextWaveCfg.isBossWave && nextWaveCfg.boss) {
        this.bossDefeated = false;
        this.startBossFight(nextWaveCfg.boss);
      }
      if (this.endlessWave > (this.saveData.endlessBestWave ?? 0)) {
        this.saveData.endlessBestWave = this.endlessWave;
        this.saveRecords();
      }
      this.syncWindowState();
    }
    startGame(levelId, withSkyDrop = false, skipCutscene = false) {
      this.gameMode = "campaign";
      this.activeDaily = null;
      this.endlessWave = 1;
      this.endlessWaveKills = 0;
      this.endlessWaveTarget = 13;
      const targetId = levelId ?? this.hud.getSelectedLevelId() ?? 1;
      this.startModeRun(getLevelConfig(targetId), withSkyDrop, skipCutscene);
    }
    startModeRun(levelConfig, withSkyDrop, skipCutscene) {
      this.audio.unlockAndStartMusic();
      this.audio.playClick();
      this.cutscene.close();
      this.shop.close();
      this.fishDex.close();
      this.evolution.close();
      this.guide.close();
      this.dailyOverlay.close();
      this.settingsOverlay.close(false);
      this.evoBonuses = computeEvolutionBonuses(this.saveData.unlockedEvolutions);
      this.perfWarmupTimer = 1.5;
      this.perfLowFrames = 0;
      this.envGfxTimer = 0;
      this.floraGfxTimer = 0;
      this.mission = this.gameMode === "campaign" ? CampaignMission.forLevel(levelConfig) : null;
      this.marker.clear();
      this.captive.setVisible(false);
      const growthScale = this.mission ? 0.68 : this.gameMode === "campaign" && levelConfig.boss ? 0.8 : 1;
      this.currentLevel = growthScale === 1 ? levelConfig : { ...levelConfig, goalGrowth: Math.round(levelConfig.goalGrowth * growthScale) };
      if (this.mission) {
        this.captive.setTexture(this.mission.texture);
        this.captive.setScale(65 / Math.max(this.captive.width, this.captive.height));
      }
      if (levelConfig.boss) this.loadBossMotion(levelConfig.boss);
      this.difficultyProfile = getDifficultyProfile(
        this.currentLevel,
        this.gameMode,
        this.endlessWave,
        this.activeDaily
      );
      this.applyBiomeTheme(this.currentLevel);
      this.screen = "playing";
      this.victory = false;
      this.isPaused = false;
      this.score = 0;
      const baseLives = this.gameMode === "daily" && this.activeDaily?.maxLivesOverride ? this.activeDaily.maxLivesOverride : MAX_LIVES + this.evoBonuses.bonusMaxLives;
      this.lives = baseLives;
      this.tier = this.currentLevel.isBonus ? 1 : 0;
      this.growth = 0;
      this.combo = 0;
      this.comboTimer = 0;
      this.frenzyMeter = 0;
      this.fishEaten = 0;
      this.levelPearlsEarned = 0;
      this.levelGrowthPearlsEarned = 0;
      this.bonusTimer = this.currentLevel.bonusDuration ?? 0;
      this.bonusPearlSpawnTimer = 0.5;
      this.skyPearlTimer = 0.8;
      this.megaJawSpawnCooldown = 28;
      this.tutorialActive = false;
      this.tutorialStep = 4;
      this.tutorialStepTimer = 0;
      this.tutorialCompleteDelay = 0;
      this.tutorialDistMoved = 0;
      this.tutorialDashed = false;
      this.tutorialPredatorSpawned = false;
      this.hud.hideTutorialPrompt(true);
      this.dashTimer = 0;
      this.dashCooldown = 0;
      this.invulnTimer = 1.6;
      this.hurtBlinkTimer = 0;
      this.frenzyTimer = this.currentLevel.bonusKind === "sky_breach" ? 99 : 0;
      this.megaJawTimer = 0;
      this.hasShield = this.evoBonuses.startWithShield;
      this.chompingTimer = 0;
      this.chompPopTimer = 0;
      this.flipSquashTimer = 0;
      this.airborne = false;
      this.airSpin = 0;
      this.skyDropping = false;
      this.skyDropSplashed = false;
      this.shockTimer = 0;
      this.poisonTimer = 0;
      this.inkTimer = 0;
      this.chestStunTimer = 0;
      this.inkOverlayGfx.setVisible(false);
      this.bossDefeated = false;
      this.mermaidActive = false;
      this.whirlpoolSpawnTimer = this.currentLevel.whirlpoolInterval > 0 ? 7 : 9999;
      this.subSpawnTimer = this.currentLevel.subInterval > 0 ? 8 : 9999;
      this.powerupSpawnTimer = this.currentLevel.isBonus ? 3.5 : 7;
      this.fishSpawnTimer = 0;
      if (this.gameMode === "campaign" && levelConfig.id <= MAIN_LEVEL_COUNT) {
        this.difficultyProfile.growthMult = 1.8 + (levelConfig.mapId - 1) * 0.29;
      }
      this.clearDynamicEntities();
      const startY = this.currentLevel.bonusKind === "sky_breach" ? WATER_SURFACE_Y + 140 : WORLD_HEIGHT * 0.48;
      this.player.setPosition(WORLD_WIDTH * 0.5, startY);
      if (this.gameMode === "campaign") {
        this.companion = ReefCompanion.forLevel(this, this.currentLevel.id, this.player.x, startY);
      }
      this.player.setOrigin(0.5, 0.5);
      this.player.setAlpha(1);
      this.player.setAngle(0);
      this.playerVx = 0;
      this.playerVy = 0;
      this.facingRight = true;
      this.player.setFlipX(false);
      this.applyPlayerCustomization();
      this.player.setTexture(
        this.activeSkinAssets.swimTexKey,
        this.activeSkinAssets.frameScaleMult === 1 ? 2 : 0
      );
      this.player.play(this.activeSkinAssets.swimAnimKey);
      this.updatePlayerScale();
      this.updatePlayerHatTransform();
      this.shieldBubble.setVisible(false);
      this.cameras.main.centerOn(this.player.x, this.player.y);
      this.seedInitialFish();
      this.spawnStarterPreyNearPlayer();
      this.spawnSeabedClams();
      this.spawnPearlChests();
      if (this.currentLevel.allowBreach) {
        this.spawnSkyPearlArc(this.player.x + 120);
        this.spawnSkyPearlArc(this.player.x - 380);
        this.spawnSkyPearlArc(this.player.x + 520);
        this.swooperSpawnTimer = this.currentLevel.id === 1 ? 10 : 3.5;
        const initialSwoopers = this.currentLevel.id === 1 ? 0 : 2;
        for (let i = 0; i < initialSwoopers; i++) {
          this.spawnSwooper(true);
        }
      }
      this.hud.setScreen("playing", this.saveData);
      const hasStoryCutscene = !skipCutscene && this.gameMode === "campaign" && this.currentLevel.cutsceneBeats && this.currentLevel.cutsceneBeats.length > 0;
      if (hasStoryCutscene) {
        this.pendingSkyDropAfterCutscene = withSkyDrop;
        this.touchControls.setPlaying(false);
        this.cutscene.open(this.currentLevel, this.saveData.fishName);
        this.syncWindowState();
      } else {
        this.beginActiveGameplay(withSkyDrop);
      }
    }
    beginActiveGameplay(withSkyDrop) {
      this.pendingSkyDropAfterCutscene = false;
      if (this.screen !== "playing") return;
      this.pointerActive = false;
      this.applyGameplayCameraZoom();
      this.touchControls.setPlaying(true);
      const targetZoom = this.cameras.main.zoom;
      this.tweens.killTweensOf(this.cameras.main);
      this.cameras.main.setZoom(targetZoom * 1.14);
      this.tweens.add({
        targets: this.cameras.main,
        zoom: targetZoom,
        duration: 540,
        ease: "Cubic.easeOut"
      });
      if (this.gameMode === "endless") {
        const waveCfg = getEndlessWaveConfig(this.endlessWave);
        this.hud.showBanner(
          `ENDLESS WAVE ${this.endlessWave}: ${waveCfg.title.toUpperCase()}!`,
          "#FF9E3D"
        );
      } else if (this.gameMode === "daily" && this.activeDaily) {
        this.hud.showBanner(
          `DAILY: ${this.activeDaily.title.toUpperCase()} \u2022 ${this.activeDaily.modifierName}!`,
          this.activeDaily.badgeColor
        );
      } else if (this.mission) {
        this.hud.showBanner(missionHint(this.currentLevel.id), "#7CFFF1");
      } else if (this.currentLevel.id !== 1) {
        const titlePrefix = isBranchBonusLevelId(this.currentLevel.id) ? "SIDE BONUS" : isPathDotLevelId(this.currentLevel.id) ? "PATH STAGE" : this.currentLevel.isBonus ? "BONUS ROUND" : `MAP ${this.currentLevel.mapId} \u2022 LVL ${this.currentLevel.id}`;
        this.hud.showBanner(
          `${titlePrefix}: ${this.currentLevel.name.toUpperCase()}!`,
          this.currentLevel.badgeColor
        );
      }
      if (this.companion) {
        this.spawnSpeechBubble(this.companion.sprite, this.companion.instruction, false, 4);
      }
      if (this.gameMode === "campaign" && this.currentLevel.id === 1) {
        this.tutorialActive = true;
        this.tutorialStep = 0;
        this.tutorialStepTimer = 0;
        this.tutorialCompleteDelay = 0;
        this.tutorialDistMoved = 0;
        this.tutorialPrevX = this.player.x;
        this.tutorialPrevY = this.player.y;
        this.tutorialDashed = false;
        this.tutorialPredatorSpawned = false;
        this.hud.showTutorialPrompt(
          "SWIM",
          "Move your mouse or finger to swim!",
          "1/4",
          3909862
        );
      } else {
        this.tutorialActive = false;
        this.tutorialStep = 4;
        this.hud.hideTutorialPrompt(true);
      }
      if (withSkyDrop) {
        this.startSkyDropRespawn(WORLD_WIDTH * 0.5);
      } else if (!this.tutorialActive) {
        this.spawnSpeechBubble(
          this.player,
          this.gameMode === "endless" ? "Bring on Wave 1!" : this.gameMode === "daily" ? "Daily Challenge!" : this.currentLevel.bonusKind === "sky_breach" ? "Dash up to jump!" : "Let's CHOMP!",
          true,
          1.6
        );
      }
      this.syncWindowState();
    }
    /**
     * Drops Cadet Finny back into the ocean from the sky with a splash, bubbles,
     * and brief invulnerability blink (triggered on life loss respawn & Try Again).
     */
    startSkyDropRespawn(targetX) {
      const dropX = import_phaser9.default.Math.Clamp(targetX ?? this.player.x, 180, WORLD_WIDTH - 180);
      this.skyDropping = true;
      this.skyDropSplashed = false;
      this.airborne = false;
      this.airSpin = 0;
      this.dashTimer = 0;
      this.shockTimer = 0;
      this.poisonTimer = 0;
      this.inkTimer = 0;
      this.chestStunTimer = 0;
      this.inkOverlayGfx.setVisible(false);
      this.invulnTimer = Math.max(this.invulnTimer, 2.8);
      this.hurtBlinkTimer = Math.max(this.hurtBlinkTimer, 2.8);
      this.skyBgGfx.setVisible(true);
      this.waveLineGfx.setVisible(true);
      this.cameras.main.setBounds(0, SKY_TOP_Y, WORLD_WIDTH, WORLD_HEIGHT - SKY_TOP_Y);
      this.player.setPosition(dropX, WATER_SURFACE_Y - 255);
      this.playerVx = 0;
      this.playerVy = 125;
      this.player.setAngle(this.facingRight ? 58 : -58);
      this.applyPlayerCustomization();
      this.updatePlayerHatTransform();
      this.cameras.main.centerOn(dropX, WATER_SURFACE_Y - 40);
      for (const f of this.fishes) {
        if (f.config.predator && Math.abs(f.targetObj.x - dropX) < 340) {
          const pushDir = f.targetObj.x >= dropX ? 1 : -1;
          f.vx = pushDir * Math.max(260, f.config.speedMax);
          f.chasing = false;
          if (f.alertIcon) {
            f.alertIcon.destroy();
            f.alertIcon = null;
          }
        }
      }
      this.spawnSpeechBubble(
        this.player,
        import_phaser9.default.Utils.Array.GetRandom(["Cannonball!", "Incoming!", "Wheee!"]),
        true,
        1.15
      );
    }
    spawnWaterSplashCrown(x, surfaceY) {
      const ring = this.add.ellipse(x, surfaceY + 2, 46, 14, 16777215, 0.72).setStrokeStyle(3.5, 10222079, 0.95).setDepth(139);
      this.tweens.add({
        targets: ring,
        scaleX: 3.1,
        scaleY: 2,
        alpha: 0,
        duration: 460,
        ease: "Cubic.easeOut",
        onComplete: () => ring.destroy()
      });
      for (let i = -4; i <= 4; i++) {
        const dropX = x + i * 11;
        const drop = this.add.circle(dropX, surfaceY, import_phaser9.default.Math.FloatBetween(5, 9), i % 2 === 0 ? 16777215 : 10222079, 0.95).setStrokeStyle(2, 1055802, 0.85).setDepth(140);
        const peakX = dropX + i * 24 + import_phaser9.default.Math.Between(-8, 8);
        const peakY = surfaceY - import_phaser9.default.Math.Between(56, 128) + Math.abs(i) * 8;
        this.tweens.add({
          targets: drop,
          x: peakX,
          y: peakY,
          scale: 0.35,
          alpha: 0,
          duration: import_phaser9.default.Math.Between(360, 560),
          ease: "Quad.easeOut",
          onComplete: () => drop.destroy()
        });
      }
    }
    clearDynamicEntities() {
      this.clearCompanion();
      for (const f of this.fishes) {
        f.alertIcon?.destroy();
        if (f.rig) f.rig.destroy();
        else if (f.spriteRig) f.spriteRig.destroy();
        else f.sprite?.destroy();
      }
      this.fishes = [];
      this.clearClams();
      this.clearPearlChests();
      for (const b of this.speechBubbles) b.container.destroy();
      this.speechBubbles = [];
      for (const w of this.whirlpools) w.sprite.destroy();
      this.whirlpools = [];
      for (const s of this.submarines) s.sprite.destroy();
      this.submarines = [];
      for (const d of this.depthCharges) {
        d.blinkRing.destroy();
        d.sprite.destroy();
      }
      this.depthCharges = [];
      for (const sw of this.swoopers) sw.visual.destroy();
      this.swoopers = [];
      for (const bp of this.bossProjectiles) bp.gfx.destroy();
      this.bossProjectiles = [];
      for (const p of this.powerups) {
        p.glow.destroy();
        p.sprite.destroy();
      }
      this.powerups = [];
      for (const prl of this.pearls) {
        prl.glow.destroy();
        prl.sprite.destroy();
      }
      this.pearls = [];
      for (const orb of this.stunOrbs) {
        orb.glow.destroy();
        orb.sprite.destroy();
      }
      this.stunOrbs = [];
      if (this.boss) {
        this.boss.sprite.destroy();
        this.boss.shieldGfx.destroy();
        this.boss.telegraphGfx.destroy();
        this.boss.stunStarsText.destroy();
        this.boss = null;
      }
      if (this.mermaidVisual) {
        this.mermaidVisual.destroy();
        this.mermaidVisual = null;
      }
      this.activeScorePopups = 0;
      this.evoFxTimer = 0;
    }
    // ===========================================================================
    // --- FISH SPAWNING (14 ICONIC RASTER + 1,104 RIGGED PROCEDURAL SPECIES) ---
    // ===========================================================================
    static RARE_BASE_SPECIES = /* @__PURE__ */ new Set([
      "seahorse",
      "lanternfish",
      "electric_ray",
      "lionfish",
      "octopus",
      "swordfish"
    ]);
    pickFishByTier(targetTier, allowPredator) {
      const pool = this.currentLevel.biomeFish.filter((k) => {
        const sp = FISH_SPECIES[k];
        if (!allowPredator && sp.predator) return false;
        return sp.tier === targetTier;
      });
      if (pool.length > 0) {
        let totalWeight = 0;
        const weights = pool.map((k) => {
          const w = _ReefScene.RARE_BASE_SPECIES.has(k) ? 0.25 : 1;
          totalWeight += w;
          return w;
        });
        let r = Math.random() * totalWeight;
        for (let i = 0; i < pool.length; i++) {
          r -= weights[i];
          if (r <= 0) return pool[i];
        }
        return pool[pool.length - 1];
      }
      const fallback = this.currentLevel.biomeFish.filter((k) => !FISH_SPECIES[k].predator);
      return fallback.length > 0 ? import_phaser9.default.Utils.Array.GetRandom(fallback) : "minnow";
    }
    prewarmBiomeAtlas(levelId) {
      const entries = [];
      for (let t = 0; t <= 2; t++) {
        const count = t === 0 ? 5 : t === 1 ? 4 : 3;
        for (let i = 0; i < count; i++) {
          entries.push(pickProceduralFishForBiome(levelId, t, t === 2));
        }
      }
      this.prewarmedBiomeRoster = entries;
    }
    seedInitialFish() {
      this.prewarmBiomeAtlas(this.currentLevel.id);
      const isTutorialLevel = this.screen === "playing" && this.currentLevel.id === 1;
      const lowCap = isFastPerformanceMode();
      const mobile = isMobileDevice();
      const tier0Count = isTutorialLevel ? lowCap ? 6 : mobile ? 7 : 9 : lowCap ? 5 : mobile ? 7 : 8;
      for (let i = 0; i < tier0Count; i++) {
        this.spawnProceduralFish(0, false, true);
      }
      const tier1Count = lowCap ? 2 : mobile ? 3 : 4;
      for (let i = 0; i < tier1Count; i++) {
        if (i % 2 === 0) this.spawnFish(this.pickFishByTier(1, false), true);
        else this.spawnProceduralFish(1, false, true);
      }
      if (!this.currentLevel.isBonus) {
        const tier2Count = isTutorialLevel ? 1 : 2;
        for (let i = 0; i < tier2Count; i++) {
          this.spawnProceduralFish(2, false, true);
        }
        if (!isTutorialLevel) {
          const predPool = this.currentLevel.biomeFish.filter(
            (k) => FISH_SPECIES[k].predator && k !== "shark"
          );
          const predCount = Math.max(0, Math.min(2, this.currentLevel.maxPredators));
          for (let i = 0; i < predCount; i++) {
            if (i % 2 === 0) {
              const kind = predPool.length > 0 ? predPool[i % predPool.length] : "barracuda";
              this.spawnFish(kind, true);
            } else {
              this.spawnProceduralFish(2, true, true);
            }
          }
          if (this.currentLevel.hasSharks) {
            this.spawnFish("shark", true);
          }
        }
      }
    }
    spawnStarterPreyNearPlayer() {
      for (let i = 0; i < 4; i++) {
        const angle = i / 4 * Math.PI * 2 + 0.35;
        const dist = import_phaser9.default.Math.Between(175, 295);
        const x = import_phaser9.default.Math.Clamp(this.player.x + Math.cos(angle) * dist, 140, WORLD_WIDTH - 140);
        const y = import_phaser9.default.Math.Clamp(
          this.player.y + Math.sin(angle) * dist,
          WATER_SURFACE_Y + 60,
          WORLD_HEIGHT - SEABED_MARGIN - 60
        );
        const entry = pickProceduralFishForBiome(this.currentLevel.id, 0, false);
        this.spawnProceduralFishAt(entry, x, y, i % 2 === 0 ? 1 : -1);
      }
    }
    spawnFish(kind, anywhere = false) {
      const dir = Math.random() < 0.5 ? 1 : -1;
      let x;
      if (anywhere) {
        x = import_phaser9.default.Math.Between(120, WORLD_WIDTH - 120);
        if (FISH_SPECIES[kind].predator && Math.abs(x - this.player.x) < 480) {
          x = x < this.player.x ? Math.max(120, this.player.x - 540) : Math.min(WORLD_WIDTH - 120, this.player.x + 540);
        }
      } else {
        const view = this.cameras.main.worldView;
        const margin = 130;
        x = dir === 1 ? Math.max(40, view.left - margin) : Math.min(WORLD_WIDTH - 40, view.right + margin);
      }
      const y = import_phaser9.default.Math.Between(WATER_SURFACE_Y + 45, WORLD_HEIGHT - SEABED_MARGIN - 45);
      this.spawnFishAt(kind, x, y, dir);
    }
    spawnProceduralFish(targetTier, allowPredator, anywhere = false) {
      let entry;
      if (isFastPerformanceMode() && this.prewarmedBiomeRoster.length > 0) {
        const matches = this.prewarmedBiomeRoster.filter(
          (e) => e.tier === targetTier && (allowPredator ? true : !e.predator)
        );
        if (matches.length > 0) {
          entry = matches[Math.floor(Math.random() * matches.length)];
        } else {
          entry = pickProceduralFishForBiome(this.currentLevel.id, targetTier, allowPredator);
        }
      } else {
        entry = pickProceduralFishForBiome(this.currentLevel.id, targetTier, allowPredator);
      }
      const dir = Math.random() < 0.5 ? 1 : -1;
      let x;
      if (anywhere) {
        x = import_phaser9.default.Math.Between(120, WORLD_WIDTH - 120);
        if (entry.predator && Math.abs(x - this.player.x) < 480) {
          x = x < this.player.x ? Math.max(120, this.player.x - 540) : Math.min(WORLD_WIDTH - 120, this.player.x + 540);
        }
      } else {
        const view = this.cameras.main.worldView;
        const margin = 130;
        x = dir === 1 ? Math.max(40, view.left - margin) : Math.min(WORLD_WIDTH - 40, view.right + margin);
      }
      const y = import_phaser9.default.Math.Between(WATER_SURFACE_Y + 45, WORLD_HEIGHT - SEABED_MARGIN - 45);
      this.spawnProceduralFishAt(entry, x, y, dir);
    }
    spawnFishAt(kind, x, y, dir) {
      const cfg = FISH_SPECIES[kind];
      const currentHeightPx = getRelativeFishTargetHeight(cfg.tier, this.tier, cfg.targetHeightPx);
      const scale = currentHeightPx / cfg.opaqueHeightPx;
      const depth = cfg.predator ? 115 : 95;
      let sprite = null;
      let spriteRig = null;
      let targetObj;
      if (cfg.animKey) {
        sprite = this.add.sprite(x, y, cfg.textureKey, 2).setOrigin(0.5, 0.5);
        sprite.play(cfg.animKey);
        sprite.setScale(scale);
        sprite.setFlipX(dir < 0);
        sprite.setDepth(depth);
        targetObj = sprite;
      } else {
        spriteRig = new RiggedSpriteFish(
          this,
          x,
          y,
          cfg.textureKey,
          depth,
          scale,
          dir
        );
        targetObj = spriteRig.mesh;
      }
      const speed = import_phaser9.default.Math.FloatBetween(cfg.speedMin, cfg.speedMax);
      this.fishes.push({
        sprite,
        rig: null,
        spriteRig,
        targetObj,
        config: cfg,
        catalogEntry: null,
        vx: dir * speed,
        vy: 0,
        dir,
        baseY: y,
        bobPhase: import_phaser9.default.Math.FloatBetween(0, Math.PI * 2),
        bobAmp: kind === "seahorse" ? 3 : cfg.predator ? 2 : 4,
        chasing: false,
        fleeing: false,
        alertIcon: null,
        baseScale: scale,
        currentHeightPx,
        panicTimer: 0,
        kinematics: createSwimKinematics(import_phaser9.default.Math.FloatBetween(0, Math.PI * 2))
      });
    }
    spawnProceduralFishAt(entry, x, y, dir) {
      const depth = entry.predator ? 115 : 95;
      const texKey = entry.spriteKey && this.textures.exists(entry.spriteKey) ? entry.spriteKey : "fish_chromis";
      const opaqueH = Math.max(64, entry.opaqueHeightPx ?? 256);
      const opaqueW = Math.max(64, entry.opaqueWidthPx ?? 320);
      const currentHeightPx = getRelativeFishTargetHeight(entry.tier, this.tier, entry.targetHeightPx);
      const scale = currentHeightPx / opaqueH;
      let sprite = null;
      let spriteRig = null;
      let targetObj;
      if (entry.animKey && this.anims.exists(entry.animKey)) {
        sprite = this.add.sprite(x, y, texKey, 2).setOrigin(0.5, 0.5);
        sprite.play(entry.animKey);
        sprite.setScale(scale);
        sprite.setFlipX(dir < 0);
        sprite.setDepth(depth);
        targetObj = sprite;
      } else {
        spriteRig = new RiggedSpriteFish(
          this,
          x,
          y,
          texKey,
          depth,
          scale,
          dir
        );
        targetObj = spriteRig.mesh;
      }
      const speed = import_phaser9.default.Math.FloatBetween(entry.speedMin, entry.speedMax);
      const synthConfig = {
        kind: "minnow",
        label: entry.label,
        bio: entry.bio,
        iconFile: entry.iconFile ?? "assets/sprites/fish_chromis.png",
        textureKey: texKey,
        animKey: entry.animKey,
        tier: entry.tier,
        predator: entry.predator,
        statusEffect: entry.statusEffect,
        score: entry.score,
        growth: entry.growth,
        targetHeightPx: entry.targetHeightPx,
        opaqueHeightPx: opaqueH,
        opaqueWidthPx: opaqueW,
        speedMin: entry.speedMin,
        speedMax: entry.speedMax,
        chaseSpeed: entry.chaseSpeed,
        detectRadius: entry.detectRadius,
        loseInterestRadius: entry.loseInterestRadius
      };
      this.fishes.push({
        sprite,
        rig: null,
        spriteRig,
        targetObj,
        config: synthConfig,
        catalogEntry: entry,
        vx: dir * speed,
        vy: 0,
        dir,
        baseY: y,
        bobPhase: import_phaser9.default.Math.FloatBetween(0, Math.PI * 2),
        bobAmp: entry.predator ? 2 : 4,
        chasing: false,
        fleeing: false,
        alertIcon: null,
        baseScale: scale,
        currentHeightPx,
        panicTimer: 0,
        kinematics: createSwimKinematics(import_phaser9.default.Math.FloatBetween(0, Math.PI * 2))
      });
    }
    updatePlayerScale() {
      const tierCfg = SIZE_TIERS[this.tier] ?? SIZE_TIERS[0];
      const megaBoost = this.megaJawTimer > 0 ? 1.24 : 1;
      this.playerBaseScale = tierCfg.targetHeightPx / PLAYER_BASE_OPAQUE_H * megaBoost * this.activeSkinAssets.frameScaleMult;
      this.player.setScale(this.playerBaseScale);
    }
    triggerDash() {
      if (this.dashCooldown > 0 && this.frenzyTimer <= 0) return;
      this.dashTimer = PLAYER_DASH_DURATION;
      this.dashCooldown = this.frenzyTimer > 0 ? 0.28 : PLAYER_DASH_COOLDOWN * this.evoBonuses.dashCooldownMult;
      this.audio.playDash();
      if (this.tutorialActive && this.tutorialStep === 2 && this.tutorialCompleteDelay <= 0) {
        this.tutorialDashed = true;
      }
      const tailOffset = this.facingRight ? -42 : 42;
      this.spawnBubbleBurst(this.player.x + tailOffset, this.player.y, 7, 12384255);
    }
    // ===========================================================================
    // --- MAIN SIMULATION LOOP ---
    // ===========================================================================
    update(_time, deltaMs) {
      if (this.isPaused) return;
      const dt = Math.min(deltaMs / 1e3, 0.05);
      if (this.screen === "playing" && (this.saveData.settings?.qualityMode ?? "auto") === "auto" && !this.cutscene?.isOpen() && !this.shop?.isOpen() && !this.fishDex?.isOpen() && !this.evolution?.isOpen() && !this.settingsOverlay?.isOpen()) {
        if (this.perfWarmupTimer > 0) {
          this.perfWarmupTimer -= dt;
        } else if (!isFastPerformanceMode()) {
          if (deltaMs > 26) {
            this.perfLowFrames += 1;
            this.envGfxTimer = Math.max(this.envGfxTimer, 0.09);
            this.floraGfxTimer = Math.max(this.floraGfxTimer, 0.11);
            if (this.perfLowFrames >= 24) {
              setAdaptiveLowPerf(true);
              this.updateParticleVisibility();
            }
          } else {
            this.perfLowFrames = Math.max(0, this.perfLowFrames - 2);
          }
        }
      }
      this.stepSimulation(dt);
    }
    stepSimulation(dt, forceEnvRedraw = false) {
      const t = this.time.now * 1e-3;
      if (this.screen === "map") {
        this.syncWindowState();
        return;
      }
      const modalCoversCanvas = this.shop?.isOpen() || this.fishDex?.isOpen() || this.evolution?.isOpen();
      if (!modalCoversCanvas) {
        this.updateEnvironment(dt, t, forceEnvRedraw);
        this.updateSpeechBubbles(dt);
      }
      if (this.screen === "title") {
        if (modalCoversCanvas) {
          this.syncWindowState();
          return;
        }
        const prevX = this.player.x;
        const prevY = this.player.y;
        const demoX = WORLD_WIDTH * 0.5 + Math.cos(t * 0.55) * 260;
        const demoY = WORLD_HEIGHT * 0.48 + Math.sin(t * 1.1) * 75;
        const vx = (demoX - prevX) / Math.max(0.016, dt);
        const vy = (demoY - prevY) / Math.max(0.016, dt);
        this.player.setPosition(demoX, demoY);
        const nowRight = vx >= 0;
        if (nowRight !== this.facingRight) {
          this.facingRight = nowRight;
          this.player.setFlipX(!this.facingRight);
          this.playerKinematics.flipSquash = 1;
        }
        const kin = stepSwimKinematics(this.playerKinematics, vx, vy, this.facingRight, dt, {
          baseFreq: 6.5,
          maxSpeed: 280
        });
        this.player.setAngle(kin.angleDeg);
        this.player.setScale(
          this.playerBaseScale,
          this.playerBaseScale
        );
        this.updatePlayerEvoVisuals(t, dt);
        this.updatePlayerHatTransform();
        this.updateNpcFish(dt, t, false);
        this.stateSyncAccum += dt;
        if (this.stateSyncAccum >= 0.1) {
          this.stateSyncAccum = 0;
          this.syncWindowState();
        }
        return;
      }
      if (this.screen !== "playing" || this.cutscene?.isOpen()) {
        this.updatePlayerEvoVisuals(t);
        this.updateNpcFish(dt, t, false);
        return;
      }
      if (this.dashTimer > 0) this.dashTimer = Math.max(0, this.dashTimer - dt);
      if (this.dashCooldown > 0) this.dashCooldown = Math.max(0, this.dashCooldown - dt);
      if (this.invulnTimer > 0) this.invulnTimer = Math.max(0, this.invulnTimer - dt);
      if (this.hurtBlinkTimer > 0) this.hurtBlinkTimer = Math.max(0, this.hurtBlinkTimer - dt);
      if (this.flipSquashTimer > 0) this.flipSquashTimer = Math.max(0, this.flipSquashTimer - dt);
      if (this.chompPopTimer > 0) this.chompPopTimer = Math.max(0, this.chompPopTimer - dt);
      if (this.breachHintCooldown > 0) this.breachHintCooldown = Math.max(0, this.breachHintCooldown - dt);
      if (this.megaJawSpawnCooldown > 0) this.megaJawSpawnCooldown = Math.max(0, this.megaJawSpawnCooldown - dt);
      if (this.comboTimer > 0) {
        this.comboTimer -= dt;
        this.frenzyMeter = Math.max(0, this.frenzyMeter - 14 * dt);
        if (this.comboTimer <= 0) {
          this.combo = 0;
        }
      } else if (this.frenzyMeter > 0) {
        this.frenzyMeter = Math.max(0, this.frenzyMeter - 28 * dt);
      }
      if (this.frenzyTimer > 0 && this.currentLevel.bonusKind !== "sky_breach") {
        this.frenzyTimer = Math.max(0, this.frenzyTimer - dt);
      }
      if (this.megaJawTimer > 0) {
        this.megaJawTimer = Math.max(0, this.megaJawTimer - dt);
        if (this.megaJawTimer <= 0) {
          this.exitMegaJawVisual();
        }
      }
      if (this.chompingTimer > 0) {
        this.chompingTimer -= dt;
        if (this.chompingTimer <= 0) {
          this.player.setTexture(
            this.activeSkinAssets.swimTexKey,
            this.activeSkinAssets.frameScaleMult === 1 ? 2 : 0
          );
          this.player.play(this.activeSkinAssets.swimAnimKey);
        }
      }
      if (this.currentLevel.isBonus && !this.mermaidActive) {
        this.bonusTimer = Math.max(0, this.bonusTimer - dt);
        this.bonusPearlSpawnTimer -= dt;
        if (this.bonusPearlSpawnTimer <= 0) {
          this.bonusPearlSpawnTimer = this.currentLevel.bonusKind === "pearl_frenzy" ? 0.65 : 1.6;
          const view = this.cameras.main.worldView;
          const px = import_phaser9.default.Math.Clamp(
            view.left + import_phaser9.default.Math.Between(140, Math.max(240, Math.round(view.width) - 140)),
            140,
            WORLD_WIDTH - 140
          );
          const py = import_phaser9.default.Math.Between(WATER_SURFACE_Y + 90, WORLD_HEIGHT - SEABED_MARGIN - 120);
          this.spawnPearlPickup(px, py, Math.random() < 0.25 ? 3 : 1, false, 0, 18);
        }
        if (this.bonusTimer <= 0) {
          this.startMermaidSequence();
        }
      } else if (this.gameMode === "daily" && this.activeDaily?.modifierId === "pearl_storm" && !this.mermaidActive) {
        this.bonusPearlSpawnTimer -= dt;
        if (this.bonusPearlSpawnTimer <= 0) {
          this.bonusPearlSpawnTimer = 2.4;
          const cam = this.cameras.main;
          const px = import_phaser9.default.Math.Clamp(
            cam.scrollX + import_phaser9.default.Math.Between(140, Math.max(240, cam.width - 140)),
            140,
            WORLD_WIDTH - 140
          );
          const py = import_phaser9.default.Math.Between(WATER_SURFACE_Y + 90, WORLD_HEIGHT - SEABED_MARGIN - 120);
          this.spawnPearlPickup(px, py, Math.random() < 0.35 ? 2 : 1, false, 0, 16);
        }
      }
      if (this.currentLevel.allowBreach && !this.mermaidActive) {
        this.skyPearlTimer -= dt;
        if (this.skyPearlTimer <= 0) {
          this.skyPearlTimer = this.currentLevel.bonusKind === "sky_breach" ? 3.5 : 8.5;
          let skyCount = 0;
          for (let i = 0; i < this.pearls.length; i++) {
            if (this.pearls[i].isSkyPearl) skyCount++;
          }
          if (skyCount < 10) {
            this.spawnSkyPearlArc(
              import_phaser9.default.Math.Clamp(this.player.x + import_phaser9.default.Math.Between(-360, 360), 240, WORLD_WIDTH - 240)
            );
          }
        }
        const maxSwoopers = this.currentLevel.id === 1 && this.gameMode === "campaign" ? this.tutorialActive ? 0 : 1 : this.difficultyProfile.maxSwoopers;
        this.swooperSpawnTimer -= dt;
        if (this.swooperSpawnTimer <= 0 && this.swoopers.length < maxSwoopers) {
          this.swooperSpawnTimer = import_phaser9.default.Math.FloatBetween(4.2, 6.8);
          this.spawnSwooper(false);
        }
      }
      this.updatePlayerMovement(dt, t);
      this.updateMission(dt, t);
      this.updateTutorial(dt);
      this.updatePlayerEvoVisuals(t, dt);
      this.updateStatusEffects(dt, t);
      this.updateSeabedClams(dt, t);
      this.updatePearlChests(dt, t);
      if (!this.mermaidActive) {
        this.updateSpawners(dt);
      }
      this.updateWhirlpools(dt);
      this.updateSubmarines(dt);
      this.updateDepthCharges(dt);
      this.updateSwoopers(dt, t);
      this.updatePowerups(dt, t);
      this.updatePearls(dt, t);
      this.updateStunOrbs(dt, t);
      this.updateCompanion(dt);
      if (this.screen !== "playing") return;
      this.updateNpcFish(dt, t, !this.mermaidActive);
      if (this.boss) {
        this.updateBoss(dt, t);
      }
      if (this.bossProjectiles.length > 0) {
        this.updateBossProjectiles(dt, t);
      }
      if (this.mermaidActive) {
        this.updateMermaidSequence(dt, t);
      }
      const activePowerup = this.megaJawTimer > 0 ? "megajaw" : this.frenzyTimer > 0 ? "frenzy" : null;
      const frenzyDur = POWERUP_INFO.frenzy.duration * this.evoBonuses.frenzyDurationMult;
      const megaDur = POWERUP_INFO.megajaw.duration * this.evoBonuses.frenzyDurationMult;
      const powerupRatio = activePowerup === "megajaw" ? Math.min(1, this.megaJawTimer / megaDur) : activePowerup === "frenzy" ? Math.min(1, this.frenzyTimer / frenzyDur) : 0;
      const effectiveDashCd = PLAYER_DASH_COOLDOWN * this.evoBonuses.dashCooldownMult;
      const dashReadyRatio = this.frenzyTimer > 0 ? 1 : 1 - import_phaser9.default.Math.Clamp(this.dashCooldown / effectiveDashCd, 0, 1);
      const maxLives = this.gameMode === "daily" && this.activeDaily?.maxLivesOverride ? this.activeDaily.maxLivesOverride : MAX_LIVES + this.evoBonuses.bonusMaxLives;
      this.hud.updateHud({
        level: this.currentLevel,
        gameMode: this.gameMode,
        endlessWave: this.endlessWave,
        endlessWaveKills: this.endlessWaveKills,
        endlessWaveTarget: this.endlessWaveTarget,
        dailyModifierName: this.activeDaily?.modifierName,
        score: this.score,
        pearls: this.saveData.pearls,
        combo: this.combo,
        frenzyMeter: this.frenzyMeter,
        lives: this.lives,
        maxLives,
        tier: this.tier,
        growth: this.growth,
        missionProgress: this.mission && !this.mission.requiresGrowth ? this.mission.progress : void 0,
        missionLabel: this.mission?.target ? this.mission.label : void 0,
        goalGrowth: this.currentLevel.goalGrowth,
        dashReadyRatio,
        activePowerup,
        powerupRatio,
        hasShield: this.hasShield,
        breachUnlocked: this.isBreachUnlocked(),
        bonusTimer: this.bonusTimer,
        mermaidActive: this.mermaidActive,
        bossActive: Boolean(this.boss),
        bossName: this.boss?.config.name ?? "",
        bossHp: this.boss?.hp ?? 0,
        bossMaxHp: this.boss?.maxHp ?? 1,
        bossStunned: this.boss?.phase === "stunned",
        bossAttackHint: this.boss ? bossAttackHints[this.resolveEffectiveBossStyle(this.boss)] : void 0,
        dayPhase: this.dayPhase
      });
      this.stateSyncAccum += dt;
      if (this.stateSyncAccum >= 0.1) {
        this.stateSyncAccum = 0;
        this.syncWindowState();
      }
    }
    updateEnvironment(dt, t, forceRedraw = false) {
      const view = this.cameras.main.worldView;
      this.farBg.tilePositionX = view.left * 0.25 + t * 8;
      this.midBg.tilePositionX = view.left * 0.62;
      const mobile = isMobileDevice();
      const fastPerf = isFastPerformanceMode();
      const lowDetail = fastPerf || mobile;
      if (this.screen === "playing") {
        this.timeOfDay = (this.timeOfDay + dt / 72) % 1;
      }
      let tintHex = 464184;
      let tintAlpha = 0;
      let beamMult = 1;
      let nightFactor = 0;
      if (this.timeOfDay < 0.42) {
        this.dayPhase = "day";
        tintAlpha = 0;
        beamMult = 1;
        nightFactor = 0;
      } else if (this.timeOfDay < 0.66) {
        this.dayPhase = "sunset";
        const u = (this.timeOfDay - 0.42) / 0.24;
        const peak = Math.sin(u * Math.PI);
        tintHex = 16743222;
        tintAlpha = 0.2 * peak;
        beamMult = 0.85;
        nightFactor = u * 0.35;
      } else {
        this.dayPhase = "night";
        const u = (this.timeOfDay - 0.66) / 0.34;
        const curve = Math.sin(u * Math.PI);
        tintHex = 464443;
        tintAlpha = 0.34 * Math.pow(curve, 0.55);
        beamMult = Math.max(0.18, 1 - curve * 0.82);
        nightFactor = Math.pow(curve, 0.65);
      }
      this.nightFactor = nightFactor;
      if (this.dayNightTintRect) {
        this.dayNightTintRect.setFillStyle(tintHex, tintAlpha);
      }
      this.envGfxTimer -= dt;
      this.floraGfxTimer -= dt;
      const drawEnvNow = forceRedraw || this.envGfxTimer <= 0;
      const drawFloraNow = forceRedraw || this.floraGfxTimer <= 0;
      if (drawEnvNow) {
        this.envGfxTimer = fastPerf ? 0.095 : mobile ? 0.056 : 0.032;
      }
      if (drawFloraNow) {
        this.floraGfxTimer = fastPerf ? 0.11 : mobile ? 0.068 : 0.036;
      }
      if (drawFloraNow) {
        this.updateSeabedCausticsAndFlora(t, beamMult, nightFactor, lowDetail);
      }
      if (drawEnvNow) {
        if (this.biolumeCoralSprites.length > 0) {
          if (nightFactor > 0.08) {
            const stepIdx = fastPerf ? 2 : 1;
            for (let i = 0; i < this.biolumeCoralSprites.length; i++) {
              const s = this.biolumeCoralSprites[i];
              if (i % stepIdx !== 0) {
                s.setVisible(false);
                continue;
              }
              const pulse = 0.8 + Math.sin(t * 2.6 + i * 1.1) * 0.2;
              s.setVisible(true).setScale(pulse * 1.05).setAlpha(0.65 * nightFactor * pulse);
            }
          } else {
            for (const s of this.biolumeCoralSprites) {
              s.setVisible(false);
            }
          }
        }
        if (this.thermalPlumeGfx && this.thermalPlumeGfx.visible && view.bottom >= WORLD_HEIGHT - 380) {
          this.thermalPlumeGfx.clear();
          const ventXs = [360, 920, 1460, 1940];
          for (let i = 0; i < ventXs.length; i++) {
            const vx = ventXs[i];
            if (vx < view.left - 80 || vx > view.right + 80) continue;
            const baseY = WORLD_HEIGHT - 28;
            const sway = Math.sin(t * 2.4 + i) * 18;
            this.thermalPlumeGfx.fillStyle(16745528, 0.22);
            this.thermalPlumeGfx.fillEllipse(vx, baseY, 74, 24);
            this.thermalPlumeGfx.fillStyle(6222591, 0.14);
            this.thermalPlumeGfx.beginPath();
            this.thermalPlumeGfx.moveTo(vx - 24, baseY);
            this.thermalPlumeGfx.lineTo(vx - 46 + sway, baseY - 340);
            this.thermalPlumeGfx.lineTo(vx + 46 + sway, baseY - 340);
            this.thermalPlumeGfx.lineTo(vx + 24, baseY);
            this.thermalPlumeGfx.closePath();
            this.thermalPlumeGfx.fillPath();
          }
        }
        if (this.waveLineGfx.visible && view.top <= WATER_SURFACE_Y + 32) {
          this.waveLineGfx.clear();
          this.waveLineGfx.lineStyle(6, 15137791, 0.85);
          this.waveLineGfx.beginPath();
          const stepX = lowDetail ? 48 : 32;
          const startX = Math.max(0, Math.floor(view.left / stepX) * stepX - stepX);
          const endX = Math.min(WORLD_WIDTH, view.right + 64);
          for (let x = startX; x <= endX; x += stepX) {
            const wy = WATER_SURFACE_Y + Math.sin(x * 0.025 + t * 4.5) * 6;
            if (x === startX) this.waveLineGfx.moveTo(x, wy);
            else this.waveLineGfx.lineTo(x, wy);
          }
          this.waveLineGfx.strokePath();
        }
        if (this.sunRaysGfx) {
          const dpr = getGameDpr();
          const cssW = Math.max(320, this.scale.width / dpr);
          const cssH = Math.max(240, this.scale.height / dpr);
          this.sunRaysGfx.setScale(dpr);
          drawVolumetricSunRays(
            this.sunRaysGfx,
            view.left,
            cssW,
            cssH,
            t,
            this.dayPhase,
            beamMult,
            nightFactor,
            this.currentLevel.beamColor,
            lowDetail
          );
        }
      }
      if (nightFactor > 0.04) {
        if (this.planktonHidden) {
          this.planktonHidden = false;
        }
        const pCount = fastPerf ? Math.ceil(this.planktonParticles.length * 0.5) : this.planktonParticles.length;
        if (pCount < this.planktonParticles.length) {
          for (let i = pCount; i < this.planktonParticles.length; i++) {
            if (this.planktonParticles[i].dot.visible) {
              this.planktonParticles[i].dot.setVisible(false);
            }
          }
        }
        if (!wasmStepPlankton(
          this.planktonParticles,
          pCount,
          dt,
          t,
          nightFactor,
          WATER_SURFACE_Y,
          WORLD_WIDTH,
          WORLD_HEIGHT
        )) {
          for (let i = 0; i < pCount; i++) {
            const p = this.planktonParticles[i];
            if (!p.dot.visible) p.dot.setVisible(true);
            p.dot.x += (p.vx + Math.sin(t * 1.6 + p.phase) * 14) * dt;
            p.dot.y += p.vy * dt;
            if (p.dot.y < WATER_SURFACE_Y + 25) {
              p.dot.y = WORLD_HEIGHT - 40;
              p.dot.x = import_phaser9.default.Math.Between(50, WORLD_WIDTH - 50);
            }
            if (p.dot.x < 30) p.dot.x = WORLD_WIDTH - 30;
            if (p.dot.x > WORLD_WIDTH - 30) p.dot.x = 30;
            const twinkle = 0.6 + Math.sin(t * 4.2 + p.phase) * 0.4;
            p.dot.setAlpha(nightFactor * 0.95 * twinkle);
            p.dot.setScale(0.95 + twinkle * 0.55);
          }
        }
      } else if (!this.planktonHidden) {
        this.planktonHidden = true;
        for (const p of this.planktonParticles) {
          p.dot.setVisible(false);
        }
      }
      const bCount = fastPerf ? Math.ceil(this.ambientBubbles.length * 0.55) : this.ambientBubbles.length;
      if (!wasmStepBubbles(
        this.ambientBubbles,
        bCount,
        dt,
        t,
        WATER_SURFACE_Y,
        WORLD_WIDTH,
        WORLD_HEIGHT
      )) {
        for (let i = 0; i < bCount; i++) {
          const b = this.ambientBubbles[i];
          b.img.y -= b.vy * dt;
          b.img.x += Math.sin(t * 2.2 + b.phase) * b.sway * dt;
          if (b.img.y < WATER_SURFACE_Y - 12) {
            b.img.y = WORLD_HEIGHT - 20;
            b.img.x = import_phaser9.default.Math.Between(60, WORLD_WIDTH - 60);
          }
        }
      }
    }
    updateSeabedCausticsAndFlora(t, beamMult, nightFactor, lowDetail = false) {
      if (!this.seabedCausticsGfx || !this.animatedFloraGfx) return;
      const view = this.cameras.main.worldView;
      for (const plant of this.reefPlants) {
        if (plant.sprite.x < view.left - 90 || plant.sprite.x > view.right + 90) continue;
        const rate = plant.row === 2 ? 0.29 : plant.row === 1 ? 0.65 : 0.42;
        const frame = plant.row * 8 + Math.floor((t * rate + plant.phase) * 8) % 8;
        if (Number(plant.sprite.frame.name) !== frame) plant.sprite.setFrame(frame);
      }
      drawSeabedFloraAndCaustics(
        this.seabedCausticsGfx,
        this.animatedFloraGfx,
        this.seabedFlora,
        (x) => this.getSeabedY(x),
        WORLD_WIDTH,
        view.left - 160,
        view.right + 160,
        t,
        this.dayPhase,
        beamMult,
        nightFactor,
        lowDetail
      );
    }
    spawnSkyPearlArc(centerX) {
      for (let i = -2; i <= 2; i++) {
        const x = import_phaser9.default.Math.Clamp(centerX + i * 64, 100, WORLD_WIDTH - 100);
        const arcLift = (4 - i * i) * 24;
        const y = WATER_SURFACE_Y - 148 - arcLift;
        const isCenterGold = i === 0;
        const glow = this.add.circle(x, y, isCenterGold ? 34 : 25, isCenterGold ? 16740569 : 16747744, 0.36).setDepth(116);
        const sprite = this.add.image(x, y, "pearl_gem").setScale(isCenterGold ? 0.24 : 0.19).setTint(isCenterGold ? 16752368 : 16747744).setDepth(118);
        this.pearls.push({
          sprite,
          glow,
          value: isCenterGold ? 3 : 1,
          scoreBonus: isCenterGold ? 300 : 140,
          isBubbleBonus: false,
          isSkyPearl: true,
          fromMermaid: false,
          vx: 0,
          vy: 0,
          baseY: y,
          phase: i * 0.6,
          life: 24
        });
      }
    }
    updatePlayerMovement(dt, t) {
      const tierCfg = SIZE_TIERS[this.tier] ?? SIZE_TIERS[0];
      const frenzyBoost = this.frenzyTimer > 0 ? 1.38 : 1;
      const poisonSlow = this.poisonTimer > 0 ? 0.58 : 1;
      const baseSpeed = this.dashTimer > 0 ? PLAYER_DASH_SPEED * this.evoBonuses.dashSpeedMult : PLAYER_BASE_SPEED * this.evoBonuses.swimSpeedMult;
      const maxSpeed = baseSpeed * tierCfg.speedMultiplier * frenzyBoost * poisonSlow * this.difficultyProfile.playerSpeedMult;
      let desiredVx = 0;
      let desiredVy = 0;
      let kbX = 0;
      let kbY = 0;
      if (this.cursors) {
        if (this.cursors.left.isDown || this.keyA.isDown) kbX -= 1;
        if (this.cursors.right.isDown || this.keyD.isDown) kbX += 1;
        if (this.cursors.up.isDown || this.keyW.isDown) kbY -= 1;
        if (this.cursors.down.isDown || this.keyS.isDown) kbY += 1;
      }
      let gpX = 0;
      let gpY = 0;
      const pads = typeof navigator !== "undefined" && navigator.getGamepads ? navigator.getGamepads() : [];
      const pad = pads?.[0];
      if (pad) {
        const ax0 = pad.axes[0] ?? 0;
        const ax1 = pad.axes[1] ?? 0;
        if (Math.abs(ax0) > 0.16) gpX = ax0;
        if (Math.abs(ax1) > 0.16) gpY = ax1;
        const dashDown = Boolean(pad.buttons[0]?.pressed || pad.buttons[7]?.pressed);
        if (dashDown && !this.gamepadDashPrev) {
          this.triggerDash();
        }
        this.gamepadDashPrev = dashDown;
      }
      const touchVec = this.touchControls?.getVector() ?? { x: 0, y: 0 };
      if (this.chestStunTimer > 0) {
        this.chestStunTimer = Math.max(0, this.chestStunTimer - dt);
      }
      if (this.shockTimer > 0) {
        desiredVx = Math.sin(t * 70) * 85;
        desiredVy = Math.cos(t * 70) * 85;
      } else if (this.chestStunTimer > 0) {
        desiredVx = this.playerVx * 0.45 + Math.sin(t * 48) * 55;
        desiredVy = this.playerVy * 0.45 + Math.cos(t * 48) * 35;
      } else if (Math.abs(touchVec.x) > 0.08 || Math.abs(touchVec.y) > 0.08) {
        this.pointerActive = false;
        desiredVx = touchVec.x * maxSpeed;
        desiredVy = touchVec.y * maxSpeed;
      } else if (kbX !== 0 || kbY !== 0) {
        this.pointerActive = false;
        const len = Math.hypot(kbX, kbY) || 1;
        desiredVx = kbX / len * maxSpeed;
        desiredVy = kbY / len * maxSpeed;
      } else if (gpX !== 0 || gpY !== 0) {
        this.pointerActive = false;
        const len = Math.min(1, Math.hypot(gpX, gpY));
        const ang = Math.atan2(gpY, gpX);
        desiredVx = Math.cos(ang) * maxSpeed * len;
        desiredVy = Math.sin(ang) * maxSpeed * len;
      } else if (this.pointerActive) {
        const cam = this.cameras.main;
        const worldPoint = cam.getWorldPoint(this.pointerScreenX, this.pointerScreenY);
        const dx = worldPoint.x - this.player.x;
        const dy = worldPoint.y - this.player.y;
        const dist = Math.hypot(dx, dy);
        if (dist > 14) {
          const ramp = import_phaser9.default.Math.Clamp(dist / 135, 0.18, 1);
          desiredVx = dx / dist * maxSpeed * ramp;
          desiredVy = dy / dist * maxSpeed * ramp;
        }
      }
      if (this.skyDropping) {
        if (!this.skyDropSplashed) {
          this.playerVx = import_phaser9.default.Math.Linear(this.playerVx, desiredVx * 0.25, Math.min(1, 2.5 * dt));
          this.playerVy += 1180 * dt;
          this.player.x = import_phaser9.default.Math.Clamp(this.player.x + this.playerVx * dt, 70, WORLD_WIDTH - 70);
          this.player.y += this.playerVy * dt;
          this.player.setAngle(this.facingRight ? 62 : -62);
          if (this.player.y >= WATER_SURFACE_Y) {
            this.skyDropSplashed = true;
            this.player.y = WATER_SURFACE_Y + 8;
            this.playerVy = Math.min(420, this.playerVy * 0.44);
            this.audio.playDash();
            this.cameras.main.shake(130, 5e-3);
            this.spawnWaterSplashCrown(this.player.x, WATER_SURFACE_Y);
            this.spawnBubbleBurst(this.player.x, WATER_SURFACE_Y + 6, 22, 14220287);
            this.spawnSpeechBubble(
              this.player,
              import_phaser9.default.Utils.Array.GetRandom(["Splash!", "I'm back!", "Ready to CHOMP!"]),
              true,
              1.2
            );
          }
        } else {
          this.playerVx = import_phaser9.default.Math.Linear(this.playerVx, desiredVx * 0.65, Math.min(1, 5 * dt));
          this.playerVy = import_phaser9.default.Math.Linear(this.playerVy, 60, Math.min(1, 4.8 * dt));
          this.player.x = import_phaser9.default.Math.Clamp(this.player.x + this.playerVx * dt, 54, WORLD_WIDTH - 54);
          this.player.y = import_phaser9.default.Math.Clamp(
            this.player.y + this.playerVy * dt,
            WATER_SURFACE_Y + 12,
            WORLD_HEIGHT - SEABED_MARGIN
          );
          this.player.setAngle(import_phaser9.default.Math.Linear(this.player.angle, 0, Math.min(1, 9 * dt)));
          if (this.player.y >= WATER_SURFACE_Y + 125 || this.playerVy < 95) {
            this.skyDropping = false;
            this.skyDropSplashed = false;
            if (!this.currentLevel.allowBreach) {
              this.skyBgGfx.setVisible(false);
              this.waveLineGfx.setVisible(false);
              this.cameras.main.setBounds(0, 0, WORLD_WIDTH, WORLD_HEIGHT);
            }
          }
        }
      } else if (this.airborne) {
        this.playerVx = import_phaser9.default.Math.Linear(this.playerVx, desiredVx * 0.85, Math.min(1, 2.5 * dt));
        this.playerVy += 960 * dt;
        this.player.x = import_phaser9.default.Math.Clamp(this.player.x + this.playerVx * dt, 54, WORLD_WIDTH - 54);
        this.player.y = Math.max(SKY_TOP_Y + 70, this.player.y + this.playerVy * dt);
        this.airSpin += (this.facingRight ? 520 : -520) * dt;
        this.player.setAngle(this.airSpin);
        if (this.player.y >= WATER_SURFACE_Y && this.playerVy > 0) {
          this.airborne = false;
          this.airSpin = 0;
          this.player.y = WATER_SURFACE_Y + 8;
          this.playerVy *= 0.45;
          this.audio.playDash();
          this.cameras.main.shake(110, 4e-3);
          this.spawnWaterSplashCrown(this.player.x, WATER_SURFACE_Y);
          this.spawnBubbleBurst(this.player.x, WATER_SURFACE_Y, 18, 14220287);
          this.score += 150;
          this.spawnScorePopup(this.player.x, WATER_SURFACE_Y - 12, "SPLASHDOWN! +150", "#6BFFEA", 26);
        }
      } else {
        const accel = this.dashTimer > 0 ? 16 : 9.4;
        this.playerVx = import_phaser9.default.Math.Linear(this.playerVx, desiredVx, Math.min(1, accel * dt));
        this.playerVy = import_phaser9.default.Math.Linear(this.playerVy, desiredVy, Math.min(1, accel * dt));
        for (const wp of this.whirlpools) {
          const dx = wp.x - this.player.x;
          const dy = wp.y - this.player.y;
          const dist = Math.hypot(dx, dy);
          if (dist < wp.radius && dist > 8) {
            const strength = (1 - dist / wp.radius) * HAZARD_CONFIG.whirlpoolPull * (this.dashTimer > 0 ? 0.2 : 1);
            const nx = dx / dist;
            const ny = dy / dist;
            this.playerVx += (nx * strength - ny * strength * 0.55) * dt * 2.5;
            this.playerVy += (ny * strength + nx * strength * 0.55) * dt * 2.5;
          }
        }
        const nextX = import_phaser9.default.Math.Clamp(this.player.x + this.playerVx * dt, 54, WORLD_WIDTH - 54);
        const nextY = this.player.y + this.playerVy * dt;
        if (this.currentLevel.allowBreach && nextY < WATER_SURFACE_Y && this.playerVy < -130) {
          const hasSpeedBonus = this.dashTimer > 0 || this.frenzyTimer > 0;
          if (this.isBreachUnlocked() && hasSpeedBonus) {
            this.airborne = true;
            this.airSpin = this.player.angle;
            this.player.x = nextX;
            this.player.y = WATER_SURFACE_Y - 8;
            this.playerVy = import_phaser9.default.Math.Clamp(this.playerVy * 1.15, -830, -680);
            this.audio.playDash();
            this.spawnBubbleBurst(this.player.x, WATER_SURFACE_Y, 16, 16777215);
            this.spawnSpeechBubble(this.player, import_phaser9.default.Utils.Array.GetRandom(["Wheee!", "Sky Jump!"]), true, 1.2);
          } else {
            this.player.x = nextX;
            this.player.y = WATER_SURFACE_Y;
            if (this.breachHintCooldown <= 0) {
              this.breachHintCooldown = 4.5;
              this.spawnSpeechBubble(
                this.player,
                this.isBreachUnlocked() ? "Dash up to jump!" : "Buy Sky Breach in Shop!",
                true,
                1.6
              );
            }
          }
        } else {
          this.player.x = nextX;
          this.player.y = import_phaser9.default.Math.Clamp(nextY, WATER_SURFACE_Y, WORLD_HEIGHT - SEABED_MARGIN);
        }
      }
      if (this.playerVx > 32 && !this.facingRight) {
        this.facingRight = true;
        this.player.setFlipX(false);
        this.flipSquashTimer = 0.16;
        this.playerKinematics.flipSquash = 1;
        this.audio.playSwimTurn();
      } else if (this.playerVx < -32 && this.facingRight) {
        this.facingRight = false;
        this.player.setFlipX(true);
        this.flipSquashTimer = 0.16;
        this.playerKinematics.flipSquash = 1;
        this.audio.playSwimTurn();
      }
      const speed = Math.hypot(this.playerVx, this.playerVy);
      const kin = stepSwimKinematics(
        this.playerKinematics,
        this.playerVx,
        this.playerVy,
        this.facingRight,
        dt,
        {
          baseFreq: 6.8,
          maxSpeed: PLAYER_BASE_SPEED,
          dashing: this.dashTimer > 0 || this.frenzyTimer > 0,
          chomping: this.chompingTimer > 0 || this.chompPopTimer > 0
        }
      );
      if (!this.airborne && !this.skyDropping) {
        this.player.setAngle(kin.angleDeg);
      }
      let sx = this.playerBaseScale;
      let sy = this.playerBaseScale;
      if (this.airborne) {
        sx = this.playerBaseScale * 1.15;
        sy = this.playerBaseScale * 0.88;
      }
      this.player.setScale(sx, sy);
      if (this.player.anims.isPlaying && this.player.anims.currentAnim?.key === this.activeSkinAssets.swimAnimKey) {
        this.player.anims.timeScale = import_phaser9.default.Math.Clamp(0.85 + speed / 340, 0.85, 1.9);
      }
      if (this.hurtBlinkTimer > 0) {
        this.player.setAlpha(Math.sin(t * 32) > 0 ? 1 : 0.42);
      } else {
        this.player.setAlpha(1);
      }
      this.updatePlayerHatTransform();
      const fastTrail = this.dashTimer > 0 || this.frenzyTimer > 0 || this.airborne;
      if (fastTrail) {
        this.trailTimer -= dt;
        if (this.trailTimer <= 0) {
          this.trailTimer = 0.055;
          this.spawnCustomTrailParticle(true);
        }
      } else if (this.equippedTrail !== "bubbles" && speed > 90) {
        this.swimTrailTimer -= dt;
        if (this.swimTrailTimer <= 0) {
          this.swimTrailTimer = 0.14;
          this.spawnCustomTrailParticle(false);
        }
      }
      if (this.hasShield) {
        const rad = (SIZE_TIERS[this.tier]?.targetHeightPx ?? 64) * 0.78 + Math.sin(t * 7) * 3;
        if (this.shieldBubbleImg) {
          this.shieldBubbleImg.setVisible(true).setPosition(this.player.x, this.player.y).setScale(rad * 2 / 96).setRotation(t * 1.5);
        }
        this.shieldBubble.setVisible(false);
      } else {
        if (this.shieldBubbleImg) this.shieldBubbleImg.setVisible(false);
        this.shieldBubble.setVisible(false);
      }
    }
    spawnCustomTrailParticle(intense) {
      const px = this.player.x + (this.facingRight ? -32 : 32);
      const py = this.player.y + import_phaser9.default.Math.Between(-14, 14);
      let key = "fx_bubble";
      let tint = 16777215;
      let scale = intense ? 0.42 : 0.3;
      if (this.frenzyTimer > 0 || this.equippedTrail === "sparkles") {
        key = "fx_spark";
        tint = this.frenzyTimer > 0 ? 16770652 : 16773258;
        scale = intense ? 0.38 : 0.28;
      } else if (this.equippedTrail === "lightning") {
        key = "fx_spark";
        tint = import_phaser9.default.Utils.Array.GetRandom([5169663, 10222079, 16770652]);
        scale = intense ? 0.42 : 0.3;
      } else if (this.equippedTrail === "fire") {
        key = "fx_spark";
        tint = import_phaser9.default.Utils.Array.GetRandom([16732710, 16749604, 16769095]);
        scale = intense ? 0.44 : 0.32;
      } else if (this.equippedTrail === "rainbow") {
        key = "fx_bubble";
        tint = import_phaser9.default.Utils.Array.GetRandom([16739229, 16769095, 7077770, 5169663, 12946687]);
        scale = intense ? 0.46 : 0.34;
      } else if (this.equippedTrail === "hearts") {
        key = "ui_heart";
        tint = 16777215;
        scale = intense ? 0.42 : 0.3;
      } else if (this.equippedTrail === "pearls") {
        key = "pearl_gem";
        tint = 16777215;
        scale = intense ? 0.14 : 0.1;
      }
      const p = this.add.image(px, py, key).setScale(scale).setDepth(110);
      if (tint !== 16777215) p.setTint(tint);
      this.tweens.add({
        targets: p,
        alpha: 0,
        scale: scale * 0.25,
        y: p.y - 24,
        duration: 420,
        onComplete: () => p.destroy()
      });
    }
    updateTutorial(dt) {
      if (!this.tutorialActive || this.currentLevel.id !== 1) return;
      if (this.mermaidActive) {
        this.tutorialActive = false;
        this.tutorialStep = 4;
        this.hud.hideTutorialPrompt(false);
        return;
      }
      const moved = import_phaser9.default.Math.Distance.Between(
        this.tutorialPrevX,
        this.tutorialPrevY,
        this.player.x,
        this.player.y
      );
      this.tutorialPrevX = this.player.x;
      this.tutorialPrevY = this.player.y;
      if (this.tutorialCompleteDelay > 0) {
        this.tutorialCompleteDelay -= dt;
        if (this.tutorialCompleteDelay <= 0) {
          this.tutorialStep += 1;
          this.tutorialStepTimer = 0;
          if (this.tutorialStep === 1) {
            const eaten = Math.min(3, this.fishEaten);
            this.hud.showTutorialPrompt(
              "EAT & GROW",
              "Chomp smaller fish & plankton to grow!",
              `${eaten}/3`,
              3791206
            );
          } else if (this.tutorialStep === 2) {
            this.tutorialDashed = false;
            this.hud.showTutorialPrompt(
              "DASH",
              "Click, tap, or press Space to Dash!",
              "3/4",
              16758832
            );
          } else if (this.tutorialStep === 3) {
            this.hud.showTutorialPrompt(
              "WATCH OUT",
              "Avoid bigger fish until you grow!",
              "4/4",
              16734834
            );
            if (!this.tutorialPredatorSpawned) {
              this.tutorialPredatorSpawned = true;
              const hasPred = this.fishes.some((f) => f.config.predator);
              if (!hasPred) {
                this.spawnFish("barracuda", false);
              }
            }
          } else {
            this.tutorialActive = false;
            this.hud.hideTutorialPrompt(false);
          }
        }
        return;
      }
      this.tutorialStepTimer += dt;
      if (this.tutorialStep === 0) {
        this.tutorialDistMoved += moved;
        if (this.tutorialDistMoved >= 135) {
          this.tutorialCompleteDelay = 0.65;
          this.audio.playPearlChime(false);
          this.hud.showTutorialPrompt(
            "SWIM",
            "Move your mouse or finger to swim!",
            "\u2713",
            3909862,
            true
          );
        }
      } else if (this.tutorialStep === 1) {
        const eatGoal = 3;
        const eaten = Math.min(eatGoal, this.fishEaten);
        if (eaten >= eatGoal) {
          this.tutorialCompleteDelay = 0.7;
          this.audio.playPearlChime(false);
          this.hud.showTutorialPrompt(
            "EAT & GROW",
            "Chomp smaller fish & plankton to grow!",
            "\u2713",
            3791206,
            true
          );
        } else {
          this.hud.showTutorialPrompt(
            "EAT & GROW",
            "Chomp smaller fish & plankton to grow!",
            `${eaten}/${eatGoal}`,
            3791206
          );
        }
      } else if (this.tutorialStep === 2) {
        if (this.tutorialDashed) {
          this.tutorialCompleteDelay = 0.7;
          this.audio.playPearlChime(false);
          this.hud.showTutorialPrompt(
            "DASH",
            "Click, tap, or press Space to Dash!",
            "\u2713",
            16758832,
            true
          );
        }
      } else if (this.tutorialStep === 3) {
        if (this.tutorialStepTimer >= 4.5) {
          this.tutorialActive = false;
          this.tutorialStep = 4;
          this.hud.hideTutorialPrompt(false);
        }
      }
    }
    updateSpawners(dt) {
      const isLevel1 = this.currentLevel.id === 1;
      const baseMaxFish = this.boss ? 6 : this.currentLevel.isBonus ? 13 : isLevel1 ? 16 : 17;
      const maxFish = isFastPerformanceMode() ? Math.min(baseMaxFish, 9) : isMobileDevice() ? Math.min(baseMaxFish, 12) : baseMaxFish;
      const predatorCount = this.fishes.filter((f) => f.config.predator).length;
      this.fishSpawnTimer -= dt;
      if (this.fishSpawnTimer <= 0 && this.fishes.length < maxFish) {
        this.fishSpawnTimer = this.boss ? 1.6 : 0.85;
        const roll = Math.random();
        const tutorialBlocksPred = isLevel1 && this.tutorialActive && this.tutorialStep < 3;
        const maxPred = isLevel1 ? 1 : this.currentLevel.maxPredators;
        const allowPred = !this.boss && !this.currentLevel.isBonus && !tutorialBlocksPred && predatorCount < maxPred;
        let targetTier = 0;
        let isPredSpawn = false;
        let forceShark = false;
        if (this.boss || this.currentLevel.isBonus) {
          targetTier = roll < 0.6 ? 0 : 1;
        } else if (this.tier === 0) {
          if (isLevel1) {
            if (roll < 0.7) targetTier = 0;
            else if (roll < 0.92 || !allowPred) targetTier = 1;
            else {
              targetTier = 2;
              isPredSpawn = true;
            }
          } else if (roll < 0.54) targetTier = 0;
          else if (roll < 0.8) targetTier = 1;
          else if (roll < 0.92 || !allowPred) targetTier = 2;
          else {
            targetTier = 2;
            isPredSpawn = true;
          }
        } else if (this.tier === 1) {
          if (roll < 0.32) targetTier = 0;
          else if (roll < 0.68) targetTier = 1;
          else if (roll < 0.84 || !allowPred) targetTier = 2;
          else if (roll < 0.94 || !this.currentLevel.hasSharks) {
            targetTier = 2;
            isPredSpawn = true;
          } else {
            targetTier = 3;
            isPredSpawn = true;
            forceShark = true;
          }
        } else if (this.tier === 2) {
          if (roll < 0.2) targetTier = 0;
          else if (roll < 0.44) targetTier = 1;
          else if (roll < 0.72 || !allowPred) targetTier = 2;
          else if (roll < 0.88 || !this.currentLevel.hasSharks) {
            targetTier = 2;
            isPredSpawn = true;
          } else {
            targetTier = 3;
            isPredSpawn = true;
            forceShark = true;
          }
        } else {
          if (roll < 0.14) targetTier = 0;
          else if (roll < 0.32) targetTier = 1;
          else if (roll < 0.56 || !allowPred) targetTier = 2;
          else if (roll < 0.78 || !this.currentLevel.hasSharks) {
            targetTier = 2;
            isPredSpawn = true;
          } else {
            targetTier = 3;
            isPredSpawn = true;
            forceShark = true;
          }
        }
        const needsPrey = this.gameMode === "campaign" && this.currentLevel.id <= MAIN_LEVEL_COUNT && !this.boss && this.fishes.filter((f) => f.config.tier <= this.tier).length < 4;
        const predBias = this.difficultyProfile.predatorSpawnBias;
        if (needsPrey) {
          this.spawnProceduralFish(Math.min(1, this.tier), false, false);
        } else if (forceShark) {
          this.spawnFish("shark", false);
        } else if (isPredSpawn && Math.random() < Math.min(0.75, 0.45 + predBias)) {
          const kind = this.pickFishByTier(targetTier, true);
          this.spawnFish(kind, false);
        } else if (allowPred && !isPredSpawn && predBias > 0.06 && Math.random() < predBias * 0.45) {
          const predTier = this.currentLevel.hasSharks && this.tier >= 1 && Math.random() < 0.35 ? 3 : 2;
          const kind = this.pickFishByTier(predTier, true);
          this.spawnFish(kind, false);
        } else {
          this.spawnProceduralFish(targetTier, isPredSpawn, false);
        }
      }
      if (!this.boss && this.currentLevel.whirlpoolInterval > 0) {
        this.whirlpoolSpawnTimer -= dt;
        if (this.whirlpoolSpawnTimer <= 0 && this.whirlpools.length < this.difficultyProfile.maxWhirlpools) {
          this.whirlpoolSpawnTimer = this.currentLevel.whirlpoolInterval;
          this.spawnWhirlpool();
        }
      }
      if (!this.boss && this.currentLevel.subInterval > 0) {
        this.subSpawnTimer -= dt;
        if (this.subSpawnTimer <= 0 && this.submarines.length < this.difficultyProfile.maxSubmarines) {
          this.subSpawnTimer = this.currentLevel.subInterval;
          this.spawnSubmarine();
        }
      }
      this.powerupSpawnTimer -= dt;
      if (this.powerupSpawnTimer <= 0 && this.powerups.length < 2) {
        this.powerupSpawnTimer = this.currentLevel.powerupInterval;
        this.spawnPowerup();
      }
    }
    // ===========================================================================
    // --- SEABED CLAMS (GROWING WHITE GROWTH PEARLS ANCHORED ON SEABED) ---
    // ===========================================================================
    clearClams() {
      for (const c of this.clams) {
        c.shadow.destroy();
        c.sprite.destroy();
        c.pearlSprite?.destroy();
      }
      this.clams = [];
    }
    spawnSeabedClams() {
      this.clearClams();
      const positions = [580, 1620];
      for (let i = 0; i < positions.length; i++) {
        const x = positions[i];
        const y = Math.min(WORLD_HEIGHT - 22, this.getSeabedY(x) + 32);
        const shadow = this.add.ellipse(x, y + 5, 98, 22, 3021320, 0.36).setDepth(62);
        const sprite = this.add.sprite(x, y, "seabed_clam", 0).setOrigin(0.5, 0.96).setScale(0.28).setDepth(64);
        const pearlSprite = this.add.image(x, y - 22, "fx_wasm_white_pearl").setDepth(65).setVisible(false);
        const clam = {
          x,
          y,
          shadow,
          sprite,
          pearlSprite,
          state: "growing",
          growthProgress: i === 0 ? 0.28 : 0.1,
          growthDuration: import_phaser9.default.Math.FloatBetween(26, 36),
          openTimer: 0,
          hasPearl: false
        };
        this.drawSeabedClam(clam, 0);
        this.clams.push(clam);
      }
    }
    drawSeabedClam(c, t) {
      const { x, y } = c;
      if (c.state === "open") {
        c.sprite.setFrame(2);
        const wiggle = c.openTimer < 1.2 ? Math.sin(t * 28) * 2.2 : 0;
        c.sprite.setAngle(wiggle);
        if (c.hasPearl) {
          const py = y - 22;
          const pulse = 1 + Math.sin(t * 5.5 + x) * 0.08;
          c.pearlSprite.setVisible(true).setPosition(x, py).setScale(0.85 * pulse).setAlpha(1);
        } else {
          c.pearlSprite.setVisible(false);
        }
      } else {
        c.sprite.setAngle(0);
        if (c.growthProgress < 0.45) {
          c.sprite.setFrame(0);
          const breathe = 1 + Math.sin(t * 3 + x) * 0.018;
          c.sprite.setScale(0.28 * breathe, 0.28 / breathe);
          c.pearlSprite.setVisible(false);
        } else {
          c.sprite.setFrame(1);
          const growFrac = import_phaser9.default.Math.Clamp((c.growthProgress - 0.45) / 0.55, 0, 1);
          const py = y - 19;
          c.pearlSprite.setVisible(true).setPosition(x, py).setScale(0.35 + growFrac * 0.45).setAlpha(0.65 + growFrac * 0.35);
        }
      }
    }
    updateSeabedClams(dt, t) {
      const playerRad = (SIZE_TIERS[this.tier]?.targetHeightPx ?? 54) * 0.58;
      const clamReach = playerRad + 44 + this.evoBonuses.pearlMagnetBonusPx * 0.55;
      const views = getWasmViews();
      if (views && views.exports.step_clams_batch && this.clams.length > 0) {
        const count = Math.min(this.clams.length, WASM_MAX_CLAMS);
        const f32 = views.clamsF32;
        const u32 = views.clamsU32;
        for (let i = 0; i < count; i++) {
          const c = this.clams[i];
          const fb = i * WASM_CLAM_F32_STRIDE;
          const ub = i * WASM_CLAM_U32_STRIDE;
          f32[fb + 0] = c.x;
          f32[fb + 1] = c.y;
          f32[fb + 2] = c.growthProgress;
          f32[fb + 3] = c.growthDuration;
          f32[fb + 4] = c.openTimer;
          u32[ub + 0] = c.state === "open" ? 1 : 0;
          u32[ub + 1] = c.hasPearl ? 1 : 0;
          u32[ub + 2] = 0;
        }
        views.exports.step_clams_batch(
          count,
          this.player.x,
          this.player.y,
          clamReach,
          this.mermaidActive ? 1 : 0,
          dt
        );
        for (let i = 0; i < count; i++) {
          const c = this.clams[i];
          const fb = i * WASM_CLAM_F32_STRIDE;
          const ub = i * WASM_CLAM_U32_STRIDE;
          c.growthProgress = f32[fb + 2];
          c.openTimer = f32[fb + 4];
          const prevSt = c.state;
          c.state = u32[ub + 0] === 1 ? "open" : "growing";
          c.hasPearl = u32[ub + 1] !== 0;
          const outFlags = u32[ub + 2];
          if (outFlags & 1 && prevSt !== "open") {
            c.sprite.setFrame(2);
            this.tweens.killTweensOf(c.sprite);
            c.sprite.setScale(0.32, 0.24);
            this.tweens.add({
              targets: c.sprite,
              scaleX: 0.28,
              scaleY: 0.28,
              duration: 240,
              ease: "Back.easeOut"
            });
            const view = this.cameras.main.worldView;
            if (c.x >= view.left - 80 && c.x <= view.right + 80) {
              this.audio.playClamOpen();
            }
          }
          if (outFlags & 4) {
            c.growthDuration = import_phaser9.default.Math.FloatBetween(26, 36);
            c.sprite.setFrame(0);
          }
          this.drawSeabedClam(c, t);
          if (outFlags & 2) {
            c.growthDuration = import_phaser9.default.Math.FloatBetween(26, 36);
            c.sprite.setFrame(0);
            this.drawSeabedClam(c, t);
            const gpGained = 1 + this.evoBonuses.extraGrowthPearlsPerClam;
            this.saveData.growthPearls = (this.saveData.growthPearls ?? 0) + gpGained;
            this.levelGrowthPearlsEarned += gpGained;
            this.saveRecords();
            this.evolution?.updateSave(this.saveData);
            this.hud.applySkinPreview(this.saveData);
            this.score += Math.round(120 * this.difficultyProfile.scoreMult);
            this.growth += Math.round(6 * this.evoBonuses.growthGainMult * this.difficultyProfile.growthMult);
            this.audio.playPearlChime(true);
            this.spawnBubbleBurst(c.x, c.y - 24, 12, 16777215);
            this.spawnScorePopup(
              c.x,
              c.y - 46,
              `+${gpGained} GROWTH PEARL${gpGained > 1 ? "S" : ""}!`,
              "#FFFFFF",
              25
            );
            this.spawnSpeechBubble(this.player, "Yum! Growth pearl!", true, 1.2);
            this.checkGrowthProgress();
          }
        }
        return;
      }
      const viewFallback = this.cameras.main.worldView;
      for (let i = 0; i < this.clams.length; i++) {
        const c = this.clams[i];
        const onScreen = c.x >= viewFallback.left - 120 && c.x <= viewFallback.right + 120;
        if (c.state === "growing") {
          c.growthProgress += dt / c.growthDuration;
          if (c.growthProgress >= 1) {
            c.growthProgress = 1;
            c.state = "open";
            c.hasPearl = true;
            c.openTimer = 6.2;
            c.sprite.setFrame(2);
            this.tweens.killTweensOf(c.sprite);
            c.sprite.setScale(0.32, 0.24);
            this.tweens.add({
              targets: c.sprite,
              scaleX: 0.28,
              scaleY: 0.28,
              duration: 240,
              ease: "Back.easeOut"
            });
            const view = this.cameras.main.worldView;
            if (c.x >= view.left - 80 && c.x <= view.right + 80) {
              this.audio.playClamOpen();
            }
          }
        } else {
          c.openTimer -= dt;
          if (c.openTimer <= 0) {
            c.state = "growing";
            c.hasPearl = false;
            c.growthProgress = 0;
            c.growthDuration = import_phaser9.default.Math.FloatBetween(26, 36);
            c.sprite.setFrame(0);
          }
        }
        if (onScreen) {
          this.drawSeabedClam(c, t);
        }
        if (c.state === "open" && c.hasPearl && !this.mermaidActive) {
          const dx = this.player.x - c.x;
          const dy = this.player.y - (c.y - 22);
          if (dx * dx + dy * dy < clamReach * clamReach) {
            c.hasPearl = false;
            c.state = "growing";
            c.growthProgress = 0;
            c.growthDuration = import_phaser9.default.Math.FloatBetween(26, 36);
            c.sprite.setFrame(0);
            this.drawSeabedClam(c, t);
            const gpGained = 1 + this.evoBonuses.extraGrowthPearlsPerClam;
            this.saveData.growthPearls = (this.saveData.growthPearls ?? 0) + gpGained;
            this.levelGrowthPearlsEarned += gpGained;
            this.saveRecords();
            this.evolution?.updateSave(this.saveData);
            this.hud.applySkinPreview(this.saveData);
            this.score += Math.round(120 * this.difficultyProfile.scoreMult);
            this.growth += Math.round(6 * this.evoBonuses.growthGainMult * this.difficultyProfile.growthMult);
            this.audio.playPearlChime(true);
            this.spawnBubbleBurst(c.x, c.y - 24, 12, 16777215);
            this.spawnScorePopup(
              c.x,
              c.y - 46,
              `+${gpGained} GROWTH PEARL${gpGained > 1 ? "S" : ""}!`,
              "#FFFFFF",
              25
            );
            this.spawnSpeechBubble(this.player, "Yum! Growth pearl!", true, 1.2);
            this.checkGrowthProgress();
          }
        }
      }
    }
    // ===========================================================================
    // --- RARE GLOWING PEARL CHESTS (TIMED BONUS GROWTH & SNAP HAZARD) ---
    // ===========================================================================
    clearPearlChests() {
      for (const ch of this.pearlChests) {
        this.tweens.killTweensOf(ch.sprite);
        ch.shadow.destroy();
        ch.sprite.destroy();
        ch.glowImg?.destroy();
        ch.pearlImg?.destroy();
        ch.warnImg?.destroy();
        ch.snapRingImg?.destroy();
      }
      this.pearlChests = [];
    }
    spawnPearlChests() {
      this.clearPearlChests();
      const positions = [930, 1705];
      const baseScale = 0.22;
      for (let i = 0; i < positions.length; i++) {
        const x = positions[i];
        const y = Math.min(WORLD_HEIGHT - 18, this.getSeabedY(x) + 34);
        const shadow = this.add.ellipse(x, y + 4, 114, 24, 2364166, 0.42).setDepth(62);
        const glowImg = this.add.image(x, y - 47, "fx_wasm_glow_soft").setDepth(63).setVisible(false);
        const sprite = this.add.sprite(x, y, "pearl_chest", 0).setOrigin(0.5, 0.96).setScale(baseScale).setDepth(64);
        const pearlImg = this.add.image(x, y - 47, "fx_wasm_gold_pearl").setDepth(65).setVisible(false);
        const warnImg = this.add.image(x, y - 102, "fx_wasm_warn_badge").setDepth(66).setVisible(false);
        const snapRingImg = this.add.image(x, y - 43, "fx_wasm_snap_ring").setDepth(67).setVisible(false);
        const chest = {
          x,
          y,
          shadow,
          glowImg,
          sprite,
          pearlImg,
          warnImg,
          snapRingImg,
          state: "closed",
          timer: i === 0 ? 14 : 22,
          hasPearl: false,
          snapGraceTimer: 0,
          rattleTickTimer: 0,
          baseScale
        };
        this.drawPearlChest(chest, 0);
        this.pearlChests.push(chest);
      }
    }
    drawPearlChest(ch, t) {
      const { x, y, baseScale } = ch;
      const pearlY = y - 47;
      if (ch.state === "open") {
        ch.sprite.setPosition(x, y);
        ch.sprite.setFrame(2);
        ch.sprite.setAngle(0);
        if (!this.tweens.isTweening(ch.sprite)) {
          const breathe = 1 + Math.sin(t * 3.8 + x) * 0.018;
          ch.sprite.setScale(baseScale * breathe, baseScale / breathe);
        }
        const pulse = 1 + Math.sin(t * 4.8 + x) * 0.08;
        const nightBoost = this.nightFactor * 0.24;
        ch.glowImg.setVisible(true).setPosition(x, pearlY - 4).setScale(1.5 * pulse).setAlpha(0.38 + nightBoost * 0.6).setTint(16769126);
        if (ch.hasPearl) {
          ch.pearlImg.setVisible(true).setPosition(x, pearlY).setScale(0.88 * pulse).setAlpha(1);
        } else {
          ch.pearlImg.setVisible(false);
        }
        ch.warnImg.setVisible(false);
        ch.snapRingImg.setVisible(false);
      } else if (ch.state === "telegraph") {
        const urgency = 1 - import_phaser9.default.Math.Clamp(ch.timer / 1.25, 0, 1);
        const shakeAmp = 2.6 + urgency * 3.2;
        const jitterX = Math.sin(t * 62) * shakeAmp;
        const jitterY = Math.cos(t * 74) * (1.2 + urgency * 1.5);
        ch.sprite.setPosition(x + jitterX, y + jitterY);
        ch.sprite.setAngle(Math.sin(t * 54) * (3.8 + urgency * 3.4));
        const lidDip = ch.timer < 0.48 && Math.floor(t * 18) % 2 === 0;
        ch.sprite.setFrame(lidDip ? 1 : 2);
        if (!this.tweens.isTweening(ch.sprite)) {
          const rattleScale = 1 + Math.sin(t * 44) * 0.035;
          ch.sprite.setScale(baseScale * rattleScale, baseScale / rattleScale);
        }
        const flash = 0.5 + 0.5 * Math.sin(t * 26);
        ch.glowImg.setVisible(true).setPosition(x, pearlY - 4).setScale(1.3 + flash * 0.3).setAlpha(0.48 + flash * 0.25).setTint(16734791);
        if (ch.hasPearl && !lidDip) {
          ch.pearlImg.setVisible(true).setPosition(x + jitterX * 0.6, pearlY + jitterY * 0.6).setScale(0.92).setAlpha(1);
        } else {
          ch.pearlImg.setVisible(false);
        }
        const wy = y - 102 + Math.sin(t * 32) * 3;
        ch.warnImg.setVisible(true).setPosition(x, wy).setScale(0.95 + flash * 0.15).setAlpha(1);
        ch.snapRingImg.setVisible(false);
      } else if (ch.state === "snapping") {
        ch.sprite.setPosition(x, y);
        ch.sprite.setAngle(0);
        ch.sprite.setFrame(ch.timer > 0.42 ? 1 : 0);
        ch.glowImg.setVisible(false);
        ch.pearlImg.setVisible(false);
        ch.warnImg.setVisible(false);
        const snapFrac = 1 - import_phaser9.default.Math.Clamp(ch.timer / 0.55, 0, 1);
        if (snapFrac < 0.75) {
          ch.snapRingImg.setVisible(true).setPosition(x, pearlY + 4).setScale((26 + snapFrac * 56) / 48).setAlpha(0.85 * (1 - snapFrac));
        } else {
          ch.snapRingImg.setVisible(false);
        }
      } else {
        ch.sprite.setPosition(x, y);
        ch.sprite.setAngle(0);
        if (!this.tweens.isTweening(ch.sprite)) {
          ch.sprite.setScale(baseScale);
        }
        ch.pearlImg.setVisible(false);
        ch.warnImg.setVisible(false);
        ch.snapRingImg.setVisible(false);
        if (ch.timer < 0.65) {
          ch.sprite.setFrame(1);
          const peek = 1 - ch.timer / 0.65;
          ch.glowImg.setVisible(true).setPosition(x, pearlY + 6).setScale(0.65).setAlpha(0.24 * peek).setTint(5896447);
        } else {
          ch.sprite.setFrame(0);
          ch.glowImg.setVisible(false);
        }
      }
    }
    updatePearlChests(dt, t) {
      const playerRad = (SIZE_TIERS[this.tier]?.targetHeightPx ?? 64) * 0.58;
      const view = this.cameras.main.worldView;
      const views = getWasmViews();
      if (views && views.exports.step_chests_batch && this.pearlChests.length > 0) {
        const count = Math.min(this.pearlChests.length, WASM_MAX_CHESTS);
        const f32 = views.chestsF32;
        const u32 = views.chestsU32;
        for (let i = 0; i < count; i++) {
          const ch = this.pearlChests[i];
          const fb = i * WASM_CHEST_F32_STRIDE;
          const ub = i * WASM_CHEST_U32_STRIDE;
          f32[fb + 0] = ch.x;
          f32[fb + 1] = ch.y;
          f32[fb + 2] = ch.timer;
          f32[fb + 3] = ch.snapGraceTimer;
          f32[fb + 4] = ch.rattleTickTimer;
          f32[fb + 5] = ch.baseScale;
          f32[fb + 6] = 0;
          f32[fb + 7] = 0;
          let stateVal = 0;
          if (ch.state === "open") stateVal = 1;
          else if (ch.state === "telegraph") stateVal = 2;
          else if (ch.state === "snapping") stateVal = 3;
          u32[ub + 0] = stateVal;
          u32[ub + 1] = ch.hasPearl ? 1 : 0;
          u32[ub + 2] = 0;
          u32[ub + 3] = 0;
        }
        const playerReach = playerRad + 48 + this.evoBonuses.pearlMagnetBonusPx * 0.35;
        const canInteract = !this.mermaidActive && !this.airborne && !this.skyDropping ? 1 : 0;
        views.exports.step_chests_batch(
          count,
          this.player.x,
          this.player.y,
          playerReach,
          canInteract,
          dt,
          t
        );
        for (let i = 0; i < count; i++) {
          const ch = this.pearlChests[i];
          const fb = i * WASM_CHEST_F32_STRIDE;
          const ub = i * WASM_CHEST_U32_STRIDE;
          ch.timer = f32[fb + 2];
          ch.snapGraceTimer = f32[fb + 3];
          ch.rattleTickTimer = f32[fb + 4];
          const outState = u32[ub + 0];
          const prevSt = ch.state;
          if (outState === 0) ch.state = "closed";
          else if (outState === 1) ch.state = "open";
          else if (outState === 2) ch.state = "telegraph";
          else if (outState === 3) ch.state = "snapping";
          ch.hasPearl = u32[ub + 1] !== 0;
          const outFlags = u32[ub + 2];
          const onScreen = ch.x >= view.left - 100 && ch.x <= view.right + 100;
          if (outFlags & 1 && prevSt !== "open") {
            ch.sprite.setFrame(2);
            this.tweens.killTweensOf(ch.sprite);
            ch.sprite.setScale(ch.baseScale * 1.16, ch.baseScale * 0.86);
            this.tweens.add({
              targets: ch.sprite,
              scaleX: ch.baseScale,
              scaleY: ch.baseScale,
              duration: 240,
              ease: "Back.easeOut"
            });
            if (onScreen) this.audio.playClamOpen();
          }
          if (outFlags & 2 && onScreen) {
            this.audio.playChestRattle();
          }
          if (outFlags & 4 && prevSt !== "snapping") {
            ch.sprite.setFrame(0);
            this.tweens.killTweensOf(ch.sprite);
            ch.sprite.setScale(ch.baseScale * 1.2, ch.baseScale * 0.82);
            this.tweens.add({
              targets: ch.sprite,
              scaleX: ch.baseScale,
              scaleY: ch.baseScale,
              duration: 210,
              ease: "Bounce.easeOut"
            });
            if (onScreen) {
              this.audio.playChestSnap();
              this.spawnBubbleBurst(ch.x, ch.y - 42, 6, 16769126);
            }
          }
          this.drawPearlChest(ch, t);
          if (outFlags & 8) {
            this.handleChestBonusChomp(ch, t);
          } else if (outFlags & 16) {
            this.handleChestSnapHit(ch);
          }
        }
        return;
      }
      for (const ch of this.pearlChests) {
        if (ch.snapGraceTimer > 0) {
          ch.snapGraceTimer = Math.max(0, ch.snapGraceTimer - dt);
        }
        const onScreen = ch.x >= view.left - 100 && ch.x <= view.right + 100;
        ch.timer -= dt;
        if (ch.state === "closed") {
          if (ch.timer <= 0) {
            ch.state = "open";
            ch.hasPearl = true;
            ch.timer = import_phaser9.default.Math.FloatBetween(4.6, 5.6);
            ch.sprite.setFrame(2);
            this.tweens.killTweensOf(ch.sprite);
            ch.sprite.setScale(ch.baseScale * 1.16, ch.baseScale * 0.86);
            this.tweens.add({
              targets: ch.sprite,
              scaleX: ch.baseScale,
              scaleY: ch.baseScale,
              duration: 240,
              ease: "Back.easeOut"
            });
            if (onScreen) {
              this.audio.playClamOpen();
            }
          }
        } else if (ch.state === "open") {
          if (ch.timer <= 0) {
            ch.state = "telegraph";
            ch.timer = 1.25;
            ch.rattleTickTimer = 0;
          }
        } else if (ch.state === "telegraph") {
          ch.rattleTickTimer -= dt;
          if (ch.rattleTickTimer <= 0) {
            ch.rattleTickTimer = 0.24;
            if (onScreen) {
              this.audio.playChestRattle();
            }
          }
          if (ch.timer <= 0) {
            ch.state = "snapping";
            ch.timer = 0.55;
            ch.hasPearl = false;
            ch.sprite.setFrame(0);
            this.tweens.killTweensOf(ch.sprite);
            ch.sprite.setScale(ch.baseScale * 1.2, ch.baseScale * 0.82);
            this.tweens.add({
              targets: ch.sprite,
              scaleX: ch.baseScale,
              scaleY: ch.baseScale,
              duration: 210,
              ease: "Bounce.easeOut"
            });
            if (onScreen) {
              this.audio.playChestSnap();
              this.spawnBubbleBurst(ch.x, ch.y - 42, 6, 16769126);
            }
          }
        } else if (ch.state === "snapping") {
          if (ch.timer <= 0) {
            ch.state = "closed";
            ch.timer = import_phaser9.default.Math.FloatBetween(22, 28);
          }
        }
        this.drawPearlChest(ch, t);
        if (!this.mermaidActive && !this.skyDropping && !this.airborne) {
          const dist = import_phaser9.default.Math.Distance.Between(this.player.x, this.player.y, ch.x, ch.y - 44);
          const reach = playerRad + 48 + this.evoBonuses.pearlMagnetBonusPx * 0.35;
          if (dist < reach) {
            if ((ch.state === "open" || ch.state === "telegraph") && ch.hasPearl) {
              this.handleChestBonusChomp(ch, t);
            } else if ((ch.state === "snapping" || ch.state === "closed") && ch.snapGraceTimer <= 0) {
              this.handleChestSnapHit(ch);
            }
          }
        }
      }
    }
    handleChestBonusChomp(ch, t) {
      ch.hasPearl = false;
      ch.state = "closed";
      ch.timer = import_phaser9.default.Math.FloatBetween(26, 34);
      ch.snapGraceTimer = 1.8;
      ch.sprite.setFrame(0);
      this.tweens.killTweensOf(ch.sprite);
      ch.sprite.setScale(ch.baseScale * 1.15, ch.baseScale * 0.86);
      this.tweens.add({
        targets: ch.sprite,
        scaleX: ch.baseScale,
        scaleY: ch.baseScale,
        duration: 220,
        ease: "Back.easeOut"
      });
      this.drawPearlChest(ch, t);
      const prevTier = getComboTier(this.combo);
      this.combo = Math.min(this.combo + 1, 15);
      this.comboTimer = COMBO_WINDOW * this.evoBonuses.comboWindowMult;
      this.frenzyMeter = Math.min(100, this.frenzyMeter + 22);
      this.bestCombo = Math.max(this.bestCombo, this.combo);
      const comboTier = getComboTier(this.combo);
      const growthBonus = Math.round(10 * this.evoBonuses.growthGainMult);
      const scoreBonus = 250 * comboTier.multiplier;
      this.growth += growthBonus;
      this.score += scoreBonus;
      this.saveData.pearls += 2;
      this.levelPearlsEarned += 2;
      this.chompPopTimer = 0.22;
      this.chompingTimer = 0.28;
      this.player.play(this.activeSkinAssets.chompAnimKey, true);
      this.audio.playChestBonus();
      for (let i = 0; i < 14; i++) {
        const a = i / 14 * Math.PI * 2 + Math.random() * 0.25;
        const dist = import_phaser9.default.Math.Between(44, 108);
        const spark = this.add.image(ch.x, ch.y - 48, "fx_spark").setScale(import_phaser9.default.Math.FloatBetween(0.38, 0.68)).setTint(i % 2 === 0 ? 16769095 : 7140840).setDepth(142);
        this.tweens.add({
          targets: spark,
          x: ch.x + Math.cos(a) * dist,
          y: ch.y - 48 + Math.sin(a) * dist - 22,
          scale: 0.05,
          alpha: 0,
          angle: import_phaser9.default.Math.Between(-160, 160),
          duration: import_phaser9.default.Math.Between(380, 560),
          ease: "Cubic.easeOut",
          onComplete: () => spark.destroy()
        });
      }
      this.spawnBubbleBurst(ch.x, ch.y - 48, 16, 8321279);
      this.spawnScorePopup(ch.x, ch.y - 76, `+${growthBonus} GROWTH!`, "#FFE047", 30);
      const scoreLabel = comboTier.multiplier >= 2 ? `+${scoreBonus} x${comboTier.multiplier}!` : `+${scoreBonus}`;
      this.spawnScorePopup(ch.x, ch.y - 44, scoreLabel, "#6CF5E8", 24);
      if (comboTier.multiplier > prevTier.multiplier && comboTier.multiplier >= 4) {
        this.hud.showBanner(comboTier.label, comboTier.color);
      }
      this.spawnSpeechBubble(this.player, "Jackpot! +GROWTH!", true, 1.35);
      this.saveRecords();
      this.checkGrowthProgress();
    }
    handleChestSnapHit(ch) {
      if (this.invulnTimer > 0 || this.mermaidActive || this.frenzyTimer > 0 && this.dashTimer > 0) {
        return;
      }
      ch.snapGraceTimer = 1.4;
      ch.sprite.setFrame(1);
      this.tweens.killTweensOf(ch.sprite);
      ch.sprite.setScale(ch.baseScale * 1.24, ch.baseScale * 0.78);
      this.tweens.add({
        targets: ch.sprite,
        scaleX: ch.baseScale,
        scaleY: ch.baseScale,
        duration: 220,
        ease: "Bounce.easeOut",
        onStart: () => {
          this.time.delayedCall(65, () => {
            if (ch.sprite?.active && (ch.state === "closed" || ch.state === "snapping")) {
              ch.sprite.setFrame(0);
            }
          });
        }
      });
      this.audio.playChestSnap();
      const dx = this.player.x - ch.x;
      const dy = this.player.y - (ch.y - 44);
      const ang = Math.atan2(dy - 24, dx || (this.facingRight ? -1 : 1));
      if (this.hasShield) {
        this.hasShield = false;
        this.invulnTimer = 1.25;
        this.playerVx = Math.cos(ang) * 360;
        this.playerVy = Math.min(-260, Math.sin(ang) * 360);
        this.audio.playPowerup();
        this.spawnBubbleBurst(this.player.x, this.player.y, 14, 7140840);
        this.hud.showBanner("SHIELD BLOCKED CHEST SNAP!", "#6CF5E8");
        this.spawnSpeechBubble(this.player, "Close one!", true, 1.2);
        return;
      }
      this.chestStunTimer = 0.65 * this.evoBonuses.statusDurationMult;
      this.invulnTimer = 1.2;
      this.hurtBlinkTimer = 1;
      this.combo = 0;
      this.comboTimer = 0;
      this.playerVx = Math.cos(ang) * 430;
      this.playerVy = Math.min(-340, Math.sin(ang) * 430);
      this.cameras.main.shake(170, 8e-3);
      this.spawnBubbleBurst(ch.x, ch.y - 44, 12, 16743305);
      this.spawnScorePopup(ch.x, ch.y - 72, "SNAP!", "#FF6B6B", 30);
      this.spawnSpeechBubble(this.player, "Yowch! Snapped!", true, 1.2);
      this.player.setTint(16732774).setTintMode(import_phaser9.default.TintModes.FILL);
      this.time.delayedCall(140, () => {
        if (this.player?.active) {
          this.applyPlayerCustomization();
        }
      });
    }
    triggerShock(fromX, fromY) {
      if (this.invulnTimer > 0 || this.megaJawTimer > 0 || this.mermaidActive) return;
      if (this.hasShield) {
        this.hasShield = false;
        this.invulnTimer = 1.2;
        this.hud.showBanner("SHIELD BLOCKED SHOCK!", "#6CF5E8");
        return;
      }
      this.shockTimer = 1.1 * this.evoBonuses.statusDurationMult;
      this.invulnTimer = 1.3;
      const ang = Math.atan2(this.player.y - fromY, this.player.x - fromX);
      this.playerVx = Math.cos(ang) * 320;
      this.playerVy = Math.sin(ang) * 320;
      this.audio.playHurt();
      this.audio.playStatusEffect("shock");
      this.cameras.main.shake(180, 8e-3);
      this.spawnBubbleBurst(this.player.x, this.player.y, 12, 16769095);
      this.spawnSpeechBubble(this.player, "ZAP!!", true, 1.1);
      this.hud.showBanner("SHOCKED!", "#FFE047");
    }
    triggerPoison() {
      if (this.hasShield || this.megaJawTimer > 0 || this.mermaidActive) return;
      this.poisonTimer = 2.8 * this.evoBonuses.statusDurationMult;
      this.audio.playHurt();
      this.audio.playStatusEffect("poison");
      this.spawnBubbleBurst(this.player.x, this.player.y, 10, 8126315);
      this.spawnSpeechBubble(this.player, "Ugh, spiky!", true, 1.25);
      this.hud.showBanner("POISONED! SLOWED!", "#7BFF6B");
    }
    triggerInkBlind() {
      if (this.hasShield || this.megaJawTimer > 0 || this.mermaidActive) return;
      this.inkTimer = 2.6 * this.evoBonuses.statusDurationMult;
      this.audio.playBoom();
      this.audio.playStatusEffect("ink");
      this.spawnSpeechBubble(this.player, "Whoa! Ink!", true, 1.3);
      this.hud.showBanner("INK BLIND!", "#C58CFF");
      this.drawInkSplatter(1);
    }
    drawInkSplatter(alpha) {
      if (alpha <= 0.02) {
        if (this.inkOverlayGfx) this.inkOverlayGfx.setVisible(false);
        for (const s of this.inkBlotchSprites) s.setVisible(false);
        return;
      }
      const w = this.scale.width;
      const h = this.scale.height;
      const blotches = [
        [w * 0.25, h * 0.36, Math.min(w, h) * 0.16],
        [w * 0.52, h * 0.48, Math.min(w, h) * 0.22],
        [w * 0.74, h * 0.38, Math.min(w, h) * 0.15],
        [w * 0.38, h * 0.68, Math.min(w, h) * 0.14],
        [w * 0.65, h * 0.66, Math.min(w, h) * 0.17]
      ];
      for (let i = 0; i < blotches.length; i++) {
        const [bx, by, br] = blotches[i];
        const s = this.inkBlotchSprites[i];
        if (s) {
          s.setVisible(true).setPosition(bx, by).setScale(br * 2.1 / 96).setAlpha(0.88 * alpha);
        }
      }
    }
    updateStatusEffects(dt, t) {
      if (this.shockTimer > 0) {
        this.shockTimer = Math.max(0, this.shockTimer - dt);
        if (Math.sin(t * 45) > 0) {
          this.player.setTint(16769095).setTintMode(import_phaser9.default.TintModes.FILL);
        } else {
          this.applyPlayerCustomization();
        }
        if (this.shockTimer <= 0) {
          this.applyPlayerCustomization();
        }
      } else if (this.poisonTimer > 0) {
        this.poisonTimer = Math.max(0, this.poisonTimer - dt);
        this.player.setTint(8978278).setTintMode(import_phaser9.default.TintModes.MULTIPLY);
        this.poisonBubbleTimer -= dt;
        if (this.poisonBubbleTimer <= 0) {
          this.poisonBubbleTimer = 0.22;
          const b = this.add.image(this.player.x + import_phaser9.default.Math.Between(-24, 24), this.player.y - 10, "fx_bubble").setScale(0.32).setTint(8126315).setDepth(124);
          this.tweens.add({
            targets: b,
            y: b.y - 36,
            alpha: 0,
            duration: 420,
            onComplete: () => b.destroy()
          });
        }
        if (this.poisonTimer <= 0) {
          this.applyPlayerCustomization();
        }
      }
      if (this.inkTimer > 0) {
        this.inkTimer = Math.max(0, this.inkTimer - dt);
        const fade = this.inkTimer < 0.7 ? this.inkTimer / 0.7 : 1;
        this.drawInkSplatter(fade);
      }
    }
    // ===========================================================================
    // --- COLLECTIBLE PINK CURRENCY PEARLS & BONUS BUBBLES ---
    // ===========================================================================
    spawnPearlPickup(x, y, value = 1, isBubbleBonus = false, vx = 0, vy = 35, fromMermaid = false) {
      const isBigPink = !isBubbleBonus && value >= 3;
      const glowHex = isBubbleBonus ? 7077866 : isBigPink ? 16735462 : 16747744;
      const glow = this.add.circle(x, y, isBigPink ? 34 : 26, glowHex, 0.34).setDepth(116);
      const sprite = this.add.image(x, y, isBubbleBonus ? "fx_bubble" : "pearl_gem").setScale(isBubbleBonus ? 0.85 : isBigPink ? 0.24 : 0.19).setDepth(118);
      if (!isBubbleBonus) {
        sprite.setTint(isBigPink ? 16740070 : 16749795);
      } else {
        sprite.setTint(import_phaser9.default.Utils.Array.GetRandom([9238783, 16752098, 16770667, 8322992]));
      }
      this.pearls.push({
        sprite,
        glow,
        value,
        scoreBonus: isBubbleBonus ? 65 : value * 120,
        isBubbleBonus,
        isSkyPearl: false,
        fromMermaid,
        vx,
        vy,
        baseY: y,
        phase: Math.random() * Math.PI * 2,
        life: 13.5
      });
    }
    updatePearls(dt, t) {
      const magnet = this.evoBonuses.pearlMagnetBonusPx + (this.companion?.who === "dot" && this.companion.hearts > 0 && this.companion.role === "help" ? 75 : 0);
      const playerRad = (SIZE_TIERS[this.tier]?.targetHeightPx ?? 64) * 0.62;
      const views = getWasmViews();
      if (views && views.exports.step_pearls_batch && this.pearls.length > 0) {
        const count = Math.min(this.pearls.length, WASM_MAX_PEARLS);
        const f32 = views.pearlsF32;
        const u32 = views.pearlsU32;
        for (let i = 0; i < count; i++) {
          const p = this.pearls[i];
          const fb = i * WASM_PEARL_F32_STRIDE;
          const ub = i * WASM_PEARL_U32_STRIDE;
          f32[fb + 0] = p.sprite.x;
          f32[fb + 1] = p.sprite.y;
          f32[fb + 2] = p.vx;
          f32[fb + 3] = p.vy;
          f32[fb + 4] = p.baseY;
          f32[fb + 5] = p.phase;
          f32[fb + 6] = p.life;
          f32[fb + 7] = 1;
          let flagsIn = 0;
          if (p.isBubbleBonus) flagsIn |= 1;
          if (p.isSkyPearl) flagsIn |= 2;
          u32[ub + 0] = p.value;
          u32[ub + 1] = p.scoreBonus;
          u32[ub + 2] = flagsIn;
          u32[ub + 3] = 0;
        }
        views.exports.step_pearls_batch(
          count,
          this.player.x,
          this.player.y,
          playerRad,
          magnet,
          this.airborne ? 1 : 0,
          dt,
          t
        );
        for (let i = count - 1; i >= 0; i--) {
          const p = this.pearls[i];
          const fb = i * WASM_PEARL_F32_STRIDE;
          const ub = i * WASM_PEARL_U32_STRIDE;
          p.sprite.x = f32[fb + 0];
          p.sprite.y = f32[fb + 1];
          p.vx = f32[fb + 2];
          p.vy = f32[fb + 3];
          p.baseY = f32[fb + 4];
          p.life = f32[fb + 6];
          const pulse = f32[fb + 7];
          p.glow.setPosition(p.sprite.x, p.sprite.y).setScale(pulse);
          const outFlags = u32[ub + 3];
          if (outFlags & 1) {
            this.score += p.scoreBonus;
            if (!p.isBubbleBonus && p.value > 0) {
              this.saveData.pearls += p.value;
              this.levelPearlsEarned += p.value;
              this.audio.playChomp(Math.min(12, this.levelPearlsEarned + 3));
              this.spawnScorePopup(
                p.sprite.x,
                p.sprite.y,
                `+${p.value} PEARL${p.value > 1 ? "S" : ""}!`,
                p.value >= 3 ? "#FFE047" : "#9BF9FF",
                p.value >= 3 ? 30 : 25
              );
              if (Math.random() < 0.35) {
                this.spawnSpeechBubble(this.player, "Ooh, shiny pearl!", true, 1.15);
              }
              this.spawnBubbleBurst(p.sprite.x, p.sprite.y, 10, p.value >= 3 ? 16769095 : 10222079);
              this.saveRecords();
            } else {
              this.audio.playChomp(6);
              this.spawnScorePopup(p.sprite.x, p.sprite.y, `+${p.scoreBonus}`, "#6BFFEA", 24);
              this.spawnBubbleBurst(p.sprite.x, p.sprite.y, 6, 10222079);
            }
            p.glow.destroy();
            p.sprite.destroy();
            this.pearls.splice(i, 1);
            continue;
          }
          if (outFlags & 2) {
            p.glow.destroy();
            p.sprite.destroy();
            this.pearls.splice(i, 1);
          }
        }
        return;
      }
      for (let i = this.pearls.length - 1; i >= 0; i--) {
        const p = this.pearls[i];
        p.life -= dt;
        if (p.isSkyPearl) {
          p.sprite.y = p.baseY + Math.sin(t * 3.5 + p.phase) * 10;
        } else if (p.fromMermaid) {
          p.vx *= Math.max(0, 1 - 2.2 * dt);
          const targetFallVy = p.isBubbleBonus ? 205 : 185;
          p.vy = import_phaser9.default.Math.Linear(p.vy, targetFallVy, Math.min(1, 4.2 * dt));
          const swayX = Math.sin(t * 4.5 + p.phase) * (p.isBubbleBonus ? 38 : 16);
          p.sprite.x = import_phaser9.default.Math.Clamp(p.sprite.x + (p.vx + swayX) * dt, 70, WORLD_WIDTH - 70);
          p.sprite.y = import_phaser9.default.Math.Clamp(
            p.sprite.y + p.vy * dt,
            WATER_SURFACE_Y + 30,
            WORLD_HEIGHT - SEABED_MARGIN - 24
          );
        } else if (p.isBubbleBonus) {
          p.sprite.y -= 28 * dt;
          p.sprite.x += Math.sin(t * 3.6 + p.phase) * 34 * dt;
        } else {
          p.vx *= Math.max(0, 1 - 1.8 * dt);
          p.vy = import_phaser9.default.Math.Linear(p.vy, 26, Math.min(1, 2.2 * dt));
          p.sprite.x = import_phaser9.default.Math.Clamp(p.sprite.x + p.vx * dt, 70, WORLD_WIDTH - 70);
          p.sprite.y = import_phaser9.default.Math.Clamp(
            p.sprite.y + p.vy * dt + Math.sin(t * 4 + p.phase) * 18 * dt,
            WATER_SURFACE_Y + 30,
            WORLD_HEIGHT - SEABED_MARGIN - 24
          );
        }
        const pulse = 1 + Math.sin(t * 6 + p.phase) * 0.1;
        p.glow.setPosition(p.sprite.x, p.sprite.y).setScale(pulse);
        const shopMagnetBonus = this.saveData.ownedItems.includes("ability_magnet") ? 110 : 0;
        const totalMagnet = magnet + shopMagnetBonus;
        const canInteractSky = !p.isSkyPearl || this.airborne;
        const dist = import_phaser9.default.Math.Distance.Between(p.sprite.x, p.sprite.y, this.player.x, this.player.y);
        const magnetRange = p.isSkyPearl ? playerRad + 72 + totalMagnet * 0.5 : playerRad + 95 + totalMagnet;
        if (canInteractSky && dist < magnetRange && dist > 1) {
          const pull = (380 + (totalMagnet > 0 ? 120 : 0)) * dt;
          p.sprite.x += (this.player.x - p.sprite.x) / dist * pull;
          if (p.isSkyPearl) {
            p.baseY += (this.player.y - p.sprite.y) / dist * pull;
            p.sprite.y = p.baseY;
          } else {
            p.sprite.y += (this.player.y - p.sprite.y) / dist * pull;
          }
        }
        if (canInteractSky && dist < playerRad + 36) {
          this.score += p.scoreBonus;
          if (!p.isBubbleBonus && p.value > 0) {
            this.saveData.pearls += p.value;
            this.levelPearlsEarned += p.value;
            this.audio.playChomp(Math.min(12, this.levelPearlsEarned + 3));
            this.spawnScorePopup(
              p.sprite.x,
              p.sprite.y,
              `+${p.value} PEARL${p.value > 1 ? "S" : ""}!`,
              p.value >= 3 ? "#FFE047" : "#9BF9FF",
              p.value >= 3 ? 30 : 25
            );
            if (Math.random() < 0.35) {
              this.spawnSpeechBubble(this.player, "Ooh, shiny pearl!", true, 1.15);
            }
            this.spawnBubbleBurst(p.sprite.x, p.sprite.y, 10, p.value >= 3 ? 16769095 : 10222079);
            this.saveRecords();
          } else {
            this.audio.playChomp(6);
            this.spawnScorePopup(p.sprite.x, p.sprite.y, `+${p.scoreBonus}`, "#6BFFEA", 24);
            this.spawnBubbleBurst(p.sprite.x, p.sprite.y, 6, 10222079);
          }
          p.glow.destroy();
          p.sprite.destroy();
          this.pearls.splice(i, 1);
          continue;
        }
        if (p.life <= 0 || !p.isSkyPearl && p.sprite.y < WATER_SURFACE_Y - 25) {
          p.glow.destroy();
          p.sprite.destroy();
          this.pearls.splice(i, 1);
        }
      }
    }
    // ===========================================================================
    // --- BOSS FIGHT SYSTEM (LEVELS 3 & 6) ---
    // ===========================================================================
    loadBossMotion(cfg) {
      if (cfg.textureKey !== cfg.id) return;
      const key = cfg.id + "-motion";
      if (!this.textures.exists(key)) {
        this.load.image(key, "assets/swim/" + cfg.id + ".webp");
        if (!this.load.isLoading()) this.load.start();
      }
    }
    startBossFight(bossCfg) {
      this.loadBossMotion(bossCfg);
      if (this.gameMode === "campaign" && this.currentLevel.id <= MAIN_LEVEL_COUNT) {
        this.lives = MAX_LIVES + this.evoBonuses.bonusMaxLives;
        this.invulnTimer = Math.max(this.invulnTimer, 2);
      }
      for (const f of this.fishes) {
        if (f.config.predator) f.fleeing = true;
      }
      for (const w of this.whirlpools) w.sprite.destroy();
      this.whirlpools = [];
      for (const s of this.submarines) s.sprite.destroy();
      this.submarines = [];
      for (const d of this.depthCharges) {
        d.blinkRing.destroy();
        d.sprite.destroy();
      }
      this.depthCharges = [];
      const view = this.cameras.main.worldView;
      const spawnX = Math.min(WORLD_WIDTH - 90, view.right + 160);
      const spawnY = import_phaser9.default.Math.Clamp(this.player.y, WATER_SURFACE_Y + 180, WORLD_HEIGHT - 240);
      const frame = this.textures.getFrame(bossCfg.textureKey);
      const baseScale = bossCfg.targetHeightPx / bossCfg.opaqueHeightPx;
      const displayScale = bossCfg.textureKey === bossCfg.id && frame ? Math.min(bossCfg.targetHeightPx / frame.height, 370 / frame.width) : baseScale;
      const sprite = this.add.image(spawnX, spawnY, bossCfg.textureKey).setOrigin(0.5, 0.5).setScale(displayScale).setFlipX(true).setDepth(118);
      const shieldGfx = this.add.graphics().setDepth(123);
      const telegraphGfx = this.add.graphics().setDepth(112);
      const stunStarsText = this.add.text(spawnX, spawnY - bossCfg.targetHeightPx * 0.65, "\u2605 DIZZY! CHOMP! \u2605", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "22px",
        color: "#FFE047",
        stroke: "#0B2340",
        strokeThickness: 6
      }).setOrigin(0.5).setResolution(getGameDpr()).setDepth(136).setVisible(false);
      this.boss = {
        config: bossCfg,
        sprite,
        shieldGfx,
        telegraphGfx,
        stunStarsText,
        hp: bossCfg.maxHp,
        maxHp: bossCfg.maxHp,
        phase: "enter",
        phaseTimer: 1.8,
        vx: -240,
        vy: 0,
        dir: -1,
        kinematics: createSwimKinematics(0),
        strikeTime: 0,
        blinkTimer: 2.4,
        shielded: true,
        hurtCooldown: 0,
        chargeTargetX: this.player.x,
        chargeTargetY: this.player.y,
        orbSpawnTimer: 2.2,
        attackCycle: 0,
        laserAngle: Math.PI,
        laserSweepDir: 1,
        subTimer: 0,
        zigzagTargets: [],
        zigzagIdx: 0,
        jawOpenAnim: 0
      };
      this.cameras.main.shake(320, 0.01);
      this.audio.playBoom();
      this.hud.showBanner(`WARNING! ${bossCfg.name}!`, "#FF5C8A");
      this.spawnSpeechBubble(this.player, "Whoa! Boss time!", true, 1.5);
    }
    spawnStunOrb() {
      if (!this.boss || this.stunOrbs.length >= 2) return;
      const view = this.cameras.main.worldView;
      const x = import_phaser9.default.Math.Clamp(
        view.left + import_phaser9.default.Math.Between(160, Math.max(240, Math.round(view.width) - 160)),
        180,
        WORLD_WIDTH - 180
      );
      const y = import_phaser9.default.Math.Between(WATER_SURFACE_Y + 110, WORLD_HEIGHT - SEABED_MARGIN - 120);
      const glow = this.add.circle(x, y, 36, 5169663, 0.3).setDepth(116);
      const sprite = this.add.image(x, y, "fx_stun_orb").setScale(0.95).setDepth(118);
      this.stunOrbs.push({ sprite, glow, baseY: y, phase: Math.random() * Math.PI * 2, life: 12 });
    }
    updateStunOrbs(dt, t) {
      const playerRad = (SIZE_TIERS[this.tier]?.targetHeightPx ?? 54) * 0.58;
      for (let i = this.stunOrbs.length - 1; i >= 0; i--) {
        const orb = this.stunOrbs[i];
        orb.life -= dt;
        const y = orb.baseY + Math.sin(t * 4 + orb.phase) * 14;
        orb.sprite.setPosition(orb.sprite.x, y).setAngle(Math.sin(t * 5 + orb.phase) * 15);
        orb.glow.setPosition(orb.sprite.x, y).setScale(1 + Math.sin(t * 7 + orb.phase) * 0.14);
        const dist = import_phaser9.default.Math.Distance.Between(orb.sprite.x, y, this.player.x, this.player.y);
        if (dist < playerRad + 34) {
          this.audio.playPowerup();
          this.spawnBubbleBurst(orb.sprite.x, y, 12, 5169663);
          if (this.gameMode === "campaign" && this.boss) this.hasShield = true;
          if (this.boss && this.boss.phase !== "stunned") {
            this.stunBoss(4, "SHIELD SHATTERED! CHOMP NOW!");
          }
          orb.glow.destroy();
          orb.sprite.destroy();
          this.stunOrbs.splice(i, 1);
          continue;
        }
        if (orb.life <= 0) {
          orb.glow.destroy();
          orb.sprite.destroy();
          this.stunOrbs.splice(i, 1);
        }
      }
    }
    stunBoss(duration, bannerMsg) {
      if (!this.boss) return;
      this.boss.phase = "stunned";
      this.boss.phaseTimer = duration;
      this.boss.shielded = false;
      this.boss.jawOpenAnim = 0;
      this.boss.vx *= 0.2;
      this.boss.vy *= 0.2;
      this.boss.telegraphGfx.clear();
      this.spawnBubbleBurst(this.boss.sprite.x, this.boss.sprite.y, 18, 5169663);
      if (bannerMsg) {
        this.hud.showBanner(bannerMsg, "#6BFF8A");
      }
    }
    spawnBossProjectile(opts) {
      const gfx = this.add.graphics().setPosition(opts.x, opts.y).setDepth(121);
      const p = {
        gfx,
        x: opts.x,
        y: opts.y,
        vx: opts.vx,
        vy: opts.vy,
        radius: opts.radius,
        color: opts.color,
        outline: opts.outline ?? 1055802,
        kind: opts.kind,
        life: opts.life,
        maxLife: opts.life,
        gravity: opts.gravity ?? 0,
        splitDelay: opts.splitDelay,
        hasSplit: false
      };
      this.drawProjectileShape(p);
      this.bossProjectiles.push(p);
    }
    drawProjectileShape(p) {
      const g = p.gfx;
      const r = p.radius;
      if (p.kind === "spike") {
        g.fillStyle(p.color, 1);
        g.lineStyle(3, p.outline, 1);
        g.beginPath();
        g.moveTo(r * 1.6, 0);
        g.lineTo(-r * 0.8, r * 0.7);
        g.lineTo(-r * 0.8, -r * 0.7);
        g.closePath();
        g.fillPath();
        g.strokePath();
      } else if (p.kind === "ice") {
        g.fillStyle(14220287, 0.95);
        g.lineStyle(3, 1055802, 1);
        g.beginPath();
        g.moveTo(0, -r * 1.3);
        g.lineTo(r, 0);
        g.lineTo(0, r * 1.3);
        g.lineTo(-r, 0);
        g.closePath();
        g.fillPath();
        g.strokePath();
      } else if (p.kind === "sludge") {
        g.fillStyle(10420027, 0.35);
        g.fillCircle(0, 0, r * 1.45);
        g.fillStyle(8120366, 0.96);
        g.lineStyle(3, 1715720, 1);
        g.fillCircle(0, 0, r);
        g.strokeCircle(0, 0, r);
        g.fillStyle(14679961, 0.8);
        g.fillCircle(-r * 0.3, -r * 0.3, r * 0.3);
      } else if (p.kind === "ink") {
        g.fillStyle(3019341, 0.85);
        g.lineStyle(3, 12946687, 0.95);
        g.fillCircle(0, 0, r);
        g.strokeCircle(0, 0, r);
      } else if (p.kind === "electric") {
        g.fillStyle(5169663, 0.35);
        g.fillCircle(0, 0, r * 1.5);
        g.fillStyle(16770652, 0.95);
        g.lineStyle(3, 1055802, 1);
        g.fillCircle(0, 0, r);
        g.strokeCircle(0, 0, r);
      } else {
        g.fillStyle(p.color, 0.95);
        g.lineStyle(3, p.outline, 1);
        g.fillCircle(0, 0, r);
        g.strokeCircle(0, 0, r);
      }
      if (p.kind === "spike") g.setRotation(Math.atan2(p.vy, p.vx));
    }
    updateBossProjectiles(dt, t) {
      const playerRad = (SIZE_TIERS[this.tier]?.targetHeightPx ?? 54) * 0.46;
      for (let i = this.bossProjectiles.length - 1; i >= 0; i--) {
        const p = this.bossProjectiles[i];
        p.life -= dt;
        if (p.gravity) p.vy += p.gravity * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        if (p.kind === "ice" && p.splitDelay !== void 0 && !p.hasSplit) {
          p.splitDelay -= dt;
          if (p.splitDelay <= 0) {
            p.hasSplit = true;
            const baseAng = Math.atan2(this.player.y - p.y, this.player.x - p.x);
            for (const offset of [-0.32, 0, 0.32]) {
              this.spawnBossProjectile({
                x: p.x,
                y: p.y,
                vx: Math.cos(baseAng + offset) * 340,
                vy: Math.sin(baseAng + offset) * 340,
                radius: 10,
                color: 10222079,
                kind: "spike",
                life: 2.2
              });
            }
            p.life = 0;
          }
        }
        p.gfx.setPosition(p.x, p.y).setScale(1 + Math.sin(t * 14 + i) * 0.12);
        if (p.kind === "spike") p.gfx.setRotation(Math.atan2(p.vy, p.vx));
        if (!this.mermaidActive && !this.skyDropping && this.screen === "playing") {
          const dist = import_phaser9.default.Math.Distance.Between(p.x, p.y, this.player.x, this.player.y);
          if (dist < playerRad + p.radius * 0.85) {
            if (p.kind === "ink") {
              this.triggerInkBlind();
            } else if (p.kind === "sludge") {
              this.triggerPoison();
            } else if (p.kind === "electric") {
              this.triggerShock(p.x, p.y);
            }
            this.damagePlayer(p.x, p.y);
            p.life = 0;
          } else if (p.life > 0 && this.companion && Math.hypot(p.x - this.companion.sprite.x, p.y - this.companion.sprite.y) < p.radius + 13 && this.companion.takeHit()) {
            p.life = 0;
          }
        }
        if (p.life <= 0 || p.x < -80 || p.x > WORLD_WIDTH + 80 || p.y < WATER_SURFACE_Y - 80 || p.y > WORLD_HEIGHT + 80) {
          p.gfx.destroy();
          this.bossProjectiles.splice(i, 1);
        }
      }
    }
    drawBossGiantJaws(g, sp, dir, rad, openAmt, t) {
      const snap = 0.5 + 0.5 * Math.sin(t * 28);
      const mouthX = sp.x + dir * rad * 0.78;
      const mouthY = sp.y + 6;
      const jawSpread = (16 + snap * 24) * openAmt;
      g.lineStyle(7, 5896447, 0.9);
      g.beginPath();
      g.arc(
        sp.x + dir * rad * 0.35,
        sp.y,
        rad * 0.82,
        dir > 0 ? -1.15 : Math.PI - 1.15,
        dir > 0 ? 1.15 : Math.PI + 1.15
      );
      g.strokePath();
      g.fillStyle(16777215, 1);
      g.lineStyle(3, 1055802, 1);
      for (let ti = 0; ti < 4; ti++) {
        const tx = mouthX + dir * (ti * 14 - 8);
        g.beginPath();
        g.moveTo(tx - 6, mouthY - jawSpread);
        g.lineTo(tx, mouthY - jawSpread + 15);
        g.lineTo(tx + 6, mouthY - jawSpread);
        g.closePath();
        g.fillPath();
        g.strokePath();
        g.beginPath();
        g.moveTo(tx - 6, mouthY + jawSpread);
        g.lineTo(tx, mouthY + jawSpread - 15);
        g.lineTo(tx + 6, mouthY + jawSpread);
        g.closePath();
        g.fillPath();
        g.strokePath();
      }
    }
    applyBeamToAllyAndCheckPlayer(x1, y1, angle, length, halfWidth) {
      const ally = this.companion;
      if (ally) {
        const ax = ally.sprite.x - x1, ay = ally.sprite.y - y1;
        const along = ax * Math.cos(angle) + ay * Math.sin(angle);
        if (along >= 0 && along <= length && Math.abs(ay * Math.cos(angle) - ax * Math.sin(angle)) < halfWidth + 13) ally.takeHit();
      }
      const dx = this.player.x - x1;
      const dy = this.player.y - y1;
      const cos = Math.cos(angle);
      const sin = Math.sin(angle);
      const proj = dx * cos + dy * sin;
      if (proj < 0 || proj > length) return false;
      const perp = Math.abs(-dx * sin + dy * cos);
      const playerRad = (SIZE_TIERS[this.tier]?.targetHeightPx ?? 54) * 0.42;
      return perp < halfWidth + playerRad;
    }
    resolveEffectiveBossStyle(b) {
      const style = b.config.attackStyle ?? "shield_jaw_dash";
      if (style !== "razorfin_multiphase") return style;
      if (b.hp > Math.ceil(b.maxHp * 0.68)) {
        return "shockwave_jaw_charge";
      }
      if (b.hp > Math.ceil(b.maxHp * 0.34)) {
        return b.attackCycle % 2 === 0 ? "laser_beam" : "starburst_spikes";
      }
      return b.attackCycle % 2 === 0 ? "laser_beam" : "shield_jaw_dash";
    }
    updateBoss(dt, t) {
      const b = this.boss;
      if (!b) return;
      const sp = b.sprite;
      const previousX = sp.x, previousY = sp.y;
      b.phaseTimer -= dt;
      if (b.hurtCooldown > 0) b.hurtCooldown = Math.max(0, b.hurtCooldown - dt);
      if (b.phase !== "stunned") {
        b.orbSpawnTimer -= dt;
        if (b.orbSpawnTimer <= 0) {
          b.orbSpawnTimer = 5.4;
          this.spawnStunOrb();
        }
      }
      b.telegraphGfx.clear();
      b.shieldGfx.clear();
      const style = this.resolveEffectiveBossStyle(b);
      const aimedVolley = style === "feather_volley" || style === "crystal_fan" || style === "kraken_crosscurrent";
      if (b.phase === "enter") {
        sp.x += b.vx * dt;
        if (b.phaseTimer <= 0) {
          b.phase = "patrol";
          b.phaseTimer = 2.6;
          b.shielded = true;
        }
      } else if (b.phase === "patrol") {
        const dx = this.player.x - sp.x;
        const desiredX = this.player.x + (dx < 0 ? 350 : -350);
        const desiredY = import_phaser9.default.Math.Clamp(this.player.y, WATER_SURFACE_Y + 130, WORLD_HEIGHT - 190);
        const toX = desiredX - sp.x;
        const toY = desiredY - sp.y;
        const dist = Math.hypot(toX, toY) || 1;
        b.vx = import_phaser9.default.Math.Linear(b.vx, toX / dist * b.config.patrolSpeed, Math.min(1, 3.2 * dt));
        b.vy = import_phaser9.default.Math.Linear(b.vy, toY / dist * b.config.patrolSpeed, Math.min(1, 3.2 * dt));
        sp.x = import_phaser9.default.Math.Clamp(sp.x + b.vx * dt, 160, WORLD_WIDTH - 160);
        sp.y = import_phaser9.default.Math.Clamp(sp.y + b.vy * dt, WATER_SURFACE_Y + 110, WORLD_HEIGHT - 160);
        b.dir = this.player.x >= sp.x ? 1 : -1;
        sp.setFlipX(b.dir < 0);
        if (b.phaseTimer <= 0) {
          b.phase = "telegraph";
          b.phaseTimer = 1.15;
          b.shielded = true;
          b.subTimer = 0;
          b.chargeTargetX = this.player.x;
          b.chargeTargetY = this.player.y;
          b.dir = b.chargeTargetX >= sp.x ? 1 : -1;
          sp.setFlipX(b.dir < 0);
          b.laserAngle = Math.atan2(this.player.y - sp.y, this.player.x - sp.x);
          b.laserSweepDir = this.player.y >= sp.y ? 1 : -1;
          if (style === "zigzag_ambush") {
            const midX = import_phaser9.default.Math.Clamp((sp.x + this.player.x) * 0.5, 180, WORLD_WIDTH - 180);
            const midY = import_phaser9.default.Math.Clamp(
              this.player.y + (this.player.y > WORLD_HEIGHT * 0.5 ? -160 : 160),
              WATER_SURFACE_Y + 120,
              WORLD_HEIGHT - 160
            );
            b.zigzagTargets = [
              { x: midX, y: midY },
              { x: this.player.x, y: this.player.y },
              {
                x: import_phaser9.default.Math.Clamp(this.player.x + b.dir * 220, 180, WORLD_WIDTH - 180),
                y: import_phaser9.default.Math.Clamp(this.player.y - 80, WATER_SURFACE_Y + 120, WORLD_HEIGHT - 160)
              }
            ];
            b.zigzagIdx = 0;
          }
        }
      } else if (b.phase === "telegraph") {
        const flash = Math.sin(t * 28) > 0;
        const g = b.telegraphGfx;
        if (style === "laser_beam" || style === "tentacle_ink_sweep") {
          sp.x -= b.dir * 18 * dt;
          const beamLen = 960;
          const beamCol = style === "laser_beam" ? flash ? 16726108 : 16769095 : 12946687;
          g.lineStyle(5, beamCol, 0.85);
          g.beginPath();
          g.moveTo(sp.x, sp.y);
          g.lineTo(sp.x + Math.cos(b.laserAngle) * beamLen, sp.y + Math.sin(b.laserAngle) * beamLen);
          g.strokePath();
          if (style === "tentacle_ink_sweep") {
            g.beginPath();
            g.moveTo(sp.x, sp.y);
            g.lineTo(
              sp.x + Math.cos(b.laserAngle + 0.35) * beamLen,
              sp.y + Math.sin(b.laserAngle + 0.35) * beamLen
            );
            g.strokePath();
          }
          g.fillStyle(beamCol, 0.55);
          g.fillCircle(sp.x + b.dir * 52, sp.y, 18 + (flash ? 8 : 0));
        } else if (aimedVolley) {
          const color = style === "feather_volley" ? 16770480 : style === "crystal_fan" ? 12884991 : 16745820;
          g.lineStyle(4, color, 0.8);
          const angle = Math.atan2(b.chargeTargetY - sp.y, b.chargeTargetX - sp.x);
          const rays = style === "kraken_crosscurrent" ? 4 : style === "crystal_fan" ? 3 : 1;
          const spread = style === "kraken_crosscurrent" ? 0.27 : 0.18;
          for (let side = -rays; side <= rays; side++) {
            const aim = angle + side * spread;
            g.lineBetween(sp.x, sp.y, sp.x + Math.cos(aim) * 310, sp.y + Math.sin(aim) * 310);
          }
        } else if (style === "starburst_spikes" || style === "electric_ink_coils") {
          const col = style === "starburst_spikes" ? 16735370 : 5169663;
          g.lineStyle(6, col, 0.8);
          g.strokeCircle(sp.x, sp.y, 110 + Math.sin(t * 20) * 18);
          for (let k = 0; k < 8; k++) {
            const a = k / 8 * Math.PI * 2 + t * 2.5;
            g.lineStyle(4, 16769095, 0.7);
            g.beginPath();
            g.moveTo(sp.x + Math.cos(a) * 60, sp.y + Math.sin(a) * 60);
            g.lineTo(sp.x + Math.cos(a) * 145, sp.y + Math.sin(a) * 145);
            g.strokePath();
          }
        } else if (style === "zigzag_ambush") {
          g.lineStyle(6, flash ? 7077770 : 16769095, 0.8);
          g.beginPath();
          g.moveTo(sp.x, sp.y);
          for (const pt of b.zigzagTargets) {
            g.lineTo(pt.x, pt.y);
          }
          g.strokePath();
          for (const pt of b.zigzagTargets) {
            g.fillStyle(16752189, 0.4);
            g.fillCircle(pt.x, pt.y, 28);
          }
        } else if (style === "toxic_sludge_lob") {
          g.fillStyle(10420027, 0.25);
          g.lineStyle(4, 10420027, 0.85);
          for (let k = -1; k <= 1; k++) {
            const tx = import_phaser9.default.Math.Clamp(this.player.x + k * 140, 140, WORLD_WIDTH - 140);
            const ty = this.player.y;
            g.fillCircle(tx, ty, 38);
            g.strokeCircle(tx, ty, 38);
          }
        } else {
          sp.x -= b.dir * 38 * dt;
          b.jawOpenAnim = Math.min(1, b.jawOpenAnim + dt * 2.2);
          const lineCol = style === "ice_ram_shards" ? 10222079 : flash ? 16731005 : 16769095;
          g.lineStyle(8, lineCol, 0.78);
          g.beginPath();
          g.moveTo(sp.x, sp.y);
          g.lineTo(b.chargeTargetX, b.chargeTargetY);
          g.strokePath();
          g.fillStyle(lineCol, 0.35);
          g.fillCircle(b.chargeTargetX, b.chargeTargetY, 48);
        }
        if (b.phaseTimer <= 0) {
          b.subTimer = 0;
          if (aimedVolley || style === "laser_beam" || style === "starburst_spikes" || style === "electric_ink_coils" || style === "toxic_sludge_lob" || style === "tentacle_ink_sweep") {
            b.phase = "attack";
            b.phaseTimer = style === "laser_beam" || style === "tentacle_ink_sweep" ? 1.55 : 1.15;
            b.shielded = style === "laser_beam";
            this.audio.playBoom();
          } else {
            b.phase = "charge";
            b.phaseTimer = style === "zigzag_ambush" ? 1.45 : 1.1;
            b.shielded = style === "shield_jaw_dash" || style === "shockwave_jaw_charge";
            const target = style === "zigzag_ambush" && b.zigzagTargets.length > 0 ? b.zigzagTargets[0] : { x: b.chargeTargetX, y: b.chargeTargetY };
            const ang = Math.atan2(target.y - sp.y, target.x - sp.x);
            const spd = style === "zigzag_ambush" ? b.config.chargeSpeed * 1.18 : b.config.chargeSpeed * 1.06;
            b.vx = Math.cos(ang) * spd;
            b.vy = Math.sin(ang) * spd;
            this.audio.playDash();
          }
        }
      } else if (b.phase === "attack") {
        const g = b.telegraphGfx;
        b.subTimer += dt;
        if (aimedVolley) {
          const elapsed = b.subTimer;
          const delay = style === "feather_volley" ? 0.37 : 0.61;
          const wave = Math.floor(elapsed / delay);
          if (wave !== Math.floor((elapsed - dt) / delay)) {
            const angle = Math.atan2(b.chargeTargetY - sp.y, b.chargeTargetX - sp.x);
            const crystal = style === "crystal_fan";
            const kraken = style === "kraken_crosscurrent";
            const count = kraken ? 9 : crystal ? 7 : 3;
            for (let k = 0; k < count; k++) {
              const aim = angle + (k - (count - 1) / 2) * (kraken ? 0.27 : 0.18) + (wave % 2 ? 0.12 : 0);
              const speed = crystal ? 245 : kraken ? 300 + k % 2 * 90 : 435;
              this.spawnBossProjectile({
                x: sp.x,
                y: sp.y,
                vx: Math.cos(aim) * speed,
                vy: Math.sin(aim) * speed,
                radius: crystal ? 14 : kraken ? 19 : 10,
                kind: crystal ? "ice" : kraken ? "laser_orb" : "spike",
                color: kraken ? 16745820 : 16770480,
                life: 2.9,
                splitDelay: crystal ? 0.82 : void 0
              });
            }
          }
        } else if (style === "laser_beam") {
          b.laserAngle += b.laserSweepDir * 0.52 * dt;
          const beamLen = 1050;
          const ex = sp.x + Math.cos(b.laserAngle) * beamLen;
          const ey = sp.y + Math.sin(b.laserAngle) * beamLen;
          const pulseW = 24 + Math.sin(t * 45) * 6;
          g.lineStyle(pulseW + 14, 16726108, 0.35);
          g.beginPath();
          g.moveTo(sp.x, sp.y);
          g.lineTo(ex, ey);
          g.strokePath();
          g.lineStyle(pulseW, 16739146, 0.9);
          g.beginPath();
          g.moveTo(sp.x, sp.y);
          g.lineTo(ex, ey);
          g.strokePath();
          g.lineStyle(10, 16775368, 1);
          g.beginPath();
          g.moveTo(sp.x, sp.y);
          g.lineTo(ex, ey);
          g.strokePath();
          g.fillStyle(16777215, 0.95);
          g.fillCircle(sp.x, sp.y, 22);
          if (this.applyBeamToAllyAndCheckPlayer(sp.x, sp.y, b.laserAngle, beamLen, 16)) {
            this.damagePlayer(sp.x, sp.y);
          }
        } else if (style === "tentacle_ink_sweep") {
          b.laserAngle += b.laserSweepDir * 0.45 * dt;
          const beamLen = 960;
          for (const offset of [-0.26, 0.26]) {
            const a = b.laserAngle + offset;
            const ex = sp.x + Math.cos(a) * beamLen;
            const ey = sp.y + Math.sin(a) * beamLen;
            g.lineStyle(26, 4922746, 0.72);
            g.beginPath();
            g.moveTo(sp.x, sp.y);
            g.lineTo(ex, ey);
            g.strokePath();
            g.lineStyle(10, 12946687, 0.95);
            g.beginPath();
            g.moveTo(sp.x, sp.y);
            g.lineTo(ex, ey);
            g.strokePath();
            if (this.applyBeamToAllyAndCheckPlayer(sp.x, sp.y, a, beamLen, 15)) {
              this.triggerInkBlind();
              this.damagePlayer(sp.x, sp.y);
            }
          }
        } else if (style === "starburst_spikes") {
          if (b.subTimer >= 0.08 && b.subTimer < 0.14) {
            b.subTimer = 0.2;
            for (let k = 0; k < 8; k++) {
              const a = k / 8 * Math.PI * 2;
              this.spawnBossProjectile({
                x: sp.x,
                y: sp.y,
                vx: Math.cos(a) * 320,
                vy: Math.sin(a) * 320,
                radius: 13,
                color: 16735370,
                kind: "spike",
                life: 3.2
              });
            }
          } else if (b.subTimer >= 0.7 && b.subTimer < 0.76) {
            b.subTimer = 0.82;
            for (let k = 0; k < 8; k++) {
              const a = k / 8 * Math.PI * 2 + Math.PI / 8;
              this.spawnBossProjectile({
                x: sp.x,
                y: sp.y,
                vx: Math.cos(a) * 340,
                vy: Math.sin(a) * 340,
                radius: 13,
                color: 16769095,
                kind: "spike",
                life: 3.2
              });
            }
          }
        } else if (style === "electric_ink_coils") {
          const ringR = 70 + b.subTimer * 240;
          g.lineStyle(8, 5169663, Math.max(0, 1 - b.subTimer * 0.75));
          g.strokeCircle(sp.x, sp.y, ringR);
          if (b.subTimer >= 0.1 && b.subTimer < 0.16) {
            b.subTimer = 0.22;
            const baseAng = Math.atan2(this.player.y - sp.y, this.player.x - sp.x);
            for (let k = -2; k <= 2; k++) {
              const a = baseAng + k * 0.26;
              this.spawnBossProjectile({
                x: sp.x,
                y: sp.y,
                vx: Math.cos(a) * 290,
                vy: Math.sin(a) * 290,
                radius: 15,
                color: k % 2 === 0 ? 16770652 : 6040714,
                kind: k % 2 === 0 ? "electric" : "ink",
                life: 3.4
              });
            }
          }
        } else if (style === "toxic_sludge_lob") {
          if (b.subTimer >= 0.1 && b.subTimer < 0.16) {
            b.subTimer = 0.22;
            for (let k = 0; k < 4; k++) {
              const tx = this.player.x + (k - 1.5) * 115;
              const dx = tx - sp.x;
              this.spawnBossProjectile({
                x: sp.x,
                y: sp.y - 20,
                vx: import_phaser9.default.Math.Clamp(dx * 0.85, -360, 360),
                vy: -320 - k % 2 * 70,
                radius: 18,
                color: 8120366,
                kind: "sludge",
                life: 3.8,
                gravity: 420
              });
            }
          }
        }
        if (b.phaseTimer <= 0) {
          this.stunBoss(3.2);
        }
      } else if (b.phase === "charge") {
        sp.x = import_phaser9.default.Math.Clamp(sp.x + b.vx * dt, 130, WORLD_WIDTH - 130);
        sp.y = import_phaser9.default.Math.Clamp(sp.y + b.vy * dt, WATER_SURFACE_Y + 100, WORLD_HEIGHT - 150);
        b.dir = b.vx >= 0 ? 1 : -1;
        sp.setFlipX(b.dir < 0);
        if (style === "zigzag_ambush" && b.zigzagTargets.length > 0) {
          const curTarget = b.zigzagTargets[b.zigzagIdx];
          if (curTarget && import_phaser9.default.Math.Distance.Between(sp.x, sp.y, curTarget.x, curTarget.y) < 58) {
            b.zigzagIdx += 1;
            if (b.zigzagIdx < b.zigzagTargets.length) {
              const nextT = b.zigzagTargets[b.zigzagIdx];
              const ang = Math.atan2(nextT.y - sp.y, nextT.x - sp.x);
              b.vx = Math.cos(ang) * b.config.chargeSpeed * 1.18;
              b.vy = Math.sin(ang) * b.config.chargeSpeed * 1.18;
              this.audio.playDash();
              this.spawnBubbleBurst(sp.x, sp.y, 10, 7077770);
            }
          }
        }
        if (style === "ice_ram_shards") {
          b.subTimer += dt;
          if (b.subTimer >= 0.22) {
            b.subTimer = 0;
            this.spawnBossProjectile({
              x: sp.x,
              y: sp.y,
              vx: -b.vx * 0.12,
              vy: -b.vy * 0.12,
              radius: 14,
              color: 10222079,
              kind: "ice",
              life: 2,
              splitDelay: 0.75
            });
          }
        }
        if (b.phaseTimer <= 0) {
          if (style === "shockwave_jaw_charge") {
            this.cameras.main.shake(180, 8e-3);
            this.audio.playBoom();
            for (let k = 0; k < 6; k++) {
              const a = k / 6 * Math.PI * 2;
              this.spawnBossProjectile({
                x: sp.x,
                y: sp.y,
                vx: Math.cos(a) * 290,
                vy: Math.sin(a) * 290,
                radius: 14,
                color: 4957183,
                kind: "laser_orb",
                life: 2.6
              });
            }
          }
          this.stunBoss(3.4);
        }
      } else if (b.phase === "stunned") {
        b.vx *= Math.max(0, 1 - 3.5 * dt);
        b.vy *= Math.max(0, 1 - 3.5 * dt);
        sp.x = import_phaser9.default.Math.Clamp(sp.x + b.vx * dt, 130, WORLD_WIDTH - 130);
        sp.y = import_phaser9.default.Math.Clamp(sp.y + b.vy * dt, WATER_SURFACE_Y + 100, WORLD_HEIGHT - 150);
        if (b.phaseTimer <= 0) {
          b.attackCycle += 1;
          b.phase = "patrol";
          b.phaseTimer = 2.6;
          b.shielded = true;
        }
      }
      const motionKey = b.config.id + "-motion";
      if (sp.texture.key !== motionKey && this.textures.exists(motionKey)) {
        const sheet = this.textures.get(motionKey);
        const frame = sheet.get("__BASE");
        const w = frame.width / 5, h = frame.height / 5;
        if (!sheet.has("0")) {
          for (let i = 0; i < 24; i++) sheet.add(String(i), 0, i % 5 * w, Math.floor(i / 5) * h, w, h);
        }
        const scale = sp.displayWidth / (w - 32);
        sp.setTexture(motionKey, "0").setScale(scale);
      }
      const charging = b.phase === "charge";
      const swim = stepSwimKinematics(
        b.kinematics,
        (sp.x - previousX) / Math.max(dt, 1e-3),
        (sp.y - previousY) / Math.max(dt, 1e-3),
        b.dir > 0,
        dt,
        { baseFreq: b.phase === "stunned" ? 2 : 4, maxSpeed: b.config.patrolSpeed, dashing: charging }
      );
      let pose = Math.floor(swim.swimPhase * 12 / (Math.PI * 2)) % 12;
      if (b.phase === "telegraph") {
        pose = 12 + import_phaser9.default.Math.Clamp(Math.floor((1 - b.phaseTimer / 1.15) * 4), 0, 3);
        b.strikeTime = 0;
      } else if (charging || b.phase === "attack") {
        const delay = aimedVolley ? style === "feather_volley" ? 0.37 : 0.61 : 0;
        const elapsed = b.strikeTime - delay;
        if (elapsed < 0) pose = 15;
        else {
          const sinceShot = aimedVolley ? elapsed % delay : elapsed;
          if (sinceShot < 0.32) pose = 16 + Math.min(3, Math.floor(sinceShot / 0.08));
        }
        b.strikeTime += dt;
      }
      if (b.phase === "patrol" || b.phase === "stunned" || b.phase === "enter") {
        b.blinkTimer -= dt;
        if (b.blinkTimer <= 0 && b.blinkTimer > -0.22) pose = 20 + Math.min(3, Math.floor(-b.blinkTimer / 0.055));
        if (b.blinkTimer <= -0.22) b.blinkTimer = 2.8 + b.attackCycle % 3 * 0.48;
      }
      if (sp.texture.key === motionKey) sp.setFrame(String(pose));
      const pitch = b.phase === "telegraph" ? -7 * b.dir * (1 - b.phaseTimer / 1.15) : b.phase === "stunned" ? 9 * b.dir : swim.angleDeg;
      sp.angle += (pitch - sp.angle) * (1 - Math.exp(-9 * dt));
      const rad = b.config.targetHeightPx * 0.68;
      const isJawBoss = (style === "shield_jaw_dash" || style === "shockwave_jaw_charge") && (b.phase === "telegraph" || b.phase === "charge");
      if (isJawBoss) {
        this.drawBossGiantJaws(b.shieldGfx, sp, b.dir, rad, Math.max(0.75, b.jawOpenAnim), t);
      } else if (b.shielded) {
        b.shieldGfx.fillStyle(5169663, 0.14);
        b.shieldGfx.fillCircle(sp.x, sp.y, rad);
        b.shieldGfx.lineStyle(6, 5896447, 0.85);
        b.shieldGfx.strokeCircle(sp.x, sp.y, rad);
      } else {
        const tailX2 = sp.x - b.dir * (sp.displayWidth * 0.32);
        const pulse = 1 + Math.sin(t * 14) * 0.18;
        b.shieldGfx.lineStyle(5, 16769095, 0.95);
        b.shieldGfx.strokeCircle(tailX2, sp.y, 28 * pulse);
        b.shieldGfx.fillStyle(7077770, 0.28);
        b.shieldGfx.fillCircle(tailX2, sp.y, 26 * pulse);
      }
      b.stunStarsText.setVisible(b.phase === "stunned");
      if (b.phase === "stunned") {
        b.stunStarsText.setPosition(sp.x, sp.y - b.config.targetHeightPx * 0.62 + Math.sin(t * 8) * 6);
      }
      const playerRad = (SIZE_TIERS[this.tier]?.targetHeightPx ?? 54) * 0.55;
      const tailX = sp.x - b.dir * (sp.displayWidth * 0.32);
      const distToTail = import_phaser9.default.Math.Distance.Between(this.player.x, this.player.y, tailX, sp.y);
      const atWeakPoint = !b.shielded && distToTail < playerRad + 28;
      if (this.companion && b.phase !== "stunned" && fishTouch(this.companion.sprite, sp)) this.companion.takeHit();
      const touching = fishTouch(this.player, sp);
      if (b.hurtCooldown <= 0 && (atWeakPoint || touching && (b.phase === "stunned" || this.megaJawTimer > 0))) {
        this.damageBoss();
      } else if (touching && b.phase !== "stunned" && b.hurtCooldown <= 0) {
        this.damagePlayer(sp.x, sp.y);
      }
    }
    damageBoss() {
      const b = this.boss;
      if (!b) return;
      b.hp -= 1;
      b.hurtCooldown = 0.85;
      this.invulnTimer = Math.max(this.invulnTimer, 0.9);
      this.chompPopTimer = 0.2;
      this.audio.playChomp(10);
      this.audio.playBoom();
      this.cameras.main.shake(220, 0.011);
      const ang = Math.atan2(this.player.y - b.sprite.y, this.player.x - b.sprite.x);
      this.playerVx = Math.cos(ang) * 440;
      this.playerVy = Math.sin(ang) * 440;
      b.sprite.setTint(16732774).setTintMode(import_phaser9.default.TintModes.FILL);
      this.time.delayedCall(150, () => {
        if (this.boss?.sprite?.active) {
          this.boss.sprite.clearTint().setTintMode(import_phaser9.default.TintModes.MULTIPLY);
        }
      });
      this.score += 350;
      this.spawnScorePopup(b.sprite.x, b.sprite.y - 30, "BOSS HIT! +350", "#FFE047", 34);
      this.spawnSpeechBubble(this.player, "CHOMP!", true, 1);
      this.spawnBubbleBurst(b.sprite.x, b.sprite.y, 16, 16769095);
      this.spawnPearlPickup(b.sprite.x - 24, b.sprite.y, 1, false, -110, -80);
      this.spawnPearlPickup(b.sprite.x + 24, b.sprite.y, 1, false, 110, -80);
      if (b.hp <= 0) {
        this.defeatBoss();
      } else {
        b.phase = "patrol";
        b.phaseTimer = 2.4;
        b.shielded = true;
        b.jawOpenAnim = 0;
        b.sprite.setAngle(0);
      }
    }
    defeatBoss() {
      const b = this.boss;
      if (!b) return;
      const bx = b.sprite.x;
      const by = b.sprite.y;
      const reward = b.config.pearlReward;
      const name = b.config.name;
      b.sprite.destroy();
      b.shieldGfx.destroy();
      b.telegraphGfx.destroy();
      b.stunStarsText.destroy();
      this.boss = null;
      this.bossDefeated = true;
      for (const orb of this.stunOrbs) {
        orb.glow.destroy();
        orb.sprite.destroy();
      }
      this.stunOrbs = [];
      for (const bp of this.bossProjectiles) {
        bp.gfx.destroy();
      }
      this.bossProjectiles = [];
      this.score += 1200;
      this.saveData.pearls += reward;
      this.levelPearlsEarned += reward;
      this.saveRecords();
      this.audio.playGrow();
      this.audio.playBoom();
      this.cameras.main.shake(380, 0.014);
      this.spawnBubbleBurst(bx, by, 32, 16769095);
      this.spawnScorePopup(bx, by - 40, `${name} DEFEATED! +${reward} PEARLS!`, "#6BFF8A", 32);
      for (let i = 0; i < 6; i++) {
        const a = i / 6 * Math.PI * 2;
        this.spawnPearlPickup(bx, by, i % 2 === 0 ? 3 : 1, false, Math.cos(a) * 180, Math.sin(a) * 140);
      }
      if (this.gameMode === "endless") {
        this.advanceEndlessWave();
      } else {
        this.startMermaidSequence();
      }
    }
    // ===========================================================================
    // --- END-OF-LEVEL MERMAID BONUS SEQUENCE ---
    // ===========================================================================
    startMermaidSequence() {
      if (this.mermaidActive) return;
      this.marker.clear();
      this.captive.setVisible(false);
      this.mermaidActive = true;
      this.mermaidTimer = 7.6;
      this.mermaidDropTimer = 0.25;
      this.invulnTimer = 10;
      for (const f of this.fishes) {
        f.fleeing = true;
        f.chasing = false;
        if (f.alertIcon) {
          f.alertIcon.destroy();
          f.alertIcon = null;
        }
      }
      for (const w of this.whirlpools) w.sprite.destroy();
      this.whirlpools = [];
      for (const s of this.submarines) s.sprite.destroy();
      this.submarines = [];
      for (const d of this.depthCharges) {
        d.blinkRing.destroy();
        d.sprite.destroy();
      }
      this.depthCharges = [];
      for (const sw of this.swoopers) sw.visual.destroy();
      this.swoopers = [];
      const view = this.cameras.main.worldView;
      this.mermaidStartX = Math.max(40, view.left - 130);
      this.mermaidEndX = Math.min(WORLD_WIDTH - 40, view.right + 200);
      this.mermaidBaseY = import_phaser9.default.Math.Clamp(
        view.top + view.height * 0.43,
        WATER_SURFACE_Y + 165,
        WORLD_HEIGHT - SEABED_MARGIN - 200
      );
      this.mermaidPrevY = this.mermaidBaseY;
      this.mermaidVisual = new MermaidVisual(
        this,
        this.mermaidStartX,
        this.mermaidBaseY,
        119,
        1
      );
      this.audio.playPowerup();
      this.hud.showBanner("MERMAID BONUS! COLLECT PEARLS!", "#9BF9FF");
      this.spawnSpeechBubble(this.player, "Yay! Pearls!", true, 1.4);
    }
    updateMermaidSequence(dt, t) {
      this.mermaidTimer -= dt;
      if (this.mermaidVisual?.container?.active) {
        const totalSwimTime = 6;
        const elapsed = 7.6 - this.mermaidTimer;
        const frac = import_phaser9.default.Math.Clamp(elapsed / totalSwimTime, 0, 1);
        const mx = import_phaser9.default.Math.Linear(this.mermaidStartX, this.mermaidEndX, frac);
        const my = this.mermaidBaseY + Math.sin(frac * Math.PI * 2) * 13;
        const vy = (my - this.mermaidPrevY) / Math.max(8e-3, dt);
        this.mermaidPrevY = my;
        this.mermaidVisual.container.setPosition(mx, my);
        this.mermaidVisual.update(dt, t, vy);
        if (frac > 0.06 && frac < 0.94) {
          this.mermaidDropTimer -= dt;
          if (this.mermaidDropTimer <= 0) {
            this.mermaidDropTimer = 0.32;
            this.mermaidVisual.triggerTossGesture();
            const hand = this.mermaidVisual.getHandWorldPos();
            const isGoldenPearl = Math.random() < 0.28;
            this.spawnPearlPickup(
              hand.x,
              hand.y,
              isGoldenPearl ? 3 : 1,
              false,
              import_phaser9.default.Math.Between(12, 60),
              import_phaser9.default.Math.Between(115, 165),
              true
            );
            this.spawnPearlPickup(
              mx - 24,
              my + import_phaser9.default.Math.Between(8, 34),
              0,
              true,
              import_phaser9.default.Math.Between(-22, 22),
              import_phaser9.default.Math.Between(135, 190),
              true
            );
            const spk = this.add.image(hand.x, hand.y, "fx_spark").setScale(0.38).setTint(isGoldenPearl ? 16770652 : 10222079).setDepth(121);
            this.tweens.add({
              targets: spk,
              alpha: 0,
              scale: 0.06,
              y: spk.y - 26,
              angle: 120,
              duration: 420,
              onComplete: () => spk.destroy()
            });
          }
        }
      }
      if (this.mermaidTimer <= 0) {
        this.mermaidActive = false;
        if (this.mermaidVisual) {
          this.mermaidVisual.destroy();
          this.mermaidVisual = null;
        }
        this.finishGame(true);
      }
    }
    // ===========================================================================
    // --- HAZARDS & POWERUPS ---
    // ===========================================================================
    spawnWhirlpool() {
      const view = this.cameras.main.worldView;
      const x = import_phaser9.default.Math.Clamp(
        view.left + import_phaser9.default.Math.Between(180, Math.max(240, Math.round(view.width) - 180)),
        220,
        WORLD_WIDTH - 220
      );
      const y = import_phaser9.default.Math.Clamp(
        view.top + import_phaser9.default.Math.Between(180, Math.max(240, Math.round(view.height) - 180)),
        WATER_SURFACE_Y + 120,
        WORLD_HEIGHT - SEABED_MARGIN - 120
      );
      const sprite = this.add.image(x, y, "fx_whirlpool").setDepth(45).setScale(0.1).setAlpha(0);
      this.whirlpools.push({
        sprite,
        x,
        y,
        life: HAZARD_CONFIG.whirlpoolDuration,
        maxLife: HAZARD_CONFIG.whirlpoolDuration,
        radius: HAZARD_CONFIG.whirlpoolRadius
      });
    }
    updateWhirlpools(dt) {
      for (let i = this.whirlpools.length - 1; i >= 0; i--) {
        const wp = this.whirlpools[i];
        wp.life -= dt;
        wp.sprite.angle += 195 * dt;
        const elapsed = wp.maxLife - wp.life;
        let scale = 1.42;
        let alpha = 0.82;
        if (elapsed < 0.7) {
          scale = import_phaser9.default.Math.Linear(0.15, 1.42, elapsed / 0.7);
          alpha = elapsed / 0.7 * 0.82;
        } else if (wp.life < 0.9) {
          const f = Math.max(0, wp.life / 0.9);
          scale = 1.42 * f;
          alpha = 0.82 * f;
        }
        wp.sprite.setScale(scale).setAlpha(alpha);
        if (wp.life <= 0) {
          wp.sprite.destroy();
          this.whirlpools.splice(i, 1);
        }
      }
    }
    spawnSubmarine() {
      const dir = Math.random() < 0.5 ? 1 : -1;
      const view = this.cameras.main.worldView;
      const x = dir === 1 ? Math.max(40, view.left - 180) : Math.min(WORLD_WIDTH - 40, view.right + 180);
      const y = import_phaser9.default.Math.Between(
        WATER_SURFACE_Y + 75,
        Math.min(WORLD_HEIGHT * 0.45, WATER_SURFACE_Y + 260)
      );
      const sprite = this.add.image(x, y, "submarine").setOrigin(0.5, 0.5).setScale(0.36).setFlipX(dir < 0).setDepth(108);
      this.submarines.push({
        sprite,
        x,
        y,
        dir,
        dropTimer: 1.8,
        bubbleTimer: 0.15
      });
    }
    updateSubmarines(dt) {
      for (let i = this.submarines.length - 1; i >= 0; i--) {
        const sub = this.submarines[i];
        sub.x += sub.dir * HAZARD_CONFIG.subSpeed * dt;
        const bobY = sub.y + Math.sin(this.time.now * 3e-3 + i) * 10;
        sub.sprite.setPosition(sub.x, bobY);
        sub.bubbleTimer -= dt;
        if (sub.bubbleTimer <= 0) {
          sub.bubbleTimer = 0.22;
          const propX = sub.x - sub.dir * 68;
          const b = this.add.image(propX, bobY + 12, "fx_bubble").setScale(0.28).setDepth(104);
          this.tweens.add({
            targets: b,
            y: b.y - 45,
            alpha: 0,
            duration: 600,
            onComplete: () => b.destroy()
          });
        }
        sub.dropTimer -= dt;
        if (sub.dropTimer <= 0) {
          sub.dropTimer = 3.2;
          this.spawnDepthCharge(sub.x, bobY + 46);
        }
        if (sub.x < -260 || sub.x > WORLD_WIDTH + 260) {
          sub.sprite.destroy();
          this.submarines.splice(i, 1);
        }
      }
    }
    spawnDepthCharge(x, y) {
      const sprite = this.add.image(x, y, "depth_charge").setScale(0.24).setDepth(112);
      const blinkRing = this.add.circle(x, y, 28, 16726866, 0.18).setStrokeStyle(3, 16733288, 0.7).setDepth(111);
      this.depthCharges.push({
        sprite,
        x,
        y,
        vy: 64,
        fuse: HAZARD_CONFIG.depthChargeFuse,
        maxFuse: HAZARD_CONFIG.depthChargeFuse,
        blinkRing
      });
    }
    updateDepthCharges(dt) {
      for (let i = this.depthCharges.length - 1; i >= 0; i--) {
        const dc = this.depthCharges[i];
        dc.fuse -= dt;
        dc.y = Math.min(WORLD_HEIGHT - SEABED_MARGIN, dc.y + dc.vy * dt);
        dc.sprite.setPosition(dc.x, dc.y);
        dc.sprite.angle = Math.sin(this.time.now * 6e-3 + i) * 14;
        const urgency = 1 - Math.max(0, dc.fuse / dc.maxFuse);
        const pulse = Math.sin(this.time.now * (0.012 + urgency * 0.03)) > 0;
        dc.blinkRing.setPosition(dc.x, dc.y);
        dc.blinkRing.setRadius(32 + urgency * 28);
        dc.blinkRing.setAlpha(pulse ? 0.65 : 0.15);
        dc.sprite.setScale(0.24 + (pulse && urgency > 0.55 ? 0.04 : 0));
        const distToPlayer = import_phaser9.default.Math.Distance.Between(dc.x, dc.y, this.player.x, this.player.y);
        if (dc.fuse <= 0 || distToPlayer < 46) {
          this.explodeDepthCharge(dc);
          dc.blinkRing.destroy();
          dc.sprite.destroy();
          this.depthCharges.splice(i, 1);
        }
      }
    }
    explodeDepthCharge(dc) {
      this.audio.playBoom();
      this.cameras.main.shake(180, 8e-3);
      const shock = this.add.circle(dc.x, dc.y, 26, 16765516, 0.55).setStrokeStyle(8, 16736824, 1).setDepth(130);
      this.tweens.add({
        targets: shock,
        scale: HAZARD_CONFIG.depthChargeBlastRadius / 26,
        alpha: 0,
        duration: 340,
        ease: "Cubic.easeOut",
        onComplete: () => shock.destroy()
      });
      this.spawnBubbleBurst(dc.x, dc.y, 12, 16770180);
      const dist = import_phaser9.default.Math.Distance.Between(dc.x, dc.y, this.player.x, this.player.y);
      if (dist <= HAZARD_CONFIG.depthChargeBlastRadius) {
        this.damagePlayer(dc.x, dc.y);
      }
    }
    spawnSwooper(anywhere = false) {
      const dir = Math.random() < 0.5 ? 1 : -1;
      const view = this.cameras.main.worldView;
      let x;
      if (anywhere) {
        x = import_phaser9.default.Math.Clamp(
          this.player.x + (dir === 1 ? -import_phaser9.default.Math.Between(180, 420) : import_phaser9.default.Math.Between(180, 420)),
          140,
          WORLD_WIDTH - 140
        );
      } else {
        x = dir === 1 ? Math.max(-110, view.left - 140) : Math.min(WORLD_WIDTH + 110, view.right + 140);
      }
      const baseY = import_phaser9.default.Math.Between(WATER_SURFACE_Y - 235, WATER_SURFACE_Y - 125);
      const speed = import_phaser9.default.Math.FloatBetween(140, 195);
      const visual = new CoastalSwooperVisual(this, x, baseY, this.currentLevel.id > 1 && Math.random() < 0.4);
      const wingPhase = import_phaser9.default.Math.FloatBetween(0, Math.PI * 2);
      visual.updateFlight(dir, wingPhase, 0);
      this.swoopers.push({
        visual,
        x,
        y: baseY,
        baseY,
        vx: dir * speed,
        dir,
        wingPhase,
        bobPhase: import_phaser9.default.Math.FloatBetween(0, Math.PI * 2),
        bobAmp: import_phaser9.default.Math.FloatBetween(10, 18),
        hitCooldown: 0,
        squawkCooldown: import_phaser9.default.Math.FloatBetween(2.5, 5)
      });
    }
    updateSwoopers(dt, t) {
      if (this.swoopers.length === 0) return;
      const playerRad = (SIZE_TIERS[this.tier]?.targetHeightPx ?? 64) * 0.46;
      for (let i = this.swoopers.length - 1; i >= 0; i--) {
        const sw = this.swoopers[i];
        const swooperRad = sw.visual.adult ? 40 : 30;
        if (sw.hitCooldown > 0) sw.hitCooldown = Math.max(0, sw.hitCooldown - dt);
        if (sw.squawkCooldown > 0) sw.squawkCooldown = Math.max(0, sw.squawkCooldown - dt);
        sw.x += sw.vx * dt;
        sw.wingPhase += (sw.visual.adult ? 6.8 : 9.5) * dt;
        const prevY = sw.y;
        sw.y = sw.baseY + Math.sin(t * 2.4 + sw.bobPhase) * sw.bobAmp;
        const vy = (sw.y - prevY) / Math.max(8e-3, dt);
        sw.visual.container.setPosition(sw.x, sw.y);
        sw.visual.updateFlight(sw.dir, sw.wingPhase, vy);
        if (this.airborne && sw.squawkCooldown <= 0 && import_phaser9.default.Math.Distance.Between(sw.x, sw.y, this.player.x, this.player.y) < 280) {
          sw.squawkCooldown = 5.5;
          this.spawnSpeechBubble(
            sw.visual.container,
            import_phaser9.default.Utils.Array.GetRandom(["SKREEE!", "DINNER!", "MINE!"]),
            false,
            1.1
          );
        }
        if (this.screen === "playing" && !this.mermaidActive && (this.airborne || this.player.y < WATER_SURFACE_Y - 12) && sw.hitCooldown <= 0) {
          const dist = import_phaser9.default.Math.Distance.Between(sw.x, sw.y, this.player.x, this.player.y);
          if (dist < playerRad + swooperRad) {
            sw.hitCooldown = 0.85;
            this.spawnFeatherBurst(sw.x, sw.y);
            this.spawnSpeechBubble(sw.visual.container, "SKREEE!", false, 1);
            this.damagePlayer(sw.x, sw.y, true);
            this.playerVy = Math.max(this.playerVy, 260);
            sw.baseY = Math.max(SKY_TOP_Y + 95, sw.baseY - 22);
          }
        }
        if (sw.x < -220 || sw.x > WORLD_WIDTH + 220) {
          sw.visual.destroy();
          this.swoopers.splice(i, 1);
        }
      }
    }
    spawnFeatherBurst(x, y) {
      const colors = [10201792, 5465213, 14252836, 2831944];
      for (let i = 0; i < 8; i++) {
        const a = i / 8 * Math.PI * 2 + import_phaser9.default.Math.FloatBetween(-0.3, 0.3);
        const dist = import_phaser9.default.Math.Between(34, 78);
        const feather = this.add.ellipse(x, y, 14, 6, colors[i % colors.length], 0.95).setStrokeStyle(1.8, 1055802, 1).setAngle(import_phaser9.default.Math.Between(-60, 60)).setDepth(142);
        this.tweens.add({
          targets: feather,
          x: x + Math.cos(a) * dist,
          y: y + Math.sin(a) * dist + 28,
          angle: feather.angle + import_phaser9.default.Math.Between(-140, 140),
          alpha: 0,
          duration: import_phaser9.default.Math.Between(460, 720),
          ease: "Quad.easeOut",
          onComplete: () => feather.destroy()
        });
      }
    }
    spawnPowerup() {
      let type;
      if (this.currentLevel.isBonus) {
        type = Math.random() < 0.34 ? "frenzy" : "starfish";
      } else {
        const megaOnScreen = this.powerups.some((p) => p.type === "megajaw");
        const allowMega = this.fishEaten >= 12 && this.megaJawSpawnCooldown <= 0 && this.megaJawTimer <= 0 && !megaOnScreen;
        const roll = Math.random();
        if (allowMega && roll < 0.04) {
          type = "megajaw";
          this.megaJawSpawnCooldown = 65;
        } else if (roll < 0.42) {
          type = "frenzy";
        } else if (roll < 0.71) {
          type = "shield";
        } else {
          type = "starfish";
        }
      }
      const view = this.cameras.main.worldView;
      const x = import_phaser9.default.Math.Clamp(
        view.left + import_phaser9.default.Math.Between(140, Math.max(220, Math.round(view.width) - 140)),
        160,
        WORLD_WIDTH - 160
      );
      const y = import_phaser9.default.Math.Between(WATER_SURFACE_Y + 90, WORLD_HEIGHT - SEABED_MARGIN - 110);
      const info = POWERUP_INFO[type];
      const glow = this.add.circle(x, y, 36, info.hex, 0.24).setDepth(117);
      const sprite = this.add.image(x, y, "powerups", info.frame).setScale(0.26).setDepth(118);
      this.powerups.push({
        sprite,
        glow,
        type,
        baseY: y,
        phase: Math.random() * Math.PI * 2,
        life: 17,
        sparkleTimer: 0.2
      });
    }
    updatePowerups(dt, t) {
      const playerRad = (SIZE_TIERS[this.tier]?.targetHeightPx ?? 54) * 0.55;
      for (let i = this.powerups.length - 1; i >= 0; i--) {
        const p = this.powerups[i];
        p.life -= dt;
        const bobY = p.baseY + Math.sin(t * 3.4 + p.phase) * 14;
        const pulse = 1 + Math.sin(t * 5.2 + p.phase) * 0.08;
        p.sprite.setPosition(p.sprite.x, bobY);
        p.sprite.setScale(0.26 * pulse);
        p.sprite.setAngle(Math.sin(t * 2.6 + p.phase) * 8);
        p.glow.setPosition(p.sprite.x, bobY).setScale(pulse * 1.06);
        p.sparkleTimer -= dt;
        if (p.sparkleTimer <= 0) {
          p.sparkleTimer = 0.55;
          const spk = this.add.image(
            p.sprite.x + import_phaser9.default.Math.Between(-24, 24),
            bobY + import_phaser9.default.Math.Between(-22, 22),
            "fx_spark"
          ).setScale(0.24).setTint(POWERUP_INFO[p.type].hex).setDepth(119);
          this.tweens.add({
            targets: spk,
            y: spk.y - 24,
            alpha: 0,
            scale: 0.05,
            duration: 460,
            onComplete: () => spk.destroy()
          });
        }
        const dist = import_phaser9.default.Math.Distance.Between(p.sprite.x, bobY, this.player.x, this.player.y);
        const buddy = this.companion;
        const buddyInReach = buddy && buddy.hearts > 0 && Math.hypot(p.sprite.x - buddy.sprite.x, bobY - buddy.sprite.y) < 44;
        if (dist < playerRad + 36 || buddyInReach) {
          this.activatePowerup(p.type, p.sprite.x, bobY);
          this.spawnBubbleBurst(p.sprite.x, bobY, 12, POWERUP_INFO[p.type].hex);
          p.glow.destroy();
          p.sprite.destroy();
          this.powerups.splice(i, 1);
          continue;
        }
        if (p.life <= 0) {
          p.glow.destroy();
          p.sprite.destroy();
          this.powerups.splice(i, 1);
        }
      }
    }
    activatePowerup(type, px, py) {
      this.audio.playPowerup();
      const info = POWERUP_INFO[type];
      if (this.companion && this.companion.hearts > 0) {
        this.companion.sharePowerup(type);
        this.spawnBubbleBurst(this.companion.sprite.x, this.companion.sprite.y, 5, info.hex);
      }
      if (type === "frenzy") {
        this.frenzyTimer = Math.max(
          this.frenzyTimer,
          info.duration * this.evoBonuses.frenzyDurationMult
        );
        this.frenzyMeter = 100;
        this.hud.showBanner("FRENZY DASH!", info.color);
        this.spawnSpeechBubble(this.player, "Turbo speed!", true, 1.2);
      } else if (type === "shield") {
        this.hasShield = true;
        this.hud.showBanner("PEARL SHIELD!", info.color);
      } else if (type === "megajaw") {
        this.megaJawTimer = info.duration * this.evoBonuses.frenzyDurationMult;
        this.chompingTimer = 0.28;
        this.player.play(this.activeSkinAssets.chompAnimKey, true);
        this.updatePlayerScale();
        this.hud.showBanner("MEGA JAW!", info.color);
        this.spawnSpeechBubble(this.player, "MEGA CHOMP!", true, 1.3);
      } else if (type === "starfish") {
        this.combo = Math.min(this.combo + 2, 12);
        this.comboTimer = COMBO_WINDOW * this.evoBonuses.comboWindowMult;
        this.frenzyMeter = Math.min(100, this.frenzyMeter + 42);
        this.bestCombo = Math.max(this.bestCombo, this.combo);
        const comboTier = getComboTier(this.combo);
        const bonus = 150 * comboTier.multiplier;
        this.score += bonus;
        this.growth += Math.round(10 * this.evoBonuses.growthGainMult);
        this.spawnScorePopup(px, py, `+${bonus} \u2605`, info.color, 30);
        this.hud.showBanner("STARFISH BOOST!", info.color);
        this.checkGrowthProgress();
      }
    }
    exitMegaJawVisual() {
      this.player.setOrigin(0.5, 0.5);
      this.player.setTexture(
        this.activeSkinAssets.swimTexKey,
        this.activeSkinAssets.frameScaleMult === 1 ? 2 : 0
      );
      this.player.play(this.activeSkinAssets.swimAnimKey);
      this.updatePlayerScale();
      this.applyPlayerCustomization();
    }
    // ===========================================================================
    // --- NPC FISH UPDATE & CHOMPING ---
    // ===========================================================================
    updateNpcFish(dt, t, interactive) {
      const playerTier = this.tier;
      const playerRad = (SIZE_TIERS[this.tier]?.targetHeightPx ?? 54) * (this.megaJawTimer > 0 ? 0.72 : 0.48) * this.evoBonuses.chompRadiusMult;
      const view = this.cameras.main.worldView;
      const camCenterX = view.left + view.width * 0.5;
      const views = getWasmViews();
      if (views) {
        const wpCount = Math.min(this.whirlpools.length, WASM_MAX_WHIRLPOOLS);
        const wpF32 = views.whirlpoolF32;
        for (let w = 0; w < wpCount; w++) {
          const wp = this.whirlpools[w];
          const wb = w * WASM_WHIRLPOOL_F32_STRIDE;
          wpF32[wb] = wp.x;
          wpF32[wb + 1] = wp.y;
          wpF32[wb + 2] = wp.radius;
          wpF32[wb + 3] = 0;
        }
        const minY = WATER_SURFACE_Y + 20;
        const maxY = WORLD_HEIGHT - SEABED_MARGIN - 20;
        const f32 = views.npcF32;
        const u32 = views.npcU32;
        for (let start = 0; start < this.fishes.length; ) {
          const batch = Math.min(WASM_MAX_NPCS, this.fishes.length - start);
          const worldFlags = (this.megaJawTimer > 0 ? 1 : 0) | (this.invulnTimer > 0 ? 2 : 0) | (this.airborne ? 4 : 0) | (this.skyDropping ? 8 : 0) | (interactive ? 16 : 0) | (this.currentLevel.id === 1 ? 32 : 0);
          for (let k = 0; k < batch; k++) {
            const f = this.fishes[start + k];
            const obj = f.targetObj;
            const cfg = f.config;
            const fb = k * WASM_NPC_F32_STRIDE;
            const ub = k * WASM_NPC_U32_STRIDE;
            f32[fb] = obj.x;
            f32[fb + 1] = obj.y;
            f32[fb + 2] = f.vx;
            f32[fb + 3] = f.vy;
            f32[fb + 4] = f.dir;
            f32[fb + 5] = f.bobPhase;
            f32[fb + 6] = f.bobAmp;
            f32[fb + 7] = cfg.speedMin;
            f32[fb + 8] = cfg.speedMax;
            f32[fb + 9] = cfg.chaseSpeed;
            f32[fb + 10] = cfg.detectRadius;
            f32[fb + 11] = cfg.loseInterestRadius;
            const desiredHeightPx = getRelativeFishTargetHeight(cfg.tier, playerTier, cfg.targetHeightPx);
            if (Math.abs(f.currentHeightPx - desiredHeightPx) > 0.25) {
              f.currentHeightPx = import_phaser9.default.Math.Linear(
                f.currentHeightPx,
                desiredHeightPx,
                1 - Math.exp(-7.5 * dt)
              );
              f.baseScale = f.currentHeightPx / Math.max(64, cfg.opaqueHeightPx);
            }
            f32[fb + 12] = f.currentHeightPx;
            f32[fb + 13] = f.kinematics.swimPhase;
            f32[fb + 14] = f.kinematics.smoothAngle;
            f32[fb + 15] = f.kinematics.prevVx;
            f32[fb + 16] = f.kinematics.flipSquash;
            f32[fb + 17] = f.kinematics.chompAnim;
            u32[ub] = cfg.tier >>> 0;
            u32[ub + 1] = (cfg.predator ? 1 : 0) | (f.fleeing ? 2 : 0) | (f.chasing ? 4 : 0) | (cfg.animKey ? 16 : 0);
          }
          views.exports.step_npc_batch(
            batch,
            wpCount,
            this.player.x,
            this.player.y,
            playerRad,
            playerTier,
            worldFlags,
            view.left,
            view.right,
            camCenterX,
            WORLD_WIDTH,
            minY,
            maxY,
            dt,
            t
          );
          let removed = 0;
          for (let k = batch - 1; k >= 0; k--) {
            const idx = start + k;
            const f = this.fishes[idx];
            const obj = f.targetObj;
            const cfg = f.config;
            const fb = k * WASM_NPC_F32_STRIDE;
            const ub = k * WASM_NPC_U32_STRIDE;
            const outFlags = u32[ub + 2];
            obj.x = f32[fb];
            obj.y = f32[fb + 1];
            f.vx = f32[fb + 2];
            f.vy = f32[fb + 3];
            f.dir = f32[fb + 4];
            f.kinematics.swimPhase = f32[fb + 13];
            f.kinematics.smoothAngle = f32[fb + 14];
            f.kinematics.prevVx = f32[fb + 15];
            f.kinematics.flipSquash = f32[fb + 16];
            f.kinematics.chompAnim = f32[fb + 17];
            if (!f.fleeing) {
              const nowChasing = (outFlags & 1) !== 0;
              if (nowChasing && !f.chasing) {
                f.chasing = true;
                if (!f.alertIcon) {
                  f.alertIcon = this.add.image(obj.x, obj.y - f.currentHeightPx * 0.72, "ui_alert_bang").setOrigin(0.5).setDepth(135);
                  this.tweens.add({
                    targets: f.alertIcon,
                    scale: { from: 0.4, to: 1.05 },
                    duration: 180,
                    ease: "Back.easeOut"
                  });
                }
              } else if (!nowChasing && f.chasing) {
                f.chasing = false;
                if (f.alertIcon) {
                  f.alertIcon.destroy();
                  f.alertIcon = null;
                }
              }
            }
            const cullPad = Math.max(200, f.currentHeightPx * 1.5);
            const onScreen = obj.x >= view.left - cullPad && obj.x <= view.right + cullPad && obj.y >= view.top - cullPad && obj.y <= view.bottom + cullPad;
            if (obj.visible !== onScreen) {
              obj.setVisible(onScreen);
            }
            if (onScreen) {
              if (f.rig) {
                f.rig.applyAnimation(
                  f.dir,
                  f32[fb + 18],
                  f32[fb + 19],
                  f32[fb + 20],
                  f32[fb + 21],
                  f32[fb + 22],
                  f32[fb + 23],
                  f32[fb + 24],
                  f32[fb + 25],
                  cfg.predator,
                  this.nightFactor,
                  dt
                );
              } else if (f.spriteRig) {
                f.spriteRig.applyAnimation(f.dir, f.baseScale, f32[fb + 18], f32[fb + 13], onScreen);
              } else if (f.sprite) {
                f.sprite.setFlipX(f.dir < 0);
                f.sprite.setAngle(f32[fb + 18]);
                f.sprite.setScale(f.baseScale * f32[fb + 19], f.baseScale * f32[fb + 20]);
                if (!f.fleeing && cfg.animKey && f.sprite.anims.isPlaying) {
                  f.sprite.anims.timeScale = f32[fb + 26];
                }
              }
            }
            if (f.alertIcon) {
              f.alertIcon.setPosition(obj.x, obj.y - f.currentHeightPx * 0.68);
            }
            if ((outFlags & 2) !== 0) {
              f.alertIcon?.destroy();
              if (f.rig) f.rig.destroy();
              else if (f.spriteRig) f.spriteRig.destroy();
              else f.sprite?.destroy();
              this.fishes.splice(idx, 1);
              removed++;
              continue;
            }
            if (!f.fleeing && interactive) {
              if ((outFlags & 4) !== 0) {
                if (f.catalogEntry) this.markVariantDiscovered(f.catalogEntry, false);
                else this.markFishDiscovered(cfg.kind, false);
              }
              if (this.touchesFish(f, (outFlags & 16) !== 0)) {
                if (f.catalogEntry) this.markVariantDiscovered(f.catalogEntry, true);
                else this.markFishDiscovered(cfg.kind, true);
                const canBeEaten = (outFlags & 16) !== 0;
                if (cfg.statusEffect === "shock" && !canBeEaten) {
                  this.triggerShock(obj.x, obj.y);
                } else if (canBeEaten) {
                  this.chompFish(f, idx);
                  removed++;
                } else if (cfg.statusEffect === "ink") {
                  this.triggerInkBlind();
                  f.fleeing = true;
                } else {
                  this.damagePlayer(obj.x, obj.y);
                }
              }
            }
          }
          start += batch - removed;
        }
        return;
      }
      for (let i = this.fishes.length - 1; i >= 0; i--) {
        const f = this.fishes[i];
        const obj = f.targetObj;
        const cfg = f.config;
        if (f.fleeing) {
          const fleeDir = obj.x >= camCenterX ? 1 : -1;
          f.vx = import_phaser9.default.Math.Linear(f.vx, fleeDir * 560, Math.min(1, 6.5 * dt));
          f.vy = import_phaser9.default.Math.Linear(f.vy, Math.sin(t * 7 + f.bobPhase) * 45, Math.min(1, 4 * dt));
          obj.x += f.vx * dt;
          obj.y = import_phaser9.default.Math.Clamp(obj.y + f.vy * dt, WATER_SURFACE_Y + 20, WORLD_HEIGHT - SEABED_MARGIN - 20);
          f.dir = fleeDir;
          const kin2 = stepSwimKinematics(f.kinematics, f.vx, f.vy, f.dir > 0, dt, {
            baseFreq: 9.5,
            maxSpeed: 560,
            dashing: true
          });
          const cullPad2 = Math.max(200, cfg.targetHeightPx * 1.5);
          const onScreen2 = obj.x >= view.left - cullPad2 && obj.x <= view.right + cullPad2 && obj.y >= view.top - cullPad2 && obj.y <= view.bottom + cullPad2;
          if (obj.visible !== onScreen2) obj.setVisible(onScreen2);
          if (onScreen2) {
            if (f.rig) {
              f.rig.applyAnimation(
                f.dir,
                kin2.angleDeg,
                kin2.scaleMultX,
                kin2.scaleMultY,
                kin2.tailAngleDeg,
                kin2.tailSquashX,
                kin2.dorsalAngleDeg,
                kin2.pectoralAngleDeg,
                0,
                cfg.predator,
                this.nightFactor,
                dt
              );
            } else if (f.spriteRig) {
              f.spriteRig.applyAnimation(f.dir, f.baseScale, kin2.angleDeg, kin2.swimPhase, onScreen2);
            } else if (f.sprite) {
              f.sprite.setFlipX(f.dir < 0);
              f.sprite.setAngle(kin2.angleDeg);
              f.sprite.setScale(f.baseScale * kin2.scaleMultX, f.baseScale * kin2.scaleMultY);
            }
          }
          if (obj.x < view.left - 240 || obj.x > view.right + 240) {
            f.alertIcon?.destroy();
            if (f.rig) f.rig.destroy();
            else if (f.spriteRig) f.spriteRig.destroy();
            else f.sprite?.destroy();
            this.fishes.splice(i, 1);
          }
          continue;
        }
        const canBeEaten = this.megaJawTimer > 0 || playerTier >= cfg.tier;
        const isDanger = cfg.predator && !canBeEaten;
        const dx = this.player.x - obj.x;
        const dy = this.player.y - obj.y;
        const distSq = dx * dx + dy * dy;
        const dist = Math.sqrt(distSq);
        const diff = this.difficultyProfile;
        const growthFrac = this.gameMode === "endless" ? import_phaser9.default.Math.Clamp(this.endlessWaveKills / Math.max(1, this.endlessWaveTarget), 0, 1) : import_phaser9.default.Math.Clamp(this.growth / Math.max(1, this.currentLevel.goalGrowth), 0, 1);
        const tierCruiseMult = cfg.tier === 0 ? 1.12 : cfg.tier === 1 ? 1.02 : cfg.tier === 2 ? 0.92 : 0.84;
        const predatorTierMult = cfg.tier >= 3 ? 1.2 : cfg.tier === 2 ? 1.08 : 1;
        const growthChaseMult = 1 + playerTier * 0.06 + growthFrac * 0.1;
        const effDetect = cfg.detectRadius * diff.predatorDetectMult;
        const effLose = cfg.loseInterestRadius * diff.predatorDetectMult;
        const effChaseSpeed = cfg.chaseSpeed * predatorTierMult * growthChaseMult * diff.predatorSpeedMult;
        if (f.panicTimer > 0) {
          f.panicTimer = Math.max(0, f.panicTimer - dt);
        }
        const shouldStartChase = interactive && isDanger && this.invulnTimer <= 0 && !this.airborne && !this.skyDropping && !f.chasing && dist < effDetect;
        const shouldKeepChase = interactive && isDanger && this.invulnTimer <= 0 && !this.airborne && !this.skyDropping && f.chasing && dist < effLose;
        if (shouldStartChase || shouldKeepChase) {
          f.chasing = true;
          const ang = Math.atan2(dy, dx);
          const targetVx = Math.cos(ang) * effChaseSpeed;
          const targetVy = Math.sin(ang) * effChaseSpeed;
          const turnLerp = Math.min(1, diff.predatorTurnAgility * dt);
          f.vx = import_phaser9.default.Math.Linear(f.vx, targetVx, turnLerp);
          f.vy = import_phaser9.default.Math.Linear(f.vy, targetVy, turnLerp);
          if (!f.alertIcon) {
            f.alertIcon = this.add.image(obj.x, obj.y - f.currentHeightPx * 0.72, "ui_alert_bang").setOrigin(0.5).setDepth(135);
            this.tweens.add({
              targets: f.alertIcon,
              scale: { from: 0.4, to: 1.05 },
              duration: 180,
              ease: "Back.easeOut"
            });
          }
        } else {
          if (f.chasing) {
            f.chasing = false;
            if (f.alertIcon) {
              f.alertIcon.destroy();
              f.alertIcon = null;
            }
          }
          const panicDetectDist = 125 + playerTier * 14;
          if (interactive && canBeEaten && (dist < panicDetectDist || f.panicTimer > 0) && dist > 1) {
            if (dist < panicDetectDist) {
              if (f.panicTimer <= 0.05 && Math.random() < 0.3) {
                this.spawnBubbleBurst(obj.x, obj.y, 2, 13171711);
              }
              f.panicTimer = 0.36;
            }
            const panicBurstMult = Math.max(0.86, 1.04 - cfg.tier * 0.06);
            const fleeSpeed = Math.min(cfg.speedMax * panicBurstMult, 190);
            const zigZag = Math.sin(t * 10 + f.bobPhase) * 24;
            f.vx = import_phaser9.default.Math.Linear(f.vx, -dx / dist * fleeSpeed, Math.min(1, 3.4 * dt));
            f.vy = import_phaser9.default.Math.Linear(
              f.vy,
              -dy / dist * fleeSpeed * 0.72 + zigZag,
              Math.min(1, 3 * dt)
            );
          } else {
            const cruiseSpeed = (cfg.speedMin + cfg.speedMax) * 0.5 * tierCruiseMult * (1 + growthFrac * 0.14) * (cfg.predator ? Math.min(1.28, diff.predatorSpeedMult) : 1);
            const targetVx = f.dir * cruiseSpeed;
            const targetVy = Math.cos(t * 1.7 + f.bobPhase) * f.bobAmp;
            f.vx = import_phaser9.default.Math.Linear(f.vx, targetVx, Math.min(1, 2.4 * dt));
            f.vy = import_phaser9.default.Math.Linear(f.vy, targetVy, Math.min(1, 2.4 * dt));
          }
        }
        for (let w = 0; w < this.whirlpools.length; w++) {
          const wp = this.whirlpools[w];
          const wx = wp.x - obj.x;
          const wy = wp.y - obj.y;
          const wDistSq = wx * wx + wy * wy;
          if (wDistSq < wp.radius * wp.radius && wDistSq > 144) {
            const wDist = Math.sqrt(wDistSq);
            const pull = (1 - wDist / wp.radius) * 240;
            f.vx += wx / wDist * pull * dt * 2;
            f.vy += wy / wDist * pull * dt * 2;
          }
        }
        obj.x += f.vx * dt;
        obj.y = import_phaser9.default.Math.Clamp(obj.y + f.vy * dt, WATER_SURFACE_Y + 20, WORLD_HEIGHT - SEABED_MARGIN - 20);
        if (Math.abs(f.vx) > 12) {
          const nextDir = f.vx > 0 ? 1 : -1;
          if (nextDir !== f.dir) {
            f.dir = nextDir;
            f.kinematics.flipSquash = 1;
          }
        }
        const speed = Math.hypot(f.vx, f.vy);
        const kin = stepSwimKinematics(f.kinematics, f.vx, f.vy, f.dir > 0, dt, {
          baseFreq: cfg.predator ? 5.6 : 7,
          maxSpeed: cfg.speedMax,
          dashing: f.chasing || f.panicTimer > 0,
          chomping: f.chasing && dist < 120
        });
        const desiredHeightPx = getRelativeFishTargetHeight(cfg.tier, playerTier, cfg.targetHeightPx);
        if (Math.abs(f.currentHeightPx - desiredHeightPx) > 0.25) {
          f.currentHeightPx = import_phaser9.default.Math.Linear(
            f.currentHeightPx,
            desiredHeightPx,
            1 - Math.exp(-7.5 * dt)
          );
          f.baseScale = f.currentHeightPx / Math.max(64, cfg.opaqueHeightPx);
        }
        const cullPad = Math.max(200, cfg.targetHeightPx * 1.5);
        const onScreen = obj.x >= view.left - cullPad && obj.x <= view.right + cullPad && obj.y >= view.top - cullPad && obj.y <= view.bottom + cullPad;
        if (obj.visible !== onScreen) obj.setVisible(onScreen);
        if (onScreen) {
          if (f.rig) {
            f.rig.applyAnimation(
              f.dir,
              kin.angleDeg,
              kin.scaleMultX,
              kin.scaleMultY,
              kin.tailAngleDeg,
              kin.tailSquashX,
              kin.dorsalAngleDeg,
              kin.pectoralAngleDeg,
              kin.jawOpen,
              cfg.predator,
              this.nightFactor,
              dt
            );
          } else if (f.spriteRig) {
            f.spriteRig.applyAnimation(f.dir, f.baseScale, kin.angleDeg, kin.swimPhase, onScreen);
          } else if (f.sprite) {
            f.sprite.setFlipX(f.dir < 0);
            f.sprite.setAngle(kin.angleDeg);
            f.sprite.setScale(f.baseScale * kin.scaleMultX, f.baseScale * kin.scaleMultY);
            if (cfg.animKey && f.sprite.anims.isPlaying) {
              f.sprite.anims.timeScale = import_phaser9.default.Math.Clamp(0.8 + speed / 210, 0.8, 1.75);
            }
          }
        }
        if (f.alertIcon) {
          f.alertIcon.setPosition(obj.x, obj.y - f.currentHeightPx * 0.68);
        }
        if (obj.x < -220 || obj.x > WORLD_WIDTH + 220) {
          f.alertIcon?.destroy();
          if (f.rig) f.rig.destroy();
          else if (f.spriteRig) f.spriteRig.destroy();
          else f.sprite?.destroy();
          this.fishes.splice(i, 1);
          continue;
        }
        if (interactive) {
          if (dist < 260) {
            if (f.catalogEntry) this.markVariantDiscovered(f.catalogEntry, false);
            else this.markFishDiscovered(cfg.kind, false);
          }
          if (this.touchesFish(f, canBeEaten)) {
            if (f.catalogEntry) this.markVariantDiscovered(f.catalogEntry, true);
            else this.markFishDiscovered(cfg.kind, true);
            if (cfg.statusEffect === "shock" && !canBeEaten) {
              this.triggerShock(obj.x, obj.y);
            } else if (canBeEaten) {
              this.chompFish(f, i);
            } else if (cfg.statusEffect === "ink") {
              this.triggerInkBlind();
              f.fleeing = true;
            } else {
              this.damagePlayer(obj.x, obj.y);
            }
          }
        }
      }
    }
    removeEatenFish(f, index) {
      f.alertIcon?.destroy();
      if (f.rig) f.rig.destroy();
      else if (f.spriteRig) f.spriteRig.destroy();
      else f.sprite?.destroy();
      this.fishes.splice(index, 1);
      if (f.catalogEntry) this.markVariantDiscovered(f.catalogEntry, true);
      else this.markFishDiscovered(f.config.kind, true);
    }
    chompFish(f, index) {
      const x = f.targetObj.x;
      const y = f.targetObj.y;
      const cfg = f.config;
      this.removeEatenFish(f, index);
      if (cfg.statusEffect === "poison") {
        this.triggerPoison();
      } else if (cfg.statusEffect === "ink") {
        this.triggerInkBlind();
      } else if (cfg.statusEffect === "shock") {
        this.triggerShock(x, y);
      }
      const prevTier = getComboTier(this.combo);
      this.combo = Math.min(this.combo + 1, 15);
      this.comboTimer = COMBO_WINDOW * this.evoBonuses.comboWindowMult;
      this.frenzyMeter = Math.min(100, this.frenzyMeter + (cfg.predator ? 32 : 22));
      this.bestCombo = Math.max(this.bestCombo, this.combo);
      this.fishEaten += 1;
      const comboTier = getComboTier(this.combo);
      const gained = Math.round(cfg.score * comboTier.multiplier * this.difficultyProfile.scoreMult);
      this.score += gained;
      this.growth += Math.round(
        cfg.growth * this.evoBonuses.growthGainMult * this.difficultyProfile.growthMult
      );
      this.audio.playChomp(this.combo);
      this.chompPopTimer = 0.18;
      this.chompingTimer = 0.28;
      this.player.play(this.activeSkinAssets.chompAnimKey, true);
      if (this.combo >= 3 && Math.random() < 0.45) {
        this.spawnSpeechBubble(
          this.player,
          import_phaser9.default.Utils.Array.GetRandom(["Yum!", "CHOMP!", "Tasty!", "Combo!"]),
          true,
          1
        );
      }
      if (comboTier.multiplier > prevTier.multiplier && comboTier.multiplier >= 4) {
        this.hud.showBanner(comboTier.label, comboTier.color);
        this.spawnBubbleBurst(this.player.x, this.player.y, 12, comboTier.hex);
      }
      if (cfg.predator || this.fishEaten % 7 === 0) {
        const basePearlVal = cfg.predator ? 2 : 1;
        const pearlVal = Math.max(1, Math.round(basePearlVal * this.difficultyProfile.pearlBonusMult));
        this.spawnPearlPickup(x, y, pearlVal, false, import_phaser9.default.Math.Between(-40, 40), -50);
      }
      this.spawnBiteVfx(x, y, gained, comboTier.multiplier, comboTier.color);
      this.checkGrowthProgress();
      if (this.gameMode === "endless" && !this.boss) {
        this.endlessWaveKills += 1;
        if (this.endlessWaveKills >= this.endlessWaveTarget) {
          this.advanceEndlessWave();
        }
      }
    }
    clearCompanion() {
      this.companion?.destroy();
      this.companion = null;
    }
    updateCompanion(dt) {
      const ally = this.companion;
      if (!ally) return;
      if (ally.hearts === 0) {
        if (ally.role === "escort") this.finishGame(false);
        else {
          this.hud.showBanner(ally.name + " retreated!", "#ffad88");
          this.clearCompanion();
        }
        return;
      }
      const canHunt = !this.mermaidActive && !this.skyDropping && !this.airborne;
      const mega = this.megaJawTimer > 0;
      let preyIndex = -1;
      const leash = ally.role === "escort" ? 145 : 230;
      let nearest = 150;
      if (canHunt && ally.biteCooldown <= dt) {
        for (let i = 0; i < this.fishes.length; i++) {
          const f = this.fishes[i];
          if (!mega && (f.config.tier > ally.feedingTier || f.config.statusEffect && f.config.statusEffect !== "none")) continue;
          const { x, y } = f.targetObj;
          const fromAlly = Math.hypot(x - ally.sprite.x, y - ally.sprite.y);
          if (fromAlly >= nearest) continue;
          const fromPip = Math.hypot(x - this.player.x, y - this.player.y);
          if (fromPip > leash) continue;
          const body = f.sprite ?? f.spriteRig?.mesh;
          if (!body || !mega && !smallerPrey(ally.sprite, body)) continue;
          preyIndex = i;
          nearest = fromAlly;
        }
      }
      const prey = this.fishes[preyIndex];
      ally.follow(dt, this.player.x, this.player.y, this.facingRight, this.frenzyTimer > 0, mega, prey?.targetObj);
      if (!canHunt) return;
      const fish = prey?.sprite ?? prey?.spriteRig?.mesh;
      if (fish && (mega || smallerPrey(ally.sprite, fish)) && fishTouch(ally.sprite, fish)) {
        const { x, y } = prey.targetObj;
        this.removeEatenFish(prey, preyIndex);
        const points = Math.round(prey.config.score * this.difficultyProfile.scoreMult);
        this.score += points;
        this.audio.playChomp(1);
        this.spawnBiteVfx(x, y, points, 1, "#bcfff0");
        if (ally.eat()) {
          this.audio.playGrow();
          this.spawnSpeechBubble(ally.sprite, "I grew!", false, 1.3);
        }
      }
      const close = import_phaser9.default.Math.Distance.Between(this.player.x, this.player.y, ally.sprite.x, ally.sprite.y) < 100;
      if (ally.role === "help") {
        ally.showHelp(close || ally.who === "nova" || ally.who === "dot");
      }
      if (ally.role === "help" && ally.who === "marlo" && close) {
        this.dashCooldown = Math.max(0, this.dashCooldown - dt * 0.7);
      }
      const sweeping = ally.role === "help" && ally.who === "nova" && ally.cooldown === 0;
      const range = sweeping ? 150 : ally.role === "escort" ? 58 : 12;
      const threatTier = sweeping ? this.tier : ally.feedingTier;
      const threat = this.fishes.find((f) => !f.fleeing && f.config.tier > threatTier && Math.hypot(f.targetObj.x - ally.sprite.x, f.targetObj.y - ally.sprite.y) < range + f.currentHeightPx * 0.32);
      if (ally.role === "escort") {
        ally.guard(dt, Boolean(threat), close || this.megaJawTimer > 0);
        if (ally.hearts === 0) this.finishGame(false);
      } else if (threat && !sweeping) {
        ally.takeHit();
      } else if (threat) {
        threat.fleeing = true;
        ally.cooldown = 7;
        this.spawnBubbleBurst(threat.targetObj.x, threat.targetObj.y, 8, 11597055);
        this.spawnSpeechBubble(ally.sprite, "This way is clear!", false, 1.3);
      }
    }
    touchesFish(f, edible) {
      const fish = f.sprite ?? f.spriteRig?.mesh;
      return Boolean(fish && fishTouch(this.player, fish, edible ? this.evoBonuses.chompRadiusMult : 1));
    }
    updateMission(dt, t) {
      const m = this.mission;
      if (!m?.target || this.mermaidActive) return;
      const p = this.player;
      const g = this.marker.clear();
      this.captive.setVisible(false);
      if (this.skyDropping) return;
      const target = m.target;
      if (m.kind === "current" && !this.airborne) {
        const drift = Math.sin(2.6 * t + m.completed) * (80 + this.currentLevel.mapId * 6);
        p.x = import_phaser9.default.Math.Clamp(p.x + drift * dt, 60, WORLD_WIDTH - 60);
        for (let i = 0; i < 5; i++) {
          const x2 = target.x + ((t * 120 + i * 73) % 260 - 130) * Math.sign(drift);
          const y2 = target.y + (i - 2) * 29;
          g.lineStyle(3, 12319487, 0.7).lineBetween(x2, y2, x2 + drift * 0.28, y2);
        }
      }
      if (m.hold && Math.hypot(target.x - p.x, target.y - p.y) <= 86) {
        this.invulnTimer = Math.max(this.invulnTimer, 0.65);
      }
      const retries = m.retries;
      if (m.step(p.x, p.y, dt)) {
        this.spawnBubbleBurst(target.x, target.y, 15, 7405532);
        this.audio.playGrow();
        if (m.kind === "shelter") {
          this.lives = Math.min(this.lives + 1, MAX_LIVES + this.evoBonuses.bonusMaxLives);
        }
        if (m.requiresGrowth) {
          this.growth += Math.ceil(this.currentLevel.goalGrowth * 0.45 / m.points.length);
        }
        if (!m.target) {
          const stars = this.currentLevel.starThresholds;
          const bonus = m.requiresGrowth ? 250 * m.points.length : stars[Math.max(0, Math.min(2, this.lives - 1 - m.retries))];
          this.score += bonus;
          this.hud.showBanner("Route clear! +" + bonus, "#7CFFF1");
        }
        this.checkGrowthProgress();
        return;
      }
      if (m.retries !== retries) {
        this.hud.showBanner("Try again with extra time", "#FFE047");
        return;
      }
      const { x, y } = target;
      const color = m.kind === "escape" ? 16765520 : 7667683;
      g.fillStyle(211287, 0.42).fillCircle(x, y, 74);
      g.lineStyle(5, color, 0.9).strokeCircle(x, y, 73 + Math.sin(t * 4) * 3);
      if (m.hold && m.dwell) {
        g.lineStyle(9, 16777215, 1).beginPath();
        g.arc(x, y, 63, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * m.dwell / m.hold).strokePath();
      }
      if (m.kind === "rescue" || m.kind === "recover") this.captive.setPosition(x, y).setVisible(true);
      if (Math.hypot(x - p.x, y - p.y) > 130) {
        const angle = Math.atan2(y - p.y, x - p.x);
        const u = Math.cos(angle), v = Math.sin(angle);
        const ax = p.x + u * 105, ay = p.y + v * 105;
        g.fillStyle(color, 1).fillTriangle(
          ax + 18 * u,
          ay + 18 * v,
          ax - 12 * u + 13 * v,
          ay - 12 * v - 13 * u,
          ax - 12 * u - 13 * v,
          ay - 12 * v + 13 * u
        );
      }
    }
    checkGrowthProgress() {
      const nextTier = SIZE_TIERS[this.tier + 1];
      const scaledThreshold = nextTier ? this.gameMode === "endless" ? nextTier.threshold : getScaledTierThreshold(this.tier + 1, this.currentLevel.id) : Infinity;
      if (nextTier && this.growth >= scaledThreshold) {
        this.tier += 1;
        this.updatePlayerScale();
        this.audio.playGrow();
        this.cameras.main.shake(150, 5e-3);
        this.spawnBubbleBurst(this.player.x, this.player.y, 16, 16769095);
        this.hud.showBanner(`${nextTier.name} SIZE!`, nextTier.color);
        this.spawnSpeechBubble(this.player, "Level up!", true, 1.35);
        this.saveRecords();
      }
      if (this.gameMode !== "endless" && !this.currentLevel.isBonus && !this.mission?.target && (this.mission?.requiresGrowth === false || this.growth >= this.currentLevel.goalGrowth) && !this.mermaidActive) {
        if (this.currentLevel.boss && !this.bossDefeated) {
          if (!this.boss) {
            this.startBossFight(this.currentLevel.boss);
          }
        } else {
          this.startMermaidSequence();
        }
      }
    }
    damagePlayer(fromX, fromY, ignoreFrenzyDash = false) {
      if (this.invulnTimer > 0 || this.mermaidActive || !ignoreFrenzyDash && this.frenzyTimer > 0 && this.dashTimer > 0) {
        return;
      }
      const ally = this.companion;
      if (!this.hasShield && ally?.who === "pinch" && ally.hearts > 0 && ally.role === "help" && ally.cooldown === 0 && Math.hypot(ally.sprite.x - this.player.x, ally.sprite.y - this.player.y) < 110) {
        ally.cooldown = 12;
        this.invulnTimer = 1.25;
        this.spawnBubbleBurst(this.player.x, this.player.y, 10, 16766107);
        this.spawnSpeechBubble(ally.sprite, "My shell can take it!", false, 1.6);
        return;
      }
      const ang = Math.atan2(this.player.y - fromY, this.player.x - fromX);
      this.playerVx = Math.cos(ang) * 480;
      this.playerVy = Math.sin(ang) * 480;
      if (this.hasShield) {
        this.hasShield = false;
        this.invulnTimer = 1.25;
        this.audio.playPowerup();
        this.spawnBubbleBurst(this.player.x, this.player.y, 14, 7140840);
        this.hud.showBanner("PEARL SHIELD BLOCKED!", "#6CF5E8");
        this.spawnSpeechBubble(this.player, "Close one!", true, 1.2);
        return;
      }
      this.lives = Math.max(0, this.lives - 1);
      this.combo = 0;
      this.comboTimer = 0;
      this.frenzyMeter = 0;
      this.invulnTimer = 2.6;
      this.hurtBlinkTimer = 2.6;
      this.audio.playHurt();
      this.cameras.main.shake(220, 0.01);
      this.spawnBubbleBurst(this.player.x, this.player.y, 12, 16743305);
      this.player.setTint(16732774).setTintMode(import_phaser9.default.TintModes.FILL);
      this.time.delayedCall(140, () => {
        if (this.player?.active) {
          this.applyPlayerCustomization();
        }
      });
      if (this.lives <= 0) {
        this.spawnSpeechBubble(this.player, "Ouch!", true, 1.1);
        this.finishGame(false);
      } else {
        this.startSkyDropRespawn(this.player.x);
      }
    }
    finishGame(victory) {
      if (this.screen !== "playing") return;
      this.marker.clear();
      this.captive.setVisible(false);
      const finale = victory && this.gameMode === "campaign" && this.currentLevel.id === MAIN_LEVEL_COUNT;
      const firstCrown = finale && !this.saveData.levelStars[MAIN_LEVEL_COUNT];
      if (firstCrown) {
        this.saveData.pearls += 250;
        this.levelPearlsEarned += 250;
        this.saveData.growthPearls = (this.saveData.growthPearls ?? 0) + 10;
        this.levelGrowthPearlsEarned += 10;
      }
      this.screen = "gameover";
      this.touchControls.setPlaying(false);
      this.inkOverlayGfx.setVisible(false);
      this.applyGameplayCameraZoom();
      this.victory = victory;
      let isNewBest = this.score > this.highScore;
      if (isNewBest) {
        this.highScore = this.score;
      }
      let starsEarned = 0;
      const isDotLevel = isPathDotLevelId(this.currentLevel.id);
      const isBranchBonus = isBranchBonusLevelId(this.currentLevel.id);
      if (this.gameMode === "endless") {
        const prevEndlessScore = this.saveData.endlessHighScore ?? 0;
        const prevEndlessWave = this.saveData.endlessBestWave ?? 0;
        isNewBest = this.score > prevEndlessScore || this.endlessWave > prevEndlessWave;
        this.saveData.endlessHighScore = Math.max(prevEndlessScore, this.score);
        this.saveData.endlessBestWave = Math.max(prevEndlessWave, this.endlessWave);
      } else if (this.gameMode === "daily" && this.activeDaily) {
        const prevDailyBest = this.saveData.dailyBestScore ?? 0;
        if (this.score > prevDailyBest) {
          this.saveData.dailyBestScore = this.score;
          isNewBest = true;
        }
        if (victory) {
          const firstClearToday = this.saveData.dailyCompletedDate !== this.activeDaily.dateKey;
          const pearlBonus = firstClearToday ? this.activeDaily.pearlReward : 5;
          this.saveData.pearls += pearlBonus;
          this.levelPearlsEarned += pearlBonus;
          if (firstClearToday) {
            this.saveData.dailyCompletedDate = this.activeDaily.dateKey;
            this.saveData.growthPearls = (this.saveData.growthPearls ?? 0) + this.activeDaily.growthPearlReward;
            this.levelGrowthPearlsEarned += this.activeDaily.growthPearlReward;
          }
          const [s1, s2, s3] = this.currentLevel.starThresholds;
          starsEarned = this.score >= s3 ? 3 : this.score >= s2 ? 2 : this.score >= s1 ? 1 : 1;
          this.audio.playGrow();
          this.spawnBubbleBurst(this.player.x, this.player.y, 26, 16769095);
        }
      } else if (victory) {
        const clearPearlBonus = isBranchBonus ? 8 : isDotLevel ? getPathDotIndex(this.currentLevel.id) >= PATH_DOTS_PER_SEGMENT ? 6 : 4 : 5;
        this.saveData.pearls += clearPearlBonus;
        this.levelPearlsEarned += clearPearlBonus;
        const [s1, s2, s3] = this.currentLevel.starThresholds;
        starsEarned = this.score >= s3 ? 3 : this.score >= s2 ? 2 : this.score >= s1 ? 1 : 1;
        const prevStars = this.saveData.levelStars[this.currentLevel.id] ?? 0;
        this.saveData.levelStars[this.currentLevel.id] = Math.max(prevStars, starsEarned);
        const prevBest = this.saveData.levelBestScores[this.currentLevel.id] ?? 0;
        this.saveData.levelBestScores[this.currentLevel.id] = Math.max(prevBest, this.score);
        if (!this.currentLevel.isBonus && !isDotLevel && !isBranchBonus && this.currentLevel.id >= this.saveData.unlockedLevel && this.currentLevel.id < MAIN_LEVEL_COUNT) {
          this.saveData.unlockedLevel = this.currentLevel.id + 1;
        }
        this.audio.playGrow();
        this.spawnBubbleBurst(this.player.x, this.player.y, 26, 16769095);
      }
      this.saveRecords();
      this.shop.updateSave(this.saveData);
      this.fishDex.updateSave(this.saveData);
      this.evolution.updateSave(this.saveData);
      this.dailyOverlay.updateSave(this.saveData);
      const hasNextForDot = isDotLevel && (getPathDotIndex(this.currentLevel.id) < PATH_DOTS_PER_SEGMENT || getPathDotParentLevelId(this.currentLevel.id) + 1 <= this.saveData.unlockedLevel);
      this.hud.setScreen("gameover", this.saveData);
      this.hud.showEndSummary({
        victory,
        gameMode: this.gameMode,
        levelId: this.currentLevel.id,
        levelName: this.currentLevel.name,
        escortLost: this.companion?.role === "escort" && this.companion.hearts === 0 ? this.companion.name : void 0,
        hasNextLevel: this.gameMode === "campaign" && (hasNextForDot || !this.currentLevel.isBonus && !isDotLevel && !isBranchBonus && this.currentLevel.id < MAIN_LEVEL_COUNT),
        starsEarned,
        score: this.score,
        highScore: this.gameMode === "endless" ? Math.max(this.saveData.endlessHighScore ?? 0, this.score) : this.highScore,
        isNewBest,
        fishEaten: this.fishEaten,
        bestCombo: this.bestCombo,
        pearlsEarned: this.levelPearlsEarned,
        totalPearls: this.saveData.pearls,
        growthPearlsEarned: this.levelGrowthPearlsEarned,
        endlessWave: this.endlessWave,
        endlessBestWave: this.saveData.endlessBestWave ?? this.endlessWave,
        dailyModifierName: this.activeDaily?.modifierName
      });
      if (finale) this.cutscene.openFinale(this.currentLevel, this.saveData.fishName, firstCrown);
      this.syncWindowState();
    }
    spawnBiteVfx(x, y, points, mult, color) {
      const baseCount = mult >= 4 ? 9 : 6;
      const sparkCount = isFastPerformanceMode() ? 3 : isMobileDevice() ? Math.min(4, baseCount) : baseCount;
      for (let i = 0; i < sparkCount; i++) {
        const a = i / sparkCount * Math.PI * 2 + Math.random() * 0.4;
        const spark = this.add.image(x, y, "fx_spark").setScale(0.42).setDepth(140);
        this.tweens.add({
          targets: spark,
          x: x + Math.cos(a) * import_phaser9.default.Math.Between(36, 78),
          y: y + Math.sin(a) * import_phaser9.default.Math.Between(36, 78),
          scale: 0.06,
          alpha: 0,
          angle: import_phaser9.default.Math.Between(-120, 120),
          duration: 320,
          ease: "Cubic.easeOut",
          onComplete: () => spark.destroy()
        });
      }
      const label = mult >= 2 ? `+${points} x${mult}!` : `+${points}`;
      const sizePx = mult >= 4 ? 34 : mult >= 2 ? 28 : 24;
      this.spawnScorePopup(x, y, label, color, sizePx);
    }
    spawnScorePopup(x, y, label, color, sizePx) {
      const mobile = isMobileDevice();
      if (this.activeScorePopups >= (isFastPerformanceMode() ? 5 : mobile ? 7 : 12)) {
        return;
      }
      this.activeScorePopups += 1;
      const res = mobile ? Math.min(1.25, getGameDpr()) : getGameDpr();
      const popup = this.add.text(x, y - 14, label, {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: `${sizePx}px`,
        color,
        stroke: "#0B2340",
        strokeThickness: 6
      }).setOrigin(0.5).setScale(0.6).setResolution(res).setDepth(160);
      this.tweens.add({
        targets: popup,
        y: y - 78,
        scale: 1.18,
        alpha: 0,
        duration: 720,
        ease: "Cubic.easeOut",
        onComplete: () => {
          this.activeScorePopups = Math.max(0, this.activeScorePopups - 1);
          popup.destroy();
        }
      });
    }
    spawnBubbleBurst(x, y, count, tintHex) {
      const scaledCount = isFastPerformanceMode() ? Math.min(count, 4) : isMobileDevice() ? Math.min(count, Math.max(3, Math.ceil(count * 0.55))) : count;
      for (let i = 0; i < scaledCount; i++) {
        const a = Math.random() * Math.PI * 2;
        const dist = import_phaser9.default.Math.Between(28, 92);
        const b = this.add.image(x, y, "fx_bubble").setScale(import_phaser9.default.Math.FloatBetween(0.28, 0.58)).setTint(tintHex).setDepth(138);
        this.tweens.add({
          targets: b,
          x: x + Math.cos(a) * dist,
          y: y + Math.sin(a) * dist - 28,
          alpha: 0,
          scale: 0.1,
          duration: import_phaser9.default.Math.Between(360, 620),
          ease: "Quad.easeOut",
          onComplete: () => b.destroy()
        });
      }
    }
    saveRecords() {
      this.saveData = {
        ...this.saveData,
        schemaVersion: 8,
        highScore: Math.max(this.highScore, this.score),
        bestCombo: this.bestCombo,
        muted: this.audio.isMuted(),
        settings: { ...this.saveData.settings ?? DEFAULT_SETTINGS }
      };
      persistSaveData(this.saveData);
    }
    buildStateSnapshot() {
      const tierCfg = SIZE_TIERS[this.tier] ?? SIZE_TIERS[0];
      const nextCfg = SIZE_TIERS[this.tier + 1];
      const comboTier = getComboTier(this.combo);
      const activePowerup = this.megaJawTimer > 0 ? "megajaw" : this.frenzyTimer > 0 ? "frenzy" : null;
      const discoveredTotal = this.saveData.discoveredFish.length + (this.saveData.discoveredVariants?.length ?? 0);
      let clamsOpen = 0;
      for (let i = 0; i < this.clams.length; i++) {
        if (this.clams[i].state === "open" && this.clams[i].hasPearl) clamsOpen++;
      }
      let chestsOpen = 0;
      for (let i = 0; i < this.pearlChests.length; i++) {
        const st = this.pearlChests[i].state;
        if ((st === "open" || st === "telegraph") && this.pearlChests[i].hasPearl) chestsOpen++;
      }
      return {
        screen: this.screen,
        gameMode: this.gameMode,
        victory: this.victory,
        fishName: sanitizeFishName(this.saveData.fishName),
        levelId: this.currentLevel.id,
        mapId: this.currentLevel.mapId,
        levelName: this.currentLevel.name,
        unlockedLevel: this.saveData.unlockedLevel,
        score: this.score,
        highScore: this.highScore,
        pearls: this.saveData.pearls,
        growthPearls: this.saveData.growthPearls ?? 0,
        levelPearlsEarned: this.levelPearlsEarned,
        levelGrowthPearlsEarned: this.levelGrowthPearlsEarned,
        lives: this.lives,
        tier: this.tier,
        tierName: tierCfg.name,
        growth: this.growth,
        nextGrowth: nextCfg ? getScaledTierThreshold(this.tier + 1, this.currentLevel.id) : this.currentLevel.goalGrowth,
        goalGrowth: this.currentLevel.goalGrowth,
        combo: this.combo,
        comboMultiplier: comboTier.multiplier,
        comboTierLabel: comboTier.label,
        frenzyMeter: Math.round(this.frenzyMeter),
        fishEaten: this.fishEaten,
        activePowerup,
        hasShield: this.hasShield,
        airborne: this.airborne,
        breachUnlocked: this.isBreachUnlocked(),
        bonusTimer: Math.round(this.bonusTimer * 10) / 10,
        shockTimer: Math.round(this.shockTimer * 10) / 10,
        poisonTimer: Math.round(this.poisonTimer * 10) / 10,
        inkTimer: Math.round(this.inkTimer * 10) / 10,
        dayPhase: this.dayPhase,
        timeOfDay: Math.round(this.timeOfDay * 100) / 100,
        clamsOpen,
        chestsOpen,
        chestsCount: this.pearlChests.length,
        mermaidActive: this.mermaidActive,
        bossActive: Boolean(this.boss),
        bossName: this.boss?.config.name ?? "",
        bossHp: this.boss?.hp ?? 0,
        bossMaxHp: this.boss?.maxHp ?? 0,
        shopOpen: this.shop?.isOpen() ?? false,
        fishDexOpen: this.fishDex?.isOpen() ?? false,
        evolutionOpen: this.evolution?.isOpen() ?? false,
        guideOpen: this.guide?.isOpen() ?? false,
        dailyOpen: this.dailyOverlay?.isOpen() ?? false,
        cutsceneOpen: this.cutscene?.isOpen() ?? false,
        dailyDate: this.activeDaily?.dateKey ?? getDailyChallenge().dateKey,
        dailyModifier: this.activeDaily?.modifierName ?? "",
        endlessWave: this.endlessWave,
        endlessWaveKills: this.endlessWaveKills,
        endlessWaveTarget: this.endlessWaveTarget,
        endlessBestWave: this.saveData.endlessBestWave ?? 0,
        endlessHighScore: this.saveData.endlessHighScore ?? 0,
        unlockedEvolutions: [...this.saveData.unlockedEvolutions ?? [EVOLUTION_ROOT_ID]],
        activeEvolutionForm: this.saveData.activeEvolutionForm ?? EVOLUTION_ROOT_ID,
        discoveredCount: discoveredTotal,
        totalFishCount: TOTAL_FISH_SPECIES,
        equippedSkin: this.saveData.equippedSkin,
        equippedHat: this.saveData.equippedHat,
        equippedTrail: this.saveData.equippedTrail,
        tutorialStep: this.tutorialStep,
        player: {
          x: Math.round(this.player?.x ?? 0),
          y: Math.round(this.player?.y ?? 0),
          vx: Math.round(this.playerVx),
          vy: Math.round(this.playerVy),
          dashing: this.dashTimer > 0,
          invuln: this.invulnTimer > 0
        }
      };
    }
    syncWindowState() {
      if (window.game) {
        window.game.state = this.buildStateSnapshot();
      }
    }
    registerWindowGame() {
      window.game = {
        state: this.buildStateSnapshot(),
        sim: (seconds) => {
          const steps = Math.max(1, Math.round(seconds * 60));
          const dt = seconds / steps;
          for (let i = 0; i < steps; i++) {
            this.stepSimulation(dt, i === steps - 1);
          }
          this.syncWindowState();
        },
        pause: () => {
          this.isPaused = true;
        },
        resume: () => {
          this.isPaused = false;
        },
        startGame: (levelId, skipCutscene = false) => {
          this.startGame(levelId, false, skipCutscene);
        },
        startDaily: () => {
          this.startDailyChallenge();
        },
        startEndless: () => {
          this.startEndlessSurvival();
        },
        skipCutscene: () => {
          this.cutscene?.finish();
        },
        selectMapChapter: (mapId) => {
          this.hud?.selectMapChapter(mapId);
        },
        openMap: () => {
          this.openMap();
        },
        openShop: () => {
          this.openShop();
        },
        closeShop: () => {
          this.closeShop();
        },
        openFishDex: () => {
          this.openFishDex();
        },
        closeFishDex: () => {
          this.closeFishDex();
        },
        openEvolution: () => {
          this.openEvolution();
        },
        closeEvolution: () => {
          this.closeEvolution();
        },
        openGuide: () => {
          this.openGuide();
        },
        closeGuide: () => {
          this.closeGuide();
        },
        openDaily: () => {
          this.openDaily();
        },
        closeDaily: () => {
          this.closeDaily();
        },
        setFishName: (name) => {
          this.setFishName(name);
        },
        openSettings: () => {
          this.openSettings();
        },
        closeSettings: () => {
          this.closeSettings();
        },
        unlockEvolutionTest: (nodeId) => {
          const node = getEvolutionNode(nodeId);
          if (!node) return false;
          return this.handleUnlockEvolution(node);
        },
        addGrowthPearlsTest: (amount) => {
          this.saveData.growthPearls = Math.max(0, (this.saveData.growthPearls ?? 0) + amount);
          this.saveRecords();
          this.evolution?.updateSave(this.saveData);
          this.hud?.applySkinPreview(this.saveData);
          this.syncWindowState();
        },
        setTouchControlsVisible: (visible) => {
          this.touchControls?.setForceVisible(visible);
        },
        triggerMermaidTest: () => {
          if (this.screen === "playing") {
            this.startMermaidSequence();
            this.syncWindowState();
          }
        },
        triggerBossTest: () => {
          if (this.screen === "playing" && this.currentLevel.boss && !this.boss) {
            this.startBossFight(this.currentLevel.boss);
            this.syncWindowState();
          }
        },
        triggerStatusTest: (effect) => {
          if (this.screen !== "playing") return;
          this.invulnTimer = 0;
          if (effect === "shock") this.triggerShock(this.player.x + 50, this.player.y);
          else if (effect === "ink") this.triggerInkBlind();
          else if (effect === "poison") this.triggerPoison();
          this.syncWindowState();
        },
        setDayPhaseTest: (phase) => {
          this.timeOfDay = phase === "day" ? 0.15 : phase === "sunset" ? 0.54 : 0.83;
          this.updateEnvironment(0.016, this.time.now * 1e-3, true);
          this.syncWindowState();
        },
        triggerBreachTest: () => {
          if (this.screen !== "playing" || !this.currentLevel.allowBreach) return;
          this.airborne = true;
          this.airSpin = 0;
          this.player.y = WATER_SURFACE_Y - 10;
          this.playerVx = 160;
          this.playerVy = -740;
          this.syncWindowState();
        },
        triggerSkyDropTest: () => {
          if (this.screen !== "playing") return;
          this.startSkyDropRespawn(this.player.x);
          this.syncWindowState();
        },
        getChestsTest: () => this.pearlChests.map((c) => ({
          x: Math.round(c.x),
          y: Math.round(c.y),
          state: c.state,
          hasPearl: c.hasPearl,
          timer: Math.round(c.timer * 100) / 100
        })),
        testChestInteraction: (index = 0, state, movePlayer = true) => {
          const ch = this.pearlChests[index];
          if (!ch || this.screen !== "playing") return null;
          if (state) {
            ch.state = state;
            ch.hasPearl = state === "open" || state === "telegraph";
            ch.timer = state === "open" ? 4.5 : state === "telegraph" ? 0.9 : state === "snapping" ? 0.5 : 5;
            ch.snapGraceTimer = 0;
            this.drawPearlChest(ch, this.time.now * 1e-3);
          }
          if (movePlayer) {
            this.invulnTimer = 0;
            this.player.setPosition(ch.x, ch.y - 54);
            this.playerVx = 0;
            this.playerVy = 0;
            this.cameras.main.centerOn(ch.x, ch.y - 120);
          }
          this.syncWindowState();
          return { x: Math.round(ch.x), y: Math.round(ch.y), state: ch.state };
        }
      };
    }
  };

  // src/main.ts
  if (typeof CanvasRenderingContext2D !== "undefined" && !CanvasRenderingContext2D.prototype.roundRect) {
    CanvasRenderingContext2D.prototype.roundRect = function(x, y, w, h, radii) {
      let r = 0;
      if (typeof radii === "number") {
        r = radii;
      } else if (Array.isArray(radii) && radii.length > 0) {
        const first = radii[0];
        r = typeof first === "number" ? first : first?.x ?? 0;
      } else if (radii && typeof radii === "object" && "x" in radii) {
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
  var activeQualityMode = "auto";
  var adaptiveLowPerf = false;
  function isMobileDevice() {
    if (typeof window === "undefined") return false;
    return window.matchMedia?.("(pointer: coarse)")?.matches || typeof navigator !== "undefined" && navigator.maxTouchPoints > 0 || window.innerWidth <= 900 || window.innerHeight > window.innerWidth;
  }
  function isLowEndDevice() {
    if (typeof navigator === "undefined") return false;
    const cores = navigator.hardwareConcurrency ?? 4;
    const mem = navigator.deviceMemory ?? 4;
    const mobile = isMobileDevice();
    return mobile && (cores <= 4 || mem <= 3) || cores <= 2 || mem <= 2;
  }
  function setGraphicsQualityMode(mode) {
    if (activeQualityMode === mode) return;
    activeQualityMode = mode;
    if (mode !== "auto") {
      adaptiveLowPerf = mode === "fast";
    }
    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent("chomp:quality-changed"));
    }
  }
  function setAdaptiveLowPerf(low) {
    if (adaptiveLowPerf === low) return;
    adaptiveLowPerf = low;
    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent("chomp:quality-changed"));
    }
  }
  function isFastPerformanceMode() {
    if (activeQualityMode === "fast") return true;
    if (activeQualityMode === "high") return false;
    return adaptiveLowPerf || isLowEndDevice();
  }
  function getGameDpr() {
    if (typeof window === "undefined") return 1;
    const rawDpr = Math.max(1, window.devicePixelRatio || 1);
    const mobile = isMobileDevice();
    if (activeQualityMode === "fast") {
      return mobile ? 1 : Math.min(1.25, rawDpr);
    }
    if (activeQualityMode === "high") {
      return Math.min(2, rawDpr);
    }
    if (mobile) {
      if (adaptiveLowPerf || isLowEndDevice()) return 1;
      return Math.min(1.5, rawDpr);
    }
    if (adaptiveLowPerf) return Math.min(1.25, rawDpr);
    return Math.min(2, rawDpr);
  }
  function enableTileSpriteHardwareRepeat(game) {
    const renderer = game.renderer;
    const nodes = renderer?.renderNodes;
    const submitter = nodes?.getNode?.("SubmitterTileSprite");
    const texturer = nodes?.getNode?.("TexturerTileSprite");
    if (!submitter || !texturer || texturer._hwRepeatPatched) return;
    texturer._hwRepeatPatched = true;
    const origRun = texturer.run;
    texturer.run = function(ctx, go, el) {
      origRun.call(this, ctx, go, el);
      const f = this.frame;
      const glTex = f?.source?.glTexture;
      const hwRepeat = !go.isCropped && glTex?.wrapS === import_phaser10.default.Textures.WrapMode.REPEAT && glTex?.wrapT === import_phaser10.default.Textures.WrapMode.REPEAT && f.u0 === 0 && f.v0 === 1 && f.u1 === 1 && f.v1 === 0;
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
  async function waitForCustomFonts() {
    try {
      if (document.fonts) {
        const loaders = [
          document.fonts.load("400 24px LilitaOne"),
          document.fonts.load("400 18px VarelaRound"),
          document.fonts.ready
        ];
        await Promise.race([
          Promise.all(loaders),
          new Promise((resolve) => setTimeout(resolve, 2200))
        ]);
        document.fonts.ready.then(() => {
          window.dispatchEvent(new CustomEvent("chomp:fonts-loaded"));
        }).catch(() => {
        });
      }
    } catch {
    }
  }
  async function boot() {
    await Promise.all([waitForCustomFonts(), initWasmEngine()]);
    const container = document.getElementById("game-container") ?? document.body;
    const mobile = isMobileDevice();
    const fastMode = isFastPerformanceMode();
    const dpr = getGameDpr();
    const cssW = Math.max(320, container.clientWidth || window.innerWidth || 1280);
    const cssH = Math.max(240, container.clientHeight || window.innerHeight || 720);
    const game = new import_phaser10.default.Game({
      type: import_phaser10.default.AUTO,
      parent: "game-container",
      width: Math.round(cssW * dpr),
      height: Math.round(cssH * dpr),
      backgroundColor: "#0A6E94",
      scale: {
        mode: import_phaser10.default.Scale.NONE,
        autoCenter: import_phaser10.default.Scale.NO_CENTER
      },
      render: {
        antialias: true,
        mipmapFilter: mobile ? "LINEAR" : "LINEAR_MIPMAP_LINEAR",
        roundPixels: fastMode,
        batchSize: mobile ? 2048 : 4096,
        powerPreference: "high-performance"
      },
      callbacks: {
        postBoot: (bootedGame) => {
          enableTileSpriteHardwareRepeat(bootedGame);
          const canvas = bootedGame.canvas;
          if (canvas) {
            canvas.addEventListener("webglcontextlost", (e) => {
              e.preventDefault();
            });
          }
        }
      },
      scene: [BootScene, ReefScene]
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
    window.addEventListener("resize", syncSize);
    window.addEventListener("chomp:quality-changed", syncSize);
    window.addEventListener("orientationchange", () => {
      setTimeout(syncSize, 120);
    });
    if (typeof ResizeObserver !== "undefined") {
      const ro = new ResizeObserver(() => syncSize());
      ro.observe(container);
    }
  }
  boot();
})();
