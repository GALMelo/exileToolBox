/**
 * Regex de mapas do PoE1 para a busca do stash/vendedor (ideia do poe.re/maps; tokens calculados aqui).
 * Adaptado de src/app/core/map-regex.ts (busca de waystones do PoE2) do
 * Guia do Exilado (https://github.com/zahduk/guia-do-exilado), MIT, Copyright (c) 2026 Guia do Exilado contributors. Ver THIRD_PARTY_LICENSES.md.
 *
 * Sintaxe da busca do PoE1 (sem diferenciar maiúsculas): termos entre aspas separados por espaço = E;
 * "a|b" = OU; "!a|b" = NÃO (nem a nem b); aceita regex (".*", "[3-9]"...). Limite de 250 caracteres.
 *
 * Para cada modificador escolhemos o menor trecho do texto em inglês que não aparece em nenhum outro
 * modificador, nas linhas que todo mapa tem, nem nos nomes dos mapas.
 */

import { MAP_NAMES } from './map-mods.data';

export interface MapModDef {
  id: string;
  type: 'prefix' | 'suffix';
  /** Só aparece nos mapas de pesadelo (T17). */
  nightmare: boolean;
  /** Texto do jogo (inglês), com as faixas de todos os tiers; uma linha por "\n". */
  text: string;
  /** Linhas em minúsculas com "#" no lugar dos números. */
  patterns: string[];
  /** Id do stat no site de trade (para "abrir no trade"), quando existe. */
  trade: string | null;
}

export const SEARCH_LIMIT = 250;

/** Texto que aparece em (quase) todo mapa e que um token não pode acertar por engano. */
const COMMON = [
  'map tier',
  'atlas drops',
  'item quantity',
  'item rarity',
  'monster pack size',
  'more maps',
  'more currency',
  'more scarabs',
  'more divination cards',
  'more threads',
  'quality',
  'item level',
  'area level',
  'corrupted',
  'unidentified',
  'rarity: normal',
  'rarity: magic',
  'rarity: rare',
  'travel to this map by using it in a personal map device',
  'maps can only be used once',
  'map device',
  // tipos de mapa (implícitos e descrição)
  'area is influenced by the shaper',
  'area is influenced by the elder',
  'map contains # citadel',
  "area is influenced by the originator's memories",
  "map's item quantity modifiers also affect blight chest count at # value",
  // linhas de recompensa dos mods
  '# increased atlas drops in this area',
  '# increased rarity of items found in this area',
  '# increased pack size',
  '# more maps found in area',
  '# more currency found in area',
  '# more threads found in area',
  '# more divination cards found in area',
  '# more scarabs found in area',
];

/** Trechos sem número: o token não pode atravessar o "#". */
function segments(line: string): string[] {
  return line
    .split('#')
    .map((p) => p.trim())
    .filter(Boolean);
}

/**
 * Token de cada modificador (id → trecho curto). O token identifica UMA linha do mod: pode acertar
 * outros mods que têm exatamente a mesma linha (é o mesmo efeito no mapa), mas nenhuma outra linha.
 * Damos preferência às linhas que só esse mod tem. Mods sem token ficam de fora.
 */
/**
 * Cliente em português: rótulos que todo mapa tem. "Itens do Atlas", "Raridade de Itens", "Tamanho do Grupo de
 * Monstros", "Nível dos Monstros" e a descrição foram conferidos com um mapa copiado do cliente em PT; os outros
 * são os do site de trade em PT. As linhas de recompensa e os nomes dos mapas vêm traduzidos dos dados do jogo.
 */
export const COMMON_PT_LABELS = [
  'tier do mapa',
  'quantidade de itens',
  'raridade de itens',
  'tamanho do grupo de monstros',
  'tamanho de grupo',
  'itens do atlas',
  'nível dos monstros',
  'use isto em um dispositivo de mapas pessoal para ir a um mapa deste nível ou inferior',
  'mapas são de uso único',
  'mapa (nível',
  'nível da área',
  'nível do item',
  'qualidade',
  'corrompido',
  'não identificado',
  'raridade: normal',
  'raridade: mágico',
  'raridade: raro',
  'mapa',
];

/** Outro idioma do cliente: texto comum e nomes dos mapas nesse idioma, e as letras aceitas no token. */
export interface MapTokenLang {
  common: string[];
  names: string[];
  /** Classe de letras do regex (sem colchetes): "a-z" no inglês; com acentos no português. */
  letters: string;
}

/** Letras do português (minúsculas com acento). */
export const PT_LETTERS = 'a-zà-öø-ÿ';

export function buildMapTokens(defs: MapModDef[], lang?: MapTokenLang): Map<string, string> {
  const out = new Map<string, string>();
  const common = [...(lang ? lang.common : COMMON), ...(lang ? lang.names : MAP_NAMES)].map((b) => b.replace(/#/g, ' '));
  const L = lang?.letters ?? 'a-z';
  const okRe = new RegExp(`^[${L}][${L}' ,]*[${L}]$`);
  const subRe = new RegExp(`^[${L}%][${L}' ,%]*[${L}%]$`);
  const allLines = [...new Set(defs.flatMap((d) => d.patterns))];
  const owners = new Map<string, number>();
  for (const d of defs) for (const p of new Set(d.patterns)) owners.set(p, (owners.get(p) ?? 0) + 1);

  const tokenFor = (line: string): string => {
    const banned = [...allLines.filter((l) => l !== line).map((l) => l.replace(/#/g, ' ')), ...common];
    const ok = (tok: string) => okRe.test(tok) && !banned.some((b) => b.includes(tok));
    const segs = segments(line);
    const pick = (allowSpace: boolean) => {
      for (let len = 3; len <= 28; len++) {
        for (const seg of segs) {
          for (let i = 0; i + len <= seg.length; i++) {
            const tok = seg.slice(i, i + len);
            if (!allowSpace && tok.includes(' ')) continue;
            if (ok(tok)) return tok;
          }
        }
      }
      return '';
    };
    // Último recurso: atravessar o número com ".*" ("s have.*d ar"), testando como regex de verdade.
    const across = () => {
      const sample = (l: string) => l.replace(/#/g, '50');
      const others = banned.map(sample);
      const self = sample(line);
      let found = '';
      const subs = (s: string) => {
        const r: string[] = [];
        for (let len = 2; len <= 8; len++) for (let i = 0; i + len <= s.length; i++) r.push(s.slice(i, i + len));
        return r.filter((x) => subRe.test(x));
      };
      for (let k = 0; k + 1 < segs.length; k++) {
        for (const a of subs(segs[k])) {
          for (const b of subs(segs[k + 1])) {
            const tok = `${a}.*${b}`;
            if (found && tok.length >= found.length) continue;
            const re = new RegExp(tok);
            if (re.test(self) && !others.some((o) => re.test(o))) found = tok;
          }
        }
      }
      return found;
    };
    // Preferimos um pedaço de palavra ("hexp"); se não houver, aceitamos atravessar espaço ("t reg").
    return pick(false) || pick(true) || across();
  };

  const cache = new Map<string, string>();
  for (const def of defs) {
    // Linhas exclusivas do mod primeiro; entre elas, a de token mais curto.
    const lines = [...def.patterns].sort((a, b) => (owners.get(a) ?? 0) - (owners.get(b) ?? 0));
    let best = '';
    let bestOwners = Infinity;
    for (const line of lines) {
      const n = owners.get(line) ?? 0;
      if (best && n > bestOwners) break;
      if (!cache.has(line)) cache.set(line, tokenFor(line));
      const tok = cache.get(line)!;
      if (tok && (!best || tok.length < best.length)) {
        best = tok;
        bestOwners = n;
      }
    }
    if (best) out.set(def.id, best);
  }
  return out;
}

/* ---------------- Propriedades do mapa com valor mínimo ---------------- */

export type PropKey = 'pack' | 'rarity' | 'atlas' | 'maps' | 'currency' | 'scarabs' | 'divination';

/**
 * Propriedades com mínimo: começo da busca (trecho do rótulo no mapa) e filtro do trade, se houver.
 * prefixPt = rótulo no cliente em português (só os conferidos com um mapa real; os outros ficam só no trade).
 */
export const MAP_PROPS: { key: PropKey; label: string; prefix: string; prefixPt?: string; trade: string | null }[] = [
  { key: 'pack', label: 'Monster Pack Size', prefix: 'r pa', prefixPt: 'grupo de monstros:', trade: 'map_packsize' },
  { key: 'rarity', label: 'Item Rarity', prefix: 'm rar', prefixPt: 'raridade de itens:', trade: 'map_iir' },
  { key: 'atlas', label: 'Atlas Drops', prefix: 'as d', prefixPt: 'itens do atlas:', trade: 'map_bonus' },
  { key: 'maps', label: 'More Maps', prefix: 're maps', trade: null },
  { key: 'currency', label: 'More Currency', prefix: 'cy:', trade: null },
  { key: 'scarabs', label: 'More Scarabs', prefix: 'e sca', trade: null },
  { key: 'divination', label: 'More Divination Cards', prefix: 'e div', trade: null },
];

/** Números inteiros >= n (1..299) em regex curta: 30 → "([3-9].|\d..)", 15 → "(1[5-9]|[2-9].|\d..)". */
export function atLeastNum(n: number): string {
  n = Math.max(1, Math.min(299, Math.floor(n)));
  if (n < 10) return `(${n === 9 ? '9' : `[${n}-9]`}|\\d..?)`;
  if (n < 100) {
    const t = Math.floor(n / 10);
    const u = n % 10;
    const parts: string[] = [];
    if (u === 0) parts.push(t === 9 ? '9.' : `[${t}-9].`);
    else {
      parts.push(u === 9 ? `${t}9` : `${t}[${u}-9]`);
      if (t < 9) parts.push(t + 1 === 9 ? '9.' : `[${t + 1}-9].`);
    }
    parts.push('\\d..');
    return `(${parts.join('|')})`;
  }
  const h = Math.floor(n / 100);
  const r = n % 100;
  const t = Math.floor(r / 10);
  const u = r % 10;
  const parts: string[] = [];
  if (r === 0) parts.push(`[${h}-9]..`);
  else {
    parts.push(u === 0 ? `${h}[${t}-9].` : `${h}${t}[${u}-9]`);
    if (u !== 0 && t < 9) parts.push(`${h}[${t + 1}-9].`);
    if (h < 9) parts.push(`[${h + 1}-9]..`);
  }
  return `(${parts.join('|')})`;
}

/** Termo do mínimo; no cliente em português (pt), só as propriedades com rótulo conferido. */
export function minTerm(key: PropKey, min: number, pt = false): string {
  const p = MAP_PROPS.find((x) => x.key === key);
  const prefix = pt ? p?.prefixPt : p?.prefix;
  return prefix && min > 0 ? `"${prefix}.*${atLeastNum(min)}%"` : '';
}

/* ---------------- Montagem da busca ---------------- */

export type WantMode = 'any' | 'all';
export type TriState = 'any' | 'only' | 'exclude';

/* ---------------- Tipos de mapa ---------------- */

export type MapType = 'shaper' | 'elder' | 'conqueror' | 'originator' | 'blighted' | 'blightRavaged';

/**
 * Tipos de mapa: trecho do texto do jogo para o regex e como o trade filtra.
 * Shaper/Elder/Conqueror/Originator são implícitos (ids de stat); Blighted e Blight-ravaged são filtros próprios.
 */
export const MAP_TYPES: { key: MapType; label: string; regex: string; tradeIds?: string[]; tradeFilter?: string }[] = [
  { key: 'shaper', label: 'Shaper', regex: 'the shaper', tradeIds: ['implicit.stat_1792283443|1'] },
  { key: 'elder', label: 'Elder', regex: 'the elder', tradeIds: ['implicit.stat_1792283443|2'] },
  {
    key: 'conqueror',
    label: 'Conqueror',
    regex: 'citadel',
    tradeIds: ['implicit.stat_2563183002|1', 'implicit.stat_2563183002|2', 'implicit.stat_2563183002|3', 'implicit.stat_2563183002|4'],
  },
  { key: 'originator', label: 'Originator', regex: 'originator', tradeIds: ['implicit.stat_2696470877'] },
  { key: 'blighted', label: 'Blighted', regex: '25% value', tradeFilter: 'map_blighted' },
  { key: 'blightRavaged', label: 'Blight-ravaged', regex: '50% value', tradeFilter: 'map_uberblighted' },
];

export interface MapSearchInput {
  avoid: string[];
  want: string[];
  wantMode: WantMode;
  mins: Partial<Record<PropKey, number>>;
  corrupted: TriState;
  unidentified: TriState;
  /** Tanto faz / só esse tipo / sem esse tipo. */
  mapTypes: Partial<Record<MapType, TriState>>;
}

export interface MapSearch {
  text: string;
  /** Ids sem token único (não entram na busca). */
  noToken: string[];
  /** Ids que não couberam nos 250 caracteres. */
  cut: string[];
}

/** pt = cliente em português: mínimos pelos rótulos em PT (estado e tipos de mapa ficam de fora: não conferidos). */
export function buildMapSearch(input: MapSearchInput, tokens: Map<string, string>, pt = false): MapSearch {
  const res: MapSearch = { text: '', noToken: [], cut: [] };
  const terms: string[] = [];
  const total = (extra: string[]) => [...terms, ...extra].filter(Boolean).join(' ').length;
  const push = (t: string) => {
    if (t && total([t]) <= SEARCH_LIMIT) terms.push(t);
  };

  // Estado do mapa e mínimos primeiro (são curtos e escolhidos um a um).
  if (input.corrupted === 'only') push('"corrupted"');
  if (input.corrupted === 'exclude') push('"!corrupted"');
  if (input.unidentified === 'only') push('"unidentified"');
  if (input.unidentified === 'exclude') push('"!unidentified"');
  for (const p of MAP_PROPS) push(minTerm(p.key, input.mins[p.key] ?? 0, pt));

  // Evitar: um termo só, "!a|b|c". Os tipos de mapa excluídos entram primeiro (são curtos).
  const avoid: string[] = MAP_TYPES.filter((t) => input.mapTypes[t.key] === 'exclude').map((t) => t.regex);
  // Tipos desejados: "a|b" (um mapa só tem um tipo).
  const onlyTypes = MAP_TYPES.filter((t) => input.mapTypes[t.key] === 'only').map((t) => t.regex);
  if (onlyTypes.length) push('"' + onlyTypes.join('|') + '"');
  for (const id of input.avoid) {
    const tok = tokens.get(id);
    if (!tok) {
      res.noToken.push(id);
      continue;
    }
    if (total(['"!' + [...avoid, tok].join('|') + '"']) > SEARCH_LIMIT) {
      res.cut.push(id);
      continue;
    }
    avoid.push(tok);
  }
  if (avoid.length) terms.push('"!' + avoid.join('|') + '"');

  // Quero: "a|b" (pelo menos um) ou "a" "b" (todos).
  const want: string[] = [];
  const render = (parts: string[]) => (input.wantMode === 'all' ? parts.map((p) => `"${p}"`) : parts.length ? ['"' + parts.join('|') + '"'] : []);
  for (const id of input.want) {
    const tok = tokens.get(id);
    if (!tok) {
      res.noToken.push(id);
      continue;
    }
    if (total(render([...want, tok])) > SEARCH_LIMIT) {
      res.cut.push(id);
      continue;
    }
    want.push(tok);
  }
  terms.push(...render(want));

  res.text = terms.join(' ');
  return res;
}

/* ---------------- Busca no site de trade ---------------- */

export interface TradeInput extends MapSearchInput {
  tierMin: number | null;
  tierMax: number | null;
  /** Só mapas com 8 modificadores (prefixos + sufixos). */
  onlyEightMods: boolean;
  /** Tira os mapas de Valdo (variante "foil"). */
  excludeValdo: boolean;
}

/** Monta a consulta do trade oficial (mesmo formato do site): mods a evitar, desejados e mínimos. */
export function buildTradeQuery(input: TradeInput, defs: Map<string, MapModDef>): { query: object; skipped: string[] } {
  const skipped: string[] = [];
  const ids = (list: string[]) =>
    list.flatMap((id) => {
      const t = defs.get(id)?.trade;
      if (!t) skipped.push(id);
      return t ? [{ id: t }] : [];
    });

  const mapFilters: Record<string, object> = {};
  if (input.tierMin || input.tierMax) mapFilters['map_tier'] = { ...(input.tierMin ? { min: input.tierMin } : {}), ...(input.tierMax ? { max: input.tierMax } : {}) };
  for (const p of MAP_PROPS) {
    const v = input.mins[p.key] ?? 0;
    if (p.trade && v > 0) mapFilters[p.trade] = { min: v };
  }

  for (const t of MAP_TYPES) {
    const v = input.mapTypes[t.key] ?? 'any';
    if (t.tradeFilter && v !== 'any') mapFilters[t.tradeFilter] = { option: v === 'only' ? 'true' : 'false' };
  }

  const misc: Record<string, object> = {};
  if (input.corrupted !== 'any') misc['corrupted'] = { option: input.corrupted === 'only' ? 'true' : 'false' };
  if (input.unidentified !== 'any') misc['identified'] = { option: input.unidentified === 'only' ? 'false' : 'true' };
  if (input.excludeValdo) misc['foil_variation'] = { option: 'none' };

  const stats: object[] = [];
  const avoid = ids(input.avoid);
  if (avoid.length) stats.push({ type: 'not', filters: avoid });
  const want = ids(input.want);
  if (want.length) stats.push(input.wantMode === 'all' ? { type: 'and', filters: want } : { type: 'count', value: { min: 1 }, filters: want });
  // Tipos de mapa com id de stat: excluídos num "not", desejados num "pelo menos um".
  const typeIds = (v: TriState) => MAP_TYPES.filter((t) => t.tradeIds && input.mapTypes[t.key] === v).flatMap((t) => t.tradeIds!.map((id) => ({ id })));
  const typeNot = typeIds('exclude');
  if (typeNot.length) stats.push({ type: 'not', filters: typeNot });
  const typeOnly = typeIds('only');
  if (typeOnly.length) stats.push({ type: 'count', value: { min: 1 }, filters: typeOnly });
  if (input.onlyEightMods) stats.push({ type: 'and', filters: [{ id: 'pseudo.pseudo_number_of_affix_mods', value: { min: 8 } }] });

  const query = {
    query: {
      status: { option: 'securable' },
      stats: stats.length ? stats : [{ type: 'and', filters: [] }],
      filters: {
        type_filters: { filters: { category: { option: 'map' }, rarity: { option: 'nonunique' } } },
        ...(Object.keys(mapFilters).length ? { map_filters: { filters: mapFilters } } : {}),
        ...(Object.keys(misc).length ? { misc_filters: { filters: misc } } : {}),
      },
    },
    sort: { price: 'asc' },
  };
  return { query, skipped };
}
