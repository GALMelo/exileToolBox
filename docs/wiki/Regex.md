# Regex

> English: [Regex](Regex-EN)

Monte buscas para colar no **stash** ou no **vendedor** do jogo (Ctrl+F), sem decorar sintaxe. A aba tem três
partes: **★ Favoritos**, **Mapas** e **Itens**.

**Importante:** o regex usa os textos do jogo **em inglês** (cliente em inglês). Joga com o cliente em português?
Mude em [Configurações → Idioma do cliente do jogo](Configuracoes) (experimental). Com a interface em português, os
mods aparecem com o texto oficial em PT. A busca
do jogo aceita no máximo **250 caracteres**; o app mostra o tamanho e avisa o que não coube.

## Mapas

Para filtrar mapas no stash (ou no Kirac/vendedor) pelos mods.

- **Lista de mods:** cada mod de mapa tem dois botões:
  - **Evitar:** o mapa não pode ter esse mod (ex.: "reflect", "no regen").
  - **Quero:** o mapa precisa ter esse mod. Em **Mods desejados**, escolha **Pelo menos um** ou **Todos**.
- **Buscar mod…** e os filtros **Todos / Evitando / Quero / Prefixos / Sufixos** ajudam a achar os mods.
  Marque **Mostrar mods de T17** para ver os mods dos mapas T17.
- **Mínimos do mapa:** valor mínimo de Tamanho dos grupos (Pack Size), Raridade de itens, Atlas Drops, Mais mapas,
  Mais currency, Mais escaravelhos e Mais cartas.
- **Tier** mínimo e máximo, e **Estado do mapa**: Corrompido e Não identificado (**Tanto faz / Só / Sem**).
- **Tipos de mapa:** Shaper, Elder, Conqueror, Originator, Blighted e Blight-ravaged, cada um com **Tanto faz /
  Só / Sem**.

Depois é só clicar em **Copiar** e colar no stash do jogo (Ctrl+F).

### Abrir no trade

**Abrir no trade** abre a mesma busca no site oficial de trade, no seu navegador, na **Liga do trade** escolhida.
Lá também valem dois filtros que o regex não consegue fazer:
- **Só mapas com 8 mods**;
- **Excluir mapas de Valdo**.

O que tem `*` também vale na busca do trade. Alguns mods não existem no site de trade: o app avisa e deixa esses de
fora do link (eles continuam no regex).

## Itens

Para craft: achar no stash o item que rolou o que você quer.

1. **Base do item:** busque a base (ex.: Two-Toned Boots, Ring). Marque **Aceitar bases parecidas** para valer
   qualquer base da mesma classe. Se quiser, escolha até 2 **influências**.
2. **Raridade:**
   - **Raro:** digite o **valor mínimo** de cada mod. A busca confere o valor rolado no item (texto avançado do
     jogo). Modos: **Todos os mods**, **Qualquer mod** ou **1 prefixo E 1 sufixo**.
   - **Mágico:** escolha os **tiers** de cada afixo. A busca procura o nome do afixo no nome do item, ideal para
     spam de Orb of Alteration. O botão **≥** marca o tier e todos os melhores. Modos: **Os dois** (aceita afixo
     vazio), **Qualquer afixo**, **Prefixo E sufixo** e **Afixo desejado ou espaço livre**.
3. **Copiar** e colar no stash.

## ★ Favoritos

É a tela inicial da aba. Guarda os regex que você usa sempre.

- Nos geradores (Mapas e Itens), clique em **★ Favoritar** e dê um nome.
- Na lista: **Copiar**, **Abrir no gerador** (volta com todas as escolhas marcadas), **Editar** e **Excluir**.
- Ao abrir um favorito no gerador, a barra mostra **Salvar alterações**, **Salvar como novo** e **Parar de editar**.
- **Novo regex:** guarde um regex que você já tem, digitado à mão.
- **Buscar nos favoritos…** e os filtros por tipo (Mapas, Itens, Manual).

Os favoritos ficam salvos no app, no seu computador.

---

Os dados de mods vêm do [RePoE](https://github.com/repoe-fork/repoe) (MIT). A ideia da aba veio do
[poe.re](https://poe.re), mas nenhum código ou dado dele foi reaproveitado.
