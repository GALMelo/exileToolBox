Projeto: Exile Toolbox (antes "Exile Companion") (open source, MIT, pt-BR + English)

O que é: caixa de ferramentas para Path of Exile 1 (só PoE1). Proposta própria do autor: um agregador que traz
para dentro do app funções de várias plataformas (poe.ninja, FilterBlade, poe.re, trade...), facilitando a vida do
exilado durante a liga. O autor joga PoE1 e criou o app para as próprias necessidades. Só entra o que o autor pedir.
O Guia do Exilado (PoE2, pasta ../guia-do-exilado, https://github.com/zahduk/guia-do-exilado) é de OUTRO autor:
serve só de referência. Nunca tratá-lo como projeto do autor nem usar a reputação dele. Código adaptado de lá
(MIT) leva aviso de copyright no arquivo e entra em THIRD_PARTY_LICENSES.md e nos Créditos do README.
Stack: Tauri 2 (Rust, em src-tauri/) + Angular standalone/zoneless (src/).

Hoje tem: aba Economia (preços do poe.ninja), aba Filtros (editar filtros .filter do FilterBlade/NeverSink),
aba Regex (mapas e itens, no estilo do poe.re), aba Trade (grupos de links salvos do trade oficial) e aba Craft
(guias de craft passo a passo, sem emulador, + catálogo dos métodos de craft).
- Bandeja (lib.rs): fechar a janela (X) só esconde; o app fica na bandeja (clique esquerdo abre; menu "Abrir" e
  "Sair", que encerra de vez). Textos do menu vêm da interface (comando tray_labels, chaves tray.* no i18n).
  tauri-plugin-single-instance: abrir o EXE de novo mostra a janela existente.
- Atalho para abrir (src-tauri/src/hotkey.rs, só Windows; padrão Ctrl+Espaço, "Control+Space"): uma thread olha a
  janela em primeiro plano a cada 150 ms e só registra o atalho (tauri-plugin-global-shortcut) com o PoE1
  (classe "POEWindowClass" + título exato "Path of Exile", PoE2 fica de fora) ou o próprio app em foco.
  Interface: core/hotkey.service.ts (localStorage "ec.hotkey"/"ec.hotkeyOn", formato KeyboardEvent.code) e cartão em
  Configurações (gravar combinação; sem modificador só F1–F24). Linux: comando responde "unsupported".
- Ícone: src-tauri/icons/app-icon.png (1024px, fonte); os demais saem de `npx tauri icon` (só usamos 32x32,
  128x128, 128x128@2x, icon.ico e icon.png; não guardar as pastas android/ios geradas).
- Rust: src-tauri/src/ninja.rs (cliente do poe.ninja com cache e lista fechada de categorias),
  comandos `ninja_leagues` e `ninja_overview` em src-tauri/src/lib.rs.
- Endpoints do PoE1: https://poe.ninja/poe1/api/data/index-state,
  https://poe.ninja/poe1/api/economy/exchange/current/overview?league=X&type=Y (moedas e afins: volume) e
  https://poe.ninja/poe1/api/economy/stash/current/item/overview?league=X&type=Y (itens: únicos, gemas, bases, bestas...;
  vem com anúncios, variante, gema, links; tipo errado = 404). Cada categoria diz a API dela (ninja::CATEGORIES).
  Interface: lateral em grupos como no poe.ninja (CATEGORY_GROUPS em ninja.service.ts: general, equipment, crafting;
  Atlas/mapas ainda não). Itens do stash com menos de 5 anúncios escondidos por padrão; tabela mostra até 300 linhas.
  Ícones vêm de https://web.poecdn.com + o caminho "/gen/image/..." que o poe.ninja informa. Cartas de adivinhação
  vêm sem imagem: usam o ícone padrão (web.poecdn.com/image/Art/2DItems/Divination/InventoryIcon.png).
- Angular: src/app/economy/, serviço em src/app/core/ninja.service.ts, textos em src/app/i18n/.
- Filtros: src-tauri/src/filter.rs lê o .filter em blocos (Show/Hide/Minimal, inclusive os desativados "#Show"),
  usa as etiquetas do NeverSink ($type->x $tier->y) e os "# !! Waypoint ... : título : categoria" para as seções.
  Grava só os blocos alterados (o resto fica idêntico byte a byte). Original nunca é tocado: "Salvar como cópia"
  cria "<nome escolhido>.filter" (nunca substitui arquivo existente) com 1ª linha "# Exile Toolbox copy of: <origem>",
  que marca a cópia; só cópias podem ser salvas por cima, com backup em <app data>/filter-backups (últimos 30).
  Cópias com a 1ª linha antiga "# Exile Companion copy of:" ou sufixo " (Exile Companion)" também contam como cópia.
  Destaques = regras do app no topo, entre "#=== Exile Toolbox highlights - BEGIN/END" (a área antiga "Exile Companion" é lida e trocada ao salvar).
  Testes: cargo test --lib (em src-tauri); com os filtros reais (só leitura):
  EC_FILTER_DIR=<pasta> cargo test --lib real_filters -- --ignored --nocapture.
  Angular: src/app/filters/ (filters, style-editor, item-preview), serviços core/filter.service.ts e core/prices.service.ts.
- Regex de mapas: src/app/regex/. Dados em map-mods.data.ts, GERADOS por `npm run data:maps`
  (scripts/import-map-mods.mjs: RePoE fork, MIT, + ids da API pública de trade da GGG; rodar a cada liga).
  O poe.re é AGPL: NÃO copiar código nem dados dele; os tokens são calculados por nós (map-mods.ts, adaptado do
  map-regex.ts do Guia do Exilado, com aviso MIT). Só cliente em inglês. Teste: `npm run test:regex`.
  "Abrir no trade": comando Rust trade_open (src-tauri/src/trade.rs) monta a URL do trade oficial e abre no
  navegador (tauri-plugin-opener, só pathofexile.com/trade). Tipos de mapa (MAP_TYPES em map-mods.ts) valem no
  regex e no trade; "só 8 mods" (pseudo_number_of_affix_mods) e "excluir Valdo" (foil_variation: none) só no trade.
- Regex de itens: src/app/regex/item-mods.ts (lógica) e item-regex.* (tela). Dados em public/data/item-mods.json,
  GERADOS por `npm run data:items` (RePoE), baixados só quando a tela de itens abre. Raro = valor mínimo:
  "<número>\(.*<fim de linha>$" (texto avançado: valor seguido da faixa do tier); o fim de linha é único entre os
  mods da CLASSE do item ("§" no meio = número). Mágico = nomes dos afixos no nome do item ("^Virile ", "of X$").
  Teste: `npm run test:regex` (mapas + itens: cada família casa só o próprio mod em 24 classes).
- Favoritos de regex (tela inicial da aba Regex): src/app/regex/favorites.* + favorites.service.ts, guardados no
  localStorage ("ec.regexFavorites") com o texto e as escolhas do gerador (para "Abrir no gerador"). A barra
  "★ Favoritar / Salvar alterações" dos geradores é o componente fav-bar.ts.
- Aba Trade (src/app/trade/, serviço trade-links.service.ts, localStorage "ec.tradeGroups"): grupos com links do
  trade. Só aceita https em pathofexile.com (ou subdomínio) com caminho /trade/ (PoE2 /trade2/ fica de fora); a regra
  vale na interface (normalize) e no Rust (trade::link_url, comando trade_open_link), que abre no navegador.
- Textos do jogo em PT (pedido do autor): public/data/pt-br.json, GERADO por `npm run data:pt` (scripts/import-pt.mjs: RePoE
  EN + RePoE/Portuguese, mesmos ids, + stats do trade www/br; rodar depois de data:items/maps/craft). Nomes por nome em
  inglês (os itens do trade em PT NÃO têm a mesma ordem: nunca parear por posição), mods por linha com "#" (no PT "#0",
  "#1" = qual número do inglês). Harvest/Beastcraft/rótulos da bancada = tradução NOSSA em scripts/pt-manual.mjs
  (termos oficiais: Redeemer = Juiz, Shaper = Criador...). core/pt-text.ts (puro, teste scripts/test-pt-text.ts) e
  core/game-text.service.ts (GameText): o app guarda tudo em inglês e só a tela vira PT (interface em pt-BR):
  gt.text(mod/descrição), gt.label/name(nome), gt.cls(classe), componente <app-gname> (PT + inglês menor).
  Idioma do cliente do jogo (Configurações, localStorage "ec.gameLang" en|pt, experimental): regex de mapas/itens com o
  texto em PT (buildMapTokens(defs, lang), buildFamilies(..., client), buildMagicSearchLoose) e item colado em PT
  (item-text.ts; core/client-text.ts volta mods/base para o inglês). item-text.ts lê também o texto avançado
  (Ctrl+Alt+C: cabeçalhos "{ Mod Prefixo ... }" dão tipo p/s e origem, faixas "+112(100-114)" e explicações entre
  parênteses saem). Conferido com itens reais do cliente PT em scripts/fixtures/pt-*.txt (luvas e mapa, testados no
  test-pt-text.ts). No regex de mapas em PT entram os mods e os mínimos com rótulo conferido (MAP_PROPS.prefixPt:
  pacote, raridade, Atlas); estado e tipos de mapa só no trade.
- Aba Craft (src/app/craft/, serviço craft-data.service.ts): catálogo em public/data/craft-methods.json, GERADO por
  `npm run data:craft` (scripts/import-craft-data.mjs: RePoE = itens de craft, essências, fósseis, bancada; ícones em
  web.poecdn.com/image/<dds→png>; scripts/craft-manual.mjs = Harvest e Beastcraft escritos à mão a partir do poedb).
  Baixado só quando a aba abre (input active). Grupos de itens = listas de NOMES que existem no jogo (o script avisa se
  um nome sumir); omens só os "when you use"; LEGACY = lista que o AUTOR confirma (não marcar por conta própria): hoje Djinn-Touched Vaal Orb, Implants, Recombinators e
  todos os Alchemical Resonators.
  Textos do jogo em inglês. Craft of Exile é só referência (não copiar dados). Não usar @use '../regex/regex-common' no
  craft.scss: travou o `ng build` sem erro.
- Guias de craft (src/app/craft/: craft.ts = tela inicial + subabas Guias/Catálogo; guide-new = assistente
  tipo → classe → atributo (craft-types.ts) → base → qualidade (0-30), ilvl (1-100, padrão 86) e até 2 influências
  (base.q/il/inf; o item inicial base.st já leva os implícitos da base, campo "im" das bases no craft-methods.json),
  ou item colado; guide-editor salva sozinho; guide-viewer = um passo
  por página, setas e ← →; guides.service.ts = localStorage "ec.craftGuides", compartilhar = código "ETG1." (JSON
  deflate-raw em base64url) ou .json, importar sempre ganha id novo e passa por sanitize). Passo = título, métodos
  (referência grupo+nome do catálogo), notas e item colado (opcional). item-text.ts lê o texto do Ctrl+C / "Copy item"
  do trade (teste em scripts/test-item-text.ts, roda no test:regex). item-card.ts usa as cores do jogo de propósito
  (raridade/mods), como a prévia dos filtros. As bases (classe, atributo pelas tags, ícone, nível) vêm em
  craft-methods.json (campo "bases").
  Item do guia = estado por passo (item-state.ts: raridade + mods com slot p/s/i/x e origem: normal, essence,
  crafted, fractured...). Passo sem "st" herda o anterior (stepStates). Escolher Essência/bancada aplica o mod
  sozinho (applyMethod: essência = tier mais alto com mod para a classe, prefixo/sufixo vindo de tiers[].k do
  catálogo; bancada = mod crafted). Mod pool = buildFamilies do regex de itens (data/item-mods.json, carregado só
  quando precisa) no mod-pool-picker.ts, que tem também as abas Bancada (mods p/s da bancada da classe, entram
  "crafted"), Essências (mod de cada tier na classe, entra "essence"), Influência (buildFamilies com uma influência),
  Veiled, Eldritch e Encantamentos. Veiled/eldritch/enchants vêm de public/data/craft-mods.json (GERADO pelo
  `npm run data:items`, fora do item-mods.json para o regex de itens não mudar; baixado só quando essas abas abrem):
  veiled = domínio "unveiled"; eldritch = implícitos do Exarch (k "p") e do Eater (k "s"), tier 1-6 pelo fim do id,
  versões "Presence" com a condição no começo da linha; enchants = Heist de arma (Tempering) e de armadura de corpo
  (Tailoring) e qualidade alternativa do Harvest, filtrados pela tag da base. Origem "enchant" fica acima dos
  implícitos (rank em item-state.ts). Origem "implicit" (withSource) leva o mod para
  k = "i" (seção de implícitos no cartão, em cima) e guarda o slot em "pk" para voltar. O botão ↻ do método (essência/
  bancada) reaplica o mod no item do passo.
  Regras do jogo (addWithRules/setSourceWithRules em item-state.ts, usadas pela mod pool, troca de origem e bancada):
  até 2 influências (base.inf + StateMod.inf); influência × implícito eldritch; fraturado sem influência; 1 enchant,
  1 veiled e 1 eldritch por lado (StateMod.side p/s; o novo substitui); 1 craftado (o novo substitui) ou 3 com
  MULTI_CRAFT; até 3 prefixos e 3 sufixos (MAX_AFFIX; mágico com 2 de um lado vira raro). Mod pool: com 2 influências
  no item (influencesAt) a aba Influência só mostra as duas; prefixos antes dos sufixos. Aviso em
  vermelho no passo (cg.rule.*).
  Mods sempre na ordem do jogo (sortMods: implícitos, prefixos, sufixos); mods colados sem tipo ("x") ganham p/s pela
  mod pool da base (slotClassifier). "Finalizar guia" grava done = true: o visualizador ganha a página "Item final"
  (último estado + resumo dos passos) e a introdução mostra o resultado final.
  Essências: a tabela do jogo não tem Warstaff nem Rune Dagger; o importador copia de Staff e Dagger (ESSENCE_CLASS_ALIAS). Colar item do jogo SUBSTITUI o item do passo. Teste: scripts/test-item-state.ts.
- Wiki (GitHub Wiki, PT + EN): fonte em docs/wiki/ (Home, _Sidebar, páginas PT e EN, images/). Ao mudar uma função ou
  tela, atualizar a página dela nas duas línguas e publicar de novo no repositório da wiki
  (https://github.com/GALMelo/exileToolBox.wiki.git: copiar docs/wiki para lá, commit, push).
- Abas do menu: ordem padrão Economia → Regex → Filtros → Trade → Craft; o jogador muda a ordem e liga/desliga cada uma em
  ⚙ Configurações (src/app/settings/, serviço core/tabs.service.ts, localStorage "ec.tabs"). Aba desligada
  nem é criada. Ao criar aba nova: incluir em DEFAULT_TABS e nos rótulos (app.ts, settings.ts).
- Aparências: core/theme.service.ts (Toolbox = padrão, Exilado, Minimal, Atlas; escuro/claro/sistema) aplica os tokens no <html>.
  Jogadores importam .json em Configurações (validação: só cores/fontes/medidas simples). Guia com prompt de IA:
  docs/aparencias/GUIA_APARENCIA.md (+ APPEARANCE_GUIDE.en.md, exemplos/). Ao criar token de cor novo:
  incluir em COLOR_KEYS, nas 3 aparências (dark e light) e nos guias.

Regras do projeto (várias vieram como referência do Guia do Exilado):
- Nada de OCR, leitura de memória ou injeção. Respeitar a política da GGG. Uma tecla = uma ação;
  atalhos só com o PoE1 em foco.
- Só o Rust fala com a rede, e só com hosts conhecidos (CSP em src-tauri/tauri.conf.json).
- Autor público: GALMelo (conta do GitHub do autor).
  Nunca expor nome real, e-mail ou caminhos pessoais.
- Creditar fontes (Exile-UI, PoB, poedb, poe.ninja) e manter avisos de copyright de código portado.
- Fonte padrão: Source Sans 3 (@fontsource/source-sans-3, pesos 400/600/700 em angular.json), na Toolbox, Minimal e
  Atlas (constante SANS em theme.service.ts e valores iniciais em styles.scss). A Exilado continua serifada.
- Design: aparência padrão "Toolbox" (cores do ícone: primary #3B82F6, fundo #0B1B2B, accent #60A5FA, texto #F8FAFC,
  muted #94A3B8; filtro #22C55E, trade #EF4444, regex #A855F7). "Exilado" (cobre, serifada) é opção.
  Os valores iniciais em src/styles.scss espelham o Toolbox escuro. Usuários com "exilado" salvo antes da troca
  migram uma vez (ec.themeDefaultV2). Texto só com tokens --fs-* (src/styles.scss).
  Cores SÓ por tokens (--bg, --panel, --accent, --accent-2, --accent-dim, --text, --muted, --title, --ok, --danger,
  --mod...) e cantos por --radius/--radius-sm: nada de cor fixa nas telas, senão quebra as outras aparências.
- Tudo em português E inglês. Rodar `npm run check:i18n` antes de entregar.
- Não subir nada ao GitHub sem o autor pedir.
- Versão: a cada entrega que muda o app (funções, telas, aparência, ícone...), subir o PATCH (0.1.1 → 0.1.2)
  em package.json (npm version X --no-git-tag-version), src-tauri/Cargo.toml e src-tauri/tauri.conf.json,
  e no README ("Versão X, em desenvolvimento"). MINOR (0.2.0) e MAJOR só quando o autor mandar.
  Só docs/scripts sem mudar o app: não sobe. Subir versão não publica release (release só quando o autor pedir). Depois de mudanças, gerar o EXE de teste
  com `npm run dist:teste` (conferir o log inteiro). Ele gera o instalador NSIS e o portátil
  (scripts/make-portable.mjs copia o EXE solto como "Exile Toolbox-<versão>-portatil.exe" em bundle/nsis/).
  Fechar o app aberto da pasta target antes, senão o cargo não consegue substituir o EXE (os error 5).
  O dist:teste (scripts/build.mjs) passa --remap-path-prefix ao Rust (senão o EXE leva "C:\Users\<nome>\.cargo\...")
  e no fim roda scripts/privacy-check.mjs (EXE + dist/; termos extras em scripts/.privacy-patterns.txt, ignorado
  pelo git). Nunca rodar `tauri build` direto para distribuir.
- Git: commits com a identidade local do repositório (GALMelo + e-mail noreply 48767709+GALMelo@users.noreply.github.com),
  nunca a identidade global da máquina.
- Releases (só quando o autor pedir): notas em docs/releases/vX.Y.Z.md (o que ainda não saiu fica em
  docs/releases/EM_DESENVOLVIMENTO.md); commit no GitHub; `npm run dist:teste`; ensaio com
  `.\scripts\publish-release.ps1 -Tag vX.Y.Z -NotesFile docs\releases\vX.Y.Z.md -DryRun`; depois sem -DryRun.
  O script confere tag = versão, privacidade, põe o SHA-256 nas notas e envia
  "Exile-Toolbox-<versão>-portatil.exe" e "-instalador.exe". Repositório: GALMelo/exileToolBox (branch master).
  .github/workflows/build.yml só gera os EXEs para conferência (manual), não publica.
- Linux: build só no GitHub Actions (.github/workflows/linux.yml, Ubuntu 22.04): AppImage, .deb e .rpm
  (src-tauri/tauri.linux.conf.json). Manual = artefato para conferência; ao publicar a release, o workflow compila a
  tag e anexa os arquivos Linux + SHA-256 na mesma release. Pasta dos filtros no Linux: filter::linux_dir_candidates
  (Steam/Proton id 238960, Flatpak, Snap, Wine, Lutris). Não dá para testar Linux nesta máquina (sem WSL).
- Assinatura (SignPath Foundation, grátis p/ open source; ver docs/ASSINATURA.md): workflow .github/workflows/sign.yml
  assina o EXE, remonta o instalador com `tauri bundle` (não mexe no EXE assinado) e assina o instalador; dois
  pedidos aprovados à mão no SignPath. Config de artefato em .signpath/artifact-configurations/default.xml
  (confere product-name "Exile Toolbox" e product-version = versão). Publicar com publish-release.ps1 -SignedDir.
  O README precisa manter as seções "Privacidade" e "Code signing policy" (exigência do SignPath); ao mudar o que
  o app acessa na rede, atualizar a seção Privacidade.
- PowerShell 5.1: Get-Content/Set-Content sem -Encoding leem/gravam ANSI e põem BOM: estragam acentos e o
  tauri.conf.json. Editar arquivos com Edit, node ou sed.
- Responder em português do Brasil. Dizer claramente o que não foi testado dentro do jogo.
