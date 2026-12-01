// Gera src/app/regex/map-mods.data.ts com os modificadores de mapa do PoE1.
//
// Fontes:
//  - RePoE (fork mantido, MIT): https://repoe-fork.github.io/mods.min.json — textos e pesos dos mods.
//    Os dados do jogo pertencem à Grinding Gear Games.
//  - API pública de trade da GGG: https://www.pathofexile.com/api/trade/data/stats — ids para o link do trade.
//
// Uso: node scripts/import-map-mods.mjs   (rodar a cada liga nova)

import { writeFileSync } from 'node:fs';

const UA = { 'User-Agent': 'ExileToolbox/0.1 (data import)' };
const OUT = 'src/app/regex/map-mods.data.ts';

/** Mods que aparecem em mapas comuns (T1–T16), nos "Worlds" e nos de pesadelo (T17). */
const MAP_TAGS = ['low_tier_map', 'mid_tier_map', 'top_tier_map', 'uber_tier_map', 'default'];
/** Linhas de recompensa que todo mod traz (viram propriedades do mapa, não entram no texto do mod). */
const REWARD = /(Atlas Drops in this Area|Rarity of Items found in this Area|increased Pack size|more Maps found|more Currency found|more Threads found|more Divination Cards|more Scarabs)/i;

const clean = (t) => t.replace(/\[([^\]|]+\|)?([^\]]+)\]/g, '$2');
/** Texto com "#" no lugar dos números (para agrupar tiers e casar com o trade). */
const norm = (s) =>
  s
    .toLowerCase()
    .replace(/[+-]?\(?-?\d+(\.\d+)?(-\d+)?\)?/g, '#')
    .replace(/[+-]#/g, '#')
    .replace(/\s+/g, ' ')
    .trim();

/**
 * O peso que vale é o da primeira tag da lista que o item tem (regra do jogo).
 * Um mapa comum tem "<faixa>_tier_map" e "default"; o T17 tem "uber_tier_map".
 */
function spawns(mod) {
  const itemTags = [
    ['low_tier_map', 'default'],
    ['mid_tier_map', 'default'],
    ['top_tier_map', 'default'],
    ['uber_tier_map', 'top_tier_map', 'default'],
  ];
  const res = { regular: false, uber: false };
  itemTags.forEach((tags, i) => {
    const w = mod.spawn_weights.find((x) => tags.includes(x.tag));
    if (w && w.weight > 0) {
      if (i === 3) res.uber = true;
      else res.regular = true;
    }
  });
  return res;
}

/** Junta as faixas de todos os tiers: "(20-29)%" + "(30-39)%" → "(20-39)%". */
function mergeRanges(variants) {
  const re = /(-?)\((\d+)-(\d+)\)|(-?)(\d+)/g;
  const base = variants[0];
  const slots = [];
  for (const v of variants) {
    let i = 0;
    for (const m of v.matchAll(re)) {
      const a = Number(m[2] ?? m[5]);
      const b = Number(m[3] ?? m[5]);
      const s = (slots[i] ??= { min: Infinity, max: -Infinity });
      s.min = Math.min(s.min, a, b);
      s.max = Math.max(s.max, a, b);
      i++;
    }
  }
  let i = 0;
  return base.replace(re, (m, neg1, _a, _b, neg2) => {
    const s = slots[i++];
    const sign = neg1 || neg2 || '';
    return s.min === s.max ? `${sign}${s.min}` : `${sign}(${s.min}-${s.max})`;
  });
}

const [mods, stats, bases] = await Promise.all([
  fetch('https://repoe-fork.github.io/mods.min.json', { headers: UA }).then((r) => r.json()),
  fetch('https://www.pathofexile.com/api/trade/data/stats', { headers: UA }).then((r) => r.json()),
  fetch('https://repoe-fork.github.io/base_items.min.json', { headers: UA }).then((r) => r.json()),
]);

/** Nomes dos mapas: um token de mod não pode acertar o nome do mapa por engano. */
const mapNames = [
  ...new Set(
    Object.values(bases)
      .filter((b) => b.item_class === 'Map' && b.name && b.release_state !== 'unreleased')
      .map((b) => b.name.toLowerCase()),
  ),
].sort();

const explicit = stats.result.find((g) => g.id === 'explicit').entries;
const tradeByText = new Map();
for (const e of explicit) if (!tradeByText.has(norm(e.text))) tradeByText.set(norm(e.text), e.id);

const groups = new Map();
for (const [id, m] of Object.entries(mods)) {
  if (m.domain !== 'area' || !['prefix', 'suffix'].includes(m.generation_type)) continue;
  if (!m.spawn_weights.some((w) => MAP_TAGS.includes(w.tag) && w.weight > 0)) continue;
  const where = spawns(m);
  if (!where.regular && !where.uber) continue;
  const lines = clean(m.text ?? '').split('\n').filter((l) => l && !REWARD.test(l));
  if (!lines.length) continue;
  const key = lines.map(norm).join(' / ');
  let g = groups.get(key);
  if (!g) {
    g = { key, type: m.generation_type, regular: false, uber: false, variants: [], ids: [] };
    groups.set(key, g);
  }
  g.regular ||= where.regular;
  g.uber ||= where.uber;
  g.variants.push(lines.join('\n'));
  g.ids.push(id);
}

const out = [...groups.values()]
  .map((g) => {
    const text = mergeRanges(g.variants);
    const lines = text.split('\n');
    const trade = lines.map((l) => tradeByText.get(norm(l))).find(Boolean) ?? null;
    // id estável: o primeiro id do RePoE sem o sufixo de tier
    const id = g.ids.sort()[0].replace(/(Tier\d+|_+|\d+)$/g, '');
    return { id, type: g.type, nightmare: g.uber && !g.regular, text, patterns: g.key.split(' / '), trade };
  })
  .sort((a, b) => a.text.localeCompare(b.text));

// ids únicos
const seen = new Map();
for (const m of out) {
  const n = seen.get(m.id) ?? 0;
  seen.set(m.id, n + 1);
  if (n) m.id = `${m.id}_${n + 1}`;
}

const header = `// GERADO por scripts/import-map-mods.mjs em ${new Date().toISOString().slice(0, 10)} — não editar à mão.
// Fontes: RePoE (MIT, dados do jogo © Grinding Gear Games) e API pública de trade da GGG.
import type { MapModDef } from './map-mods';

export const MAP_MODS: MapModDef[] = `;
writeFileSync(
  OUT,
  header + JSON.stringify(out, null, 2) + ';\n\n/** Nomes dos mapas (em minúsculas). */\nexport const MAP_NAMES: string[] = ' + JSON.stringify(mapNames) + ';\n',
);
console.log(
  `${out.length} mods (${out.filter((m) => m.nightmare).length} só T17, ${out.filter((m) => m.trade).length} com id de trade), ${mapNames.length} nomes de mapa → ${OUT}`,
);
