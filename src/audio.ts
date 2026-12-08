import Phaser from 'phaser';
import { GameMode } from './types';

interface BiomeAudioProfile {
  filterType: BiquadFilterType;
  filterFreq: number;
  filterQ: number;
  ambientGain: number;
  bgmRate: number;
  bgmDetune: number;
  chimeScaleCents: number[];
  cueKind: 'marimba' | 'kelp' | 'sonar' | 'whale' | 'crystal' | 'toxic' | 'abyss' | 'citadel';
  cueIntervalMs: number;
  cueNotes: number[];
}

const BIOME_AUDIO_PROFILES: Record<number, BiomeAudioProfile> = {
  // 0: Bonus Atoll (bright festive)
  0: {
    filterType: 'lowpass',
    filterFreq: 300,
    filterQ: 1.2,
    ambientGain: 0.048,
    bgmRate: 1.06,
    bgmDetune: 80,
    chimeScaleCents: [0, 200, 400, 700, 900, 1200, 1400],
    cueKind: 'marimba',
    cueIntervalMs: 1450,
    cueNotes: [523.25, 659.25, 783.99, 1046.5],
  },
  // 1: Sunlit Lagoon (warm cheerful reef)
  1: {
    filterType: 'lowpass',
    filterFreq: 240,
    filterQ: 1.3,
    ambientGain: 0.052,
    bgmRate: 1.0,
    bgmDetune: 0,
    chimeScaleCents: [0, 200, 400, 700, 900, 1200],
    cueKind: 'marimba',
    cueIntervalMs: 1750,
    cueNotes: [392.0, 440.0, 523.25, 587.33, 659.25],
  },
  // 2: Seagrass Meadows (breezy pastoral)
  2: {
    filterType: 'bandpass',
    filterFreq: 280,
    filterQ: 1.8,
    ambientGain: 0.056,
    bgmRate: 0.98,
    bgmDetune: -40,
    chimeScaleCents: [0, 200, 500, 700, 900, 1200],
    cueKind: 'kelp',
    cueIntervalMs: 1900,
    cueNotes: [329.63, 392.0, 440.0, 523.25],
  },
  // 3: Coral Reef (vibrant Lydian tropical)
  3: {
    filterType: 'lowpass',
    filterFreq: 265,
    filterQ: 1.5,
    ambientGain: 0.054,
    bgmRate: 1.03,
    bgmDetune: 50,
    chimeScaleCents: [0, 200, 400, 600, 700, 900, 1100, 1200],
    cueKind: 'marimba',
    cueIntervalMs: 1650,
    cueNotes: [440.0, 493.88, 554.37, 659.25, 739.99],
  },
  // 4: Kelp Forest (swaying Dorian mystery)
  4: {
    filterType: 'bandpass',
    filterFreq: 220,
    filterQ: 2.2,
    ambientGain: 0.06,
    bgmRate: 0.95,
    bgmDetune: -90,
    chimeScaleCents: [0, 200, 300, 500, 700, 900, 1000, 1200],
    cueKind: 'kelp',
    cueIntervalMs: 1850,
    cueNotes: [293.66, 349.23, 392.0, 440.0, 523.25],
  },
  // 5: Sunken Shipwreck (hollow wooden/metallic sonar)
  5: {
    filterType: 'bandpass',
    filterFreq: 190,
    filterQ: 2.8,
    ambientGain: 0.064,
    bgmRate: 0.93,
    bgmDetune: -130,
    chimeScaleCents: [0, 100, 300, 500, 700, 800, 1000, 1200],
    cueKind: 'sonar',
    cueIntervalMs: 2100,
    cueNotes: [311.13, 392.0, 466.16, 622.25],
  },
  // 6: Open Ocean (deep blue whale swells)
  6: {
    filterType: 'lowpass',
    filterFreq: 175,
    filterQ: 1.6,
    ambientGain: 0.068,
    bgmRate: 1.02,
    bgmDetune: -30,
    chimeScaleCents: [0, 200, 400, 700, 900, 1100, 1200],
    cueKind: 'whale',
    cueIntervalMs: 2400,
    cueNotes: [196.0, 246.94, 293.66, 329.63],
  },
  // 7: Frozen Waters (icy high crystalline sparkle)
  7: {
    filterType: 'bandpass',
    filterFreq: 420,
    filterQ: 2.4,
    ambientGain: 0.048,
    bgmRate: 0.97,
    bgmDetune: 110,
    chimeScaleCents: [0, 200, 400, 600, 900, 1100, 1200],
    cueKind: 'crystal',
    cueIntervalMs: 1600,
    cueNotes: [880.0, 1046.5, 1174.66, 1318.51, 1567.98],
  },
  // 8: Toxic Dumping Grounds (murky bubbling hazard)
  8: {
    filterType: 'bandpass',
    filterFreq: 160,
    filterQ: 3.2,
    ambientGain: 0.066,
    bgmRate: 0.94,
    bgmDetune: -180,
    chimeScaleCents: [0, 100, 400, 600, 700, 1000, 1200],
    cueKind: 'toxic',
    cueIntervalMs: 1650,
    cueNotes: [185.0, 220.0, 261.63, 277.18],
  },
  // 9: The Abyss (deep sub-bass sonar & pressure)
  9: {
    filterType: 'lowpass',
    filterFreq: 120,
    filterQ: 2.4,
    ambientGain: 0.075,
    bgmRate: 0.89,
    bgmDetune: -240,
    chimeScaleCents: [0, 100, 300, 600, 700, 800, 1200],
    cueKind: 'abyss',
    cueIntervalMs: 2300,
    cueNotes: [130.81, 164.81, 196.0, 246.94],
  },
  // 10: Lord Razorfin's Lair (volcanic intense minor)
  10: {
    filterType: 'lowpass',
    filterFreq: 145,
    filterQ: 2.6,
    ambientGain: 0.072,
    bgmRate: 1.07,
    bgmDetune: -150,
    chimeScaleCents: [0, 100, 400, 500, 700, 800, 1100, 1200],
    cueKind: 'abyss',
    cueIntervalMs: 1700,
    cueNotes: [146.83, 174.61, 220.0, 261.63],
  },
  // 11: Crystal Caverns (luminous prism chime echo)
  11: {
    filterType: 'bandpass',
    filterFreq: 520,
    filterQ: 2.6,
    ambientGain: 0.05,
    bgmRate: 1.01,
    bgmDetune: 140,
    chimeScaleCents: [0, 200, 400, 700, 900, 1200, 1400],
    cueKind: 'crystal',
    cueIntervalMs: 1500,
    cueNotes: [783.99, 987.77, 1174.66, 1479.98],
  },
  // 12: Sunken Citadel (majestic ancient bells)
  12: {
    filterType: 'lowpass',
    filterFreq: 210,
    filterQ: 1.9,
    ambientGain: 0.06,
    bgmRate: 1.04,
    bgmDetune: 60,
    chimeScaleCents: [0, 200, 400, 700, 900, 1100, 1200],
    cueKind: 'citadel',
    cueIntervalMs: 1950,
    cueNotes: [523.25, 659.25, 783.99, 987.77, 1046.5],
  },
};

export class AudioManager {
  private scene: Phaser.Scene;
  private bgm: Phaser.Sound.BaseSound | null = null;
  private muted = false;
  private unlocked = false;

  // Procedural WebAudio underwater ambience (biome-reactive filter + ambient cues)
  private ambientGain: GainNode | null = null;
  private ambientFilter: BiquadFilterNode | null = null;
  private ambientSource: AudioBufferSourceNode | null = null;
  private ambientBubbleTimer: number | null = null;
  private activeProfile: BiomeAudioProfile = BIOME_AUDIO_PROFILES[1];
  private activeMode: GameMode = 'campaign';
  private activeWave = 1;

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

  public setBiomeSoundscape(mapId: number, mode: GameMode = 'campaign', endlessWave = 1): void {
    this.activeProfile = BIOME_AUDIO_PROFILES[mapId] ?? BIOME_AUDIO_PROFILES[1];
    this.activeMode = mode;
    this.activeWave = endlessWave;

    const ctx = this.getAudioContext();
    if (ctx && this.ambientFilter && this.ambientGain) {
      try {
        const now = ctx.currentTime;
        this.ambientFilter.type = this.activeProfile.filterType;
        this.ambientFilter.frequency.setTargetAtTime(this.activeProfile.filterFreq, now, 0.35);
        this.ambientFilter.Q.setTargetAtTime(this.activeProfile.filterQ, now, 0.35);
        this.ambientGain.gain.setTargetAtTime(
          this.muted ? 0 : this.activeProfile.ambientGain,
          now,
          0.35
        );
      } catch {
        // ignore WebAudio ramp errors
      }
    }

    if (this.bgm) {
      const rateBoost =
        mode === 'endless'
          ? Math.min(0.14, (endlessWave - 1) * 0.014)
          : mode === 'daily'
            ? 0.04
            : 0;
      const webSound = this.bgm as Phaser.Sound.WebAudioSound;
      if (typeof webSound.setRate === 'function') {
        webSound.setRate(Phaser.Math.Clamp(this.activeProfile.bgmRate + rateBoost, 0.85, 1.22));
      }
      if (typeof webSound.setDetune === 'function') {
        webSound.setDetune(this.activeProfile.bgmDetune);
      }
    }

    this.restartAmbientCueTimer();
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
    this.setBiomeSoundscape(1, this.activeMode, this.activeWave);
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
      filter.type = this.activeProfile.filterType;
      filter.frequency.value = this.activeProfile.filterFreq;
      filter.Q.value = this.activeProfile.filterQ;

      const gain = ctx.createGain();
      gain.gain.value = this.muted ? 0 : this.activeProfile.ambientGain;

      src.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      src.start();

      this.ambientSource = src;
      this.ambientFilter = filter;
      this.ambientGain = gain;

      this.restartAmbientCueTimer();
    } catch {
      // Ignore WebAudio fallback errors in headless environments
    }
  }

  private restartAmbientCueTimer(): void {
    if (this.ambientBubbleTimer !== null) {
      window.clearInterval(this.ambientBubbleTimer);
      this.ambientBubbleTimer = null;
    }
    if (!this.ambientSource) return;

    const intervalMs =
      this.activeMode === 'endless'
        ? Math.max(1150, this.activeProfile.cueIntervalMs - (this.activeWave - 1) * 55)
        : this.activeProfile.cueIntervalMs;

    this.ambientBubbleTimer = window.setInterval(() => {
      if (this.muted || !this.unlocked) return;
      const roll = Math.random();
      if (roll < 0.36) {
        this.playBubblePop(0.028);
      } else if (roll < 0.78) {
        this.playBiomeAmbientCue();
      }
    }, intervalMs);
  }

  private playBiomeAmbientCue(): void {
    const ctx = this.getAudioContext();
    if (!ctx) return;
    const p = this.activeProfile;
    const note = p.cueNotes[Math.floor(Math.random() * p.cueNotes.length)] ?? 440;
    try {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      if (p.cueKind === 'marimba') {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(note, now);
        gain.gain.setValueAtTime(0.001, now);
        gain.gain.exponentialRampToValueAtTime(0.03, now + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.28);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.3);
      } else if (p.cueKind === 'kelp') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(note, now);
        osc.frequency.linearRampToValueAtTime(note * 1.04, now + 0.45);
        gain.gain.setValueAtTime(0.001, now);
        gain.gain.exponentialRampToValueAtTime(0.024, now + 0.14);
        gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.55);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.58);
      } else if (p.cueKind === 'sonar') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(note * 1.5, now);
        gain.gain.setValueAtTime(0.001, now);
        gain.gain.exponentialRampToValueAtTime(0.028, now + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0006, now + 0.72);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.75);
      } else if (p.cueKind === 'whale') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(note, now);
        osc.frequency.exponentialRampToValueAtTime(note * 1.32, now + 0.42);
        osc.frequency.exponentialRampToValueAtTime(note * 0.88, now + 0.95);
        gain.gain.setValueAtTime(0.001, now);
        gain.gain.exponentialRampToValueAtTime(0.026, now + 0.25);
        gain.gain.exponentialRampToValueAtTime(0.0006, now + 0.98);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 1.0);
      } else if (p.cueKind === 'crystal') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(note, now);
        gain.gain.setValueAtTime(0.001, now);
        gain.gain.exponentialRampToValueAtTime(0.022, now + 0.012);
        gain.gain.exponentialRampToValueAtTime(0.0006, now + 0.52);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.54);
      } else if (p.cueKind === 'toxic') {
        osc.type = 'sawtooth';
        const lp = ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.setValueAtTime(420, now);
        osc.frequency.setValueAtTime(note, now);
        osc.frequency.exponentialRampToValueAtTime(note * 1.65, now + 0.14);
        gain.gain.setValueAtTime(0.001, now);
        gain.gain.exponentialRampToValueAtTime(0.022, now + 0.03);
        gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.2);
        osc.connect(lp);
        lp.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.22);
      } else if (p.cueKind === 'abyss') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(note, now);
        osc.frequency.exponentialRampToValueAtTime(note * 0.78, now + 0.85);
        gain.gain.setValueAtTime(0.001, now);
        gain.gain.exponentialRampToValueAtTime(0.036, now + 0.18);
        gain.gain.exponentialRampToValueAtTime(0.0006, now + 0.92);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.95);
      } else {
        // Citadel majestic bell
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(note, now);
        gain.gain.setValueAtTime(0.001, now);
        gain.gain.exponentialRampToValueAtTime(0.028, now + 0.025);
        gain.gain.exponentialRampToValueAtTime(0.0006, now + 0.68);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.7);
      }
    } catch {
      // ignore
    }
  }

  public playWaveStart(wave: number): void {
    if (this.muted || !this.unlocked) return;
    const ctx = this.getAudioContext();
    if (!ctx) {
      this.playGrow();
      return;
    }
    try {
      const now = ctx.currentTime;
      const base = 392 + Math.min(wave, 12) * 18;
      const freqs = [base, base * 1.25, base * 1.5, base * 2];
      freqs.forEach((f, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = idx === freqs.length - 1 ? 'triangle' : 'sine';
        const t0 = now + idx * 0.065;
        osc.frequency.setValueAtTime(f, t0);
        gain.gain.setValueAtTime(0.001, t0);
        gain.gain.exponentialRampToValueAtTime(0.085, t0 + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0008, t0 + 0.34);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(t0);
        osc.stop(t0 + 0.36);
      });
    } catch {
      // ignore
    }
  }

  public playDailyStart(): void {
    if (this.muted || !this.unlocked) return;
    const ctx = this.getAudioContext();
    if (!ctx) {
      this.playPowerup();
      return;
    }
    try {
      const now = ctx.currentTime;
      const freqs = [523.25, 659.25, 783.99, 1046.5, 1318.51];
      freqs.forEach((f, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        const t0 = now + idx * 0.05;
        osc.frequency.setValueAtTime(f, t0);
        gain.gain.setValueAtTime(0.001, t0);
        gain.gain.exponentialRampToValueAtTime(0.08, t0 + 0.018);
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

  public toggleMute(): boolean {
    this.muted = !this.muted;
    this.scene.sound.mute = this.muted;
    if (this.ambientGain) {
      this.ambientGain.gain.value = this.muted ? 0 : this.activeProfile.ambientGain;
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
        detune: Phaser.Math.Between(-90, 110) + Math.round(this.activeProfile.bgmDetune * 0.35),
      });
    }
    // Layered crisp procedural underwater crunch accent
    this.playCrunchLayer(comboCount);

    if (this.scene.cache.audio.exists('sfx_chime')) {
      const scale = this.activeProfile.chimeScaleCents;
      const idx = Math.max(0, comboCount - 1);
      const octave = Math.floor(idx / scale.length);
      const degree = scale[idx % scale.length] ?? 0;
      const detuneCents = Math.min(1600, octave * 1200 + degree + Math.round(this.activeProfile.bgmDetune * 0.4));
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
    if (this.ambientFilter) {
      this.ambientFilter.disconnect();
      this.ambientFilter = null;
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
