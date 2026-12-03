// Textos que NÃO existem em português nos dados do jogo (Harvest, Beastcraft e rótulos da bancada montados pelo
// scripts/import-craft-data.mjs). Tradução NOSSA (não oficial), com os termos do cliente em português (fósseis,
// moedas, encaixes...). Revisada pelo autor. Usada por scripts/import-pt.mjs.

/** Termos das etiquetas de mod, como o jogo escreve nos fósseis ("Mais mods de Fogo"). */
const TAG = {
  Fire: 'Fogo',
  Cold: 'Gelo',
  Lightning: 'Raio',
  Physical: 'Físico',
  Life: 'Vida',
  Defence: 'Defesa',
  Chaos: 'Caos',
  Attack: 'Ataque',
  Caster: 'Conjurador',
  Speed: 'Velocidade',
  Critical: 'Crítico',
  Minion: 'Lacaio',
  Elemental: 'Elemental',
  Attribute: 'Atributo',
  Mana: 'Mana',
  Drop: 'Queda de Itens',
  Influence: 'Influência',
};
const RES = { Fire: 'Fogo', Cold: 'Gelo', Lightning: 'Raio' };

const M = {};

// ---------------------------------------------------------------- Harvest
for (const [en, pt] of Object.entries(TAG)) {
  M[`Reforge a Rare item with random modifiers, including a ${en} modifier`] =
    `Reforja um item Raro com modificadores aleatórios, incluindo um modificador de ${pt}`;
  M[`Add a new ${en} modifier and remove another random modifier from a non-Influenced item`] =
    `Adiciona um novo modificador de ${pt} e remove outro modificador aleatório de um item sem Influência`;
}
M['Reforge an Influenced Rare item with random modifiers, including a Influence modifier'] =
  'Reforja um item Raro com Influência com modificadores aleatórios, incluindo um modificador de Influência';
M['Reforge a Rare item, being more likely to receive the same modifier types'] =
  'Reforja um item Raro, com mais chance de receber os mesmos tipos de modificador';
M['Reforge a Rare item, being less likely to receive the same modifier types'] =
  'Reforja um item Raro, com menos chance de receber os mesmos tipos de modificador';
M['Randomise the Influence types on an Influenced Normal, Magic or Rare Item, as well as reforging it'] =
  'Sorteia os tipos de Influência de um item Normal, Mágico ou Raro com Influência e também o reforja';
for (const [a, pa] of Object.entries(RES)) {
  for (const [b, pb] of Object.entries(RES)) {
    if (a === b) continue;
    M[`Change a modifier that grants ${a} Resistance into a similar-tier modifier that grants ${b} Resistance`] =
      `Troca um modificador de Resistência a ${pa} por um de tier parecido de Resistência a ${pb}`;
    M[`Change a modifier that grants ${a} Damage into a similar-tier modifier that grants ${b} Damage`] =
      `Troca um modificador de Dano de ${pa} por um de tier parecido de Dano de ${pb}`;
  }
}
const BODY = {
  '+1 Maximum Life': '+1 de Vida máxima',
  '+1 Maximum Mana': '+1 de Mana máxima',
  '+1 Strength': '+1 de Força',
  '+1 Dexterity': '+1 de Destreza',
  '+1 Intelligence': '+1 de Inteligência',
  '+1% Fire Resistance': '+1% de Resistência a Fogo',
  '+1% Cold Resistance': '+1% de Resistência a Gelo',
  '+1% Lightning Resistance': '+1% de Resistência a Raio',
};
for (const [en, pt] of Object.entries(BODY)) {
  M[`Enchant Body Armour. Quality does not increase its Defences, grants ${en} per 2% quality`] =
    `Encanta um Peitoral. A qualidade não aumenta as Defesas e concede ${pt} a cada 2% de qualidade`;
}
M['Enchant a Melee Weapon: +0.1 metres to Weapon Range per 10% Quality'] =
  'Encanta uma Arma Corpo a Corpo: +0,1 metro de Alcance da Arma a cada 10% de Qualidade';
M['Enchant a Weapon: 1% increased Area of Effect per 4% Quality'] = 'Encanta uma Arma: 1% de Área de Efeito aumentada a cada 4% de Qualidade';
M['Enchant a Weapon: 1% increased Accuracy per 2% Quality'] = 'Encanta uma Arma: 1% de Precisão aumentada a cada 2% de Qualidade';
M['Enchant a Weapon: 1% increased Attack Speed per 8% Quality'] = 'Encanta uma Arma: 1% de Velocidade de Ataque aumentada a cada 8% de Qualidade';
M['Enchant a Weapon: 1% increased Critical Strike Chance per 4% Quality'] =
  'Encanta uma Arma: 1% de Chance de Acerto Crítico aumentada a cada 4% de Qualidade';
M['Enchant a Weapon: 1% increased Elemental Damage per 2% Quality'] = 'Encanta uma Arma: 1% de Dano Elemental aumentado a cada 2% de Qualidade';
M['Change a stack of Fossils into a different type of Fossil'] = 'Troca uma pilha de Fósseis por outro tipo de Fóssil';
M['Change a stack of Catalysts into a different type of Catalyst'] = 'Troca uma pilha de Catalisadores por outro tipo de Catalisador';
M['Change a stack of Essences into another Essence of the same tier'] = 'Troca uma pilha de Essências por outra Essência do mesmo tier';

// ---------------------------------------------------------------- Beastcraft
M['Modify Mods on an Item: Add a Suffix, Remove a Random Prefix'] = 'Mudar os mods de um item: adiciona um Sufixo e remove um Prefixo aleatório';
M['Modify Mods on an Item: Add a Prefix, Remove a Random Suffix'] = 'Mudar os mods de um item: adiciona um Prefixo e remove um Sufixo aleatório';
M['Modify Mods on an Item: Add a crafted Meta-modifier to a non-Unique Item'] =
  'Mudar os mods de um item: adiciona um metamodificador refinado a um item não Único';
const INFL = { Shaper: 'Criador', Elder: 'Ancião', Crusader: 'Cruzado', Redeemer: 'Juiz', Hunter: 'Caçador', Warlord: 'Senhor da Guerra' };
for (const [en, pt] of Object.entries(INFL)) {
  const art = en === 'Elder' ? 'an' : 'a';
  M[`Modify Mods on an Item: Add a Mod to ${art} ${en} Item`] = `Mudar os mods de um item: adiciona um mod a um item do ${pt}`;
}
M['Create an Imprint: Of a Magic Item'] = 'Criar uma Impressão: de um item Mágico';
M['Create an Imprint: Of a Rare Talisman'] = 'Criar uma Impressão: de um Talismã Raro';
M["Apply a Hinekora's Lock: To a Magic Item"] = 'Aplicar uma Trança de Hinekora: a um item Mágico';
M['Fracture a Modifier: On a Rare Talisman with at least 4 modifiers'] = 'Trincar um modificador: num Talismã Raro com pelo menos 4 modificadores';
M['Fracture two Modifiers: On a Rare Talisman with at least 6 modifiers'] = 'Trincar dois modificadores: num Talismã Raro com pelo menos 6 modificadores';
M['Transform an Item: Reroll a Talisman Base Type'] = 'Transformar um item: sorteia outra base de Talismã';
M['Modify an Item: to Have Maximum Possible Links'] = 'Mudar um item: deixa com o máximo de ligações possível';
M['Modify an Item: to Have Maximum Possible Number of Sockets'] = 'Mudar um item: deixa com o máximo de encaixes possível';
M['Create an Item: Fully-linked Six-socket Rare'] = 'Criar um item: Raro com seis encaixes todos ligados';
M['Create a Rare: Four-Linked Helmet'] = 'Criar um Raro: Elmo com quatro ligações';
M["Modify Mods on an Item: Reroll a Watcher's Eye Modifier"] = 'Mudar os mods de um item: sorteia de novo um modificador do Olho do Vigia';
M['Transform an Item: Reroll a Synthesis Implicit Modifier on a Unique Item'] =
  'Transformar um item: sorteia de novo um implícito de Síntese num item Único';
const ASPECT = { Cat: 'do Gato', Avian: 'da Ave', Spider: 'da Aranha', Crab: 'do Caranguejo' };
for (const [en, pt] of Object.entries(ASPECT)) {
  M[`Craft an Aspect Skill onto an Item: Aspect of the ${en}`] = `Criar uma habilidade de Aspecto no item: Aspecto ${pt}`;
}
for (const s of ['of Convection', 'of Damping', 'of Sealing', 'of Earthing', 'of the Antitoxin', 'of Warding']) {
  M[`Add a Mod to a Life or Mana Flask: Adds "${s}"`] = `Adicionar um mod a um Frasco de Vida ou de Mana: adiciona "${s}"`;
}
for (const s of ['of the Lizard', 'of the Skunk', 'of the Conger', 'of the Deer', 'of the Urchin']) {
  M[`Add a Mod to a Utility Flask: Adds "${s}"`] = `Adicionar um mod a um Frasco de Utilidade: adiciona "${s}"`;
}
// Observações
M['Rare items'] = 'Itens raros';
M['Not Influenced or Fractured'] = 'Sem Influência e sem Trincar';
M['Retains Implicit and Explicit Modifiers'] = 'Mantém os modificadores implícitos e explícitos';
M['Cannot reroll Maximum Life, Mana or Energy Shield modifiers'] = 'Não sorteia de novo os modificadores de Vida, Mana ou Escudo de Energia máximos';
M['Requires no existing Suffix'] = 'Exige que o frasco não tenha sufixo';

// ---------------------------------------------------------------- bancada (rótulos sem mod)
M['Remove Crafted Mods'] = 'Remover mods refinados';
M['Remove Enchantments'] = 'Remover encantamentos';
M['Reforge the item to a new random rarity'] = 'Reforjar o item com uma nova raridade aleatória';

export const PT_MANUAL = M;

/** Linhas da bancada com número (viram modelos "#" no pt-br.json). */
export const PT_LINES = [
  ['3 Sockets', '3 Encaixes'],
  ['3 Linked Sockets', '3 Encaixes Ligados'],
  ['Reforge a Rare item (3)', 'Reforjar um item Raro (3)'],
];

/** Cores dos encaixes na bancada ("Socket colours: 1 Red, 2 Blue"). */
export const PT_SOCKET = { 'Socket colours:': 'Cores dos encaixes:', Red: 'Vermelho', Green: 'Verde', Blue: 'Azul', White: 'Branco', w: 'Branco', any: 'qualquer' };
