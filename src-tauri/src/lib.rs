mod filter;
mod hotkey;
mod ninja;
mod trade;

use filter::{FilterDoc, FilterFile, SaveRequest, SaveResult};
use ninja::{Leagues, Ninja, Overview};
use tauri::menu::{Menu, MenuItem};
use tauri::tray::{MouseButton, MouseButtonState, TrayIconBuilder, TrayIconEvent};
use tauri::{AppHandle, Manager, State, WindowEvent, Wry};

/// Itens do menu da bandeja (os textos mudam com o idioma da interface).
struct TrayItems {
    open: MenuItem<Wry>,
    quit: MenuItem<Wry>,
}

const TRAY_ID: &str = "main";

/// Mostra e foca a janela principal (estava escondida na bandeja ou minimizada).
fn show_main(app: &AppHandle) {
    if let Some(w) = app.get_webview_window("main") {
        let _ = w.unminimize();
        let _ = w.show();
        let _ = w.set_focus();
    }
}

/// Textos do menu da bandeja no idioma escolhido (chamado pela interface ao abrir e ao trocar de idioma).
#[tauri::command]
fn tray_labels(app: AppHandle, items: State<'_, TrayItems>, open: String, quit: String, tooltip: String) -> Result<(), String> {
    items.open.set_text(open).map_err(|e| e.to_string())?;
    items.quit.set_text(quit).map_err(|e| e.to_string())?;
    if let Some(tray) = app.tray_by_id(TRAY_ID) {
        tray.set_tooltip(Some(tooltip)).map_err(|e| e.to_string())?;
    }
    Ok(())
}

#[tauri::command]
async fn ninja_leagues(ninja: State<'_, Ninja>) -> Result<Leagues, String> {
    ninja.leagues().await
}

#[tauri::command]
async fn ninja_overview(ninja: State<'_, Ninja>, league: String, category: String, force: Option<bool>) -> Result<Overview, String> {
    ninja.overview(&league, &category, force.unwrap_or(false)).await
}

/// Pasta padrão dos filtros: Documentos\My Games\Path of Exile.
#[cfg(not(target_os = "linux"))]
#[tauri::command]
fn filter_default_dir(app: AppHandle) -> Result<String, String> {
    let docs = app.path().document_dir().map_err(|e| e.to_string())?;
    Ok(docs.join("My Games").join("Path of Exile").to_string_lossy().into_owned())
}

/// No Linux o PoE roda pelo Steam (Proton) ou pelo Wine/Lutris: a pasta fica dentro do "prefixo".
/// Devolve a primeira que existir (ou a do Steam, a mais comum). O jogador pode trocar na tela de Filtros.
#[cfg(target_os = "linux")]
#[tauri::command]
fn filter_default_dir(app: AppHandle) -> Result<String, String> {
    let home = app.path().home_dir().map_err(|e| e.to_string())?;
    let user = std::env::var("USER").unwrap_or_default();
    let candidates = filter::linux_dir_candidates(&home, &user);
    let found = candidates.iter().find(|p| p.is_dir()).or(candidates.first());
    Ok(found.map(|p| p.to_string_lossy().into_owned()).unwrap_or_default())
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

/// Abre um link de trade salvo na aba Trade (só o trade oficial do PoE1; ver trade::link_url).
#[tauri::command]
fn trade_open_link(app: AppHandle, url: String) -> Result<(), String> {
    trade::open_link(&app, &url)
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    let builder = tauri::Builder::default()
        // Abrir o app de novo (com ele escondido na bandeja) só mostra a janela que já existe.
        // Precisa ser o primeiro plugin.
        .plugin(tauri_plugin_single_instance::init(|app, _args, _cwd| show_main(app)))
        .plugin(tauri_plugin_opener::init())
        .manage(Ninja::new());
    // Atalho para abrir/esconder a janela (só no Windows; só com o PoE1 ou o app em foco).
    #[cfg(windows)]
    let builder = builder.plugin(hotkey::plugin());
    builder
        .setup(|app| {
            #[cfg(windows)]
            hotkey::start(app.handle());
            // Ícone na bandeja: clique esquerdo abre a janela; menu com Abrir e Sair (Sair encerra de vez).
            let open = MenuItem::with_id(app, "open", "Abrir Exile Toolbox", true, None::<&str>)?;
            let quit = MenuItem::with_id(app, "quit", "Sair", true, None::<&str>)?;
            let menu = Menu::with_items(app, &[&open, &quit])?;
            let mut tray = TrayIconBuilder::with_id(TRAY_ID)
                .tooltip("Exile Toolbox")
                .menu(&menu)
                .show_menu_on_left_click(false)
                .on_menu_event(|app, event| match event.id.as_ref() {
                    "open" => show_main(app),
                    "quit" => app.exit(0),
                    _ => {}
                })
                .on_tray_icon_event(|tray, event| {
                    if let TrayIconEvent::Click { button: MouseButton::Left, button_state: MouseButtonState::Up, .. } = event {
                        show_main(tray.app_handle());
                    }
                });
            if let Some(icon) = app.default_window_icon() {
                tray = tray.icon(icon.clone());
            }
            tray.build(app)?;
            app.manage(TrayItems { open, quit });
            Ok(())
        })
        // Fechar a janela (X) só esconde: o app continua na bandeja até "Sair".
        .on_window_event(|window, event| {
            if let WindowEvent::CloseRequested { api, .. } = event {
                if window.label() == "main" {
                    api.prevent_close();
                    let _ = window.hide();
                }
            }
        })
        .invoke_handler(tauri::generate_handler![
            ninja_leagues,
            ninja_overview,
            filter_default_dir,
            filter_list,
            filter_load,
            filter_save,
            trade_open,
            trade_open_link,
            tray_labels,
            hotkey::hotkey_set
        ])
        .run(tauri::generate_context!())
        .expect("erro ao iniciar o Exile Toolbox");
}
