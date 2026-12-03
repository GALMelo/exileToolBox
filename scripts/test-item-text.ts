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

if (fails) process.exit(1);
console.log('ok: leitor de item (raro do trade, mágico com implícito/fraturado, texto inválido)');
