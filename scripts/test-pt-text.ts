// Teste dos textos em português (src/app/core/pt-text.ts) com o arquivo real public/data/pt-br.json, do regex no
// cliente em português e da leitura de um item copiado em PT. Rodado por `npm run test:regex`.
// scripts/fixtures/pt-*.txt = itens reais copiados do cliente em PT (texto avançado, Ctrl+Alt+C).
import { readFileSync } from 'node:fs';
import { setClientTranslator } from '../src/app/core/client-text';
import { PtData, PtText } from '../src/app/core/pt-text';
import { parseItemText } from '../src/app/craft/item-text';
import { buildFamilies, buildRareSearch, ItemData, normLine } from '../src/app/regex/item-mods';
import { MAP_MODS, MAP_NAMES } from '../src/app/regex/map-mods.data';
import { buildMapSearch, buildMapTokens, COMMON_PT_LABELS, PT_LETTERS } from '../src/app/regex/map-mods';
import { stateFromText } from '../src/app/craft/item-state';

let fails = 0;
const check = (ok: boolean, msg: string) => {
  if (!ok) {
    fails++;
    console.error('FALHOU:', msg);
  }
};
const pt = new PtText(JSON.parse(readFileSync('public/data/pt-br.json', 'utf8')) as PtData);

// Nomes e classes (texto oficial).
check(pt.name('Chaos Orb') === 'Orbe do Caos', 'Chaos Orb → Orbe do Caos');
check(pt.cls('Two Hand Axe') === 'Machados de Duas Mãos', 'classe Two Hand Axe em PT');
check(!!pt.name('Essence of Contempt'), 'cartão da essência tem nome em PT');

// Mods: números do inglês no lugar certo.
check(pt.line('+(10-24) to maximum Life') === '+(10-24) de vida máxima', 'vida máxima');
check(pt.line('Adds (31-42) to (65-75) Physical Damage') === 'Adiciona de (31-42) a (65-75) de dano físico', 'dano físico com dois números');
check(pt.text('Upgrades a normal item to a magic item').startsWith('Aprimora'), 'descrição da moeda');
check(pt.text('Rare items') === 'Itens raros', 'tradução manual (Beastcraft)');

// Volta do português (item colado do cliente em PT).
check(pt.lineToEn('+85 de vida máxima') === '+85 to maximum Life', 'PT → EN: vida');
check(pt.lineToEn('Adiciona de 31 a 70 de dano físico') === 'Adds 31 to 70 Physical Damage', 'PT → EN: dano físico');
check(pt.nameToEn('Machado Vaal') === 'Vaal Axe', 'PT → EN: base');

// Item copiado do cliente em PT (rótulos do trade em PT; experimental).
setClientTranslator({ name: (s) => pt.nameToEn(s), line: (s) => pt.lineToEn(s), ptOf: (en) => pt.name(en) });
const it = parseItemText(
  `Classe do Item: Machados de Duas Mãos
Raridade: Raro
Lâmina Sombria
Machado Vaal
--------
Nível do Item: 84
--------
Adiciona de 31 a 70 de dano físico
+85 de vida máxima (refinado)`,
  ['Vaal Axe', 'Staff'],
);
check(it?.rarity === 'Rare' && it.base === 'Vaal Axe', 'item em PT: raridade e base');
check(it?.mods[0]?.text === 'Adds 31 to 70 Physical Damage', 'item em PT: mod volta para o inglês');
check(it?.mods[1]?.kind === 'crafted', 'item em PT: marca (refinado)');
// Itens reais copiados do cliente em PT (texto avançado: cabeçalhos "{ Mod Prefixo ... }", faixas, explicações).
const items0 = JSON.parse(readFileSync('public/data/item-mods.json', 'utf8')) as ItemData;
const baseNames = items0.bases.map((b) => b.n);
const glovesTxt = readFileSync('scripts/fixtures/pt-gloves.txt', 'utf8');
const gloves = parseItemText(glovesTxt, baseNames);
const gm = gloves?.mods ?? [];
check(gloves?.base === 'Leviathan Gauntlets' && gloves.rarity === 'Rare' && gloves.itemLevel === 85, 'luvas PT: base, raridade, nível');
check(gm.length === 10, `luvas PT: 10 linhas de mod (${gm.length})`);
check(gm[0]?.text === '9% increased Attack Speed' && gm[0].kind === 'implicit', 'luvas PT: implícito do Exarca');
check(gm[1]?.text === '20% chance to Impale Enemies on Hit with Attacks' && gm[1].kind === 'implicit', 'luvas PT: implícito do Devorador (sem a explicação)');
check(gm[2]?.text === '+112 to maximum Life' && gm[2].slot === 'p', 'luvas PT: vida sem a faixa, prefixo');
check(gm.some((m) => m.text === '+0.1 metres to Melee Strike Range' && m.kind === 'crafted'), 'luvas PT: mod da bancada');
check(gm.some((m) => m.text === '+585 to Accuracy Rating' && m.kind === 'fractured' && m.slot === 's'), 'luvas PT: sufixo fraturado');
check(gm.every((m) => !m.text.startsWith('(') && !/[à-ú]/i.test(m.text)), 'luvas PT: todos os mods voltaram para o inglês');
check(!!gloves?.flags.includes('Item do Exarca Cauterizado'), 'luvas PT: influência nas marcas');
const gst = stateFromText(glovesTxt, baseNames);
check(gst?.mods.filter((m) => m.k === 'p').length === 5 && gst.mods.filter((m) => m.k === 's').length === 3, 'luvas PT: prefixos e sufixos no estado do guia');
const mapTxt = readFileSync('scripts/fixtures/pt-map.txt', 'utf8');
const map = parseItemText(mapTxt, baseNames);
check(
  JSON.stringify(map?.mods.map((m) => m.text)) ===
    JSON.stringify(['25% increased Monster Damage', 'Area contains two Unique Bosses', 'Monsters cannot be Leeched from', 'Players have -12% to all maximum Resistances']),
  `mapa PT: mods (${map?.mods.map((m) => m.text).join(' | ')})`,
);
setClientTranslator(null);

// Regex de itens no cliente em PT: a busca usa o texto em PT e é diferente da em inglês.
const items = JSON.parse(readFileSync('public/data/item-mods.json', 'utf8')) as ItemData;
const vaal = items.bases.find((b) => b.n === 'Vaal Axe')!;
const famEn = buildFamilies(items, vaal, []);
const famPt = buildFamilies(items, vaal, [], { id: 'pt', line: (l) => pt.line(l) ?? l });
check(famEn.length === famPt.length && famEn.every((f, i) => f.id === famPt[i].id), 'mesmas famílias (ids estáveis) nos dois idiomas');
const phys = famPt.find((f) => /Physical Damage$/.test(f.label) && f.kind === 'p' && /^Adds/.test(f.label));
const rare = phys ? buildRareSearch({ mins: { [phys.id]: 20 }, mode: 'all' }, famPt).text : '';
const rareEn = phys ? buildRareSearch({ mins: { [phys.id]: 20 }, mode: 'all' }, famEn).text : '';
check(rare.includes('sico$') && rare !== rareEn, `regex de raro em PT termina no texto em PT (${rare} / inglês: ${rareEn})`);

// Luvas reais em PT: a busca de raro (valor seguido da faixa do tier, como no texto avançado que a busca do stash
// usa) acerta a vida, a resistência a caos e a velocidade de ataque.
const gauntlets = items.bases.find((b) => b.n === 'Leviathan Gauntlets')!;
const famG = buildFamilies(items, gauntlets, [], { id: 'pt', line: (l) => pt.line(l) ?? l });
const famGEn = buildFamilies(items, gauntlets, []);
const glovesShown = glovesTxt
  .split('\n')
  .filter((l) => !/^\{/.test(l))
  .join('\n');
for (const [re, min, ok] of [
  [/^# to maximum life$/, 100, true],
  [/^#% to chaos resistance$/, 30, true],
  [/^#% increased attack speed$/, 10, true],
  [/^# to maximum life$/, 120, false],
] as [RegExp, number, boolean][]) {
  const en = famGEn.find((x) => x.patterns.length === 1 && x.tiers.length > 3 && re.test(x.patterns[0]));
  const f = famG.find((x) => x.id === en?.id);
  const q = f ? buildRareSearch({ mins: { [f.id]: min }, mode: 'all' }, famG).text.replace(/^"|"$/g, '') : '';
  const hit = !!q && glovesShown.split('\n').some((l) => new RegExp(q, 'i').test(l));
  check(hit === ok, `luvas reais em PT: ${f?.label ?? re} >= ${min} ${ok ? 'acerta' : 'não acerta'} (${q})`);
}

// Regex de mapas no cliente em PT: tokens em PT para quase todos os mods.
const defs = MAP_MODS.flatMap((m) => {
  const lines = m.text.split('\n').map((l) => pt.line(l));
  return lines.every(Boolean) ? [{ ...m, text: lines.join('\n'), patterns: lines.map((l) => normLine(l!)) }] : [];
});
const names = MAP_NAMES.map((n) => pt.nameCI(n)?.toLowerCase()).filter((n): n is string => !!n);
const tokens = buildMapTokens(defs, { common: COMMON_PT_LABELS, names, letters: PT_LETTERS });
check(defs.length / MAP_MODS.length > 0.95, `mods de mapa traduzidos: ${defs.length}/${MAP_MODS.length}`);
check(tokens.size / defs.length > 0.9, `tokens de mapa em PT: ${tokens.size}/${defs.length}`);
// Cada token acerta a linha do próprio mod e nenhuma linha de outro mod diferente.
const allLines = defs.flatMap((d) => d.patterns.map((p) => ({ id: d.id, line: p.replace(/#/g, '50') })));
for (const d of defs) {
  const tok = tokens.get(d.id);
  if (!tok) continue;
  const re = new RegExp(tok);
  const own = new Set(d.patterns);
  const bad = allLines.filter((x) => x.id !== d.id && re.test(x.line) && !own.has(normLine(x.line)));
  check(!bad.length, `token "${tok}" (${d.id}) acerta outro mod: ${bad[0]?.line}`);
}

// O mapa real em PT (texto que a busca do stash vê: sem as faixas nem os cabeçalhos).
const shown = mapTxt
  .split('\n')
  .filter((l) => !/^\{/.test(l))
  .map((l) => l.replace(/(\d)\(-?\d+--?\d+\)/g, '$1').replace(/\s+—\s+Valor não escalável$/, ''))
  .join('\n')
  .toLowerCase();
const mapIds = ['MapMonsterDamage2MapWorlds', 'MapTwoBossesMapWorlds', 'MapMonsterLifeLeechImmunityMapWorlds', 'MapPlayerMaxResists1MapWorlds'];
for (const id of mapIds) check(!!tokens.get(id) && new RegExp(tokens.get(id)!).test(shown), `mapa real em PT: token de ${id} acerta`);
// Tokens de outros mods não acertam o mapa real (fora os que têm a mesma linha).
const own = new Set(mapIds.flatMap((id) => defs.find((d) => d.id === id)?.patterns ?? []));
for (const d of defs) {
  const tok = tokens.get(d.id);
  if (!tok || mapIds.includes(d.id) || d.patterns.some((p) => own.has(p))) continue;
  check(!new RegExp(tok).test(shown), `mapa real em PT: token "${tok}" (${d.id}) acerta por engano`);
}
const unquote = (t: string) => t.split('" "').map((x) => x.replace(/^"|"$/g, ''));
const okMins = buildMapSearch({ avoid: [], want: [], wantMode: 'all', mins: { pack: 25, rarity: 40, atlas: 70 }, corrupted: 'any', unidentified: 'any', mapTypes: {} }, tokens, true);
check(unquote(okMins.text).length === 3 && unquote(okMins.text).every((t) => new RegExp(t).test(shown)), `mapa real em PT: mínimos acertam (${okMins.text})`);
const highMin = buildMapSearch({ avoid: [], want: [], wantMode: 'all', mins: { pack: 30 }, corrupted: 'any', unidentified: 'any', mapTypes: {} }, tokens, true);
check(!new RegExp(unquote(highMin.text)[0]).test(shown), 'mapa real em PT: mínimo acima do valor não acerta');

if (fails) process.exit(1);
console.log(`ok: textos em PT (nomes, mods, volta do PT), item colado em PT, regex em PT (mapas: ${tokens.size} tokens)`);
