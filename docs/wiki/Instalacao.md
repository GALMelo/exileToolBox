# Instalação

> English: [Installation](Installation)

Baixe sempre da página oficial de **[Releases](https://github.com/GALMelo/exileToolBox/releases/latest)**.
Cada versão traz o SHA-256 dos arquivos no fim da página, para quem quiser conferir o download.

## Windows (10 e 11)

Há duas opções. Escolha uma:

| Arquivo | Para quem |
|---|---|
| `Exile-Toolbox-<versão>-portatil.exe` | Não precisa instalar: é só baixar e abrir. Dá para levar num pendrive. |
| `Exile-Toolbox-<versão>-instalador.exe` | Instala o app e cria atalho no menu Iniciar. Tem desinstalador. |

**Primeira vez:** o Windows pode mostrar "O Windows protegeu o computador" (SmartScreen), porque o EXE ainda não
tem assinatura digital. Clique em **Mais informações → Executar assim mesmo**. A assinatura digital está em
andamento com o SignPath Foundation.

**Requisito:** o app usa o **WebView2** da Microsoft, que já vem no Windows 10 e 11. Num Windows muito antigo ou
recém-formatado sem atualizações, use o **instalador**, que baixa o WebView2 sozinho se faltar.

### Atualizar

- **Portátil:** baixe o novo EXE e apague o antigo.
- **Instalador:** rode o instalador da versão nova por cima.

Seus dados (favoritos, grupos do trade, aparências e configurações) ficam salvos no Windows e continuam valendo
na versão nova, nas duas opções.

## Linux

Compilado no Ubuntu 22.04, roda nas distribuições atuais em **x86_64**.

| Arquivo | Para quem |
|---|---|
| `Exile-Toolbox-<versão>-linux-x86_64.AppImage` | **Portátil**, qualquer distribuição. |
| `Exile-Toolbox-<versão>-linux-amd64.deb` | Ubuntu, Debian, Linux Mint, Pop!_OS. |
| `Exile-Toolbox-<versão>-linux-x86_64.rpm` | Fedora, openSUSE. |

### AppImage

```bash
chmod +x Exile-Toolbox-*-linux-x86_64.AppImage
./Exile-Toolbox-*-linux-x86_64.AppImage
```

Se não abrir no Ubuntu 22.04 ou mais novo, falta o FUSE 2:

```bash
sudo apt install libfuse2      # Ubuntu 22.04
sudo apt install libfuse2t64   # Ubuntu 24.04 ou mais novo
```

### .deb e .rpm

```bash
sudo apt install ./Exile-Toolbox-*-linux-amd64.deb      # Ubuntu, Debian, Mint
sudo dnf install ./Exile-Toolbox-*-linux-x86_64.rpm     # Fedora
```

### Observações do Linux

- **Filtros:** o app procura a pasta `My Games/Path of Exile` dentro do Steam (Proton, inclusive as versões
  Flatpak e Snap) e do Wine/Lutris. Se não achar, escolha a pasta na aba [Filtros](Filtros).
- **Bandeja:** em ambientes sem bandeja (como o GNOME puro), instale a extensão **AppIndicator**. Sem ela, abra o
  app de novo para mostrar a janela. No Linux, use o menu do ícone da bandeja (**Abrir** / **Sair**).
- **Atalho para abrir** (Ctrl + Espaço): por enquanto só funciona no Windows.

## O app fica na bandeja

Fechar a janela no **X** não fecha o app: ele continua rodando perto do relógio (bandeja do sistema).
- Clique no ícone para abrir de novo, ou use o [atalho](Configuracoes#atalho-para-abrir) **Ctrl + Espaço** no jogo.
- Para fechar de vez, clique com o botão direito no ícone → **Sair**.
- No Windows 11, o ícone pode ficar escondido na setinha **^** da barra de tarefas. Arraste-o para fora para
  deixá-lo sempre visível.
- Abrir o programa de novo não cria outra cópia: só mostra a janela que já estava aberta.
