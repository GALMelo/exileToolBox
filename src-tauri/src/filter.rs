//! Filtros de itens (.filter) do Path of Exile 1, com foco nos filtros do NeverSink/FilterBlade.
//!
//! Leitura: o arquivo é dividido em linhas (o fim de linha original é preservado) e em blocos
//! `Show`/`Hide`/`Minimal`, inclusive os desativados (`#Show`, linhas com `#`). As etiquetas do NeverSink
//! (`$type->x $tier->y`) e os marcadores `# !! Waypoint ... : "título" : "categoria"` organizam as seções.
//!
//! Gravação: só os blocos alterados são reescritos; todo o resto do arquivo fica idêntico. O app nunca grava
//! por cima de um filtro original: o jogador cria uma cópia com o nome que quiser (a primeira linha marca o
//! arquivo como cópia do app) e só as cópias podem ser salvas por cima, sempre com backup da versão anterior
//! na pasta de dados do app. Nada é enviado ao jogo.

use serde::{Deserialize, Serialize};
use std::collections::hash_map::DefaultHasher;
use std::fs;
use std::hash::{Hash, Hasher};
use std::path::{Path, PathBuf};

/// Cópias antigas (antes do nome escolhido pelo jogador) terminavam com este sufixo.
const COPY_SUFFIX: &str = " (Exile Companion)";
/// Primeira linha das cópias criadas pelo app: "# Exile Toolbox copy of: <filtro de origem>".
const COPY_MARKER: &str = "# Exile Toolbox copy of: ";
const HL_BEGIN: &str = "#=== Exile Toolbox highlights - BEGIN (managed by the app) ===";
const HL_END: &str = "#=== Exile Toolbox highlights - END ===";
const HL_TYPE: &str = "exiletoolbox";
/// Marcas do nome antigo do app (Exile Companion): ainda reconhecidas; ao salvar, viram as novas.
const OLD_COPY_MARKER: &str = "# Exile Companion copy of: ";
const OLD_HL_BEGIN: &str = "#=== Exile Companion highlights - BEGIN (managed by the app) ===";
const OLD_HL_END: &str = "#=== Exile Companion highlights - END ===";
const OLD_HL_TYPE: &str = "exilecompanion";

/// Origem de uma cópia do app pela primeira linha (marca nova ou antiga).
fn copy_origin(first_line: &str) -> Option<&str> {
    first_line.strip_prefix(COPY_MARKER).or_else(|| first_line.strip_prefix(OLD_COPY_MARKER))
}
const MAX_BACKUPS: usize = 30;

// ---------------------------------------------------------------- modelo

#[derive(Clone, Debug, Default, Serialize, Deserialize, PartialEq)]
#[serde(rename_all = "camelCase")]
pub struct Sound {
    /// Número (1–16) ou nome do som do jogo (ShAlchemy...).
    pub id: String,
    pub volume: Option<u32>,
    pub positional: bool,
}

#[derive(Clone, Debug, Default, Serialize, Deserialize, PartialEq)]
#[serde(rename_all = "camelCase")]
pub struct Effect {
    /// Cor do feixe (Red, Blue...) ou "None".
    pub color: String,
    pub temp: bool,
}

#[derive(Clone, Debug, Default, Serialize, Deserialize, PartialEq)]
#[serde(rename_all = "camelCase")]
pub struct Icon {
    /// 0 = grande, 1 = médio, 2 = pequeno, -1 = desligado.
    pub size: i8,
    pub color: String,
    pub shape: String,
}

/// O visual de um bloco. `None` = a linha não existe no bloco.
#[derive(Clone, Debug, Default, Serialize, Deserialize, PartialEq)]
#[serde(rename_all = "camelCase")]
pub struct Style {
    pub font_size: Option<u32>,
    pub text_color: Option<[u8; 4]>,
    pub border_color: Option<[u8; 4]>,
    pub background_color: Option<[u8; 4]>,
    pub sound: Option<Sound>,
    pub effect: Option<Effect>,
    pub icon: Option<Icon>,
}

#[derive(Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct Section {
    pub id: String,
    pub title: String,
    pub category: String,
}

#[derive(Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct Block {
    pub id: usize,
    /// Índice da seção (waypoint) em `FilterDoc.sections`.
    pub section: usize,
    /// "Show", "Hide" ou "Minimal".
    pub visibility: String,
    /// false = bloco comentado (#Show).
    pub enabled: bool,
    pub type_tag: String,
    pub tier_tag: String,
    /// Comentário do cabeçalho, sem as etiquetas.
    pub comment: String,
    pub classes: Vec<String>,
    pub base_types: Vec<String>,
    /// Linhas de condição (tudo que não é visual), como estão no arquivo.
    pub conditions: Vec<String>,
    pub style: Style,
}

#[derive(Clone, Debug, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Highlight {
    pub base_type: String,
    pub style: Style,
}

#[derive(Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct FilterDoc {
    pub path: String,
    pub name: String,
    /// Cópia criada pelo app (pode ser salva por cima). Originais só geram cópias.
    pub is_copy: bool,
    /// Nome do filtro de origem, quando é cópia.
    pub copy_of: Option<String>,
    /// Assinatura do conteúdo lido: a gravação recusa se o arquivo mudou no disco desde então.
    pub hash: String,
    pub sections: Vec<Section>,
    pub blocks: Vec<Block>,
    pub highlights: Vec<Highlight>,
}

#[derive(Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct FilterFile {
    pub name: String,
    pub path: String,
    pub size: u64,
    pub modified: u64,
    pub is_copy: bool,
    /// Filtro de origem, quando é cópia do app.
    pub copy_of: Option<String>,
}

#[derive(Clone, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct BlockEdit {
    pub id: usize,
    pub visibility: String,
    pub enabled: bool,
    pub style: Style,
}

#[derive(Clone, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct SaveRequest {
    pub path: String,
    pub hash: String,
    pub edits: Vec<BlockEdit>,
    pub highlights: Vec<Highlight>,
    /// Com nome: cria uma cópia nova na mesma pasta. Sem nome: salva por cima (só se o arquivo é uma cópia do app).
    #[serde(default)]
    pub new_name: Option<String>,
}

#[derive(Clone, Debug, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct SaveResult {
    pub path: String,
    pub backup: Option<String>,
}

// ---------------------------------------------------------------- arquivo em linhas

/// Uma linha com o fim de linha original ("\r\n", "\n" ou nada na última).
struct Line {
    text: String,
    eol: String,
}

fn split_lines(src: &str) -> Vec<Line> {
    let mut out = Vec::new();
    let mut rest = src;
    while !rest.is_empty() {
        match rest.find('\n') {
            Some(i) => {
                let (body, eol) = if i > 0 && rest.as_bytes()[i - 1] == b'\r' { (&rest[..i - 1], "\r\n") } else { (&rest[..i], "\n") };
                out.push(Line { text: body.to_string(), eol: eol.to_string() });
                rest = &rest[i + 1..];
            }
            None => {
                out.push(Line { text: rest.to_string(), eol: String::new() });
                rest = "";
            }
        }
    }
    out
}

fn join_lines(lines: &[Line]) -> String {
    let mut s = String::with_capacity(lines.iter().map(|l| l.text.len() + 2).sum());
    for l in lines {
        s.push_str(&l.text);
        s.push_str(&l.eol);
    }
    s
}

fn hash_of(src: &str) -> String {
    let mut h = DefaultHasher::new();
    src.hash(&mut h);
    format!("{:016x}", h.finish())
}

/// Separa uma linha em palavras, respeitando aspas e parando no primeiro `#` fora de aspas.
fn tokens(s: &str) -> Vec<String> {
    let mut out = Vec::new();
    let mut cur = String::new();
    let mut quoted = false;
    let mut has = false;
    for c in s.chars() {
        match c {
            '"' => {
                quoted = !quoted;
                has = true;
            }
            '#' if !quoted => break,
            c if c.is_whitespace() && !quoted => {
                if has {
                    out.push(std::mem::take(&mut cur));
                    has = false;
                }
            }
            c => {
                cur.push(c);
                has = true;
            }
        }
    }
    if has {
        out.push(cur);
    }
    out
}

fn is_operator(t: &str) -> bool {
    matches!(t, "==" | "=" | "!=" | "!" | "<" | ">" | "<=" | ">=")
}

/// Cabeçalho de bloco: devolve (ativado, visibilidade, comentário) se a linha abre um bloco.
fn block_header(text: &str) -> Option<(bool, String, String)> {
    let (enabled, rest) = match text.strip_prefix('#') {
        Some(r) => (false, r),
        None => (true, text),
    };
    for kw in ["Show", "Hide", "Minimal"] {
        if let Some(after) = rest.strip_prefix(kw) {
            if after.is_empty() || after.starts_with(char::is_whitespace) || after.starts_with('#') {
                let comment = after.find('#').map(|i| after[i + 1..].trim().to_string()).unwrap_or_default();
                return Some((enabled, kw.to_string(), comment));
            }
        }
    }
    None
}

/// Linha de corpo de bloco (com tab/espaço no início; nos blocos desativados, depois do `#`).
fn body_line(text: &str, enabled: bool) -> Option<&str> {
    let t = if enabled { text } else { text.strip_prefix('#')? };
    if t.starts_with(char::is_whitespace) && !t.trim().is_empty() {
        Some(t.trim())
    } else {
        None
    }
}

fn tag(comment: &str, key: &str) -> String {
    comment
        .split_whitespace()
        .find_map(|w| w.strip_prefix(key))
        .unwrap_or_default()
        .to_string()
}

fn color(args: &[String]) -> Option<[u8; 4]> {
    let n: Vec<u8> = args.iter().take(4).filter_map(|a| a.parse::<u8>().ok()).collect();
    match n.len() {
        3 => Some([n[0], n[1], n[2], 255]),
        4 => Some([n[0], n[1], n[2], n[3]]),
        _ => None,
    }
}

/// Lê uma linha visual para dentro de `style`. Devolve false se a linha não é visual (é condição).
fn read_style_line(style: &mut Style, line: &str) -> bool {
    let t = tokens(line);
    let Some(key) = t.first() else { return false };
    let args = &t[1..];
    match key.as_str() {
        "SetFontSize" => style.font_size = args.first().and_then(|a| a.parse().ok()),
        "SetTextColor" => style.text_color = color(args),
        "SetBorderColor" => style.border_color = color(args),
        "SetBackgroundColor" => style.background_color = color(args),
        "PlayAlertSound" | "PlayAlertSoundPositional" => {
            style.sound = args.first().map(|id| Sound {
                id: id.clone(),
                volume: args.get(1).and_then(|v| v.parse().ok()),
                positional: key == "PlayAlertSoundPositional",
            })
        }
        "PlayEffect" => {
            style.effect = args.first().map(|c| Effect { color: c.clone(), temp: args.iter().any(|a| a == "Temp") })
        }
        "MinimapIcon" => {
            let size: i8 = args.first().and_then(|s| s.parse().ok()).unwrap_or(-1);
            style.icon = Some(Icon {
                size,
                color: args.get(1).cloned().unwrap_or_default(),
                shape: args.get(2).cloned().unwrap_or_default(),
            })
        }
        _ => return false,
    }
    true
}

const STYLE_KEYS: &[&str] = &[
    "SetFontSize",
    "SetTextColor",
    "SetBorderColor",
    "SetBackgroundColor",
    "PlayAlertSound",
    "PlayAlertSoundPositional",
    "PlayEffect",
    "MinimapIcon",
];

fn is_style_line(line: &str) -> bool {
    line.split_whitespace().next().is_some_and(|k| STYLE_KEYS.contains(&k))
}

fn safe_word(s: &str) -> String {
    s.chars().filter(|c| c.is_ascii_alphanumeric()).collect()
}

/// As linhas visuais de um estilo, já no formato do filtro (sem tab).
fn style_lines(s: &Style) -> Vec<String> {
    let c = |k: &str, v: &[u8; 4]| format!("{k} {} {} {} {}", v[0], v[1], v[2], v[3]);
    let mut out = Vec::new();
    if let Some(f) = s.font_size {
        out.push(format!("SetFontSize {}", f.clamp(1, 45)));
    }
    if let Some(v) = &s.text_color {
        out.push(c("SetTextColor", v));
    }
    if let Some(v) = &s.border_color {
        out.push(c("SetBorderColor", v));
    }
    if let Some(v) = &s.background_color {
        out.push(c("SetBackgroundColor", v));
    }
    if let Some(snd) = &s.sound {
        let key = if snd.positional { "PlayAlertSoundPositional" } else { "PlayAlertSound" };
        let id = safe_word(&snd.id);
        if !id.is_empty() {
            match snd.volume {
                Some(v) => out.push(format!("{key} {id} {}", v.min(300))),
                None => out.push(format!("{key} {id}")),
            }
        }
    }
    if let Some(e) = &s.effect {
        let col = safe_word(&e.color);
        if !col.is_empty() {
            out.push(if e.temp && col != "None" { format!("PlayEffect {col} Temp") } else { format!("PlayEffect {col}") });
        }
    }
    if let Some(i) = &s.icon {
        if i.size < 0 {
            out.push("MinimapIcon -1".into());
        } else {
            let (col, shape) = (safe_word(&i.color), safe_word(&i.shape));
            if !col.is_empty() && !shape.is_empty() {
                out.push(format!("MinimapIcon {} {col} {shape}", i.size.min(2)));
            }
        }
    }
    out
}

// ---------------------------------------------------------------- leitura

struct RawBlock {
    start: usize,
    /// Exclusivo.
    end: usize,
    block: Block,
}

struct Parsed {
    sections: Vec<Section>,
    blocks: Vec<RawBlock>,
    highlights: Vec<Highlight>,
    /// Linhas [início, fim] da área de destaques do app (inclusive), se existir.
    hl_range: Option<(usize, usize)>,
}

fn parse(lines: &[Line]) -> Parsed {
    let mut sections = vec![Section { id: "_start".into(), title: String::new(), category: String::new() }];
    let mut blocks = Vec::new();
    let mut highlights = Vec::new();
    let mut hl_start: Option<usize> = None;
    let mut hl_range = None;
    let mut i = 0;
    while i < lines.len() {
        let text = lines[i].text.as_str();
        let t = text.trim_end();
        if t == HL_BEGIN || t == OLD_HL_BEGIN {
            hl_start = Some(i);
        } else if t == HL_END || t == OLD_HL_END {
            if let Some(s) = hl_start.take() {
                hl_range = Some((s, i));
            }
        }
        if let Some(rest) = text.strip_prefix("# !! Waypoint") {
            let parts: Vec<&str> = rest.split(':').map(str::trim).collect();
            let unq = |s: Option<&&str>| s.map(|s| s.trim_matches('"').to_string()).unwrap_or_default();
            sections.push(Section { id: unq(parts.first()), title: unq(parts.get(1)), category: unq(parts.get(2)) });
            i += 1;
            continue;
        }
        let Some((enabled, visibility, comment)) = block_header(text) else {
            i += 1;
            continue;
        };
        let start = i;
        let mut j = i + 1;
        let mut style = Style::default();
        let mut conditions = Vec::new();
        let mut classes = Vec::new();
        let mut base_types = Vec::new();
        while j < lines.len() {
            let Some(body) = body_line(&lines[j].text, enabled) else { break };
            if !read_style_line(&mut style, body) {
                let t = tokens(body);
                let values = || t.iter().skip(1).filter(|v| !is_operator(v)).cloned().collect::<Vec<_>>();
                match t.first().map(String::as_str) {
                    Some("Class") => classes = values(),
                    Some("BaseType") => base_types = values(),
                    _ => {}
                }
                conditions.push(body.to_string());
            }
            j += 1;
        }
        let type_tag = tag(&comment, "$type->");
        let block = Block {
            id: blocks.len(),
            section: sections.len() - 1,
            visibility,
            enabled,
            tier_tag: tag(&comment, "$tier->"),
            comment: comment.split_whitespace().filter(|w| !w.starts_with('$')).collect::<Vec<_>>().join(" "),
            type_tag,
            classes,
            base_types,
            conditions,
            style,
        };
        if hl_start.is_some() && (block.type_tag == HL_TYPE || block.type_tag == OLD_HL_TYPE) {
            if let Some(bt) = block.base_types.first() {
                highlights.push(Highlight { base_type: bt.clone(), style: block.style.clone() });
            }
        } else {
            blocks.push(RawBlock { start, end: j, block });
        }
        i = j;
    }
    // Seção inicial vazia (antes do primeiro waypoint) fica, mas sem título: a interface chama de "Geral".
    Parsed { sections, blocks, highlights, hl_range }
}

fn check_filter_path(path: &str) -> Result<PathBuf, String> {
    let p = PathBuf::from(path);
    let ok = p.extension().and_then(|e| e.to_str()).is_some_and(|e| e.eq_ignore_ascii_case("filter"));
    if !ok {
        return Err("path".into());
    }
    Ok(p)
}

/// Diz se o arquivo é uma cópia do app e de qual filtro veio (pela primeira linha ou pelo sufixo antigo).
fn copy_info(p: &Path, first_line: &str) -> (bool, Option<String>) {
    if let Some(origin) = copy_origin(first_line) {
        return (true, Some(origin.trim().to_string()));
    }
    let stem = p.file_stem().and_then(|s| s.to_str()).unwrap_or_default();
    match stem.strip_suffix(COPY_SUFFIX) {
        Some(origin) => (true, Some(origin.to_string())),
        None => (false, None),
    }
}

/// Primeira linha do arquivo, lendo só o começo.
fn first_line_of(p: &Path) -> String {
    use std::io::Read;
    let mut buf = [0u8; 512];
    let n = fs::File::open(p).and_then(|mut f| f.read(&mut buf)).unwrap_or(0);
    let head = String::from_utf8_lossy(&buf[..n]);
    head.lines().next().unwrap_or_default().trim_start_matches('\u{feff}').to_string()
}

/// Valida o nome escolhido para a cópia (vira nome de arquivo no Windows).
fn copy_name(raw: &str) -> Result<String, String> {
    let mut name = raw.trim().to_string();
    if name.to_ascii_lowercase().ends_with(".filter") {
        name.truncate(name.len() - ".filter".len());
        name = name.trim_end().to_string();
    }
    let bad = name.is_empty()
        || name.chars().count() > 80
        || name.ends_with('.')
        || name.chars().any(|c| c.is_control() || "<>:\"/\\|?*".contains(c));
    let upper = name.to_ascii_uppercase();
    let reserved = ["CON", "PRN", "AUX", "NUL"].contains(&upper.as_str())
        || ((upper.starts_with("COM") || upper.starts_with("LPT")) && upper.len() == 4 && upper.as_bytes()[3].is_ascii_digit());
    if bad || reserved {
        return Err("name".into());
    }
    Ok(name)
}

fn read(p: &Path) -> Result<String, String> {
    let bytes = fs::read(p).map_err(|e| format!("read:{e}"))?;
    String::from_utf8(bytes).map_err(|_| "encoding".to_string())
}

pub fn list(dir: &str) -> Result<Vec<FilterFile>, String> {
    let mut out = Vec::new();
    for e in fs::read_dir(dir).map_err(|e| format!("dir:{e}"))?.flatten() {
        let p = e.path();
        if !p.extension().and_then(|x| x.to_str()).is_some_and(|x| x.eq_ignore_ascii_case("filter")) {
            continue;
        }
        let Ok(meta) = e.metadata() else { continue };
        if !meta.is_file() {
            continue;
        }
        let name = p.file_stem().and_then(|s| s.to_str()).unwrap_or_default().to_string();
        let modified = meta
            .modified()
            .ok()
            .and_then(|m| m.duration_since(std::time::UNIX_EPOCH).ok())
            .map(|d| d.as_millis() as u64)
            .unwrap_or(0);
        let (is_copy, copy_of) = copy_info(&p, &first_line_of(&p));
        out.push(FilterFile {
            is_copy,
            copy_of,
            name,
            path: p.to_string_lossy().into_owned(),
            size: meta.len(),
            modified,
        });
    }
    out.sort_by(|a, b| a.name.to_lowercase().cmp(&b.name.to_lowercase()));
    Ok(out)
}

pub fn load(path: &str) -> Result<FilterDoc, String> {
    let p = check_filter_path(path)?;
    let src = read(&p)?;
    let lines = split_lines(&src);
    let parsed = parse(&lines);
    let (is_copy, copy_of) = copy_info(&p, lines.first().map(|l| l.text.trim_start_matches('\u{feff}')).unwrap_or_default());
    Ok(FilterDoc {
        path: p.to_string_lossy().into_owned(),
        name: p.file_stem().and_then(|s| s.to_str()).unwrap_or_default().to_string(),
        is_copy,
        copy_of,
        hash: hash_of(&src),
        sections: parsed.sections,
        blocks: parsed.blocks.into_iter().map(|b| b.block).collect(),
        highlights: parsed.highlights,
    })
}

// ---------------------------------------------------------------- gravação

fn rewrite_block(lines: &[Line], raw: &RawBlock, edit: &BlockEdit) -> Vec<Line> {
    let eol = lines[raw.start].eol.clone();
    let eol = if eol.is_empty() { "\r\n".to_string() } else { eol };
    let old_enabled = raw.block.enabled;
    let prefix = if edit.enabled { "" } else { "#" };

    // Cabeçalho: troca só a palavra Show/Hide e o "#" de desativado; o comentário fica igual.
    let header = lines[raw.start].text.strip_prefix('#').filter(|_| !old_enabled).unwrap_or(&lines[raw.start].text);
    let after_kw = &header[raw.block.visibility.len()..];
    let vis = match edit.visibility.as_str() {
        "Show" | "Hide" | "Minimal" => edit.visibility.as_str(),
        _ => raw.block.visibility.as_str(),
    };
    let mut out = vec![Line { text: format!("{prefix}{vis}{after_kw}"), eol: eol.clone() }];

    // Corpo: mantém as condições (e qualquer linha desconhecida) na ordem; o visual novo entra
    // no lugar da primeira linha visual antiga (ou no fim).
    let mut style_written = false;
    let new_style: Vec<String> = style_lines(&edit.style);
    for l in &lines[raw.start + 1..raw.end] {
        let body_raw = if old_enabled { l.text.as_str() } else { l.text.strip_prefix('#').unwrap_or(&l.text) };
        if is_style_line(body_raw.trim()) {
            if !style_written {
                for s in &new_style {
                    out.push(Line { text: format!("{prefix}\t{s}"), eol: eol.clone() });
                }
                style_written = true;
            }
            continue;
        }
        out.push(Line { text: format!("{prefix}{body_raw}"), eol: l.eol.clone() });
    }
    if !style_written {
        for s in &new_style {
            out.push(Line { text: format!("{prefix}\t{s}"), eol: eol.clone() });
        }
    }
    // O último corpo mantém o fim de linha que o bloco tinha.
    if let Some(last) = out.last_mut() {
        last.eol = lines[raw.end - 1].eol.clone();
        if last.eol.is_empty() {
            last.eol = eol.clone();
        }
    }
    out
}

fn highlight_lines(hls: &[Highlight], eol: &str) -> Vec<Line> {
    let l = |t: String| Line { text: t, eol: eol.to_string() };
    let mut out = vec![l(HL_BEGIN.to_string())];
    for h in hls {
        let name = h.base_type.replace('"', "");
        if name.trim().is_empty() {
            continue;
        }
        out.push(l(format!("Show # ${HL_TYPE}: $type->{HL_TYPE} $tier->highlight")));
        out.push(l(format!("\tBaseType == \"{name}\"")));
        for s in style_lines(&h.style) {
            out.push(l(format!("\t{s}")));
        }
        out.push(l(String::new()));
    }
    out.push(l(HL_END.to_string()));
    out.push(l(String::new()));
    out
}

/// Aplica as alterações ao texto do filtro (função pura, testável).
fn apply(src: &str, edits: &[BlockEdit], highlights: &[Highlight]) -> Result<String, String> {
    let mut lines = split_lines(src);
    let parsed = parse(&lines);
    let eol = lines.first().map(|l| l.eol.clone()).filter(|e| !e.is_empty()).unwrap_or_else(|| "\r\n".into());

    // Blocos alterados, de baixo para cima (os índices de cima não mudam).
    let mut edits: Vec<&BlockEdit> = edits.iter().collect();
    edits.sort_by_key(|e| std::cmp::Reverse(e.id));
    for e in edits {
        let raw = parsed.blocks.get(e.id).ok_or("block")?;
        let new = rewrite_block(&lines, raw, e);
        lines.splice(raw.start..raw.end, new);
    }

    // Área de destaques: sai a antiga, entra a nova antes da primeira regra do filtro.
    if let Some((a, b)) = parsed.hl_range {
        let mut end = b + 1;
        if lines.get(end).is_some_and(|l| l.text.trim().is_empty()) {
            end += 1;
        }
        lines.drain(a..end);
    }
    if !highlights.is_empty() {
        let reparsed = parse(&lines);
        let at = reparsed.blocks.first().map(|b| b.start).unwrap_or(lines.len());
        // Sobe por cima dos comentários do cabeçalho de seção que antecedem a primeira regra.
        let mut at = at;
        while at > 0 && lines[at - 1].text.starts_with('#') && !lines[at - 1].text.starts_with("#===") {
            at -= 1;
        }
        while at > 0 && lines[at - 1].text.starts_with("#===") {
            at -= 1;
        }
        lines.splice(at..at, highlight_lines(highlights, &eol));
    }
    Ok(join_lines(&lines))
}

pub fn save(req: &SaveRequest, backup_dir: &Path) -> Result<SaveResult, String> {
    let src_path = check_filter_path(&req.path)?;
    let src = read(&src_path)?;
    if hash_of(&src) != req.hash {
        return Err("changed".into());
    }
    let out = apply(&src, &req.edits, &req.highlights)?;
    let first = src.lines().next().unwrap_or_default().trim_start_matches('\u{feff}');
    let (src_is_copy, _) = copy_info(&src_path, first);

    let (target, out) = match &req.new_name {
        // Cópia nova: nunca substitui um arquivo que já existe.
        Some(raw) => {
            let name = copy_name(raw)?;
            let target = src_path.with_file_name(format!("{name}.filter"));
            if target.exists() {
                return Err("exists".into());
            }
            let out = if copy_origin(first).is_some() {
                out // cópia de uma cópia: mantém a origem
            } else {
                let eol = if src.contains("\r\n") { "\r\n" } else { "\n" };
                let origin = src_path.file_stem().and_then(|s| s.to_str()).unwrap_or_default();
                format!("{COPY_MARKER}{origin}{eol}{out}")
            };
            (target, out)
        }
        // Salvar por cima: só cópias do app.
        None => {
            if !src_is_copy {
                return Err("original".into());
            }
            (src_path.clone(), out)
        }
    };

    // Backup da versão anterior (só existe ao salvar por cima de uma cópia).
    let mut backup = None;
    if target.exists() {
        fs::create_dir_all(backup_dir).map_err(|e| format!("backup:{e}"))?;
        let stamp = std::time::SystemTime::now()
            .duration_since(std::time::UNIX_EPOCH)
            .map(|d| d.as_secs())
            .unwrap_or(0);
        let stem = target.file_stem().and_then(|s| s.to_str()).unwrap_or("filter");
        let b = backup_dir.join(format!("{stem}.{stamp}.filter.bak"));
        fs::copy(&target, &b).map_err(|e| format!("backup:{e}"))?;
        backup = Some(b.to_string_lossy().into_owned());
        prune_backups(backup_dir);
    }
    // Grava num temporário e troca, para nunca deixar um filtro pela metade.
    let tmp = target.with_extension("filter.tmp");
    fs::write(&tmp, out.as_bytes()).map_err(|e| format!("write:{e}"))?;
    fs::rename(&tmp, &target).map_err(|e| {
        let _ = fs::remove_file(&tmp);
        format!("write:{e}")
    })?;
    Ok(SaveResult { path: target.to_string_lossy().into_owned(), backup })
}

fn prune_backups(dir: &Path) {
    let Ok(rd) = fs::read_dir(dir) else { return };
    let mut files: Vec<(std::time::SystemTime, PathBuf)> = rd
        .flatten()
        .filter(|e| e.file_name().to_string_lossy().ends_with(".filter.bak"))
        .filter_map(|e| Some((e.metadata().ok()?.modified().ok()?, e.path())))
        .collect();
    if files.len() <= MAX_BACKUPS {
        return;
    }
    files.sort_by_key(|f| f.0);
    for (_, p) in files.iter().take(files.len() - MAX_BACKUPS) {
        let _ = fs::remove_file(p);
    }
}

// ---------------------------------------------------------------- Linux

/// Id do Path of Exile no Steam (o prefixo do Proton fica em compatdata/<id>).
const POE_STEAM_APP_ID: &str = "238960";

/// Onde a pasta "My Games/Path of Exile" costuma ficar no Linux, na ordem de preferência:
/// Steam (Proton: nativo, Flatpak e Snap), Wine padrão e Lutris. Usada só no Linux, mas fica
/// fora de cfg para poder ser testada em qualquer sistema.
#[cfg_attr(not(target_os = "linux"), allow(dead_code))]
pub fn linux_dir_candidates(home: &Path, user: &str) -> Vec<PathBuf> {
    let tail = |docs: PathBuf| docs.join("My Games").join("Path of Exile");
    let mut out = Vec::new();
    let steam_roots = [
        home.join(".steam/steam"),
        home.join(".local/share/Steam"),
        home.join(".var/app/com.valvesoftware.Steam/.local/share/Steam"),
        home.join("snap/steam/common/.local/share/Steam"),
    ];
    for root in steam_roots {
        let users = root.join("steamapps/compatdata").join(POE_STEAM_APP_ID).join("pfx/drive_c/users/steamuser");
        out.push(tail(users.join("Documents")));
        out.push(tail(users.join("My Documents")));
    }
    if !user.is_empty() {
        for prefix in [home.join(".wine"), home.join("Games/path-of-exile")] {
            let users = prefix.join("drive_c/users").join(user);
            out.push(tail(users.join("Documents")));
            out.push(tail(users.join("My Documents")));
        }
    }
    out
}

// ---------------------------------------------------------------- testes

#[cfg(test)]
mod tests {
    use super::*;

    const SAMPLE: &str = "# header\r\n# !! Waypoint c9.currency.single : \"Tierlist - Currency - General\" : \"Currency and Currency-Likes\"\r\n\r\nShow # %H8 $type->currency $tier->t1exalted !apex\r\n\tClass == \"Stackable Currency\"\r\n\tBaseType == \"Divine Orb\" \"Mirror of Kalandra\"\r\n\tSetFontSize 45\r\n\tSetTextColor 255 0 0 255\r\n\tPlayAlertSound 6 300\r\n\tPlayEffect Red\r\n\tMinimapIcon 0 Red Star\r\n\r\n#Show  # $type->rare $tier->any\r\n#\tRarity Rare\r\n#\tSetFontSize 40\r\n\r\nHide # $type->x $tier->y\r\n\tBaseType \"Scroll\"\r\n\tContinue\r\n";

    #[test]
    fn parses_blocks_and_sections() {
        let p = parse(&split_lines(SAMPLE));
        assert_eq!(p.sections.len(), 2);
        assert_eq!(p.blocks.len(), 3);
        let b = &p.blocks[0].block;
        assert_eq!(b.type_tag, "currency");
        assert_eq!(b.tier_tag, "t1exalted");
        assert_eq!(b.base_types, vec!["Divine Orb", "Mirror of Kalandra"]);
        assert_eq!(b.style.font_size, Some(45));
        assert_eq!(b.style.text_color, Some([255, 0, 0, 255]));
        assert_eq!(b.style.icon.as_ref().unwrap().shape, "Star");
        assert!(!p.blocks[1].block.enabled);
        assert_eq!(p.blocks[1].block.style.font_size, Some(40));
        assert_eq!(p.blocks[2].block.conditions, vec!["BaseType \"Scroll\"", "Continue"]);
    }

    #[test]
    fn no_edits_is_identical() {
        assert_eq!(apply(SAMPLE, &[], &[]).unwrap(), SAMPLE);
    }

    #[test]
    fn unchanged_style_roundtrips() {
        let p = parse(&split_lines(SAMPLE));
        let edits: Vec<BlockEdit> = p
            .blocks
            .iter()
            .map(|b| BlockEdit { id: b.block.id, visibility: b.block.visibility.clone(), enabled: b.block.enabled, style: b.block.style.clone() })
            .collect();
        assert_eq!(apply(SAMPLE, &edits, &[]).unwrap(), SAMPLE);
    }

    #[test]
    fn edits_style_and_toggles() {
        let p = parse(&split_lines(SAMPLE));
        let mut style = p.blocks[0].block.style.clone();
        style.background_color = Some([1, 2, 3, 255]);
        style.effect = None;
        let edits = vec![
            BlockEdit { id: 0, visibility: "Show".into(), enabled: true, style },
            BlockEdit { id: 1, visibility: "Show".into(), enabled: true, style: p.blocks[1].block.style.clone() },
        ];
        let out = apply(SAMPLE, &edits, &[]).unwrap();
        assert!(out.contains("\tSetBackgroundColor 1 2 3 255\r\n"));
        assert!(!out.contains("PlayEffect Red"));
        assert!(out.contains("\r\nShow  # $type->rare $tier->any\r\n\tRarity Rare\r\n\tSetFontSize 40\r\n"));
        let again = parse(&split_lines(&out));
        assert_eq!(again.blocks.len(), 3);
        assert!(again.blocks[1].block.enabled);
    }

    #[test]
    fn save_writes_copy_and_backup() {
        let dir = std::env::temp_dir().join(format!("ec-filter-test-{}", std::process::id()));
        let _ = fs::remove_dir_all(&dir);
        fs::create_dir_all(&dir).unwrap();
        let orig = dir.join("Test.filter");
        fs::write(&orig, SAMPLE).unwrap();
        let doc = load(orig.to_str().unwrap()).unwrap();
        assert!(!doc.is_copy);
        let hl = vec![Highlight { base_type: "Orb of Annulment".into(), style: Style { font_size: Some(45), ..Default::default() } }];
        let backups = dir.join("bk");
        // O original não pode ser salvo por cima.
        let over = SaveRequest { path: doc.path.clone(), hash: doc.hash.clone(), edits: vec![], highlights: hl.clone(), new_name: None };
        assert_eq!(save(&over, &backups).unwrap_err(), "original");
        // Nomes inválidos.
        for bad in ["", "  ", "a/b", "x:y", "CON", "nome."] {
            let r = SaveRequest { new_name: Some(bad.into()), ..over.clone() };
            assert_eq!(save(&r, &backups).unwrap_err(), "name", "{bad:?}");
        }
        let req = SaveRequest { new_name: Some("Meu Filtro.filter".into()), ..over.clone() };
        let r1 = save(&req, &backups).unwrap();
        assert!(r1.path.ends_with("Meu Filtro.filter"));
        assert!(r1.backup.is_none());
        assert_eq!(fs::read_to_string(&orig).unwrap(), SAMPLE, "o original nunca muda");
        // Não substitui um arquivo que já existe.
        assert_eq!(save(&req, &backups).unwrap_err(), "exists");
        // A cópia é reconhecida pela primeira linha e lembra a origem.
        let copy = load(&r1.path).unwrap();
        assert!(copy.is_copy);
        assert_eq!(copy.copy_of.as_deref(), Some("Test"));
        assert_eq!(copy.highlights.len(), 1);
        assert!(list(dir.to_str().unwrap()).unwrap().iter().any(|f| f.name == "Meu Filtro" && f.is_copy));
        // Salvar por cima da cópia faz backup da versão anterior.
        let req2 = SaveRequest { path: copy.path.clone(), hash: copy.hash.clone(), edits: vec![], highlights: vec![], new_name: None };
        let r2 = save(&req2, &backups).unwrap();
        assert_eq!(r2.path, r1.path);
        assert!(r2.backup.is_some());
        assert_eq!(fs::read_to_string(&r2.path).unwrap(), format!("{COPY_MARKER}Test\r\n{SAMPLE}"));
        // Hash antigo: recusa.
        assert_eq!(save(&req2, &backups).unwrap_err(), "changed");
        let _ = fs::remove_dir_all(&dir);
    }

    #[test]
    fn highlights_roundtrip() {
        let hl = vec![Highlight {
            base_type: "Orb of Annulment".into(),
            style: Style { font_size: Some(45), text_color: Some([255, 255, 255, 255]), ..Default::default() },
        }];
        let out = apply(SAMPLE, &[], &hl).unwrap();
        let p = parse(&split_lines(&out));
        assert_eq!(p.highlights.len(), 1);
        assert_eq!(p.highlights[0].base_type, "Orb of Annulment");
        assert_eq!(p.blocks.len(), 3, "destaques não entram como blocos comuns");
        // destaque vem antes da primeira regra
        assert!(out.find("Orb of Annulment").unwrap() < out.find("Divine Orb").unwrap());
        // trocar e depois remover os destaques volta ao original
        let out2 = apply(&out, &[], &[]).unwrap();
        assert_eq!(out2, SAMPLE);
    }

    #[test]
    fn linux_candidates_cover_steam_and_wine() {
        let c = linux_dir_candidates(Path::new("/home/exile"), "exile");
        let s: Vec<String> = c.iter().map(|p| p.to_string_lossy().replace('\\', "/")).collect();
        assert_eq!(
            s[0],
            "/home/exile/.steam/steam/steamapps/compatdata/238960/pfx/drive_c/users/steamuser/Documents/My Games/Path of Exile"
        );
        assert!(s.iter().any(|p| p.contains(".var/app/com.valvesoftware.Steam")), "Steam Flatpak");
        assert!(s.iter().any(|p| p == "/home/exile/.wine/drive_c/users/exile/Documents/My Games/Path of Exile"), "Wine");
        assert!(s.iter().all(|p| p.ends_with("My Games/Path of Exile")));
        // sem usuário: só os do Steam (que usam "steamuser")
        assert!(linux_dir_candidates(Path::new("/h"), "").iter().all(|p| p.to_string_lossy().contains("steamuser")));
    }

    #[test]
    fn old_name_markers_still_work() {
        // Filtro salvo quando o app se chamava Exile Companion.
        let hl = vec![Highlight { base_type: "Orb of Annulment".into(), style: Style::default() }];
        let new = apply(SAMPLE, &[], &hl).unwrap();
        let old = new
            .replace(HL_BEGIN, OLD_HL_BEGIN)
            .replace(HL_END, OLD_HL_END)
            .replace(HL_TYPE, OLD_HL_TYPE);
        assert_ne!(old, new);
        let p = parse(&split_lines(&old));
        assert_eq!(p.highlights.len(), 1, "destaques antigos continuam lidos");
        assert_eq!(p.blocks.len(), 3);
        // ao salvar, a área antiga vira a nova (sem duplicar)
        assert_eq!(apply(&old, &[], &hl).unwrap(), new);
        assert_eq!(apply(&old, &[], &[]).unwrap(), SAMPLE);
        // cópia com a primeira linha antiga continua sendo cópia
        let (is_copy, origin) = copy_info(Path::new("x.filter"), "# Exile Companion copy of: NeverSink");
        assert!(is_copy);
        assert_eq!(origin.as_deref(), Some("NeverSink"));
    }
}

/// Teste com os filtros reais (só leitura): `EC_FILTER_DIR=<pasta> cargo test real_filters -- --ignored --nocapture`.
#[cfg(test)]
mod real {
    use super::*;

    #[test]
    #[ignore]
    fn real_filters() {
        let dir = std::env::var("EC_FILTER_DIR").expect("EC_FILTER_DIR");
        for f in list(&dir).unwrap() {
            let src = read(Path::new(&f.path)).unwrap();
            let lines = split_lines(&src);
            let p = parse(&lines);
            assert_eq!(join_lines(&lines), src, "split/join {}", f.name);
            assert_eq!(apply(&src, &[], &[]).unwrap(), src, "sem edições {}", f.name);
            // Reescrever todos os blocos com o mesmo estilo só pode mudar cores de 3 números (ganham o alfa 255).
            let edits: Vec<BlockEdit> = p.blocks.iter().map(|b| BlockEdit { id: b.block.id, visibility: b.block.visibility.clone(), enabled: b.block.enabled, style: b.block.style.clone() }).collect();
            let out = apply(&src, &edits, &[]).unwrap();
            let q = parse(&split_lines(&out));
            assert_eq!(q.blocks.len(), p.blocks.len());
            for (a, b) in p.blocks.iter().zip(q.blocks.iter()) {
                assert_eq!(a.block.style, b.block.style, "estilo {} bloco {}", f.name, a.block.id);
                assert_eq!(a.block.conditions, b.block.conditions);
                assert_eq!(a.block.enabled, b.block.enabled);
            }
            let changed = src.lines().zip(out.lines()).filter(|(a, b)| a != b).count();
            let hl = vec![Highlight { base_type: "Orb of Annulment".into(), style: Style { font_size: Some(45), ..Default::default() } }];
            let with = apply(&src, &[], &hl).unwrap();
            assert_eq!(apply(&with, &[], &[]).unwrap(), src, "destaques ida e volta {}", f.name);
            println!("{}: {} seções, {} blocos ({} desativados), {} linhas diferentes ao reescrever tudo", f.name, p.sections.len(), p.blocks.len(), p.blocks.iter().filter(|b| !b.block.enabled).count(), changed);
        }
    }
}
