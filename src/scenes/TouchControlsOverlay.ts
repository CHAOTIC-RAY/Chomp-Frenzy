import { DEFAULT_SETTINGS } from '../platform';
import { PlayerSettings } from '../types';

export interface TouchControlsCallbacks {
  onDash: () => void;
  onUnlockAudio?: () => void;
}

export interface TouchPositionPatch {
  joystickX: number | null;
  joystickY: number | null;
  dashX: number | null;
  dashY: number | null;
}

export class TouchControlsOverlay {
  private root: HTMLDivElement;
  private styleEl: HTMLStyleElement;
  private stickBase: HTMLDivElement;
  private stickKnob: HTMLDivElement;
  private stickTag: HTMLDivElement;
  private dashBtn: HTMLButtonElement;
  private dashTag: HTMLDivElement;
  private editToolbar: HTMLDivElement;
  private callbacks: TouchControlsCallbacks;

  private activePointerId: number | null = null;
  private originX = 0;
  private originY = 0;
  private vecX = 0;
  private vecY = 0;
  private playing = false;
  private forceVisible: boolean | null = null;

  private settings: PlayerSettings = { ...DEFAULT_SETTINGS };
  private editMode = false;
  private dragTarget: 'stick' | 'dash' | null = null;
  private dragPointerId: number | null = null;
  private dragOffsetX = 0;
  private dragOffsetY = 0;
  private onEditChange: ((patch: TouchPositionPatch) => void) | null = null;
  private onEditDone: (() => void) | null = null;

  constructor(callbacks: TouchControlsCallbacks) {
    this.callbacks = callbacks;

    this.styleEl = document.createElement('style');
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

    this.root = document.createElement('div');
    this.root.className = 'chomp-touch-layer';

    this.editToolbar = document.createElement('div');
    this.editToolbar.className = 'chomp-edit-toolbar';
    const editTitle = document.createElement('div');
    editTitle.className = 'chomp-edit-title';
    editTitle.textContent = 'DRAG JOYSTICK & DASH ANYWHERE';
    const resetBtn = document.createElement('button');
    resetBtn.type = 'button';
    resetBtn.className = 'chomp-edit-btn reset';
    resetBtn.textContent = 'RESET';
    const doneBtn = document.createElement('button');
    doneBtn.type = 'button';
    doneBtn.className = 'chomp-edit-btn done';
    doneBtn.textContent = 'SAVE & DONE';
    this.editToolbar.append(editTitle, resetBtn, doneBtn);

    resetBtn.addEventListener('click', (e) => {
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
        dashY: null,
      });
    });

    doneBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      this.exitEditMode();
    });

    this.stickBase = document.createElement('div');
    this.stickBase.className = 'chomp-joy-base';
    this.stickKnob = document.createElement('div');
    this.stickKnob.className = 'chomp-joy-knob';
    this.stickTag = document.createElement('div');
    this.stickTag.className = 'chomp-drag-tag';
    this.stickTag.textContent = 'DRAG JOYSTICK';
    this.stickBase.append(this.stickKnob, this.stickTag);

    this.dashBtn = document.createElement('button');
    this.dashBtn.type = 'button';
    this.dashBtn.className = 'chomp-dash-btn';
    this.dashBtn.textContent = 'DASH!';
    this.dashTag = document.createElement('div');
    this.dashTag.className = 'chomp-drag-tag';
    this.dashTag.textContent = 'DRAG DASH';
    this.dashBtn.appendChild(this.dashTag);

    this.root.append(this.editToolbar, this.stickBase, this.dashBtn);
    document.body.appendChild(this.root);

    this.bindEvents();
    this.applyPositionStyles();
  }

  private bindEvents(): void {
    let maxRadius = 28;

    const startDrag = (target: 'stick' | 'dash', el: HTMLElement, e: PointerEvent) => {
      this.dragTarget = target;
      this.dragPointerId = e.pointerId;
      el.setPointerCapture?.(e.pointerId);
      const rect = el.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      this.dragOffsetX = e.clientX - cx;
      this.dragOffsetY = e.clientY - cy;
    };

    const moveDrag = (e: PointerEvent) => {
      if (!this.editMode || this.dragTarget === null || e.pointerId !== this.dragPointerId) return;
      e.stopPropagation();
      e.preventDefault();
      const vw = Math.max(320, window.innerWidth);
      const vh = Math.max(240, window.innerHeight);
      const cx = e.clientX - this.dragOffsetX;
      const cy = e.clientY - this.dragOffsetY;
      const nx = Math.max(0.08, Math.min(0.92, cx / vw));
      const ny = Math.max(0.14, Math.min(0.92, cy / vh));
      if (this.dragTarget === 'stick') {
        this.settings.joystickX = nx;
        this.settings.joystickY = ny;
      } else {
        this.settings.dashX = nx;
        this.settings.dashY = ny;
      }
      this.applyPositionStyles();
    };

    const endDrag = (e: PointerEvent) => {
      if (e.pointerId !== this.dragPointerId) return;
      if (this.dragTarget !== null) {
        this.onEditChange?.({
          joystickX: this.settings.joystickX,
          joystickY: this.settings.joystickY,
          dashX: this.settings.dashX,
          dashY: this.settings.dashY,
        });
      }
      this.dragTarget = null;
      this.dragPointerId = null;
    };

    this.stickBase.addEventListener('pointerdown', (e) => {
      e.stopPropagation();
      e.preventDefault();
      if (this.editMode) {
        startDrag('stick', this.stickBase, e);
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

    this.stickBase.addEventListener('pointermove', (e) => {
      if (this.editMode) {
        moveDrag(e);
        return;
      }
      if (e.pointerId !== this.activePointerId) return;
      e.stopPropagation();
      e.preventDefault();
      this.updateStick(e.clientX, e.clientY, maxRadius);
    });

    const releaseStick = (e: PointerEvent) => {
      if (this.editMode) {
        endDrag(e);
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
      if (this.editMode) {
        startDrag('dash', this.dashBtn, e);
        return;
      }
      this.callbacks.onUnlockAudio?.();
      this.callbacks.onDash();
    });

    this.dashBtn.addEventListener('pointermove', (e) => {
      if (this.editMode) moveDrag(e);
    });
    this.dashBtn.addEventListener('pointerup', (e) => {
      if (this.editMode) endDrag(e);
    });
    this.dashBtn.addEventListener('pointercancel', (e) => {
      if (this.editMode) endDrag(e);
    });
  }

  private updateStick(clientX: number, clientY: number, maxRadius: number): void {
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

  public getVector(): { x: number; y: number } {
    if (this.editMode) return { x: 0, y: 0 };
    return { x: this.vecX, y: this.vecY };
  }

  public applySettings(settings: PlayerSettings): void {
    this.settings = { ...settings };
    this.applyPositionStyles();
    this.refreshVisibility();
  }

  private applyPositionStyles(): void {
    const scale = this.settings.controlsScale || 1;
    const position = (fraction: number, start: string, end: string) => {
      const radius = `var(--control-radius) * ${scale} + 4px`;
      return `clamp(calc(env(safe-area-inset-${start}, 0px) + ${radius}), ${fraction * 100}%, calc(100% - env(safe-area-inset-${end}, 0px) - (${radius})))`;
    };
    if (this.settings.joystickX !== null && this.settings.joystickY !== null) {
      this.stickBase.style.left = position(this.settings.joystickX, 'left', 'right');
      this.stickBase.style.top = position(this.settings.joystickY, 'top', 'bottom');
      this.stickBase.style.bottom = 'auto';
      this.stickBase.style.right = 'auto';
      this.stickBase.style.transformOrigin = 'center center';
      this.stickBase.style.transform = `translate(-50%, -50%) scale(${scale})`;
    } else {
      this.stickBase.style.left = '';
      this.stickBase.style.top = '';
      this.stickBase.style.bottom = '';
      this.stickBase.style.right = '';
      this.stickBase.style.transformOrigin = 'bottom left';
      this.stickBase.style.transform = `scale(${scale})`;
    }

    if (this.settings.dashX !== null && this.settings.dashY !== null) {
      this.dashBtn.style.left = position(this.settings.dashX, 'left', 'right');
      this.dashBtn.style.top = position(this.settings.dashY, 'top', 'bottom');
      this.dashBtn.style.right = 'auto';
      this.dashBtn.style.bottom = 'auto';
      this.dashBtn.style.transformOrigin = 'center center';
      this.dashBtn.style.transform = `translate(-50%, -50%) scale(${scale})`;
    } else {
      this.dashBtn.style.left = '';
      this.dashBtn.style.top = '';
      this.dashBtn.style.right = '';
      this.dashBtn.style.bottom = '';
      this.dashBtn.style.transformOrigin = 'bottom right';
      this.dashBtn.style.transform = `scale(${scale})`;
    }
  }

  public enterEditMode(
    onChange: (patch: TouchPositionPatch) => void,
    onDone: () => void
  ): void {
    this.editMode = true;
    this.onEditChange = onChange;
    this.onEditDone = onDone;
    this.activePointerId = null;
    this.vecX = 0;
    this.vecY = 0;
    this.stickKnob.style.transform = 'translate(0px, 0px)';
    this.root.classList.add('editing');
    this.refreshVisibility();
  }

  public exitEditMode(): void {
    if (!this.editMode) return;
    this.editMode = false;
    this.dragTarget = null;
    this.dragPointerId = null;
    this.root.classList.remove('editing');
    this.refreshVisibility();
    const doneCb = this.onEditDone;
    this.onEditChange = null;
    this.onEditDone = null;
    doneCb?.();
  }

  public isEditing(): boolean {
    return this.editMode;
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
    if (this.editMode) {
      this.root.classList.add('visible');
      return;
    }

    const isTouchOrPortrait =
      (typeof window !== 'undefined' &&
        (window.innerHeight > window.innerWidth ||
          window.innerWidth <= 900 ||
          navigator.maxTouchPoints > 0 ||
          window.matchMedia?.('(pointer: coarse)')?.matches)) ||
      false;

    let shouldShow: boolean;
    if (this.forceVisible !== null) {
      shouldShow = this.forceVisible && this.playing;
    } else if (this.settings.touchMode === 'always') {
      shouldShow = this.playing;
    } else if (this.settings.touchMode === 'off') {
      shouldShow = false;
    } else {
      shouldShow = this.playing && isTouchOrPortrait;
    }
    this.root.classList.toggle('visible', shouldShow);
  }

  public destroy(): void {
    this.root.remove();
    this.styleEl.remove();
  }
}
