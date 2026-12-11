use axum::extract::Query;
use axum::response::IntoResponse;
use http::StatusCode;
use serde::{Deserialize, Serialize};
use std::path::{Path, PathBuf};

use crate::api::Result;
use crate::api_error::WithStatusError;

#[derive(Debug, Deserialize)]
pub struct FsBrowseQuery {
    pub path: Option<String>,
}

#[derive(Debug, Serialize)]
pub struct FsBrowseEntry {
    pub name: String,
    pub path: String,
}

#[derive(Debug, Serialize)]
pub struct FsBrowseResponse {
    pub current: String,
    pub parent: Option<String>,
    pub entries: Vec<FsBrowseEntry>,
}

#[cfg(windows)]
fn list_roots() -> FsBrowseResponse {
    let mut entries = Vec::new();
    for letter in b'A'..=b'Z' {
        let drive = format!("{}:\\", letter as char);
        if Path::new(&drive).exists() {
            entries.push(FsBrowseEntry {
                name: drive.clone(),
                path: drive,
            });
        }
    }
    FsBrowseResponse {
        current: String::new(),
        parent: None,
        entries,
    }
}

#[cfg(not(windows))]
fn list_roots() -> FsBrowseResponse {
    FsBrowseResponse {
        current: "/".to_string(),
        parent: None,
        entries: read_dir_entries(Path::new("/")),
    }
}

fn read_dir_entries(dir: &Path) -> Vec<FsBrowseEntry> {
    let mut entries = Vec::new();
    if let Ok(read_dir) = std::fs::read_dir(dir) {
        for entry in read_dir.flatten() {
            if let Ok(ft) = entry.file_type() {
                if ft.is_dir() {
                    let name = entry.file_name().to_string_lossy().to_string();
                    let path = entry.path().to_string_lossy().to_string();
                    entries.push(FsBrowseEntry { name, path });
                }
            }
        }
    }
    entries.sort_by(|a, b| a.name.to_lowercase().cmp(&b.name.to_lowercase()));
    entries
}

pub async fn h_fs_browse(Query(q): Query<FsBrowseQuery>) -> Result<impl IntoResponse> {
    let raw = q.path.unwrap_or_default();
    let trimmed = raw.trim();
    if trimmed.is_empty() {
        return Ok(axum::Json(list_roots()));
    }

    let path = PathBuf::from(trimmed);
    if !path.is_dir() {
        return Err(anyhow::anyhow!("not a directory"))
            .with_status_error(StatusCode::BAD_REQUEST, "not a directory");
    }

    let entries = read_dir_entries(&path);
    let parent = match path.parent() {
        Some(p) if !p.as_os_str().is_empty() => Some(p.to_string_lossy().to_string()),
        _ => {
            #[cfg(windows)]
            {
                Some(String::new())
            }
            #[cfg(not(windows))]
            {
                None
            }
        }
    };

    Ok(axum::Json(FsBrowseResponse {
        current: path.to_string_lossy().to_string(),
        parent,
        entries,
    }))
}

