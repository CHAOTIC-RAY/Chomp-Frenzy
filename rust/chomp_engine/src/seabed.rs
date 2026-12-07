use core::f32::consts::PI;

const OUTLINE: u32 = 0x101c3a;

// Command opcodes consumed by TypeScript Graphics renderer
pub const OP_FILL_STYLE: u32 = 1;
pub const OP_LINE_STYLE: u32 = 2;
pub const OP_FILL_ELLIPSE: u32 = 3;
pub const OP_STROKE_ELLIPSE: u32 = 4;
pub const OP_FILL_CIRCLE: u32 = 5;
pub const OP_LINE_BETWEEN: u32 = 6;
pub const OP_FILL_POLY: u32 = 7;
pub const OP_STROKE_POLY: u32 = 8;

pub const MAX_FLORA: usize = 64;
pub const FLORA_F32_STRIDE: usize = 8; // x, base_y, height, width, phase, sway_speed, sway_amp, _pad
pub const FLORA_U32_STRIDE: usize = 8; // kind (0..4), base_col, shade_col, hi_col, glow_col, biolum, seed, _pad

const CMD_U32_CAP: usize = 32768;
const CMD_F32_CAP: usize = 65536;

pub(crate) static mut FLORA_F32: [f32; MAX_FLORA * FLORA_F32_STRIDE] = [0.0; MAX_FLORA * FLORA_F32_STRIDE];
pub(crate) static mut FLORA_U32: [u32; MAX_FLORA * FLORA_U32_STRIDE] = [0; MAX_FLORA * FLORA_U32_STRIDE];
pub(crate) static mut FLORA_COUNT: usize = 0;

pub(crate) static mut CMD_U32: [u32; CMD_U32_CAP] = [0; CMD_U32_CAP];
pub(crate) static mut CMD_F32: [f32; CMD_F32_CAP] = [0.0; CMD_F32_CAP];

// Scratch polyline buffers inside WASM memory (zero heap allocations!)
const MAX_PTS: usize = 16;
static mut PTS_A: [[f32; 2]; MAX_PTS] = [[0.0; 2]; MAX_PTS];
static mut PTS_B: [[f32; 2]; MAX_PTS] = [[0.0; 2]; MAX_PTS];
static mut LEFT_SIDE: [[f32; 2]; MAX_PTS] = [[0.0; 2]; MAX_PTS];
static mut RIGHT_SIDE: [[f32; 2]; MAX_PTS] = [[0.0; 2]; MAX_PTS];

struct CmdWriter {
    ui: usize,
    fi: usize,
}

impl CmdWriter {
    #[inline]
    fn new() -> Self {
        Self { ui: 0, fi: 0 }
    }

    #[inline]
    fn has_space(&self, u_need: usize, f_need: usize) -> bool {
        self.ui + u_need <= CMD_U32_CAP && self.fi + f_need <= CMD_F32_CAP
    }

    #[inline]
    fn push_u(&mut self, v: u32) {
        unsafe {
            CMD_U32[self.ui] = v;
        }
        self.ui += 1;
    }

    #[inline]
    fn push_f(&mut self, v: f32) {
        unsafe {
            CMD_F32[self.fi] = v;
        }
        self.fi += 1;
    }

    #[inline]
    fn fill_style(&mut self, color: u32, alpha: f32) {
        if !self.has_space(2, 1) {
            return;
        }
        self.push_u(OP_FILL_STYLE);
        self.push_u(color);
        self.push_f(alpha);
    }

    #[inline]
    fn line_style(&mut self, width: f32, color: u32, alpha: f32) {
        if !self.has_space(2, 2) {
            return;
        }
        self.push_u(OP_LINE_STYLE);
        self.push_u(color);
        self.push_f(width);
        self.push_f(alpha);
    }

    #[inline]
    fn fill_ellipse(&mut self, cx: f32, cy: f32, w: f32, h: f32) {
        if !self.has_space(1, 4) {
            return;
        }
        self.push_u(OP_FILL_ELLIPSE);
        self.push_f(cx);
        self.push_f(cy);
        self.push_f(w);
        self.push_f(h);
    }

    #[inline]
    fn stroke_ellipse(&mut self, cx: f32, cy: f32, w: f32, h: f32) {
        if !self.has_space(1, 4) {
            return;
        }
        self.push_u(OP_STROKE_ELLIPSE);
        self.push_f(cx);
        self.push_f(cy);
        self.push_f(w);
        self.push_f(h);
    }

    #[inline]
    fn fill_circle(&mut self, cx: f32, cy: f32, r: f32) {
        if !self.has_space(1, 3) {
            return;
        }
        self.push_u(OP_FILL_CIRCLE);
        self.push_f(cx);
        self.push_f(cy);
        self.push_f(r);
    }

    #[inline]
    fn line_between(&mut self, x0: f32, y0: f32, x1: f32, y1: f32) {
        if !self.has_space(1, 4) {
            return;
        }
        self.push_u(OP_LINE_BETWEEN);
        self.push_f(x0);
        self.push_f(y0);
        self.push_f(x1);
        self.push_f(y1);
    }

    #[inline]
    fn fill_quad(&mut self, x0: f32, y0: f32, x1: f32, y1: f32, x2: f32, y2: f32, x3: f32, y3: f32) {
        if !self.has_space(2, 8) {
            return;
        }
        self.push_u(OP_FILL_POLY);
        self.push_u(4);
        self.push_f(x0);
        self.push_f(y0);
        self.push_f(x1);
        self.push_f(y1);
        self.push_f(x2);
        self.push_f(y2);
        self.push_f(x3);
        self.push_f(y3);
    }

    fn stroke_pts(&mut self, pts: &[[f32; 2]], n: usize, width: f32, color: u32, alpha: f32) {
        if n < 2 || !self.has_space(4, 2 + n * 2) {
            return;
        }
        self.line_style(width, color, alpha);
        self.push_u(OP_STROKE_POLY);
        self.push_u(n as u32);
        for p in &pts[..n] {
            self.push_f(p[0]);
            self.push_f(p[1]);
        }
    }

    fn draw_tapered_branch(
        &mut self,
        pts: &[[f32; 2]],
        n: usize,
        base_r: f32,
        tip_r: f32,
        color: u32,
        alpha: f32,
    ) {
        if n < 2 || n > MAX_PTS || !self.has_space(5, 8 + n * 4) {
            return;
        }
        let denom = (n - 1) as f32;
        unsafe {
            for i in 0..n {
                let frac = (i as f32) / denom;
                let r = base_r + (tip_r - base_r) * frac;
                let prev_i = if i == 0 { 0 } else { i - 1 };
                let next_i = if i + 1 >= n { n - 1 } else { i + 1 };
                let dx = pts[next_i][0] - pts[prev_i][0];
                let dy = pts[next_i][1] - pts[prev_i][1];
                let mut len = dx.hypot(dy);
                if len == 0.0 {
                    len = 1.0;
                }
                let nx = -dy / len;
                let ny = dx / len;
                LEFT_SIDE[i] = [pts[i][0] + nx * r, pts[i][1] + ny * r];
                RIGHT_SIDE[i] = [pts[i][0] - nx * r, pts[i][1] - ny * r];
            }

            self.fill_style(color, alpha);
            self.push_u(OP_FILL_POLY);
            self.push_u((n * 2) as u32);
            for i in 0..n {
                self.push_f(LEFT_SIDE[i][0]);
                self.push_f(LEFT_SIDE[i][1]);
            }
            for i in (0..n).rev() {
                self.push_f(RIGHT_SIDE[i][0]);
                self.push_f(RIGHT_SIDE[i][1]);
            }
            self.fill_circle(pts[0][0], pts[0][1], base_r);
            self.fill_circle(pts[n - 1][0], pts[n - 1][1], tip_r);
        }
    }
}

#[inline]
fn sample_quad(
    out: &mut [[f32; 2]; MAX_PTS],
    x0: f32,
    y0: f32,
    cx: f32,
    cy: f32,
    x1: f32,
    y1: f32,
    steps: usize,
) -> usize {
    let s = steps.min(MAX_PTS - 1);
    let sf = s as f32;
    for i in 0..=s {
        let u = (i as f32) / sf;
        let inv = 1.0 - u;
        out[i] = [
            inv * inv * x0 + 2.0 * inv * u * cx + u * u * x1,
            inv * inv * y0 + 2.0 * inv * u * cy + u * u * y1,
        ];
    }
    s + 1
}

#[inline]
pub(crate) fn seabed_y(x: f32, world_height: f32) -> f32 {
    world_height - 74.0 + (x * 0.0052).sin() * 14.0 + (x * 0.0135 + 1.1).cos() * 7.0
}

#[no_mangle]
pub extern "C" fn get_flora_f32_ptr() -> *mut f32 {
    unsafe { FLORA_F32.as_mut_ptr() }
}

#[no_mangle]
pub extern "C" fn get_flora_u32_ptr() -> *mut u32 {
    unsafe { FLORA_U32.as_mut_ptr() }
}

#[no_mangle]
pub extern "C" fn set_flora_count(count: u32) {
    unsafe {
        FLORA_COUNT = (count as usize).min(MAX_FLORA);
    }
}

#[no_mangle]
pub extern "C" fn get_cmd_u32_ptr() -> *const u32 {
    unsafe { CMD_U32.as_ptr() }
}

#[no_mangle]
pub extern "C" fn get_cmd_f32_ptr() -> *const f32 {
    unsafe { CMD_F32.as_ptr() }
}

/// Generates volumetric sun ray draw commands into CMD_U32 / CMD_F32.
/// day_phase: 0=day, 1=sunset, 2=night.
/// Returns number of u32 opcodes/words written in CMD_U32.
#[no_mangle]
pub extern "C" fn build_sun_rays_cmds(
    cam_scroll_x: f32,
    view_w: f32,
    view_h: f32,
    t: f32,
    day_phase: u32,
    beam_mult: f32,
    night_factor: f32,
    biome_beam_color: u32,
    low_detail: u32,
) -> u32 {
    let mut w = CmdWriter::new();
    let is_night = day_phase == 2;
    let is_sunset = day_phase == 1;
    let low = low_detail != 0;

    let outer_color = if is_night {
        0x5ab8ff
    } else if is_sunset {
        0xff9a4d
    } else {
        biome_beam_color
    };
    let core_color = if is_night {
        0xb5ecff
    } else if is_sunset {
        0xffe094
    } else {
        0xfffce0
    };

    let intensity = if is_night {
        (0.36 * (0.65 + 0.35 * night_factor)).max(0.22)
    } else if is_sunset {
        0.78 * beam_mult
    } else {
        beam_mult
    };

    let slant: f32 = if is_sunset {
        210.0
    } else if is_night {
        115.0
    } else {
        155.0
    };
    let ray_spacing = if low {
        (view_w / 3.8).max(240.0)
    } else {
        (view_w / 6.2).max(170.0)
    };
    let ray_count = (view_w / ray_spacing).ceil() as i32 + 2;
    let scroll_scaled = cam_scroll_x * 0.18;
    let parallax_offset = ((scroll_scaled % ray_spacing) + ray_spacing) % ray_spacing;
    let idx_base = (scroll_scaled / ray_spacing).floor() as i32;
    let ray_h = view_h + 40.0;

    for i in -1..ray_count {
        let idx = i + idx_base;
        let idxf = idx as f32;
        let wave = (t * 0.85 + idxf * 1.45).sin();
        let shimmer = 0.5 + 0.5 * (t * 1.9 + idxf * 2.3).sin();
        let top_x = (i as f32) * ray_spacing - parallax_offset + wave * 28.0;
        let top_w = 46.0 + ((idx.abs() * 23) % 44) as f32 + shimmer * 14.0;
        let bot_w = top_w * 2.45;
        let bot_x = top_x + slant + (t * 0.55 + idxf).sin() * 22.0;

        let outer_alpha = (0.065 + shimmer * 0.045) * intensity;
        w.fill_style(outer_color, outer_alpha);
        w.fill_quad(
            top_x - top_w * 0.5,
            -16.0,
            top_x + top_w * 0.5,
            -16.0,
            bot_x + bot_w * 0.5,
            ray_h,
            bot_x - bot_w * 0.5,
            ray_h,
        );

        let inner_alpha = (0.055 + shimmer * 0.055) * intensity;
        w.fill_style(core_color, inner_alpha);
        w.fill_quad(
            top_x - top_w * 0.22,
            -16.0,
            top_x + top_w * 0.22,
            -16.0,
            bot_x + bot_w * 0.19,
            ray_h * 0.96,
            bot_x - bot_w * 0.19,
            ray_h * 0.96,
        );

        if !low {
            let fil_shift = (t * 2.4 + idxf * 1.7).sin() * (top_w * 0.24);
            w.fill_style(0xffffff, (0.045 + shimmer * 0.055) * intensity);
            w.fill_quad(
                top_x + fil_shift - 5.0,
                -16.0,
                top_x + fil_shift + 5.0,
                -16.0,
                bot_x + fil_shift * 1.8 + 14.0,
                ray_h * 0.92,
                bot_x + fil_shift * 1.8 - 14.0,
                ray_h * 0.92,
            );
        }
    }

    w.ui as u32
}

/// Builds static vector commands for a single flora item centered at (0, 0) base
/// so `raster::rasterize_flora_slot_rgba` can bake it into an atlas texture once.
pub(crate) fn build_single_flora_cmds_local(idx: usize, low: bool) -> u32 {
    let mut w = CmdWriter::new();
    let sun_tint = 0xfff9c4u32;
    let light = 0.85f32;
    let night_factor = 0.0f32;

    unsafe {
        if idx >= FLORA_COUNT {
            return 0;
        }
        let fb = idx * FLORA_F32_STRIDE;
        let ub = idx * FLORA_U32_STRIDE;
        let height = FLORA_F32[fb + 2];
        let width = FLORA_F32[fb + 3];
        let kind = FLORA_U32[ub];
        let base_col = FLORA_U32[ub + 1];
        let shade_col = FLORA_U32[ub + 2];
        let hi_col = FLORA_U32[ub + 3];
        let seed = FLORA_U32[ub + 6];
        let x = 0.0f32;
        let base_y = 0.0f32;

        match kind {
            0 => {
                let bx = x;
                let by = base_y + 2.0;
                let flip = if seed % 2 == 0 { 1.0 } else { -1.0 };
                let steps = if low { 4 } else { 7 };
                let trunk_mid_x = bx - flip * 8.0;
                let trunk_mid_y = by - height * 0.46;
                let right_fork_x = bx + flip * 16.0;
                let right_fork_y = by - height * 0.34;
                let left_fork_x = bx - flip * 20.0;
                let left_fork_y = by - height * 0.56;
                let br_defs: [(f32, f32, f32, f32, f32, f32, f32, f32); 6] = [
                    (bx, by, trunk_mid_x, trunk_mid_y, bx - flip * 6.0, by - height, 10.2, 4.6),
                    (bx - flip * 3.0, by - height * 0.14, left_fork_x, left_fork_y + 6.0, bx - flip * 36.0, by - height * 0.72, 8.0, 4.2),
                    (left_fork_x, left_fork_y, bx - flip * 24.0, by - height * 0.74, bx - flip * 20.0, by - height * 0.9, 5.5, 3.5),
                    (bx + flip * 4.0, by - height * 0.08, right_fork_x, right_fork_y, bx + flip * 34.0, by - height * 0.62, 8.4, 4.3),
                    (right_fork_x, right_fork_y, bx + flip * 14.0, by - height * 0.6, bx + flip * 18.0, by - height * 0.84, 5.8, 3.6),
                    (trunk_mid_x, trunk_mid_y - height * 0.14, bx + flip * 6.0, by - height * 0.72, bx + flip * 8.0, by - height * 0.82, 5.0, 3.2),
                ];
                let br_count = if low { 5 } else { 6 };
                for b in &br_defs[..br_count] {
                    let pn = sample_quad(&mut PTS_A, b.0, b.1, b.2, b.3, b.4, b.5, steps);
                    w.draw_tapered_branch(&PTS_A, pn, b.6 + 3.0, b.7 + 2.8, OUTLINE, 1.0);
                }
                w.fill_style(OUTLINE, 1.0);
                w.fill_ellipse(bx, by - 2.0, 34.0, 15.0);
                if !low {
                    for b in &br_defs[..br_count] {
                        let pn = sample_quad(&mut PTS_A, b.0, b.1, b.2, b.3, b.4, b.5, steps);
                        w.draw_tapered_branch(&PTS_A, pn, b.6, b.7, shade_col, 1.0);
                    }
                    w.fill_style(shade_col, 1.0);
                    w.fill_ellipse(bx, by - 2.0, 28.0, 11.0);
                }
                for b in &br_defs[..br_count] {
                    let pn = sample_quad(&mut PTS_A, b.0, b.1, b.2, b.3, b.4, b.5, steps);
                    for k in 0..pn {
                        PTS_B[k] = [PTS_A[k][0] - 1.5, PTS_A[k][1] - 1.5];
                    }
                    w.draw_tapered_branch(&PTS_B, pn, b.6 * 0.85, b.7 * 0.85, base_col, 1.0);
                    let tip = PTS_A[pn - 1];
                    w.fill_style(hi_col, 0.85);
                    w.fill_circle(tip[0] - 1.0, tip[1] - 1.0, b.7 * 0.62);
                }
            }
            1 => {
                let rx = width * 0.5;
                let ry = height * 0.72;
                let cx = x;
                let cy = base_y - ry * 0.32;
                let lobes = [
                    (cx - rx * 0.52, cy + ry * 0.14, rx * 0.52, ry * 0.68),
                    (cx + rx * 0.52, cy + ry * 0.18, rx * 0.48, ry * 0.62),
                    (cx, cy - ry * 0.06, rx * 0.74, ry * 0.88),
                ];
                w.fill_style(OUTLINE, 1.0);
                for l in lobes {
                    w.fill_ellipse(l.0, l.1, l.2 * 2.0 + 6.0, l.3 * 2.0 + 6.0);
                }
                w.fill_style(shade_col, 1.0);
                for l in lobes {
                    w.fill_ellipse(l.0, l.1, l.2 * 2.0, l.3 * 2.0);
                }
                w.fill_style(base_col, 1.0);
                for l in lobes {
                    w.fill_ellipse(l.0 - 1.5, l.1 - 3.5, l.2 * 1.88, l.3 * 1.82);
                }
                w.fill_style(hi_col, 0.8);
                w.fill_ellipse(cx - rx * 0.14, cy - ry * 0.44, rx * 0.85, ry * 0.48);
                let g_steps = if low { 3 } else { 6 };
                let groove_defs = [
                    (cx - rx * 0.55, cy + ry * 0.08, cx - rx * 0.2, cy - ry * 0.25, cx + rx * 0.05, cy + ry * 0.04, g_steps),
                    (cx - rx * 0.15, cy - ry * 0.44, cx + rx * 0.16, cy - ry * 0.62, cx + rx * 0.42, cy - ry * 0.22, g_steps),
                    (cx - rx * 0.34, cy - ry * 0.2, cx + rx * 0.04, cy - ry * 0.04, cx + rx * 0.48, cy + ry * 0.16, g_steps),
                    (cx - rx * 0.62, cy + ry * 0.28, cx - rx * 0.35, cy + ry * 0.12, cx - rx * 0.1, cy + ry * 0.32, 5),
                    (cx + rx * 0.1, cy + ry * 0.28, cx + rx * 0.35, cy + ry * 0.14, cx + rx * 0.58, cy + ry * 0.3, 5),
                ];
                let g_count = if low { 3 } else { 5 };
                for gdef in &groove_defs[..g_count] {
                    let pn = sample_quad(&mut PTS_A, gdef.0, gdef.1, gdef.2, gdef.3, gdef.4, gdef.5, gdef.6);
                    w.stroke_pts(&PTS_A, pn, 4.2, shade_col, 0.85);
                    if !low {
                        for k in 0..pn {
                            PTS_B[k] = [PTS_A[k][0], PTS_A[k][1] - 2.2];
                        }
                        w.stroke_pts(&PTS_B, pn, 1.8, hi_col, 0.55);
                    }
                }
            }
            2 => {
                let bx = x;
                let by = base_y + 2.0;
                let t_count = if low { 5 } else { 7 };
                let steps = if low { 3 } else { 6 };
                for i in 0..t_count {
                    let u = (i as f32 / (t_count - 1) as f32) * 2.0 - 1.0;
                    let base_off = u * 16.0;
                    let t_sway = ((i as f32) * 1.3).sin() * 4.0;
                    let th = height * (0.76 + (1.0 - u.abs()) * 0.32);
                    let tip_x = bx + u * 28.0 + t_sway;
                    let tip_y = by - th;
                    let ctrl_x = bx + base_off + u * 10.0;
                    let ctrl_y = by - th * 0.52;
                    let pn = sample_quad(&mut PTS_A, bx + base_off, by - 8.0, ctrl_x, ctrl_y, tip_x, tip_y, steps);
                    w.draw_tapered_branch(&PTS_A, pn, 7.6, 5.9, OUTLINE, 1.0);
                    w.draw_tapered_branch(&PTS_A, pn, 5.0, 3.4, shade_col, 1.0);
                    for k in 0..pn {
                        PTS_B[k] = [PTS_A[k][0] - 1.0, PTS_A[k][1] - 1.0];
                    }
                    w.draw_tapered_branch(&PTS_B, pn, 4.25, 2.89, base_col, 1.0);
                    let tip = PTS_A[pn - 1];
                    w.fill_style(OUTLINE, 1.0);
                    w.fill_circle(tip[0], tip[1], 5.8);
                    w.fill_style(hi_col, 1.0);
                    w.fill_circle(tip[0], tip[1], 3.8);
                    w.fill_style(0xffffff, 0.9);
                    w.fill_circle(tip[0] - 1.0, tip[1] - 1.0, 1.5);
                }
                w.fill_style(OUTLINE, 1.0);
                w.fill_ellipse(bx, by - 6.0, 44.0, 24.0);
                w.fill_style(shade_col, 1.0);
                w.fill_ellipse(bx, by - 6.0, 38.0, 18.0);
                w.fill_style(base_col, 1.0);
                w.fill_ellipse(bx - 1.0, by - 8.0, 34.0, 14.0);
            }
            3 => {
                let bx = x;
                let by = base_y + 2.0;
                let steps = if low { 3 } else { 6 };
                let mut rib_pts = [[[0.0f32; 2]; MAX_PTS]; 5];
                let mut rib_n = 0usize;
                for r in -2_i32..=2 {
                    let spread = (r as f32) * 14.0;
                    let rh = height * (1.0 - (r.abs() as f32) * 0.11);
                    let tip_x = bx + spread * 1.45;
                    let tip_y = by - rh;
                    let ctrl_x = bx + spread * 0.55;
                    let ctrl_y = by - rh * 0.55;
                    rib_n = sample_quad(&mut rib_pts[(r + 2) as usize], bx, by, ctrl_x, ctrl_y, tip_x, tip_y, steps);
                }
                for pts in &rib_pts {
                    w.draw_tapered_branch(pts, rib_n, 5.6, 3.6, OUTLINE, 1.0);
                }
                let cross: &[usize] = if low { &[2] } else { &[2, 4] };
                w.line_style(5.2, OUTLINE, 1.0);
                for i in 0..4 {
                    for &k in cross {
                        let a = rib_pts[i][k];
                        let b = rib_pts[i + 1][k];
                        w.line_between(a[0], a[1], b[0], b[1]);
                    }
                }
                for pts in &rib_pts {
                    w.draw_tapered_branch(pts, rib_n, 3.6, 2.1, base_col, 1.0);
                }
                w.line_style(2.4, hi_col, 0.92);
                for i in 0..4 {
                    for &k in cross {
                        let a = rib_pts[i][k];
                        let b = rib_pts[i + 1][k];
                        w.line_between(a[0], a[1], b[0], b[1]);
                    }
                }
                w.fill_style(sun_tint, 0.88);
                for pts in &rib_pts {
                    let tip = pts[rib_n - 1];
                    w.fill_circle(tip[0], tip[1], 3.2);
                }
            }
            _ => {
                let segs: usize = if low { 3 } else { 5 };
                let leaf_steps: usize = if low { 3 } else { 5 };
                let mut stem = [[0.0f32; 2]; MAX_PTS];
                for s in 0..=segs {
                    let frac = (s as f32) / (segs as f32);
                    let wave = (frac * 2.1).sin() * 4.0 * frac;
                    stem[s] = [x + wave, base_y - height * frac];
                }
                for s in 1..=segs {
                    let p = stem[s];
                    let side = if s % 2 == 0 { 1.0 } else { -1.0 };
                    let leaf_len = (22.0 + ((segs - s) as f32) * 3.5) * (if s == segs { 0.8 } else { 1.0 });
                    let tip_x = p[0] + side * leaf_len;
                    let tip_y = p[1] - 8.0;
                    let ctrl_x = p[0] + side * leaf_len * 0.55;
                    let ctrl_y = p[1] - 12.0;
                    let pn = sample_quad(&mut PTS_A, p[0], p[1], ctrl_x, ctrl_y, tip_x, tip_y, leaf_steps);
                    w.draw_tapered_branch(&PTS_A, pn, 5.8, 2.4, OUTLINE, 1.0);
                    w.draw_tapered_branch(&PTS_A, pn, 3.6, 1.3, shade_col, 1.0);
                    for k in 0..pn {
                        PTS_B[k] = [PTS_A[k][0], PTS_A[k][1] - 1.2];
                    }
                    w.draw_tapered_branch(&PTS_B, pn, 2.9, 1.0, base_col, 1.0);
                }
                let stem_n = segs + 1;
                w.draw_tapered_branch(&stem, stem_n, 5.5, 2.6, OUTLINE, 1.0);
                w.draw_tapered_branch(&stem, stem_n, 3.3, 1.4, base_col, 1.0);
                if !low {
                    for k in 0..stem_n {
                        PTS_B[k] = [stem[k][0] - 1.0, stem[k][1]];
                    }
                    w.stroke_pts(&PTS_B, stem_n, 1.5, hi_col, 0.55 + light * 0.35 + night_factor * 0.0);
                }
            }
        }
    }
    w.ui as u32
}

/// Generates seabed caustic draw commands into CMD_U32 / CMD_F32.
#[no_mangle]
pub extern "C" fn build_seabed_caustics_cmds(
    world_width: f32,
    world_height: f32,
    min_x: f32,
    max_x: f32,
    t: f32,
    day_phase: u32,
    beam_mult: f32,
    night_factor: f32,
    low_detail: u32,
) -> u32 {
    let mut w = CmdWriter::new();
    let is_sunset = day_phase == 1;
    let is_night = day_phase == 2;
    let low = low_detail != 0;

    let caustic_alpha = if is_night {
        (0.16 * (0.65 + 0.35 * night_factor)).max(0.08)
    } else {
        (0.3 * beam_mult).max(0.08)
    };
    let caustic_color = if is_sunset {
        0xffd185
    } else if is_night {
        0x8be8ff
    } else {
        0xfffad0
    };

    let step_cx: i32 = if low { 144 } else { 96 };
    let start_cx = ((min_x / (step_cx as f32)).floor() as i32 * step_cx).max(40);
    let end_cx = (world_width - 40.0).min(max_x) as i32;

    let mut x = start_cx;
    while x <= end_cx {
        let xf = x as f32;
        let drift = (t * 1.4 + xf * 0.014).sin() * 26.0;
        let cx = xf + drift;
        let sy = seabed_y(cx, world_height);
        let pulse = 0.65 + (t * 2.3 + xf * 0.025).sin() * 0.35;
        let rx = (34.0 + ((x * 7) % 26) as f32) * (0.88 + pulse * 0.18);
        let ry = 7.5 + ((x * 3) % 5) as f32;
        let py = sy + 18.0 + ((x * 11) % 24) as f32;

        w.fill_style(caustic_color, caustic_alpha * pulse * 0.85);
        w.fill_ellipse(cx, py, rx * 2.0, ry * 2.0);

        w.line_style(2.4, 0xffffff, caustic_alpha * pulse * (if is_night { 0.65 } else { 0.95 }));
        w.stroke_ellipse(cx - 4.0, py - 2.0, rx * 1.45, ry * 1.35);

        if !low {
            w.fill_style(
                0x0b2a4a,
                0.09 * (0.6 + night_factor * 0.4) * (1.15 - pulse * 0.35),
            );
            w.fill_ellipse(cx + 36.0, sy + 34.0 + ((x * 5) % 18) as f32, rx * 1.35, ry * 1.3);
        }
        x += step_cx;
    }

    w.ui as u32
}

/// Generates seabed animated flora draw commands into CMD_U32 / CMD_F32.
#[no_mangle]
pub extern "C" fn build_seabed_flora_cmds(
    min_x: f32,
    max_x: f32,
    t: f32,
    day_phase: u32,
    beam_mult: f32,
    night_factor: f32,
    low_detail: u32,
) -> u32 {
    let mut w = CmdWriter::new();
    let is_sunset = day_phase == 1;
    let is_night = day_phase == 2;
    let low = low_detail != 0;
    let sun_tint = if is_sunset {
        0xffd28a
    } else if is_night {
        0x7cf8ff
    } else {
        0xfff9c4
    };

    unsafe {
        let count = FLORA_COUNT;
        for idx in 0..count {
            let fb = idx * FLORA_F32_STRIDE;
            let ub = idx * FLORA_U32_STRIDE;

            let x = FLORA_F32[fb];
            if x < min_x || x > max_x {
                continue;
            }
            let base_y = FLORA_F32[fb + 1];
            let height = FLORA_F32[fb + 2];
            let width = FLORA_F32[fb + 3];
            let phase = FLORA_F32[fb + 4];
            let sway_speed = FLORA_F32[fb + 5];
            let sway_amp = FLORA_F32[fb + 6];

            let kind = FLORA_U32[ub];
            let base_col = FLORA_U32[ub + 1];
            let shade_col = FLORA_U32[ub + 2];
            let hi_col = FLORA_U32[ub + 3];
            let glow_col = FLORA_U32[ub + 4];
            let biolum = FLORA_U32[ub + 5] != 0;
            let seed = FLORA_U32[ub + 6];

            let sway = (t * sway_speed + phase).sin() * sway_amp;
            let sway2 = (t * (sway_speed * 0.72) + phase * 1.4).cos() * (sway_amp * 0.45);
            let beam_wave = 0.5 + 0.5 * (t * 1.45 + x * 0.0085).sin();
            let light = (0.38 + 0.62 * beam_wave) * beam_mult;

            // Grounded contact shadow
            let shadow_shift = 5.0 + sway * 0.25;
            w.fill_style(0x10283d, 0.26 + night_factor * 0.14);
            w.fill_ellipse(x + shadow_shift, base_y + 4.0, width * 1.25, 13.0);

            if biolum && night_factor > 0.12 {
                w.fill_style(glow_col, 0.2 * night_factor * (0.8 + beam_wave * 0.2));
                w.fill_circle(x + sway * 0.35, base_y - height * 0.45, height * 0.62);
            }

            match kind {
                // 0: staghorn_coral
                0 => {
                    let bx = x;
                    let by = base_y + 2.0;
                    let flip = if seed % 2 == 0 { 1.0 } else { -1.0 };
                    let steps = if low { 4 } else { 7 };

                    let trunk_mid_x = bx - flip * 8.0 + sway2 * 0.45;
                    let trunk_mid_y = by - height * 0.46;
                    let right_fork_x = bx + flip * 16.0 + sway * 0.35;
                    let right_fork_y = by - height * 0.34;
                    let left_fork_x = bx - flip * 20.0 + sway * 0.45;
                    let left_fork_y = by - height * 0.56;

                    let br_defs: [(f32, f32, f32, f32, f32, f32, f32, f32); 6] = [
                        (bx, by, trunk_mid_x, trunk_mid_y, bx - flip * 6.0 + sway, by - height, 10.2, 4.6),
                        (bx - flip * 3.0, by - height * 0.14, left_fork_x, left_fork_y + 6.0, bx - flip * 36.0 + sway * 0.85, by - height * 0.72, 8.0, 4.2),
                        (left_fork_x, left_fork_y, bx - flip * 24.0 + sway * 0.7, by - height * 0.74, bx - flip * 20.0 + sway * 0.95, by - height * 0.9, 5.5, 3.5),
                        (bx + flip * 4.0, by - height * 0.08, right_fork_x, right_fork_y, bx + flip * 34.0 + sway * 0.75, by - height * 0.62, 8.4, 4.3),
                        (right_fork_x, right_fork_y, bx + flip * 14.0 + sway * 0.55, by - height * 0.6, bx + flip * 18.0 + sway * 0.88, by - height * 0.84, 5.8, 3.6),
                        (trunk_mid_x, trunk_mid_y - height * 0.14, bx + flip * 6.0 + sway * 0.6, by - height * 0.72, bx + flip * 8.0 + sway * 0.9, by - height * 0.82, 5.0, 3.2),
                    ];
                    let br_count = if low { 5 } else { 6 };

                    for b in &br_defs[..br_count] {
                        let pn = sample_quad(&mut PTS_A, b.0, b.1, b.2, b.3, b.4, b.5, steps);
                        w.draw_tapered_branch(&PTS_A, pn, b.6 + 3.0, b.7 + 2.8, OUTLINE, 1.0);
                    }
                    w.fill_style(OUTLINE, 1.0);
                    w.fill_ellipse(bx, by - 2.0, 34.0, 15.0);

                    if !low {
                        for b in &br_defs[..br_count] {
                            let pn = sample_quad(&mut PTS_A, b.0, b.1, b.2, b.3, b.4, b.5, steps);
                            w.draw_tapered_branch(&PTS_A, pn, b.6, b.7, shade_col, 1.0);
                        }
                        w.fill_style(shade_col, 1.0);
                        w.fill_ellipse(bx, by - 2.0, 28.0, 11.0);
                    }

                    for b in &br_defs[..br_count] {
                        let pn = sample_quad(&mut PTS_A, b.0, b.1, b.2, b.3, b.4, b.5, steps);
                        if !low {
                            for k in 0..pn {
                                PTS_B[k] = [PTS_A[k][0] - 1.5, PTS_A[k][1] - 1.5];
                            }
                            w.draw_tapered_branch(&PTS_B, pn, b.6 * 0.85, b.7 * 0.85, base_col, 1.0);
                        } else {
                            w.draw_tapered_branch(&PTS_A, pn, b.6 * 0.85, b.7 * 0.85, base_col, 1.0);
                        }
                        let tip = PTS_A[pn - 1];
                        let tip_col = if biolum && night_factor > 0.25 { glow_col } else { hi_col };
                        w.fill_style(tip_col, 0.55 + light * 0.35 + night_factor * 0.25);
                        w.fill_circle(tip[0] - 1.0, tip[1] - 1.0, b.7 * 0.62);
                        if !low {
                            let mid = PTS_A[(pn * 55) / 100];
                            w.fill_style(sun_tint, 0.25 + light * 0.42);
                            w.fill_circle(mid[0] - 1.8, mid[1] - 1.2, b.6 * 0.26);
                        }
                    }
                }
                // 1: brain_coral
                1 => {
                    let breathe = 1.0 + (t * 1.6 + phase).sin() * 0.025;
                    let rx = width * 0.5 * breathe;
                    let ry = height * 0.72 * (2.0 - breathe);
                    let cx = x;
                    let cy = base_y - ry * 0.32;
                    let lobes = [
                        (cx - rx * 0.52, cy + ry * 0.14, rx * 0.52, ry * 0.68),
                        (cx + rx * 0.52, cy + ry * 0.18, rx * 0.48, ry * 0.62),
                        (cx, cy - ry * 0.06, rx * 0.74, ry * 0.88),
                    ];
                    w.fill_style(OUTLINE, 1.0);
                    for l in lobes {
                        w.fill_ellipse(l.0, l.1, l.2 * 2.0 + 6.0, l.3 * 2.0 + 6.0);
                    }
                    w.fill_style(shade_col, 1.0);
                    for l in lobes {
                        w.fill_ellipse(l.0, l.1, l.2 * 2.0, l.3 * 2.0);
                    }
                    w.fill_style(base_col, 1.0);
                    for l in lobes {
                        w.fill_ellipse(l.0 - 1.5, l.1 - 3.5, l.2 * 1.88, l.3 * 1.82);
                    }
                    w.fill_style(hi_col, 0.52 + light * 0.34);
                    w.fill_ellipse(cx - rx * 0.14, cy - ry * 0.44, rx * 0.85, ry * 0.48);
                    if !low && light > 0.5 {
                        w.fill_style(sun_tint, (light - 0.45) * 0.42);
                        w.fill_ellipse(cx - rx * 0.18, cy - ry * 0.52, rx * 0.52, ry * 0.26);
                    }

                    let g_steps = if low { 3 } else { 6 };
                    let groove_defs = [
                        (cx - rx * 0.55, cy + ry * 0.08, cx - rx * 0.2, cy - ry * 0.25, cx + rx * 0.05, cy + ry * 0.04, g_steps),
                        (cx - rx * 0.15, cy - ry * 0.44, cx + rx * 0.16, cy - ry * 0.62, cx + rx * 0.42, cy - ry * 0.22, g_steps),
                        (cx - rx * 0.34, cy - ry * 0.2, cx + rx * 0.04, cy - ry * 0.04, cx + rx * 0.48, cy + ry * 0.16, g_steps),
                        (cx - rx * 0.62, cy + ry * 0.28, cx - rx * 0.35, cy + ry * 0.12, cx - rx * 0.1, cy + ry * 0.32, 5),
                        (cx + rx * 0.1, cy + ry * 0.28, cx + rx * 0.35, cy + ry * 0.14, cx + rx * 0.58, cy + ry * 0.3, 5),
                    ];
                    let g_count = if low { 3 } else { 5 };
                    for gdef in &groove_defs[..g_count] {
                        let pn = sample_quad(&mut PTS_A, gdef.0, gdef.1, gdef.2, gdef.3, gdef.4, gdef.5, gdef.6);
                        w.stroke_pts(&PTS_A, pn, 4.2, shade_col, 0.85);
                        if !low {
                            for k in 0..pn {
                                PTS_B[k] = [PTS_A[k][0], PTS_A[k][1] - 2.2];
                            }
                            let col = if biolum && night_factor > 0.25 { glow_col } else { hi_col };
                            w.stroke_pts(&PTS_B, pn, 1.8, col, 0.55 + night_factor * 0.35);
                        }
                    }
                }
                // 2: sea_anemone
                2 => {
                    let bx = x;
                    let by = base_y + 2.0;
                    let t_count = if low { 5 } else { 7 };
                    let steps = if low { 3 } else { 6 };

                    for i in 0..t_count {
                        let u = (i as f32 / (t_count - 1) as f32) * 2.0 - 1.0;
                        let base_off = u * 16.0;
                        let t_sway = sway * (0.75 + 0.35 * ((i as f32) * 1.7 + t * 2.1).sin())
                            + (t * 2.8 + phase + i as f32).sin() * 5.0;
                        let th = height * (0.76 + (1.0 - u.abs()) * 0.32);
                        let tip_x = bx + u * 28.0 + t_sway;
                        let tip_y = by - th;
                        let ctrl_x = bx + base_off + u * 10.0 + t_sway * 0.35;
                        let ctrl_y = by - th * 0.52;
                        let pn = sample_quad(&mut PTS_A, bx + base_off, by - 8.0, ctrl_x, ctrl_y, tip_x, tip_y, steps);

                        w.draw_tapered_branch(&PTS_A, pn, 7.6, 5.9, OUTLINE, 1.0);
                        if !low {
                            w.draw_tapered_branch(&PTS_A, pn, 5.0, 3.4, shade_col, 1.0);
                            for k in 0..pn {
                                PTS_B[k] = [PTS_A[k][0] - 1.0, PTS_A[k][1] - 1.0];
                            }
                            w.draw_tapered_branch(&PTS_B, pn, 4.25, 2.89, base_col, 1.0);
                        } else {
                            w.draw_tapered_branch(&PTS_A, pn, 4.25, 2.89, base_col, 1.0);
                        }

                        let tip = PTS_A[pn - 1];
                        w.fill_style(OUTLINE, 1.0);
                        w.fill_circle(tip[0], tip[1], 5.8);
                        let tip_col = if biolum && night_factor > 0.2 { glow_col } else { hi_col };
                        w.fill_style(tip_col, 1.0);
                        w.fill_circle(tip[0], tip[1], 3.8);
                        if !low {
                            w.fill_style(0xffffff, 0.72 + light * 0.25);
                            w.fill_circle(tip[0] - 1.0, tip[1] - 1.0, 1.5);
                        }
                    }

                    w.fill_style(OUTLINE, 1.0);
                    w.fill_ellipse(bx, by - 6.0, 44.0, 24.0);
                    w.fill_style(shade_col, 1.0);
                    w.fill_ellipse(bx, by - 6.0, 38.0, 18.0);
                    w.fill_style(base_col, 1.0);
                    w.fill_ellipse(bx - 1.0, by - 8.0, 34.0, 14.0);
                    if !low {
                        w.fill_style(sun_tint, 0.28 + light * 0.35);
                        w.fill_ellipse(bx - 5.0, by - 10.0, 14.0, 5.0);
                    }
                }
                // 3: sea_fan
                3 => {
                    let bx = x;
                    let by = base_y + 2.0;
                    let steps = if low { 3 } else { 6 };
                    let mut rib_pts = [[[0.0f32; 2]; MAX_PTS]; 5];
                    let mut rib_n = 0usize;

                    for r in -2_i32..=2 {
                        let spread = (r as f32) * 14.0;
                        let rh = height * (1.0 - (r.abs() as f32) * 0.11);
                        let tip_x = bx + spread * 1.45 + sway;
                        let tip_y = by - rh;
                        let ctrl_x = bx + spread * 0.55 + sway * 0.42;
                        let ctrl_y = by - rh * 0.55;
                        rib_n = sample_quad(&mut rib_pts[(r + 2) as usize], bx, by, ctrl_x, ctrl_y, tip_x, tip_y, steps);
                    }

                    for pts in &rib_pts {
                        w.draw_tapered_branch(pts, rib_n, 5.6, 3.6, OUTLINE, 1.0);
                    }
                    let cross: &[usize] = if low { &[2] } else { &[2, 4] };
                    w.line_style(5.2, OUTLINE, 1.0);
                    for i in 0..4 {
                        for &k in cross {
                            let a = rib_pts[i][k];
                            let b = rib_pts[i + 1][k];
                            w.line_between(a[0], a[1], b[0], b[1]);
                        }
                    }

                    for pts in &rib_pts {
                        w.draw_tapered_branch(pts, rib_n, 3.6, 2.1, base_col, 1.0);
                    }
                    w.line_style(2.4, hi_col, 0.92);
                    for i in 0..4 {
                        for &k in cross {
                            let a = rib_pts[i][k];
                            let b = rib_pts[i + 1][k];
                            w.line_between(a[0], a[1], b[0], b[1]);
                        }
                    }

                    let tip_col = if biolum && night_factor > 0.25 { glow_col } else { sun_tint };
                    w.fill_style(tip_col, 0.55 + light * 0.4);
                    for pts in &rib_pts {
                        let tip = pts[rib_n - 1];
                        w.fill_circle(tip[0], tip[1], 3.2);
                    }
                }
                // 4: lush_kelp
                _ => {
                    let segs: usize = if low { 3 } else { 5 };
                    let leaf_steps: usize = if low { 3 } else { 5 };
                    let mut stem = [[0.0f32; 2]; MAX_PTS];
                    for s in 0..=segs {
                        let frac = (s as f32) / (segs as f32);
                        let wave = (t * sway_speed + phase - frac * 2.1).sin() * sway_amp * frac;
                        let bend = frac * frac * sway * 0.55 + wave + (frac * PI).sin() * sway2 * 0.35;
                        stem[s] = [x + bend, base_y - height * frac];
                    }

                    for s in 1..=segs {
                        let p = stem[s];
                        let side = if s % 2 == 0 { 1.0 } else { -1.0 };
                        let leaf_len = (22.0 + ((segs - s) as f32) * 3.5) * (if s == segs { 0.8 } else { 1.0 });
                        let droop = (t * 2.4 + phase + s as f32).sin() * 4.0;
                        let tip_x = p[0] + side * leaf_len + sway * 0.22;
                        let tip_y = p[1] - 8.0 + droop;
                        let ctrl_x = p[0] + side * leaf_len * 0.55;
                        let ctrl_y = p[1] - 12.0 + droop * 0.5;
                        let pn = sample_quad(&mut PTS_A, p[0], p[1], ctrl_x, ctrl_y, tip_x, tip_y, leaf_steps);

                        w.draw_tapered_branch(&PTS_A, pn, 5.8, 2.4, OUTLINE, 1.0);
                        if !low {
                            w.draw_tapered_branch(&PTS_A, pn, 3.6, 1.3, shade_col, 1.0);
                            for k in 0..pn {
                                PTS_B[k] = [PTS_A[k][0], PTS_A[k][1] - 1.2];
                            }
                            w.draw_tapered_branch(&PTS_B, pn, 2.9, 1.0, base_col, 1.0);
                            if light > 0.45 && pn >= 5 {
                                w.stroke_pts(&PTS_B[1..5], 4, 1.8, sun_tint, (light - 0.4) * 0.65);
                            }
                        } else {
                            w.draw_tapered_branch(&PTS_A, pn, 3.4, 1.2, base_col, 1.0);
                        }
                    }

                    let stem_n = segs + 1;
                    w.draw_tapered_branch(&stem, stem_n, 5.5, 2.6, OUTLINE, 1.0);
                    w.draw_tapered_branch(&stem, stem_n, 3.3, 1.4, base_col, 1.0);
                    if !low {
                        for k in 0..stem_n {
                            PTS_B[k] = [stem[k][0] - 1.0, stem[k][1]];
                        }
                        w.stroke_pts(&PTS_B, stem_n, 1.5, hi_col, 0.55 + light * 0.35);
                    }
                }
            }
        }
    }

    w.ui as u32
}
