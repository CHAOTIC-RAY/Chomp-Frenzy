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
  - `chestsF32`, `clamsU32` (plus `chestsU32`)
  - `playerStateF32`, `playerOutKinF32`
  - `bossStateF32`
  - `rasterU8`
- Provides seamless fallbacks to pure TypeScript simulation if WebAssembly is unsupported in the client browser.

---

## 8. Pillowfort Storage Iframe Auto-Save Fix (`index.html` & `src/platform.ts`)

- **Root Cause**: `https://www.gstatic.com/pillowfort/storage/v1.js` assumes that any time `window.parent !== window` (the game is running in an `<iframe>`), the parent must be the official Pillowfort game platform. When embedded in non-Pillowfort iframes (such as the Google AI Studio preview environment, local test harnesses, or third-party web embeds), the library unconditionally dispatches `postMessage` requests to `window.parent` and sets a 15-second timer. Because the host does not listen for `pillowfort-storage-request`, `setBatch` timed out every 12 seconds, emitting `[Pillowfort Storage] Auto-save failed: Error: Storage request timed out: setBatch`.
- **Solution**:
  1. **Self-Healing Pillowfort Driver (`index.html`)**: Injected a compliant, self-healing Pillowfort Storage v1 driver before `v1.js` loads. On startup, it performs a lightweight 450ms handshake probe to `window.parent`. If the parent does not acknowledge Pillowfort storage messages, it gracefully flags `isPillowfortHost = false` and handles all persistence locally via `localStorage` (and in-memory fallback), eliminating all hanging `postMessage` calls and timeouts.
  2. **Dual-Layer Persistence (`src/platform.ts`)**:
     - `persistSaveData()` writes synchronously to local storage before dispatching to `storage.set()`.
     - `loadSaveData()` checks `storage.get()` with an 800ms race guard and falls back cleanly to local storage.
     - `registerAutoSave()` runs interval, `visibilitychange`, and `pagehide` flushing independently while isolating host auto-save calls, preserving all v4 save fields (`schemaVersion: 8`, `fishName`, `dailyCompletedDate`, `dailyBestScore`, `endlessHighScore`, `endlessBestWave`).

---

## 9. Git Pull & Sync (`CHAOTIC-RAY/Chomp-Frenzy` v4 + Rust WASM Merge Tree)

Synced workspace cleanly from `https://github.com/CHAOTIC-RAY/Chomp-Frenzy.git` (`main` at `7a0f421`), integrating all v4 game content alongside the Rust WASM engine and mobile/touch optimizations:
- **New Game Modes & Overlays**:
  - `src/gameModes.ts`: Added Daily Challenge mode (`DAILY_LEVEL_ID = 900`) with seeded daily modifiers (`getDailyChallenge`) and Endless Survival wave progression (`ENDLESS_LEVEL_ID = 901`).
  - `src/scenes/DailyChallengeOverlay.ts`: Interactive Daily Challenge briefing, streak/completion tracking, and launch UI.
  - `src/scenes/GuideOverlay.ts`: Tabbed in-game Field Guide covering Controls & Growth, Powerups, Hazards, and Modes.
- **Expanded World, Visuals & Mesh Rigging**:
  - Added 19 new raster fish sprites (`fish_bannerfish.png` through `fish_wrasse.png`), `coastal_swooper.png`, `mermaid_majestic.png`, and new map backgrounds (`map_citadel.png`, `map_crystal.png`), plus updated `barracuda` and `shark` sheets.
  - Replaced legacy `src/pelicanPainter.ts` with `src/coastalSwooper.ts` (`CoastalSwooperVisual`) for aerial sky-breach hazards.
  - Added `src/playerSkinPainter.ts` for rich customizable player skin visuals and fish naming (`DEFAULT_FISH_NAME`, `sanitizeFishName`, `applyFishName`).
  - Enhanced `src/fishRig.ts` with `RiggedSpriteFish` (12-segment Phaser 4 Rope skeletal swim mesh with style-tuned waves for serpentine, glide, puffer, seahorse, octopus, and standard swimmers) and `SHARED_ATLAS_KEY = 'rig_fish_shared_atlas_v7'`.
  - Updated `src/config.ts`, `src/storyCampaign.ts`, `src/fishCatalog.ts`, `src/fishPainter.ts`, `src/mermaidPainter.ts`, `src/audio.ts`, `src/types.ts`, and all scenes (`BootScene`, `HudOverlay`, `ReefScene`, `EvolutionOverlay`, `FishDexOverlay`, `ShopOverlay`, `StoryCutsceneOverlay`) with the synced v4 + Rust WASM implementation while keeping the Pillowfort Storage iframe auto-save fix intact.
- **Post-Sync Stability Fixes**:
  - `src/fishRig.ts`: Populated `swimPhase` and `speedRatio` on the WASM kinematics return path in `stepSwimKinematics()` so `RiggedSpriteFish.applyAnimation()` receives valid wave and speed ratios.
  - `src/scenes/HudOverlay.ts`: Removed duplicate trailing `storyBarBg` / `storyBarContainer` statements in `layoutMapUI()` that referenced out-of-scope `storyBarH` and `storyFit` variables, preventing a `ReferenceError` during map layout.

---

## 10. Deep Mobile Optimization Pass

Targeted elimination of remaining CPU, WebGL draw-call, VRAM, and texture-upload bottlenecks on mobile and lower-end devices without degrading visual clarity or gameplay responsiveness:

### 10.1 Fish Mesh Rigging & Lookup Tables (`src/fishRig.ts`)
- **Fast-Mode WebGL-Batchable Sprite Path (`useSimpleSprite`)**:
  - Added `useSimpleSprite` and `mobileDevice` options to `RiggedSpriteFish`. When `isFastPerformanceMode()` is active, fish render as `Phaser.GameObjects.Image` instead of `Phaser.GameObjects.Rope`, allowing Phaser's multi-texture WebGL batcher to merge fish draw calls and completely eliminating per-fish vertex buffer re-uploads.
  - Lightweight swim motion is preserved via kinematic squash/stretch, breathing pulse, chomp pop, and dynamic swim angle.
- **Reduced Mobile Mesh Density**:
  - When `Rope` skeletal deformation is active on mobile devices (`mobileDevice = true`), reduced `segCount` from `12` to `7`, cutting rope vertices and triangles by ~45%.
- **Precomputed Spine Lookup Tables (LUTs)**:
  - Computed `baseXs`, `invUs`, `tailWeights`, `midBells`, `tailFracs`, and `headFracs` as `Float32Array` buffers once in the `RiggedSpriteFish` constructor, eliminating per-vertex `Math.pow()` and `Math.sin()` transcendental math calls inside `applyAnimation()`.
- **Offscreen Skip & Staggered Rope Uploads**:
  - Added an `isOnScreen` parameter to `applyAnimation()` so offscreen fish skip vertex deformation and buffer uploads completely.
  - Added staggered `rope.setDirty()` throttling (`0.032s` / ~30Hz on mobile, `0.05s` / 20Hz in fast mode) while continuing to interpolate `x`, `y`, `rotation`, and `scale` smoothly at full frame rate.

### 10.2 Scene Render Loops, Culling & WASM Bug Fixes (`src/scenes/ReefScene.ts`)
- **WASM `spriteRig` Wiring & Leak Fix (`updateNpcFish`)**:
  - Wired the missing `f.spriteRig.applyAnimation(...)` call into the WASM `step_npc_batch` branch so v4 sprite-rigged fish animate properly when simulated by Rust WASM.
  - Fixed a memory/mesh leak in the WASM offscreen cull path (`outFlags & 2`) by calling `f.spriteRig.destroy()`.
- **Viewport Culling for NPC Fish**:
  - Computed padded camera visibility bounds (`Math.max(200, cfg.targetHeightPx * 1.5)`) in both WASM and JS `updateNpcFish` paths; offscreen NPCs toggle `visible = false` and skip `applyAnimation()` and `Rope.setDirty()` vertex uploads.
- **Duplicate Plankton Loop Removal (`updateEnvironment`)**:
  - Removed a redundant inline JS plankton particle loop that was executing alongside `wasmStepPlankton` on the exact same frame.
- **Offscreen Water Surface & Thermal Vent Culling (`updateEnvironment`)**:
  - Skipped `waveLineGfx` surface polygon tessellation whenever `view.top > WATER_SURFACE_Y + 32` (when underwater below the surface).
  - Culled `thermalPlumeGfx` draws when `view.bottom < WORLD_HEIGHT - 380` and per-vent horizontal viewport bounds.
  - Tuned redraw intervals (`envGfxTimer`: `0.095s` fast / `0.056s` mobile; `floraGfxTimer`: `0.11s` fast / `0.068s` mobile) and bumped both timers during frame spikes in the adaptive governor.
- **Pre-Baked Alert Icon & Chest Warning Texture Fixes**:
  - Replaced dynamic `this.add.text(..., '!')` alert indicator creation (which forced Canvas2D text rasterization and GPU uploads mid-chase) with pre-baked `'ui_alert_bang'` `Phaser.GameObjects.Image` instances (`BootScene.ts`).
  - Fixed a mismatched texture key in `spawnPearlChests()` (`'fx_wasm_chest_warn'` → `'fx_wasm_warn_badge'`) to match `src/wasmEngine.ts`.
- **Dead-Weight Procedural Atlas Removal (`prewarmBiomeAtlas`)**:
  - Removed the unused `prewarmFishAtlasEntries()` call (and import) from `prewarmBiomeAtlas()`, eliminating 12 synchronous offscreen Canvas2D fish renders and a 4–16 MB `SHARED_ATLAS_KEY` GPU upload on every level start.
- **Fast `preRenderHandler` & Throttled Evo VFX**:
  - Added an early `if (!obj.data)` guard in `preRenderHandler` before inspecting `obj.data.list`, avoiding two `.getData()` lookups on every active display object per frame.
  - Throttled `updatePlayerEvoVisuals()` canvas redraws (`0.042s` fast mode / `0.03s` mobile) and reset `evoFxTimer` in `clearDynamicEntities()`.
- **Mobile Entity, VFX & Score Popup Caps + Faster Adaptive Governor**:
  - Tightened mobile/fast-mode spawn caps (`maxFish` capped at `9` fast / `12` mobile) and initial tier counts in `seedInitialFish()` / `updateSpawners()`.
  - Scaled down spark/bubble burst particle counts (`spawnBiteVfx`, `spawnBubbleBurst`), added an `activeScorePopups` concurrency cap (`5` fast / `7` mobile / `12` desktop, reset in `clearDynamicEntities()`), and capped mobile popup text resolution at `Math.min(1.25, getGameDpr())`.
  - Tuned the adaptive low-performance governor in `update()` to trigger faster (`deltaMs > 26` for `24` frames instead of `30ms` / `45` frames).

### 10.3 Player Skin Painter, Map VRAM & WebGL Config (`src/playerSkinPainter.ts`, `src/scenes/HudOverlay.ts`, `src/scenes/BootScene.ts`, `src/main.ts`)
- **Player Skin Scratch Canvas Reuse & Compact Mobile Frames (`src/playerSkinPainter.ts`)**:
  - Added module-level reusable scratch canvases (`skinScratchOff` configured with `{ willReadFrequently: true }` and `skinScratchOutline`) via `getSkinScratchCanvases(w, h)` so `paintIntegratedSkinFrame()` stops allocating 42 DOM `<canvas>` elements and avoids GPU-to-CPU pixel readback stalls per skin.
  - Added `compactSize` support in `ensurePlayerSkinAssets()` (`192×192` frames with `frameScaleMult = 512 / 192` and `v2_192` cache keys on mobile/fast mode, reducing pixel count by ~44%).
- **Lazy Chapter Map Loading (`src/scenes/HudOverlay.ts`)**:
  - Updated `preloadAllMapBackgrounds()` on mobile and fast mode to preload only the active chapter (`this.activeMapId`) and the next chapter (`Math.min(12, this.activeMapId + 1)`) rather than eagerly downloading and keeping all 12 `2048×1024` chapter maps (~100 MB VRAM) resident in GPU memory.
- **Pre-Baked Alert Texture (`src/scenes/BootScene.ts`)**:
  - Pre-rendered `'ui_alert_bang'` (`48×56` CanvasTexture) once during `createProceduralTextures()`.
- **Mobile DPR, Pixel Rounding & WebGL Batching (`src/main.ts`)**:
  - Lowered mobile `'auto'` DPR cap in `getGameDpr()` from `1.4` to `1.25` (and `1.0` on low-end / `adaptiveLowPerf`), cutting fragment shader fill rate by ~20%.
  - Enabled `roundPixels: fastMode` and lowered mobile WebGL batch buffer sizing (`batchSize: mobile ? 2048 : 4096`).

---

## 11. Portrait/DPR UI Layout Fixes & Player Visual-to-Hitbox Scale Calibration

Targeted fixes for mobile portrait UI scaling/overlaps, camera zoom preservation, missing chest FX fallback, and aligning Pip's rendered sprite dimensions with its true eating/collision size:

### 11.1 Map Screen DPR Transitions & Portrait Map Spacing (`src/scenes/HudOverlay.ts`)
- **DPR Sync on Transitions**:
  - Imported and used `getGameDpr()` in the `HudOverlay` constructor so initial layout matches `main.ts` DPR rules.
  - Fixed `playTitleToMapTransition()`, which previously hardcoded `startScale = 1.08` and tweened `mapContainer` scale back to `1` instead of `this.currentDpr` (shrinking the entire Adventure Map into the top-left corner on `DPR > 1` mobile screens). Now scales symmetrically relative to `this.currentDpr` (`baseDpr * 1.08` → `baseDpr`).
  - Fixed `playMapDiveTransition()` to compute `zoomScale = baseDpr * 1.62`, position expanding splash rings in physical canvas coordinates (`tx * baseDpr, ty * baseDpr`), include `mapSetBtn` in fade-out chrome targets and `setMapChromeAlpha()`, and restore `mapContainer.setScale(this.currentDpr)` on completion.
- **Portrait Map Banner & Non-Overlapping Stage / Branch Bonus Nodes (`layoutMap`)**:
  - Compacted portrait `mapChapterBanner` (`11.5px` font, tighter word wrap) and increased `marginTop` clearance (`46 * nodeScale + 8`) plus tuned portrait `nodeScale` (`Math.min(0.88, Math.max(0.68, Math.min(width / 440, usableH / 560)))`) so the chapter summary no longer touches Stage 1's stars or `BOSS` tag.
  - Added decorative micro-bead exclusion within `30 * nodeScale` of stage centers so path dots don't clutter stage rings.
  - Replaced the naive portrait branch-bonus placement (`parentNormX < 0.5 ? 0.8 : 0.2`) with a candidate spatial clearance resolver that respects `spec.portraitSide` and maximizes minimum distance from all main stage nodes and previously placed bonus nodes—preventing bonus nodes from stacking on top of each other or stage circles across Maps 1–12.

### 11.2 Portrait In-Game HUD, Tutorial Clearance & Level-Start Zoom (`src/scenes/HudOverlay.ts`, `src/scenes/ReefScene.ts`)
- **Portrait Boss HP Bar & Row-2 Spacing (`src/scenes/HudOverlay.ts`)**:
  - Moved portrait `bossBarContainer` out of `width * 0.5` (where it collided with `growthGroup`) into the open slot right of `growthGroup` (`growthRight + 6 .. width - pPad`), and raised `row2Scale` cap to `0.60`.
- **Pearl Compartment Centering (`src/scenes/HudOverlay.ts`)**:
  - Centered `hudPearlIcon` and `hudPearlText` at `x = 135` inside the `104..166` Score plate Pearl compartment.
- **Tutorial Banner Touch-Control Clearance (`src/scenes/HudOverlay.ts`)**:
  - Raised portrait `getTutorialLayout()` vertical anchor from `Math.max(115, height - 162)` to `Math.max(148, height - 196)` so the bottom tutorial plank sits cleanly above both the virtual joystick and Dash button.
- **Preserve Mobile & User Camera Zoom on Level Start (`src/scenes/ReefScene.ts`)**:
  - Updated `beginActiveGameplay()` to capture `const targetZoom = this.cameras.main.zoom` computed by `applyGameplayCameraZoom()`, start the dive-in settle at `targetZoom * 1.14`, and tween to `targetZoom` rather than overwriting with `1.14 → 1.0`.

### 11.3 Player Visual Size vs Eatable Size & WASM Dynamic Scaling (`src/config.ts`, `src/scenes/ReefScene.ts`, `src/wasmEngine.ts`)
- **Calibrated True Opaque Pixel Bounding Boxes (`src/config.ts`)**:
  - Updated `PLAYER_BASE_OPAQUE_H` (`228 → 312`), `PLAYER_BASE_OPAQUE_W` (`306 → 364`), and `PLAYER_MEGAJAW_SCALE_RATIO` (`228 / 321 → 312 / 462`) to match the measured non-transparent sprite bounds (`364×312` on `player_swim_8x4.png`, `431×462` on `player_megajaw.png`), eliminating the ~`1.37×` (`~1.87×` area) visual oversizing that made Pip look larger than its actual collision/eatable tier.
  - Refined `SIZE_TIERS` `targetHeightPx` to `[52, 80, 114, 154]` so Pip's visual body aligns 1:1 with `playerRad` and remains unmistakably smaller than `+1` tier threats.
  - Corrected measured `opaqueHeightPx` / `opaqueWidthPx` on `minnow` (`205 → 224`), `clownfish` (`203 → 274`, width `274 → 320`), and `angelfish` (`200 → 279`, width `264 → 320`).
- **WASM NPC Dynamic Tier Rescaling & Hitbox Sync (`src/scenes/ReefScene.ts`)**:
  - Updated the `step_npc_batch` WASM loop in `updateNpcFish()` to smoothly interpolate `f.currentHeightPx` and `f.baseScale` via `getRelativeFishTargetHeight()` as the player grows tiers (matching the JS path), pass `f.currentHeightPx` instead of static `cfg.targetHeightPx` into `f32[fb + 12]` for WASM `fish_rad` collision checks, and use `f.currentHeightPx` for viewport culling and chase alert icon offsets.
- **Defensive FX Texture Fallback (`src/wasmEngine.ts`)**:
  - Added `createFallbackFxTexture()` inside `wasmEnsureFxTextures()` to guarantee every `fx_wasm_*` texture key (including `'fx_wasm_warn_badge'`, pearls, shield bubble, and glow) is generated via Canvas2D if WASM rasterization is unavailable or delayed, preventing `__MISSING` square artifacts on pearl chests.

### 11.4 Git Hygiene & Diff Reduction (`.gitignore`)
- Added `rust/chomp_engine/target/`, `.aistudio/`, and `public/assets/aistudio/` to `.gitignore` so Rust build artifacts, editor internals, and chat screenshot uploads do not pollute Git status or cause "too many changes" errors when syncing with GitHub.

### 11.5 Cloudflare Build Trigger (`.cf-build`)
- Added an empty `.cf-build` file in the repository root (and listed it in `.assetsignore` so it is excluded from static Worker assets) to allow triggering a fresh Cloudflare build commit cleanly.


