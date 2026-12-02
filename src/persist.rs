//! Persistent scores and Reef Guide discoveries (quad-storage: native file / Android / web).

pub fn init() {}

#[cfg(feature = "storage")]
fn store_get(key: &str) -> Option<String> {
    quad_storage::STORAGE.lock().ok()?.get(key)
}

#[cfg(feature = "storage")]
fn store_set(key: &str, value: &str) {
    if let Ok(mut s) = quad_storage::STORAGE.lock() {
        s.set(key, value);
    }
}

#[cfg(not(feature = "storage"))]
fn store_get(_key: &str) -> Option<String> {
    None
}

#[cfg(not(feature = "storage"))]
fn store_set(_key: &str, _value: &str) {}

pub const KEY_BEST_TA: &str = "reef_best_time_attack";
pub const KEY_BEST_ENDLESS: &str = "reef_best_endless";
pub const KEY_DISCOVERED: &str = "reef_discovered_v1";

pub fn load_i64(key: &str) -> i64 {
    store_get(key).and_then(|s| s.parse().ok()).unwrap_or(0)
}

pub fn save_i64(key: &str, v: i64) {
    store_set(key, &v.to_string());
}

pub fn load_discovered() -> u128 {
    store_get(KEY_DISCOVERED)
        .and_then(|s| s.parse().ok())
        .unwrap_or(0)
}

pub fn save_discovered(bits: u128) {
    store_set(KEY_DISCOVERED, &bits.to_string());
}