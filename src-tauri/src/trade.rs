//! Abre uma busca do site oficial de trade da GGG no navegador padrão do jogador.
//!
//! A interface só manda a liga e a consulta (JSON); o endereço é montado aqui e é sempre o do trade oficial.
//! Nada é buscado pelo app: o navegador abre a página e o site faz a busca.

use reqwest::Url;
use tauri::AppHandle;
use tauri_plugin_opener::OpenerExt;

const TRADE: &str = "https://www.pathofexile.com/trade/search/";
const MAX_QUERY: usize = 16 * 1024;

fn valid_league(l: &str) -> bool {
    !l.is_empty() && l.len() <= 64 && l.chars().all(|c| c.is_ascii_alphanumeric() || " -'()".contains(c))
}

pub fn search_url(league: &str, query: &serde_json::Value) -> Result<Url, String> {
    if !valid_league(league) {
        return Err("league".into());
    }
    if !query.is_object() {
        return Err("query".into());
    }
    let q = serde_json::to_string(query).map_err(|e| e.to_string())?;
    if q.len() > MAX_QUERY {
        return Err("query".into());
    }
    let mut url = Url::parse(TRADE).map_err(|e| e.to_string())?;
    url.path_segments_mut().map_err(|_| "url")?.pop_if_empty().push(league);
    url.query_pairs_mut().append_pair("q", &q);
    Ok(url)
}

pub fn open(app: &AppHandle, league: &str, query: &serde_json::Value) -> Result<(), String> {
    let url = search_url(league, query)?;
    app.opener().open_url(url.as_str(), None::<&str>).map_err(|e| e.to_string())
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn builds_official_url() {
        let q = serde_json::json!({ "query": { "status": { "option": "securable" } } });
        let u = search_url("Hardcore Covens", &q).unwrap();
        assert_eq!(u.host_str(), Some("www.pathofexile.com"));
        assert!(u.as_str().starts_with("https://www.pathofexile.com/trade/search/Hardcore%20Covens?q="));
        assert!(search_url("../evil", &q).is_err());
        assert!(search_url("Covens", &serde_json::json!("x")).is_err());
    }
}
