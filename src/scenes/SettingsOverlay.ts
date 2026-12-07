import { DEFAULT_SETTINGS } from '../platform';
import { GraphicsQualityMode, PlayerSettings, SaveData, TouchControlsMode } from '../types';

export interface SettingsCallbacks {
  onClose: () => void;
  onUpdateSettings: (next: PlayerSettings) => void;
  onEnterLayoutEditor: () => void;
  onToggleMute: () => boolean;
}

export class SettingsOverlay {
  private root: HTMLDivElement;
  private styleEl: HTMLStyleElement;
  private modeButtons = new Map<TouchControlsMode, HTMLButtonElement>();
  private qualityButtons = new Map<GraphicsQualityMode, HTMLButtonElement>();
  private scaleInput: HTMLInputElement;
  private scaleValEl: HTMLSpanElement;
  private zoomInput: HTMLInputElement;
  private zoomValEl: HTMLSpanElement;
  private posSummaryEl: HTMLDivElement;
  private muteBtn: HTMLButtonElement;

  private settings: PlayerSettings = { ...DEFAULT_SETTINGS };
  private muted = false;
  private visible = false;
  private callbacks: SettingsCallbacks;

  constructor(initialSave: SaveData, callbacks: SettingsCallbacks) {
    this.settings = { ...(initialSave.settings ?? DEFAULT_SETTINGS) };
    this.muted = initialSave.muted;
    this.callbacks = callbacks;

    this.styleEl = document.createElement('style');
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

    this.root = document.createElement('div');
    this.root.className = 'chomp-set-backdrop';

    const modal = document.createElement('div');
    modal.className = 'chomp-set-modal';
    modal.addEventListener('pointerdown', (e) => e.stopPropagation());

    const header = document.createElement('div');
    header.className = 'chomp-set-header';
    const title = document.createElement('div');
    title.className = 'chomp-set-title';
    title.textContent = 'CONTROLS & SETTINGS';
    const doneBtn = document.createElement('button');
    doneBtn.type = 'button';
    doneBtn.className = 'chomp-set-close';
    doneBtn.textContent = 'DONE';
    doneBtn.addEventListener('click', () => this.close());
    header.append(title, doneBtn);

    const body = document.createElement('div');
    body.className = 'chomp-set-body';

    // 1. Joystick & Dash Position Card
    const posCard = document.createElement('div');
    posCard.className = 'chomp-set-card';
    const posHead = document.createElement('div');
    posHead.className = 'chomp-set-label-row';
    const posLbl = document.createElement('div');
    posLbl.className = 'chomp-set-label';
    posLbl.textContent = 'JOYSTICK & DASH LOCATION';
    posHead.appendChild(posLbl);

    this.posSummaryEl = document.createElement('div');
    this.posSummaryEl.className = 'chomp-set-hint';

    const posActions = document.createElement('div');
    posActions.className = 'chomp-set-actions';

    const moveBtn = document.createElement('button');
    moveBtn.type = 'button';
    moveBtn.className = 'chomp-set-btn primary';
    moveBtn.textContent = 'MOVE JOYSTICK & DASH';
    moveBtn.addEventListener('click', () => {
      this.close(false);
      this.callbacks.onEnterLayoutEditor();
    });

    const raisedBtn = document.createElement('button');
    raisedBtn.type = 'button';
    raisedBtn.className = 'chomp-set-btn preset';
    raisedBtn.textContent = 'RAISED THUMB';
    raisedBtn.addEventListener('click', () => {
      this.applyPatch({
        joystickX: 0.16,
        joystickY: 0.72,
        dashX: 0.84,
        dashY: 0.72,
      });
    });

    const leftyBtn = document.createElement('button');
    leftyBtn.type = 'button';
    leftyBtn.className = 'chomp-set-btn preset';
    leftyBtn.textContent = 'SWAP SIDES';
    leftyBtn.addEventListener('click', () => {
      this.applyPatch({
        joystickX: 0.83,
        joystickY: 0.82,
        dashX: 0.17,
        dashY: 0.82,
      });
    });

    const resetPosBtn = document.createElement('button');
    resetPosBtn.type = 'button';
    resetPosBtn.className = 'chomp-set-btn secondary';
    resetPosBtn.textContent = 'DEFAULT';
    resetPosBtn.addEventListener('click', () => {
      this.applyPatch({
        joystickX: null,
        joystickY: null,
        dashX: null,
        dashY: null,
      });
    });

    posActions.append(moveBtn, raisedBtn, leftyBtn, resetPosBtn);
    posCard.append(posHead, this.posSummaryEl, posActions);

    // 2. Touch Controls Mode & Size
    const touchCard = document.createElement('div');
    touchCard.className = 'chomp-set-card';
    const touchLbl = document.createElement('div');
    touchLbl.className = 'chomp-set-label';
    touchLbl.textContent = 'ON-SCREEN TOUCH JOYSTICK';

    const seg = document.createElement('div');
    seg.className = 'chomp-set-seg';
    const modes: { id: TouchControlsMode; label: string }[] = [
      { id: 'auto', label: 'AUTO' },
      { id: 'always', label: 'ALWAYS ON' },
      { id: 'off', label: 'OFF' },
    ];
    for (const m of modes) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'chomp-set-seg-btn';
      b.textContent = m.label;
      b.addEventListener('click', () => this.applyPatch({ touchMode: m.id }));
      this.modeButtons.set(m.id, b);
      seg.appendChild(b);
    }

    const scaleRow = document.createElement('div');
    scaleRow.className = 'chomp-set-label-row';
    const scaleLbl = document.createElement('div');
    scaleLbl.className = 'chomp-set-hint';
    scaleLbl.textContent = 'Joystick & Dash Size';
    this.scaleValEl = document.createElement('span');
    this.scaleValEl.className = 'chomp-set-val';
    scaleRow.append(scaleLbl, this.scaleValEl);

    this.scaleInput = document.createElement('input');
    this.scaleInput.type = 'range';
    this.scaleInput.min = '75';
    this.scaleInput.max = '135';
    this.scaleInput.step = '5';
    this.scaleInput.className = 'chomp-set-range';
    this.scaleInput.addEventListener('input', () => {
      const nextScale = Number(this.scaleInput.value) / 100;
      this.applyPatch({ controlsScale: nextScale });
    });

    touchCard.append(touchLbl, seg, scaleRow, this.scaleInput);

    // 3. Camera Zoom & Audio Card
    const viewCard = document.createElement('div');
    viewCard.className = 'chomp-set-card';
    const zoomRow = document.createElement('div');
    zoomRow.className = 'chomp-set-label-row';
    const zoomLbl = document.createElement('div');
    zoomLbl.className = 'chomp-set-label';
    zoomLbl.textContent = 'GAMEPLAY CAMERA ZOOM';
    this.zoomValEl = document.createElement('span');
    this.zoomValEl.className = 'chomp-set-val';
    zoomRow.append(zoomLbl, this.zoomValEl);

    const zoomHint = document.createElement('div');
    zoomHint.className = 'chomp-set-hint';
    zoomHint.textContent = 'Lower zoom shows more of the ocean around your fish.';

    this.zoomInput = document.createElement('input');
    this.zoomInput.type = 'range';
    this.zoomInput.min = '75';
    this.zoomInput.max = '125';
    this.zoomInput.step = '5';
    this.zoomInput.className = 'chomp-set-range';
    this.zoomInput.addEventListener('input', () => {
      const nextZoom = Number(this.zoomInput.value) / 100;
      this.applyPatch({ cameraZoomScale: nextZoom });
    });

    const qualityRow = document.createElement('div');
    qualityRow.className = 'chomp-set-label-row';
    qualityRow.style.marginTop = '4px';
    const qualityLbl = document.createElement('div');
    qualityLbl.className = 'chomp-set-label';
    qualityLbl.textContent = 'GRAPHICS QUALITY';
    qualityRow.append(qualityLbl);

    const qualityHint = document.createElement('div');
    qualityHint.className = 'chomp-set-hint';
    qualityHint.textContent = 'Use FAST on older phones for smoother framerate & battery life.';

    const qualitySeg = document.createElement('div');
    qualitySeg.className = 'chomp-set-seg';
    const qualities: { id: GraphicsQualityMode; label: string }[] = [
      { id: 'auto', label: 'AUTO' },
      { id: 'high', label: 'HIGH' },
      { id: 'fast', label: 'FAST' },
    ];
    for (const q of qualities) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'chomp-set-seg-btn';
      b.textContent = q.label;
      b.addEventListener('click', () => this.applyPatch({ qualityMode: q.id }));
      this.qualityButtons.set(q.id, b);
      qualitySeg.appendChild(b);
    }

    const audioRow = document.createElement('div');
    audioRow.className = 'chomp-set-label-row';
    audioRow.style.marginTop = '4px';
    const audioLbl = document.createElement('div');
    audioLbl.className = 'chomp-set-label';
    audioLbl.textContent = 'MUSIC & SFX';
    this.muteBtn = document.createElement('button');
    this.muteBtn.type = 'button';
    this.muteBtn.className = 'chomp-set-btn secondary';
    this.muteBtn.style.flex = '0 0 auto';
    this.muteBtn.addEventListener('click', () => {
      this.muted = this.callbacks.onToggleMute();
      this.refreshUI();
    });
    audioRow.append(audioLbl, this.muteBtn);

    viewCard.append(zoomRow, zoomHint, this.zoomInput, qualityRow, qualityHint, qualitySeg, audioRow);

    body.append(posCard, touchCard, viewCard);
    modal.append(header, body);
    this.root.appendChild(modal);

    this.root.addEventListener('click', (e) => {
      if (e.target === this.root) this.close();
    });

    document.body.appendChild(this.root);
    this.refreshUI();
  }

  private applyPatch(patch: Partial<PlayerSettings>): void {
    this.settings = { ...this.settings, ...patch };
    this.refreshUI();
    this.callbacks.onUpdateSettings({ ...this.settings });
  }

  public updateSave(save: SaveData): void {
    this.settings = { ...(save.settings ?? DEFAULT_SETTINGS) };
    this.muted = save.muted;
    this.refreshUI();
  }

  private refreshUI(): void {
    for (const [mode, btn] of this.modeButtons) {
      btn.classList.toggle('active', mode === this.settings.touchMode);
    }
    const activeQuality = this.settings.qualityMode ?? 'auto';
    for (const [qMode, btn] of this.qualityButtons) {
      btn.classList.toggle('active', qMode === activeQuality);
    }

    const scalePct = Math.round((this.settings.controlsScale || 1) * 100);
    this.scaleInput.value = `${scalePct}`;
    this.scaleValEl.textContent = `${scalePct}%`;

    const zoomPct = Math.round((this.settings.cameraZoomScale || 1) * 100);
    this.zoomInput.value = `${zoomPct}`;
    this.zoomValEl.textContent = zoomPct === 100 ? '100% (AUTO)' : `${zoomPct}%`;

    const hasCustom =
      this.settings.joystickX !== null || this.settings.dashX !== null;
    this.posSummaryEl.textContent = hasCustom
      ? 'Custom position saved. Tap "MOVE JOYSTICK & DASH" to drag them anywhere on screen.'
      : 'Using default bottom corners. Tap "MOVE JOYSTICK & DASH" to drag them anywhere on screen.';

    this.muteBtn.textContent = this.muted ? 'MUTED (OFF)' : 'SOUND ON';
  }

  public isOpen(): boolean {
    return this.visible;
  }

  public open(save: SaveData): void {
    this.updateSave(save);
    this.visible = true;
    this.root.classList.add('open');
  }

  public close(notify = true): void {
    if (!this.visible) return;
    this.visible = false;
    this.root.classList.remove('open');
    if (notify) this.callbacks.onClose();
  }

  public destroy(): void {
    this.root.remove();
    this.styleEl.remove();
  }
}
