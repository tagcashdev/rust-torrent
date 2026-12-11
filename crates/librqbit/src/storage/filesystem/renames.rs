use std::collections::HashMap;
use std::path::PathBuf;
use std::sync::{Mutex, OnceLock};

const RENAMES_FILE: &str = "file_renames.json";

type RenameMap = HashMap<String, HashMap<usize, String>>;

static RENAMES_CACHE: OnceLock<Mutex<RenameMap>> = OnceLock::new();

fn load_from_disk() -> RenameMap {
    let path = PathBuf::from(RENAMES_FILE);
    if !path.exists() {
        return HashMap::new();
    }
    let Ok(content) = std::fs::read_to_string(&path) else {
        return HashMap::new();
    };
    serde_json::from_str(&content).unwrap_or_default()
}

fn cache() -> &'static Mutex<RenameMap> {
    RENAMES_CACHE.get_or_init(|| Mutex::new(load_from_disk()))
}

pub(crate) fn get_renamed_path(info_hash_hex: &str, file_idx: usize) -> Option<PathBuf> {
    let guard = cache().lock().ok()?;
    guard
        .get(info_hash_hex)
        .and_then(|m| m.get(&file_idx))
        .map(PathBuf::from)
}

pub(crate) fn get_torrent_renames(info_hash_hex: &str) -> HashMap<usize, String> {
    let Ok(guard) = cache().lock() else {
        return HashMap::new();
    };
    guard.get(info_hash_hex).cloned().unwrap_or_default()
}

pub(crate) fn set_renamed_path(
    info_hash_hex: &str,
    file_idx: usize,
    new_rel: Option<String>,
) -> std::io::Result<()> {
    let mut guard = cache()
        .lock()
        .map_err(|_| std::io::Error::other("renames lock poisoned"))?;

    match new_rel {
        Some(rel) => {
            guard
                .entry(info_hash_hex.to_string())
                .or_default()
                .insert(file_idx, rel);
        }
        None => {
            if let Some(m) = guard.get_mut(info_hash_hex) {
                m.remove(&file_idx);
                if m.is_empty() {
                    guard.remove(info_hash_hex);
                }
            }
        }
    }

    let json = serde_json::to_string_pretty(&*guard)
        .map_err(std::io::Error::other)?;
    std::fs::write(RENAMES_FILE, json)
}

