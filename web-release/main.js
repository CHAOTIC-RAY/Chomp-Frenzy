/**
 * Reef Rampage - Main Game Loop, State Machine, and Interactive UI
 */
(function () {
  "use strict";

  const { SAVE_KEY, N_LEVELS, N_BOARD, SPECIES_COUNT } = window.ReefConfig;

  const HUD_H = 72;
  const GOAL = 50;
  const T2 = 12;
  const T3 = 28;
  const GUIDE_PER_PAGE = 12;
  const GUIDE_PAGES = Math.ceil(SPECIES_COUNT / GUIDE_PER_PAGE);

  function plen(tier) {
    return [0, 42, 68, 108][tier] || 42;
  }

  class Game {
    constructor(canvas) {
      this.canvas = canvas;
      this.ctx = canvas.getContext("2d");

      this.vw = 1280;
      this.vh = 720;
      this.t = 0;
      this.block = 0;

      this.scene = "Menu";
      this.pauseFrom = "Menu";
      this.guidePage = 0;
      this.selectedSpecies = -1;
      this.level = 0;
      this.pending = 0;
      this.timeAttack = false;
      this.endlessMode = false;
      this.endlessWave = 1;
      this.taHero = 0;
      this.hero = 0;
      this.theme = 0;

      this.p = this.createPlayer();
      this.fish = [];
      this.pickups = [];
      this.jellies = [];
      this.mines = [];
      this.oysters = [];
      this.boss = null;
      this.parts = [];
      this.texts = [];
      this.bubbles = [];
      this.rings = [];

      this.score = 0;
      this.levelStart = 0;
      this.lives = 3;
      this.chomp = 0;
      this.chompLvl = 0;
      this.lastEat = 9;
      this.ability = 0.35;
      this.freeze = 0;
      this.timer = 0;
      this.spawnT = 0.5;
      this.pickT = 6;
      this.mineT = 6;
      this.lt = 0;
      this.shake = 0;
      this.doneT = 0;
      this.wakeT = 0;

      this.target = { x: 640, y: 360 };
      this.mousePos = { x: 640, y: 360 };
      this.isMouseDown = false;
      this.lastTapT = -1;
      this.lastTapPos = { x: 0, y: 0 };
      this.msg = { text: "", life: 0, color: "#ffffff" };

      this.save = window.ReefSave.load();
      this.taHero = this.save.taHero || 0;
      this.saveT = 0;

      for (let i = 0; i < 45; i++) {
        this.bubbles.push({
          x: Math.random() * 1400,
          y: Math.random() * 900,
          z: 2 + Math.random() * 5,
        });
      }

      this.setupInput();
      window.ReefSound.init();
      window.ReefSound.updateSettings(this.save.sound, this.save.music, this.save.volume);
    }

    createPlayer() {
      return {
        pos: { x: 640, y: 360 },
        vel: { x: 0, y: 0 },
        dir: 1,
        tilt: 0,
        tier: 1,
        growth: 0,
        mouth: 0,
        phase: 0,
        invuln: 2,
        speed: 0,
        sick: 0,
        stung: 0,
        dash: 0,
        dead: 0,
      };
    }

    floorY() {
      return this.vh - 40;
    }

    curLevel() {
      if (this.endlessMode) {
        return {
          name: "Endless Reef",
          hero: this.taHero,
          theme: (this.endlessWave - 1) % 4,
          jelly: 2,
          mines: true,
          poison: true,
          boss: 0,
          timed: 0,
          story:
            "ENDLESS — MALDIVIAN ATOLLS|No finish line: eat, grow, and survive across endless turquoise lagoons, outer drop-offs, and midnight trenches. Shed your skin at max size for massive bonus points!",
        };
      }
      if (this.timeAttack) {
        return {
          name: "Time Attack",
          hero: this.taHero,
          theme: 0,
          jelly: 1,
          mines: true,
          poison: true,
          boss: 0,
          timed: 120,
          story: "",
        };
      }
      return window.ReefLevels[this.level] || window.ReefLevels[0];
    }

    flushSave() {
      this.save.taHero = this.taHero;
      window.ReefSave.save(this.save);
      this.saveT = 0;
    }

    say(text, color = "#ffffff") {
      this.msg = { text, life: 1.8, color };
    }

    ftext(pos, text, color = "#ffffff", size = 26) {
      this.texts.push({ x: pos.x, y: pos.y, text, color, size, life: 1.1 });
    }

    burst(pos, n, color, speed, kind = 0) {
      for (let i = 0; i < n; i++) {
        const ang = Math.random() * Math.PI * 2;
        const v = (0.3 + Math.random() * 0.7) * speed;
        this.parts.push({
          x: pos.x,
          y: pos.y,
          vx: Math.cos(ang) * v,
          vy: Math.sin(ang) * v,
          life: 0.4 + Math.random() * 0.5,
          max: 0.9,
          size: 3 + Math.random() * 5,
          color,
          kind,
        });
      }
    }

    setupInput() {
      const getPos = (e) => {
        const rect = this.canvas.getBoundingClientRect();
        const clientX = e.touches ? e.touches[0].clientX : e.clientX;
        const clientY = e.touches ? e.touches[0].clientY : e.clientY;
        const scaleX = rect.width ? this.vw / rect.width : 1;
        const scaleY = rect.height ? this.vh / rect.height : 1;
        return {
          x: (clientX - rect.left) * scaleX,
          y: (clientY - rect.top) * scaleY,
        };
      };

      const handlePointerDown = (pos) => {
        window.ReefSound.resume();
        this.isMouseDown = true;
        this.mousePos = pos;
        this.handleClick(pos);
      };

      const handlePointerMove = (pos) => {
        this.mousePos = pos;
        if (this.scene === "Play" && pos.y > HUD_H) {
          this.target = pos;
        }
      };

      const handlePointerUp = () => {
        this.isMouseDown = false;
      };

      this.canvas.addEventListener("mousedown", (e) => handlePointerDown(getPos(e)));
      window.addEventListener("mousemove", (e) => handlePointerMove(getPos(e)));
      window.addEventListener("mouseup", handlePointerUp);

      this.canvas.addEventListener(
        "touchstart",
        (e) => {
          e.preventDefault();
          handlePointerDown(getPos(e));
        },
        { passive: false }
      );

      this.canvas.addEventListener(
        "touchmove",
        (e) => {
          e.preventDefault();
          handlePointerMove(getPos(e));
        },
        { passive: false }
      );

      window.addEventListener("touchend", handlePointerUp);

      window.addEventListener("keydown", (e) => {
        window.ReefSound.resume();
        if (e.code === "Space") {
          e.preventDefault();
          if (this.scene === "Play") this.triggerAbility();
        } else if (e.code === "Escape" || e.code === "KeyP") {
          e.preventDefault();
          if (this.scene === "Play") {
            window.ReefSound.play("click");
            this.flushSave();
            this.scene = "Paused";
          } else if (this.scene === "Paused") {
            this.scene = "Play";
          }
        } else if (e.code === "KeyM") {
          this.save.sound = !this.save.sound;
          this.flushSave();
          window.ReefSound.updateSettings(this.save.sound, this.save.music, this.save.volume);
        }
      });
    }

    handleClick(pos) {
      if (this.block > 0) return;

      const now = this.t;
      const dtap = now - this.lastTapT;
      const dx = pos.x - this.lastTapPos.x;
      const dy = pos.y - this.lastTapPos.y;
      if (dtap > 0.05 && dtap < 0.35 && Math.hypot(dx, dy) < 90) {
        if (this.scene === "Play" && pos.y > HUD_H) {
          this.triggerAbility();
        }
      }
      this.lastTapT = now;
      this.lastTapPos = pos;

      this.handleSceneClick(pos);
    }

    triggerAbility() {
      if (this.ability < 1 || this.p.dead > 0) return;
      this.ability = 0;
      const pos = this.p.pos;
      const hero = window.ReefHeroes[this.hero];

      if (hero.ability === "DASH") {
        this.p.dash = 0.75;
        this.p.invuln = Math.max(this.p.invuln, 0.85);
        this.burst(pos, 24, "#fde047", 280, 2);
        window.ReefSound.play("zap");
        this.say("DASH!", "#fde047");
      } else if (hero.ability === "INK") {
        for (const f of this.fish) {
          const d = Math.hypot(f.pos.x - pos.x, f.pos.y - pos.y);
          if (d < 500) f.confused = 5;
        }
        if (this.boss) {
          this.boss.confused = 4;
          if (this.boss.state === 1 || this.boss.state === 2) {
            this.boss.state = 0;
            this.boss.t = 3;
          }
        }
        for (let i = 0; i < 45; i++) {
          const ang = Math.random() * Math.PI * 2;
          const v = 30 + Math.random() * 150;
          this.parts.push({
            x: pos.x,
            y: pos.y,
            vx: Math.cos(ang) * v,
            vy: Math.sin(ang) * v,
            life: 1.5 + Math.random() * 1.2,
            max: 2.7,
            size: 16 + Math.random() * 24,
            color: "#3b0764",
            kind: 3,
          });
        }
        window.ReefSound.play("zap");
        this.say("INK CLOUD!", "#c084fc");
      } else if (hero.ability === "SHOCK") {
        for (const f of this.fish) {
          const d = Math.hypot(f.pos.x - pos.x, f.pos.y - pos.y);
          if (d < 340) f.stun = 3.2;
        }
        if (this.boss) {
          const d = Math.hypot(this.boss.pos.x - pos.x, this.boss.pos.y - pos.y);
          if (d < 400 && this.boss.state !== 4) {
            this.boss.state = 3;
            this.boss.t = 2.5;
            this.boss.vel.x *= 0.2;
            this.boss.vel.y *= 0.2;
          }
        }
        this.rings.push({ x: pos.x, y: pos.y, r: 0, color: "#38bdf8" });
        this.shake = 0.25;
        window.ReefSound.play("zap");
        this.say("SHOCKWAVE!", "#38bdf8");
      }
    }

    startLevel(idx) {
      if (!this.timeAttack && !this.endlessMode) this.level = idx;
      const l = this.curLevel();
      this.hero = this.timeAttack || this.endlessMode ? this.taHero : l.hero;
      this.theme = l.theme;

      this.fish = [];
      this.pickups = [];
      this.jellies = [];
      this.mines = [];
      this.oysters = [];
      this.parts = [];
      this.texts = [];
      this.rings = [];

      const isBoss = l.boss > 0;
      this.p = {
        pos: { x: this.vw / 2, y: this.vh / 2 },
        vel: { x: 0, y: 0 },
        dir: 1,
        tilt: 0,
        tier: isBoss ? 3 : 1,
        growth: isBoss ? GOAL : 0,
        mouth: 0,
        phase: 0,
        invuln: 2,
        speed: 0,
        sick: 0,
        stung: 0,
        dash: 0,
        dead: 0,
      };
      this.target = { ...this.p.pos };

      for (let i = 0; i < l.jelly; i++) {
        this.jellies.push({
          pos: { x: 150 + Math.random() * (this.vw - 300), y: HUD_H + 100 + Math.random() * (this.vh - 220) },
          ph: Math.random() * 6,
        });
      }

      if (!isBoss) {
        const n = l.timed > 0 && !this.timeAttack ? 3 : 1 + Math.floor(Math.random() * 2);
        for (let i = 0; i < n; i++) {
          this.oysters.push({
            x: (this.vw * (i + 0.5)) / n + (Math.random() * 100 - 50),
            t: Math.random() * 7,
            pearl: true,
          });
        }
      }

      if (isBoss) {
        this.boss = {
          kind: l.boss,
          pos: { x: this.vw - 220, y: this.vh * 0.55 },
          vel: { x: 0, y: 0 },
          dir: -1,
          hp: l.boss === 1 ? 6 : 9,
          maxhp: l.boss === 1 ? 6 : 9,
          state: 0,
          t: 3,
          target: { x: 0, y: 0 },
          flash: 0,
          phase: 0,
          mouth: 0,
          confused: 0,
        };
      } else {
        this.boss = null;
      }

      this.chomp = 0;
      this.chompLvl = 0;
      this.lastEat = 9;
      this.ability = 0.35;
      this.freeze = 0;
      this.timer = l.timed;
      this.spawnT = 0.5;
      this.pickT = 5 + Math.random() * 3;
      this.mineT = 5 + Math.random() * 3;
      this.lt = 0;
      this.doneT = 0;
      this.levelStart = this.score;

      for (let i = 0; i < 8; i++) {
        this.spawnFish(true);
      }

      this.say(l.name.toUpperCase(), "#fef08a");
      this.scene = "Play";
      this.block = 0.25;
    }

    begin(idx) {
      if (!this.timeAttack && window.ReefLevels[idx] && window.ReefLevels[idx].story) {
        this.pending = idx;
        this.scene = "Story";
        this.block = 0.25;
      } else {
        this.startLevel(idx);
      }
    }

    spawnFish(initial = false) {
      const l = this.curLevel();
      const pt = this.p.tier;
      const r = Math.random();
      const bonus = l.timed > 0 && !this.timeAttack && !this.endlessMode;

      // Occasional peaceful Maldivian megafauna gliding past (Eagle Ray, Turtle, Manta, Whale Shark)
      if (!initial && !l.boss && !bonus && Math.random() < 0.08) {
        const ambientCount = this.fish.filter((f) => window.ReefSpecies[f.sp].ambient).length;
        if (ambientCount < 2) {
          const ambList = window.ReefSpecies.filter((s) => s.ambient);
          if (ambList.length > 0) {
            const sp = ambList[Math.floor(Math.random() * ambList.length)];
            const spi = window.ReefSpecies.indexOf(sp);
            const left = Math.random() < 0.5;
            const dir = left ? 1 : -1;
            this.fish.push({
              sp: spi,
              pos: { x: left ? -sp.len : this.vw + sp.len, y: HUD_H + 80 + Math.random() * (this.vh - 220) },
              vel: { x: dir * sp.speed, y: 0 },
              dir,
              speed: sp.speed,
              phase: Math.random() * 6,
              mouth: 0,
              stun: 0,
              confused: 0,
              age: 0,
              alive: true,
            });
            return;
          }
        }
      }

      let tier = 1;
      if (l.boss > 0 || bonus) {
        tier = r < 0.7 ? 1 : 2;
      } else if (pt === 1) {
        tier = r < 0.65 ? 1 : r < 0.88 ? 2 : r < 0.97 ? 3 : 4;
      } else if (pt === 2) {
        tier = r < 0.35 ? 1 : r < 0.75 ? 2 : r < 0.93 ? 3 : 4;
      } else {
        tier = r < 0.22 ? 1 : r < 0.5 ? 2 : r < 0.85 ? 3 : 4;
      }

      const eligible = window.ReefSpecies.filter((s, idx) => {
        if (idx >= 31) return false; // Exclude Bosses from normal spawns
        if (s.tier !== tier) return false;
        if (!l.poison && !this.endlessMode && s.poison) return false;
        if (s.ambient) return false;
        return true;
      });

      if (eligible.length === 0) return;
      const sp = eligible[Math.floor(Math.random() * eligible.length)];
      const spi = window.ReefSpecies.indexOf(sp);

      const left = Math.random() < 0.5;
      const dir = left ? 1 : -1;
      const danger = sp.tier > pt && !sp.ambient;

      let x, y;
      if (initial && !danger) {
        x = 60 + Math.random() * (this.vw - 120);
        y = HUD_H + 60 + Math.random() * (this.vh - 180);
      } else {
        const offset = danger ? 260 + sp.len : sp.len;
        x = left ? -offset : this.vw + offset;
        y = HUD_H + 50 + Math.random() * (this.vh - 150);
      }

      if (initial && danger) return;

      const speed = sp.speed * (0.82 + Math.random() * 0.36);
      this.fish.push({
        sp: spi,
        pos: { x, y },
        vel: { x: dir * speed, y: 0 },
        dir,
        speed,
        phase: Math.random() * 6,
        mouth: 0,
        stun: 0,
        confused: 0,
        age: 0,
        alive: true,
      });
    }

    onEat(spi, pos) {
      const s = window.ReefSpecies[spi];
      this.p.mouth = 1;
      this.burst(pos, 10, "rgba(255, 255, 255, 0.8)", 90, 0);

      if (s.poison) {
        this.p.sick = 4;
        this.p.growth = Math.max(0, this.p.growth - 2);
        this.chomp = 0;
        this.chompLvl = 0;
        this.ftext(pos, "YUCK! Poison", "#86efac", 28);
        window.ReefSound.play("zap");
        return;
      }

      this.lastEat = 0;
      this.chomp++;
      if (this.chomp >= 5) {
        this.chomp = 0;
        if (this.chompLvl < 2) {
          this.chompLvl++;
          const label = this.chompLvl === 1 ? "CHOMP FRENZY x2!" : "MEGA CHOMP x3!";
          this.say(label, "#fde047");
        } else {
          this.score += 500;
          this.ftext({ x: pos.x, y: pos.y - 30 }, "+500 STREAK", "#fde047", 32);
        }
        window.ReefSound.play("chomp_combo");
      }

      const mult = 1 + this.chompLvl;
      const pts = [0, 10, 25, 50, 100][s.tier] * mult;
      this.score += pts;
      this.ftext(pos, `+${pts}`, mult > 1 ? "#fde047" : "#ffffff", 26 + s.tier * 4);

      this.save.discovered |= 1n << BigInt(spi);
      this.save.speciesEaten[spi] = (this.save.speciesEaten[spi] || 0) + 1;
      this.save.fishEaten++;
      this.ability = Math.min(1, this.ability + 0.125);

      if (s.tier >= 2) window.ReefSound.play("big_eat");
      else window.ReefSound.play("eat");

      this.addGrowth(s.tier);
    }

    addGrowth(g) {
      const l = this.curLevel();
      if (l.boss > 0 || (l.timed > 0 && !this.timeAttack && !this.endlessMode)) return;

      this.p.growth += g;
      const nt = this.p.growth >= T3 ? 3 : this.p.growth >= T2 ? 2 : 1;
      if (nt > this.p.tier) {
        this.p.tier = nt;
        this.say("YOU GREW!", "#4ade80");
        window.ReefSound.play("grow");
        this.p.invuln = Math.max(this.p.invuln, 1.2);
        this.burst(this.p.pos, 24, "#fde047", 220, 2);
      }

      if (this.p.growth >= GOAL) {
        if (this.endlessMode) {
          this.endlessWave++;
          const bonus = 1500 * (1 + Math.floor(this.endlessWave / 2));
          this.score += bonus;
          this.say(`WAVE ${this.endlessWave} — +${bonus}pts`, "#fde047");
          this.p.growth = 0;
          this.p.tier = 1;
          this.theme = (this.endlessWave - 1) % 4;
          window.ReefSound.play("chomp_combo");
          this.spawnT = 0.15;
          for (const f of this.fish) {
            if (window.ReefSpecies[f.sp].tier > 1) f.confused = 5;
          }
        } else if (this.timeAttack) {
          this.score += 2000;
          this.say("MAX SIZE! +2000 — NEW REGION", "#fde047");
          this.p.growth = 0;
          this.p.tier = 1;
          this.theme = (this.theme + 1) % 4;
          window.ReefSound.play("chomp_combo");
          for (const f of this.fish) {
            if (window.ReefSpecies[f.sp].tier > 1) f.confused = 5;
          }
        } else if (this.doneT <= 0) {
          this.doneT = 1.2;
          this.say("LEVEL CLEAR!", "#fde047");
          window.ReefSound.play("grow");
        }
      }
    }

    killPlayer() {
      if (this.p.dead > 0 || this.p.invuln > 0) return;
      this.lives--;
      this.p.dead = 1.6;
      this.burst(this.p.pos, 28, "#ffffff", 220, 0);
      this.burst(this.p.pos, 16, window.ReefHeroes[this.hero].bodyColor, 160, 1);
      window.ReefSound.play("die");
      this.shake = 0.4;
      this.chomp = 0;
      this.chompLvl = 0;
    }

    damageBoss(isMine) {
      if (!this.boss) return;
      const b = this.boss;
      b.hp--;
      b.flash = 0.35;
      if (b.hp <= 0) {
        b.state = 4;
        b.t = 2.6;
      } else {
        b.state = 3;
        b.t = isMine ? 2.2 : 0.6;
        if (!isMine) {
          const dx = b.pos.x - this.p.pos.x;
          const dy = b.pos.y - this.p.pos.y;
          const len = Math.hypot(dx, dy) || 1;
          b.vel = { x: (dx / len) * 320, y: (dy / len) * 320 };
        }
      }

      const mult = 1 + this.chompLvl;
      const pts = 500 * mult;
      this.score += pts;
      this.ftext({ x: b.pos.x, y: b.pos.y - 60 }, `+${pts}`, "#f87171", 36);
      this.burst(b.pos, 24, "#f87171", 240, 1);
      window.ReefSound.play("hit");
      this.shake = 0.3;

      if (b.hp <= 0) {
        const bossSpi = b.kind === 1 ? 31 : 32;
        this.save.discovered |= 1n << BigInt(bossSpi);
        this.save.speciesEaten[bossSpi] = (this.save.speciesEaten[bossSpi] || 0) + 1;
        this.save.bossesBeaten++;
        this.say("BOSS DEFEATED!", "#fde047");
        window.ReefSound.play("grow");
        this.flushSave();
      }
    }

    explodeMine(idx) {
      const mn = this.mines[idx];
      mn.alive = false;
      this.burst(mn.pos, 40, "#f97316", 300, 1);
      this.burst(mn.pos, 20, "#ffffff", 200, 0);
      this.rings.push({ x: mn.pos.x, y: mn.pos.y, r: 0, color: "#f97316" });
      window.ReefSound.play("boom");
      this.shake = 0.5;

      for (const f of this.fish) {
        if (!window.ReefSpecies[f.sp].ambient && Math.hypot(f.pos.x - mn.pos.x, f.pos.y - mn.pos.y) < 140) {
          f.alive = false;
        }
      }
      if (this.p.dead <= 0 && Math.hypot(this.p.pos.x - mn.pos.x, this.p.pos.y - mn.pos.y) < 120) {
        this.killPlayer();
      }
      if (this.boss && this.boss.state !== 4 && Math.hypot(this.boss.pos.x - mn.pos.x, this.boss.pos.y - mn.pos.y) < 200) {
        this.damageBoss(true);
      }
    }

    update(dt) {
      this.t += dt;
      this.block = Math.max(0, this.block - dt);

      if (this.scene !== "Play") {
        this.updateAmbientMenu(dt);
        return;
      }

      this.lt += dt;
      this.saveT += dt;
      if (this.saveT >= 12) {
        this.save.playTime += 12;
        this.flushSave();
      }

      this.shake = Math.max(0, this.shake - dt);
      this.freeze = Math.max(0, this.freeze - dt);
      this.lastEat += dt;
      if (this.lastEat > 2.6) {
        this.chomp = 0;
        this.chompLvl = 0;
      }

      if (this.doneT > 0) {
        this.doneT -= dt;
        if (this.doneT <= 0) {
          this.recordStoryClear();
          this.scene = "LevelDone";
          return;
        }
      }

      const l = this.curLevel();
      if (l.timed > 0) {
        this.timer -= dt;
        if (this.timer <= 0) {
          this.timer = 0;
          if (this.timeAttack) {
            window.ReefSave.pushScore(this.save.taBoard, this.score);
            this.flushSave();
            this.scene = "GameOver";
          } else {
            this.recordStoryClear();
            this.scene = "LevelDone";
          }
          return;
        }
      }

      const p = this.p;
      p.mouth = Math.max(0, p.mouth - dt * 3);
      p.invuln = Math.max(0, p.invuln - dt);
      p.speed = Math.max(0, p.speed - dt);
      p.sick = Math.max(0, p.sick - dt);
      p.stung = Math.max(0, p.stung - dt);
      p.dash = Math.max(0, p.dash - dt);

      if (p.dead > 0) {
        p.dead -= dt;
        if (p.dead <= 0) {
          if (this.lives <= 0) {
            if (this.timeAttack) window.ReefSave.pushScore(this.save.taBoard, this.score);
            if (this.endlessMode) window.ReefSave.pushScore(this.save.endlessBoard, this.score);
            this.flushSave();
            this.scene = "GameOver";
            return;
          }
          p.pos = { x: this.vw / 2, y: HUD_H + 80 };
          p.vel = { x: 0, y: 0 };
          p.invuln = 3;
          this.target = { ...p.pos };
        }
      } else {
        let maxs = 440;
        if (p.speed > 0) maxs *= 1.45;
        if (p.dash > 0) maxs *= 2.4;
        if (p.sick > 0) maxs *= 0.55;

        if (p.stung > 0) {
          p.vel.x *= Math.max(0, 1 - dt * 3);
          p.vel.y *= Math.max(0, 1 - dt * 3);
        } else {
          const dx = this.target.x - p.pos.x;
          const dy = this.target.y - p.pos.y;
          const dist = Math.hypot(dx, dy);

          let desiredX = 0;
          let desiredY = 0;
          if (dist > 4) {
            const spd = Math.min(maxs, dist * 6);
            desiredX = (dx / dist) * spd;
            desiredY = (dy / dist) * spd;
          }
          if (p.dash > 0 && Math.hypot(desiredX, desiredY) < maxs * 0.5) {
            desiredX = p.dir * maxs;
          }

          const k = 1 - Math.exp(-8 * dt);
          p.vel.x += (desiredX - p.vel.x) * k;
          p.vel.y += (desiredY - p.vel.y) * k;
        }

        p.pos.x += p.vel.x * dt;
        p.pos.y += p.vel.y * dt;

        p.pos.x = Math.max(25, Math.min(this.vw - 25, p.pos.x));
        p.pos.y = Math.max(HUD_H + 20, Math.min(this.floorY() - 10, p.pos.y));

        if (Math.abs(p.vel.x) > 15) p.dir = Math.sign(p.vel.x);
        const targetTilt = Math.atan2(p.vel.y, Math.abs(p.vel.x) + 120);
        p.tilt += (targetTilt - p.tilt) * Math.min(1, dt * 8);
        const speedMag = Math.hypot(p.vel.x, p.vel.y);
        p.phase += dt * (6 + speedMag * 0.02);

        // Swim wake bubble trail
        this.wakeT -= dt;
        if (this.wakeT <= 0 && (speedMag > 160 || p.dash > 0)) {
          this.wakeT = p.dash > 0 ? 0.03 : 0.09;
          this.parts.push({
            x: p.pos.x - p.dir * plen(p.tier) * 0.45,
            y: p.pos.y + (Math.random() - 0.5) * 10,
            vx: -p.dir * 30 + (Math.random() - 0.5) * 20,
            vy: -25 - Math.random() * 25,
            life: 0.45,
            max: 0.45,
            size: p.dash > 0 ? 5.5 : 3.5,
            color: "rgba(224, 242, 254, 0.7)",
            kind: 0,
          });
        }
      }

      this.spawnT -= dt;
      if (this.spawnT <= 0) {
        this.spawnT = 0.5 + Math.random() * 0.5;
        const cap = this.endlessMode ? 26 : 20;
        if (this.fish.length < cap) this.spawnFish(false);
      }

      this.pickT -= dt;
      if (this.pickT <= 0) {
        this.pickT = l.timed > 0 && !this.timeAttack ? 0.35 : 6 + Math.random() * 4;
        const kind = Math.floor(Math.random() * 5);
        this.pickups.push({
          kind,
          pos: { x: 80 + Math.random() * (this.vw - 160), y: this.vh + 30 },
          ph: Math.random() * 6,
          alive: true,
        });
      }

      if (l.mines) {
        this.mineT -= dt;
        if (this.mineT <= 0) {
          this.mineT = 5 + Math.random() * 4;
          this.mines.push({
            pos: { x: 100 + Math.random() * (this.vw - 200), y: HUD_H - 20 },
            fuse: 5,
            alive: true,
          });
        }
      }

      const ptier = p.tier;
      const ppos = p.pos;
      const palive = p.dead <= 0;
      const frozen = this.freeze > 0;

      for (const f of this.fish) {
        const s = window.ReefSpecies[f.sp];
        f.phase += dt * (6 + Math.hypot(f.vel.x, f.vel.y) * 0.03);
        f.mouth = Math.max(0, f.mouth - dt * 3);
        f.age += dt;
        f.confused = Math.max(0, f.confused - dt);
        if ((frozen && !s.ambient) || f.stun > 0) {
          f.stun = Math.max(0, f.stun - dt);
          continue;
        }

        const danger = s.tier > ptier && !s.ambient;
        const toX = ppos.x - f.pos.x;
        const toY = ppos.y - f.pos.y;
        const dist = Math.hypot(toX, toY) || 1;

        let vx = f.dir * f.speed;
        let vy = Math.sin(f.phase * 0.25) * 25;

        if (!s.ambient && palive && dist < 450 && f.age < 25 && f.confused <= 0) {
          if (danger) {
            vx = (toX / dist) * f.speed * 1.35;
            vy = (toY / dist) * f.speed * 1.35;
          } else if (dist < 140) {
            vx -= (toX / dist) * f.speed * 0.9;
            vy -= (toY / dist) * f.speed * 0.9;
          }
        }

        f.vel.x += (vx - f.vel.x) * Math.min(1, dt * 3);
        f.vel.y += (vy - f.vel.y) * Math.min(1, dt * 3);

        f.pos.x += f.vel.x * dt;
        f.pos.y += f.vel.y * dt;
        f.pos.y = Math.max(HUD_H + 20, Math.min(this.floorY() - 15, f.pos.y));
        if (Math.abs(f.vel.x) > 8) f.dir = Math.sign(f.vel.x);
      }

      this.fish = this.fish.filter((f) => f.alive && f.pos.x > -600 && f.pos.x < this.vw + 600);

      if (palive) {
        const pl = plen(ptier);
        const mouthX = ppos.x + p.dir * pl * 0.42;
        const mouthY = ppos.y;
        const eaten = [];
        let killed = false;

        for (const f of this.fish) {
          const s = window.ReefSpecies[f.sp];
          const mouthDist = Math.hypot(mouthX - f.pos.x, mouthY - f.pos.y);

          if (s.ambient) {
            // Peaceful megafauna sighting -> catalog in Reef Guide!
            const bit = 1n << BigInt(f.sp);
            if ((this.save.discovered & bit) === 0n && mouthDist < s.len * 0.5 + pl * 0.4) {
              this.save.discovered |= bit;
              this.score += 50;
              this.ftext({ x: f.pos.x, y: f.pos.y - 30 }, `SIGHTED ${s.name.toUpperCase()} +50`, "#38bdf8", 22);
              window.ReefSound.play("grow");
              this.flushSave();
            }
            continue;
          }

          if (s.tier <= ptier) {
            if (mouthDist < s.len * 0.4 + pl * 0.2) {
              f.alive = false;
              eaten.push({ sp: f.sp, pos: { ...f.pos } });
            }
          } else if (p.invuln <= 0 && f.stun <= 0 && !frozen) {
            const predatorMouthX = f.pos.x + f.dir * s.len * 0.4;
            const predatorDist = Math.hypot(predatorMouthX - ppos.x, f.pos.y - ppos.y);
            if (predatorDist < pl * 0.35 + s.len * 0.14) {
              f.mouth = 1;
              killed = true;
            }
          }
        }

        for (const e of eaten) this.onEat(e.sp, e.pos);
        if (killed) this.killPlayer();
      }

      for (const j of this.jellies) {
        j.ph += dt;
        j.pos.y -= dt * (18 + Math.sin(j.ph * 2) * 30);
        j.pos.x += Math.sin(j.ph * 0.5) * dt * 20;
        if (j.pos.y < HUD_H - 60) {
          j.pos.y = this.vh + 60;
          j.pos.x = 100 + Math.random() * (this.vw - 200);
        }
        if (palive && p.invuln <= 0 && p.stung <= 0) {
          const d = Math.hypot(p.pos.x - j.pos.x, p.pos.y - j.pos.y);
          if (d < 30 + plen(p.tier) * 0.3) {
            p.stung = 1.3;
            p.invuln = 1.6;
            p.vel.x = ((p.pos.x - j.pos.x) / (d || 1)) * 340;
            p.vel.y = ((p.pos.y - j.pos.y) / (d || 1)) * 340;
            this.ftext(p.pos, "ZAP!", "#f472b6", 32);
            window.ReefSound.play("zap");
            this.burst(p.pos, 14, "#f472b6", 160, 2);
          }
        }
      }

      for (let i = 0; i < this.mines.length; i++) {
        const mn = this.mines[i];
        if (mn.pos.y < this.floorY() - 30) {
          mn.pos.y += dt * 45;
        } else {
          mn.fuse -= dt;
          if (mn.fuse <= 0) {
            this.explodeMine(i);
            continue;
          }
        }
        if (palive && Math.hypot(p.pos.x - mn.pos.x, p.pos.y - mn.pos.y) < 26 + plen(p.tier) * 0.3) {
          this.explodeMine(i);
        }
      }
      this.mines = this.mines.filter((m) => m.alive);

      const pmX = ppos.x + p.dir * plen(ptier) * 0.42;
      for (const o of this.oysters) {
        o.t += dt;
        const open = o.t % 7 > 4.2;
        if (open && o.pearl && palive && Math.hypot(pmX - o.x, ppos.y - (this.floorY() - 14)) < 30 + plen(ptier) * 0.15) {
          o.pearl = false;
          const pts = 250 * (1 + this.chompLvl);
          this.score += pts;
          this.ftext({ x: o.x, y: this.floorY() - 30 }, `PEARL +${pts}`, "#f8fafc", 30);
          window.ReefSound.play("grow");
          this.burst({ x: o.x, y: this.floorY() - 14 }, 14, "#ffffff", 120, 2);
          this.addGrowth(1);
        }
      }

      for (const k of this.pickups) {
        k.ph += dt;
        k.pos.y -= dt * 60;
        k.pos.x += Math.sin(k.ph * 2) * dt * 30;
        if (k.pos.y < HUD_H - 40) k.alive = false;
        if (palive && k.alive && Math.hypot(ppos.x - k.pos.x, ppos.y - k.pos.y) < 26 + plen(ptier) * 0.35) {
          k.alive = false;
          this.burst(k.pos, 12, "#38bdf8", 120, 0);
          window.ReefSound.play("grow");
          const mult = 1 + this.chompLvl;
          switch (k.kind) {
            case 0:
              this.score += 50 * mult;
              this.ftext(k.pos, `+${50 * mult}`, "#ffffff", 26);
              break;
            case 1:
              this.score += 100 * mult;
              this.ftext(k.pos, `STAR +${100 * mult}`, "#facc15", 28);
              this.addGrowth(2);
              break;
            case 2:
              p.speed = 7;
              this.ftext(k.pos, "SPEED UP!", "#4ade80", 28);
              break;
            case 3:
              this.lives++;
              this.ftext(k.pos, "EXTRA LIFE!", "#f43f5e", 30);
              break;
            default:
              this.freeze = 5;
              this.ftext(k.pos, "FREEZE!", "#38bdf8", 30);
              break;
          }
        }
      }
      this.pickups = this.pickups.filter((k) => k.alive);

      this.updateBoss(dt);

      for (const pt of this.parts) {
        pt.life -= dt;
        pt.x += pt.vx * dt;
        pt.y += pt.vy * dt;
        pt.vx *= Math.max(0, 1 - dt * 2);
        pt.vy *= Math.max(0, 1 - dt * 2);
        if (pt.kind === 0) pt.vy -= dt * 40;
      }
      this.parts = this.parts.filter((pt) => pt.life > 0);

      for (const t of this.texts) {
        t.life -= dt;
        t.y -= dt * 50;
      }
      this.texts = this.texts.filter((t) => t.life > 0);

      for (const r of this.rings) r.r += dt * 600;
      this.rings = this.rings.filter((r) => r.r < 380);

      if (this.msg.life > 0) this.msg.life -= dt;
    }

    updateBoss(dt) {
      if (!this.boss) return;
      const b = this.boss;
      const ppos = this.p.pos;
      const palive = this.p.dead <= 0;
      const bl = window.ReefSpecies[b.kind === 1 ? 31 : 32].len;
      const missing = b.maxhp - b.hp;

      b.t -= dt;
      b.flash = Math.max(0, b.flash - dt);
      b.confused = Math.max(0, b.confused - dt);
      b.phase += dt * 5;
      b.mouth = Math.max(0, b.mouth - dt * 2);

      switch (b.state) {
        case 0: {
          const toX = ppos.x - b.pos.x;
          const toY = ppos.y - b.pos.y;
          const dist = Math.hypot(toX, toY) || 1;
          const desiredX = b.confused > 0 || !palive ? b.dir * 80 : (toX / dist) * (110 + 15 * missing);
          const desiredY = b.confused > 0 || !palive ? Math.sin(b.phase * 0.3) * 50 : (toY / dist) * (110 + 15 * missing);

          b.vel.x += (desiredX - b.vel.x) * Math.min(1, dt * 2);
          b.vel.y += (desiredY - b.vel.y) * Math.min(1, dt * 2);

          if (Math.abs(toX) > 40 && b.confused <= 0) b.dir = Math.sign(toX);
          if (b.t <= 0 && b.confused <= 0 && palive) {
            b.state = 1;
            b.t = 0.9 - missing * 0.04;
            b.target = { ...ppos };
            b.mouth = 1;
          }
          break;
        }
        case 1: {
          b.vel.x *= Math.max(0, 1 - dt * 6);
          b.vel.y *= Math.max(0, 1 - dt * 6);
          b.dir = Math.sign(b.target.x - b.pos.x) || 1;
          if (b.t <= 0) {
            b.state = 2;
            const dx = b.target.x - b.pos.x;
            const dy = b.target.y - b.pos.y;
            const dist = Math.hypot(dx, dy) || 1;
            const spd = 640 + 45 * missing;
            b.vel = { x: (dx / dist) * spd, y: (dy / dist) * spd };
            b.t = 2.2;
          }
          break;
        }
        case 2:
          b.mouth = 1;
          if (b.t <= 0) {
            b.state = 0;
            b.t = 2;
          }
          break;
        case 3:
          b.vel.x *= Math.max(0, 1 - dt * 3);
          b.vel.y *= Math.max(0, 1 - dt * 3);
          if (b.t <= 0) {
            b.state = 0;
            b.t = 2;
          }
          break;
        case 4:
          b.vel = { x: 0, y: 40 };
          if (b.t <= 0) {
            this.boss = null;
            this.recordStoryClear();
            this.scene = "LevelDone";
            window.ReefSound.play("grow");
            return;
          }
          break;
      }

      b.pos.x += b.vel.x * dt;
      b.pos.y += b.vel.y * dt;

      const minX = bl * 0.35;
      const maxX = this.vw - bl * 0.35;
      const minY = HUD_H + 60;
      const maxY = this.floorY() - 40;

      const hitWall = b.pos.x <= minX || b.pos.x >= maxX || b.pos.y <= minY || b.pos.y >= maxY;
      b.pos.x = Math.max(minX, Math.min(maxX, b.pos.x));
      b.pos.y = Math.max(minY, Math.min(maxY, b.pos.y));

      if (b.state === 2 && hitWall) {
        b.state = 3;
        b.t = 2.6;
        b.vel.x = -b.vel.x * 0.2;
        b.vel.y = -b.vel.y * 0.2;
        this.shake = 0.5;
        window.ReefSound.play("boom");
        this.ftext({ x: b.pos.x, y: b.pos.y - 80 }, "DIZZY! BITE NOW!", "#fef08a", 34);
        this.burst(b.pos, 22, "#ffffff", 200, 0);
      }

      const bmouthX = b.pos.x + b.dir * bl * 0.45;
      const bmouthY = b.pos.y;
      if (palive && b.state < 3 && Math.hypot(bmouthX - ppos.x, bmouthY - ppos.y) < 40 + plen(this.p.tier) * 0.3) {
        b.mouth = 1;
        if (this.p.invuln <= 0) this.killPlayer();
      }

      const pmouthX = ppos.x + this.p.dir * plen(this.p.tier) * 0.42;
      if (palive && b.state === 3 && b.flash <= 0) {
        if (Math.abs(pmouthX - b.pos.x) < bl * 0.42 && Math.abs(ppos.y - b.pos.y) < bl * 0.35) {
          this.p.mouth = 1;
          this.damageBoss(false);
        }
      }
    }

    recordStoryClear() {
      if (this.timeAttack || this.endlessMode) {
        this.flushSave();
        return;
      }
      const levelScore = Math.max(0, this.score - this.levelStart);
      const stars = levelScore >= 1500 ? 3 : levelScore >= 600 ? 2 : 1;
      this.save.storyCleared |= 1 << this.level;
      if ((this.save.levelBest[this.level] || 0) < levelScore) {
        this.save.levelBest[this.level] = levelScore;
      }
      if ((this.save.levelStars[this.level] || 0) < stars) {
        this.save.levelStars[this.level] = stars;
      }
      const next = Math.min(N_LEVELS - 1, this.level + 1);
      if (next > this.save.storyFurthest) {
        this.save.storyFurthest = next;
      }
      this.flushSave();
    }

    updateAmbientMenu(dt) {
      this.lt += dt;
      if (this.fish.length < 12 && Math.random() < dt * 2.5) {
        const spi = Math.floor(Math.random() * SPECIES_COUNT);
        const sp = window.ReefSpecies[spi];
        const left = Math.random() < 0.5;
        this.fish.push({
          sp: spi,
          pos: { x: left ? -sp.len : this.vw + sp.len, y: HUD_H + Math.random() * (this.vh - 150) },
          vel: { x: (left ? 1 : -1) * sp.speed, y: 0 },
          dir: left ? 1 : -1,
          speed: sp.speed,
          phase: 0,
          mouth: 0,
          stun: 0,
          confused: 0,
          age: 0,
          alive: true,
        });
      }

      for (const f of this.fish) {
        f.pos.x += f.vel.x * dt;
        f.pos.y += Math.sin(f.phase * 0.3) * dt * 20;
        f.phase += dt * 6;
      }
      this.fish = this.fish.filter((f) => f.pos.x > -400 && f.pos.x < this.vw + 400);
    }

    handleSceneClick(pos) {
      const cx = this.vw / 2;
      const cy = this.vh / 2;

      switch (this.scene) {
        case "Menu": {
          const bw = 340;
          const bh = 48;
          let y = 266;

          if (this.save.storyFurthest > 0 || this.save.storyCleared !== 0) {
            if (this.inRect(pos, cx - bw / 2, y, bw, bh)) {
              this.timeAttack = false;
              this.endlessMode = false;
              this.score = 0;
              this.lives = 3;
              this.begin(this.save.storyFurthest);
              window.ReefSound.play("click");
              return;
            }
            y += 54;
          }

          if (this.inRect(pos, cx - bw / 2, y, bw, bh)) {
            this.timeAttack = false;
            this.endlessMode = false;
            this.score = 0;
            this.lives = 3;
            this.begin(0);
            window.ReefSound.play("click");
            return;
          }
          y += 54;

          if (this.inRect(pos, cx - bw / 2, y, bw, bh)) {
            this.scene = "Chapters";
            this.block = 0.2;
            window.ReefSound.play("click");
            return;
          }
          y += 54;

          if (this.inRect(pos, cx - bw / 2, y, bw, bh)) {
            this.timeAttack = false;
            this.endlessMode = true;
            this.endlessWave = 1;
            this.score = 0;
            this.lives = 3;
            this.hero = this.taHero;
            this.pending = 0;
            this.scene = "Story";
            this.block = 0.2;
            window.ReefSound.play("click");
            return;
          }
          y += 54;

          if (this.inRect(pos, cx - bw / 2, y, bw, bh)) {
            this.timeAttack = true;
            this.endlessMode = false;
            this.score = 0;
            this.lives = 3;
            this.startLevel(0);
            window.ReefSound.play("click");
            return;
          }
          y += 54;

          const third = (bw - 20) / 3;
          if (this.inRect(pos, cx - bw / 2, y, third, bh)) {
            this.pauseFrom = "Menu";
            this.guidePage = 0;
            this.selectedSpecies = -1;
            this.scene = "ReefGuide";
            this.block = 0.2;
            window.ReefSound.play("click");
            return;
          }
          if (this.inRect(pos, cx - bw / 2 + third + 10, y, third, bh)) {
            this.pauseFrom = "Menu";
            this.scene = "Stats";
            this.block = 0.2;
            window.ReefSound.play("click");
            return;
          }
          if (this.inRect(pos, cx - bw / 2 + (third + 10) * 2, y, third, bh)) {
            this.pauseFrom = "Menu";
            this.scene = "Settings";
            this.block = 0.2;
            window.ReefSound.play("click");
            return;
          }
          y += 56;

          if (this.inRect(pos, cx - bw / 2, y, 52, 42)) {
            this.taHero = (this.taHero + 2) % 3;
            this.flushSave();
            window.ReefSound.play("click");
            return;
          }
          if (this.inRect(pos, cx + bw / 2 - 52, y, 52, 42)) {
            this.taHero = (this.taHero + 1) % 3;
            this.flushSave();
            window.ReefSound.play("click");
            return;
          }
          break;
        }

        case "Chapters": {
          const cols = 4;
          const bw = 290;
          const bh = 64;
          const gap = 16;
          const totalW = cols * bw + (cols - 1) * gap;
          const x0 = cx - totalW / 2;

          for (let i = 0; i < N_LEVELS; i++) {
            const rx = x0 + (i % cols) * (bw + gap);
            const ry = 130 + Math.floor(i / cols) * (bh + gap + 28);
            if (this.inRect(pos, rx, ry, bw, bh)) {
              if (i <= this.save.storyFurthest) {
                this.timeAttack = false;
                this.endlessMode = false;
                this.score = 0;
                this.lives = 3;
                this.begin(i);
                window.ReefSound.play("click");
                return;
              }
            }
          }

          if (this.inRect(pos, cx - 120, this.vh - 90, 240, 56)) {
            this.scene = "Menu";
            this.block = 0.2;
            window.ReefSound.play("click");
          }
          break;
        }

        case "Story": {
          window.ReefSound.play("click");
          if (this.pending >= N_LEVELS) {
            this.scene = "Victory";
          } else {
            this.startLevel(this.pending);
          }
          break;
        }

        case "Play": {
          if (this.inRect(pos, this.vw - 66, 8, 56, 56)) {
            this.flushSave();
            this.scene = "Paused";
            this.block = 0.2;
            window.ReefSound.play("click");
            return;
          }
          const abCenter = { x: this.vw - 84, y: this.vh - 84 };
          if (Math.hypot(pos.x - abCenter.x, pos.y - abCenter.y) < 60) {
            this.triggerAbility();
          }
          break;
        }

        case "Paused": {
          const bw = 300;
          const bh = 54;
          let py = cy - 100;
          if (this.inRect(pos, cx - bw / 2, py, bw, bh)) {
            this.scene = "Play";
            this.block = 0.2;
            window.ReefSound.play("click");
            return;
          }
          py += 62;
          if (this.inRect(pos, cx - bw / 2, py, bw, bh)) {
            this.pauseFrom = "Paused";
            this.guidePage = 0;
            this.selectedSpecies = -1;
            this.scene = "ReefGuide";
            this.block = 0.2;
            window.ReefSound.play("click");
            return;
          }
          py += 62;
          if (this.inRect(pos, cx - bw / 2, py, bw, bh)) {
            this.pauseFrom = "Paused";
            this.scene = "Stats";
            this.block = 0.2;
            window.ReefSound.play("click");
            return;
          }
          py += 62;
          if (this.inRect(pos, cx - bw / 2, py, bw, bh)) {
            this.pauseFrom = "Paused";
            this.scene = "Settings";
            this.block = 0.2;
            window.ReefSound.play("click");
            return;
          }
          py += 62;
          if (this.inRect(pos, cx - bw / 2, py, bw, bh)) {
            this.flushSave();
            this.fish = [];
            this.endlessMode = false;
            this.timeAttack = false;
            this.scene = "Menu";
            this.block = 0.2;
            window.ReefSound.play("click");
            return;
          }
          break;
        }

        case "ReefGuide": {
          const cols = 3;
          const cardW = 380;
          const cardH = 88;
          const gap = 16;
          const startX = cx - (cols * cardW + (cols - 1) * gap) / 2;
          const startIdx = this.guidePage * GUIDE_PER_PAGE;
          const endIdx = Math.min(SPECIES_COUNT, startIdx + GUIDE_PER_PAGE);

          for (let idx = startIdx; idx < endIdx; idx++) {
            const local = idx - startIdx;
            const col = local % cols;
            const row = Math.floor(local / cols);
            const rx = startX + col * (cardW + gap);
            const ry = 122 + row * (cardH + gap);
            if (this.inRect(pos, rx, ry, cardW, cardH)) {
              const known = (this.save.discovered & (1n << BigInt(idx))) !== 0n;
              if (known) {
                this.selectedSpecies = this.selectedSpecies === idx ? -1 : idx;
                window.ReefSound.play("click");
              }
              return;
            }
          }

          if (this.inRect(pos, cx - 320, this.vh - 78, 150, 48)) {
            this.guidePage = (this.guidePage + GUIDE_PAGES - 1) % GUIDE_PAGES;
            this.selectedSpecies = -1;
            window.ReefSound.play("click");
            return;
          }
          if (this.inRect(pos, cx + 170, this.vh - 78, 150, 48)) {
            this.guidePage = (this.guidePage + 1) % GUIDE_PAGES;
            this.selectedSpecies = -1;
            window.ReefSound.play("click");
            return;
          }
          if (this.inRect(pos, cx - 120, this.vh - 78, 240, 48)) {
            this.scene = this.pauseFrom;
            this.block = 0.2;
            window.ReefSound.play("click");
          }
          break;
        }

        case "Stats": {
          if (this.inRect(pos, cx - 120, this.vh - 90, 240, 54)) {
            this.scene = this.pauseFrom;
            this.block = 0.2;
            window.ReefSound.play("click");
          }
          break;
        }

        case "Settings": {
          const bw = 400;
          const bh = 50;
          let py = cy - 110;

          if (this.inRect(pos, cx - bw / 2, py, bw, bh)) {
            this.save.sound = !this.save.sound;
            this.flushSave();
            window.ReefSound.updateSettings(this.save.sound, this.save.music, this.save.volume);
            window.ReefSound.play("click");
            return;
          }
          py += 58;

          if (this.inRect(pos, cx - bw / 2, py, bw, bh)) {
            this.save.music = !this.save.music;
            this.flushSave();
            window.ReefSound.updateSettings(this.save.sound, this.save.music, this.save.volume);
            window.ReefSound.play("click");
            return;
          }
          py += 58;

          if (this.inRect(pos, cx - bw / 2, py, 70, bh)) {
            this.save.volume = Math.max(0, this.save.volume - 10);
            this.flushSave();
            window.ReefSound.updateSettings(this.save.sound, this.save.music, this.save.volume);
            window.ReefSound.play("click");
            return;
          }
          if (this.inRect(pos, cx + bw / 2 - 70, py, 70, bh)) {
            this.save.volume = Math.min(100, this.save.volume + 10);
            this.flushSave();
            window.ReefSound.updateSettings(this.save.sound, this.save.music, this.save.volume);
            window.ReefSound.play("click");
            return;
          }
          py += 58;

          if (this.inRect(pos, cx - bw / 2, py, bw, bh)) {
            this.save.vibrate = !this.save.vibrate;
            this.flushSave();
            window.ReefSound.play("click");
            return;
          }
          py += 70;

          if (this.inRect(pos, cx - bw / 2, py, bw, bh)) {
            this.scene = "ConfirmReset";
            this.block = 0.2;
            window.ReefSound.play("click");
            return;
          }
          py += 70;

          if (this.inRect(pos, cx - 120, py, 240, bh)) {
            this.scene = this.pauseFrom;
            this.block = 0.2;
            window.ReefSound.play("click");
          }
          break;
        }

        case "ConfirmReset": {
          if (this.inRect(pos, cx - 280, cy + 70, 240, 56)) {
            localStorage.removeItem(SAVE_KEY);
            this.save = window.ReefSave.load();
            this.taHero = 0;
            this.scene = "Settings";
            this.block = 0.2;
            window.ReefSound.play("die");
            return;
          }
          if (this.inRect(pos, cx + 40, cy + 70, 240, 56)) {
            this.scene = "Settings";
            this.block = 0.2;
            window.ReefSound.play("click");
          }
          break;
        }

        case "LevelDone": {
          if (this.inRect(pos, cx - 150, cy + 110, 300, 58)) {
            const next = this.level + 1;
            if (next >= N_LEVELS) {
              this.scene = "Victory";
            } else {
              this.begin(next);
            }
            window.ReefSound.play("click");
          }
          break;
        }

        case "GameOver": {
          if (this.inRect(pos, cx - 260, cy + 60, 240, 64)) {
            this.lives = 3;
            if (this.timeAttack) {
              this.score = 0;
              this.startLevel(0);
            } else if (this.endlessMode) {
              this.score = 0;
              this.endlessWave = 1;
              this.startLevel(0);
            } else {
              this.score = this.levelStart;
              this.startLevel(this.level);
            }
            window.ReefSound.play("click");
            return;
          }
          if (this.inRect(pos, cx + 20, cy + 60, 240, 64)) {
            this.flushSave();
            this.fish = [];
            this.endlessMode = false;
            this.timeAttack = false;
            this.scene = "Menu";
            this.block = 0.2;
            window.ReefSound.play("click");
          }
          break;
        }

        case "Victory": {
          if (this.inRect(pos, cx - 150, this.vh * 0.62, 300, 64)) {
            this.flushSave();
            this.endlessMode = false;
            this.timeAttack = false;
            this.scene = "Menu";
            this.block = 0.2;
            window.ReefSound.play("click");
          }
          break;
        }
      }
    }

    inRect(pos, x, y, w, h) {
      return pos.x >= x && pos.x <= x + w && pos.y >= y && pos.y <= y + h;
    }

    // --- RENDER PASSES ---
    render() {
      const ctx = this.ctx;
      const vw = this.vw;
      const vh = this.vh;
      const cx = vw / 2;

      ctx.save();
      ctx.clearRect(0, 0, vw, vh);

      if (this.shake > 0) {
        const sx = (Math.random() - 0.5) * this.shake * 18;
        const sy = (Math.random() - 0.5) * this.shake * 18;
        ctx.translate(sx, sy);
      }

      const theme = window.ReefThemes[this.theme % window.ReefThemes.length];
      const isDark = theme.dark;

      window.ReefBackgroundRenderer.draw(
        ctx,
        this.theme,
        vw,
        vh,
        this.t,
        this.floorY(),
        this.bubbles,
        this.p.pos,
        isDark
      );

      if (this.scene === "Play" || this.scene === "Paused" || this.scene === "LevelDone" || this.scene === "GameOver") {
        this.renderWorld(ctx);
        if (isDark) this.renderDarkVignette(ctx);
        this.renderHUD(ctx);
      }

      switch (this.scene) {
        case "Menu":
          this.renderMenu(ctx);
          break;
        case "Chapters":
          this.renderChapters(ctx);
          break;
        case "Story":
          this.renderStory(ctx);
          break;
        case "Paused":
          this.renderPaused(ctx);
          break;
        case "ReefGuide":
          this.renderReefGuide(ctx);
          break;
        case "Stats":
          this.renderStats(ctx);
          break;
        case "Settings":
          this.renderSettings(ctx);
          break;
        case "ConfirmReset":
          this.renderConfirmReset(ctx);
          break;
        case "LevelDone":
          this.renderLevelDone(ctx);
          break;
        case "GameOver":
          this.renderGameOver(ctx);
          break;
        case "Victory":
          this.renderVictory(ctx);
          break;
      }

      if (this.msg.life > 0) {
        ctx.save();
        ctx.font = "900 44px 'Plus Jakarta Sans', sans-serif";
        ctx.textAlign = "center";
        ctx.fillStyle = this.msg.color;
        ctx.shadowColor = "rgba(0, 0, 0, 0.8)";
        ctx.shadowBlur = 14;
        ctx.fillText(this.msg.text, cx, vh * 0.44);
        ctx.restore();
      }

      ctx.restore();
    }

    renderWorld(ctx) {
      // Giant Clams / Oysters
      for (const o of this.oysters) {
        const ph = o.t % 7;
        const open = ph > 4.2 ? Math.min(1, (ph - 4.2) * 4) * Math.min(1, (7 - ph) * 4) : 0;
        const oy = this.floorY() - 6;
        ctx.save();

        // Lower scalloped valve
        ctx.fillStyle = "#64748b";
        ctx.beginPath();
        ctx.ellipse(o.x, oy, 34, 13, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "#cbd5e1";
        ctx.lineWidth = 1.5;
        ctx.stroke();

        // Iridescent Tridacna mantle glow when opening
        if (open > 0.05) {
          ctx.fillStyle = "#0ea5e9";
          ctx.beginPath();
          ctx.ellipse(o.x, oy - 3, 28, 7 * open, 0, 0, Math.PI * 2);
          ctx.fill();

          if (o.pearl) {
            const pg = ctx.createRadialGradient(o.x - 3, oy - 13, 1, o.x, oy - 10, 12);
            pg.addColorStop(0, "#ffffff");
            pg.addColorStop(0.6, "#f8fafc");
            pg.addColorStop(1, "#cbd5e1");
            ctx.fillStyle = pg;
            ctx.shadowColor = "rgba(255, 255, 255, 0.9)";
            ctx.shadowBlur = 12;
            ctx.beginPath();
            ctx.arc(o.x, oy - 10, 10, 0, Math.PI * 2);
            ctx.fill();
            ctx.shadowBlur = 0;
          }
        }

        // Hinged upper valve
        ctx.fillStyle = "#94a3b8";
        ctx.beginPath();
        ctx.ellipse(o.x, oy - 4 - open * 16, 32, 10, -open * 0.2, Math.PI, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Naval Sea Mines
      for (const mn of this.mines) {
        ctx.save();
        const wob = Math.sin(this.t * 2 + mn.pos.x) * 3;
        const my = mn.pos.y + wob;

        ctx.strokeStyle = "#475569";
        ctx.lineWidth = 4;
        for (let k = 0; k < 8; k++) {
          const a = (k * Math.PI) / 4;
          ctx.beginPath();
          ctx.moveTo(mn.pos.x, my);
          ctx.lineTo(mn.pos.x + Math.cos(a) * 29, my + Math.sin(a) * 29);
          ctx.stroke();
        }

        const mg = ctx.createRadialGradient(mn.pos.x - 7, my - 7, 3, mn.pos.x, my, 22);
        mg.addColorStop(0, "#64748b");
        mg.addColorStop(1, "#1e293b");
        ctx.fillStyle = mg;
        ctx.beginPath();
        ctx.arc(mn.pos.x, my, 21, 0, Math.PI * 2);
        ctx.fill();

        const blink = Math.sin(this.t * 7) > 0;
        ctx.fillStyle = blink ? "#ef4444" : "#7f1d1d";
        if (blink) {
          ctx.shadowColor = "#ef4444";
          ctx.shadowBlur = 12;
        }
        ctx.beginPath();
        ctx.arc(mn.pos.x, my - 10, 4.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Vector Pickups inside glowing bubbles
      for (const k of this.pickups) {
        ctx.save();
        ctx.translate(k.pos.x, k.pos.y);

        const bg = ctx.createRadialGradient(0, 0, 6, 0, 0, 26);
        bg.addColorStop(0, "rgba(255, 255, 255, 0.25)");
        bg.addColorStop(1, "rgba(56, 189, 248, 0.08)");
        ctx.fillStyle = bg;
        ctx.beginPath();
        ctx.arc(0, 0, 24, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "rgba(255, 255, 255, 0.75)";
        ctx.lineWidth = 1.8;
        ctx.stroke();

        this.drawPickupIcon(ctx, k.kind);
        ctx.restore();
      }

      // Translucent Bioluminescent Jellyfish
      for (const j of this.jellies) {
        ctx.save();
        const pulse = Math.sin(j.ph * 3) * 0.14;
        const r = 24 * (1 + pulse);

        const jg = ctx.createRadialGradient(j.pos.x, j.pos.y - 6, 3, j.pos.x, j.pos.y, r * 1.1);
        jg.addColorStop(0, "rgba(251, 207, 232, 0.85)");
        jg.addColorStop(0.6, "rgba(244, 114, 182, 0.55)");
        jg.addColorStop(1, "rgba(219, 39, 119, 0.2)");
        ctx.fillStyle = jg;
        ctx.beginPath();
        ctx.arc(j.pos.x, j.pos.y, r, Math.PI, Math.PI * 2);
        ctx.quadraticCurveTo(j.pos.x, j.pos.y + 5, j.pos.x - r, j.pos.y);
        ctx.fill();

        ctx.strokeStyle = "rgba(249, 168, 212, 0.78)";
        ctx.lineWidth = 2;
        for (let i = -2; i <= 2; i++) {
          ctx.beginPath();
          ctx.moveTo(j.pos.x + i * 7, j.pos.y + 1);
          ctx.quadraticCurveTo(
            j.pos.x + i * 7 + Math.sin(this.t * 4 + i) * 9,
            j.pos.y + 24,
            j.pos.x + i * 7 + Math.cos(this.t * 3 + i) * 5,
            j.pos.y + 46
          );
          ctx.stroke();
        }
        ctx.restore();
      }

      // Active Fish
      for (const f of this.fish) {
        const s = window.ReefSpecies[f.sp];
        window.FishRenderer.draw(
          ctx,
          f.pos.x,
          f.pos.y,
          f.dir,
          (f.vel.y / (Math.abs(f.vel.x) + 100)) * 0.6,
          f.phase,
          f.mouth,
          s,
          s.len,
          { tint: this.freeze > 0 && !s.ambient ? "rgba(56, 189, 248, 0.42)" : null }
        );

        if (f.stun > 0 || f.confused > 0) {
          ctx.save();
          ctx.fillStyle = f.stun > 0 ? "#38bdf8" : "#c084fc";
          ctx.font = "bold 18px 'Plus Jakarta Sans', sans-serif";
          ctx.textAlign = "center";
          ctx.fillText(f.stun > 0 ? "⚡" : "?", f.pos.x + Math.sin(this.t * 7) * 14, f.pos.y - s.len * 0.36);
          ctx.restore();
        }
      }

      // Boss
      if (this.boss) {
        const b = this.boss;
        const bsp = window.ReefSpecies[b.kind === 1 ? 31 : 32];
        const shakeX = b.state === 1 ? Math.sin(this.t * 60) * 5 : 0;
        window.FishRenderer.draw(
          ctx,
          b.pos.x + shakeX,
          b.pos.y,
          b.dir,
          (b.vel.y / (Math.abs(b.vel.x) + 150)) * 0.5,
          b.phase,
          b.mouth,
          bsp,
          bsp.len,
          { tint: b.flash > 0 ? "rgba(239, 68, 68, 0.6)" : null }
        );

        if (b.state === 1) {
          ctx.font = "900 44px 'Plus Jakarta Sans', sans-serif";
          ctx.textAlign = "center";
          ctx.fillStyle = "#ef4444";
          ctx.fillText("!", b.pos.x, b.pos.y - bsp.len * 0.4);
        }
      }

      // Player Fish (Luyu, Rhea, or Bramble with true hero species styling)
      if (this.p.dead <= 0) {
        const p = this.p;
        const hero = window.ReefHeroes[this.hero];
        const heroSp = {
          name: hero.name,
          len: plen(p.tier),
          hRatio: hero.hRatio || 0.56,
          body: hero.bodyColor,
          belly: hero.bellyColor,
          fin: hero.finColor,
          stripe: hero.stripeColor,
          patternType: hero.patternType || "anemonefish",
        };

        if (p.dash > 0 || p.speed > 0 || this.chompLvl > 0) {
          ctx.save();
          ctx.strokeStyle = p.dash > 0 ? "rgba(250, 204, 21, 0.55)" : "rgba(56, 189, 248, 0.45)";
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.arc(p.pos.x, p.pos.y, heroSp.len * 0.56, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }

        const blink = p.invuln > 0 && Math.sin(this.t * 18) > 0;
        window.FishRenderer.draw(
          ctx,
          p.pos.x,
          p.pos.y,
          p.dir,
          p.tilt,
          p.phase,
          p.mouth,
          heroSp,
          heroSp.len,
          {
            alpha: blink ? 0.45 : 1,
            tint: p.sick > 0 ? "rgba(74, 222, 128, 0.5)" : p.stung > 0 ? "rgba(244, 114, 182, 0.5)" : null,
          }
        );
      }

      // Floating particles & text
      for (const pt of this.parts) {
        ctx.fillStyle = pt.color;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, Math.max(0.5, pt.size * (pt.life / pt.max)), 0, Math.PI * 2);
        ctx.fill();
      }

      for (const r of this.rings) {
        ctx.strokeStyle = r.color;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(r.x, r.y, r.r, 0, Math.PI * 2);
        ctx.stroke();
      }

      for (const t of this.texts) {
        ctx.save();
        ctx.font = `bold ${t.size}px 'Plus Jakarta Sans', sans-serif`;
        ctx.textAlign = "center";
        ctx.fillStyle = t.color;
        ctx.shadowColor = "rgba(0, 0, 0, 0.65)";
        ctx.shadowBlur = 6;
        ctx.fillText(t.text, t.x, t.y);
        ctx.restore();
      }

      // Off-screen predator warnings
      for (const f of this.fish) {
        const s = window.ReefSpecies[f.sp];
        if (s.tier > this.p.tier && !s.ambient && (f.pos.x < 0 || f.pos.x > this.vw) && f.age < 6) {
          const wx = f.pos.x < 0 ? 36 : this.vw - 36;
          ctx.save();
          ctx.fillStyle = "#ef4444";
          ctx.beginPath();
          ctx.arc(wx, f.pos.y, 20, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = "#ffffff";
          ctx.lineWidth = 2;
          ctx.stroke();
          ctx.fillStyle = "#ffffff";
          ctx.font = "900 22px 'Plus Jakarta Sans', sans-serif";
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText("!", wx, f.pos.y + 1);
          ctx.restore();
        }
      }
    }

    drawPickupIcon(ctx, kind) {
      if (kind === 0) {
        // Faceted Diamond
        ctx.fillStyle = "#38bdf8";
        ctx.beginPath();
        ctx.moveTo(0, -11);
        ctx.lineTo(11, -2);
        ctx.lineTo(0, 12);
        ctx.lineTo(-11, -2);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = "#e0f2fe";
        ctx.lineWidth = 1.5;
        ctx.stroke();
      } else if (kind === 1) {
        // 5-point Starfish
        ctx.fillStyle = "#facc15";
        ctx.beginPath();
        for (let i = 0; i < 10; i++) {
          const r = i % 2 === 0 ? 12 : 5;
          const a = (i * Math.PI) / 5 - Math.PI / 2;
          const x = Math.cos(a) * r;
          const y = Math.sin(a) * r;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.closePath();
        ctx.fill();
      } else if (kind === 2) {
        // Speed Lightning Bolt
        ctx.fillStyle = "#4ade80";
        ctx.beginPath();
        ctx.moveTo(3, -12);
        ctx.lineTo(-7, 1);
        ctx.lineTo(-1, 1);
        ctx.lineTo(-4, 12);
        ctx.lineTo(8, -2);
        ctx.lineTo(1, -2);
        ctx.closePath();
        ctx.fill();
      } else if (kind === 3) {
        // Ruby Heart
        ctx.fillStyle = "#f43f5e";
        ctx.beginPath();
        ctx.moveTo(0, 10);
        ctx.bezierCurveTo(-14, 1, -12, -11, 0, -5);
        ctx.bezierCurveTo(12, -11, 14, 1, 0, 10);
        ctx.fill();
      } else {
        // Freeze Snowflake
        ctx.strokeStyle = "#e0f2fe";
        ctx.lineWidth = 2.2;
        for (let i = 0; i < 3; i++) {
          const a = (i * Math.PI) / 3;
          ctx.beginPath();
          ctx.moveTo(-Math.cos(a) * 10, -Math.sin(a) * 10);
          ctx.lineTo(Math.cos(a) * 10, Math.sin(a) * 10);
          ctx.stroke();
        }
      }
    }

    renderDarkVignette(ctx) {
      ctx.save();
      const pos = this.p.pos;
      const r = 185 + this.p.tier * 45;

      const grad = ctx.createRadialGradient(pos.x, pos.y, r * 0.4, pos.x, pos.y, r);
      grad.addColorStop(0, "rgba(0, 0, 0, 0)");
      grad.addColorStop(1, "rgba(2, 6, 23, 0.96)");

      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, this.vw, this.vh);
      ctx.restore();
    }

    renderHUD(ctx) {
      ctx.save();
      this.drawOceanPanel(ctx, 0, 0, this.vw, HUD_H, false);

      // Vector Heart + Lives
      ctx.save();
      ctx.translate(32, 36);
      ctx.fillStyle = "#f43f5e";
      ctx.beginPath();
      ctx.moveTo(0, 11);
      ctx.bezierCurveTo(-15, 1, -13, -12, 0, -5);
      ctx.bezierCurveTo(13, -12, 15, 1, 0, 11);
      ctx.fill();
      ctx.restore();

      ctx.font = "800 24px 'Plus Jakarta Sans', sans-serif";
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      ctx.fillStyle = "#ffffff";
      ctx.fillText(`x${Math.max(0, this.lives)}`, 54, 38);

      // Growth meter with Tier milestones
      const gw = Math.min(360, this.vw * 0.28);
      const x0 = 135;
      const frac = Math.min(1, this.p.growth / GOAL);

      ctx.font = "700 12px 'Plus Jakarta Sans', sans-serif";
      ctx.fillStyle = "#bae6fd";
      ctx.fillText(`${window.ReefHeroes[this.hero].name.toUpperCase()} · TIER ${this.p.tier}`, x0, 22);

      ctx.fillStyle = "rgba(15, 23, 42, 0.85)";
      ctx.fillRect(x0, 36, gw, 16);

      const barGrad = ctx.createLinearGradient(x0, 0, x0 + gw, 0);
      barGrad.addColorStop(0, "#22c55e");
      barGrad.addColorStop(0.6, "#38bdf8");
      barGrad.addColorStop(1, "#facc15");
      ctx.fillStyle = barGrad;
      ctx.fillRect(x0 + 2, 38, Math.max(0, (gw - 4) * frac), 12);

      // T2 & T3 milestone markers
      [T2 / GOAL, T3 / GOAL].forEach((m) => {
        const mx = x0 + m * gw;
        ctx.fillStyle = "#fef08a";
        ctx.fillRect(mx - 1, 34, 2, 20);
      });

      ctx.strokeStyle = "rgba(148, 163, 184, 0.7)";
      ctx.lineWidth = 1.5;
      ctx.strokeRect(x0, 36, gw, 16);

      // CHOMP combo circles
      const letters = ["C", "H", "O", "M", "P"];
      const startX = x0 + gw + 28;
      for (let i = 0; i < 5; i++) {
        const lit = i < this.chomp;
        ctx.fillStyle = lit ? "#facc15" : "rgba(51, 65, 85, 0.85)";
        ctx.beginPath();
        ctx.arc(startX + i * 30 + 12, 36, 12.5, 0, Math.PI * 2);
        ctx.fill();
        if (lit) {
          ctx.strokeStyle = "#fef08a";
          ctx.lineWidth = 1.5;
          ctx.stroke();
        }

        ctx.fillStyle = lit ? "#451a03" : "#cbd5e1";
        ctx.font = "800 15px 'Plus Jakarta Sans', sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(letters[i], startX + i * 30 + 12, 37);
      }

      if (this.chompLvl > 0) {
        ctx.fillStyle = "#facc15";
        ctx.font = "800 13px 'Plus Jakarta Sans', sans-serif";
        ctx.fillText(`FRENZY x${this.chompLvl + 1}`, startX + 72, 60);
      }

      // Score
      ctx.textAlign = "right";
      ctx.textBaseline = "alphabetic";
      ctx.font = "800 32px 'Plus Jakarta Sans', sans-serif";
      ctx.fillStyle = "#ffffff";
      ctx.fillText(`${this.score}`, this.vw - 86, 52);
      ctx.font = "700 12px 'Plus Jakarta Sans', sans-serif";
      ctx.fillStyle = "#fef08a";
      ctx.fillText("SCORE", this.vw - 86, 22);

      // Pause button
      this.drawOceanPanel(ctx, this.vw - 64, 8, 54, 54, true);
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(this.vw - 46, 22, 6.5, 26);
      ctx.fillRect(this.vw - 33, 22, 6.5, 26);

      // Timed level or Boss health
      const l = this.curLevel();
      if (l.timed > 0) {
        const sec = Math.ceil(this.timer);
        ctx.font = "900 34px 'Plus Jakarta Sans', sans-serif";
        ctx.textAlign = "center";
        ctx.fillStyle = sec <= 10 ? "#ef4444" : "#ffffff";
        ctx.fillText(`${Math.floor(sec / 60)}:${(sec % 60).toString().padStart(2, "0")}`, this.vw / 2, HUD_H + 40);
      }

      if (this.boss) {
        const bw = 380;
        const bx = this.vw / 2 - bw / 2;
        ctx.fillStyle = "#0f172a";
        ctx.fillRect(bx, HUD_H + 18, bw, 16);
        ctx.fillStyle = "#ef4444";
        ctx.fillRect(bx + 2, HUD_H + 20, (bw - 4) * (this.boss.hp / this.boss.maxhp), 12);
        ctx.strokeStyle = "#ffffff";
        ctx.strokeRect(bx, HUD_H + 18, bw, 16);
      }

      // Ability trigger circular button
      const c = { x: this.vw - 84, y: this.vh - 84 };
      const r = 50;
      const full = this.ability >= 1;

      ctx.fillStyle = full ? "rgba(14, 165, 233, 0.3)" : "rgba(15, 23, 42, 0.6)";
      ctx.beginPath();
      ctx.arc(c.x, c.y, r + 4, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = full ? "#38bdf8" : "rgba(255, 255, 255, 0.45)";
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.arc(c.x, c.y, r, -Math.PI / 2, -Math.PI / 2 + this.ability * Math.PI * 2);
      ctx.stroke();

      ctx.font = "900 18px 'Plus Jakarta Sans', sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = full ? "#fde047" : "#ffffff";
      ctx.fillText(window.ReefHeroes[this.hero].ability, c.x, c.y);

      ctx.restore();
    }

    drawOceanPanel(ctx, x, y, w, h, goldBorder = true) {
      ctx.save();
      const grad = ctx.createLinearGradient(x, y, x, y + h);
      grad.addColorStop(0, "rgba(12, 36, 68, 0.88)");
      grad.addColorStop(1, "rgba(6, 20, 42, 0.92)");
      ctx.fillStyle = grad;
      ctx.fillRect(x, y, w, h);

      ctx.strokeStyle = goldBorder ? "#ca8a04" : "rgba(56, 189, 248, 0.45)";
      ctx.lineWidth = goldBorder ? 2.2 : 1.5;
      ctx.strokeRect(x, y, w, h);
      ctx.restore();
    }

    drawButton(ctx, label, x, y, w, h, hover = false) {
      ctx.save();
      this.drawOceanPanel(ctx, x, y, w, h, true);
      if (hover) {
        ctx.fillStyle = "rgba(56, 189, 248, 0.22)";
        ctx.fillRect(x, y, w, h);
      }
      ctx.font = `800 ${Math.min(24, h * 0.48)}px 'Plus Jakarta Sans', sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = hover ? "#fde047" : "#ffffff";
      ctx.fillText(label, x + w / 2, y + h / 2 + 1);
      ctx.restore();
    }

    renderMenu(ctx) {
      const cx = this.vw / 2;

      for (const f of this.fish) {
        const s = window.ReefSpecies[f.sp];
        window.FishRenderer.draw(ctx, f.pos.x, f.pos.y, f.dir, 0, f.phase, 0, s, s.len);
      }

      ctx.save();
      ctx.font = "900 82px 'Plus Jakarta Sans', sans-serif";
      ctx.textAlign = "center";
      const titleGrad = ctx.createLinearGradient(cx - 260, 40, cx + 260, 120);
      titleGrad.addColorStop(0, "#fef08a");
      titleGrad.addColorStop(0.5, "#facc15");
      titleGrad.addColorStop(1, "#38bdf8");
      ctx.fillStyle = titleGrad;
      ctx.shadowColor = "rgba(0, 0, 0, 0.85)";
      ctx.shadowBlur = 18;
      ctx.fillText("REEF RAMPAGE", cx, 112);

      ctx.font = "700 22px 'Plus Jakarta Sans', sans-serif";
      ctx.fillStyle = "#e0f2fe";
      ctx.shadowBlur = 8;
      ctx.fillText("Eat. Grow. Rule the Maldivian Coral Reef.", cx, 152);
      ctx.restore();

      // Hero showcases (Luyu, Rhea, Bramble rendered with distinct species forms)
      for (let i = 0; i < 3; i++) {
        const h = window.ReefHeroes[i];
        const hx = cx - 150 + i * 150;
        const hy = 205 + Math.sin(this.t * 3 + i) * 5;
        const dummySp = {
          name: h.name,
          len: 54,
          hRatio: h.hRatio,
          body: h.bodyColor,
          belly: h.bellyColor,
          fin: h.finColor,
          stripe: h.stripeColor,
          patternType: h.patternType,
        };
        window.FishRenderer.draw(ctx, hx, hy, 1, 0, this.t * 5 + i, 0, dummySp, dummySp.len);

        ctx.save();
        ctx.font = "700 13px 'Plus Jakarta Sans', sans-serif";
        ctx.textAlign = "center";
        ctx.fillStyle = i === this.taHero ? "#fde047" : "#bae6fd";
        ctx.fillText(h.name, hx, hy + 34);
        ctx.restore();
      }

      const bw = 340;
      const bh = 48;
      let y = 266;

      if (this.save.storyFurthest > 0 || this.save.storyCleared !== 0) {
        this.drawButton(ctx, "CONTINUE", cx - bw / 2, y, bw, bh, this.inRect(this.mousePos, cx - bw / 2, y, bw, bh));
        y += 54;
      }

      this.drawButton(ctx, "PLAY STORY", cx - bw / 2, y, bw, bh, this.inRect(this.mousePos, cx - bw / 2, y, bw, bh));
      y += 54;

      this.drawButton(ctx, "CHAPTERS", cx - bw / 2, y, bw, bh, this.inRect(this.mousePos, cx - bw / 2, y, bw, bh));
      y += 54;

      this.drawButton(ctx, "ENDLESS REEF", cx - bw / 2, y, bw, bh, this.inRect(this.mousePos, cx - bw / 2, y, bw, bh));
      y += 54;

      this.drawButton(ctx, "TIME ATTACK", cx - bw / 2, y, bw, bh, this.inRect(this.mousePos, cx - bw / 2, y, bw, bh));
      y += 54;

      const third = (bw - 20) / 3;
      this.drawButton(ctx, "GUIDE", cx - bw / 2, y, third, bh, this.inRect(this.mousePos, cx - bw / 2, y, third, bh));
      this.drawButton(
        ctx,
        "STATS",
        cx - bw / 2 + third + 10,
        y,
        third,
        bh,
        this.inRect(this.mousePos, cx - bw / 2 + third + 10, y, third, bh)
      );
      this.drawButton(
        ctx,
        "SETTINGS",
        cx - bw / 2 + (third + 10) * 2,
        y,
        third,
        bh,
        this.inRect(this.mousePos, cx - bw / 2 + (third + 10) * 2, y, third, bh)
      );
      y += 56;

      this.drawButton(ctx, "<", cx - bw / 2, y, 52, 42, this.inRect(this.mousePos, cx - bw / 2, y, 52, 42));
      this.drawButton(ctx, ">", cx + bw / 2 - 52, y, 52, 42, this.inRect(this.mousePos, cx + bw / 2 - 52, y, 52, 42));

      ctx.save();
      ctx.font = "bold 20px 'Plus Jakarta Sans', sans-serif";
      ctx.textAlign = "center";
      ctx.fillStyle = "#ffffff";
      ctx.fillText(`${window.ReefHeroes[this.taHero].name} (${window.ReefHeroes[this.taHero].ability})`, cx, y + 22);
      ctx.font = "13px 'Plus Jakarta Sans', sans-serif";
      ctx.fillStyle = "#93c5fd";
      ctx.fillText("Active Hero for Endless & Time Attack", cx, y + 40);
      ctx.restore();
    }

    renderChapters(ctx) {
      const cx = this.vw / 2;
      ctx.save();
      ctx.font = "bold 56px 'Plus Jakarta Sans', sans-serif";
      ctx.textAlign = "center";
      ctx.fillStyle = "#facc15";
      ctx.fillText("CHAPTERS", cx, 80);

      const cols = 4;
      const bw = 290;
      const bh = 64;
      const gap = 16;
      const totalW = cols * bw + (cols - 1) * gap;
      const x0 = cx - totalW / 2;

      for (let i = 0; i < N_LEVELS; i++) {
        const l = window.ReefLevels[i];
        const rx = x0 + (i % cols) * (bw + gap);
        const ry = 130 + Math.floor(i / cols) * (bh + gap + 28);
        const unlocked = i <= this.save.storyFurthest;
        const stars = this.save.levelStars[i] || 0;
        const starStr = stars > 0 ? " " + "★".repeat(stars) : "";

        const label = unlocked ? `${i + 1}. ${l.name}${starStr}` : `${i + 1}. Locked`;
        this.drawButton(ctx, label, rx, ry, bw, bh, unlocked && this.inRect(this.mousePos, rx, ry, bw, bh));

        ctx.font = "14px 'Plus Jakarta Sans', sans-serif";
        ctx.fillStyle = "#bae6fd";
        ctx.textAlign = "center";
        const tag = !unlocked ? "—" : l.boss > 0 ? "BOSS" : l.timed > 0 ? "BONUS" : "";
        const best = this.save.levelBest[i] || 0;
        ctx.fillText(best > 0 ? `Best: ${best} ${tag}` : `${window.ReefHeroes[l.hero].name} ${tag}`, rx + bw / 2, ry + bh + 18);
      }

      this.drawButton(ctx, "BACK", cx - 120, this.vh - 90, 240, 56, this.inRect(this.mousePos, cx - 120, this.vh - 90, 240, 56));
      ctx.restore();
    }

    renderStory(ctx) {
      const cx = this.vw / 2;
      const l = this.curLevel();
      const parts = (l.story || "").split("|");
      const title = parts[0] || l.name;
      const body = parts[1] || "";

      ctx.save();
      const pw = Math.min(940, this.vw * 0.85);
      const ph = this.vh - 180;
      const px = cx - pw / 2;
      const py = 90;

      ctx.fillStyle = "rgba(10, 24, 48, 0.94)";
      ctx.fillRect(px, py, pw, ph);
      ctx.strokeStyle = "#ca8a04";
      ctx.lineWidth = 4;
      ctx.strokeRect(px, py, pw, ph);

      ctx.font = "900 42px 'Plus Jakarta Sans', sans-serif";
      ctx.textAlign = "center";
      ctx.fillStyle = "#facc15";
      ctx.fillText(title, cx, py + 65);

      const h = window.ReefHeroes[l.hero || 0];
      const dummySp = {
        name: h.name,
        len: 112,
        hRatio: h.hRatio,
        body: h.bodyColor,
        belly: h.bellyColor,
        fin: h.finColor,
        stripe: h.stripeColor,
        patternType: h.patternType,
      };
      window.FishRenderer.draw(ctx, cx, py + 152, 1, 0, this.t * 5, 0, dummySp, dummySp.len);

      ctx.font = "bold 22px 'Plus Jakarta Sans', sans-serif";
      ctx.fillStyle = "#38bdf8";
      ctx.fillText(`${h.name} ${h.title}  ·  Ability: ${h.ability}`, cx, py + 230);

      ctx.font = "20px 'Plus Jakarta Sans', sans-serif";
      ctx.fillStyle = "#ffffff";
      const words = body.split(" ");
      let line = "";
      let ly = py + 275;
      for (const w of words) {
        const test = line + w + " ";
        if (ctx.measureText(test).width > pw - 80) {
          ctx.fillText(line, cx, ly);
          line = w + " ";
          ly += 32;
        } else {
          line = test;
        }
      }
      if (line) ctx.fillText(line, cx, ly);

      ctx.font = "bold 22px 'Plus Jakarta Sans', sans-serif";
      ctx.fillStyle = "#fde047";
      ctx.fillText("Click anywhere to begin your swim", cx, py + ph - 26);
      ctx.restore();
    }

    renderPaused(ctx) {
      const cx = this.vw / 2;
      const cy = this.vh / 2;
      ctx.save();
      ctx.fillStyle = "rgba(0, 0, 0, 0.65)";
      ctx.fillRect(0, 0, this.vw, this.vh);

      const pw = 420;
      const ph = 420;
      ctx.fillStyle = "#0f172a";
      ctx.fillRect(cx - pw / 2, cy - ph / 2, pw, ph);
      ctx.strokeStyle = "#ca8a04";
      ctx.lineWidth = 3.5;
      ctx.strokeRect(cx - pw / 2, cy - ph / 2, pw, ph);

      ctx.font = "bold 44px 'Plus Jakarta Sans', sans-serif";
      ctx.textAlign = "center";
      ctx.fillStyle = "#ffffff";
      ctx.fillText("PAUSED", cx, cy - 140);

      const bw = 300;
      const bh = 50;
      let py = cy - 90;
      this.drawButton(ctx, "RESUME", cx - bw / 2, py, bw, bh, this.inRect(this.mousePos, cx - bw / 2, py, bw, bh));
      py += 58;
      this.drawButton(ctx, "REEF GUIDE", cx - bw / 2, py, bw, bh, this.inRect(this.mousePos, cx - bw / 2, py, bw, bh));
      py += 58;
      this.drawButton(ctx, "STATS", cx - bw / 2, py, bw, bh, this.inRect(this.mousePos, cx - bw / 2, py, bw, bh));
      py += 58;
      this.drawButton(ctx, "SETTINGS", cx - bw / 2, py, bw, bh, this.inRect(this.mousePos, cx - bw / 2, py, bw, bh));
      py += 58;
      this.drawButton(ctx, "MAIN MENU", cx - bw / 2, py, bw, bh, this.inRect(this.mousePos, cx - bw / 2, py, bw, bh));

      ctx.restore();
    }

    renderReefGuide(ctx) {
      const cx = this.vw / 2;
      ctx.save();
      ctx.fillStyle = "rgba(8, 20, 42, 0.95)";
      ctx.fillRect(0, 0, this.vw, this.vh);

      ctx.font = "900 44px 'Plus Jakarta Sans', sans-serif";
      ctx.textAlign = "center";
      ctx.fillStyle = "#facc15";
      ctx.fillText("MALDIVIAN REEF GUIDE", cx, 58);

      const discoveredCount = window.ReefSpecies.filter((_, i) => (this.save.discovered & (1n << BigInt(i))) !== 0n).length;
      ctx.font = "600 17px 'Plus Jakarta Sans', sans-serif";
      ctx.fillStyle = "#93c5fd";
      ctx.fillText(
        `${discoveredCount} of ${SPECIES_COUNT} Maldivian Species Catalogued (Page ${this.guidePage + 1}/${GUIDE_PAGES})`,
        cx,
        88
      );

      const cols = 3;
      const cardW = 380;
      const cardH = 88;
      const gap = 16;
      const startX = cx - (cols * cardW + (cols - 1) * gap) / 2;
      const startIdx = this.guidePage * GUIDE_PER_PAGE;
      const endIdx = Math.min(SPECIES_COUNT, startIdx + GUIDE_PER_PAGE);

      for (let i = startIdx; i < endIdx; i++) {
        const s = window.ReefSpecies[i];
        const known = (this.save.discovered & (1n << BigInt(i))) !== 0n;
        const local = i - startIdx;
        const col = local % cols;
        const row = Math.floor(local / cols);
        const rx = startX + col * (cardW + gap);
        const ry = 122 + row * (cardH + gap);

        const selected = this.selectedSpecies === i;
        ctx.fillStyle = selected ? "#1e3a8a" : known ? "#1e293b" : "#0f172a";
        ctx.fillRect(rx, ry, cardW, cardH);
        ctx.strokeStyle = selected ? "#facc15" : known ? "#38bdf8" : "#334155";
        ctx.lineWidth = selected ? 2.5 : 1.5;
        ctx.strokeRect(rx, ry, cardW, cardH);

        if (known) {
          window.FishRenderer.draw(ctx, rx + 46, ry + cardH / 2, 1, 0, this.t * 4 + i, 0, s, 42);

          ctx.textAlign = "left";
          ctx.font = "700 15px 'Plus Jakarta Sans', sans-serif";
          ctx.fillStyle = "#ffffff";
          ctx.fillText(s.name, rx + 92, ry + 26);

          ctx.font = "italic 13px 'Plus Jakarta Sans', sans-serif";
          ctx.fillStyle = "#93c5fd";
          ctx.fillText(s.scientific, rx + 92, ry + 46);

          ctx.font = "12px 'Plus Jakarta Sans', sans-serif";
          ctx.fillStyle = s.poison ? "#86efac" : s.ambient ? "#fde047" : "#cbd5e1";
          const tag = s.poison ? "TOXIC" : s.ambient ? "PEACEFUL" : `T${s.tier}`;
          ctx.fillText(`Dhivehi: ${s.dhivehi} · ${tag} · Eaten: ${this.save.speciesEaten[i] || 0}`, rx + 92, ry + 68);
        } else {
          ctx.textAlign = "center";
          ctx.font = "15px 'Plus Jakarta Sans', sans-serif";
          ctx.fillStyle = "#64748b";
          ctx.fillText(`#${i + 1} Undiscovered Maldivian Species`, rx + cardW / 2, ry + cardH / 2 + 5);
        }
      }

      if (this.selectedSpecies >= 0 && window.ReefSpecies[this.selectedSpecies]) {
        const sel = window.ReefSpecies[this.selectedSpecies];
        ctx.fillStyle = "rgba(15, 23, 42, 0.92)";
        ctx.fillRect(startX, this.vh - 134, cols * cardW + (cols - 1) * gap, 44);
        ctx.strokeStyle = "#facc15";
        ctx.lineWidth = 1.5;
        ctx.strokeRect(startX, this.vh - 134, cols * cardW + (cols - 1) * gap, 44);
        ctx.textAlign = "center";
        ctx.font = "15px 'Plus Jakarta Sans', sans-serif";
        ctx.fillStyle = "#fef08a";
        ctx.fillText(`${sel.name}: ${sel.desc}`, cx, this.vh - 107);
      }

      this.drawButton(ctx, "< PREV", cx - 320, this.vh - 78, 150, 48, this.inRect(this.mousePos, cx - 320, this.vh - 78, 150, 48));
      this.drawButton(ctx, "BACK", cx - 120, this.vh - 78, 240, 48, this.inRect(this.mousePos, cx - 120, this.vh - 78, 240, 48));
      this.drawButton(ctx, "NEXT >", cx + 170, this.vh - 78, 150, 48, this.inRect(this.mousePos, cx + 170, this.vh - 78, 150, 48));
      ctx.restore();
    }

    renderStats(ctx) {
      const cx = this.vw / 2;
      ctx.save();
      ctx.fillStyle = "rgba(8, 20, 42, 0.95)";
      ctx.fillRect(0, 0, this.vw, this.vh);

      ctx.font = "bold 52px 'Plus Jakarta Sans', sans-serif";
      ctx.textAlign = "center";
      ctx.fillStyle = "#facc15";
      ctx.fillText("LIFETIME STATS & RECORDS", cx, 80);

      ctx.textAlign = "left";
      ctx.font = "24px 'Plus Jakarta Sans', sans-serif";
      ctx.fillStyle = "#ffffff";
      let y = 140;
      ctx.fillText(`Fish Eaten: ${this.save.fishEaten}`, cx - 380, y);
      y += 36;
      ctx.fillText(`Bosses Beaten: ${this.save.bossesBeaten}`, cx - 380, y);
      y += 36;
      ctx.fillText(`Play Time: ${Math.floor(this.save.playTime / 60)} minutes`, cx - 380, y);
      y += 50;

      ctx.fillStyle = "#fde047";
      ctx.font = "bold 24px 'Plus Jakarta Sans', sans-serif";
      ctx.fillText("Time Attack Top 5", cx - 380, y);
      ctx.fillText("Endless Reef Top 5", cx + 40, y);
      y += 32;

      ctx.font = "20px 'Plus Jakarta Sans', sans-serif";
      ctx.fillStyle = "#e2e8f0";
      for (let i = 0; i < N_BOARD; i++) {
        const ta = this.save.taBoard[i];
        const en = this.save.endlessBoard[i];
        ctx.fillText(ta ? `${i + 1}. ${ta.score} pts` : `${i + 1}. —`, cx - 380, y + i * 28);
        ctx.fillText(en ? `${i + 1}. ${en.score} pts` : `${i + 1}. —`, cx + 40, y + i * 28);
      }

      this.drawButton(ctx, "BACK", cx - 120, this.vh - 90, 240, 54, this.inRect(this.mousePos, cx - 120, this.vh - 90, 240, 54));
      ctx.restore();
    }

    renderSettings(ctx) {
      const cx = this.vw / 2;
      const cy = this.vh / 2;
      ctx.save();
      ctx.fillStyle = "rgba(8, 20, 42, 0.95)";
      ctx.fillRect(0, 0, this.vw, this.vh);

      ctx.font = "bold 52px 'Plus Jakarta Sans', sans-serif";
      ctx.textAlign = "center";
      ctx.fillStyle = "#facc15";
      ctx.fillText("SETTINGS", cx, cy - 180);

      const bw = 400;
      const bh = 50;
      let py = cy - 110;

      this.drawButton(ctx, this.save.sound ? "SOUND: ON" : "SOUND: OFF", cx - bw / 2, py, bw, bh, this.inRect(this.mousePos, cx - bw / 2, py, bw, bh));
      py += 58;

      this.drawButton(ctx, this.save.music ? "OCEAN AMBIENT: ON" : "OCEAN AMBIENT: OFF", cx - bw / 2, py, bw, bh, this.inRect(this.mousePos, cx - bw / 2, py, bw, bh));
      py += 58;

      this.drawButton(ctx, "-", cx - bw / 2, py, 70, bh, this.inRect(this.mousePos, cx - bw / 2, py, 70, bh));
      this.drawButton(ctx, "+", cx + bw / 2 - 70, py, 70, bh, this.inRect(this.mousePos, cx + bw / 2 - 70, py, 70, bh));
      ctx.font = "bold 24px 'Plus Jakarta Sans', sans-serif";
      ctx.fillStyle = "#ffffff";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(`VOLUME: ${this.save.volume}%`, cx, py + bh / 2);
      py += 58;

      this.drawButton(ctx, this.save.vibrate ? "VIBRATION: ON" : "VIBRATION: OFF", cx - bw / 2, py, bw, bh, this.inRect(this.mousePos, cx - bw / 2, py, bw, bh));
      py += 70;

      this.drawButton(ctx, "RESET SAVE DATA", cx - bw / 2, py, bw, bh, this.inRect(this.mousePos, cx - bw / 2, py, bw, bh));
      py += 70;

      this.drawButton(ctx, "BACK", cx - 120, py, 240, bh, this.inRect(this.mousePos, cx - 120, py, 240, bh));
      ctx.restore();
    }

    renderConfirmReset(ctx) {
      const cx = this.vw / 2;
      const cy = this.vh / 2;
      ctx.save();
      ctx.fillStyle = "rgba(8, 20, 42, 0.96)";
      ctx.fillRect(0, 0, this.vw, this.vh);

      ctx.font = "bold 48px 'Plus Jakarta Sans', sans-serif";
      ctx.textAlign = "center";
      ctx.fillStyle = "#ef4444";
      ctx.fillText("RESET ALL SAVED DATA?", cx, cy - 80);

      ctx.font = "22px 'Plus Jakarta Sans', sans-serif";
      ctx.fillStyle = "#ffffff";
      ctx.fillText("This erases all story progression, stars, and discovered Maldivian species.", cx, cy - 20);
      ctx.fillText("This action cannot be undone.", cx, cy + 15);

      this.drawButton(ctx, "YES, RESET", cx - 280, cy + 70, 240, 56, this.inRect(this.mousePos, cx - 280, cy + 70, 240, 56));
      this.drawButton(ctx, "CANCEL", cx + 40, cy + 70, 240, 56, this.inRect(this.mousePos, cx + 40, cy + 70, 240, 56));
      ctx.restore();
    }

    renderLevelDone(ctx) {
      const cx = this.vw / 2;
      const cy = this.vh / 2;
      ctx.save();
      ctx.fillStyle = "rgba(8, 20, 42, 0.88)";
      ctx.fillRect(0, 0, this.vw, this.vh);

      ctx.font = "bold 64px 'Plus Jakarta Sans', sans-serif";
      ctx.textAlign = "center";
      ctx.fillStyle = "#facc15";
      ctx.fillText("LEVEL CLEAR!", cx, cy - 100);

      const l = this.curLevel();
      ctx.font = "bold 28px 'Plus Jakarta Sans', sans-serif";
      ctx.fillStyle = "#38bdf8";
      ctx.fillText(l.name, cx, cy - 50);

      const stars = this.save.levelStars[this.level] || 1;
      ctx.font = "36px 'Plus Jakarta Sans', sans-serif";
      ctx.fillStyle = "#fde047";
      ctx.fillText("★".repeat(stars), cx, cy);

      ctx.font = "26px 'Plus Jakarta Sans', sans-serif";
      ctx.fillStyle = "#ffffff";
      ctx.fillText(`Total Score: ${this.score}`, cx, cy + 45);

      this.drawButton(ctx, "CONTINUE SWIM", cx - 150, cy + 110, 300, 58, this.inRect(this.mousePos, cx - 150, cy + 110, 300, 58));
      ctx.restore();
    }

    renderGameOver(ctx) {
      const cx = this.vw / 2;
      const cy = this.vh / 2;
      ctx.save();
      ctx.fillStyle = "rgba(8, 20, 42, 0.9)";
      ctx.fillRect(0, 0, this.vw, this.vh);

      ctx.font = "bold 70px 'Plus Jakarta Sans', sans-serif";
      ctx.textAlign = "center";
      ctx.fillStyle = "#ef4444";
      ctx.fillText("GAME OVER", cx, cy - 90);

      ctx.font = "36px 'Plus Jakarta Sans', sans-serif";
      ctx.fillStyle = "#ffffff";
      ctx.fillText(`Final Score: ${this.score}`, cx, cy - 20);

      this.drawButton(ctx, "RETRY", cx - 260, cy + 60, 240, 64, this.inRect(this.mousePos, cx - 260, cy + 60, 240, 64));
      this.drawButton(ctx, "MAIN MENU", cx + 20, cy + 60, 240, 64, this.inRect(this.mousePos, cx + 20, cy + 60, 240, 64));
      ctx.restore();
    }

    renderVictory(ctx) {
      const cx = this.vw / 2;
      ctx.save();
      ctx.fillStyle = "rgba(8, 20, 42, 0.92)";
      ctx.fillRect(0, 0, this.vw, this.vh);

      ctx.font = "900 76px 'Plus Jakarta Sans', sans-serif";
      ctx.textAlign = "center";
      ctx.fillStyle = "#facc15";
      ctx.fillText("THE CROWN SHINES AGAIN!", cx, this.vh * 0.28);

      ctx.font = "bold 32px 'Plus Jakarta Sans', sans-serif";
      ctx.fillStyle = "#ffffff";
      ctx.fillText(`Grand Score: ${this.score}`, cx, this.vh * 0.38);

      ctx.font = "22px 'Plus Jakarta Sans', sans-serif";
      ctx.fillStyle = "#bae6fd";
      ctx.fillText("Luyu, Rhea, and Bramble have restored harmony to the Maldivian coral reefs.", cx, this.vh * 0.46);

      this.drawButton(ctx, "RETURN TO MENU", cx - 150, this.vh * 0.62, 300, 64, this.inRect(this.mousePos, cx - 150, this.vh * 0.62, 300, 64));
      ctx.restore();
    }
  }

  function initGame() {
    const canvas = document.getElementById("glcanvas");
    if (!canvas) return;

    canvas.width = 1280;
    canvas.height = 720;

    const game = new Game(canvas);

    let lastTime = performance.now();
    function loop(now) {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      game.update(dt);
      game.render();

      requestAnimationFrame(loop);
    }
    requestAnimationFrame(loop);
  }

  if (typeof window !== "undefined") {
    window.ReefGameClass = Game;
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initGame);
  } else {
    initGame();
  }
})();
