/**
 * Lê o texto de um item copiado do jogo (Ctrl+C) ou do site de trade ("Copy item"). Formato do PoE1:
 *
 *   Item Class: Boots
 *   Rarity: Rare
 *   Havoc Span
 *   Serpentscale Boots
 *   --------
 *   Armour: 134 (augmented)
 *   --------
 *   Requirements: ...
 *   --------
 *   Sockets: W-W-W W
 *   --------
 *   Item Level: 61
 *   --------
 *   +6% chance to Suppress Spell Damage
 *   ...
 *   --------
 *   Note: ~b/o 1 chaos
 *
 * Seções separadas por "--------". Mods podem vir com marcas no fim: (implicit), (enchant), (crafted), (fractured).
 * Texto avançado (Ctrl+Alt+C): cada mod vem depois de um cabeçalho "{ Prefix Modifier "Virile" (Tier: 2) — Life }"
 * (prefixo/sufixo, implícito, bancada, fraturado), os valores trazem a faixa do tier ("+112(100-114)") e pode haver
 * linhas de explicação entre parênteses. A faixa e as explicações ficam de fora; o cabeçalho dá o tipo do mod.
 * Sem acesso ao jogo: só lê o texto que o jogador colou.
 *
 * Cliente em português: rótulos conferidos com um item real copiado do cliente em PT (texto avançado). A base e os
 * mods voltam para o inglês pelo tradutor do cliente (core/client-text.ts), porque o app guarda tudo em inglês.
 */

import { clientTranslator } from '../core/client-text';

export type Rarity = 'Normal' | 'Magic' | 'Rare' | 'Unique' | 'Gem' | 'Currency' | '';
export type ModKind = 'explicit' | 'implicit' | 'enchant' | 'crafted' | 'fractured';

export interface ItemMod {
  text: string;
  kind: ModKind;
  /** Prefixo (p) ou sufixo (s), quando o texto avançado diz. */
  slot?: 'p' | 's';
  /** Etiqueta mostrada no cartão (origem do mod no guia: essence, crafted...). */
  tag?: string;
  /** Mod que entrou neste passo do guia (destacado). */
  isNew?: boolean;
}

export interface ParsedItem {
  itemClass: string;
  rarity: Rarity;
  /** Nome do item raro/único (vazio em normal/mágico). */
  name: string;
  /** Primeira linha do nome em itens mágicos/normais (inclui os afixos no nome). */
  typeLine: string;
  /** Base reconhecida (ex.: "Serpentscale Boots"), ou vazio se não achou. */
  base: string;
  props: string[];
  requirements: string[];
  sockets: string;
  itemLevel: number;
  mods: ItemMod[];
  /** Corrompido, espelhado, influências ("Shaper Item")... */
  flags: string[];
  /** Itens montados no guia: qualidade e influências escolhidas no começo (chaves de INFLUENCES). */
  quality?: number;
  influences?: string[];
}

const SEP = /^-{4,}\s*$/;
const FLAG_LINE =
  /^(Corrupted|Mirrored|Split|Unidentified|Fractured Item|Synthesised Item|Shaper Item|Elder Item|Crusader Item|Hunter Item|Redeemer Item|Warlord Item|Searing Exarch Item|Eater of Worlds Item|Foulborn Item|Corrompido|Espelhado|Não Identificado|Item Trincado|Item Fixado|Item Rompido|Item Sintetizado|Item do (Criador|Ancião|Cruzado|Juiz|Caçador|Senhor da Guerra|Exarca Cauterizado|Devorador de Mundos))$/i;
const MARK = /\s*\((implicit|enchant|crafted|fractured|implícito|encantamento|refinado|trincado)\)\s*$/i;
const MARK_KIND: Record<string, ModKind> = {
  implicit: 'implicit',
  enchant: 'enchant',
  crafted: 'crafted',
  fractured: 'fractured',
  implícito: 'implicit',
  encantamento: 'enchant',
  refinado: 'crafted',
  trincado: 'fractured',
};

/** Rótulos do texto copiado: inglês e português (os do site de trade em PT). */
const LABEL = {
  cls: ['Item Class:', 'Classe do Item:'],
  rarity: ['Rarity:', 'Raridade:'],
  req: ['Requirements:', 'Requerimentos:', 'Requisitos:'],
  sockets: ['Sockets:', 'Encaixes:'],
  ilvl: ['Item Level:', 'Nível do Item:'],
  mlvl: ['Monster Level:', 'Nível dos Monstros:'],
};
/** Cabeçalho do texto avançado: "{ Prefix Modifier "Virile" (Tier: 2) — Life }". */
const HEADER = /^\{(.*)\}$/;
/** Linha só de explicação, entre parênteses ("(Afeta Golpes Corpo a Corpo...)"). */
const REMINDER = /^\(.*\)\.?$/;
/** Faixa do tier depois do valor, no texto avançado: "+112(100-114)", "-12(-12--9)%". */
const RANGE = /(\d)\(-?\d+(?:\.\d+)?--?\d+(?:\.\d+)?\)/g;
/** Observação no fim da linha do texto avançado ("— Unscalable Value"). */
const NOTE_TAIL = /\s+—\s+(Unscalable Value|Valor não escalável)$/i;

function headerKind(h: string): { kind: ModKind; slot?: 'p' | 's' } {
  const kind: ModKind = /implicit|implícit/i.test(h)
    ? 'implicit'
    : /enchant|encant/i.test(h)
      ? 'enchant'
      : /crafted|criado por mestre/i.test(h)
        ? 'crafted'
        : /fractured|rompido|fixado/i.test(h)
          ? 'fractured'
          : 'explicit';
  const slot = /prefix/i.test(h) ? 'p' : /suffix|sufixo/i.test(h) ? 's' : undefined;
  return { kind, slot };
}
const NOTE = /^(Note|Price|Nota|Preço):/;
const RARITY_PT: Record<string, Rarity> = {
  normal: 'Normal',
  mágico: 'Magic',
  raro: 'Rare',
  único: 'Unique',
  gema: 'Gem',
};

const startsWithAny = (l: string, list: string[]) => list.find((p) => l.startsWith(p));
const after = (l: string, list: string[]) => {
  const p = startsWithAny(l, list);
  return p ? l.slice(p.length).trim() : '';
};

/** Lê o texto; devolve null se não parecer um item do PoE1. */
export function parseItemText(text: string, baseNames: readonly string[] = []): ParsedItem | null {
  const lines = text.replace(/\r/g, '').split('\n').map((l) => l.trimEnd());
  const sections: string[][] = [[]];
  for (const l of lines) {
    if (SEP.test(l)) sections.push([]);
    else if (l.trim()) sections[sections.length - 1].push(l.trim());
  }
  const head = sections[0];
  const cls = head.find((l) => startsWithAny(l, LABEL.cls));
  const rar = head.find((l) => startsWithAny(l, LABEL.rarity));
  if (!rar) return null;
  // Texto do cliente em português: os rótulos em PT mostram (o tradutor devolve a base e os mods em inglês).
  const pt = rar.startsWith('Raridade:');
  const tr = pt ? clientTranslator() : null;
  const rarityText = after(rar, LABEL.rarity);

  const item: ParsedItem = {
    itemClass: cls ? after(cls, LABEL.cls) : '',
    rarity: pt ? (RARITY_PT[rarityText.toLowerCase()] ?? (rarityText as Rarity)) : (rarityText as Rarity),
    name: '',
    typeLine: '',
    base: '',
    props: [],
    requirements: [],
    sockets: '',
    itemLevel: 0,
    mods: [],
    flags: [],
  };
  const names = head.filter((l) => !startsWithAny(l, LABEL.cls) && !startsWithAny(l, LABEL.rarity));
  if ((item.rarity === 'Rare' || item.rarity === 'Unique') && names.length >= 2) {
    item.name = names[0];
    item.typeLine = names[1];
  } else {
    item.typeLine = names[0] ?? '';
  }
  item.base = findBase(item.typeLine, baseNames);
  if (!item.base && tr) item.base = tr.name(item.typeLine) ?? findBasePt(item.typeLine, baseNames, tr.ptOf);

  /** Mod em português volta para o inglês quando há tradução (o resto fica como veio). */
  const modText = (l: string) => {
    const raw = l.replace(MARK, '').replace(NOTE_TAIL, '').replace(RANGE, '$1');
    return tr ? (tr.line(raw) ?? raw) : raw;
  };
  // Texto avançado (Ctrl+Alt+C): só as seções com cabeçalhos "{ ... }" têm mods.
  const advanced = sections.some((s) => s.some((l) => HEADER.test(l)));

  let seenItemLevel = false;
  for (const sec of sections.slice(1)) {
    const first = sec[0] ?? '';
    if (!first) continue;
    if (advanced && sec.some((l) => HEADER.test(l))) {
      let cur: { kind: ModKind; slot?: 'p' | 's' } = { kind: 'explicit' };
      for (const l of sec) {
        const h = HEADER.exec(l);
        if (h) cur = headerKind(h[1]);
        else if (FLAG_LINE.test(l)) item.flags.push(l);
        else if (!REMINDER.test(l)) {
          const m = MARK.exec(l);
          const kind = m ? (MARK_KIND[m[1].toLowerCase()] ?? cur.kind) : cur.kind;
          item.mods.push(cur.slot ? { text: modText(l), kind, slot: cur.slot } : { text: modText(l), kind });
        }
      }
    } else if (startsWithAny(first, LABEL.req)) {
      item.requirements = sec.slice(1);
    } else if (startsWithAny(first, LABEL.sockets)) {
      item.sockets = after(first, LABEL.sockets);
    } else if (startsWithAny(first, LABEL.ilvl)) {
      item.itemLevel = parseInt(after(first, LABEL.ilvl), 10) || 0;
      seenItemLevel = true;
    } else if (startsWithAny(first, LABEL.mlvl)) {
      item.props.push(...sec);
    } else if (NOTE.test(first)) {
      // preço do trade: ignora
    } else if (sec.every((l) => FLAG_LINE.test(l))) {
      item.flags.push(...sec);
    } else if (advanced) {
      // Texto avançado sem cabeçalho: propriedades ou a descrição do item (mapas), não mods.
      item.props.push(...sec);
    } else if (!seenItemLevel && sec.every((l) => /^[^:]+: .+/.test(l) || /^(Quality|Qualidade)/.test(l))) {
      item.props.push(...sec);
    } else if (seenItemLevel || sec.some((l) => MARK.test(l))) {
      for (const l of sec) {
        if (FLAG_LINE.test(l)) {
          item.flags.push(l);
          continue;
        }
        const m = MARK.exec(l);
        item.mods.push({ text: modText(l), kind: m ? (MARK_KIND[m[1].toLowerCase()] ?? 'explicit') : 'explicit' });
      }
    } else {
      item.props.push(...sec);
    }
  }
  return item;
}

/** Acha a base no nome (raro: a 2ª linha; mágico: o nome inclui os afixos, então procura a base mais longa contida). */
export function findBase(typeLine: string, baseNames: readonly string[]): string {
  if (!typeLine) return '';
  if (baseNames.includes(typeLine)) return typeLine;
  let best = '';
  for (const b of baseNames) if (b.length > best.length && typeLine.includes(b)) best = b;
  return best;
}

/** Como findBase, com o nome em português: devolve a base em inglês cujo nome em PT está no nome do item. */
function findBasePt(typeLine: string, baseNames: readonly string[], ptOf: (en: string) => string | null): string {
  if (!typeLine) return '';
  let best = '';
  let bestLen = 0;
  for (const b of baseNames) {
    const p = ptOf(b);
    if (p && p.length > bestLen && typeLine.includes(p)) {
      best = b;
      bestLen = p.length;
    }
  }
  return best;
}
