import Phaser from 'phaser';
import {
  FISH_SPECIES,
  getComboTier,
  getLevelConfig,
  getLevelsForMap,
  getShopItem,
  getStoryMapConfig,
  MAX_LIVES,
  POWERUP_INFO,
  SIZE_TIERS,
  STORY_MAPS,
} from '../config';
import { DEFAULT_SAVE } from '../platform';
import { FishKind, GameScreen, LevelConfig, PowerupType, SaveData } from '../types';

export interface HudCallbacks {
  onOpenMap: () => void;
  onOpenShop: () => void;
  onOpenFishDex: () => void;
  onOpenEvolution: () => void;
  onOpenSettings: () => void;
  onStartLevel: (levelId: number) => void;
  onBackToTitle: () => void;
  onNextLevel: () => void;
  onReplayLevel: () => void;
  onToggleMute: () => boolean;
}

interface MapNodeUI {
  levelId: number;
  isBonus: boolean;
  container: Phaser.GameObjects.Container;
  pearlBg: Phaser.GameObjects.Graphics;
  numText: Phaser.GameObjects.Text;
  namePill: Phaser.GameObjects.Text;
  tagPill: Phaser.GameObjects.Text | null;
  lockIcon: Phaser.GameObjects.Image;
  stars: Phaser.GameObjects.Image[];
  hit: Phaser.GameObjects.Arc;
}

interface FishMenuSlot {
  container: Phaser.GameObjects.Container;
  ring: Phaser.GameObjects.Graphics;
  icon: Phaser.GameObjects.Image;
  warnText: Phaser.GameObjects.Text;
  kind: FishKind | null;
  tier: number;
}

export class HudOverlay {
  private scene: Phaser.Scene;
  private callbacks: HudCallbacks;

  // =========================================================================
  // --- UPGRADED TOP IN-GAME HUD BAR ---
  // =========================================================================
  private hudContainer: Phaser.GameObjects.Container;
  private hudBarBg: Phaser.GameObjects.Graphics;

  // Zone 1 (Left): MENU + SFX + Hearts
  private menuGroup: Phaser.GameObjects.Container;
  private muteLabel: Phaser.GameObjects.Text;
  private heartIcons: Phaser.GameObjects.Image[] = [];

  // Zone 2 (Left-Center): GROWTH Bar + Level's Fish Menu
  private growthGroup: Phaser.GameObjects.Container;
  private growthBg: Phaser.GameObjects.Graphics;
  private growthFill: Phaser.GameObjects.Graphics;
  private growthHeaderText: Phaser.GameObjects.Text;
  private fishMenuSlots: FishMenuSlot[] = [];

  // Zone 3 (Center): "CHOMP!" Bonus/Combo Meter (or Boss HP Bar)
  private chompMeterGroup: Phaser.GameObjects.Container;
  private chompMeterBg: Phaser.GameObjects.Graphics;
  private chompMeterFill: Phaser.GameObjects.Graphics;
  private chompMeterTitle: Phaser.GameObjects.Text;
  private chompMeterSub: Phaser.GameObjects.Text;

  private bossBarContainer: Phaser.GameObjects.Container;
  private bossBarBg: Phaser.GameObjects.Graphics;
  private bossBarFill: Phaser.GameObjects.Graphics;
  private bossNameText: Phaser.GameObjects.Text;
  private bossHintText: Phaser.GameObjects.Text;
  private lastBossHpRatio = -1;

  // Zone 4 (Right-Center): SCORE + PEARLS
  private scoreGroup: Phaser.GameObjects.Container;
  private scoreText: Phaser.GameObjects.Text;
  private hudPearlText: Phaser.GameObjects.Text;

  // Zone 5 (Far Right): ABILITY Meter (Dash + Sky Breach + Active Powerup)
  private abilityGroup: Phaser.GameObjects.Container;
  private dashFill: Phaser.GameObjects.Graphics;
  private dashLabel: Phaser.GameObjects.Text;
  private breachBadge: Phaser.GameObjects.Text;

  private powerupContainer: Phaser.GameObjects.Container;
  private powerupBg: Phaser.GameObjects.Graphics;
  private powerupIcon: Phaser.GameObjects.Image;
  private powerupText: Phaser.GameObjects.Text;
  private powerupBar: Phaser.GameObjects.Graphics;

  private bannerText: Phaser.GameObjects.Text;

  // Floating Level 1 Tutorial Prompt (wood/cartoon plank style)
  private tutorialContainer: Phaser.GameObjects.Container;
  private tutorialBg: Phaser.GameObjects.Graphics;
  private tutorialBadgeBg: Phaser.GameObjects.Graphics;
  private tutorialBadgeText: Phaser.GameObjects.Text;
  private tutorialMsgText: Phaser.GameObjects.Text;
  private tutorialProgressBg: Phaser.GameObjects.Graphics;
  private tutorialProgressText: Phaser.GameObjects.Text;
  private tutorialVisible = false;
  private lastTutorialKey = '';

  // =========================================================================
  // --- POLISHED MAIN MENU / TITLE OVERLAY ---
  // =========================================================================
  private titleContainer: Phaser.GameObjects.Container;
  private titleScrim: Phaser.GameObjects.Rectangle;
  private titleTopBar: Phaser.GameObjects.Container;
  private titlePearlText: Phaser.GameObjects.Text;
  private titleGrowthPearlText: Phaser.GameObjects.Text;
  private titleMuteLabel: Phaser.GameObjects.Text;
  private titleCard: Phaser.GameObjects.Container;
  private titleLogoImg: Phaser.GameObjects.Image;
  private titleHeroSprite: Phaser.GameObjects.Image;
  private titleHighScore: Phaser.GameObjects.Text;
  private playBtn: Phaser.GameObjects.Container;
  private titleEvolveBtn: Phaser.GameObjects.Container;
  private titleShopBtn: Phaser.GameObjects.Container;
  private titleFishDexBtn: Phaser.GameObjects.Container;

  // =========================================================================
  // --- FULL-SCREEN INTERACTIVE 10-MAP REEF ADVENTURE MAP ---
  // =========================================================================
  private mapContainer: Phaser.GameObjects.Container;
  private mapBgImage: Phaser.GameObjects.Image;
  private mapTintOverlay: Phaser.GameObjects.Rectangle;
  private mapPathGfx: Phaser.GameObjects.Graphics;
  private mapHeaderBg: Phaser.GameObjects.Graphics;
  private mapHeaderTitle: Phaser.GameObjects.Text;
  private mapBackBtn: Phaser.GameObjects.Container;
  private mapEvolveBtn: Phaser.GameObjects.Container;
  private mapShopBtn: Phaser.GameObjects.Container;
  private mapPearlPill: Phaser.GameObjects.Container;
  private mapPearlText: Phaser.GameObjects.Text;
  private mapMuteBtn: Phaser.GameObjects.Container;
  private mapMuteLabel: Phaser.GameObjects.Text;
  private mapSetBtn: Phaser.GameObjects.Container;
  private mapChapterBar: Phaser.GameObjects.Container;
  private mapChapterTabs: {
    mapId: number;
    container: Phaser.GameObjects.Container;
    bg: Phaser.GameObjects.Graphics;
    label: Phaser.GameObjects.Text;
  }[] = [];
  private mapChapterBanner: Phaser.GameObjects.Text;
  private mapNodes: MapNodeUI[] = [];
  private mapSelectRing: Phaser.GameObjects.Graphics;
  private mapFinnyAvatar: Phaser.GameObjects.Image;
  private activeMapId = 1; // 1..10 for story maps, 0 for bonus atolls

  private storyBarContainer: Phaser.GameObjects.Container;
  private storyBarBg: Phaser.GameObjects.Graphics;
  private storyPortraitRing: Phaser.GameObjects.Graphics;
  private storyPortrait: Phaser.GameObjects.Image;
  private storyLevelTitle: Phaser.GameObjects.Text;
  private storyText: Phaser.GameObjects.Text;
  private storyMetaText: Phaser.GameObjects.Text;
  private diveInBtn: Phaser.GameObjects.Container;
  private diveInLockedOverlay: Phaser.GameObjects.Container;
  private isPortraitStoryLayout = false;
  private storyTitleMaxW = 502;
  private storyTextMaxW = 502;
  private storyTextMaxH = 46;
  private storyMetaMaxW = 502;
  private currentDpr = 1;
  private appliedTextDpr = 0;
  private lastLayoutCssW = 1280;
  private lastLayoutCssH = 720;
  private fontRefreshHandler: (() => void) | null = null;

  // =========================================================================
  // --- GAME OVER / VICTORY OVERLAY ---
  // =========================================================================
  private endContainer: Phaser.GameObjects.Container;
  private endScrim: Phaser.GameObjects.Rectangle;
  private endCard: Phaser.GameObjects.Container;
  private endHeader: Phaser.GameObjects.Text;
  private endSub: Phaser.GameObjects.Text;
  private endStars: Phaser.GameObjects.Image[] = [];
  private endScoreVal: Phaser.GameObjects.Text;
  private endBestVal: Phaser.GameObjects.Text;
  private endPearlsVal: Phaser.GameObjects.Text;
  private endStatsText: Phaser.GameObjects.Text;
  private endNewBest: Phaser.GameObjects.Text;
  private nextLevelBtn: Phaser.GameObjects.Container;
  private playAgainBtn: Phaser.GameObjects.Container;
  private endMapBtn: Phaser.GameObjects.Container;

  // Cached draw state
  private lastGrowthRatio = -1;
  private lastFrenzyRatio = -1;
  private lastFrenzyHex = 0xffe65c;
  private lastDashRatio = -1;
  private lastPowerupRatio = -1;
  private lastPowerupHex = 0xffca4a;
  private lastComboTierMult = 1;
  private lastFishMenuLevelId = -1;
  private lastFishMenuTier = -1;
  private lastFishMenuMega = false;
  private lastScoreTextVal = -1;
  private lastPearlsTextVal = -1;
  private lastLivesVal = -1;
  private lastMaxHeartsVal = -1;
  private lastGrowthHeaderStr = '';
  private lastGrowthColorStr = '';
  private lastBossNameStr = '';
  private lastBossHintStr = '';
  private lastBossHintColor = '';
  private lastChompTitleStr = '';
  private lastChompTitleColor = '';
  private lastChompSubStr = '';
  private lastDashLabelStr = '';
  private lastBreachBadgeStr = '';
  private lastBreachBadgeColor = '';
  private lastPowerupTextStr = '';
  private lastPowerupColorStr = '';

  private selectedLevelId = 1;
  private currentSave: SaveData = {
    ...DEFAULT_SAVE,
    levelBestScores: {},
    levelStars: {},
    ownedItems: [...DEFAULT_SAVE.ownedItems],
  };

  constructor(scene: Phaser.Scene, callbacks: HudCallbacks, initialMuted: boolean) {
    this.scene = scene;
    this.callbacks = callbacks;

    this.hudContainer = scene.add.container(0, 0).setDepth(500);
    this.hudBarBg = scene.add.graphics();
    this.hudContainer.add(this.hudBarBg);

    // --- ZONE 1 (FAR LEFT): MENU + SFX + HEARTS ---
    this.menuGroup = scene.add.container(0, 0);
    const menuBtn = this.createCartoonButton(
      40,
      20,
      78,
      36,
      'MENU',
      0x3ba8e6,
      0x1b6394,
      () => this.callbacks.onOpenMap(),
      '16px'
    );

    const muteBtn = scene.add.container(110, 20);
    const muteBg = scene.add.graphics();
    this.drawCartoonPill(muteBg, -26, -18, 52, 36, 0x0b2a4a, 0x1c5d94, 3);
    this.muteLabel = scene.add
      .text(0, 0, initialMuted ? 'OFF' : 'SFX', {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '15px',
        color: initialMuted ? '#FF7B89' : '#7BF2FF',
        stroke: '#0B2340',
        strokeThickness: 4,
      })
      .setOrigin(0.5);
    const muteHit = scene.add
      .rectangle(0, 0, 56, 40, 0x000000, 0)
      .setInteractive({ useHandCursor: true })
      .setScrollFactor(0);
    muteHit.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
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
      'SET',
      0x3ba8e6,
      0x1b6394,
      () => this.callbacks.onOpenSettings(),
      '14px'
    );

    this.menuGroup.add([menuBtn, muteBtn, hudSetBtn]);
    for (let i = 0; i < MAX_LIVES + 1; i++) {
      const heart = scene.add
        .image(18 + i * 28, 54, 'ui_heart')
        .setScale(0.52)
        .setVisible(i < MAX_LIVES);
      this.heartIcons.push(heart);
      this.menuGroup.add(heart);
    }
    this.hudContainer.add(this.menuGroup);

    // --- ZONE 2 (LEFT-CENTER): GROWTH BAR + LEVEL'S FISH MENU ---
    this.growthGroup = scene.add.container(0, 0);
    this.growthBg = scene.add.graphics();
    this.drawCartoonPill(this.growthBg, 0, 0, 236, 68, 0x0b2a4a, 0x123e66, 3.5);
    this.growthHeaderText = scene.add
      .text(12, 11, 'GROWTH • SMALL', {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '12px',
        color: '#9BF9FF',
        stroke: '#0B2340',
        strokeThickness: 3,
      })
      .setOrigin(0, 0.5);
    this.growthFill = scene.add.graphics();
    this.growthGroup.add([this.growthBg, this.growthHeaderText, this.growthFill]);

    // 4 Fish Menu Slots right inside the Growth panel
    for (let i = 0; i < 4; i++) {
      const slot = scene.add.container(32 + i * 56, 48);
      const ring = scene.add.graphics();
      const icon = scene.add.image(0, 0, 'minnow').setDisplaySize(32, 24);
      const warnText = scene.add
        .text(14, -12, '!', {
          fontFamily: 'LilitaOne, sans-serif',
          fontSize: '15px',
          color: '#FF5266',
          stroke: '#0B2340',
          strokeThickness: 4,
        })
        .setOrigin(0.5)
        .setVisible(false);
      slot.add([ring, icon, warnText]);
      this.growthGroup.add(slot);
      this.fishMenuSlots.push({
        container: slot,
        ring,
        icon,
        warnText,
        kind: null,
        tier: 0,
      });
    }
    this.hudContainer.add(this.growthGroup);

    // --- ZONE 3 (CENTER): "CHOMP!" BONUS / COMBO METER ---
    this.chompMeterGroup = scene.add.container(0, 0);
    this.chompMeterBg = scene.add.graphics();
    this.drawCartoonPill(this.chompMeterBg, -112, 0, 224, 66, 0x0b2a4a, 0x154978, 4);
    this.chompMeterFill = scene.add.graphics();
    this.chompMeterTitle = scene.add
      .text(0, 17, 'CHOMP!', {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '23px',
        color: '#FFE047',
        stroke: '#0B2340',
        strokeThickness: 6,
      })
      .setOrigin(0.5);
    this.chompMeterSub = scene.add
      .text(0, 47, 'COMBO METER', {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '13px',
        color: '#D8F8FF',
        stroke: '#0B2340',
        strokeThickness: 4,
      })
      .setOrigin(0.5);
    this.chompMeterGroup.add([
      this.chompMeterBg,
      this.chompMeterFill,
      this.chompMeterTitle,
      this.chompMeterSub,
    ]);
    this.hudContainer.add(this.chompMeterGroup);

    // Boss HP Bar (replaces Center CHOMP! meter during Boss fights)
    this.bossBarContainer = scene.add.container(0, 0).setVisible(false);
    this.bossBarBg = scene.add.graphics();
    this.drawCartoonPill(this.bossBarBg, -155, 0, 310, 66, 0x0b2a4a, 0x451430, 4);
    this.bossBarFill = scene.add.graphics();
    this.bossNameText = scene.add
      .text(0, 15, 'BOSS: IRONCLAD SUB-BOSS', {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '15px',
        color: '#FFE047',
        stroke: '#0B2340',
        strokeThickness: 4,
      })
      .setOrigin(0.5);
    this.bossHintText = scene.add
      .text(0, 52, 'GRAB STUN ORB OR CHOMP TAIL!', {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '12px',
        color: '#9BF9FF',
        stroke: '#0B2340',
        strokeThickness: 3,
      })
      .setOrigin(0.5);
    this.bossBarContainer.add([this.bossBarBg, this.bossBarFill, this.bossNameText, this.bossHintText]);
    this.hudContainer.add(this.bossBarContainer);

    // --- ZONE 4 (RIGHT-CENTER): SCORE + PEARLS ---
    this.scoreGroup = scene.add.container(0, 0);
    const scorePlate = scene.add.graphics();
    this.drawCartoonPill(scorePlate, 0, 0, 166, 66, 0x0b2a4a, 0x134a78, 3.5);
    const scoreLbl = scene.add
      .text(12, 12, 'SCORE', {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '11px',
        color: '#9BF9FF',
        stroke: '#0B2340',
        strokeThickness: 3,
      })
      .setOrigin(0, 0.5);
    this.scoreText = scene.add
      .text(12, 34, '0', {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '26px',
        color: '#FFE65C',
        stroke: '#0B2340',
        strokeThickness: 5,
      })
      .setOrigin(0, 0.5);

    const pearlDivider = scene.add.rectangle(104, 33, 2, 46, 0x4a2610);
    const hudPearlIcon = scene.add.image(122, 22, 'pearl_gem').setDisplaySize(22, 22);
    this.hudPearlText = scene.add
      .text(136, 46, '5', {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '18px',
        color: '#FFF4C2',
        stroke: '#2E1608',
        strokeThickness: 4,
      })
      .setOrigin(0.5, 0.5);
    this.scoreGroup.add([
      scorePlate,
      scoreLbl,
      this.scoreText,
      pearlDivider,
      hudPearlIcon,
      this.hudPearlText,
    ]);
    this.hudContainer.add(this.scoreGroup);

    // --- ZONE 5 (FAR RIGHT): ABILITY METER (DASH + SKY BREACH) ---
    this.abilityGroup = scene.add.container(0, 0);
    const abilityBg = scene.add.graphics();
    this.drawCartoonPill(abilityBg, 0, 0, 128, 66, 0x0b2a4a, 0x164a78, 3.5);
    const abTitle = scene.add
      .text(64, 12, 'ABILITY', {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '11px',
        color: '#9BF9FF',
        stroke: '#0B2340',
        strokeThickness: 3,
      })
      .setOrigin(0.5);
    this.dashFill = scene.add.graphics();
    this.dashLabel = scene.add
      .text(64, 32, 'DASH!', {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '15px',
        color: '#FFFFFF',
        stroke: '#0B2340',
        strokeThickness: 4,
      })
      .setOrigin(0.5);
    this.breachBadge = scene.add
      .text(64, 53, 'BREACH LOCKED', {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '11px',
        color: '#93B8D4',
        stroke: '#0B2340',
        strokeThickness: 3,
      })
      .setOrigin(0.5);
    this.abilityGroup.add([abilityBg, abTitle, this.dashFill, this.dashLabel, this.breachBadge]);
    this.hudContainer.add(this.abilityGroup);

    // Active Powerup Pill (below center CHOMP! meter)
    this.powerupContainer = scene.add.container(0, 0).setVisible(false);
    this.powerupBg = scene.add.graphics();
    this.drawCartoonPill(this.powerupBg, -110, 0, 220, 38, 0x0b2a4a, 0x184c7a, 3);
    this.powerupBar = scene.add.graphics();
    this.powerupIcon = scene.add.image(-86, 19, 'powerups', 0).setDisplaySize(28, 28);
    this.powerupText = scene.add
      .text(-64, 14, 'FRENZY DASH', {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '14px',
        color: '#FFE65C',
        stroke: '#0B2340',
        strokeThickness: 4,
      })
      .setOrigin(0, 0.5);
    this.powerupContainer.add([
      this.powerupBg,
      this.powerupBar,
      this.powerupIcon,
      this.powerupText,
    ]);
    this.hudContainer.add(this.powerupContainer);

    // Center-screen celebratory banner
    this.bannerText = scene.add
      .text(0, 0, '', {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '40px',
        color: '#FFE65C',
        stroke: '#0B2340',
        strokeThickness: 10,
        align: 'center',
      })
      .setOrigin(0.5)
      .setAlpha(0)
      .setDepth(520)
      .setScrollFactor(0);

    // Floating Level 1 Tutorial Prompt (wood/cartoon plank)
    this.tutorialContainer = scene.add.container(0, 0).setDepth(515).setVisible(false).setAlpha(0);
    this.tutorialBg = scene.add.graphics();
    this.drawCartoonPill(this.tutorialBg, -280, -34, 560, 68, 0x2e1608, 0x9e6030, 4.5, 0.96);

    this.tutorialBadgeBg = scene.add.graphics();
    this.tutorialBadgeText = scene.add
      .text(-206, 0, 'SWIM', {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '17px',
        color: '#FFF9EC',
        stroke: '#2E1608',
        strokeThickness: 4,
      })
      .setOrigin(0.5);

    this.tutorialMsgText = scene.add
      .text(14, 0, 'Move your mouse or finger to swim!', {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '21px',
        color: '#FFF8EC',
        stroke: '#2E1608',
        strokeThickness: 5,
        align: 'center',
      })
      .setOrigin(0.5);

    this.tutorialProgressBg = scene.add.graphics();
    this.tutorialProgressText = scene.add
      .text(236, 0, '1/4', {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '17px',
        color: '#FFE65C',
        stroke: '#2E1608',
        strokeThickness: 4,
      })
      .setOrigin(0.5);

    this.tutorialContainer.add([
      this.tutorialBg,
      this.tutorialBadgeBg,
      this.tutorialBadgeText,
      this.tutorialMsgText,
      this.tutorialProgressBg,
      this.tutorialProgressText,
    ]);
    this.tutorialContainer.setScrollFactor(0, 0, true);

    this.hudContainer.setScrollFactor(0, 0, true);

    // =========================================================================
    // --- POLISHED MAIN MENU / TITLE OVERLAY ---
    // =========================================================================
    this.titleContainer = scene.add.container(0, 0).setDepth(600);
    this.titleScrim = scene.add.rectangle(0, 0, 100, 100, 0x04253d, 0.12).setOrigin(0, 0);

    // Clean Top-Right Bar on Main Menu (White Growth Pearl Pill + Pink Pearl Pill + Settings + SFX Toggle)
    this.titleTopBar = scene.add.container(0, 0);
    const gpBg = scene.add.graphics();
    this.drawCartoonPill(gpBg, -340, -21, 94, 42, 0x0b2a4a, 0x134a78, 4);
    const gpIcon = scene.add.image(-316, 0, 'ui_growth_pearl').setDisplaySize(24, 24);
    this.titleGrowthPearlText = scene.add
      .text(-296, 0, '3', {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '21px',
        color: '#FFFFFF',
        stroke: '#2E1608',
        strokeThickness: 4,
      })
      .setOrigin(0, 0.5);

    const tpBg = scene.add.graphics();
    this.drawCartoonPill(tpBg, -238, -21, 96, 42, 0x0b2a4a, 0x134a78, 4);
    const tpIcon = scene.add.image(-214, 0, 'pearl_gem').setDisplaySize(24, 24);
    this.titlePearlText = scene.add
      .text(-194, 0, '5', {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '21px',
        color: '#FFF4C2',
        stroke: '#2E1608',
        strokeThickness: 4,
      })
      .setOrigin(0, 0.5);

    const titleSetBtn = this.createCartoonButton(
      -102,
      0,
      62,
      42,
      'SET',
      0x3ba8e6,
      0x1b6394,
      () => this.callbacks.onOpenSettings(),
      '16px'
    );

    const tMuteBg = scene.add.graphics();
    this.drawCartoonPill(tMuteBg, -62, -21, 62, 42, 0x0b2a4a, 0x1c5d94, 4);
    this.titleMuteLabel = scene.add
      .text(-31, 0, initialMuted ? 'OFF' : 'SFX', {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '17px',
        color: initialMuted ? '#FF7B89' : '#7BF2FF',
        stroke: '#0B2340',
        strokeThickness: 4,
      })
      .setOrigin(0.5);
    const tMuteHit = scene.add
      .rectangle(-31, 0, 66, 46, 0x000000, 0)
      .setInteractive({ useHandCursor: true })
      .setScrollFactor(0);
    tMuteHit.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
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
      tMuteHit,
    ]);

    this.titleCard = scene.add.container(0, 0);

    // Decorative animated sparkles flanking the cute biteable logo
    const sparkL = scene.add.image(-254, -126, 'fx_spark').setScale(0.68);
    const sparkR = scene.add.image(252, -98, 'fx_spark').setScale(0.56);
    scene.tweens.add({
      targets: [sparkL, sparkR],
      angle: 360,
      scale: 0.82,
      duration: 2400,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });

    // Cute Biteable Candy-Coated CHOMP! Logo Sprite prominent at top-center
    this.titleLogoImg = scene.add.image(0, -106, 'chomp_logo').setScale(0.62);
    scene.tweens.add({
      targets: this.titleLogoImg,
      scaleX: 0.645,
      scaleY: 0.6,
      duration: 1100,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });

    this.titleHeroSprite = scene.add.image(236, -138, 'player_fish').setScale(0.23).setFlipX(true);
    scene.tweens.add({
      targets: this.titleHeroSprite,
      y: -152,
      angle: -6,
      duration: 1200,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });

    // Primary Hero PLAY wood button centered below the logo
    this.playBtn = this.createCartoonButton(
      0,
      36,
      244,
      74,
      'PLAY',
      0x39d966,
      0x1c9942,
      () => this.callbacks.onOpenMap(),
      '36px'
    );

    // Balanced secondary wood buttons row underneath PLAY
    this.titleEvolveBtn = this.createCartoonButton(
      -164,
      124,
      148,
      58,
      'EVOLVE',
      0x9b5de5,
      0x5e2ca5,
      () => this.callbacks.onOpenEvolution(),
      '22px'
    );

    this.titleShopBtn = this.createCartoonButton(
      0,
      124,
      148,
      58,
      'SHOP',
      0xffb830,
      0xc97b10,
      () => this.callbacks.onOpenShop(),
      '23px'
    );

    this.titleFishDexBtn = this.createCartoonButton(
      164,
      124,
      148,
      58,
      'FISHDEX',
      0x3ba8e6,
      0x1b6394,
      () => this.callbacks.onOpenFishDex(),
      '21px'
    );

    // Subtle High Score readout (only shown once the player has a score)
    this.titleHighScore = scene.add
      .text(0, 178, '', {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '18px',
        color: '#FFE047',
        stroke: '#0B2340',
        strokeThickness: 5,
      })
      .setOrigin(0.5)
      .setVisible(false);

    this.titleCard.add([
      sparkL,
      sparkR,
      this.titleLogoImg,
      this.titleHeroSprite,
      this.playBtn,
      this.titleEvolveBtn,
      this.titleShopBtn,
      this.titleFishDexBtn,
      this.titleHighScore,
    ]);
    this.titleContainer.add([this.titleScrim, this.titleCard, this.titleTopBar]);
    this.titleContainer.setScrollFactor(0, 0, true);

    // =========================================================================
    // --- FULL-SCREEN INTERACTIVE LEVEL SELECT MAP ---
    // =========================================================================
    this.mapContainer = scene.add.container(0, 0).setDepth(620).setVisible(false);

    this.mapBgImage = scene.add.image(0, 0, 'reef_map').setOrigin(0.5, 0.5);
    this.mapTintOverlay = scene.add.rectangle(0, 0, 100, 100, 0x05243b, 0.14).setOrigin(0, 0);
    this.mapPathGfx = scene.add.graphics();
    this.mapSelectRing = scene.add.graphics();

    this.mapContainer.add([this.mapBgImage, this.mapTintOverlay, this.mapPathGfx, this.mapSelectRing]);

    this.mapHeaderBg = scene.add.graphics();
    this.mapHeaderTitle = scene.add
      .text(0, 0, 'MALDIVIAN ISLANDS MAP', {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '28px',
        color: '#FFE65C',
        stroke: '#0B2340',
        strokeThickness: 8,
      })
      .setOrigin(0.5);

    this.mapBackBtn = this.createCartoonButton(
      0,
      0,
      100,
      44,
      'BACK',
      0x3ba8e6,
      0x1b6394,
      () => this.callbacks.onBackToTitle(),
      '18px'
    );

    this.mapEvolveBtn = this.createCartoonButton(
      0,
      0,
      112,
      44,
      'EVOLVE',
      0x9b5de5,
      0x5e2ca5,
      () => this.callbacks.onOpenEvolution(),
      '18px'
    );

    this.mapPearlPill = scene.add.container(0, 0);
    const mpBg = scene.add.graphics();
    this.drawCartoonPill(mpBg, -46, -21, 92, 42, 0x0b2a4a, 0x134a78, 4);
    const mpIcon = scene.add.image(-24, 0, 'pearl_gem').setDisplaySize(26, 26);
    this.mapPearlText = scene.add
      .text(-4, 0, '5', {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '20px',
        color: '#9BF9FF',
        stroke: '#0B2340',
        strokeThickness: 4,
      })
      .setOrigin(0, 0.5);
    this.mapPearlPill.add([mpBg, mpIcon, this.mapPearlText]);

    this.mapShopBtn = this.createCartoonButton(
      0,
      0,
      106,
      44,
      'SHOP',
      0xffb830,
      0xc97b10,
      () => this.callbacks.onOpenShop(),
      '19px'
    );

    this.mapMuteBtn = scene.add.container(0, 0);
    const mapMuteBg = scene.add.graphics();
    this.drawCartoonPill(mapMuteBg, -28, -22, 56, 44, 0x0b2a4a, 0x1c5d94, 4);
    this.mapMuteLabel = scene.add
      .text(0, 0, initialMuted ? 'OFF' : 'SFX', {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '17px',
        color: initialMuted ? '#FF7B89' : '#7BF2FF',
        stroke: '#0B2340',
        strokeThickness: 4,
      })
      .setOrigin(0.5);
    const mapMuteHit = scene.add
      .rectangle(0, 0, 60, 48, 0x000000, 0)
      .setInteractive({ useHandCursor: true })
      .setScrollFactor(0);
    mapMuteHit.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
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
      'SET',
      0x3ba8e6,
      0x1b6394,
      () => this.callbacks.onOpenSettings(),
      '16px'
    );

    this.mapContainer.add([
      this.mapHeaderBg,
      this.mapHeaderTitle,
      this.mapBackBtn,
      this.mapEvolveBtn,
      this.mapPearlPill,
      this.mapShopBtn,
      this.mapSetBtn,
      this.mapMuteBtn,
    ]);

    // Chapter selector bar (◀  1  2  3  4  5  6  7  8  9  10  ★  ▶)
    this.mapChapterBar = scene.add.container(0, 0);
    const prevChapterBtn = this.createCartoonButton(
      -268,
      0,
      44,
      34,
      '◀',
      0x3ba8e6,
      0x1b6394,
      () => this.stepMapChapter(-1),
      '18px'
    );
    const nextChapterBtn = this.createCartoonButton(
      268,
      0,
      44,
      34,
      '▶',
      0x3ba8e6,
      0x1b6394,
      () => this.stepMapChapter(1),
      '18px'
    );
    this.mapChapterBar.add([prevChapterBtn, nextChapterBtn]);

    const tabOrder = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 0]; // 1..10 story maps + 0 bonus atolls
    const tabSpacing = 44;
    const tabStartX = -((tabOrder.length - 1) * tabSpacing) * 0.5;
    for (let i = 0; i < tabOrder.length; i++) {
      const mId = tabOrder[i];
      const tabC = scene.add.container(tabStartX + i * tabSpacing, 0);
      const bg = scene.add.graphics();
      const lbl = scene.add
        .text(0, -1, mId === 0 ? '★' : `${mId}`, {
          fontFamily: 'LilitaOne, sans-serif',
          fontSize: mId === 0 ? '18px' : '16px',
          color: '#FFF9EC',
          stroke: '#2E1608',
          strokeThickness: 4,
        })
        .setOrigin(0.5);
      const hit = scene.add
        .rectangle(0, 0, 40, 34, 0x000000, 0)
        .setInteractive({ useHandCursor: true })
        .setScrollFactor(0);
      hit.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
        pointer.event?.stopPropagation();
        this.selectMapChapter(mId);
      });
      tabC.add([bg, lbl, hit]);
      this.mapChapterBar.add(tabC);
      this.mapChapterTabs.push({ mapId: mId, container: tabC, bg, label: lbl });
    }

    this.mapChapterBanner = scene.add
      .text(0, 0, '', {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: '13px',
        color: '#FFF8EC',
        stroke: '#0B2340',
        strokeThickness: 2,
        lineSpacing: 3,
        backgroundColor: 'rgba(11, 35, 64, 0.78)',
        padding: { x: 10, y: 5 },
        align: 'center',
      })
      .setOrigin(0.5);

    this.mapContainer.add([this.mapChapterBar, this.mapChapterBanner]);

    // Create 7 reusable stage nodes for the active story map (or 2 for Bonus Atolls)
    for (let slotIdx = 0; slotIdx < 7; slotIdx++) {
      const nodeContainer = scene.add.container(0, 0);
      const pearlBg = scene.add.graphics();
      const numText = scene.add
        .text(0, -1, `${slotIdx + 1}`, {
          fontFamily: 'LilitaOne, sans-serif',
          fontSize: '26px',
          color: '#FFFFFF',
          stroke: '#0B2340',
          strokeThickness: 6,
        })
        .setOrigin(0.5);

      const lockIcon = scene.add.image(0, 0, 'ui_lock').setScale(0.66).setVisible(false);

      const namePill = scene.add
        .text(0, 36, '', {
          fontFamily: 'LilitaOne, sans-serif',
          fontSize: '13.5px',
          color: '#FFFFFF',
          stroke: '#0B2340',
          strokeThickness: 3,
          backgroundColor: 'rgba(11, 35, 64, 0.88)',
          padding: { x: 8, y: 3 },
        })
        .setOrigin(0.5, 0);

      const tagPill = scene.add
        .text(0, -54, 'BOSS', {
          fontFamily: 'LilitaOne, sans-serif',
          fontSize: '12px',
          color: '#FFE047',
          stroke: '#0B2340',
          strokeThickness: 4,
          backgroundColor: '#C92A4C',
          padding: { x: 7, y: 2 },
        })
        .setOrigin(0.5, 0.5)
        .setVisible(false);

      const stars: Phaser.GameObjects.Image[] = [];
      for (let s = 0; s < 3; s++) {
        const star = scene.add.image((s - 1) * 18, -34, 'ui_star_dim').setScale(0.4);
        stars.push(star);
      }

      const hit = scene.add
        .circle(0, 0, 34, 0x000000, 0)
        .setInteractive({ useHandCursor: true })
        .setScrollFactor(0);

      const nodeRef: MapNodeUI = {
        levelId: slotIdx + 1,
        isBonus: false,
        container: nodeContainer,
        pearlBg,
        numText,
        namePill,
        tagPill,
        lockIcon,
        stars,
        hit,
      };

      hit.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
        pointer.event?.stopPropagation();
        this.selectMapLevel(nodeRef.levelId, true);
      });
      hit.on('pointerover', () => {
        nodeContainer.setScale(nodeContainer.scaleX * 1.07);
      });
      hit.on('pointerout', () => {
        const baseScale = nodeContainer.getData('baseScale') ?? 1;
        nodeContainer.setScale(baseScale);
      });

      nodeContainer.add([pearlBg, numText, lockIcon, namePill, ...stars, tagPill, hit]);
      this.mapContainer.add(nodeContainer);
      this.mapNodes.push(nodeRef);
    }

    this.mapFinnyAvatar = scene.add.image(0, 0, 'player_fish').setScale(0.16);
    this.mapContainer.add(this.mapFinnyAvatar);
    scene.tweens.add({
      targets: this.mapFinnyAvatar,
      angle: 6,
      duration: 750,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });

    // Bottom Story Info Wood-Plank Banner
    this.storyBarContainer = scene.add.container(0, 0);
    this.storyBarBg = scene.add.graphics();
    this.storyPortraitRing = scene.add.graphics();

    this.storyPortrait = scene.add.image(-366, 0, 'player_fish').setScale(0.155);
    this.storyLevelTitle = scene.add
      .text(-308, -42, 'MAP 1 • LEVEL 1: FIRST BITE', {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '21px',
        color: '#FFE65C',
        stroke: '#2E1608',
        strokeThickness: 5,
      })
      .setOrigin(0, 0.5);
    this.storyText = scene.add
      .text(-308, 0, '', {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: '13.5px',
        color: '#FFF8EC',
        stroke: '#2E1608',
        strokeThickness: 2,
        lineSpacing: 3,
        wordWrap: { width: 500, useAdvancedWrap: true },
      })
      .setOrigin(0, 0.5);
    this.storyMetaText = scene.add
      .text(-308, 44, '', {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '13px',
        color: '#7CF2FF',
        stroke: '#2E1608',
        strokeThickness: 3,
      })
      .setOrigin(0, 0.5);

    this.diveInBtn = this.createCartoonButton(
      316,
      0,
      180,
      68,
      'DIVE IN!',
      0x39d966,
      0x1c9942,
      () => {
        const lvl = getLevelConfig(this.selectedLevelId);
        if (this.isLevelUnlocked(lvl)) {
          this.callbacks.onStartLevel(this.selectedLevelId);
        }
      },
      '28px'
    );

    this.diveInLockedOverlay = scene.add.container(316, 0).setVisible(false);
    const lockPlate = scene.add.graphics();
    this.drawCartoonPill(lockPlate, -90, -34, 180, 68, 0x2e1608, 0x3b5870, 4, 0.96);
    const lockLbl = scene.add
      .text(0, 0, 'LOCKED', {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '24px',
        color: '#C7D8E8',
        stroke: '#2E1608',
        strokeThickness: 5,
      })
      .setOrigin(0.5);
    this.diveInLockedOverlay.add([lockPlate, lockLbl]);

    this.storyBarContainer.add([
      this.storyBarBg,
      this.storyPortraitRing,
      this.storyPortrait,
      this.storyLevelTitle,
      this.storyText,
      this.storyMetaText,
      this.diveInBtn,
      this.diveInLockedOverlay,
    ]);
    this.mapContainer.add(this.storyBarContainer);
    this.mapContainer.setScrollFactor(0, 0, true);

    // =========================================================================
    // --- GAME OVER / VICTORY OVERLAY ---
    // =========================================================================
    this.endContainer = scene.add.container(0, 0).setDepth(650).setVisible(false);
    this.endScrim = scene.add.rectangle(0, 0, 100, 100, 0x041d33, 0.58).setOrigin(0, 0);
    this.endCard = scene.add.container(0, 0);

    const endPanel = scene.add.graphics();
    this.drawCartoonPill(endPanel, -255, -212, 510, 428, 0x0b2a4a, 0x134a78, 6);

    this.endHeader = scene.add
      .text(0, -162, 'FIN-ISHED!', {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '50px',
        color: '#FFE047',
        stroke: '#0B2340',
        strokeThickness: 10,
      })
      .setOrigin(0.5);

    this.endSub = scene.add
      .text(0, -112, 'Watch out for bigger predators!', {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: '15px',
        color: '#C9F3FF',
        stroke: '#0B2340',
        strokeThickness: 4,
        align: 'center',
        wordWrap: { width: 452, useAdvancedWrap: true },
      })
      .setOrigin(0.5);

    for (let s = 0; s < 3; s++) {
      const star = scene.add.image((s - 1) * 52, -70, 'ui_star_dim').setScale(0.92);
      this.endStars.push(star);
    }

    this.endScoreVal = scene.add
      .text(0, -18, 'SCORE: 0', {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '32px',
        color: '#FFFFFF',
        stroke: '#0B2340',
        strokeThickness: 7,
      })
      .setOrigin(0.5);

    this.endBestVal = scene.add
      .text(0, 18, 'HIGH SCORE: 0', {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '21px',
        color: '#FFE047',
        stroke: '#0B2340',
        strokeThickness: 5,
      })
      .setOrigin(0.5);

    this.endNewBest = scene.add
      .text(146, 18, 'NEW!', {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '20px',
        color: '#6BFF8A',
        stroke: '#0B2340',
        strokeThickness: 5,
      })
      .setOrigin(0.5)
      .setVisible(false);

    this.endPearlsVal = scene.add
      .text(0, 52, 'PEARLS EARNED: +0  •  TOTAL: 0', {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '20px',
        color: '#9BF9FF',
        stroke: '#0B2340',
        strokeThickness: 5,
      })
      .setOrigin(0.5);

    this.endStatsText = scene.add
      .text(0, 82, 'Fish Chomped: 0  •  Best Combo: x1', {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: '15px',
        color: '#C9F3FF',
        stroke: '#0B2340',
        strokeThickness: 3,
      })
      .setOrigin(0.5);

    this.nextLevelBtn = this.createCartoonButton(
      -98,
      150,
      200,
      62,
      'NEXT LEVEL',
      0x39d966,
      0x1c9942,
      () => this.callbacks.onNextLevel(),
      '26px'
    );

    this.playAgainBtn = this.createCartoonButton(
      -98,
      150,
      200,
      62,
      'TRY AGAIN',
      0x39d966,
      0x1c9942,
      () => this.callbacks.onReplayLevel(),
      '26px'
    );

    this.endMapBtn = this.createCartoonButton(
      114,
      150,
      176,
      62,
      'REEF MAP',
      0x3ba8e6,
      0x1b6394,
      () => this.callbacks.onOpenMap(),
      '24px'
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
      this.endMapBtn,
    ]);
    this.endContainer.add([this.endScrim, this.endCard]);
    this.endContainer.setScrollFactor(0, 0, true);

    for (const obj of this.getScreenObjects()) {
      obj.setData('screenUI', true);
    }

    const dpr = Math.min(2, Math.max(1, window.devicePixelRatio || 1));
    this.layout(
      Math.max(320, scene.scale.width / dpr),
      Math.max(240, scene.scale.height / dpr),
      dpr
    );

    this.fontRefreshHandler = () => {
      this.refreshAllTexts();
    };
    window.addEventListener('chomp:fonts-loaded', this.fontRefreshHandler);
  }

  public getScreenObjects(): Phaser.GameObjects.GameObject[] {
    return [
      this.hudContainer,
      this.titleContainer,
      this.mapContainer,
      this.endContainer,
      this.bannerText,
      this.tutorialContainer,
    ];
  }

  public destroy(): void {
    if (this.fontRefreshHandler) {
      window.removeEventListener('chomp:fonts-loaded', this.fontRefreshHandler);
      this.fontRefreshHandler = null;
    }
  }

  private walkTexts(
    node: Phaser.GameObjects.GameObject,
    fn: (txt: Phaser.GameObjects.Text) => void
  ): void {
    if (node instanceof Phaser.GameObjects.Text) {
      fn(node);
      return;
    }
    if (node instanceof Phaser.GameObjects.Container) {
      for (const child of node.list) {
        this.walkTexts(child, fn);
      }
    }
  }

  private applyTextResolution(dpr: number): void {
    if (Math.abs(this.appliedTextDpr - dpr) < 0.05) return;
    this.appliedTextDpr = dpr;
    for (const root of this.getScreenObjects()) {
      this.walkTexts(root, (txt) => {
        txt.setResolution(dpr);
      });
    }
  }

  public refreshAllTexts(): void {
    for (const root of this.getScreenObjects()) {
      this.walkTexts(root, (txt) => {
        txt.updateText();
      });
    }
    this.layout(this.lastLayoutCssW, this.lastLayoutCssH, this.currentDpr);
  }

  private isLevelUnlocked(lvl: LevelConfig): boolean {
    if (lvl.isBonus) {
      return this.currentSave.unlockedLevel >= (lvl.unlockRequirement ?? 1);
    }
    return lvl.id <= this.currentSave.unlockedLevel;
  }

  private fitTextWidth(
    txt: Phaser.GameObjects.Text,
    maxW: number,
    maxH?: number
  ): number {
    txt.setScale(1);
    const w = txt.width || 1;
    const h = txt.height || 1;
    let scale = w > maxW ? maxW / w : 1;
    if (maxH !== undefined && h * scale > maxH) {
      scale = Math.min(scale, maxH / h);
    }
    txt.setScale(scale);
    return scale;
  }

  private createCartoonButton(
    x: number,
    y: number,
    w: number,
    h: number,
    label: string,
    topColor: number,
    shadowColor: number,
    onClick: () => void,
    fontSize = '34px'
  ): Phaser.GameObjects.Container {
    const btn = this.scene.add.container(x, y);
    const gfx = this.scene.add.graphics();
    const hoverColor = Phaser.Display.Color.IntegerToColor(topColor).brighten(16).color;

    const drawBtn = (fill: number) => {
      gfx.clear();
      const left = -w / 2;
      const top = -h / 2;
      const r = 12;

      // Deep carved driftwood shadow base
      gfx.fillStyle(shadowColor, 1);
      gfx.fillRoundedRect(left, top + 5, w, h, r);
      gfx.lineStyle(4, 0x2e1608, 1);
      gfx.strokeRoundedRect(left, top + 5, w, h, r);

      // Main painted wooden plank face
      gfx.fillStyle(fill, 1);
      gfx.fillRoundedRect(left, top, w, h - 4, r);

      // Warm top wooden bevel highlight
      gfx.fillStyle(0xfff1cf, 0.28);
      gfx.fillRoundedRect(left + 7, top + 4, w - 14, Math.max(7, h * 0.2), 5);

      // Subtle horizontal wood grain streaks
      gfx.lineStyle(1.8, 0x2e1608, 0.22);
      const grainY1 = top + h * 0.42;
      const grainY2 = top + h * 0.68;
      gfx.lineBetween(left + 12, grainY1, left + w * 0.44, grainY1);
      gfx.lineBetween(left + w * 0.56, grainY1 + 2, left + w - 12, grainY1 + 2);
      gfx.lineBetween(left + 16, grainY2, left + w - 18, grainY2);

      // Small driftwood notches on left/right ends
      gfx.fillStyle(0x2e1608, 0.55);
      gfx.fillTriangle(left + 1, top + h * 0.45, left + 7, top + h * 0.5, left + 1, top + h * 0.56);
      gfx.fillTriangle(left + w - 1, top + h * 0.36, left + w - 7, top + h * 0.42, left + w - 1, top + h * 0.48);

      // Corner brass/iron nail pegs
      const nailInset = 9;
      gfx.fillStyle(0x3d1e0c, 0.78);
      gfx.fillCircle(left + nailInset, top + nailInset, 2.5);
      gfx.fillCircle(left + w - nailInset, top + nailInset, 2.5);
      gfx.fillCircle(left + nailInset, top + h - 4 - nailInset, 2.5);
      gfx.fillCircle(left + w - nailInset, top + h - 4 - nailInset, 2.5);

      // Crisp dark-wood outline
      gfx.lineStyle(4, 0x2e1608, 1);
      gfx.strokeRoundedRect(left, top, w, h - 4, r);
    };
    drawBtn(topColor);

    const txt = this.scene.add
      .text(0, -2, label, {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize,
        color: '#FFF9EC',
        stroke: '#2E1608',
        strokeThickness: 6,
      })
      .setOrigin(0.5);
    this.fitTextWidth(txt, Math.max(24, w - 22), Math.max(18, h - 14));

    const hit = this.scene.add
      .rectangle(0, 0, w, h, 0x000000, 0)
      .setInteractive({ useHandCursor: true })
      .setScrollFactor(0);

    hit.on('pointerover', () => {
      btn.setScale(1.05);
      drawBtn(hoverColor);
    });
    hit.on('pointerout', () => {
      btn.setScale(1.0);
      drawBtn(topColor);
    });
    hit.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      pointer.event?.stopPropagation();
      btn.setScale(0.95);
      onClick();
    });

    btn.add([gfx, txt, hit]);
    return btn;
  }

  private drawCartoonPill(
    gfx: Phaser.GameObjects.Graphics,
    x: number,
    y: number,
    w: number,
    h: number,
    _borderColor: number,
    fillColor: number,
    strokeW: number,
    alpha = 0.96
  ): void {
    gfx.clear();
    // Map legacy blue fills to warm weathered driftwood/oak wood tones while keeping special tints (like boss crimson)
    const isBossTint = fillColor === 0x451430;
    const baseWood = isBossTint ? 0x6e242a : fillColor === 0x0f3f69 ? 0x8d5227 : 0x9e6030;
    const lowerWood = isBossTint ? 0x4a1419 : 0x723f1c;
    const highlightWood = isBossTint ? 0xa3434a : 0xd69658;
    const darkBorder = 0x2e1608;
    const radius = Math.min(14, h * 0.28);

    // Outer drop shadow lip
    gfx.fillStyle(darkBorder, alpha * 0.65);
    gfx.fillRoundedRect(x, y + 3, w, h, radius);

    // Main weathered wooden plank body
    gfx.fillStyle(baseWood, alpha);
    gfx.fillRoundedRect(x, y, w, h, radius);

    // Lower darker bevel plank half
    gfx.fillStyle(lowerWood, alpha * 0.65);
    gfx.fillRoundedRect(x + 2, y + h * 0.56, w - 4, h * 0.44 - 2, Math.max(4, radius - 3));

    // Top warm beveled wood rim highlight
    gfx.fillStyle(highlightWood, alpha * 0.42);
    gfx.fillRoundedRect(x + 6, y + 3, w - 12, Math.max(5, Math.min(12, h * 0.18)), 4);

    // Subtle organic wood-grain lines
    gfx.lineStyle(1.6, darkBorder, 0.22 * alpha);
    const grainRows = h > 120 ? 5 : h > 55 ? 2 : 1;
    for (let i = 1; i <= grainRows; i++) {
      const gy = y + (h / (grainRows + 1)) * i;
      gfx.lineBetween(x + 12, gy, x + w * 0.46, gy);
      gfx.lineBetween(x + w * 0.54, gy + 1.5, x + w - 12, gy + 1.5);
    }

    // Small rustic notches on larger signboards
    if (w >= 110 && h >= 40) {
      gfx.fillStyle(darkBorder, 0.5 * alpha);
      gfx.fillTriangle(x + 1, y + h * 0.38, x + 6, y + h * 0.44, x + 1, y + h * 0.5);
      gfx.fillTriangle(x + w - 1, y + h * 0.52, x + w - 6, y + h * 0.58, x + w - 1, y + h * 0.64);
    }

    // Corner wooden pegs / nail heads
    if (w >= 60 && h >= 32) {
      const inset = 8;
      gfx.fillStyle(0x3a1c0a, 0.8 * alpha);
      gfx.fillCircle(x + inset, y + inset, 2.3);
      gfx.fillCircle(x + w - inset, y + inset, 2.3);
      gfx.fillCircle(x + inset, y + h - inset, 2.3);
      gfx.fillCircle(x + w - inset, y + h - inset, 2.3);
    }

    // Bold dark-wood outline
    gfx.lineStyle(strokeW, darkBorder, 1);
    gfx.strokeRoundedRect(x, y, w, h, radius);
  }

  public layout(width: number, height: number, dpr = this.currentDpr): void {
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
      // Compact 2-row Floating Mobile Portrait HUD (leaves >88% of screen for gameplay)
      const pPad = 5;
      const rowScale = Math.min(0.62, Math.max(0.44, (width - pPad * 2) / 506));
      const row1Y = 5;
      const row2Scale = Math.min(0.54, Math.max(0.42, (width - pPad * 2) / 476));
      const row2Y = row1Y + Math.round(69 * rowScale);
      const totalBarH = row2Y + Math.round(68 * row2Scale);

      this.hudBarBg.clear();

      // Row 1: MENU + SFX + SET + Hearts (left), SCORE + PEARLS (center), ABILITY (right)
      this.menuGroup.setPosition(pPad, row1Y).setScale(rowScale);
      const abilityW = 128 * rowScale;
      const abilityX = width - pPad - abilityW;
      this.abilityGroup.setPosition(abilityX, row1Y).setScale(rowScale);
      const scoreW = 166 * rowScale;
      this.scoreGroup.setPosition(abilityX - 6 * rowScale - scoreW, row1Y).setScale(rowScale);

      // Row 2: GROWTH + Fish Menu (left), CHOMP! / Boss HP (right)
      this.growthGroup.setPosition(pPad, row2Y).setScale(row2Scale);
      const centerX = width - pPad - 114 * row2Scale;
      this.chompMeterGroup.setPosition(centerX, row2Y).setScale(row2Scale);
      this.bossBarContainer.setPosition(width * 0.5, row2Y).setScale(Math.min(0.76, (width - pPad * 2) / 316));
      this.powerupContainer.setPosition(width * 0.5, totalBarH + 5).setScale(row2Scale * 1.05);
    } else {
      // Single-row Floating Landscape / Desktop HUD over open ocean
      const hudScale = Math.min(
        1,
        Math.max(0.5, (width - pad * 2) / 1110),
        isShortLandscape ? Math.max(0.54, height / 520) : 1
      );

      this.hudBarBg.clear();

      const topY = Math.round(pad * 0.7);

      this.menuGroup.setPosition(pad, topY).setScale(hudScale);
      this.growthGroup.setPosition(pad + 194 * hudScale, topY).setScale(hudScale);

      const centerX = width * 0.5;
      this.chompMeterGroup.setPosition(centerX, topY).setScale(hudScale);
      const bossScale = width < 1050 ? hudScale * 0.84 : hudScale;
      this.bossBarContainer.setPosition(centerX, topY).setScale(bossScale);
      this.powerupContainer.setPosition(centerX, topY + 74 * hudScale).setScale(hudScale);

      const abilityW = 128 * hudScale;
      const abilityX = width - pad - abilityW;
      this.abilityGroup.setPosition(abilityX, topY).setScale(hudScale);

      const scoreW = 166 * hudScale;
      this.scoreGroup.setPosition(abilityX - 10 * hudScale - scoreW, topY).setScale(hudScale);
    }

    this.bannerText
      .setPosition((width / 2) * dpr, height * 0.3 * dpr)
      .setWordWrapWidth(Math.max(240, width - 40), true)
      .setScale(dpr);

    const tutLayout = this.getTutorialLayout(width, height);
    this.tutorialContainer
      .setPosition((width / 2) * dpr, tutLayout.y * dpr)
      .setScale(tutLayout.scale * dpr);

    // Title overlay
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
    this.titleCard
      .setPosition(width / 2, height * (isShortLandscape ? 0.55 : 0.52))
      .setScale(titleFit);

    // Map & End overlays
    this.layoutMap(width, height);

    this.endScrim.setSize(width, height);
    const endFit = Math.min(1, (width - 24) / 540, (height - 28) / 460);
    this.endCard.setPosition(width / 2, height / 2).setScale(endFit);
  }

  private getTutorialLayout(width: number, height: number): { scale: number; y: number } {
    const isPortrait = height > width || width < 600;
    const isShortLandscape = !isPortrait && height < 500;
    const maxTutW = isShortLandscape ? Math.max(260, width - 220) : width - 24;
    const scale = isPortrait
      ? Math.min(0.68, Math.max(0.48, maxTutW / 580))
      : Math.min(1, Math.max(0.5, maxTutW / 580));
    const y = isPortrait
      ? Math.max(115, height - 162)
      : height - Math.round(54 * scale) - (isShortLandscape ? 8 : 10);
    return { scale, y };
  }

  private mapBgQueued = new Set<string>();

  private getMapBgAsset(mapId: number): { key: string; path: string } {
    const MAP_BG_TABLE: Record<number, { key: string; path: string }> = {
      1: { key: 'reef_map', path: 'assets/backgrounds/reef_map.png' },
      2: { key: 'map_seagrass', path: 'assets/backgrounds/map_seagrass.png' },
      3: { key: 'map_coral_reef', path: 'assets/backgrounds/map_coral_reef.png' },
      4: { key: 'map_kelp', path: 'assets/backgrounds/map_kelp.png' },
      5: { key: 'map_shipwreck', path: 'assets/backgrounds/map_shipwreck.png' },
      6: { key: 'map_open_ocean', path: 'assets/backgrounds/map_open_ocean.png' },
      7: { key: 'map_frozen', path: 'assets/backgrounds/map_frozen.png' },
      8: { key: 'map_toxic', path: 'assets/backgrounds/map_toxic.png' },
      9: { key: 'map_abyss', path: 'assets/backgrounds/map_abyss.png' },
      10: { key: 'map_lair', path: 'assets/backgrounds/map_lair.png' },
      0: { key: 'map_bonus', path: 'assets/backgrounds/map_bonus.png' },
    };
    return MAP_BG_TABLE[mapId] ?? MAP_BG_TABLE[1];
  }

  public preloadAllMapBackgrounds(): void {
    const mapIds = [2, 3, 4, 5, 6, 7, 8, 9, 10, 0];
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

  private applyMapBackgroundForActiveChapter(): void {
    const asset = this.getMapBgAsset(this.activeMapId);
    const applyTex = (key: string) => {
      if (!this.mapBgImage || !this.scene.textures.exists(key)) return;
      this.mapBgImage.setTexture(key);
      const tex = this.scene.textures.get(key);
      const src = tex.getSourceImage() as { width?: number; height?: number } | null;
      const tw = src?.width || 2048;
      const th = src?.height || 1024;
      const w = this.lastLayoutCssW;
      const h = this.lastLayoutCssH;
      this.mapBgImage.setPosition(w / 2, h / 2).setScale(Math.max(w / tw, h / th));
    };

    if (this.scene.textures.exists(asset.key)) {
      applyTex(asset.key);
      return;
    }

    // Queue if not already background-preloading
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

  private layoutMap(width: number, height: number): void {
    this.mapTintOverlay.setSize(width, height);

    const activeTexKey = this.mapBgImage.texture?.key || 'reef_map';
    const texSrc = this.scene.textures.exists(activeTexKey)
      ? (this.scene.textures.get(activeTexKey).getSourceImage() as { width?: number; height?: number } | null)
      : null;
    const bgW = texSrc?.width || 2048;
    const bgH = texSrc?.height || 1024;
    const coverScale = Math.max(width / bgW, height / bgH);
    this.mapBgImage.setPosition(width / 2, height / 2).setScale(coverScale);

    const isPortrait = height > width;
    const isShortLandscape = !isPortrait && height < 500;
    const isTwoRowHeader = isPortrait || (width < 640 && !isShortLandscape);
    let chapterBarY = 78;

    if (isTwoRowHeader) {
      // Clean 2-row header on portrait/narrow screens so title & buttons never overlap
      const headerScale = Math.min(0.94, Math.max(0.58, (width - 24) / 360));
      const headerW = Math.min(width - 20, 356 * headerScale);
      this.mapHeaderBg.clear();
      this.drawCartoonPill(
        this.mapHeaderBg,
        width / 2 - headerW / 2,
        8,
        headerW,
        40,
        0x0b2a4a,
        0x134a78,
        4
      );
      this.mapHeaderTitle.setPosition(width / 2, 28);
      this.fitTextWidth(this.mapHeaderTitle, headerW - 22, 28);

      const btnScale = Math.min(0.84, Math.max(0.48, (width - 16) / 568));
      const rowY = 70;
      this.mapBackBtn.setPosition(8 + 50 * btnScale, rowY).setScale(btnScale);
      this.mapEvolveBtn
        .setPosition(8 + (100 + 5 + 56) * btnScale, rowY)
        .setScale(btnScale);
      this.mapMuteBtn.setPosition(width - 8 - 28 * btnScale, rowY).setScale(btnScale);
      this.mapSetBtn
        .setPosition(width - 8 - (56 + 5 + 29) * btnScale, rowY)
        .setScale(btnScale);
      this.mapShopBtn
        .setPosition(width - 8 - (56 + 5 + 58 + 5 + 53) * btnScale, rowY)
        .setScale(btnScale);
      this.mapPearlPill
        .setPosition(width - 8 - (56 + 5 + 58 + 5 + 106 + 5 + 46) * btnScale, rowY)
        .setScale(btnScale);
      chapterBarY = 108;
    } else {
      // Single-row top header (works for desktop AND compact mobile landscape!)
      const btnScale = isShortLandscape
        ? Math.min(0.76, Math.max(0.5, width / 980))
        : width < 960
          ? Math.max(0.66, width / 1020)
          : 1;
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
        0x0b2a4a,
        0x134a78,
        4
      );
      this.mapHeaderTitle.setPosition(width / 2, btnY);
      this.fitTextWidth(this.mapHeaderTitle, headerW - 22, headerH - 12);

      this.mapBackBtn.setPosition(12 + 50 * btnScale, btnY).setScale(btnScale);
      this.mapEvolveBtn
        .setPosition(12 + (100 + 8 + 56) * btnScale, btnY)
        .setScale(btnScale);
      this.mapMuteBtn.setPosition(width - 12 - 28 * btnScale, btnY).setScale(btnScale);
      this.mapSetBtn
        .setPosition(width - 12 - (56 + 6 + 29) * btnScale, btnY)
        .setScale(btnScale);
      this.mapShopBtn
        .setPosition(width - 12 - (56 + 6 + 58 + 6 + 53) * btnScale, btnY)
        .setScale(btnScale);
      this.mapPearlPill
        .setPosition(width - 12 - (56 + 6 + 58 + 6 + 106 + 6 + 46) * btnScale, btnY)
        .setScale(btnScale);
      chapterBarY = isShortLandscape ? 64 : 82;
    }

    const chapterScale = Math.min(
      isShortLandscape ? 0.84 : 1,
      Math.max(0.54, (width - 16) / 590)
    );
    this.mapChapterBar.setPosition(width / 2, chapterBarY).setScale(chapterScale);

    // Hide the long flavor sub-banner on very short mobile landscape screens so stage nodes have full room
    const showChapterBanner = !(isShortLandscape && height < 440);
    this.mapChapterBanner.setVisible(showChapterBanner);
    const bannerTop = chapterBarY + Math.round(22 * chapterScale) + 6;
    let bannerBottom = bannerTop;
    if (showChapterBanner) {
      this.mapChapterBanner.setScale(1);
      this.mapChapterBanner.setWordWrapWidth(Math.min(720, width - 28), true);
      const bannerH = Math.max(24, this.mapChapterBanner.height);
      const bannerY = bannerTop + bannerH * 0.5;
      this.mapChapterBanner.setPosition(width / 2, bannerY);
      bannerBottom = bannerTop + bannerH;
    }

    const mapTop = showChapterBanner ? bannerBottom + (isPortrait ? 12 : 10) : bannerTop + 8;

    let mapBottom: number;
    this.isPortraitStoryLayout = isPortrait;
    if (isPortrait) {
      // Dedicated readable portrait story card (no squished 860px scale!)
      const cardW = Math.min(width - 16, 460);
      const cardH = 118;
      this.storyBarBg.clear();
      this.drawCartoonPill(
        this.storyBarBg,
        -cardW / 2,
        -cardH / 2,
        cardW,
        cardH,
        0x0b2a4a,
        0x103d66,
        4.5,
        0.96
      );

      const pX = -cardW / 2 + 28;
      const pY = 8;
      this.storyPortraitRing.clear();
      this.storyPortraitRing.fillStyle(0x0b3f6b, 1);
      this.storyPortraitRing.fillCircle(pX, pY, 19);
      this.storyPortraitRing.lineStyle(3, 0x2e1608, 1);
      this.storyPortraitRing.strokeCircle(pX, pY, 19);
      this.storyPortraitRing.lineStyle(2, 0x7cf2ff, 0.75);
      this.storyPortraitRing.strokeCircle(pX, pY, 15.5);
      this.storyPortrait.setPosition(pX, pY).setScale(0.088);

      const btnScale = 0.64;
      const btnW = 180 * btnScale;
      const btnX = cardW / 2 - 10 - btnW * 0.5;
      const btnY = 12;
      this.diveInBtn.setPosition(btnX, btnY).setScale(btnScale);
      this.diveInLockedOverlay.setPosition(btnX, btnY).setScale(btnScale);

      const titleLeft = -cardW / 2 + 12;
      const textLeft = -cardW / 2 + 54;
      const textRight = btnX - btnW * 0.5 - 10;
      this.storyTitleMaxW = cardW - 24;
      this.storyTextMaxW = Math.max(120, textRight - textLeft);
      this.storyTextMaxH = 44;
      this.storyMetaMaxW = Math.max(140, textRight - titleLeft);

      this.storyLevelTitle.setFontSize(16).setStroke('#2E1608', 4).setPosition(titleLeft, -cardH / 2 + 19);
      this.storyText
        .setFontSize(12.5)
        .setStroke('#2E1608', 2)
        .setPosition(textLeft, 6)
        .setWordWrapWidth(this.storyTextMaxW, true);
      this.storyMetaText.setFontSize(11.5).setStroke('#2E1608', 3).setPosition(titleLeft, cardH / 2 - 15);

      this.storyBarContainer.setPosition(width / 2, height - cardH * 0.5 - 8).setScale(1);
      mapBottom = height - cardH - 16;
    } else {
      const storyFit = Math.min(
        1,
        (width - 16) / 880,
        (height * (isShortLandscape ? 0.25 : 0.24)) / 138
      );
      const storyBarH = 134 * storyFit;
      mapBottom = height - storyBarH - (isShortLandscape ? 12 : 20);

      this.storyBarBg.clear();
      this.drawCartoonPill(this.storyBarBg, -430, -67, 860, 134, 0x0b2a4a, 0x103d66, 5, 0.96);

      this.storyPortraitRing.clear();
      this.storyPortraitRing.fillStyle(0x0b3f6b, 1);
      this.storyPortraitRing.fillCircle(-366, 0, 38);
      this.storyPortraitRing.lineStyle(4, 0x2e1608, 1);
      this.storyPortraitRing.strokeCircle(-366, 0, 38);
      this.storyPortraitRing.lineStyle(2.5, 0x7cf2ff, 0.75);
      this.storyPortraitRing.strokeCircle(-366, 0, 33);
      this.storyPortrait.setPosition(-366, 0).setScale(0.155);

      this.diveInBtn.setPosition(316, 0).setScale(1);
      this.diveInLockedOverlay.setPosition(316, 0).setScale(1);

      this.storyTitleMaxW = 502;
      this.storyTextMaxW = 502;
      this.storyTextMaxH = 46;
      this.storyMetaMaxW = 502;

      this.storyLevelTitle.setFontSize(21).setStroke('#2E1608', 5).setPosition(-308, -42);
      this.storyText
        .setFontSize(13.5)
        .setStroke('#2E1608', 2)
        .setPosition(-308, 0)
        .setWordWrapWidth(500, true);
      this.storyMetaText.setFontSize(13).setStroke('#2E1608', 3).setPosition(-308, 44);

      this.storyBarContainer
        .setPosition(width / 2, height - storyBarH * 0.5 - (isShortLandscape ? 8 : 12))
        .setScale(storyFit);
    }

    const usableH = Math.max(110, mapBottom - mapTop);

    const chapterLevels = getLevelsForMap(this.activeMapId);
    const nodePositions: { x: number; y: number }[] = [];
    const nodeScale = isPortrait
      ? Math.min(0.96, Math.max(0.76, width / 420))
      : isShortLandscape
        ? Math.min(0.76, Math.max(0.56, height / 520))
        : Math.min(1, Math.max(0.64, Math.min(width / 980, height / 660)));

    // In portrait mode, lay out the 7 nodes along a winding vertical S-curve so labels never crowd!
    const portraitXPattern = [0.26, 0.72, 0.3, 0.74, 0.26, 0.72, 0.5];

    for (let i = 0; i < this.mapNodes.length; i++) {
      const nodeUI = this.mapNodes[i];
      const lvl = chapterLevels[i];
      if (!lvl) {
        nodeUI.container.setVisible(false);
        continue;
      }
      nodeUI.container.setVisible(true);

      let nx: number;
      let ny: number;
      if (isPortrait) {
        const count = chapterLevels.length;
        if (count <= 2) {
          nx = width * (i === 0 ? 0.32 : 0.68);
          ny = mapTop + usableH * (i === 0 ? 0.38 : 0.64);
        } else {
          const frac = count > 1 ? i / (count - 1) : 0.5;
          nx = width * (portraitXPattern[i % portraitXPattern.length] ?? 0.5);
          ny = mapTop + 34 + (usableH - 76) * frac;
        }
      } else {
        nx = width * (0.08 + lvl.mapX * 0.84);
        ny = mapTop + usableH * ((lvl.mapY - 0.16) / 0.62);
      }

      const marginTop = Math.round(34 * nodeScale) + 8;
      const marginBot = Math.round(44 * nodeScale) + 6;
      const clampedY = Phaser.Math.Clamp(ny, mapTop + marginTop, Math.max(mapTop + marginTop, mapBottom - marginBot));
      nodePositions.push({ x: nx, y: clampedY });
      nodeUI.container.setPosition(nx, clampedY).setScale(nodeScale);
      nodeUI.container.setData('baseScale', nodeScale);

      // Keep node namePill safely inside viewport horizontal margins so labels never clip off screen!
      const halfPillW = (nodeUI.namePill.width * nodeScale) * 0.5;
      let pillOffsetX = 0;
      if (nx - halfPillW < 8) {
        pillOffsetX = (8 - (nx - halfPillW)) / nodeScale;
      } else if (nx + halfPillW > width - 8) {
        pillOffsetX = (width - 8 - (nx + halfPillW)) / nodeScale;
      }
      nodeUI.namePill.setX(pillOffsetX);
    }

    // Draw glowing dotted swim currents connecting the active map's 7 stages
    this.mapPathGfx.clear();
    const drawSwimRoute = (
      a: { x: number; y: number },
      b: { x: number; y: number },
      unlocked: boolean,
      curveSign: number,
      isBonusRoute = false
    ) => {
      const dist = Phaser.Math.Distance.Between(a.x, a.y, b.x, b.y);
      const steps = Math.max(5, Math.round(dist / (32 * nodeScale)));
      for (let s = 1; s < steps; s++) {
        const frac = s / steps;
        const arcLift = Math.sin(frac * Math.PI) * 18 * curveSign * nodeScale;
        const px = Phaser.Math.Linear(a.x, b.x, frac);
        const py = Phaser.Math.Linear(a.y, b.y, frac) + arcLift;
        if (unlocked) {
          this.mapPathGfx.fillStyle(isBonusRoute ? 0xffe047 : 0x7cf8ff, 0.28);
          this.mapPathGfx.fillCircle(px, py, 10 * nodeScale);
        }
        this.mapPathGfx.fillStyle(0x0b2340, 0.88);
        this.mapPathGfx.fillCircle(px, py, (isBonusRoute ? 6.0 : 7.2) * nodeScale);
        this.mapPathGfx.fillStyle(
          unlocked ? (isBonusRoute ? 0xffe65c : 0xfff8d6) : 0x7aa4bf,
          unlocked ? 1 : 0.72
        );
        this.mapPathGfx.fillCircle(px, py, (isBonusRoute ? 3.8 : 4.8) * nodeScale);
      }
    };

    for (let i = 0; i < nodePositions.length - 1; i++) {
      const nextLvl = chapterLevels[i + 1];
      drawSwimRoute(
        nodePositions[i],
        nodePositions[i + 1],
        nextLvl ? this.isLevelUnlocked(nextLvl) : false,
        i % 2 === 0 ? -1 : 1,
        this.activeMapId === 0
      );
    }

    this.refreshMapSelectionVisuals(false);
  }

  public applySkinPreview(save: SaveData): void {
    this.currentSave = save;
    const skin = getShopItem(save.equippedSkin);
    let tint = skin?.tintHex ?? 0xffffff;
    if (save.equippedSkin === 'skin_cadet') {
      if (save.activeEvolutionForm === 'evo_form_zephyr') tint = 0x9ef8ff;
      else if (save.activeEvolutionForm === 'evo_form_titan') tint = 0xffd785;
      else if (save.activeEvolutionForm === 'evo_form_lumina') tint = 0xdec4ff;
    }
    const apply = (img: Phaser.GameObjects.Image) => {
      if (tint === 0xffffff) img.clearTint();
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

  public stepMapChapter(delta: number): void {
    const order = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 0];
    const idx = Math.max(0, order.indexOf(this.activeMapId));
    const nextIdx = (idx + delta + order.length) % order.length;
    this.selectMapChapter(order[nextIdx]);
  }

  public selectMapChapter(mapId: number): void {
    this.activeMapId = mapId;
    const chapterLevels = getLevelsForMap(mapId);
    if (chapterLevels.length > 0) {
      // Pick highest unlocked level in this chapter, or first stage as preview if locked
      const unlockedInChapter = chapterLevels.filter((l) => this.isLevelUnlocked(l));
      const pick =
        unlockedInChapter.length > 0
          ? unlockedInChapter[unlockedInChapter.length - 1]
          : chapterLevels[0];
      this.selectedLevelId = pick.id;
    }
    this.refreshMapNodesForActiveChapter();
    this.layoutMap(this.lastLayoutCssW, this.lastLayoutCssH);
  }

  private refreshMapNodesForActiveChapter(): void {
    const isBonusTab = this.activeMapId === 0;
    const mapCfg = isBonusTab ? null : getStoryMapConfig(this.activeMapId);

    this.applyMapBackgroundForActiveChapter();
    this.mapTintOverlay.setFillStyle(mapCfg ? mapCfg.mapTintHex : 0x05243b, 0.08);
    this.mapHeaderTitle.setText(
      isBonusTab
        ? 'BONUS ATOLLS ★'
        : `MAP ${mapCfg!.mapId}/10 • ${mapCfg!.title.toUpperCase()}`
    );
    this.mapChapterBanner.setText(
      isBonusTab
        ? 'Special predator-free bonus islands packed with extra Pearls & Sky-Breach arcs!'
        : mapCfg!.story
    );

    // Style the 10 story map tabs + bonus star tab
    for (const tab of this.mapChapterTabs) {
      const isSelected = tab.mapId === this.activeMapId;
      const tabLevels = getLevelsForMap(tab.mapId);
      const anyUnlocked = tabLevels.some((l) => this.isLevelUnlocked(l));
      const allCleared =
        tabLevels.length > 0 && tabLevels.every((l) => (this.currentSave.levelStars[l.id] ?? 0) > 0);

      tab.bg.clear();
      const fill = isSelected
        ? tab.mapId === 0
          ? 0xffd84d
          : Phaser.Display.Color.HexStringToColor(
              STORY_MAPS.find((m) => m.mapId === tab.mapId)?.badgeColor ?? '#4EE1FF'
            ).color
        : allCleared
          ? 0x2ca85c
          : anyUnlocked
            ? 0x8d5227
            : 0x3b4d5e;
      tab.bg.fillStyle(fill, isSelected ? 1 : 0.94);
      tab.bg.fillRoundedRect(-18, -16, 36, 32, 9);
      tab.bg.lineStyle(isSelected ? 3.5 : 2.5, isSelected ? 0xffe65c : 0x2e1608, 1);
      tab.bg.strokeRoundedRect(-18, -16, 36, 32, 9);
      tab.label.setColor(isSelected ? '#FFFFFF' : anyUnlocked ? '#FFF4D6' : '#A9BED0');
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
      const badgeHex = Phaser.Display.Color.HexStringToColor(lvl.badgeColor).color;

      node.numText.setText(lvl.isBonus ? '★' : `${lvl.id}`);
      node.namePill.setText(lvl.name);
      node.namePill.setColor(lvl.isBonus ? '#FFE65C' : '#FFFFFF');

      if (node.tagPill) {
        if (lvl.boss || lvl.isBonus) {
          node.tagPill.setVisible(true);
          node.tagPill.setText(lvl.isBonus ? 'BONUS' : 'BOSS');
          node.tagPill.setBackgroundColor(lvl.isBonus ? '#FFE047' : '#C92A4C');
          node.tagPill.setColor(lvl.isBonus ? '#0B2340' : '#FFE047');
          node.tagPill.setAlpha(unlocked ? 1 : 0.68);
        } else {
          node.tagPill.setVisible(false);
        }
      }

      node.pearlBg.clear();
      node.pearlBg.fillStyle(lvl.boss ? 0xff4b7d : lvl.isBonus ? 0xffe047 : 0x0b2340, 1);
      node.pearlBg.fillCircle(0, 0, lvl.boss || lvl.isBonus ? 32 : 31);
      node.pearlBg.fillStyle(0x0b2340, 1);
      node.pearlBg.fillCircle(0, 0, 29);
      node.pearlBg.fillStyle(unlocked ? badgeHex : 0x3b5870, 1);
      node.pearlBg.fillCircle(0, 0, 25);
      node.pearlBg.fillStyle(0xffffff, unlocked ? 0.42 : 0.16);
      node.pearlBg.fillEllipse(-8, -10, 14, 9);

      node.numText.setVisible(unlocked);
      node.lockIcon.setVisible(!unlocked);
      node.namePill.setAlpha(unlocked ? 1 : 0.7);

      for (let s = 0; s < 3; s++) {
        node.stars[s].setVisible(unlocked);
        node.stars[s].setTexture(s < stars ? 'ui_star_gold' : 'ui_star_dim');
      }
    }
  }

  public refreshMapData(save: SaveData, preferredLevelId?: number): void {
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

  public selectMapLevel(levelId: number, animate = true): void {
    const lvl = getLevelConfig(levelId);
    this.selectedLevelId = lvl.id;
    this.refreshMapSelectionVisuals(animate);
  }

  private refreshMapSelectionVisuals(animate: boolean): void {
    const lvl = getLevelConfig(this.selectedLevelId);
    const unlocked = this.isLevelUnlocked(lvl);
    const node = this.mapNodes.find((n) => n.container.visible && n.levelId === this.selectedLevelId);

    if (node) {
      const tx = node.container.x;
      const ty = node.container.y;
      const sc = node.container.getData('baseScale') ?? node.container.scaleX;

      this.mapSelectRing.clear();
      this.mapSelectRing.lineStyle(5, unlocked ? 0xffe65c : 0x9bb5c9, 1);
      this.mapSelectRing.strokeCircle(tx, ty, 38 * sc);
      this.mapSelectRing.lineStyle(3, 0xffffff, 0.85);
      this.mapSelectRing.strokeCircle(tx, ty, 43 * sc);

      const avatarX = Math.max(36, tx - 56 * sc);
      const avatarY = ty - 14 * sc;
      if (animate) {
        this.scene.tweens.killTweensOf(this.mapFinnyAvatar);
        this.scene.tweens.add({
          targets: this.mapFinnyAvatar,
          x: avatarX,
          y: avatarY,
          duration: 320,
          ease: 'Back.easeOut',
        });
      } else {
        this.mapFinnyAvatar.setPosition(avatarX, avatarY);
      }
      this.mapFinnyAvatar.setScale(0.16 * sc).setVisible(true);
    } else {
      this.mapSelectRing.clear();
      this.mapFinnyAvatar.setVisible(false);
    }

    this.diveInBtn.setVisible(unlocked);
    this.diveInLockedOverlay.setVisible(!unlocked);

    const best = this.currentSave.levelBestScores[lvl.id] ?? 0;
    const stars = this.currentSave.levelStars[lvl.id] ?? 0;
    const prefix = lvl.isBonus ? 'BONUS ATOLL' : `MAP ${lvl.mapId} • LVL ${lvl.id}`;
    const extraTag = lvl.boss
      ? ` • BOSS`
      : lvl.allowBreach
        ? ' • SKY BREACH'
        : '';
    this.storyLevelTitle.setText(`${prefix}  •  ${lvl.name.toUpperCase()}`);
    this.storyLevelTitle.setColor(lvl.badgeColor);
    this.fitTextWidth(this.storyLevelTitle, this.storyTitleMaxW);

    this.storyText.setText(lvl.story);
    this.storyText.setWordWrapWidth(this.storyTextMaxW, true);
    this.fitTextWidth(this.storyText, this.storyTextMaxW, this.storyTextMaxH);

    this.storyMetaText.setText(
      unlocked
        ? `${lvl.biome.toUpperCase()}${extraTag}  •  BEST: ${best} (${stars}/3 ★)`
        : `CLEAR LEVEL ${Math.max(1, lvl.id - 1)} TO UNLOCK  •  ${lvl.biome.toUpperCase()}`
    );
    this.fitTextWidth(this.storyMetaText, this.storyMetaMaxW);
  }

  public getSelectedLevelId(): number {
    return this.selectedLevelId;
  }

  public setScreen(screen: GameScreen, save: SaveData): void {
    this.currentSave = save;
    this.applySkinPreview(save);
    this.titleContainer.setVisible(screen === 'title');
    this.mapContainer.setVisible(screen === 'map');
    this.hudContainer.setVisible(screen === 'playing');
    this.endContainer.setVisible(screen === 'gameover');
    if (screen !== 'playing') {
      this.hideTutorialPrompt(true);
    }

    if (screen === 'title') {
      if (save.highScore > 0) {
        this.titleHighScore.setText(`HIGH SCORE: ${save.highScore}`).setVisible(true);
        this.fitTextWidth(this.titleHighScore, 460);
      } else {
        this.titleHighScore.setVisible(false);
      }
    } else if (screen === 'map') {
      this.refreshMapData(save);
    }
  }

  public showEndSummary(params: {
    victory: boolean;
    levelId: number;
    levelName: string;
    hasNextLevel: boolean;
    starsEarned: number;
    score: number;
    highScore: number;
    isNewBest: boolean;
    fishEaten: number;
    bestCombo: number;
    pearlsEarned: number;
    totalPearls: number;
    growthPearlsEarned?: number;
  }): void {
    this.endHeader.setText(params.victory ? 'LEVEL CLEAR!' : 'FIN-ISHED!');
    this.endHeader.setColor(params.victory ? '#6BFF8A' : '#FFE047');
    this.fitTextWidth(this.endHeader, 456);

    this.endSub.setText(
      params.victory
        ? params.hasNextLevel
          ? `${params.levelName} cleared! Spend your Pearls in the Shop or Evolution Tree!`
          : 'You mastered the reef! Evolve & customize Finny!'
        : `Watch out for nearby predators in ${params.levelName}!`
    );
    this.fitTextWidth(this.endSub, 456, 40);

    for (let s = 0; s < 3; s++) {
      this.endStars[s].setVisible(params.victory);
      this.endStars[s].setTexture(s < params.starsEarned ? 'ui_star_gold' : 'ui_star_dim');
    }

    this.endScoreVal.setText(`SCORE: ${params.score}`);
    this.fitTextWidth(this.endScoreVal, 456);

    this.endBestVal.setText(`HIGH SCORE: ${params.highScore}`);
    this.fitTextWidth(this.endBestVal, params.isNewBest ? 360 : 456);
    this.endNewBest.setVisible(params.isNewBest);
    if (params.isNewBest) {
      this.endNewBest.setX(Math.min(204, this.endBestVal.displayWidth * 0.5 + 36));
    }

    const gpEarned = params.growthPearlsEarned ?? 0;
    this.endPearlsVal.setText(
      gpEarned > 0
        ? `PEARLS: +${params.pearlsEarned}  •  GROWTH PEARLS: +${gpEarned}`
        : `PEARLS EARNED: +${params.pearlsEarned}   •   TOTAL: ${params.totalPearls}`
    );
    this.fitTextWidth(this.endPearlsVal, 456);

    this.endStatsText.setText(
      `Fish Chomped: ${params.fishEaten}  •  Best Combo: x${params.bestCombo}`
    );
    this.fitTextWidth(this.endStatsText, 456);

    const showNext = params.victory && params.hasNextLevel;
    this.nextLevelBtn.setVisible(showNext);
    this.playAgainBtn.setVisible(!showNext);

    this.endContainer.setVisible(true);
    this.endCard.setScale(0.84);
    const targetScale = Math.min(
      1,
      (this.lastLayoutCssW - 32) / 540,
      (this.lastLayoutCssH - 32) / 460
    );
    this.scene.tweens.add({
      targets: this.endCard,
      scale: targetScale,
      duration: 280,
      ease: 'Back.easeOut',
    });
  }

  public setMutedVisual(muted: boolean): void {
    const lbl = muted ? 'OFF' : 'SFX';
    const col = muted ? '#FF7B89' : '#7BF2FF';
    this.muteLabel.setText(lbl).setColor(col);
    this.mapMuteLabel.setText(lbl).setColor(col);
    this.titleMuteLabel.setText(lbl).setColor(col);
  }

  private refreshFishMenu(level: LevelConfig, playerTier: number, megaJawActive: boolean): void {
    // Pick up to 4 representative species across tiers 0, 1, 2, 3 for this level
    const picks: FishKind[] = [];
    for (const targetTier of [0, 1, 2, 3]) {
      const candidate = level.biomeFish.find((k) => FISH_SPECIES[k].tier === targetTier);
      if (candidate) picks.push(candidate);
    }
    // If fewer than 4, pad with additional unique species from biomeFish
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
      const iconKey =
        kind === 'barracuda' ? 'barracuda' : kind === 'shark' ? 'shark' : cfg.textureKey;
      slot.icon.setTexture(iconKey);
      // Fit cleanly inside 36x24
      const aspect = cfg.opaqueWidthPx / Math.max(1, cfg.opaqueHeightPx);
      const drawH = aspect > 1.5 ? 20 : 24;
      const drawW = Math.min(36, drawH * aspect);
      slot.icon.setDisplaySize(drawW, drawH);

      const canEat = megaJawActive || playerTier >= cfg.tier;
      const isDanger = cfg.predator && !canEat;

      slot.ring.clear();
      slot.ring.fillStyle(isDanger ? 0x4d1424 : canEat ? 0x0c4252 : 0x1a3047, 0.9);
      slot.ring.fillRoundedRect(-22, -14, 44, 28, 8);
      slot.ring.lineStyle(2.5, isDanger ? 0xff4d6d : canEat ? 0x57ff9a : 0x5f85a6, 1);
      slot.ring.strokeRoundedRect(-22, -14, 44, 28, 8);

      slot.icon.setAlpha(canEat ? 1 : isDanger ? 0.92 : 0.52);
      slot.warnText.setVisible(isDanger);
    }
  }

  public updateHud(params: {
    level: LevelConfig;
    score: number;
    pearls: number;
    combo: number;
    frenzyMeter: number;
    lives: number;
    maxLives?: number;
    tier: number;
    growth: number;
    goalGrowth: number;
    dashReadyRatio: number;
    activePowerup: PowerupType | null;
    powerupRatio: number;
    hasShield: boolean;
    breachUnlocked: boolean;
    bonusTimer: number;
    mermaidActive: boolean;
    bossActive: boolean;
    bossName: string;
    bossHp: number;
    bossMaxHp: number;
    bossStunned: boolean;
    dayPhase?: 'day' | 'sunset' | 'night';
  }): void {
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
        this.heartIcons[i].setTexture(i < params.lives ? 'ui_heart' : 'ui_heart_empty');
      }
    }

    // Update Level's Fish Menu whenever level, tier, or megaJaw changes
    const megaActive = params.activePowerup === 'megajaw';
    if (
      params.level.id !== this.lastFishMenuLevelId ||
      params.tier !== this.lastFishMenuTier ||
      megaActive !== this.lastFishMenuMega
    ) {
      this.lastFishMenuLevelId = params.level.id;
      this.lastFishMenuTier = params.tier;
      this.lastFishMenuMega = megaActive;
      this.refreshFishMenu(params.level, params.tier, megaActive);
    }

    // --- ZONE 2: GROWTH BAR (or BONUS TIMER) ---
    const tierCfg = SIZE_TIERS[params.tier] ?? SIZE_TIERS[0];
    let ratio: number;
    let growthHeaderStr = '';
    let growthColorStr = '';
    if (params.level.isBonus && params.level.bonusDuration) {
      ratio = Phaser.Math.Clamp(params.bonusTimer / params.level.bonusDuration, 0, 1);
      growthHeaderStr = `BONUS • ${Math.ceil(params.bonusTimer)}s LEFT`;
      growthColorStr = '#FFE047';
    } else if (params.mermaidActive) {
      ratio = 1;
      growthHeaderStr = 'MERMAID BONUS! GRAB PEARLS!';
      growthColorStr = '#9BF9FF';
    } else {
      ratio = Phaser.Math.Clamp(params.growth / Math.max(1, params.goalGrowth), 0, 1);
      growthHeaderStr = `GROWTH • ${tierCfg.name}`;
      growthColorStr = tierCfg.color;
    }
    if (growthHeaderStr !== this.lastGrowthHeaderStr || growthColorStr !== this.lastGrowthColorStr) {
      this.lastGrowthHeaderStr = growthHeaderStr;
      this.lastGrowthColorStr = growthColorStr;
      this.growthHeaderText.setText(growthHeaderStr).setColor(growthColorStr);
      this.fitTextWidth(this.growthHeaderText, 212);
    }

    if (Math.abs(ratio - this.lastGrowthRatio) > 0.005) {
      this.lastGrowthRatio = ratio;
      this.growthFill.clear();
      this.growthFill.fillStyle(0x072038, 1);
      this.growthFill.fillRoundedRect(10, 20, 216, 10, 5);
      if (ratio > 0.01) {
        const fillHex = params.level.isBonus
          ? 0xffe047
          : Phaser.Display.Color.HexStringToColor(tierCfg.color).color;
        this.growthFill.fillStyle(fillHex, 1);
        this.growthFill.fillRoundedRect(10, 20, Math.max(10, 216 * ratio), 10, 5);
      }
    }

    // --- ZONE 3: CENTER "CHOMP!" COMBO METER OR BOSS HP BAR ---
    if (params.bossActive) {
      this.chompMeterGroup.setVisible(false);
      this.bossBarContainer.setVisible(true);

      const bName = `BOSS: ${params.bossName}`;
      if (bName !== this.lastBossNameStr) {
        this.lastBossNameStr = bName;
        this.bossNameText.setText(bName);
        this.fitTextWidth(this.bossNameText, 282);
      }

      const bHint = params.bossStunned ? 'BOSS STUNNED! CHOMP NOW!' : 'GRAB STUN ORB OR CHOMP TAIL!';
      const bColor = params.bossStunned ? '#6BFF8A' : '#9BF9FF';
      if (bHint !== this.lastBossHintStr || bColor !== this.lastBossHintColor) {
        this.lastBossHintStr = bHint;
        this.lastBossHintColor = bColor;
        this.bossHintText.setText(bHint).setColor(bColor);
        this.fitTextWidth(this.bossHintText, 282);
      }

      const hpRatio = Phaser.Math.Clamp(params.bossHp / Math.max(1, params.bossMaxHp), 0, 1);
      if (Math.abs(hpRatio - this.lastBossHpRatio) > 0.005) {
        this.lastBossHpRatio = hpRatio;
        this.bossBarFill.clear();
        this.bossBarFill.fillStyle(0x1f0716, 1);
        this.bossBarFill.fillRoundedRect(-140, 27, 280, 14, 7);
        if (hpRatio > 0.001) {
          this.bossBarFill.fillStyle(hpRatio > 0.35 ? 0xff4b7d : 0xff9e3d, 1);
          this.bossBarFill.fillRoundedRect(-140, 27, Math.max(12, 280 * hpRatio), 14, 7);
        }
      }
    } else {
      this.bossBarContainer.setVisible(false);
      this.chompMeterGroup.setVisible(true);

      const comboTier = getComboTier(params.combo);
      const frenzyRatio = Phaser.Math.Clamp(params.frenzyMeter / 100, 0, 1);
      const frenzyHex = params.combo >= 2 ? comboTier.hex : 0x3ec8ff;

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
              ease: 'Back.easeOut',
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
        if (this.lastChompTitleStr !== 'CHOMP!') {
          this.lastChompTitleStr = 'CHOMP!';
          this.lastChompTitleColor = '#FFE047';
          this.chompMeterTitle.setText('CHOMP!').setColor('#FFE047');
          this.fitTextWidth(this.chompMeterTitle, 198);
        }
        const phaseTag =
          params.dayPhase === 'night'
            ? '★ NIGHT'
            : params.dayPhase === 'sunset'
              ? '☀ SUNSET'
              : '☀ DAY';
        const subStr = params.mermaidActive
          ? 'MERMAID BONUS!'
          : `LVL ${params.level.id} • ${phaseTag}`;
        if (subStr !== this.lastChompSubStr) {
          this.lastChompSubStr = subStr;
          this.chompMeterSub.setText(subStr);
          this.fitTextWidth(this.chompMeterSub, 198);
        }
      }
      this.lastComboTierMult = comboTier.multiplier;

      if (Math.abs(frenzyRatio - this.lastFrenzyRatio) > 0.008 || frenzyHex !== this.lastFrenzyHex) {
        this.lastFrenzyRatio = frenzyRatio;
        this.lastFrenzyHex = frenzyHex;
        this.chompMeterFill.clear();
        this.chompMeterFill.fillStyle(0x072038, 1);
        this.chompMeterFill.fillRoundedRect(-98, 34, 196, 10, 5);
        if (frenzyRatio > 0.01) {
          this.chompMeterFill.fillStyle(frenzyHex, 1);
          this.chompMeterFill.fillRoundedRect(-98, 34, Math.max(10, 196 * frenzyRatio), 10, 5);
        }
      }
    }

    // --- ZONE 5: ABILITY METER ---
    if (Math.abs(params.dashReadyRatio - this.lastDashRatio) > 0.01) {
      this.lastDashRatio = params.dashReadyRatio;
      this.dashFill.clear();
      const ready = params.dashReadyRatio >= 0.99;
      this.dashFill.fillStyle(0x072038, 1);
      this.dashFill.fillRoundedRect(10, 21, 108, 22, 8);
      this.dashFill.fillStyle(ready ? 0x39d966 : 0x3399cc, 0.95);
      this.dashFill.fillRoundedRect(10, 21, Math.max(8, 108 * params.dashReadyRatio), 22, 8);
      const dashLabelStr = ready ? 'DASH READY' : 'CHARGING';
      if (dashLabelStr !== this.lastDashLabelStr) {
        this.lastDashLabelStr = dashLabelStr;
        this.dashLabel.setText(dashLabelStr);
        this.fitTextWidth(this.dashLabel, 98);
      }
    }

    let breachStr = 'DEEP REEF';
    let breachCol = '#8EB4D0';
    if (params.level.allowBreach) {
      if (params.breachUnlocked) {
        breachStr = '⚡ SKY BREACH';
        breachCol = '#6BFFEA';
      } else {
        breachStr = 'BREACH: SHOP';
        breachCol = '#FFE047';
      }
    }
    if (breachStr !== this.lastBreachBadgeStr || breachCol !== this.lastBreachBadgeColor) {
      this.lastBreachBadgeStr = breachStr;
      this.lastBreachBadgeColor = breachCol;
      this.breachBadge.setText(breachStr).setColor(breachCol);
      this.fitTextWidth(this.breachBadge, 112);
    }

    // Active powerup pill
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
        this.powerupBar.fillStyle(0x072038, 1);
        this.powerupBar.fillRoundedRect(-64, 25, 160, 8, 4);
        this.powerupBar.fillStyle(info.hex, 1);
        this.powerupBar.fillRoundedRect(-64, 25, Math.max(6, 160 * params.powerupRatio), 8, 4);
      }
    } else if (params.hasShield) {
      const info = POWERUP_INFO.shield;
      this.powerupContainer.setVisible(true);
      this.powerupIcon.setFrame(info.frame);
      if ('PEARL SHIELD' !== this.lastPowerupTextStr || info.color !== this.lastPowerupColorStr) {
        this.lastPowerupTextStr = 'PEARL SHIELD';
        this.lastPowerupColorStr = info.color;
        this.powerupText.setText('PEARL SHIELD').setColor(info.color);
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
      this.lastPowerupTextStr = '';
    }
  }

  public showBanner(text: string, color = '#FFE65C'): void {
    this.scene.tweens.killTweensOf(this.bannerText);
    const dpr = this.currentDpr;
    const baseY = this.lastLayoutCssH * 0.3 * dpr;
    this.bannerText.setText(text).setColor(color).setAlpha(1).setScale(0.5 * dpr);
    this.bannerText.setY(baseY);
    this.scene.tweens.add({
      targets: this.bannerText,
      scale: 1.04 * dpr,
      duration: 240,
      ease: 'Back.easeOut',
      onComplete: () => {
        this.scene.tweens.add({
          targets: this.bannerText,
          alpha: 0,
          y: baseY - 24 * dpr,
          delay: 1150,
          duration: 380,
          onComplete: () => {
            this.bannerText.setY(baseY);
          },
        });
      },
    });
  }

  public showTutorialPrompt(
    badgeLabel: string,
    message: string,
    progressText: string,
    accentHex: number,
    completed = false
  ): void {
    const key = `${badgeLabel}|${message}|${progressText}|${completed ? 1 : 0}`;
    if (this.tutorialVisible && key === this.lastTutorialKey) return;
    const isNewStep =
      !this.tutorialVisible ||
      this.lastTutorialKey.split('|')[0] !== badgeLabel ||
      completed;
    this.lastTutorialKey = key;

    // Badge pill on left of wood plank
    const badgeFill = completed ? 0x2ec95c : accentHex;
    this.tutorialBadgeBg.clear();
    this.tutorialBadgeBg.fillStyle(badgeFill, 1);
    this.tutorialBadgeBg.fillRoundedRect(-264, -20, 116, 40, 10);
    this.tutorialBadgeBg.lineStyle(3.5, 0x2e1608, 1);
    this.tutorialBadgeBg.strokeRoundedRect(-264, -20, 116, 40, 10);
    this.tutorialBadgeBg.fillStyle(0xffffff, 0.25);
    this.tutorialBadgeBg.fillRoundedRect(-258, -16, 104, 10, 4);

    this.tutorialBadgeText.setText(completed ? 'NICE!' : badgeLabel);
    this.fitTextWidth(this.tutorialBadgeText, 102, 26);

    this.tutorialMsgText
      .setText(message)
      .setColor(completed ? '#9BFFB0' : '#FFF8EC');
    this.fitTextWidth(this.tutorialMsgText, 326, 34);

    // Progress pill on right of wood plank
    this.tutorialProgressBg.clear();
    this.tutorialProgressBg.fillStyle(completed ? 0x1d8a3f : 0x5c3014, 0.95);
    this.tutorialProgressBg.fillRoundedRect(200, -18, 66, 36, 10);
    this.tutorialProgressBg.lineStyle(3, completed ? 0x6bff8a : 0x2e1608, 1);
    this.tutorialProgressBg.strokeRoundedRect(200, -18, 66, 36, 10);

    this.tutorialProgressText
      .setText(completed ? '✓' : progressText)
      .setColor(completed ? '#6BFF8A' : '#FFE65C');
    this.fitTextWidth(this.tutorialProgressText, 54, 24);

    this.tutorialContainer.setVisible(true);
    if (isNewStep) {
      this.scene.tweens.killTweensOf(this.tutorialContainer);
      const dpr = this.currentDpr;
      const tutLayout = this.getTutorialLayout(this.lastLayoutCssW, this.lastLayoutCssH);
      const targetScale = tutLayout.scale * dpr;
      this.tutorialContainer.setPosition((this.lastLayoutCssW / 2) * dpr, tutLayout.y * dpr);
      this.tutorialContainer.setAlpha(this.tutorialVisible ? 1 : 0);
      this.tutorialContainer.setScale(targetScale * (completed ? 1.06 : 0.88));
      this.scene.tweens.add({
        targets: this.tutorialContainer,
        alpha: 1,
        scale: targetScale,
        duration: 240,
        ease: 'Back.easeOut',
      });
    } else {
      this.tutorialContainer.setAlpha(1);
    }
    this.tutorialVisible = true;
  }

  public hideTutorialPrompt(immediate = false): void {
    if (!this.tutorialVisible && !this.tutorialContainer.visible) return;
    this.tutorialVisible = false;
    this.lastTutorialKey = '';
    this.scene.tweens.killTweensOf(this.tutorialContainer);
    if (immediate) {
      this.tutorialContainer.setVisible(false).setAlpha(0);
      return;
    }
    this.scene.tweens.add({
      targets: this.tutorialContainer,
      alpha: 0,
      duration: 280,
      ease: 'Quad.easeOut',
      onComplete: () => {
        if (!this.tutorialVisible) {
          this.tutorialContainer.setVisible(false);
        }
      },
    });
  }
}

