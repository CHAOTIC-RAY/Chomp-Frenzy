export enum SfxId {
  Eat = 0,
  BigEat = 1,
  Powerup = 2,
  Die = 3,
  Boom = 4,
  Chomp = 5,
  Click = 6,
  Hit = 7,
  Zap = 8,
}

export class SoundEngine {
  private ctx: AudioContext | null = null;
  private musicTimer: number | null = null;
  private musicStep = 0;

  private ensureCtx(): AudioContext | null {
    if (typeof window === "undefined") return null;
    if (!this.ctx) {
      const Ctor =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!Ctor) return null;
      this.ctx = new Ctor();
    }
    if (this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public unlock(): void {
    this.ensureCtx();
  }

  public play(id: SfxId, enabled: boolean, volumePct: number): void {
    if (!enabled) return;
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const vol = Math.max(0, Math.min(1, volumePct / 100)) * 0.35;
    if (vol <= 0.001) return;

    const now = ctx.currentTime;
    const g = ctx.createGain();
    g.connect(ctx.destination);

    switch (id) {
      case SfxId.Eat: {
        const osc = ctx.createOscillator();
        osc.type = "sine";
        osc.frequency.setValueAtTime(340, now);
        osc.frequency.exponentialRampToValueAtTime(920, now + 0.085);
        g.gain.setValueAtTime(vol, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.095);
        osc.connect(g);
        osc.start(now);
        osc.stop(now + 0.1);
        break;
      }
      case SfxId.BigEat: {
        const osc = ctx.createOscillator();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(175, now);
        osc.frequency.exponentialRampToValueAtTime(510, now + 0.14);
        g.gain.setValueAtTime(vol * 1.15, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
        osc.connect(g);
        osc.start(now);
        osc.stop(now + 0.17);
        break;
      }
      case SfxId.Powerup: {
        const notes = [523.25, 659.25, 783.99, 1046.5];
        notes.forEach((f, i) => {
          const o = ctx.createOscillator();
          const gn = ctx.createGain();
          o.type = "sine";
          o.frequency.setValueAtTime(f, now + i * 0.07);
          gn.gain.setValueAtTime(vol * 0.8, now + i * 0.07);
          gn.gain.exponentialRampToValueAtTime(0.001, now + i * 0.07 + 0.14);
          o.connect(gn);
          gn.connect(ctx.destination);
          o.start(now + i * 0.07);
          o.stop(now + i * 0.07 + 0.15);
        });
        break;
      }
      case SfxId.Die: {
        const osc = ctx.createOscillator();
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(520, now);
        osc.frequency.exponentialRampToValueAtTime(85, now + 0.5);
        g.gain.setValueAtTime(vol * 0.9, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.52);
        osc.connect(g);
        osc.start(now);
        osc.stop(now + 0.54);
        break;
      }
      case SfxId.Boom: {
        const len = Math.floor(ctx.sampleRate * 0.55);
        const buf = ctx.createBuffer(1, len, ctx.sampleRate);
        const data = buf.getChannelData(0);
        for (let i = 0; i < len; i++) {
          data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2);
        }
        const src = ctx.createBufferSource();
        src.buffer = buf;
        const filter = ctx.createBiquadFilter();
        filter.type = "lowpass";
        filter.frequency.setValueAtTime(420, now);
        g.gain.setValueAtTime(vol * 1.4, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.55);
        src.connect(filter);
        filter.connect(g);
        src.start(now);
        break;
      }
      case SfxId.Chomp: {
        const chord = [392.0, 493.88, 587.33, 783.99];
        chord.forEach((f) => {
          const o = ctx.createOscillator();
          o.type = "triangle";
          o.frequency.setValueAtTime(f, now);
          o.connect(g);
          o.start(now);
          o.stop(now + 0.48);
        });
        g.gain.setValueAtTime(vol * 0.5, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.48);
        break;
      }
      case SfxId.Click: {
        const osc = ctx.createOscillator();
        osc.type = "sine";
        osc.frequency.setValueAtTime(1100, now);
        g.gain.setValueAtTime(vol * 0.45, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.045);
        osc.connect(g);
        osc.start(now);
        osc.stop(now + 0.05);
        break;
      }
      case SfxId.Hit: {
        const osc = ctx.createOscillator();
        osc.type = "square";
        osc.frequency.setValueAtTime(210, now);
        osc.frequency.exponentialRampToValueAtTime(68, now + 0.2);
        g.gain.setValueAtTime(vol * 0.75, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
        osc.connect(g);
        osc.start(now);
        osc.stop(now + 0.23);
        break;
      }
      case SfxId.Zap: {
        const osc = ctx.createOscillator();
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(980, now);
        osc.frequency.linearRampToValueAtTime(1420, now + 0.08);
        osc.frequency.linearRampToValueAtTime(420, now + 0.26);
        g.gain.setValueAtTime(vol * 0.6, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
        osc.connect(g);
        osc.start(now);
        osc.stop(now + 0.29);
        break;
      }
    }
  }

  public syncMusic(enabled: boolean, volumePct: number): void {
    if (!enabled || volumePct <= 0) {
      if (this.musicTimer !== null) {
        window.clearInterval(this.musicTimer);
        this.musicTimer = null;
      }
      return;
    }
    if (this.musicTimer !== null) return;

    // Gentle underwater pentatonic marimba pulse
    const scale = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 587.33, 659.25];
    const pattern = [0, 2, 4, 3, 5, 4, 2, 1];
    this.musicTimer = window.setInterval(() => {
      if (!this.ctx || this.ctx.state !== "running") return;
      const now = this.ctx.currentTime;
      const note = scale[pattern[this.musicStep % pattern.length]];
      this.musicStep++;

      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(note, now);
      const vol = 0.045 * Math.max(0, Math.min(1, volumePct / 100));
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(vol, now + 0.03);
      g.gain.exponentialRampToValueAtTime(0.0005, now + 0.62);
      osc.connect(g);
      g.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.65);
    }, 520);
  }
}
