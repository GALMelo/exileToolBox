// Teste do leitor de item copiado do jogo/trade (src/app/craft/item-text.ts). Rodado por `npm run test:regex`.
import { parseItemText } from '../src/app/craft/item-text';

let fails = 0;
const check = (ok: boolean, msg: string) => {
  if (!ok) {
    fails++;
    console.error('FALHOU:', msg);
  }
};
const BASES = ['Serpentscale Boots', 'Vaal Axe', 'Ezomyte Staff', 'Staff', 'Two-Toned Boots'];

// Exemplo do autor (Copy item do trade).
const rare = parseItemText(
  `Item Class: Boots
Rarity: Rare
Havoc Span
Serpentscale Boots
--------
Armour: 134 (augmented)
Evasion Rating: 134 (augmented)
--------
Requirements:
Level: 44
Str: 40
Dex: 40
--------
Sockets: W-W-W W
--------
Item Level: 61
--------
+6% chance to Suppress Spell Damage
59% increased Armour and Evasion
Regenerate 1.9 Life per second
+7% to Cold Resistance
30% increased Movement Speed
+21 to maximum Life
--------
Note: ~b/o 1 chaos`,
  BASES,
);
check(!!rare, 'raro lido');
check(rare?.rarity === 'Rare' && rare.name === 'Havoc Span' && rare.base === 'Serpentscale Boots', 'raridade, nome e base');
check(rare?.itemClass === 'Boots' && rare.itemLevel === 61 && rare.sockets === 'W-W-W W', 'classe, ilvl e sockets');
check(rare?.props.length === 2 && rare.requirements.length === 3, 'propriedades e requisitos');
check(rare?.mods.length === 6 && rare.mods.every((m) => m.kind === 'explicit'), '6 mods explícitos (sem a nota de preço)');

// Mágico com afixos no nome, implícito, fraturado e craftado.
const magic = parseItemText(
  `Item Class: Staves
Rarity: Magic
Virile Ezomyte Staff of the Lynx
--------
Quality: +20% (augmented)
--------
Item Level: 86
--------
+18% Chance to Block Attack Damage while wielding a Staff (implicit)
--------
+120 to maximum Life
12% increased Attack Speed (fractured)
--------
Fractured Item`,
  BASES,
);
check(magic?.base === 'Ezomyte Staff', 'base do mágico pela mais longa contida (não "Staff")');
check(magic?.mods.find((m) => m.kind === 'implicit')?.text.startsWith('+18%') === true, 'implícito marcado');
check(magic?.mods.find((m) => m.kind === 'fractured')?.text === '12% increased Attack Speed', 'fraturado sem a marca');
check(magic?.flags.includes('Fractured Item') === true, 'flag Fractured Item');

check(parseItemText('qualquer texto', BASES) === null, 'texto que não é item');

// Texto avançado em inglês (Ctrl+Alt+C): cabeçalhos dão prefixo/sufixo e origem; faixas e explicações saem.
const adv = parseItemText(
  `Item Class: Two Hand Axes
Rarity: Rare
Doom Edge
Vaal Axe
--------
Item Level: 84
--------
{ Implicit Modifier }
25% chance to Maim on Hit
--------
{ Prefix Modifier "Virile" (Tier: 2) — Life }
+112(100-114) to maximum Life
{ Master Crafted Prefix Modifier "Upgraded" — Damage, Attack }
16(14-16)% increased Melee Damage
+0.1 metres to Melee Strike Range
(Affects Melee Strike skills, including Default Attack.)
{ Suffix Modifier "of Exposure" (Tier: 1) }
Players have -12(-12--9)% to all maximum Resistances — Unscalable Value`,
  BASES,
);
const am = adv?.mods ?? [];
check(am.length === 5, `avançado: 5 linhas de mod (${am.map((m) => m.text).join(' | ')})`);
check(am[0]?.kind === 'implicit' && am[0].text === '25% chance to Maim on Hit', 'avançado: implícito');
check(am[1]?.text === '+112 to maximum Life' && am[1].slot === 'p' && am[1].kind === 'explicit', 'avançado: prefixo sem faixa');
check(am[2]?.kind === 'crafted' && am[3]?.text === '+0.1 metres to Melee Strike Range', 'avançado: bancada, sem explicação');
check(am[4]?.text === 'Players have -12% to all maximum Resistances' && am[4].slot === 's', 'avançado: sufixo, faixa negativa e "Unscalable Value"');

if (fails) process.exit(1);
console.log('ok: leitor de item (raro do trade, mágico com implícito/fraturado, texto avançado, texto inválido)');
