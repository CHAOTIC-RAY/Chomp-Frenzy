//! Glossy vector-cartoon art: pre-rasterised SVG sprites (art-samples/tools) packed into
//! embedded texture-atlas pages. Default visual style; classic/pixel remain as options.
use crate::vec_frames::{BACKGROUNDS, FRAMES, PAGES, SEABEDS};
use macroquad::prelude::*;
use std::cell::{Cell, RefCell};
use std::collections::HashMap;

/// Species keys in the same order as `species::SPECIES`.
pub const SPECIES_KEYS: [&str; 33] = [
    "maldives_anemone", "threadfin_butterfly", "cleaner_wrasse", "convict_tang", "bluestripe_snapper", "yellow_boxfish", "spotfin_puffer", "regal_angelfish",
    "moorish_idol", "powder_blue_tang", "bicolor_parrotfish", "lagoon_trigger", "sailfin_tang", "lionfish", "oriental_sweetlips", "ribbon_eel",
    "emperor_angelfish", "giant_trevally", "great_barracuda", "honeycomb_moray", "grouper", "yellowfin_tuna", "eagle_ray",
    "blacktip_shark", "whitetip_shark", "grey_shark", "napoleon_wrasse", "giant_moray", "manta_ray", "whale_shark", "green_turtle", "boss_rustfang", "boss_gorgemaw",
];
/// Hero keys in the same order as `HEROES` in main.rs.
pub const HERO_KEYS: [&str; 5] = ["kiko", "rhea", "bramble", "finn", "nori"];

#[derive(Clone, Copy)]
struct Frame { page: usize, src: Rect, ax: f32, ay: f32, len: f32 }

struct Atlas { pages: Vec<Texture2D>, frames: HashMap<&'static str, Frame>, bgs: Vec<Texture2D>, beds: Vec<Texture2D> }

thread_local! {
    static ATLAS: RefCell<Option<Atlas>> = const { RefCell::new(None) };
    static ENABLED: Cell<bool> = const { Cell::new(true) };
}

fn tex(bytes: &[u8]) -> Texture2D {
    let t = Texture2D::from_file_with_format(bytes, Some(ImageFormat::Png));
    t.set_filter(FilterMode::Linear);
    t
}

/// Decode the embedded atlas pages (call once after the window exists).
pub fn init() {
    let pages: Vec<Texture2D> = PAGES.iter().map(|b| tex(b)).collect();
    let mut frames = HashMap::with_capacity(FRAMES.len());
    for &(n, p, x, y, w, h, ax, ay, l) in FRAMES {
        frames.insert(n, Frame { page: p as usize, src: Rect::new(x as f32, y as f32, w as f32, h as f32), ax, ay, len: l });
    }
    let bgs = BACKGROUNDS.iter().map(|b| tex(b)).collect();
    let beds = SEABEDS.iter().map(|b| tex(b)).collect();
    ATLAS.with(|a| *a.borrow_mut() = Some(Atlas { pages, frames, bgs, beds }));
}

pub fn set_enabled(on: bool) { ENABLED.with(|e| e.set(on)); }
pub fn enabled() -> bool { ENABLED.with(|e| e.get()) && ATLAS.with(|a| a.borrow().is_some()) }


/// Swim frame index 0,1,2,1 ping-pong from an animation phase.
pub fn swim_frame(phase: f32) -> usize {
    let k = ((phase * 1.3).rem_euclid(std::f32::consts::TAU) / std::f32::consts::TAU * 4.) as usize;
    [0, 1, 2, 1][k.min(3)]
}

/// Draw a named sprite whose nominal (nose-to-tail) length becomes `len` screen px.
/// `dir` < 0 mirrors horizontally; `rot` is in radians (applied after mirroring).
#[allow(clippy::too_many_arguments)]
pub fn draw(name: &str, pos: Vec2, len: f32, dir: f32, rot: f32, alpha: f32, tint: Option<Color>, sy: f32) -> bool {
    ATLAS.with(|a| {
        let a = a.borrow();
        let Some(a) = a.as_ref() else { return false; };
        let Some(f) = a.frames.get(name) else { return false; };
        let k = len / f.len.max(1.);
        let w = f.src.w * k;
        let h = f.src.h * k * sy;
        let flip = dir < 0.;
        let ax = if flip { f.src.w - f.ax } else { f.ax } * k;
        let ay = f.ay * k * sy;
        let col = match tint { Some(t) => Color::new(0.45 + t.r * 0.55, 0.45 + t.g * 0.55, 0.45 + t.b * 0.55, alpha), None => Color::new(1., 1., 1., alpha) };
        let r = rot * if flip { -1. } else { 1. };
        draw_texture_ex(&a.pages[f.page], pos.x - ax, pos.y - ay, col, DrawTextureParams {
            dest_size: Some(vec2(w, h)), source: Some(f.src), rotation: r, flip_x: flip, pivot: Some(pos), ..Default::default()
        });
        true
    })
}

/// Fish (non-hero) frame name for a species index.
pub fn fish_frame(spi: usize, phase: f32, mouth: f32) -> String {
    let key = SPECIES_KEYS[spi.min(SPECIES_KEYS.len() - 1)];
    if mouth > 0.3 { format!("f:{key}:eat") } else { format!("f:{key}:swim{}", swim_frame(phase)) }
}

pub fn hero_frame(hero: usize, tier: u8, state: &str, phase: f32) -> String {
    let stage = match tier { 0 | 1 => "juv", 2 => "sub", _ => "adult" };
    let st = if state == "swim" { format!("swim{}", swim_frame(phase)) } else { state.to_string() };
    format!("h:{}:{stage}:{st}", HERO_KEYS[hero % HERO_KEYS.len()])
}

const PROPS: [&[&str]; 4] = [
    &["staghorn_pink", "brain_green", "weed_green", "fan_purple", "rock1", "anemone", "table_teal", "staghorn_orange", "weed_green", "rock2", "tubes_orange"],
    &["anchor", "weed_green", "rock2", "chest", "kelp", "brain_orange", "rock3", "fan_red", "weed_red", "kelp", "rock1"],
    &["staghorn_blue", "fan_red", "brain_orange", "anemone", "tubes_purple", "staghorn_pink", "fan_purple", "rock2", "table_teal", "weed_red", "brain_green"],
    &["crystal_cyan", "rockd", "weed_red", "crystal_purple", "rockd", "tubes_purple", "crystal_cyan", "kelp", "rockd"],
];

/// Region background: cover image, surface shimmer, bubbles, parallax props and a tiled seabed.
pub fn draw_background(th: usize, px: f32, vw: f32, vh: f32, tm: f32, floor_y: f32, bubbles: &[(f32, f32, f32)]) -> bool {
    let th = th.min(3);
    let ok = ATLAS.with(|a| {
        let a = a.borrow();
        let Some(a) = a.as_ref() else { return false; };
        let bg = &a.bgs[th];
        let h = vh.max(floor_y + 120.);
        let k = (vw / bg.width()).max(h / bg.height()) * 1.04;
        let w = bg.width() * k;
        let slack = (w - vw).max(1.);
        let ox = -((px * 0.05).rem_euclid(slack)) - (w - vw) * 0.0;
        draw_texture_ex(bg, ox.min(0.), 0., WHITE, DrawTextureParams { dest_size: Some(vec2(w, bg.height() * k)), ..Default::default() });
        if th != 3 { draw_rectangle(0., 0., vw, 40., Color::new(1., 1., 1., 0.07 + 0.03 * (tm * 0.7).sin())); }
        for &(x, y, z) in bubbles { draw_circle_lines(x, y, (2. + z * 4.).max(1.5), 1.5, Color::new(1., 1., 1., 0.5)); }
        true
    });
    if !ok { return false; }
    let set = PROPS[th];
    let n = set.len();
    let loop_w = vw * 1.6;
    let mut seed: u64 = 1234 + th as u64 * 977;
    let mut rnd = || { seed = (seed * 16807) % 2147483647; seed as f32 / 2147483647. };
    let mut places = Vec::with_capacity(n);
    for (i, name) in set.iter().enumerate() {
        let big = name.starts_with("kelp") || name.starts_with("fan") || name.starts_with("tubes") || *name == "anchor";
        let u = (i as f32 + rnd() * 0.6) / n as f32;
        let hh = (if big { 0.2 } else if name.starts_with("rock") { 0.09 } else { 0.13 }) * (0.8 + rnd() * 0.4);
        let layer = if big || rnd() < 0.35 { 0 } else { 1 };
        places.push((*name, u, hh, layer));
    }
    let anim = |n: &str| n.starts_with("weed") || n.starts_with("kelp") || n == "anemone";
    let draw_layer = |layer: i32| {
        for &(name, u, hh, l) in &places {
            if l != layer { continue; }
            let par = if layer == 0 { 0.35 } else { 0.6 };
            let mut x = (u * loop_w - px * par).rem_euclid(loop_w);
            x -= vw * 0.15;
            if x < -200. || x > vw + 200. { continue; }
            let nm = if anim(name) { format!("prop:{name}:{}", ((tm * 2. + u * 7.) as usize) % 3) } else { format!("prop:{name}") };
            let len = vh.min(vw * 0.75) * hh * if layer == 0 { 0.8 } else { 1. } * 1.5;
            draw(&nm, vec2(x, floor_y + if layer == 0 { 4. } else { 18. }), len, 1., 0., if layer == 0 { 0.85 } else { 1. }, None, 1.);
        }
    };
    draw_layer(0);
    ATLAS.with(|a| {
        let a = a.borrow();
        if let Some(a) = a.as_ref() {
            let sb = &a.beds[th];
            let sh = (vh * 0.2).max(90.);
            let sw = sb.width() * sh / sb.height();
            let mut x = -((px * 0.6).rem_euclid(sw));
            while x < vw { draw_texture_ex(sb, x, floor_y - sh * 0.22, WHITE, DrawTextureParams { dest_size: Some(vec2(sw, sh)), ..Default::default() }); x += sw - 1.; }
        }
    });
    draw_layer(1);
    true
}

