# Em desenvolvimento / In development

Notas do que já está no código mas ainda não saiu numa versão. Quando o autor pedir a próxima versão, estas
notas viram o `vX.Y.Z.md` e este arquivo é esvaziado.
Notes for what is already in the code but not released yet. On the next release they become `vX.Y.Z.md`.

Última versão publicada / Last release: [v0.1.4](v0.1.4.md).

- **Textos do jogo em português / Game text in Portuguese (0.1.5):** com a interface em português, Economia, Regex e
  Craft mostram nomes e mods com o texto oficial do jogo em PT (nome em inglês menor embaixo): moedas, essências,
  fósseis, bases, classes de item, mods de mapa e de item, bancada, descrições. Harvest e Beastcraft com tradução nossa.
  As buscas aceitam português e inglês.
  With the interface in Portuguese, Economy, Regex and Craft show names and mods with the official Portuguese game text
  (English name smaller below). Harvest and Beastcraft use our own translation. Searches accept both languages.
- **Idioma do cliente do jogo / Game client language (experimental):** nova opção em Configurações. Com o cliente em
  português, o regex de mapas e de itens usa o texto oficial em PT e o item copiado em português (Ctrl+C) é lido nos
  guias. Ainda não testado dentro do jogo.
  New option in Settings. With the Portuguese client, the map and item regex use the official Portuguese text and a
  copied Portuguese item (Ctrl+C) is read in guides. Not tested in game yet.
- **Correção / Fix:** ligar ou desligar uma aba em Configurações não faz mais a janela rolar e esconder o menu de cima.
  Turning a tab on or off in Settings no longer scrolls the window and hides the top menu.

- **Assinatura digital / Code signing (aguardando aprovação do SignPath / awaiting SignPath approval):** os EXEs
  passam a ser assinados pelo SignPath Foundation (grátis para open source), depois que o pedido for aprovado.
  O app instalado também fica assinado.
  EXEs are signed by SignPath Foundation (free for open source) once the application is approved; the installed
  app is signed too.
