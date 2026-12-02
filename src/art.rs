use macroquad::prelude::*;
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

fn pattern_overlay(
    p: &impl Fn(f32, f32) -> Vec2,
    l: f32,
    h: f32,
    pattern: u8,
    tc: &impl Fn(Color) -> Color,
    alpha: f32,
) {
    match pattern {
        1 => {
            for k in 0..3 {
                let x = l * (0.08 - k as f32 * 0.18);
                let w = l * 0.09;
                let y0 = -h * 0.42;
                let y1 = h * 0.42;
                draw_line(
                    p(x - w, y0).x,
                    p(x - w, y0).y,
                    p(x - w, y1).x,
                    p(x - w, y1).y,
                    w * 0.9,
                    tc(rgb(255, 255, 255)),
                );
            }
        }
        2 => {
            for k in 0..5 {
                let x = l * (0.22 - k as f32 * 0.11);
                draw_line(
                    p(x, -h * 0.46).x,
                    p(x, -h * 0.46).y,
                    p(x, h * 0.46).x,
                    p(x, h * 0.46).y,
                    l * 0.04,
                    tc(rgb(20, 20, 30)),
                );
            }
        }
        3 => {
            for k in 0..4 {
                let y = h * (0.32 - k as f32 * 0.18);
                draw_line(
                    p(-l * 0.35, y).x,
                    p(-l * 0.35, y).y,
                    p(l * 0.4, y).x,
                    p(l * 0.4, y).y,
                    l * 0.035,
                    tc(rgb(70, 130, 220)),
                );
            }
        }
        4 => {
            let n = 7usize;
            for i in 0..n {
                let (sx, sy) = (
                    (i as f32 * 1.7).sin() * l * 0.28,
                    (i as f32 * 2.3).cos() * h * 0.25,
                );
                draw_circle(p(sx, sy).x, p(sx, sy).y, l * 0.045, tc(rgb(50, 50, 60)));
            }
        }
        5 => {
            let spine = p(-l * 0.05, 0.);
            let tip = p(-l * 0.38, 0.);
            draw_line(spine.x, spine.y, tip.x, tip.y, l * 0.06, tc(rgb(240, 250, 255)));
            draw_circle(tip.x, tip.y, l * 0.05, tc(rgb(200, 220, 240)));
        }
        6 => {
            for k in 0..8 {
                let x = l * (0.12 - k as f32 * 0.08);
                draw_line(
                    p(x, -h * 0.5).x,
                    p(x, -h * 0.5).y,
                    p(x, h * 0.5).x,
                    p(x, h * 0.5).y,
                    l * 0.025,
                    tc(rgb(200, 60, 60)),
                );
            }
        }
        7 => {
            draw_rectangle(
                p(-l * 0.25, -h * 0.35).x,
                p(-l * 0.25, -h * 0.35).y,
                l * 0.5 * 2.,
                h * 0.7,
                wa(tc(rgb(255, 220, 60)), alpha * 0.35),
            );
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
    let body = tc(lk.body);
    let fin = tc(lk.fin);
    let belly = tc(lk.belly);
    let sw = phase.sin() * h * 0.2;
    let tl = if lk.style == 3 { 0.62 } else { 0.66 };
    let tb = p(-l * 0.40, 0.);
    let tm = p(-l * (tl - 0.08), sw * 0.8);
    draw_triangle(tb, p(-l * tl, -h * 0.55 + sw), tm, fin);
    draw_triangle(tb, tm, p(-l * tl, h * 0.55 + sw), fin);
    if lk.style == 1 {
        draw_triangle(p(-l * 0.08, -h * 0.4), p(-l * 0.02, -h * 1.0), p(l * 0.14, -h * 0.4), fin);
    } else if lk.style == 6 {
        draw_triangle(p(-l * 0.05, -h * 0.35), p(l * 0.05, -h * 1.35), p(l * 0.22, -h * 0.35), fin);
        draw_triangle(p(-l * 0.28, -h * 0.2), p(-l * 0.18, -h * 0.95), p(l * 0.02, -h * 0.25), fin);
    } else if lk.style == 5 {
        draw_triangle(p(-l * 0.35, -h * 0.55), p(-l * 0.15, -h * 1.15), p(l * 0.1, -h * 0.55), fin);
        draw_triangle(p(-l * 0.35, h * 0.55), p(-l * 0.15, h * 1.15), p(l * 0.1, h * 0.55), fin);
    } else {
        draw_triangle(
            p(-l * 0.28, -h * 0.4),
            p(-l * 0.08, -h * 0.75 + sw * 0.3),
            p(l * 0.14, -h * 0.42),
            fin,
        );
    }
    draw_triangle(
        p(-l * 0.12, h * 0.4),
        p(-l * 0.22, h * 0.7 - sw * 0.3),
        p(0., h * 0.42),
        fin,
    );
    if lk.style == 2 {
        for i in 0..12 {
            let a = i as f32 * PI / 6.;
            let r1 = h * 0.5;
            let r2 = h * 0.68;
            draw_triangle(
                p(a.cos() * r1 * 0.95 - 0.06 * l * a.sin(), a.sin() * r1),
                p(a.cos() * r2, a.sin() * r2),
                p(a.cos() * r1 * 0.95 + 0.06 * l * a.sin(), a.sin() * r1),
                fin,
            );
        }
    }
    if lk.style == 7 {
        let mut pts = Vec::with_capacity(8);
        for i in 0..8 {
            let a = i as f32 / 8. * 2. * PI;
            let (s, c) = a.sin_cos();
            pts.push(p(c * l * 0.42, s * h * 0.55));
        }
        fan(p(0., 0.), &pts, body);
    } else {
        let n = 28;
        let mut pts = Vec::with_capacity(n);
        for i in 0..n {
            let a = i as f32 / n as f32 * 2. * PI;
            let (s, c) = a.sin_cos();
            let shape = match lk.style {
                1 => 1.0 - 0.45 * c.max(0.),
                4 => 1.0 + 0.25 * c,
                5 => 1.0 + 0.35 * (1. - c.abs()),
                _ => 1.0 + 0.12 * c,
            };
            let xs = if lk.style == 1 {
                1.0 + 0.08 * c.max(0.)
            } else if lk.style == 3 {
                1.0 + 0.22 * c.max(0.)
            } else {
                1.0
            };
            pts.push(p(c * l * 0.5 * xs, s * h * 0.5 * shape));
        }
        fan(p(0., 0.), &pts, body);
    }
    let mut bp = Vec::with_capacity(13);
    for i in 0..=12 {
        let a = i as f32 / 12. * PI;
        bp.push(p(a.cos() * l * 0.40, h * 0.10 + a.sin() * h * 0.30));
    }
    fan(p(0., h * 0.12), &bp, belly);
    for k in 0..lk.stripes {
        let x = l * (0.16 - k as f32 * 0.15);
        let r = (x / (l * 0.5)).clamp(-1., 1.);
        let hh = h * 0.47 * (1. - r * r).sqrt();
        draw_line(
            p(x, -hh).x,
            p(x, -hh).y,
            p(x, hh).x,
            p(x, hh).y,
            l * 0.055,
            tc(lk.stripe),
        );
    }
    pattern_overlay(&p, l, h, lk.pattern, &tc, alpha);
    if lk.style == 1 {
        let tip = p(-l * 0.48, 0.);
        draw_circle(tip.x, tip.y, l * 0.04, tc(rgb(40, 40, 50)));
    }
    let pf = (phase * 1.7).sin();
    draw_triangle(
        p(l * 0.06, h * 0.05),
        p(-l * 0.14, h * (0.22 + 0.12 * pf)),
        p(-l * 0.04, -h * 0.02),
        wa(fin, 0.85),
    );
    if lk.style == 4 {
        let b = p(l * 0.22, -h * 0.48);
        let tip = p(l * 0.55, -h * 0.9 + (phase * 0.5).sin() * 4.);
        draw_line(b.x, b.y, tip.x, tip.y, 3., fin);
        draw_circle(tip.x, tip.y, 14., wa(rgb(255, 240, 150), 0.3 * alpha));
        draw_circle(tip.x, tip.y, 7., wa(rgb(255, 250, 200), alpha));
    }
    let e = p(l * 0.28, -h * 0.12);
    let er = (h * 0.12).max(2.5);
    draw_circle(e.x, e.y, er, wa(WHITE, alpha));
    draw_circle(
        e.x + dir * er * 0.3,
        e.y,
        er * 0.6,
        wa(BLACK, alpha),
    );
    draw_circle(
        e.x + dir * er * 0.1,
        e.y - er * 0.35,
        er * 0.22,
        wa(WHITE, alpha),
    );
    if mouth > 0.05 {
        let m = mouth.min(1.);
        let nose = p(l * 0.52, h * 0.06);
        let a = p(l * 0.30, h * 0.06 - h * 0.24 * m);
        let b = p(l * 0.30, h * 0.06 + h * 0.24 * m);
        draw_triangle(nose, a, b, wa(rgb(90, 10, 30), alpha));
        if lk.style == 1 || lk.style == 3 || lk.style == 4 {
            for k in 0..3 {
                let fx = 0.33 + k as f32 * 0.055;
                draw_triangle(
                    p(l * fx, h * 0.06 - h * 0.2 * m * (0.52 - fx) / 0.22),
                    p(l * (fx + 0.025), h * 0.06 - h * 0.08 * m),
                    p(l * (fx + 0.05), h * 0.06 - h * 0.2 * m * (0.47 - fx) / 0.22),
                    wa(WHITE, alpha),
                );
            }
        }
    } else {
        let a = p(l * 0.48, h * 0.1);
        let b = p(l * 0.38, h * 0.13);
        draw_line(
            a.x,
            a.y,
            b.x,
            b.y,
            (l * 0.025).max(1.2),
            wa(rgb(60, 20, 30), alpha * 0.7),
        );
    }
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