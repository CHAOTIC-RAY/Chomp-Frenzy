# CHOMP! — Performance Optimization & Rust WebAssembly Overhaul (Beta Changes)

This document details all optimizations, architectural changes, and Rust WebAssembly engine expansions implemented to achieve smooth 60 FPS gameplay on low-end and older mobile devices.

---

## 1. Executive Summary

Previous versions experienced frame drops, micro-stutters, and garbage collection pauses on mobile devices due to three major bottlenecks:
1. **CPU Polygon Triangulation on Every Frame**: `Phaser.Graphics.clear()` with repetitive `.fillCircle()`, `.strokeCircle()`, and `.fillPath()` calls forced Phaser's internal `earcut` triangulator to regenerate WebGL vertex and index buffers every single frame (e.g. for shield bubbles, clams, chests, ink overlays, and bioluminescent corals).
2. **Text Font Re-rasterization & GPU Texture Re-upload**: Calling `Phaser.Text.setText()` and `.setColor()` every frame forced browser Canvas2D re-rendering and synchronous WebGL texture re-uploads, causing GC thrashing on mobile browsers.
3. **Mid-Gameplay Texture Atlas Expansion**: Uncached procedural fish variants forced dynamic expansion of the fish atlas texture mid-level via `canvasTex.refresh()`, stalling the main render thread.

To eliminate these issues, we expanded the **Rust WebAssembly engine (`rust/chomp_engine`)** with an analytical software rasterizer, moved world physics and entity batch simulations into WebAssembly, replaced dynamic Graphics with GPU-batched sprites using pre-baked anti-aliased textures, and added dirty-checking to the HUD.

---

## 2. Rust WebAssembly Engine (`rust/chomp_engine`)

The compiled WASM binary is prebuilt and bundled at `assets/wasm/chomp_engine.wasm` (103 KB), with instant compilation supported via `cargo build --manifest-path rust/chomp_engine/Cargo.toml --target wasm32-unknown-unknown --release`.

### 2.1 Software Subpixel Anti-Aliased Rasterizer (`rust/chomp_engine/src/raster.rs`)
- Implemented a zero-allocation, subpixel anti-aliased 2D software rasterizer in pure Rust that outputs 32-bit RGBA pixel buffers directly into WASM linear memory.
- Provides mathematically crisp drawing primitives:
  - `fill_circle_aa`: Subpixel distance falloff for smooth circular bodies and auras.
  - `stroke_circle_aa`: Dual-cutoff anti-aliased circular strokes.
  - `fill_ellipse_aa`: Normalized elliptical distance testing.
  - `stroke_ellipse_aa`: Smooth elliptical rims and accents.
  - `draw_capsule_aa`: Rounded segment capsules for exclamation marks and needles.
  - `fill_poly_aa`: Convex and concave polygon rasterization via winding numbers.
  - `fill_rounded_rect_aa`: Signed distance field (SDF) rounded rectangles.
- Pre-bakes anti-aliased GPU textures on scene creation via `wasmEnsureFxTextures()`:
  - `fx_wasm_white_pearl`: 48×48 px cel-shaded White Growth Pearl with iridescent shadow crescent and highlight glint.
  - `fx_wasm_gold_pearl`: 48×48 px golden treasure pearl with dual-tone specular reflections.
  - `fx_wasm_glow_soft`: 64×64 px radial exponential soft glow halo for bioluminescence and treasure auras.
  - `fx_wasm_shield_bubble`: 96×96 px translucent shield bubble with aqua rim and specular sheen.
  - `fx_wasm_ink_blotch`: 96×96 px stylized Maldivian squid ink splat with cartoon gloss highlight.
  - `fx_wasm_chest_warn`: 48×48 px danger badge with bold exclamation mark and warning star.
  - `fx_wasm_snap_ring`: 96×96 px expanding shockwave snap ring.

### 2.2 Procedural Flora Pre-Baking
- Exposes `bake_flora_slot_rgba` to rasterize individual seabed flora items directly into pixel buffers, bypassing CPU triangulation during runtime rendering.

### 2.3 Batch Simulation & Physics Engine (`rust/chomp_engine/src/world.rs`)
- **Pearls Simulation (`step_pearls_batch`)**:
  - Simulates up to 48 pearls in a single WebAssembly call.
  - Calculates water surface and seabed bounding, water drag, vertical buoyancy, harmonic sway, magnet acceleration toward the player (enhanced by evolution perks), and collision collection flags.
- **Seabed Clams Simulation (`step_clams_batch`)**:
  - Simulates all seabed clams in WASM.
  - Handles state transitions (growing -> open -> closing), growth progress timing, pearl visibility, and player chomp reach detection.
- **Seabed Pearl Chests Simulation (`step_chests_batch`)**:
  - Simulates chest lifecycle states: `closed`, `open`, `telegraph` (jitter & rattle), and `snapping` (snap hit shockwave).
  - Calculates warning timers, snap grace periods, bonus collection, and player stun collision.
- **Player Movement Kinematics (`step_player_movement_wasm`)**:
  - Simulates velocity damping, water breach trajectory, air gravity, rotational spin, water re-entry splash dampening, and shock/stun jitter.
- **Boss Fight Simulation (`step_boss_wasm`)**:
  - Handles boss patrol movement, target leading, charge acceleration, arena boundary rebounds, and stun recovery.

---

## 3. Rendering & Graphics Overhaul (`ReefScene.ts`)

### 3.1 Replacement of Dynamic `Phaser.Graphics` with Sprite Transforms
1. **Pearl Shield Bubble**:
   - Replaced `this.shieldBubble.clear()` (which previously re-triangulated 4 arcs, circles, and strokes every frame) with `this.shieldBubbleImg` using the pre-baked `'fx_wasm_shield_bubble'` texture.
   - Now updates via lightweight `.setPosition()`, `.setScale()`, and `.setRotation()`.
2. **Seabed Clams**:
   - Removed `c.pearlGfx.clear()` and the associated 10+ dynamic vector operations per clam per frame.
   - Added `c.pearlSprite` using `'fx_wasm_white_pearl'`, updating scale and alpha with zero CPU geometry re-calculation.
3. **Seabed Pearl Chests**:
   - Removed dual dynamic Graphics objects (`glowGfx` and `pearlGfx`) per chest.
   - Added dedicated sprite handles: `glowImg` (`'fx_wasm_glow_soft'`), `pearlImg` (`'fx_wasm_gold_pearl'`), `warnImg` (`'fx_wasm_chest_warn'`), and `snapRingImg` (`'fx_wasm_snap_ring'`).
4. **Ink Splatter Overlay**:
   - Replaced dynamic `inkOverlayGfx.clear()` and 20 circle/ellipse triangulations per frame during ink blinding with an object pool of 5 `inkBlotchSprites` using `'fx_wasm_ink_blotch'`.
5. **Bioluminescent Seabed Corals**:
   - Replaced `biolumeCoralsGfx.clear()` and 24 circle triangulations per frame with an array of 12 pooled `biolumeCoralSprites` using `'fx_wasm_glow_soft'`.
6. **Player Evolution Crests/Auras**:
   - Guarded `updatePlayerEvoVisuals` with a `playerEvoActive` state tracker to prevent calling `.clear()` on inactive frames when the player is in the root form (90%+ of gameplay frames).

---

## 4. HUD Text Engine Optimization (`HudOverlay.ts`)

### 4.1 Dirty-Checking on All HUD Text Objects
In Phaser 3/4, calling `Text.setText()` or `Text.setColor()` creates a temporary Canvas2D element, renders the glyphs with font metrics, and synchronously uploads the resulting bitmap to the GPU as a new WebGL texture.

To eliminate this overhead:
- Implemented state cache properties in `HudOverlay`:
  - `lastScoreTextVal`, `lastPearlsTextVal`, `lastLivesVal`, `lastMaxHeartsVal`
  - `lastGrowthHeaderStr`, `lastGrowthColorStr`
  - `lastBossNameStr`, `lastBossHintStr`, `lastBossHintColor`
  - `lastChompTitleStr`, `lastChompTitleColor`, `lastChompSubStr`
  - `lastDashLabelStr`, `lastBreachBadgeStr`, `lastBreachBadgeColor`
  - `lastPowerupTextStr`, `lastPowerupColorStr`
- Text updates are only dispatched when the underlying value or formatting actually changes.
- Eliminates 15–20 Canvas2D re-renders and WebGL texture swaps per frame at 60 FPS.

---

## 5. Procedural Fish Atlas Prewarming & Zero-Stall Spawns

### 5.1 Prewarmed Biome Roster Cache
- In previous versions, procedural fish species were randomly selected from 138 variations. If a selected fish was not in the 12 prewarmed slots, Phaser would render it into the fish atlas canvas mid-game and invoke `canvasTex.refresh()`, triggering a 1024×1024 or 2048×2048 GPU texture upload that dropped frames.
- **Fix**:
  - `prewarmBiomeAtlas(levelId)` caches the prewarmed entries in `this.prewarmedBiomeRoster`.
  - In `spawnProceduralFish()`, on mobile or fast-performance mode, fish selections are sampled from `this.prewarmedBiomeRoster` matching the required tier.
  - This ensures 100% of runtime spawns hit pre-existing atlas coordinates with **zero mid-gameplay GPU texture uploads**.

---

## 6. Fish Visual Rig Optimization (`fishRig.ts`)

- In `RiggedFishVisual.applyAnimation`, daytime checks now disable `glowAura` visibility immediately when `nightFactor <= 0.05` instead of executing matrix transforms and alpha blending computations on every frame for all active NPC fish.

---

## 7. Zero-Copy WebAssembly Bridge (`wasmEngine.ts`)

- Pre-allocated Float32Array and Uint32Array views over the WASM linear memory:
  - `pearlsF32`, `pearlsU32`
  - `clamsF32`, `clamsU32`
  - `chestsF32`, `chestsU32`
  - `playerStateF32`, `playerOutKinF32`
  - `bossStateF32`
  - `rasterU8`
- Provides seamless fallbacks to pure TypeScript simulation if WebAssembly is unsupported in the client browser.
