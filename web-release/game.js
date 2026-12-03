/**
 * Reef Rampage - High-Fidelity Maldivian Marine Game Engine
 * Inspired by Maldivian coral reef biodiversity (iNaturalist place_id=8425)
 */
(function () {
  "use strict";

  // --- AUDIO SYNTHESIS ENGINE (Web Audio API) ---
  class SoundSystem {
    constructor() {
      this.ctx = null;
      this.soundEnabled = true;
      this.musicEnabled = true;
      this.volume = 0.8;
      this.ambientGain = null;
    }

    init() {
      if (this.ctx) return;
      try {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) {
          this.ctx = new AudioCtx();
          this.setupAmbient();
        }
      } catch (e) {
        console.warn("AudioContext not supported", e);
      }
    }

    resume() {
      if (this.ctx && this.ctx.state === "suspended") {
        this.ctx.resume().catch(() => {});
      }
    }

    setupAmbient() {
      if (!this.ctx) return;
      try {
        const osc1 = this.ctx.createOscillator();
        const osc2 = this.ctx.createOscillator();
        const filter = this.ctx.createBiquadFilter();
        this.ambientGain = this.ctx.createGain();

        osc1.type = "sine";
        osc1.frequency.value = 55;
        osc2.type = "triangle";
        osc2.frequency.value = 110;

        filter.type = "lowpass";
        filter.frequency.value = 240;

        this.ambientGain.gain.value = this.musicEnabled ? 0.08 * this.volume : 0;

        osc1.connect(filter);
        osc2.connect(filter);
        filter.connect(this.ambientGain);
        this.ambientGain.connect(this.ctx.destination);

        osc1.start();
        osc2.start();
      } catch (_) {}
    }

    updateSettings(sound, music, vol) {
      this.soundEnabled = sound;
      this.musicEnabled = music;
      this.volume = vol / 100;
      if (this.ambientGain && this.ctx) {
        this.ambientGain.gain.setTargetAtTime(
          this.musicEnabled ? 0.08 * this.volume : 0,
          this.ctx.currentTime,
          0.1
        );
      }
    }

    play(name) {
      if (!this.soundEnabled || !this.ctx) return;
      this.resume();
      const t = this.ctx.currentTime;
      const vol = this.volume;

      try {
        switch (name) {
          case "eat": {
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = "sine";
            osc.frequency.setValueAtTime(320, t);
            osc.frequency.exponentialRampToValueAtTime(780, t + 0.07);
            gain.gain.setValueAtTime(0.35 * vol, t);
            gain.gain.exponentialRampToValueAtTime(0.001, t + 0.09);
            osc.connect(gain);
            gain.connect(this.ctx.destination);
            osc.start(t);
            osc.stop(t + 0.09);
            break;
          }
          case "big_eat": {
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = "triangle";
            osc.frequency.setValueAtTime(180, t);
            osc.frequency.exponentialRampToValueAtTime(480, t + 0.12);
            gain.gain.setValueAtTime(0.45 * vol, t);
            gain.gain.exponentialRampToValueAtTime(0.001, t + 0.15);
            osc.connect(gain);
            gain.connect(this.ctx.destination);
            osc.start(t);
            osc.stop(t + 0.15);
            break;
          }
          case "chomp_combo": {
            [523.25, 659.25, 783.99, 1046.5].forEach((freq, idx) => {
              const osc = this.ctx.createOscillator();
              const gain = this.ctx.createGain();
              osc.type = "sine";
              osc.frequency.setValueAtTime(freq, t + idx * 0.05);
              gain.gain.setValueAtTime(0.3 * vol, t + idx * 0.05);
              gain.gain.exponentialRampToValueAtTime(0.001, t + idx * 0.05 + 0.25);
              osc.connect(gain);
              gain.connect(this.ctx.destination);
              osc.start(t + idx * 0.05);
              osc.stop(t + idx * 0.05 + 0.25);
            });
            break;
          }
          case "grow": {
            [392, 493.88, 587.33, 783.99, 987.77].forEach((f, i) => {
              const osc = this.ctx.createOscillator();
              const gain = this.ctx.createGain();
              osc.type = "sine";
              osc.frequency.setValueAtTime(f, t + i * 0.06);
              gain.gain.setValueAtTime(0.28 * vol, t + i * 0.06);
              gain.gain.exponentialRampToValueAtTime(0.001, t + i * 0.06 + 0.3);
              osc.connect(gain);
              gain.connect(this.ctx.destination);
              osc.start(t + i * 0.06);
              osc.stop(t + i * 0.06 + 0.3);
            });
            break;
          }
          case "die": {
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = "sawtooth";
            osc.frequency.setValueAtTime(450, t);
            osc.frequency.exponentialRampToValueAtTime(70, t + 0.45);
            gain.gain.setValueAtTime(0.4 * vol, t);
            gain.gain.exponentialRampToValueAtTime(0.001, t + 0.48);
            osc.connect(gain);
            gain.connect(this.ctx.destination);
            osc.start(t);
            osc.stop(t + 0.48);
            break;
          }
          case "boom": {
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = "triangle";
            osc.frequency.setValueAtTime(140, t);
            osc.frequency.exponentialRampToValueAtTime(30, t + 0.55);
            gain.gain.setValueAtTime(0.6 * vol, t);
            gain.gain.exponentialRampToValueAtTime(0.001, t + 0.6);
            osc.connect(gain);
            gain.connect(this.ctx.destination);
            osc.start(t);
            osc.stop(t + 0.6);
            break;
          }
          case "click": {
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = "sine";
            osc.frequency.setValueAtTime(900, t);
            gain.gain.setValueAtTime(0.2 * vol, t);
            gain.gain.exponentialRampToValueAtTime(0.001, t + 0.04);
            osc.connect(gain);
            gain.connect(this.ctx.destination);
            osc.start(t);
            osc.stop(t + 0.04);
            break;
          }
          case "hit": {
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = "square";
            osc.frequency.setValueAtTime(220, t);
            osc.frequency.exponentialRampToValueAtTime(60, t + 0.18);
            gain.gain.setValueAtTime(0.35 * vol, t);
            gain.gain.exponentialRampToValueAtTime(0.001, t + 0.2);
            osc.connect(gain);
            gain.connect(this.ctx.destination);
            osc.start(t);
            osc.stop(t + 0.2);
            break;
          }
          case "zap": {
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = "sawtooth";
            osc.frequency.setValueAtTime(1400, t);
            osc.frequency.linearRampToValueAtTime(300, t + 0.25);
            gain.gain.setValueAtTime(0.35 * vol, t);
            gain.gain.exponentialRampToValueAtTime(0.001, t + 0.28);
            osc.connect(gain);
            gain.connect(this.ctx.destination);
            osc.start(t);
            osc.stop(t + 0.28);
            break;
          }
        }
      } catch (_) {}
    }
  }

  // --- SAVE SYSTEM (Compatible with reef_rampage_save_v1) ---
  const SAVE_KEY = "reef_rampage_save_v1";
  const N_LEVELS = 11;
  const N_BOARD = 5;
  const SPECIES_COUNT = 33;

  function defaultSave() {
    return {
      version: 1,
      storyFurthest: 0,
      storyCleared: 0,
      levelBest: new Array(N_LEVELS).fill(0),
      levelStars: new Array(N_LEVELS).fill(0),
      heroes: 1, // Bit 0 (Luyu) always unlocked
      taBoard: [],
      endlessBoard: [],
      speciesEaten: new Array(SPECIES_COUNT).fill(0),
      discovered: 0n,
      fishEaten: 0,
      playTime: 0,
      bossesBeaten: 0,
      sound: true,
      music: true,
      volume: 80,
      vibrate: true,
      taHero: 0,
    };
  }

  function loadSave() {
    const d = defaultSave();
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return d;
      for (const line of raw.split("\n")) {
        const trimmed = line.trim();
        if (!trimmed) continue;
        const eq = trimmed.indexOf("=");
        if (eq === -1) continue;
        const k = trimmed.slice(0, eq);
        const v = trimmed.slice(eq + 1);
        switch (k) {
          case "v":
            d.version = parseInt(v, 10) || 1;
            break;
          case "sf":
            d.storyFurthest = Math.min(N_LEVELS - 1, parseInt(v, 10) || 0);
            break;
          case "sc":
            d.storyCleared = parseInt(v, 10) || 0;
            break;
          case "lb":
            v.split(",").forEach((val, i) => {
              if (i < N_LEVELS) d.levelBest[i] = parseInt(val, 10) || 0;
            });
            break;
          case "ls":
            v.split(",").forEach((val, i) => {
              if (i < N_LEVELS) d.levelStars[i] = parseInt(val, 10) || 0;
            });
            break;
          case "h":
            d.heroes = (parseInt(v, 10) || 1) | 1;
            break;
          case "ta":
            d.taBoard = parseBoard(v);
            break;
          case "en":
            d.endlessBoard = parseBoard(v);
            break;
          case "se":
            v.split(",").forEach((val, i) => {
              if (i < SPECIES_COUNT) d.speciesEaten[i] = parseInt(val, 10) || 0;
            });
            break;
          case "di":
            try {
              d.discovered = BigInt("0x" + (v || "0"));
            } catch (_) {
              d.discovered = 0n;
            }
            break;
          case "fe":
            d.fishEaten = parseInt(v, 10) || 0;
            break;
          case "pt":
            d.playTime = parseFloat(v) || 0;
            break;
          case "bb":
            d.bossesBeaten = parseInt(v, 10) || 0;
            break;
          case "snd":
            d.sound = v !== "0";
            break;
          case "mus":
            d.music = v !== "0";
            break;
          case "vol":
            d.volume = Math.min(100, parseInt(v, 10) || 80);
            break;
          case "vib":
            d.vibrate = v !== "0";
            break;
          case "th":
            d.taHero = Math.min(2, parseInt(v, 10) || 0);
            break;
        }
      }
      unlockHeroes(d);
    } catch (e) {
      console.warn("Save load error", e);
    }
    return d;
  }

  function parseBoard(str) {
    if (!str) return [];
    const entries = [];
    for (const part of str.split(";")) {
      const at = part.indexOf("@");
      if (at !== -1) {
        const score = parseInt(part.slice(0, at), 10) || 0;
        const time = parseInt(part.slice(at + 1), 10) || 0;
        if (score > 0) entries.push({ score, at: time });
      }
    }
    return entries.slice(0, N_BOARD);
  }

  function encodeBoard(board) {
    return board.map((e) => `${e.score}@${e.at}`).join(";");
  }

  function unlockHeroes(d) {
    d.heroes |= 1; // Luyu
    if (d.storyFurthest >= 5 || (d.storyCleared & (1 << 5)) !== 0) d.heroes |= 2; // Rhea
    if (d.storyFurthest >= 8 || (d.storyCleared & (1 << 8)) !== 0) d.heroes |= 4; // Bramble
  }

  function saveGame(d) {
    try {
      unlockHeroes(d);
      let s = "";
      s += `v=${d.version}\n`;
      s += `sf=${d.storyFurthest}\n`;
      s += `sc=${d.storyCleared}\n`;
      s += `lb=${d.levelBest.join(",")}\n`;
      s += `ls=${d.levelStars.join(",")}\n`;
      s += `h=${d.heroes}\n`;
      s += `ta=${encodeBoard(d.taBoard)}\n`;
      s += `en=${encodeBoard(d.endlessBoard)}\n`;
      s += `se=${d.speciesEaten.join(",")}\n`;
      s += `di=${d.discovered.toString(16)}\n`;
      s += `fe=${d.fishEaten}\n`;
      s += `pt=${d.playTime.toFixed(3)}\n`;
      s += `bb=${d.bossesBeaten}\n`;
      s += `snd=${d.sound ? 1 : 0}\n`;
      s += `mus=${d.music ? 1 : 0}\n`;
      s += `vol=${d.volume}\n`;
      s += `vib=${d.vibrate ? 1 : 0}\n`;
      s += `th=${d.taHero}\n`;
      localStorage.setItem(SAVE_KEY, s);
    } catch (e) {
      console.warn("Save write error", e);
    }
  }

  function pushScore(board, score) {
    if (score <= 0) return;
    const now = Math.floor(Date.now() / 1000);
    board.push({ score, at: now });
    board.sort((a, b) => b.score - a.score || b.at - a.at);
    if (board.length > N_BOARD) board.length = N_BOARD;
  }

  // --- HEROES DEFINITION ---
  const HEROES = [
    {
      name: "Luyu",
      title: "the Brave Fry",
      species: "Maldives Anemonefish",
      bodyColor: "#ea580c",
      bellyColor: "#fed7aa",
      finColor: "#18181b",
      stripeColor: "#ffffff",
      patternType: "anemonefish",
      hRatio: 0.56,
      ability: "DASH",
      desc: "Speed surge leaving a stream of propulsive bubbles. Immune to hits while dashing.",
    },
    {
      name: "Rhea",
      title: "the Cavern Scout",
      species: "Cavern Tang",
      bodyColor: "#0284c7",
      bellyColor: "#bae6fd",
      finColor: "#facc15",
      stripeColor: "#09090b",
      patternType: "powderblue",
      hRatio: 0.58,
      ability: "INK",
      desc: "Blasts a dark murky ink cloud that blinds and confuses predators for 5 seconds.",
    },
    {
      name: "Bramble",
      title: "the Deep Warden",
      species: "Deep Lionfish",
      bodyColor: "#991b1b",
      bellyColor: "#fecdd3",
      finColor: "#dc2626",
      stripeColor: "#fef08a",
      patternType: "lionfish",
      hRatio: 0.68,
      ability: "SHOCK",
      desc: "Releases an expanding bio-electric ring that completely stuns nearby fish.",
    },
  ];

  // --- 33 MALDIVIAN MARINE SPECIES (iNaturalist place_id=8425) ---
  const SPECIES = [
    // Tier 1 - Shallow reef grazers & small prey
    {
      name: "Maldives Anemonefish",
      scientific: "Amphiprion nigripes",
      dhivehi: "Kalhu Dhivehi Mas",
      tier: 1,
      len: 36,
      hRatio: 0.56,
      speed: 78,
      body: "#f97316",
      belly: "#ffedd5",
      fin: "#18181b",
      stripe: "#ffffff",
      patternType: "anemonefish",
      poison: false,
      ambient: false,
      desc: "Endemic to the Maldives. Rich rust-orange with a prominent single white neck band and dark velvety pelvic fins.",
    },
    {
      name: "Threadfin Butterflyfish",
      scientific: "Chaetodon auriga",
      dhivehi: "Kandu Kukulhu",
      tier: 1,
      len: 35,
      hRatio: 0.68,
      speed: 72,
      body: "#f8fafc",
      belly: "#fef08a",
      fin: "#eab308",
      stripe: "#1e293b",
      patternType: "butterflyfish",
      poison: false,
      ambient: false,
      desc: "Graceful pearly white disc with crisscross chevron bands, yellow posterior, and a trailing dorsal thread.",
    },
    {
      name: "Bluestreak Cleaner Wrasse",
      scientific: "Labroides dimidiatus",
      dhivehi: "Noolhi Mas",
      tier: 1,
      len: 32,
      hRatio: 0.36,
      speed: 92,
      body: "#38bdf8",
      belly: "#f8fafc",
      fin: "#0284c7",
      stripe: "#09090b",
      patternType: "cleaner_wrasse",
      poison: false,
      ambient: false,
      desc: "The reef's dedicated doctor. Electric blue with a bold black wedge stripe broadening to the tail.",
    },
    {
      name: "Convict Surgeonfish",
      scientific: "Acanthurus triostegus",
      dhivehi: "Kaalhu Mas",
      tier: 1,
      len: 37,
      hRatio: 0.54,
      speed: 84,
      body: "#f1f5f9",
      belly: "#ffffff",
      fin: "#cbd5e1",
      stripe: "#1e293b",
      patternType: "convict",
      poison: false,
      ambient: false,
      desc: "Pearly white grazers swimming in busy schools, adorned with 5-6 crisp vertical black prison-stripes.",
    },
    {
      name: "Blue-striped Snapper",
      scientific: "Lutjanus kasmira",
      dhivehi: "Reendhoo Rehi",
      tier: 1,
      len: 40,
      hRatio: 0.48,
      speed: 90,
      body: "#eab308",
      belly: "#fef9c3",
      fin: "#facc15",
      stripe: "#38bdf8",
      patternType: "bluestripe_snapper",
      poison: false,
      ambient: false,
      desc: "Brilliant sunny yellow schools with 4 vivid horizontal neon-cyan stripes bordered by deep sapphire lines.",
    },
    {
      name: "Yellow Boxfish",
      scientific: "Ostracion cubicus",
      dhivehi: "Gaimas",
      tier: 1,
      len: 34,
      hRatio: 0.72,
      speed: 56,
      body: "#facc15",
      belly: "#fef08a",
      fin: "#eab308",
      stripe: "#09090b",
      patternType: "boxfish",
      poison: true,
      ambient: false,
      desc: "Delightful cuboid juvenile adorned with black-and-white centered polka dots. Bitter skin mucus stuns greedy eaters!",
    },
    {
      name: "Spotfin Puffer",
      scientific: "Arothron stellatus",
      dhivehi: "Bodu Koli",
      tier: 1,
      len: 38,
      hRatio: 0.74,
      speed: 60,
      body: "#cbd5e1",
      belly: "#f8fafc",
      fin: "#eab308",
      stripe: "#0f172a",
      patternType: "puffer",
      poison: true,
      ambient: false,
      desc: "Round, speckled spiny puffer with toxic tetrodotoxin defenses. Avoid biting unless you want indigestion!",
    },
    {
      name: "Regal Angelfish",
      scientific: "Pygoplites diacanthus",
      dhivehi: "Ran Farumaas",
      tier: 1,
      len: 38,
      hRatio: 0.62,
      speed: 74,
      body: "#ea580c",
      belly: "#ffedd5",
      fin: "#2563eb",
      stripe: "#ffffff",
      patternType: "regal_angelfish",
      poison: false,
      ambient: false,
      desc: "One of the most regal sights in the Maldives, boasting royal blue and orange vertical bars with white borders.",
    },

    // Tier 2 - Mid-sized reef foragers & hunters
    {
      name: "Moorish Idol",
      scientific: "Zanclus cornutus",
      dhivehi: "Dhandi Mas",
      tier: 2,
      len: 58,
      hRatio: 0.78,
      speed: 86,
      body: "#f8fafc",
      belly: "#fef08a",
      fin: "#0f172a",
      stripe: "#09090b",
      patternType: "moorish_idol",
      poison: false,
      ambient: false,
      desc: "Iconic high-disc silhouette with a spectacular trailing white dorsal pennant, yellow snout saddle, and bold black bars.",
    },
    {
      name: "Powderblue Surgeonfish",
      scientific: "Acanthurus leucosternon",
      dhivehi: "Noomas",
      tier: 2,
      len: 56,
      hRatio: 0.58,
      speed: 96,
      body: "#0ea5e9",
      belly: "#e0f2fe",
      fin: "#facc15",
      stripe: "#09090b",
      patternType: "powderblue",
      poison: false,
      ambient: false,
      desc: "The quintessential Maldivian reef fish: radiant sky-blue body, electric yellow dorsal fin, and jet-black mask.",
    },
    {
      name: "Bicolor Parrotfish",
      scientific: "Cetoscarus bicolor",
      dhivehi: "Lhiyanu Mas",
      tier: 2,
      len: 62,
      hRatio: 0.52,
      speed: 90,
      body: "#10b981",
      belly: "#a7f3d0",
      fin: "#059669",
      stripe: "#ec4899",
      patternType: "parrotfish",
      poison: false,
      ambient: false,
      desc: "Vibrant emerald and turquoise flanks with pink-edged fins and beak-like teeth that grind coral into soft white sand.",
    },
    {
      name: "Picasso Triggerfish",
      scientific: "Rhinecanthus aculeatus",
      dhivehi: "Raiy Vaalhu",
      tier: 2,
      len: 56,
      hRatio: 0.62,
      speed: 92,
      body: "#d97706",
      belly: "#ffffff",
      fin: "#38bdf8",
      stripe: "#09090b",
      patternType: "triggerfish",
      poison: false,
      ambient: false,
      desc: "Living abstract art. Geometric black, turquoise, and golden diagonal slash markings with a lockable trigger spine.",
    },
    {
      name: "Sailfin Tang",
      scientific: "Zebrasoma desjardinii",
      dhivehi: "Vaali",
      tier: 2,
      len: 56,
      hRatio: 0.7,
      speed: 95,
      body: "#475569",
      belly: "#f1f5f9",
      fin: "#0ea5e9",
      stripe: "#f59e0b",
      patternType: "sailfin_tang",
      poison: false,
      ambient: false,
      desc: "Spectacular sail-like dorsal and anal fins adorned with delicate orange dots and pale blue wavy lines.",
    },
    {
      name: "Lionfish",
      scientific: "Pterois volitans",
      dhivehi: "Bodu Fani Mas",
      tier: 2,
      len: 54,
      hRatio: 0.68,
      speed: 68,
      body: "#991b1b",
      belly: "#fee2e2",
      fin: "#dc2626",
      stripe: "#fef2f2",
      patternType: "lionfish",
      poison: true,
      ambient: false,
      desc: "Majestic yet dangerous predator sporting sweeping fan-like pectoral wings and venomous quilled dorsal spines.",
    },
    {
      name: "Oriental Sweetlips",
      scientific: "Plectorhinchus vittatus",
      dhivehi: "Kula Theli Mas",
      tier: 2,
      len: 64,
      hRatio: 0.52,
      speed: 80,
      body: "#1e293b",
      belly: "#f8fafc",
      fin: "#facc15",
      stripe: "#f8fafc",
      patternType: "sweetlips",
      poison: false,
      ambient: false,
      desc: "Thick golden lips, black-and-white racing stripes along the body, and bright yellow fins peppered with black polka dots.",
    },
    {
      name: "Ribbon Eel",
      scientific: "Rhinomuraena quaesita",
      dhivehi: "Veeru Vendhu",
      tier: 2,
      len: 78,
      hRatio: 0.28,
      speed: 108,
      body: "#2563eb",
      belly: "#60a5fa",
      fin: "#facc15",
      stripe: "#fde047",
      patternType: "ribbon_eel",
      poison: false,
      ambient: false,
      desc: "Slender electric-blue ribbon snake with a fluttering yellow dorsal crest and charming flared nasal barbels.",
    },

    // Tier 3 - Large predators & deep reef hunters
    {
      name: "Emperor Angelfish",
      scientific: "Pomacanthus imperator",
      dhivehi: "Bodu Farumaas",
      tier: 3,
      len: 92,
      hRatio: 0.6,
      speed: 98,
      body: "#1e3a8a",
      belly: "#172554",
      fin: "#f59e0b",
      stripe: "#fde047",
      patternType: "emperor_angelfish",
      poison: false,
      ambient: false,
      desc: "The sovereign ruler of the atoll: deep cobalt blue traversed by 25 radiant horizontal yellow neon stripes.",
    },
    {
      name: "Giant Trevally",
      scientific: "Caranx ignobilis",
      dhivehi: "Muda Handi",
      tier: 3,
      len: 104,
      hRatio: 0.45,
      speed: 135,
      body: "#94a3b8",
      belly: "#f8fafc",
      fin: "#475569",
      stripe: "#1e293b",
      patternType: "trevally",
      poison: false,
      ambient: false,
      desc: "The silver powerhouse of the Maldivian outer reefs. Muscular steep-forehead predator capable of explosive speed bursts.",
    },
    {
      name: "Great Barracuda",
      scientific: "Sphyraena barracuda",
      dhivehi: "Thoalhi",
      tier: 3,
      len: 112,
      hRatio: 0.26,
      speed: 142,
      body: "#64748b",
      belly: "#f1f5f9",
      fin: "#334155",
      stripe: "#0f172a",
      patternType: "barracuda",
      poison: false,
      ambient: false,
      desc: "Hydrodynamic silvery torpedo with vertical tiger bars and a jutting undershot jaw studded with razor-sharp teeth.",
    },
    {
      name: "Honeycomb Moray",
      scientific: "Gymnothorax favagineus",
      dhivehi: "Kani Vendhu",
      tier: 3,
      len: 108,
      hRatio: 0.3,
      speed: 78,
      body: "#f8fafc",
      belly: "#e2e8f0",
      fin: "#f1f5f9",
      stripe: "#09090b",
      patternType: "honeycomb_moray",
      poison: false,
      ambient: false,
      desc: "Striking leopard-like mosaic of polygonal black blotches separated by thin ivory lines lurking in coral crevices.",
    },
    {
      name: "Malabar Grouper",
      scientific: "Epinephelus malabaricus",
      dhivehi: "Faana",
      tier: 3,
      len: 98,
      hRatio: 0.56,
      speed: 74,
      body: "#78716c",
      belly: "#d6d3d1",
      fin: "#57534e",
      stripe: "#292524",
      patternType: "grouper",
      poison: false,
      ambient: false,
      desc: "Sturdy ambush predator adorned with warm earth-toned mottled spots and white flecks, guarding sunken wrecks.",
    },
    {
      name: "Yellowfin Tuna",
      scientific: "Thunnus albacares",
      dhivehi: "Kanneli",
      tier: 3,
      len: 106,
      hRatio: 0.36,
      speed: 155,
      body: "#1e3a8a",
      belly: "#e2e8f0",
      fin: "#facc15",
      stripe: "#fef08a",
      patternType: "tuna",
      poison: false,
      ambient: false,
      desc: "The prized pelagic swimmer of Maldivian deep currents. Sleek metallic navy flanks and golden finlets built for marathon speed.",
    },
    {
      name: "Spotted Eagle Ray",
      scientific: "Aetobatus ocellatus",
      dhivehi: "Voshimas Madi",
      tier: 3,
      len: 126,
      hRatio: 0.85,
      speed: 62,
      body: "#1e293b",
      belly: "#ffffff",
      fin: "#0f172a",
      stripe: "#ffffff",
      patternType: "eagle_ray",
      poison: false,
      ambient: true,
      desc: "Gracefully glides through lagoons with duck-bill snout and inky black wings patterned with hundreds of brilliant white rings.",
    },

    // Tier 4 - Apex sharks, giants, and ambient megafauna
    {
      name: "Blacktip Reef Shark",
      scientific: "Carcharhinus melanopterus",
      dhivehi: "Miyaru",
      tier: 4,
      len: 185,
      hRatio: 0.34,
      speed: 126,
      body: "#78716c",
      belly: "#ffffff",
      fin: "#57534e",
      stripe: "#09090b",
      patternType: "shark_blacktip",
      poison: false,
      ambient: false,
      desc: "The celebrated apex patrol of shallow Maldivian atolls, distinguished by crisp jet-black tips on its dorsal and tail fins.",
    },
    {
      name: "Whitetip Reef Shark",
      scientific: "Triaenodon obesus",
      dhivehi: "Faana Miyaru",
      tier: 4,
      len: 178,
      hRatio: 0.33,
      speed: 118,
      body: "#64748b",
      belly: "#f8fafc",
      fin: "#475569",
      stripe: "#ffffff",
      patternType: "shark_whitetip",
      poison: false,
      ambient: false,
      desc: "Slender, flexible cave hunter resting peacefully on sandy bottoms during the day, marked with stark snow-white fin tips.",
    },
    {
      name: "Grey Reef Shark",
      scientific: "Carcharhinus amblyrhynchos",
      dhivehi: "Vaggu Miyaru",
      tier: 4,
      len: 195,
      hRatio: 0.32,
      speed: 136,
      body: "#475569",
      belly: "#f8fafc",
      fin: "#334155",
      stripe: "#0f172a",
      patternType: "shark_grey",
      poison: false,
      ambient: false,
      desc: "Powerful, streamlined shark patrolling deep channel passes, featuring a wide blunt snout and dark posterior tail margin.",
    },
    {
      name: "Humphead Wrasse",
      scientific: "Cheilinus undulatus",
      dhivehi: "Maahulhunbu Lhiyanu",
      tier: 4,
      len: 170,
      hRatio: 0.55,
      speed: 92,
      body: "#0d9488",
      belly: "#99f6e4",
      fin: "#0f766e",
      stripe: "#5eead4",
      patternType: "humphead_wrasse",
      poison: false,
      ambient: false,
      desc: "The famous Napoleon Fish. Massive reef giant with a prominent cranial forehead bump and intricate maze-like facial patterns.",
    },
    {
      name: "Giant Moray",
      scientific: "Gymnothorax javanicus",
      dhivehi: "Bodu Vendhu",
      tier: 4,
      len: 145,
      hRatio: 0.32,
      speed: 82,
      body: "#57534e",
      belly: "#d6d3d1",
      fin: "#44403c",
      stripe: "#1c1917",
      patternType: "giant_moray",
      poison: false,
      ambient: false,
      desc: "Heavyweight apex eel of outer reef walls with a dark leopard-blotched body and large menacing black gill opening.",
    },
    {
      name: "Reef Manta Ray",
      scientific: "Mobula alfredi",
      dhivehi: "En Madi",
      tier: 4,
      len: 230,
      hRatio: 1.05,
      speed: 48,
      body: "#0f172a",
      belly: "#ffffff",
      fin: "#1e293b",
      stripe: "#f8fafc",
      patternType: "manta",
      poison: false,
      ambient: true,
      desc: "Gentle giant of Hanifaru Bay. Enormous wing spans undulating through plankton blooms with curling cephalic horn fins.",
    },
    {
      name: "Whale Shark",
      scientific: "Rhincodon typus",
      dhivehi: "Fehuri",
      tier: 4,
      len: 330,
      hRatio: 0.38,
      speed: 38,
      body: "#1e3a8a",
      belly: "#f1f5f9",
      fin: "#172554",
      stripe: "#ffffff",
      patternType: "whale_shark",
      poison: false,
      ambient: true,
      desc: "The world's largest fish, thriving in South Ari Atoll. Adorned with a magnificent constellation of glowing white spots.",
    },
    {
      name: "Green Sea Turtle",
      scientific: "Chelonia mydas",
      dhivehi: "Velaa",
      tier: 3,
      len: 115,
      hRatio: 0.7,
      speed: 58,
      body: "#15803d",
      belly: "#fef08a",
      fin: "#166534",
      stripe: "#d97706",
      patternType: "turtle",
      poison: false,
      ambient: true,
      desc: "Beloved ancient marine wanderer grazing peacefully on sea grass beds with radiating amber carapace scutes.",
    },

    // Bosses
    {
      name: "Rustfang Barracuda",
      scientific: "Sphyraena barracuda alpha",
      dhivehi: "Bodu Thoalhi",
      tier: 4,
      len: 300,
      hRatio: 0.3,
      speed: 120,
      body: "#b45309",
      belly: "#fef3c7",
      fin: "#78350f",
      stripe: "#451a03",
      patternType: "boss_barracuda",
      poison: false,
      ambient: false,
      desc: "Scarred ancient predator hoarding the Coral Crown shard in Wreck Bay. Charge it into walls to leave it dizzy!",
    },
    {
      name: "Gorgemaw Angler",
      scientific: "Ceratias holboelli rex",
      dhivehi: "Andhiri Mas",
      tier: 4,
      len: 340,
      hRatio: 0.66,
      speed: 90,
      body: "#3b0764",
      belly: "#6b21a8",
      fin: "#2e1065",
      stripe: "#fde047",
      patternType: "boss_angler",
      poison: false,
      ambient: false,
      desc: "Colossal terror of the Midnight Abyss holding the final glowing shard on its luminous lure. Stun it with shock or sea mines!",
    },
  ];

  // --- 11 STORY LEVELS DEFINITION ---
  const LEVELS = [
    {
      name: "Sunlit Shallows I",
      hero: 0,
      theme: 0,
      jelly: 0,
      mines: false,
      poison: false,
      boss: 0,
      timed: 0,
      story:
        "CHAPTER 1 - SUNLIT SHALLOWS|A storm called the Great Churn has shattered the ancient Coral Crown and scattered its glowing shards across the Maldivian atolls. Without its light, predators roam wild. Luyu, the bravest Anemonefish of the Shallows, is done hiding in the tentacles. Eat small prey, grow through the reef food chain, and restore the Crown!",
    },
    {
      name: "Sunlit Shallows II",
      hero: 0,
      theme: 0,
      jelly: 2,
      mines: false,
      poison: false,
      boss: 0,
      timed: 0,
      story: "",
    },
    {
      name: "Wreck Bay I",
      hero: 0,
      theme: 1,
      jelly: 0,
      mines: true,
      poison: false,
      boss: 0,
      timed: 0,
      story:
        "CHAPTER 2 - WRECK BAY|An ancient iron cargo ship rests deep in the emerald bay. Forgotten sea-mines still bob menacingly above the seabed. Luyu senses a Crown shard glowing within the rusted hull. Mind the mines, and watch out for spiky Boxfish that taste far worse than they look!",
    },
    {
      name: "Wreck Bay II",
      hero: 0,
      theme: 1,
      jelly: 1,
      mines: true,
      poison: true,
      boss: 0,
      timed: 0,
      story: "",
    },
    {
      name: "Pearl Rush",
      hero: 0,
      theme: 1,
      jelly: 0,
      mines: false,
      poison: false,
      boss: 0,
      timed: 40,
      story:
        "BONUS - PEARL RUSH|The grateful oysters of Wreck Bay are opening wide! Chomp every shining pearl and golden starfish you can find before the tidal current turns!",
    },
    {
      name: "Blue Hollow I",
      hero: 1,
      theme: 2,
      jelly: 2,
      mines: false,
      poison: true,
      boss: 0,
      timed: 0,
      story:
        "CHAPTER 3 - BLUE HOLLOW|The glowing trail leads into a deep sapphire cavern, where Luyu meets Rhea, a scout who knows every submerged passage. Rhea can puff a blinding cloud of dark ink that confuses giant hunters. Something massive and hungry patrols these caves...",
    },
    {
      name: "Blue Hollow II",
      hero: 1,
      theme: 2,
      jelly: 2,
      mines: true,
      poison: true,
      boss: 0,
      timed: 0,
      story: "",
    },
    {
      name: "Rustfang's Lair",
      hero: 1,
      theme: 2,
      jelly: 0,
      mines: false,
      poison: false,
      boss: 1,
      timed: 0,
      story:
        "BOSS - RUSTFANG|The giant scarred barracuda Rustfang hoards the second Crown shard. When he aims his lethal charge, use Rhea's agility to dodge! If he slams into the rocky cave wall, he will get dizzy—that is your moment to bite!",
    },
    {
      name: "Midnight Trench I",
      hero: 2,
      theme: 3,
      jelly: 3,
      mines: false,
      poison: false,
      boss: 0,
      timed: 0,
      story:
        "CHAPTER 4 - MIDNIGHT TRENCH|The final Crown shard sank into the pitch-black abyss. Bramble, a lionfish warden crackling with electric shocks, joins the quest. Down here in the deep, the only light is your own bio-luminescence—watch for glowing predator eyes in the dark!",
    },
    {
      name: "Midnight Trench II",
      hero: 2,
      theme: 3,
      jelly: 2,
      mines: true,
      poison: true,
      boss: 0,
      timed: 0,
      story: "",
    },
    {
      name: "Gorgemaw's Abyss",
      hero: 2,
      theme: 3,
      jelly: 0,
      mines: true,
      poison: false,
      boss: 2,
      timed: 0,
      story:
        "FINAL BOSS - GORGEMAW|The ancient abyssal anglerfish Gorgemaw swallowed the final Crown shard and uses its brilliance as a deadly lure. Dodge its ferocious bite, trigger old sea mines, and use Bramble's shockwave to shatter its defenses!",
    },
  ];

  const THEMES = [
    {
      name: "Lagoon",
      top: "#06b6d4",
      mid: "#0284c7",
      bot: "#0c4a6e",
      sand: "#fef3c7",
      sandShadow: "#d97706",
      causticColor: "rgba(255, 255, 255, 0.28)",
      kelp: "#16a34a",
      coral1: "#f43f5e",
      coral2: "#a855f7",
      dark: false,
    },
    {
      name: "Wreck Bay",
      top: "#0d9488",
      mid: "#065f46",
      bot: "#022c22",
      sand: "#cbd5e1",
      sandShadow: "#475569",
      causticColor: "rgba(167, 243, 208, 0.22)",
      kelp: "#059669",
      coral1: "#f97316",
      coral2: "#06b6d4",
      dark: false,
    },
    {
      name: "Blue Hollow",
      top: "#1d4ed8",
      mid: "#1e3a8a",
      bot: "#020617",
      sand: "#93c5fd",
      sandShadow: "#1e40af",
      causticColor: "rgba(147, 197, 253, 0.22)",
      kelp: "#0284c7",
      coral1: "#c084fc",
      coral2: "#38bdf8",
      dark: false,
    },
    {
      name: "Midnight Trench",
      top: "#090d16",
      mid: "#030712",
      bot: "#000000",
      sand: "#1e293b",
      sandShadow: "#020617",
      causticColor: "rgba(56, 189, 248, 0.1)",
      kelp: "#0f766e",
      coral1: "#818cf8",
      coral2: "#ec4899",
      dark: true,
    },
  ];

  function drawSmoothPolygon(ctx, points, fill, stroke = null, lineWidth = 1) {
    if (points.length < 3) return;
    ctx.beginPath();
    const firstMidX = (points[points.length - 1].x + points[0].x) / 2;
    const firstMidY = (points[points.length - 1].y + points[0].y) / 2;
    ctx.moveTo(firstMidX, firstMidY);
    for (let i = 0; i < points.length; i++) {
      const cur = points[i];
      const next = points[(i + 1) % points.length];
      const mx = (cur.x + next.x) / 2;
      const my = (cur.y + next.y) / 2;
      ctx.quadraticCurveTo(cur.x, cur.y, mx, my);
    }
    ctx.closePath();
    if (fill) {
      ctx.fillStyle = fill;
      ctx.fill();
    }
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = lineWidth;
      ctx.stroke();
    }
  }

  // --- DETAILED SPECIES & FISH RENDERER (ALL 33 MALDIVIAN SPECIES) ---
  class FishRenderer {
    static draw(ctx, x, y, dir, tilt, phase, mouth, sp, length, options = {}) {
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(dir, 1);
      ctx.rotate(tilt);

      if (options.alpha !== undefined) ctx.globalAlpha = options.alpha;

      const l = length;
      const h = l * (sp.hRatio || 0.55);
      const pt = sp.patternType || "anemonefish";

      if (pt === "turtle") {
        this.drawSeaTurtle(ctx, l, h, phase, sp);
      } else if (pt === "manta" || pt === "eagle_ray") {
        this.drawRay(ctx, l, h, phase, sp);
      } else if (pt === "ribbon_eel" || pt === "honeycomb_moray" || pt === "giant_moray") {
        this.drawEel(ctx, l, h, phase, mouth, sp);
      } else if (pt === "boss_angler") {
        this.drawAnglerBoss(ctx, l, h, phase, mouth, sp);
      } else {
        const wag = Math.sin(phase) * (h * 0.14);
        const tailWag = Math.sin(phase - 0.9) * (h * 0.25);

        this.drawCaudalFin(ctx, l, h, wag, tailWag, sp);
        this.drawBodyFins(ctx, l, h, wag, phase, sp);
        this.drawFishBody(ctx, l, h, wag, sp);
        this.drawSpeciesPattern(ctx, l, h, wag, sp);
        this.drawOperculumAndRim(ctx, l, h, sp);
        this.drawPectoralFin(ctx, l, h, phase, sp);
        this.drawEye(ctx, l, h, options.lookDir || 0, sp);
        this.drawMouth(ctx, l, h, mouth, sp);
      }

      if (options.tint) {
        ctx.globalCompositeOperation = "source-atop";
        ctx.fillStyle = options.tint;
        ctx.fillRect(-l * 0.95, -h * 1.4, l * 1.9, h * 2.8);
      }

      ctx.restore();
    }

    // --- 1. GREEN SEA TURTLE (Chelonia mydas) ---
    static drawSeaTurtle(ctx, l, h, phase, sp) {
      const flap = Math.sin(phase * 0.65);

      // Rear flipper
      ctx.save();
      ctx.translate(-l * 0.32, h * 0.14);
      ctx.rotate(-0.2 + flap * 0.22);
      ctx.fillStyle = "#166534";
      ctx.beginPath();
      ctx.ellipse(-l * 0.08, h * 0.06, l * 0.13, h * 0.08, 0.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Far front flipper
      ctx.save();
      ctx.translate(l * 0.16, -h * 0.12);
      ctx.rotate(-0.5 - flap * 0.35);
      ctx.fillStyle = "#14532d";
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(l * 0.14, -h * 0.42, -l * 0.08, -h * 0.38);
      ctx.quadraticCurveTo(-l * 0.05, -h * 0.15, 0, 0);
      ctx.fill();
      ctx.restore();

      // Scaly head & neck
      ctx.save();
      ctx.fillStyle = "#4d7c0f";
      ctx.beginPath();
      ctx.ellipse(l * 0.38, -h * 0.03, l * 0.14, h * 0.13, -0.08, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#ecfccb";
      ctx.lineWidth = Math.max(1, l * 0.01);
      ctx.stroke();

      // Turtle eye & beak
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(l * 0.41, -h * 0.07, Math.max(2.5, h * 0.05), 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#09090b";
      ctx.beginPath();
      ctx.arc(l * 0.42, -h * 0.07, Math.max(1.5, h * 0.032), 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Domed Olive-Amber Carapace
      const shellGrad = ctx.createRadialGradient(0, -h * 0.18, l * 0.06, -l * 0.02, 0, l * 0.42);
      shellGrad.addColorStop(0, "#ca8a04");
      shellGrad.addColorStop(0.55, "#3f6212");
      shellGrad.addColorStop(1, "#14532d");
      ctx.beginPath();
      ctx.ellipse(-l * 0.04, 0, l * 0.36, h * 0.34, -0.05, Math.PI, Math.PI * 2);
      ctx.quadraticCurveTo(l * 0.32, h * 0.16, -l * 0.39, h * 0.1);
      ctx.closePath();
      ctx.fillStyle = shellGrad;
      ctx.fill();

      // Cream plastron belly rim
      ctx.fillStyle = "#fef08a";
      ctx.beginPath();
      ctx.ellipse(-l * 0.04, h * 0.13, l * 0.32, h * 0.08, 0, 0, Math.PI * 2);
      ctx.fill();

      // Carapace scute plates
      ctx.strokeStyle = "rgba(254, 240, 138, 0.55)";
      ctx.lineWidth = Math.max(1.2, l * 0.014);
      for (let i = -2; i <= 2; i++) {
        ctx.beginPath();
        ctx.ellipse(-l * 0.04 + i * l * 0.11, -h * 0.12, l * 0.06, h * 0.12, i * 0.15, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Near front sweeping paddle flipper
      ctx.save();
      ctx.translate(l * 0.12, h * 0.1);
      ctx.rotate(0.45 + flap * 0.45);
      const flipGrad = ctx.createLinearGradient(0, 0, -l * 0.15, h * 0.45);
      flipGrad.addColorStop(0, "#3f6212");
      flipGrad.addColorStop(1, "#166534");
      ctx.fillStyle = flipGrad;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(l * 0.12, h * 0.45, -l * 0.16, h * 0.48);
      ctx.quadraticCurveTo(-l * 0.08, h * 0.2, -l * 0.04, 0);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = "#fef08a";
      ctx.lineWidth = Math.max(1, l * 0.01);
      ctx.stroke();
      ctx.restore();
    }

    // --- 2. REEF MANTA & SPOTTED EAGLE RAY ---
    static drawRay(ctx, l, h, phase, sp) {
      const isManta = sp.patternType === "manta";
      const flap = Math.sin(phase * 0.55);
      const wingSpan = h * 0.62;
      const tipY = flap * h * 0.22;

      // Slender whip tail
      ctx.save();
      ctx.strokeStyle = sp.fin || "#0f172a";
      ctx.lineWidth = Math.max(2, l * 0.02);
      ctx.beginPath();
      ctx.moveTo(-l * 0.3, 0);
      ctx.quadraticCurveTo(-l * 0.58, Math.sin(phase * 0.7) * h * 0.12, -l * 0.88, Math.sin(phase * 0.7 - 1) * h * 0.18);
      ctx.stroke();
      ctx.restore();

      // Far wing (upper wing in side/3-quarter view)
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(l * 0.18, -h * 0.05);
      ctx.quadraticCurveTo(l * 0.05, -wingSpan * 0.75 + tipY * 0.7, -l * 0.14, -wingSpan + tipY);
      ctx.quadraticCurveTo(-l * 0.22, -wingSpan * 0.4, -l * 0.28, 0);
      ctx.closePath();
      ctx.fillStyle = isManta ? "#1e293b" : "#334155";
      ctx.fill();
      ctx.restore();

      // Main body disc
      const bodyGrad = ctx.createLinearGradient(0, -h * 0.25, 0, h * 0.25);
      bodyGrad.addColorStop(0, sp.body);
      bodyGrad.addColorStop(0.65, sp.body);
      bodyGrad.addColorStop(1, "#ffffff");

      ctx.beginPath();
      if (isManta) {
        ctx.moveTo(l * 0.34, 0);
        ctx.quadraticCurveTo(l * 0.15, -h * 0.24, -l * 0.32, 0);
        ctx.quadraticCurveTo(l * 0.12, h * 0.22, l * 0.34, 0);
      } else {
        // Pointed duck-bill snout for Eagle Ray
        ctx.moveTo(l * 0.48, 0);
        ctx.quadraticCurveTo(l * 0.25, -h * 0.16, -l * 0.32, 0);
        ctx.quadraticCurveTo(l * 0.22, h * 0.18, l * 0.48, 0);
      }
      ctx.closePath();
      ctx.fillStyle = bodyGrad;
      ctx.fill();

      // Manta cephalic horn fins or Eagle Ray snout markings
      if (isManta) {
        ctx.fillStyle = "#09090b";
        ctx.beginPath();
        ctx.moveTo(l * 0.3, -h * 0.06);
        ctx.quadraticCurveTo(l * 0.48, -h * 0.12, l * 0.44, -h * 0.02);
        ctx.lineTo(l * 0.32, h * 0.02);
        ctx.closePath();
        ctx.fill();

        // White shoulder chevrons
        ctx.fillStyle = "rgba(248, 250, 252, 0.85)";
        ctx.beginPath();
        ctx.ellipse(l * 0.08, -h * 0.12, l * 0.1, h * 0.05, -0.35, 0, Math.PI * 2);
        ctx.fill();

        // 5 ventral gill slits
        ctx.strokeStyle = "#cbd5e1";
        ctx.lineWidth = Math.max(1, l * 0.008);
        for (let g = 0; g < 5; g++) {
          ctx.beginPath();
          ctx.moveTo(l * 0.14 - g * l * 0.04, h * 0.05);
          ctx.lineTo(l * 0.12 - g * l * 0.04, h * 0.12);
          ctx.stroke();
        }
      }

      // Near wing (sweeping forward/downward in 3-quarter silhouette)
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(l * 0.2, h * 0.04);
      ctx.quadraticCurveTo(l * 0.06, wingSpan * 0.65 - tipY * 0.8, -l * 0.16, wingSpan * 0.9 - tipY);
      ctx.quadraticCurveTo(-l * 0.2, wingSpan * 0.3, -l * 0.3, 0);
      ctx.closePath();
      ctx.fillStyle = sp.body;
      ctx.fill();
      ctx.strokeStyle = "rgba(255,255,255,0.45)";
      ctx.lineWidth = 1.2;
      ctx.stroke();

      // Eagle ray white ocelli rings on wings & back
      if (!isManta) {
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = Math.max(1.2, l * 0.012);
        for (let i = 0; i < 12; i++) {
          const rx = -l * 0.18 + (i % 4) * l * 0.09;
          const ry = -h * 0.25 + Math.floor(i / 4) * h * 0.22 - (i % 2) * tipY * 0.2;
          ctx.beginPath();
          ctx.arc(rx, ry, l * 0.022, 0, Math.PI * 2);
          ctx.stroke();
        }
      }
      ctx.restore();

      // Eye
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(l * 0.28, -h * 0.04, Math.max(2.5, l * 0.022), 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#09090b";
      ctx.beginPath();
      ctx.arc(l * 0.29, -h * 0.04, Math.max(1.5, l * 0.013), 0, Math.PI * 2);
      ctx.fill();
    }

    // --- 3. SERPENTINE EELS (Ribbon Eel, Honeycomb Moray, Giant Moray) ---
    static drawEel(ctx, l, h, phase, mouth, sp) {
      const pt = sp.patternType;
      const joints = 12;
      const bodyPtsTop = [];
      const bodyPtsBot = [];
      const crestPts = [];

      for (let i = 0; i <= joints; i++) {
        const t = i / joints; // 0 = head, 1 = tail
        const jx = l * (0.42 - t * 0.96);
        const amp = h * (0.18 + t * 0.34);
        const jy = Math.sin(phase - t * 5.2) * amp;
        const radius = h * 0.38 * Math.pow(1 - t * 0.78, 0.75);

        bodyPtsTop.push({ x: jx, y: jy - radius });
        bodyPtsBot.unshift({ x: jx, y: jy + radius });
        crestPts.push({ x: jx, y: jy - radius - h * (0.28 * (1 - t * 0.5)) });
      }

      // Continuous flowing dorsal crest
      const crestPoly = [...crestPts, ...bodyPtsTop.slice().reverse()];
      drawSmoothPolygon(ctx, crestPoly, sp.fin);

      // Serpentine body
      const bodyPoly = [...bodyPtsTop, ...bodyPtsBot];
      const grad = ctx.createLinearGradient(0, -h * 0.5, 0, h * 0.5);
      grad.addColorStop(0, sp.body);
      grad.addColorStop(0.8, sp.body);
      grad.addColorStop(1, sp.belly);
      drawSmoothPolygon(ctx, bodyPoly, grad);

      // Patterning along spine
      if (pt === "honeycomb_moray") {
        ctx.fillStyle = "#09090b";
        for (let i = 1; i < joints; i++) {
          const t = i / joints;
          const jx = l * (0.42 - t * 0.92);
          const jy = Math.sin(phase - t * 5.2) * h * (0.18 + t * 0.34);
          const r = h * 0.16 * (1 - t * 0.65);
          ctx.beginPath();
          ctx.arc(jx, jy - r * 0.4, r, 0, Math.PI * 2);
          ctx.arc(jx + r * 0.7, jy + r * 0.5, r * 0.85, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (pt === "giant_moray") {
        ctx.fillStyle = "#1c1917";
        for (let i = 1; i < joints; i++) {
          const t = i / joints;
          const jx = l * (0.42 - t * 0.92);
          const jy = Math.sin(phase - t * 5.2) * h * (0.18 + t * 0.34);
          const r = h * 0.18 * (1 - t * 0.6);
          ctx.beginPath();
          ctx.ellipse(jx, jy, r * 1.1, r * 0.7, t * 2, 0, Math.PI * 2);
          ctx.fill();
        }
        // Signature black gill spot on Giant Moray
        ctx.fillStyle = "#09090b";
        ctx.beginPath();
        ctx.ellipse(l * 0.24, h * 0.05, l * 0.03, h * 0.14, 0, 0, Math.PI * 2);
        ctx.fill();
      } else if (pt === "ribbon_eel") {
        // Glowing yellow lower jaw & dorsal rim
        ctx.strokeStyle = "#fde047";
        ctx.lineWidth = Math.max(1.5, h * 0.08);
        ctx.beginPath();
        crestPts.forEach((p, idx) => (idx === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
        ctx.stroke();
      }

      // Expressive Moray / Ribbon Head + Jaw
      const headY = Math.sin(phase) * h * 0.18;
      const gape = Math.max(mouth, pt === "ribbon_eel" ? 0.35 : 0.2);

      // Upper jaw
      ctx.fillStyle = sp.body;
      ctx.beginPath();
      ctx.moveTo(l * 0.34, headY - h * 0.36);
      ctx.quadraticCurveTo(l * 0.52, headY - h * 0.28, l * 0.56, headY - h * 0.04);
      ctx.lineTo(l * 0.36, headY);
      ctx.closePath();
      ctx.fill();

      // Lower jaw
      ctx.fillStyle = pt === "ribbon_eel" ? "#facc15" : sp.belly;
      ctx.beginPath();
      ctx.moveTo(l * 0.36, headY + h * 0.05);
      ctx.lineTo(l * 0.54, headY + h * (0.12 + gape * 0.28));
      ctx.quadraticCurveTo(l * 0.42, headY + h * 0.34, l * 0.32, headY + h * 0.28);
      ctx.closePath();
      ctx.fill();

      // Needle moray fangs
      if (pt !== "ribbon_eel") {
        ctx.fillStyle = "#ffffff";
        for (let k = 0; k < 4; k++) {
          const fx = l * (0.4 + k * 0.032);
          ctx.beginPath();
          ctx.moveTo(fx, headY - h * 0.03);
          ctx.lineTo(fx + l * 0.01, headY + h * 0.08);
          ctx.lineTo(fx + l * 0.02, headY - h * 0.03);
          ctx.fill();
        }
      } else {
        // Flared yellow trumpet nostrils
        ctx.fillStyle = "#facc15";
        ctx.beginPath();
        ctx.ellipse(l * 0.54, headY - h * 0.14, l * 0.025, h * 0.12, -0.3, 0, Math.PI * 2);
        ctx.fill();
      }

      // Eye
      ctx.fillStyle = pt === "ribbon_eel" ? "#facc15" : "#fde047";
      ctx.beginPath();
      ctx.arc(l * 0.42, headY - h * 0.14, Math.max(3, h * 0.13), 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#09090b";
      ctx.beginPath();
      ctx.arc(l * 0.43, headY - h * 0.14, Math.max(1.8, h * 0.075), 0, Math.PI * 2);
      ctx.fill();
    }

    // --- 4. GORGEMAW ANGLER BOSS ---
    static drawAnglerBoss(ctx, l, h, phase, mouth, sp) {
      const wag = Math.sin(phase) * h * 0.08;
      // Tattered caudal fin
      ctx.fillStyle = "#4c1d95";
      ctx.beginPath();
      ctx.moveTo(-l * 0.36, wag);
      ctx.lineTo(-l * 0.62, -h * 0.42 + wag);
      ctx.lineTo(-l * 0.52, -h * 0.1 + wag);
      ctx.lineTo(-l * 0.62, h * 0.38 + wag);
      ctx.closePath();
      ctx.fill();

      // Bulbous abyssal body
      const grad = ctx.createRadialGradient(l * 0.08, -h * 0.08, l * 0.08, 0, 0, l * 0.52);
      grad.addColorStop(0, "#6b21a8");
      grad.addColorStop(0.65, "#3b0764");
      grad.addColorStop(1, "#1e0538");
      ctx.beginPath();
      ctx.ellipse(-l * 0.02, 0, l * 0.42, h * 0.46, 0, 0, Math.PI * 2);
      ctx.fillStyle = grad;
      ctx.fill();

      // Bioluminescent lateral spots
      ctx.fillStyle = "rgba(192, 132, 252, 0.75)";
      for (let i = 0; i < 6; i++) {
        ctx.beginPath();
        ctx.arc(-l * 0.25 + i * l * 0.08, Math.sin(i) * h * 0.12, l * 0.012, 0, Math.PI * 2);
        ctx.fill();
      }

      // Massive underbite jaw + translucent needle fangs
      const gape = 0.25 + mouth * 0.55;
      ctx.fillStyle = "#2e1065";
      ctx.beginPath();
      ctx.moveTo(l * 0.18, h * 0.22);
      ctx.quadraticCurveTo(l * 0.48, h * (0.28 + gape * 0.15), l * 0.46, h * 0.05);
      ctx.lineTo(l * 0.26, h * 0.12);
      ctx.closePath();
      ctx.fill();

      // Glowing Crown-Shard Esca Lure on curved stalk
      const lureX = l * 0.46 + Math.sin(phase * 1.4) * l * 0.04;
      const lureY = -h * 0.16 + Math.cos(phase * 1.8) * h * 0.05;
      ctx.strokeStyle = "#a855f7";
      ctx.lineWidth = Math.max(2.5, l * 0.015);
      ctx.beginPath();
      ctx.moveTo(l * 0.14, -h * 0.36);
      ctx.quadraticCurveTo(l * 0.42, -h * 0.72, lureX, lureY);
      ctx.stroke();

      const lureGlow = ctx.createRadialGradient(lureX, lureY, 2, lureX, lureY, l * 0.14);
      lureGlow.addColorStop(0, "#ffffff");
      lureGlow.addColorStop(0.35, "#fde047");
      lureGlow.addColorStop(1, "rgba(250, 204, 21, 0)");
      ctx.fillStyle = lureGlow;
      ctx.beginPath();
      ctx.arc(lureX, lureY, l * 0.14, 0, Math.PI * 2);
      ctx.fill();

      // Translucent razor fangs
      ctx.fillStyle = "rgba(248, 250, 252, 0.92)";
      for (let i = 0; i < 6; i++) {
        const fx = l * (0.26 + i * 0.032);
        ctx.beginPath();
        ctx.moveTo(fx, h * 0.16);
        ctx.lineTo(fx + l * 0.01, h * 0.02);
        ctx.lineTo(fx + l * 0.02, h * 0.16);
        ctx.fill();
      }

      // Fierce glowing pale-cyan eye
      ctx.fillStyle = "#fef08a";
      ctx.beginPath();
      ctx.arc(l * 0.26, -h * 0.14, l * 0.038, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#09090b";
      ctx.beginPath();
      ctx.arc(l * 0.27, -h * 0.14, l * 0.016, 0, Math.PI * 2);
      ctx.fill();
    }

    static drawCaudalFin(ctx, l, h, wag, tailWag, sp) {
      ctx.save();
      const tx = -l * 0.42;
      const ty = wag * 0.6;
      ctx.translate(tx, ty);

      const pt = sp.patternType;
      ctx.fillStyle = sp.fin || "#38bdf8";
      ctx.strokeStyle = "rgba(255, 255, 255, 0.35)";
      ctx.lineWidth = 1;

      ctx.beginPath();
      ctx.moveTo(0, 0);

      if (pt === "shark_blacktip" || pt === "shark_whitetip" || pt === "shark_grey") {
        ctx.lineTo(-l * 0.28, -h * 0.85 + tailWag);
        ctx.quadraticCurveTo(-l * 0.2, -h * 0.25, -l * 0.12, 0);
        ctx.lineTo(-l * 0.24, h * 0.45 + tailWag);
        ctx.closePath();
        ctx.fill();

        if (pt === "shark_blacktip") {
          ctx.fillStyle = "#09090b";
          ctx.beginPath();
          ctx.moveTo(-l * 0.28, -h * 0.85 + tailWag);
          ctx.lineTo(-l * 0.2, -h * 0.56 + tailWag * 0.7);
          ctx.lineTo(-l * 0.16, -h * 0.64 + tailWag * 0.8);
          ctx.closePath();
          ctx.fill();
        } else if (pt === "shark_whitetip") {
          ctx.fillStyle = "#ffffff";
          ctx.beginPath();
          ctx.arc(-l * 0.25, -h * 0.78 + tailWag, l * 0.036, 0, Math.PI * 2);
          ctx.fill();
        } else if (pt === "shark_grey") {
          ctx.strokeStyle = "#09090b";
          ctx.lineWidth = Math.max(2.5, l * 0.025);
          ctx.beginPath();
          ctx.moveTo(-l * 0.27, -h * 0.82 + tailWag);
          ctx.quadraticCurveTo(-l * 0.19, -h * 0.25, -l * 0.23, h * 0.42 + tailWag);
          ctx.stroke();
        }
      } else if (pt === "whale_shark") {
        ctx.lineTo(-l * 0.24, -h * 0.88 + tailWag);
        ctx.quadraticCurveTo(-l * 0.15, -h * 0.15, -l * 0.22, h * 0.65 + tailWag);
        ctx.closePath();
        ctx.fill();
      } else if (pt === "tuna" || pt === "trevally" || pt === "barracuda" || pt === "boss_barracuda") {
        ctx.lineTo(-l * 0.28, -h * 0.78 + tailWag);
        ctx.quadraticCurveTo(-l * 0.14, 0, -l * 0.28, h * 0.78 + tailWag);
        ctx.closePath();
        ctx.fill();
      } else if (pt === "parrotfish") {
        ctx.fillStyle = "#ec4899";
        ctx.lineTo(-l * 0.26, -h * 0.62 + tailWag);
        ctx.quadraticCurveTo(-l * 0.16, tailWag * 0.2, -l * 0.26, h * 0.62 + tailWag);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = sp.fin;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(-l * 0.21, -h * 0.48 + tailWag);
        ctx.quadraticCurveTo(-l * 0.15, tailWag * 0.2, -l * 0.21, h * 0.48 + tailWag);
        ctx.closePath();
        ctx.fill();
      } else {
        ctx.lineTo(-l * 0.26, -h * 0.54 + tailWag);
        ctx.quadraticCurveTo(-l * 0.29, tailWag * 0.3, -l * 0.26, h * 0.54 + tailWag);
        ctx.closePath();
        ctx.fill();

        if (pt === "sweetlips" || pt === "puffer") {
          ctx.fillStyle = "#09090b";
          for (let i = -1; i <= 1; i++) {
            ctx.beginPath();
            ctx.arc(-l * 0.16, i * h * 0.22 + tailWag * 0.5, l * 0.022, 0, Math.PI * 2);
            ctx.fill();
          }
        }

        ctx.beginPath();
        for (let i = -2; i <= 2; i++) {
          ctx.moveTo(0, 0);
          ctx.lineTo(-l * 0.24, i * h * 0.18 + tailWag * 0.8);
        }
        ctx.stroke();
      }
      ctx.restore();
    }

    static drawBodyFins(ctx, l, h, wag, phase, sp) {
      ctx.save();
      const pt = sp.patternType;
      ctx.fillStyle = sp.fin || "#0284c7";

      if (pt === "moorish_idol") {
        ctx.beginPath();
        ctx.moveTo(-l * 0.06, -h * 0.42);
        ctx.quadraticCurveTo(l * 0.05, -h * 1.45, -l * 0.56 + Math.sin(phase) * l * 0.08, -h * 1.65);
        ctx.quadraticCurveTo(l * 0.06, -h * 1.25, l * 0.14, -h * 0.36);
        ctx.closePath();
        ctx.fillStyle = "#ffffff";
        ctx.fill();
        // Anal fin
        ctx.fillStyle = "#09090b";
        ctx.beginPath();
        ctx.moveTo(-l * 0.24, h * 0.35);
        ctx.quadraticCurveTo(-l * 0.08, h * 0.72, l * 0.08, h * 0.42);
        ctx.closePath();
        ctx.fill();
      } else if (pt === "butterflyfish") {
        // Dorsal with trailing thread
        ctx.fillStyle = "#eab308";
        ctx.beginPath();
        ctx.moveTo(-l * 0.26, -h * 0.4);
        ctx.quadraticCurveTo(-l * 0.05, -h * 0.78, -l * 0.44, -h * 0.86 + wag * 0.3);
        ctx.quadraticCurveTo(-l * 0.02, -h * 0.65, l * 0.16, -h * 0.38);
        ctx.closePath();
        ctx.fill();
      } else if (pt === "sailfin_tang") {
        // Tall billowing sail dorsal & anal fins
        ctx.fillStyle = "rgba(14, 165, 233, 0.85)";
        ctx.beginPath();
        ctx.moveTo(-l * 0.32, -h * 0.3);
        ctx.quadraticCurveTo(-l * 0.05, -h * 1.15, l * 0.22, -h * 0.32);
        ctx.closePath();
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(-l * 0.32, h * 0.3);
        ctx.quadraticCurveTo(-l * 0.05, h * 1.1, l * 0.16, h * 0.35);
        ctx.closePath();
        ctx.fill();

        // Radial gold fin stripes
        ctx.strokeStyle = "#f59e0b";
        ctx.lineWidth = Math.max(1.2, l * 0.015);
        for (let i = -2; i <= 2; i++) {
          ctx.beginPath();
          ctx.moveTo(0, -h * 0.3);
          ctx.lineTo(i * l * 0.09, -h * 0.85);
          ctx.moveTo(0, h * 0.3);
          ctx.lineTo(i * l * 0.09, h * 0.82);
          ctx.stroke();
        }
      } else if (pt === "lionfish") {
        // Banded plumed dorsal spines + translucent webbing
        for (let i = 0; i < 9; i++) {
          const fx = -l * 0.24 + i * (l * 0.052);
          const fh = -h * (0.72 + Math.sin(i * 0.6) * 0.28);
          const tipX = fx - l * 0.09;
          ctx.strokeStyle = i % 2 === 0 ? "#fef2f2" : "#991b1b";
          ctx.lineWidth = Math.max(1.8, l * 0.024);
          ctx.beginPath();
          ctx.moveTo(fx, -h * 0.32);
          ctx.quadraticCurveTo(fx - l * 0.02, fh * 0.6, tipX, fh);
          ctx.stroke();
        }
      } else if (pt === "triggerfish") {
        // Lockable trigger spine
        ctx.fillStyle = "#38bdf8";
        ctx.beginPath();
        ctx.moveTo(l * 0.08, -h * 0.38);
        ctx.lineTo(l * 0.0, -h * 0.78);
        ctx.lineTo(-l * 0.06, -h * 0.42);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = "rgba(56, 189, 248, 0.7)";
        ctx.beginPath();
        ctx.moveTo(-l * 0.32, -h * 0.25);
        ctx.lineTo(-l * 0.1, -h * 0.65);
        ctx.lineTo(-l * 0.05, -h * 0.36);
        ctx.closePath();
        ctx.fill();
      } else if (pt === "tuna") {
        // Sickle dorsal/anal + golden finlets
        ctx.fillStyle = "#facc15";
        ctx.beginPath();
        ctx.moveTo(-l * 0.04, -h * 0.42);
        ctx.quadraticCurveTo(-l * 0.14, -h * 0.95, -l * 0.08, -h * 0.42);
        ctx.closePath();
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(-l * 0.08, h * 0.42);
        ctx.quadraticCurveTo(-l * 0.16, h * 0.92, -l * 0.1, h * 0.42);
        ctx.closePath();
        ctx.fill();
        for (let k = 0; k < 5; k++) {
          const kx = -l * (0.2 + k * 0.045);
          ctx.beginPath();
          ctx.moveTo(kx, -h * 0.25);
          ctx.lineTo(kx - l * 0.02, -h * 0.36);
          ctx.lineTo(kx + l * 0.01, -h * 0.25);
          ctx.moveTo(kx, h * 0.25);
          ctx.lineTo(kx - l * 0.02, h * 0.36);
          ctx.lineTo(kx + l * 0.01, h * 0.25);
          ctx.fill();
        }
      } else if (pt === "shark_blacktip" || pt === "shark_whitetip" || pt === "shark_grey" || pt === "whale_shark") {
        ctx.beginPath();
        ctx.moveTo(-l * 0.08, -h * 0.38);
        ctx.lineTo(-l * 0.02, -h * 1.05);
        ctx.quadraticCurveTo(l * 0.08, -h * 0.55, l * 0.16, -h * 0.38);
        ctx.closePath();
        ctx.fill();
        if (pt === "shark_blacktip") {
          ctx.fillStyle = "#09090b";
          ctx.beginPath();
          ctx.moveTo(-l * 0.02, -h * 1.05);
          ctx.lineTo(l * 0.025, -h * 0.8);
          ctx.lineTo(-l * 0.045, -h * 0.82);
          ctx.closePath();
          ctx.fill();
        } else if (pt === "shark_whitetip") {
          ctx.fillStyle = "#ffffff";
          ctx.beginPath();
          ctx.arc(-l * 0.015, -h * 0.96, l * 0.028, 0, Math.PI * 2);
          ctx.fill();
        }
        // Second dorsal fin
        ctx.fillStyle = sp.fin;
        ctx.beginPath();
        ctx.moveTo(-l * 0.32, -h * 0.22);
        ctx.lineTo(-l * 0.29, -h * 0.5);
        ctx.lineTo(-l * 0.23, -h * 0.24);
        ctx.closePath();
        ctx.fill();
      } else if (pt === "barracuda" || pt === "boss_barracuda") {
        // Twin sharp dorsal fins
        ctx.beginPath();
        ctx.moveTo(l * 0.05, -h * 0.38);
        ctx.lineTo(-l * 0.04, -h * 0.82);
        ctx.lineTo(-l * 0.08, -h * 0.38);
        ctx.moveTo(-l * 0.18, -h * 0.34);
        ctx.lineTo(-l * 0.26, -h * 0.78);
        ctx.lineTo(-l * 0.28, -h * 0.32);
        ctx.fill();
      } else {
        // Dorsal fin
        ctx.beginPath();
        ctx.moveTo(-l * 0.28, -h * 0.42);
        ctx.quadraticCurveTo(0, -h * 0.84, l * 0.2, -h * 0.38);
        ctx.quadraticCurveTo(0, -h * 0.32, -l * 0.28, -h * 0.42);
        ctx.closePath();
        ctx.fill();

        // Anal / Pelvic fins
        ctx.beginPath();
        ctx.moveTo(-l * 0.24, h * 0.38);
        ctx.quadraticCurveTo(-l * 0.04, h * 0.72, l * 0.14, h * 0.36);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    }

    static drawFishBody(ctx, l, h, wag, sp) {
      ctx.save();
      const pt = sp.patternType;
      const points = [];
      const segments = 28;

      for (let i = 0; i < segments; i++) {
        const theta = (i / segments) * Math.PI * 2;
        const cos = Math.cos(theta);
        const sin = Math.sin(theta);

        let bx = cos * l * 0.48;
        let by = sin * h * 0.5;

        if (pt === "boxfish") {
          by = Math.sign(sin) * Math.pow(Math.abs(sin), 0.6) * h * 0.54;
          bx = Math.sign(cos) * Math.pow(Math.abs(cos), 0.72) * l * 0.46;
        } else if (pt === "puffer") {
          by = sin * h * 0.56;
          bx = cos * l * 0.44;
        } else if (pt === "barracuda" || pt === "boss_barracuda") {
          bx *= 1.15;
          by *= 0.85;
          if (cos > 0.3) by *= 1 - (cos - 0.3) * 0.45; // Tapered pike snout
        } else if (pt === "butterflyfish" || pt === "moorish_idol") {
          if (cos > 0.5) {
            bx += (cos - 0.5) * l * (pt === "moorish_idol" ? 0.32 : 0.18); // Projecting snout
            by *= 0.6;
          }
        } else if (pt === "triggerfish") {
          bx = Math.sign(cos) * Math.pow(Math.abs(cos), 0.85) * l * 0.48;
          by = Math.sign(sin) * Math.pow(Math.abs(sin), 0.88) * h * 0.54;
        } else if (pt === "humphead_wrasse") {
          // Forehead Napoleon hump
          if (cos > 0.2 && cos < 0.8 && sin < -0.1) by -= h * 0.16;
        } else if (pt === "trevally") {
          if (cos > 0.25 && sin < 0) by -= h * 0.08; // Steep forehead
          if (cos < -0.45) by *= 0.55; // Narrow tail peduncle
        } else if (pt === "shark_blacktip" || pt === "shark_whitetip" || pt === "shark_grey") {
          if (cos < -0.3) by *= 0.55 + 0.45 * (1 + cos);
          if (cos > 0.45 && sin > 0) by *= 0.72; // Underslung shark jaw
        }

        const factor = -bx / l + 0.5;
        const offsetY = Math.sin(factor * Math.PI) * wag * 0.55;
        points.push({ x: bx, y: by + offsetY });
      }

      const grad = ctx.createLinearGradient(0, -h * 0.55, 0, h * 0.55);
      grad.addColorStop(0, sp.body || "#0284c7");
      grad.addColorStop(0.62, sp.body || "#0284c7");
      grad.addColorStop(1, sp.belly || "#ffffff");

      drawSmoothPolygon(ctx, points, grad, "rgba(255,255,255,0.16)", 1);

      // Soft belly curve highlight
      ctx.beginPath();
      ctx.moveTo(-l * 0.34, h * 0.14);
      ctx.quadraticCurveTo(0, h * 0.46, l * 0.34, h * 0.12);
      ctx.quadraticCurveTo(0, h * 0.22, -l * 0.34, h * 0.14);
      ctx.fillStyle = sp.belly || "rgba(255, 255, 255, 0.35)";
      ctx.globalAlpha *= 0.65;
      ctx.fill();

      ctx.restore();
    }

    static drawSpeciesPattern(ctx, l, h, wag, sp) {
      ctx.save();
      const pt = sp.patternType;
      ctx.fillStyle = sp.stripe || "#ffffff";
      ctx.strokeStyle = sp.stripe || "#ffffff";

      switch (pt) {
        case "anemonefish": {
          // Single white curved head band edged in black (Amphiprion nigripes)
          ctx.beginPath();
          ctx.ellipse(l * 0.14, 0, l * 0.055, h * 0.45, 0.08, 0, Math.PI * 2);
          ctx.fillStyle = "#ffffff";
          ctx.fill();
          ctx.strokeStyle = "#09090b";
          ctx.lineWidth = Math.max(1.2, l * 0.018);
          ctx.stroke();
          break;
        }
        case "butterflyfish": {
          // Black eye mask + diagonal crisscross chevron stripes + dorsal ocellus eyespot
          ctx.fillStyle = "#0f172a";
          ctx.beginPath();
          ctx.ellipse(l * 0.26, -h * 0.05, l * 0.05, h * 0.42, 0.2, 0, Math.PI * 2);
          ctx.fill();

          ctx.strokeStyle = "#475569";
          ctx.lineWidth = Math.max(1.1, l * 0.014);
          for (let i = -2; i <= 2; i++) {
            ctx.beginPath();
            ctx.moveTo(-l * 0.22 + i * l * 0.07, -h * 0.28);
            ctx.lineTo(-l * 0.04 + i * l * 0.07, h * 0.28);
            ctx.stroke();
          }

          // Yellow posterior band
          ctx.fillStyle = "rgba(234, 179, 8, 0.78)";
          ctx.beginPath();
          ctx.ellipse(-l * 0.24, -h * 0.05, l * 0.12, h * 0.32, 0, 0, Math.PI * 2);
          ctx.fill();

          // False eyespot
          ctx.fillStyle = "#09090b";
          ctx.beginPath();
          ctx.arc(-l * 0.22, -h * 0.24, l * 0.045, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = "#ffffff";
          ctx.stroke();
          break;
        }
        case "cleaner_wrasse": {
          // Broadening black lateral stripe from snout to tail
          ctx.fillStyle = "#09090b";
          ctx.beginPath();
          ctx.moveTo(l * 0.46, 0);
          ctx.lineTo(-l * 0.45, -h * 0.34);
          ctx.lineTo(-l * 0.45, h * 0.28);
          ctx.closePath();
          ctx.fill();
          // Electric cyan dorsal highlight
          ctx.fillStyle = "#38bdf8";
          ctx.beginPath();
          ctx.ellipse(0, -h * 0.26, l * 0.35, h * 0.12, 0, 0, Math.PI * 2);
          ctx.fill();
          break;
        }
        case "convict": {
          ctx.fillStyle = "#1e293b";
          for (let i = 0; i < 5; i++) {
            const sx = l * (0.26 - i * 0.13);
            ctx.beginPath();
            ctx.roundRect ? ctx.roundRect(sx, -h * 0.42, l * 0.036, h * 0.84, 3) : ctx.rect(sx, -h * 0.42, l * 0.036, h * 0.84);
            ctx.fill();
          }
          break;
        }
        case "bluestripe_snapper": {
          for (let i = 0; i < 4; i++) {
            const sy = -h * 0.24 + i * (h * 0.15);
            ctx.strokeStyle = "#1e3a8a";
            ctx.lineWidth = Math.max(2.6, l * 0.045);
            ctx.beginPath();
            ctx.moveTo(-l * 0.34, sy);
            ctx.quadraticCurveTo(0, sy - h * 0.06, l * 0.32, sy + h * 0.04);
            ctx.stroke();

            ctx.strokeStyle = "#38bdf8";
            ctx.lineWidth = Math.max(1.5, l * 0.028);
            ctx.stroke();
          }
          break;
        }
        case "boxfish": {
          for (let i = 0; i < 9; i++) {
            const dx = Math.sin(i * 1.9) * l * 0.26;
            const dy = Math.cos(i * 2.4) * h * 0.26;
            ctx.fillStyle = "#09090b";
            ctx.beginPath();
            ctx.arc(dx, dy, l * 0.034, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = "#ffffff";
            ctx.beginPath();
            ctx.arc(dx, dy, l * 0.015, 0, Math.PI * 2);
            ctx.fill();
          }
          break;
        }
        case "puffer": {
          ctx.fillStyle = "#1e293b";
          for (let i = 0; i < 14; i++) {
            const dx = Math.sin(i * 2.1) * l * 0.3;
            const dy = Math.cos(i * 1.7) * h * 0.32;
            ctx.beginPath();
            ctx.arc(dx, dy, l * 0.022, 0, Math.PI * 2);
            ctx.fill();
          }
          // Tiny protective prickles
          ctx.strokeStyle = "#f8fafc";
          ctx.lineWidth = 1.2;
          for (let i = -3; i <= 3; i++) {
            const sx = i * l * 0.09;
            ctx.beginPath();
            ctx.moveTo(sx, h * 0.44);
            ctx.lineTo(sx - l * 0.02, h * 0.56);
            ctx.stroke();
          }
          break;
        }
        case "regal_angelfish": {
          // Alternating cobalt blue & bright orange stripes edged in white
          for (let i = -3; i <= 3; i++) {
            const sx = i * l * 0.095;
            ctx.strokeStyle = "#ffffff";
            ctx.lineWidth = Math.max(2.5, l * 0.05);
            ctx.beginPath();
            ctx.moveTo(sx, -h * 0.38);
            ctx.quadraticCurveTo(sx - l * 0.05, 0, sx, h * 0.38);
            ctx.stroke();

            ctx.strokeStyle = i % 2 === 0 ? "#2563eb" : "#ea580c";
            ctx.lineWidth = Math.max(1.8, l * 0.034);
            ctx.stroke();
          }
          break;
        }
        case "moorish_idol": {
          // 2 dramatic vertical black bands + yellow snout saddle
          ctx.fillStyle = "#09090b";
          ctx.beginPath();
          ctx.ellipse(l * 0.16, 0, l * 0.09, h * 0.46, 0.15, 0, Math.PI * 2);
          ctx.fill();
          ctx.beginPath();
          ctx.ellipse(-l * 0.18, 0, l * 0.08, h * 0.44, 0.1, 0, Math.PI * 2);
          ctx.fill();
          // Golden snout saddle
          ctx.fillStyle = "#facc15";
          ctx.beginPath();
          ctx.ellipse(l * 0.38, -h * 0.05, l * 0.07, h * 0.09, 0, 0, Math.PI * 2);
          ctx.fill();
          break;
        }
        case "powderblue": {
          // Black face mask + crisp white throat bib + yellow scalpel spine
          ctx.fillStyle = "#09090b";
          ctx.beginPath();
          ctx.moveTo(l * 0.22, -h * 0.42);
          ctx.quadraticCurveTo(l * 0.48, -h * 0.12, l * 0.42, h * 0.14);
          ctx.quadraticCurveTo(l * 0.24, h * 0.06, l * 0.2, -h * 0.42);
          ctx.closePath();
          ctx.fill();

          ctx.fillStyle = "#ffffff";
          ctx.beginPath();
          ctx.ellipse(l * 0.28, h * 0.22, l * 0.1, h * 0.1, 0.3, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = "#facc15";
          ctx.beginPath();
          ctx.ellipse(-l * 0.34, 0, l * 0.045, h * 0.06, 0, 0, Math.PI * 2);
          ctx.fill();
          break;
        }
        case "parrotfish": {
          // Emerald scale shimmer + pink facial markings & dorsal trim
          ctx.strokeStyle = "#ec4899";
          ctx.lineWidth = Math.max(1.5, l * 0.02);
          ctx.beginPath();
          ctx.moveTo(-l * 0.34, -h * 0.38);
          ctx.quadraticCurveTo(0, -h * 0.52, l * 0.26, -h * 0.32);
          ctx.stroke();

          ctx.strokeStyle = "rgba(167, 243, 208, 0.55)";
          ctx.lineWidth = 1;
          for (let gx = -2; gx <= 1; gx++) {
            for (let gy = -1; gy <= 1; gy++) {
              ctx.beginPath();
              ctx.arc(gx * l * 0.1, gy * h * 0.18, l * 0.055, -Math.PI * 0.4, Math.PI * 0.4);
              ctx.stroke();
            }
          }
          break;
        }
        case "triggerfish": {
          // Picasso diagonal black, turquoise, and yellow bands + dark peduncle wedge
          ctx.fillStyle = "#09090b";
          ctx.beginPath();
          ctx.ellipse(l * 0.12, -h * 0.12, l * 0.06, h * 0.34, 0.55, 0, Math.PI * 2);
          ctx.fill();

          ctx.strokeStyle = "#38bdf8";
          ctx.lineWidth = Math.max(1.8, l * 0.025);
          ctx.beginPath();
          ctx.moveTo(l * 0.2, -h * 0.28);
          ctx.lineTo(-l * 0.08, h * 0.42);
          ctx.moveTo(l * 0.08, -h * 0.08);
          ctx.lineTo(-l * 0.22, h * 0.42);
          ctx.stroke();

          // Black tail wedge
          ctx.fillStyle = "#09090b";
          ctx.beginPath();
          ctx.moveTo(-l * 0.22, 0);
          ctx.lineTo(-l * 0.44, -h * 0.24);
          ctx.lineTo(-l * 0.44, h * 0.24);
          ctx.closePath();
          ctx.fill();
          break;
        }
        case "sailfin_tang": {
          ctx.strokeStyle = "#f59e0b";
          ctx.lineWidth = Math.max(1.6, l * 0.026);
          for (let i = -3; i <= 2; i++) {
            const sx = i * l * 0.09;
            ctx.beginPath();
            ctx.moveTo(sx, -h * 0.4);
            ctx.lineTo(sx - l * 0.02, h * 0.4);
            ctx.stroke();
          }
          // Fine orange head speckles
          ctx.fillStyle = "#f97316";
          for (let i = 0; i < 6; i++) {
            ctx.beginPath();
            ctx.arc(l * (0.24 + (i % 3) * 0.05), -h * 0.12 + Math.floor(i / 3) * h * 0.18, l * 0.014, 0, Math.PI * 2);
            ctx.fill();
          }
          break;
        }
        case "lionfish": {
          // Maroon & cream zebra bars
          ctx.fillStyle = "#fef2f2";
          for (let i = 0; i < 6; i++) {
            const sx = l * (0.28 - i * 0.11);
            ctx.fillRect(sx, -h * 0.42, l * 0.028, h * 0.84);
          }
          break;
        }
        case "sweetlips": {
          // Crisp white racing stripes + thick canary yellow lips
          ctx.strokeStyle = "#ffffff";
          ctx.lineWidth = Math.max(2, l * 0.045);
          for (let i = 0; i < 3; i++) {
            const sy = -h * 0.24 + i * h * 0.16;
            ctx.beginPath();
            ctx.moveTo(-l * 0.36, sy);
            ctx.quadraticCurveTo(0, sy - h * 0.05, l * 0.32, sy + h * 0.05);
            ctx.stroke();
          }
          ctx.fillStyle = "#facc15";
          ctx.beginPath();
          ctx.ellipse(l * 0.44, h * 0.06, l * 0.055, h * 0.1, 0, 0, Math.PI * 2);
          ctx.fill();
          break;
        }
        case "emperor_angelfish": {
          ctx.strokeStyle = "#facc15";
          ctx.lineWidth = Math.max(1.5, l * 0.02);
          for (let i = 0; i < 10; i++) {
            const sy = -h * 0.38 + i * (h * 0.082);
            ctx.beginPath();
            ctx.moveTo(-l * 0.34, sy);
            ctx.quadraticCurveTo(0, sy - h * 0.06, l * 0.28, sy - h * 0.03);
            ctx.stroke();
          }
          // Cyan-rimmed dark mask & gill bar
          ctx.fillStyle = "#09090b";
          ctx.beginPath();
          ctx.ellipse(l * 0.26, -h * 0.08, l * 0.06, h * 0.28, 0.25, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = "#38bdf8";
          ctx.lineWidth = Math.max(1, l * 0.012);
          ctx.stroke();
          break;
        }
        case "trevally": {
          // Metallic silver sheen + black gill spot
          ctx.fillStyle = "rgba(255, 255, 255, 0.35)";
          ctx.beginPath();
          ctx.ellipse(0, -h * 0.14, l * 0.34, h * 0.14, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "#0f172a";
          ctx.beginPath();
          ctx.arc(l * 0.18, -h * 0.06, l * 0.025, 0, Math.PI * 2);
          ctx.fill();
          break;
        }
        case "barracuda":
        case "boss_barracuda": {
          // Dark vertical tiger chevrons
          ctx.strokeStyle = pt === "boss_barracuda" ? "#451a03" : "#0f172a";
          ctx.lineWidth = Math.max(2, l * 0.024);
          for (let i = 0; i < 8; i++) {
            const sx = l * (0.14 - i * 0.075);
            ctx.beginPath();
            ctx.moveTo(sx, -h * 0.36);
            ctx.lineTo(sx - l * 0.03, 0);
            ctx.lineTo(sx, h * 0.18);
            ctx.stroke();
          }
          if (pt === "boss_barracuda") {
            // Battle scars & gleaming Crown Shard embedded in brow
            ctx.strokeStyle = "#fca5a5";
            ctx.lineWidth = 2.5;
            ctx.beginPath();
            ctx.moveTo(l * 0.08, -h * 0.12);
            ctx.lineTo(-l * 0.08, h * 0.14);
            ctx.stroke();
          }
          break;
        }
        case "grouper": {
          ctx.fillStyle = "rgba(41, 37, 36, 0.55)";
          for (let i = 0; i < 12; i++) {
            const dx = Math.sin(i * 1.7) * l * 0.3;
            const dy = Math.cos(i * 2.3) * h * 0.25;
            ctx.beginPath();
            ctx.arc(dx, dy, l * 0.032, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.fillStyle = "rgba(255, 255, 255, 0.35)";
          for (let i = 0; i < 8; i++) {
            ctx.beginPath();
            ctx.arc(Math.cos(i * 2.5) * l * 0.25, Math.sin(i * 1.9) * h * 0.22, l * 0.012, 0, Math.PI * 2);
            ctx.fill();
          }
          break;
        }
        case "tuna": {
          // Bright golden lateral stripe + pale vertical bars on silver flank
          ctx.strokeStyle = "#facc15";
          ctx.lineWidth = Math.max(2, l * 0.024);
          ctx.beginPath();
          ctx.moveTo(-l * 0.36, 0);
          ctx.quadraticCurveTo(0, -h * 0.12, l * 0.26, -h * 0.06);
          ctx.stroke();
          break;
        }
        case "humphead_wrasse": {
          // Turquoise vertical scale lines + facial labyrinth scribbles
          ctx.strokeStyle = "#5eead4";
          ctx.lineWidth = Math.max(1.2, l * 0.012);
          for (let i = -3; i <= 1; i++) {
            const sx = i * l * 0.085;
            ctx.beginPath();
            ctx.moveTo(sx, -h * 0.32);
            ctx.lineTo(sx, h * 0.32);
            ctx.stroke();
          }
          // Cheek labyrinth lines
          ctx.beginPath();
          ctx.moveTo(l * 0.18, -h * 0.05);
          ctx.quadraticCurveTo(l * 0.28, -h * 0.15, l * 0.35, h * 0.05);
          ctx.stroke();
          break;
        }
        case "shark_blacktip":
        case "shark_whitetip":
        case "shark_grey": {
          // 5 crisp curved gill slits
          ctx.strokeStyle = "rgba(15, 23, 42, 0.65)";
          ctx.lineWidth = Math.max(1.4, l * 0.01);
          for (let g = 0; g < 5; g++) {
            const gx = l * (0.21 - g * 0.025);
            ctx.beginPath();
            ctx.moveTo(gx, -h * 0.18);
            ctx.quadraticCurveTo(gx - l * 0.01, 0, gx, h * 0.16);
            ctx.stroke();
          }
          break;
        }
        case "whale_shark": {
          // Checkerboard grid of pale stripes and glowing white spots
          ctx.strokeStyle = "rgba(255, 255, 255, 0.22)";
          ctx.lineWidth = 1.5;
          for (let gx = -3; gx <= 2; gx++) {
            const sx = gx * l * 0.085;
            ctx.beginPath();
            ctx.moveTo(sx, -h * 0.38);
            ctx.lineTo(sx, h * 0.28);
            ctx.stroke();
          }
          ctx.fillStyle = "#ffffff";
          for (let gx = -3; gx <= 3; gx++) {
            for (let gy = -2; gy <= 1; gy++) {
              ctx.beginPath();
              ctx.arc(gx * (l * 0.085) + l * 0.04, gy * (h * 0.16), l * 0.013, 0, Math.PI * 2);
              ctx.fill();
            }
          }
          break;
        }
      }
      ctx.restore();
    }

    static drawOperculumAndRim(ctx, l, h, sp) {
      const pt = sp.patternType;
      if (pt.startsWith("shark_") || pt === "whale_shark") return;
      ctx.save();
      // Subtle dorsal specular rim
      ctx.strokeStyle = "rgba(255, 255, 255, 0.24)";
      ctx.lineWidth = Math.max(1.2, l * 0.015);
      ctx.beginPath();
      ctx.moveTo(-l * 0.28, -h * 0.34);
      ctx.quadraticCurveTo(0, -h * 0.5, l * 0.26, -h * 0.3);
      ctx.stroke();

      // Gill curve arc
      ctx.strokeStyle = "rgba(0, 0, 0, 0.26)";
      ctx.lineWidth = Math.max(1, l * 0.014);
      ctx.beginPath();
      ctx.arc(l * 0.16, 0, h * 0.24, -Math.PI * 0.35, Math.PI * 0.4);
      ctx.stroke();
      ctx.restore();
    }

    static drawPectoralFin(ctx, l, h, phase, sp) {
      ctx.save();
      const pt = sp.patternType;
      const flutter = Math.sin(phase * 2.5) * 0.24;
      const px = l * 0.08;
      const py = h * 0.1;

      ctx.translate(px, py);
      ctx.rotate(flutter);

      if (pt === "lionfish") {
        // Fan-like plumed lionfish pectoral wing
        for (let r = 0; r < 6; r++) {
          ctx.strokeStyle = r % 2 === 0 ? "#fef2f2" : "#dc2626";
          ctx.lineWidth = Math.max(1.4, l * 0.02);
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.lineTo(-l * (0.28 - r * 0.03), h * (0.45 - r * 0.05));
          ctx.stroke();
        }
        ctx.restore();
        return;
      }

      ctx.fillStyle = sp.fin || "rgba(255, 255, 255, 0.7)";
      ctx.globalAlpha *= 0.85;
      ctx.strokeStyle = "rgba(255, 255, 255, 0.45)";
      ctx.lineWidth = 1;

      ctx.beginPath();
      ctx.moveTo(0, 0);
      if (pt.startsWith("shark_") || pt === "tuna" || pt === "trevally") {
        // Swept sickle pectoral fin
        ctx.quadraticCurveTo(-l * 0.08, h * 0.48, -l * 0.24, h * 0.65);
        ctx.quadraticCurveTo(-l * 0.16, h * 0.25, -l * 0.05, 0);
      } else {
        ctx.quadraticCurveTo(-l * 0.18, h * 0.35, -l * 0.04, h * 0.38);
        ctx.quadraticCurveTo(-l * 0.01, h * 0.14, 0, 0);
      }
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    static drawEye(ctx, l, h, lookDir, sp) {
      ctx.save();
      const pt = sp.patternType;
      const ex = l * (pt === "barracuda" || pt === "boss_barracuda" ? 0.3 : 0.32);
      const ey = -h * 0.12;
      const r = Math.max(3, Math.min(h * 0.14, l * 0.07));

      ctx.beginPath();
      ctx.arc(ex, ey, r, 0, Math.PI * 2);
      ctx.fillStyle = "#ffffff";
      ctx.fill();
      ctx.strokeStyle = "rgba(0, 0, 0, 0.28)";
      ctx.lineWidth = 1;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(ex + lookDir * r * 0.25, ey, r * 0.7, 0, Math.PI * 2);
      ctx.fillStyle =
        pt === "powderblue"
          ? "#38bdf8"
          : pt === "boss_barracuda"
          ? "#ef4444"
          : pt === "barracuda"
          ? "#eab308"
          : "#1e293b";
      ctx.fill();

      ctx.beginPath();
      ctx.arc(ex + lookDir * r * 0.3, ey, r * 0.44, 0, Math.PI * 2);
      ctx.fillStyle = "#09090b";
      ctx.fill();

      ctx.beginPath();
      ctx.arc(ex + r * 0.16, ey - r * 0.25, r * 0.24, 0, Math.PI * 2);
      ctx.fillStyle = "#ffffff";
      ctx.fill();

      ctx.restore();
    }

    static drawMouth(ctx, l, h, mouth, sp) {
      ctx.save();
      const pt = sp.patternType;
      const noseX = l * (pt === "barracuda" || pt === "boss_barracuda" ? 0.52 : 0.46);
      const noseY = pt.startsWith("shark_") ? h * 0.16 : h * 0.06;

      if (mouth > 0.05) {
        const m = Math.min(1, mouth);
        ctx.beginPath();
        ctx.moveTo(noseX, noseY);
        ctx.lineTo(l * 0.32, noseY - h * 0.22 * m);
        ctx.lineTo(l * 0.32, noseY + h * 0.22 * m);
        ctx.closePath();
        ctx.fillStyle = "#881337";
        ctx.fill();

        if (sp.tier >= 3 || pt === "barracuda" || pt === "boss_barracuda") {
          ctx.fillStyle = "#ffffff";
          for (let i = 0; i < 4; i++) {
            const tx = l * 0.34 + i * (l * 0.036);
            ctx.beginPath();
            ctx.moveTo(tx, noseY - h * 0.18 * m);
            ctx.lineTo(tx + l * 0.015, noseY - h * 0.03 * m);
            ctx.lineTo(tx + l * 0.03, noseY - h * 0.18 * m);
            ctx.fill();
          }
        }
      } else {
        ctx.beginPath();
        ctx.moveTo(noseX, noseY);
        ctx.lineTo(l * 0.38, noseY + h * 0.04);
        ctx.strokeStyle = pt === "parrotfish" ? "#f8fafc" : "rgba(0, 0, 0, 0.45)";
        ctx.lineWidth = Math.max(1.5, l * 0.018);
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  // --- LUSH MALDIVES CORAL REEF BACKGROUND RENDERER ---
  class ReefBackgroundRenderer {
    static draw(ctx, themeIdx, vw, vh, time, floorY, bubbles, playerPos, isDark) {
      const theme = THEMES[themeIdx % THEMES.length];

      // 1. Multi-stop Oceanic Water Gradient
      const waterGrad = ctx.createLinearGradient(0, 0, 0, vh);
      waterGrad.addColorStop(0, theme.top);
      waterGrad.addColorStop(0.55, theme.mid);
      waterGrad.addColorStop(1, theme.bot);
      ctx.fillStyle = waterGrad;
      ctx.fillRect(0, 0, vw, vh);

      // 2. Shimmering Ocean Surface Wave & Snell's Window Refraction
      if (!isDark) {
        ctx.save();
        const surfGrad = ctx.createLinearGradient(0, 0, 0, 95);
        surfGrad.addColorStop(0, "rgba(224, 242, 254, 0.28)");
        surfGrad.addColorStop(1, "rgba(224, 242, 254, 0)");
        ctx.fillStyle = surfGrad;
        ctx.fillRect(0, 0, vw, 95);

        ctx.strokeStyle = "rgba(255, 255, 255, 0.22)";
        ctx.lineWidth = 2;
        ctx.beginPath();
        for (let x = 0; x <= vw; x += 40) {
          const sy = 78 + Math.sin(x * 0.016 + time * 2.2) * 5 + Math.cos(x * 0.04 - time * 1.5) * 3;
          if (x === 0) ctx.moveTo(x, sy);
          else ctx.lineTo(x, sy);
        }
        ctx.stroke();
        ctx.restore();
      }

      // 3. Volumetric Sunbeams / God Rays
      if (!isDark) {
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        const numRays = 7;
        for (let i = 0; i < numRays; i++) {
          const rayOffset = (i / numRays) * vw + Math.sin(time * 0.35 + i) * 55;
          const rayWidth = 65 + Math.sin(time * 0.7 + i * 2) * 24;
          const rayGrad = ctx.createLinearGradient(rayOffset, 0, rayOffset - 130, vh);
          rayGrad.addColorStop(0, "rgba(255, 255, 255, 0.16)");
          rayGrad.addColorStop(0.55, "rgba(56, 189, 248, 0.07)");
          rayGrad.addColorStop(1, "rgba(255, 255, 255, 0)");

          ctx.beginPath();
          ctx.moveTo(rayOffset, 0);
          ctx.lineTo(rayOffset + rayWidth, 0);
          ctx.lineTo(rayOffset - 130 + rayWidth * 1.85, vh);
          ctx.lineTo(rayOffset - 130, vh);
          ctx.closePath();
          ctx.fillStyle = rayGrad;
          ctx.fill();
        }
        ctx.restore();
      }

      // 4. Distant Coral Atoll Cliffs + Theme Landmarks + Silhouette Fish School
      this.drawDistantLayer(ctx, themeIdx % THEMES.length, vw, vh, floorY, time, isDark);

      // 5. Drifting Marine Snow / Bioluminescent Plankton Motes
      this.drawPlanktonMotes(ctx, vw, vh, time, isDark);

      // 6. Detailed Maldivian Coral Formations along Seabed
      this.drawCorals(ctx, theme, vw, vh, floorY, time, isDark);

      // 7. Undulating Fine Coral Sand Dunes with Caustic Ripples & Pebbles
      this.drawSeafloor(ctx, theme, vw, vh, floorY, time);

      // 8. Swaying Ribbon Seagrass / Kelp Blades
      this.drawSeagrass(ctx, theme, vw, floorY, time);

      // 9. Specular Shimmering Air Bubbles
      this.drawBubbles(ctx, bubbles, vw, vh, time);
    }

    static drawDistantLayer(ctx, themeIdx, vw, vh, floorY, time, isDark) {
      ctx.save();

      // Far coral atoll shelf ridge
      ctx.fillStyle = isDark ? "rgba(2, 6, 23, 0.5)" : "rgba(0, 20, 45, 0.22)";
      ctx.beginPath();
      ctx.moveTo(0, vh);
      for (let x = 0; x <= vw; x += 60) {
        const y = floorY - 115 + Math.sin(x * 0.006 + 1) * 42 + Math.cos(x * 0.019) * 18;
        ctx.lineTo(x, y);
      }
      ctx.lineTo(vw, vh);
      ctx.closePath();
      ctx.fill();

      // Theme-specific atmospheric landmarks
      if (themeIdx === 1) {
        // Wreck Bay: Tilted sunken cargo hull silhouette
        ctx.save();
        ctx.translate(vw * 0.72, floorY - 40);
        ctx.rotate(-0.18);
        ctx.fillStyle = "rgba(15, 23, 42, 0.34)";
        ctx.beginPath();
        ctx.moveTo(-180, 40);
        ctx.lineTo(-140, -60);
        ctx.lineTo(140, -45);
        ctx.lineTo(175, 45);
        ctx.closePath();
        ctx.fill();
        // Mast & portholes
        ctx.fillRect(-35, -135, 10, 85);
        ctx.fillRect(-65, -110, 70, 6);
        ctx.fillStyle = "rgba(250, 204, 21, 0.16)";
        for (let p = -2; p <= 2; p++) {
          ctx.beginPath();
          ctx.arc(p * 42, -14, 7, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      } else if (themeIdx === 2) {
        // Blue Hollow: Limestone cavern stalactite ceiling arches
        ctx.fillStyle = "rgba(2, 6, 23, 0.36)";
        ctx.beginPath();
        ctx.moveTo(0, 0);
        for (let x = 0; x <= vw; x += 80) {
          const sy = 90 + Math.abs(Math.sin(x * 0.012)) * 75 + Math.cos(x * 0.03) * 20;
          ctx.lineTo(x, sy);
        }
        ctx.lineTo(vw, 0);
        ctx.closePath();
        ctx.fill();
      } else if (themeIdx === 3) {
        // Midnight Trench: Hydrothermal abyssal spires with faint cyan glow
        for (let i = 0; i < 3; i++) {
          const vx = vw * (0.22 + i * 0.28);
          const vy = floorY - 25;
          const vGlow = ctx.createRadialGradient(vx, vy - 55, 4, vx, vy - 55, 85);
          vGlow.addColorStop(0, "rgba(56, 189, 248, 0.18)");
          vGlow.addColorStop(1, "rgba(56, 189, 248, 0)");
          ctx.fillStyle = vGlow;
          ctx.beginPath();
          ctx.arc(vx, vy - 55, 85, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = "rgba(15, 23, 42, 0.7)";
          ctx.beginPath();
          ctx.moveTo(vx - 32, floorY + 10);
          ctx.lineTo(vx - 10, vy - 58);
          ctx.lineTo(vx + 10, vy - 58);
          ctx.lineTo(vx + 32, floorY + 10);
          ctx.closePath();
          ctx.fill();
        }
      }

      // Tiny peaceful distant reef fish school silhouettes
      if (!isDark) {
        ctx.fillStyle = "rgba(255, 255, 255, 0.14)";
        for (let s = 0; s < 10; s++) {
          const sx = ((time * 28 + s * 46) % (vw + 160)) - 80;
          const sy = 155 + Math.sin(s * 1.4 + time * 1.5) * 18 + (s % 3) * 16;
          ctx.beginPath();
          ctx.ellipse(sx, sy, 6, 2.5, 0, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();
    }

    static drawPlanktonMotes(ctx, vw, vh, time, isDark) {
      ctx.save();
      for (let i = 0; i < 28; i++) {
        const px = ((i * 193 + time * (8 + (i % 4) * 3)) % (vw + 40)) - 20;
        const py = ((i * 97 + Math.sin(time * 0.7 + i) * 30) % (vh - 100)) + 80;
        const alpha = (0.18 + Math.sin(time * 2 + i) * 0.1) * (isDark ? 1.6 : 1);
        ctx.fillStyle = isDark ? `rgba(103, 232, 249, ${alpha})` : `rgba(255, 255, 255, ${alpha})`;
        ctx.beginPath();
        ctx.arc(px, py, 1.5 + (i % 3) * 0.7, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    static drawCorals(ctx, theme, vw, vh, floorY, time, isDark) {
      ctx.save();
      const numFormations = Math.floor(vw / 115);

      for (let i = 0; i <= numFormations; i++) {
        const cx = i * 120 + 38;
        const cy = floorY - 8;
        const coralType = i % 6;

        switch (coralType) {
          case 0:
            this.drawBranchingCoral(ctx, cx, cy, 78, theme.coral1, time + i, isDark);
            break;
          case 1:
            this.drawBrainCoral(ctx, cx, cy, 38, theme.sandShadow, theme.coral2);
            break;
          case 2:
            this.drawSeaAnemone(ctx, cx, cy, 24, theme.coral1, time + i * 0.5);
            break;
          case 3:
            this.drawSeaFan(ctx, cx, cy, 88, theme.coral2, time + i);
            break;
          case 4:
            this.drawTableCoral(ctx, cx, cy, 52, theme.coral1, theme.mid);
            break;
          case 5:
            this.drawTubeSponges(ctx, cx, cy, 56, theme.coral2, time + i);
            break;
        }
      }
      ctx.restore();
    }

    static drawBranchingCoral(ctx, x, y, height, color, time, isDark) {
      ctx.save();
      ctx.strokeStyle = color;
      ctx.lineCap = "round";
      ctx.lineWidth = 8;

      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x, y - height * 0.42);
      ctx.stroke();

      const branches = [-0.68, -0.32, 0.14, 0.58];
      branches.forEach((ang, idx) => {
        const sway = Math.sin(time + idx) * 0.04;
        const len = height * (0.55 + (idx % 2) * 0.22);
        const bx = x + Math.sin(ang + sway) * len;
        const by = y - height * 0.42 - Math.cos(ang + sway) * len;

        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(x, y - height * 0.42);
        ctx.lineTo(bx, by);
        ctx.stroke();

        ctx.fillStyle = isDark ? "#c4b5fd" : "#fbcfe8";
        ctx.beginPath();
        ctx.arc(bx, by, 4, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.restore();
    }

    static drawBrainCoral(ctx, x, y, radius, color, rim) {
      ctx.save();
      const grad = ctx.createRadialGradient(x - radius * 0.2, y - radius * 0.6, radius * 0.15, x, y - radius * 0.4, radius);
      grad.addColorStop(0, rim);
      grad.addColorStop(1, color);

      ctx.beginPath();
      ctx.arc(x, y - radius * 0.36, radius, Math.PI * 0.92, Math.PI * 2.08);
      ctx.fillStyle = grad;
      ctx.fill();

      ctx.strokeStyle = "rgba(0, 0, 0, 0.35)";
      ctx.lineWidth = 2.2;
      for (let i = 0; i < 5; i++) {
        const r = radius * (0.32 + i * 0.14);
        ctx.beginPath();
        ctx.arc(x, y - radius * 0.36, r, Math.PI * (1.06 + (i % 2) * 0.1), Math.PI * (1.94 - (i % 2) * 0.1));
        ctx.stroke();
      }
      ctx.restore();
    }

    static drawSeaAnemone(ctx, x, y, radius, color, time) {
      ctx.save();
      ctx.fillStyle = "#881337";
      ctx.beginPath();
      ctx.ellipse(x, y - 4, radius * 0.85, radius * 0.36, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.lineWidth = 3.2;
      ctx.strokeStyle = color || "rgba(244, 63, 94, 0.85)";
      for (let i = 0; i < 16; i++) {
        const spread = (i / 16 - 0.5) * radius * 1.85;
        const sway = Math.sin(time * 2.1 + i * 0.4) * 11;
        const tx = x + spread + sway;
        const ty = y - radius * 1.5 - Math.cos(i * 0.4) * 8;

        ctx.beginPath();
        ctx.moveTo(x + spread * 0.5, y - 6);
        ctx.quadraticCurveTo(x + spread * 0.8 + sway * 0.5, y - radius * 0.8, tx, ty);
        ctx.stroke();

        ctx.fillStyle = "#fbcfe8";
        ctx.beginPath();
        ctx.arc(tx, ty, 3.2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    static drawSeaFan(ctx, x, y, height, color, time) {
      ctx.save();
      const sway = Math.sin(time * 1.4) * 6;
      ctx.strokeStyle = color;
      ctx.lineWidth = 3;

      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo(x + sway * 0.5, y - height * 0.4, x + sway, y - height);
      ctx.stroke();

      ctx.lineWidth = 1.2;
      ctx.strokeStyle = "rgba(255, 255, 255, 0.42)";
      for (let i = 1; i <= 6; i++) {
        const hy = y - (height / 7) * i;
        const span = Math.sin((i / 7) * Math.PI) * (height * 0.46);
        ctx.beginPath();
        ctx.moveTo(x + sway * (i / 7) - span, hy);
        ctx.lineTo(x + sway * (i / 7) + span, hy);
        ctx.stroke();
      }
      ctx.restore();
    }

    static drawTableCoral(ctx, x, y, radius, rimColor, baseColor) {
      ctx.save();
      ctx.fillStyle = "#334155";
      ctx.fillRect(x - 6, y - radius * 0.82, 12, radius * 0.82);

      for (let t = 0; t < 3; t++) {
        const py = y - radius * (0.76 + t * 0.24);
        const pr = radius * (1 - t * 0.18);
        ctx.fillStyle = baseColor;
        ctx.beginPath();
        ctx.ellipse(x, py, pr, pr * 0.22, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = rimColor;
        ctx.lineWidth = 1.8;
        ctx.stroke();
      }
      ctx.restore();
    }

    static drawTubeSponges(ctx, x, y, height, color, time) {
      ctx.save();
      const offsets = [-12, 0, 14];
      const scales = [0.72, 1.0, 0.84];
      for (let i = 0; i < 3; i++) {
        const sx = x + offsets[i];
        const sh = height * scales[i];
        const sway = Math.sin(time * 1.2 + i) * 3;
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.moveTo(sx - 6, y);
        ctx.lineTo(sx - 7 + sway, y - sh);
        ctx.lineTo(sx + 7 + sway, y - sh);
        ctx.lineTo(sx + 6, y);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = "#09090b";
        ctx.beginPath();
        ctx.ellipse(sx + sway, y - sh, 6, 2.5, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    static drawSeafloor(ctx, theme, vw, vh, floorY, time) {
      ctx.save();
      const sandGrad = ctx.createLinearGradient(0, floorY - 12, 0, vh);
      sandGrad.addColorStop(0, theme.sand);
      sandGrad.addColorStop(1, theme.sandShadow);
      ctx.fillStyle = sandGrad;

      ctx.beginPath();
      ctx.moveTo(0, vh);
      ctx.lineTo(0, floorY);

      for (let x = 0; x <= vw; x += 36) {
        const dy = Math.sin(x * 0.005 + 0.5) * 14 + Math.sin(x * 0.02) * 5;
        ctx.lineTo(x, floorY + dy);
      }
      ctx.lineTo(vw, vh);
      ctx.closePath();
      ctx.fill();

      // Subtle seabed pebbles & coral rubble
      ctx.fillStyle = "rgba(0, 0, 0, 0.14)";
      for (let i = 0; i < 18; i++) {
        const px = (i * 79 + 22) % vw;
        const py = floorY + 14 + ((i * 23) % 18);
        ctx.beginPath();
        ctx.ellipse(px, py, 5 + (i % 4) * 2, 2.5 + (i % 2), 0.2, 0, Math.PI * 2);
        ctx.fill();
      }

      // Caustic illumination ripples dancing on sand
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      ctx.strokeStyle = theme.causticColor;
      ctx.lineWidth = 2.4;
      for (let i = 0; i < 4; i++) {
        ctx.beginPath();
        for (let x = 0; x <= vw; x += 55) {
          const cy = floorY + 10 + i * 9 + Math.sin(x * 0.03 + time * 1.5 + i) * 5;
          if (x === 0) ctx.moveTo(x, cy);
          else ctx.lineTo(x, cy);
        }
        ctx.stroke();
      }
      ctx.restore();
      ctx.restore();
    }

    static drawSeagrass(ctx, theme, vw, floorY, time) {
      ctx.save();
      ctx.fillStyle = theme.kelp;
      const numBlades = Math.floor(vw / 44);

      for (let i = 0; i < numBlades; i++) {
        const bx = i * 44 + ((i * 17) % 28);
        const by = floorY + 16;
        const bladeHeight = 125 + ((i * 37) % 95);
        const sway = Math.sin(time * 1.8 + i * 0.6) * 32;

        ctx.beginPath();
        ctx.moveTo(bx - 3, by);
        ctx.quadraticCurveTo(bx + sway * 0.4, by - bladeHeight * 0.5, bx + sway, by - bladeHeight);
        ctx.quadraticCurveTo(bx + sway * 0.4 + 4, by - bladeHeight * 0.5, bx + 3, by);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    }

    static drawBubbles(ctx, bubbles, vw, vh, time) {
      ctx.save();
      for (const b of bubbles) {
        b.y -= 0.8 + b.z * 0.3;
        b.x += Math.sin(time * 2 + b.y * 0.02) * 0.4;
        if (b.y < -30) {
          b.y = vh + 30;
          b.x = Math.random() * vw;
        }

        ctx.beginPath();
        ctx.arc(b.x, b.y, b.z, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(255, 255, 255, 0.16)";
        ctx.fill();
        ctx.strokeStyle = "rgba(255, 255, 255, 0.45)";
        ctx.lineWidth = 1;
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(b.x - b.z * 0.35, b.y - b.z * 0.35, Math.max(1, b.z * 0.25), 0, Math.PI * 2);
        ctx.fillStyle = "#ffffff";
        ctx.fill();
      }
      ctx.restore();
    }
  }

  // Export modules to window for game engine initialization
  window.ReefConfig = { SAVE_KEY, N_LEVELS, N_BOARD, SPECIES_COUNT };
  window.ReefSound = new SoundSystem();
  window.ReefSave = { load: loadSave, save: saveGame, pushScore: pushScore };
  window.ReefSpecies = SPECIES;
  window.ReefHeroes = HEROES;
  window.ReefLevels = LEVELS;
  window.ReefThemes = THEMES;
  window.FishRenderer = FishRenderer;
  window.ReefBackgroundRenderer = ReefBackgroundRenderer;
})();
