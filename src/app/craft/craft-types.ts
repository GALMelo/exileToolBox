/** Tipos de item do assistente de guia → classes de item do jogo (nomes do RePoE). */
export const ITEM_TYPES: { id: string; classes: string[] }[] = [
  { id: 'oneHand', classes: ['Claw', 'Dagger', 'Rune Dagger', 'One Hand Axe', 'One Hand Mace', 'One Hand Sword', 'Thrusting One Hand Sword', 'Sceptre', 'Wand'] },
  { id: 'twoHand', classes: ['Bow', 'Staff', 'Warstaff', 'Two Hand Axe', 'Two Hand Mace', 'Two Hand Sword'] },
  { id: 'offhand', classes: ['Shield', 'Quiver'] },
  { id: 'body', classes: ['Body Armour'] },
  { id: 'helmet', classes: ['Helmet'] },
  { id: 'gloves', classes: ['Gloves'] },
  { id: 'boots', classes: ['Boots'] },
  { id: 'jewellery', classes: ['Amulet', 'Ring', 'Belt'] },
];

/** Classes que pedem o atributo (armaduras e escudos). */
export const ATTR_CLASSES = new Set(['Body Armour', 'Helmet', 'Gloves', 'Boots', 'Shield']);

/** Atributos na ordem do assistente (como as tags do jogo). */
export const ATTRS = ['str', 'dex', 'int', 'str_dex', 'str_int', 'dex_int', 'str_dex_int', 'ward'];
