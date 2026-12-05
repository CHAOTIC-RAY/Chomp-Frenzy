use macroquad::prelude::*;
use std::cell::RefCell;
use std::collections::HashMap;
use std::f32::consts::PI;

pub const fn rgb(r: u8, g: u8, b: u8) -> Color {
    Color {
        r: r as f32 / 255.0,
        g: g as f32 / 255.0,
        b: b as f32 / 255.0,
        a: 1.0,
    }
}

pub fn wa(c: Color, a: f32) -> Color {
    Color { a: c.a * a, ..c }
}

pub fn mix(a: Color, b: Color, t: f32) -> Color {
    Color::new(
        a.r + (b.r - a.r) * t,
        a.g + (b.g - a.g) * t,
        a.b + (b.b - a.b) * t,
        a.a + (b.a - a.a) * t,
    )
}

fn xf(pos: Vec2, dir: f32, ang: f32, l: Vec2) -> Vec2 {
    let x = l.x * dir;
    let (s, c) = ang.sin_cos();
    pos + vec2(x * c - l.y * s, x * s + l.y * c)
}

fn fan(c: Vec2, pts: &[Vec2], col: Color) {
    for i in 0..pts.len() {
        draw_triangle(c, pts[i], pts[(i + 1) % pts.len()], col);
    }
}

#[derive(Clone, Copy)]
pub struct Look {
    pub len: f32,
    pub h: f32,
    pub body: Color,
    pub belly: Color,
    pub fin: Color,
    pub stripe: Color,
    pub stripes: u8,
    pub style: u8,
    pub pattern: u8,
}

const TEX_W: u16 = 280;
const TEX_H: u16 = 196;

fn col_key(c: Color) -> u32 {
    let r = (c.r.clamp(0., 1.) * 255.).round() as u32;
    let g = (c.g.clamp(0., 1.) * 255.).round() as u32;
    let b = (c.b.clamp(0., 1.) * 255.).round() as u32;
    (r << 16) | (g << 8) | b
}

fn look_hash(lk: &Look) -> u64 {
    let mut h: u64 = 0xcbf29ce484222325;
    let mut mix64 = |v: u64| {
        h ^= v;
        h = h.wrapping_mul(0x100000001b3);
    };
    mix64((lk.h * 100.).round() as u64);
    mix64(col_key(lk.body) as u64);
    mix64(col_key(lk.belly) as u64);
    mix64(col_key(lk.fin) as u64);
    mix64(col_key(lk.stripe) as u64);
    mix64(lk.stripes as u64);
    mix64(lk.style as u64);
    mix64(lk.pattern as u64);
    h
}

fn smoothstep(e0: f32, e1: f32, x: f32) -> f32 {
    let t = ((x - e0) / (e1 - e0)).clamp(0.0, 1.0);
    t * t * (3.0 - 2.0 * t)
}

fn body_half_y(nx: f32, style: u8) -> f32 {
    // nx in [-1.0 .. 1.0] from tail-peduncle to snout
    if nx < -1.0 || nx > 1.0 {
        return 0.0;
    }
    let base = (1.0 - nx * nx).max(0.0).sqrt();
    // Pinch near tail peduncle (nx -> -1) and sculpt snout (nx -> +1)
    let peduncle = smoothstep(-1.02, -0.45, nx);
    let ped_pinch = 0.36 + 0.64 * peduncle;
    match style {
        1 => {
            // Shark / Marlin: sleek torpedo, pointed snout
            let snout = 1.0 - 0.42 * smoothstep(0.25, 1.0, nx);
            base * snout * (0.42 + 0.58 * peduncle) * 0.92
        }
        3 => {
            // Elongated barracuda / needlefish
            base * (0.90 - 0.22 * nx.max(0.0)) * (0.45 + 0.55 * peduncle)
        }
        4 => {
            // Anglerfish: hunched bulbous head, narrow tail
            let head = 0.85 + 0.35 * smoothstep(-0.1, 0.75, nx);
            base * head * (0.28 + 0.72 * peduncle)
        }
        5 => {
            // Angelfish / tall disc
            base * (1.28 - 0.22 * nx.abs()) * (0.34 + 0.66 * peduncle)
        }
        7 => {
            // Boxfish / domed
            (1.0 - nx.powi(4)).max(0.0).powf(0.35) * 0.96 * (0.48 + 0.52 * peduncle)
        }
        _ => {
            // Classic reef fish: plump shoulder, pinched tail wrist, sculpted snout
            let shoulder = 1.06 + 0.16 * smoothstep(-0.2, 0.55, nx) - 0.18 * smoothstep(0.65, 1.0, nx);
            base * shoulder * ped_pinch
        }
    }
}

fn shade_3d(
    base_col: Color,
    nx_n: f32,
    ny_n: f32,
    nz_n: f32,
    spec_power: f32,
    spec_strength: f32,
    scale_bump: f32,
) -> Color {
    // Light from top-front-viewer + subtle underwater rim light from below-back
    let len = (nx_n * nx_n + ny_n * ny_n + nz_n * nz_n).sqrt().max(0.001);
    let mut x = nx_n / len;
    let mut y = ny_n / len;
    let mut z = nz_n / len;

    // Subtle scale micro-normal perturbation
    x = (x + scale_bump * 0.18).clamp(-1.0, 1.0);
    y = (y + scale_bump * 0.14).clamp(-1.0, 1.0);
    let l2 = (x * x + y * y + z * z).sqrt().max(0.001);
    x /= l2;
    y /= l2;
    z /= l2;

    // Key light (sunlight from above & slightly forward)
    let lx = 0.28;
    let ly = -0.78;
    let lz = 0.56;
    let diff = (x * lx + y * ly + z * lz).max(0.0);

    // Half-vector for Blinn-Phong wet specular highlight
    let hx = lx;
    let hy = ly;
    let hz = lz + 1.0;
    let hlen = (hx * hx + hy * hy + hz * hz).sqrt();
    let ndoth = (x * hx / hlen + y * hy / hlen + z * hz / hlen).max(0.0);
    let spec = ndoth.powf(spec_power) * spec_strength;

    // Underwater ambient + bounce light + rim
    let amb = 0.34;
    let bounce = ((-y).max(0.0) * 0.10) + (y.max(0.0) * 0.12);
    let rim = (1.0 - z.max(0.0)).powf(2.4) * 0.28;

    let lit = amb + diff * 0.72 + bounce;
    let r = (base_col.r * lit + spec + rim * 0.45).clamp(0.0, 1.0);
    let g = (base_col.g * lit + spec + rim * 0.75).clamp(0.0, 1.0);
    let b = (base_col.b * lit + spec * 1.05 + rim * 0.95).clamp(0.0, 1.0);
    Color::new(r, g, b, base_col.a)
}

fn render_fish_3d_texture(lk: &Look) -> Texture2D {
    let w = TEX_W as usize;
    let h = TEX_H as usize;
    let mut img = Image::gen_image_color(TEX_W, TEX_H, Color::new(0., 0., 0., 0.));

    // Normalized fish space: center at (w*0.54, h*0.52) so tail has room on left and fins top/bottom
    let cx = w as f32 * 0.56;
    let cy = h as f32 * 0.52;
    let rx = w as f32 * 0.32; // half-length of body
    let ry = (rx * lk.h.clamp(0.36, 0.85)).min(h as f32 * 0.34);

    for py in 0..h {
        for px in 0..w {
            let fx = (px as f32 + 0.5 - cx) / rx;
            let fy = (py as f32 + 0.5 - cy) / ry;

            // 1. Check main 3D body ellipsoid
            let half_y = body_half_y(fx, lk.style);
            let body_dist = if half_y > 0.001 {
                (fy / half_y).abs()
            } else {
                99.0
            };

            let mut out_col = Color::new(0., 0., 0., 0.);
            let mut in_body = false;

            if body_dist <= 1.03 {
                let edge_aa = 1.0 - smoothstep(0.95, 1.03, body_dist);
                if edge_aa > 0.01 {
                    in_body = true;
                    let ny = (fy / half_y.max(0.05)).clamp(-1.0, 1.0);
                    let nz = (1.0 - (fx * fx * 0.45 + ny * ny * 0.55)).max(0.02).sqrt();

                    // Smooth overlapping fish scales (mid-body only, smooth face/snout)
                    let scale_mask = smoothstep(0.28, -0.05, fx) * (1.0 - smoothstep(0.35, 0.90, ny.abs()));
                    let sc_x = fx * 11.0;
                    let col_odd = (sc_x.floor() as i32).rem_euclid(2) as f32 * 0.5;
                    let sc_y = ny * 7.0 + col_odd;
                    let sxf = sc_x.fract() - 0.5;
                    let syf = sc_y.fract() - 0.5;
                    let scale_arc = (1.0 - (sxf * sxf + syf * syf).sqrt() * 1.6).clamp(0.0, 1.0) * scale_mask;
                    let scale_wave = scale_arc * 0.35;

                    // Base body -> belly gradient
                    let belly_t = smoothstep(0.05, 0.72, ny);
                    let mut col = mix(lk.body, lk.belly, belly_t * 0.88);
                    // Subtle darker dorsal ridge
                    let dorsal_t = smoothstep(-0.35, -0.95, ny);
                    col = mix(col, mix(lk.body, BLACK, 0.38), dorsal_t * 0.45);

                    // Stripes clipped cleanly to body!
                    for k in 0..lk.stripes {
                        let sx = 0.32 - k as f32 * 0.30;
                        let d = (fx - sx).abs();
                        let st = 1.0 - smoothstep(0.055, 0.095, d);
                        col = mix(col, lk.stripe, st * 0.92);
                    }

                    // Pattern overlays clipped cleanly to body!
                    match lk.pattern {
                        1 => {
                            // Clown bands with dark rim
                            for k in 0..3 {
                                let sx = 0.25 - k as f32 * 0.38;
                                let d = (fx - sx).abs();
                                let rim = 1.0 - smoothstep(0.095, 0.13, d);
                                let band = 1.0 - smoothstep(0.075, 0.105, d);
                                col = mix(col, rgb(25, 20, 25), rim * 0.75);
                                col = mix(col, rgb(255, 252, 245), band * 0.95);
                            }
                        }
                        2 => {
                            // Tiger bars
                            for k in 0..5 {
                                let sx = 0.42 - k as f32 * 0.22;
                                let d = (fx - sx).abs();
                                let bar = (1.0 - smoothstep(0.028, 0.055, d)) * smoothstep(0.45, -0.2, ny);
                                col = mix(col, rgb(25, 25, 35), bar * 0.85);
                            }
                        }
                        3 => {
                            // Horizontal neon stripes
                            for k in 0..4 {
                                let sy = 0.45 - k as f32 * 0.30;
                                let d = (ny - sy).abs();
                                let st = 1.0 - smoothstep(0.04, 0.08, d);
                                col = mix(col, rgb(70, 145, 245), st * 0.85);
                            }
                        }
                        4 | 8 => {
                            // Polka spots
                            for (sx, sy, sr) in [
                                (-0.42, -0.24, 0.12),
                                (-0.12, 0.12, 0.11),
                                (0.14, -0.28, 0.12),
                                (-0.28, 0.26, 0.10),
                                (0.30, 0.10, 0.09),
                            ] {
                                let d = ((fx - sx).powi(2) + (ny - sy).powi(2)).sqrt();
                                let sp = 1.0 - smoothstep(sr * 0.7, sr, d);
                                let spot_col = if lk.pattern == 4 { rgb(45, 45, 55) } else { rgb(255, 248, 220) };
                                col = mix(col, spot_col, sp * 0.85);
                            }
                        }
                        6 => {
                            // Thin red vertical stripes
                            for k in 0..7 {
                                let sx = 0.30 - k as f32 * 0.15;
                                let d = (fx - sx).abs();
                                let bar = 1.0 - smoothstep(0.02, 0.04, d);
                                col = mix(col, rgb(205, 55, 55), bar * 0.8);
                            }
                        }
                        9 => {
                            // Racing stripe
                            let d = (ny + 0.05).abs();
                            let st = 1.0 - smoothstep(0.08, 0.13, d);
                            col = mix(col, rgb(255, 245, 165), st * 0.9);
                        }
                        _ => {}
                    }

                    // Iridescent sheen on scales
                    col = mix(col, mix(col, WHITE, 0.20), scale_arc * 0.16);

                    // 3D Blinn-Phong lighting
                    let mut lit = shade_3d(col, fx * 0.65, ny, nz, 32.0, 0.36, scale_wave);

                    // Subtle gill curve
                    let gx = fx - 0.24 - ny * ny * 0.15;
                    if ny > -0.35 && ny < 0.42 && gx.abs() < 0.032 {
                        let ga = 1.0 - smoothstep(0.01, 0.032, gx.abs());
                        lit = mix(lit, mix(lk.body, BLACK, 0.6), ga * 0.48);
                    }

                    // 3D Glossy Eye (computed in isotropic pixel space so it's always round!)
                    let ex_px = cx + rx * 0.52;
                    let ey_px = cy - ry * 0.18;
                    let er_px = (ry * 0.26).clamp(7.0, 14.5);
                    let edx = (px as f32 + 0.5) - ex_px;
                    let edy = (py as f32 + 0.5) - ey_px;
                    let ed = (edx * edx + edy * edy).sqrt();
                    if ed < er_px * 1.26 {
                        let sock = 1.0 - smoothstep(er_px * 0.96, er_px * 1.26, ed);
                        lit = mix(lit, mix(lk.body, BLACK, 0.55), sock * 0.48);
                        if ed < er_px {
                            let e_aa = 1.0 - smoothstep(er_px * 0.88, er_px, ed);
                            let ex_n = edx / er_px;
                            let ey_n = edy / er_px;
                            let ez_n = (1.0 - ex_n * ex_n - ey_n * ey_n).max(0.05).sqrt();
                            let mut eye_col = shade_3d(rgb(248, 252, 255), ex_n, ey_n, ez_n, 24.0, 0.28, 0.0);
                            // Colored iris
                            let pdx = edx - er_px * 0.14;
                            let pdy = edy;
                            let pd = (pdx * pdx + pdy * pdy).sqrt();
                            if pd < er_px * 0.64 {
                                let iris_c = mix(lk.fin, rgb(35, 105, 185), 0.42);
                                eye_col = mix(eye_col, iris_c, 1.0 - smoothstep(er_px * 0.54, er_px * 0.64, pd));
                            }
                            // Crisp dark pupil
                            if pd < er_px * 0.40 {
                                eye_col = mix(eye_col, rgb(10, 14, 22), 1.0 - smoothstep(er_px * 0.32, er_px * 0.40, pd));
                            }
                            // Wet cornea catchlights
                            let cdx = edx + er_px * 0.12;
                            let cdy = edy + er_px * 0.24;
                            let cd = (cdx * cdx + cdy * cdy).sqrt();
                            if cd < er_px * 0.22 {
                                eye_col = mix(eye_col, WHITE, 1.0 - smoothstep(er_px * 0.10, er_px * 0.22, cd));
                            }
                            // Subtle upper eyelid shadow
                            if ey_n < -0.52 {
                                let lid = smoothstep(-0.52, -0.82, ey_n);
                                eye_col = mix(eye_col, mix(lk.body, BLACK, 0.35), lid * 0.65);
                            }
                            lit = mix(lit, eye_col, e_aa);
                        }
                    }

                    // Closed mouth smile line
                    if fx > 0.72 && (ny - (0.16 + (fx - 0.72) * 0.18)).abs() < 0.032 {
                        let ma = 1.0 - smoothstep(0.012, 0.032, (ny - (0.16 + (fx - 0.72) * 0.18)).abs());
                        lit = mix(lit, rgb(55, 18, 25), ma * 0.72);
                    }

                    // Dark crisp 3D rim outline
                    let ol = smoothstep(0.86, 0.96, body_dist);
                    lit = mix(lit, mix(lk.body, BLACK, 0.68), ol * 0.55);

                    lit.a = edge_aa;
                    out_col = lit;
                }
            }

            // 2. Curved 3D Dorsal & Ventral Fins (behind body)
            if !in_body || out_col.a < 0.98 {
                let mut fin_a = 0.0f32;
                let mut fin_ray = 0.0f32;

                // Dorsal fin
                let d_span = if lk.style == 1 { (-0.25, 0.22, -1.65) } else if lk.style == 6 { (-0.45, 0.35, -1.78) } else if lk.style == 5 { (-0.55, 0.20, -1.65) } else { (-0.52, 0.24, -1.42) };
                if fx >= d_span.0 && fx <= d_span.1 && fy < -0.3 {
                    let u = (fx - d_span.0) / (d_span.1 - d_span.0);
                    let arch = (u * PI).sin().powf(0.75);
                    let top_y = -0.78 + (d_span.2 + 0.78) * arch;
                    if fy >= top_y {
                        fin_a = (1.0 - smoothstep(top_y + 0.08, top_y, fy)).max(0.0);
                        fin_a = fin_a.min(smoothstep(0.0, 0.12, u)).min(smoothstep(1.0, 0.88, u));
                        fin_ray = ((u * 16.0).sin() * 0.5 + 0.5) * 0.25;
                    }
                }

                // Ventral fin
                let v_top = if lk.style == 5 { 1.62 } else { 1.32 };
                if (-0.35..=0.10).contains(&fx) && fy > 0.3 {
                    let u = (fx + 0.35) / 0.45;
                    let arch = (u * PI).sin().powf(0.8);
                    let bot_y = 0.78 + (v_top - 0.78) * arch;
                    if fy <= bot_y {
                        let va = smoothstep(bot_y, bot_y - 0.08, fy)
                            .min(smoothstep(0.0, 0.15, u))
                            .min(smoothstep(1.0, 0.85, u));
                        fin_a = fin_a.max(va);
                        fin_ray = fin_ray.max(((u * 12.0).sin() * 0.5 + 0.5) * 0.22);
                    }
                }

                // Puffer spikes
                if lk.style == 2 {
                    let ang = fy.atan2(fx);
                    let sp = ((ang * 6.0).cos().abs()).powf(4.0);
                    let rad = (fx * fx + fy * fy).sqrt();
                    if rad > 0.88 && rad < 1.0 + sp * 0.34 {
                        fin_a = fin_a.max(1.0 - smoothstep(0.95 + sp * 0.34, 1.02 + sp * 0.34, rad));
                    }
                }

                if fin_a > 0.01 {
                    let fcol = mix(lk.fin, mix(lk.fin, WHITE, 0.32), fin_ray);
                    let flit = shade_3d(fcol, fx * 0.4, fy * 0.4, 0.75, 16.0, 0.20, 0.0);
                    let fc = Color::new(flit.r, flit.g, flit.b, fin_a * 0.92);
                    // Composite behind body
                    let ba = out_col.a;
                    out_col = Color::new(
                        out_col.r * ba + fc.r * fc.a * (1.0 - ba),
                        out_col.g * ba + fc.g * fc.a * (1.0 - ba),
                        out_col.b * ba + fc.b * fc.a * (1.0 - ba),
                        (ba + fc.a * (1.0 - ba)).clamp(0.0, 1.0),
                    );
                }
            }

            img.set_pixel(px as u32, py as u32, out_col);
        }
    }

    let tex = Texture2D::from_image(&img);
    tex.set_filter(FilterMode::Linear);
    tex
}

#[derive(Clone)]
struct FishSprites {
    body: Texture2D,
    tail: Texture2D,
    pec: Texture2D,
}

fn render_tail_3d_texture(lk: &Look) -> Texture2D {
    let tw = 112u16;
    let th = 128u16;
    let mut img = Image::gen_image_color(tw, th, Color::new(0., 0., 0., 0.));
    let cy = th as f32 * 0.5;
    for py in 0..th as usize {
        for px in 0..tw as usize {
            // u = 0 at right (tail peduncle), u = 1 at left (fin tip)
            let u = 1.0 - (px as f32 + 0.5) / tw as f32;
            let v = (py as f32 + 0.5 - cy) / (th as f32 * 0.46);
            if u < 0.04 || u > 0.98 {
                continue;
            }
            // Flared crescent tail profile
            let spread = 0.20 + 0.80 * u.powf(0.62);
            // Forked notch at the outer edge
            let notch = if lk.style == 1 || lk.style == 3 { 0.44 } else { 0.24 };
            let max_u = 0.95 - notch * (1.0 - (v / spread).abs()).powf(1.6) * smoothstep(0.3, 0.9, u);
            let vy = v.abs() / spread;
            if vy <= 1.03 && u <= max_u {
                let aa_y = 1.0 - smoothstep(0.92, 1.03, vy);
                let aa_x = 1.0 - smoothstep(max_u - 0.06, max_u, u);
                let aa = aa_y.min(aa_x).min(smoothstep(0.04, 0.14, u));
                if aa > 0.01 {
                    let ray = ((v / spread * 14.0).sin() * 0.5 + 0.5) * 0.28;
                    let col = mix(lk.fin, mix(lk.fin, WHITE, 0.34), ray);
                    let mut lit = shade_3d(col, -u * 0.4, v * 0.55, 0.72, 18.0, 0.25, 0.0);
                    // Dark subtle outline at edges
                    let ol = smoothstep(0.84, 0.96, vy).max(smoothstep(max_u - 0.08, max_u, u));
                    lit = mix(lit, mix(lk.fin, BLACK, 0.58), ol * 0.48);
                    lit.a = aa * 0.94;
                    img.set_pixel(px as u32, py as u32, lit);
                }
            }
        }
    }
    let tex = Texture2D::from_image(&img);
    tex.set_filter(FilterMode::Linear);
    tex
}

fn render_pec_3d_texture(lk: &Look) -> Texture2D {
    let pw = 84u16;
    let ph = 70u16;
    let mut img = Image::gen_image_color(pw, ph, Color::new(0., 0., 0., 0.));
    let cy = ph as f32 * 0.42;
    for py in 0..ph as usize {
        for px in 0..pw as usize {
            // Rightmost edge is attachment to shoulder; sweeps left & down
            let u = 1.0 - (px as f32 + 0.5) / pw as f32;
            let v = (py as f32 + 0.5 - cy) / (ph as f32 * 0.44);
            let center_v = u * 0.32;
            let half_v = (0.18 + 0.62 * (u * PI).sin().powf(0.7)).max(0.05);
            let d = (v - center_v).abs() / half_v;
            if d <= 1.02 && (0.06..=0.94).contains(&u) {
                let aa = (1.0 - smoothstep(0.88, 1.02, d))
                    .min(smoothstep(0.06, 0.16, u))
                    .min(1.0 - smoothstep(0.84, 0.94, u));
                if aa > 0.01 {
                    let ray = (((v - center_v) / half_v * 10.0).sin() * 0.5 + 0.5) * 0.26;
                    let col = mix(lk.fin, mix(lk.fin, WHITE, 0.35), ray);
                    let mut lit = shade_3d(col, -u * 0.35, v * 0.45, 0.80, 20.0, 0.25, 0.0);
                    lit.a = aa * 0.88;
                    img.set_pixel(px as u32, py as u32, lit);
                }
            }
        }
    }
    let tex = Texture2D::from_image(&img);
    tex.set_filter(FilterMode::Linear);
    tex
}

thread_local! {
    static FISH_CACHE: RefCell<HashMap<u64, FishSprites>> = RefCell::new(HashMap::new());
}

fn get_fish_sprites(lk: &Look) -> FishSprites {
    let key = look_hash(lk);
    FISH_CACHE.with(|cache| {
        let mut map = cache.borrow_mut();
        if let Some(sp) = map.get(&key) {
            return sp.clone();
        }
        if map.len() >= 128 {
            map.clear();
        }
        let sp = FishSprites {
            body: render_fish_3d_texture(lk),
            tail: render_tail_3d_texture(lk),
            pec: render_pec_3d_texture(lk),
        };
        map.insert(key, sp.clone());
        sp
    })
}

fn draw_hat(p: &impl Fn(f32, f32) -> Vec2, l: f32, h: f32, hat: u8, alpha: f32, phase: f32) {
    match hat {
        1 => {
            // Coral Crown
            let gold = wa(rgb(255, 215, 50), alpha);
            let rim = wa(rgb(200, 140, 20), alpha);
            let b1 = p(l * 0.02, -h * 0.44);
            let b2 = p(l * 0.30, -h * 0.44);
            draw_triangle(b1, p(l * 0.05, -h * 0.82), p(l * 0.13, -h * 0.48), gold);
            draw_triangle(p(l * 0.10, -h * 0.48), p(l * 0.16, -h * 0.90), p(l * 0.22, -h * 0.48), gold);
            draw_triangle(p(l * 0.19, -h * 0.48), p(l * 0.27, -h * 0.80), b2, gold);
            draw_line(b1.x, b1.y, b2.x, b2.y, (l * 0.04).max(2.0), rim);
            let gem = p(l * 0.16, -h * 0.56);
            draw_circle(gem.x, gem.y, (l * 0.035).max(2.0), wa(rgb(255, 70, 110), alpha));
        }
        2 => {
            // Cool Shades
            let e = p(l * 0.26, -h * 0.12);
            let er = (h * 0.16).max(3.5);
            let frame = wa(rgb(20, 24, 34), alpha);
            let lens = wa(rgb(40, 190, 255), alpha * 0.85);
            let st = p(l * 0.06, -h * 0.15);
            draw_line(st.x, st.y, e.x, e.y, (er * 0.35).max(1.8), frame);
            draw_circle(e.x, e.y, er * 1.15, frame);
            draw_circle(e.x, e.y, er * 0.85, lens);
            draw_line(
                e.x - er * 0.5,
                e.y - er * 0.4,
                e.x + er * 0.3,
                e.y + er * 0.4,
                (er * 0.22).max(1.2),
                wa(WHITE, alpha * 0.65),
            );
        }
        3 => {
            // Pirate Bandana
            let red = wa(rgb(200, 35, 50), alpha);
            let dark = wa(rgb(130, 18, 30), alpha);
            let a = p(-l * 0.06, -h * 0.36);
            let b = p(l * 0.34, -h * 0.34);
            let c = p(l * 0.12, -h * 0.64);
            draw_triangle(a, c, b, red);
            draw_line(a.x, a.y, b.x, b.y, (l * 0.055).max(2.5), dark);
            let tail = p(-l * 0.18, -h * 0.48 + (phase * 0.8).sin() * 2.);
            draw_line(a.x, a.y, tail.x, tail.y, (l * 0.04).max(2.0), red);
        }
        4 => {
            // Glowing Halo
            let c = p(l * 0.12, -h * 0.74 + (phase * 0.6).sin() * 2.5);
            let rx = (l * 0.18).max(6.);
            draw_circle_lines(c.x, c.y, rx * 0.65, (l * 0.04).max(2.2), wa(rgb(255, 240, 120), alpha * 0.9));
            draw_circle(c.x, c.y, rx * 0.85, wa(rgb(255, 240, 150), alpha * 0.16));
        }
        5 => {
            // Party Horn
            let b1 = p(l * 0.10, -h * 0.42);
            let b2 = p(l * 0.26, -h * 0.40);
            let tip = p(l * 0.20, -h * 0.96);
            draw_triangle(b1, tip, b2, wa(rgb(255, 90, 190), alpha));
            draw_line(
                p(l * 0.13, -h * 0.58).x,
                p(l * 0.13, -h * 0.58).y,
                p(l * 0.23, -h * 0.56).x,
                p(l * 0.23, -h * 0.56).y,
                (l * 0.035).max(1.8),
                wa(rgb(255, 230, 80), alpha),
            );
            draw_circle(tip.x, tip.y, (l * 0.05).max(2.5), wa(rgb(120, 245, 255), alpha));
        }
        _ => {}
    }
}

pub fn draw_fish(
    pos: Vec2,
    dir: f32,
    tilt: f32,
    phase: f32,
    mouth: f32,
    lk: &Look,
    alpha: f32,
    tint: Option<Color>,
) {
    draw_fish_ex(pos, dir, tilt, phase, mouth, lk, alpha, tint, 0);
}

pub fn draw_fish_ex(
    pos: Vec2,
    dir: f32,
    tilt: f32,
    phase: f32,
    mouth: f32,
    lk: &Look,
    alpha: f32,
    tint: Option<Color>,
    hat: u8,
) {
    let l = lk.len;
    let h = l * lk.h;
    let ang = tilt * dir;
    let p = |x: f32, y: f32| xf(pos, dir, ang, vec2(x, y));
    let tc = |c: Color| {
        let c = match tint {
            Some(t) => mix(c, t, 0.55),
            None => c,
        };
        wa(c, alpha)
    };

    // 1. Soft blurred 3D drop shadow
    if alpha > 0.5 {
        for (k, sa) in [(1.18, 0.045), (1.02, 0.075), (0.86, 0.11)] {
            let sh_c = pos + vec2(l * 0.04, h * 0.28);
            let rx = l * 0.44 * k;
            let ry = h * 0.34 * k;
            let mut spts = Vec::with_capacity(12);
            for i in 0..12 {
                let a = i as f32 / 12. * 2. * PI;
                spts.push(sh_c + vec2(a.cos() * rx, a.sin() * ry));
            }
            fan(sh_c, &spts, Color::new(0.0, 0.02, 0.06, sa * alpha));
        }
    }

    let sprites = get_fish_sprites(lk);
    let sprite_tint = match tint {
        Some(t) => Color::new(
            1.0 * 0.5 + t.r * 0.5,
            1.0 * 0.5 + t.g * 0.5,
            1.0 * 0.5 + t.b * 0.5,
            alpha,
        ),
        None => Color::new(1.0, 1.0, 1.0, alpha),
    };

    // 2. Animated pre-rendered 3D-shaded curved tail fin (pivoted at tail peduncle)
    let tail_wag = phase.sin() * 0.24 * dir;
    let tail_piv = p(-l * 0.31, 0.);
    let tw = l * 0.46;
    let th = h * 0.92;
    let tx = if dir >= 0.0 { tail_piv.x - tw * 0.92 } else { tail_piv.x - tw * 0.08 };
    let ty = tail_piv.y - th * 0.5;
    draw_texture_ex(
        &sprites.tail,
        tx,
        ty,
        sprite_tint,
        DrawTextureParams {
            dest_size: Some(vec2(tw, th)),
            rotation: ang + tail_wag,
            flip_x: dir < 0.0,
            pivot: Some(tail_piv),
            ..Default::default()
        },
    );
    if lk.style == 1 {
        let tip = p(-l * 0.48, phase.sin() * h * 0.06);
        draw_circle(tip.x, tip.y, l * 0.04, tc(rgb(35, 38, 48)));
    }

    // 3. Pre-rendered 3D-shaded body/head/dorsal/eye sprite
    let dest_w = l * (1.0 / 0.64);
    let dest_h = dest_w * (TEX_H as f32 / TEX_W as f32);
    let swim_y = 1.0 + (phase * 2.0).sin() * 0.025;
    let draw_w = dest_w;
    let draw_h = dest_h * swim_y;
    let offset_x = if dir >= 0.0 { -draw_w * 0.56 } else { -draw_w * 0.44 };
    let offset_y = -draw_h * 0.52;
    draw_texture_ex(
        &sprites.body,
        pos.x + offset_x,
        pos.y + offset_y,
        sprite_tint,
        DrawTextureParams {
            dest_size: Some(vec2(draw_w, draw_h)),
            rotation: ang,
            flip_x: dir < 0.0,
            pivot: Some(pos),
            ..Default::default()
        },
    );

    // 4. Animated pre-rendered 3D-shaded pectoral fin
    let pec_flap = (phase * 1.7).sin() * 0.25 * dir;
    let pec_piv = p(l * 0.04, h * 0.08);
    let pw = l * 0.30;
    let ph = h * 0.46;
    let px_pos = if dir >= 0.0 { pec_piv.x - pw * 0.90 } else { pec_piv.x - pw * 0.10 };
    let py_pos = pec_piv.y - ph * 0.42;
    draw_texture_ex(
        &sprites.pec,
        px_pos,
        py_pos,
        sprite_tint,
        DrawTextureParams {
            dest_size: Some(vec2(pw, ph)),
            rotation: ang + pec_flap,
            flip_x: dir < 0.0,
            pivot: Some(pec_piv),
            ..Default::default()
        },
    );

    // 5. Anglerfish glowing lure
    if lk.style == 4 {
        let b = p(l * 0.22, -h * 0.48);
        let tip = p(l * 0.55, -h * 0.9 + (phase * 0.5).sin() * 4.);
        draw_line(b.x, b.y, tip.x, tip.y, 3., tc(lk.fin));
        draw_circle(tip.x, tip.y, 14., wa(rgb(255, 240, 150), 0.3 * alpha));
        draw_circle(tip.x, tip.y, 7., wa(rgb(255, 250, 200), alpha));
    }

    // 6. Animated chomp mouth cavity & teeth
    if mouth > 0.05 {
        let m = mouth.min(1.);
        let nose = p(l * 0.50, h * 0.07);
        let a = p(l * 0.30, h * 0.07 - h * 0.22 * m);
        let b = p(l * 0.30, h * 0.07 + h * 0.22 * m);
        draw_triangle(nose, a, b, wa(rgb(85, 10, 28), alpha));
        if lk.style == 1 || lk.style == 3 || lk.style == 4 {
            for k in 0..3 {
                let fx = 0.33 + k as f32 * 0.055;
                draw_triangle(
                    p(l * fx, h * 0.07 - h * 0.18 * m * (0.50 - fx) / 0.20),
                    p(l * (fx + 0.025), h * 0.07 - h * 0.07 * m),
                    p(l * (fx + 0.05), h * 0.07 - h * 0.18 * m * (0.45 - fx) / 0.20),
                    wa(WHITE, alpha),
                );
            }
        }
    }

    // 7. Custom hat / accessory
    if hat > 0 {
        draw_hat(&p, l, h, hat, alpha, phase);
    }
}

pub fn draw_mermaid(pos: Vec2, dir: f32, phase: f32, tm: f32) {
    let p = |x: f32, y: f32| pos + vec2(x * dir, y);
    let sw = (phase * 1.4).sin() * 8.;
    // Shimmering aura
    draw_circle(pos.x, pos.y, 58., Color::new(0.45, 0.95, 1.0, 0.12 + 0.05 * (tm * 4.).sin()));
    // Flowing golden hair
    for k in 0..5 {
        let hy = -18. + k as f32 * 5.;
        let hx = -30. - k as f32 * 4. + (phase + k as f32).sin() * 4.;
        draw_line(p(10., -20.).x, p(10., -20.).y, p(hx, hy).x, p(hx, hy).y, 7. - k as f32 * 0.7, rgb(255, 210, 75));
    }
    // Emerald scaled mermaid tail + forked fin
    let tail_c = rgb(35, 195, 165);
    let tail_hi = rgb(120, 245, 215);
    draw_triangle(p(-4., -6.), p(-36., 4. + sw * 0.4), p(-6., 12.), tail_c);
    draw_triangle(p(-34., 4. + sw * 0.4), p(-58., -16. + sw), p(-48., 4. + sw * 0.8), tail_hi);
    draw_triangle(p(-34., 4. + sw * 0.4), p(-48., 4. + sw * 0.8), p(-58., 22. + sw), tail_c);
    // Torso & shell top
    draw_circle(p(4., -2.).x, p(4., -2.).y, 11., rgb(255, 215, 185));
    draw_circle(p(8., -2.).x, p(8., -2.).y, 5., rgb(235, 105, 175));
    // Head & face
    draw_circle(p(14., -18.).x, p(14., -18.).y, 11., rgb(255, 222, 194));
    draw_circle(p(18., -20.).x, p(18., -20.).y, 2.2, rgb(30, 50, 70));
    // Starfish hair clip
    draw_star(p(8., -26.), 5.5, tm * 2., rgb(255, 130, 190));
}

pub fn draw_intruder(pos: Vec2, dir: f32, tilt: f32, phase: f32, mouth: f32, len: f32, alpha: f32) {
    // Glowing green/cyan alien angler ("The Intruder" from Feeding Frenzy 2)
    let lk = Look {
        len,
        h: 0.62,
        body: rgb(85, 245, 95),
        belly: rgb(195, 255, 155),
        fin: rgb(35, 165, 90),
        stripe: rgb(25, 95, 65),
        stripes: 0,
        style: 4,
        pattern: 8,
    };
    // Bioluminescent aura
    draw_circle(pos.x, pos.y, len * 0.62, wa(rgb(80, 255, 140), 0.14 * alpha));
    draw_fish_ex(pos, dir, tilt, phase, mouth, &lk, alpha, None, 0);
    // Glowing cyan alien eye & extra lure glow
    let p = |x: f32, y: f32| xf(pos, dir, tilt * dir, vec2(x, y));
    let h = len * lk.h;
    let e = p(len * 0.27, -h * 0.12);
    draw_circle(e.x, e.y, (h * 0.14).max(3.5), wa(rgb(70, 245, 255), alpha));
    draw_circle(e.x + dir * 2., e.y, (h * 0.06).max(1.8), wa(rgb(10, 30, 40), alpha));
    let tip = p(len * 0.55, -h * 0.9 + (phase * 0.5).sin() * 4.);
    draw_circle(tip.x, tip.y, 18., wa(rgb(100, 255, 120), 0.35 * alpha));
    draw_circle(tip.x, tip.y, 7., wa(rgb(210, 255, 220), alpha));
}

pub fn draw_star(c: Vec2, r: f32, rot: f32, col: Color) {
    let mut pts = vec![];
    for i in 0..10 {
        let a = rot + i as f32 * PI / 5. - PI / 2.;
        let rr = if i % 2 == 0 { r } else { r * 0.45 };
        pts.push(c + vec2(a.cos(), a.sin()) * rr);
    }
    fan(c, &pts, col);
}
