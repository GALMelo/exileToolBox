# Em desenvolvimento / In development

Notas do que já está no código mas ainda não saiu numa versão. Quando o autor pedir a próxima versão, estas
notas viram o `vX.Y.Z.md` e este arquivo é esvaziado.
Notes for what is already in the code but not released yet. On the next release they become `vX.Y.Z.md`.

Versão no código / Version in code: **0.1.4**. Última versão publicada / Last release: [v0.1.3](v0.1.3.md).

- **Aba Craft / Craft tab (1ª etapa):** catálogo com todos os métodos de craft do jogo: moedas, influência e Veiled,
  essências (escolha o tier e a classe do item para ver o mod), fósseis e ressonadores, catalisadores, Eldritch,
  Tainted, omens, implantes, recombinators, bancada de craft (772 opções, com filtro por classe e tipo), Harvest e
  Beastcraft. Busca em tudo. Textos e ícones do jogo. Próximo passo: guias de craft passo a passo.
  Catalog of every crafting method in the game: currency, influence and Veiled, essences (pick tier and item class to
  see the mod), fossils and resonators, catalysts, Eldritch, Tainted, omens, implants, recombinators, the crafting
  bench (772 options, filter by class and type), Harvest and Beastcraft. Search everything. Game texts and icons.
  Next step: step-by-step crafting guides.
- **Guias de craft passo a passo / Step-by-step crafting guides:** na aba Craft, crie um guia escolhendo o tipo de
  item, a classe, o atributo (armaduras) e a base, ou colando o item copiado do jogo (Ctrl+C) ou do trade ("Copy
  item"). Cada passo tem título, o método de craft (do catálogo, com ícone e texto do jogo), notas e, se quiser, o
  item como ficou depois do passo. Siga o guia passo a passo com as setas. Compartilhe com um código de texto
  (cola no Discord) ou um arquivo .json, e importe os guias de outros jogadores.
  In the Craft tab, create a guide by picking the item type, class, attribute (armour) and base, or by pasting an item
  copied from the game (Ctrl+C) or trade ("Copy item"). Each step has a title, the crafting method (from the catalog,
  with game icon and text), notes and, optionally, the item after the step. Follow the guide step by step with the
  arrows. Share it as a text code (paste it on Discord) or a .json file, and import other players' guides.
- **Editor do item no guia / Item editor in guides:** cada passo mostra o item como fica depois dele, sem precisar
  colar nada. Ao escolher uma essência, o mod dela entra no item com a etiqueta "essence" (ex.: Essence of Contempt
  numa Vaal Axe → "Adds (31-42) to (65-75) Physical Damage"); um craft da bancada entra como "crafted". Dá para
  mudar a raridade, trocar a origem de cada mod (fraturado, harvest...) e adicionar prefixos e sufixos da mod pool da
  base, com tier. O que mudou em cada passo aparece destacado.
  Each step shows the item after it, no pasting needed. Picking an essence adds its mod with an "essence" tag (e.g.
  Essence of Contempt on a Vaal Axe → "Adds (31-42) to (65-75) Physical Damage"); a bench craft is added as "crafted".
  Change rarity, each mod's source (fractured, harvest...) and add prefixes and suffixes from the base mod pool, with
  tiers. What changed in each step is highlighted.
  Também / Also: origem **implícito** (o mod vai para a seção de implícitos, em cima); abas **Bancada** e
  **Essências** no seletor de mods (ex.: "Can have up to 3 Crafted Modifiers"); botão **↻** no método para reaplicar o
  mod no item. / **implicit** source (moves the mod to the implicit section on top); **Bench** and **Essences** tabs in
  the mod picker; **↻** button on a method to re-apply its mod to the item.
  Ajustes / Tweaks: prefixos sempre acima dos sufixos no item; botão **Finalizar guia** (o guia ganha a página
  "Item final" e mostra o resultado na introdução); guias marcados como Finalizado / Em andamento.
  Prefixes always above suffixes; **Finish guide** button (adds a "Final item" page and shows the result in the intro);
  guides marked Finished / In progress.
- **Fonte nova / New font:** Source Sans 3 em todo o app (mais nítida que a Segoe UI); a aparência Exilado continua
  serifada. Source Sans 3 across the app (crisper than Segoe UI); the Exile appearance stays serif.

- **Assinatura digital / Code signing (aguardando aprovação do SignPath / awaiting SignPath approval):** os EXEs
  passam a ser assinados pelo SignPath Foundation (grátis para open source), depois que o pedido for aprovado.
  O app instalado também fica assinado.
  EXEs are signed by SignPath Foundation (free for open source) once the application is approved; the installed
  app is signed too.
