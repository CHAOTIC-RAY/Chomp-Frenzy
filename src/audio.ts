import Phaser from 'phaser';

export class AudioManager {
  private scene: Phaser.Scene;
  private bgm: Phaser.Sound.BaseSound | null = null;
  private muted = false;
  private unlocked = false;

  // Procedural WebAudio underwater ambience (gentle current hum + soft bubble bloops)
  private ambientGain: GainNode | null = null;
  private ambientSource: AudioBufferSourceNode | null = null;
  private ambientBubbleTimer: number | null = null;

  constructor(scene: Phaser.Scene, initialMuted = false) {
    this.scene = scene;
    this.muted = initialMuted;
    this.scene.sound.mute = this.muted;
  }

  public isMuted(): boolean {
    return this.muted;
  }

  private getAudioContext(): AudioContext | null {
    const soundMgr = this.scene.sound as Phaser.Sound.WebAudioSoundManager;
    return soundMgr?.context ?? null;
  }

  public unlockAndStartMusic(): void {
    this.unlocked = true;
    const ctx = this.getAudioContext();
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    this.scene.sound.mute = this.muted;
    if (!this.bgm && this.scene.cache.audio.exists('bgm_reef')) {
      this.bgm = this.scene.sound.add('bgm_reef', {
        loop: true,
        volume: 0.3,
      });
    }
    if (this.bgm && !this.bgm.isPlaying) {
      try {
        this.bgm.play();
      } catch {
        // Autoplay policy will retry on next gesture
      }
    }
    this.ensureUnderwaterAmbience();
  }

  private ensureUnderwaterAmbience(): void {
    const ctx = this.getAudioContext();
    if (!ctx || this.ambientSource) return;
    try {
      // Synthesize a seamless 2-second brown/pink-filtered underwater current loop
      const sampleRate = ctx.sampleRate;
      const len = sampleRate * 2;
      const buf = ctx.createBuffer(1, len, sampleRate);
      const data = buf.getChannelData(0);
      let lastOut = 0;
      for (let i = 0; i < len; i++) {
        const white = Math.random() * 2 - 1;
        lastOut = (lastOut + 0.02 * white) / 1.02;
        data[i] = lastOut * 2.4;
      }

      const src = ctx.createBufferSource();
      src.buffer = buf;
      src.loop = true;

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 210;
      filter.Q.value = 1.4;

      const gain = ctx.createGain();
      gain.gain.value = this.muted ? 0 : 0.055;

      src.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      src.start();

      this.ambientSource = src;
      this.ambientGain = gain;

      // Occasional soft ambient underwater bubble bloop
      this.ambientBubbleTimer = window.setInterval(() => {
        if (!this.muted && this.unlocked && Math.random() < 0.45) {
          this.playBubblePop(0.032);
        }
      }, 1700);
    } catch {
      // Ignore WebAudio fallback errors in headless environments
    }
  }

  public toggleMute(): boolean {
    this.muted = !this.muted;
    this.scene.sound.mute = this.muted;
    if (this.ambientGain) {
      this.ambientGain.gain.value = this.muted ? 0 : 0.055;
    }
    if (!this.muted && this.unlocked) {
      this.unlockAndStartMusic();
    }
    return this.muted;
  }

  public playChomp(comboCount: number): void {
    if (this.muted || !this.unlocked) return;
    if (this.scene.cache.audio.exists('sfx_chomp')) {
      this.scene.sound.play('sfx_chomp', {
        volume: 0.52,
        detune: Phaser.Math.Between(-90, 110),
      });
    }
    // Layered crisp procedural underwater crunch accent
    this.playCrunchLayer(comboCount);

    if (this.scene.cache.audio.exists('sfx_chime')) {
      const step = Math.min(Math.max(comboCount - 1, 0), 12);
      const detuneCents = step * 115;
      this.scene.sound.play('sfx_chime', {
        volume: 0.46,
        detune: detuneCents,
      });
    }
  }

  public playDash(): void {
    this.playOneShot('sfx_dash', 0.42, Phaser.Math.Between(-60, 90));
    this.playWaterWhoosh(0.11, 220, 640, 0.22);
  }

  public playSwimTurn(): void {
    if (this.muted || !this.unlocked) return;
    this.playWaterWhoosh(0.045, 160, 340, 0.12);
  }

  public playClamOpen(): void {
    if (this.muted || !this.unlocked) return;
    const ctx = this.getAudioContext();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      const notes = [523.25, 659.25, 783.99];
      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + idx * 0.055);
        gain.gain.setValueAtTime(0.001, now + idx * 0.055);
        gain.gain.exponentialRampToValueAtTime(0.055, now + idx * 0.055 + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0008, now + idx * 0.055 + 0.24);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + idx * 0.055);
        osc.stop(now + idx * 0.055 + 0.26);
      });
    } catch {
      // ignore
    }
  }

  public playPearlChime(isWhiteGrowthPearl = false): void {
    if (this.muted || !this.unlocked) return;
    const ctx = this.getAudioContext();
    if (!ctx) {
      this.playOneShot('sfx_chime', 0.5, isWhiteGrowthPearl ? 240 : 120);
      return;
    }
    try {
      const now = ctx.currentTime;
      const chord = isWhiteGrowthPearl ? [587.33, 880, 1174.66, 1567.98] : [659.25, 987.77, 1318.51];
      chord.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, now + idx * 0.045);
        gain.gain.setValueAtTime(0.001, now + idx * 0.045);
        gain.gain.exponentialRampToValueAtTime(0.075, now + idx * 0.045 + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0008, now + idx * 0.045 + 0.32);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + idx * 0.045);
        osc.stop(now + idx * 0.045 + 0.34);
      });
    } catch {
      // ignore
    }
  }

  public playChestBonus(): void {
    if (this.muted || !this.unlocked) return;
    this.playOneShot('sfx_chime', 0.52, 220);
    const ctx = this.getAudioContext();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      // Retro-cartoon sparkling treasure arpeggio!
      const notes = [523.25, 659.25, 783.99, 1046.5, 1318.51, 1567.98];
      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = idx % 2 === 0 ? 'triangle' : 'sine';
        const t0 = now + idx * 0.042;
        osc.frequency.setValueAtTime(freq, t0);
        osc.frequency.exponentialRampToValueAtTime(freq * 1.03, t0 + 0.14);
        gain.gain.setValueAtTime(0.001, t0);
        gain.gain.exponentialRampToValueAtTime(0.085, t0 + 0.018);
        gain.gain.exponentialRampToValueAtTime(0.0008, t0 + 0.3);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(t0);
        osc.stop(t0 + 0.32);
      });
    } catch {
      // ignore
    }
  }

  public playChestSnap(): void {
    if (this.muted || !this.unlocked) return;
    const ctx = this.getAudioContext();
    if (!ctx) {
      this.playOneShot('sfx_chomp', 0.55, -180);
      return;
    }
    try {
      const now = ctx.currentTime;
      // 1. Heavy cartoon wood-lid slam thump
      const thump = ctx.createOscillator();
      const thumpGain = ctx.createGain();
      thump.type = 'triangle';
      thump.frequency.setValueAtTime(240, now);
      thump.frequency.exponentialRampToValueAtTime(62, now + 0.11);
      thumpGain.gain.setValueAtTime(0.14, now);
      thumpGain.gain.exponentialRampToValueAtTime(0.001, now + 0.13);
      thump.connect(thumpGain);
      thumpGain.connect(ctx.destination);
      thump.start(now);
      thump.stop(now + 0.14);

      // 2. Crisp metallic clasp CLACK-SNAP burst
      const len = Math.floor(ctx.sampleRate * 0.07);
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (len * 0.25));
      }
      const noise = ctx.createBufferSource();
      noise.buffer = buf;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(1450, now);
      bp.Q.value = 2.4;
      const nGain = ctx.createGain();
      nGain.gain.setValueAtTime(0.24, now);
      nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
      noise.connect(bp);
      bp.connect(nGain);
      nGain.connect(ctx.destination);
      noise.start(now);
      noise.stop(now + 0.075);

      // 3. Cartoon bite twang
      const bite = ctx.createOscillator();
      const biteGain = ctx.createGain();
      bite.type = 'square';
      bite.frequency.setValueAtTime(520, now);
      bite.frequency.exponentialRampToValueAtTime(150, now + 0.085);
      biteGain.gain.setValueAtTime(0.045, now);
      biteGain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
      bite.connect(biteGain);
      biteGain.connect(ctx.destination);
      bite.start(now);
      bite.stop(now + 0.095);
    } catch {
      // ignore
    }
  }

  public playChestRattle(): void {
    if (this.muted || !this.unlocked) return;
    const ctx = this.getAudioContext();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(340 + Math.random() * 70, now);
      osc.frequency.exponentialRampToValueAtTime(190, now + 0.035);
      gain.gain.setValueAtTime(0.032, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.04);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.045);
    } catch {
      // ignore
    }
  }

  public playStatusEffect(effect: 'shock' | 'poison' | 'ink'): void {
    if (this.muted || !this.unlocked) return;
    const ctx = this.getAudioContext();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      if (effect === 'shock') {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(620, now);
        osc.frequency.linearRampToValueAtTime(140, now + 0.09);
        osc.frequency.linearRampToValueAtTime(520, now + 0.16);
        osc.frequency.linearRampToValueAtTime(110, now + 0.25);
        gain.gain.setValueAtTime(0.07, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.26);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.27);
      } else if (effect === 'poison') {
        for (let i = 0; i < 3; i++) {
          this.playBubblePop(0.06, 240 + i * 75, now + i * 0.065);
        }
      } else {
        // Ink squirt: low filtered noise splat
        this.playWaterWhoosh(0.11, 480, 95, 0.26);
      }
    } catch {
      // ignore
    }
  }

  public playPowerup(): void {
    this.playOneShot('sfx_powerup', 0.58, 0);
  }

  public playGrow(): void {
    this.playOneShot('sfx_grow', 0.65, 0);
  }

  public playHurt(): void {
    this.playOneShot('sfx_hurt', 0.62, 0);
  }

  public playBoom(): void {
    this.playOneShot('sfx_boom', 0.65, Phaser.Math.Between(-80, 40));
  }

  public playClick(): void {
    this.playOneShot('sfx_click', 0.5, 0);
  }

  private playCrunchLayer(comboCount: number): void {
    const ctx = this.getAudioContext();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      const startFreq = 260 + Math.min(comboCount, 10) * 28;
      osc.frequency.setValueAtTime(startFreq, now);
      osc.frequency.exponentialRampToValueAtTime(88, now + 0.075);
      gain.gain.setValueAtTime(0.06, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.085);
    } catch {
      // ignore
    }
  }

  private playWaterWhoosh(volume: number, startFreq: number, endFreq: number, dur: number): void {
    if (this.muted || !this.unlocked) return;
    const ctx = this.getAudioContext();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      const len = Math.floor(ctx.sampleRate * dur);
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      const src = ctx.createBufferSource();
      src.buffer = buf;

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(startFreq, now);
      filter.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + dur);
      filter.Q.value = 1.8;

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.exponentialRampToValueAtTime(volume, now + dur * 0.25);
      gain.gain.exponentialRampToValueAtTime(0.001, now + dur);

      src.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      src.start(now);
      src.stop(now + dur + 0.02);
    } catch {
      // ignore
    }
  }

  private playBubblePop(volume = 0.04, baseFreq = 320, startTime?: number): void {
    const ctx = this.getAudioContext();
    if (!ctx) return;
    try {
      const now = startTime ?? ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      const f = baseFreq + Math.random() * 140;
      osc.frequency.setValueAtTime(f, now);
      osc.frequency.exponentialRampToValueAtTime(f * 2.1, now + 0.085);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.exponentialRampToValueAtTime(volume, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.09);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.095);
    } catch {
      // ignore
    }
  }

  private playOneShot(key: string, volume: number, detune: number): void {
    if (this.muted || !this.unlocked) return;
    if (this.scene.cache.audio.exists(key)) {
      this.scene.sound.play(key, { volume, detune });
    }
  }

  public destroy(): void {
    if (this.ambientBubbleTimer !== null) {
      window.clearInterval(this.ambientBubbleTimer);
      this.ambientBubbleTimer = null;
    }
    if (this.ambientSource) {
      try {
        this.ambientSource.stop();
      } catch {
        // ignore
      }
      this.ambientSource.disconnect();
      this.ambientSource = null;
    }
    if (this.ambientGain) {
      this.ambientGain.disconnect();
      this.ambientGain = null;
    }
    if (this.bgm) {
      this.bgm.stop();
      this.bgm.destroy();
      this.bgm = null;
    }
  }
}
