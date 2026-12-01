//! Atalho de teclado para abrir/esconder a janela (padrão Ctrl+Espaço; o jogador troca em Configurações).
//!
//! Regra do projeto: atalhos só valem com o PoE1 em foco. Por isso o atalho NÃO fica registrado o tempo todo:
//! uma thread olha a janela em primeiro plano e só registra o atalho enquanto ela for o Path of Exile 1
//! (classe "POEWindowClass" e título exato "Path of Exile", o que deixa o PoE2 de fora) ou o próprio app
//! (para fechar a janela com o mesmo atalho). Fora disso, a combinação continua livre para os outros programas.
//! Uma tecla = uma ação: o atalho só mostra ou esconde a janela do app; nada é enviado ao jogo.
//! Só no Windows; nos outros sistemas os comandos respondem "unsupported".

#[cfg(windows)]
mod imp {
    use std::str::FromStr;
    use std::sync::Mutex;
    use std::time::Duration;

    use tauri::{AppHandle, Manager, Runtime};
    use tauri_plugin_global_shortcut::{GlobalShortcutExt, Shortcut, ShortcutState};
    use windows_sys::Win32::UI::WindowsAndMessaging::{GetClassNameW, GetForegroundWindow, GetWindowTextW};

    /// Atalho escolhido e se ele está registrado agora.
    #[derive(Default)]
    pub struct Hotkey {
        state: Mutex<(Option<Shortcut>, bool)>,
    }

    pub fn plugin<R: Runtime>() -> tauri::plugin::TauriPlugin<R> {
        tauri_plugin_global_shortcut::Builder::new()
            .with_handler(|app, _shortcut, event| {
                if event.state() == ShortcutState::Pressed {
                    toggle(app);
                }
            })
            .build()
    }

    /// Mostra a janela; se ela já está na frente, esconde (volta para o jogo).
    fn toggle<R: Runtime>(app: &AppHandle<R>) {
        let Some(w) = app.get_webview_window("main") else { return };
        let visible = w.is_visible().unwrap_or(false);
        let focused = w.is_focused().unwrap_or(false);
        let minimized = w.is_minimized().unwrap_or(false);
        if visible && focused && !minimized {
            let _ = w.hide();
        } else {
            let _ = w.unminimize();
            let _ = w.show();
            let _ = w.set_focus();
        }
    }

    fn window_text(h: windows_sys::Win32::Foundation::HWND, class: bool) -> String {
        let mut buf = [0u16; 256];
        // SAFETY: buffer válido com o tamanho informado; h veio de GetForegroundWindow.
        let n = unsafe {
            if class {
                GetClassNameW(h, buf.as_mut_ptr(), buf.len() as i32)
            } else {
                GetWindowTextW(h, buf.as_mut_ptr(), buf.len() as i32)
            }
        };
        String::from_utf16_lossy(&buf[..n.max(0) as usize])
    }

    /// A janela em primeiro plano é o PoE1 ou o próprio app?
    fn foreground_allowed<R: Runtime>(app: &AppHandle<R>) -> bool {
        // SAFETY: chamada sem argumentos; devolve nulo quando não há janela em foco.
        let h = unsafe { GetForegroundWindow() };
        if h.is_null() {
            return false;
        }
        if let Some(w) = app.get_webview_window("main") {
            if w.hwnd().map(|own| own.0 as usize == h as usize).unwrap_or(false) {
                return true;
            }
        }
        window_text(h, true) == "POEWindowClass" && window_text(h, false) == "Path of Exile"
    }

    /// Registra ou tira o atalho conforme a janela em foco.
    fn sync<R: Runtime>(app: &AppHandle<R>) {
        let hk = app.state::<Hotkey>();
        let mut st = hk.state.lock().unwrap();
        let Some(sc) = st.0 else { return };
        let allowed = foreground_allowed(app);
        if allowed && !st.1 {
            st.1 = app.global_shortcut().register(sc).is_ok();
        } else if !allowed && st.1 {
            let _ = app.global_shortcut().unregister(sc);
            st.1 = false;
        }
    }

    /// Começa a olhar a janela em foco (a cada 150 ms).
    pub fn start<R: Runtime>(app: &AppHandle<R>) {
        app.manage(Hotkey::default());
        let app = app.clone();
        std::thread::spawn(move || loop {
            std::thread::sleep(Duration::from_millis(150));
            sync(&app);
        });
    }

    /// Troca o atalho (`None` = desligado). Erros: "invalid" (combinação inválida) e "in_use"
    /// (outro programa já usa essa combinação).
    pub fn set<R: Runtime>(app: &AppHandle<R>, accel: Option<String>) -> Result<(), String> {
        let new = match accel.as_deref().map(str::trim).filter(|s| !s.is_empty()) {
            Some(s) => Some(Shortcut::from_str(s).map_err(|_| "invalid".to_string())?),
            None => None,
        };
        let hk = app.state::<Hotkey>();
        let mut st = hk.state.lock().unwrap();
        if let (Some(old), true) = (st.0, st.1) {
            let _ = app.global_shortcut().unregister(old);
        }
        *st = (None, false);
        if let Some(sc) = new {
            // Testa se a combinação está livre (outro programa pode já ter registrado).
            app.global_shortcut().register(sc).map_err(|_| "in_use".to_string())?;
            let _ = app.global_shortcut().unregister(sc);
            st.0 = Some(sc);
        }
        drop(st);
        sync(app);
        Ok(())
    }
}

#[cfg(windows)]
pub use imp::{plugin, start};

/// Troca o atalho de abrir a janela (`accel` vazio ou nulo = desligado).
#[tauri::command]
pub fn hotkey_set(app: tauri::AppHandle, accel: Option<String>) -> Result<(), String> {
    #[cfg(windows)]
    return imp::set(&app, accel);
    #[cfg(not(windows))]
    {
        let _ = (app, accel);
        Err("unsupported".into())
    }
}

#[cfg(all(test, windows))]
mod tests {
    use std::str::FromStr;
    use tauri_plugin_global_shortcut::Shortcut;

    /// Combinações no formato que a interface gera (KeyboardEvent.code) são aceitas pelo plugin.
    #[test]
    fn parses_ui_format() {
        for s in ["Control+Space", "Control+Shift+KeyA", "Alt+Digit1", "F2", "Control+F12", "Shift+Backquote", "Control+ArrowUp", "Alt+Numpad5"] {
            assert!(Shortcut::from_str(s).is_ok(), "{s}");
        }
        assert!(Shortcut::from_str("Control+Banana").is_err());
    }
}
