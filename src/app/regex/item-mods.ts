/**
 * Regex de itens do PoE1 para craft (ideia do poe.re/items; código e tokens próprios).
 *
 * Raro: o jogador põe o valor mínimo de cada mod. No texto avançado do item o valor vem seguido da faixa
 * do tier ("+85(70-84) to maximum Life"), então a busca é "<número >= mínimo>\(.*<fim da linha>$".
 * Mágico (spam de alteração): o jogador escolhe tiers e a busca procura o NOME do afixo no nome do item
 * ("Virile Two-Toned Boots of the Wind": prefixo no começo, sufixo no fim).
 */

import { atLeastNum, SEARCH_LIMIT } from './map-mods';

export interface ItemBase {
  /** nome */
  n: string;
  /** classe (Boots, Ring...) */
  c: string;
  /** tags do jogo */
  t: string[];
}

export interface RawMod {
  g: string;
  k: 'p' | 's';
  n: string;
  l: number;
  t: string;
  w: [string, number][];
}

export interface ItemData {
  generated: string;
  bases: ItemBase[];
  mods: RawMod[];
}

export type Influence = 'shaper' | 'elder' | 'crusader' | 'eyrie' | 'basilisk' | 'adjudicator';

/** Influências (tag do jogo → nome no jogo, em inglês e em português, como nos Orbes Exaltados de cada uma). */
export const INFLUENCES: { key: Influence; label: string; pt: string }[] = [
  { key: 'shaper', label: 'Shaper', pt: 'Criador' },
  { key: 'elder', label: 'Elder', pt: 'Ancião' },
  { key: 'crusader', label: 'Crusader', pt: 'Cruzado' },
  { key: 'eyrie', label: 'Redeemer', pt: 'Juiz' },
  { key: 'basilisk', label: 'Hunter', pt: 'Caçador' },
  { key: 'adjudicator', label: 'Warlord', pt: 'Senhor da Guerra' },
];

export interface Tier {
  name: string;
  level: number;
  text: string;
  /** [mín, máx] do primeiro número da linha-chave neste tier. */
  range: [number, number] | null;
}

export interface Family {
  /** Estável entre bases: tipo|grupo|linhas. */
  id: string;
  kind: 'p' | 's';
  /** Texto com as faixas de todos os tiers. */
  label: string;
  patterns: string[];
  tiers: Tier[];
  influence: Influence | null;
  /** Fim da linha-chave para a busca de raros ("o maximum life"); "§" = um número ou ")" do fim de uma faixa. */
  tail: string;
  /** Texto antes do primeiro número, quando só o fim não basta ("attacks have "). */
  head: string;
  /** A linha-chave tem número que varia: dá para pedir valor mínimo. */
  hasValue: boolean;
  /** Faixa total do valor da linha-chave. */
  range: [number, number] | null;
}

/** Linha em minúsculas com "#" no lugar dos números e faixas. */
export const normLine = (s: string) =>
  s
    .toLowerCase()
    .replace(/[+-]?\(?-?\d+(\.\d+)?(-\d+(\.\d+)?)?\)?/g, '#')
    .replace(/\s+/g, ' ')
    .trim();

/** Faixa do primeiro número da linha: "+(70-84) to..." → [70, 84]; "+5 to..." → [5, 5]. */
function firstRange(line: string): [number, number] | null {
  const m = line.match(/\((-?\d+(?:\.\d+)?)-(-?\d+(?:\.\d+)?)\)|(-?\d+(?:\.\d+)?)/);
  if (!m) return null;
  if (m[3] !== undefined) return [Number(m[3]), Number(m[3])];
  const a = Number(m[1]);
  const b = Number(m[2]);
  return [Math.min(a, b), Math.max(a, b)];
}

/** Junta as faixas de todos os tiers numa linha só: "(3-9)" + "(115-129)" → "(3-129)". */
function mergeRanges(variants: string[]): string {
  const re = /\((-?\d+(?:\.\d+)?)-(-?\d+(?:\.\d+)?)\)|(-?\d+(?:\.\d+)?)/g;
  const slots: { min: number; max: number }[] = [];
  for (const v of variants) {
    let i = 0;
    for (const m of v.matchAll(re)) {
      const a = Number(m[1] ?? m[3]);
      const b = Number(m[2] ?? m[3]);
      const s = (slots[i] ??= { min: Infinity, max: -Infinity });
      s.min = Math.min(s.min, a, b);
      s.max = Math.max(s.max, a, b);
      i++;
    }
  }
  let i = 0;
  return variants[0].replace(re, () => {
    const s = slots[i++];
    return s.min === s.max ? `${s.min}` : `(${s.min}-${s.max})`;
  });
}

/** Tags do item: as da base + as de influência ("boots" → "boots_shaper"). */
export function itemTags(base: ItemBase, infl: Influence[]): Set<string> {
  return new Set([...base.t, ...infl.flatMap((i) => base.t.map((t) => `${t}_${i}`))]);
}

/** Peso que vale: o da primeira tag da lista que o item tem (regra do jogo). */
function spawn(mod: RawMod, tags: Set<string>): { ok: boolean; influence: Influence | null } {
  const hit = mod.w.find(([t]) => tags.has(t));
  if (!hit || hit[1] <= 0) return { ok: false, influence: null };
  const inf = hit[0].match(/_(shaper|elder|crusader|eyrie|basilisk|adjudicator)$/);
  return { ok: true, influence: (inf?.[1] as Influence) ?? null };
}

const INFL_KEYS: Influence[] = ['shaper', 'elder', 'crusader', 'eyrie', 'basilisk', 'adjudicator'];
const linesCache = new WeakMap<ItemData, Map<string, string[]>>();

/**
 * Idioma do cliente do jogo para a busca: o regex usa o texto que aparece no jogo. Em inglês, nada muda;
 * em português, `line` traduz cada linha do mod (texto oficial) e `id` separa o cache.
 */
export interface ClientText {
  id: string;
  line: (en: string) => string;
}

/**
 * Linhas de todos os afixos que podem aparecer em QUALQUER base da classe (com qualquer influência).
 * Afixos de outras classes não aparecem no item; implícitos/crafted terminam com "(implicit)"/"(crafted)".
 */
function classLines(data: ItemData, cls: string, client?: ClientText): string[] {
  let byClass = linesCache.get(data);
  if (!byClass) linesCache.set(data, (byClass = new Map()));
  const ck = client ? `${cls}|${client.id}` : cls;
  let l = byClass.get(ck);
  if (!l) {
    const bases = data.bases.filter((b) => b.c === cls);
    const tagSets = bases.map((b) => itemTags(b, INFL_KEYS));
    const lines = new Set<string>();
    for (const m of data.mods) {
      if (tagSets.some((tags) => m.w.some(([t, w]) => w > 0 && tags.has(t))))
        for (const line of m.t.split('\n')) lines.add(normLine(client ? client.line(line) : line));
    }
    byClass.set(ck, (l = [...lines]));
  }
  return l;
}

/** Famílias de mods que podem aparecer na base (com as influências escolhidas). */
export function buildFamilies(data: ItemData, base: ItemBase, infl: Influence[], client?: ClientText): Family[] {
  const tags = itemTags(base, infl);
  const map = new Map<string, { kind: 'p' | 's'; influence: Influence | null; patterns: string[]; mods: RawMod[] }>();
  for (const m of data.mods) {
    const s = spawn(m, tags);
    if (!s.ok) continue;
    const patterns = m.t.split('\n').map(normLine);
    const id = `${m.k}|${m.g}|${patterns.join('/')}`;
    let f = map.get(id);
    if (!f) map.set(id, (f = { kind: m.k, influence: s.influence, patterns, mods: [] }));
    f.mods.push(m);
  }

  // Linhas que podem existir num item desta classe (para escolher o fim de linha único de cada família).
  const allLines = classLines(data, base.c, client);

  const out: Family[] = [];
  for (const [id, f] of map) {
    const tiers = [...f.mods]
      .sort((a, b) => b.l - a.l)
      .map((m) => ({ name: m.n, level: m.l, text: m.t, lines: m.t.split('\n') }));
    // Linhas como aparecem no cliente do jogo (em português, o texto oficial em PT).
    const cp = client ? tiers[0].lines.map((l) => normLine(client.line(l))) : f.patterns;
    // Linha-chave: a primeira (com número, de preferência) que dá uma busca única.
    const order = cp.map((_, i) => i).sort((a, b) => Number(!cp[b].includes('#')) - Number(!cp[a].includes('#')));
    let keyIdx = order[0];
    let key = keyFor(cp[keyIdx], allLines);
    for (const i of order) {
      const k = keyFor(cp[i], allLines);
      if (k.unique) {
        keyIdx = i;
        key = k;
        break;
      }
    }
    const { tail, head } = key;
    const ranges = tiers.map((t) => firstRange(t.lines[keyIdx] ?? ''));
    const nums = ranges.filter((r): r is [number, number] => !!r);
    const varies = cp[keyIdx].includes('#') && nums.some((r) => r[0] !== r[1]);
    out.push({
      id,
      kind: f.kind,
      label: mergeRanges(tiers.map((t) => t.text)),
      patterns: f.patterns,
      tiers: tiers.map((t, i) => ({ name: t.name, level: t.level, text: t.text, range: ranges[i] })),
      influence: f.influence,
      tail,
      head,
      hasValue: varies,
      range: nums.length ? [Math.min(...nums.map((r) => r[0])), Math.max(...nums.map((r) => r[1]))] : null,
    });
  }
  return out.sort((a, b) => Number(!!a.influence) - Number(!!b.influence) || a.label.localeCompare(b.label));
}

/** "#" vira "§" (na busca: um número, com ou sem a faixa do tier). */
const ph = (s: string) => s.replace(/#/g, '§');
const beforeNum = (l: string) => (l.includes('#') ? l.slice(0, l.indexOf('#')) : l);
const afterNum = (l: string) => (l.includes('#') ? l.slice(l.indexOf('#') + 1) : l);

/**
 * Chave da busca de uma linha: o menor fim (depois do primeiro número) que não termina nenhuma outra linha
 * diferente (a busca usa "$"). Linhas iguais em outras famílias podem casar: é o mesmo efeito no item.
 * Se o fim não basta ("Socketed Attacks/Spells have #% to ..."), usa também o texto antes do número.
 */
function keyFor(line: string, all: string[]): { tail: string; head: string; unique: boolean } {
  const others = all.filter((l) => l !== line).map(ph);
  const rest = ph(afterNum(line)).trimEnd();
  for (let len = 3; len <= rest.length; len++) {
    const tail = rest.slice(-len);
    if (tail.startsWith(' ')) continue;
    if (!others.some((o) => o.endsWith(tail))) return { tail, head: '', unique: true };
  }
  const tail = rest.trim();
  const conflicts = all.filter((l) => l !== line && ph(l).endsWith(tail));
  const before = beforeNum(line);
  for (let len = 2; len <= before.length; len++) {
    const head = before.slice(-len);
    if (head.startsWith(' ')) continue;
    if (!conflicts.some((o) => beforeNum(o).endsWith(head))) return { tail, head, unique: true };
  }
  return { tail, head: before.trimStart(), unique: false };
}

/* ---------------- Busca de raros (valores) ---------------- */

export type RareMode = 'all' | 'any' | 'prefixSuffix';

export interface RareInput {
  /** Família → valor mínimo (famílias com número) ou 1 (famílias sem número: "tem o mod"). */
  mins: Record<string, number>;
  mode: RareMode;
}

const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** Termo de uma família: "<antes>[+-]?<número >= mín>\(.*<fim>$" ("§" no fim = um número, com ou sem faixa). */
export function rareTerm(f: Family, min: number): string {
  const tail = esc(f.tail).replace(/§/g, '[\\d().-]+');
  const head = f.head ? esc(f.head) + '[+-]?' : '';
  if (!f.hasValue) return head ? `${head}\\d.*${tail}$` : `${tail}$`;
  return `${head}${atLeastNum(min)}\\(.*${tail}$`;
}

export interface ItemSearch {
  text: string;
  /** Famílias que não couberam nos 250 caracteres. */
  cut: string[];
}

export function buildRareSearch(input: RareInput, families: Family[]): ItemSearch {
  const res: ItemSearch = { text: '', cut: [] };
  const chosen = families.filter((f) => (input.mins[f.id] ?? 0) > 0);
  const terms = (list: Family[]) => list.map((f) => rareTerm(f, input.mins[f.id]));
  const render = (pre: Family[], suf: Family[]): string[] => {
    const all = [...pre, ...suf];
    if (input.mode === 'all') return terms(all).map((t) => `"${t}"`);
    if (input.mode === 'any') return all.length ? [`"${terms(all).join('|')}"`] : [];
    return [pre, suf].filter((l) => l.length).map((l) => `"${terms(l).join('|')}"`);
  };
  const pre: Family[] = [];
  const suf: Family[] = [];
  for (const f of chosen) {
    const p2 = f.kind === 'p' ? [...pre, f] : pre;
    const s2 = f.kind === 's' ? [...suf, f] : suf;
    if (render(p2, s2).join(' ').length > SEARCH_LIMIT) {
      res.cut.push(f.id);
      continue;
    }
    if (f.kind === 'p') pre.push(f);
    else suf.push(f);
  }
  res.text = render(pre, suf).join(' ');
  return res;
}

/* ---------------- Busca de mágicos (nomes dos afixos) ---------------- */

export type MagicMode = 'both' | 'any' | 'strict' | 'open';

export interface MagicInput {
  /** Família → nomes dos tiers escolhidos. */
  tiers: Record<string, string[]>;
  mode: MagicMode;
  base: ItemBase;
  /** Aceitar outras bases da mesma classe (só a última palavra do nome). */
  similar: boolean;
}

/**
 * Mágico no cliente em português: o nome do afixo muda com o gênero da base e não sabemos a posição dele no nome
 * do item em PT, então a busca procura só os nomes (sem ^ e $). `affix` dá os nomes em PT de cada afixo.
 */
export function buildMagicSearchLoose(input: MagicInput, families: Family[], affix: (en: string) => string[]): ItemSearch {
  const res: ItemSearch = { text: '', cut: [] };
  const render = (pre: string[], suf: string[]): string[] => {
    const alt = (l: string[]) => `"${[...new Set(l)].map(esc).join('|')}"`;
    if (input.mode === 'any' || input.mode === 'open') return pre.length || suf.length ? [alt([...pre, ...suf])] : [];
    return [pre.length ? alt(pre) : '', suf.length ? alt(suf) : ''].filter(Boolean);
  };
  const pre: string[] = [];
  const suf: string[] = [];
  for (const f of families) {
    const names = (input.tiers[f.id] ?? []).flatMap((n) => affix(n));
    if (!names.length) continue;
    const p2 = f.kind === 'p' ? [...pre, ...names] : pre;
    const s2 = f.kind === 's' ? [...suf, ...names] : suf;
    if (render(p2, s2).join(' ').length > SEARCH_LIMIT) {
      res.cut.push(f.id);
      continue;
    }
    if (f.kind === 'p') pre.push(...names);
    else suf.push(...names);
  }
  res.text = render(pre, suf).join(' ');
  return res;
}

export function buildMagicSearch(input: MagicInput, families: Family[]): ItemSearch {
  const res: ItemSearch = { text: '', cut: [] };
  const words = input.base.n.split(' ');
  const baseRe = input.similar && words.length > 1 ? `\\S+ ${esc(words[words.length - 1])}` : esc(input.base.n);

  const render = (pre: string[], suf: string[]): string[] => {
    const P = pre.length ? `(${pre.map(esc).join('|')}) ` : '';
    const S = suf.length ? `(${suf.map(esc).join('|')})$` : '';
    switch (input.mode) {
      case 'both': // os dois afixos desejados, mas aceita prefixo/sufixo vazio
        return [P && `"^${P}|^${baseRe}"`, S && `"${S}|${baseRe}$"`].filter(Boolean);
      case 'any':
        return P || S ? [`"${[P && `^${P}`, S].filter(Boolean).join('|')}"`] : [];
      case 'strict':
        return [P && `"^${P}"`, S && `"${S}"`].filter(Boolean);
      case 'open': // algum afixo desejado ou um espaço livre para aumentar
        return P || S ? [`"${[P && `^${P}`, S, `^${baseRe}`, `${baseRe}$`].filter(Boolean).join('|')}"`] : [];
    }
  };

  const pre: string[] = [];
  const suf: string[] = [];
  for (const f of families) {
    const names = input.tiers[f.id] ?? [];
    if (!names.length) continue;
    const p2 = f.kind === 'p' ? [...pre, ...names] : pre;
    const s2 = f.kind === 's' ? [...suf, ...names] : suf;
    if (render(p2, s2).join(' ').length > SEARCH_LIMIT) {
      res.cut.push(f.id);
      continue;
    }
    if (f.kind === 'p') pre.push(...names);
    else suf.push(...names);
  }
  res.text = render([...new Set(pre)], [...new Set(suf)]).join(' ');
  return res;
}
