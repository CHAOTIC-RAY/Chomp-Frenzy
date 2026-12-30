// Headless campaign integration. Exercise the game's mission, progression and reward
// methods with deterministic movement and no GPU, sound, storage or DOM dependencies.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const ts = require('typescript');
require.extensions['.ts'] = (mod, file) => mod._compile(ts.transpileModule(fs.readFileSync(file, 'utf8'), {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020, esModuleInterop: true }
}).outputText, file);
const noop = () => {};
const phaser = require.resolve('phaser');
require.cache[phaser] = { loaded: true, exports: { Scene: class {}, Math: {
  Clamp: (v, min, max) => Math.min(max, Math.max(min, v))
} } };
require.cache[require.resolve('../src/main.ts')] = { loaded: true, exports: {} };
const { ReefScene } = require('../src/scenes/ReefScene.ts');
const { CampaignMission } = require('../src/campaignMission.ts');
const { LEVELS, MAIN_LEVEL_COUNT, getLevelConfig, getBranchBonusSpecsForMap } = require('../src/config.ts');
const ui = new Proxy({}, {get: () => () => ui});
const save = { unlockedLevel: 1, pearls: 0, growthPearls: 0, levelStars: {}, levelBestScores: {} };
let wins = 0, bosses = 0, crowns = [], frames = 0;
const counts = {};
const started = performance.now();
function run(level, replay = false) {
  const mission = CampaignMission.forLevel(level);
  const scene = Object.assign(Object.create(ReefScene.prototype), {
    mission, currentLevel: level, gameMode: 'campaign', screen: 'playing', tier: 99,
    lives: 3, evoBonuses: {bonusMaxLives:0}, invulnTimer:0, score: 0, growth: 0, highScore: 0, saveData: save, player: {x:1100,y:528},
    marker: ui, captive: ui, cameras: {main:ui}, audio:ui, inkOverlayGfx:ui, touchControls:ui,
    shop:ui, fishDex:ui, evolution:ui, dailyOverlay:ui, hud:ui, levelPearlsEarned:0,
    levelGrowthPearlsEarned:0, stunOrbs:[], bossProjectiles:[], saveRecords:noop,
    spawnBubbleBurst:noop, spawnPearlPickup:noop, spawnScorePopup:noop, syncWindowState:noop,
    applyGameplayCameraZoom:noop, cutscene:{openFinale:(_level,_name,first)=>crowns.push(first)},
    startBossFight(config) {
      bosses++;
      this.boss = {config, sprite:{x:0,y:0,destroy:noop}, shieldGfx:ui,telegraphGfx:ui,stunStarsText:ui};
    },
    startMermaidSequence() { this.mermaidActive = true; this.mermaidTimer = 7.6; },
  });
  assert.equal(save.unlockedLevel, level.id);
  scene.growth = level.goalGrowth - 1;
  scene.checkGrowthProgress();
  assert(!scene.mermaidActive && !scene.boss);
  scene.growth++;
  scene.checkGrowthProgress();
  if (mission) {
    counts[mission.kind] = (counts[mission.kind] || 0) + 1;
    assert(!scene.mermaidActive);
    if (!mission.requiresGrowth) scene.growth = 0;
    if (mission.kind === 'escape') {
      mission.step(mission.target.x, mission.target.y, 1/60);
      mission.step(0,0,mission.limit + 1);
      assert.equal(mission.completed,0);
      assert(mission.seconds > mission.limit);
    }
    for (let i=0; i<3600 && mission.target; i++) {
      const {x,y} = mission.target;
      assert(x >= 100 && x <= 2100 && y >= 190 && y <= 920);
      const p = scene.player;
      const f = Math.min(1, 270/60 / Math.max(1,Math.hypot(x-p.x,y-p.y)));
      p.x += (x-p.x)*f;
      p.y += (y-p.y)*f;
      scene.updateMission(1/60,i/60);
      frames++;
    }
    assert(!mission.target, 'Unreachable route '+level.id);
  }
  if (level.boss) {
    assert.equal(scene.boss.config.id, level.boss.id);
    scene.defeatBoss();
  }
  assert(scene.mermaidActive, 'No victory sequence '+level.id);
  scene.updateMermaidSequence(7.7,8);
  assert.equal(scene.screen,'gameover');
  assert(save.levelStars[level.id] >= 1);
  assert.equal(save.unlockedLevel, Math.min(level.id+1,MAIN_LEVEL_COUNT));
  if (!replay) wins++;
}
for (const level of LEVELS.slice(0, MAIN_LEVEL_COUNT)) run(level);
assert.equal(bosses,12);
assert.equal(save.growthPearls,10);
const balance = save.pearls;
run(LEVELS[83],true);
assert.deepEqual(crowns,[true,false]);
assert.equal(save.growthPearls,10);
assert.equal(save.pearls - balance, LEVELS[83].boss.pearlReward + 5);
for (const l of LEVELS) {
  if (l.isBonus) assert(!CampaignMission.forLevel(l));
  if (l.mapId && !l.boss) for(let i=1;i<=5;i++) assert(!CampaignMission.forLevel(getLevelConfig(1000+l.id*10+i)));
  if (l.boss) for(const b of getBranchBonusSpecsForMap(l.mapId)) assert(!CampaignMission.forLevel(getLevelConfig(b.bonusLevelId)));
}
console.log({wins,counts,frames,crowns,elapsedMs: Math.round(performance.now()-started)});
