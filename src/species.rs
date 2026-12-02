use crate::art::{Look, rgb};

pub const SPECIES_COUNT: usize = 33;

#[derive(Clone, Copy)]
pub struct Species {
    pub common: &'static str,
    pub tier: u8,
    pub look: Look,
    pub speed: f32,
    pub poison: bool,
    /// Harmless backdrop (manta, whale shark, turtle) — cannot kill player when larger.
    pub ambient: bool,
}

const fn sp(
    common: &'static str,
    tier: u8,
    len: f32,
    h: f32,
    body: macroquad::prelude::Color,
    belly: macroquad::prelude::Color,
    fin: macroquad::prelude::Color,
    stripe: macroquad::prelude::Color,
    stripes: u8,
    style: u8,
    pattern: u8,
    speed: f32,
    poison: bool,
    ambient: bool,
) -> Species {
    Species {
        common,
        tier,
        look: Look {
            len,
            h,
            body,
            belly,
            fin,
            stripe,
            stripes,
            style,
            pattern,
        },
        speed,
        poison,
        ambient,
    }
}

pub const SPECIES: [Species; SPECIES_COUNT] = [
    // Tier 1 — reef grazers & small prey
    sp("Maldives Anemonefish", 1, 30., 0.55, rgb(255, 120, 40), rgb(255, 210, 170), rgb(220, 70, 30), rgb(255, 255, 255), 0, 0, 1, 75., false, false),
    sp("Threadfin Butterflyfish", 1, 28., 0.62, rgb(255, 230, 60), rgb(255, 250, 200), rgb(240, 200, 40), rgb(40, 40, 40), 2, 0, 2, 70., false, false),
    sp("Bluestreak Cleaner Wrasse", 1, 26., 0.48, rgb(70, 150, 210), rgb(200, 230, 255), rgb(40, 100, 170), rgb(40, 200, 255), 1, 0, 3, 88., false, false),
    sp("Convict Surgeonfish", 1, 32., 0.5, rgb(240, 240, 245), rgb(255, 255, 255), rgb(60, 60, 70), rgb(30, 30, 35), 4, 0, 5, 82., false, false),
    sp("Blue-striped Snapper", 1, 34., 0.52, rgb(240, 200, 80), rgb(255, 240, 180), rgb(220, 160, 50), rgb(70, 130, 220), 0, 0, 3, 90., false, false),
    sp("Yellow Boxfish", 1, 30., 0.75, rgb(255, 210, 50), rgb(255, 240, 140), rgb(220, 170, 30), rgb(40, 40, 50), 0, 7, 7, 55., true, false),
    sp("Spotfin Puffer", 1, 32., 0.78, rgb(160, 200, 120), rgb(220, 245, 190), rgb(100, 150, 80), rgb(90, 130, 70), 0, 2, 4, 58., true, false),
  sp("Regal Angelfish", 1, 30., 0.58, rgb(255, 140, 60), rgb(255, 220, 170), rgb(40, 80, 200), rgb(60, 40, 120), 3, 0, 2, 72., false, false),
    // Tier 2
    sp("Moorish Idol", 2, 58., 0.72, rgb(250, 250, 250), rgb(255, 255, 255), rgb(40, 40, 45), rgb(255, 210, 40), 2, 6, 0, 85., false, false),
    sp("Powderblue Surgeonfish", 2, 52., 0.55, rgb(60, 180, 230), rgb(180, 230, 255), rgb(30, 100, 180), rgb(250, 250, 255), 0, 0, 5, 95., false, false),
    sp("Bicolor Parrotfish", 2, 56., 0.58, rgb(50, 200, 140), rgb(180, 255, 210), rgb(30, 120, 90), rgb(80, 60, 200), 1, 0, 0, 88., false, false),
    sp("Picasso Triggerfish", 2, 54., 0.62, rgb(40, 80, 200), rgb(200, 210, 255), rgb(255, 200, 60), rgb(40, 40, 40), 3, 0, 4, 92., false, false),
    sp("Sailfin Tang", 2, 50., 0.52, rgb(50, 120, 210), rgb(180, 220, 255), rgb(30, 80, 160), rgb(250, 255, 255), 0, 0, 3, 100., false, false),
    sp("Lionfish", 2, 48., 0.7, rgb(200, 80, 50), rgb(255, 200, 170), rgb(180, 50, 40), rgb(255, 255, 200), 6, 2, 6, 65., true, false),
    sp("Oriental Sweetlips", 2, 60., 0.55, rgb(240, 240, 250), rgb(255, 255, 255), rgb(180, 100, 120), rgb(80, 80, 100), 5, 0, 4, 78., false, false),
    sp("Ribbon Eel", 2, 70., 0.35, rgb(80, 120, 255), rgb(180, 200, 255), rgb(40, 80, 200), rgb(255, 220, 80), 0, 3, 0, 110., false, false),
    // Tier 3
    sp("Emperor Angelfish", 3, 88., 0.58, rgb(255, 180, 50), rgb(255, 240, 200), rgb(40, 60, 180), rgb(30, 30, 50), 4, 0, 2, 95., false, false),
    sp("Giant Trevally", 3, 95., 0.42, rgb(200, 210, 220), rgb(240, 245, 250), rgb(140, 150, 160), rgb(100, 110, 120), 0, 3, 0, 130., false, false),
    sp("Great Barracuda", 3, 105., 0.32, rgb(170, 180, 190), rgb(230, 235, 240), rgb(120, 130, 140), rgb(90, 100, 110), 5, 3, 0, 140., false, false),
    sp("Honeycomb Moray", 3, 98., 0.38, rgb(80, 160, 120), rgb(180, 220, 190), rgb(50, 100, 80), rgb(40, 70, 50), 6, 3, 4, 75., false, false),
    sp("Grouper", 3, 92., 0.62, rgb(140, 120, 100), rgb(210, 200, 185), rgb(90, 70, 60), rgb(70, 50, 40), 0, 0, 4, 70., false, false),
    sp("Yellowfin Tuna", 3, 100., 0.36, rgb(80, 100, 140), rgb(180, 190, 210), rgb(50, 70, 110), rgb(250, 210, 60), 1, 3, 0, 150., false, false),
    sp("Spotted Eagle Ray", 3, 120., 0.85, rgb(60, 70, 80), rgb(180, 190, 200), rgb(40, 50, 60), rgb(250, 250, 255), 8, 5, 4, 60., false, true),
    // Tier 4 predators & giants
    sp("Blacktip Reef Shark", 4, 185., 0.34, rgb(100, 120, 140), rgb(210, 220, 230), rgb(70, 90, 110), rgb(30, 30, 40), 0, 1, 0, 125., false, false),
    sp("Whitetip Reef Shark", 4, 175., 0.33, rgb(110, 115, 125), rgb(220, 222, 228), rgb(80, 85, 95), rgb(240, 245, 250), 1, 1, 0, 115., false, false),
    sp("Grey Reef Shark", 4, 190., 0.32, rgb(90, 100, 115), rgb(200, 205, 215), rgb(60, 70, 85), rgb(50, 55, 65), 2, 1, 0, 135., false, false),
    sp("Humphead Wrasse", 4, 165., 0.55, rgb(60, 160, 140), rgb(170, 230, 210), rgb(40, 110, 90), rgb(40, 80, 70), 3, 0, 4, 90., false, false),
    sp("Giant Moray", 4, 140., 0.4, rgb(70, 130, 100), rgb(170, 200, 180), rgb(45, 85, 70), rgb(35, 60, 45), 5, 3, 4, 80., false, false),
    // Ambient megafauna
    sp("Reef Manta Ray", 4, 220., 1.1, rgb(50, 60, 70), rgb(160, 170, 180), rgb(35, 45, 55), rgb(250, 250, 255), 0, 5, 0, 45., false, true),
    sp("Whale Shark", 4, 320., 0.95, rgb(70, 110, 160), rgb(200, 220, 240), rgb(50, 80, 130), rgb(250, 250, 255), 12, 5, 4, 35., false, true),
    sp("Green Sea Turtle", 3, 110., 0.7, rgb(80, 140, 90), rgb(180, 220, 170), rgb(60, 100, 70), rgb(60, 90, 55), 2, 0, 0, 55., false, true),
    // Boss-linked (story)
    sp("Rustfang Barracuda", 4, 290., 0.3, rgb(160, 110, 80), rgb(225, 205, 180), rgb(130, 70, 50), rgb(100, 60, 40), 5, 3, 0, 115., false, false),
    sp("Gorgemaw Angler", 4, 330., 0.62, rgb(70, 55, 85), rgb(120, 100, 130), rgb(50, 35, 65), rgb(90, 70, 100), 0, 4, 0, 85., false, false),
];

const TIER1: [usize; 8] = [0, 1, 2, 3, 4, 5, 6, 7];
const TIER2: [usize; 8] = [8, 9, 10, 11, 12, 13, 14, 15];
const TIER3: [usize; 8] = [16, 17, 18, 19, 20, 21, 22, 30];
// SPECIES is 0..SPECIES_COUNT-1 (33 entries). Do not include out-of-range indices.
const TIER4: [usize; 9] = [23, 24, 25, 26, 27, 28, 29, 31, 32];

fn tier_pool(tier: u8) -> &'static [usize] {
    match tier {
        1 => &TIER1,
        2 => &TIER2,
        3 => &TIER3,
        _ => &TIER4,
    }
}

/// Safe species lookup — never panics on a bad index.
pub fn get(spi: usize) -> &'static Species {
    &SPECIES[spi.min(SPECIES_COUNT.saturating_sub(1))]
}

pub fn pick_spi_random(tier: u8, allow_poison: bool, avoid_ambient: bool, roll: usize) -> usize {
    let mut eligible: Vec<usize> = Vec::new();
    for &spi in tier_pool(tier) {
        if spi >= SPECIES_COUNT {
            continue;
        }
        let s = get(spi);
        if (allow_poison || !s.poison) && (!avoid_ambient || !s.ambient) {
            eligible.push(spi);
        }
    }
    if eligible.is_empty() {
        return tier_pool(tier)
            .iter()
            .copied()
            .find(|&i| i < SPECIES_COUNT)
            .unwrap_or(0);
    }
    eligible[roll % eligible.len()]
}