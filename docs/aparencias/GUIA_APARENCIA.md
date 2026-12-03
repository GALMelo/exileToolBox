# Como criar uma aparência para o Exile Toolbox

> English version: [APPEARANCE_GUIDE.en.md](APPEARANCE_GUIDE.en.md)

Uma **aparência** muda as cores, as fontes e os cantos do app inteiro. Ela é só um arquivo de texto
`.json` com valores de cores. Não tem código, não precisa programar e não precisa recompilar o app.

O app já vem com quatro: **Toolbox** (o padrão, com as cores do ícone), **Exilado**, **Minimal** e **Atlas**. Cada uma tem versão escura e clara.

---

## Caminho rápido (com IA): 3 passos

1. **Peça a uma IA** (ChatGPT, Claude, Gemini…) usando o [prompt pronto](#prompt-pronto-para-a-ia) lá embaixo.
   Troque só a parte "MEU ESTILO" pelo visual que você quer.
2. **Salve a resposta** num arquivo, por exemplo `minha-aparencia.json`. O arquivo deve ter só o JSON,
   começando em `{` e terminando em `}`.
3. No app: **⚙ Configurações → Aparência → Importar aparência (.json)** e escolha o arquivo.
   Se preferir, clique em **Colar JSON**, cole a resposta e clique em **Importar**.

A aparência é aplicada na hora e fica salva no app. Para trocar, basta clicar em outra. Para apagar,
use **Excluir** no cartão dela.

> Dica: a IA pode inventar uma cor inválida ou esquecer um campo. Se o app recusar, ele diz qual campo
> está errado (por exemplo `dark.accent`). É só pedir para a IA corrigir aquele campo.

---

## O formato do arquivo

```json
{
  "name": "Nome da sua aparência",
  "author": "Seu nick",
  "description": "Uma frase sobre o visual.",
  "fonts": {
    "title": "'Source Sans 3', 'Segoe UI', sans-serif",
    "body": "'Source Sans 3', 'Segoe UI', sans-serif"
  },
  "radius": "8px",
  "radiusSmall": "6px",
  "dark":  { "bg": "#111111", "...": "as 16 cores abaixo" },
  "light": { "bg": "#f5f5f5", "...": "as 16 cores abaixo" }
}
```

| Campo | Obrigatório? | O que é |
|---|---|---|
| `name` | **sim** | Nome que aparece no cartão (até 40 letras). |
| `author` | não | Quem criou. Aparece como "por …". |
| `description` | não | Uma frase curta sobre o visual. |
| `fonts.title` | não | Fonte dos títulos e abas. Padrão: Source Sans 3. |
| `fonts.body` | não | Fonte do resto do texto. Padrão: Source Sans 3. |
| `radius` | não | Canto dos cartões. Ex.: `"10px"` (redondo) ou `"0"` (reto). |
| `radiusSmall` | não | Canto dos botões e campos. Ex.: `"6px"`. |
| `dark` | **sim** | As 16 cores do modo escuro. |
| `light` | não | As 16 cores do modo claro. Sem ele, o modo claro usa as cores escuras. |

### As 16 cores (todas obrigatórias dentro de `dark` e de `light`)

| Cor | Onde aparece |
|---|---|
| `bg` | Fundo da janela. |
| `bg-2` | Fundo de listas, tabelas e do menu de cima (um pouco diferente do `bg`). |
| `panel` | Fundo de caixas, campos e painéis. |
| `panel-2` | Item selecionado, aba ativa e destaques leves. |
| `line` | Bordas discretas e divisórias. |
| `line-2` | Bordas de campos e botões. |
| `accent` | **Cor principal**: bordas de destaque, foco e seleção. |
| `accent-2` | Versão forte da cor principal: nome do app, títulos de seção, regex pronto. |
| `accent-dim` | Fundo dos botões principais (o texto deles usa `title`). |
| `text` | Texto normal. |
| `text-2` | Texto de botões, rótulos e menus. |
| `muted` | Texto secundário: dicas, datas e contadores. |
| `title` | Títulos grandes e texto dos botões principais. |
| `ok` | Verde de sucesso ("Copiado!", preço subindo, mods que você quer). |
| `danger` | Vermelho de erro, excluir, preço caindo e mods a evitar. |
| `mod` | Cor dos textos de mods do jogo (no jogo eles são azuis). |

**Cores aceitas:** `#rgb`, `#rrggbb`, `#rrggbbaa`, `rgb(…)`, `rgba(…)`, `hsl(…)`, `hsla(…)` ou nomes
como `white`. Por segurança, o app recusa qualquer coisa com `url(`, `;`, `{` ou `}`.

**Fontes:** use fontes instaladas no Windows (Segoe UI, Bahnschrift, Georgia, Consolas, Cambria…) ou as
que vêm com o app: `'Source Sans 3'`, `'Cinzel'` e `'EB Garamond'`. Não dá para baixar fonte da internet.

### Regras para ficar bonito e legível

- **Contraste:** `text` e `title` precisam ser bem visíveis sobre `bg` e `panel`. No modo claro, o fundo
  é claro e o texto é escuro.
- **Botão principal:** o texto usa `title` sobre o fundo `accent-dim`. No escuro, `accent-dim` é uma
  versão **escura** da cor principal. No claro, é uma versão **bem clara**.
- **`accent-2`:** no escuro, deixe mais **clara** que `accent`. No claro, mais **escura**, para ler sobre fundo claro.
- **`bg`, `bg-2`, `panel` e `panel-2`** devem ser tons próximos, em degraus suaves.
- **`ok` e `danger`** precisam continuar com cara de "verde = bom" e "vermelho = ruim".

---

## Prompt pronto para a IA

Copie tudo abaixo, troque **MEU ESTILO** e mande para a IA:

```text
Crie uma aparência (tema) para o app "Exile Toolbox" (ferramenta de Path of Exile).
Responda SOMENTE com um JSON válido, sem comentários e sem texto antes ou depois.

MEU ESTILO: tema inspirado em gelo e neve, azul claro e branco, letras limpas, cantos arredondados.

Formato obrigatório:
{
  "name": string (até 40 letras),
  "author": string,
  "description": string (uma frase),
  "fonts": { "title": string, "body": string },   // só fontes do Windows ou 'Source Sans 3' / 'Cinzel' / 'EB Garamond'
  "radius": string,       // ex.: "8px"
  "radiusSmall": string,  // ex.: "6px"
  "dark":  { 16 cores },
  "light": { 16 cores }
}

As 16 cores (todas obrigatórias em "dark" e em "light"), em formato #rrggbb:
- bg: fundo da janela
- bg-2: fundo de listas e do menu (perto de bg)
- panel: fundo de caixas e campos
- panel-2: item selecionado / aba ativa
- line: bordas discretas
- line-2: bordas de campos e botões
- accent: cor principal (destaques, foco)
- accent-2: cor principal forte (títulos de seção); no escuro mais clara que accent, no claro mais escura
- accent-dim: fundo do botão principal; no escuro bem escura, no claro bem clara
- text: texto normal
- text-2: texto de botões e rótulos
- muted: texto secundário
- title: títulos grandes e texto do botão principal
- ok: verde de sucesso
- danger: vermelho de erro
- mod: cor de texto de mods do jogo (algo azulado)

Regras: bom contraste (texto legível sobre bg e panel), tons de fundo em degraus suaves,
nada de url(), ponto e vírgula ou chaves dentro dos valores.
```

### Ideias para trocar o "MEU ESTILO"

- "Bem minimalista, quase preto e branco, só um detalhe em verde."
- "Inspirado na Delirium: cinza esbranquiçado, névoa e roxo pálido."
- "Retrô de terminal: fundo preto, texto verde fósforo, fonte Consolas, cantos retos."
- "Alto contraste para quem enxerga pouco: fundo preto puro, texto branco, destaque amarelo forte."
- "Cores do meu time/streamer: laranja e roxo."

---

## Exemplos prontos

- [`exemplos/vaal.json`](exemplos/vaal.json): vermelho sangue e ouro, nas versões escura e clara.
- [`exemplos/modelo.json`](exemplos/modelo.json): modelo neutro para editar à mão.

Também dá para partir de uma aparência que já existe: em **Configurações → Aparência**, clique em
**Copiar JSON** no cartão dela. O JSON vai para a área de transferência e você pode colar num arquivo e
editar, ou colar na IA pedindo "mude este tema para…".

---

## Dúvidas comuns

**Onde a aparência fica salva?** No próprio app, no computador. Ela não vai para nenhum servidor. Guarde
o `.json` se quiser usar em outro PC ou mandar para um amigo.

**Mudou só uma parte do app?** Algumas coisas têm cor fixa de propósito: a prévia dos itens no chão
(aba Filtros) mostra as cores reais do jogo.

**Posso editar uma aparência importada?** Ainda não dentro do app. Clique em **Copiar JSON**, edite o
texto, importe de novo como uma nova aparência e exclua a antiga.

**Ficou ilegível e não consigo achar os botões!** Clique em **⚙ Configurações**, que fica sempre no
canto de cima, e escolha **Toolbox** para voltar ao padrão.
