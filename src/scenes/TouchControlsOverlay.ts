export interface TouchControlsCallbacks {
  onDash: () => void;
}

export class TouchControlsOverlay {
  private root: HTMLDivElement;
  private styleEl: HTMLStyleElement;
  private stickBase: HTMLDivElement;
  private stickKnob: HTMLDivElement;
  private dashBtn: HTMLButtonElement;
  private callbacks: TouchControlsCallbacks;

  private activePointerId: number | null = null;
  private originX = 0;
  private originY = 0;
  private vecX = 0;
  private vecY = 0;
  private playing = false;
  private forceVisible: boolean | null = null;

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
      }
      .chomp-dash-btn:active {
        transform: translateY(3px) scale(0.95);
      }
      @media (max-height: 500px) {
        .chomp-joy-base {
          left: max(14px, env(safe-area-inset-left, 14px));
          bottom: max(12px, env(safe-area-inset-bottom, 12px));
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
          width: 74px;
          height: 74px;
          font-size: 18px;
        }
      }
      @media (max-width: 420px) and (orientation: portrait) {
        .chomp-joy-base {
          left: max(14px, env(safe-area-inset-left, 14px));
          bottom: max(18px, env(safe-area-inset-bottom, 18px));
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
          width: 82px;
          height: 82px;
          font-size: 19px;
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

    this.root.append(this.stickBase, this.dashBtn);
    document.body.appendChild(this.root);

    this.bindEvents();
  }

  private bindEvents(): void {
    const getMaxRadius = () => {
      const rect = this.stickBase.getBoundingClientRect();
      return Math.max(28, rect.width * 0.35);
    };

    this.stickBase.addEventListener('pointerdown', (e) => {
      e.stopPropagation();
      e.preventDefault();
      if (this.activePointerId !== null) return;
      this.activePointerId = e.pointerId;
      this.stickBase.setPointerCapture?.(e.pointerId);
      const rect = this.stickBase.getBoundingClientRect();
      this.originX = rect.left + rect.width / 2;
      this.originY = rect.top + rect.height / 2;
      this.updateStick(e.clientX, e.clientY, getMaxRadius());
    });

    this.stickBase.addEventListener('pointermove', (e) => {
      if (e.pointerId !== this.activePointerId) return;
      e.stopPropagation();
      e.preventDefault();
      this.updateStick(e.clientX, e.clientY, getMaxRadius());
    });

    const releaseStick = (e: PointerEvent) => {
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
      this.callbacks.onDash();
    });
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
