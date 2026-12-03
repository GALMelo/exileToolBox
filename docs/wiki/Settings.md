# Settings

> Português: [Configurações](Configuracoes)

Click **⚙ Settings** at the top. Everything you change here is saved in the app.

![Settings](images/configuracoes.png)

## Appearance

The appearance changes the colors, fonts and corners of the whole app. Click a card to use it.

| Appearance | Style |
|---|---|
| **Toolbox** (default) | The icon colors: blue on navy, clean letters. |
| **Exile** | Classic: dark, copper and serif letters. |
| **Minimal** | Simple and clean: sans-serif, neutral colors. |
| **Atlas** | Something different: deep blue, neon cyan and sharp corners. |

Each card shows a preview with that appearance's colors.

### Make your own appearance

An appearance is just a `.json` file with colors. You can make one without coding, even by asking an AI:

1. Follow the guide **[How to create an appearance](https://github.com/GALMelo/exileToolBox/blob/master/docs/aparencias/APPEARANCE_GUIDE.en.md)**,
   which includes a ready-made prompt for ChatGPT, Claude, Gemini, etc.
2. In Settings → Appearance, click **Import appearance (.json)** and pick the file, or **Paste JSON**, paste the
   text and click **Import**.

- **Copy JSON** on any card copies that appearance to use as a template.
- Imported appearances get a **Delete** button.
- For safety, the app only accepts colors, font names and simple sizes.

## Theme (dark, light or system)

In the corner of the Appearance card, choose:
- **Dark**;
- **Light**;
- **System**: follows the Windows (or Linux) mode and switches by itself.

Every built-in appearance has a dark and a light version.

## Shortcut to open

Opens the app window (or hides it if it is already in front), even when the app is hidden in the tray.
Default: **Ctrl + Space**.

- **Only works with Path of Exile 1 or the app itself in the foreground.** In other programs (browser, Discord...)
  the key combination stays free. The shortcut sends nothing to the game.
- **Change shortcut:** click it and press the new combination (Esc cancels). Use **Ctrl, Alt or Shift with a key**
  (e.g. Ctrl + Space, Alt + Q) or a **single F key** (F1–F24). A letter or Space alone is not allowed, so it does not
  get in the way of the game chat.
- The switch turns the shortcut **on/off**. **Restore default** goes back to Ctrl + Space.
- If another program already uses the combination, the app asks you to pick another one.
- **Windows** only for now.

## Menu tabs

Change the tab order with the **▲ ▼** arrows and show or hide each tab with its switch. Disabled tabs load nothing.
At least one tab always stays on. **Restore default** goes back to Economy → Regex → Filters → Trade → Craft.

## Interface language

**Português** or **English**. Changes the app texts. In Portuguese, game names and mods (currency, bases, essences,
bench mods, regex...) show the **official Portuguese text**, with the English name smaller below. Harvest and
Beastcraft texts do not exist in Portuguese in the game: that translation is ours. The language button is also at the
top of the window.

## Game client language

The language you play PoE in: **English** (default) or **Portuguese**. It changes the **regex** text (the stash search
uses the text shown in game) and how a **copied item** (Ctrl+C) is read in crafting guides.

> ⚠️ The Portuguese client is **experimental**. The text was checked against items copied from the Portuguese client,
> but the stash search was not tested in game yet. The regex uses the official Portuguese texts; the map regex takes
> the mods and the Pack Size, Item Rarity and Atlas Drops minimums (other minimums, state and map types apply on
> trade) and in the magic item
> regex the search looks for the affix names anywhere in the name. If something does not match, please open an issue.
