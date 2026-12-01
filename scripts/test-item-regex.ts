// Testes do regex de itens: npm run test:regex
import { readFileSync } from 'node:fs';
import { buildFamilies, buildMagicSearch, buildRareSearch, INFLUENCES, ItemData, normLine, rareTerm } from '../src/app/regex/item-mods';
import { SEARCH_LIMIT } from '../src/app/regex/map-mods';

const data: ItemData = JSON.parse(readFileSync('public/data/item-mods.json', 'utf8'));
let fails = 0;
const check = (ok: boolean, msg: string) => {
  if (!ok) {
    fails++;
    if (fails < 30) console.error('FALHOU:', msg);
  }
};

// 1) Para uma base de cada classe (sem e com influências): a busca de cada família casa uma linha dela
//    e nenhuma linha diferente que pode existir nessa base. As linhas são simuladas como no texto avançado
//    do jogo: valor rolado seguido da faixa do tier ("+50(40-60) to maximum Life").
const sample = (pattern: string) => pattern.replace(/#/g, '50(40-60)');
const classes = [...new Set(data.bases.map((b) => b.c))];
let famCount = 0;
for (const cls of classes) {
  const base = data.bases.filter((b) => b.c === cls).at(-1)!;
  for (const infl of [[], INFLUENCES.slice(0, 2).map((i) => i.key)] as const) {
    const fams = buildFamilies(data, base, [...infl]);
    const lines = [...new Set(fams.flatMap((f) => f.patterns))];
    for (const f of fams) {
      famCount++;
      check(!!f.tail, `${cls}: sem fim de linha: ${f.label}`);
      const re = new RegExp(rareTerm(f, 1), 'i');
      check(f.patterns.some((p) => re.test(sample(p))), `${cls}: "${rareTerm(f, 1)}" não casa o próprio mod: ${f.label}`);
      const others = lines.filter((l) => !f.patterns.includes(l) && re.test(sample(l)));
      check(others.length === 0, `${cls}: "${rareTerm(f, 1)}" de "${f.label}" também casa: ${others.join(' | ')}`);
    }
  }
}

// 2) Raro: o valor rolado vem antes da faixa do tier no texto avançado.
const boots = data.bases.find((b) => b.n === 'Two-Toned Boots')!;
const fams = buildFamilies(data, boots, []);
const life = fams.find((f) => normLine(f.label) === '# to maximum life')!;
const rare = buildRareSearch({ mins: { [life.id]: 80 }, mode: 'all' }, fams).text;
const re = new RegExp(rare.slice(1, -1), 'i');
check(re.test('+85(70-84) to maximum Life'), `raro deveria casar 85: ${rare}`);
check(!re.test('+72(70-84) to maximum Life'), `raro não deveria casar 72: ${rare}`);
check(!re.test('+85(70-84) to maximum Life (crafted)'), `raro não deveria casar crafted: ${rare}`);

// 3) Mágico: nome do afixo no nome do item.
const t1 = life.tiers[0].name;
const magic = buildMagicSearch({ tiers: { [life.id]: [t1] }, mode: 'strict', base: boots, similar: true }, fams).text;
const mre = new RegExp(magic.slice(1, -1), 'i');
check(mre.test(`${t1} Two-Toned Boots of the Wind`), `mágico deveria casar: ${magic}`);
check(!mre.test('Hale Two-Toned Boots'), `mágico não deveria casar: ${magic}`);

// 4) Nunca passa de 250 caracteres.
const all = Object.fromEntries(fams.filter((f) => f.hasValue).map((f) => [f.id, 10]));
for (const mode of ['all', 'any', 'prefixSuffix'] as const) {
  const s = buildRareSearch({ mins: all, mode }, fams);
  check(s.text.length <= SEARCH_LIMIT, `raro com ${s.text.length} caracteres`);
}

console.log(fails ? `${fails} falha(s)` : `ok: ${famCount} famílias em ${classes.length} classes, raro, mágico e limite conferidos`);
process.exit(fails ? 1 : 0);
