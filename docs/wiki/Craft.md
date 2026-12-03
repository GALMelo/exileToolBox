# Craft

> English: [Craft](Craft-EN)

A aba Craft tem duas partes: **Guias** (guias de craft passo a passo) e **Catálogo** (todos os métodos de craft do
jogo). Não é um emulador: o guia mostra **o que fazer em cada passo**, como "use Essence of Zeal até sair o movement
speed", com o item de exemplo.

![Guia de craft](images/craft-guia.png)

## Guias de craft

### Criar um guia
1. Em **Guias**, clique em **+ Novo guia de craft**.
2. Escolha o **tipo** (arma de uma mão, de duas mãos, escudo ou aljava, armadura, capacete, luvas, botas, amuleto/anel/
   cinto), a **classe** (ex.: Two Hand Axe), o **atributo** nas armaduras e escudos (Str, Dex, Int, Str/Dex...) e a
   **base** (ex.: Vaal Axe).
3. **Ou** clique em **Colar item do jogo ou do trade**: no jogo, passe o mouse no item e aperte **Ctrl+C**; no site de
   trade, use **Copy item**. O app reconhece a base e o guia começa com esse item.

### Montar os passos
- **Título do guia** e **Introdução** (objetivo, custo, o que precisa antes).
- Cada passo tem:
  - **título** (ex.: "Use Contempt Essences até sair o mod");
  - **método de craft**: busque no catálogo (ex.: "Contempt", "Chaos", "Prefixes cannot") e clique para adicionar
    (dá para pôr mais de um);
  - **notas** explicando o passo;
  - **item depois do passo** (opcional): cole o item como ficou, e ele aparece como no jogo.
- **+ Adicionar próximo passo** cria o seguinte. Use **▲ ▼** para reordenar e **Excluir** para tirar.
- O editor **salva sozinho**.

### Seguir um guia
Clique no guia na lista (ou em **Ver guia**). A primeira página mostra a introdução e o item inicial; depois vem um
passo por página. Avance com as setas **‹ ›**, com as teclas **← →** ou clicando nos números do topo.

### Compartilhar e importar
- **Copiar código**: copia um código de texto (começa com `ETG1.`) para mandar no Discord, por exemplo.
- **Salvar .json**: salva o guia num arquivo.
- **Importar guia**: cole o código ou abra o arquivo .json. O guia importado vira uma cópia sua.

## Catálogo

![Catálogo](images/craft.png)

### Grupos

| Grupo | O que tem |
|---|---|
| **Moedas** | Transmutation, Augmentation, Alteration, Regal, Alchemy, Chaos, Exalted, Scouring, Annulment, Blessed, Divine, Chance, Vaal, Fracturing, sockets e qualidade, Hinekora's Lock, Foulborn… |
| **Influência e Veiled** | Awakener's Orb, Orb of Dominance, Exalted dos Conquistadores, Shaper's e Elder's Exalted, Veiled Chaos e Veiled Exalted. |
| **Essências** | Cada essência com os tiers (Whispering → Deafening). Escolha o **tier** e a **classe do item** para ver o mod que ela dá. |
| **Fósseis e Ressonadores** | Cada fóssil com os efeitos (em verde o que aumenta, em vermelho o que bloqueia). |
| **Catalisadores**, **Eldritch**, **Tainted**, **Omens**, **Implantes (Grafts)**, **Recombinators** | Itens de craft das ligas. Nos omens, só os que mudam o resultado de uma moeda. |
| **Bancada de craft** | As opções da crafting bench: mods (prefixo/sufixo), meta-crafts, sockets, links, cores e encantamentos, com o custo. Filtre por **classe do item** e **tipo**. |
| **Harvest** | Crafts do Horticrafting com o custo em lifeforce. |
| **Beastcraft** | Receitas do Bestiário para craft de itens, com as bestas necessárias. |

### Buscar

O campo **Buscar método, mod ou besta…** procura em todos os grupos ao mesmo tempo: nome, descrição, efeito dos
fósseis, nome das bestas e tiers das essências.

### De onde vêm os dados

- Itens de craft, essências, fósseis e bancada: **RePoE** (MIT), que extrai os dados do próprio jogo. A data dos dados
  aparece no fim da página.
- Harvest e Beastcraft não são itens, então a lista foi montada com base no **poedb**.
- Itens que ainda existem no jogo mas não caem mais aparecem com a etiqueta **legado**.

Textos e ícones do jogo © Grinding Gear Games.
