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

/// Link de trade salvo pelo jogador (aba Trade). Só aceita o trade oficial do PoE1:
/// https em pathofexile.com ou num subdomínio (www., br., ru....) e caminho /trade/ (o /trade2/ do PoE2 fica de fora).
pub fn link_url(raw: &str) -> Result<Url, String> {
    let raw = raw.trim();
    if raw.is_empty() || raw.len() > 4096 {
        return Err("link".into());
    }
    let url = Url::parse(raw).map_err(|_| "link".to_string())?;
    let host = url.host_str().unwrap_or_default().to_ascii_lowercase();
    let host_ok = host == "pathofexile.com" || host.ends_with(".pathofexile.com");
    if url.scheme() != "https" || !host_ok || !url.path().starts_with("/trade/") || url.username() != "" || url.port().is_some() {
        return Err("link".into());
    }
    Ok(url)
}

pub fn open_link(app: &AppHandle, raw: &str) -> Result<(), String> {
    let url = link_url(raw)?;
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

    #[test]
    fn accepts_only_official_poe1_trade_links() {
        for ok in [
            "https://www.pathofexile.com/trade/search/Covens/AbCdEf123",
            "https://pathofexile.com/trade/search/Standard/xyz",
            "https://br.pathofexile.com/trade/search/Covens/AbC",
            "https://www.pathofexile.com/trade/exchange/Covens/AbC",
            "  https://www.pathofexile.com/trade/search/Hardcore%20Covens/AbC  ",
        ] {
            assert!(link_url(ok).is_ok(), "{ok}");
        }
        for bad in [
            "http://www.pathofexile.com/trade/search/Covens/AbC",
            "https://www.pathofexile.com/trade2/search/poe2/Standard/AbC",
            "https://www.pathofexile.com/forum/view-thread/1",
            "https://pathofexile.com.evil.com/trade/search/x",
            "https://evilpathofexile.com/trade/search/x",
            "https://user@www.pathofexile.com/trade/search/x",
            "https://www.pathofexile.com:8443/trade/search/x",
            "javascript:alert(1)",
            "",
        ] {
            assert!(link_url(bad).is_err(), "{bad}");
        }
    }
}
