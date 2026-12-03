// Teste dos textos em português (src/app/core/pt-text.ts) com o arquivo real public/data/pt-br.json, do regex no
// cliente em português e da leitura de um item copiado em PT. Rodado por `npm run test:regex`.
// O formato do item em PT abaixo segue os rótulos do site de trade em PT: ainda não foi conferido com o jogo.
import { readFileSync } from 'node:fs';
import { setClientTranslator } from '../src/app/core/client-text';
import { PtData, PtText } from '../src/app/core/pt-text';
import { parseItemText } from '../src/app/craft/item-text';
import { buildFamilies, buildRareSearch, ItemData, normLine } from '../src/app/regex/item-mods';
import { MAP_MODS, MAP_NAMES } from '../src/app/regex/map-mods.data';
import { buildMapTokens, COMMON_PT_LABELS, PT_LETTERS } from '../src/app/regex/map-mods';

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

if (fails) process.exit(1);
console.log(`ok: textos em PT (nomes, mods, volta do PT), item colado em PT, regex em PT (mapas: ${tokens.size} tokens)`);
