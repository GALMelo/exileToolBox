// Gera public/data/pt-br.json: textos oficiais do jogo em português para mostrar nomes e mods em PT.
//
// Fontes:
//  - RePoE (fork mantido, MIT): https://repoe-fork.github.io/ e https://repoe-fork.github.io/Portuguese/ —
//    os mesmos arquivos do jogo em inglês e em português (nomes, descrições, mods, fósseis, classes de item).
//    Dados do jogo © Grinding Gear Games.
//  - API pública de trade da GGG (www.pathofexile.com e br.pathofexile.com /api/trade/data/stats): textos dos
//    mods com "#", para traduzir qualquer mod (inclusive os de itens colados) e voltar do português.
//  - scripts/pt-manual.mjs: textos que não existem em português nos dados (Harvest, Beastcraft, rótulos da
//    bancada). Tradução nossa, revisada pelo autor.
// Uso: npm run data:pt   (rodar a cada liga nova, depois de data:items, data:maps e data:craft; usa também
// public/data/craft-mods.json, gerado pelo data:items)
//
// Formato:
//   names:   { nome em inglês: nome em português }      (itens, moedas, bases, cartas, mapas...)
//   classes: { classe do item (id): nome em português }
//   desc:    { descrição em inglês: descrição em português }
//   affix:   { nome do afixo em inglês: [variantes em português] }  (o PT muda com o gênero da base)
//   tpl:     [[linha em inglês, linha em português]]  com "#" no lugar dos números; no português, "#0", "#1"...
//            dizem qual número do inglês vai em cada lugar.
//   manual:  { texto em inglês: texto em português }    (tradução nossa)

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { PT_LINES, PT_MANUAL, PT_SOCKET } from './pt-manual.mjs';

const UA = { 'User-Agent': 'ExileToolbox/0.1 (data import)' };
const OUT = 'public/data/pt-br.json';

const get = async (url) => {
  const r = await fetch(url, { headers: UA });
  if (!r.ok) throw new Error(`${url}: HTTP ${r.status}`);
  return r.json();
};
const FILES = ['base_items', 'mods', 'fossils', 'item_classes', 'crafting_bench_options'];
const [en, pt] = await Promise.all(
  ['', 'Portuguese/'].map(async (dir) => {
    const list = await Promise.all(FILES.map((f) => get(`https://repoe-fork.github.io/${dir}${f}.min.json`)));
    return Object.fromEntries(FILES.map((f, i) => [f, list[i]]));
  }),
);
const [enStats, ptStats] = await Promise.all(
  ['www', 'br'].map((h) => get(`https://${h}.pathofexile.com/api/trade/data/stats`)),
);

const clean = (t) => (t ?? '').replace(/\[([^\]|]+\|)?([^\]]+)\]/g, '$2').trim();
/** "<if:MS>{Saudável}<elif:MP>{Saudáveis}" → ["Saudável", "Saudáveis"]. */
const variants = (s) => {
  const v = [...(s ?? '').matchAll(/\{([^}]*)\}/g)].map((m) => m[1].trim()).filter(Boolean);
  return v.length ? [...new Set(v)] : s ? [s.trim()] : [];
};

// ------------------------------------------------------------------ nomes, classes e descrições
const names = {};
const desc = {};
for (const [id, b] of Object.entries(en.base_items)) {
  const p = pt.base_items[id];
  if (!b.name || !p?.name || b.release_state === 'unreleased') continue;
  const ptName = variants(p.name)[0];
  if (ptName && ptName !== b.name && !names[b.name]) names[b.name] = ptName;
  const d = clean(b.properties?.description);
  const pd = clean(p.properties?.description);
  if (d && pd && !desc[d]) desc[d] = pd;
}
const classes = {};
for (const [id, c] of Object.entries(en.item_classes)) {
  const p = pt.item_classes[id];
  if (p?.name) classes[id] = p.name;
}
// Fósseis: efeitos ("More Fire modifiers").
for (const [id, f] of Object.entries(en.fossils)) {
  const p = pt.fossils[id];
  for (const kind of ['descriptions', 'blocked_descriptions']) {
    for (const [k, t] of Object.entries(f[kind] ?? {})) {
      const pt2 = p?.[kind]?.[k];
      if (t && pt2 && !desc[t]) desc[t] = pt2;
    }
  }
}

// Só as descrições que o catálogo usa (o resto não aparece no app).
const craft = JSON.parse(readFileSync('public/data/craft-methods.json', 'utf8'));
const usedDesc = new Set();
for (const g of craft.groups) for (const it of g.items) for (const t of [it.d, ...(it.fx ?? [])]) if (t) usedDesc.add(t);
for (const k of Object.keys(desc)) if (!usedDesc.has(k)) delete desc[k];

// ------------------------------------------------------------------ mods: linhas com "#"
const NUM = /[+-]?\(?-?\d+(?:\.\d+)?(?:-\d+(?:\.\d+)?)?\)?/g;
const key = (s) => s.toLowerCase().replace(NUM, '#').replace(/\s+/g, ' ').trim();
const nums = (s) => s.match(NUM) ?? [];
const bare = (n) => n.replace(/^[+-]/, '');
const tpl = new Map(); // chave do inglês → [inglês, português]

/** Junta uma linha em inglês e a mesma em português (com os números marcados pela ordem do inglês). */
function addLine(enLine, ptLine) {
  // O texto em PT de alguns mods de mapa começa com um caractere invisível (U+3164): fica de fora.
  ptLine = (ptLine ?? '').replace(/\u3164/g, '').trim();
  if (!enLine || !ptLine) return;
  const k = key(enLine);
  if (tpl.has(k)) return;
  const a = nums(enLine);
  const b = nums(ptLine);
  // O português às vezes escreve um número que o inglês não tem ("ganhar 1 carga" = "gain a Charge").
  if (b.length < a.length) return;
  let extra = b.length - a.length;
  const used = new Set();
  const ptT = ptLine.replace(NUM, (m) => {
    // Mesmo número no inglês (a ordem pode mudar no português); se não achar, segue a ordem.
    let j = a.findIndex((x, n) => !used.has(n) && bare(x) === bare(m));
    if (j < 0 && extra > 0 && /^\d+$/.test(m)) {
      extra--;
      return m;
    }
    if (j < 0) j = a.findIndex((_, n) => !used.has(n));
    if (j < 0) return m;
    used.add(j);
    return '#' + j;
  });
  if (used.size !== a.length) return;
  tpl.set(k, [enLine.replace(NUM, '#'), ptT]);
}

const MOD_DOMAINS = new Set(['item', 'area', 'crafted', 'flask', 'jewel', 'abyss_jewel', 'misc', 'atlas', 'unveiled', 'delve', 'affliction_jewel']);
const affix = {};
const itemMods = JSON.parse(readFileSync('public/data/item-mods.json', 'utf8'));
// Mods só da mod pool dos guias (veiled, implícitos eldritch, enchants): public/data/craft-mods.json (data:items).
const craftMods = JSON.parse(readFileSync('public/data/craft-mods.json', 'utf8'));
const usedAffix = new Set([...itemMods.mods, ...craftMods.veiled].map((m) => m.n));
for (const [id, m] of Object.entries(en.mods)) {
  const p = pt.mods[id];
  if (!p || !MOD_DOMAINS.has(m.domain)) continue;
  const a = clean(m.text).split('\n');
  const b = clean(p.text).split('\n');
  if (a.length === b.length) a.forEach((l, i) => addLine(l, b[i]));
  if (m.name && usedAffix.has(m.name) && !affix[m.name]) {
    const v = variants(p.name);
    if (v.length) affix[m.name] = v;
  }
}

for (const [a, b] of PT_LINES) addLine(a, b);

// Textos do site de trade (pelo id do stat): cobrem os mods que não estão nos dados acima e os itens colados.
const ptById = new Map();
for (const g of ptStats.result) for (const e of g.entries) ptById.set(e.id, e.text);
const tradeGroups = new Set(['explicit', 'implicit', 'enchant', 'crafted', 'fractured', 'veiled', 'delve', 'scourge']);
for (const g of enStats.result) {
  if (!tradeGroups.has(g.id)) continue;
  for (const e of g.entries) {
    const p = ptById.get(e.id);
    if (!p || e.option || p.includes('\n') !== e.text.includes('\n')) continue;
    // "#" vira número (1, 2, 3...) para casar com as linhas dos mods; "(Local)" e afins ficam de fora.
    let n = 0;
    const fill = (s) => s.replace(/#/g, () => String(++n));
    const strip = (s) => s.replace(/\s*\((Local|Global)\)$/i, '');
    const enL = fill(strip(e.text));
    n = 0;
    addLine(enL, fill(strip(p)));
  }
}

// ------------------------------------------------------------------ só o que o app usa (para o arquivo ficar menor)
const lines = new Set();
const addText = (t) => {
  for (const l of (t ?? '').split('\n')) if (l) lines.add(key(l));
};
for (const m of itemMods.mods) addText(m.t);
for (const m of [...craftMods.veiled, ...craftMods.eldritch, ...craftMods.enchant]) addText(m.t);
for (const b of craft.bases ?? []) for (const t of b.im ?? []) addText(t);
for (const g of craft.groups) {
  for (const it of g.items) {
    if (g.id === 'bench') addText(it.n);
    for (const t of it.tiers ?? []) for (const x of Object.values(t.mods)) addText(x);
  }
}
const mapSrc = readFileSync('src/app/regex/map-mods.data.ts', 'utf8');
for (const m of mapSrc.matchAll(/"text": ("(?:[^"\\]|\\.)*")/g)) addText(JSON.parse(m[1]));
// Linhas de recompensa dos mapas e implícitos dos tipos de mapa (para o regex no cliente em português).
for (const t of [
  '10% increased Atlas Drops in this Area',
  '10% increased Rarity of Items found in this Area',
  '10% increased Pack size',
  '10% more Maps found in Area',
  '10% more Currency found in Area',
  '10% more Scarabs found in Area',
  '10% more Divination Cards found in Area',
])
  addText(t);
// Itens colados (Ctrl+C) podem ter qualquer mod: os textos do trade ficam todos.
const tradeKeys = new Set();
for (const g of enStats.result) if (tradeGroups.has(g.id)) for (const e of g.entries) tradeKeys.add(key(e.text.replace(/#/g, '1').replace(/\s*\((Local|Global)\)$/i, '')));
const tplOut = [...tpl.entries()].filter(([k]) => lines.has(k) || tradeKeys.has(k)).map(([, v]) => v);

// Bancada: cores dos encaixes ("Socket colours: 1 Red, 2 Blue").
const manual = { ...PT_MANUAL };
for (const it of craft.groups.find((g) => g.id === 'bench')?.items ?? []) {
  if (it.n.startsWith('Socket colours:')) manual[it.n] = it.n.replace(/Socket colours:|Red|Green|Blue|White|\bw\b|any/g, (w) => PT_SOCKET[w]);
}
// Essências: o cartão junta os tiers ("Essence of Contempt"); o nome em PT é o que os tiers têm em comum.
for (const it of craft.groups.find((g) => g.id === 'essence')?.items ?? []) {
  const tiers = (it.tiers ?? []).map((t) => names[t.n]).filter(Boolean);
  if (!tiers.length || names[it.n]) continue;
  if (tiers.length === 1) {
    names[it.n] = tiers[0];
    continue;
  }
  const w = tiers.map((t) => t.split(' '));
  let a = 0;
  while (w.every((x) => x[a] === w[0][a])) a++;
  let b = 0;
  while (w.every((x) => x.length - b - 1 >= a && x[x.length - b - 1] === w[0][w[0].length - b - 1])) b++;
  const pt2 = [...w[0].slice(0, a), ...w[0].slice(w[0].length - b)].join(' ');
  if (pt2) names[it.n] = pt2;
}
const missingLines = [...lines].filter((k) => !tpl.has(k));

// Nomes dos mapas em português (para o regex de mapas no cliente em português).
mkdirSync('public/data', { recursive: true });
writeFileSync(
  OUT,
  JSON.stringify({ generated: new Date().toISOString().slice(0, 10), names, classes, desc, affix, tpl: tplOut, manual }),
);
const size = (o) => Object.keys(o).length;
console.log(
  `nomes: ${size(names)}, classes: ${size(classes)}, descrições: ${size(desc)}/${usedDesc.size}, afixos: ${size(affix)}/${usedAffix.size},`,
  `linhas: ${tplOut.length} (faltam ${missingLines.length} de ${lines.size} usadas), manual: ${size(manual)} →`,
  OUT,
);
if (missingLines.length) console.log('sem tradução (exemplos):', missingLines.slice(0, 8).join(' | '));
