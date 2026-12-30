import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { chromium } from 'playwright';
import { build } from 'esbuild';

const campaign = await build({ entryPoints: ['src/storyCampaign.ts'], format: 'esm', bundle: true, write: false });
const { CAMPAIGN_LEVELS } = await import('data:text/javascript;base64,' + Buffer.from(campaign.outputFiles[0].contents).toString('base64'));

const port = Number(process.env.CHOMP_TEST_PORT || 43829);
const server = spawn(process.execPath, ['server.js'], {
  env: { ...process.env, PORT: String(port) }, stdio: ['ignore', 'pipe', 'inherit'],
});
let browser;
try {
  await Promise.race([
    once(server.stdout, 'data'),
    once(server, 'exit').then(([code]) => { throw new Error('Server exited: ' + code); }),
  ]);
  browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined });
  for (const viewport of [{ width: 390, height: 844 }, { width: 1280, height: 720 }]) {
    const page = await browser.newPage({ viewport });
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.goto('http://127.0.0.1:' + port, { waitUntil: 'domcontentloaded' });
    await page.waitForFunction(() => window.game?.state.screen === 'title', null, { timeout: 60000 });
    const titleScale = Math.min(1, (viewport.width - 24) / (viewport.height > viewport.width ? 510 : 540));
    await page.mouse.click(viewport.width / 2, viewport.height * .52 + 18 * titleScale);
    await page.getByRole('button', { name: /skip/i }).click();
    await page.waitForFunction(() => window.game?.state.screen === 'playing');
    assert.equal(await page.evaluate(() => window.game.state.levelName), 'First Bite');
    await page.evaluate(() => window.game.triggerMermaidTest());
    await page.waitForFunction(() => window.game.state.mermaidActive);
    await page.evaluate(() => window.game.sim(0.75));
    assert.ok(await page.evaluate(() => window.game.state.mermaidActive));
    // Capture the running scene for deterministic wins and pickups, then click the actual UI.
    await page.evaluate(() => {
      const prototype = Phaser.Cameras.Scene2D.Camera.prototype;
      const preRender = prototype.preRender;
      prototype.preRender = function (...args) {
        if (this.scene?.sys.settings.key === 'ReefScene') {
          window.testReef = this.scene;
          prototype.preRender = preRender;
        }
        return preRender.apply(this, args);
      };
    });
    await page.waitForFunction(() => !!window.testReef);
    await page.evaluate(() => {
      const reef = window.testReef;
      reef.activatePowerup('megajaw', reef.player.x, reef.player.y);
      window.game.sim(0.5);
    });
    assert.ok(await page.evaluate(() => {
      const reef = window.testReef;
      return reef.megaJawTimer > 0 && reef.player.anims.currentAnim.key === reef.activeSkinAssets.swimAnimKey;
    }));
    await page.evaluate(() => window.testReef.finishGame(true));
    async function clickGameButton(key) {
      const point = await page.evaluate(key => {
        const scene = window.testReef;
        const bounds = scene.hud[key].getBounds();
        const canvas = scene.game.canvas;
        const rect = canvas.getBoundingClientRect();
        return { x: rect.left + bounds.centerX * rect.width / canvas.width,
          y: rect.top + bounds.centerY * rect.height / canvas.height };
      }, key);
      await page.mouse.click(point.x, point.y);
    }
    await page.waitForFunction(() => !window.testReef.tweens.isTweening(window.testReef.hud.endCard));
    await clickGameButton('nextLevelBtn');
    await page.getByRole('button', { name: /next/i }).click();
    await page.getByRole('button', { name: /dive in/i }).click();
    await page.waitForFunction(() => window.game.state.levelId === 2 && !window.testReef.cutscene.isOpen());
    await page.evaluate(() => window.game.openMap());
    await clickGameButton('diveInBtn');
    await page.waitForFunction(() => window.game.state.screen === 'playing' &&
      !window.testReef.hud.transitionVeil.visible);
    await page.evaluate(() => { window.game.skipCutscene(); window.game.openMap(); });
    await page.evaluate(() => window.game.selectMapChapter(2));
    assert.ok(await page.evaluate(() => {
      const hud = window.testReef.hud;
      const portrait = hud.storyPortrait.getBounds();
      const description = hud.storyText.getBounds();
      const box = hud.storyBarBg.getBounds?.();
      const scale = hud.storyBarContainer.scaleX;
      const diameter = innerWidth < innerHeight ? 38 : 76;
      return portrait.width <= diameter * scale && portrait.right < description.left &&
        (!box || description.right <= box.right);
    }), 'Map portrait and text fit their slots');
    const panelCount = await page.evaluate(async levels => {
      const overlay = window.testReef.cutscene;
      let count = 0;
      for (const level of levels) {
        overlay.open(level);
        for (let i = 0; i < level.cutsceneBeats.length; i++) {
          const images = [...overlay.panels.values()];
          const image = images[i];
          await image.decode();
          const portrait = innerWidth < overlay.canvas.clientHeight - overlay.headerEl.offsetHeight - overlay.subbarEl.offsetHeight;
          if ((image.naturalWidth < image.naturalHeight) !== portrait) throw Error('Wrong art orientation: ' + image.src);
          if (level.id > 2 && !image.src.endsWith('/' + level.id + '-' + (i + 1) + '.webp')) throw Error(image.src);
          overlay.drawPage();
          count++;
          if (i + 1 < level.cutsceneBeats.length) overlay.advanceOrFinish();
        }
      }
      overlay.close();
      return count;
    }, CAMPAIGN_LEVELS);
    assert.equal(panelCount, 176);
    await page.evaluate(async () => {
      const scene = window.testReef;
      const overlay = scene.cutscene;
      window.game.startGame(84, true);
      scene.finishGame(true);
      if (!overlay.isOpen() || overlay.beats.length !== 3) throw Error('Missing finale');
      for (const name of ['84-2', 'return-tide', 'homecoming']) {
        const panel = [...overlay.panels.values()][overlay.beatIndex];
        await panel.decode();
        if (!panel.src.endsWith('/' + name + '.webp')) throw Error(panel.src);
        const portrait = innerWidth < overlay.canvas.clientHeight - overlay.headerEl.offsetHeight - overlay.subbarEl.offsetHeight;
        if ((panel.naturalWidth < panel.naturalHeight) !== portrait) throw Error('Finale orientation');
        overlay.advanceOrFinish();
      }
      if (overlay.isOpen() || scene.screen !== 'gameover') throw Error('Finale did not return to rewards');
    });

    const gameplay = await page.evaluate(() => {
      const r = window.testReef;
      const play = id => {
        r.startGame(id, false, true);
        // Keep the randomly seeded school out of these controlled encounters.
        for (const fish of r.fishes) fish.targetObj.setPosition(10, 10);
      };
      for (const [id, cue] of [[8, 'Guard Marlo'], [16, 'Shell guard'], [44, 'Predator sweep'], [58, 'Pearl pull']]) {
        play(id);
        const buddy = r.companion;
        const frames = new Set();
        for (let i = 0; i < 80; i++) {
          buddy.follow(0.025, r.player.x, r.player.y, true);
          frames.add(buddy.sprite.frame.name);
        }
        if (frames.size < 8 || !buddy.label.text.includes(cue)) throw Error('Companion playback or role: ' + id);
      }
      for (const id of [8, 16, 44, 58]) {
        play(id);
        const hunter = r.companion, startScale = hunter.sprite.scaleX;
        const pipGrowth = r.growth;
        r.spawnFishAt('minnow', hunter.sprite.x, hunter.sprite.y, 1);
        const oversized = r.fishes.at(-1);
        const body = oversized.sprite ?? oversized.spriteRig.mesh;
        const scale = body.scaleX;
        body.setScale(scale * 5);
        r.updateCompanion(.05);
        if (!r.fishes.includes(oversized)) throw Error('Companion ate oversized same-tier prey');
        body.setPosition(10, 10);
        for (let meal = 0; meal < 3; meal++) {
          const x = r.player.x + (meal === 0 ? 32 : -78);
          r.spawnFishAt('minnow', x, r.player.y + 17, 1);
          const prey = r.fishes.at(-1);
          for (let tick = 0; tick < 40 && hunter.meals === meal; tick++) {
            prey.targetObj.x += 4;
            r.updateCompanion(.05);
          }
          if (r.fishes.includes(prey)) throw Error('Companion failed to pursue moving prey on level ' + id);
          if (hunter.meals !== meal + 1) throw Error('Companion missed prey on level ' + id);
        }
        r.updateCompanion(.05);
        if (hunter.feedingTier !== 1 || hunter.sprite.scaleX <= startScale || r.growth !== pipGrowth)
          throw Error('Independent companion growth failed on level ' + id);
      }
      play(84);
      const dot = r.companion;
      if (r.shipwreckProps.some(ship => ship.texture.key !== 'shipwreck_prop'))
        throw Error('Shipwreck placeholder');
      if (!r.reefPlants.length || r.reefPlants.some(p => p.sprite.texture.key !== 'living-reef'))
        throw Error('Foreground reef art missing');
      dot.hearts = 2;
      r.activatePowerup('shield', dot.sprite.x, dot.sprite.y);
      dot.takeHit();
      if (dot.hearts !== 2 || !r.hasShield) throw Error('Companion shield must block independently');
      r.activatePowerup('starfish', dot.sprite.x, dot.sprite.y);
      if (dot.hearts !== 3) throw Error('Starfish should restore one companion heart');
      dot.hurtCooldown = 0;
      r.activatePowerup('megajaw', dot.sprite.x, dot.sprite.y);
      r.spawnFishAt('shark', dot.sprite.x, dot.sprite.y, 1);
      const preyCount = r.fishes.length;
      r.updateCompanion(0.01);
      if (dot.takeHit() || r.fishes.length !== preyCount - 1) throw Error('Companion Mega Jaw');
      const start = r.player.x - 280;
      dot.sprite.x = start;
      dot.follow(.05, r.player.x, r.player.y, true);
      const regularStep = dot.sprite.x - start;
      dot.sprite.x = start;
      r.activatePowerup('frenzy', dot.sprite.x, dot.sprite.y);
      r.updateCompanion(.05);
      if (dot.sprite.x - start <= regularStep) throw Error('Companion Frenzy speed');
      play(8);
      const ally = r.companion;
      r.spawnFishAt('shark', ally.sprite.x, ally.sprite.y, 1);
      const enemy = r.fishes.at(-1);
      if (!enemy) throw Error('Missing escort threat');
      const encounter = guarded => {
        r.player.setPosition(1000, 520);
        ally.sprite.setPosition(guarded ? 970 : 730, 520);
        enemy.targetObj.setPosition(ally.sprite.x, 520);
        ally.hurtCooldown = 0;
        for (let i = 0; i < 15; i++) {
          ally.sprite.x = guarded ? 970 : 730;
          r.updateCompanion(0.05);
        }
      };
      encounter(true);
      const guarded = ally.hearts === 3;
      encounter(false);
      const hurt = ally.hearts === 2;
      encounter(false);
      encounter(false);
      const lost = r.screen === 'gameover' && !r.victory && !ally.hearts;
      play(9);
      r.dashCooldown = 1;
      r.updateCompanion(0.1);
      const current = r.dashCooldown < 1;
      play(16);
      r.hasShield = false;
      r.invulnTimer = 0;
      const lives = r.lives;
      r.damagePlayer(r.player.x + 30, r.player.y);
      const shell = r.lives === lives && r.companion.cooldown > 0;
      play(44);
      r.spawnFishAt('shark', r.companion.sprite.x, r.companion.sprite.y, 1);
      r.updateCompanion(0.05);
      const scatter = r.fishes.some(f => f.fleeing) && r.companion.cooldown > 0;
      play(1);
      const solo = !r.companion;
      const origRandom = Math.random;
      let locked, rare;
      try {
        Math.random = () => 0.02;
        r.megaJawSpawnCooldown = 0;
        r.fishEaten = 11;
        r.spawnPowerup();
        locked = r.powerups.at(-1).type !== 'megajaw';
        r.fishEaten++;
        r.spawnPowerup();
        rare = r.powerups.at(-1).type === 'megajaw' && r.megaJawSpawnCooldown === 65;
      } finally { Math.random = origRandom; }
      const fish = r.fishes[0];
      const sprite = fish.sprite || fish.spriteRig.mesh;
      // Deliberately transparent margins, tested in both facing directions.
      const tex = r.textures.createCanvas('contact-test', 100, 64);
      tex.context.fillStyle = 'white';
      tex.context.fillRect(62, 20, 36, 24);
      tex.refresh();
      r.player.setTexture('contact-test').setScale(1).setAngle(0).setFlipX(false).setPosition(1000, 500);
      sprite.setTexture('contact-test').setScale(1).setAngle(0).setFlipX(false).setPosition(1000, 500);
      const hit = r.touchesFish(fish, false);
      sprite.setFlipX(true);
      const clear = !r.touchesFish(fish, false);
      sprite.x += 55;
      const flipped = r.touchesFish(fish, false);
      return { guarded, hurt, lost, current, shell, scatter, solo, locked, rare, hit, clear, flipped };
    });
    for (const [check, result] of Object.entries(gameplay)) assert.ok(result, check);
    if (viewport.width === 390) {
      await page.setViewportSize({ width: 667, height: 375 });
      await page.evaluate(() => { window.game.startGame(84, true); window.game.triggerBossTest(); });
      await page.waitForFunction(() => window.testReef.hud.bossBarContainer.visible);
      await page.evaluate(() => {
        const r = window.testReef, ally = r.companion;
        const lives = r.lives;
        ally.sprite.setPosition(r.player.x - 140, r.player.y);
        const strike = () => {
          r.spawnBossProjectile({x: ally.sprite.x, y: ally.sprite.y, vx: 0, vy: 0,
            radius: 12, color: 0xff855c, kind: 'laser_orb', life: 2});
          r.updateBossProjectiles(0.01, 0);
        };
        strike();
        strike();
        if (ally.hearts !== 2 || r.lives !== lives || !ally.label.text.includes('♥♥♡'))
          throw Error('Dot should lose one heart independently of Pip');
        for (let i = 0; i < 2; i++) {
          ally.hurtCooldown = 0;
          strike();
        }
        r.updateCompanion(0.01);
        if (r.companion || r.screen !== 'playing') throw Error('Helper retreat failed');
      });
      const fits = await page.evaluate(() => {
        const { growthGroup, bossBarContainer: bar, scoreGroup } = window.testReef.hud;
        return bar.scaleX > 0 && bar.x - 155 * bar.scaleX >= growthGroup.x + 236 * growthGroup.scaleX + 4 &&
          bar.x + 155 * bar.scaleX <= scoreGroup.x - 4;
      });
      assert.ok(fits, 'Landscape boss bar fits between growth and score');
      const encounters = await page.evaluate(async ids => {
        const reef = window.testReef;
        const styles = [];
        for (const id of ids) {
          window.game.startGame(id, true);
          window.game.triggerBossTest();
          const boss = reef.boss;
          if (!boss || !boss.sprite.texture.key.startsWith(boss.config.id) || boss.sprite.width < 100) {
            throw Error('Missing campaign boss art for level ' + id);
          }
          reef.invulnTimer = 30;
          boss.hurtCooldown = 30;
          const motionKey = boss.config.id + '-motion';
          for (let wait = 0; wait < 200 && !reef.textures.exists(motionKey); wait++)
            await new Promise(resolve => setTimeout(resolve, 25));
          const frames = new Set();
          const phases = new Set();
          for (let tick = 0; tick < 225; tick++) {
            reef.updateBoss(0.05, tick * 0.05);
            phases.add(boss.phase);
            frames.add(boss.sprite.frame.name);
          }
          if (!phases.has('telegraph') || !phases.has('stunned') ||
              (!phases.has('attack') && !phases.has('charge'))) {
            throw Error('Incomplete boss cycle for level ' + id + ' ' + [...phases].join(', '));
          }
          if (boss.sprite.texture.key !== motionKey || frames.size !== 24)
            throw Error('Boss motion missing for level ' + id);
          styles.push(boss.config.attackStyle);
        }
        return styles;
      }, CAMPAIGN_LEVELS.filter(level => level.boss).map(level => level.id));
      assert.equal(new Set(encounters).size, 12);
    }
    assert.deepEqual(errors, []);
    console.log(viewport.width + 'px: first dive, Mega Jaw, Next Level, map dive, 176 story panels, companions, collision masks and rare pickup passed');
    await page.close();
  }
} finally {
  await browser?.close();
  server.kill();
}
