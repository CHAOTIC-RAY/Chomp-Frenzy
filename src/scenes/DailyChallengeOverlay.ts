import { getDailyChallenge } from '../gameModes';
import { DailyChallengeConfig, SaveData } from '../types';

export interface DailyOverlayCallbacks {
  onClose: () => void;
  onStartDaily: (daily: DailyChallengeConfig) => void;
}

export class DailyChallengeOverlay {
  private root: HTMLDivElement;
  private styleEl: HTMLStyleElement;
  private datePillEl: HTMLSpanElement;
  private stageTitleEl: HTMLDivElement;
  private biomeEl: HTMLDivElement;
  private modBadgeEl: HTMLSpanElement;
  private modDescEl: HTMLDivElement;
  private statsGridEl: HTMLDivElement;
  private statusBannerEl: HTMLDivElement;
  private playBtn: HTMLButtonElement;

  private save: SaveData;
  private callbacks: DailyOverlayCallbacks;
  private visible = false;
  private activeDaily: DailyChallengeConfig;

  constructor(initialSave: SaveData, callbacks: DailyOverlayCallbacks) {
    this.save = initialSave;
    this.callbacks = callbacks;
    this.activeDaily = getDailyChallenge();

    this.styleEl = document.createElement('style');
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

    this.root = document.createElement('div');
    this.root.className = 'chomp-daily-backdrop';
    this.root.setAttribute('role', 'dialog');
    this.root.setAttribute('aria-label', 'Daily Challenge Stage');

    const modal = document.createElement('div');
    modal.className = 'chomp-daily-modal';

    const header = document.createElement('div');
    header.className = 'chomp-daily-header';

    const title = document.createElement('div');
    title.className = 'chomp-daily-title';
    title.textContent = 'DAILY CHALLENGE';

    const closeBtn = document.createElement('button');
    closeBtn.className = 'chomp-daily-close';
    closeBtn.textContent = 'CLOSE';
    closeBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      this.close();
      this.callbacks.onClose();
    });
    header.append(title, closeBtn);

    const body = document.createElement('div');
    body.className = 'chomp-daily-body';

    const topRow = document.createElement('div');
    topRow.className = 'chomp-daily-toprow';
    this.datePillEl = document.createElement('span');
    this.datePillEl.className = 'chomp-daily-date';
    topRow.appendChild(this.datePillEl);

    const stageCard = document.createElement('div');
    stageCard.className = 'chomp-daily-stage-card';

    this.stageTitleEl = document.createElement('div');
    this.stageTitleEl.className = 'chomp-daily-stage-name';

    this.biomeEl = document.createElement('div');
    this.biomeEl.className = 'chomp-daily-biome';

    this.modBadgeEl = document.createElement('span');
    this.modBadgeEl.className = 'chomp-daily-mod-badge';

    this.modDescEl = document.createElement('div');
    this.modDescEl.className = 'chomp-daily-mod-desc';

    stageCard.append(this.stageTitleEl, this.biomeEl, this.modBadgeEl, this.modDescEl);

    this.statsGridEl = document.createElement('div');
    this.statsGridEl.className = 'chomp-daily-stats';

    this.statusBannerEl = document.createElement('div');
    this.statusBannerEl.className = 'chomp-daily-status';

    this.playBtn = document.createElement('button');
    this.playBtn.type = 'button';
    this.playBtn.className = 'chomp-daily-play';
    this.playBtn.textContent = 'DIVE INTO DAILY STAGE!';
    this.playBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      this.close();
      this.callbacks.onStartDaily(this.activeDaily);
    });

    body.append(topRow, stageCard, this.statsGridEl, this.statusBannerEl, this.playBtn);
    modal.append(header, body);
    this.root.appendChild(modal);

    this.root.addEventListener('pointerdown', (e) => e.stopPropagation());
    this.root.addEventListener('click', (e) => {
      e.stopPropagation();
      if (e.target === this.root) {
        this.close();
        this.callbacks.onClose();
      }
    });

    document.body.appendChild(this.root);
    this.refreshUI();
  }

  public isOpen(): boolean {
    return this.visible;
  }

  public open(save: SaveData): void {
    this.save = save;
    this.activeDaily = getDailyChallenge();
    this.visible = true;
    this.root.classList.add('open');
    this.refreshUI();
  }

  public close(): void {
    this.visible = false;
    this.root.classList.remove('open');
  }

  public updateSave(save: SaveData): void {
    this.save = save;
    if (this.visible) this.refreshUI();
  }

  private refreshUI(): void {
    const d = this.activeDaily;
    const completedToday = this.save.dailyCompletedDate === d.dateKey;

    this.datePillEl.textContent = `DAILY SEED • ${d.dateKey}`;
    this.stageTitleEl.textContent = d.title.toUpperCase();
    this.biomeEl.textContent = `BIOME: ${d.biomeTitle.toUpperCase()}  •  GOAL: ${d.level.goalGrowth} GROWTH`;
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
        <div class="chomp-daily-stat-val">+${d.pearlReward}P • +${d.growthPearlReward}GP</div>
      </div>
      <div class="chomp-daily-stat">
        <div class="chomp-daily-stat-lbl">DAILY BEST</div>
        <div class="chomp-daily-stat-val">${(this.save.dailyBestScore ?? 0).toLocaleString()}</div>
      </div>
    `;

    if (completedToday) {
      this.statusBannerEl.className = 'chomp-daily-status done';
      this.statusBannerEl.textContent = '✓ TODAY’S BONUS CLAIMED! REPLAY FOR HIGH SCORE!';
      this.playBtn.textContent = 'REPLAY DAILY STAGE';
    } else {
      this.statusBannerEl.className = 'chomp-daily-status';
      this.statusBannerEl.textContent = `★ CLEAR TODAY FOR +${d.pearlReward} PEARLS & +${d.growthPearlReward} GROWTH PEARLS!`;
      this.playBtn.textContent = 'DIVE INTO DAILY STAGE!';
    }
  }

  public destroy(): void {
    this.root.remove();
    this.styleEl.remove();
  }
}
