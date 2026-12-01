//! Economia: preços do poe.ninja (Path of Exile 1).
//!
//! Só o processo em Rust fala com a rede, e só com o poe.ninja. As respostas ficam em cache
//! por alguns minutos para não pedir de novo a cada troca de aba (o poe.ninja atualiza a cada ~hora).

use serde::{Deserialize, Serialize};
use std::collections::HashMap;
use std::sync::Mutex;
use std::time::{Duration, Instant};

const NINJA: &str = "https://poe.ninja";
/// Os ícones que o poe.ninja informa ("/gen/image/...") são servidos pelo CDN da GGG.
const IMAGE_CDN: &str = "https://web.poecdn.com";
/// O poe.ninja não manda imagem das cartas de adivinhação: todas usam o ícone padrão de carta do jogo.
const DIVINATION_ICON: &str = "https://web.poecdn.com/image/Art/2DItems/Divination/InventoryIcon.png";
const USER_AGENT: &str = concat!("ExileToolbox/", env!("CARGO_PKG_VERSION"));
const CACHE_TTL: Duration = Duration::from_secs(15 * 60);
const LEAGUES_TTL: Duration = Duration::from_secs(60 * 60);

/// Categorias do câmbio do poe.ninja aceitas (lista fechada: nada vai na URL sem estar aqui).
pub const CATEGORIES: &[&str] = &[
    "Currency",
    "Fragment",
    "DivinationCard",
    "Essence",
    "Fossil",
    "Oil",
    "DeliriumOrb",
    "Omen",
    "Tattoo",
];

// ---------------------------------------------------------------- respostas para a interface

#[derive(Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct League {
    pub name: String,
    pub display_name: String,
}

#[derive(Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct Leagues {
    pub list: Vec<League>,
    /// Liga sugerida: a liga temporária de softcore (primeira que não é Standard nem Hardcore).
    pub suggested: String,
}

#[derive(Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct PriceLine {
    pub id: String,
    pub name: String,
    pub image: String,
    /// Valor em Chaos Orb.
    pub chaos: f64,
    /// Variação nos últimos 7 dias, em %.
    pub change: Option<f64>,
    /// Volume negociado (em chaos).
    pub volume: Option<f64>,
    pub spark: Vec<f64>,
}

#[derive(Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct Overview {
    pub league: String,
    pub category: String,
    /// Quantos chaos vale 1 Divine Orb.
    pub divine_chaos: Option<f64>,
    pub lines: Vec<PriceLine>,
    /// Momento da busca (ms desde 1970), para "atualizado há X min".
    pub fetched_at: u64,
}

// ---------------------------------------------------------------- formato do poe.ninja

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
struct IndexState {
    #[serde(default)]
    economy_leagues: Vec<RawLeague>,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
struct RawLeague {
    name: String,
    #[serde(default)]
    display_name: Option<String>,
}

#[derive(Deserialize)]
struct RawOverview {
    #[serde(default)]
    core: Option<RawCore>,
    #[serde(default)]
    lines: Vec<RawLine>,
    #[serde(default)]
    items: Vec<RawItem>,
}

#[derive(Deserialize)]
struct RawCore {
    #[serde(default)]
    rates: HashMap<String, f64>,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
struct RawLine {
    id: String,
    #[serde(default)]
    primary_value: Option<f64>,
    #[serde(default)]
    volume_primary_value: Option<f64>,
    #[serde(default)]
    sparkline: Option<RawSpark>,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
struct RawSpark {
    #[serde(default)]
    total_change: Option<f64>,
    #[serde(default)]
    data: Vec<Option<f64>>,
}

#[derive(Deserialize)]
struct RawItem {
    id: String,
    name: String,
    #[serde(default)]
    image: Option<String>,
}

// ---------------------------------------------------------------- cliente

pub struct Ninja {
    http: reqwest::Client,
    leagues: Mutex<Option<(Instant, Leagues)>>,
    cache: Mutex<HashMap<String, (Instant, Overview)>>,
}

impl Ninja {
    pub fn new() -> Self {
        let http = reqwest::Client::builder()
            .user_agent(USER_AGENT)
            .timeout(Duration::from_secs(20))
            .build()
            .expect("cliente HTTP");
        Self { http, leagues: Mutex::new(None), cache: Mutex::new(HashMap::new()) }
    }

    async fn get<T: for<'de> Deserialize<'de>>(&self, path: &str, query: &[(&str, &str)]) -> Result<T, String> {
        let res = self
            .http
            .get(format!("{NINJA}{path}"))
            .query(query)
            .send()
            .await
            .map_err(|e| format!("net:{e}"))?;
        let status = res.status();
        if !status.is_success() {
            return Err(format!("http:{}", status.as_u16()));
        }
        res.json::<T>().await.map_err(|e| format!("parse:{e}"))
    }

    pub async fn leagues(&self) -> Result<Leagues, String> {
        if let Some((at, l)) = self.leagues.lock().unwrap().as_ref() {
            if at.elapsed() < LEAGUES_TTL {
                return Ok(l.clone());
            }
        }
        let st: IndexState = self.get("/poe1/api/data/index-state", &[]).await?;
        let list: Vec<League> = st
            .economy_leagues
            .into_iter()
            .map(|l| League { display_name: l.display_name.unwrap_or_else(|| l.name.clone()), name: l.name })
            .collect();
        let suggested = list
            .iter()
            .find(|l| !l.name.contains("Hardcore") && !l.name.starts_with("HC ") && l.name != "Standard")
            .or_else(|| list.first())
            .map(|l| l.name.clone())
            .unwrap_or_else(|| "Standard".into());
        let out = Leagues { list, suggested };
        *self.leagues.lock().unwrap() = Some((Instant::now(), out.clone()));
        Ok(out)
    }

    pub async fn overview(&self, league: &str, category: &str, force: bool) -> Result<Overview, String> {
        if !CATEGORIES.contains(&category) {
            return Err("category".into());
        }
        if league.is_empty() || league.len() > 64 {
            return Err("league".into());
        }
        let key = format!("{league}\u{0}{category}");
        if !force {
            if let Some((at, o)) = self.cache.lock().unwrap().get(&key) {
                if at.elapsed() < CACHE_TTL {
                    return Ok(o.clone());
                }
            }
        }
        let raw: RawOverview = self
            .get("/poe1/api/economy/exchange/current/overview", &[("league", league), ("type", category)])
            .await?;

        // `rates.divine` = quantos Divine vale 1 chaos.
        let divine_chaos = raw
            .core
            .as_ref()
            .and_then(|c| c.rates.get("divine").copied())
            .filter(|r| *r > 0.0)
            .map(|r| 1.0 / r);

        let items: HashMap<&str, &RawItem> = raw.items.iter().map(|i| (i.id.as_str(), i)).collect();
        let mut lines: Vec<PriceLine> = raw
            .lines
            .iter()
            .filter_map(|l| {
                let chaos = l.primary_value?;
                let item = items.get(l.id.as_str());
                Some(PriceLine {
                    id: l.id.clone(),
                    name: item.map(|i| i.name.clone()).unwrap_or_else(|| l.id.clone()),
                    image: item
                        .and_then(|i| i.image.as_deref())
                        .filter(|p| p.starts_with('/'))
                        .map(|p| format!("{IMAGE_CDN}{p}"))
                        .unwrap_or_else(|| if category == "DivinationCard" { DIVINATION_ICON.to_string() } else { String::new() }),
                    chaos,
                    change: l.sparkline.as_ref().and_then(|s| s.total_change),
                    volume: l.volume_primary_value,
                    spark: l.sparkline.as_ref().map(|s| s.data.iter().flatten().copied().collect()).unwrap_or_default(),
                })
            })
            .collect();
        lines.sort_by(|a, b| b.chaos.partial_cmp(&a.chaos).unwrap_or(std::cmp::Ordering::Equal));

        let fetched_at = std::time::SystemTime::now()
            .duration_since(std::time::UNIX_EPOCH)
            .map(|d| d.as_millis() as u64)
            .unwrap_or(0);
        let out = Overview { league: league.into(), category: category.into(), divine_chaos, lines, fetched_at };
        self.cache.lock().unwrap().insert(key, (Instant::now(), out.clone()));
        Ok(out)
    }
}
