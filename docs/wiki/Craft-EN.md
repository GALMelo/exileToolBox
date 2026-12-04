# Craft

> Português: [Craft](Craft)

The Craft tab has two parts: **Guides** (step-by-step crafting guides) and **Catalog** (every crafting method in the
game). It is not an emulator: a guide shows **what to do at each step**, such as "use Essence of Zeal until you hit
movement speed", with the example item.

With the interface in Portuguese, the catalog, bases and mods show the **official Portuguese game text** (English
name smaller below). Guides are stored in English, so a shared guide opens correctly in both languages.

![Crafting guide](images/craft-guia.png)

## Crafting guides

### Create a guide
1. In **Guides**, click **+ New crafting guide**.
2. Pick the **type** (one-handed weapon, two-handed weapon, shield or quiver, body armour, helmet, gloves, boots,
   amulet/ring/belt), the **class** (e.g. Two Hand Axe), the **attribute** for armour and shields (Str, Dex, Int,
   Str/Dex...) and the **base** (e.g. Vaal Axe). Then set up the starting item: **quality** (0–30%), **item level**
   (1–100) and up to **2 influences** (Shaper, Elder, Crusader, Redeemer, Hunter, Warlord). The item already starts
   with the **base implicit** (e.g. Ezomyte Staff = +25% Chance to Block Attack Damage), and the mod pool Influence
   tab opens on the chosen influence.
3. **Or** click **Paste an item from the game or trade**: in game, hover the item and press **Ctrl+C**; on the trade
   site, use **Copy item**. The app recognises the base and the guide starts with that item. The advanced text
   (**Ctrl+Alt+C**) works too and is even better: it says which mods are prefixes and which are suffixes. The Portuguese
   client also works (choose it in Settings → Game client language).

### Build the steps
- **Guide title** and **Introduction** (goal, cost, what you need first).
- Each step has:
  - a **title** (e.g. "Use Contempt Essences until you hit the mod");
  - the **crafting method**: search the catalog (e.g. "Contempt", "Chaos", "Prefixes cannot") and click to add
    (you can add more than one);
  - **notes** explaining the step;
  - the **item after the step**: built for you. Picking an **essence** adds its mod with an *essence* tag (e.g.
    Essence of Contempt on a Vaal Axe → "Adds (31-42) to (65-75) Physical Damage"); a **bench** craft is added as
    *crafted*. You can also:
    - change the **rarity** (Normal, Magic, Rare);
    - change each mod's **source** (normal, implicit, essence, crafted, fractured, harvest, eldritch, veiled...) or remove
      it. With the **implicit** source the mod moves to the implicit section on top, apart from the others;
    - **+ Add mod from the pool**: **Prefix** and **Suffix** tabs (mods that can roll on the base, with tiers T1, T2...),
      **Bench** (bench crafts for that class, e.g. "Can have up to 3 Crafted Modifiers", added as *crafted*) and
      **Essences** (each essence and tier mod for that class, added as *essence*), **Influence** (Shaper, Elder,
      Crusader, Redeemer, Hunter and Warlord mods, the ones from the influenced Exalted Orbs; added as *influence*),
      **Veiled** (mods unveiled at Jun, added as *veiled*), **Eldritch** (Searing Exarch and Eater of Worlds implicits,
      Lesser to Perfect, including the boss-presence ones; added as an *eldritch* implicit) and **Enchantments**
      (Tempering Orb on weapons, Tailoring Orb on body armours, Harvest quality and bench enchantments; shown at the
      top, as in game);
    - the **↻** button next to an essence or bench method puts its mod back on the step item (handy after pasting an
      item, which replaces the step item);
    - **Paste item from the game**, if you prefer;
    - **Go back to the previous step item**.
    Each step inherits the previous item, and what changed is highlighted.

![Item editor](images/craft-item.png)

- **+ Add next step** creates the next one. Use **▲ ▼** to reorder and **Delete** to remove.
- **✓ Finish guide**, next to it, marks the guide as done and opens it: a **Final item** page appears (the finished item
  and a summary of the steps) and the final result shows on the first page. In the list, the guide shows as
  **Finished** (the others show **In progress**).
- On the item, **prefixes always stay above suffixes**, as in game.
- The editor **saves by itself**.

### Game rules on the item
The app follows the game rules when building the item; when something is not allowed, a red notice shows in the step:
- At most **3 prefixes** and **3 suffixes**. A magic item that goes past 1 prefix or 1 suffix becomes rare.
- At most **2 influences** (Shaper, Elder, Crusader, Redeemer, Hunter, Warlord). With two, the item shows both and
  the mod pool Influence tab only offers those two.
- An influenced item **cannot** have an **eldritch** implicit (Searing Exarch / Eater of Worlds), and vice versa.
- A **fractured** item **cannot** have an influence, but it can have an eldritch implicit.
- **1 enchantment**, **1 veiled mod** and **1 implicit of each** (Exarch and Eater): picking another **replaces** the old one.
- **1 bench mod**: another replaces the old one. With **Can have up to 3 Crafted Modifiers**, up to 3 (counting it).
- In the mod pool, **prefixes always come before suffixes**.

### Follow a guide
Click the guide in the list (or **View guide**). The first page shows the introduction and the starting item; then
one step per page. Move with the **‹ ›** arrows, the **← →** keys or by clicking the numbers at the top.

### Share and import
- **Copy code**: copies a text code (starts with `ETG1.`) to send on Discord, for example.
- **Save .json**: saves the guide to a file.
- **Import guide**: paste the code or open the .json file. The imported guide becomes your own copy.

## Catalog

![Catalog](images/craft.png)

### Groups

| Group | Contents |
|---|---|
| **Currency** | Transmutation, Augmentation, Alteration, Regal, Alchemy, Chaos, Exalted, Scouring, Annulment, Blessed, Divine, Chance, Vaal, Fracturing, sockets and quality, Hinekora's Lock, Foulborn… |
| **Influence and Veiled** | Awakener's Orb, Orb of Dominance, Conqueror Exalted Orbs, Shaper's and Elder's Exalted Orbs, Veiled Chaos and Veiled Exalted Orbs. |
| **Essences** | Each essence with its tiers (Whispering → Deafening). Pick the **tier** and the **item class** to see the mod it gives. |
| **Fossils and Resonators** | Each fossil with its effects (green = more, red = blocked). |
| **Catalysts**, **Eldritch**, **Tainted**, **Omens**, **Implants (Grafts)**, **Recombinators** | League crafting items. For omens, only the ones that change a currency result. |
| **Crafting bench** | Crafting bench options: mods (prefix/suffix), meta-crafts, sockets, links, colours and enchantments, with their cost. Filter by **item class** and **type**. |
| **Harvest** | Horticrafting crafts with their lifeforce cost. |
| **Beastcraft** | Bestiary recipes for item crafting, with the required beasts. |

### Search

**Search method, mod or beast…** searches every group at once: name, description, fossil effects, beast names and
essence tiers.

### Where the data comes from

- Crafting items, essences, fossils and the bench: **RePoE** (MIT), extracted from the game itself. The data date is
  shown at the bottom of the page.
- Harvest and Beastcraft are not items, so their lists are based on **poedb**.
- Items that still exist in the game but no longer drop show a **legacy** tag.

Game texts and icons © Grinding Gear Games.
