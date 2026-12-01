// Gera public/data/item-mods.json: bases de equipamento e afixos de item do PoE1, para o regex de itens.
//
// Fonte: RePoE (fork mantido, MIT) — https://repoe-fork.github.io/ (dados do jogo © Grinding Gear Games).
// Uso: npm run data:items   (rodar a cada liga nova)
//
// Formato (curto de propósito, o arquivo é baixado pela interface):
//   bases: [{ n: nome, c: classe, t: [tags] }]
//   mods:  [{ g: grupo, k: "p"|"s", n: nome do afixo, l: nível exigido, t: texto, w: [[tag, peso], ...] }]
// O peso que vale é o da primeira tag da lista que o item tem (regra do jogo); a interface faz essa conta.

import { mkdirSync, writeFileSync } from 'node:fs';

const UA = { 'User-Agent': 'ExileToolbox/0.1 (data import)' };
const OUT = 'public/data/item-mods.json';
const SKIP_CLASSES = new Set(['HiddenItem', 'FishingRod']);

const clean = (t) => t.replace(/\[([^\]|]+\|)?([^\]]+)\]/g, '$2');

const [bases, mods] = await Promise.all([
  fetch('https://repoe-fork.github.io/base_items.min.json', { headers: UA }).then((r) => r.json()),
  fetch('https://repoe-fork.github.io/mods.min.json', { headers: UA }).then((r) => r.json()),
]);

const outBases = Object.values(bases)
  .filter((b) => b.domain === 'item' && b.release_state === 'released' && !SKIP_CLASSES.has(b.item_class) && b.name)
  .map((b) => ({ n: b.name, c: b.item_class, t: b.tags }))
  .sort((a, b) => a.c.localeCompare(b.c) || a.n.localeCompare(b.n));

// tira bases repetidas (mesmo nome)
const seen = new Set();
const uniqBases = outBases.filter((b) => (seen.has(b.n) ? false : seen.add(b.n)));

const usedTags = new Set(uniqBases.flatMap((b) => b.t));
const INFLUENCE = /_(shaper|elder|crusader|eyrie|basilisk|adjudicator)$/;

const outMods = [];
for (const m of Object.values(mods)) {
  if (m.domain !== 'item' || !['prefix', 'suffix'].includes(m.generation_type) || m.is_essence_only) continue;
  if (!m.text || !m.name) continue;
  const w = m.spawn_weights.filter((x) => usedTags.has(x.tag) || INFLUENCE.test(x.tag)).map((x) => [x.tag, x.weight]);
  if (!w.some(([, n]) => n > 0)) continue;
  outMods.push({ g: m.groups[0] ?? m.type, k: m.generation_type === 'prefix' ? 'p' : 's', n: m.name, l: m.required_level, t: clean(m.text), w });
}

mkdirSync('public/data', { recursive: true });
writeFileSync(OUT, JSON.stringify({ generated: new Date().toISOString().slice(0, 10), bases: uniqBases, mods: outMods }));
console.log(`${uniqBases.length} bases, ${outMods.length} afixos → ${OUT}`);
