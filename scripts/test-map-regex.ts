// Testes do regex de mapas: npm run test:regex
import { MAP_MODS, MAP_NAMES } from '../src/app/regex/map-mods.data';
import { atLeastNum, buildMapSearch, buildMapTokens, buildTradeQuery, SEARCH_LIMIT } from '../src/app/regex/map-mods';

let fails = 0;
const check = (ok: boolean, msg: string) => {
  if (!ok) {
    fails++;
    console.error('FALHOU:', msg);
  }
};

// 1) Todo mod tem token; o token acerta uma linha do próprio mod e nenhuma linha diferente de outro mod.
const tokens = buildMapTokens(MAP_MODS);
const sample = (l: string) => l.replace(/#/g, '37');
const allLines = [...new Set(MAP_MODS.flatMap((m) => m.patterns))];
for (const m of MAP_MODS) {
  const tok = tokens.get(m.id);
  check(!!tok, `sem token: ${m.text}`);
  if (!tok) continue;
  const re = new RegExp(tok, 'i');
  const own = m.patterns.filter((p) => re.test(sample(p)));
  check(own.length > 0, `token "${tok}" não acerta o próprio mod: ${m.text}`);
  const others = allLines.filter((l) => !m.patterns.includes(l) && re.test(sample(l)));
  check(others.length === 0, `token "${tok}" de "${m.text}" acerta outro mod: ${others.join(' | ')}`);
  const names = MAP_NAMES.filter((n) => re.test(n));
  check(names.length === 0, `token "${tok}" acerta nome de mapa: ${names.join(', ')}`);
}

// 2) Mínimos: "pelo menos n" para 1..299.
for (let n = 1; n < 300; n++) {
  const re = new RegExp('^' + atLeastNum(n) + '$');
  for (let v = 1; v < 1000; v++) {
    if (re.test(String(v)) !== v >= n) {
      check(false, `atLeastNum(${n}) = ${atLeastNum(n)} erra ${v}`);
      break;
    }
  }
}

// 3) A busca nunca passa de 250 caracteres, mesmo marcando tudo.
const all = MAP_MODS.map((m) => m.id);
for (const wantMode of ['any', 'all'] as const) {
  const s = buildMapSearch({ avoid: all.slice(0, 60), want: all.slice(60), wantMode, mins: { pack: 30, rarity: 50 }, corrupted: 'exclude', unidentified: 'any', mapTypes: {} }, tokens);
  check(s.text.length <= SEARCH_LIMIT, `busca com ${s.text.length} caracteres`);
  check(s.cut.length > 0, 'esperava mods cortados ao marcar tudo');
}

// 4) Trade: ids certos.
const defs = new Map(MAP_MODS.map((m) => [m.id, m]));
const regen = MAP_MODS.find((m) => /cannot Regenerate/.test(m.text))!;
const { query } = buildTradeQuery(
  { avoid: [regen.id], want: [], wantMode: 'any', mins: { pack: 30 }, corrupted: 'exclude', unidentified: 'any', mapTypes: { shaper: 'only', elder: 'exclude', blighted: 'exclude' }, tierMin: 16, tierMax: null, onlyEightMods: true, excludeValdo: true },
  defs,
);
const q = JSON.stringify(query);
check(q.includes(regen.trade!) && q.includes('"not"') && q.includes('"map_packsize":{"min":30}') && q.includes('"map_tier":{"min":16}'), `consulta do trade: ${q}`);

check(q.includes('"implicit.stat_1792283443|2"') && q.includes('"map_blighted":{"option":"false"}') && q.includes('"foil_variation":{"option":"none"}') && q.includes('pseudo_number_of_affix_mods'), `tipos/valdo/8 mods no trade: ${q}`);

// 5) Tipos de mapa no regex: excluídos no "!", desejados num termo próprio.
const typed = buildMapSearch({ avoid: [regen.id], want: [], wantMode: 'any', mins: {}, corrupted: 'any', unidentified: 'any', mapTypes: { shaper: 'only', elder: 'exclude', blightRavaged: 'exclude' } }, tokens);
check(typed.text === '"the shaper" "!the elder|50% value|reg"', `regex com tipos: ${typed.text}`);

console.log(fails ? `${fails} falha(s)` : `ok: ${tokens.size} tokens, mínimos 1..299, limite de ${SEARCH_LIMIT} e trade conferidos`);
process.exit(fails ? 1 : 0);
