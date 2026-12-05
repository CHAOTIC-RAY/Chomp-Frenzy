#![allow(clippy::too_many_arguments)]
// CHOMP - an original fish-eating arcade game. All art is procedural, all sounds synthesized.
mod art;
mod persist;
mod pixel;
mod reef;
mod species;
mod vec_frames;
mod vecart;

use art::{draw_fish, draw_fish_ex, draw_intruder, draw_mermaid, draw_star, mix, rgb, wa, Look};
use macroquad::audio::{load_sound_from_bytes, play_sound, PlaySoundParams, Sound};
use macroquad::prelude::*;
use pixel::PixelFx;
use reef::{draw_reef_bg, THEMES};
use species::{get as species_get, pick_spi_random, SPECIES_COUNT};
use std::f32::consts::PI;

const HUD_H: f32 = 72.0;
const GOAL: f32 = 50.0;
const T2: f32 = 12.0;
const T3: f32 = 28.0;
fn rf(a: f32, b: f32) -> f32 { macroquad::rand::gen_range(a, b) }
fn ri(a: usize, b: usize) -> usize { macroquad::rand::gen_range(a, b) }

#[derive(Clone, Copy, PartialEq)]
enum Ability { Dash, Ink, Shock, Magnet, Frenzy }

struct Hero { name: &'static str, title: &'static str, body: Color, belly: Color, fin: Color, stripe: Color, style: u8, pattern: u8, stripes: u8, h: f32, ability: Ability, ab: &'static str, unlock: &'static str }
const HEROES: [Hero; 5] = [
    Hero { name: "Kiko", title: "the Clownfish", body: rgb(255, 130, 30), belly: rgb(255, 232, 180), fin: rgb(235, 70, 25), stripe: rgb(255, 255, 255), style: 0, pattern: 1, stripes: 0, h: 0.56, ability: Ability::Dash, ab: "DASH", unlock: "Starter" },
    Hero { name: "Rhea", title: "the Angelfish", body: rgb(40, 200, 195), belly: rgb(195, 255, 245), fin: rgb(25, 115, 175), stripe: rgb(255, 225, 90), style: 5, pattern: 3, stripes: 0, h: 0.72, ability: Ability::Ink, ab: "INK", unlock: "Lv 3 or 100 fish" },
    Hero { name: "Bramble", title: "the Spiky Puffer", body: rgb(235, 190, 45), belly: rgb(255, 240, 170), fin: rgb(185, 85, 45), stripe: rgb(60, 45, 35), style: 2, pattern: 4, stripes: 0, h: 0.66, ability: Ability::Shock, ab: "SHOCK", unlock: "Lv 6 or 250 fish" },
    Hero { name: "Finn", title: "the Sword Marlin", body: rgb(45, 135, 235), belly: rgb(215, 238, 255), fin: rgb(25, 75, 165), stripe: rgb(255, 245, 165), style: 1, pattern: 9, stripes: 0, h: 0.44, ability: Ability::Magnet, ab: "MAGNET", unlock: "Lv 8 or 1 Boss" },
    Hero { name: "Nori", title: "the Deep Angler", body: rgb(145, 65, 215), belly: rgb(225, 185, 255), fin: rgb(75, 225, 215), stripe: rgb(120, 255, 240), style: 4, pattern: 8, stripes: 0, h: 0.60, ability: Ability::Frenzy, ab: "FRENZY", unlock: "Lv 10 or 2 Bosses" },
];

fn plen(t: u8) -> f32 { [0., 40., 66., 104.][t as usize] }

#[derive(Clone, Copy)]
struct Level { name: &'static str, hero: usize, theme: usize, jelly: u8, mines: bool, poison: bool, boss: u8, timed: f32, story: &'static str }
const fn lv(name: &'static str, hero: usize, theme: usize, jelly: u8, mines: bool, poison: bool, boss: u8, timed: f32, story: &'static str) -> Level {
    Level { name, hero, theme, jelly, mines, poison, boss, timed, story }
}
const LEVELS: [Level; 11] = [
    lv("Sunlit Shallows I", 0, 0, 0, false, false, 0, 0., "CHAPTER 1 - SUNLIT SHALLOWS|A storm called the Great Churn has shattered the Coral Crown and scattered its glowing shards across the sea. Without its light, raiders roam the reef. Kiko, the smallest fry of the Shallows, is done hiding. Eat, grow, and become strong enough to bring the Crown home!"),
    lv("Sunlit Shallows II", 0, 0, 2, false, false, 0, 0., ""),
    lv("Wreck Bay I", 0, 1, 0, true, false, 0, 0., "CHAPTER 2 - WRECK BAY|An old iron ship rests in the green bay, and forgotten sea-mines still bob around its hull. Kiko hears a shard glimmering inside the wreck. Mind the mines... and the spiky puffers that are not as tasty as they look."),
    lv("Wreck Bay II", 0, 1, 1, true, true, 0, 0., ""),
    lv("Pearl Rush", 0, 1, 0, false, false, 0, 40., "BONUS - PEARL RUSH|The oysters of the wreck are grateful! Grab every pearl and starfish you can before the tide turns."),
    lv("Blue Hollow I", 1, 2, 2, false, true, 0, 0., "CHAPTER 3 - BLUE HOLLOW|The trail leads into a vast blue cavern, where Kiko meets Rhea, a scout who knows every tunnel. Rhea can puff a cloud of ink that leaves hunters lost and confused. Something big patrols these caves..."),
    lv("Blue Hollow II", 1, 2, 2, true, true, 0, 0., ""),
    lv("Rustfang's Lair", 1, 2, 0, false, false, 1, 0., "BOSS - RUSTFANG|The barracuda Rustfang hoards the second shard. When he lines up a charge - dodge! If he slams into the cave wall he gets dizzy. That is your moment to bite."),
    lv("Midnight Trench I", 2, 3, 3, false, false, 0, 0., "CHAPTER 4 - MIDNIGHT TRENCH|The last shard sank into the black deep. Bramble, a warden fish with a crackling shock, joins the quest. Down here the only light is your own - stay close to it, and watch for glowing eyes."),
    lv("Midnight Trench II", 2, 3, 2, true, true, 0, 0., ""),
    lv("Gorgemaw's Abyss", 2, 3, 0, true, false, 2, 0., "FINAL BOSS - GORGEMAW|The ancient anglerfish Gorgemaw swallowed the final shard and uses its glow as a lure. Make it charge, make it crash, then bite! Shock stuns it, and old mines will hurt it too."),
];
const _: () = assert!(LEVELS.len() == persist::N_LEVELS);
const TA_LEVEL: Level = lv("Time Attack", 0, 0, 1, true, true, 0, 120., "");
const ENDLESS_LEVEL: Level = lv("Endless Reef", 0, 0, 2, true, true, 0, 0., "ENDLESS — MALDIVIAN DEPTHS|No finish line: eat, grow, and survive wave after wave across turquoise lagoons, reef walls, and midnight drop-offs. When you hit max size you shed your old skin for bonus points and harder seas!");
const VICTORY: &str = "THE CROWN SHINES AGAIN|With the final shard freed, the Coral Crown blazes back to life and light floods every corner of the sea. Kiko, Rhea and Bramble swim home as heroes - not the biggest fish in the ocean, but the bravest.";

#[derive(Clone, Copy, PartialEq)]
enum Scene { Menu, Map, Customize, Chapters, Story, Play, Paused, ReefGuide, Stats, Settings, ConfirmReset, LevelDone, GameOver, Victory }

struct Player { pos: Vec2, vel: Vec2, dir: f32, tilt: f32, tier: u8, growth: f32, mouth: f32, phase: f32, invuln: f32, speed: f32, sick: f32, stung: f32, dash: f32, dead: f32, magnet: f32, shock: f32, grow_t: f32 }
struct Fish { sp: usize, pos: Vec2, vel: Vec2, dir: f32, speed: f32, phase: f32, mouth: f32, stun: f32, confused: f32, age: f32, alive: bool, talk: &'static str, talk_t: f32, intruder: bool }
struct Mermaid { pos: Vec2, dir: f32, phase: f32, drop_t: f32, drops: u8, stage: u8, st: f32 }
/// kind: 0 pearl, 1 star, 2 speed, 3 life, 4 freeze, 5 x2, 6 x3, 7 points
struct Pickup { kind: u8, pos: Vec2, vel: Vec2, ph: f32, alive: bool }
struct Jelly { pos: Vec2, ph: f32 }
struct Mine { pos: Vec2, fuse: f32, alive: bool }
struct Oyster { x: f32, t: f32, pearl: bool }
struct Boss { kind: u8, pos: Vec2, vel: Vec2, dir: f32, hp: i32, maxhp: i32, state: u8, t: f32, target: Vec2, flash: f32, phase: f32, mouth: f32, confused: f32 }
struct Part { pos: Vec2, vel: Vec2, life: f32, max: f32, size: f32, col: Color, kind: u8 }
struct FText { pos: Vec2, s: String, life: f32, col: Color, size: f32 }

// sound ids
const S_EAT: usize = 0; const S_BIG: usize = 1; const S_POW: usize = 2; const S_DIE: usize = 3; const S_BOOM: usize = 4;
const S_CHOMP: usize = 5; const S_CLICK: usize = 6; const S_HIT: usize = 7; const S_ZAP: usize = 8;

struct Game {
    scene: Scene, vw: f32, vh: f32, t: f32, block: f32,
    level: usize, pending: usize, time_attack: bool, endless_mode: bool, endless_wave: u32, ta_hero: usize, hero: usize, theme: usize, ta_cycle: u32,
    p: Player, fish: Vec<Fish>, pickups: Vec<Pickup>, jellies: Vec<Jelly>, mines: Vec<Mine>, oysters: Vec<Oyster>, boss: Option<Boss>,
    parts: Vec<Part>, texts: Vec<FText>, bubbles: Vec<Vec3>, rings: Vec<(Vec2, f32, Color)>,
    score: i64, level_start: i64, lives: i32, chomp: u8, chomp_lvl: u8, last_eat: f32, ability: f32,
    freeze: f32, timer: f32, spawn_t: f32, pick_t: f32, mine_t: f32, lt: f32, shake: f32, done_t: f32,
    target: Vec2, msg: (String, f32, Color), vignette: Texture2D, snd: Vec<Option<Sound>>,
    save: persist::SaveData, save_t: f32, pause_from: Scene,
    last_tap_t: f32, last_tap_pos: Vec2,
    pixel: Option<PixelFx>,
    touch_mode: bool,
    stick_id: Option<u64>, stick_origin: Vec2, stick_knob: Vec2, stick_active: bool,
    special_pressed: bool,
    map_sel: usize,
    cust_tier: u8,
    p_talk: (String, f32),
    mermaid: Option<Mermaid>,
    mermaid_t: f32,
    /// end-of-level bonus: 0 none, 1 fish clearing, 2 mermaid bonus, 3 finishing
    bonus_phase: u8,
    bonus_t: f32,
    mult_t: f32,
    intruder_t: f32,
}

fn wav(dur: f32, f: impl Fn(f32, &mut u32) -> f32) -> Vec<u8> {
    let sr = 22050u32; let n = (dur * sr as f32) as u32; let mut seed = 12345u32;
    let mut v = Vec::with_capacity(44 + n as usize * 2);
    v.extend_from_slice(b"RIFF"); v.extend_from_slice(&(36 + n * 2).to_le_bytes()); v.extend_from_slice(b"WAVEfmt ");
    v.extend_from_slice(&16u32.to_le_bytes()); v.extend_from_slice(&1u16.to_le_bytes()); v.extend_from_slice(&1u16.to_le_bytes());
    v.extend_from_slice(&sr.to_le_bytes()); v.extend_from_slice(&(sr * 2).to_le_bytes()); v.extend_from_slice(&2u16.to_le_bytes());
    v.extend_from_slice(&16u16.to_le_bytes()); v.extend_from_slice(b"data"); v.extend_from_slice(&(n * 2).to_le_bytes());
    for i in 0..n {
        let t = i as f32 / sr as f32;
        let s = (f(t, &mut seed).clamp(-1., 1.) * 0.8 * 32767.) as i16;
        v.extend_from_slice(&s.to_le_bytes());
    }
    v
}
fn noise(seed: &mut u32) -> f32 { *seed = seed.wrapping_mul(1664525).wrapping_add(1013904223); (*seed >> 9) as f32 / (1u32 << 23) as f32 * 2. - 1. }
fn sweep(t: f32, f0: f32, f1: f32, dur: f32) -> f32 { let k = (f1 - f0) / dur; (2. * PI * (f0 * t + 0.5 * k * t * t)).sin() }

async fn make_sounds() -> Vec<Option<Sound>> {
    let defs: Vec<Vec<u8>> = vec![
        wav(0.09, |t, _| sweep(t, 320., 900., 0.09) * (1. - t / 0.09)),
        wav(0.16, |t, _| sweep(t, 160., 520., 0.16).signum() * 0.35 * (1. - t / 0.16)),
        wav(0.36, |t, _| { let n = [523., 659., 784., 1047.][((t / 0.09) as usize).min(3)]; (2. * PI * n * t).sin() * 0.6 * (1. - t / 0.36) }),
        wav(0.55, |t, _| { let ph = sweep(t, 600., 90., 0.55); ph * 0.6 * (1. - t / 0.55) }),
        wav(0.6, |t, s| { noise(s) * (1. - t / 0.6).powi(2) }),
        wav(0.5, |t, _| ([392., 494., 587.].iter().map(|f| (2. * PI * f * t).sin()).sum::<f32>() / 3.) * (1. - t / 0.5)),
        wav(0.04, |t, _| (2. * PI * 1200. * t).sin() * (1. - t / 0.04)),
        wav(0.22, |t, _| sweep(t, 220., 70., 0.22).signum() * 0.4 * (1. - t / 0.22)),
        wav(0.3, |t, s| ((2. * PI * 1500. * t).sin() * (t * 60.).sin().abs() + noise(s) * 0.2) * (1. - t / 0.3)),
    ];
    let mut out = vec![];
    for d in defs { out.push(load_sound_from_bytes(&d).await.ok()); }
    out
}

fn fan(c: Vec2, pts: &[Vec2], col: Color) {
    for i in 0..pts.len() { draw_triangle(c, pts[i], pts[(i + 1) % pts.len()], col); }
}

const BASES: [u16; 6] = [24, 32, 48, 64, 96, 128];
fn qs(size: f32) -> (u16, f32) { let b = *BASES.iter().find(|b| **b as f32 >= size).unwrap_or(&128); (b, size / b as f32) }
fn mtext(s: &str, size: f32) -> TextDimensions { let (b, k) = qs(size); measure_text(s, None, b, k) }
fn dtext(s: &str, x: f32, y: f32, size: f32, col: Color) { let (b, k) = qs(size); draw_text_ex(s, x, y, TextParams { font_size: b, font_scale: k, color: col, ..Default::default() }); }
fn prewarm() { let all: String = (32u8..127).map(|c| c as char).collect(); for b in BASES { measure_text(&all, None, b, 1.0); } }
fn text_c(s: &str, x: f32, y: f32, size: f32, col: Color) {
    let d = mtext(s, size);
    dtext(s, x - d.width / 2. + 2., y + 2., size, Color::new(0., 0., 0., 0.45 * col.a));
    dtext(s, x - d.width / 2., y, size, col);
}
fn text_l(s: &str, x: f32, y: f32, size: f32, col: Color) {
    dtext(s, x + 2., y + 2., size, Color::new(0., 0., 0., 0.45 * col.a));
    dtext(s, x, y, size, col);
}
fn wrap(s: &str, width: f32, size: f32) -> Vec<String> {
    let mut lines = vec![]; let mut cur = String::new();
    for w in s.split_whitespace() {
        let tryl = if cur.is_empty() { w.to_string() } else { format!("{} {}", cur, w) };
        if mtext(&tryl, size).width > width && !cur.is_empty() { lines.push(cur); cur = w.to_string(); } else { cur = tryl; }
    }
    if !cur.is_empty() { lines.push(cur); }
    lines
}

const BODY_COLS: [(Color, &str); 8] = [
    (rgb(255, 170, 40), "Reef Orange"),
    (rgb(40, 200, 190), "Lagoon Teal"),
    (rgb(255, 105, 155), "Coral Pink"),
    (rgb(60, 145, 255), "Electric Blue"),
    (rgb(255, 215, 50), "Solar Gold"),
    (rgb(165, 85, 235), "Abyssal Violet"),
    (rgb(115, 225, 80), "Reef Lime"),
    (rgb(225, 65, 70), "Crimson"),
];
const BELLY_COLS: [(Color, &str); 6] = [
    (rgb(255, 235, 175), "Cream"),
    (rgb(245, 250, 255), "Pearl"),
    (rgb(185, 255, 225), "Mint"),
    (rgb(255, 230, 110), "Gold"),
    (rgb(175, 225, 255), "Sky"),
    (rgb(255, 190, 215), "Rose"),
];
const FIN_COLS: [(Color, &str); 8] = [
    (rgb(240, 85, 40), "Sunset Red"),
    (rgb(25, 120, 185), "Deep Blue"),
    (rgb(240, 60, 140), "Hot Pink"),
    (rgb(55, 210, 120), "Neon Green"),
    (rgb(130, 50, 175), "Royal Purple"),
    (rgb(250, 195, 40), "Gold"),
    (rgb(40, 225, 235), "Cyan"),
    (rgb(55, 65, 80), "Charcoal"),
];
const PATTERN_NAMES: [&str; 6] = ["Default", "Clown Bands", "Tiger Bars", "Polka Dots", "Racing Stripe", "Solid"];
const STYLE_NAMES: [&str; 4] = ["Classic Fry", "Sleek Scout", "Spiky Fin", "Angel Fin"];
const HAT_NAMES: [&str; 6] = ["None", "Coral Crown", "Cool Shades", "Pirate Bandana", "Glowing Halo", "Party Horn"];

fn hero_look(h: usize, tier: u8) -> Look {
    let hd = &HEROES[h % HEROES.len()];
    Look { len: plen(tier), h: hd.h, body: hd.body, belly: hd.belly, fin: hd.fin, stripe: hd.stripe, stripes: hd.stripes, style: hd.style, pattern: hd.pattern }
}
fn draw_speech_bubble(pos: Vec2, msg: &str, alpha: f32) {
    let sz = 18.;
    let d = mtext(msg, sz);
    let w = (d.width + 20.).max(54.);
    let h = 26.;
    let rx = pos.x - w / 2.;
    let ry = pos.y - h;
    draw_rectangle(rx + 2., ry + 2., w, h, Color::new(0., 0., 0., 0.22 * alpha));
    draw_rectangle(rx, ry, w, h, wa(rgb(255, 252, 235), alpha * 0.94));
    draw_rectangle_lines(rx, ry, w, h, 2., wa(rgb(40, 95, 70), alpha * 0.85));
    draw_triangle(
        vec2(pos.x - 5., ry + h - 1.),
        vec2(pos.x + 5., ry + h - 1.),
        vec2(pos.x - 2., ry + h + 8.),
        wa(rgb(255, 252, 235), alpha * 0.94),
    );
    dtext(msg, pos.x - d.width / 2., ry + h - 7., sz, wa(rgb(20, 45, 55), alpha));
}

/// Draw a species fish with the glossy vector sprite when enabled, else the classic renderer.
#[allow(clippy::too_many_arguments)]
fn vfish(spi: usize, pos: Vec2, dir: f32, tilt: f32, phase: f32, mouth: f32, lk: &Look, alpha: f32, tint: Option<Color>) {
    if !(vecart::enabled() && vecart::draw(&vecart::fish_frame(spi, phase, mouth), pos, lk.len * 1.12, dir, tilt, alpha, tint, 1.)) {
        draw_fish(pos, dir, tilt, phase, mouth, lk, alpha, tint);
    }
}
/// Draw a hero with the glossy vector sprite (swim/eat state) when enabled, else the classic renderer.
#[allow(clippy::too_many_arguments)]
fn vhero(h: usize, tier: u8, pos: Vec2, phase: f32, mouth: f32, lk: &Look, alpha: f32, hat: u8) {
    let st = if mouth > 0.3 { "eat" } else { "swim" };
    if !(vecart::enabled() && vecart::draw(&vecart::hero_frame(h, tier, st, phase), pos, lk.len * 1.12, 1., 0., alpha, None, 1.)) {
        draw_fish_ex(pos, 1., 0., phase, mouth, lk, alpha, None, hat);
    }
}

/// Random bonus-bubble kind for the mermaid (mostly pearls / stars / points, some power-ups and multipliers).
fn bonus_kind() -> u8 {
    let r = rf(0., 1.);
    if r < 0.26 { 0 } else if r < 0.44 { 1 } else if r < 0.58 { 7 } else if r < 0.68 { 2 } else if r < 0.76 { 4 } else if r < 0.87 { 5 } else if r < 0.94 { 6 } else { 3 }
}

fn boss_look(kind: u8) -> Look {
    if kind == 1 { species_get(31).look }
    else { species_get(32).look }
}

impl Game {
    async fn new() -> Game {
        persist::init();
        let n = 256u16; let mut img = Image::gen_image_color(n, n, Color::new(0., 0., 0., 0.));
        for y in 0..n { for x in 0..n {
            let d = vec2(x as f32 - 128., y as f32 - 128.).length() / 128.;
            let t = ((d - 0.35) / 0.65).clamp(0., 1.); let a = t * t * (3. - 2. * t) * 0.96;
            img.set_pixel(x as u32, y as u32, Color::new(0., 0., 0., a));
        } }
        prewarm(); vecart::init(); let vignette = Texture2D::from_image(&img); vignette.set_filter(FilterMode::Linear);
        let mut g = Game {
            scene: Scene::Menu, vw: 1280., vh: 720., t: 0., block: 0., level: 0, pending: 0, time_attack: false, endless_mode: false, endless_wave: 0, ta_hero: 0, hero: 0, theme: 0, ta_cycle: 0,
            p: Player { pos: vec2(640., 360.), vel: Vec2::ZERO, dir: 1., tilt: 0., tier: 1, growth: 0., mouth: 0., phase: 0., invuln: 0., speed: 0., sick: 0., stung: 0., dash: 0., dead: 0., magnet: 0., shock: 0., grow_t: 0. },
            fish: vec![], pickups: vec![], jellies: vec![], mines: vec![], oysters: vec![], boss: None, parts: vec![], texts: vec![], bubbles: vec![], rings: vec![],
            score: 0, level_start: 0, lives: 3, chomp: 0, chomp_lvl: 0, last_eat: 9., ability: 0., freeze: 0., timer: 0., spawn_t: 0., pick_t: 5., mine_t: 6., lt: 0., shake: 0., done_t: 0.,
            target: vec2(640., 360.), msg: (String::new(), 0., WHITE), vignette, snd: vec![],
            save: persist::load(), save_t: 0., pause_from: Scene::Menu,
            last_tap_t: -1., last_tap_pos: Vec2::ZERO,
            pixel: PixelFx::try_new(1280, 720),
            touch_mode: cfg!(target_os = "android"),
            stick_id: None, stick_origin: Vec2::ZERO, stick_knob: Vec2::ZERO, stick_active: false,
            special_pressed: false,
            map_sel: 0,
            cust_tier: 2,
            p_talk: (String::new(), 0.),
            mermaid: None,
            mermaid_t: 22.,
            bonus_phase: 0,
            bonus_t: 0.,
            mult_t: 0.,
            intruder_t: 28.,
        };
        for _ in 0..40 { g.bubbles.push(vec3(rf(0., 2400.), rf(0., 1400.), rf(1.5, 5.))); }
        g.snd = make_sounds().await;
        g.ta_hero = g.save.ta_hero as usize;
        vecart::set_enabled(!g.save.classic_art && !g.save.pixel_style);
        g
    }
    fn sfx(&self, i: usize) {
        if !self.save.sound { return; }
        let vol = 0.55 * (self.save.volume as f32 / 100.);
        if let Some(Some(s)) = self.snd.get(i) { play_sound(s, PlaySoundParams { looped: false, volume: vol }); }
    }
    fn flush_save(&mut self) {
        self.save.ta_hero = self.ta_hero as u8;
        self.save.unlock_heroes_for_progress();
        persist::save(&self.save);
        self.save_t = 0.;
    }
    fn buzz(&self, ms: u32) {
        if self.save.vibrate { persist::vibrate(ms); }
    }
    fn record_story_clear(&mut self) {
        if self.time_attack || self.endless_mode { self.flush_save(); return; }
        let idx = self.level;
        let level_score = (self.score - self.level_start).max(0);
        let stars = persist::stars_for(level_score, self.lives);
        self.save.record_level_clear(idx, level_score, stars);
        self.flush_save();
    }
    fn tick_autosave(&mut self, dt: f32) {
        self.save.play_time += dt as f64;
        self.save_t += dt;
        if self.save_t >= 12. { self.flush_save(); }
    }
    fn touch_controls_on(&self) -> bool {
        self.save.joystick && (self.touch_mode || cfg!(target_os = "android"))
    }
    fn stick_radius(&self) -> f32 { 92. }
    fn stick_side_is_left(&self) -> bool { !self.save.left_handed }
    fn screen_to_game(&self, x: f32, y: f32) -> Vec2 {
        vec2(x * self.vw / screen_width().max(1.), y * self.vh / screen_height().max(1.))
    }
    fn poll_touches_for_controls(&mut self) {
        self.special_pressed = false;
        let touches = touches();
        if !touches.is_empty() { self.touch_mode = true; }
        if !self.touch_controls_on() {
            self.stick_active = false; self.stick_id = None;
            return;
        }
        let stick_left = self.stick_side_is_left();
        let mut stick_seen = false;
        for t in &touches {
            let p = self.screen_to_game(t.position.x, t.position.y);
            let on_stick_half = if stick_left { p.x < self.vw * 0.5 } else { p.x >= self.vw * 0.5 };
            match t.phase {
                TouchPhase::Started => {
                    if p.y > HUD_H {
                        if on_stick_half {
                            if self.stick_id.is_none() {
                                self.stick_id = Some(t.id);
                                self.stick_origin = p;
                                self.stick_knob = Vec2::ZERO;
                                self.stick_active = true;
                                stick_seen = true;
                            }
                        } else if self.block <= 0. {
                            self.special_pressed = true;
                            self.use_ability();
                        }
                    }
                }
                TouchPhase::Moved | TouchPhase::Stationary => {
                    if self.stick_id == Some(t.id) {
                        let delta = p - self.stick_origin;
                        let r = self.stick_radius();
                        self.stick_knob = if delta.length() > r { delta.normalize_or_zero() * r } else { delta };
                        self.stick_active = true;
                        stick_seen = true;
                    }
                }
                TouchPhase::Ended | TouchPhase::Cancelled => {
                    if self.stick_id == Some(t.id) {
                        self.stick_id = None;
                        self.stick_active = false;
                        self.stick_knob = Vec2::ZERO;
                    }
                }
            }
        }
        if self.stick_id.is_some() && !stick_seen {
            // lost tracking
            let still = touches.iter().any(|t| Some(t.id) == self.stick_id && t.phase != TouchPhase::Ended && t.phase != TouchPhase::Cancelled);
            if !still { self.stick_id = None; self.stick_active = false; self.stick_knob = Vec2::ZERO; }
        }
    }
    fn stick_vector(&self) -> Option<Vec2> {
        if !self.stick_active { return None; }
        let r = self.stick_radius();
        let mag = (self.stick_knob.length() / r).clamp(0., 1.);
        if mag < 0.12 { return Some(Vec2::ZERO); }
        Some(self.stick_knob.normalize_or_zero() * mag)
    }
    fn custom_look(&self, h: usize, tier: u8) -> Look {
        let mut lk = hero_look(h, tier);
        if self.save.hero_custom {
            lk.body = BODY_COLS[self.save.hero_body as usize % BODY_COLS.len()].0;
            lk.belly = BELLY_COLS[self.save.hero_belly as usize % BELLY_COLS.len()].0;
            lk.fin = FIN_COLS[self.save.hero_fin as usize % FIN_COLS.len()].0;
            let (st, pat) = [(2, 0), (0, 1), (0, 2), (0, 8), (0, 9), (0, 0)][self.save.hero_pattern as usize % 6];
            lk.stripes = st;
            lk.pattern = pat;
            lk.style = [0, 3, 6, 5][self.save.hero_style as usize % 4];
        }
        lk
    }
    fn custom_hat(&self) -> u8 {
        if self.save.hero_custom { self.save.hero_hat } else { 0 }
    }
    fn begin_world_rt(&mut self, shake: Vec2) -> bool {
        let pixel_mode = self.save.pixel_style;
        let Some(fx) = self.pixel.as_mut() else { return false; };
        let w = self.vw.round().max(64.) as u32;
        let h = self.vh.round().max(64.) as u32;
        fx.ensure_size(w, h, pixel_mode);
        set_camera(&Camera2D {
            target: vec2(self.vw / 2., self.vh / 2.) - shake,
            zoom: vec2(2. / self.vw, 2. / self.vh),
            render_target: Some(fx.rt.clone()),
            ..Default::default()
        });
        clear_background(rgb(4, 8, 14));
        true
    }
    fn end_world_rt(&mut self) {
        let px = PixelFx::pixel_size(self.vh);
        let mode: f32 = if self.save.pixel_style { 1.0 } else { 0.0 };
        let vw = self.vw; let vh = self.vh;
        let Some(fx) = self.pixel.as_ref() else { return; };
        set_camera(&Camera2D { target: vec2(vw / 2., vh / 2.), zoom: vec2(2. / vw, 2. / vh), ..Default::default() });
        clear_background(rgb(4, 6, 10));
        fx.material.set_uniform("uPixel", (px, mode, vw, vh));
        gl_use_material(&fx.material);
        draw_texture_ex(
            &fx.rt.texture,
            0., 0., WHITE,
            DrawTextureParams { dest_size: Some(vec2(vw, vh)), flip_y: false, ..Default::default() },
        );
        gl_use_default_material();
    }
    fn draw_touch_controls(&self) {
        if !self.touch_controls_on() { return; }
        if self.stick_active {
            let o = self.stick_origin;
            let k = o + self.stick_knob;
            let r = self.stick_radius();
            draw_circle_lines(o.x, o.y, r, 2., Color::new(0.4, 0.9, 1.0, 0.35));
            draw_circle(o.x, o.y, r, Color::new(0.2, 0.5, 0.7, 0.12));
            // ASCII-ish knobs as soft dots
            for i in 0..8 {
                let ang = i as f32 * PI / 4.;
                let p = o + vec2(ang.cos(), ang.sin()) * r * 0.92;
                draw_circle(p.x, p.y, 2.5, Color::new(0.6, 0.95, 1.0, 0.35));
            }
            draw_circle(k.x, k.y, 28., Color::new(1.0, 0.85, 0.35, 0.45));
            draw_circle(k.x, k.y, 10., Color::new(1.0, 0.95, 0.7, 0.7));
        }
    }
    fn cur(&self) -> Level {
        if self.endless_mode { ENDLESS_LEVEL } else if self.time_attack { TA_LEVEL } else { LEVELS[self.level] }
    }
    fn mouse(&self) -> Vec2 { let (x, y) = mouse_position(); vec2(x * self.vw / screen_width(), y * self.vh / screen_height()) }
    fn ab_center(&self) -> Vec2 { vec2(self.vw - 84., self.vh - 84.) }
    fn floor_y(&self) -> f32 { self.vh - 40. }
    fn say(&mut self, s: &str, c: Color) { self.msg = (s.to_string(), 1.8, c); }
    fn ftext(&mut self, pos: Vec2, s: String, c: Color, size: f32) { self.texts.push(FText { pos, s, life: 1.1, col: c, size }); }
    fn burst(&mut self, pos: Vec2, n: usize, col: Color, spd: f32, kind: u8) {
        for _ in 0..n { let a = rf(0., 2. * PI); let v = rf(0.3, 1.) * spd;
            self.parts.push(Part { pos, vel: vec2(a.cos(), a.sin()) * v, life: rf(0.4, 0.9), max: 0.9, size: rf(2., 6.), col, kind }); }
    }
    fn go(&mut self, s: Scene) { self.scene = s; self.block = 0.25; }

    fn start_level(&mut self, idx: usize) {
        if !self.time_attack { self.level = idx; }
        let l = self.cur();
        let chosen = if self.save.hero_unlocked(self.ta_hero) { self.ta_hero } else { l.hero };
        self.hero = chosen;
        self.theme = l.theme;
        self.fish.clear(); self.pickups.clear(); self.jellies.clear(); self.mines.clear(); self.oysters.clear(); self.parts.clear(); self.texts.clear(); self.rings.clear();
        self.mermaid = None;
        self.mermaid_t = rf(20., 30.);
        self.bonus_phase = 0;
        self.bonus_t = 0.;
        self.mult_t = 0.;
        self.intruder_t = rf(24., 36.);
        let boss = l.boss > 0;
        self.p = Player { pos: vec2(self.vw / 2., self.vh / 2.), vel: Vec2::ZERO, dir: 1., tilt: 0., tier: if boss { 3 } else { 1 }, growth: if boss { GOAL } else { 0. }, mouth: 0., phase: 0., invuln: 2., speed: 0., sick: 0., stung: 0., dash: 0., dead: 0., magnet: 0., shock: 0., grow_t: 0. };
        self.target = self.p.pos;
        for _ in 0..l.jelly { self.jellies.push(Jelly { pos: vec2(rf(150., self.vw - 150.), rf(HUD_H + 100., self.vh - 120.)), ph: rf(0., 6.) }); }
        if !boss { let n = if l.timed > 0. && !self.time_attack { 3 } else { 1 + ri(0, 2) };
            for i in 0..n { self.oysters.push(Oyster { x: self.vw * (i as f32 + 0.5) / n as f32 + rf(-60., 60.), t: rf(0., 7.), pearl: true }); } }
        self.boss = if boss { let k = l.boss; Some(Boss { kind: k, pos: vec2(self.vw - 220., self.vh * 0.55), vel: Vec2::ZERO, dir: -1., hp: if k == 1 { 6 } else { 9 }, maxhp: if k == 1 { 6 } else { 9 }, state: 0, t: 3., target: Vec2::ZERO, flash: 0., phase: 0., mouth: 0., confused: 0. }) } else { None };
        self.chomp = 0; self.chomp_lvl = 0; self.last_eat = 9.; self.ability = 0.35; self.freeze = 0.;
        self.timer = l.timed; self.spawn_t = 0.5; self.pick_t = rf(5., 8.); self.mine_t = rf(4., 7.); self.lt = 0.; self.done_t = 0.; self.ta_cycle = 0;
        if self.endless_mode { self.endless_wave = 0; }
        self.level_start = self.score;
        for _ in 0..6 { self.spawn_fish(true); }
        let name = l.name.to_uppercase(); self.say(&name, rgb(255, 240, 180));
        self.go(Scene::Play);
    }
    fn begin(&mut self, idx: usize) {
        if !self.time_attack && !LEVELS[idx].story.is_empty() { self.pending = idx; self.go(Scene::Story); } else { self.start_level(idx); }
    }

    /// Round cleared: remaining fish swim away, then the mermaid arrives with a shower of bonus bubbles.
    fn start_bonus(&mut self) {
        self.bonus_phase = 1; self.bonus_t = 0.; self.mermaid = None;
        self.say("LEVEL CLEAR!", rgb(255, 230, 120)); self.sfx(S_CHOMP);
    }

    fn update_bonus(&mut self, dt: f32) {
        let vw = self.vw; self.bonus_t += dt; self.p.invuln = self.p.invuln.max(0.3);
        if self.bonus_phase == 1 {
            for f in self.fish.iter_mut() {
                let out = if f.pos.x < vw / 2. { -1. } else { 1. };
                f.dir = out; f.vel.x = out * f.vel.x.abs().max(260.); f.pos.x += out * 300. * dt; f.confused = f.confused.max(0.5);
                if f.pos.x < -260. || f.pos.x > vw + 260. { f.alive = false; }
            }
            self.fish.retain(|f| f.alive);
            if self.fish.is_empty() || self.bonus_t > 3.2 {
                let left: Vec<Vec2> = self.fish.iter().map(|f| f.pos).collect();
                for p in left { self.burst(p, 6, Color::new(0.87, 0.96, 1., 0.9), 120., 0); }
                self.fish.clear();
                self.bonus_phase = 2; self.bonus_t = 0.;
                let from_left = self.p.pos.x > vw / 2.;
                self.mermaid = Some(Mermaid { pos: vec2(if from_left { -120. } else { vw + 120. }, (HUD_H + 110.).max(self.vh * 0.36)), dir: if from_left { 1. } else { -1. }, phase: 0., drop_t: 0., drops: 16, stage: 0, st: 0. });
                self.say("MERMAID BONUS!", rgb(140, 255, 235)); self.sfx(S_POW);
            }
            return;
        }
        let mut drops: Vec<(Vec2, Vec2)> = vec![];
        let mut finished = false;
        if let Some(m) = self.mermaid.as_mut() {
            m.phase += dt * 4.8; m.st += dt; m.pos.y += (m.phase * 0.9).sin() * 18. * dt;
            let tx = vw * if m.dir > 0. { 0.42 } else { 0.58 };
            match m.stage {
                0 => { m.pos.x += m.dir * 260. * dt; if (m.dir > 0. && m.pos.x >= tx) || (m.dir < 0. && m.pos.x <= tx) { m.stage = 1; m.st = 0.; } }
                1 => { if m.st > 0.9 { m.stage = 2; m.st = 0.; } }
                2 => {
                    m.drop_t -= dt;
                    if m.drop_t <= 0. && m.drops > 0 {
                        m.drop_t = 0.2; m.drops -= 1;
                        let a = rf(-PI, PI); let sp = rf(220., 460.);
                        drops.push((m.pos + vec2(m.dir * 30., -10.), vec2(a.cos() * sp, a.sin() * sp * 0.75)));
                    }
                    if m.drops == 0 && m.st > 5.5 { m.stage = 3; m.st = 0.; }
                }
                _ => { m.pos.x += m.dir * 300. * dt; if m.pos.x < -160. || m.pos.x > vw + 160. { finished = true; } }
            }
        }
        for (i, (pos, vel)) in drops.into_iter().enumerate() {
            self.pickups.push(Pickup { kind: bonus_kind(), pos, vel, ph: rf(0., 6.), alive: true });
            self.burst(pos, 3, rgb(180, 255, 240), 90., 2);
            if i == 0 { self.sfx(S_EAT); }
        }
        if finished { self.mermaid = None; self.bonus_phase = 3; self.done_t = 0.8; }
    }

    fn spawn_fish(&mut self, initial: bool) {
        let l = self.cur(); let pt = self.p.tier; let r = rf(0., 1.);
        let bonus = l.timed > 0. && !self.time_attack && !self.endless_mode;
        let late = if self.time_attack { (self.lt / 120.).min(0.08) }
            else if self.endless_mode { (self.lt / 90.).min(0.22) + self.endless_wave as f32 * 0.04 } else { 0. };
        let tier: u8 = if l.boss > 0 || bonus { if r < 0.7 { 1 } else { 2 } } else {
            match pt { 1 => if r < 0.8 - late { 1 } else if r < 0.93 - late * 0.3 { 2 } else if r < 0.985 - late * 0.2 { 3 } else { 4 },
                       2 => if r < 0.42 { 1 } else if r < 0.86 - late { 2 } else if r < 0.97 - late * 0.3 { 3 } else { 4 },
                       _ => if r < 0.3 { 1 } else if r < 0.62 { 2 } else if r < 0.92 - late { 3 } else { 4 } } };
        // cap live predators (bigger than the player): most of the reef is bite-size prey
        let tier = if tier > pt && !initial {
            let threats = self.fish.iter().filter(|f| f.alive && { let s = species_get(f.sp); s.tier > pt && !s.ambient }).count();
            let cap = if self.endless_mode { 3 + self.endless_wave as usize / 3 } else { 2 };
            if threats >= cap { if rf(0., 1.) < 0.6 { 1 } else { pt.min(2) } } else { tier }
        } else { tier };
        let roll = ri(0, 999);
        let spi = pick_spi_random(tier, l.poison || self.endless_mode, !self.endless_mode, roll);
        let s = *species_get(spi); let left = rf(0., 1.) < 0.5; let dir = if left { 1. } else { -1. };
        let danger = s.tier > pt && !s.ambient;
        let (x, y) = if initial && !danger { (rf(60., self.vw - 60.), rf(HUD_H + 60., self.vh - 80.)) } else {
            let m = if danger && !initial { 280. + s.look.len } else { s.look.len }; (if left { -m } else { self.vw + m }, rf(HUD_H + 50., self.vh - 70.)) };
        if initial && danger { return; }
        let speed = s.speed * rf(0.8, 1.25);
        self.fish.push(Fish { sp: spi, pos: vec2(x, y), vel: vec2(dir * speed, 0.), dir, speed, phase: rf(0., 6.), mouth: 0., stun: 0., confused: 0., age: 0., alive: true, talk: "", talk_t: 0., intruder: false });
    }

    fn kill_player(&mut self) {
        if self.p.dead > 0. || self.p.invuln > 0. { return; }
        self.lives -= 1; self.p.dead = 1.6; let pos = self.p.pos;
        self.burst(pos, 26, rgb(255, 255, 255), 220., 0); self.burst(pos, 14, HEROES[self.hero].body, 160., 1);
        self.sfx(S_DIE); self.shake = 0.4; self.chomp = 0; self.chomp_lvl = 0; self.buzz(40);
    }

    fn on_eat(&mut self, spi: usize, pos: Vec2) {
        let s = *species_get(spi); self.p.mouth = 1.0;
        self.burst(pos, 8, Color::new(1., 1., 1., 0.8), 90., 0);
        if s.poison {
            self.p.sick = 4.; self.p.growth = (self.p.growth - 2.).max(0.); self.chomp = 0; self.chomp_lvl = 0;
            self.ftext(pos, "YUCK! Poison".into(), rgb(170, 255, 80), 28.); self.sfx(S_ZAP); return;
        }
        self.last_eat = 0.; self.chomp += 1;
        if self.chomp >= 5 {
            self.chomp = 0;
            if self.chomp_lvl < 2 { self.chomp_lvl += 1; let m = if self.chomp_lvl == 1 { "CHOMP FRENZY x2!" } else { "MEGA CHOMP x3!" }; self.say(m, rgb(255, 210, 60)); }
            else { self.score += 500; self.ftext(pos - vec2(0., 30.), "+500 STREAK".into(), rgb(255, 210, 60), 30.); }
            self.sfx(S_CHOMP);
        }
        let mult = 1 + self.chomp_lvl as i64;
        let pts = [0, 10, 25, 50, 100][s.tier as usize] * mult;
        self.score += pts;
        let col = if mult > 1 { rgb(255, 210, 60) } else { WHITE };
        self.ftext(pos, format!("+{}", pts), col, 26. + s.tier as f32 * 4.);
        self.save.discovered |= 1u128 << spi;
        if spi < self.save.species_eaten.len() { self.save.species_eaten[spi] = self.save.species_eaten[spi].saturating_add(1); }
        self.save.fish_eaten = self.save.fish_eaten.saturating_add(1);
        self.ability = (self.ability + 0.125).min(1.);
        if s.tier >= 2 { self.sfx(S_BIG) } else { self.sfx(S_EAT) }
        if self.chomp_lvl > 0 && self.p_talk.1 <= 0. && rf(0., 1.) < 0.38 {
            let lines = ["Yummy!", "Gulp!", "Tasty!", "Frenzy!", "Delicious!"];
            self.p_talk = (lines[ri(0, lines.len())].into(), 1.15);
        } else if s.tier >= 3 && self.p_talk.1 <= 0. {
            self.p_talk = ("Big bite!".into(), 1.15);
        }
        self.add_growth(s.tier as f32);
    }
    fn add_growth(&mut self, g: f32) {
        let l = self.cur(); if l.boss > 0 || (l.timed > 0. && !self.time_attack && !self.endless_mode) { return; }
        self.p.growth += g;
        let nt = if self.p.growth >= T3 { 3 } else if self.p.growth >= T2 { 2 } else { 1 };
        if nt > self.p.tier { self.p.tier = nt; self.p.grow_t = 1.2; self.say("YOU GREW!", rgb(140, 255, 160)); self.sfx(S_POW); self.p.invuln = self.p.invuln.max(1.); let pp = self.p.pos; self.burst(pp, 20, rgb(255, 255, 200), 200., 2); }
        if self.p.growth >= GOAL {
            if self.endless_mode {
                self.endless_wave += 1;
                let bonus = 1500 * (1 + self.endless_wave as i64 / 2);
                self.score += bonus;
                self.say(&format!("WAVE {} — +{}pts", self.endless_wave, bonus), rgb(255, 210, 60));
                self.p.growth = 0.; self.p.tier = 1; self.theme = (self.endless_wave as usize) % 4; self.sfx(S_CHOMP);
                self.spawn_t = 0.15;
                for f in self.fish.iter_mut() { let s = species_get(f.sp); if s.tier > 1 && !s.ambient { f.confused = 5.; } }
            } else if self.time_attack {
                self.score += 2000; self.ta_cycle += 1; self.say("MAX SIZE! +2000 - NEW REGION", rgb(255, 210, 60));
                self.p.growth = 0.; self.p.tier = 1; self.theme = (self.ta_cycle as usize) % 4; self.sfx(S_CHOMP);
                for f in self.fish.iter_mut() { if species_get(f.sp).tier > 1 { f.confused = 6.; } }
            } else if self.done_t <= 0. && self.bonus_phase == 0 { self.start_bonus(); }
        }
    }

    fn use_ability(&mut self) {
        if self.ability < 1. || self.p.dead > 0. { return; }
        self.ability = 0.; let pos = self.p.pos; let ab = HEROES[self.hero].ability;
        match ab {
            Ability::Dash => { self.p.dash = 0.7; self.p.invuln = self.p.invuln.max(0.75); self.burst(pos, 16, rgb(255, 230, 150), 260., 2); }
            Ability::Ink => {
                for f in self.fish.iter_mut() { if f.pos.distance(pos) < 500. { f.confused = 5.; } }
                if let Some(b) = self.boss.as_mut() { b.confused = 4.; if b.state == 1 || b.state == 2 { b.state = 0; b.t = 3.; } }
                for _ in 0..40 { let a = rf(0., 2. * PI); let v = rf(20., 160.);
                    self.parts.push(Part { pos, vel: vec2(a.cos(), a.sin()) * v, life: rf(1.2, 2.2), max: 2.2, size: rf(14., 34.), col: rgb(40, 20, 60), kind: 3 }); }
            }
            Ability::Shock => {
                for f in self.fish.iter_mut() { if f.pos.distance(pos) < 300. { f.stun = 3.; } }
                if let Some(b) = self.boss.as_mut() { if b.pos.distance(pos) < 380. && b.state != 4 { b.state = 3; b.t = 2.4; b.vel *= 0.2; } }
                self.rings.push((pos, 0., rgb(140, 220, 255))); self.shake = 0.2;
            }
            Ability::Magnet => {
                self.p.magnet = 5.0;
                self.rings.push((pos, 0., rgb(120, 235, 255)));
                self.burst(pos, 18, rgb(140, 230, 255), 180., 0);
            }
            Ability::Frenzy => {
                self.chomp_lvl = 2;
                self.last_eat = 0.;
                self.freeze = self.freeze.max(4.0);
                self.p.speed = self.p.speed.max(4.0);
                self.rings.push((pos, 0., rgb(255, 190, 90)));
                self.burst(pos, 24, rgb(255, 215, 80), 220., 2);
            }
        }
        self.say(HEROES[self.hero].ab, rgb(160, 230, 255)); self.sfx(S_ZAP);
        let t = match ab { Ability::Dash => "Zoom!", Ability::Ink => "Ink cloud!", Ability::Shock => "Zap!", Ability::Magnet => "Magnet!", Ability::Frenzy => "FRENZY!" };
        self.p_talk = (t.into(), 1.1);
    }

    fn explode(&mut self, i: usize) {
        let pos = self.mines[i].pos; self.mines[i].alive = false;
        self.burst(pos, 40, rgb(255, 180, 60), 300., 1); self.burst(pos, 20, rgb(255, 255, 255), 200., 0);
        self.rings.push((pos, 0., rgb(255, 160, 60))); self.sfx(S_BOOM); self.shake = 0.5;
        for f in self.fish.iter_mut() { if f.pos.distance(pos) < 140. { f.alive = false; } }
        if self.p.dead <= 0. && self.p.pos.distance(pos) < 120. { self.kill_player(); }
        let mut hit = false;
        if let Some(b) = self.boss.as_mut() { if b.state != 4 && b.pos.distance(pos) < 200. { hit = true; } }
        if hit { self.damage_boss(true); }
    }
    fn damage_boss(&mut self, mine: bool) {
        let mult = 1 + self.chomp_lvl as i64; let pp = self.p.pos;
        let Some(b) = self.boss.as_mut() else { return };
        b.hp -= 1; b.flash = 0.35; let bp = b.pos;
        if b.hp <= 0 { b.state = 4; b.t = 2.6; } else { b.state = 3; b.t = if mine { 2.2 } else { 0.6 }; if !mine { b.vel = (bp - pp).normalize_or_zero() * 320.; } }
        let dead = b.hp <= 0;
        self.score += 500 * mult; self.ftext(bp - vec2(0., 60.), format!("+{}", 500 * mult), rgb(255, 120, 90), 36.);
        self.burst(bp, 24, rgb(255, 120, 90), 240., 1); self.sfx(S_HIT); self.shake = 0.3;
        if dead { self.save.bosses_beaten = self.save.bosses_beaten.saturating_add(1); self.say("BOSS DEFEATED!", rgb(255, 230, 120)); self.sfx(S_CHOMP); self.flush_save(); }
    }

    fn update_play(&mut self, dt: f32) {
        let l = self.cur(); self.lt += dt;
        self.poll_touches_for_controls();
        let m = self.mouse(); let clicked = is_mouse_button_pressed(MouseButton::Left) && self.block <= 0.;
        if is_key_pressed(KeyCode::Escape) || is_key_pressed(KeyCode::P) || (clicked && Rect::new(self.vw - 66., 4., 60., 60.).contains(m)) { self.sfx(S_CLICK); self.flush_save(); self.go(Scene::Paused); return; }
        let touch_on = self.touch_controls_on();
        let abc = self.ab_center();
        let on_ab = !touch_on && m.distance(abc) < 66.;
        let mut used_ability = false;
        if is_key_pressed(KeyCode::Space) || is_mouse_button_pressed(MouseButton::Right) || (clicked && on_ab) {
            self.use_ability(); used_ability = true;
        }
        // Double-tap / double-click (playfield) triggers ability / dash on non-joystick mode.
        if !touch_on && clicked && !on_ab && m.y > HUD_H && !Rect::new(self.vw - 66., 8., 56., 56.).contains(m) {
            let dtap = self.t - self.last_tap_t;
            if dtap > 0.05 && dtap < 0.32 && m.distance(self.last_tap_pos) < 90. {
                self.use_ability(); used_ability = true;
            }
            self.last_tap_t = self.t;
            self.last_tap_pos = m;
        }
        let _ = used_ability;
        // Point-to-move only when not using touch joystick controls.
        if !touch_on && self.stick_vector().is_none() && !on_ab && m.y > HUD_H { self.target = m; }
        let (vw, vh, fy) = (self.vw, self.vh, self.floor_y());
        // timers
        self.freeze -= dt; self.shake = (self.shake - dt).max(0.); self.last_eat += dt;
        self.mult_t = (self.mult_t - dt).max(0.);
        if self.last_eat > 2.6 && self.mult_t <= 0. && (self.chomp > 0 || self.chomp_lvl > 0) { self.chomp = 0; self.chomp_lvl = 0; }
        if self.done_t > 0. { self.done_t -= dt; if self.done_t <= 0. { self.sfx(S_POW); self.record_story_clear(); self.go(Scene::LevelDone); return; } }
        if l.timed > 0. {
            self.timer -= dt;
            if self.timer <= 0. && self.bonus_phase == 0 {
                self.timer = 0.;
                if self.time_attack {
                    persist::SaveData::push_board(&mut self.save.ta_board, self.score, persist::now_secs());
                    self.flush_save();
                    self.go(Scene::GameOver);
                    self.sfx(S_CHOMP); return;
                }
                self.start_bonus();
            }
        }
        // player
        let stick_vec = self.stick_vector();
        {
            let p = &mut self.p;
            p.mouth = (p.mouth - dt * 3.).max(0.); p.invuln -= dt; p.speed -= dt; p.sick -= dt; p.stung -= dt; p.dash -= dt; p.magnet -= dt; p.shock -= dt; p.grow_t -= dt;
            if p.dead > 0. {
                p.dead -= dt;
                if p.dead <= 0. {
                    if self.lives <= 0 {
                        if self.time_attack { persist::SaveData::push_board(&mut self.save.ta_board, self.score, persist::now_secs()); }
                        if self.endless_mode { persist::SaveData::push_board(&mut self.save.endless_board, self.score, persist::now_secs()); }
                        self.flush_save();
                        self.go(Scene::GameOver); return;
                    }
                    p.pos = vec2(vw / 2., HUD_H + 80.); p.vel = Vec2::ZERO; p.invuln = 3.; self.target = p.pos;
                }
            } else {
                let mut maxs: f32 = 440.;
                if p.speed > 0. { maxs *= 1.45; }
                if p.dash > 0. { maxs *= 2.4; }
                if p.sick > 0. { maxs *= 0.55; }
                if p.stung > 0. { p.vel *= 1. - (dt * 3.).min(1.); } else {
                    let mut desired = if let Some(sv) = stick_vec {
                        sv * maxs
                    } else if touch_on {
                        Vec2::ZERO
                    } else {
                        let d = self.target - p.pos; let len = d.length();
                        if len > 4. { d / len * maxs.min(len * 6.) } else { Vec2::ZERO }
                    };
                    if p.dash > 0. && desired.length() < maxs * 0.5 { desired = vec2(p.dir * maxs, 0.); }
                    p.vel += (desired - p.vel) * (1. - (-8. * dt).exp());
                }
                p.pos += p.vel * dt;
                p.pos.x = p.pos.x.clamp(20., vw - 20.); p.pos.y = p.pos.y.clamp(HUD_H + 20., fy - 10.);
                if p.vel.x.abs() > 15. { p.dir = p.vel.x.signum(); }
                let tt = (p.vel.y / (p.vel.x.abs() + 120.)).atan().clamp(-0.6, 0.6);
                p.tilt += (tt - p.tilt) * (dt * 8.).min(1.);
                p.phase += dt * (6. + p.vel.length() * 0.02);
            }
        }
        // spawning
        let bonus = l.timed > 0. && !self.time_attack;
        self.spawn_t -= dt;
        if self.spawn_t <= 0. {
            let diff = if self.endless_mode { (self.lt / 50.).min(1.2) + self.endless_wave as f32 * 0.06 } else { 0. };
            let base = if l.boss > 0 { 1.8 } else if bonus { 2.0 } else if self.endless_mode { 0.85 } else { 1.0 };
            self.spawn_t = rf(0.45, 1.0) * base * (1. - diff * 0.35).max(0.28);
            let cap = if self.endless_mode { 28 } else { 22 };
            if self.fish.len() < cap && self.bonus_phase == 0 { self.spawn_fish(false); }
        }
        self.pick_t -= dt;
        if self.pick_t <= 0. && self.bonus_phase == 0 {
            self.pick_t = if bonus { rf(0.25, 0.45) } else { rf(6., 10.) };
            let r = rf(0., 1.);
            let kind = if bonus { if r < 0.7 { 0 } else { 1 } } else if r < 0.35 { 1 } else if r < 0.55 { 0 } else if r < 0.75 { 2 } else if r < 0.9 { 4 } else { 3 };
            self.pickups.push(Pickup { vel: Vec2::ZERO, kind, pos: vec2(rf(80., vw - 80.), vh + 30.), ph: rf(0., 6.), alive: true });
        }
        if l.mines && (!self.time_attack || self.lt > 30.) {
            self.mine_t -= dt;
            if self.mine_t <= 0. { self.mine_t = rf(5., 9.) * if l.boss > 0 { 0.7 } else { 1. }; self.mines.push(Mine { pos: vec2(rf(100., vw - 100.), HUD_H - 20.), fuse: 5., alive: true }); }
        }
        // end-of-level bonus (story levels) or periodic mermaid visits (endless / time attack)
        if self.bonus_phase > 0 { self.update_bonus(dt); } else if l.boss == 0 && (self.endless_mode || self.time_attack) {
            if let Some(m) = self.mermaid.as_mut() {
                m.phase += dt * 5.;
                m.pos.x += m.dir * 135. * dt;
                m.pos.y += (m.phase * 0.6).sin() * 24. * dt;
                m.drop_t -= dt;
                if m.drop_t <= 0. {
                    m.drop_t = 0.58;
                    let kind = bonus_kind();
                    self.pickups.push(Pickup { vel: Vec2::ZERO, kind, pos: m.pos + vec2(-m.dir * 20., 10.), ph: rf(0., 6.), alive: true });
                    self.parts.push(Part { pos: m.pos, vel: vec2(rf(-30., 30.), rf(-30., 10.)), life: 0.7, max: 0.7, size: 4., col: rgb(180, 255, 240), kind: 2 });
                }
                if m.pos.x < -120. || m.pos.x > vw + 120. { self.mermaid = None; }
            } else {
                self.mermaid_t -= dt;
                if self.mermaid_t <= 0. {
                    self.mermaid_t = rf(24., 34.);
                    let left = rf(0., 1.) < 0.5;
                    self.mermaid = Some(Mermaid { pos: vec2(if left { -60. } else { vw + 60. }, rf(HUD_H + 80., vh * 0.52)), dir: if left { 1. } else { -1. }, phase: 0., drop_t: 0.3, drops: 0, stage: 9, st: 0. });
                    self.say("MERMAID!", rgb(140, 255, 235));
                    self.sfx(S_POW);
                }
            }
        }
        // The Intruder (rare glowing alien angler invader on Level 3+ / Endless / Time Attack)
        if l.boss == 0 && (self.level >= 2 || self.endless_mode || self.time_attack) {
            self.intruder_t -= dt;
            if self.intruder_t <= 0. {
                self.intruder_t = rf(28., 40.);
                let left = rf(0., 1.) < 0.5;
                let dir = if left { 1. } else { -1. };
                let x = if left { -140. } else { vw + 140. };
                let y = rf(HUD_H + 70., vh - 90.);
                self.fish.push(Fish { sp: 32, pos: vec2(x, y), vel: vec2(dir * 175., 0.), dir, speed: 175., phase: 0., mouth: 0.4, stun: 0., confused: 0., age: 0., alive: true, talk: "INTRUDER!", talk_t: 1.5, intruder: true });
                self.say("INTRUDER ALERT!", rgb(110, 255, 130));
                self.sfx(S_BIG);
            }
        }
        // fish
        let ptier = self.p.tier; let ppos = self.p.pos; let palive = self.p.dead <= 0.; let frozen = self.freeze > 0.;
        for f in self.fish.iter_mut() {
            let s = *species_get(f.sp);
            f.phase += dt * (6. + f.vel.length() * 0.03); f.mouth = (f.mouth - dt * 3.).max(0.); f.age += dt; f.confused -= dt;
            if f.talk_t > 0. { f.talk_t -= dt; }
            if frozen || f.stun > 0. { f.stun -= dt; continue; }
            let danger = s.tier > ptier && !s.ambient; let onscreen = f.pos.x > 0. && f.pos.x < vw;
            let mut v = vec2(f.dir * f.speed, (f.phase * 0.25).sin() * 25.);
            if palive && onscreen && f.age < 12. && f.confused <= 0. {
                let to = ppos - f.pos; let d = to.length();
                if danger && d < 210. && to.x * f.dir > -24. {
                    v = to.normalize_or_zero() * f.speed * 1.16;
                    f.mouth = f.mouth.max(0.45);
                    if f.talk_t <= 0. && rf(0., 1.) < 0.015 {
                        let lines = ["Lunch!", "Chomp!", "Here fishy!"];
                        f.talk = lines[ri(0, lines.len())];
                        f.talk_t = 1.25;
                    }
                } else if !danger && d < 140. {
                    v += -to.normalize_or_zero() * f.speed * 0.9;
                    if f.talk_t <= 0. && rf(0., 1.) < 0.012 {
                        let lines = ["Yikes!", "Swim!", "Uh oh!"];
                        f.talk = lines[ri(0, lines.len())];
                        f.talk_t = 1.1;
                    }
                }
            }
            if f.confused > 0. { v = vec2(f.dir * f.speed * 0.5, (f.phase * 0.7).sin() * 70.); }
            if palive && self.p.magnet > 0. && s.tier <= ptier && f.pos.distance(ppos) < 320. {
                v = (ppos - f.pos).normalize_or_zero() * (f.speed * 1.6).max(260.);
            }
            f.vel = f.vel.lerp(v, (dt * 3.).min(1.)); f.pos += f.vel * dt;
            f.pos.y = f.pos.y.clamp(HUD_H + 20., fy - 15.);
            if f.vel.x.abs() > 8. { f.dir = f.vel.x.signum(); }
        }
        self.fish.retain(|f| f.alive && f.pos.x > -700. && f.pos.x < vw + 700.);
        // collisions with fish
        if palive {
            let pl = plen(ptier); let mouth = ppos + vec2(self.p.dir * pl * 0.42, 0.);
            let mut eaten = vec![]; let mut killed = false; let mut intruder_pos = None;
            for (i, f) in self.fish.iter_mut().enumerate() {
                let s = *species_get(f.sp);
                let can_eat = if f.intruder { ptier >= 3 } else { s.tier <= ptier };
                if can_eat {
                    if mouth.distance(f.pos) < s.look.len * 0.4 + pl * 0.2 {
                        f.alive = false;
                        if f.intruder { intruder_pos = Some(f.pos); } else { eaten.push((f.sp, f.pos)); }
                        let _ = i;
                    }
                } else if self.p.invuln <= 0. && f.stun <= 0. && !frozen {
                    let fm = f.pos + vec2(f.dir * s.look.len * 0.4, 0.);
                    if fm.distance(ppos) < pl * 0.35 + s.look.len * 0.12 { f.mouth = 1.; killed = true; }
                }
            }
            if let Some(ip) = intruder_pos {
                self.score += 1000;
                self.ftext(ip, "INTRUDER +1000!".into(), rgb(110, 255, 130), 34.);
                self.burst(ip, 24, rgb(100, 255, 130), 220., 2);
                self.sfx(S_CHOMP);
                self.p_talk = ("Gotcha!".into(), 1.2);
            }
            for (s, p) in eaten { self.on_eat(s, p); }
            if killed { self.kill_player(); }
        }
        // jellies
        for j in self.jellies.iter_mut() { j.ph += dt; j.pos.y -= dt * (18. + (j.ph * 2.).sin() * 30.); j.pos.x += (j.ph * 0.5).sin() * dt * 20.; if j.pos.y < HUD_H - 60. { j.pos.y = vh + 60.; j.pos.x = rf(100., vw - 100.); } }
        if self.p.dead <= 0. && self.p.invuln <= 0. && self.p.stung <= 0. {
            let pl = plen(self.p.tier);
            if let Some(j) = self.jellies.iter().find(|j| j.pos.distance(self.p.pos) < 30. + pl * 0.3) {
                let away = (self.p.pos - j.pos).normalize_or_zero();
                self.p.stung = 1.3; self.p.shock = 0.9; self.p.vel = away * 350.; self.p.invuln = 1.6; self.chomp = 0;
                let pp = self.p.pos; self.ftext(pp, "ZAP!".into(), rgb(255, 140, 220), 32.); self.sfx(S_ZAP); self.burst(pp, 12, rgb(255, 160, 230), 150., 2);
            }
        }
        // mines
        let mut boom = vec![];
        let bosspos = self.boss.as_ref().filter(|b| b.state == 2).map(|b| b.pos);
        for (i, mn) in self.mines.iter_mut().enumerate() {
            if mn.pos.y < fy - 30. { mn.pos.y += dt * 45.; } else { mn.fuse -= dt; if mn.fuse <= 0. { boom.push(i); continue; } }
            if self.p.dead <= 0. && mn.pos.distance(self.p.pos) < 26. + plen(self.p.tier) * 0.3 { boom.push(i); continue; }
            if let Some(bp) = bosspos { if mn.pos.distance(bp) < 120. { boom.push(i); continue; } }
            if self.fish.iter().any(|f| species_get(f.sp).tier >= 3 && f.pos.distance(mn.pos) < 40.) { boom.push(i); }
        }
        for i in boom { if self.mines[i].alive { self.explode(i); } }
        self.mines.retain(|m| m.alive);
        // oysters
        let pm = self.p.pos + vec2(self.p.dir * plen(self.p.tier) * 0.42, 0.);
        let mut pearl_at = None;
        for o in self.oysters.iter_mut() {
            let prev = o.t % 7.; o.t += dt; if o.t % 7. < prev { o.pearl = true; }
            let open = o.t % 7. > 4.2;
            if open && o.pearl && palive && pm.distance(vec2(o.x, fy - 14.)) < 30. + plen(self.p.tier) * 0.15 { o.pearl = false; pearl_at = Some(vec2(o.x, fy - 14.)); }
        }
        if let Some(pp) = pearl_at { let pts = 250 * (1 + self.chomp_lvl as i64); self.score += pts; self.ftext(pp - vec2(0., 20.), format!("PEARL +{}", pts), rgb(240, 240, 255), 30.); self.sfx(S_POW); self.burst(pp, 14, WHITE, 120., 2); self.add_growth(1.); }
        // pickups
        let mut got = vec![];
        for (i, k) in self.pickups.iter_mut().enumerate() {
            k.ph += dt; k.pos += k.vel * dt; k.vel *= (-2.2 * dt).exp(); k.pos.x = k.pos.x.clamp(30., self.vw - 30.);
            k.pos.y -= dt * if self.bonus_phase > 0 { 34. } else { 60. }; k.pos.x += (k.ph * 2.).sin() * dt * 30.;
            if palive && self.p.magnet > 0. && k.pos.distance(self.p.pos) < 340. {
                let pull = (self.p.pos - k.pos).normalize_or_zero();
                k.pos += pull * 340. * dt;
            }
            if k.pos.y < HUD_H - 40. { k.alive = false; }
            if palive && k.alive && k.pos.distance(self.p.pos) < 26. + plen(self.p.tier) * 0.35 { k.alive = false; got.push(i); }
        }
        for i in got {
            let (kind, pos) = (self.pickups[i].kind, self.pickups[i].pos);
            self.burst(pos, 12, Color::new(0.8, 0.95, 1., 0.9), 120., 0); self.sfx(S_POW);
            let mult = 1 + self.chomp_lvl as i64;
            match kind {
                0 => { self.score += 50 * mult; self.ftext(pos, format!("+{}", 50 * mult), WHITE, 26.); }
                1 => { self.score += 100 * mult; self.ftext(pos, format!("STAR +{}", 100 * mult), rgb(255, 200, 80), 28.); self.add_growth(2.); }
                2 => { self.p.speed = 7.; self.ftext(pos, "SPEED UP!".into(), rgb(120, 255, 200), 28.); }
                3 => { self.lives += 1; self.ftext(pos, "EXTRA LIFE!".into(), rgb(255, 120, 160), 30.); }
                5 | 6 => { self.chomp_lvl = self.chomp_lvl.max(if kind == 5 { 1 } else { 2 }); self.mult_t = 8.; self.last_eat = 0.; self.ftext(pos, if kind == 5 { "SCORE x2!".into() } else { "SCORE x3!".into() }, rgb(255, 210, 60), 30.); }
                7 => { self.score += 500 * mult; self.ftext(pos, format!("+{}", 500 * mult), rgb(255, 230, 120), 30.); }
                _ => { self.freeze = 5.; self.ftext(pos, "FREEZE!".into(), rgb(160, 220, 255), 30.); }
            }
        }
        self.pickups.retain(|k| k.alive);
        // boss
        self.update_boss(dt);
        // fx
        for pt in self.parts.iter_mut() { pt.life -= dt; pt.pos += pt.vel * dt; pt.vel *= 1. - (dt * 2.).min(1.); if pt.kind == 0 { pt.vel.y -= dt * 40.; } }
        self.parts.retain(|p| p.life > 0.);
        for t in self.texts.iter_mut() { t.life -= dt; t.pos.y -= dt * 50.; }
        self.texts.retain(|t| t.life > 0.);
        for r in self.rings.iter_mut() { r.1 += dt; }
        self.rings.retain(|r| r.1 < 0.6);
        self.msg.1 -= dt;
        if self.p_talk.1 > 0. { self.p_talk.1 -= dt; }
    }

    fn update_boss(&mut self, dt: f32) {
        let (vw, fy) = (self.vw, self.floor_y()); let ppos = self.p.pos; let palive = self.p.dead <= 0.;
        let pl = plen(self.p.tier); let pmouth = ppos + vec2(self.p.dir * pl * 0.42, 0.);
        let mut kill = false; let mut bite = false; let mut crash = false; let mut done = false;
        if let Some(b) = self.boss.as_mut() {
            let bl = boss_look(b.kind).len; let missing = (b.maxhp - b.hp) as f32;
            b.t -= dt; b.flash -= dt; b.confused -= dt; b.phase += dt * 5.; b.mouth = (b.mouth - dt * 2.).max(0.);
            match b.state {
                0 => {
                    let to = ppos - b.pos;
                    let desired = if b.confused > 0. || !palive { vec2(b.dir * 80., (b.phase * 0.3).sin() * 50.) } else { to.normalize_or_zero() * (110. + 14. * missing) };
                    b.vel = b.vel.lerp(desired, (dt * 2.).min(1.));
                    if to.x.abs() > 40. && b.confused <= 0. { b.dir = to.x.signum(); }
                    if b.t <= 0. && b.confused <= 0. && palive { b.state = 1; b.t = 0.9 - missing * 0.04; b.target = ppos; b.mouth = 1.; }
                }
                1 => { b.vel *= 1. - (dt * 6.).min(1.); b.dir = (b.target.x - b.pos.x).signum(); if b.t <= 0. { b.state = 2; let d = (b.target - b.pos).normalize_or_zero(); b.vel = d * (640. + 45. * missing); b.t = 2.2; } }
                2 => { b.mouth = 1.; if b.t <= 0. { b.state = 0; b.t = 2.; } }
                3 => { b.vel *= 1. - (dt * 3.).min(1.); if b.t <= 0. { b.state = 0; b.t = rf(1.8, 3.2) - missing * 0.1; } }
                _ => { b.vel = vec2(0., 40.); if b.t <= 0. { done = true; } }
            }
            b.pos += b.vel * dt;
            let (minx, maxx, miny, maxy) = (bl * 0.35, vw - bl * 0.35, HUD_H + bl * boss_look(b.kind).h * 0.5 + 60., fy - 40.);
            let hitwall = b.pos.x < minx || b.pos.x > maxx || b.pos.y < miny || b.pos.y > maxy;
            b.pos.x = b.pos.x.clamp(minx, maxx); b.pos.y = b.pos.y.clamp(miny, maxy);
            if b.state == 2 && hitwall { b.state = 3; b.t = 2.6; b.vel = -b.vel * 0.2; crash = true; }
            let bmouth = b.pos + vec2(b.dir * bl * 0.45, bl * 0.03);
            if palive && b.state < 3 && bmouth.distance(ppos) < 40. + pl * 0.3 { kill = true; b.mouth = 1.; }
            if palive && b.state == 3 && b.flash <= 0. && (pmouth - b.pos).abs().x < bl * 0.42 && (pmouth.y - b.pos.y).abs() < bl * boss_look(b.kind).h * 0.45 { bite = true; }
            for f in self.fish.iter_mut() { if b.state < 3 && f.pos.distance(bmouth) < 40. { f.alive = false; b.mouth = 1.; } }
        }
        if crash { self.shake = 0.5; self.sfx(S_BOOM); let bp = self.boss.as_ref().unwrap().pos; self.ftext(bp - vec2(0., 80.), "DIZZY! BITE NOW!".into(), rgb(255, 240, 120), 34.); self.burst(bp, 20, rgb(200, 200, 200), 200., 0); }
        if kill && self.p.invuln <= 0. { self.kill_player(); }
        if bite { self.p.mouth = 1.; self.damage_boss(false); }
        if done { self.boss = None; self.record_story_clear(); self.go(Scene::LevelDone); self.sfx(S_POW); }
    }

    fn draw_bg(&self, th: usize, px: f32) {
        let bubble_triplets: Vec<(f32, f32, f32)> = self.bubbles.iter().map(|b| (b.x, b.y, b.z)).collect();
        if vecart::enabled() && vecart::draw_background(th, px, self.vw, self.vh, self.t, self.floor_y(), &bubble_triplets) { return; }
        draw_reef_bg(th, px, self.vw, self.vh, self.t, self.floor_y(), &bubble_triplets);
    }

    fn draw_world(&self) {
        let fy = self.floor_y(); let tm = self.t;
        let vec = vecart::enabled();
        for o in &self.oysters {
            if vec {
                let ph = o.t % 7.; let open = if ph > 4.2 { ((ph - 4.2) * 4.).min(1.) * ((7. - ph) * 4.).min(1.) } else { 0. };
                let st = if open < 0.2 { "closed" } else if open < 0.75 { "half" } else if o.pearl { "openp" } else { "open" };
                let v = ["clam", "clam2", "clam3"][((o.x / 131.).floor().abs() as usize) % 3];
                vecart::draw(&format!("{v}:{st}"), vec2(o.x, fy - 14.), 84., 1., 0., 1., None, 1.);
                continue;
            }
            let ph = o.t % 7.; let open = if ph > 4.2 { ((ph - 4.2) * 4.).min(1.) * ((7. - ph) * 4.).min(1.) } else { 0. };
            let c = rgb(150, 120, 140);
            let mut lo = vec![]; for i in 0..=10 { let a = i as f32 / 10. * PI; lo.push(vec2(o.x + a.cos() * 34., fy - 6. + a.sin() * 12.)); }
            fan(vec2(o.x, fy - 6.), &lo, c);
            if open > 0.05 && o.pearl { draw_circle(o.x, fy - 14., 9., rgb(245, 245, 255)); draw_circle(o.x - 3., fy - 17., 3., WHITE); }
            let ang = -open * 0.7; let hinge = vec2(o.x - 34., fy - 8.);
            let mut up = vec![]; for i in 0..=10 { let a = i as f32 / 10. * PI; let lp = vec2(34. - a.cos() * 34., -a.sin() * 16.); let (s, cc) = ang.sin_cos(); up.push(hinge + vec2(lp.x * cc - lp.y * s, lp.x * s + lp.y * cc)); }
            fan(hinge + vec2(34. * ang.cos(), 34. * ang.sin()), &up, mix(c, WHITE, 0.2));
        }
        for mn in &self.mines {
            let p = mn.pos; let wob = (tm * 2. + p.x).sin() * 3.;
            if vec {
                let blink = if mn.fuse < 5. { (tm * (14. - mn.fuse * 2.)).sin() > 0. } else { (tm * 3.).sin() > 0. };
                vecart::draw(if blink { "mine:on" } else { "mine:off" }, vec2(p.x, p.y + wob), 64., 1., 0., 1., None, 1.);
                continue;
            }
            for k in 0..8 { let a = k as f32 * PI / 4.; draw_line(p.x, p.y + wob, p.x + a.cos() * 26., p.y + wob + a.sin() * 26., 4., rgb(60, 60, 70)); }
            draw_circle(p.x, p.y + wob, 20., rgb(50, 52, 62)); draw_circle(p.x - 6., p.y + wob - 6., 5., rgb(100, 100, 115));
            let blink = if mn.fuse < 5. { (tm * (14. - mn.fuse * 2.)).sin() > 0. } else { (tm * 3.).sin() > 0. };
            draw_circle(p.x, p.y + wob - 14., 4., if blink { rgb(255, 60, 50) } else { rgb(90, 20, 20) });
        }
        for k in &self.pickups { self.draw_pickup(k); }
        let ptier = self.p.tier;
        for f in &self.fish {
            let s = *species_get(f.sp); let danger = s.tier > ptier;
            let tilt = (f.vel.y / (f.vel.x.abs() + 100.)).atan() * 0.6;
            let ftint = if self.freeze > 0. { Some(rgb(180, 230, 255)) } else { None };
            let drawn = vec && if f.intruder {
                let nm = if f.mouth > 0.3 { "f:intruder:eat" } else { ["f:intruder:swim0", "f:intruder:swim1", "f:intruder:swim2"][vecart::swim_frame(f.phase)] };
                vecart::draw(nm, f.pos, 118. * 1.12, f.dir, tilt, 1., ftint, 1.)
            } else {
                vecart::draw(&vecart::fish_frame(f.sp, f.phase, f.mouth), f.pos, s.look.len * 1.12, f.dir, tilt, 1., ftint, 1.)
            };
            if drawn {
            } else if f.intruder {
                draw_intruder(f.pos, f.dir, tilt, f.phase, f.mouth, 118., 1.);
            } else {
                draw_fish(f.pos, f.dir, tilt, f.phase, f.mouth, &s.look, 1., if self.freeze > 0. { Some(rgb(180, 230, 255)) } else { None });
            }
            if f.stun > 0. || f.confused > 0. { for k in 0..3 { let a = tm * 4. + k as f32 * 2.1; draw_star(f.pos + vec2(a.cos() * 16., -s.look.len * 0.3 + a.sin() * 5.), 5., a, rgb(255, 240, 120)); } }
            if f.talk_t > 0. && !f.talk.is_empty() {
                draw_speech_bubble(f.pos + vec2(0., -s.look.len * s.look.h * 0.6 - 24.), f.talk, (f.talk_t * 2.).min(1.));
            }
            let _ = danger;
        }
        if let Some(m) = &self.mermaid {
            let throwing = if m.stage == 9 { m.drop_t < 0.4 } else { m.stage == 2 && m.drops > 0 && m.drop_t > 0.1 };
            let waving = m.stage == 1 || (m.stage == 2 && m.drops == 0);
            let name = if throwing { "mermaid:throw".to_string() } else if waving { format!("mermaid:wave{}", ((tm * 4.) as usize) % 2) } else { format!("mermaid:{}", [0, 1, 2, 1][((m.phase * 0.9).abs() as usize) % 4]) };
            let bob = vec2(0., (tm * 2.).sin() * 4.);
            if !(vec && vecart::draw(&name, m.pos + bob, 190., m.dir, (m.phase * 0.5).sin() * 0.04, 1., None, 1.)) { draw_mermaid(m.pos, m.dir, m.phase, tm); }
        }
        for j in &self.jellies { self.draw_jelly(j); }
        if let Some(b) = &self.boss { self.draw_boss(b, 1.); }
        let p = &self.p;
        if vec && p.dead > 0. {
            let name = vecart::hero_frame(self.hero, p.tier, "ko", p.phase);
            vecart::draw(&name, p.pos + vec2(0., (1.6 - p.dead) * 30.), plen(p.tier) * 1.12, p.dir, 0., (p.dead / 1.6).clamp(0., 1.), None, 1.);
        }
        if p.dead <= 0. && vec {
            let blink = p.invuln > 0. && (tm * 18.).sin() > 0.;
            let st = if p.shock > 0. { "shocked" } else if p.stung > 0. { "stunned" } else if p.sick > 0. { "sick" } else if p.grow_t > 0. { "levelup" }
                else if p.mouth > 0.6 { "eat" } else if p.mouth > 0.05 { "chomp" } else if p.invuln > 1.2 { "hurt" } else if p.dash > 0. || p.speed > 0. { "dash" } else { "swim" };
            let name = vecart::hero_frame(self.hero, p.tier, st, p.phase);
            let len = plen(p.tier) * 1.12;
            if p.speed > 0. || p.dash > 0. { for k in 1..4 { let off = p.vel * -0.03 * k as f32; vecart::draw(&name, p.pos + off, len, p.dir, p.tilt, 0.18, None, 1.); } }
            let squash = if st == "eat" { 1.0 + (p.mouth - 0.6) * 0.15 } else { 1. };
            vecart::draw(&name, p.pos, len, p.dir, p.tilt, if blink { 0.45 } else { 1. }, None, squash);
            if self.p_talk.1 > 0. && !self.p_talk.0.is_empty() {
                draw_speech_bubble(p.pos + vec2(0., -plen(p.tier) * 0.38 - 28.), &self.p_talk.0, (self.p_talk.1 * 2.).min(1.));
            }
        } else if p.dead <= 0. {
            let blink = p.invuln > 0. && (tm * 18.).sin() > 0.;
            let tint = if p.sick > 0. { Some(rgb(120, 220, 60)) } else if p.stung > 0. { Some(rgb(255, 150, 220)) } else { None };
            let hl = self.custom_look(self.hero, p.tier);
            let hat = self.custom_hat();
            if p.speed > 0. || p.dash > 0. { for k in 1..4 { let off = p.vel * -0.03 * k as f32; draw_fish_ex(p.pos + off, p.dir, p.tilt, p.phase, 0., &hl, 0.18, None, hat); } }
            draw_fish_ex(p.pos, p.dir, p.tilt, p.phase, p.mouth, &hl, if blink { 0.45 } else { 1. }, tint, hat);
            if self.p_talk.1 > 0. && !self.p_talk.0.is_empty() {
                draw_speech_bubble(p.pos + vec2(0., -plen(p.tier) * 0.38 - 28.), &self.p_talk.0, (self.p_talk.1 * 2.).min(1.));
            }
        }
        for pt in &self.parts {
            let a = (pt.life / pt.max).clamp(0., 1.);
            match pt.kind { 0 => draw_circle_lines(pt.pos.x, pt.pos.y, pt.size, 1.2, wa(pt.col, a)), 2 => draw_star(pt.pos, pt.size * 1.3, tm * 5., wa(pt.col, a)),
                3 => draw_circle(pt.pos.x, pt.pos.y, pt.size * (1.6 - a * 0.6), wa(pt.col, a * 0.75)), _ => draw_circle(pt.pos.x, pt.pos.y, pt.size * a, wa(pt.col, a)) }
        }
        for r in &self.rings { draw_circle_lines(r.0.x, r.0.y, r.1 * 600., 6. * (1. - r.1 / 0.6), wa(r.2, 1. - r.1 / 0.6)); }
    }
    fn draw_pickup(&self, k: &Pickup) {
        let p = k.pos; let tm = self.t;
        if vecart::enabled() {
            let name = match k.kind { 0 => "pk:pearl", 1 => "pk:star", 2 => "pk:speed", 3 => "pk:life", 5 => "pk:x2", 6 => "pk:x3", 7 => "pk:pts", _ => "pk:freeze" };
            let bob = (tm * 2. + k.ph).sin() * 3.;
            if vecart::draw(name, p + vec2(0., bob), 48., 1., 0., 1., None, 1.) { return; }
        }
        draw_circle(p.x, p.y, 22., Color::new(0.8, 0.95, 1., 0.18)); draw_circle_lines(p.x, p.y, 22., 2., Color::new(1., 1., 1., 0.7));
        draw_circle(p.x - 8., p.y - 9., 4., Color::new(1., 1., 1., 0.6));
        match k.kind {
            0 => { draw_circle(p.x, p.y, 10., rgb(245, 240, 255)); draw_circle(p.x - 3., p.y - 3., 3., WHITE); }
            1 => draw_star(p, 15., (tm + k.ph).sin() * 0.3, rgb(255, 170, 60)),
            2 => { let c = rgb(120, 255, 200); draw_triangle(p + vec2(-12., -9.), p + vec2(0., 0.), p + vec2(-12., 9.), c); draw_triangle(p + vec2(0., -9.), p + vec2(12., 0.), p + vec2(0., 9.), c); }
            5..=7 => { let t = match k.kind { 5 => "x2", 6 => "x3", _ => "$" }; draw_text(t, p.x - 9., p.y + 6., 22., rgb(255, 210, 60)); }
            3 => { let mut lk = self.custom_look(self.hero, 1); lk.len = 26.; vhero(self.hero, 1, p, tm * 6., 0., &lk, 1., self.custom_hat()); }
            _ => { for i in 0..3 { let a = i as f32 * PI / 3. + tm; draw_line(p.x - a.cos() * 13., p.y - a.sin() * 13., p.x + a.cos() * 13., p.y + a.sin() * 13., 3., rgb(180, 230, 255)); } }
        }
    }
    fn draw_jelly(&self, j: &Jelly) {
        let p = j.pos;
        if vecart::enabled() {
            let k = ((j.ph * 3.).rem_euclid(PI * 2.) / (PI * 2.) * 4.) as usize % 4;
            let name = if self.theme == 3 { ["jellyd:0", "jellyd:1", "jellyd:2", "jellyd:3"][k] } else { ["jelly:0", "jelly:1", "jelly:2", "jelly:3"][k] };
            if vecart::draw(name, p + vec2(0., 14.), 62., 1., 0., 1., None, 1.) { return; }
        }
        let pulse = (j.ph * 3.).sin() * 0.12; let c = Color::new(1., 0.5, 0.85, 0.65);
        for k in 0..5 { let x0 = p.x - 16. + k as f32 * 8.; let mut prev = vec2(x0, p.y);
            for s in 1..8 { let pt = vec2(x0 + (j.ph * 3. + s as f32 * 0.8 + k as f32).sin() * 5., p.y + s as f32 * 7.); draw_line(prev.x, prev.y, pt.x, pt.y, 2., wa(c, 0.8)); prev = pt; } }
        let mut pts = vec![]; for i in 0..=12 { let a = PI + i as f32 / 12. * PI; pts.push(vec2(p.x + a.cos() * 26. * (1. + pulse), p.y + a.sin() * 22. * (1. - pulse))); }
        fan(vec2(p.x, p.y), &pts, c); draw_circle(p.x - 7., p.y - 10., 5., Color::new(1., 1., 1., 0.4));
    }
    fn draw_boss(&self, b: &Boss, alpha: f32) {
        let lk = boss_look(b.kind); let tm = self.t;
        let shake = if b.state == 1 { vec2((tm * 60.).sin() * 4., 0.) } else { Vec2::ZERO };
        let tilt = if b.state == 4 { 0.5 } else { (b.vel.y / (b.vel.x.abs() + 150.)).atan() * 0.5 };
        let a = if b.state == 4 { alpha * (b.t / 2.6).clamp(0., 1.) } else { alpha };
        let btint = if b.flash > 0. { Some(rgb(255, 80, 60)) } else { None };
        vfish(if b.kind == 1 { 31 } else { 32 }, b.pos + shake, b.dir, tilt, b.phase, b.mouth, &lk, a, btint);
        if b.state == 3 { for k in 0..4 { let ang = tm * 3. + k as f32 * PI / 2.; draw_star(b.pos + vec2(ang.cos() * 50., -lk.len * lk.h * 0.6 + ang.sin() * 12.), 9., ang, rgb(255, 240, 120)); } }
        if b.state == 1 { text_c("!", b.pos.x, b.pos.y - lk.len * lk.h * 0.7, 70., rgb(255, 70, 60)); }
    }
    fn draw_dark(&self) {
        let (vw, vh) = (self.vw, self.vh); let c = self.if_alive_pos();
        let r = 180. + self.p.tier as f32 * 45.; let col = Color::new(0., 0., 0., 0.96);
        draw_texture_ex(&self.vignette, c.x - r, c.y - r, WHITE, DrawTextureParams { dest_size: Some(vec2(r * 2., r * 2.)), ..Default::default() });
        draw_rectangle(0., 0., vw, (c.y - r).max(0.), col); draw_rectangle(0., c.y + r, vw, vh, col);
        draw_rectangle(0., c.y - r, (c.x - r).max(0.), r * 2., col); draw_rectangle(c.x + r, c.y - r, vw, r * 2., col);
        let tm = self.t;
        for j in &self.jellies { draw_circle(j.pos.x, j.pos.y - 6., 30., Color::new(1., 0.4, 0.8, 0.18)); self.draw_jelly(j); }
        for f in &self.fish { let s = *species_get(f.sp); if s.tier > self.p.tier { let e = f.pos + vec2(f.dir * s.look.len * 0.28, -s.look.len * s.look.h * 0.12);
            draw_circle(e.x, e.y, 6., Color::new(1., 0.9, 0.3, 0.35)); draw_circle(e.x, e.y, 2.5, rgb(255, 240, 120)); } }
        for k in &self.pickups { draw_circle(k.pos.x, k.pos.y, 26., Color::new(0.7, 0.9, 1., 0.12 + 0.05 * (tm * 4.).sin())); self.draw_pickup(k); }
        for m in &self.mines { draw_circle(m.pos.x, m.pos.y - 14., 6., Color::new(1., 0.2, 0.2, 0.5 + 0.5 * (tm * 6.).sin())); }
        if let Some(b) = &self.boss { self.draw_boss(b, 0.55); }
    }
    fn if_alive_pos(&self) -> Vec2 { if self.p.dead > 0. { vec2(self.vw / 2., HUD_H + 80.) } else { self.p.pos } }
    fn draw_warnings(&self) {
        let tm = self.t;
        for f in &self.fish { let s = *species_get(f.sp); if s.tier > self.p.tier && !s.ambient && (f.pos.x < 0. || f.pos.x > self.vw) && f.age < 6. {
            let x = if f.pos.x < 0. { 34. } else { self.vw - 34. }; let a = 0.6 + 0.4 * (tm * 10.).sin();
            draw_circle(x, f.pos.y, 24., wa(rgb(230, 40, 40), a)); draw_circle_lines(x, f.pos.y, 24., 3., wa(WHITE, a)); text_c("!", x, f.pos.y + 14., 40., wa(WHITE, a)); } }
    }
    fn wood(&self, r: Rect) {
        let base = rgb(130, 82, 42);
        draw_rectangle(r.x, r.y, r.w, r.h, base);
        let planks = ((r.h / 24.).round() as i32).max(1); let ph = r.h / planks as f32;
        for i in 0..planks { let y = r.y + i as f32 * ph; let c = mix(base, if i % 2 == 0 { rgb(150, 98, 52) } else { rgb(115, 70, 36) }, 0.6);
            draw_rectangle(r.x, y, r.w, ph, c);
            for g in 0..((r.w / 70.) as i32) { let gx = r.x + g as f32 * 70. + (i * 23 % 40) as f32; draw_line(gx, y + ph * 0.35, gx + 50., y + ph * 0.45, 1.2, Color::new(0.25, 0.13, 0.05, 0.35)); }
            draw_line(r.x, y + ph, r.x + r.w, y + ph, 2., rgb(70, 40, 18));
            for nx in [r.x + 10., r.x + r.w - 10.] { draw_circle(nx, y + ph / 2., 2.6, rgb(200, 190, 170)); } }
        draw_rectangle_lines(r.x, r.y, r.w, r.h, 3., rgb(60, 34, 14));
    }
    fn draw_hud(&self) {
        let l = self.cur(); let vw = self.vw; let tm = self.t;
        self.wood(Rect::new(0., 0., vw, HUD_H));
        let full = l.boss > 0 || (l.timed > 0. && !self.time_attack && !self.endless_mode);
        let frac = if full { 1. } else { (self.p.growth / GOAL).clamp(0., 1.) };
        let letters = ["C", "H", "O", "M", "P"];
        if vw < 820. {
            // Compact two-row HUD for portrait screens
            let mut lk = self.custom_look(self.hero, 1); lk.len = 28.;
            vhero(self.hero, 2, vec2(26., 22.), tm * 4., 0., &lk, 1., self.custom_hat());
            text_l(&format!("x{}", self.lives.max(0)), 44., 30., 24., WHITE);
            let sc = format!("{}", self.score);
            let d = mtext(&sc, 28.);
            text_l("SCORE", vw - 70. - d.width - 54., 29., 17., rgb(255, 230, 180));
            text_l(&sc, vw - 66. - d.width, 31., 28., WHITE);
            self.wood(Rect::new(vw - 54., 6., 46., 46.));
            draw_rectangle(vw - 39., 17., 5., 24., WHITE);
            draw_rectangle(vw - 28., 17., 5., 24., WHITE);

            let x0 = 14.; let gw = (vw * 0.44).clamp(150., 240.);
            draw_rectangle(x0, 56., gw, 10., rgb(50, 28, 12));
            draw_rectangle(x0 + 2., 58., (gw - 4.) * frac, 6., mix(rgb(120, 230, 90), rgb(255, 220, 70), frac));
            for (i, (spi, at)) in [(0usize, 0.0f32), (9, T2 / GOAL), (16, T3 / GOAL)].iter().enumerate() {
                let x = x0 + 12. + (gw - 24.) * at; let ok = full || self.p.tier as usize > i;
                if i > 0 { draw_line(x0 + gw * at, 53., x0 + gw * at, 68., 2., rgb(60, 34, 14)); }
                let mut lk = species_get(*spi).look; lk.len = [20., 25., 30.][i];
                vfish(*spi, vec2(x, 42.), 1., 0., tm * 3. + i as f32, 0., &lk, if ok { 1. } else { 0.4 }, if ok { None } else { Some(rgb(60, 40, 40)) });
            }
            let x1 = x0 + gw + 18.;
            for (i, s) in letters.iter().enumerate() {
                let lit = (i as u8) < self.chomp; let x = x1 + i as f32 * 24.;
                draw_circle(x + 10., 53., 11., if lit { rgb(255, 200, 50) } else { rgb(80, 48, 22) });
                text_c(s, x + 10., 61., 22., if lit { rgb(120, 40, 10) } else { rgb(150, 110, 80) });
            }
            if self.chomp_lvl > 0 { text_l(&format!("x{}", self.chomp_lvl + 1), x1 + 124., 61., 20., rgb(255, 220, 80)); }
        } else {
            let mut lk = self.custom_look(self.hero, 1); lk.len = 38.;
            vhero(self.hero, 2, vec2(34., 38.), tm * 4., 0., &lk, 1., self.custom_hat());
            text_l(&format!("x{}", self.lives.max(0)), 58., 48., 32., WHITE);
            let x0 = 130.; let gw = (vw * 0.30).clamp(240., 440.);
            draw_rectangle(x0, 50., gw, 13., rgb(50, 28, 12));
            draw_rectangle(x0 + 2., 52., (gw - 4.) * frac, 9., mix(rgb(120, 230, 90), rgb(255, 220, 70), frac));
            for (i, (spi, at)) in [(0usize, 0.0f32), (9, T2 / GOAL), (16, T3 / GOAL)].iter().enumerate() {
                let x = x0 + 18. + (gw - 36.) * at; let ok = full || self.p.tier as usize > i;
                if i > 0 { draw_line(x0 + gw * at, 46., x0 + gw * at, 66., 3., rgb(60, 34, 14)); }
                let mut lk = species_get(*spi).look; lk.len = [26., 34., 42.][i];
                vfish(*spi, vec2(x, 26.), 1., 0., tm * 3. + i as f32, 0., &lk, if ok { 1. } else { 0.4 }, if ok { None } else { Some(rgb(60, 40, 40)) });
            }
            let x1 = x0 + gw + 26.;
            for (i, s) in letters.iter().enumerate() {
                let lit = (i as u8) < self.chomp; let x = x1 + i as f32 * 30.;
                draw_circle(x + 12., 30., 14., if lit { rgb(255, 200, 50) } else { rgb(80, 48, 22) });
                text_c(s, x + 12., 40., 28., if lit { rgb(120, 40, 10) } else { rgb(150, 110, 80) });
            }
            if self.chomp_lvl > 0 { text_c(&format!("x{}", self.chomp_lvl + 1), x1 + 72., 66., 24., rgb(255, 220, 80)); }
            let sc = format!("{}", self.score);
            let d = mtext(&sc, 40.);
            text_l("SCORE", vw - 90. - d.width - 70., 46., 22., rgb(255, 230, 180)); text_l(&sc, vw - 84. - d.width, 50., 40., WHITE);
            self.wood(Rect::new(vw - 66., 8., 56., 56.)); draw_rectangle(vw - 48., 22., 7., 28., WHITE); draw_rectangle(vw - 34., 22., 7., 28., WHITE);
        }
        // under-hud info
        let mut y = HUD_H + 28.;
        if self.endless_mode { text_c(&format!("WAVE {}", self.endless_wave.max(1)), vw / 2., y + 6., 36., rgb(255, 230, 150)); y += 34.; }
        if l.timed > 0. { let s = self.timer.ceil() as i32; text_c(&format!("{}:{:02}", s / 60, s % 60), vw / 2., y + 6., 40., if s <= 10 { rgb(255, 120, 100) } else { WHITE }); y += 34.; }
        if let Some(b) = &self.boss {
            let w = (vw - 40.).min(420.); let x = vw / 2. - w / 2.;
            text_c(if b.kind == 1 { "RUSTFANG" } else { "GORGEMAW" }, vw / 2., y + 4., 26., rgb(255, 200, 180));
            draw_rectangle(x, y + 10., w, 16., rgb(40, 10, 10)); draw_rectangle(x + 2., y + 12., (w - 4.) * (b.hp.max(0) as f32 / b.maxhp as f32), 12., rgb(230, 50, 40));
            draw_rectangle_lines(x, y + 10., w, 16., 2., rgb(255, 220, 200));
        }
        let mut sx = 16.; let sy = HUD_H + 26.;
        for (on, s, c) in [(self.p.speed > 0., "SPEED", rgb(120, 255, 200)), (self.freeze > 0., "FREEZE", rgb(160, 220, 255)), (self.p.sick > 0., "SICK", rgb(170, 255, 80))] {
            if on { text_l(s, sx, sy, 24., c); sx += 100.; } }
        // ability button (desktop / non-touch); touch uses tap-other-side with a compact status gauge
        if !self.touch_controls_on() {
            let c = self.ab_center(); let r = 52.; let full = self.ability >= 1.;
            draw_circle(c.x, c.y, r + 4., Color::new(0., 0., 0., 0.35));
            let n = 32; let k = (self.ability * n as f32) as usize;
            for i in 0..k { let a0 = -PI / 2. + i as f32 / n as f32 * 2. * PI; let a1 = a0 + 2. * PI / n as f32;
                draw_triangle(c, c + vec2(a0.cos(), a0.sin()) * r, c + vec2(a1.cos(), a1.sin()) * r, if full { rgb(120, 220, 255) } else { Color::new(0.4, 0.75, 1., 0.55) }); }
            draw_circle_lines(c.x, c.y, r, 3., if full { mix(WHITE, rgb(120, 220, 255), (tm * 6.).sin() * 0.5 + 0.5) } else { Color::new(1., 1., 1., 0.6) });
            text_c(HEROES[self.hero].ab, c.x, c.y + 8., 26., WHITE);
        } else {
            let margin = 46.;
            let c = if self.save.left_handed { vec2(margin, self.vh - margin) } else { vec2(self.vw - margin, self.vh - margin) };
            let r = 28.;
            let full = self.ability >= 1.;
            draw_circle(c.x, c.y, r, Color::new(0., 0., 0., 0.25));
            let n = 24; let k = (self.ability * n as f32) as usize;
            for i in 0..k {
                let a0 = -PI / 2. + i as f32 / n as f32 * 2. * PI; let a1 = a0 + 2. * PI / n as f32;
                let p0 = c + vec2(a0.cos(), a0.sin()) * r; let p1 = c + vec2(a1.cos(), a1.sin()) * r;
                draw_line(p0.x, p0.y, p1.x, p1.y, 3., if full { rgb(255, 210, 80) } else { Color::new(0.5, 0.85, 1.0, 0.55) });
            }
            text_c(HEROES[self.hero].ab, c.x, c.y + 5., 14., Color::new(1., 1., 1., if full { 0.9 } else { 0.55 }));
        }
    }
    fn draw_play(&mut self) {
        let shake = if self.shake > 0. { vec2(rf(-6., 6.), rf(-6., 6.)) * self.shake * 2. } else { Vec2::ZERO };
        let world_fx = if !self.save.pixel_style { self.begin_world_rt(shake) } else { false };
        if !world_fx {
            set_camera(&Camera2D { target: vec2(self.vw / 2., self.vh / 2.) - shake, zoom: vec2(2. / self.vw, 2. / self.vh), ..Default::default() });
        }
        let px = self.p.pos.x - self.vw / 2.;
        let bubble_triplets: Vec<(f32, f32, f32)> = self.bubbles.iter().map(|b| (b.x, b.y, b.z)).collect();
        if !(vecart::enabled() && vecart::draw_background(self.theme, px, self.vw, self.vh, self.t, self.floor_y(), &bubble_triplets)) { draw_reef_bg(self.theme, px, self.vw, self.vh, self.t, self.floor_y(), &bubble_triplets); }
        self.draw_world();
        vecart::draw_foreground(self.theme, px, self.vw, self.vh, self.floor_y());
        if THEMES[self.theme].dark { self.draw_dark(); }
        for t in &self.texts { text_c(&t.s, t.pos.x, t.pos.y, t.size, wa(t.col, (t.life * 2.).min(1.))); }
        self.draw_warnings();
        if world_fx { self.end_world_rt(); } else { self.set_cam(); }
        self.draw_hud();
        self.draw_touch_controls();
        if self.msg.1 > 0. { let a = self.msg.1.min(1.); let sz = 64. + (1.8 - self.msg.1).max(0.) * 4.; text_c(&self.msg.0, self.vw / 2., self.vh * 0.42, sz, wa(self.msg.2, a)); }
    }
    fn set_cam(&self) {
        let rt = if self.save.pixel_style { self.pixel.as_ref().map(|fx| fx.rt.clone()) } else { None };
        set_camera(&Camera2D { target: vec2(self.vw / 2., self.vh / 2.), zoom: vec2(2. / self.vw, 2. / self.vh), render_target: rt, ..Default::default() });
    }

    fn button(&self, label: &str, r: Rect, m: Vec2, clicked: bool) -> bool {
        let hover = r.contains(m);
        self.wood(r); if hover { draw_rectangle(r.x, r.y, r.w, r.h, Color::new(1., 1., 0.8, 0.15)); }
        text_c(label, r.x + r.w / 2., r.y + r.h / 2. + 12., (r.h * 0.55).min(38.), if hover { rgb(255, 240, 160) } else { WHITE });
        if hover && clicked { self.sfx(S_CLICK); true } else { false }
    }
    fn panel(&self, r: Rect) {
        draw_rectangle(r.x + 6., r.y + 8., r.w, r.h, Color::new(0., 0., 0., 0.35));
        draw_rectangle(r.x, r.y, r.w, r.h, Color::new(0.06, 0.16, 0.26, 0.88));
        draw_rectangle_lines(r.x, r.y, r.w, r.h, 4., rgb(230, 200, 140));
    }
    fn menu_ambient(&mut self, dt: f32) {
        self.lt += dt;
        if self.fish.len() < 12 && rf(0., 1.) < dt * 2. {
            let spi = ri(0, SPECIES_COUNT); let s = *species_get(spi); let left = rf(0., 1.) < 0.5;
            self.fish.push(Fish { sp: spi, pos: vec2(if left { -s.look.len } else { self.vw + s.look.len }, rf(HUD_H, self.vh - 80.)), vel: Vec2::ZERO, dir: if left { 1. } else { -1. }, speed: s.speed, phase: 0., mouth: 0., stun: 0., confused: 0., age: 0., alive: true, talk: "", talk_t: 0., intruder: false });
        }
        let vw = self.vw;
        for f in self.fish.iter_mut() { f.vel = vec2(f.dir * f.speed, (f.phase * 0.3).sin() * 20.); f.pos += f.vel * dt; f.phase += dt * 7.; }
        self.fish.retain(|f| f.pos.x > -300. && f.pos.x < vw + 300.);
    }

    fn frame(&mut self) {
        if !touches().is_empty() { self.touch_mode = true; }
        let (sw, sh) = (screen_width(), screen_height()); let asp = sw / sh.max(1.);
        let mobile = self.touch_mode || cfg!(target_os = "android") || asp < 1.0;
        if mobile {
            if asp >= 1.15 { self.vh = 500.; self.vw = 500. * asp; } else { self.vw = 560.; self.vh = 560. / asp; }
        } else {
            if asp >= 1.25 { self.vh = 720.; self.vw = 720. * asp; } else { self.vw = 900.; self.vh = 900. / asp; }
        }
        let dt = get_frame_time().min(0.05); self.t += dt; self.block -= dt;
        if is_key_pressed(KeyCode::M) { self.save.sound = !self.save.sound; self.flush_save(); }
        clear_background(BLACK);
        let full_px_fx = if self.save.pixel_style { self.begin_world_rt(Vec2::ZERO) } else { false };
        if !full_px_fx { self.set_cam(); }
        let m = self.mouse(); let clicked = is_mouse_button_pressed(MouseButton::Left) && self.block <= 0.;
        let (vw, vh) = (self.vw, self.vh); let cx = vw / 2.;
        match self.scene {
            Scene::Play => {
                self.tick_autosave(dt);
                self.update_play(dt);
                self.draw_play();
            }
            Scene::Menu => {
                self.menu_ambient(dt);
                self.draw_bg(0, (m.x - cx) * 0.5);
                for f in &self.fish { vfish(f.sp, f.pos, f.dir, 0., f.phase, 0., &species_get(f.sp).look, 1., None); }
                let compact_h = vh < 620.;
                let tm = self.t; let title = "CHOMP";
                let size = if compact_h { 74. } else if vw < 700. { (vw * 0.16).clamp(64., 92.) } else { 104. };
                let title_y = if compact_h { 72. } else { 118. };
                let d = mtext(title, size); let mut x = cx - d.width / 2.;
                for (i, ch) in title.chars().enumerate() { let s = ch.to_string(); let w = mtext(&s, size).width; let y = title_y + (tm * 3. + i as f32 * 0.5).sin() * 7.;
                    dtext(&s, x + 5., y + 6., size, Color::new(0., 0.1, 0.2, 0.5)); dtext(&s, x, y, size, mix(rgb(255, 210, 60), rgb(255, 120, 60), i as f32 / 5.)); x += w; }
                text_c("Eat. Grow. Rule the reef.", cx, if compact_h { 106. } else { 168. }, if compact_h { 22. } else { 28. }, rgb(220, 245, 255));
                let fish_y = if compact_h { 142. } else { 220. };
                let spread = if vw < 700. { 86. } else { 104. };
                for h in 0..HEROES.len() {
                    let unlocked = self.save.hero_unlocked(h);
                    let selected = h == self.ta_hero;
                    let mut lk = if selected && self.save.hero_custom { self.custom_look(h, 2) } else { hero_look(h, 2) };
                    lk.len = if compact_h { 40. } else if vw < 700. { 46. } else { 54. };
                    let alpha = if unlocked { 1. } else { 0.35 };
                    let fx = cx + (h as f32 - (HEROES.len() - 1) as f32 * 0.5) * spread;
                    let fy = fish_y + (tm * 2. + h as f32).sin() * 5.;
                    if selected { draw_circle(fx, fy, lk.len * 0.52, Color::new(1.0, 0.9, 0.4, 0.18)); }
                    vhero(h, 2, vec2(fx, fy), tm * 6. + h as f32, 0., &lk, alpha, if selected { self.custom_hat() } else { 0 });
                }
                let has_cont = self.save.has_continue();
                if compact_h {
                    // Two-column layout for mobile landscape
                    let bw = 236.; let bh = 40.; let gap = 14.; let mut row_y = 176.;
                    let mut items: Vec<(&str, u8)> = Vec::new();
                    if has_cont { items.push(("CONTINUE", 0)); }
                    items.push(("PLAY STORY", 1));
                    items.push(("CUSTOMIZE", 7));
                    items.push(("CHAPTERS", 2));
                    items.push(("ENDLESS REEF", 3));
                    items.push(("TIME ATTACK", 4));
                    items.push(("STATS", 5));
                    items.push(("SETTINGS", 6));
                    for pair in items.chunks(2) {
                        let start_x = if pair.len() == 2 { cx - bw - gap / 2. } else { cx - bw / 2. };
                        for (idx, (label, act)) in pair.iter().enumerate() {
                            let r = Rect::new(start_x + idx as f32 * (bw + gap), row_y, bw, bh);
                            if self.button(label, r, m, clicked) {
                                match act {
                                    0 => { self.time_attack = false; self.endless_mode = false; self.score = 0; self.lives = 3; self.map_sel = self.save.continue_level(); self.go(Scene::Map); }
                                    1 => { self.time_attack = false; self.endless_mode = false; self.score = 0; self.lives = 3; self.map_sel = 0; self.go(Scene::Map); }
                                    2 => { self.go(Scene::Chapters); }
                                    3 => { if !self.save.hero_unlocked(self.ta_hero) { self.ta_hero = 0; } self.time_attack = false; self.endless_mode = true; self.endless_wave = 0; self.score = 0; self.lives = 3; self.hero = self.ta_hero; self.pending = 0; self.go(Scene::Story); }
                                    4 => { if !self.save.hero_unlocked(self.ta_hero) { self.ta_hero = 0; } self.time_attack = true; self.endless_mode = false; self.score = 0; self.lives = 3; self.start_level(0); }
                                    5 => { self.pause_from = Scene::Menu; self.go(Scene::Stats); }
                                    7 => { self.pause_from = Scene::Menu; self.go(Scene::Customize); }
                                    _ => { self.pause_from = Scene::Menu; self.go(Scene::Settings); }
                                }
                            }
                        }
                        row_y += 46.;
                    }
                    let hw = 340.;
                    if self.button("<", Rect::new(cx - hw / 2., row_y + 2., 48., 38.), m, clicked) {
                        self.ta_hero = (self.ta_hero + HEROES.len() - 1) % HEROES.len();
                        self.flush_save();
                    }
                    if self.button(">", Rect::new(cx + hw / 2. - 48., row_y + 2., 48., 38.), m, clicked) {
                        self.ta_hero = (self.ta_hero + 1) % HEROES.len();
                        self.flush_save();
                    }
                    let h = &HEROES[self.ta_hero];
                    let lock = if self.save.hero_unlocked(self.ta_hero) { String::new() } else { format!(" ({})", h.unlock) };
                    text_c(&format!("{} [{}]{}", h.name, h.ab, lock), cx, row_y + 26., 20., WHITE);
                } else {
                    let bw = (vw - 80.).min(320.); let bh = 48.; let mut y = 258.;
                    if has_cont {
                        if self.button("CONTINUE", Rect::new(cx - bw / 2., y, bw, bh), m, clicked) {
                            self.time_attack = false; self.endless_mode = false; self.score = 0; self.lives = 3;
                            self.map_sel = self.save.continue_level(); self.go(Scene::Map);
                        }
                        y += 54.;
                    }
                    if self.button("PLAY STORY", Rect::new(cx - bw / 2., y, bw, bh), m, clicked) {
                        self.time_attack = false; self.endless_mode = false; self.score = 0; self.lives = 3; self.map_sel = 0; self.go(Scene::Map);
                    }
                    y += 54.;
                    let half = (bw - 12.) / 2.;
                    if self.button("CUSTOMIZE", Rect::new(cx - bw / 2., y, half, bh), m, clicked) { self.pause_from = Scene::Menu; self.go(Scene::Customize); }
                    if self.button("CHAPTERS", Rect::new(cx - bw / 2. + half + 12., y, half, bh), m, clicked) { self.go(Scene::Chapters); }
                    y += 54.;
                    if self.button("ENDLESS REEF", Rect::new(cx - bw / 2., y, bw, bh), m, clicked) {
                        if !self.save.hero_unlocked(self.ta_hero) { self.ta_hero = 0; }
                        self.time_attack = false; self.endless_mode = true; self.endless_wave = 0; self.score = 0; self.lives = 3; self.hero = self.ta_hero;
                        self.pending = 0; self.go(Scene::Story);
                    }
                    y += 54.;
                    if self.button("TIME ATTACK", Rect::new(cx - bw / 2., y, bw, bh), m, clicked) {
                        if !self.save.hero_unlocked(self.ta_hero) { self.ta_hero = 0; }
                        self.time_attack = true; self.endless_mode = false; self.score = 0; self.lives = 3; self.start_level(0);
                    }
                    y += 54.;
                    if self.button("STATS", Rect::new(cx - bw / 2., y, half, bh), m, clicked) { self.pause_from = Scene::Menu; self.go(Scene::Stats); }
                    if self.button("SETTINGS", Rect::new(cx - bw / 2. + half + 12., y, half, bh), m, clicked) { self.pause_from = Scene::Menu; self.go(Scene::Settings); }
                    y += 54.;
                    if self.button("<", Rect::new(cx - bw / 2., y, 52., 44.), m, clicked) {
                        self.ta_hero = (self.ta_hero + HEROES.len() - 1) % HEROES.len();
                        self.flush_save();
                    }
                    if self.button(">", Rect::new(cx + bw / 2. - 52., y, 52., 44.), m, clicked) {
                        self.ta_hero = (self.ta_hero + 1) % HEROES.len();
                        self.flush_save();
                    }
                    let h = &HEROES[self.ta_hero];
                    let lock = if self.save.hero_unlocked(self.ta_hero) { String::new() } else { format!(" ({})", h.unlock) };
                    text_c(&format!("{} [{}]{}", h.name, h.ab, lock), cx, y + 30., 22., WHITE);
                    text_c(if self.save.hero_unlocked(self.ta_hero) { h.title } else { "Locked hero" }, cx, y + 56., 18., rgb(200, 230, 255));
                }
                if vw < 700. {
                    let mut by = vh - 56.;
                    if self.save.best_ta() > 0 { text_c(&format!("Best Time Attack: {}", self.save.best_ta()), cx, by, 20., WHITE); by += 22.; }
                    if self.save.best_endless() > 0 { text_c(&format!("Best Endless: {}", self.save.best_endless()), cx, by, 20., WHITE); }
                    text_c("Joystick: move   Tap other side: Special", cx, vh - 12., 16., Color::new(1., 1., 1., 0.7));
                } else {
                    if self.save.best_ta() > 0 { text_l(&format!("Best Time Attack: {}", self.save.best_ta()), vw - 340., vh - 52., 20., WHITE); }
                    if self.save.best_endless() > 0 { text_l(&format!("Best Endless: {}", self.save.best_endless()), vw - 340., vh - 28., 20., WHITE); }
                    let hint = if mobile { "Joystick: move   Tap other side: Special" } else { "Move: mouse / finger   Ability/Dash: Space, right-click, ability button   Pause: P / Esc" };
                    text_c(hint, cx, vh - 10., 16., Color::new(1., 1., 1., 0.7));
                }
            }
            Scene::Map => {
                self.menu_ambient(dt);
                let sel = self.map_sel.min(LEVELS.len() - 1);
                let cur_l = LEVELS[sel];
                self.draw_bg(cur_l.theme, (self.t * 10.).sin() * 25.);
                for f in &self.fish { vfish(f.sp, f.pos, f.dir, 0., f.phase, 0., &species_get(f.sp).look, 0.45, None); }

                let portrait = vh > vw;
                let compact_h = vh < 620.;

                // Illustrated treasure-map islands & landmarks
                let draw_island = |pos: Vec2, r: f32, palm: bool, tm: f32| {
                    draw_circle(pos.x, pos.y + 4., r * 1.18, Color::new(0.15, 0.72, 0.78, 0.25));
                    draw_circle(pos.x, pos.y + 2., r * 1.04, rgb(175, 138, 86));
                    draw_circle(pos.x, pos.y, r, rgb(224, 192, 128));
                    draw_circle(pos.x - r * 0.15, pos.y - r * 0.12, r * 0.62, rgb(76, 154, 72));
                    if palm {
                        let trunk_top = pos + vec2(r * 0.1, -r * 0.95);
                        draw_line(pos.x, pos.y - r * 0.1, trunk_top.x, trunk_top.y, 4., rgb(125, 82, 42));
                        for k in 0..5 {
                            let a = k as f32 * 2. * PI / 5. + (tm * 1.4 + pos.x).sin() * 0.08;
                            let tip = trunk_top + vec2(a.cos() * r * 0.68, a.sin() * r * 0.42 - 3.);
                            draw_line(trunk_top.x, trunk_top.y, tip.x, tip.y, 3.5, rgb(64, 168, 72));
                        }
                    }
                };
                draw_island(vec2(vw * 0.08, vh * 0.24), if portrait { 26. } else { 36. }, true, self.t);
                draw_island(vec2(vw * 0.92, vh * 0.26), if portrait { 24. } else { 34. }, true, self.t + 1.2);
                draw_island(vec2(vw * 0.50, vh * 0.22), if portrait { 20. } else { 28. }, false, self.t);
                // Sunken ship landmark (Wreck Bay)
                let ship = vec2(vw * 0.28, vh * 0.62);
                draw_triangle(ship + vec2(-28., 6.), ship + vec2(26., 12.), ship + vec2(12., -14.), rgb(110, 74, 44));
                draw_line(ship.x, ship.y, ship.x - 4., ship.y - 32., 3., rgb(90, 60, 36));
                // Skull rock landmark (Blue Hollow)
                let skull = vec2(vw * 0.62, vh * 0.25);
                draw_circle(skull.x, skull.y, 18., rgb(115, 118, 128));
                draw_circle(skull.x - 6., skull.y - 2., 4., rgb(30, 32, 42));
                draw_circle(skull.x + 6., skull.y - 2., 4., rgb(30, 32, 42));
                // Treasure chest landmark at end
                let chest = vec2(vw * 0.90, vh * 0.60);
                draw_rectangle(chest.x - 16., chest.y - 10., 32., 20., rgb(140, 86, 38));
                draw_rectangle(chest.x - 14., chest.y - 12., 28., 6., rgb(255, 215, 65));
                draw_rectangle_lines(chest.x - 16., chest.y - 10., 32., 20., 2., rgb(70, 40, 16));

                // Treasure map parchment border
                draw_rectangle_lines(6., 6., vw - 12., vh - 12., 8., rgb(145, 98, 52));
                draw_rectangle_lines(14., 14., vw - 28., vh - 28., 2., rgb(235, 200, 140));
                text_c("REEF MAP", cx, if compact_h { 44. } else { 58. }, if compact_h { 38. } else { 52. }, rgb(255, 220, 90));
                let biome = match cur_l.theme { 0 => "Sunlit Shallows", 1 => "Wreck Bay", 2 => "Blue Hollow", _ => "Midnight Trench" };
                text_c(biome, cx, if compact_h { 70. } else { 88. }, 20., rgb(190, 238, 255));

                // Compute 11 winding pearl nodes
                let mut nodes: Vec<Vec2> = Vec::with_capacity(LEVELS.len());
                for i in 0..LEVELS.len() {
                    let u = i as f32 / (LEVELS.len() - 1) as f32;
                    if portrait {
                        let y = 128. + u * (vh - 330.).max(220.);
                        let x = cx + (u * PI * 2.5).sin() * (vw * 0.28);
                        nodes.push(vec2(x, y));
                    } else {
                        let pad_x = (vw * 0.09).clamp(64., 120.);
                        let x = pad_x + u * (vw - pad_x * 2.);
                        let y_mid = if compact_h { vh * 0.44 } else { vh * 0.45 };
                        let amp = if compact_h { vh * 0.14 } else { vh * 0.16 };
                        let y = y_mid + (u * PI * 2.6).sin() * amp;
                        nodes.push(vec2(x, y));
                    }
                }

                // Draw luminous gold-pearl trail between nodes
                for i in 0..nodes.len() - 1 {
                    let a = nodes[i]; let b = nodes[i + 1];
                    let unlocked = self.save.level_unlocked(i + 1);
                    let steps = 5;
                    for s in 1..steps {
                        let t = s as f32 / steps as f32;
                        let pt = a.lerp(b, t);
                        if unlocked {
                            draw_circle(pt.x, pt.y, 7.5, Color::new(1.0, 0.90, 0.40, 0.22));
                            draw_circle(pt.x, pt.y, 4.8, rgb(255, 232, 130));
                            draw_circle(pt.x - 1.5, pt.y - 1.5, 1.6, WHITE);
                        } else {
                            draw_circle(pt.x, pt.y, 3.0, Color::new(0.6, 0.75, 0.85, 0.30));
                        }
                    }
                }

                // Draw pearl level nodes
                let node_r = if compact_h { 18. } else if portrait { 22. } else { 23. };
                for (i, pos) in nodes.iter().enumerate() {
                    let l = LEVELS[i];
                    let unlocked = self.save.level_unlocked(i);
                    let cleared = (self.save.story_cleared & (1u16 << i)) != 0;
                    let is_sel = i == sel;
                    if is_sel {
                        let pulse = 1.0 + (self.t * 5.).sin() * 0.12;
                        draw_circle(pos.x, pos.y, node_r * 1.5 * pulse, Color::new(1.0, 0.9, 0.4, 0.30));
                        draw_circle_lines(pos.x, pos.y, node_r * 1.38 * pulse, 2.5, rgb(255, 240, 140));
                    }
                    let base = if !unlocked {
                        rgb(70, 85, 105)
                    } else if l.boss > 0 {
                        rgb(235, 95, 75)
                    } else if l.timed > 0. {
                        rgb(120, 220, 255)
                    } else if cleared {
                        rgb(255, 225, 110)
                    } else {
                        rgb(255, 245, 200)
                    };
                    draw_circle(pos.x + 2., pos.y + 3., node_r, Color::new(0., 0., 0., 0.32));
                    draw_circle(pos.x, pos.y, node_r, base);
                    draw_circle(pos.x - node_r * 0.28, pos.y - node_r * 0.28, node_r * 0.28, Color::new(1., 1., 1., if unlocked { 0.65 } else { 0.2 }));
                    draw_circle_lines(pos.x, pos.y, node_r, 2.5, if is_sel { WHITE } else { rgb(140, 95, 45) });
                    text_c(&format!("{}", i + 1), pos.x, pos.y + 7., if compact_h { 18. } else { 22. }, if unlocked { rgb(40, 25, 10) } else { rgb(170, 185, 200) });
                    let stars = self.save.level_stars[i];
                    if stars > 0 {
                        text_c(&"*".repeat(stars as usize), pos.x, pos.y + node_r + 16., 18., rgb(255, 225, 80));
                    } else if l.boss > 0 {
                        text_c("BOSS", pos.x, pos.y + node_r + 14., 13., rgb(255, 150, 130));
                    } else if l.timed > 0. {
                        text_c("BONUS", pos.x, pos.y + node_r + 14., 13., rgb(160, 235, 255));
                    }
                    if unlocked && clicked && m.distance(*pos) <= node_r + 12. {
                        self.sfx(S_CLICK);
                        if self.map_sel == i {
                            self.begin(i);
                        } else {
                            self.map_sel = i;
                        }
                    }
                }

                // Draw player's customized hero fish next to selected node
                let sp = nodes[sel];
                let mut hl = self.custom_look(cur_l.hero, 2);
                hl.len = if compact_h { 44. } else { 54. };
                let fpos = vec2(sp.x, sp.y - node_r - 22. + (self.t * 3.5).sin() * 4.);
                vhero(cur_l.hero, 2, fpos, self.t * 6., 0., &hl, 1., self.custom_hat());

                // Bottom info & action bar
                let card_w = (vw - 40.).min(720.);
                let card_h = if compact_h { 112. } else if portrait { 148. } else { 126. };
                let card_y = vh - card_h - 18.;
                self.panel(Rect::new(cx - card_w / 2., card_y, card_w, card_h));
                let tag = if cur_l.boss > 0 { " [BOSS]" } else if cur_l.timed > 0. { " [BONUS]" } else { "" };
                text_c(&format!("Level {}: {}{}  (Tap a gold pearl)", sel + 1, cur_l.name, tag), cx, card_y + 30., if compact_h { 22. } else { 26. }, rgb(255, 225, 110));
                let best = self.save.level_best[sel];
                let sub = if best > 0 {
                    format!("Hero: {} ({})   Best: {}", HEROES[cur_l.hero].name, HEROES[cur_l.hero].ab, best)
                } else {
                    format!("Hero: {} ({})", HEROES[cur_l.hero].name, HEROES[cur_l.hero].ab)
                };
                text_c(&sub, cx, card_y + 56., if compact_h { 18. } else { 20. }, rgb(200, 240, 255));
                let bh = if compact_h { 38. } else { 44. };
                let by = card_y + card_h - bh - 12.;
                let gap = 10.;
                let bw = ((card_w - 40. - gap * 2.) / 3.).min(190.);
                let bx0 = cx - (bw * 3. + gap * 2.) / 2.;
                if self.button("BACK", Rect::new(bx0, by, bw, bh), m, clicked) { self.go(Scene::Menu); }
                if self.button("CUSTOMIZE", Rect::new(bx0 + bw + gap, by, bw, bh), m, clicked) { self.pause_from = Scene::Map; self.go(Scene::Customize); }
                if self.button("PLAY", Rect::new(bx0 + (bw + gap) * 2., by, bw, bh), m, clicked) || is_key_pressed(KeyCode::Enter) || is_key_pressed(KeyCode::Space) {
                    self.begin(sel);
                }
            }
            Scene::Customize => {
                self.menu_ambient(dt);
                self.draw_bg(0, 0.);
                let pw = (vw - 28.).min(760.);
                let pad_y = if vh < 620. { 14. } else { 32. };
                let panel = Rect::new(cx - pw / 2., pad_y, pw, vh - pad_y * 2.);
                self.panel(panel);
                let compact = vh < 620.;
                text_c("CUSTOMIZE HERO", cx, panel.y + if compact { 36. } else { 48. }, if compact { 32. } else { 44. }, rgb(255, 215, 70));

                // Live preview fish
                let prev_y = panel.y + if compact { 86. } else { 120. };
                let prev_h = if self.save.hero_unlocked(self.ta_hero) { self.ta_hero } else { 0 };
                let mut lk = self.custom_look(prev_h, self.cust_tier);
                lk.len = if compact { 76. } else { 104. };
                let mouth = if (self.t * 2.).sin() > 0.7 { 0.65 } else { 0. };
                draw_fish_ex(vec2(cx, prev_y + (self.t * 2.5).sin() * 5.), 1., 0., self.t * 6., mouth, &lk, 1., None, self.custom_hat());

                // Size preview toggle
                let sz_lbl = format!("PREVIEW SIZE: TIER {}", self.cust_tier);
                let sz_w = (pw - 48.).min(260.);
                let sz_y = prev_y + if compact { 46. } else { 70. };
                if self.button(&sz_lbl, Rect::new(cx - sz_w / 2., sz_y, sz_w, if compact { 30. } else { 36. }), m, clicked) {
                    self.cust_tier = (self.cust_tier % 3) + 1;
                }

                // 6 customization rows
                let mut y = sz_y + if compact { 36. } else { 44. };
                let row_h = if compact { 31. } else { 40. };
                let row_step = if compact { 35. } else { 46. };
                let rw = (pw - 44.).min(460.);
                let rx = cx - rw / 2.;
                let aw = if compact { 44. } else { 54. };

                let rows: [(&str, String); 6] = [
                    ("BODY", BODY_COLS[self.save.hero_body as usize % BODY_COLS.len()].1.to_string()),
                    ("BELLY", BELLY_COLS[self.save.hero_belly as usize % BELLY_COLS.len()].1.to_string()),
                    ("FINS", FIN_COLS[self.save.hero_fin as usize % FIN_COLS.len()].1.to_string()),
                    ("PATTERN", PATTERN_NAMES[self.save.hero_pattern as usize % PATTERN_NAMES.len()].to_string()),
                    ("SHAPE", STYLE_NAMES[self.save.hero_style as usize % STYLE_NAMES.len()].to_string()),
                    ("HAT", HAT_NAMES[self.save.hero_hat as usize % HAT_NAMES.len()].to_string()),
                ];
                for (ri_idx, (cat, val)) in rows.iter().enumerate() {
                    if self.button("<", Rect::new(rx, y, aw, row_h), m, clicked) {
                        self.save.hero_custom = true;
                        match ri_idx {
                            0 => self.save.hero_body = (self.save.hero_body + BODY_COLS.len() as u8 - 1) % BODY_COLS.len() as u8,
                            1 => self.save.hero_belly = (self.save.hero_belly + BELLY_COLS.len() as u8 - 1) % BELLY_COLS.len() as u8,
                            2 => self.save.hero_fin = (self.save.hero_fin + FIN_COLS.len() as u8 - 1) % FIN_COLS.len() as u8,
                            3 => self.save.hero_pattern = (self.save.hero_pattern + PATTERN_NAMES.len() as u8 - 1) % PATTERN_NAMES.len() as u8,
                            4 => self.save.hero_style = (self.save.hero_style + STYLE_NAMES.len() as u8 - 1) % STYLE_NAMES.len() as u8,
                            _ => self.save.hero_hat = (self.save.hero_hat + HAT_NAMES.len() as u8 - 1) % HAT_NAMES.len() as u8,
                        }
                        self.flush_save();
                    }
                    if self.button(">", Rect::new(rx + rw - aw, y, aw, row_h), m, clicked) {
                        self.save.hero_custom = true;
                        match ri_idx {
                            0 => self.save.hero_body = (self.save.hero_body + 1) % BODY_COLS.len() as u8,
                            1 => self.save.hero_belly = (self.save.hero_belly + 1) % BELLY_COLS.len() as u8,
                            2 => self.save.hero_fin = (self.save.hero_fin + 1) % FIN_COLS.len() as u8,
                            3 => self.save.hero_pattern = (self.save.hero_pattern + 1) % PATTERN_NAMES.len() as u8,
                            4 => self.save.hero_style = (self.save.hero_style + 1) % STYLE_NAMES.len() as u8,
                            _ => self.save.hero_hat = (self.save.hero_hat + 1) % HAT_NAMES.len() as u8,
                        }
                        self.flush_save();
                    }
                    let label = if self.save.hero_custom { format!("{}: {}", cat, val) } else { format!("{}: Default", cat) };
                    text_c(&label, cx, y + row_h * 0.5 + 7., if compact { 18. } else { 22. }, WHITE);
                    y += row_step;
                }

                let by = panel.y + panel.h - if compact { 46. } else { 58. };
                let bh = if compact { 36. } else { 46. };
                let gap = 10.;
                let bw = ((pw - 48. - gap * 2.) / 3.).min(180.);
                let bx0 = cx - (bw * 3. + gap * 2.) / 2.;
                if self.button("RANDOM", Rect::new(bx0, by, bw, bh), m, clicked) {
                    self.save.hero_custom = true;
                    self.save.hero_body = ri(0, BODY_COLS.len()) as u8;
                    self.save.hero_belly = ri(0, BELLY_COLS.len()) as u8;
                    self.save.hero_fin = ri(0, FIN_COLS.len()) as u8;
                    self.save.hero_pattern = ri(0, PATTERN_NAMES.len()) as u8;
                    self.save.hero_style = ri(0, STYLE_NAMES.len()) as u8;
                    self.save.hero_hat = ri(0, HAT_NAMES.len()) as u8;
                    self.flush_save();
                }
                if self.button("RESET", Rect::new(bx0 + bw + gap, by, bw, bh), m, clicked) {
                    self.save.hero_custom = false;
                    self.save.hero_body = 0; self.save.hero_belly = 0; self.save.hero_fin = 0;
                    self.save.hero_pattern = 0; self.save.hero_style = 0; self.save.hero_hat = 0;
                    self.flush_save();
                }
                let back = self.pause_from;
                if self.button("DONE", Rect::new(bx0 + (bw + gap) * 2., by, bw, bh), m, clicked) {
                    self.flush_save();
                    self.go(back);
                }
            }
            Scene::Chapters => {
                self.menu_ambient(dt); self.draw_bg(2, 0.);
                for f in &self.fish { vfish(f.sp, f.pos, f.dir, 0., f.phase, 0., &species_get(f.sp).look, 1., None); }
                let compact_h = vh < 620.;
                text_c("CHAPTERS", cx, if compact_h { 52. } else { 80. }, if compact_h { 48. } else { 64. }, rgb(255, 210, 60));
                let cols = if vw < 680. { 2 } else if vw < 1100. { 3 } else { 4 };
                let gap = 12.;
                let bw = ((vw - 40. - (cols as f32 - 1.) * gap) / cols as f32).min(290.);
                let bh = if compact_h { 44. } else { 60. };
                let row_step = if compact_h { 68. } else { 90. };
                let top_y = if compact_h { 78. } else { 126. };
                let total = cols as f32 * bw + (cols - 1) as f32 * gap; let x0 = cx - total / 2.;
                for (i, l) in LEVELS.iter().enumerate() {
                    let r = Rect::new(x0 + (i % cols) as f32 * (bw + gap), top_y + (i / cols) as f32 * row_step, bw, bh);
                    let unlocked = self.save.level_unlocked(i);
                    let stars = self.save.level_stars[i];
                    let star_s = if stars > 0 { format!(" {}", "*".repeat(stars as usize)) } else { String::new() };
                    let label = if unlocked { format!("{}. {}{}", i + 1, l.name, star_s) } else { format!("{}. Locked", i + 1) };
                    if unlocked {
                        if self.button(&label, r, m, clicked) { self.time_attack = false; self.endless_mode = false; self.score = 0; self.lives = 3; self.begin(i); }
                    } else {
                        self.wood(r); text_c(&label, r.x + r.w / 2., r.y + r.h / 2. + 10., (r.h * 0.45).min(26.), Color::new(1., 1., 1., 0.45));
                    }
                    let tag = if !unlocked { "—" } else if l.boss > 0 { "BOSS" } else if l.timed > 0. { "BONUS" } else if THEMES[l.theme].dark { "DARK" } else { "" };
                    let best = self.save.level_best[i];
                    let sub = if unlocked && best > 0 { format!("{}  best {}", tag, best) } else { format!("{} {}", HEROES[l.hero].name, tag) };
                    text_c(&sub, r.x + bw / 2., r.y + bh + 15., 16., rgb(200, 230, 255));
                }
                if self.button("BACK", Rect::new(cx - 110., vh - (if compact_h { 58. } else { 84. }), 220., if compact_h { 44. } else { 54. }), m, clicked) { self.go(Scene::Menu); }
            }
            Scene::Story => {
                let victory = self.pending >= LEVELS.len();
                let endless_intro = self.endless_mode && self.pending == 0;
                let th = if victory || endless_intro { 0 } else { LEVELS[self.pending].theme };
                self.draw_bg(th, (self.t * 20.).sin() * 50.);
                let text = if victory { VICTORY } else if endless_intro { ENDLESS_LEVEL.story } else { LEVELS[self.pending].story };
                let mut it = text.splitn(2, '|'); let mut title = it.next().unwrap_or("").to_string(); let body = it.next().unwrap_or("");
                if endless_intro { title = "ENDLESS REEF".into(); }
                let w = (vw - 32.).min(1000.);
                let pad_y = (vh * 0.08).clamp(20., 80.);
                let r = Rect::new(cx - w / 2., pad_y, w, vh - pad_y * 2.); self.panel(r);
                let compact = r.h < 420. || vw < 680.;
                text_c(&title, cx, r.y + if compact { 46. } else { 70. }, if compact { 34. } else { 50. }, rgb(255, 210, 60));
                let hero = if victory { 0 } else if endless_intro { self.ta_hero } else { LEVELS[self.pending].hero };
                let heroes: Vec<usize> = if victory { vec![0, 1, 2] } else { vec![hero] };
                let fish_y = r.y + if compact { 105. } else { 150. };
                for (i, h) in heroes.iter().enumerate() { let mut lk = hero_look(*h, 3); lk.len = if compact { 74. } else { 110. }; let x = cx + (i as f32 - (heroes.len() - 1) as f32 / 2.) * if compact { 110. } else { 150. };
                    vhero(*h, 3, vec2(x, fish_y + (self.t * 2. + i as f32).sin() * 6.), self.t * 6., 0., &lk, 1., 0); }
                if !victory { let h = &HEROES[hero]; text_c(&format!("{} {}  -  Ability: {}", h.name, h.title, h.ab), cx, r.y + if compact { 160. } else { 225. }, if compact { 20. } else { 26. }, rgb(200, 240, 255)); }
                let body_sz = if compact { 22. } else { 30. };
                let line_h = if compact { 28. } else { 38. };
                let body_y = r.y + if compact { 196. } else { 280. };
                for (i, line) in wrap(body, w - 56., body_sz).iter().enumerate() { text_c(line, cx, body_y + i as f32 * line_h, body_sz, WHITE); }
                text_c("Tap / click to continue", cx, r.y + r.h - 20., if compact { 22. } else { 26. }, wa(rgb(255, 240, 180), 0.6 + 0.4 * (self.t * 4.).sin()));
                if clicked || is_key_pressed(KeyCode::Enter) || is_key_pressed(KeyCode::Space) {
                    self.sfx(S_CLICK);
                    if victory { self.flush_save(); self.go(Scene::Victory); }
                    else if self.endless_mode && self.pending == 0 { self.start_level(0); }
                    else { let p = self.pending; self.start_level(p); }
                }
            }
            Scene::Paused => {
                self.draw_play(); self.set_cam();
                draw_rectangle(0., 0., vw, vh, Color::new(0., 0., 0., 0.5));
                let pw = (vw - 40.).min(440.); let ph = (vh - 40.).min(440.);
                let py = vh / 2. - ph / 2.;
                let compact = ph < 400.;
                let bh = if compact { 42. } else { 54. }; let step = if compact { 48. } else { 62. };
                let bw = (pw - 60.).min(300.);
                self.panel(Rect::new(cx - pw / 2., py, pw, ph));
                text_c("PAUSED", cx, py + if compact { 46. } else { 60. }, if compact { 42. } else { 56. }, WHITE);
                let mut y = py + if compact { 72. } else { 104. };
                if self.button("RESUME", Rect::new(cx - bw / 2., y, bw, bh), m, clicked) || is_key_pressed(KeyCode::Escape) || is_key_pressed(KeyCode::P) { self.go(Scene::Play); }
                y += step;
                if self.save.discovered.count_ones() > 0 {
                    if self.button("REEF GUIDE", Rect::new(cx - bw / 2., y, bw, bh), m, clicked) { self.pause_from = Scene::Paused; self.go(Scene::ReefGuide); }
                    y += step;
                }
                if self.button("STATS", Rect::new(cx - bw / 2., y, bw, bh), m, clicked) { self.pause_from = Scene::Paused; self.go(Scene::Stats); }
                y += step;
                if self.button("SETTINGS", Rect::new(cx - bw / 2., y, bw, bh), m, clicked) { self.pause_from = Scene::Paused; self.go(Scene::Settings); }
                y += step;
                if self.button("MAIN MENU", Rect::new(cx - bw / 2., y, bw, bh), m, clicked) { self.flush_save(); self.fish.clear(); self.endless_mode = false; self.go(Scene::Menu); }
            }
            Scene::ReefGuide => {
                self.draw_play(); self.set_cam();
                draw_rectangle(0., 0., vw, vh, Color::new(0., 0., 0., 0.55));
                let cols = if vw < 680. { 1 } else { 2 }; let row_h = 52.; let found = (0..SPECIES_COUNT).filter(|i| (self.save.discovered >> i) & 1 == 1).count();
                let rows = found.div_ceil(cols).max(1);
                let pw = (vw - 32.).min(840.);
                let ph = (rows as f32 * row_h + 150.).min(vh - 48.);
                let panel = Rect::new(cx - pw / 2., vh / 2. - ph / 2., pw, ph);
                self.panel(panel);
                text_c("REEF GUIDE", cx, panel.y + 42., 44., rgb(255, 210, 60));
                text_c(&format!("{} Maldivian species catalogued", found), cx, panel.y + 76., 20., rgb(200, 240, 255));
                let col_w = (pw - 64.) / cols as f32;
                let mut idx = 0usize;
                for spi in 0..SPECIES_COUNT {
                    if (self.save.discovered >> spi) & 1 == 0 { continue; }
                    let col = idx % cols; let row = idx / cols;
                    let x = panel.x + 32. + col as f32 * col_w;
                    let y = panel.y + 104. + row as f32 * row_h;
                    if y + row_h > panel.y + panel.h - 62. { break; }
                    let mut lk = species_get(spi).look; lk.len = 34.;
                    vfish(spi, vec2(x + 24., y + 26.), 1., 0., self.t * 4. + spi as f32, 0., &lk, 1., None);
                    text_l(species_get(spi).common, x + 56., y + 24., 21., WHITE);
                    text_l(&format!("eaten {}", self.save.species_eaten[spi]), x + 56., y + 43., 16., rgb(180, 220, 240));
                    idx += 1;
                }
                let back = if self.pause_from == Scene::Paused { Scene::Paused } else { Scene::Menu };
                if self.button("BACK", Rect::new(cx - 110., panel.y + panel.h - 56., 220., 44.), m, clicked) { self.go(back); }
            }
            Scene::Stats => {
                self.menu_ambient(dt); self.draw_bg(1, 0.);
                let pw = (vw - 32.).min(920.); let pad_y = if vh < 620. { 20. } else { 44. };
                let panel = Rect::new(cx - pw / 2., pad_y, pw, vh - pad_y * 2.);
                self.panel(panel);
                let compact = vh < 620.;
                text_c("STATS / RECORDS", cx, panel.y + if compact { 40. } else { 56. }, if compact { 36. } else { 48. }, rgb(255, 210, 60));
                let lx = panel.x + 32.;
                let mut y = panel.y + if compact { 76. } else { 104. };
                let fs = if compact { 21. } else { 26. }; let ls = if compact { 26. } else { 34. };
                text_l(&format!("Fish eaten: {}", self.save.fish_eaten), lx, y, fs, WHITE); y += ls;
                text_l(&format!("Play time: {}", persist::format_play_time(self.save.play_time)), lx, y, fs, WHITE); y += ls;
                text_l(&format!("Bosses beaten: {}", self.save.bosses_beaten), lx, y, fs, WHITE); y += ls;
                text_l(&format!("Species found: {} / {}", self.save.discovered.count_ones(), SPECIES_COUNT), lx, y, fs, WHITE); y += ls + 8.;
                let mid = cx + 12.;
                let b_fs = if vw < 680. { 18. } else { 22. };
                text_l("Time Attack top 5", lx, y, b_fs + 2., rgb(255, 230, 150));
                text_l("Endless top 5", mid, y, b_fs + 2., rgb(255, 230, 150)); y += 26.;
                for i in 0..persist::N_BOARD {
                    let ta = self.save.ta_board[i]; let en = self.save.endless_board[i];
                    let ta_s = if ta.score > 0 { format!("{}. {}  {}", i + 1, ta.score, persist::format_date(ta.at)) } else { format!("{}. —", i + 1) };
                    let en_s = if en.score > 0 { format!("{}. {}  {}", i + 1, en.score, persist::format_date(en.at)) } else { format!("{}. —", i + 1) };
                    text_l(&ta_s, lx, y, b_fs, WHITE); text_l(&en_s, mid, y, b_fs, WHITE); y += if compact { 22. } else { 28. };
                }
                y += 10.;
                if y < panel.y + panel.h - 90. {
                    text_c("Story level bests", cx, y, 24., rgb(200, 240, 255)); y += 28.;
                    for i in 0..LEVELS.len() {
                        if self.save.level_best[i] <= 0 && self.save.level_stars[i] == 0 { continue; }
                        let stars = "*".repeat(self.save.level_stars[i] as usize);
                        text_l(&format!("{}. {}  {}  {}", i + 1, LEVELS[i].name, self.save.level_best[i], stars), lx, y, 20., WHITE);
                        y += 24.;
                        if y > panel.y + panel.h - 70. { break; }
                    }
                }
                let back = self.pause_from;
                if self.button("BACK", Rect::new(cx - 110., panel.y + panel.h - 58., 220., 46.), m, clicked) { self.go(back); }
            }
            Scene::Settings => {
                self.menu_ambient(dt); self.draw_bg(3, 0.);
                let pw = (vw - 32.).min(680.); let pad_y = if vh < 620. { 16. } else { 36. };
                let panel = Rect::new(cx - pw / 2., pad_y, pw, vh - pad_y * 2.);
                self.panel(panel);
                let compact = vh < 620.;
                text_c("SETTINGS", cx, panel.y + if compact { 36. } else { 52. }, if compact { 34. } else { 46. }, rgb(255, 210, 60));
                let bw = (pw - 60.).min(420.); let bx = cx - bw / 2.;
                let bh = if compact { 34. } else { 46. }; let step = if compact { 38. } else { 52. };
                let mut y = panel.y + if compact { 52. } else { 82. };
                if self.button(if self.save.sound { "SOUND: ON" } else { "SOUND: OFF" }, Rect::new(bx, y, bw, bh), m, clicked) { self.save.sound = !self.save.sound; self.flush_save(); }
                y += step;
                if self.button(if self.save.music { "MUSIC: ON" } else { "MUSIC: OFF" }, Rect::new(bx, y, bw, bh), m, clicked) { self.save.music = !self.save.music; self.flush_save(); }
                y += step;
                text_c(&format!("VOLUME: {}%", self.save.volume), cx, y + bh * 0.5 + 7., if compact { 20. } else { 24. }, WHITE);
                if self.button("-", Rect::new(bx, y, 68., bh), m, clicked) { self.save.volume = self.save.volume.saturating_sub(10); self.flush_save(); }
                if self.button("+", Rect::new(bx + bw - 68., y, 68., bh), m, clicked) { self.save.volume = (self.save.volume + 10).min(100); self.flush_save(); }
                y += step;
                if self.button(if self.save.vibrate { "VIBRATION: ON" } else { "VIBRATION: OFF" }, Rect::new(bx, y, bw, bh), m, clicked) { self.save.vibrate = !self.save.vibrate; self.flush_save(); if self.save.vibrate { self.buzz(25); } }
                y += step;
                let vis = if self.save.pixel_style { "VISUAL: PIXEL ART" } else if self.save.classic_art { "VISUAL: CLASSIC" } else { "VISUAL: GLOSSY CARTOON" };
                if self.button(vis, Rect::new(bx, y, bw, bh), m, clicked) {
                    // cycle glossy -> classic -> pixel -> glossy
                    if self.save.pixel_style { self.save.pixel_style = false; self.save.classic_art = false; }
                    else if self.save.classic_art { self.save.pixel_style = true; }
                    else { self.save.classic_art = true; }
                    vecart::set_enabled(!self.save.classic_art && !self.save.pixel_style);
                    self.flush_save();
                }
                y += step;
                if self.button(if self.save.joystick { "JOYSTICK: ON" } else { "JOYSTICK: OFF" }, Rect::new(bx, y, bw, bh), m, clicked) { self.save.joystick = !self.save.joystick; self.flush_save(); }
                y += step;
                if self.button(if self.save.left_handed { "CONTROLS: LEFT-HANDED" } else { "CONTROLS: RIGHT-HANDED" }, Rect::new(bx, y, bw, bh), m, clicked) { self.save.left_handed = !self.save.left_handed; self.flush_save(); }
                y += step + 4.;
                if self.button("RESET SAVE DATA", Rect::new(bx, y, bw, bh), m, clicked) { self.go(Scene::ConfirmReset); }
                y += step + 4.;
                let back = self.pause_from;
                if self.button("BACK", Rect::new(cx - 110., y, 220., bh), m, clicked) { self.flush_save(); self.go(back); }
            }
            Scene::ConfirmReset => {
                self.menu_ambient(dt); self.draw_bg(3, 0.);
                let pw = (vw - 32.).min(680.);
                self.panel(Rect::new(cx - pw / 2., vh / 2. - 160., pw, 320.));
                text_c("RESET SAVE DATA?", cx, vh / 2. - 80., 42., rgb(255, 120, 90));
                text_c("This erases story progress, scores, and the Reef Guide.", cx, vh / 2. - 20., 21., WHITE);
                text_c("This cannot be undone.", cx, vh / 2. + 16., 22., rgb(255, 210, 160));
                let bw = ((pw - 80.) / 2.).min(240.);
                if self.button("YES, RESET", Rect::new(cx - bw - 16., vh / 2. + 70., bw, 56.), m, clicked) {
                    self.save = persist::reset();
                    self.ta_hero = 0;
                    self.sfx(S_DIE);
                    self.go(Scene::Settings);
                }
                if self.button("CANCEL", Rect::new(cx + 16., vh / 2. + 70., bw, 56.), m, clicked) { self.go(Scene::Settings); }
            }
            Scene::LevelDone => {
                self.draw_play(); self.set_cam(); draw_rectangle(0., 0., vw, vh, Color::new(0., 0., 0., 0.45));
                let pw = (vw - 32.).min(600.);
                self.panel(Rect::new(cx - pw / 2., vh / 2. - 180., pw, 360.));
                let l = self.cur(); text_c("LEVEL CLEAR!", cx, vh / 2. - 110., 56., rgb(255, 210, 60)); text_c(l.name, cx, vh / 2. - 60., 30., rgb(200, 240, 255));
                let ls = self.score - self.level_start;
                let stars = self.save.level_stars.get(self.level).copied().unwrap_or(0);
                text_c(&format!("Level score: {}", ls), cx, vh / 2. - 10., 32., WHITE);
                text_c(&format!("Stars: {}", "*".repeat(stars.max(1) as usize)), cx, vh / 2. + 28., 28., rgb(255, 230, 120));
                text_c(&format!("Total: {}", self.score), cx, vh / 2. + 64., 28., WHITE);
                let bw = (pw - 80.).min(300.);
                if self.button("CONTINUE", Rect::new(cx - bw / 2., vh / 2. + 110., bw, 58.), m, clicked) {
                    let next = self.level + 1;
                    if next >= LEVELS.len() { self.pending = LEVELS.len(); self.fish.clear(); self.go(Scene::Story); } else { self.begin(next); }
                }
            }
            Scene::GameOver => {
                self.draw_play(); self.set_cam(); draw_rectangle(0., 0., vw, vh, Color::new(0., 0., 0., 0.55));
                let pw = (vw - 32.).min(600.);
                self.panel(Rect::new(cx - pw / 2., vh / 2. - 180., pw, 360.));
                let ta_end = self.time_attack && self.lives > 0;
                text_c(if ta_end { "TIME UP!" } else { "GAME OVER" }, cx, vh / 2. - 100., 64., rgb(255, 110, 90));
                text_c(&format!("Score: {}", self.score), cx, vh / 2. - 30., 38., WHITE);
                if self.time_attack { text_c(&format!("Best: {}", self.save.best_ta()), cx, vh / 2. + 10., 28., rgb(255, 230, 150)); }
                if self.endless_mode { text_c(&format!("Best Endless: {}", self.save.best_endless()), cx, vh / 2. + 10., 28., rgb(255, 230, 150)); }
                let bw = ((pw - 80.) / 2.).min(240.);
                if self.button("RETRY", Rect::new(cx - bw - 16., vh / 2. + 60., bw, 64.), m, clicked) {
                    self.lives = 3;
                    if self.time_attack { self.score = 0; self.endless_mode = false; self.start_level(0); }
                    else if self.endless_mode { self.score = 0; self.endless_wave = 0; self.start_level(0); }
                    else { self.score = self.level_start; let l = self.level; self.start_level(l); }
                }
                if self.button("MENU", Rect::new(cx + 16., vh / 2. + 60., bw, 64.), m, clicked) { self.flush_save(); self.fish.clear(); self.go(Scene::Menu); }
            }
            Scene::Victory => {
                self.menu_ambient(dt); self.draw_bg(0, 0.);
                for f in &self.fish { vfish(f.sp, f.pos, f.dir, 0., f.phase, 0., &species_get(f.sp).look, 1., None); }
                text_c("THE END", cx, vh * 0.3, 92., rgb(255, 210, 60));
                text_c(&format!("Final score: {}", self.score), cx, vh * 0.3 + 70., 40., WHITE);
                text_c("Thanks for playing CHOMP!", cx, vh * 0.3 + 120., 30., rgb(200, 240, 255));
                if self.button("MAIN MENU", Rect::new(cx - 150., vh * 0.62, 300., 64.), m, clicked) { self.flush_save(); self.go(Scene::Menu); }
            }
        }
        if full_px_fx { self.end_world_rt(); }
    }
}

fn window_conf() -> Conf {
    Conf { window_title: "CHOMP".to_owned(), window_width: 1280, window_height: 720, high_dpi: true, ..Default::default() }
}

#[macroquad::main(window_conf)]
async fn main() {
    macroquad::rand::srand((miniquad::date::now() * 1000.) as u64);
    let mut g = Game::new().await;
    loop { g.frame(); next_frame().await; }
}
