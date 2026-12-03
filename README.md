<p align="center">
  <img src="docs/assets/banner.webp" alt="exileToolBox: tudo o que o exilado precisa, em um só lugar (filtros, preços, regex e trade)" width="100%">
</p>

# Exile Toolbox

Caixa de ferramentas para **Path of Exile 1**. O Exile Toolbox é um agregador: traz para um só lugar funções
que hoje ficam espalhadas por várias plataformas (preços, filtros, regex, trade), para facilitar a vida do
exilado durante a liga.

Toolbox for **Path of Exile 1**. Exile Toolbox is an aggregator: it brings together features that are usually
spread across several platforms (prices, filters, regex, trade), to make the exile's life easier during the league.

> Versão 0.1.5, em desenvolvimento. Abas: **Economia** (preços do poe.ninja), **Regex** (mapas e itens), **Filtros** (personalizar filtros do FilterBlade/NeverSink), **Trade** (links do trade salvos em grupos) e **Craft** (guias de craft passo a passo e catálogo dos métodos).
> Version 0.1.5, in development. Tabs: **Economy** (poe.ninja prices), **Regex** (maps and items), **Filters** (customize FilterBlade/NeverSink filters), **Trade** (saved trade links in groups) and **Craft** (step-by-step crafting guides and catalog of methods).

## Wiki
Como instalar e usar cada função: **[Wiki do Exile Toolbox](https://github.com/GALMelo/exileToolBox/wiki)**
(português e inglês). How to install and use every feature: **[Exile Toolbox Wiki](https://github.com/GALMelo/exileToolBox/wiki)**.

## Download
Baixe a versão mais recente na página de **[Releases](https://github.com/GALMelo/exileToolBox/releases/latest)**:

| Sistema | Arquivo |
|---|---|
| Windows 10/11 | `Exile-Toolbox-<versão>-portatil.exe` (não precisa instalar) ou `-instalador.exe` |
| Linux (qualquer distribuição) | `Exile-Toolbox-<versão>-linux-x86_64.AppImage` (portátil: `chmod +x` e abrir) |
| Ubuntu, Debian, Mint, Pop!_OS | `Exile-Toolbox-<versão>-linux-amd64.deb` |
| Fedora, openSUSE | `Exile-Toolbox-<versão>-linux-x86_64.rpm` |

No Linux, o app procura os filtros na pasta do PoE dentro do Steam (Proton) ou do Wine/Lutris; se não achar, é só
escolher a pasta na aba Filtros. Se o AppImage não abrir no Ubuntu 22.04 ou mais novo, instale o `libfuse2`
(no 24.04: `libfuse2t64`). Em ambientes sem bandeja (GNOME puro), instale a extensão AppIndicator ou abra o app
de novo para mostrar a janela.

Download the latest version from **[Releases](https://github.com/GALMelo/exileToolBox/releases/latest)**:
Windows (portable EXE or installer), Linux AppImage (portable, any distro), `.deb` (Ubuntu/Debian/Mint) or `.rpm`
(Fedora/openSUSE). On Linux the app looks for the filter folder inside the Steam (Proton) or Wine/Lutris prefix.

O projeto usa o **SignPath Foundation** para a assinatura digital dos EXEs (ver [Code signing policy](#code-signing-policy)).
This project uses **SignPath Foundation** for code signing (see [Code signing policy](#code-signing-policy)).

## Stack
- **Tauri 2** (Rust): janela, rede e acesso ao sistema. Pasta `src-tauri/`.
- **Angular** (standalone, zoneless): interface. Pasta `src/`.

## Comandos / Commands
| Comando | O que faz |
|---|---|
| `npm run dev` | Abre o app em modo de desenvolvimento (recarrega sozinho). |
| `npm run build` | Compila só a interface (Angular). |
| `npm run test:regex` | Testa os geradores de regex (mapas e itens). |
| `npm run data:items` | Atualiza bases e mods de item (RePoE) e os mods extras dos guias de craft (veiled, eldritch, enchants). Rodar a cada liga. |
| `npm run data:craft` | Atualiza o catálogo da aba Craft (RePoE + Harvest/Beastcraft do poedb). Rodar a cada liga. |
| `npm run data:maps` | Atualiza os mods de mapa (RePoE + trade da GGG). Rodar a cada liga. |
| `npm run data:pt` | Atualiza os textos do jogo em português (RePoE em PT + trade da GGG). Rodar a cada liga, depois dos outros. |
| `npm run check:i18n` | Confere se todo texto está em português e inglês. |
| `npm run dist:teste` | Gera o instalador e o portátil em `src-tauri/target/release/bundle/nsis/`. |
| `npm run dist:portatil` | Só recria o portátil a partir do último build. |
| `npm run check:privacy` | Procura dados pessoais no EXE e na interface compilada (também roda no fim do `dist:teste`). |

**Releases:** as notas de cada versão ficam em [docs/releases/](docs/releases/). A publicação no GitHub é feita por
`scripts/publish-release.ps1` (use `-DryRun` para ensaiar sem publicar), que confere a privacidade do pacote e
coloca o SHA-256 dos arquivos na página. Release notes live in `docs/releases/`; `scripts/publish-release.ps1`
publishes them (try `-DryRun` first).

**Instalador e portátil / Installer and portable:** `Exile Toolbox_<versão>_x64-setup.exe` instala o app;
`Exile Toolbox-<versão>-portatil.exe` roda sem instalar (precisa do WebView2, que já vem no Windows 10/11).
Nos dois, os dados do app (favoritos, aparências, backups de filtro) ficam no AppData do Windows.
The portable EXE runs without installing (needs WebView2, built into Windows 10/11); app data lives in AppData in both.

Requisitos: Node.js, Rust (`rustup`) e Visual Studio Build Tools (C++).

## Aparências / Appearances
Quatro aparências embutidas (Toolbox, a padrão com as cores do ícone, Exilado, Minimal e Atlas), com modo escuro e claro. Para criar a sua (com IA):
[docs/aparencias/GUIA_APARENCIA.md](docs/aparencias/GUIA_APARENCIA.md) · [English](docs/aparencias/APPEARANCE_GUIDE.en.md).

## Regras / Rules
- Sem OCR, sem leitura de memória, sem injeção; respeitar a política de ferramentas de terceiros da GGG.
  No OCR, no memory reading, no injection; follow GGG's third-party tool policy.
- Uma tecla do jogador = uma ação. One key press = one action.
- Interface em português e inglês. UI in Portuguese and English.

## Créditos / Credits
- Preços: [poe.ninja](https://poe.ninja). Ícones: Grinding Gear Games.
- Mods de mapa: [RePoE](https://github.com/repoe-fork/repoe) (MIT). Ideia da aba Regex: [poe.re](https://poe.re) (código não reaproveitado).
- Textos do jogo em português: arquivos do jogo em PT do [RePoE](https://github.com/repoe-fork/repoe) (MIT) e API pública de trade da GGG (br.pathofexile.com). Harvest e Beastcraft em PT: tradução nossa.
- Craft: itens de craft, essências, fósseis e bancada do [RePoE](https://github.com/repoe-fork/repoe) (MIT); Harvest e Beastcraft com base no [poedb](https://poedb.tw). Referência de organização: [Craft of Exile](https://www.craftofexile.com) (nenhum dado copiado).
- Filtros: feitos para os filtros do [NeverSink](https://github.com/NeverSinkDev/NeverSink-Filter) gerados no [FilterBlade](https://www.filterblade.xyz).
- [Guia do Exilado](https://github.com/zahduk/guia-do-exilado) (MIT, de outro autor, para o PoE2): o regex de mapas,
  a paleta e a escala de fontes da aparência "Exilado" e os scripts de release foram adaptados dele.
  Avisos de copyright em [THIRD_PARTY_LICENSES.md](THIRD_PARTY_LICENSES.md).
  Map regex logic, the "Exile" appearance palette/type scale and the release scripts were adapted from Guia do Exilado (MIT).
- Path of Exile é marca da Grinding Gear Games. Este projeto não é afiliado à GGG.

## Privacidade / Privacy
O app não tem telemetria e não envia dados pessoais. Ele só se conecta a:
- **poe.ninja**, para buscar os preços da liga escolhida na aba Economia;
- **web.poecdn.com**, para mostrar os ícones dos itens;
- **pathofexile.com/trade**, aberto no seu navegador só quando você clica em "Abrir no trade".

Favoritos, aparências e configurações ficam no seu computador. Os filtros `.filter` só são lidos e gravados na
pasta que você escolher.

The app has no telemetry and sends no personal data. It only connects to poe.ninja (prices), web.poecdn.com
(item icons) and pathofexile.com/trade (opened in your browser only when you click "Open in trade").
Favorites, appearances and settings stay on your computer.

## Code signing policy
Free code signing provided by [SignPath.io](https://about.signpath.io), certificate by [SignPath Foundation](https://signpath.org).

> Situação: pedido em análise; as versões publicadas até agora ainda não são assinadas.
> Status: application under review; releases published so far are not signed yet.

- Committers and reviewers: [GALMelo](https://github.com/GALMelo)
- Approvers: [GALMelo](https://github.com/GALMelo)

Os EXEs assinados são compilados no GitHub Actions a partir deste repositório ([sign.yml](.github/workflows/sign.yml));
cada assinatura é aprovada manualmente. Detalhes em [docs/ASSINATURA.md](docs/ASSINATURA.md).
Signed binaries are built by GitHub Actions from this repository and each signing request is approved manually.

## Licença / License
MIT.
