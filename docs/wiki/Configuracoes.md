# Configurações

> English: [Settings](Settings)

Clique em **⚙ Configurações**, no canto de cima. Tudo o que você muda aqui fica salvo no app.

![Configurações](images/configuracoes.png)

## Aparência

A aparência muda as cores, as letras e os cantos do app inteiro. Clique num cartão para usar.

| Aparência | Estilo |
|---|---|
| **Toolbox** (padrão) | As cores do ícone: azul sobre azul-marinho, letras limpas. |
| **Exilado** | Clássico: escuro, cobre e letras serifadas. |
| **Minimal** | Simples e limpo: letras sem serifa, cores neutras. |
| **Atlas** | Diferente: azul profundo, ciano neon e cantos retos. |

Cada cartão mostra uma prévia com as cores da aparência.

### Criar a sua aparência

Uma aparência é só um arquivo `.json` com cores. Dá para criar a sua sem programar, inclusive pedindo a uma IA:

1. Siga o guia **[Como criar uma aparência](https://github.com/GALMelo/exileToolBox/blob/master/docs/aparencias/GUIA_APARENCIA.md)**,
   que tem um prompt pronto para ChatGPT, Claude, Gemini etc.
2. Em Configurações → Aparência, clique em **Importar aparência (.json)** e escolha o arquivo, ou em **Colar JSON**,
   cole o texto e clique em **Importar**.

- **Copiar JSON** em qualquer cartão copia aquela aparência para servir de modelo.
- Aparências importadas ganham um botão **Excluir**.
- Por segurança, o app só aceita cores, nomes de fontes e medidas simples.

## Tema (escuro, claro ou sistema)

No canto do cartão Aparência, escolha:
- **Escuro**;
- **Claro**;
- **Sistema**: acompanha o modo do Windows (ou do Linux) e troca sozinho.

Todas as aparências que vêm com o app têm versão escura e clara.

## Atalho para abrir

Abre a janela do app (ou esconde, se ela já estiver na frente), mesmo com o app escondido na bandeja.
Padrão: **Ctrl + Espaço**.

- **Só funciona com o Path of Exile 1 ou o próprio app em primeiro plano.** Nos outros programas (navegador,
  Discord...) a combinação continua livre. O atalho não envia nada para o jogo.
- **Trocar atalho:** clique e aperte a nova combinação (Esc cancela). Vale **Ctrl, Alt ou Shift com uma tecla**
  (ex.: Ctrl + Espaço, Alt + Q) ou uma **tecla F sozinha** (F1–F24). Letra ou espaço sozinho não, para não atrapalhar
  o chat do jogo.
- O interruptor **liga/desliga** o atalho. **Restaurar padrão** volta para Ctrl + Espaço.
- Se outro programa já usa a combinação, o app avisa para escolher outra.
- Por enquanto só no **Windows**.

## Abas do menu

Mude a ordem das abas com as setas **▲ ▼** e mostre ou esconda cada uma com o interruptor. Abas desligadas não
carregam nada. Pelo menos uma aba fica sempre ligada. **Restaurar padrão** volta para Economia → Regex → Filtros →
Trade → Craft.

## Idioma da interface

**Português** ou **English**. Muda os textos do app. Em português, os nomes e mods do jogo (moedas, bases, essências,
mods da bancada, regex...) aparecem com o **texto oficial em português**, com o nome em inglês menor embaixo. Os textos
de Harvest e Beastcraft não existem em português no jogo: a tradução é nossa. O botão de idioma também fica no canto
de cima da janela.

## Idioma do cliente do jogo

O idioma em que você joga o PoE: **Inglês** (padrão) ou **Português**. Muda o texto do **regex** (a busca do stash
usa o texto que aparece no jogo) e a leitura do **item copiado** (Ctrl+C) nos guias de craft.

> ⚠️ O cliente em português é **experimental**. O texto foi conferido com itens copiados do cliente em PT, mas a busca
> do stash ainda não foi testada dentro do jogo. O regex usa os textos oficiais em PT; no regex de mapas entram os mods
> e os mínimos de Tamanho do Grupo, Raridade e Itens do Atlas (os outros mínimos, o estado e os tipos de mapa valem
> no trade) e no regex de itens
> mágicos a busca procura os nomes dos afixos em qualquer lugar do nome. Se algo não casar, abra uma issue.
