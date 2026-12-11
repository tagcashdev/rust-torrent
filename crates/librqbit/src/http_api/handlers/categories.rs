use axum::extract::{Path, State};
use axum::response::IntoResponse;
use http::StatusCode;
use serde::{Deserialize, Serialize};
use std::path::PathBuf;
use tokio::sync::Mutex;

use super::ApiState;
use crate::api::{Result, TorrentIdOrHash};
use crate::api_error::WithStatusError;

const CATEGORIES_FILE: &str = "categories.json";
static CATEGORIES_LOCK: Mutex<()> = Mutex::const_new(());

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Category {
    pub name: String,
    pub output_folder: String,
}

#[derive(Debug, Deserialize)]
pub struct UpsertCategoryRequest {
    pub old_name: Option<String>,
    pub name: String,
    pub output_folder: String,
}

fn categories_path() -> PathBuf {
    PathBuf::from(CATEGORIES_FILE)
}

fn normalize_path_str(p: &str) -> String {
    let trimmed = p.trim().trim_end_matches(['\\', '/']);
    #[cfg(windows)]
    {
        trimmed.to_lowercase()
    }
    #[cfg(not(windows))]
    {
        trimmed.to_string()
    }
}

fn load_categories_sync() -> Result<Vec<Category>> {
    let path = categories_path();
    if !path.exists() {
        return Ok(Vec::new());
    }
    let content = std::fs::read_to_string(&path)
        .with_status_error(StatusCode::INTERNAL_SERVER_ERROR, "failed to read categories.json")?;
    if content.trim().is_empty() {
        return Ok(Vec::new());
    }
    let mut cats: Vec<Category> = serde_json::from_str(&content)
        .with_status_error(StatusCode::INTERNAL_SERVER_ERROR, "invalid categories.json")?;
    cats.sort_by(|a, b| a.name.to_lowercase().cmp(&b.name.to_lowercase()));
    Ok(cats)
}

fn save_categories_sync(cats: &[Category]) -> Result<()> {
    let path = categories_path();
    let json = serde_json::to_string_pretty(cats)
        .with_status_error(StatusCode::INTERNAL_SERVER_ERROR, "failed to serialize categories")?;
    std::fs::write(&path, json)
        .with_status_error(StatusCode::INTERNAL_SERVER_ERROR, "failed to write categories.json")
}

pub async fn h_categories_list() -> Result<impl IntoResponse> {
    let _guard = CATEGORIES_LOCK.lock().await;
    let cats = load_categories_sync()?;
    Ok(axum::Json(cats))
}

pub async fn h_categories_upsert(
    State(state): State<ApiState>,
    axum::Json(payload): axum::Json<UpsertCategoryRequest>,
) -> Result<impl IntoResponse> {
    let name = payload.name.trim().to_string();
    let output_folder = payload.output_folder.trim().to_string();
    if name.is_empty() || output_folder.is_empty() {
        return Err(anyhow::anyhow!("name and output_folder are required"))
            .with_status_error(StatusCode::BAD_REQUEST, "name and output_folder are required");
    }

    let lookup_name = payload
        .old_name
        .as_deref()
        .map(str::trim)
        .filter(|s| !s.is_empty())
        .unwrap_or(&name);

    let (cats, old_folder_to_move) = {
        let _guard = CATEGORIES_LOCK.lock().await;
        let mut cats = load_categories_sync()?;
        let mut old_folder: Option<String> = None;

        if let Some(existing) = cats
            .iter_mut()
            .find(|c| c.name.eq_ignore_ascii_case(lookup_name))
        {
            if normalize_path_str(&existing.output_folder) != normalize_path_str(&output_folder) {
                old_folder = Some(existing.output_folder.clone());
            }
            existing.name = name;
            existing.output_folder = output_folder.clone();
        } else {
            cats.push(Category {
                name,
                output_folder: output_folder.clone(),
            });
        }
        cats.sort_by(|a, b| a.name.to_lowercase().cmp(&b.name.to_lowercase()));
        save_categories_sync(&cats)?;
        (cats, old_folder)
    };

    if let Some(old_folder) = old_folder_to_move {
        let old_norm = normalize_path_str(&old_folder);
        let matching_ids: Vec<usize> = state.api.session().with_torrents(|torrents| {
            torrents
                .filter(|(_, handle)| {
                    let t_folder = handle.shared().options.output_folder.to_string_lossy();
                    normalize_path_str(&t_folder) == old_norm
                })
                .map(|(id, _)| id)
                .collect()
        });

        for id in matching_ids {
            super::torrents::move_torrent_internal(
                &state,
                TorrentIdOrHash::Id(id),
                output_folder.clone(),
            )
            .await?;
        }
    }

    Ok(axum::Json(cats))
}

pub async fn h_categories_delete(Path(name): Path<String>) -> Result<impl IntoResponse> {
    let _guard = CATEGORIES_LOCK.lock().await;
    let mut cats = load_categories_sync()?;
    cats.retain(|c| !c.name.eq_ignore_ascii_case(name.trim()));
    save_categories_sync(&cats)?;
    Ok(axum::Json(cats))
}
