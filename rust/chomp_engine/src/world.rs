use crate::sim::{step_kinematics_core, WHIRLPOOL_F32, WHIRLPOOL_F32_STRIDE, MAX_WHIRLPOOLS};

const WORLD_WIDTH: f32 = 2200.0;
const WORLD_HEIGHT: f32 = 1100.0;
const WATER_SURFACE_Y: f32 = 95.0;
const SKY_TOP_Y: f32 = -340.0;
const SEABED_MARGIN: f32 = 90.0;

// =============================================================================
// 1. PLAYER SCRATCH BUFFER & SIMULATION
// =============================================================================
// Player state buffer (Float32Array[32]):
// [0..4]: x, y, vx, vy
// [5..8]: facing_right(1/0), airborne(1/0), air_spin, sky_dropping(1/0)
// [9..12]: sky_drop_splashed(1/0), breach_cooldown, shock_timer, chest_stun_timer
// [13..16]: swim_phase, smooth_angle, prev_vx, flip_squash
// [17..20]: chomp_anim, target_speed, accel_mult, evo_dash_speed_mult
// [21..24]: evo_swim_speed_mult, tier_speed_mult, frenzy_boost, poison_slow
// [25..28]: desired_vx, desired_vy, dt, t
// [29..32]: flags_in (bit0=allow_breach, bit1=breach_unlocked, bit2=has_speed_bonus, bit3=dashing, bit4=chomping)
// Output flags (written to index 31 as u32 bits):
// bit0=just_splashed, bit1=just_breached, bit2=show_breach_hint, bit3=turned_dir, bit4=entered_water
pub static mut PLAYER_STATE_F32: [f32; 32] = [0.0; 32];
pub static mut PLAYER_OUT_KIN_F32: [f32; 8] = [0.0; 8];

#[no_mangle]
pub extern "C" fn get_player_state_f32_ptr() -> *mut f32 {
    unsafe { PLAYER_STATE_F32.as_mut_ptr() }
}

#[no_mangle]
pub extern "C" fn get_player_out_kin_f32_ptr() -> *const f32 {
    unsafe { PLAYER_OUT_KIN_F32.as_ptr() }
}

#[no_mangle]
pub extern "C" fn step_player_movement_wasm(whirlpool_count: u32) -> u32 {
    unsafe {
        let mut x = PLAYER_STATE_F32[0];
        let mut y = PLAYER_STATE_F32[1];
        let mut vx = PLAYER_STATE_F32[2];
        let mut vy = PLAYER_STATE_F32[3];

        let mut facing_right = PLAYER_STATE_F32[4] > 0.5;
        let mut airborne = PLAYER_STATE_F32[5] > 0.5;
        let mut air_spin = PLAYER_STATE_F32[6];
        let mut sky_dropping = PLAYER_STATE_F32[7] > 0.5;

        let mut sky_drop_splashed = PLAYER_STATE_F32[8] > 0.5;
        let mut breach_cooldown = PLAYER_STATE_F32[9];
        let shock_timer = PLAYER_STATE_F32[10];
        let mut chest_stun_timer = PLAYER_STATE_F32[11];

        let mut swim_phase = PLAYER_STATE_F32[12];
        let mut smooth_angle = PLAYER_STATE_F32[13];
        let mut prev_vx = PLAYER_STATE_F32[14];
        let mut flip_squash = PLAYER_STATE_F32[15];
        let mut chomp_anim = PLAYER_STATE_F32[16];

        let desired_vx_raw = PLAYER_STATE_F32[25];
        let desired_vy_raw = PLAYER_STATE_F32[26];
        let dt = PLAYER_STATE_F32[27].max(0.001);
        let t = PLAYER_STATE_F32[28];
        let flags = PLAYER_STATE_F32[29] as u32;

        let allow_breach = (flags & 1) != 0;
        let breach_unlocked = (flags & 2) != 0;
        let has_speed_bonus = (flags & 4) != 0;
        let dashing = (flags & 8) != 0;
        let chomping = (flags & 16) != 0;

        let mut out_flags: u32 = 0;

        if breach_cooldown > 0.0 {
            breach_cooldown = (breach_cooldown - dt).max(0.0);
        }
        if chest_stun_timer > 0.0 {
            chest_stun_timer = (chest_stun_timer - dt).max(0.0);
        }

        let mut desired_vx = desired_vx_raw;
        let mut desired_vy = desired_vy_raw;

        if shock_timer > 0.0 {
            desired_vx = (t * 70.0).sin() * 85.0;
            desired_vy = (t * 70.0).cos() * 85.0;
        } else if chest_stun_timer > 0.0 {
            desired_vx = vx * 0.45 + (t * 48.0).sin() * 55.0;
            desired_vy = vy * 0.45 + (t * 48.0).cos() * 35.0;
        }

        if sky_dropping {
            if !sky_drop_splashed {
                vx += (desired_vx * 0.25 - vx) * (2.5 * dt).min(1.0);
                vy += 1180.0 * dt;
                x = (x + vx * dt).clamp(70.0, WORLD_WIDTH - 70.0);
                y += vy * dt;
                smooth_angle = if facing_right { 62.0 } else { -62.0 };

                if y >= WATER_SURFACE_Y {
                    sky_drop_splashed = true;
                    y = WATER_SURFACE_Y + 8.0;
                    vy = 420.0f32.min(vy * 0.44);
                    out_flags |= 1; // just_splashed
                }
            } else {
                vx += (desired_vx * 0.65 - vx) * (5.0 * dt).min(1.0);
                vy += (60.0 - vy) * (4.8 * dt).min(1.0);
                x = (x + vx * dt).clamp(54.0, WORLD_WIDTH - 54.0);
                y = (y + vy * dt).clamp(WATER_SURFACE_Y + 12.0, WORLD_HEIGHT - SEABED_MARGIN);
                smooth_angle += (0.0 - smooth_angle) * (9.0 * dt).min(1.0);

                if y >= WATER_SURFACE_Y + 125.0 || vy < 95.0 {
                    sky_dropping = false;
                    sky_drop_splashed = false;
                    out_flags |= 16; // entered_water
                }
            }
        } else if airborne {
            vx += (desired_vx * 0.85 - vx) * (2.5 * dt).min(1.0);
            vy += 960.0 * dt;
            x = (x + vx * dt).clamp(54.0, WORLD_WIDTH - 54.0);
            y = (y + vy * dt).max(SKY_TOP_Y + 70.0);

            air_spin += (if facing_right { 520.0 } else { -520.0 }) * dt;
            smooth_angle = air_spin;

            if y >= WATER_SURFACE_Y && vy > 0.0 {
                airborne = false;
                air_spin = 0.0;
                y = WATER_SURFACE_Y + 8.0;
                vy *= 0.45;
                out_flags |= 1; // splashdown
            }
        } else {
            let accel = if dashing { 16.0 } else { 9.4 };
            vx += (desired_vx - vx) * (accel * dt).min(1.0);
            vy += (desired_vy - vy) * (accel * dt).min(1.0);

            let wp_n = (whirlpool_count as usize).min(MAX_WHIRLPOOLS);
            if wp_n > 0 {
                let damp = if dashing { 0.2 } else { 1.0 };
                for w in 0..wp_n {
                    let wbase = w * WHIRLPOOL_F32_STRIDE;
                    let wx = WHIRLPOOL_F32[wbase] - x;
                    let wy = WHIRLPOOL_F32[wbase + 1] - y;
                    let wrad = WHIRLPOOL_F32[wbase + 2];
                    let dist = wx.hypot(wy);
                    if dist < wrad && dist > 8.0 {
                        let strength = (1.0 - dist / wrad) * 320.0 * damp;
                        let nx = wx / dist;
                        let ny = wy / dist;
                        vx += (nx * strength - ny * strength * 0.55) * dt * 2.5;
                        vy += (ny * strength + nx * strength * 0.55) * dt * 2.5;
                    }
                }
            }

            let next_x = (x + vx * dt).clamp(54.0, WORLD_WIDTH - 54.0);
            let next_y = y + vy * dt;

            if allow_breach && next_y < WATER_SURFACE_Y && vy < -130.0 {
                if breach_unlocked && has_speed_bonus {
                    airborne = true;
                    air_spin = smooth_angle;
                    x = next_x;
                    y = WATER_SURFACE_Y - 8.0;
                    vy = (vy * 1.15).clamp(-830.0, -680.0);
                    out_flags |= 2; // just_breached
                } else {
                    x = next_x;
                    y = WATER_SURFACE_Y;
                    if breach_cooldown <= 0.0 {
                        breach_cooldown = 4.5;
                        out_flags |= 4; // show_breach_hint
                    }
                }
            } else {
                x = next_x;
                y = next_y.clamp(WATER_SURFACE_Y, WORLD_HEIGHT - SEABED_MARGIN);
            }
        }

        if vx > 32.0 && !facing_right {
            facing_right = true;
            flip_squash = 1.0;
            out_flags |= 8; // turned_dir
        } else if vx < -32.0 && facing_right {
            facing_right = false;
            flip_squash = 1.0;
            out_flags |= 8; // turned_dir
        }

        let kin = step_kinematics_core(
            &mut swim_phase,
            &mut smooth_angle,
            &mut prev_vx,
            &mut flip_squash,
            &mut chomp_anim,
            vx,
            vy,
            facing_right,
            dt,
            6.8,
            240.0,
            dashing,
            chomping,
        );

        PLAYER_OUT_KIN_F32[0] = if airborne || sky_dropping { smooth_angle } else { kin[0] };
        PLAYER_OUT_KIN_F32[1] = kin[1];
        PLAYER_OUT_KIN_F32[2] = kin[2];
        PLAYER_OUT_KIN_F32[3] = kin[3];
        PLAYER_OUT_KIN_F32[4] = kin[4];
        PLAYER_OUT_KIN_F32[5] = kin[5];
        PLAYER_OUT_KIN_F32[6] = kin[6];
        PLAYER_OUT_KIN_F32[7] = kin[7];

        PLAYER_STATE_F32[0] = x;
        PLAYER_STATE_F32[1] = y;
        PLAYER_STATE_F32[2] = vx;
        PLAYER_STATE_F32[3] = vy;
        PLAYER_STATE_F32[4] = if facing_right { 1.0 } else { 0.0 };
        PLAYER_STATE_F32[5] = if airborne { 1.0 } else { 0.0 };
        PLAYER_STATE_F32[6] = air_spin;
        PLAYER_STATE_F32[7] = if sky_dropping { 1.0 } else { 0.0 };
        PLAYER_STATE_F32[8] = if sky_drop_splashed { 1.0 } else { 0.0 };
        PLAYER_STATE_F32[9] = breach_cooldown;
        PLAYER_STATE_F32[11] = chest_stun_timer;
        PLAYER_STATE_F32[12] = swim_phase;
        PLAYER_STATE_F32[13] = smooth_angle;
        PLAYER_STATE_F32[14] = prev_vx;
        PLAYER_STATE_F32[15] = flip_squash;
        PLAYER_STATE_F32[16] = chomp_anim;

        out_flags
    }
}

// =============================================================================
// 2. PEARLS PICKUP BATCH SIMULATION
// =============================================================================
pub const MAX_PEARLS: usize = 48;
pub const PEARL_F32_STRIDE: usize = 8; // x, y, vx, vy, base_y, phase, life, out_scale
pub const PEARL_U32_STRIDE: usize = 4; // value, score_bonus, flags_in (bit0=bubble, bit1=sky), flags_out (bit0=collected, bit1=expired)

static mut PEARLS_F32: [f32; MAX_PEARLS * PEARL_F32_STRIDE] = [0.0; MAX_PEARLS * PEARL_F32_STRIDE];
static mut PEARLS_U32: [u32; MAX_PEARLS * PEARL_U32_STRIDE] = [0; MAX_PEARLS * PEARL_U32_STRIDE];

#[no_mangle]
pub extern "C" fn get_pearls_f32_ptr() -> *mut f32 {
    unsafe { PEARLS_F32.as_mut_ptr() }
}

#[no_mangle]
pub extern "C" fn get_pearls_u32_ptr() -> *mut u32 {
    unsafe { PEARLS_U32.as_mut_ptr() }
}

#[no_mangle]
pub extern "C" fn step_pearls_batch(
    count: u32,
    player_x: f32,
    player_y: f32,
    player_rad: f32,
    magnet_bonus: f32,
    airborne: u32,
    dt: f32,
    t: f32,
) {
    let n = (count as usize).min(MAX_PEARLS);
    let is_airborne = airborne != 0;

    unsafe {
        for i in 0..n {
            let fb = i * PEARL_F32_STRIDE;
            let ub = i * PEARL_U32_STRIDE;

            let mut x = PEARLS_F32[fb];
            let mut y = PEARLS_F32[fb + 1];
            let mut vx = PEARLS_F32[fb + 2];
            let mut vy = PEARLS_F32[fb + 3];
            let mut base_y = PEARLS_F32[fb + 4];
            let phase = PEARLS_F32[fb + 5];
            let life = PEARLS_F32[fb + 6] - dt;

            let flags_in = PEARLS_U32[ub + 2];
            let is_bubble = (flags_in & 1) != 0;
            let is_sky = (flags_in & 2) != 0;

            let mut out_flags: u32 = 0;

            if is_sky {
                y = base_y + (t * 3.5 + phase).sin() * 10.0;
            } else if is_bubble {
                y -= 28.0 * dt;
                x += (t * 3.6 + phase).sin() * 34.0 * dt;
            } else {
                vx *= (1.0 - 1.8 * dt).max(0.0);
                vy += (26.0 - vy) * (2.2 * dt).min(1.0);
                x = (x + vx * dt).clamp(70.0, WORLD_WIDTH - 70.0);
                y = (y + vy * dt + (t * 4.0 + phase).sin() * 18.0 * dt).clamp(
                    WATER_SURFACE_Y + 30.0,
                    WORLD_HEIGHT - SEABED_MARGIN - 24.0,
                );
            }

            let can_interact = !is_sky || is_airborne;
            let dx = player_x - x;
            let dy = player_y - y;
            let dist = dx.hypot(dy);

            let magnet_range = if is_sky {
                player_rad + 72.0 + magnet_bonus * 0.5
            } else {
                player_rad + 95.0 + magnet_bonus
            };

            if can_interact && dist < magnet_range && dist > 1.0 {
                let pull = (380.0 + if magnet_bonus > 0.0 { 110.0 } else { 0.0 }) * dt;
                let nx = dx / dist;
                let ny = dy / dist;
                x += nx * pull;
                if is_sky {
                    base_y += ny * pull;
                    y = base_y;
                } else {
                    y += ny * pull;
                }
            }

            if can_interact && dist < player_rad + 36.0 {
                out_flags |= 1; // collected
            } else if life <= 0.0 || (!is_sky && y < WATER_SURFACE_Y - 25.0) {
                out_flags |= 2; // expired
            }

            let pulse = 1.0 + (t * 6.0 + phase).sin() * 0.1;

            PEARLS_F32[fb] = x;
            PEARLS_F32[fb + 1] = y;
            PEARLS_F32[fb + 2] = vx;
            PEARLS_F32[fb + 3] = vy;
            PEARLS_F32[fb + 4] = base_y;
            PEARLS_F32[fb + 6] = life;
            PEARLS_F32[fb + 7] = pulse;
            PEARLS_U32[ub + 3] = out_flags;
        }
    }
}

// =============================================================================
// 3. SEABED CLAMS SIMULATION
// =============================================================================
pub const MAX_CLAMS: usize = 8;
pub const CLAM_F32_STRIDE: usize = 8; // x, y, growth_progress, growth_duration, open_timer, _pad...
pub const CLAM_U32_STRIDE: usize = 4; // state (0=growing, 1=open), has_pearl (1/0), flags_out (bit0=opened, bit1=collected, bit2=closed)

static mut CLAMS_F32: [f32; MAX_CLAMS * CLAM_F32_STRIDE] = [0.0; MAX_CLAMS * CLAM_F32_STRIDE];
static mut CLAMS_U32: [u32; MAX_CLAMS * CLAM_U32_STRIDE] = [0; MAX_CLAMS * CLAM_U32_STRIDE];

#[no_mangle]
pub extern "C" fn get_clams_f32_ptr() -> *mut f32 {
    unsafe { CLAMS_F32.as_mut_ptr() }
}

#[no_mangle]
pub extern "C" fn get_clams_u32_ptr() -> *mut u32 {
    unsafe { CLAMS_U32.as_mut_ptr() }
}

#[no_mangle]
pub extern "C" fn step_clams_batch(
    count: u32,
    player_x: f32,
    player_y: f32,
    player_reach: f32,
    mermaid_active: u32,
    dt: f32,
) {
    let n = (count as usize).min(MAX_CLAMS);
    unsafe {
        for i in 0..n {
            let fb = i * CLAM_F32_STRIDE;
            let ub = i * CLAM_U32_STRIDE;

            let x = CLAMS_F32[fb];
            let y = CLAMS_F32[fb + 1];
            let mut growth_progress = CLAMS_F32[fb + 2];
            let growth_duration = CLAMS_F32[fb + 3].max(1.0);
            let mut open_timer = CLAMS_F32[fb + 4];

            let mut state = CLAMS_U32[ub];
            let mut has_pearl = CLAMS_U32[ub + 1] != 0;
            let mut out_flags: u32 = 0;

            if state == 0 {
                // growing
                growth_progress += dt / growth_duration;
                if growth_progress >= 1.0 {
                    growth_progress = 1.0;
                    state = 1; // open
                    has_pearl = true;
                    open_timer = 9.5;
                    out_flags |= 1; // just opened
                }
            } else {
                // open
                open_timer -= dt;
                if open_timer <= 0.0 {
                    state = 0; // growing
                    has_pearl = false;
                    growth_progress = 0.0;
                    out_flags |= 4; // just closed
                }
            }

            if state == 1 && has_pearl && mermaid_active == 0 {
                let dx = player_x - x;
                let dy = player_y - (y - 22.0);
                if dx.hypot(dy) < player_reach {
                    has_pearl = false;
                    state = 0;
                    growth_progress = 0.0;
                    out_flags |= 2; // collected
                }
            }

            CLAMS_F32[fb + 2] = growth_progress;
            CLAMS_F32[fb + 4] = open_timer;
            CLAMS_U32[ub] = state;
            CLAMS_U32[ub + 1] = if has_pearl { 1 } else { 0 };
            CLAMS_U32[ub + 2] = out_flags;
        }
    }
}

// =============================================================================
// 4. SEABED PEARL CHESTS SIMULATION
// =============================================================================
pub const MAX_CHESTS: usize = 4;
pub const CHEST_F32_STRIDE: usize = 8; // x, y, timer, snap_grace_timer, rattle_timer, base_scale, out_rattle_x, out_rattle_y
pub const CHEST_U32_STRIDE: usize = 4; // state (0=closed, 1=open, 2=telegraph, 3=snapping), has_pearl (1/0), flags_out (bit0=open_snd, bit1=rattle_snd, bit2=snap_snd, bit3=bonus_hit, bit4=snap_hit)

static mut CHESTS_F32: [f32; MAX_CHESTS * CHEST_F32_STRIDE] = [0.0; MAX_CHESTS * CHEST_F32_STRIDE];
static mut CHESTS_U32: [u32; MAX_CHESTS * CHEST_U32_STRIDE] = [0; MAX_CHESTS * CHEST_U32_STRIDE];

#[no_mangle]
pub extern "C" fn get_chests_f32_ptr() -> *mut f32 {
    unsafe { CHESTS_F32.as_mut_ptr() }
}

#[no_mangle]
pub extern "C" fn get_chests_u32_ptr() -> *mut u32 {
    unsafe { CHESTS_U32.as_mut_ptr() }
}

#[no_mangle]
pub extern "C" fn step_chests_batch(
    count: u32,
    player_x: f32,
    player_y: f32,
    reach: f32,
    can_interact: u32,
    dt: f32,
    t: f32,
) {
    let n = (count as usize).min(MAX_CHESTS);
    unsafe {
        for i in 0..n {
            let fb = i * CHEST_F32_STRIDE;
            let ub = i * CHEST_U32_STRIDE;

            let x = CHESTS_F32[fb];
            let y = CHESTS_F32[fb + 1];
            let mut timer = CHESTS_F32[fb + 2] - dt;
            let mut snap_grace = (CHESTS_F32[fb + 3] - dt).max(0.0);
            let mut rattle_timer = CHESTS_F32[fb + 4];

            let mut state = CHESTS_U32[ub];
            let mut has_pearl = CHESTS_U32[ub + 1] != 0;
            let mut out_flags: u32 = 0;

            let mut out_rx = 0.0f32;
            let mut out_ry = 0.0f32;

            match state {
                0 => {
                    // closed
                    if timer <= 0.0 {
                        state = 1; // open
                        has_pearl = true;
                        timer = 5.2;
                        out_flags |= 1; // open_snd
                    }
                }
                1 => {
                    // open
                    if timer <= 0.0 {
                        state = 2; // telegraph
                        timer = 1.25;
                        rattle_timer = 0.0;
                    }
                }
                2 => {
                    // telegraph
                    rattle_timer -= dt;
                    if rattle_timer <= 0.0 {
                        rattle_timer = 0.24;
                        out_flags |= 2; // rattle_snd
                    }
                    let urgency = 1.0 - (timer / 1.25).clamp(0.0, 1.0);
                    let shake = 2.6 + urgency * 3.2;
                    out_rx = (t * 62.0).sin() * shake;
                    out_ry = (t * 74.0).cos() * (1.2 + urgency * 1.5);
                    if timer <= 0.0 {
                        state = 3; // snapping
                        timer = 0.55;
                        has_pearl = false;
                        out_flags |= 4; // snap_snd
                    }
                }
                _ => {
                    // snapping
                    if timer <= 0.0 {
                        state = 0; // closed
                        timer = 8.0;
                    }
                }
            }

            if can_interact != 0 {
                let dx = player_x - x;
                let dy = player_y - (y - 44.0);
                if dx.hypot(dy) < reach {
                    if (state == 1 || state == 2) && has_pearl {
                        has_pearl = false;
                        state = 0;
                        timer = 9.0;
                        snap_grace = 1.8;
                        out_flags |= 8; // bonus_hit
                    } else if (state == 3 || state == 0) && snap_grace <= 0.0 {
                        snap_grace = 1.4;
                        out_flags |= 16; // snap_hit
                    }
                }
            }

            CHESTS_F32[fb + 2] = timer;
            CHESTS_F32[fb + 3] = snap_grace;
            CHESTS_F32[fb + 4] = rattle_timer;
            CHESTS_F32[fb + 6] = out_rx;
            CHESTS_F32[fb + 7] = out_ry;
            CHESTS_U32[ub] = state;
            CHESTS_U32[ub + 1] = if has_pearl { 1 } else { 0 };
            CHESTS_U32[ub + 2] = out_flags;
        }
    }
}

// =============================================================================
// 5. BOSS FIGHT SIMULATION
// =============================================================================
// Boss state Float32Array[16]:
// 0: x, 1: y, 2: vx, 3: vy, 4: phase (0=enter, 1=patrol, 2=telegraph, 3=charge, 4=stunned)
// 5: phase_timer, 6: hurt_cooldown, 7: dir, 8: target_x, 9: target_y, 10: orb_timer
// Output flags written to index 11 as u32 bits:
// bit0=player_hit_boss, bit1=boss_hit_player, bit2=spawn_stun_orb, bit3=play_dash_snd
pub static mut BOSS_STATE_F32: [f32; 16] = [0.0; 16];

#[no_mangle]
pub extern "C" fn get_boss_state_f32_ptr() -> *mut f32 {
    unsafe { BOSS_STATE_F32.as_mut_ptr() }
}

#[no_mangle]
pub extern "C" fn step_boss_wasm(
    player_x: f32,
    player_y: f32,
    player_rad: f32,
    target_h: f32,
    patrol_speed: f32,
    charge_speed: f32,
    mega_active: u32,
    dt: f32,
) -> u32 {
    unsafe {
        let mut x = BOSS_STATE_F32[0];
        let mut y = BOSS_STATE_F32[1];
        let mut vx = BOSS_STATE_F32[2];
        let mut vy = BOSS_STATE_F32[3];
        let mut phase = BOSS_STATE_F32[4] as u32;
        let mut phase_timer = BOSS_STATE_F32[5] - dt;
        let mut hurt_cooldown = (BOSS_STATE_F32[6] - dt).max(0.0);
        let mut dir = BOSS_STATE_F32[7];
        let mut target_x = BOSS_STATE_F32[8];
        let mut target_y = BOSS_STATE_F32[9];
        let mut orb_timer = BOSS_STATE_F32[10];

        let mut out_flags = 0u32;

        if phase != 4 {
            orb_timer -= dt;
            if orb_timer <= 0.0 {
                orb_timer = 5.2;
                out_flags |= 4; // spawn_stun_orb
            }
        }

        match phase {
            0 => {
                // enter
                x += vx * dt;
                if phase_timer <= 0.0 {
                    phase = 1;
                    phase_timer = 3.2;
                }
            }
            1 => {
                // patrol
                let dx = player_x - x;
                let desired_x = player_x + if dx < 0.0 { 340.0 } else { -340.0 };
                let desired_y = player_y.clamp(WATER_SURFACE_Y + 130.0, WORLD_HEIGHT - 190.0);
                let to_x = desired_x - x;
                let to_y = desired_y - y;
                let dist = to_x.hypot(to_y).max(1.0);
                vx += ((to_x / dist) * patrol_speed - vx) * (3.2 * dt).min(1.0);
                vy += ((to_y / dist) * patrol_speed - vy) * (3.2 * dt).min(1.0);
                x = (x + vx * dt).clamp(160.0, WORLD_WIDTH - 160.0);
                y = (y + vy * dt).clamp(WATER_SURFACE_Y + 110.0, WORLD_HEIGHT - 160.0);
                dir = if player_x >= x { 1.0 } else { -1.0 };
                if phase_timer <= 0.0 {
                    phase = 2;
                    phase_timer = 1.05;
                    target_x = player_x;
                    target_y = player_y;
                    dir = if target_x >= x { 1.0 } else { -1.0 };
                }
            }
            2 => {
                // telegraph
                x -= dir * 38.0 * dt;
                if phase_timer <= 0.0 {
                    phase = 3;
                    phase_timer = 1.05;
                    let ang = (target_y - y).atan2(target_x - x);
                    vx = ang.cos() * charge_speed;
                    vy = ang.sin() * charge_speed;
                    out_flags |= 8; // play_dash_snd
                }
            }
            3 => {
                // charge
                x = (x + vx * dt).clamp(130.0, WORLD_WIDTH - 130.0);
                y = (y + vy * dt).clamp(WATER_SURFACE_Y + 100.0, WORLD_HEIGHT - 150.0);
                if phase_timer <= 0.0 {
                    phase = 4; // stunned
                    phase_timer = 3.4;
                    vx *= 0.2;
                    vy *= 0.2;
                }
            }
            _ => {
                // stunned
                vx *= (1.0 - 3.5 * dt).max(0.0);
                vy *= (1.0 - 3.5 * dt).max(0.0);
                x = (x + vx * dt).clamp(130.0, WORLD_WIDTH - 130.0);
                y = (y + vy * dt).clamp(WATER_SURFACE_Y + 100.0, WORLD_HEIGHT - 150.0);
                if phase_timer <= 0.0 {
                    phase = 1; // patrol
                    phase_timer = 3.2;
                }
            }
        }

        let dist_to_center = (player_x - x).hypot(player_y - y);
        let tail_x = x - dir * (target_h * 0.52);
        let dist_to_tail = (player_x - tail_x).hypot(player_y - y);
        let shielded = phase != 3 && phase != 4;

        let can_hit_boss = hurt_cooldown <= 0.0
            && (phase == 4 || (!shielded && dist_to_tail < player_rad + 54.0) || mega_active != 0);

        if can_hit_boss && (dist_to_center < player_rad + target_h * 0.52 || dist_to_tail < player_rad + 56.0) {
            hurt_cooldown = 0.85;
            out_flags |= 1; // player hit boss
        } else if phase != 4 && hurt_cooldown <= 0.0 && dist_to_center < player_rad + target_h * 0.44 {
            out_flags |= 2; // boss hit player
        }

        BOSS_STATE_F32[0] = x;
        BOSS_STATE_F32[1] = y;
        BOSS_STATE_F32[2] = vx;
        BOSS_STATE_F32[3] = vy;
        BOSS_STATE_F32[4] = phase as f32;
        BOSS_STATE_F32[5] = phase_timer;
        BOSS_STATE_F32[6] = hurt_cooldown;
        BOSS_STATE_F32[7] = dir;
        BOSS_STATE_F32[8] = target_x;
        BOSS_STATE_F32[9] = target_y;
        BOSS_STATE_F32[10] = orb_timer;

        out_flags
    }
}
