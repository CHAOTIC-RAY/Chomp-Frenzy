use core::f32::consts::PI;

use crate::seabed::{
    build_single_flora_cmds_local, CMD_F32, CMD_U32, OP_FILL_CIRCLE, OP_FILL_ELLIPSE,
    OP_FILL_POLY, OP_FILL_STYLE, OP_LINE_BETWEEN, OP_LINE_STYLE, OP_STROKE_ELLIPSE, OP_STROKE_POLY,
};

pub const RASTER_MAX_W: usize = 256;
pub const RASTER_MAX_H: usize = 256;
pub const RASTER_CAP_BYTES: usize = RASTER_MAX_W * RASTER_MAX_H * 4;

static mut RASTER_BUF: [u8; RASTER_CAP_BYTES] = [0; RASTER_CAP_BYTES];

const POLY_STACK_MAX: usize = 32;
static mut POLY_X: [f32; POLY_STACK_MAX] = [0.0; POLY_STACK_MAX];
static mut POLY_Y: [f32; POLY_STACK_MAX] = [0.0; POLY_STACK_MAX];
static mut NODE_X: [f32; POLY_STACK_MAX] = [0.0; POLY_STACK_MAX];

#[no_mangle]
pub extern "C" fn get_raster_ptr() -> *const u8 {
    unsafe { RASTER_BUF.as_ptr() }
}

#[inline]
fn clamp_u8_f(v: f32) -> u8 {
    if v <= 0.0 {
        0
    } else if v >= 255.0 {
        255
    } else {
        (v + 0.5) as u8
    }
}

#[inline]
fn clear_buf(w: usize, h: usize) {
    let total = (w * h * 4).min(RASTER_CAP_BYTES);
    unsafe {
        RASTER_BUF[..total].fill(0);
    }
}

#[inline]
fn blend_pixel(buf_w: usize, x: i32, y: i32, buf_h: i32, r: f32, g: f32, b: f32, cov: f32) {
    if x < 0 || y < 0 || x >= buf_w as i32 || y >= buf_h || cov <= 0.002 {
        return;
    }
    let sa = if cov > 1.0 { 1.0 } else { cov };
    let idx = ((y as usize) * buf_w + (x as usize)) * 4;
    unsafe {
        let dr = RASTER_BUF[idx] as f32;
        let dg = RASTER_BUF[idx + 1] as f32;
        let db = RASTER_BUF[idx + 2] as f32;
        let da = (RASTER_BUF[idx + 3] as f32) / 255.0;

        let out_a = sa + da * (1.0 - sa);
        if out_a <= 0.001 {
            RASTER_BUF[idx] = 0;
            RASTER_BUF[idx + 1] = 0;
            RASTER_BUF[idx + 2] = 0;
            RASTER_BUF[idx + 3] = 0;
            return;
        }
        let inv_a = 1.0 / out_a;
        let out_r = (r * sa + dr * da * (1.0 - sa)) * inv_a;
        let out_g = (g * sa + dg * da * (1.0 - sa)) * inv_a;
        let out_b = (b * sa + db * da * (1.0 - sa)) * inv_a;

        RASTER_BUF[idx] = clamp_u8_f(out_r);
        RASTER_BUF[idx + 1] = clamp_u8_f(out_g);
        RASTER_BUF[idx + 2] = clamp_u8_f(out_b);
        RASTER_BUF[idx + 3] = clamp_u8_f(out_a * 255.0);
    }
}

#[inline]
fn unpack_rgb(color: u32) -> (f32, f32, f32) {
    let r = ((color >> 16) & 0xff) as f32;
    let g = ((color >> 8) & 0xff) as f32;
    let b = (color & 0xff) as f32;
    (r, g, b)
}

#[inline]
fn clamp_cov(dist: f32) -> f32 {
    let c = 0.5 - dist;
    if c <= 0.0 {
        0.0
    } else if c >= 1.0 {
        1.0
    } else {
        c
    }
}

fn fill_circle_aa(w: usize, h: usize, cx: f32, cy: f32, r: f32, color: u32, alpha: f32) {
    if r <= 0.0 || alpha <= 0.002 {
        return;
    }
    let (cr, cg, cb) = unpack_rgb(color);
    let min_x = (cx - r - 1.5).floor().max(0.0) as i32;
    let max_x = (cx + r + 1.5).ceil().min((w - 1) as f32) as i32;
    let min_y = (cy - r - 1.5).floor().max(0.0) as i32;
    let max_y = (cy + r + 1.5).ceil().min((h - 1) as f32) as i32;
    let bh = h as i32;

    for y in min_y..=max_y {
        let dy = (y as f32 + 0.5) - cy;
        for x in min_x..=max_x {
            let dx = (x as f32 + 0.5) - cx;
            let d = dx.hypot(dy) - r;
            let cov = clamp_cov(d) * alpha;
            if cov > 0.002 {
                blend_pixel(w, x, y, bh, cr, cg, cb, cov);
            }
        }
    }
}

fn stroke_circle_aa(
    w: usize,
    h: usize,
    cx: f32,
    cy: f32,
    r: f32,
    line_w: f32,
    color: u32,
    alpha: f32,
) {
    if r <= 0.0 || line_w <= 0.0 || alpha <= 0.002 {
        return;
    }
    let half_w = line_w * 0.5;
    let (cr, cg, cb) = unpack_rgb(color);
    let outer = r + half_w + 1.5;
    let min_x = (cx - outer).floor().max(0.0) as i32;
    let max_x = (cx + outer).ceil().min((w - 1) as f32) as i32;
    let min_y = (cy - outer).floor().max(0.0) as i32;
    let max_y = (cy + outer).ceil().min((h - 1) as f32) as i32;
    let bh = h as i32;

    for y in min_y..=max_y {
        let dy = (y as f32 + 0.5) - cy;
        for x in min_x..=max_x {
            let dx = (x as f32 + 0.5) - cx;
            let d = (dx.hypot(dy) - r).abs() - half_w;
            let cov = clamp_cov(d) * alpha;
            if cov > 0.002 {
                blend_pixel(w, x, y, bh, cr, cg, cb, cov);
            }
        }
    }
}

fn fill_ellipse_aa(w: usize, h: usize, cx: f32, cy: f32, width: f32, height: f32, color: u32, alpha: f32) {
    let rx = width * 0.5;
    let ry = height * 0.5;
    if rx <= 0.2 || ry <= 0.2 || alpha <= 0.002 {
        return;
    }
    let (cr, cg, cb) = unpack_rgb(color);
    let min_x = (cx - rx - 1.5).floor().max(0.0) as i32;
    let max_x = (cx + rx + 1.5).ceil().min((w - 1) as f32) as i32;
    let min_y = (cy - ry - 1.5).floor().max(0.0) as i32;
    let max_y = (cy + ry + 1.5).ceil().min((h - 1) as f32) as i32;
    let bh = h as i32;
    let inv_rx = 1.0 / rx;
    let inv_ry = 1.0 / ry;

    for y in min_y..=max_y {
        let ny = ((y as f32 + 0.5) - cy) * inv_ry;
        for x in min_x..=max_x {
            let nx = ((x as f32 + 0.5) - cx) * inv_rx;
            let k0 = nx.hypot(ny);
            if k0 <= 0.0001 {
                blend_pixel(w, x, y, bh, cr, cg, cb, alpha);
                continue;
            }
            let gx = nx * inv_rx;
            let gy = ny * inv_ry;
            let grad = gx.hypot(gy);
            let sdf = (k0 - 1.0) / grad.max(0.0001);
            let cov = clamp_cov(sdf) * alpha;
            if cov > 0.002 {
                blend_pixel(w, x, y, bh, cr, cg, cb, cov);
            }
        }
    }
}

fn stroke_ellipse_aa(
    w: usize,
    h: usize,
    cx: f32,
    cy: f32,
    width: f32,
    height: f32,
    line_w: f32,
    color: u32,
    alpha: f32,
) {
    let rx = width * 0.5;
    let ry = height * 0.5;
    if rx <= 0.2 || ry <= 0.2 || line_w <= 0.0 || alpha <= 0.002 {
        return;
    }
    let half_w = line_w * 0.5;
    let (cr, cg, cb) = unpack_rgb(color);
    let min_x = (cx - rx - half_w - 1.5).floor().max(0.0) as i32;
    let max_x = (cx + rx + half_w + 1.5).ceil().min((w - 1) as f32) as i32;
    let min_y = (cy - ry - half_w - 1.5).floor().max(0.0) as i32;
    let max_y = (cy + ry + half_w + 1.5).ceil().min((h - 1) as f32) as i32;
    let bh = h as i32;
    let inv_rx = 1.0 / rx;
    let inv_ry = 1.0 / ry;

    for y in min_y..=max_y {
        let ny = ((y as f32 + 0.5) - cy) * inv_ry;
        for x in min_x..=max_x {
            let nx = ((x as f32 + 0.5) - cx) * inv_rx;
            let k0 = nx.hypot(ny);
            if k0 <= 0.0001 {
                continue;
            }
            let gx = nx * inv_rx;
            let gy = ny * inv_ry;
            let grad = gx.hypot(gy);
            let sdf = ((k0 - 1.0) / grad.max(0.0001)).abs() - half_w;
            let cov = clamp_cov(sdf) * alpha;
            if cov > 0.002 {
                blend_pixel(w, x, y, bh, cr, cg, cb, cov);
            }
        }
    }
}

fn draw_capsule_aa(
    w: usize,
    h: usize,
    x0: f32,
    y0: f32,
    x1: f32,
    y1: f32,
    line_w: f32,
    color: u32,
    alpha: f32,
) {
    if line_w <= 0.0 || alpha <= 0.002 {
        return;
    }
    let r = line_w * 0.5;
    let (cr, cg, cb) = unpack_rgb(color);
    let min_x = (x0.min(x1) - r - 1.5).floor().max(0.0) as i32;
    let max_x = (x0.max(x1) + r + 1.5).ceil().min((w - 1) as f32) as i32;
    let min_y = (y0.min(y1) - r - 1.5).floor().max(0.0) as i32;
    let max_y = (y0.max(y1) + r + 1.5).ceil().min((h - 1) as f32) as i32;
    let bh = h as i32;

    let abx = x1 - x0;
    let aby = y1 - y0;
    let ab_len2 = abx * abx + aby * aby;

    for y in min_y..=max_y {
        let py = y as f32 + 0.5;
        for x in min_x..=max_x {
            let px = x as f32 + 0.5;
            let apx = px - x0;
            let apy = py - y0;
            let t = if ab_len2 > 0.0001 {
                ((apx * abx + apy * aby) / ab_len2).clamp(0.0, 1.0)
            } else {
                0.0
            };
            let cx = apx - abx * t;
            let cy = apy - aby * t;
            let d = cx.hypot(cy) - r;
            let cov = clamp_cov(d) * alpha;
            if cov > 0.002 {
                blend_pixel(w, x, y, bh, cr, cg, cb, cov);
            }
        }
    }
}

fn fill_poly_aa(w: usize, h: usize, count: usize, color: u32, alpha: f32) {
    if count < 3 || alpha <= 0.002 {
        return;
    }
    let n = count.min(POLY_STACK_MAX);
    let (cr, cg, cb) = unpack_rgb(color);
    let bh = h as i32;

    unsafe {
        let mut min_x = POLY_X[0];
        let mut max_x = POLY_X[0];
        let mut min_y = POLY_Y[0];
        let mut max_y = POLY_Y[0];
        for i in 1..n {
            if POLY_X[i] < min_x {
                min_x = POLY_X[i];
            }
            if POLY_X[i] > max_x {
                max_x = POLY_X[i];
            }
            if POLY_Y[i] < min_y {
                min_y = POLY_Y[i];
            }
            if POLY_Y[i] > max_y {
                max_y = POLY_Y[i];
            }
        }
        let ix0 = (min_x - 1.0).floor().max(0.0) as i32;
        let ix1 = (max_x + 1.0).ceil().min((w - 1) as f32) as i32;
        let iy0 = (min_y - 1.0).floor().max(0.0) as i32;
        let iy1 = (max_y + 1.0).ceil().min((h - 1) as f32) as i32;

        // 2x2 subpixel scanline supersampling for crisp anti-aliased silhouettes
        for y in iy0..=iy1 {
            let sy0 = y as f32 + 0.25;
            let sy1 = y as f32 + 0.75;
            for x in ix0..=ix1 {
                let mut hits = 0u32;
                for &sy in &[sy0, sy1] {
                    let mut nodes = 0usize;
                    let mut j = n - 1;
                    for i in 0..n {
                        let yi = POLY_Y[i];
                        let yj = POLY_Y[j];
                        if (yi < sy && yj >= sy) || (yj < sy && yi >= sy) {
                            let xi = POLY_X[i];
                            let xj = POLY_X[j];
                            if nodes < POLY_STACK_MAX {
                                NODE_X[nodes] = xi + ((sy - yi) / (yj - yi)) * (xj - xi);
                                nodes += 1;
                            }
                        }
                        j = i;
                    }
                    for a in 0..nodes {
                        for b in (a + 1)..nodes {
                            if NODE_X[b] < NODE_X[a] {
                                NODE_X.swap(a, b);
                            }
                        }
                    }
                    let sx0 = x as f32 + 0.25;
                    let sx1 = x as f32 + 0.75;
                    let mut k = 0;
                    while k + 1 < nodes {
                        let nx0 = NODE_X[k];
                        let nx1 = NODE_X[k + 1];
                        if sx0 >= nx0 && sx0 < nx1 {
                            hits += 1;
                        }
                        if sx1 >= nx0 && sx1 < nx1 {
                            hits += 1;
                        }
                        k += 2;
                    }
                }
                if hits > 0 {
                    let cov = (hits as f32) * 0.25 * alpha;
                    blend_pixel(w, x, y, bh, cr, cg, cb, cov);
                }
            }
        }
    }
}

fn fill_rounded_rect_aa(
    w: usize,
    h: usize,
    x: f32,
    y: f32,
    rw: f32,
    rh: f32,
    rad: f32,
    color: u32,
    alpha: f32,
) {
    let hw = rw * 0.5;
    let hh = rh * 0.5;
    let cx = x + hw;
    let cy = y + hh;
    let r = rad.min(hw).min(hh);
    let (cr, cg, cb) = unpack_rgb(color);
    let min_x = (x - 1.5).floor().max(0.0) as i32;
    let max_x = (x + rw + 1.5).ceil().min((w - 1) as f32) as i32;
    let min_y = (y - 1.5).floor().max(0.0) as i32;
    let max_y = (y + rh + 1.5).ceil().min((h - 1) as f32) as i32;
    let bh = h as i32;

    for py in min_y..=max_y {
        let dy = ((py as f32 + 0.5) - cy).abs() - (hh - r);
        for px in min_x..=max_x {
            let dx = ((px as f32 + 0.5) - cx).abs() - (hw - r);
            let qx = dx.max(0.0);
            let qy = dy.max(0.0);
            let d = qx.hypot(qy) + dx.max(dy).min(0.0) - r;
            let cov = clamp_cov(d) * alpha;
            if cov > 0.002 {
                blend_pixel(w, px, py, bh, cr, cg, cb, cov);
            }
        }
    }
}

fn rasterize_cmds_translated(cmd_u32_len: usize, w: usize, h: usize, ox: f32, oy: f32) {
    let mut fill_col = 0xffffffu32;
    let mut fill_alpha = 1.0f32;
    let mut line_col = 0x101c3au32;
    let mut line_w = 2.0f32;
    let mut line_alpha = 1.0f32;

    let mut ui = 0usize;
    let mut fi = 0usize;

    unsafe {
        while ui < cmd_u32_len {
            let op = CMD_U32[ui];
            ui += 1;
            match op {
                OP_FILL_STYLE => {
                    fill_col = CMD_U32[ui];
                    ui += 1;
                    fill_alpha = CMD_F32[fi];
                    fi += 1;
                }
                OP_LINE_STYLE => {
                    line_col = CMD_U32[ui];
                    ui += 1;
                    line_w = CMD_F32[fi];
                    line_alpha = CMD_F32[fi + 1];
                    fi += 2;
                }
                OP_FILL_ELLIPSE => {
                    let cx = CMD_F32[fi] + ox;
                    let cy = CMD_F32[fi + 1] + oy;
                    let ew = CMD_F32[fi + 2];
                    let eh = CMD_F32[fi + 3];
                    fi += 4;
                    fill_ellipse_aa(w, h, cx, cy, ew, eh, fill_col, fill_alpha);
                }
                OP_STROKE_ELLIPSE => {
                    let cx = CMD_F32[fi] + ox;
                    let cy = CMD_F32[fi + 1] + oy;
                    let ew = CMD_F32[fi + 2];
                    let eh = CMD_F32[fi + 3];
                    fi += 4;
                    stroke_ellipse_aa(w, h, cx, cy, ew, eh, line_w, line_col, line_alpha);
                }
                OP_FILL_CIRCLE => {
                    let cx = CMD_F32[fi] + ox;
                    let cy = CMD_F32[fi + 1] + oy;
                    let r = CMD_F32[fi + 2];
                    fi += 3;
                    fill_circle_aa(w, h, cx, cy, r, fill_col, fill_alpha);
                }
                OP_LINE_BETWEEN => {
                    let x0 = CMD_F32[fi] + ox;
                    let y0 = CMD_F32[fi + 1] + oy;
                    let x1 = CMD_F32[fi + 2] + ox;
                    let y1 = CMD_F32[fi + 3] + oy;
                    fi += 4;
                    draw_capsule_aa(w, h, x0, y0, x1, y1, line_w, line_col, line_alpha);
                }
                OP_FILL_POLY => {
                    let count = CMD_U32[ui] as usize;
                    ui += 1;
                    let clamped = count.min(POLY_STACK_MAX);
                    for k in 0..count {
                        let px = CMD_F32[fi] + ox;
                        let py = CMD_F32[fi + 1] + oy;
                        fi += 2;
                        if k < clamped {
                            POLY_X[k] = px;
                            POLY_Y[k] = py;
                        }
                    }
                    fill_poly_aa(w, h, clamped, fill_col, fill_alpha);
                }
                OP_STROKE_POLY => {
                    let count = CMD_U32[ui] as usize;
                    ui += 1;
                    let mut px_prev = 0.0f32;
                    let mut py_prev = 0.0f32;
                    for k in 0..count {
                        let px = CMD_F32[fi] + ox;
                        let py = CMD_F32[fi + 1] + oy;
                        fi += 2;
                        if k > 0 {
                            draw_capsule_aa(
                                w, h, px_prev, py_prev, px, py, line_w, line_col, line_alpha,
                            );
                        }
                        px_prev = px;
                        py_prev = py;
                    }
                }
                _ => break,
            }
        }
    }
}

/// Rasterizes a single static seabed flora item (with origin (ox, oy) inside `slot_w x slot_h`)
/// into `RASTER_BUF`. Returns `(slot_w & 0xffff) | ((slot_h & 0xffff) << 16)`.
#[no_mangle]
pub extern "C" fn bake_flora_slot_rgba(
    idx: u32,
    slot_w: u32,
    slot_h: u32,
    ox: f32,
    oy: f32,
    low_detail: u32,
) -> u32 {
    let w = (slot_w as usize).clamp(16, RASTER_MAX_W);
    let h = (slot_h as usize).clamp(16, RASTER_MAX_H);
    clear_buf(w, h);
    let cmd_len = build_single_flora_cmds_local(idx as usize, low_detail != 0) as usize;
    rasterize_cmds_translated(cmd_len, w, h, ox, oy);
    ((w as u32) & 0xffff) | (((h as u32) & 0xffff) << 16)
}

/// Bakes reusable procedural FX textures into `RASTER_BUF`.
/// Returns `(w & 0xffff) | ((h & 0xffff) << 16)`.
/// Kinds:
///   0: volumetric sun ray shaft (white tintable, 96x256)
///   1: seabed caustic pool + crisp rim (white tintable pool + white rim, 128x48)
///   2: soft radial glow orb (white tintable, 96x96)
///   3: pearl shield bubble (160x160)
///   4: white growth pearl (64x64)
///   5: golden-cyan chest pearl (72x72)
///   6: chest danger warning badge `!` (48x48)
///   7: ink blind splatter blotch (160x160)
///   8: chest upward shimmer ray (white tintable, 64x96)
///   9: crisp circle ring (white tintable, 128x128)
///  10: hydrothermal plume cone (white tintable, 128x256)
#[no_mangle]
pub extern "C" fn bake_fx_rgba(kind: u32) -> u32 {
    let (w, h): (usize, usize) = match kind {
        0 => (96, 256),
        1 => (128, 48),
        2 => (96, 96),
        3 => (160, 160),
        4 => (64, 64),
        5 => (72, 72),
        6 => (48, 48),
        7 => (160, 160),
        8 => (64, 96),
        9 => (128, 128),
        10 => (128, 256),
        _ => (64, 64),
    };
    clear_buf(w, h);
    let bh = h as i32;

    match kind {
        0 => {
            // Soft volumetric light beam (top width ~32px -> bottom width ~84px, smooth lateral + vertical feather)
            let wf = w as f32;
            let hf = h as f32;
            let cx = wf * 0.5;
            for y in 0..h {
                let v = (y as f32 + 0.5) / hf;
                let half_w = 15.0 + v * 30.0;
                let v_fade = if v < 0.06 {
                    v / 0.06
                } else {
                    (1.0 - (v - 0.06) / 0.94).powf(0.85)
                };
                for x in 0..w {
                    let dx = ((x as f32 + 0.5) - cx).abs();
                    if dx <= half_w {
                        let lat = 1.0 - (dx / half_w);
                        let profile = lat * lat * (0.45 + 0.55 * lat);
                        let a = (profile * v_fade).clamp(0.0, 1.0);
                        blend_pixel(w, x as i32, y as i32, bh, 255.0, 255.0, 255.0, a);
                    }
                }
            }
        }
        1 => {
            // Caustic pool (white-tintable oval body + crisp outer shimmer ring)
            fill_ellipse_aa(w, h, 64.0, 24.0, 114.0, 34.0, 0xffffff, 0.52);
            stroke_ellipse_aa(w, h, 61.0, 22.0, 86.0, 24.0, 3.0, 0xffffff, 0.96);
        }
        2 => {
            // Soft radial glow orb (smooth gaussian-like falloff)
            let cx = w as f32 * 0.5;
            let cy = h as f32 * 0.5;
            let rad = cx - 2.0;
            for y in 0..h {
                let dy = (y as f32 + 0.5) - cy;
                for x in 0..w {
                    let dx = (x as f32 + 0.5) - cx;
                    let d = dx.hypot(dy) / rad;
                    if d < 1.0 {
                        let f = (1.0 - d).powf(2.0);
                        blend_pixel(w, x as i32, y as i32, bh, 255.0, 255.0, 255.0, f);
                    }
                }
            }
        }
        3 => {
            // Pearl shield bubble
            let cx = 80.0;
            let cy = 80.0;
            let r = 70.0;
            fill_circle_aa(w, h, cx, cy, r, 0x6cf5e8, 0.24);
            stroke_circle_aa(w, h, cx, cy, r - 2.0, 5.2, 0xa8fff6, 0.94);
            // Rotating specular arc segment baked at top-right
            for y in 0..h {
                let dy = (y as f32 + 0.5) - cy;
                for x in 0..w {
                    let dx = (x as f32 + 0.5) - cx;
                    let dist = dx.hypot(dy);
                    let d_ring = (dist - (r - 10.0)).abs() - 1.8;
                    if d_ring < 1.0 {
                        let ang = dy.atan2(dx);
                        if ang > -1.35 && ang < -0.15 {
                            let edge = ((ang + 1.35).min(-0.15 - ang) * 5.0).min(1.0);
                            let cov = clamp_cov(d_ring) * edge * 0.78;
                            blend_pixel(w, x as i32, y as i32, bh, 255.0, 255.0, 255.0, cov);
                        }
                    }
                }
            }
        }
        4 => {
            // Crisp white growth pearl
            let cx = 32.0;
            let cy = 32.0;
            fill_circle_aa(w, h, cx, cy, 29.0, 0xffffff, 0.26);
            fill_circle_aa(w, h, cx, cy, 20.5, 0xe8fbff, 0.36);
            fill_circle_aa(w, h, cx, cy, 15.0, 0xffffff, 1.0);
            fill_ellipse_aa(w, h, cx + 3.5, cy + 4.5, 10.0, 5.2, 0xd9f7ff, 0.92);
            stroke_circle_aa(w, h, cx, cy, 15.0, 3.2, 0x0b2340, 1.0);
            fill_circle_aa(w, h, cx - 4.5, cy - 4.5, 4.2, 0xffffff, 1.0);
        }
        5 => {
            // Gleaming chest pearl
            let cx = 36.0;
            let cy = 36.0;
            fill_circle_aa(w, h, cx, cy, 32.0, 0xffe670, 0.34);
            fill_circle_aa(w, h, cx, cy, 24.0, 0x7ef8ff, 0.38);
            fill_circle_aa(w, h, cx, cy, 17.5, 0xfffdf2, 1.0);
            fill_ellipse_aa(w, h, cx + 3.5, cy + 4.8, 20.0, 10.8, 0xbdf4ff, 0.72);
            stroke_circle_aa(w, h, cx, cy, 17.5, 3.4, 0x101c3a, 1.0);
            fill_ellipse_aa(w, h, cx - 5.2, cy - 5.2, 8.4, 5.6, 0xffffff, 1.0);
        }
        6 => {
            // Danger warning badge `!`
            let cx = 24.0;
            let cy = 24.0;
            fill_circle_aa(w, h, cx, cy, 17.5, 0x101c3a, 1.0);
            fill_circle_aa(w, h, cx, cy, 14.5, 0xffe047, 1.0);
            fill_rounded_rect_aa(w, h, cx - 2.6, cy - 8.5, 5.2, 10.2, 2.2, 0x101c3a, 1.0);
            fill_circle_aa(w, h, cx, cy + 5.8, 2.8, 0x101c3a, 1.0);
        }
        7 => {
            // Octopus cartoon ink splatter blotch
            let cx = 80.0;
            let cy = 80.0;
            fill_circle_aa(w, h, cx, cy, 52.0, 0x160b2e, 0.92);
            fill_circle_aa(w, h, cx + 28.0, cy + 18.0, 24.0, 0x160b2e, 0.92);
            fill_circle_aa(w, h, cx - 26.0, cy - 16.0, 20.0, 0x160b2e, 0.92);
            fill_circle_aa(w, h, cx - 32.0, cy + 28.0, 13.0, 0x160b2e, 0.9);
            fill_circle_aa(w, h, cx + 38.0, cy - 24.0, 11.0, 0x160b2e, 0.88);
            fill_ellipse_aa(w, h, cx - 14.0, cy - 14.0, 22.0, 12.0, 0x6f4da8, 0.5);
        }
        8 => {
            // Upward shimmer ray from open pearl chest
            let wf = w as f32;
            let hf = h as f32;
            let cx = wf * 0.5;
            for y in 0..h {
                let v = (y as f32 + 0.5) / hf; // 0 = top, 1 = bottom
                let half_w = 24.0 - v * 14.0;
                let v_fade = v.powf(0.7) * (1.0 - (1.0 - v).powf(3.0) * 0.25);
                for x in 0..w {
                    let dx = ((x as f32 + 0.5) - cx).abs();
                    if dx <= half_w {
                        let lat = 1.0 - dx / half_w;
                        let a = (lat * v_fade * 0.85).clamp(0.0, 1.0);
                        blend_pixel(w, x as i32, y as i32, bh, 255.0, 255.0, 255.0, a);
                    }
                }
            }
        }
        9 => {
            // Crisp white tintable ring (for snap shockwave / boss shield / charge ring)
            fill_circle_aa(w, h, 64.0, 64.0, 56.0, 0xffffff, 0.18);
            stroke_circle_aa(w, h, 64.0, 64.0, 56.0, 6.0, 0xffffff, 0.95);
        }
        10 => {
            // Rising hydrothermal plume cone (bottom narrow -> top wide & soft)
            let cx = 64.0;
            let hf = h as f32;
            for y in 0..h {
                let v = (y as f32 + 0.5) / hf; // 0 = top, 1 = bottom
                let half_w = 52.0 - v * 30.0;
                let v_fade = if v < 0.25 { v / 0.25 } else { 1.0 } * (0.35 + 0.65 * v);
                for x in 0..w {
                    let dx = ((x as f32 + 0.5) - cx).abs();
                    if dx <= half_w {
                        let lat = 1.0 - dx / half_w;
                        let a = (lat.powf(1.4) * v_fade * 0.5).clamp(0.0, 1.0);
                        blend_pixel(w, x as i32, y as i32, bh, 255.0, 255.0, 255.0, a);
                    }
                }
            }
        }
        _ => {
            fill_circle_aa(w, h, 32.0, 32.0, 24.0, 0xffffff, 1.0);
        }
    }

    let _ = PI;
    ((w as u32) & 0xffff) | (((h as u32) & 0xffff) << 16)
}
