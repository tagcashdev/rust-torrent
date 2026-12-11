use axum::extract::{Path, Query, State};
use axum::response::IntoResponse;
use http::StatusCode;
use regex::Regex;
use serde::{Deserialize, Serialize};
use std::collections::HashMap;
use std::path::PathBuf;
use std::sync::{Mutex, OnceLock};

use super::ApiState;
use crate::api::{Result, TorrentIdOrHash};
use crate::api_error::WithStatusError;

const TMDB_CONFIG_FILE: &str = "tmdb_config.json";
const TMDB_CACHE_FILE: &str = "tmdb_cache.json";

static CONFIG_LOCK: Mutex<()> = Mutex::new(());
static CACHE_MEM: OnceLock<Mutex<HashMap<String, TmdbResult>>> = OnceLock::new();

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct TmdbConfig {
    pub api_key: String,
    #[serde(default = "default_language")]
    pub language: String,
}

fn default_language() -> String {
    "fr-FR".to_string()
}

impl Default for TmdbConfig {
    fn default() -> Self {
        Self {
            api_key: String::new(),
            language: default_language(),
        }
    }
}

#[derive(Debug, Serialize)]
pub struct TmdbConfigResponse {
    pub configured: bool,
    pub language: String,
    pub api_key_preview: String,
}

#[derive(Debug, Deserialize)]
pub struct SetTmdbConfigRequest {
    pub api_key: String,
    pub language: Option<String>,
}

#[derive(Debug, Clone, Serialize, Deserialize, Default)]
pub struct TmdbResult {
    pub found: bool,
    pub title: Option<String>,
    pub year: Option<String>,
    pub media_type: Option<String>,
    pub poster_url: Option<String>,
    pub rating: Option<f64>,
    pub overview: Option<String>,
}

#[derive(Debug, Deserialize)]
pub struct TmdbQuery {
    pub refresh: Option<u8>,
}

fn load_config_sync() -> TmdbConfig {
    let path = PathBuf::from(TMDB_CONFIG_FILE);
    if !path.exists() {
        return TmdbConfig::default();
    }
    std::fs::read_to_string(path)
        .ok()
        .and_then(|s| serde_json::from_str(&s).ok())
        .unwrap_or_default()
}

fn save_config_sync(cfg: &TmdbConfig) -> Result<()> {
    let json = serde_json::to_string_pretty(cfg)
        .with_status_error(StatusCode::INTERNAL_SERVER_ERROR, "serialize tmdb config")?;
    std::fs::write(TMDB_CONFIG_FILE, json)
        .with_status_error(StatusCode::INTERNAL_SERVER_ERROR, "write tmdb config")
}

fn load_cache_sync() -> HashMap<String, TmdbResult> {
    let path = PathBuf::from(TMDB_CACHE_FILE);
    if !path.exists() {
        return HashMap::new();
    }
    std::fs::read_to_string(path)
        .ok()
        .and_then(|s| serde_json::from_str(&s).ok())
        .unwrap_or_default()
}

fn cache() -> &'static Mutex<HashMap<String, TmdbResult>> {
    CACHE_MEM.get_or_init(|| Mutex::new(load_cache_sync()))
}

fn save_cache_sync(map: &HashMap<String, TmdbResult>) {
    if let Ok(json) = serde_json::to_string_pretty(map) {
        let _ = std::fs::write(TMDB_CACHE_FILE, json);
    }
}

pub async fn h_tmdb_config_get() -> Result<impl IntoResponse> {
    let _g = CONFIG_LOCK.lock();
    let cfg = load_config_sync();
    let configured = !cfg.api_key.trim().is_empty();
    let preview = if cfg.api_key.len() > 4 {
        format!("••••{}", &cfg.api_key[cfg.api_key.len() - 4..])
    } else if configured {
        "••••".to_string()
    } else {
        String::new()
    };
    Ok(axum::Json(TmdbConfigResponse {
        configured,
        language: cfg.language,
        api_key_preview: preview,
    }))
}

pub async fn h_tmdb_config_post(
    axum::Json(req): axum::Json<SetTmdbConfigRequest>,
) -> Result<impl IntoResponse> {
    let _g = CONFIG_LOCK.lock();
    let mut cfg = load_config_sync();
    let key = req.api_key.trim().to_string();
    if !key.is_empty() {
        cfg.api_key = key;
    }
    if let Some(lang) = req.language.as_deref().map(str::trim).filter(|l| !l.is_empty()) {
        cfg.language = lang.to_string();
    }
    save_config_sync(&cfg)?;

    if let Ok(mut map) = cache().lock() {
        map.clear();
        save_cache_sync(&map);
    }

    Ok(axum::Json(serde_json::json!({ "ok": true })))
}

fn parse_torrent_title(name: &str) -> Option<(String, Option<u16>, bool)> {
    let lower = name.to_lowercase();
    for ext in [
        ".epub", ".pdf", ".cbz", ".cbr", ".mobi", ".mp3", ".flac", ".zip", ".rar",
    ] {
        if lower.ends_with(ext) {
            return None;
        }
    }
    if lower.contains("[epub]") || lower.contains(" epub") {
        return None;
    }

    // Strip leading bracketed group tags like "[uP] "
    let re_lead = Regex::new(r"^(\s*\[[^\]]+\]\s*)+").ok()?;
    let cleaned = re_lead.replace(name, "");
    let cleaned = cleaned.replace(['.', '_'], " ");

    // Detect TV season/episode
    let re_tv = Regex::new(r"(?i)\bS\d{1,2}(?:E\d{1,2})?\b").ok()?;
    let is_tv = re_tv.is_match(&cleaned);

    // Extract year
    let re_year = Regex::new(r"\b(19\d{2}|20\d{2})\b").ok()?;
    let year: Option<u16> = re_year
        .find(&cleaned)
        .and_then(|m| m.as_str().parse::<u16>().ok());

    // Cut at season tag, year, or common technical markers
    let re_cut = Regex::new(
        r"(?i)\b(S\d{1,2}(?:E\d{1,2})?|19\d{2}|20\d{2}|2160p|1080p|720p|480p|4k|multi|vff|vfq|vf2|truefrench|french|bluray|bdrip|webrip|web-dl|web|hdr|hdr10|dv|x264|x265|h264|h265|hevc|ac3|dts|aac|10bit|4klight|hdlight)\b",
    )
    .ok()?;

    let title_part = match re_cut.find(&cleaned) {
        Some(m) if m.start() > 0 => &cleaned[..m.start()],
        _ => &cleaned,
    };

    let title = title_part
        .trim_matches(|c: char| c.is_whitespace() || c == '-' || c == '(' || c == '[' || c == ':')
        .split_whitespace()
        .collect::<Vec<_>>()
        .join(" ");

    if title.is_empty() {
        return None;
    }

    Some((title, year, is_tv))
}

async fn query_tmdb(
    client: &reqwest::Client,
    api_key: &str,
    language: &str,
    title: &str,
    year: Option<u16>,
    is_tv: bool,
) -> Option<TmdbResult> {
    let endpoint = if is_tv {
        "https://api.themoviedb.org/3/search/tv"
    } else {
        "https://api.themoviedb.org/3/search/multi"
    };

    let mut params: Vec<(&str, String)> = vec![
        ("query", title.to_string()),
        ("language", language.to_string()),
        ("include_adult", "false".to_string()),
    ];
    if let Some(y) = year {
        if is_tv {
            params.push(("first_air_date_year", y.to_string()));
        } else {
            params.push(("year", y.to_string()));
        }
    }

    let is_bearer = api_key.len() > 40;
    if !is_bearer {
        params.push(("api_key", api_key.to_string()));
    }

    let query_str = params
        .iter()
        .map(|(k, v)| format!("{k}={}", urlencoding::encode(v)))
        .collect::<Vec<_>>()
        .join("&");
    let full_url = format!("{endpoint}?{query_str}");

    let mut req = client.get(&full_url);
    if is_bearer {
        req = req.bearer_auth(api_key);
    }

    let resp = req.send().await.ok()?;
    if !resp.status().is_success() {
        return None;
    }
    let json: serde_json::Value = resp.json().await.ok()?;
    let results = json.get("results")?.as_array()?;

    let item = results.iter().find(|r| {
        let mt = r.get("media_type").and_then(|v| v.as_str());
        mt != Some("person")
    })?;

    let poster_path = item.get("poster_path").and_then(|v| v.as_str())?;
    let media_title = item
        .get("title")
        .or_else(|| item.get("name"))
        .and_then(|v| v.as_str())
        .map(str::to_string);
    let date = item
        .get("release_date")
        .or_else(|| item.get("first_air_date"))
        .and_then(|v| v.as_str())
        .and_then(|d| d.get(0..4))
        .map(str::to_string);
    let media_type = item
        .get("media_type")
        .and_then(|v| v.as_str())
        .map(str::to_string)
        .or_else(|| Some(if is_tv { "tv" } else { "movie" }.to_string()));
    let rating = item.get("vote_average").and_then(|v| v.as_f64());
    let overview = item
        .get("overview")
        .and_then(|v| v.as_str())
        .filter(|s| !s.is_empty())
        .map(str::to_string);

    Some(TmdbResult {
        found: true,
        title: media_title,
        year: date,
        media_type,
        poster_url: Some(format!("https://image.tmdb.org/t/p/w342{poster_path}")),
        rating,
        overview,
    })
}

pub async fn h_torrent_tmdb(
    State(state): State<ApiState>,
    Path(idx): Path<TorrentIdOrHash>,
    Query(q): Query<TmdbQuery>,
) -> Result<impl IntoResponse> {
    let handle = state.api.mgr_handle(idx)?;
    let info_hash_hex = handle.info_hash().as_string();
    let force_refresh = q.refresh == Some(1);

    if !force_refresh {
        if let Ok(map) = cache().lock() {
            if let Some(cached) = map.get(&info_hash_hex) {
                return Ok(axum::Json(cached.clone()));
            }
        }
    }

    let cfg = {
        let _g = CONFIG_LOCK.lock();
        load_config_sync()
    };

    if cfg.api_key.trim().is_empty() {
        return Ok(axum::Json(TmdbResult::default()));
    }

    let name = handle.name().unwrap_or_default();
    let result = match parse_torrent_title(&name) {
        Some((title, year, is_tv)) => {
            let client = reqwest::Client::new();
            let mut res = query_tmdb(&client, &cfg.api_key, &cfg.language, &title, year, is_tv).await;
            if res.is_none() && year.is_some() {
                res = query_tmdb(&client, &cfg.api_key, &cfg.language, &title, None, is_tv).await;
            }
            res.unwrap_or_default()
        }
        None => TmdbResult::default(),
    };

    if let Ok(mut map) = cache().lock() {
        map.insert(info_hash_hex, result.clone());
        save_cache_sync(&map);
    }

    Ok(axum::Json(result))
}

