# Regex

> Português: [Regex](Regex)

Build searches to paste into the in-game **stash** or **vendor** search (Ctrl+F) without memorizing any syntax.
The tab has three parts: **★ Favorites**, **Maps** and **Items**.

**Important:** the regex uses the game's **English** texts (English client). Playing with the Portuguese client?
Change it in [Settings → Game client language](Settings) (experimental). The in-game
search accepts at most **250 characters**; the app shows the length and tells you what did not fit.

## Maps

Filter maps in your stash (or at Kirac/vendors) by their mods.

- **Mod list:** each map mod has two buttons:
  - **Avoid:** the map must not have this mod (e.g. "reflect", "no regen").
  - **Want:** the map must have this mod. Under **Wanted mods**, choose **At least one** or **All**.
- **Search mod…** and the **All / Avoiding / Wanted / Prefixes / Suffixes** filters help you find mods.
  Tick **Show T17 mods** to see T17 map mods.
- **Map minimums:** minimum Pack Size, Item Rarity, Atlas Drops, More Maps, More Currency, More Scarabs and More
  Divination Cards.
- Minimum and maximum **Tier**, and **Map state**: Corrupted and Unidentified (**Any / Only / No**).
- **Map types:** Shaper, Elder, Conqueror, Originator, Blighted and Blight-ravaged, each with **Any / Only / No**.

Then click **Copy** and paste it into the in-game stash search (Ctrl+F).

### Open in trade

**Open in trade** opens the same search on the official trade site, in your browser, for the selected
**Trade league**. Two extra filters only work there:
- **Only 8-mod maps**;
- **Exclude Valdo maps**.

Options marked with `*` also apply to the trade search. Some mods do not exist on the trade site: the app tells you
and leaves them out of the link (they stay in the regex).

## Items

For crafting: find the item in your stash that rolled what you want.

1. **Item base:** search the base (e.g. Two-Toned Boots, Ring). Tick **Match similar bases** to accept any base of
   the same class. Optionally pick up to 2 **influences**.
2. **Rarity:**
   - **Rare:** type the **minimum value** of each mod. The search checks the rolled value on the item (the game's
     advanced item text). Modes: **All mods**, **Any mod** or **1 prefix AND 1 suffix**.
   - **Magic:** pick the **tiers** of each affix. The search looks for the affix name in the item name, great for
     Orb of Alteration spam. The **≥** button picks that tier and all better ones. Modes: **Both** (open affix
     allowed), **Any affix**, **Prefix AND suffix** and **Wanted affix or open slot**.
3. **Copy** and paste it into the stash.

## ★ Favorites

The tab's start screen. Keeps the regexes you use all the time.

- In the generators (Maps and Items), click **★ Favorite** and give it a name.
- In the list: **Copy**, **Open in generator** (comes back with all your choices ticked), **Edit** and **Delete**.
- When a favorite is open in a generator, the bar shows **Save changes**, **Save as new** and **Stop editing**.
- **New regex:** save a regex you already have, typed by hand.
- **Search favorites…** and the type filters (Maps, Items, Manual).

Favorites are stored in the app, on your computer.

---

Mod data comes from [RePoE](https://github.com/repoe-fork/repoe) (MIT). The idea for this tab came from
[poe.re](https://poe.re), but none of its code or data was reused.
