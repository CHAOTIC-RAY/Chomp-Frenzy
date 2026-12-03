use crate::art::{mix, rgb, wa};
use macroquad::prelude::*;
use std::f32::consts::PI;

#[derive(Clone, Copy)]
pub struct Theme {
    pub top: Color,
    pub bot: Color,
    pub far: Color,
    pub mid: Color,
    pub sand: Color,
    pub kelp: Color,
    pub dark: bool,
    pub kind: u8,
}

pub const THEMES: [Theme; 4] = [
    Theme {
        top: rgb(60, 210, 240),
        bot: rgb(15, 100, 155),
        far: rgb(40, 150, 190),
        mid: rgb(28, 115, 165),
        sand: rgb(235, 215, 165),
        kelp: rgb(70, 175, 95),
        dark: false,
        kind: 0,
    },
    Theme {
        top: rgb(75, 185, 200),
        bot: rgb(20, 95, 110),
        far: rgb(50, 130, 150),
        mid: rgb(35, 100, 115),
        sand: rgb(200, 185, 130),
        kelp: rgb(90, 150, 70),
        dark: false,
        kind: 1,
    },
    Theme {
        top: rgb(35, 110, 200),
        bot: rgb(8, 35, 90),
        far: rgb(22, 70, 140),
        mid: rgb(14, 45, 100),
        sand: rgb(90, 100, 130),
        kelp: rgb(50, 120, 160),
        dark: false,
        kind: 2,
    },
    Theme {
        top: rgb(20, 35, 75),
        bot: rgb(2, 4, 15),
        far: rgb(18, 24, 50),
        mid: rgb(10, 12, 30),
        sand: rgb(40, 40, 60),
        kelp: rgb(30, 70, 90),
        dark: true,
        kind: 3,
    },
];

fn hn(x: f32) -> f32 {
    (x * 0.013).sin() * 0.5 + (x * 0.031 + 1.7).sin() * 0.3 + (x * 0.071 + 0.4).sin() * 0.2
}

fn draw_coral_branch(x: f32, y: f32, col: Color, h: f32, branches: u8, tm: f32, seed: f32) {
    for b in 0..branches {
        let a = -PI / 2. + (b as f32 - (branches as f32 - 1.) / 2.) * 0.4
            + (tm * 0.4 + seed + b as f32).sin() * 0.05;
        let l = h * (0.7 + (b % 3) as f32 * 0.15);
        let ex = x + a.cos() * l;
        let ey = y + a.sin() * l;
        draw_line(x, y, ex, ey, 6., col);
        draw_circle(ex, ey, 5.5, col);
        for s in 0..2 {
            let sa = a + (s as f32 - 0.5) * 0.55;
            let sl = l * 0.55;
            draw_line(ex, ey, ex + sa.cos() * sl, ey + sa.sin() * sl, 4., mix(col, WHITE, 0.15));
        }
    }
}

fn draw_table_coral(x: f32, y: f32, r: f32, col: Color) {
    let mut pts = vec![];
    let n = 16;
    for i in 0..n {
        let a = i as f32 / n as f32 * 2. * PI;
        let wobble = 1. + (a * 3.).sin() * 0.12;
        pts.push(vec2(x + a.cos() * r * wobble, y + a.sin() * r * 0.35 * wobble));
    }
    for i in 0..n {
        draw_triangle(
            vec2(x, y - r * 0.1),
            pts[i],
            pts[(i + 1) % n],
            col,
        );
    }
    draw_rectangle(x - r * 0.4, y, r * 0.8, 12., mix(col, BLACK, 0.25));
}

fn draw_brain_coral(x: f32, y: f32, r: f32, col: Color, tm: f32) {
    draw_circle(x, y - r * 0.3, r, col);
    for i in 0..6 {
        let a = i as f32 / 6. * 2. * PI + tm * 0.1;
        draw_circle(
            x + a.cos() * r * 0.5,
            y - r * 0.3 + a.sin() * r * 0.35,
            r * 0.22,
            mix(col, BLACK, 0.2),
        );
    }
}

fn draw_sea_fan(x: f32, y: f32, h: f32, col: Color, tm: f32) {
    let stem = mix(col, BLACK, 0.3);
    draw_line(x, y, x, y - h * 0.35, 4., stem);
    for i in 0..9 {
        let t = i as f32 / 8.;
        let ox = (t - 0.5) * h * 0.9 + (tm + i as f32).sin() * 3.;
        let mut prev = vec2(x + ox * 0.1, y - h * 0.35);
        for s in 1..10 {
            let pt = vec2(
                x + ox * (s as f32 / 9.),
                y - h * 0.35 - s as f32 / 9. * h * 0.65,
            );
            draw_line(prev.x, prev.y, pt.x, pt.y, 2., wa(col, 0.85));
            prev = pt;
        }
    }
}

fn draw_anemone(x: f32, y: f32, tm: f32) {
    let base = rgb(180, 60, 90);
    for i in 0..14 {
        let a = i as f32 / 14. * 2. * PI;
        let w = (tm * 2. + i as f32).sin() * 8.;
        let tip = vec2(x + a.cos() * (22. + w), y + a.sin() * (16. + w * 0.5) - 28.);
        draw_line(x, y, tip.x, tip.y, 4., mix(base, rgb(255, 120, 150), 0.4));
        draw_circle(tip.x, tip.y, 5., rgb(255, 180, 190));
    }
    draw_circle(x, y, 16., mix(base, rgb(255, 100, 130), 0.3));
}

pub fn draw_reef_bg(
    th: usize,
    px: f32,
    vw: f32,
    vh: f32,
    tm: f32,
    floor_y: f32,
    bubbles: &[(f32, f32, f32)],
) {
    let t = &THEMES[th];
    let bands = 28;
    for i in 0..bands {
        let y0 = vh * i as f32 / bands as f32;
        draw_rectangle(
            0.,
            y0,
            vw,
            vh / bands as f32 + 1.,
            mix(t.top, t.bot, i as f32 / (bands - 1) as f32),
        );
    }
  if !t.dark {
        for i in 0..8 {
            let x = vw * (i as f32 + 0.2) / 8. + (tm * 0.25 + i as f32).sin() * 50. - px * 0.04;
            let w = 120. + (i as f32 * 1.3).sin() * 40.;
            draw_triangle(
                vec2(x - w * 0.3, 0.),
                vec2(x + w * 0.2, 0.),
                vec2(x + w, vh),
                Color::new(1., 1., 0.95, 0.04 + 0.02 * (tm + i as f32).sin()),
            );
        }
        for i in 0..5 {
            let cx = (vw * (i as f32 * 0.27 + 0.1) + tm * 35. - px * 0.12) % (vw + 80.) - 40.;
            let cy = 80. + (i as f32 * 90.) % (vh * 0.45);
            let r = 60. + i as f32 * 15.;
            draw_circle(
                cx,
                cy,
                r,
                Color::new(1., 1., 0.92, 0.03 + 0.02 * (tm * 0.8 + i as f32).sin()),
            );
        }
    }

    let step = 32.;
    let n = (vw / step) as i32 + 3;
    let off = -px * 0.06;
    for i in -1..n {
        let x0 = i as f32 * step + off % step;
        let x1 = x0 + step;
        let w0 = x0 - off;
        let w1 = x1 - off;
        let y0 = vh - 200. - 75. * hn(w0 + 300.);
        let y1 = vh - 200. - 75. * hn(w1 + 300.);
        draw_triangle(vec2(x0, y0), vec2(x1, y1), vec2(x0, vh), t.far);
        draw_triangle(vec2(x1, y1), vec2(x1, vh), vec2(x0, vh), t.far);
    }

    let off2 = -px * 0.14;
    match t.kind {
        0 => {
            for i in 0..11 {
                let x = (i as f32 * 211.) % (vw + 220.) - 110. + off2;
                let y = floor_y - 12.;
                let seed = i as f32;
                let col = [
                    rgb(255, 120, 140),
                    rgb(255, 180, 90),
                    rgb(220, 100, 200),
                    rgb(255, 160, 120),
                ][i as usize % 4];
                let cc = mix(col, t.mid, 0.35);
                if i % 3 == 0 {
                    draw_brain_coral(x, y, 28. + (i % 4) as f32 * 6., cc, tm);
                } else if i % 3 == 1 {
                    draw_table_coral(x, y, 32. + seed * 0.1, cc);
                } else {
                    draw_coral_branch(x, y, cc, 55. + seed, 5, tm, seed);
                }
                if i % 4 == 1 {
                    draw_anemone(x + 20., y - 8., tm + seed);
                }
            }
            for i in 0..6 {
                let x = (i as f32 * 167.) % (vw + 100.) + off2 * 0.5;
                draw_sea_fan(x, floor_y - 20., 90. + i as f32 * 8., mix(rgb(200, 100, 160), t.mid, 0.4), tm);
            }
        }
        1 => {
            let x = vw * 0.55 + off2;
            let y = floor_y - 20.;
            let c = mix(t.mid, BLACK, 0.15);
            draw_triangle(
                vec2(x - 280., y - 80.),
                vec2(x + 260., y - 130.),
                vec2(x + 210., y),
                c,
            );
            draw_line(x - 50., y - 100., x - 20., y - 320., 12., c);
            for i in 0..8 {
                let bx = x - 200. + i as f32 * 55.;
                draw_sea_fan(bx, y, 70., mix(rgb(180, 90, 140), c, 0.5), tm);
            }
        }
        2 => {
            for i in 0..16 {
                let x = (i as f32 * 128.) % (vw + 120.) - 60. + off2;
                let l = 70. + ((i * 41) % 100) as f32;
                draw_triangle(
                    vec2(x - 35., floor_y),
                    vec2(x + 35., floor_y),
                    vec2(x, floor_y - l),
                    mix(t.mid, rgb(40, 90, 130), 0.3),
                );
            }
            draw_circle(-80. + off2, vh * 0.45, 240., t.mid);
            draw_circle(vw + 100. + off2, vh * 0.4, 260., t.mid);
        }
        _ => {
            for i in 0..35 {
                let x = ((i as f32 * 97.3 + tm * 8.) % (vw + 40.)) - 20.;
                let y = 72. + ((i as f32 * 53.7) % (vh - 72.));
                draw_circle(
                    x,
                    y + (tm + i as f32).sin() * 6.,
                    1.8,
                    Color::new(0.5, 1., 0.9, 0.5 + 0.4 * (tm * 2. + i as f32).sin()),
                );
            }
        }
    }

    for k in 0..((vw / 100.) as i32 + 2) {
        let bx = k as f32 * 100. + 20. - px * 0.22 % 100.;
        let mut x = bx;
        let mut y = floor_y - 5.;
        let segs = 9 + (k * 5 % 5);
        for s in 0..segs {
            let a = -PI / 2. + (tm * 1.1 + k as f32 + s as f32 * 0.3).sin() * 0.22;
            let nx = x + a.cos() * 22.;
            let ny = y + a.sin() * 22.;
            draw_line(x, y, nx, ny, 6. - s as f32 * 0.35, t.kelp);
            x = nx;
            y = ny;
        }
    }

    let step = 38.;
    let mut prev = vec2(0., floor_y);
    let sand_hi = mix(t.sand, WHITE, 0.22);
    for i in 1..=((vw / step) as i32 + 1) {
        let x = i as f32 * step;
        let y = floor_y + 10. * hn(x * 3. + px * 0.35);
        draw_triangle(prev, vec2(x, y), vec2(prev.x, vh), t.sand);
        draw_triangle(vec2(x, y), vec2(x, vh), vec2(prev.x, vh), t.sand);
        draw_line(prev.x, prev.y, x, y, 2.5, sand_hi);
        if i % 3 == 0 && !t.dark {
            for g in 0..4 {
                draw_line(
                    x + g as f32 * 8.,
                    y + 4.,
                    x + g as f32 * 8. + 6.,
                    y + 18.,
                    2.,
                    mix(t.kelp, rgb(120, 200, 100), 0.4),
                );
            }
        }
        prev = vec2(x, y);
    }

    if !t.dark {
        for i in 0..10 {
            let cx = ((i as f32 * 137. + tm * 18. - px * 0.15) % (vw + 120.)) - 60.;
            let cy = 84. + (tm * 0.9 + i as f32 * 1.3).sin() * 8.;
            let w = 48. + (i % 3) as f32 * 18.;
            draw_line(cx, cy, cx + w, cy + 4., 3., Color::new(0.85, 0.98, 1.0, 0.14));
        }
    }

    for &(bx, by, bz) in bubbles {
        let y = (by - tm * 28. * bz).rem_euclid(vh + 40.) - 20.;
        let x = (bx % vw) + (tm + bx).sin() * 5.;
        draw_circle_lines(x, y, bz, 1., Color::new(1., 1., 1., 0.32));
    }

    for i in 0..12 {
        let x = (i as f32 * 73. + tm * 12.) % vw;
        let y = 60. + (i as f32 * 41.) % (vh - floor_y - 40.);
        draw_circle(
            x,
            y,
            1.2 + (tm + i as f32).sin() * 0.4,
            Color::new(0.85, 0.95, 1., 0.12),
        );
    }
}