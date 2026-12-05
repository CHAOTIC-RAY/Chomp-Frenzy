//! Glossy vector-cartoon art: pre-rasterised SVG sprites (art-samples/tools) packed into
//! embedded texture-atlas pages. Default visual style; classic/pixel remain as options.
use crate::vec_frames::{BACKGROUNDS, CAUSTIC, FAR, FG, FRAMES, MID, PAGES, SEABEDS};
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

struct Atlas { pages: Vec<Texture2D>, frames: HashMap<&'static str, Frame>, bgs: Vec<Texture2D>, beds: Vec<Texture2D>, far: Vec<Texture2D>, mid: Vec<Texture2D>, fg: Vec<Texture2D>, caustic: Texture2D }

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
    let far = FAR.iter().map(|b| tex(b)).collect();
    let mid = MID.iter().map(|b| tex(b)).collect();
    let fg = FG.iter().map(|b| tex(b)).collect();
    let caustic = tex(CAUSTIC);
    ATLAS.with(|a| *a.borrow_mut() = Some(Atlas { pages, frames, bgs, beds, far, mid, fg, caustic }));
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
    &["staghorn_pink", "brain_green", "weed_green", "mush_orange", "anemfish", "table_teal", "lettuce_lime", "soft_pink", "rock1", "fan_purple", "staghorn_yellow", "tubes_orange", "shell_a", "pillar_tan", "brain_pink", "weed_green"],
    &["anchor", "weed_green", "soft_yellow", "chest", "kelp", "brain_orange", "fan_orange", "rock3", "tubes_yellow", "weed_red", "lettuce_gold", "kelp", "urchin", "fan_red", "rock1"],
    &["staghorn_blue", "fan_red", "brain_orange", "anemfish", "tubes_purple", "soft_purple", "table_pink", "mush_pink", "lettuce_teal", "staghorn_purple", "fan_yellow", "pillar_lilac", "brain_blue", "weed_red", "shell_b", "tubes_blue"],
    &["crystal_cyan", "rockd", "weed_red", "crystal_purple", "soft_purple", "rockd", "tubes_blue", "crystal_cyan", "kelp", "urchin", "pillar_lilac"],
];
const ANIM: [&str; 8] = ["weed_green", "weed_red", "anemone", "kelp", "anemfish", "soft_pink", "soft_purple", "soft_yellow"];
const BIG: [&str; 7] = ["kelp", "fan", "tubes", "anchor", "pillar", "staghorn", "soft"];
const SMALL: [&str; 3] = ["rock", "shell", "urchin"];

/// Tile a horizontally repeating strip `h` px tall with its bottom at `bottom`.
fn tile_strip(t: &Texture2D, offset: f32, bottom: f32, h: f32, vw: f32, alpha: f32) {
    let w = t.width() * h / t.height();
    let mut x = -offset.rem_euclid(w);
    while x < vw {
        draw_texture_ex(t, x, bottom - h, Color::new(1., 1., 1., alpha), DrawTextureParams { dest_size: Some(vec2(w, h)), ..Default::default() });
        x += w - 1.;
    }
}

fn layer_unit(vw: f32, vh: f32) -> f32 { vh.min((vw * 0.9).max(vh * 0.5)) }

/// Region background: depth-graded backdrop, god rays, fogged far + mid reef layers, caustics,
/// plankton, bubbles, vivid near props and a tiled layered seabed.
pub fn draw_background(th: usize, px: f32, vw: f32, vh: f32, tm: f32, floor_y: f32, bubbles: &[(f32, f32, f32)]) -> bool {
    let th = th.min(3);
    let deep = th == 3;
    let u = layer_unit(vw, vh);
    let ok = ATLAS.with(|a| {
        let a = a.borrow();
        let Some(a) = a.as_ref() else { return false; };
        let bg = &a.bgs[th];
        let h = vh.max(floor_y + 120.);
        let k = (vw / bg.width()).max(h / bg.height()) * 1.04;
        let w = bg.width() * k;
        let slack = (w - vw).max(1.);
        let ox = -((px * 0.05).rem_euclid(slack));
        draw_texture_ex(bg, ox.min(0.), 0., WHITE, DrawTextureParams { dest_size: Some(vec2(w, bg.height() * k)), ..Default::default() });
        // animated god rays
        if !deep {
            for i in 0..4 {
                let fi = i as f32;
                let cx = vw * (0.12 + fi * 0.27) + (tm * 0.21 + fi * 1.7).sin() * vw * 0.05 - px * 0.08;
                let rw = vw * (0.06 + 0.03 * (fi * 2.3).sin());
                let al = 0.035 + 0.025 * (tm * 0.5 + fi * 2.1).sin();
                let c = Color::new(0.8, 1., 1., al);
                let (p0, p1) = (vec2(cx - rw, 0.), vec2(cx + rw, 0.));
                let (p2, p3) = (vec2(cx + rw * 2.2 + vh * 0.25, floor_y), vec2(cx + rw * 0.4 + vh * 0.25, floor_y));
                draw_triangle(p0, p1, p2, c);
                draw_triangle(p0, p2, p3, c);
            }
        }
        // far + mid reef layers (fogged, desaturated, slow parallax)
        tile_strip(&a.far[th], px * 0.12 + 300., floor_y - u * 0.05, u * 0.48, vw, 0.95);
        tile_strip(&a.mid[th], px * 0.3 + 900., floor_y + u * 0.05, u * 0.38, vw, 1.);
        // caustics shimmer
        let c = &a.caustic;
        for pass in 0..2 {
            let sc = if pass == 1 { 3.8 } else { 2.7 } * (u / 720.);
            let cw = c.width() * sc;
            let al = if deep { 0.03 } else if pass == 1 { 0.055 } else { 0.045 };
            let offx = (-px * 0.2 + tm * if pass == 1 { -9. } else { 14. }).rem_euclid(cw);
            let offy = (tm * if pass == 1 { 6. } else { -4. }).rem_euclid(cw);
            let mut y = offy - cw;
            while y < floor_y + 40. {
                let mut x = offx - cw;
                while x < vw { draw_texture_ex(c, x, y, Color::new(1., 1., 1., al), DrawTextureParams { dest_size: Some(vec2(cw, cw)), ..Default::default() }); x += cw; }
                y += cw;
            }
        }
        if !deep { draw_rectangle(0., 0., vw, 40., Color::new(1., 1., 1., 0.06 + 0.03 * (tm * 0.7).sin())); }
        // plankton / marine snow
        let pc = if deep { Color::new(0.55, 0.9, 1., 1.) } else { Color::new(0.9, 0.98, 1., 1.) };
        for i in 0..46 {
            let fi = i as f32;
            let h1 = (fi * 127.1).sin() * 43758.545; let h2 = (fi * 311.7).sin() * 23421.63;
            let (fx, fy) = (h1 - h1.floor(), h2 - h2.floor());
            let depth = 0.3 + 0.7 * ((fi * 0.618) % 1.);
            let x = (fx * (vw + 80.) - px * 0.25 * depth + (tm * 0.6 + fi).sin() * 12.).rem_euclid(vw + 80.) - 40.;
            let y = (fy * (floor_y + 60.) - tm * 8. * depth).rem_euclid(floor_y + 60.);
            draw_circle(x, y, 0.8 + depth * 1.6, Color::new(pc.r, pc.g, pc.b, (0.35 + depth * 0.5) * 0.5));
        }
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
        let big = BIG.iter().any(|b| name.starts_with(b));
        let small = SMALL.iter().any(|b| name.starts_with(b));
        let u = (i as f32 + rnd() * 0.6) / n as f32;
        let hh = (if big { 0.19 } else if small { 0.07 } else { 0.12 }) * (0.8 + rnd() * 0.4);
        let layer = if big || rnd() < 0.4 { 0 } else { 1 };
        places.push((*name, u, hh, layer));
    }
    let draw_layer = |layer: i32| {
        for &(name, u, hh, l) in &places {
            if l != layer { continue; }
            let par = if layer == 0 { 0.45 } else { 0.6 };
            let mut x = (u * loop_w - px * par).rem_euclid(loop_w);
            x -= vw * 0.15;
            if x < -200. || x > vw + 200. { continue; }
            let nm = if ANIM.contains(&name) { format!("prop:{name}:{}", ((tm * 2. + u * 7.) as usize) % 3) } else { format!("prop:{name}") };
            let len = vh.min(vw * 0.75) * hh * if layer == 0 { 0.85 } else { 1. } * 1.5;
            draw(&nm, vec2(x, floor_y + if layer == 0 { 6. } else { 20. }), len, 1., 0., 1., None, 1.);
        }
    };
    draw_layer(0);
    ATLAS.with(|a| {
        let a = a.borrow();
        if let Some(a) = a.as_ref() {
            let sh = (u * 0.26).max(110.);
            tile_strip(&a.beds[th], px * 0.6, floor_y - sh * 0.3 + sh, sh, vw, 1.);
        }
    });
    draw_layer(1);
    true
}

/// Blurred near-foreground framing along the bottom edge plus a soft vignette (draw after the world).
pub fn draw_foreground(th: usize, px: f32, vw: f32, vh: f32, floor_y: f32) {
    if !enabled() { return; }
    let th = th.min(3);
    let u = layer_unit(vw, vh);
    ATLAS.with(|a| {
        let a = a.borrow();
        if let Some(a) = a.as_ref() {
            tile_strip(&a.fg[th], px * 1.35 + 500., vh.max(floor_y + u * 0.16) + u * 0.07, u * 0.28, vw, 0.88);
        }
    });
    let edge = vw.min(vh) * 0.22;
    let strength = if th == 3 { 0.55 } else { 0.38 };
    let steps = 10;
    for i in 0..steps {
        let t = i as f32 / steps as f32;
        let w = edge / steps as f32;
        let al = strength * (1. - t) * (1. - t) * 0.3;
        let c = Color::new(0., 0.03, 0.1, al);
        let inset = edge * t;
        draw_rectangle(0., inset, vw, w, c);
        draw_rectangle(0., vh - inset - w, vw, w, c);
        draw_rectangle(inset, 0., w, vh, c);
        draw_rectangle(vw - inset - w, 0., w, vh, c);
    }
}
