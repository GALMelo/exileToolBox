# How to create an appearance for Exile Toolbox

> Versão em português: [GUIA_APARENCIA.md](GUIA_APARENCIA.md)

An **appearance** changes the colors, fonts and corners of the whole app. It is just a `.json` text file
with color values. There is no code involved, no programming and no need to rebuild the app.

The app ships with four: **Toolbox** (the default, with the icon colors), **Exile**, **Minimal** and **Atlas**. Each one has a dark and a light version.

---

## Quick path (with AI): 3 steps

1. **Ask an AI** (ChatGPT, Claude, Gemini…) using the [ready-made prompt](#ready-made-prompt-for-the-ai) below.
   Change only the "MY STYLE" part to the look you want.
2. **Save the answer** to a file, for example `my-appearance.json`. The file should contain only the
   JSON, starting with `{` and ending with `}`.
3. In the app: **⚙ Settings → Appearance → Import appearance (.json)** and pick the file.
   If you prefer, click **Paste JSON**, paste the answer and click **Import**.

The appearance is applied right away and saved in the app. To switch, just click another one. To remove
it, use **Delete** on its card.

> Tip: the AI may invent an invalid color or forget a field. If the app rejects it, it tells you which
> field is wrong (for example `dark.accent`). Just ask the AI to fix that field.

---

## File format

```json
{
  "name": "Your appearance name",
  "author": "Your nickname",
  "description": "One sentence about the look.",
  "fonts": {
    "title": "'Source Sans 3', 'Segoe UI', sans-serif",
    "body": "'Source Sans 3', 'Segoe UI', sans-serif"
  },
  "radius": "8px",
  "radiusSmall": "6px",
  "dark":  { "bg": "#111111", "...": "the 16 colors below" },
  "light": { "bg": "#f5f5f5", "...": "the 16 colors below" }
}
```

| Field | Required? | What it is |
|---|---|---|
| `name` | **yes** | Name shown on the card (up to 40 characters). |
| `author` | no | Who made it. Shown as "by …". |
| `description` | no | One short sentence about the look. |
| `fonts.title` | no | Font for titles and tabs. Default: Source Sans 3. |
| `fonts.body` | no | Font for the rest of the text. Default: Source Sans 3. |
| `radius` | no | Card corners. E.g. `"10px"` (round) or `"0"` (sharp). |
| `radiusSmall` | no | Button and field corners. E.g. `"6px"`. |
| `dark` | **yes** | The 16 dark mode colors. |
| `light` | no | The 16 light mode colors. Without it, light mode uses the dark colors. |

### The 16 colors (all required inside `dark` and `light`)

| Color | Where it shows |
|---|---|
| `bg` | Window background. |
| `bg-2` | Lists, tables and top menu (slightly different from `bg`). |
| `panel` | Boxes, fields and panels. |
| `panel-2` | Selected item, active tab and soft highlights. |
| `line` | Subtle borders and dividers. |
| `line-2` | Field and button borders. |
| `accent` | **Main color**: highlight borders, focus and selection. |
| `accent-2` | Strong main color: app name, section titles, finished regex. |
| `accent-dim` | Main button background (its text uses `title`). |
| `text` | Normal text. |
| `text-2` | Button, label and menu text. |
| `muted` | Secondary text: hints, dates and counters. |
| `title` | Big titles and main button text. |
| `ok` | Success green ("Copied!", price going up, wanted mods). |
| `danger` | Error red, delete, price going down and mods to avoid. |
| `mod` | Game mod text color (blue in game). |

**Accepted colors:** `#rgb`, `#rrggbb`, `#rrggbbaa`, `rgb(…)`, `rgba(…)`, `hsl(…)`, `hsla(…)` or names
like `white`. For safety, the app rejects anything with `url(`, `;`, `{` or `}`.

**Fonts:** use fonts installed on Windows (Segoe UI, Bahnschrift, Georgia, Consolas, Cambria…) or the ones
bundled with the app: `'Source Sans 3'`, `'Cinzel'` and `'EB Garamond'`. Fonts cannot be downloaded from the internet.

### Rules for a good, readable look

- **Contrast:** `text` and `title` must be easy to read on `bg` and `panel`. In light mode the background
  is light and the text is dark.
- **Main button:** its text uses `title` on an `accent-dim` background. In dark mode `accent-dim` is a
  **dark** version of the main color. In light mode it is a **very light** one.
- **`accent-2`:** in dark mode make it **lighter** than `accent`. In light mode make it **darker**, so it
  reads on a light background.
- **`bg`, `bg-2`, `panel` and `panel-2`** should be close shades, in soft steps.
- **`ok` and `danger`** should still read as "green = good" and "red = bad".

---

## Ready-made prompt for the AI

Copy everything below, change **MY STYLE** and send it to the AI:

```text
Create an appearance (theme) for the "Exile Toolbox" app (a Path of Exile tool).
Reply ONLY with valid JSON, no comments and no text before or after it.

MY STYLE: ice and snow inspired theme, light blue and white, clean letters, rounded corners.

Required format:
{
  "name": string (up to 40 characters),
  "author": string,
  "description": string (one sentence),
  "fonts": { "title": string, "body": string },   // Windows fonts only, or 'Source Sans 3' / 'Cinzel' / 'EB Garamond'
  "radius": string,       // e.g. "8px"
  "radiusSmall": string,  // e.g. "6px"
  "dark":  { 16 colors },
  "light": { 16 colors }
}

The 16 colors (all required in "dark" and "light"), as #rrggbb:
- bg: window background
- bg-2: lists and menu background (close to bg)
- panel: boxes and fields
- panel-2: selected item / active tab
- line: subtle borders
- line-2: field and button borders
- accent: main color (highlights, focus)
- accent-2: strong main color (section titles); lighter than accent in dark, darker in light
- accent-dim: main button background; very dark in dark mode, very light in light mode
- text: normal text
- text-2: button and label text
- muted: secondary text
- title: big titles and main button text
- ok: success green
- danger: error red
- mod: game mod text color (bluish)

Rules: good contrast (text readable on bg and panel), background shades in soft steps,
no url(), semicolons or braces inside values.
```

### Ideas for "MY STYLE"

- "Very minimal, almost black and white, just a touch of green."
- "Inspired by Delirium: off-white grey, fog and pale purple."
- "Retro terminal: black background, phosphor green text, Consolas font, sharp corners."
- "High contrast for low vision: pure black background, white text, strong yellow highlight."
- "My team/streamer colors: orange and purple."

---

## Ready-made examples

- [`exemplos/vaal.json`](exemplos/vaal.json): blood red and gold, with dark and light versions.
- [`exemplos/modelo.json`](exemplos/modelo.json): neutral template to edit by hand.

You can also start from an existing appearance: in **Settings → Appearance**, click **Copy JSON** on its
card. The JSON goes to the clipboard, and you can paste it into a file and edit it, or paste it into the
AI asking "change this theme to…".

---

## Common questions

**Where is the appearance saved?** In the app itself, on your computer. It is not sent to any server.
Keep the `.json` if you want to use it on another PC or share it with a friend.

**Only part of the app changed?** Some things have fixed colors on purpose: the item drop preview
(Filters tab) shows the real in-game colors.

**Can I edit an imported appearance?** Not inside the app yet. Click **Copy JSON**, edit the text, import
it again as a new appearance and delete the old one.

**It became unreadable and I can't find the buttons!** Click **⚙ Settings**, which is always in the top
corner, and choose **Toolbox** to go back to the default.
