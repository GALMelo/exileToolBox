mod filter;
mod ninja;
mod trade;

use filter::{FilterDoc, FilterFile, SaveRequest, SaveResult};
use ninja::{Leagues, Ninja, Overview};
use tauri::{AppHandle, Manager, State};

#[tauri::command]
async fn ninja_leagues(ninja: State<'_, Ninja>) -> Result<Leagues, String> {
    ninja.leagues().await
}

#[tauri::command]
async fn ninja_overview(ninja: State<'_, Ninja>, league: String, category: String, force: Option<bool>) -> Result<Overview, String> {
    ninja.overview(&league, &category, force.unwrap_or(false)).await
}

/// Pasta padrão dos filtros: Documentos\My Games\Path of Exile.
#[tauri::command]
fn filter_default_dir(app: AppHandle) -> Result<String, String> {
    let docs = app.path().document_dir().map_err(|e| e.to_string())?;
    Ok(docs.join("My Games").join("Path of Exile").to_string_lossy().into_owned())
}

#[tauri::command]
async fn filter_list(dir: String) -> Result<Vec<FilterFile>, String> {
    tauri::async_runtime::spawn_blocking(move || filter::list(&dir)).await.map_err(|e| e.to_string())?
}

#[tauri::command]
async fn filter_load(path: String) -> Result<FilterDoc, String> {
    tauri::async_runtime::spawn_blocking(move || filter::load(&path)).await.map_err(|e| e.to_string())?
}

#[tauri::command]
async fn filter_save(app: AppHandle, req: SaveRequest) -> Result<SaveResult, String> {
    let backups = app.path().app_data_dir().map_err(|e| e.to_string())?.join("filter-backups");
    tauri::async_runtime::spawn_blocking(move || filter::save(&req, &backups)).await.map_err(|e| e.to_string())?
}

/// Abre a busca no trade oficial (navegador padrão).
#[tauri::command]
fn trade_open(app: AppHandle, league: String, query: serde_json::Value) -> Result<(), String> {
    trade::open(&app, &league, &query)
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .manage(Ninja::new())
        .invoke_handler(tauri::generate_handler![
            ninja_leagues,
            ninja_overview,
            filter_default_dir,
            filter_list,
            filter_load,
            filter_save,
            trade_open
        ])
        .run(tauri::generate_context!())
        .expect("erro ao iniciar o Exile Toolbox");
}
