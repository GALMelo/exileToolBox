// Teste do estado do item nos guias de craft (src/app/craft/item-state.ts) com o catálogo real
// (public/data/craft-methods.json). Rodado por `npm run test:regex`.
import { readFileSync } from 'node:fs';
import type { CraftGroup, CraftMods } from '../src/app/craft/craft-data.service';
import { buildFamilies, ItemData } from '../src/app/regex/item-mods';
import { applyMethod, emptyState, stateToParsed, withSource } from '../src/app/craft/item-state';

let fails = 0;
const check = (ok: boolean, msg: string) => {
  if (!ok) {
    fails++;
    console.error('FALHOU:', msg);
  }
};
const data = JSON.parse(readFileSync('public/data/craft-methods.json', 'utf8')) as { groups: CraftGroup[] };
const find = (g: string, n: string) => data.groups.find((x) => x.id === g)!.items.find((i) => i.n === n)!;

// Meta-craft da bancada numa Warstaff (Ezomyte Staff).
const meta = find('bench', 'Can have up to 3 Crafted Modifiers');
const a = applyMethod(emptyState(), 'bench', meta, 'Warstaff');
check(!!a && a.mods.some((m) => m.t === meta.n && m.src === 'crafted' && m.k === 's'), 'meta-craft entra como sufixo crafted');
check(applyMethod(a!, 'bench', meta, 'Warstaff') === null, 'não duplica o mesmo craft');

// Essência de Contempt numa Vaal Axe (exemplo do autor).
const contempt = find('essence', 'Essence of Contempt');
const b = applyMethod(emptyState(), 'essence', contempt, 'Two Hand Axe');
check(b?.r === 'Rare' && b.mods[0].src === 'essence' && b.mods[0].k === 'p' && /Physical Damage/.test(b.mods[0].t), 'Contempt: prefixo de dano físico, raro');

// Warstaff (Ezomyte Staff) e Rune Dagger usam os mods de essência de Staff e Dagger.
for (const cls of ['Warstaff', 'Rune Dagger']) {
  const e = applyMethod(emptyState(), 'essence', contempt, cls);
  check(!!e && /Physical Damage/.test(e.mods[0].t), `essência aplica em ${cls}`);
}
// Prefixos sempre acima dos sufixos: sufixo da bancada primeiro, depois a essência (prefixo).
const c1 = applyMethod(emptyState(), 'bench', meta, 'Two Hand Axe')!;
const c2 = applyMethod(c1, 'essence', contempt, 'Two Hand Axe')!;
check(c2.mods.map((m) => m.k).join('') === 'ps', 'prefixo da essência fica acima do sufixo da bancada');

// Origem "implicit": vai para os implícitos (seção de cima) e volta ao slot antigo.
const imp = withSource(b!.mods[0], 'implicit');
check(imp.k === 'i' && imp.pk === 'p', 'implicit leva para k=i guardando o slot');
const back = withSource(imp, 'fractured');
check(back.k === 'p' && back.pk === undefined && back.src === 'fractured', 'sair de implicit volta ao prefixo');
const parsed = stateToParsed({ r: 'Rare', mods: [b!.mods[0], { ...imp, t: 'x implicit' }] }, 'Vaal Axe', 'Two Hand Axe');
check(parsed.mods[0].kind === 'implicit' && parsed.mods[0].text === 'x implicit', 'implícito aparece antes dos outros mods');

// Mods especiais da mod pool (craft-mods.json): veiled, implícitos eldritch, enchants; mods de influência.
const items = JSON.parse(readFileSync('public/data/item-mods.json', 'utf8')) as ItemData;
const cm = JSON.parse(readFileSync('public/data/craft-mods.json', 'utf8')) as CraftMods;
const baseOf = (n: string) => items.bases.find((b) => b.n === n)!;
const gloves = baseOf('Leviathan Gauntlets');
const eld = buildFamilies({ ...items, mods: cm.eldritch }, gloves, []);
check(eld.some((f) => f.kind === 'p') && eld.some((f) => f.kind === 's'), 'luvas: implícitos do Searing Exarch e do Eater of Worlds');
const atkSpeed = eld.find((f) => f.kind === 'p' && f.patterns.join() === '#% increased attack speed');
check(atkSpeed?.tiers.length === 6 && atkSpeed.tiers[0].name === 'Perfect', `luvas: velocidade de ataque do Exarch com 6 tiers (${atkSpeed?.tiers.map((t) => t.name)})`);
check(buildFamilies({ ...items, mods: cm.eldritch }, baseOf('Vaal Axe'), []).length === 0, 'arma não tem implícito eldritch');
const veiledAxe = buildFamilies({ ...items, mods: cm.veiled }, baseOf('Vaal Axe'), []);
check(veiledAxe.some((f) => f.tiers.some((t) => t.name === 'Chosen')), 'machado: veiled Chosen');
const crus = buildFamilies(items, gloves, ['crusader']).filter((f) => f.influence === 'crusader');
check(crus.length > 5, `luvas: mods do Crusader (${crus.length})`);
const ench = (n: string, s: string) => cm.enchant.filter((e) => e.s === s && baseOf(n).t.includes(e.tag)).length;
check(ench('Vaal Axe', 'tempering') === 181 && ench('Vaal Axe', 'tailoring') === 0, 'Tempering só em arma');
check(ench('Astral Plate', 'tailoring') === 75 && ench('Leviathan Gauntlets', 'tailoring') === 0, 'Tailoring só em armadura de corpo');
check(ench('Astral Plate', 'harvest') === 8 && ench('Vaal Axe', 'harvest') === 6, 'Harvest: qualidade de armadura e de arma');

// Enchant: fica acima dos implícitos e aparece como enchant no cartão.
const withEnch = stateToParsed({ r: 'Rare', mods: [{ t: 'impl', k: 'i', src: 'implicit' }, { t: 'x', k: 'p', src: 'normal' }, { t: 'ench', k: 'i', src: 'enchant' }] }, 'Vaal Axe', 'Two Hand Axe');
check(withEnch.mods[0].text === 'ench' && withEnch.mods[0].kind === 'enchant' && withEnch.mods[1].text === 'impl', 'enchant antes do implícito');
check(withSource({ t: 'a', k: 'p', src: 'normal' }, 'enchant').k === 'i', 'origem enchant leva para a seção de implícitos');
check(withSource({ t: 'a', k: 'i', src: 'implicit' }, 'eldritch').k === 'i', 'implícito que vira eldritch continua implícito');

if (fails) process.exit(1);
console.log('ok: item do guia (meta-craft da bancada, essência, origem implicit, veiled, eldritch, influência, enchants)');
