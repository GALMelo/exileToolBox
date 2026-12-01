// GERADO por scripts/import-map-mods.mjs em 2026-12-01 — não editar à mão.
// Fontes: RePoE (MIT, dados do jogo © Grinding Gear Games) e API pública de trade da GGG.
import type { MapModDef } from './map-mods';

export const MAP_MODS: MapModDef[] = [
  {
    "id": "MapMonsterDamage2MapWorlds",
    "type": "prefix",
    "nightmare": false,
    "text": "(14-40)% increased Monster Damage",
    "patterns": [
      "#% increased monster damage"
    ],
    "trade": "explicit.stat_1890519597"
  },
  {
    "id": "MapMonsterFast2MapWorlds",
    "type": "prefix",
    "nightmare": false,
    "text": "(15-30)% increased Monster Movement Speed\n(20-45)% increased Monster Attack Speed\n(20-45)% increased Monster Cast Speed",
    "patterns": [
      "#% increased monster movement speed",
      "#% increased monster attack speed",
      "#% increased monster cast speed"
    ],
    "trade": "explicit.stat_2306522833"
  },
  {
    "id": "MapMonsterLife2MapWorlds",
    "type": "prefix",
    "nightmare": false,
    "text": "(20-100)% more Monster Life",
    "patterns": [
      "#% more monster life"
    ],
    "trade": "explicit.stat_95249895"
  },
  {
    "id": "MapBloodlinesModOnMagicsMapWorlds",
    "type": "suffix",
    "nightmare": false,
    "text": "(20-30)% increased Magic Monsters",
    "patterns": [
      "#% increased magic monsters"
    ],
    "trade": "explicit.stat_1821565133"
  },
  {
    "id": "MapNemesisModOnRaresMapWorlds",
    "type": "prefix",
    "nightmare": false,
    "text": "(20-30)% increased number of Rare Monsters",
    "patterns": [
      "#% increased number of rare monsters"
    ],
    "trade": "explicit.stat_3126771445"
  },
  {
    "id": "MapMonstersCurseEffectOnSelfFinal2MapWorlds",
    "type": "prefix",
    "nightmare": false,
    "text": "(25-60)% less effect of Curses on Monsters",
    "patterns": [
      "#% less effect of curses on monsters"
    ],
    "trade": "explicit.stat_3796523155"
  },
  {
    "id": "MapUberModTurbo",
    "type": "prefix",
    "nightmare": true,
    "text": "(35-45)% increased Monster Cast Speed\n(35-45)% increased Monster Attack Speed\n(25-30)% increased Monster Movement Speed",
    "patterns": [
      "#% increased monster cast speed",
      "#% increased monster attack speed",
      "#% increased monster movement speed"
    ],
    "trade": "explicit.stat_2488361432"
  },
  {
    "id": "MapMonstersAllResistances2MapWorlds",
    "type": "prefix",
    "nightmare": false,
    "text": "+(15-25)% Monster Chaos Resistance\n+(20-40)% Monster Elemental Resistances",
    "patterns": [
      "#% monster chaos resistance",
      "#% monster elemental resistances"
    ],
    "trade": "explicit.stat_365540634"
  },
  {
    "id": "MapMonsterPhysicalResistance2MapWorlds",
    "type": "prefix",
    "nightmare": false,
    "text": "+(20-40)% Monster Physical Damage Reduction",
    "patterns": [
      "#% monster physical damage reduction"
    ],
    "trade": "explicit.stat_839186746"
  },
  {
    "id": "MapUberModCrit",
    "type": "suffix",
    "nightmare": true,
    "text": "+(70-75)% to Monster Critical Strike Multiplier\nMonsters have (650-700)% increased Critical Strike Chance",
    "patterns": [
      "#% to monster critical strike multiplier",
      "monsters have #% increased critical strike chance"
    ],
    "trade": "explicit.stat_57326096"
  },
  {
    "id": "MapUberModResistancePDR",
    "type": "prefix",
    "nightmare": true,
    "text": "+50% Monster Physical Damage Reduction\n+55% Monster Elemental Resistances\n+35% Monster Chaos Resistance",
    "patterns": [
      "#% monster physical damage reduction",
      "#% monster elemental resistances",
      "#% monster chaos resistance"
    ],
    "trade": "explicit.stat_839186746"
  },
  {
    "id": "MapUberModRareFracture",
    "type": "suffix",
    "nightmare": true,
    "text": "25% chance for Rare Monsters to Fracture on death",
    "patterns": [
      "#% chance for rare monsters to fracture on death"
    ],
    "trade": "explicit.stat_3097694855"
  },
  {
    "id": "MapMonstersAllDamageAlwaysIgnitesMapWorlds",
    "type": "prefix",
    "nightmare": false,
    "text": "All Monster Damage from Hits always Ignites",
    "patterns": [
      "all monster damage from hits always ignites"
    ],
    "trade": "explicit.stat_816367946"
  },
  {
    "id": "MapContainsSentinelApexWorlds",
    "type": "suffix",
    "nightmare": false,
    "text": "Area contains a buried Apex Sentinel",
    "patterns": [
      "area contains a buried apex sentinel"
    ],
    "trade": "explicit.stat_2788592463"
  },
  {
    "id": "MapContainsSentinelPandemoniumWorlds",
    "type": "suffix",
    "nightmare": false,
    "text": "Area contains a buried Pandemonium Sentinel",
    "patterns": [
      "area contains a buried pandemonium sentinel"
    ],
    "trade": "explicit.stat_70969043"
  },
  {
    "id": "MapContainsSentinelStalkerWorlds",
    "type": "suffix",
    "nightmare": false,
    "text": "Area contains a buried Stalker Sentinel",
    "patterns": [
      "area contains a buried stalker sentinel"
    ],
    "trade": "explicit.stat_2712450522"
  },
  {
    "id": "MapContainsMirageWorlds",
    "type": "suffix",
    "nightmare": false,
    "text": "Area contains a Mirage",
    "patterns": [
      "area contains a mirage"
    ],
    "trade": "explicit.stat_2436559047"
  },
  {
    "id": "MapContainsDeliriumMirrorWorlds",
    "type": "suffix",
    "nightmare": false,
    "text": "Area contains a Mirror of Delirium",
    "patterns": [
      "area contains a mirror of delirium"
    ],
    "trade": "explicit.stat_2398157267"
  },
  {
    "id": "MapContainsBeyondPaleFactionWorlds",
    "type": "suffix",
    "nightmare": false,
    "text": "Area contains an Evocator of Beidat",
    "patterns": [
      "area contains an evocator of beidat"
    ],
    "trade": "explicit.stat_260515856"
  },
  {
    "id": "MapContainsBeyondFleshFactionWorlds",
    "type": "suffix",
    "nightmare": false,
    "text": "Area contains an Evocator of Ghorr",
    "patterns": [
      "area contains an evocator of ghorr"
    ],
    "trade": "explicit.stat_1290924623"
  },
  {
    "id": "MapContainsBeyondDemonFactionWorlds",
    "type": "suffix",
    "nightmare": false,
    "text": "Area contains an Evocator of K'Tash",
    "patterns": [
      "area contains an evocator of k'tash"
    ],
    "trade": "explicit.stat_2896557935"
  },
  {
    "id": "MapUberModDrowningOrbs",
    "type": "prefix",
    "nightmare": true,
    "text": "Area contains Drowning Orbs",
    "patterns": [
      "area contains drowning orbs"
    ],
    "trade": "explicit.stat_25225034"
  },
  {
    "id": "MapUberModLabyrinthHazards",
    "type": "prefix",
    "nightmare": true,
    "text": "Area contains Labyrinth Hazards",
    "patterns": [
      "area contains labyrinth hazards"
    ],
    "trade": "explicit.stat_2577650864"
  },
  {
    "id": "MapTotemsMapWorlds",
    "type": "prefix",
    "nightmare": false,
    "text": "Area contains many Totems",
    "patterns": [
      "area contains many totems"
    ],
    "trade": "explicit.stat_1000591322"
  },
  {
    "id": "MapUberModPlayerMarked",
    "type": "suffix",
    "nightmare": true,
    "text": "Area contains patches of moving Marked Ground, inflicting random Marks",
    "patterns": [
      "area contains patches of moving marked ground, inflicting random marks"
    ],
    "trade": "explicit.stat_2796704737"
  },
  {
    "id": "MapUberModExarch",
    "type": "prefix",
    "nightmare": true,
    "text": "Area contains Runes of the Searing Exarch",
    "patterns": [
      "area contains runes of the searing exarch"
    ],
    "trade": "explicit.stat_2073168229"
  },
  {
    "id": "MapContainsWildwoodWorlds",
    "type": "suffix",
    "nightmare": false,
    "text": "Area contains the Viridian Wildwood",
    "patterns": [
      "area contains the viridian wildwood"
    ],
    "trade": "explicit.stat_1975119765"
  },
  {
    "id": "MapTwoBossesMapWorlds",
    "type": "prefix",
    "nightmare": false,
    "text": "Area contains two Unique Bosses",
    "patterns": [
      "area contains two unique bosses"
    ],
    "trade": "explicit.stat_799271621"
  },
  {
    "id": "MapUberModElderNovas",
    "type": "suffix",
    "nightmare": true,
    "text": "Area contains Unstable Tentacle Fiends",
    "patterns": [
      "area contains unstable tentacle fiends"
    ],
    "trade": "explicit.stat_1943574423"
  },
  {
    "id": "MapMoreMonsterPackVarietyMapWorlds",
    "type": "prefix",
    "nightmare": false,
    "text": "Area has increased monster variety",
    "patterns": [
      "area has increased monster variety"
    ],
    "trade": "explicit.stat_3561450806"
  },
  {
    "id": "MapBurningGround1MapWorlds",
    "type": "suffix",
    "nightmare": false,
    "text": "Area has patches of Burning Ground",
    "patterns": [
      "area has patches of burning ground"
    ],
    "trade": "explicit.stat_133340941"
  },
  {
    "id": "MapChilledGroundSuffix1MapWorlds",
    "type": "suffix",
    "nightmare": false,
    "text": "Area has patches of Chilled Ground",
    "patterns": [
      "area has patches of chilled ground"
    ],
    "trade": "explicit.stat_349586058"
  },
  {
    "id": "MapConsecratedGround2MapWorlds",
    "type": "suffix",
    "nightmare": false,
    "text": "Area has patches of Consecrated Ground",
    "patterns": [
      "area has patches of consecrated ground"
    ],
    "trade": "explicit.stat_1948962470"
  },
  {
    "id": "MapDesecratedGround1MapWorlds",
    "type": "suffix",
    "nightmare": false,
    "text": "Area has patches of desecrated ground",
    "patterns": [
      "area has patches of desecrated ground"
    ],
    "trade": "explicit.stat_3577222856"
  },
  {
    "id": "MapShockedGround1MapWorlds",
    "type": "suffix",
    "nightmare": false,
    "text": "Area has patches of Shocked Ground which increase Damage taken by (20-50)%",
    "patterns": [
      "area has patches of shocked ground which increase damage taken by #%"
    ],
    "trade": "explicit.stat_3246076198"
  },
  {
    "id": "MapMonsterPacksAbominationMapWorlds",
    "type": "prefix",
    "nightmare": false,
    "text": "Area is inhabited by Abominations",
    "patterns": [
      "area is inhabited by abominations"
    ],
    "trade": "explicit.stat_2961018200"
  },
  {
    "id": "MapMonsterPacksAnimalsMapWorlds",
    "type": "prefix",
    "nightmare": false,
    "text": "Area is inhabited by Animals",
    "patterns": [
      "area is inhabited by animals"
    ],
    "trade": "explicit.stat_4198346809"
  },
  {
    "id": "MapMonsterPacksKitavaMapWorlds",
    "type": "prefix",
    "nightmare": false,
    "text": "Area is inhabited by Cultists of Kitava",
    "patterns": [
      "area is inhabited by cultists of kitava"
    ],
    "trade": "explicit.stat_4252630904"
  },
  {
    "id": "MapMonsterPacksDemonsMapWorlds",
    "type": "prefix",
    "nightmare": false,
    "text": "Area is inhabited by Demons",
    "patterns": [
      "area is inhabited by demons"
    ],
    "trade": "explicit.stat_3916182167"
  },
  {
    "id": "MapMonsterPacksGhostsMapWorlds",
    "type": "prefix",
    "nightmare": false,
    "text": "Area is inhabited by Ghosts",
    "patterns": [
      "area is inhabited by ghosts"
    ],
    "trade": "explicit.stat_3516340048"
  },
  {
    "id": "MapMonsterPacksGoatmenMapWorlds",
    "type": "prefix",
    "nightmare": false,
    "text": "Area is inhabited by Goatmen",
    "patterns": [
      "area is inhabited by goatmen"
    ],
    "trade": "explicit.stat_1813544255"
  },
  {
    "id": "MapMonsterPacksHumanoidsMapWorlds",
    "type": "prefix",
    "nightmare": false,
    "text": "Area is inhabited by Humanoids",
    "patterns": [
      "area is inhabited by humanoids"
    ],
    "trade": "explicit.stat_2651141461"
  },
  {
    "id": "MapMonsterPacksLunarisMapWorlds",
    "type": "prefix",
    "nightmare": false,
    "text": "Area is inhabited by Lunaris fanatics",
    "patterns": [
      "area is inhabited by lunaris fanatics"
    ],
    "trade": "explicit.stat_3134632618"
  },
  {
    "id": "MapMonsterPacksRangedMapWorlds",
    "type": "prefix",
    "nightmare": false,
    "text": "Area is inhabited by ranged monsters",
    "patterns": [
      "area is inhabited by ranged monsters"
    ],
    "trade": "explicit.stat_645841425"
  },
  {
    "id": "MapMonsterPacksSpawnsSeaWitchesMapWorlds",
    "type": "prefix",
    "nightmare": false,
    "text": "Area is inhabited by Sea Witches and their Spawn",
    "patterns": [
      "area is inhabited by sea witches and their spawn"
    ],
    "trade": "explicit.stat_25085466"
  },
  {
    "id": "MapMonsterPacksSkeletonsMapWorlds",
    "type": "prefix",
    "nightmare": false,
    "text": "Area is inhabited by Skeletons",
    "patterns": [
      "area is inhabited by skeletons"
    ],
    "trade": "explicit.stat_45546355"
  },
  {
    "id": "MapMonsterPacksSolarisMapWorlds",
    "type": "prefix",
    "nightmare": false,
    "text": "Area is inhabited by Solaris fanatics",
    "patterns": [
      "area is inhabited by solaris fanatics"
    ],
    "trade": "explicit.stat_2457517302"
  },
  {
    "id": "MapMonsterPacksUndeadMapWorlds",
    "type": "prefix",
    "nightmare": false,
    "text": "Area is inhabited by Undead",
    "patterns": [
      "area is inhabited by undead"
    ],
    "trade": "explicit.stat_808491979"
  },
  {
    "id": "MapUberModAurasAffectMonsters",
    "type": "suffix",
    "nightmare": true,
    "text": "Auras from Player Skills which affect Allies also affect Enemies",
    "patterns": [
      "auras from player skills which affect allies also affect enemies"
    ],
    "trade": "explicit.stat_2156372077"
  },
  {
    "id": "MapPlayersBuffsExpireFaster2MapWorlds",
    "type": "suffix",
    "nightmare": false,
    "text": "Buffs on Players expire (30-100)% faster",
    "patterns": [
      "buffs on players expire #% faster"
    ],
    "trade": "explicit.stat_1217583941"
  },
  {
    "id": "MapUberModMonsterDebuffSpeed",
    "type": "suffix",
    "nightmare": true,
    "text": "Debuffs on Monsters expire 100% faster",
    "patterns": [
      "debuffs on monsters expire #% faster"
    ],
    "trade": "explicit.stat_1200027417"
  },
  {
    "id": "MapUberModSynthMiniboss",
    "type": "prefix",
    "nightmare": true,
    "text": "Map Boss is accompanied by a Synthesis Boss",
    "patterns": [
      "map boss is accompanied by a synthesis boss"
    ],
    "trade": "explicit.stat_4150353141"
  },
  {
    "id": "MapUberModEleDamagePenetration",
    "type": "suffix",
    "nightmare": true,
    "text": "Monster Damage Penetrates 15% Elemental Resistances",
    "patterns": [
      "monster damage penetrates #% elemental resistances"
    ],
    "trade": "explicit.stat_1898978455"
  },
  {
    "id": "MapHexproofMapWorlds",
    "type": "prefix",
    "nightmare": false,
    "text": "Monsters are Hexproof",
    "patterns": [
      "monsters are hexproof"
    ],
    "trade": "explicit.stat_4154059009"
  },
  {
    "id": "MapMonstersBlindOnHitMapWorlds",
    "type": "suffix",
    "nightmare": false,
    "text": "Monsters Blind on Hit",
    "patterns": [
      "monsters blind on hit"
    ],
    "trade": null
  },
  {
    "id": "MapMonsterLifeLeechImmunityMapWorlds",
    "type": "suffix",
    "nightmare": false,
    "text": "Monsters cannot be Leeched from",
    "patterns": [
      "monsters cannot be leeched from"
    ],
    "trade": "explicit.stat_1140978125"
  },
  {
    "id": "MapMonsterCannotBeStunned2MapWorlds",
    "type": "prefix",
    "nightmare": false,
    "text": "Monsters cannot be Stunned\n(15-30)% more Monster Life",
    "patterns": [
      "monsters cannot be stunned",
      "#% more monster life"
    ],
    "trade": "explicit.stat_1041951480"
  },
  {
    "id": "MapUberModJuggernaut",
    "type": "suffix",
    "nightmare": true,
    "text": "Monsters cannot be Stunned\nMonsters' Action Speed cannot be modified to below Base Value\nMonsters' Movement Speed cannot be modified to below Base Value",
    "patterns": [
      "monsters cannot be stunned",
      "monsters' action speed cannot be modified to below base value",
      "monsters' movement speed cannot be modified to below base value"
    ],
    "trade": "explicit.stat_1041951480"
  },
  {
    "id": "MapMonsterColdDamage2MapWorlds",
    "type": "prefix",
    "nightmare": false,
    "text": "Monsters deal (50-110)% extra Physical Damage as Cold",
    "patterns": [
      "monsters deal #% extra physical damage as cold"
    ],
    "trade": "explicit.stat_3448216135"
  },
  {
    "id": "MapMonsterFireDamage2MapWorlds",
    "type": "prefix",
    "nightmare": false,
    "text": "Monsters deal (50-110)% extra Physical Damage as Fire",
    "patterns": [
      "monsters deal #% extra physical damage as fire"
    ],
    "trade": "explicit.stat_1497673356"
  },
  {
    "id": "MapMonsterLightningDamage2MapWorlds",
    "type": "prefix",
    "nightmare": false,
    "text": "Monsters deal (50-110)% extra Physical Damage as Lightning",
    "patterns": [
      "monsters deal #% extra physical damage as lightning"
    ],
    "trade": "explicit.stat_3416853625"
  },
  {
    "id": "MapMonsterMultipleProjectilesWorlds",
    "type": "prefix",
    "nightmare": false,
    "text": "Monsters fire 2 additional Projectiles",
    "patterns": [
      "monsters fire # additional projectiles"
    ],
    "trade": "explicit.stat_1309819744"
  },
  {
    "id": "MapUberModProjAOE",
    "type": "prefix",
    "nightmare": true,
    "text": "Monsters fire 2 additional Projectiles\nMonsters have 100% increased Area of Effect",
    "patterns": [
      "monsters fire # additional projectiles",
      "monsters have #% increased area of effect"
    ],
    "trade": "explicit.stat_1309819744"
  },
  {
    "id": "MapUberModDamageAsElemental",
    "type": "prefix",
    "nightmare": true,
    "text": "Monsters gain (180-200)% of their Physical Damage as Extra Damage of a random Element",
    "patterns": [
      "monsters gain #% of their physical damage as extra damage of a random element"
    ],
    "trade": "explicit.stat_4062840317"
  },
  {
    "id": "MapMonstersMaximumLifeAddedEnergyShield2MapWorlds",
    "type": "prefix",
    "nightmare": false,
    "text": "Monsters gain (20-80)% of Maximum Life as Extra Maximum Energy Shield",
    "patterns": [
      "monsters gain #% of maximum life as extra maximum energy shield"
    ],
    "trade": "explicit.stat_2887760183"
  },
  {
    "id": "MapMonsterChaosDamage2MapWorlds",
    "type": "prefix",
    "nightmare": false,
    "text": "Monsters gain (21-35)% of their Physical Damage as Extra Chaos Damage\nMonsters Inflict Withered for 2 seconds on Hit",
    "patterns": [
      "monsters gain #% of their physical damage as extra chaos damage",
      "monsters inflict withered for # seconds on hit"
    ],
    "trade": "explicit.stat_1840747977"
  },
  {
    "id": "MapUberModDamageAsChaos",
    "type": "prefix",
    "nightmare": true,
    "text": "Monsters gain (80-100)% of their Physical Damage as Extra Chaos Damage",
    "patterns": [
      "monsters gain #% of their physical damage as extra chaos damage"
    ],
    "trade": "explicit.stat_1840747977"
  },
  {
    "id": "MapMonstersFrenzyChargeOnHitMapWorlds",
    "type": "suffix",
    "nightmare": false,
    "text": "Monsters gain a Frenzy Charge on Hit",
    "patterns": [
      "monsters gain a frenzy charge on hit"
    ],
    "trade": null
  },
  {
    "id": "MapUberModFrenzyCharges",
    "type": "suffix",
    "nightmare": true,
    "text": "Monsters gain a Frenzy Charge on Hit\nMonsters have +1 to Maximum Frenzy Charges",
    "patterns": [
      "monsters gain a frenzy charge on hit",
      "monsters have # to maximum frenzy charges"
    ],
    "trade": "explicit.stat_3900284865"
  },
  {
    "id": "MapMonstersPowerChargeOnHitMapWorlds",
    "type": "suffix",
    "nightmare": false,
    "text": "Monsters gain a Power Charge on Hit",
    "patterns": [
      "monsters gain a power charge on hit"
    ],
    "trade": null
  },
  {
    "id": "MapUberModPowerCharges",
    "type": "suffix",
    "nightmare": true,
    "text": "Monsters gain a Power Charge on Hit\nMonsters have +1 to Maximum Power Charges",
    "patterns": [
      "monsters gain a power charge on hit",
      "monsters have # to maximum power charges"
    ],
    "trade": "explicit.stat_1103106414"
  },
  {
    "id": "MapMonstersEnduranceChargeOnHitMapWorlds",
    "type": "suffix",
    "nightmare": false,
    "text": "Monsters gain an Endurance Charge on Hit",
    "patterns": [
      "monsters gain an endurance charge on hit"
    ],
    "trade": null
  },
  {
    "id": "MapMonsterCriticalStrikesAndDamage2MapWorlds",
    "type": "suffix",
    "nightmare": false,
    "text": "Monsters have (160-400)% increased Critical Strike Chance\n+(30-45)% to Monster Critical Strike Multiplier",
    "patterns": [
      "monsters have #% increased critical strike chance",
      "#% to monster critical strike multiplier"
    ],
    "trade": "explicit.stat_2753083623"
  },
  {
    "id": "MapMonsterStatusAilmentAvoidance2MapWorlds",
    "type": "suffix",
    "nightmare": false,
    "text": "Monsters have (30-70)% chance to Avoid Elemental Ailments",
    "patterns": [
      "monsters have #% chance to avoid elemental ailments"
    ],
    "trade": "explicit.stat_322206271"
  },
  {
    "id": "MapMonsterAreaOfEffect2MapWorlds",
    "type": "suffix",
    "nightmare": false,
    "text": "Monsters have (45-100)% increased Area of Effect",
    "patterns": [
      "monsters have #% increased area of effect"
    ],
    "trade": "explicit.stat_1708461270"
  },
  {
    "id": "MapMonstersChanceToSuppressSpells2MapWorlds",
    "type": "prefix",
    "nightmare": false,
    "text": "Monsters have +(30-100)% chance to Suppress Spell Damage",
    "patterns": [
      "monsters have #% chance to suppress spell damage"
    ],
    "trade": "explicit.stat_2138205941"
  },
  {
    "id": "MapUberModEnduranceCharges",
    "type": "suffix",
    "nightmare": true,
    "text": "Monsters have +1 to Maximum Endurance Charges\nMonsters gain an Endurance Charge when hit",
    "patterns": [
      "monsters have # to maximum endurance charges",
      "monsters gain an endurance charge when hit"
    ],
    "trade": "explicit.stat_4067268731"
  },
  {
    "id": "MapUberModMonsterAttackBlock",
    "type": "prefix",
    "nightmare": true,
    "text": "Monsters have +50% Chance to Block Attack Damage",
    "patterns": [
      "monsters have #% chance to block attack damage"
    ],
    "trade": "explicit.stat_881836292"
  },
  {
    "id": "MapMonstersChanceToInflictStatusAilments2MapWorlds",
    "type": "prefix",
    "nightmare": false,
    "text": "Monsters have a (15-20)% chance to Ignite, Freeze and Shock on Hit",
    "patterns": [
      "monsters have a #% chance to ignite, freeze and shock on hit"
    ],
    "trade": "explicit.stat_2553656203"
  },
  {
    "id": "MapMonstersAvoidPoisonBleedBlind2MapWorlds",
    "type": "prefix",
    "nightmare": false,
    "text": "Monsters have a (20-50)% chance to avoid Poison, Impale, and Bleeding",
    "patterns": [
      "monsters have a #% chance to avoid poison, impale, and bleeding"
    ],
    "trade": "explicit.stat_144665660"
  },
  {
    "id": "MapMonstersHinderOnHitMapWorlds",
    "type": "suffix",
    "nightmare": false,
    "text": "Monsters Hinder on Hit with Spells",
    "patterns": [
      "monsters hinder on hit with spells"
    ],
    "trade": null
  },
  {
    "id": "MapUberModMonsterAilments",
    "type": "prefix",
    "nightmare": true,
    "text": "Monsters Ignite, Freeze and Shock on Hit\nAll Monster Damage can Ignite, Freeze and Shock",
    "patterns": [
      "monsters ignite, freeze and shock on hit",
      "all monster damage can ignite, freeze and shock"
    ],
    "trade": "explicit.stat_2919181457"
  },
  {
    "id": "MapUberModVines",
    "type": "prefix",
    "nightmare": true,
    "text": "Monsters inflict 2 Grasping Vines on Hit",
    "patterns": [
      "monsters inflict # grasping vines on hit"
    ],
    "trade": null
  },
  {
    "id": "MapMonstersMaimOnHitMapWorlds",
    "type": "suffix",
    "nightmare": false,
    "text": "Monsters Maim on Hit with Attacks",
    "patterns": [
      "monsters maim on hit with attacks"
    ],
    "trade": null
  },
  {
    "id": "MapPoisoningMapWorlds",
    "type": "suffix",
    "nightmare": false,
    "text": "Monsters Poison on Hit",
    "patterns": [
      "monsters poison on hit"
    ],
    "trade": "explicit.stat_3350803563"
  },
  {
    "id": "MapUberModPoison",
    "type": "suffix",
    "nightmare": true,
    "text": "Monsters Poison on Hit\nMonsters have 100% increased Poison Duration\nAll Damage from Monsters' Hits can Poison",
    "patterns": [
      "monsters poison on hit",
      "monsters have #% increased poison duration",
      "all damage from monsters' hits can poison"
    ],
    "trade": "explicit.stat_3350803563"
  },
  {
    "id": "MapMonstersStealChargesOnHitMapWorlds",
    "type": "suffix",
    "nightmare": false,
    "text": "Monsters steal Power, Frenzy and Endurance charges on Hit",
    "patterns": [
      "monsters steal power, frenzy and endurance charges on hit"
    ],
    "trade": null
  },
  {
    "id": "MapMonstersBaseSelfCriticalMultiplier2MapWorlds",
    "type": "suffix",
    "nightmare": false,
    "text": "Monsters take (25-45)% reduced Extra Damage from Critical Strikes",
    "patterns": [
      "monsters take #% reduced extra damage from critical strikes"
    ],
    "trade": "explicit.stat_337935900"
  },
  {
    "id": "MapMonstersCantBeSlowedOrTauntedMapWorlds",
    "type": "prefix",
    "nightmare": false,
    "text": "Monsters' Action Speed cannot be modified to below Base Value\nMonsters' Movement Speed cannot be modified to below Base Value\nMonsters cannot be Taunted",
    "patterns": [
      "monsters' action speed cannot be modified to below base value",
      "monsters' movement speed cannot be modified to below base value",
      "monsters cannot be taunted"
    ],
    "trade": "explicit.stat_2758454849"
  },
  {
    "id": "MapMonstersImpaleOnHit2MapWorlds",
    "type": "prefix",
    "nightmare": false,
    "text": "Monsters' Attacks have (25-60)% chance to Impale on Hit",
    "patterns": [
      "monsters' attacks have #% chance to impale on hit"
    ],
    "trade": "explicit.stat_1541224187"
  },
  {
    "id": "MapMonsterChainMapWorlds",
    "type": "prefix",
    "nightmare": false,
    "text": "Monsters' skills Chain 2 additional times",
    "patterns": [
      "monsters' skills chain # additional times"
    ],
    "trade": "explicit.stat_3183973644"
  },
  {
    "id": "MapUberModChain",
    "type": "prefix",
    "nightmare": true,
    "text": "Monsters' skills Chain 3 additional times\nMonsters' Projectiles can Chain when colliding with Terrain",
    "patterns": [
      "monsters' skills chain # additional times",
      "monsters' projectiles can chain when colliding with terrain"
    ],
    "trade": "explicit.stat_3183973644"
  },
  {
    "id": "MapUberModSawblades",
    "type": "prefix",
    "nightmare": true,
    "text": "Players are assaulted by Bloodstained Sawblades",
    "patterns": [
      "players are assaulted by bloodstained sawblades"
    ],
    "trade": "explicit.stat_3052102815"
  },
  {
    "id": "MapPlayerCurseElementalWeakness1MapWorlds",
    "type": "suffix",
    "nightmare": false,
    "text": "Players are Cursed with Elemental Weakness",
    "patterns": [
      "players are cursed with elemental weakness"
    ],
    "trade": "explicit.stat_558910024"
  },
  {
    "id": "MapPlayerCurseEnfeeblement1MapWorlds",
    "type": "suffix",
    "nightmare": false,
    "text": "Players are Cursed with Enfeeble",
    "patterns": [
      "players are cursed with enfeeble"
    ],
    "trade": "explicit.stat_4103440490"
  },
  {
    "id": "MapPlayerCurseTemporalChains1MapWorlds",
    "type": "suffix",
    "nightmare": false,
    "text": "Players are Cursed with Temporal Chains",
    "patterns": [
      "players are cursed with temporal chains"
    ],
    "trade": "explicit.stat_2326202293"
  },
  {
    "id": "MapPlayerCurseVulnerability1MapWorlds",
    "type": "suffix",
    "nightmare": false,
    "text": "Players are Cursed with Vulnerability",
    "patterns": [
      "players are cursed with vulnerability"
    ],
    "trade": "explicit.stat_1366534040"
  },
  {
    "id": "MapUberModCurses",
    "type": "suffix",
    "nightmare": true,
    "text": "Players are Cursed with Vulnerability\nPlayers are Cursed with Temporal Chains\nPlayers are Cursed with Elemental Weakness",
    "patterns": [
      "players are cursed with vulnerability",
      "players are cursed with temporal chains",
      "players are cursed with elemental weakness"
    ],
    "trade": "explicit.stat_1366534040"
  },
  {
    "id": "MapUberModFlaskMeteor",
    "type": "suffix",
    "nightmare": true,
    "text": "Players are targeted by a Meteor when they use a Flask",
    "patterns": [
      "players are targeted by a meteor when they use a flask"
    ],
    "trade": null
  },
  {
    "id": "MapPlayerElementalEquilibriumMapWorlds",
    "type": "suffix",
    "nightmare": false,
    "text": "Players cannot inflict Exposure",
    "patterns": [
      "players cannot inflict exposure"
    ],
    "trade": "explicit.stat_1026390635"
  },
  {
    "id": "MapPlayerNoLifeESRegenMapWorlds",
    "type": "suffix",
    "nightmare": false,
    "text": "Players cannot Regenerate Life, Mana or Energy Shield",
    "patterns": [
      "players cannot regenerate life, mana or energy shield"
    ],
    "trade": "explicit.stat_1910157106"
  },
  {
    "id": "MapPlayersGainReducedFlaskCharges2MapWorlds",
    "type": "suffix",
    "nightmare": false,
    "text": "Players gain (30-50)% reduced Flask Charges",
    "patterns": [
      "players gain #% reduced flask charges"
    ],
    "trade": "explicit.stat_2549889921"
  },
  {
    "id": "MapPlayersEvasionAndUnluckyDodge1MapWorlds",
    "type": "suffix",
    "nightmare": false,
    "text": "Players have -(10-20)% to amount of Suppressed Spell Damage Prevented\nMonsters have (30-50)% increased Accuracy Rating",
    "patterns": [
      "players have #% to amount of suppressed spell damage prevented",
      "monsters have #% increased accuracy rating"
    ],
    "trade": "explicit.stat_1588049749"
  },
  {
    "id": "MapPlayerMaxResists1MapWorlds",
    "type": "suffix",
    "nightmare": false,
    "text": "Players have -(5-20)% to all maximum Resistances",
    "patterns": [
      "players have #% to all maximum resistances"
    ],
    "trade": "explicit.stat_3376488707"
  },
  {
    "id": "MapPlayersAccuracyRating2MapWorlds",
    "type": "suffix",
    "nightmare": false,
    "text": "Players have (15-25)% less Accuracy Rating",
    "patterns": [
      "players have #% less accuracy rating"
    ],
    "trade": null
  },
  {
    "id": "MapPlayersLessAoERadius2MapWorlds",
    "type": "suffix",
    "nightmare": false,
    "text": "Players have (15-30)% less Area of Effect",
    "patterns": [
      "players have #% less area of effect"
    ],
    "trade": "explicit.stat_2312028586"
  },
  {
    "id": "MapPlayersLessCooldownRecovery2MapWorlds",
    "type": "suffix",
    "nightmare": false,
    "text": "Players have (20-40)% less Cooldown Recovery Rate",
    "patterns": [
      "players have #% less cooldown recovery rate"
    ],
    "trade": null
  },
  {
    "id": "MapPlayersBlockAndArmour2MapWorlds",
    "type": "suffix",
    "nightmare": false,
    "text": "Players have (20-40)% reduced Chance to Block\nPlayers have (20-30)% less Armour",
    "patterns": [
      "players have #% reduced chance to block",
      "players have #% less armour"
    ],
    "trade": "explicit.stat_3729221884"
  },
  {
    "id": "MapPlayerReducedRegen1MapWorlds",
    "type": "suffix",
    "nightmare": false,
    "text": "Players have (20-60)% less Recovery Rate of Life and Energy Shield",
    "patterns": [
      "players have #% less recovery rate of life and energy shield"
    ],
    "trade": "explicit.stat_4181072906"
  },
  {
    "id": "MapUberModGlobalDefences",
    "type": "suffix",
    "nightmare": true,
    "text": "Players have (25-30)% less Defences",
    "patterns": [
      "players have #% less defences"
    ],
    "trade": null
  },
  {
    "id": "MapPlayersReducedAuraEffect2MapWorlds",
    "type": "suffix",
    "nightmare": false,
    "text": "Players have (25-60)% reduced effect of Non-Curse Auras from Skills",
    "patterns": [
      "players have #% reduced effect of non-curse auras from skills"
    ],
    "trade": null
  },
  {
    "id": "MapUberModLessPlayerLeech",
    "type": "suffix",
    "nightmare": true,
    "text": "Players have (50-60)% reduced Maximum total Life, Mana and Energy Shield Recovery per second from Leech",
    "patterns": [
      "players have #% reduced maximum total life, mana and energy shield recovery per second from leech"
    ],
    "trade": null
  },
  {
    "id": "MapUberModLessFlaskEffect",
    "type": "prefix",
    "nightmare": true,
    "text": "Players have 40% less effect of Flasks applied to them",
    "patterns": [
      "players have #% less effect of flasks applied to them"
    ],
    "trade": null
  },
  {
    "id": "MapUberModRareMonsters",
    "type": "prefix",
    "nightmare": true,
    "text": "Rare Monsters each have 1 additional Modifier\n(35-45)% increased number of Rare Monsters",
    "patterns": [
      "rare monsters each have # additional modifier",
      "#% increased number of rare monsters"
    ],
    "trade": "explicit.stat_2550456553"
  },
  {
    "id": "MapMonsterElementalReflection2MapWorlds",
    "type": "prefix",
    "nightmare": false,
    "text": "Rare Monsters have Elemental Thorns reflecting (900-1500) Elemental Damage",
    "patterns": [
      "rare monsters have elemental thorns reflecting # elemental damage"
    ],
    "trade": "explicit.stat_3938822425"
  },
  {
    "id": "MapMonsterPhysicalReflection2MapWorlds",
    "type": "prefix",
    "nightmare": false,
    "text": "Rare Monsters have Physical Thorns reflecting (400-800) Physical Damage",
    "patterns": [
      "rare monsters have physical thorns reflecting # physical damage"
    ],
    "trade": "explicit.stat_3278889477"
  },
  {
    "id": "MapUberModReflect",
    "type": "prefix",
    "nightmare": true,
    "text": "Rare Monsters have Physical Thorns reflecting 1500 Physical Damage\nRare Monsters have Elemental Thorns reflecting 2500 Elemental Damage",
    "patterns": [
      "rare monsters have physical thorns reflecting # physical damage",
      "rare monsters have elemental thorns reflecting # elemental damage"
    ],
    "trade": "explicit.stat_3278889477"
  },
  {
    "id": "MapUberModVolatiles",
    "type": "prefix",
    "nightmare": true,
    "text": "Rare Monsters have Volatile Cores",
    "patterns": [
      "rare monsters have volatile cores"
    ],
    "trade": null
  },
  {
    "id": "MapUberModShaperTouched",
    "type": "prefix",
    "nightmare": true,
    "text": "Rare monsters in area are Shaper-Touched",
    "patterns": [
      "rare monsters in area are shaper-touched"
    ],
    "trade": "explicit.stat_2931889194"
  },
  {
    "id": "MapUberModRaresLastGasp",
    "type": "suffix",
    "nightmare": true,
    "text": "Rare monsters in area Temporarily Revive on death",
    "patterns": [
      "rare monsters in area temporarily revive on death"
    ],
    "trade": "explicit.stat_1593763475"
  },
  {
    "id": "MapUberModMavenFollower",
    "type": "suffix",
    "nightmare": true,
    "text": "The Maven interferes with Players",
    "patterns": [
      "the maven interferes with players"
    ],
    "trade": "explicit.stat_1594156261"
  },
  {
    "id": "MapDangerousBoss1MapWorlds",
    "type": "prefix",
    "nightmare": false,
    "text": "Unique Boss deals (15-25)% increased Damage\nUnique Boss has (20-30)% increased Attack and Cast Speed",
    "patterns": [
      "unique boss deals #% increased damage",
      "unique boss has #% increased attack and cast speed"
    ],
    "trade": "explicit.stat_124877078"
  },
  {
    "id": "MapMassiveBoss1MapWorlds",
    "type": "prefix",
    "nightmare": false,
    "text": "Unique Boss has (25-35)% increased Life\nUnique Boss has (45-70)% increased Area of Effect",
    "patterns": [
      "unique boss has #% increased life",
      "unique boss has #% increased area of effect"
    ],
    "trade": "explicit.stat_1959158336"
  },
  {
    "id": "MapBossPossessedMapWorlds",
    "type": "prefix",
    "nightmare": false,
    "text": "Unique Bosses are Possessed",
    "patterns": [
      "unique bosses are possessed"
    ],
    "trade": "explicit.stat_2588474575"
  },
  {
    "id": "MapUberModShrineBuff",
    "type": "suffix",
    "nightmare": true,
    "text": "Unique Monsters have a random Shrine Buff",
    "patterns": [
      "unique monsters have a random shrine buff"
    ],
    "trade": "explicit.stat_872972810"
  }
];

/** Nomes dos mapas (em minúsculas). */
export const MAP_NAMES: string[] = ["abomination map","academy map","acid caverns map","alleyways map","ancient city map","arachnid nest map","arachnid tomb map","arcade map","arena map","arid lake map","armoury map","arsenal map","ashen wood map","atoll map","barrows map","basilica map","bazaar map","beach map","belfry map","bog map","bone crypt map","bramble valley map","burial chambers map","cage map","caldera map","canyon map","carcass map","castle ruins map","cells map","cemetery map","chambers of impurity map","channel map","chateau map","citadel map","city square map","cold river map","colonnade map","colosseum map","conservatory map","coral ruins map","core map","courthouse map","courtyard map","courtyard of wasting map","coves map","crater map","crimson temple map","crimson township map","crystal ore map","cursed crypt map","dark forest map","defiled cathedral map","desert map","desert spring map","dig map","dry sea map","dunes map","dungeon map","engraved ultimatum","estuary map","excavation map","factory map","fields map","flooded mine map","forbidden woods map","forge of the phoenix map","forking river map","fortress map","foundry map","frozen cabins map","fungal hollow map","gardens map","geode map","ghetto map","glacier map","grave trough map","graveyard map","grotto map","harbinger map","haunted mansion map","iceberg map","infested valley map","ivory temple map","jungle valley map","laboratory map","lair map","lair of the hydra map","lava chamber map","lava lake map","leyline map","lighthouse map","lookout map","malformation map","marshes map","mausoleum map","maze map","maze of the minotaur map","mesa map","mineral pools map","moon temple map","mud geyser map","museum map","necropolis map","orchard map","overgrown ruin map","overgrown shrine map","palace map","park map","pen map","peninsula map","phantasmagoria map","pier map","pit map","pit of the chimera map","plateau map","plaza map","port map","precinct map","primordial blocks map","primordial pool map","promenade map","racecourse map","ramparts map","reef map","relic chambers map","residence map","sanctuary map","scriptorium map","sepulchre map","shaped academy map","shaped acid caverns map","shaped ancient city map","shaped arachnid nest map","shaped arachnid tomb map","shaped arcade map","shaped arena map","shaped arid lake map","shaped armoury map","shaped arsenal map","shaped ashen wood map","shaped atoll map","shaped barrows map","shaped beach map","shaped bog map","shaped bone crypt map","shaped burial chambers map","shaped canyon map","shaped castle ruins map","shaped cells map","shaped cemetery map","shaped channel map","shaped colonnade map","shaped courtyard map","shaped coves map","shaped crystal ore map","shaped cursed crypt map","shaped desert map","shaped desert spring map","shaped dunes map","shaped dungeon map","shaped factory map","shaped flooded mine map","shaped gardens map","shaped geode map","shaped ghetto map","shaped graveyard map","shaped grotto map","shaped jungle valley map","shaped malformation map","shaped marshes map","shaped mesa map","shaped mud geyser map","shaped museum map","shaped orchard map","shaped overgrown shrine map","shaped peninsula map","shaped phantasmagoria map","shaped pier map","shaped pit map","shaped port map","shaped primordial pool map","shaped promenade map","shaped racecourse map","shaped ramparts map","shaped reef map","shaped shore map","shaped spider forest map","shaped spider lair map","shaped strand map","shaped temple map","shaped thicket map","shaped tower map","shaped toxic sewer map","shaped tropical island map","shaped underground river map","shaped vaal pyramid map","shaped villa map","shaped waste pool map","shaped wharf map","shipyard map","shore map","shrine map","siege map","silo map","spider forest map","spider lair map","stagnation map","strand map","sulphur vents map","summit map","sunken city map","synthesised map","temple map","terrace map","the shaper's realm","theatre of lies map","thicket map","tower map","toxic sewer map","tropical island map","underground river map","underground sea map","vaal pyramid map","vaal temple map","vault map","villa map","volcano map","waste pool map","wasteland map","waterways map","wharf map","ziggurat map"];
