/**
 * Estado do item num passo do guia: raridade + mods, cada um com o tipo (prefixo, sufixo, implícito) e a ORIGEM
 * (como o mod chegou: rolagem normal, essência, bancada, fraturado...). Cada passo herda o estado do anterior;
 * só guarda um estado próprio quando o autor muda o item naquele passo.
 */
import type { CraftItem } from './craft-data.service';
import type { CraftGuide } from './guides.service';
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

/** Converte para o formato do cartão de item (como se fosse um item lido do jogo). `fresh` = textos novos no passo. */
export function stateToParsed(st: ItemState, base: string, cls: string, fresh: Set<string> = new Set()): ParsedItem {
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
    itemLevel: 0,
    mods,
    flags: [],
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
  const out: ItemState[] = [fix((g.base.item.trim() && stateFromText(g.base.item, baseNames)) || emptyState())];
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
    const next = clone(st);
    next.r = 'Rare';
    next.mods.push({ t: text, k: tier.k?.[cls] ?? 'x', src: 'essence', n: tier.n });
    return sortMods(next);
  }
  if (group === 'bench' && (method.k === 'p' || method.k === 's')) {
    if (method.c?.length && !method.c.includes(cls)) return null;
    if (st.mods.some((m) => m.t === method.n)) return null;
    const next = clone(st);
    if (next.r === 'Normal') next.r = 'Magic';
    next.mods.push({ t: method.n, k: method.k, src: 'crafted' });
    return sortMods(next);
  }
  return null;
}
