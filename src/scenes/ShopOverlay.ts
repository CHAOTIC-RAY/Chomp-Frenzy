import { getShopItem, SHOP_ITEMS } from '../config';
import {
  drawProceduralCosmetic,
  getCosmeticAnchor,
  paintIntegratedSkinFrame,
} from '../playerSkinPainter';
import { applyFishName, sanitizeFishName } from '../platform';
import { SaveData, ShopCategory, ShopItemConfig } from '../types';

export interface ShopCallbacks {
  onClose: () => void;
  onPurchaseOrEquip: (item: ShopItemConfig) => boolean;
  onRenameFish?: (newName: string) => void;
}

export class ShopOverlay {
  private root: HTMLDivElement;
  private styleEl: HTMLStyleElement;
  private pearlCountEl: HTMLSpanElement;
  private gridEl: HTMLDivElement;
  private previewLabelEl: HTMLDivElement;
  private previewCanvas: HTMLCanvasElement;
  private previewCaptionEl: HTMLDivElement;
  private nameInputEl: HTMLInputElement;
  private tabButtons = new Map<ShopCategory, HTMLButtonElement>();
  private activeCategory: ShopCategory = 'skin';
  private save: SaveData;
  private callbacks: ShopCallbacks;
  private visible = false;

  private fishImg: HTMLImageElement;
  private hatsImg: HTMLImageElement;

  constructor(initialSave: SaveData, callbacks: ShopCallbacks) {
    this.save = initialSave;
    this.callbacks = callbacks;

    this.fishImg = new Image();
    this.fishImg.src = 'assets/sprites/player_fish.png';
    this.fishImg.onload = () => {
      if (this.gridEl) this.refreshUI();
      else this.renderPreview();
    };

    this.hatsImg = new Image();
    this.hatsImg.src = 'assets/sprites/hats_4x1.png';
    this.hatsImg.onload = () => {
      if (this.gridEl) this.refreshUI();
      else this.renderPreview();
    };

    this.styleEl = document.createElement('style');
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

    this.root = document.createElement('div');
    this.root.className = 'chomp-shop-backdrop';
    this.root.setAttribute('role', 'dialog');
    this.root.setAttribute('aria-label', 'Reef Customization Shop');

    const modal = document.createElement('div');
    modal.className = 'chomp-shop-modal';

    // Header
    const header = document.createElement('div');
    header.className = 'chomp-shop-header';

    const title = document.createElement('div');
    title.className = 'chomp-shop-title';
    title.textContent = 'REEF CUSTOMIZATION SHOP';

    const right = document.createElement('div');
    right.className = 'chomp-shop-right';

    const pearlPill = document.createElement('div');
    pearlPill.className = 'chomp-pearl-pill';
    const pearlIcon = document.createElement('img');
    pearlIcon.src = 'assets/sprites/pearl_gem.png';
    pearlIcon.alt = 'Pearls';
    this.pearlCountEl = document.createElement('span');
    this.pearlCountEl.textContent = `${initialSave.pearls}`;
    pearlPill.append(pearlIcon, this.pearlCountEl);

    const closeBtn = document.createElement('button');
    closeBtn.className = 'chomp-close-btn';
    closeBtn.textContent = 'DONE';
    closeBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      this.close();
      this.callbacks.onClose();
    });

    right.append(pearlPill, closeBtn);
    header.append(title, right);

    // Body
    const body = document.createElement('div');
    body.className = 'chomp-shop-body';

    // Left: Live Finny Preview
    const previewBox = document.createElement('div');
    previewBox.className = 'chomp-preview-box';
    this.previewLabelEl = document.createElement('div');
    this.previewLabelEl.className = 'chomp-preview-label';
    this.previewLabelEl.textContent = `CADET ${sanitizeFishName(this.save.fishName).toUpperCase()}`;

    this.previewCanvas = document.createElement('canvas');
    this.previewCanvas.width = 220;
    this.previewCanvas.height = 170;
    this.previewCanvas.className = 'chomp-preview-canvas';

    this.previewCaptionEl = document.createElement('div');
    this.previewCaptionEl.className = 'chomp-preview-caption';

    const renameRow = document.createElement('div');
    renameRow.style.cssText =
      'display:flex;gap:5px;width:100%;margin-top:6px;align-items:center;justify-content:center;';

    this.nameInputEl = document.createElement('input');
    this.nameInputEl.type = 'text';
    this.nameInputEl.maxLength = 16;
    this.nameInputEl.placeholder = 'Fish name...';
    this.nameInputEl.value = sanitizeFishName(this.save.fishName);
    this.nameInputEl.setAttribute('aria-label', 'Fish name');
    this.nameInputEl.style.cssText =
      "flex:1;min-width:0;padding:5px 8px;border-radius:8px;border:2.5px solid #2e1608;background:#fff6e5;color:#2e1608;font-family:'VarelaRound',sans-serif;font-size:13px;font-weight:700;outline:none;";
    this.nameInputEl.addEventListener('keydown', (e) => {
      e.stopPropagation();
      if (e.key === 'Enter') {
        commitRename();
      }
    });

    const renameBtn = document.createElement('button');
    renameBtn.type = 'button';
    renameBtn.textContent = 'SAVE';
    renameBtn.style.cssText =
      "font-family:'LilitaOne',sans-serif;font-size:12px;padding:5px 9px;border-radius:8px;border:2.5px solid #2e1608;background:linear-gradient(180deg,#52e078 0%,#249e48 100%);color:#fff;text-shadow:0 1.5px 0 #2e1608;cursor:pointer;box-shadow:0 2px 0 #2e1608;flex-shrink:0;";

    const commitRename = () => {
      const next = sanitizeFishName(this.nameInputEl.value);
      this.nameInputEl.value = next;
      this.save.fishName = next;
      this.previewLabelEl.textContent = `CADET ${next.toUpperCase()}`;
      this.callbacks.onRenameFish?.(next);
      renameBtn.textContent = 'SAVED!';
      setTimeout(() => {
        renameBtn.textContent = 'SAVE';
      }, 900);
    };

    renameBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      commitRename();
    });

    renameRow.append(this.nameInputEl, renameBtn);
    previewBox.append(this.previewLabelEl, this.previewCanvas, this.previewCaptionEl, renameRow);

    // Right: Tabs + Item Grid
    const rightCol = document.createElement('div');
    rightCol.className = 'chomp-shop-right-col';

    const tabs = document.createElement('div');
    tabs.className = 'chomp-tabs';
    const cats: { id: ShopCategory; label: string }[] = [
      { id: 'ability', label: 'ABILITIES' },
      { id: 'skin', label: 'SKINS' },
      { id: 'hat', label: 'HATS' },
      { id: 'trail', label: 'TRAILS' },
    ];
    for (const c of cats) {
      const btn = document.createElement('button');
      btn.className = 'chomp-tab' + (c.id === this.activeCategory ? ' active' : '');
      btn.textContent = c.label;
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.activeCategory = c.id;
        this.refreshUI();
      });
      this.tabButtons.set(c.id, btn);
      tabs.appendChild(btn);
    }

    this.gridEl = document.createElement('div');
    this.gridEl.className = 'chomp-grid';

    rightCol.append(tabs, this.gridEl);
    body.append(previewBox, rightCol);
    modal.append(header, body);
    this.root.appendChild(modal);

    // Prevent clicks on backdrop from leaking into Phaser canvas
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
    if (this.visible) {
      this.refreshUI();
    }
  }

  private refreshUI(): void {
    this.pearlCountEl.textContent = `${this.save.pearls}`;
    const fishName = sanitizeFishName(this.save.fishName);
    this.previewLabelEl.textContent = `CADET ${fishName.toUpperCase()}`;
    if (document.activeElement !== this.nameInputEl) {
      this.nameInputEl.value = fishName;
    }

    this.tabButtons.forEach((btn, cat) => {
      btn.classList.toggle('active', cat === this.activeCategory);
    });

    const owned = new Set(this.save.ownedItems);
    const items = SHOP_ITEMS.filter((it) => it.category === this.activeCategory);

    this.gridEl.innerHTML = '';
    for (const item of items) {
      const isOwned = owned.has(item.id);
      const isEquipped =
        (item.category === 'ability' && isOwned) ||
        (item.category === 'skin' && this.save.equippedSkin === item.id) ||
        (item.category === 'hat' && this.save.equippedHat === item.id) ||
        (item.category === 'trail' && this.save.equippedTrail === item.id);
      const canAfford = this.save.pearls >= item.price;

      const card = document.createElement('div');
      card.className = 'chomp-card' + (isEquipped ? ' equipped' : '');

      const swatch = document.createElement('div');
      swatch.className = 'chomp-card-swatch';
      if (item.category === 'skin') {
        const skinCanvas = document.createElement('canvas');
        skinCanvas.width = 56;
        skinCanvas.height = 56;
        const sctx = skinCanvas.getContext('2d');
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
            item.skinPattern ?? 'cadet'
          );
        } else {
          const dot = document.createElement('div');
          dot.style.width = '36px';
          dot.style.height = '36px';
          dot.style.borderRadius = '50%';
          dot.style.background = item.previewColor;
          dot.style.border = '3px solid #0B2340';
          swatch.appendChild(dot);
        }
        if (this.fishImg.complete && this.fishImg.naturalWidth > 0) {
          swatch.appendChild(skinCanvas);
        }
      } else if (item.category === 'hat' && item.cosmeticKey) {
        const hatCanvas = document.createElement('canvas');
        hatCanvas.width = 56;
        hatCanvas.height = 56;
        const hctx = hatCanvas.getContext('2d');
        if (hctx) {
          drawProceduralCosmetic(hctx, item.cosmeticKey, 28, 30, 48);
        }
        swatch.appendChild(hatCanvas);
      } else if (item.category === 'hat' && typeof item.hatFrame === 'number' && item.hatFrame >= 0) {
        const hatCanvas = document.createElement('canvas');
        hatCanvas.width = 56;
        hatCanvas.height = 56;
        const hctx = hatCanvas.getContext('2d');
        if (hctx && this.hatsImg.complete && this.hatsImg.naturalWidth > 0) {
          hctx.drawImage(this.hatsImg, item.hatFrame * 512, 0, 512, 512, 2, 2, 52, 52);
        }
        swatch.appendChild(hatCanvas);
      } else {
        const badge = document.createElement('div');
        badge.style.fontFamily = "'LilitaOne', sans-serif";
        badge.style.fontSize = '26px';
        badge.style.color = item.previewColor;
        badge.style.textShadow = '0 2px 0 #0B2340';
        badge.textContent =
          item.category === 'ability'
            ? item.id === 'ability_magnet'
              ? '🧲'
              : '⚡'
            : item.category === 'hat'
              ? '★'
              : item.trailKind === 'hearts'
                ? '♥'
                : item.trailKind === 'sparkles'
                  ? '✦'
                  : item.trailKind === 'lightning'
                    ? '⚡'
                    : item.trailKind === 'fire'
                      ? '🔥'
                      : '●';
        swatch.appendChild(badge);
      }

      const nameEl = document.createElement('div');
      nameEl.className = 'chomp-card-name';
      nameEl.textContent = item.name;

      const descEl = document.createElement('div');
      descEl.className = 'chomp-card-desc';
      descEl.textContent = item.description;

      const btn = document.createElement('button');
      if (isEquipped) {
        btn.className = 'chomp-card-btn equipped';
        btn.textContent = item.category === 'ability' ? 'UNLOCKED' : 'EQUIPPED';
        btn.disabled = true;
      } else if (isOwned) {
        btn.className = 'chomp-card-btn equip';
        btn.textContent = 'EQUIP';
      } else if (canAfford) {
        btn.className = 'chomp-card-btn buy';
        const pImg = document.createElement('img');
        pImg.src = 'assets/sprites/pearl_gem.png';
        pImg.alt = '';
        btn.append(document.createTextNode(`BUY ${item.price}`), pImg);
      } else {
        btn.className = 'chomp-card-btn locked';
        const pImg = document.createElement('img');
        pImg.src = 'assets/sprites/pearl_gem.png';
        pImg.alt = '';
        btn.append(document.createTextNode(`${item.price}`), pImg);
        btn.disabled = true;
      }

      btn.addEventListener('click', (e) => {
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

  private renderPreview(): void {
    const ctx = this.previewCanvas.getContext('2d');
    if (!ctx) return;
    const w = this.previewCanvas.width;
    const h = this.previewCanvas.height;
    ctx.clearRect(0, 0, w, h);

    const skin = getShopItem(this.save.equippedSkin);
    const hat = getShopItem(this.save.equippedHat);
    const trail = getShopItem(this.save.equippedTrail);

    // Draw subtle trail bubbles behind Pip
    ctx.fillStyle = trail?.previewColor ?? '#9BF9FF';
    ctx.globalAlpha = 0.55;
    for (const [bx, by, br] of [
      [34, 112, 10],
      [52, 90, 6],
      [24, 76, 5],
    ]) {
      ctx.beginPath();
      ctx.arc(bx, by, br, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // Draw integrated patterned Pip onto preview canvas
    const fishDrawX = 34;
    const fishDrawY = 18;
    const fishDrawSize = 152;
    const fishCenterX = fishDrawX + fishDrawSize * 0.5;
    const fishCenterY = fishDrawY + fishDrawSize * 0.5;
    const previewBodyH = 88; // effective opaque height of Pip in the 152x152 preview box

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
        skin?.skinPattern ?? 'cadet'
      );
    }

    // Draw equipped hat / cosmetic using calibrated anchor & angle!
    if (hat && hat.id !== 'hat_none') {
      const anchor = getCosmeticAnchor(hat.id);
      const cx = fishCenterX + anchor.anchorX * previewBodyH;
      const cy = fishCenterY + anchor.anchorY * previewBodyH;
      const drawSize = previewBodyH * anchor.scaleMult;

      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate((anchor.angleOffsetDeg * Math.PI) / 180);
      if (hat.cosmeticKey) {
        drawProceduralCosmetic(ctx, hat.cosmeticKey, 0, 0, drawSize);
      } else if (
        typeof hat.hatFrame === 'number' &&
        hat.hatFrame >= 0 &&
        this.hatsImg.complete &&
        this.hatsImg.naturalWidth > 0
      ) {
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

    this.previewCaptionEl.textContent = `${skin?.name ?? 'Cadet Teal'} • ${hat?.name ?? 'Star Crest'} • ${trail?.name ?? 'Classic Bubbles'}`;
  }

  public destroy(): void {
    this.root.remove();
    this.styleEl.remove();
  }
}
