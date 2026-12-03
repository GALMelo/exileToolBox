// Gera public/data/item-mods.json: bases de equipamento e afixos de item do PoE1, para o regex de itens.
// Gera também public/data/craft-mods.json: mods que só a mod pool dos guias de craft usa (veiled, implícitos do
// Searing Exarch e do Eater of Worlds, enchants de Tempering/Tailoring e de Harvest). Ficam fora do item-mods.json
// para o regex de itens não mudar.
//
// Fonte: RePoE (fork mantido, MIT) — https://repoe-fork.github.io/ (dados do jogo © Grinding Gear Games).
// Uso: npm run data:items   (rodar a cada liga nova)
//
// Formato (curto de propósito, o arquivo é baixado pela interface):
//   bases: [{ n: nome, c: classe, t: [tags] }]
//   mods:  [{ g: grupo, k: "p"|"s", n: nome do afixo, l: nível exigido, t: texto, w: [[tag, peso], ...] }]
// craft-mods.json:
//   veiled:   mods "unveiled" (Aisling, Jun...), mesmo formato dos mods
//   eldritch: implícitos, mesmo formato; k = "p" para o Searing Exarch e "s" para o Eater of Worlds, n = tier
//             (Lesser...Perfect), l = número do tier (1-6)
//   enchant:  [{ s: "tempering"|"tailoring"|"harvest", n: nome, l: nível, t: texto, tag: tag da base }]
// O peso que vale é o da primeira tag da lista que o item tem (regra do jogo); a interface faz essa conta.

import { mkdirSync, writeFileSync } from 'node:fs';

const UA = { 'User-Agent': 'ExileToolbox/0.1 (data import)' };
const OUT = 'public/data/item-mods.json';
const OUT_CRAFT = 'public/data/craft-mods.json';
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

// ---------------------------------------------------------------- mods só da mod pool dos guias
const weights = (m) => m.spawn_weights.filter((x) => usedTags.has(x.tag)).map((x) => [x.tag, x.weight]);
const veiled = [];
for (const m of Object.values(mods)) {
  if (m.domain !== 'unveiled' || !['prefix', 'suffix'].includes(m.generation_type) || !m.text || !m.name) continue;
  const w = weights(m);
  if (!w.some(([, n]) => n > 0)) continue;
  veiled.push({ g: m.groups[0] ?? m.type, k: m.generation_type === 'prefix' ? 'p' : 's', n: m.name, l: m.required_level, t: clean(m.text), w });
}
// Tier do implícito pelo número no fim do id (1 = Lesser ... 6 = Perfect, como os Ichors/Embers).
const ELDRITCH_TIER = ['Lesser', 'Greater', 'Grand', 'Exceptional', 'Exquisite', 'Perfect'];
const eldritch = [];
for (const [id, m] of Object.entries(mods)) {
  const side = m.generation_type === 'searing_exarch_implicit' ? 'p' : m.generation_type === 'eater_of_worlds_implicit' ? 's' : '';
  if (!side || !m.text) continue;
  const w = weights(m);
  const tier = Number(/(\d+)_*$/.exec(id)?.[1] ?? 0);
  if (!tier || !w.some(([, n]) => n > 0)) continue;
  // Versões que só valem com um inimigo único / chefe pináculo por perto: o texto dos dados não traz a condição,
  // que o jogo mostra no começo de cada linha.
  const ids = m.stats.map((s) => s.id);
  const cond = ids.includes('local_influence_mod_requires_unique_monster_presence')
    ? 'While a Unique Enemy is in your Presence, '
    : ids.includes('local_influence_mod_requires_celestial_boss_presence')
      ? 'While a Pinnacle Atlas Boss is in your Presence, '
      : '';
  const t = clean(m.text)
    .split('\n')
    .map((l) => cond + l)
    .join('\n');
  eldritch.push({ g: m.groups[0] ?? m.type, k: side, n: ELDRITCH_TIER[tier - 1] ?? String(tier), l: tier, t, w });
}
// Enchants: Tempering Orb = enchants de Heist de arma; Tailoring Orb = de armadura de corpo (como no poedb);
// Harvest = troca o tipo de qualidade (arma e armadura).
const enchant = [];
const seenEnchant = new Set();
for (const [id, m] of Object.entries(mods)) {
  const kind = /^WeaponEnchantmentHeist/.test(id)
    ? ['tempering', 'weapon']
    : /^ArmourEnchantmentHeist/.test(id)
      ? ['tailoring', 'body_armour']
      : /^HarvestAlternateWeaponQuality/.test(id)
        ? ['harvest', 'weapon']
        : /^HarvestAlternateArmourQuality/.test(id)
          ? ['harvest', 'armour']
          : null;
  if (!kind || !m.text) continue;
  const t = clean(m.text);
  if (seenEnchant.has(kind[0] + t)) continue;
  seenEnchant.add(kind[0] + t);
  enchant.push({ s: kind[0], n: m.name || '', l: m.required_level ?? 1, t, tag: kind[1] });
}

mkdirSync('public/data', { recursive: true });
writeFileSync(OUT, JSON.stringify({ generated: new Date().toISOString().slice(0, 10), bases: uniqBases, mods: outMods }));
console.log(`${uniqBases.length} bases, ${outMods.length} afixos → ${OUT}`);
writeFileSync(OUT_CRAFT, JSON.stringify({ generated: new Date().toISOString().slice(0, 10), veiled, eldritch, enchant }));
console.log(`veiled: ${veiled.length}, eldritch: ${eldritch.length}, enchants: ${enchant.length} → ${OUT_CRAFT}`);
