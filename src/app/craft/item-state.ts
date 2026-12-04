/**
 * Estado do item num passo do guia: raridade + mods, cada um com o tipo (prefixo, sufixo, implícito) e a ORIGEM
 * (como o mod chegou: rolagem normal, essência, bancada, fraturado...). Cada passo herda o estado do anterior;
 * só guarda um estado próprio quando o autor muda o item naquele passo.
 */
import type { CraftItem } from './craft-data.service';
import type { CraftGuide, GuideBase } from './guides.service';
import { Family, normLine } from '../regex/item-mods';
import { ItemMod, ParsedItem, parseItemText } from './item-text';

/** p = prefixo, s = sufixo, i = implícito, x = não sei (veio colado do jogo). */
export type ModSlot = 'p' | 's' | 'i' | 'x';
export const MOD_SOURCES = ['normal', 'implicit', 'essence', 'crafted', 'fractured', 'harvest', 'eldritch', 'veiled', 'influence', 'corrupted', 'enchant'] as const;
export type ModSource = (typeof MOD_SOURCES)[number];
export type StateRarity = 'Normal' | 'Magic' | 'Rare';

export interface StateMod {
  /** Texto do mod (com as faixas do tier, ex.: "(85-109)% increased Physical Damage"). */
  t: string;
  k: ModSlot;
  src: ModSource;
  /** Nome do afixo (ex.: "Vicious"), quando veio da mod pool. */
  n?: string;
  /** Slot antes de virar implícito (para voltar a prefixo/sufixo ao trocar a origem). */
  pk?: ModSlot;
  /** Mod de influência: qual (chave de INFLUENCES: shaper, elder, crusader, eyrie, basilisk, adjudicator). */
  inf?: string;
  /** Implícito eldritch: p = Searing Exarch, s = Eater of Worlds. */
  side?: 'p' | 's';
}

export interface ItemState {
  r: StateRarity;
  mods: StateMod[];
}

export const emptyState = (): ItemState => ({ r: 'Normal', mods: [] });

/** Estado a partir de um item colado do jogo/trade. */
export function stateFromText(text: string, baseNames: readonly string[]): ItemState | null {
  const p = parseItemText(text, baseNames);
  if (!p) return null;
  const r: StateRarity = p.rarity === 'Magic' || p.rarity === 'Rare' ? p.rarity : 'Normal';
  return {
    r,
    mods: p.mods.map((m) => ({
      t: m.text,
      k: m.kind === 'implicit' || m.kind === 'enchant' ? 'i' : (m.slot ?? 'x'),
      src: m.kind === 'implicit' ? 'implicit' : m.kind === 'enchant' ? 'enchant' : m.kind === 'fractured' ? 'fractured' : m.kind === 'crafted' ? 'crafted' : 'normal',
    })),
  };
}

const ORDER: Record<ModSlot, number> = { i: 0, p: 1, s: 2, x: 3 };
/** Posição no item: enchants vêm antes dos implícitos (como no jogo). */
const rank = (m: StateMod) => (m.src === 'enchant' ? -1 : ORDER[m.k]);

/** Item inicial a partir da base escolhida: os implícitos dela, item normal. */
export function baseState(implicits: readonly string[] = []): ItemState {
  return { r: 'Normal', mods: implicits.map((t) => ({ t, k: 'i', src: 'implicit' })) };
}

/** Qualidade, nível e influências escolhidos no começo do guia. */
export type BaseInfo = Pick<GuideBase, 'q' | 'il' | 'inf'>;

/**
 * Converte para o formato do cartão de item (como se fosse um item lido do jogo). `fresh` = textos novos no passo;
 * `info` = qualidade, nível e influências do guia.
 */
export function stateToParsed(st: ItemState, base: string, cls: string, fresh: Set<string> = new Set(), info: BaseInfo = {}): ParsedItem {
  const mods: ItemMod[] = [...st.mods]
    .sort((a, b) => rank(a) - rank(b))
    .map((m) => ({
      text: m.t,
      kind: m.src === 'enchant' ? 'enchant' : m.k === 'i' ? 'implicit' : m.src === 'fractured' ? 'fractured' : m.src === 'crafted' ? 'crafted' : 'explicit',
      tag: m.src === 'normal' || m.src === 'enchant' || (m.k === 'i' && m.src === 'implicit') ? '' : m.src,
      isNew: fresh.has(m.t),
    }));
  return {
    itemClass: cls,
    rarity: st.r,
    name: '',
    typeLine: base,
    base,
    props: [],
    requirements: [],
    sockets: '',
    itemLevel: info.il ?? 0,
    mods,
    flags: [],
    ...(info.q ? { quality: info.q } : {}),
    ...(itemInfluences(st, info.inf).length ? { influences: itemInfluences(st, info.inf) } : {}),
  };
}

/**
 * Troca a origem do mod; "implicit" e "enchant" levam o mod para a seção de implícitos (e ele volta ao slot antigo
 * ao sair). Um implícito que vira "eldritch" continua implícito (implícitos do Searing Exarch/Eater of Worlds).
 */
export function withSource(m: StateMod, src: ModSource): StateMod {
  if (src === 'implicit' || src === 'enchant') return { ...m, src, k: 'i', pk: m.k === 'i' ? m.pk : m.k };
  if (m.k === 'i' && src === 'eldritch') return { ...m, src };
  if (m.k === 'i') {
    const { pk, ...rest } = m;
    return { ...rest, src, k: pk ?? 'x' };
  }
  return { ...m, src };
}

// ------------------------------------------------------------------ regras do jogo ao montar o item

/** Meta-craft da bancada que libera até 3 mods craftados. */
export const MULTI_CRAFT = 'Can have up to 3 Crafted Modifiers';

/** Por que o mod não entrou (vira aviso na tela). */
export type RuleError = 'inflMax' | 'inflEldritch' | 'eldritchInfl' | 'inflFractured' | 'fracturedInfl' | 'craftedMax' | 'prefixMax' | 'suffixMax';

/** Máximo de prefixos e de sufixos num item raro. */
export const MAX_AFFIX = 3;

export interface RuleResult {
  st: ItemState;
  err?: RuleError;
  /** O mod novo tomou o lugar de outro (enchant, veiled, implícito eldritch do mesmo lado). */
  replaced?: boolean;
}

/** Influências do item: as escolhidas no começo do guia + as dos mods de influência (no máximo 2 no jogo). */
export function itemInfluences(st: ItemState, baseInf: readonly string[] = []): string[] {
  return [...new Set([...baseInf, ...st.mods.filter((m) => m.src === 'influence' && m.inf).map((m) => m.inf!)])];
}

const hasInfluence = (st: ItemState, baseInf: readonly string[]) => itemInfluences(st, baseInf).length > 0 || st.mods.some((m) => m.src === 'influence');

/** Quantos mods craftados o item aceita: 1, ou 3 com o meta-craft "Can have up to 3 Crafted Modifiers". */
export function craftedLimit(st: ItemState): number {
  return st.mods.some((m) => m.src === 'crafted' && m.t === MULTI_CRAFT) ? 3 : 1;
}

/**
 * Põe o mod no item seguindo as regras do jogo:
 * - até 2 influências; item com influência não tem implícito eldritch (e vice-versa);
 * - item fraturado não tem influência (mas pode ter implícito eldritch);
 * - 1 enchant, 1 mod veiled e 1 implícito eldritch de cada lado (Exarch/Eater): o novo substitui o antigo;
 * - 1 mod craftado (um novo substitui o antigo), ou até 3 com o meta-craft "Can have up to 3 Crafted Modifiers";
 * - até 3 prefixos e 3 sufixos; item mágico com 2 prefixos ou 2 sufixos vira raro.
 */
export function addWithRules(st: ItemState, m: StateMod, baseInf: readonly string[] = []): RuleResult {
  if (st.mods.some((x) => x.t === m.t)) return { st };
  const fail = (err: RuleError): RuleResult => ({ st, err });
  let mods = st.mods;
  let replaced = false;
  const drop = (pred: (x: StateMod) => boolean) => {
    const keep = mods.filter((x) => !pred(x));
    replaced ||= keep.length !== mods.length;
    mods = keep;
  };
  switch (m.src) {
    case 'influence': {
      if (st.mods.some((x) => x.src === 'fractured')) return fail('inflFractured');
      if (st.mods.some((x) => x.src === 'eldritch')) return fail('inflEldritch');
      const infl = itemInfluences(st, baseInf);
      if (m.inf && !infl.includes(m.inf) && infl.length >= 2) return fail('inflMax');
      break;
    }
    case 'fractured':
      if (hasInfluence(st, baseInf)) return fail('fracturedInfl');
      break;
    case 'eldritch':
      if (hasInfluence(st, baseInf)) return fail('eldritchInfl');
      drop((x) => x.src === 'eldritch' && (!m.side || !x.side || x.side === m.side));
      break;
    case 'enchant':
      drop((x) => x.src === 'enchant');
      break;
    case 'veiled':
      drop((x) => x.src === 'veiled');
      break;
    case 'crafted': {
      const count = st.mods.filter((x) => x.src === 'crafted').length;
      const limit = m.t === MULTI_CRAFT ? 3 : craftedLimit(st);
      if (count >= limit) {
        // Sem o meta-craft só cabe 1: o novo toma o lugar do antigo. Com ele (3 cheios), não entra.
        if (limit > 1) return fail('craftedMax');
        drop((x) => x.src === 'crafted');
      }
      break;
    }
  }
  if (m.k === 'p' || m.k === 's') {
    if (mods.filter((x) => x.k === m.k).length >= MAX_AFFIX) return fail(m.k === 'p' ? 'prefixMax' : 'suffixMax');
  }
  // Prefixo/sufixo num item normal o deixa mágico (raro se passar de 1 prefixo ou 1 sufixo); enchant e implícitos
  // não mudam a raridade.
  const all = [...mods, m];
  let r = st.r === 'Normal' && m.k !== 'i' ? 'Magic' : st.r;
  if (r === 'Magic' && (all.filter((x) => x.k === 'p').length > 1 || all.filter((x) => x.k === 's').length > 1)) r = 'Rare';
  return { st: sortMods({ r, mods: all }), ...(replaced ? { replaced } : {}) };
}

/** Troca a origem do mod k seguindo as mesmas regras (ex.: marcar como fraturado num item com influência). */
export function setSourceWithRules(st: ItemState, k: number, src: ModSource, baseInf: readonly string[] = []): RuleResult {
  const m = st.mods[k];
  if (!m || m.src === src) return { st };
  const rest: ItemState = { r: st.r, mods: st.mods.filter((_, j) => j !== k) };
  const res = addWithRules(rest, withSource(m, src), baseInf);
  return res.err ? { st, err: res.err } : { ...res, st: { ...res.st, r: st.r } };
}

/** Textos que existem em `now` e não existiam em `before` (para destacar o que mudou no passo). */
export function newMods(before: ItemState | null, now: ItemState): Set<string> {
  const had = new Set(before?.mods.map((m) => m.t) ?? []);
  return new Set(now.mods.filter((m) => !had.has(m.t)).map((m) => m.t));
}

const clone = (st: ItemState): ItemState => ({ r: st.r, mods: st.mods.map((m) => ({ ...m })) });

/** Ordem do jogo: enchants, implícitos, prefixos, sufixos (e os de tipo desconhecido por último). */
export function sortMods(st: ItemState): ItemState {
  return { ...st, mods: [...st.mods].sort((a, b) => rank(a) - rank(b)) };
}

/** Descobre prefixo/sufixo dos mods sem tipo (colados do jogo) comparando o texto com a mod pool da base. */
export function slotClassifier(families: Family[]): (text: string) => 'p' | 's' | null {
  const map = new Map<string, 'p' | 's'>();
  for (const f of families) map.set(f.patterns.join('/'), f.kind);
  return (text) => map.get(text.split(/\r?\n/).map(normLine).join('/')) ?? null;
}

/**
 * Item em cada ponto do guia: [0] = item inicial, [i] = depois do passo i.
 * Um passo sem estado próprio herda o anterior (ou usa o item colado no modo antigo).
 */
export function stepStates(g: CraftGuide, baseNames: readonly string[], slotOf?: (text: string) => 'p' | 's' | null): ItemState[] {
  const fix = (st: ItemState): ItemState =>
    sortMods(slotOf ? { ...st, mods: st.mods.map((m) => (m.k === 'x' ? { ...m, k: slotOf(m.t) ?? 'x' } : m)) } : st);
  const out: ItemState[] = [fix((g.base.item.trim() && stateFromText(g.base.item, baseNames)) || (g.base.st ? clone(g.base.st) : emptyState()))];
  for (const s of g.steps) {
    const prev = out[out.length - 1];
    out.push(fix(s.st ? clone(s.st) : (s.item.trim() && stateFromText(s.item, baseNames)) || clone(prev)));
  }
  return out;
}

/**
 * Efeito do método no item, quando dá para saber: essência = mod da essência na classe do item (o tier mais alto
 * que tem mod para a classe) e o item vira raro; bancada = mod craftado. Os outros métodos não mexem sozinhos.
 */
export function applyMethod(st: ItemState, group: string, method: CraftItem, cls: string): ItemState | null {
  if (group === 'essence') {
    const tier = [...(method.tiers ?? [])].reverse().find((t) => t.mods[cls]);
    if (!tier) return null;
    const text = tier.mods[cls];
    if (st.mods.some((m) => m.t === text)) return null;
    const res = addWithRules(st, { t: text, k: tier.k?.[cls] ?? 'x', src: 'essence', n: tier.n });
    return res.err ? null : { ...res.st, r: 'Rare' };
  }
  if (group === 'bench' && (method.k === 'p' || method.k === 's')) {
    if (method.c?.length && !method.c.includes(cls)) return null;
    const res = addWithRules(st, { t: method.n, k: method.k, src: 'crafted' });
    return res.err || res.st === st ? null : res.st;
  }
  return null;
}
