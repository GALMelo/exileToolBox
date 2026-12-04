# Craft

> English: [Craft](Craft-EN)

A aba Craft tem duas partes: **Guias** (guias de craft passo a passo) e **Catálogo** (todos os métodos de craft do
jogo). Não é um emulador: o guia mostra **o que fazer em cada passo**, como "use Essence of Zeal até sair o movement
speed", com o item de exemplo.

Com a interface em português, o catálogo, as bases e os mods aparecem com o **texto oficial do jogo em PT** (nome em
inglês menor embaixo). Harvest e Beastcraft não têm texto em português no jogo: a tradução é nossa. A busca aceita
português e inglês. Os guias são guardados em inglês, então um guia compartilhado abre certo nos dois idiomas.

![Guia de craft](images/craft-guia.png)

## Guias de craft

### Criar um guia
1. Em **Guias**, clique em **+ Novo guia de craft**.
2. Escolha o **tipo** (arma de uma mão, de duas mãos, escudo ou aljava, armadura, capacete, luvas, botas, amuleto/anel/
   cinto), a **classe** (ex.: Two Hand Axe), o **atributo** nas armaduras e escudos (Str, Dex, Int, Str/Dex...) e a
   **base** (ex.: Vaal Axe). Depois ajuste o item inicial: **qualidade** (0–30%), **nível do item** (1–100) e até
   **2 influências** (Shaper, Elder, Crusader, Redeemer, Hunter, Warlord). O item já começa com o **implícito da
   base** (ex.: Ezomyte Staff = +25% Chance to Block Attack Damage) e a aba Influência da mod pool abre na
   influência escolhida.
3. **Ou** clique em **Colar item do jogo ou do trade**: no jogo, passe o mouse no item e aperte **Ctrl+C**; no site de
   trade, use **Copy item**. O app reconhece a base e o guia começa com esse item. O texto avançado (**Ctrl+Alt+C**)
   também vale e é até melhor: ele diz quais mods são prefixos e quais são sufixos. Cliente em português também
   funciona (escolha em Configurações → Idioma do cliente do jogo).

### Montar os passos
- **Título do guia** e **Introdução** (objetivo, custo, o que precisa antes).
- Cada passo tem:
  - **título** (ex.: "Use Contempt Essences até sair o mod");
  - **método de craft**: busque no catálogo (ex.: "Contempt", "Chaos", "Prefixes cannot") e clique para adicionar
    (dá para pôr mais de um);
  - **notas** explicando o passo;
  - **item depois do passo**: o item é montado sozinho. Ao escolher uma **essência**, o mod dela entra no item com a
    etiqueta *essence* (ex.: Essence of Contempt numa Vaal Axe → "Adds (31-42) to (65-75) Physical Damage"); um craft
    da **bancada** entra como *crafted*. Você também pode:
    - mudar a **raridade** (Normal, Mágico, Raro);
    - trocar a **origem** de cada mod (normal, implícito, essência, bancada, fraturado, harvest, eldritch, veiled...) ou
      removê-lo. Com a origem **implícito**, o mod vai para a seção de implícitos, em cima, separado dos outros;
    - **+ Adicionar mod da pool**: abas **Prefix** e **Suffix** (mods que podem rolar na base, com o tier T1, T2...),
      **Bancada** (crafts da bancada para essa classe, ex.: "Can have up to 3 Crafted Modifiers", entram como *crafted*)
      **Essências** (o mod de cada essência e tier para essa classe, entra como *essence*), **Influência** (mods do
      Shaper, Elder, Crusader, Redeemer, Hunter e Warlord, os dos Orbes Exaltados de influência; entra como
      *influência*), **Veiled** (mods revelados no Jun, entram como *veiled*), **Eldritch** (implícitos do Searing
      Exarch e do Eater of Worlds, do Lesser ao Perfect, inclusive os com chefe por perto; entram como implícito
      *eldritch*) e **Encantamentos** (Tempering Orb em armas, Tailoring Orb em armaduras de corpo, qualidade do
      Harvest e encantamentos da bancada; ficam em cima de tudo, como no jogo);
    - o botão **↻** ao lado de um método de essência ou bancada coloca de novo o mod dele no item do passo
      (útil depois de colar um item, que substitui o item do passo);
    - **Colar item do jogo**, se preferir;
    - **Voltar ao item do passo anterior**.
    Cada passo herda o item do anterior, e o que mudou aparece destacado.

![Editor do item](images/craft-item.png)

- **+ Adicionar próximo passo** cria o seguinte. Use **▲ ▼** para reordenar e **Excluir** para tirar.
- **✓ Finalizar guia**, ao lado, marca o guia como pronto e abre ele: aparece a página **Item final** (o item pronto e o
  resumo dos passos) e o resultado final já na primeira página. Na lista, o guia fica como **Finalizado** (os outros
  aparecem **Em andamento**).
- No item, os **prefixos ficam sempre acima dos sufixos**, como no jogo.
- O editor **salva sozinho**.

### Regras do jogo no item
O app segue as regras do jogo ao montar o item; quando algo não pode, aparece um aviso em vermelho no passo:
- No máximo **3 prefixos** e **3 sufixos**. Item mágico que passa de 1 prefixo ou 1 sufixo vira raro.
- No máximo **2 influências** (Shaper, Elder, Crusader, Redeemer, Hunter, Warlord). Com duas, o item mostra as duas e
  a aba Influência da mod pool só oferece essas duas.
- Item com influência **não** pode ter implícito **eldritch** (Searing Exarch / Eater of Worlds), e vice-versa.
- Item **fraturado não** pode ter influência, mas pode ter implícito eldritch.
- **1 encantamento**, **1 mod veiled** e **1 implícito de cada** (Exarch e Eater): escolher outro **substitui** o antigo.
- **1 mod da bancada**: outro substitui o antigo. Com **Can have up to 3 Crafted Modifiers**, até 3 (contando ele).
- Na mod pool, os **prefixos vêm sempre antes dos sufixos**.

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
