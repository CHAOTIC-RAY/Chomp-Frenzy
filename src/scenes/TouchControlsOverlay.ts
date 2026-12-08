export interface TouchControlPrefs {
  leftHanded: boolean;
  joyScale: number;
  joyPosX: number;
  joyPosY: number;
  abScale: number;
  abPosX: number;
  abPosY: number;
}

export const DEFAULT_TOUCH_PREFS: TouchControlPrefs = {
  leftHanded: false,
  joyScale: 1.0,
  joyPosX: 0,
  joyPosY: 0,
  abScale: 1.0,
  abPosX: 0,
  abPosY: 0,
};

export interface TouchControlsCallbacks {
  onDash: () => void;
  onPrefsChange?: (prefs: TouchControlPrefs) => void;
}

export class TouchControlsOverlay {
  private root: HTMLDivElement;
  private styleEl: HTMLStyleElement;
  private stickBase: HTMLDivElement;
  private stickKnob: HTMLDivElement;
  private dashBtn: HTMLButtonElement;
  private customizerPanel: HTMLDivElement;
  private callbacks: TouchControlsCallbacks;

  private prefs: TouchControlPrefs = { ...DEFAULT_TOUCH_PREFS };
  private activePointerId: number | null = null;
  private dragTarget: 'joy' | 'ab' | null = null;
  private dragPointerId: number | null = null;
  private dragStartX = 0;
  private dragStartY = 0;
  private dragOrigX = 0;
  private dragOrigY = 0;

  private originX = 0;
  private originY = 0;
  private vecX = 0;
  private vecY = 0;
  private playing = false;
  private customizing = false;
  private forceVisible: boolean | null = null;

  private leftHandedBtn!: HTMLButtonElement;
  private joyScaleInput!: HTMLInputElement;
  private joyScaleVal!: HTMLSpanElement;
  private abScaleInput!: HTMLInputElement;
  private abScaleVal!: HTMLSpanElement;

  constructor(callbacks: TouchControlsCallbacks, initialPrefs?: Partial<TouchControlPrefs>) {
    this.callbacks = callbacks;
    this.setPrefs(initialPrefs);

    this.styleEl = document.createElement('style');
    this.styleEl.textContent = `
      .chomp-touch-layer {
        position: fixed;
        inset: 0;
        z-index: 450;
        pointer-events: none;
        display: none;
        user-select: none;
        -webkit-user-select: none;
        -webkit-touch-callout: none;
        touch-action: none;
      }
      .chomp-touch-layer.visible {
        display: block;
      }
      .chomp-touch-layer.customizing {
        display: block;
        background: rgba(5, 22, 42, 0.56);
        pointer-events: auto;
        z-index: 750;
      }
      .chomp-joy-base {
        position: fixed;
        left: max(18px, env(safe-area-inset-left, 18px));
        bottom: max(22px, env(safe-area-inset-bottom, 22px));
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
        will-change: transform;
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
        will-change: transform;
      }
      .chomp-dash-btn {
        position: fixed;
        right: max(20px, env(safe-area-inset-right, 20px));
        bottom: max(28px, env(safe-area-inset-bottom, 28px));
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
        will-change: transform;
      }
      .chomp-touch-layer.left-handed .chomp-joy-base {
        left: auto;
        right: max(18px, env(safe-area-inset-right, 18px));
      }
      .chomp-touch-layer.left-handed .chomp-dash-btn {
        right: auto;
        left: max(20px, env(safe-area-inset-left, 20px));
      }
      .chomp-touch-layer.customizing .chomp-joy-base,
      .chomp-touch-layer.customizing .chomp-dash-btn {
        outline: 3px dashed #FFE047;
        outline-offset: 4px;
        cursor: grab;
      }
      .chomp-customizer-panel {
        position: fixed;
        left: 50%;
        top: 18px;
        transform: translateX(-50%);
        width: min(360px, calc(100vw - 24px));
        background: rgba(9, 34, 62, 0.95);
        border: 3.5px solid #2b83bd;
        border-radius: 18px;
        padding: 14px 16px;
        color: #FFFFFF;
        font-family: 'VarelaRound', sans-serif;
        box-shadow: 0 12px 32px rgba(0, 0, 0, 0.55);
        display: none;
        pointer-events: auto;
      }
      .chomp-touch-layer.customizing .chomp-customizer-panel {
        display: block;
      }
      .chomp-cust-title {
        font-family: 'LilitaOne', sans-serif;
        font-size: 20px;
        color: #FFE047;
        text-align: center;
        margin-bottom: 4px;
      }
      .chomp-cust-sub {
        font-size: 12px;
        color: #9BF9FF;
        text-align: center;
        margin-bottom: 10px;
      }
      .chomp-cust-row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        margin: 8px 0;
        font-size: 13px;
      }
      .chomp-cust-row input[type="range"] {
        flex: 1;
        accent-color: #4EE1FF;
      }
      .chomp-cust-actions {
        display: flex;
        gap: 8px;
        margin-top: 12px;
      }
      .chomp-cust-btn {
        flex: 1;
        border: 2.5px solid #0B2340;
        border-radius: 12px;
        padding: 8px 10px;
        font-family: 'LilitaOne', sans-serif;
        font-size: 14px;
        color: #FFFFFF;
        cursor: pointer;
        background: #1b6394;
      }
      .chomp-cust-btn.primary {
        background: #22b855;
      }
      .chomp-cust-btn.warn {
        background: #d9534f;
      }
      @media (max-height: 500px) {
        .chomp-joy-base {
          left: max(14px, env(safe-area-inset-left, 14px));
          bottom: max(12px, env(safe-area-inset-bottom, 12px));
          width: 96px;
          height: 96px;
        }
        .chomp-touch-layer.left-handed .chomp-joy-base {
          left: auto;
          right: max(14px, env(safe-area-inset-right, 14px));
        }
        .chomp-joy-knob {
          width: 44px;
          height: 44px;
        }
        .chomp-dash-btn {
          right: max(16px, env(safe-area-inset-right, 16px));
          bottom: max(16px, env(safe-area-inset-bottom, 16px));
          width: 74px;
          height: 74px;
          font-size: 18px;
        }
        .chomp-touch-layer.left-handed .chomp-dash-btn {
          right: auto;
          left: max(16px, env(safe-area-inset-left, 16px));
        }
      }
      @media (max-width: 420px) and (orientation: portrait) {
        .chomp-joy-base {
          left: max(14px, env(safe-area-inset-left, 14px));
          bottom: max(18px, env(safe-area-inset-bottom, 18px));
          width: 108px;
          height: 108px;
        }
        .chomp-touch-layer.left-handed .chomp-joy-base {
          left: auto;
          right: max(14px, env(safe-area-inset-right, 14px));
        }
        .chomp-joy-knob {
          width: 48px;
          height: 48px;
        }
        .chomp-dash-btn {
          right: max(16px, env(safe-area-inset-right, 16px));
          bottom: max(22px, env(safe-area-inset-bottom, 22px));
          width: 82px;
          height: 82px;
          font-size: 19px;
        }
        .chomp-touch-layer.left-handed .chomp-dash-btn {
          right: auto;
          left: max(16px, env(safe-area-inset-left, 16px));
        }
      }
    `;
    document.head.appendChild(this.styleEl);

    this.root = document.createElement('div');
    this.root.className = 'chomp-touch-layer';

    this.stickBase = document.createElement('div');
    this.stickBase.className = 'chomp-joy-base';
    this.stickKnob = document.createElement('div');
    this.stickKnob.className = 'chomp-joy-knob';
    this.stickBase.appendChild(this.stickKnob);

    this.dashBtn = document.createElement('button');
    this.dashBtn.className = 'chomp-dash-btn';
    this.dashBtn.textContent = 'DASH!';

    this.customizerPanel = this.buildCustomizerPanel();

    this.root.append(this.customizerPanel, this.stickBase, this.dashBtn);
    document.body.appendChild(this.root);

    this.applyPrefs();
    this.bindEvents();
  }

  private buildCustomizerPanel(): HTMLDivElement {
    const panel = document.createElement('div');
    panel.className = 'chomp-customizer-panel';
    panel.addEventListener('pointerdown', (e) => e.stopPropagation());

    const title = document.createElement('div');
    title.className = 'chomp-cust-title';
    title.textContent = 'TOUCH CONTROLS';

    const sub = document.createElement('div');
    sub.className = 'chomp-cust-sub';
    sub.textContent = 'Drag the stick or DASH! button to reposition';

    const lhRow = document.createElement('div');
    lhRow.className = 'chomp-cust-row';
    const lhLabel = document.createElement('span');
    lhLabel.textContent = 'Layout Side';
    this.leftHandedBtn = document.createElement('button');
    this.leftHandedBtn.className = 'chomp-cust-btn';
    this.leftHandedBtn.style.flex = '0 0 auto';
    this.leftHandedBtn.style.padding = '6px 12px';
    this.leftHandedBtn.addEventListener('click', () => {
      this.prefs.leftHanded = !this.prefs.leftHanded;
      this.applyPrefs();
      this.emitPrefs();
    });
    lhRow.append(lhLabel, this.leftHandedBtn);

    const joyRow = document.createElement('div');
    joyRow.className = 'chomp-cust-row';
    const joyLbl = document.createElement('span');
    joyLbl.textContent = 'Stick Size';
    this.joyScaleInput = document.createElement('input');
    this.joyScaleInput.type = 'range';
    this.joyScaleInput.min = '0.7';
    this.joyScaleInput.max = '1.5';
    this.joyScaleInput.step = '0.05';
    this.joyScaleVal = document.createElement('span');
    this.joyScaleInput.addEventListener('input', () => {
      this.prefs.joyScale = Number(this.joyScaleInput.value);
      this.applyPrefs();
      this.emitPrefs();
    });
    joyRow.append(joyLbl, this.joyScaleInput, this.joyScaleVal);

    const abRow = document.createElement('div');
    abRow.className = 'chomp-cust-row';
    const abLbl = document.createElement('span');
    abLbl.textContent = 'Dash Size';
    this.abScaleInput = document.createElement('input');
    this.abScaleInput.type = 'range';
    this.abScaleInput.min = '0.7';
    this.abScaleInput.max = '1.5';
    this.abScaleInput.step = '0.05';
    this.abScaleVal = document.createElement('span');
    this.abScaleInput.addEventListener('input', () => {
      this.prefs.abScale = Number(this.abScaleInput.value);
      this.applyPrefs();
      this.emitPrefs();
    });
    abRow.append(abLbl, this.abScaleInput, this.abScaleVal);

    const actions = document.createElement('div');
    actions.className = 'chomp-cust-actions';
    const resetBtn = document.createElement('button');
    resetBtn.className = 'chomp-cust-btn warn';
    resetBtn.textContent = 'RESET';
    resetBtn.addEventListener('click', () => {
      this.prefs = { ...DEFAULT_TOUCH_PREFS };
      this.applyPrefs();
      this.emitPrefs();
    });
    const doneBtn = document.createElement('button');
    doneBtn.className = 'chomp-cust-btn primary';
    doneBtn.textContent = 'DONE';
    doneBtn.addEventListener('click', () => {
      this.closeCustomizer();
    });
    actions.append(resetBtn, doneBtn);

    panel.append(title, sub, lhRow, joyRow, abRow, actions);
    return panel;
  }

  public setPrefs(partial?: Partial<TouchControlPrefs>): void {
    if (!partial) return;
    this.prefs = {
      leftHanded: partial.leftHanded ?? this.prefs.leftHanded,
      joyScale: clamp(partial.joyScale ?? this.prefs.joyScale, 0.7, 1.5),
      joyPosX: clamp(partial.joyPosX ?? this.prefs.joyPosX, -180, 180),
      joyPosY: clamp(partial.joyPosY ?? this.prefs.joyPosY, -180, 180),
      abScale: clamp(partial.abScale ?? this.prefs.abScale, 0.7, 1.5),
      abPosX: clamp(partial.abPosX ?? this.prefs.abPosX, -180, 180),
      abPosY: clamp(partial.abPosY ?? this.prefs.abPosY, -180, 180),
    };
    if (this.stickBase) {
      this.applyPrefs();
    }
  }

  private applyPrefs(): void {
    this.root.classList.toggle('left-handed', this.prefs.leftHanded);
    this.stickBase.style.transform = `translate(${this.prefs.joyPosX}px, ${this.prefs.joyPosY}px) scale(${this.prefs.joyScale})`;
    this.dashBtn.style.transform = `translate(${this.prefs.abPosX}px, ${this.prefs.abPosY}px) scale(${this.prefs.abScale})`;
    if (this.leftHandedBtn) {
      this.leftHandedBtn.textContent = this.prefs.leftHanded ? 'Left-Handed' : 'Right-Handed';
      this.joyScaleInput.value = String(this.prefs.joyScale);
      this.joyScaleVal.textContent = `${this.prefs.joyScale.toFixed(2)}x`;
      this.abScaleInput.value = String(this.prefs.abScale);
      this.abScaleVal.textContent = `${this.prefs.abScale.toFixed(2)}x`;
    }
  }

  private emitPrefs(): void {
    this.callbacks.onPrefsChange?.({ ...this.prefs });
  }

  public openCustomizer(): void {
    this.customizing = true;
    this.applyPrefs();
    this.root.classList.add('customizing');
  }

  public closeCustomizer(): void {
    this.customizing = false;
    this.dragTarget = null;
    this.dragPointerId = null;
    this.root.classList.remove('customizing');
    this.refreshVisibility();
  }

  public isCustomizerOpen(): boolean {
    return this.customizing;
  }

  private bindEvents(): void {
    const getMaxRadius = () => {
      const rect = this.stickBase.getBoundingClientRect();
      return Math.max(28, rect.width * 0.35);
    };

    this.stickBase.addEventListener('pointerdown', (e) => {
      e.stopPropagation();
      e.preventDefault();
      if (this.customizing) {
        this.dragTarget = 'joy';
        this.dragPointerId = e.pointerId;
        this.dragStartX = e.clientX;
        this.dragStartY = e.clientY;
        this.dragOrigX = this.prefs.joyPosX;
        this.dragOrigY = this.prefs.joyPosY;
        this.stickBase.setPointerCapture?.(e.pointerId);
        return;
      }
      if (this.activePointerId !== null) return;
      this.activePointerId = e.pointerId;
      this.stickBase.setPointerCapture?.(e.pointerId);
      const rect = this.stickBase.getBoundingClientRect();
      this.originX = rect.left + rect.width / 2;
      this.originY = rect.top + rect.height / 2;
      this.updateStick(e.clientX, e.clientY, getMaxRadius());
    });

    this.stickBase.addEventListener('pointermove', (e) => {
      if (this.customizing && this.dragTarget === 'joy' && e.pointerId === this.dragPointerId) {
        e.stopPropagation();
        e.preventDefault();
        this.prefs.joyPosX = Math.round(clamp(this.dragOrigX + (e.clientX - this.dragStartX), -180, 180));
        this.prefs.joyPosY = Math.round(clamp(this.dragOrigY + (e.clientY - this.dragStartY), -180, 180));
        this.applyPrefs();
        return;
      }
      if (e.pointerId !== this.activePointerId) return;
      e.stopPropagation();
      e.preventDefault();
      this.updateStick(e.clientX, e.clientY, getMaxRadius());
    });

    const releaseStick = (e: PointerEvent) => {
      if (this.customizing && this.dragTarget === 'joy' && e.pointerId === this.dragPointerId) {
        this.dragTarget = null;
        this.dragPointerId = null;
        this.emitPrefs();
        return;
      }
      if (e.pointerId !== this.activePointerId) return;
      e.stopPropagation();
      this.activePointerId = null;
      this.vecX = 0;
      this.vecY = 0;
      this.stickKnob.style.transform = 'translate(0px, 0px)';
    };

    this.stickBase.addEventListener('pointerup', releaseStick);
    this.stickBase.addEventListener('pointercancel', releaseStick);

    this.dashBtn.addEventListener('pointerdown', (e) => {
      e.stopPropagation();
      e.preventDefault();
      if (this.customizing) {
        this.dragTarget = 'ab';
        this.dragPointerId = e.pointerId;
        this.dragStartX = e.clientX;
        this.dragStartY = e.clientY;
        this.dragOrigX = this.prefs.abPosX;
        this.dragOrigY = this.prefs.abPosY;
        this.dashBtn.setPointerCapture?.(e.pointerId);
        return;
      }
      this.callbacks.onDash();
    });

    this.dashBtn.addEventListener('pointermove', (e) => {
      if (this.customizing && this.dragTarget === 'ab' && e.pointerId === this.dragPointerId) {
        e.stopPropagation();
        e.preventDefault();
        this.prefs.abPosX = Math.round(clamp(this.dragOrigX + (e.clientX - this.dragStartX), -180, 180));
        this.prefs.abPosY = Math.round(clamp(this.dragOrigY + (e.clientY - this.dragStartY), -180, 180));
        this.applyPrefs();
      }
    });

    const releaseDash = (e: PointerEvent) => {
      if (this.customizing && this.dragTarget === 'ab' && e.pointerId === this.dragPointerId) {
        this.dragTarget = null;
        this.dragPointerId = null;
        this.emitPrefs();
      }
    };
    this.dashBtn.addEventListener('pointerup', releaseDash);
    this.dashBtn.addEventListener('pointercancel', releaseDash);
  }

  private updateStick(clientX: number, clientY: number, maxRadius: number): void {
    const dx = clientX - this.originX;
    const dy = clientY - this.originY;
    const dist = Math.hypot(dx, dy);
    const clamped = Math.min(dist, maxRadius);
    const angle = Math.atan2(dy, dx);
    const kx = dist > 2 ? Math.cos(angle) * clamped : 0;
    const ky = dist > 2 ? Math.sin(angle) * clamped : 0;
    this.stickKnob.style.transform = `translate(${kx}px, ${ky}px)`;
    this.vecX = kx / maxRadius;
    this.vecY = ky / maxRadius;
  }

  public getVector(): { x: number; y: number } {
    return { x: this.vecX, y: this.vecY };
  }

  public setPlaying(isPlaying: boolean): void {
    this.playing = isPlaying;
    if (!isPlaying) {
      this.activePointerId = null;
      this.vecX = 0;
      this.vecY = 0;
      this.stickKnob.style.transform = 'translate(0px, 0px)';
    }
    this.refreshVisibility();
  }

  public setForceVisible(visible: boolean | null): void {
    this.forceVisible = visible;
    this.refreshVisibility();
  }

  public refreshVisibility(): void {
    const isTouchOrPortrait =
      (typeof window !== 'undefined' &&
        (window.innerHeight > window.innerWidth ||
          window.innerWidth <= 900 ||
          navigator.maxTouchPoints > 0 ||
          window.matchMedia?.('(pointer: coarse)')?.matches)) ||
      false;

    const shouldShow =
      this.forceVisible !== null ? this.forceVisible && this.playing : this.playing && isTouchOrPortrait;
    this.root.classList.toggle('visible', shouldShow);
  }

  public destroy(): void {
    this.root.remove();
    this.styleEl.remove();
  }
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}
