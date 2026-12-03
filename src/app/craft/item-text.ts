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
 * Sem acesso ao jogo: só lê o texto que o jogador colou.
 */

export type Rarity = 'Normal' | 'Magic' | 'Rare' | 'Unique' | 'Gem' | 'Currency' | '';
export type ModKind = 'explicit' | 'implicit' | 'enchant' | 'crafted' | 'fractured';

export interface ItemMod {
  text: string;
  kind: ModKind;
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
}

const SEP = /^-{4,}\s*$/;
const FLAG_LINE = /^(Corrupted|Mirrored|Split|Unidentified|Fractured Item|Synthesised Item|Shaper Item|Elder Item|Crusader Item|Hunter Item|Redeemer Item|Warlord Item|Searing Exarch Item|Eater of Worlds Item|Foulborn Item)$/;
const MARK = /\s*\((implicit|enchant|crafted|fractured)\)\s*$/i;

/** Lê o texto; devolve null se não parecer um item do PoE1. */
export function parseItemText(text: string, baseNames: readonly string[] = []): ParsedItem | null {
  const lines = text.replace(/\r/g, '').split('\n').map((l) => l.trimEnd());
  const sections: string[][] = [[]];
  for (const l of lines) {
    if (SEP.test(l)) sections.push([]);
    else if (l.trim()) sections[sections.length - 1].push(l.trim());
  }
  const head = sections[0];
  const cls = head.find((l) => l.startsWith('Item Class:'));
  const rar = head.find((l) => l.startsWith('Rarity:'));
  if (!rar) return null;

  const item: ParsedItem = {
    itemClass: cls ? cls.slice('Item Class:'.length).trim() : '',
    rarity: rar.slice('Rarity:'.length).trim() as Rarity,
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
  const names = head.filter((l) => !l.startsWith('Item Class:') && !l.startsWith('Rarity:'));
  if ((item.rarity === 'Rare' || item.rarity === 'Unique') && names.length >= 2) {
    item.name = names[0];
    item.typeLine = names[1];
  } else {
    item.typeLine = names[0] ?? '';
  }
  item.base = findBase(item.typeLine, baseNames);

  let seenItemLevel = false;
  for (const sec of sections.slice(1)) {
    const first = sec[0] ?? '';
    if (!first) continue;
    if (first.startsWith('Requirements:')) {
      item.requirements = sec.slice(1);
    } else if (first.startsWith('Sockets:')) {
      item.sockets = first.slice('Sockets:'.length).trim();
    } else if (first.startsWith('Item Level:')) {
      item.itemLevel = parseInt(first.slice('Item Level:'.length), 10) || 0;
      seenItemLevel = true;
    } else if (/^(Note|Price):/.test(first)) {
      // preço do trade: ignora
    } else if (sec.every((l) => FLAG_LINE.test(l))) {
      item.flags.push(...sec);
    } else if (!seenItemLevel && sec.every((l) => /^[^:]+: .+/.test(l) || /^Quality/.test(l))) {
      item.props.push(...sec);
    } else if (seenItemLevel || sec.some((l) => MARK.test(l))) {
      for (const l of sec) {
        if (FLAG_LINE.test(l)) {
          item.flags.push(l);
          continue;
        }
        const m = MARK.exec(l);
        item.mods.push({ text: l.replace(MARK, ''), kind: (m?.[1].toLowerCase() as ModKind) ?? 'explicit' });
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
