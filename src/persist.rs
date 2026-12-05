//! Versioned local save data for Reef Rampage.
//! Web: localStorage via `reef_persist.js` WASM imports.
//! Android / native: `quad-storage` (feature `storage`).

use crate::species::SPECIES_COUNT;

pub const SAVE_VERSION: u32 = 1;
pub const SAVE_KEY: &str = "reef_rampage_save_v1";
pub const N_LEVELS: usize = 11;
pub const N_BOARD: usize = 5;
pub const N_HEROES: usize = 5;

// Legacy keys (migrated once into the versioned blob).
const LEGACY_BEST_TA: &str = "reef_best_time_attack";
const LEGACY_BEST_ENDLESS: &str = "reef_best_endless";
const LEGACY_DISCOVERED: &str = "reef_discovered_v1";

#[derive(Clone, Copy, Default)]
pub struct ScoreEntry {
    pub score: i64,
    pub at: u64, // unix seconds
}

#[derive(Clone)]
pub struct SaveData {
    pub version: u32,
    /// Highest story level index the player may start (0..N_LEVELS-1).
    pub story_furthest: u8,
    /// Bit i set => story level i cleared.
    pub story_cleared: u16,
    pub level_best: [i64; N_LEVELS],
    pub level_stars: [u8; N_LEVELS],
    /// Bit i set => hero i unlocked. Bit 0 (Kiko) always on.
    pub heroes: u8,
    pub ta_board: [ScoreEntry; N_BOARD],
    pub endless_board: [ScoreEntry; N_BOARD],
    pub species_eaten: [u32; SPECIES_COUNT],
    pub discovered: u128,
    pub fish_eaten: u64,
    pub play_time: f64,
    pub bosses_beaten: u32,
    pub sound: bool,
    pub music: bool,
    pub volume: u8, // 0..=100
    pub vibrate: bool,
    pub ta_hero: u8,
    /// Pixel Art world post-process (false = Classic, true = Pixel Art).
    pub pixel_style: bool,
    /// Use the old procedural art instead of the glossy vector sprites.
    pub classic_art: bool,
    /// On-screen virtual joystick (default on; shown only on touch).
    pub joystick: bool,
    /// Swap stick/special sides for left-handed play.
    pub left_handed: bool,
    /// Custom hero fish appearance.
    pub hero_custom: bool,
    pub hero_body: u8,
    pub hero_belly: u8,
    pub hero_fin: u8,
    pub hero_pattern: u8,
    pub hero_style: u8,
    pub hero_hat: u8,
}

impl Default for SaveData {
    fn default() -> Self {
        Self {
            version: SAVE_VERSION,
            story_furthest: 0,
            story_cleared: 0,
            level_best: [0; N_LEVELS],
            level_stars: [0; N_LEVELS],
            heroes: 0b001, // Kiko
            ta_board: [ScoreEntry::default(); N_BOARD],
            endless_board: [ScoreEntry::default(); N_BOARD],
            species_eaten: [0; SPECIES_COUNT],
            discovered: 0,
            fish_eaten: 0,
            play_time: 0.,
            bosses_beaten: 0,
            sound: true,
            music: true,
            volume: 80,
            vibrate: true,
            ta_hero: 0,
            pixel_style: false,
            classic_art: false,
            joystick: true,
            left_handed: false,
            hero_custom: false,
            hero_body: 0,
            hero_belly: 0,
            hero_fin: 0,
            hero_pattern: 0,
            hero_style: 0,
            hero_hat: 0,
        }
    }
}

impl SaveData {
    pub fn has_continue(&self) -> bool {
        self.story_furthest > 0 || self.story_cleared != 0
    }

    /// Level index to resume: first uncleared unlocked level, else furthest.
    pub fn continue_level(&self) -> usize {
        let max = (self.story_furthest as usize).min(N_LEVELS.saturating_sub(1));
        for i in 0..=max {
            if self.story_cleared & (1u16 << i) == 0 {
                return i;
            }
        }
        max
    }

    pub fn level_unlocked(&self, i: usize) -> bool {
        i <= self.story_furthest as usize && i < N_LEVELS
    }

    pub fn hero_unlocked(&self, i: usize) -> bool {
        i < N_HEROES && (self.heroes & (1 << i)) != 0
    }

    pub fn unlock_heroes_for_progress(&mut self) {
        self.heroes |= 0b00001;
        // Rhea (Angelfish): Level 3+ or 100+ fish eaten
        if self.story_furthest >= 2 || self.story_cleared & (1 << 1) != 0 || self.fish_eaten >= 100 {
            self.heroes |= 0b00010;
        }
        // Bramble (Puffer): Level 6+ or 250+ fish eaten
        if self.story_furthest >= 5 || self.story_cleared & (1 << 4) != 0 || self.fish_eaten >= 250 {
            self.heroes |= 0b00100;
        }
        // Finn (Marlin): Level 8+ or 1+ boss beaten
        if self.story_furthest >= 7 || self.bosses_beaten >= 1 {
            self.heroes |= 0b01000;
        }
        // Nori (Deep Angler): Level 10+ or 2+ bosses beaten
        if self.story_furthest >= 9 || self.bosses_beaten >= 2 {
            self.heroes |= 0b10000;
        }
    }

    pub fn record_level_clear(&mut self, idx: usize, score: i64, stars: u8) {
        if idx >= N_LEVELS {
            return;
        }
        self.story_cleared |= 1u16 << idx;
        if self.level_best[idx] < score {
            self.level_best[idx] = score;
        }
        if self.level_stars[idx] < stars {
            self.level_stars[idx] = stars.min(3);
        }
        let next = (idx + 1).min(N_LEVELS - 1);
        if next as u8 > self.story_furthest {
            self.story_furthest = next as u8;
        }
        // Completing final level keeps furthest at last index.
        if idx + 1 >= N_LEVELS {
            self.story_furthest = (N_LEVELS - 1) as u8;
        }
        self.unlock_heroes_for_progress();
    }

    pub fn push_board(board: &mut [ScoreEntry; N_BOARD], score: i64, at: u64) {
        if score <= 0 {
            return;
        }
        if board.iter().any(|e| e.score == score && e.at == at) {
            return;
        }
        let mut entries: Vec<ScoreEntry> = board.iter().copied().filter(|e| e.score > 0).collect();
        entries.push(ScoreEntry { score, at });
        entries.sort_by(|a, b| b.score.cmp(&a.score).then(b.at.cmp(&a.at)));
        entries.truncate(N_BOARD);
        *board = [ScoreEntry::default(); N_BOARD];
        for (i, e) in entries.into_iter().enumerate() {
            board[i] = e;
        }
    }

    pub fn best_ta(&self) -> i64 {
        self.ta_board[0].score
    }
    pub fn best_endless(&self) -> i64 {
        self.endless_board[0].score
    }

    pub fn encode(&self) -> String {
        let mut s = String::with_capacity(1024);
        s.push_str(&format!("v={}\n", self.version));
        s.push_str(&format!("sf={}\n", self.story_furthest));
        s.push_str(&format!("sc={}\n", self.story_cleared));
        s.push_str("lb=");
        for (i, v) in self.level_best.iter().enumerate() {
            if i > 0 {
                s.push(',');
            }
            s.push_str(&v.to_string());
        }
        s.push('\n');
        s.push_str("ls=");
        for (i, v) in self.level_stars.iter().enumerate() {
            if i > 0 {
                s.push(',');
            }
            s.push_str(&v.to_string());
        }
        s.push('\n');
        s.push_str(&format!("h={}\n", self.heroes));
        s.push_str("ta=");
        encode_board(&mut s, &self.ta_board);
        s.push('\n');
        s.push_str("en=");
        encode_board(&mut s, &self.endless_board);
        s.push('\n');
        s.push_str("se=");
        for (i, v) in self.species_eaten.iter().enumerate() {
            if i > 0 {
                s.push(',');
            }
            s.push_str(&v.to_string());
        }
        s.push('\n');
        s.push_str(&format!("di={:x}\n", self.discovered));
        s.push_str(&format!("fe={}\n", self.fish_eaten));
        s.push_str(&format!("pt={:.3}\n", self.play_time));
        s.push_str(&format!("bb={}\n", self.bosses_beaten));
        s.push_str(&format!("snd={}\n", self.sound as u8));
        s.push_str(&format!("mus={}\n", self.music as u8));
        s.push_str(&format!("vol={}\n", self.volume));
        s.push_str(&format!("vib={}\n", self.vibrate as u8));
        s.push_str(&format!("th={}\n", self.ta_hero));
        s.push_str(&format!("px={}\n", self.pixel_style as u8));
        s.push_str(&format!("ca={}\n", self.classic_art as u8));
        s.push_str(&format!("joy={}\n", self.joystick as u8));
        s.push_str(&format!("lh={}\n", self.left_handed as u8));
        s.push_str(&format!("hc={}\n", self.hero_custom as u8));
        s.push_str(&format!("hb={}\n", self.hero_body));
        s.push_str(&format!("hbl={}\n", self.hero_belly));
        s.push_str(&format!("hf={}\n", self.hero_fin));
        s.push_str(&format!("hp={}\n", self.hero_pattern));
        s.push_str(&format!("hs={}\n", self.hero_style));
        s.push_str(&format!("hh={}\n", self.hero_hat));
        s
    }

    pub fn decode(text: &str) -> Option<SaveData> {
        let mut d = SaveData::default();
        let mut saw_v = false;
        for line in text.lines() {
            let line = line.trim();
            if line.is_empty() {
                continue;
            }
            let (k, v) = line.split_once('=')?;
            match k {
                "v" => {
                    d.version = v.parse().ok()?;
                    saw_v = true;
                }
                "sf" => d.story_furthest = v.parse().unwrap_or(0).min((N_LEVELS - 1) as u8),
                "sc" => d.story_cleared = v.parse().unwrap_or(0),
                "lb" => parse_i64_list(v, &mut d.level_best),
                "ls" => {
                    let mut tmp = [0u8; N_LEVELS];
                    parse_u8_list(v, &mut tmp);
                    d.level_stars = tmp;
                }
                "h" => d.heroes = v.parse().unwrap_or(1) | 0b001,
                "ta" => parse_board(v, &mut d.ta_board),
                "en" => parse_board(v, &mut d.endless_board),
                "se" => parse_u32_list(v, &mut d.species_eaten),
                "di" => d.discovered = u128::from_str_radix(v, 16).unwrap_or(0),
                "fe" => d.fish_eaten = v.parse().unwrap_or(0),
                "pt" => d.play_time = v.parse().unwrap_or(0.),
                "bb" => d.bosses_beaten = v.parse().unwrap_or(0),
                "snd" => d.sound = v != "0",
                "mus" => d.music = v != "0",
                "vol" => d.volume = v.parse().unwrap_or(80).min(100),
                "vib" => d.vibrate = v != "0",
                "th" => d.ta_hero = v.parse().unwrap_or(0).min((N_HEROES - 1) as u8),
                "px" => d.pixel_style = v != "0",
                "ca" => d.classic_art = v != "0",
                "joy" => d.joystick = v != "0",
                "lh" => d.left_handed = v != "0",
                "hc" => d.hero_custom = v != "0",
                "hb" => d.hero_body = v.parse().unwrap_or(0).min(7),
                "hbl" => d.hero_belly = v.parse().unwrap_or(0).min(5),
                "hf" => d.hero_fin = v.parse().unwrap_or(0).min(7),
                "hp" => d.hero_pattern = v.parse().unwrap_or(0).min(5),
                "hs" => d.hero_style = v.parse().unwrap_or(0).min(3),
                "hh" => d.hero_hat = v.parse().unwrap_or(0).min(5),
                _ => {}
            }
        }
        if !saw_v {
            return None;
        }
        // Future versions: keep fields we understand; ignore unknown keys above.
        if d.version > SAVE_VERSION {
            d.version = SAVE_VERSION;
        }
        d.unlock_heroes_for_progress();
        Some(d)
    }
}

fn encode_board(s: &mut String, board: &[ScoreEntry; N_BOARD]) {
    for (i, e) in board.iter().enumerate() {
        if i > 0 {
            s.push(';');
        }
        s.push_str(&format!("{}@{}", e.score, e.at));
    }
}

fn parse_board(v: &str, board: &mut [ScoreEntry; N_BOARD]) {
    *board = [ScoreEntry::default(); N_BOARD];
    for (i, part) in v.split(';').enumerate().take(N_BOARD) {
        if let Some((a, b)) = part.split_once('@') {
            board[i] = ScoreEntry {
                score: a.parse().unwrap_or(0),
                at: b.parse().unwrap_or(0),
            };
        }
    }
}

fn parse_i64_list(v: &str, out: &mut [i64]) {
    for (i, p) in v.split(',').enumerate().take(out.len()) {
        out[i] = p.parse().unwrap_or(0);
    }
}
fn parse_u8_list(v: &str, out: &mut [u8]) {
    for (i, p) in v.split(',').enumerate().take(out.len()) {
        out[i] = p.parse().unwrap_or(0);
    }
}
fn parse_u32_list(v: &str, out: &mut [u32]) {
    for (i, p) in v.split(',').enumerate().take(out.len()) {
        out[i] = p.parse().unwrap_or(0);
    }
}

// --- platform store ---------------------------------------------------------

#[cfg(all(feature = "storage", not(target_arch = "wasm32")))]
fn store_get(key: &str) -> Option<String> {
    quad_storage::STORAGE.lock().ok()?.get(key)
}

#[cfg(all(feature = "storage", not(target_arch = "wasm32")))]
fn store_set(key: &str, value: &str) {
    if let Ok(mut s) = quad_storage::STORAGE.lock() {
        s.set(key, value);
    }
}

#[cfg(all(feature = "storage", not(target_arch = "wasm32")))]
fn store_remove(key: &str) {
    if let Ok(mut s) = quad_storage::STORAGE.lock() {
        s.remove(key);
    }
}

#[cfg(target_arch = "wasm32")]
mod web_ls {
    #[link(wasm_import_module = "env")]
    extern "C" {
        fn reef_ls_get(key_ptr: *const u8, key_len: u32, out_ptr: *mut u8, out_cap: u32) -> i32;
        fn reef_ls_set(key_ptr: *const u8, key_len: u32, val_ptr: *const u8, val_len: u32);
        fn reef_ls_remove(key_ptr: *const u8, key_len: u32);
        fn reef_vibrate(ms: u32);
    }

    pub fn get(key: &str) -> Option<String> {
        let mut buf = vec![0u8; 65536];
        let n = unsafe {
            reef_ls_get(
                key.as_ptr(),
                key.len() as u32,
                buf.as_mut_ptr(),
                buf.len() as u32,
            )
        };
        if n < 0 {
            return None;
        }
        let n = n as usize;
        if n > buf.len() {
            // value longer than buffer — expand once
            let mut big = vec![0u8; n];
            let n2 = unsafe {
                reef_ls_get(
                    key.as_ptr(),
                    key.len() as u32,
                    big.as_mut_ptr(),
                    big.len() as u32,
                )
            };
            if n2 < 0 {
                return None;
            }
            return String::from_utf8(big[..n2 as usize].to_vec()).ok();
        }
        String::from_utf8(buf[..n].to_vec()).ok()
    }

    pub fn set(key: &str, value: &str) {
        unsafe {
            reef_ls_set(
                key.as_ptr(),
                key.len() as u32,
                value.as_ptr(),
                value.len() as u32,
            );
        }
    }

    pub fn remove(key: &str) {
        unsafe {
            reef_ls_remove(key.as_ptr(), key.len() as u32);
        }
    }

    pub fn vibrate(ms: u32) {
        unsafe {
            reef_vibrate(ms);
        }
    }
}

#[cfg(target_arch = "wasm32")]
fn store_get(key: &str) -> Option<String> {
    web_ls::get(key)
}
#[cfg(target_arch = "wasm32")]
fn store_set(key: &str, value: &str) {
    web_ls::set(key, value)
}
#[cfg(target_arch = "wasm32")]
fn store_remove(key: &str) {
    web_ls::remove(key)
}

#[cfg(all(not(feature = "storage"), not(target_arch = "wasm32")))]
fn store_get(_key: &str) -> Option<String> {
    None
}
#[cfg(all(not(feature = "storage"), not(target_arch = "wasm32")))]
fn store_set(_key: &str, _value: &str) {}
#[cfg(all(not(feature = "storage"), not(target_arch = "wasm32")))]
fn store_remove(_key: &str) {}

pub fn init() {}

pub fn now_secs() -> u64 {
    macroquad::miniquad::date::now().max(0.) as u64
}

pub fn load() -> SaveData {
    if let Some(raw) = store_get(SAVE_KEY) {
        if let Some(mut d) = SaveData::decode(&raw) {
            d.unlock_heroes_for_progress();
            return d;
        }
    }
    // Migrate legacy single-value keys into a fresh save.
    let mut d = SaveData::default();
    if let Some(v) = store_get(LEGACY_BEST_TA).and_then(|s| s.parse::<i64>().ok()) {
        if v > 0 {
            SaveData::push_board(&mut d.ta_board, v, now_secs());
        }
    }
    if let Some(v) = store_get(LEGACY_BEST_ENDLESS).and_then(|s| s.parse::<i64>().ok()) {
        if v > 0 {
            SaveData::push_board(&mut d.endless_board, v, now_secs());
        }
    }
    if let Some(v) = store_get(LEGACY_DISCOVERED).and_then(|s| s.parse::<u128>().ok()) {
        d.discovered = v;
    }
    save(&d);
    d
}

pub fn save(data: &SaveData) {
    store_set(SAVE_KEY, &data.encode());
}

pub fn reset() -> SaveData {
    store_remove(SAVE_KEY);
    store_remove(LEGACY_BEST_TA);
    store_remove(LEGACY_BEST_ENDLESS);
    store_remove(LEGACY_DISCOVERED);
    let d = SaveData::default();
    save(&d);
    d
}

pub fn vibrate(ms: u32) {
    #[cfg(target_arch = "wasm32")]
    web_ls::vibrate(ms);
    #[cfg(not(target_arch = "wasm32"))]
    let _ = ms;
}

pub fn stars_for(level_score: i64, lives: i32) -> u8 {
    let mut s = 1u8;
    if level_score >= 600 {
        s += 1;
    }
    if lives >= 3 || level_score >= 1500 {
        s += 1;
    }
    s.min(3)
}

pub fn format_date(at: u64) -> String {
    if at == 0 {
        return "—".into();
    }
    // Approximate UTC Y-M-D without chrono.
    let days = at / 86400;
    let mut y = 1970i32;
    let mut rem = days as i32;
    loop {
        let diy = if y % 4 == 0 && (y % 100 != 0 || y % 400 == 0) {
            366
        } else {
            365
        };
        if rem < diy {
            break;
        }
        rem -= diy;
        y += 1;
    }
    let leap = y % 4 == 0 && (y % 100 != 0 || y % 400 == 0);
    let md = [
        31,
        if leap { 29 } else { 28 },
        31,
        30,
        31,
        30,
        31,
        31,
        30,
        31,
        30,
        31,
    ];
    let mut m = 1i32;
    for &len in &md {
        if rem < len {
            break;
        }
        rem -= len;
        m += 1;
    }
    let d = rem + 1;
    format!("{:04}-{:02}-{:02}", y, m, d)
}

pub fn format_play_time(secs: f64) -> String {
    let t = secs.max(0.) as u64;
    let h = t / 3600;
    let m = (t % 3600) / 60;
    let s = t % 60;
    if h > 0 {
        format!("{h}h {m:02}m")
    } else {
        format!("{m}m {s:02}s")
    }
}
