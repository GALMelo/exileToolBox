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

/// De qual API do poe.ninja vem a categoria: o câmbio (moedas e afins) ou os anúncios do stash (itens).
#[derive(Clone, Copy, PartialEq, Debug)]
pub enum Api {
    Exchange,
    Stash,
}

/// Categorias aceitas (lista fechada: nada vai na URL sem estar aqui), com a API de cada uma.
/// A mesma lista está em src/app/core/ninja.service.ts.
pub const CATEGORIES: &[(&str, Api)] = &[
    // Geral
    ("Currency", Api::Exchange),
    ("Fragment", Api::Exchange),
    ("Wombgift", Api::Stash),
    ("Runegraft", Api::Exchange),
    ("AllflameEmber", Api::Exchange),
    ("Corpse", Api::Stash),
    ("Viscera", Api::Stash),
    ("Tattoo", Api::Exchange),
    ("Omen", Api::Exchange),
    ("Ducat", Api::Exchange),
    ("EnshroudingCrystal", Api::Exchange),
    ("DivinationCard", Api::Exchange),
    ("Artifact", Api::Exchange),
    ("Oil", Api::Exchange),
    // Equipamentos e gemas
    ("UniqueWeapon", Api::Stash),
    ("UniqueArmour", Api::Stash),
    ("UniqueAccessory", Api::Stash),
    ("UniqueFlask", Api::Stash),
    ("UniqueJewel", Api::Stash),
    ("ForbiddenJewel", Api::Stash),
    ("ShrineBelt", Api::Stash),
    ("UniqueTincture", Api::Stash),
    ("UniqueRelic", Api::Stash),
    ("SkillGem", Api::Stash),
    ("ImbuedGem", Api::Stash),
    ("ClusterJewel", Api::Stash),
    // Craft
    ("BaseType", Api::Stash),
    ("Flask", Api::Stash),
    ("Fossil", Api::Exchange),
    ("Resonator", Api::Exchange),
    ("Beast", Api::Stash),
    ("Essence", Api::Exchange),
    ("DeliriumOrb", Api::Exchange),
];

pub fn api_of(category: &str) -> Option<Api> {
    CATEGORIES.iter().find(|(c, _)| *c == category).map(|(_, a)| *a)
}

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
    /// Volume negociado (em chaos), no câmbio.
    pub volume: Option<f64>,
    pub spark: Vec<f64>,
    /// Itens do stash: quantos anúncios, variante ("6L", "Shaper", "1/20"...), base, nível/qualidade da gema,
    /// corrompido, links e nível (do item ou exigido).
    #[serde(skip_serializing_if = "Option::is_none")]
    pub listings: Option<f64>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub variant: Option<String>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub base_type: Option<String>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub gem_level: Option<f64>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub gem_quality: Option<f64>,
    #[serde(skip_serializing_if = "std::ops::Not::not")]
    pub corrupted: bool,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub links: Option<f64>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub level: Option<f64>,
}

#[derive(Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct Overview {
    pub league: String,
    pub category: String,
    /// "exchange" (câmbio: volume) ou "stash" (anúncios: quantidade de anúncios).
    pub kind: &'static str,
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

/// Resposta dos anúncios do stash (/economy/stash/current/item/overview). Os campos que não usamos (mods, textos...)
/// são ignorados na leitura.
#[derive(Deserialize)]
struct RawStash {
    #[serde(default)]
    lines: Vec<RawStashLine>,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
struct RawStashLine {
    id: serde_json::Value,
    name: String,
    #[serde(default)]
    icon: Option<String>,
    #[serde(default)]
    base_type: Option<String>,
    #[serde(default)]
    variant: Option<String>,
    #[serde(default)]
    level_required: Option<f64>,
    #[serde(default)]
    gem_level: Option<f64>,
    #[serde(default)]
    gem_quality: Option<f64>,
    #[serde(default)]
    corrupted: Option<bool>,
    #[serde(default)]
    links: Option<f64>,
    #[serde(default)]
    chaos_value: Option<f64>,
    #[serde(default)]
    listing_count: Option<f64>,
    #[serde(default)]
    spark_line: Option<RawSpark>,
}

/// Só ícones do CDN da GGG (a CSP da interface também só aceita esse host).
fn cdn_icon(url: Option<&str>) -> String {
    match url {
        Some(u) if u.starts_with(IMAGE_CDN) => u.to_string(),
        Some(u) if u.starts_with('/') => format!("{IMAGE_CDN}{u}"),
        _ => String::new(),
    }
}

fn stash_lines(raw: RawStash) -> Vec<PriceLine> {
    raw.lines
        .into_iter()
        .filter_map(|l| {
            let chaos = l.chaos_value?;
            let id = match &l.id {
                serde_json::Value::String(s) => s.clone(),
                v => v.to_string(),
            };
            Some(PriceLine {
                id,
                image: cdn_icon(l.icon.as_deref()),
                name: l.name,
                chaos,
                change: l.spark_line.as_ref().and_then(|s| s.total_change),
                volume: None,
                spark: Vec::new(),
                listings: l.listing_count,
                variant: l.variant.filter(|v| !v.is_empty()),
                base_type: l.base_type.filter(|v| !v.is_empty()),
                gem_level: l.gem_level,
                gem_quality: l.gem_quality,
                corrupted: l.corrupted.unwrap_or(false),
                links: l.links,
                level: l.level_required,
            })
        })
        .collect()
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
        let Some(api) = api_of(category) else {
            return Err("category".into());
        };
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
        let query = [("league", league), ("type", category)];
        if api == Api::Stash {
            let raw: RawStash = self.get("/poe1/api/economy/stash/current/item/overview", &query).await?;
            let mut lines = stash_lines(raw);
            lines.sort_by(|a, b| b.chaos.partial_cmp(&a.chaos).unwrap_or(std::cmp::Ordering::Equal));
            let out = Overview {
                league: league.into(),
                category: category.into(),
                kind: "stash",
                divine_chaos: None,
                lines,
                fetched_at: now_ms(),
            };
            self.cache.lock().unwrap().insert(key, (Instant::now(), out.clone()));
            return Ok(out);
        }
        let raw: RawOverview = self.get("/poe1/api/economy/exchange/current/overview", &query).await?;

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
                    listings: None,
                    variant: None,
                    base_type: None,
                    gem_level: None,
                    gem_quality: None,
                    corrupted: false,
                    links: None,
                    level: None,
                })
            })
            .collect();
        lines.sort_by(|a, b| b.chaos.partial_cmp(&a.chaos).unwrap_or(std::cmp::Ordering::Equal));

        let out = Overview {
            league: league.into(),
            category: category.into(),
            kind: "exchange",
            divine_chaos,
            lines,
            fetched_at: now_ms(),
        };
        self.cache.lock().unwrap().insert(key, (Instant::now(), out.clone()));
        Ok(out)
    }
}

fn now_ms() -> u64 {
    std::time::SystemTime::now()
        .duration_since(std::time::UNIX_EPOCH)
        .map(|d| d.as_millis() as u64)
        .unwrap_or(0)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn categorias_fechadas() {
        assert_eq!(api_of("Currency"), Some(Api::Exchange));
        assert_eq!(api_of("SkillGem"), Some(Api::Stash));
        assert_eq!(api_of("Beast"), Some(Api::Stash));
        assert_eq!(api_of("../x"), None);
        let mut names: Vec<&str> = CATEGORIES.iter().map(|(c, _)| *c).collect();
        names.sort();
        names.dedup();
        assert_eq!(names.len(), CATEGORIES.len(), "categoria repetida");
    }

    #[test]
    fn le_linhas_do_stash() {
        let json = r#"{"lines":[
          {"id":96466,"name":"Awakened Enhance Support","icon":"https://web.poecdn.com/gen/image/x.png","variant":"1/20",
           "gemLevel":1,"gemQuality":20,"corrupted":true,"chaosValue":212673,"listingCount":1,
           "sparkLine":{"totalChange":0,"data":[null,0]},"explicitModifiers":[{"text":"x","optional":false}]},
          {"id":1,"name":"Sem preço"},
          {"id":2,"name":"Ícone de fora","icon":"https://exemplo.com/a.png","chaosValue":5,"links":6}
        ]}"#;
        let raw: RawStash = serde_json::from_str(json).unwrap();
        let l = stash_lines(raw);
        assert_eq!(l.len(), 2);
        assert_eq!(l[0].id, "96466");
        assert_eq!(l[0].gem_quality, Some(20.0));
        assert!(l[0].corrupted);
        assert_eq!(l[0].listings, Some(1.0));
        assert!(l[0].image.starts_with("https://web.poecdn.com/"));
        assert_eq!(l[1].image, "", "ícone de outro host fica de fora");
        assert_eq!(l[1].links, Some(6.0));
    }
}
