// Gera public/data/craft-methods.json: catálogo dos métodos de craft do PoE1 para a aba Craft.
//
// Fontes:
//  - RePoE (fork mantido, MIT): https://repoe-fork.github.io/ — itens de craft (nome, descrição, ícone), essências,
//    fósseis e a bancada de craft. Dados do jogo © Grinding Gear Games.
//  - scripts/craft-manual.mjs: Harvest e Beastcraft (não são itens; listas feitas a partir do poedb).
// Ícones: https://web.poecdn.com/image/<arquivo .dds do jogo trocado por .png>.
// Uso: npm run data:craft   (rodar a cada liga nova)
//
// Os grupos de itens são listas de NOMES que existem nos dados do jogo (nada é inventado). O script avisa se algum
// nome da lista sumiu dos dados (item removido ou renomeado). LEGACY = itens que o autor confirmou como legado.

import { mkdirSync, writeFileSync } from 'node:fs';
import { BEASTCRAFT, HARVEST } from './craft-manual.mjs';

const UA = { 'User-Agent': 'ExileToolbox/0.1 (data import)' };
const OUT = 'public/data/craft-methods.json';
const ICON = (dds) => (dds ? 'Art/' + dds.replace(/^Art\//, '').replace(/\.dds$/, '.png') : '');

/** Itens que o autor marcou como legado (ainda existem no jogo, mas não caem mais). */
const LEGACY = new Set([
  'Djinn-Touched Vaal Orb',
  'Augmentation Implant', 'Regal Implant', 'Exalted Implant', 'Unstable Implant',
  'Armour Recombinator', 'Weapon Recombinator', 'Jewellery Recombinator',
]);
/** Todos os ressonadores alquímicos (Alchemical Resonator), confirmados pelo autor como legado. */
const isLegacy = (name) => LEGACY.has(name) || /Alchemical Resonator$/.test(name);

/** Grupos de itens de craft, pela ordem em que aparecem na aba. */
const ITEM_GROUPS = {
  currency: [
    'Orb of Transmutation', 'Orb of Augmentation', 'Orb of Alteration', 'Regal Orb', 'Orb of Alchemy', 'Chaos Orb',
    'Exalted Orb', 'Orb of Scouring', 'Orb of Annulment', 'Blessed Orb', 'Divine Orb', 'Orb of Chance', 'Vaal Orb',
    'Fracturing Orb', 'Mirror of Kalandra', 'Orb of Binding', "Jeweller's Orb", 'Orb of Fusing', 'Chromatic Orb',
    "Blacksmith's Whetstone", "Armourer's Scrap", "Glassblower's Bauble", 'Tempering Orb', 'Tailoring Orb',
    'Enkindling Orb', 'Instilling Orb', "Hinekora's Lock", 'Sacred Orb', 'Ancient Orb', 'Volatile Vaal Orb',
    'Djinn-Touched Vaal Orb', 'Reflecting Mist', 'Fading Reflecting Mist', 'Orb of Remembrance', 'Orb of Unravelling',
    'Foulborn Orb of Augmentation', 'Foulborn Regal Orb', 'Foulborn Exalted Orb',
  ],
  influence: [
    "Awakener's Orb", 'Orb of Dominance', "Crusader's Exalted Orb", "Redeemer's Exalted Orb", "Hunter's Exalted Orb",
    "Warlord's Exalted Orb", "Shaper's Exalted Orb", "Elder's Exalted Orb", 'Veiled Chaos Orb', 'Veiled Exalted Orb',
  ],
  eldritch: [
    'Lesser Eldritch Ichor', 'Greater Eldritch Ichor', 'Grand Eldritch Ichor', 'Exceptional Eldritch Ichor',
    'Lesser Eldritch Ember', 'Greater Eldritch Ember', 'Grand Eldritch Ember', 'Exceptional Eldritch Ember',
    'Orb of Conflict', 'Eldritch Chaos Orb', 'Eldritch Exalted Orb', 'Eldritch Orb of Annulment',
  ],
  tainted: [
    'Tainted Chromatic Orb', 'Tainted Orb of Fusing', "Tainted Jeweller's Orb", 'Tainted Chaos Orb',
    'Tainted Exalted Orb', 'Tainted Mythic Orb', "Tainted Armourer's Scrap", "Tainted Blacksmith's Whetstone",
    'Tainted Divine Teardrop',
  ],
  grafts: ['Augmentation Implant', 'Regal Implant', 'Exalted Implant', 'Unstable Implant'],
  recombinators: ['Armour Recombinator', 'Weapon Recombinator', 'Jewellery Recombinator'],
};

const [bases, mods, essences, fossils, bench] = await Promise.all(
  ['base_items', 'mods', 'essences', 'fossils', 'crafting_bench_options'].map((f) =>
    fetch(`https://repoe-fork.github.io/${f}.min.json`, { headers: UA }).then((r) => {
      if (!r.ok) throw new Error(`${f}: HTTP ${r.status}`);
      return r.json();
    }),
  ),
);

const clean = (t) => (t ?? '').replace(/\[([^\]|]+\|)?([^\]]+)\]/g, '$2').trim();
const released = Object.entries(bases).filter(([, b]) => b.release_state === 'released' && b.name && !/DNT/.test(b.name));
const byName = new Map();
for (const [id, b] of released) if (!byName.has(b.name)) byName.set(b.name, { id, ...b });
const nameOf = (id) => bases[id]?.name ?? id;

/** Item de craft no formato do catálogo. */
const item = (b) => ({
  n: b.name,
  i: ICON(b.visual_identity?.dds_file),
  d: clean(b.properties?.description),
  ...(isLegacy(b.name) ? { legacy: true } : {}),
});

const missing = [];
const groups = [];
for (const [id, names] of Object.entries(ITEM_GROUPS)) {
  const items = [];
  for (const n of names) {
    const b = byName.get(n);
    if (b) items.push(item(b));
    else missing.push(n);
  }
  groups.push({ id, items });
}

// ---------------------------------------------------------------- essências (um cartão por essência, com os tiers)
const ESSENCE_CLASS_ALIAS = { Warstaff: 'Staff', 'Rune Dagger': 'Dagger' };
const TIER_NAMES = ['Whispering', 'Muttering', 'Weeping', 'Wailing', 'Screaming', 'Shrieking', 'Deafening'];
const essenceCards = new Map();
for (const [id, e] of Object.entries(essences)) {
  const b = bases[id];
  if (!b || b.release_state !== 'released') continue;
  const m = /^(?:(\w+) )?(Essence of .+)$/.exec(b.name);
  const key = m ? m[2] : b.name; // "Remnant of Corruption" não tem tier
  const card = essenceCards.get(key) ?? { n: key, i: ICON(b.visual_identity?.dds_file), d: clean(b.properties?.description), tiers: [] };
  const byClass = {};
  const kinds = {}; // prefixo/sufixo do mod da essência em cada classe
  for (const [cls, modId] of Object.entries(e.mods ?? {})) {
    const t = clean(mods[modId]?.text);
    if (!t) continue;
    byClass[cls] = t;
    const g = mods[modId]?.generation_type;
    if (g === 'prefix' || g === 'suffix') kinds[cls] = g[0];
  }
  // A tabela de essências do jogo não tem colunas para Warstaff e Rune Dagger: elas usam as de Staff e Dagger.
  for (const [cls, from] of Object.entries(ESSENCE_CLASS_ALIAS)) {
    if (!byClass[cls] && byClass[from]) {
      byClass[cls] = byClass[from];
      if (kinds[from]) kinds[cls] = kinds[from];
    }
  }
  card.tiers.push({ n: b.name, t: m?.[1] ? TIER_NAMES.indexOf(m[1]) + 1 : 0, ilvl: e.item_level_restriction ?? 0, mods: byClass, k: kinds });
  card.i = ICON(b.visual_identity?.dds_file); // fica o ícone do tier mais alto
  essenceCards.set(key, card);
}
const essenceItems = [...essenceCards.values()].map((c) => ({ ...c, tiers: c.tiers.sort((a, b) => a.t - b.t) }));
essenceItems.sort((a, b) => a.n.localeCompare(b.n));
groups.push({ id: 'essence', items: essenceItems });

// ---------------------------------------------------------------- fósseis e ressonadores
const fossilItems = [];
const seenFossil = new Set();
for (const f of Object.values(fossils)) {
  const b = byName.get(f.name); // o registro do fóssil pode apontar para uma variante sem nome
  if (!b || seenFossil.has(f.name)) continue;
  seenFossil.add(f.name);
  fossilItems.push({ ...item(b), fx: Object.values(f.descriptions ?? {}) });
}
fossilItems.sort((a, b) => a.n.localeCompare(b.n));
const resonators = released
  .filter(([, b]) => b.item_class === 'DelveStackableSocketableCurrency')
  .map(([, b]) => b)
  .filter((b, i, l) => l.findIndex((x) => x.name === b.name) === i)
  .map(item);
groups.push({ id: 'fossil', items: [...fossilItems, ...resonators] });

// ---------------------------------------------------------------- catalisadores e omens (pela pasta do ícone)
const byFolder = (folder) =>
  released
    .filter(([, b]) => b.item_class === 'StackableCurrency' && (b.visual_identity?.dds_file ?? '').includes(`/${folder}/`))
    .map(([, b]) => b)
    .filter((b, i, l) => l.findIndex((x) => x.name === b.name) === i)
    .map(item)
    .sort((a, b) => a.n.localeCompare(b.n));
groups.push({ id: 'catalyst', items: byFolder('Catalysts') });
// Só os omens que agem num craft ("Will be Consumed when you use an Orb..."); os outros agem ao morrer, subir de nível...
groups.push({ id: 'omen', items: byFolder('Azmeri').filter((o) => o.n.startsWith('Omen of') && /when you use/i.test(o.d)) });

// ---------------------------------------------------------------- bancada de craft
const SOCKET = { R: 'Red', G: 'Green', B: 'Blue', W: 'White', N: 'any' };
const benchLabel = (a) => {
  if (a.add_explicit_mod) return clean(mods[a.add_explicit_mod]?.text);
  if (a.add_enchant_mod) return clean(mods[a.add_enchant_mod]?.text);
  if (a.change_socket_count) return `${a.change_socket_count} Sockets`;
  if (a.link_sockets) return `${a.link_sockets} Linked Sockets`;
  if (a.color_sockets) {
    const c = {};
    for (const ch of a.color_sockets) c[ch] = (c[ch] ?? 0) + 1;
    return 'Socket colours: ' + Object.entries(c).map(([k, n]) => `${n} ${SOCKET[k] ?? k}`).join(', ');
  }
  if (a.remove_crafted_mods) return 'Remove Crafted Mods';
  if (a.remove_enchantments) return 'Remove Enchantments';
  if (a.reroll_rarity) return 'Reforge the item to a new random rarity';
  if (a.reroll_rare_mods) return `Reforge a Rare item (${a.reroll_rare_mods})`;
  return '';
};
const benchKind = (a) => {
  if (a.add_explicit_mod) {
    const m = mods[a.add_explicit_mod];
    return m?.generation_type === 'suffix' ? 's' : m?.generation_type === 'prefix' ? 'p' : 'o';
  }
  if (a.add_enchant_mod) return 'e';
  if (a.change_socket_count || a.link_sockets || a.color_sockets) return 'k';
  return 'o';
};
// Opções iguais (mesmo texto e custo) que só mudam o tipo de item viram uma só, com os tipos juntos.
const benchMap = new Map();
for (const o of bench) {
  const t = benchLabel(o.actions);
  if (!t) continue;
  const cost = Object.entries(o.cost ?? {}).map(([cid, n]) => [nameOf(cid), n, ICON(bases[cid]?.visual_identity?.dds_file)]);
  const key = t + '|' + JSON.stringify(cost);
  const prev = benchMap.get(key);
  if (prev) prev.c = [...new Set([...prev.c, ...o.item_classes])];
  else benchMap.set(key, { n: t, k: benchKind(o.actions), c: [...o.item_classes], cost, tier: o.bench_tier ?? 0, i: cost[0]?.[2] ?? '' });
}
const benchItems = [...benchMap.values()];
groups.push({ id: 'bench', items: benchItems });

// ---------------------------------------------------------------- Harvest e Beastcraft
const LIFE = {
  W: 'Wild Crystallised Lifeforce',
  V: 'Vivid Crystallised Lifeforce',
  P: 'Primal Crystallised Lifeforce',
  S: 'Sacred Crystallised Lifeforce',
  R: 'Crystallised Rancour',
};
const iconOf = (name) => ICON(byName.get(name)?.visual_identity?.dds_file);
groups.push({
  id: 'harvest',
  items: HARVEST.map((h) => {
    const cost = h.cost.map(([k, n]) => [LIFE[k], n, iconOf(LIFE[k])]);
    return { n: h.n, g: h.g, cost, i: cost[0][2] };
  }),
});
const beastIcon = iconOf('Bestiary Orb');
groups.push({
  id: 'beast',
  items: BEASTCRAFT.map((b) => ({ n: b.n, g: b.g, ...(b.note ? { note: b.note } : {}), beasts: b.beasts, i: beastIcon })),
});

// ---------------------------------------------------------------- bases (para escolher o item do guia)
// a = atributo da armadura/escudo pelas tags do jogo (str, dex, int, str_dex, str_int, dex_int, str_dex_int, ward);
// im = implícitos da base.
const ATTR = /^(str_dex_int|str_dex|str_int|dex_int|str|dex|int|ward)_(armour|shield)$/;
const baseSeen = new Set();
const baseList = released
  .map(([, b]) => b)
  .filter((b) => b.domain === 'item' && !['HiddenItem', 'FishingRod'].includes(b.item_class))
  .filter((b) => (baseSeen.has(b.name) ? false : baseSeen.add(b.name)))
  .map((b) => {
    const attr = b.tags.map((t) => ATTR.exec(t)?.[1]).find(Boolean) ?? '';
    // im = implícitos da base (texto do jogo, com a faixa quando varia: "+(10-16) to all Attributes").
    const im = (b.implicits ?? []).map((id) => clean(mods[id]?.text)).filter(Boolean);
    return { n: b.name, c: b.item_class, a: attr, i: ICON(b.visual_identity?.dds_file), l: b.requirements?.level ?? 0, ...(im.length ? { im } : {}) };
  })
  .sort((x, y) => x.c.localeCompare(y.c) || x.l - y.l || x.n.localeCompare(y.n));

for (const n of missing) console.warn(`aviso: "${n}" não está nos dados do jogo (removido ou renomeado?)`);
mkdirSync('public/data', { recursive: true });
writeFileSync(OUT, JSON.stringify({ generated: new Date().toISOString().slice(0, 10), groups, bases: baseList }));
console.log(groups.map((g) => `${g.id}: ${g.items.length}`).join(', '), `| bases: ${baseList.length}`, '→', OUT);
