use core::f32::consts::PI;

const RAD_TO_DEG: f32 = 180.0 / PI;

pub const MAX_NPCS: usize = 64;
pub const NPC_F32_STRIDE: usize = 28;
pub const NPC_U32_STRIDE: usize = 4;

pub const MAX_WHIRLPOOLS: usize = 32;
pub const WHIRLPOOL_F32_STRIDE: usize = 4; // x, y, radius, _pad

pub const MAX_PARTICLES: usize = 96;
pub const PARTICLE_F32_STRIDE: usize = 8; // x, y, vx, vy, phase, sway, out_alpha, out_scale

static mut NPC_F32: [f32; MAX_NPCS * NPC_F32_STRIDE] = [0.0; MAX_NPCS * NPC_F32_STRIDE];
static mut NPC_U32: [u32; MAX_NPCS * NPC_U32_STRIDE] = [0; MAX_NPCS * NPC_U32_STRIDE];
pub(crate) static mut WHIRLPOOL_F32: [f32; MAX_WHIRLPOOLS * WHIRLPOOL_F32_STRIDE] =
    [0.0; MAX_WHIRLPOOLS * WHIRLPOOL_F32_STRIDE];
static mut PARTICLE_F32: [f32; MAX_PARTICLES * PARTICLE_F32_STRIDE] =
    [0.0; MAX_PARTICLES * PARTICLE_F32_STRIDE];
static mut PLAYER_KIN_F32: [f32; 16] = [0.0; 16];

#[inline]
fn clamp_f32(v: f32, lo: f32, hi: f32) -> f32 {
    if v < lo {
        lo
    } else if v > hi {
        hi
    } else {
        v
    }
}

#[inline]
fn lerp_f32(a: f32, b: f32, t: f32) -> f32 {
    a + (b - a) * t
}

#[no_mangle]
pub extern "C" fn get_npc_f32_ptr() -> *mut f32 {
    unsafe { NPC_F32.as_mut_ptr() }
}

#[no_mangle]
pub extern "C" fn get_npc_u32_ptr() -> *mut u32 {
    unsafe { NPC_U32.as_mut_ptr() }
}

#[no_mangle]
pub extern "C" fn get_whirlpool_f32_ptr() -> *mut f32 {
    unsafe { WHIRLPOOL_F32.as_mut_ptr() }
}

#[no_mangle]
pub extern "C" fn get_particle_f32_ptr() -> *mut f32 {
    unsafe { PARTICLE_F32.as_mut_ptr() }
}

#[no_mangle]
pub extern "C" fn get_player_kin_f32_ptr() -> *mut f32 {
    unsafe { PLAYER_KIN_F32.as_mut_ptr() }
}

#[inline]
pub(crate) fn step_kinematics_core(
    swim_phase: &mut f32,
    smooth_angle: &mut f32,
    prev_vx: &mut f32,
    flip_squash: &mut f32,
    chomp_anim: &mut f32,
    vx: f32,
    vy: f32,
    facing_right: bool,
    dt: f32,
    base_freq: f32,
    max_speed: f32,
    dashing: bool,
    chomping: bool,
) -> [f32; 8] {
    let speed = vx.hypot(vy);
    let safe_max = if max_speed > 1.0 { max_speed } else { 1.0 };
    let speed_ratio = clamp_f32(speed / safe_max, 0.0, 1.8);

    let freq = base_freq + speed_ratio * (if dashing { 11.5 } else { 7.5 });
    *swim_phase += freq * dt;

    let safe_dt = if dt > 0.008 { dt } else { 0.008 };
    let accel_x = (vx - *prev_vx) / safe_dt;
    *prev_vx = vx;

    if *flip_squash > 0.0 {
        *flip_squash = (*flip_squash - dt * 5.2).max(0.0);
    }
    if chomping {
        *chomp_anim = (*chomp_anim + dt * 10.0).min(1.0);
    } else if *chomp_anim > 0.0 {
        *chomp_anim = (*chomp_anim - dt * 7.0).max(0.0);
    }

    let dir_sign = if facing_right { 1.0 } else { -1.0 };
    let horiz = vx.abs().max(95.0);
    let climb_pitch = clamp_f32(vy.atan2(horiz) * RAD_TO_DEG * 0.72, -28.0, 28.0);
    let turn_bank = clamp_f32((accel_x / 1600.0) * 6.0, -8.0, 8.0);

    let undulate_amp = 2.6 + speed_ratio * 3.8;
    let body_wave = (*swim_phase).sin() * undulate_amp;

    let target_angle = (climb_pitch + turn_bank) * dir_sign + body_wave;
    let damp = 1.0 - (-10.5 * dt).exp();
    *smooth_angle = lerp_f32(*smooth_angle, target_angle, damp);

    let tail_swing_amp = 16.0 + speed_ratio * 18.0 + if dashing { 10.0 } else { 0.0 };
    let tail_sin = (*swim_phase - 0.55).sin();
    let tail_angle_deg = tail_sin * tail_swing_amp;
    let tail_squash_x = 1.0 - tail_sin.abs() * (0.14 + speed_ratio * 0.08);
    let dorsal_angle_deg = (*swim_phase - 0.25).sin() * (6.0 + speed_ratio * 6.0);
    let pectoral_angle_deg = (*swim_phase * 1.15 + 0.9).sin() * (15.0 + speed_ratio * 10.0);

    let surge = (*swim_phase * 2.0).cos() * (0.018 + speed_ratio * 0.016);
    let speed_stretch = (speed_ratio * 0.065).min(0.14) + if dashing { 0.1 } else { 0.0 };
    let flip_dip = (*flip_squash * PI).sin() * 0.28;

    let scale_mult_x = (1.0 + speed_stretch + surge) * (1.0 - flip_dip);
    let scale_mult_y = (1.0 - speed_stretch * 0.55 - surge * 0.45) * (1.0 + flip_dip * 0.35);

    [
        *smooth_angle,
        scale_mult_x,
        scale_mult_y,
        tail_angle_deg,
        tail_squash_x,
        dorsal_angle_deg,
        pectoral_angle_deg,
        *chomp_anim,
    ]
}

/// Steps single swim kinematics via PLAYER_KIN_F32 scratch buffer:
/// Inputs at [0..12]:
///   0: swim_phase, 1: smooth_angle, 2: prev_vx, 3: flip_squash, 4: chomp_anim
///   5: vx, 6: vy, 7: facing_right (0/1), 8: dt, 9: base_freq, 10: max_speed,
///   11: flags (bit0=dashing, bit1=chomping)
/// Outputs written back to [0..4] (updated state) and [5..12] (kinematics result).
#[no_mangle]
pub extern "C" fn step_single_kinematics() {
    unsafe {
        let mut swim_phase = PLAYER_KIN_F32[0];
        let mut smooth_angle = PLAYER_KIN_F32[1];
        let mut prev_vx = PLAYER_KIN_F32[2];
        let mut flip_squash = PLAYER_KIN_F32[3];
        let mut chomp_anim = PLAYER_KIN_F32[4];

        let vx = PLAYER_KIN_F32[5];
        let vy = PLAYER_KIN_F32[6];
        let facing_right = PLAYER_KIN_F32[7] > 0.5;
        let dt = PLAYER_KIN_F32[8];
        let base_freq = PLAYER_KIN_F32[9];
        let max_speed = PLAYER_KIN_F32[10];
        let flags = PLAYER_KIN_F32[11] as u32;
        let dashing = (flags & 1) != 0;
        let chomping = (flags & 2) != 0;

        let out = step_kinematics_core(
            &mut swim_phase,
            &mut smooth_angle,
            &mut prev_vx,
            &mut flip_squash,
            &mut chomp_anim,
            vx,
            vy,
            facing_right,
            dt,
            base_freq,
            max_speed,
            dashing,
            chomping,
        );

        PLAYER_KIN_F32[0] = swim_phase;
        PLAYER_KIN_F32[1] = smooth_angle;
        PLAYER_KIN_F32[2] = prev_vx;
        PLAYER_KIN_F32[3] = flip_squash;
        PLAYER_KIN_F32[4] = chomp_anim;

        PLAYER_KIN_F32[5] = out[0];
        PLAYER_KIN_F32[6] = out[1];
        PLAYER_KIN_F32[7] = out[2];
        PLAYER_KIN_F32[8] = out[3];
        PLAYER_KIN_F32[9] = out[4];
        PLAYER_KIN_F32[10] = out[5];
        PLAYER_KIN_F32[11] = out[6];
        PLAYER_KIN_F32[12] = out[7];
    }
}

/// Batch-steps all NPC fish AI, steering, whirlpool pulls, bounds clamping,
/// carangiform swim kinematics, and player-fish collision checks in one WASM call.
#[no_mangle]
pub extern "C" fn step_npc_batch(
    count: u32,
    whirlpool_count: u32,
    player_x: f32,
    player_y: f32,
    player_rad: f32,
    player_tier: u32,
    world_flags: u32, // bit0=megaJaw, bit1=invuln, bit2=airborne, bit3=skyDropping, bit4=interactive, bit5=isGentleLvl1
    view_left: f32,
    view_right: f32,
    cam_center_x: f32,
    world_width: f32,
    min_y: f32,
    max_y: f32,
    dt: f32,
    t: f32,
) {
    let n = (count as usize).min(MAX_NPCS);
    let wp_n = (whirlpool_count as usize).min(MAX_WHIRLPOOLS);

    let mega_jaw = (world_flags & 1) != 0;
    let invuln = (world_flags & 2) != 0;
    let airborne = (world_flags & 4) != 0;
    let sky_dropping = (world_flags & 8) != 0;
    let interactive = (world_flags & 16) != 0;
    let is_gentle_lvl1 = (world_flags & 32) != 0;

    let can_detect_player = interactive && !invuln && !airborne && !sky_dropping;

    unsafe {
        for i in 0..n {
            let fbase = i * NPC_F32_STRIDE;
            let ubase = i * NPC_U32_STRIDE;

            let mut x = NPC_F32[fbase];
            let mut y = NPC_F32[fbase + 1];
            let mut vx = NPC_F32[fbase + 2];
            let mut vy = NPC_F32[fbase + 3];
            let mut dir = NPC_F32[fbase + 4];
            let bob_phase = NPC_F32[fbase + 5];
            let bob_amp = NPC_F32[fbase + 6];
            let speed_min = NPC_F32[fbase + 7];
            let speed_max = NPC_F32[fbase + 8];
            let chase_speed = NPC_F32[fbase + 9];
            let detect_radius = NPC_F32[fbase + 10];
            let lose_radius = NPC_F32[fbase + 11];
            let target_h = NPC_F32[fbase + 12];

            let mut swim_phase = NPC_F32[fbase + 13];
            let mut smooth_angle = NPC_F32[fbase + 14];
            let mut prev_vx = NPC_F32[fbase + 15];
            let mut flip_squash = NPC_F32[fbase + 16];
            let mut chomp_anim = NPC_F32[fbase + 17];

            let tier = NPC_U32[ubase];
            let in_flags = NPC_U32[ubase + 1];
            let is_predator = (in_flags & 1) != 0;
            let is_fleeing = (in_flags & 2) != 0;
            let was_chasing = (in_flags & 4) != 0;
            let has_anim_key = (in_flags & 16) != 0;

            let mut out_flags: u32 = 0;

            if is_fleeing {
                let flee_dir = if x >= cam_center_x { 1.0 } else { -1.0 };
                vx = lerp_f32(vx, flee_dir * 560.0, (6.5 * dt).min(1.0));
                vy = lerp_f32(vy, (t * 7.0 + bob_phase).sin() * 45.0, (4.0 * dt).min(1.0));
                x += vx * dt;
                y = clamp_f32(y + vy * dt, min_y, max_y);
                dir = flee_dir;

                let kin = step_kinematics_core(
                    &mut swim_phase,
                    &mut smooth_angle,
                    &mut prev_vx,
                    &mut flip_squash,
                    &mut chomp_anim,
                    vx,
                    vy,
                    dir > 0.0,
                    dt,
                    9.5,
                    560.0,
                    true,
                    false,
                );

                if x < view_left - 240.0 || x > view_right + 240.0 {
                    out_flags |= 2; // cull
                }

                NPC_F32[fbase] = x;
                NPC_F32[fbase + 1] = y;
                NPC_F32[fbase + 2] = vx;
                NPC_F32[fbase + 3] = vy;
                NPC_F32[fbase + 4] = dir;
                NPC_F32[fbase + 13] = swim_phase;
                NPC_F32[fbase + 14] = smooth_angle;
                NPC_F32[fbase + 15] = prev_vx;
                NPC_F32[fbase + 16] = flip_squash;
                NPC_F32[fbase + 17] = chomp_anim;

                NPC_F32[fbase + 18] = kin[0];
                NPC_F32[fbase + 19] = kin[1];
                NPC_F32[fbase + 20] = kin[2];
                NPC_F32[fbase + 21] = kin[3];
                NPC_F32[fbase + 22] = kin[4];
                NPC_F32[fbase + 23] = kin[5];
                NPC_F32[fbase + 24] = kin[6];
                NPC_F32[fbase + 25] = 0.0;
                NPC_F32[fbase + 26] = 1.0;
                NPC_F32[fbase + 27] = 9999.0;
                NPC_U32[ubase + 2] = out_flags;
                continue;
            }

            let can_be_eaten = mega_jaw || player_tier >= tier;
            if can_be_eaten {
                out_flags |= 16;
            }
            let is_danger = is_predator && !can_be_eaten;

            let dx = player_x - x;
            let dy = player_y - y;
            let dist = dx.hypot(dy);

            let eff_detect = if is_gentle_lvl1 { detect_radius * 0.75 } else { detect_radius };
            let eff_lose = if is_gentle_lvl1 { lose_radius * 0.78 } else { lose_radius };
            let eff_chase = if is_gentle_lvl1 { chase_speed * 0.82 } else { chase_speed };

            let should_chase = can_detect_player
                && is_danger
                && ((!was_chasing && dist < eff_detect) || (was_chasing && dist < eff_lose));

            let mut now_chasing = false;
            if should_chase {
                now_chasing = true;
                out_flags |= 1; // chasing
                let ang = dy.atan2(dx);
                let target_vx = ang.cos() * eff_chase;
                let target_vy = ang.sin() * eff_chase;
                let k = (3.6 * dt).min(1.0);
                vx = lerp_f32(vx, target_vx, k);
                vy = lerp_f32(vy, target_vy, k);
            } else if interactive && can_be_eaten && dist < 155.0 && dist > 1.0 {
                let flee_speed = speed_max * 1.08;
                let k = (3.0 * dt).min(1.0);
                vx = lerp_f32(vx, (-dx / dist) * flee_speed, k);
                vy = lerp_f32(vy, (-dy / dist) * flee_speed * 0.7, k);
            } else {
                let cruise_speed = (speed_min + speed_max) * 0.5;
                let target_vx = dir * cruise_speed;
                let target_vy = (t * 1.7 + bob_phase).cos() * bob_amp;
                let k = (2.4 * dt).min(1.0);
                vx = lerp_f32(vx, target_vx, k);
                vy = lerp_f32(vy, target_vy, k);
            }

            if wp_n > 0 && !now_chasing {
                for w in 0..wp_n {
                    let wbase = w * WHIRLPOOL_F32_STRIDE;
                    let wx = WHIRLPOOL_F32[wbase] - x;
                    let wy = WHIRLPOOL_F32[wbase + 1] - y;
                    let wrad = WHIRLPOOL_F32[wbase + 2];
                    let wdist = wx.hypot(wy);
                    if wdist < wrad && wdist > 12.0 {
                        let pull = (1.0 - wdist / wrad) * 240.0;
                        vx += (wx / wdist) * pull * dt * 2.0;
                        vy += (wy / wdist) * pull * dt * 2.0;
                    }
                }
            }

            x += vx * dt;
            y = clamp_f32(y + vy * dt, min_y, max_y);

            if vx.abs() > 12.0 {
                let next_dir = if vx > 0.0 { 1.0 } else { -1.0 };
                if next_dir != dir {
                    dir = next_dir;
                    flip_squash = 1.0;
                    out_flags |= 32;
                }
            }

            let speed = vx.hypot(vy);
            let kin = step_kinematics_core(
                &mut swim_phase,
                &mut smooth_angle,
                &mut prev_vx,
                &mut flip_squash,
                &mut chomp_anim,
                vx,
                vy,
                dir > 0.0,
                dt,
                if is_predator { 5.6 } else { 7.0 },
                speed_max,
                now_chasing || (interactive && can_be_eaten && dist < 155.0),
                now_chasing && dist < 120.0,
            );

            if x < -220.0 || x > world_width + 220.0 {
                out_flags |= 2; // cull
            } else if interactive {
                if dist < 260.0 {
                    out_flags |= 4; // near_discover
                }
                let fish_rad = target_h * 0.44;
                if dist < player_rad + fish_rad {
                    out_flags |= 8; // collided
                }
            }

            let anim_ts = if has_anim_key {
                clamp_f32(0.8 + speed / 210.0, 0.8, 1.75)
            } else {
                1.0
            };

            NPC_F32[fbase] = x;
            NPC_F32[fbase + 1] = y;
            NPC_F32[fbase + 2] = vx;
            NPC_F32[fbase + 3] = vy;
            NPC_F32[fbase + 4] = dir;
            NPC_F32[fbase + 13] = swim_phase;
            NPC_F32[fbase + 14] = smooth_angle;
            NPC_F32[fbase + 15] = prev_vx;
            NPC_F32[fbase + 16] = flip_squash;
            NPC_F32[fbase + 17] = chomp_anim;

            NPC_F32[fbase + 18] = kin[0];
            NPC_F32[fbase + 19] = kin[1];
            NPC_F32[fbase + 20] = kin[2];
            NPC_F32[fbase + 21] = kin[3];
            NPC_F32[fbase + 22] = kin[4];
            NPC_F32[fbase + 23] = kin[5];
            NPC_F32[fbase + 24] = kin[6];
            NPC_F32[fbase + 25] = kin[7];
            NPC_F32[fbase + 26] = anim_ts;
            NPC_F32[fbase + 27] = dist;
            NPC_U32[ubase + 2] = out_flags;
        }
    }
}

/// Batch-steps plankton (kind=0) or ambient bubbles (kind=1) in WASM.
#[no_mangle]
pub extern "C" fn step_particles(
    count: u32,
    kind: u32,
    dt: f32,
    t: f32,
    night_factor: f32,
    water_surface_y: f32,
    world_width: f32,
    world_height: f32,
) {
    let n = (count as usize).min(MAX_PARTICLES);
    unsafe {
        if kind == 0 {
            for i in 0..n {
                let b = i * PARTICLE_F32_STRIDE;
                let mut x = PARTICLE_F32[b];
                let mut y = PARTICLE_F32[b + 1];
                let vx = PARTICLE_F32[b + 2];
                let vy = PARTICLE_F32[b + 3];
                let phase = PARTICLE_F32[b + 4];

                x += (vx + (t * 1.6 + phase).sin() * 14.0) * dt;
                y += vy * dt;
                if y < water_surface_y + 25.0 {
                    y = world_height - 40.0;
                    // Deterministic pseudo-random wrap spread across world
                    let frac = ((phase * 127.1 + t * 17.3).sin() * 43758.5453).fract().abs();
                    x = 50.0 + frac * (world_width - 100.0);
                }
                if x < 30.0 {
                    x = world_width - 30.0;
                } else if x > world_width - 30.0 {
                    x = 30.0;
                }
                let twinkle = 0.6 + (t * 4.2 + phase).sin() * 0.4;
                PARTICLE_F32[b] = x;
                PARTICLE_F32[b + 1] = y;
                PARTICLE_F32[b + 6] = night_factor * 0.95 * twinkle;
                PARTICLE_F32[b + 7] = 0.95 + twinkle * 0.55;
            }
        } else {
            for i in 0..n {
                let b = i * PARTICLE_F32_STRIDE;
                let mut x = PARTICLE_F32[b];
                let mut y = PARTICLE_F32[b + 1];
                let vy = PARTICLE_F32[b + 3];
                let phase = PARTICLE_F32[b + 4];
                let sway = PARTICLE_F32[b + 5];

                y -= vy * dt;
                x += (t * 2.2 + phase).sin() * sway * dt;
                if y < water_surface_y - 12.0 {
                    y = world_height - 20.0;
                    let frac = ((phase * 311.7 + t * 23.1).sin() * 43758.5453).fract().abs();
                    x = 60.0 + frac * (world_width - 120.0);
                }
                PARTICLE_F32[b] = x;
                PARTICLE_F32[b + 1] = y;
            }
        }
    }
}
