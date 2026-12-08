import { FISH_SPECIES, SIZE_TIERS, STORY_MAPS } from '../config';
import {
  drawCatalogFishThumbnail,
  getAllFishCatalog,
  TOTAL_FISH_SPECIES,
} from '../fishCatalog';
import { FishCatalogEntry, SaveData } from '../types';

type DexFilter =
  | 'all'
  | 'found'
  | 'missing'
  | 'predators'
  | 'special'
  | 'tier0'
  | 'tier1'
  | 'tier2'
  | 'tier3';

const PAGE_SIZE = 24;

export class FishDexOverlay {
  private root: HTMLDivElement;
  private styleEl: HTMLStyleElement;
  private countEl: HTMLSpanElement;
  private progressFillEl: HTMLDivElement;
  private searchInput: HTMLInputElement;
  private clearSearchBtn: HTMLButtonElement;
  private biomeSelect: HTMLSelectElement;
  private filterButtons = new Map<DexFilter, HTMLButtonElement>();
  private detailDrawerEl: HTMLDivElement;
  private gridEl: HTMLDivElement;
  private pageInfoEl: HTMLSpanElement;
  private prevBtn: HTMLButtonElement;
  private nextBtn: HTMLButtonElement;

  private activeFilter: DexFilter = 'all';
  private activeBiomeId = 0; // 0 = all biomes
  private searchQuery = '';
  private currentPage = 0;
  private selectedDexNum: number | null = null;
  private save: SaveData;
  private onClose: () => void;
  private visible = false;

  constructor(initialSave: SaveData, onClose: () => void) {
    this.save = initialSave;
    this.onClose = onClose;

    this.styleEl = document.createElement('style');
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

    this.root = document.createElement('div');
    this.root.className = 'chomp-dex-backdrop';
    this.root.setAttribute('role', 'dialog');
    this.root.setAttribute('aria-label', 'Maldivian FishDex');

    const modal = document.createElement('div');
    modal.className = 'chomp-dex-modal';

    const header = document.createElement('div');
    header.className = 'chomp-dex-header';

    const titleWrap = document.createElement('div');
    titleWrap.className = 'chomp-dex-title-wrap';

    const title = document.createElement('div');
    title.className = 'chomp-dex-title';
    title.textContent = 'MALDIVIAN FISHDEX';

    const progressTrack = document.createElement('div');
    progressTrack.className = 'chomp-dex-progress-track';
    this.progressFillEl = document.createElement('div');
    this.progressFillEl.className = 'chomp-dex-progress-fill';
    progressTrack.appendChild(this.progressFillEl);
    titleWrap.append(title, progressTrack);

    const right = document.createElement('div');
    right.className = 'chomp-dex-right';

    this.countEl = document.createElement('span');
    this.countEl.className = 'chomp-dex-count';

    const closeBtn = document.createElement('button');
    closeBtn.className = 'chomp-dex-close';
    closeBtn.textContent = 'DONE';
    closeBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      this.close();
      this.onClose();
    });

    right.append(this.countEl, closeBtn);
    header.append(titleWrap, right);

    // Search + Biome + Filter Toolbar
    const toolbar = document.createElement('div');
    toolbar.className = 'chomp-dex-toolbar';

    const searchRow = document.createElement('div');
    searchRow.className = 'chomp-dex-search-row';

    const searchWrap = document.createElement('div');
    searchWrap.className = 'chomp-dex-search-wrap';

    this.searchInput = document.createElement('input');
    this.searchInput.className = 'chomp-dex-search';
    this.searchInput.type = 'text';
    this.searchInput.placeholder = `Search ${TOTAL_FISH_SPECIES.toLocaleString()} reef species by name, # or color...`;
    this.searchInput.addEventListener('input', () => {
      this.searchQuery = this.searchInput.value.trim().toLowerCase();
      this.clearSearchBtn.classList.toggle('visible', this.searchQuery.length > 0);
      this.currentPage = 0;
      this.refreshUI();
    });

    this.clearSearchBtn = document.createElement('button');
    this.clearSearchBtn.type = 'button';
    this.clearSearchBtn.className = 'chomp-dex-search-clear';
    this.clearSearchBtn.textContent = '✕';
    this.clearSearchBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      this.searchInput.value = '';
      this.searchQuery = '';
      this.clearSearchBtn.classList.remove('visible');
      this.currentPage = 0;
      this.refreshUI();
    });
    searchWrap.append(this.searchInput, this.clearSearchBtn);

    this.biomeSelect = document.createElement('select');
    this.biomeSelect.className = 'chomp-dex-biome-select';
    const allOpt = document.createElement('option');
    allOpt.value = '0';
    allOpt.textContent = 'ALL BIOMES';
    this.biomeSelect.appendChild(allOpt);
    for (const m of STORY_MAPS) {
      const opt = document.createElement('option');
      opt.value = String(m.mapId);
      opt.textContent = `MAP ${m.mapId}: ${m.title.toUpperCase()}`;
      this.biomeSelect.appendChild(opt);
    }
    this.biomeSelect.addEventListener('change', () => {
      this.activeBiomeId = Number(this.biomeSelect.value) || 0;
      this.currentPage = 0;
      this.refreshUI();
    });

    searchRow.append(searchWrap, this.biomeSelect);

    const filtersWrap = document.createElement('div');
    filtersWrap.className = 'chomp-dex-filters';
    const filterDefs: { id: DexFilter; label: string }[] = [
      { id: 'all', label: 'ALL' },
      { id: 'found', label: 'FOUND' },
      { id: 'missing', label: 'MISSING' },
      { id: 'predators', label: 'PREDATORS' },
      { id: 'special', label: 'SPECIAL FX' },
      { id: 'tier0', label: 'SMALL' },
      { id: 'tier1', label: 'MEDIUM' },
      { id: 'tier2', label: 'LARGE' },
      { id: 'tier3', label: 'MEGA' },
    ];
    for (const def of filterDefs) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'chomp-dex-filter' + (def.id === this.activeFilter ? ' active' : '');
      btn.textContent = def.label;
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.activeFilter = def.id;
        this.currentPage = 0;
        this.refreshUI();
      });
      this.filterButtons.set(def.id, btn);
      filtersWrap.appendChild(btn);
    }

    toolbar.append(searchRow, filtersWrap);

    this.detailDrawerEl = document.createElement('div');
    this.detailDrawerEl.className = 'chomp-dex-detail';

    this.gridEl = document.createElement('div');
    this.gridEl.className = 'chomp-dex-grid';

    // Pagination footer
    const footer = document.createElement('div');
    footer.className = 'chomp-dex-footer';
    this.prevBtn = document.createElement('button');
    this.prevBtn.className = 'chomp-dex-page-btn';
    this.prevBtn.textContent = '◀ PREV';
    this.prevBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      if (this.currentPage > 0) {
        this.currentPage -= 1;
        this.refreshUI();
      }
    });

    this.pageInfoEl = document.createElement('span');
    this.pageInfoEl.className = 'chomp-dex-page-info';

    this.nextBtn = document.createElement('button');
    this.nextBtn.className = 'chomp-dex-page-btn';
    this.nextBtn.textContent = 'NEXT ▶';
    this.nextBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      this.currentPage += 1;
      this.refreshUI();
    });

    footer.append(this.prevBtn, this.pageInfoEl, this.nextBtn);

    modal.append(header, toolbar, this.detailDrawerEl, this.gridEl, footer);
    this.root.appendChild(modal);

    this.root.addEventListener('pointerdown', (e) => e.stopPropagation());
    this.root.addEventListener('click', (e) => {
      e.stopPropagation();
      if (e.target === this.root) {
        this.close();
        this.onClose();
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

  private isDiscovered(entry: FishCatalogEntry, baseSet: Set<string>, varSet: Set<number>): boolean {
    if (entry.isBaseRaster && entry.baseKind) {
      return baseSet.has(entry.baseKind);
    }
    return varSet.has(entry.dexNumber);
  }

  private renderDetailDrawer(entry: FishCatalogEntry | null): void {
    if (!entry) {
      this.detailDrawerEl.classList.remove('open');
      this.detailDrawerEl.innerHTML = '';
      return;
    }
    const tierCfg = SIZE_TIERS[entry.tier] ?? SIZE_TIERS[0];
    this.detailDrawerEl.classList.add('open');
    this.detailDrawerEl.innerHTML = '';

    const art = document.createElement('div');
    art.className = 'chomp-dex-detail-art';
    const iconSrc =
      entry.isBaseRaster && entry.baseKind
        ? FISH_SPECIES[entry.baseKind].iconFile
        : entry.iconFile;
    if (iconSrc) {
      const img = document.createElement('img');
      img.src = iconSrc;
      img.alt = entry.label;
      art.appendChild(img);
    } else {
      const canvas = document.createElement('canvas');
      canvas.width = 208;
      canvas.height = 144;
      drawCatalogFishThumbnail(canvas, entry, false);
      art.appendChild(canvas);
    }

    const info = document.createElement('div');
    info.className = 'chomp-dex-detail-info';

    const name = document.createElement('div');
    name.className = 'chomp-dex-detail-name';
    name.textContent = `#${String(entry.dexNumber).padStart(4, '0')}  ${entry.label}`;

    const stats = document.createElement('div');
    stats.className = 'chomp-dex-detail-stats';
    const fxLabel =
      entry.statusEffect !== 'none'
        ? entry.statusEffect.toUpperCase()
        : entry.predator
          ? 'PREDATOR'
          : 'PEACEFUL';
    const biomeList = entry.biomeIds
      .slice(0, 3)
      .map((id) => STORY_MAPS.find((m) => m.mapId === id)?.title ?? `Map ${id}`)
      .join(', ');
    stats.innerHTML = `
      <span class="chomp-dex-stat-chip">TIER: ${tierCfg.name}</span>
      <span class="chomp-dex-stat-chip">SCORE: +${entry.score}</span>
      <span class="chomp-dex-stat-chip">GROWTH: +${entry.growth}</span>
      <span class="chomp-dex-stat-chip">TRAIT: ${fxLabel}</span>
      ${biomeList ? `<span class="chomp-dex-stat-chip">HABITAT: ${biomeList}</span>` : ''}
    `;

    const bio = document.createElement('div');
    bio.className = 'chomp-dex-detail-bio';
    bio.textContent = entry.bio;

    info.append(name, stats, bio);

    const closeDrawer = document.createElement('button');
    closeDrawer.type = 'button';
    closeDrawer.className = 'chomp-dex-detail-close';
    closeDrawer.textContent = '✕';
    closeDrawer.addEventListener('click', (e) => {
      e.stopPropagation();
      this.selectedDexNum = null;
      this.refreshUI();
    });

    this.detailDrawerEl.append(art, info, closeDrawer);
  }

  private refreshUI(): void {
    const baseSet = new Set<string>(this.save.discoveredFish);
    const varSet = new Set<number>(this.save.discoveredVariants ?? []);
    const totalFound = baseSet.size + varSet.size;
    const pct = Math.min(100, Math.round((totalFound / Math.max(1, TOTAL_FISH_SPECIES)) * 100));
    this.countEl.textContent = `${totalFound} / ${TOTAL_FISH_SPECIES} (${pct}%)`;
    this.progressFillEl.style.width = `${Math.max(2, pct)}%`;

    for (const [id, btn] of this.filterButtons.entries()) {
      btn.classList.toggle('active', id === this.activeFilter);
    }

    const catalog = getAllFishCatalog();
    const selectedEntry =
      this.selectedDexNum !== null
        ? catalog.find(
            (e) => e.dexNumber === this.selectedDexNum && this.isDiscovered(e, baseSet, varSet)
          ) ?? null
        : null;
    this.renderDetailDrawer(selectedEntry);

    const filtered = catalog.filter((entry) => {
      const found = this.isDiscovered(entry, baseSet, varSet);
      if (this.activeFilter === 'found' && !found) return false;
      if (this.activeFilter === 'missing' && found) return false;
      if (this.activeFilter === 'predators' && !entry.predator) return false;
      if (this.activeFilter === 'special' && entry.statusEffect === 'none') return false;
      if (this.activeFilter === 'tier0' && entry.tier !== 0) return false;
      if (this.activeFilter === 'tier1' && entry.tier !== 1) return false;
      if (this.activeFilter === 'tier2' && entry.tier !== 2) return false;
      if (this.activeFilter === 'tier3' && entry.tier !== 3) return false;

      if (this.activeBiomeId > 0) {
        const mappedBiome = ((this.activeBiomeId - 1) % 8) + 1;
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

    this.gridEl.innerHTML = '';
    if (pageItems.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'chomp-dex-empty';
      empty.textContent = 'No species match your current filter. Try clearing the search or choosing another tab!';
      this.gridEl.appendChild(empty);
      return;
    }

    for (const entry of pageItems) {
      const isFound = this.isDiscovered(entry, baseSet, varSet);
      const tierCfg = SIZE_TIERS[entry.tier] ?? SIZE_TIERS[0];

      const card = document.createElement('div');
      card.className =
        'chomp-dex-card' +
        (isFound ? '' : ' locked') +
        (isFound && this.selectedDexNum === entry.dexNumber ? ' selected' : '');
      card.style.setProperty('--tier-accent', tierCfg.color);
      if (isFound) {
        card.addEventListener('click', (e) => {
          e.stopPropagation();
          this.selectedDexNum = this.selectedDexNum === entry.dexNumber ? null : entry.dexNumber;
          this.refreshUI();
        });
      }

      const topRow = document.createElement('div');
      topRow.className = 'chomp-dex-card-top';
      const scoreTag = document.createElement('span');
      scoreTag.className = 'chomp-dex-score-tag';
      scoreTag.textContent = isFound ? `+${entry.score} PTS` : 'LOCKED';
      const num = document.createElement('span');
      num.className = 'chomp-dex-num';
      num.textContent = `#${String(entry.dexNumber).padStart(4, '0')}`;
      topRow.append(scoreTag, num);

      const art = document.createElement('div');
      art.className = 'chomp-dex-art';
      const iconSrc =
        entry.isBaseRaster && entry.baseKind
          ? FISH_SPECIES[entry.baseKind].iconFile
          : entry.iconFile;
      if (iconSrc) {
        const img = document.createElement('img');
        img.src = iconSrc;
        img.alt = isFound ? entry.label : 'Undiscovered fish';
        art.appendChild(img);
      } else {
        const canvas = document.createElement('canvas');
        canvas.width = 208;
        canvas.height = 144;
        drawCatalogFishThumbnail(canvas, entry, !isFound);
        art.appendChild(canvas);
      }

      const name = document.createElement('div');
      name.className = 'chomp-dex-name';
      name.textContent = isFound ? entry.label : '???';

      const badges = document.createElement('div');
      badges.className = 'chomp-dex-badges';

      const tierPill = document.createElement('span');
      tierPill.className = 'chomp-dex-pill';
      tierPill.style.background = tierCfg.color;
      tierPill.textContent = tierCfg.name;
      badges.appendChild(tierPill);

      const fxPill = document.createElement('span');
      fxPill.className = 'chomp-dex-pill';
      if (entry.statusEffect === 'shock') {
        fxPill.style.background = '#FFE047';
        fxPill.textContent = '⚡ SHOCK';
      } else if (entry.statusEffect === 'ink') {
        fxPill.style.background = '#C58CFF';
        fxPill.textContent = '● INK';
      } else if (entry.statusEffect === 'poison') {
        fxPill.style.background = '#7BFF6B';
        fxPill.textContent = '✦ POISON';
      } else if (entry.predator) {
        fxPill.style.background = '#FF6B85';
        fxPill.style.color = '#FFFFFF';
        fxPill.textContent = 'PREDATOR';
      } else {
        fxPill.style.background = '#9BF9FF';
        fxPill.textContent = 'REEF';
      }
      badges.appendChild(fxPill);

      const bio = document.createElement('div');
      bio.className = 'chomp-dex-bio';
      bio.textContent = isFound ? entry.bio : 'Swim through the ocean biomes to discover!';

      card.append(topRow, art, name, badges, bio);
      this.gridEl.appendChild(card);
    }
  }

  public destroy(): void {
    this.root.remove();
    this.styleEl.remove();
  }
}
