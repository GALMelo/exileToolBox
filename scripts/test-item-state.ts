// Teste do estado do item nos guias de craft (src/app/craft/item-state.ts) com o catálogo real
// (public/data/craft-methods.json). Rodado por `npm run test:regex`.
import { readFileSync } from 'node:fs';
import type { CraftGroup, CraftMods } from '../src/app/craft/craft-data.service';
import { buildFamilies, ItemData } from '../src/app/regex/item-mods';
import { MULTI_CRAFT, addWithRules, setSourceWithRules, applyMethod, baseState, emptyState, stateToParsed, stepStates, withSource } from '../src/app/craft/item-state';
import type { CraftBase } from '../src/app/craft/craft-data.service';

let fails = 0;
const check = (ok: boolean, msg: string) => {
  if (!ok) {
    fails++;
    console.error('FALHOU:', msg);
  }
};
const data = JSON.parse(readFileSync('public/data/craft-methods.json', 'utf8')) as { groups: CraftGroup[]; bases: CraftBase[] };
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

// Item inicial a partir da base: implícitos da base, qualidade, nível e influências (assistente do guia).
const staff = data.bases.find((b) => b.n === 'Ezomyte Staff')!;
check(staff.im?.[0] === '+25% Chance to Block Attack Damage', `Ezomyte Staff: implícito de bloqueio (${staff.im})`);
const st0 = baseState(staff.im);
check(st0.r === 'Normal' && st0.mods[0].k === 'i' && st0.mods[0].src === 'implicit', 'implícito da base entra como implícito');
const card = stateToParsed(st0, staff.n, staff.c, new Set(), { q: 20, il: 86, inf: ['shaper', 'eyrie'] });
check(card.mods[0].kind === 'implicit' && card.quality === 20 && card.itemLevel === 86 && card.influences?.join() === 'shaper,eyrie', 'cartão com qualidade, nível e influências');
const guide = { v: 1 as const, id: 'x', title: '', notes: '', base: { cls: staff.c, name: staff.n, attr: '', item: '', st: st0 }, steps: [{ id: 's', title: '', methods: [], notes: '', item: '' }], created: 0, updated: 0 };
const sts = stepStates(guide, data.bases.map((b) => b.n));
check(sts[0].mods.length === 1 && sts[1].mods[0].t === staff.im![0], 'passo herda o implícito da base');

// Regras do jogo ao montar o item.
const R = (mods: Parameters<typeof addWithRules>[0]['mods']) => ({ r: 'Rare' as const, mods });
const inflMod = (inf: string, t = inf) => ({ t, k: 'p' as const, src: 'influence' as const, inf });
check(addWithRules(R([]), inflMod('crusader'), ['shaper', 'elder']).err === 'inflMax', 'máximo de 2 influências (com as da base)');
check(!addWithRules(R([]), inflMod('shaper', 'a'), ['shaper', 'elder']).err, 'mod de influência que o item já tem entra');
const two = addWithRules(addWithRules(R([]), inflMod('crusader')).st, inflMod('eyrie')).st;
check(stateToParsed(two, 'x', 'y').influences?.join() === 'crusader,eyrie', 'duas influências aparecem no item');
check(addWithRules(two, inflMod('basilisk')).err === 'inflMax', 'terceira influência barrada');
const eldP = { t: 'e1', k: 'i' as const, src: 'eldritch' as const, side: 'p' as const };
const eldP2 = { t: 'e2', k: 'i' as const, src: 'eldritch' as const, side: 'p' as const };
const eldS = { t: 'e3', k: 'i' as const, src: 'eldritch' as const, side: 's' as const };
check(addWithRules(R([]), eldP, ['shaper']).err === 'eldritchInfl', 'influência barra implícito eldritch');
check(addWithRules(R([eldP]), inflMod('shaper')).err === 'inflEldritch', 'implícito eldritch barra influência');
const e2 = addWithRules(addWithRules(R([eldP]), eldS).st, eldP2);
check(e2.replaced === true && e2.st.mods.map((m) => m.t).sort().join() === 'e2,e3', '1 implícito do Exarch e 1 do Eater: o novo substitui');
const frac = { t: 'f', k: 'p' as const, src: 'fractured' as const };
check(addWithRules(R([frac]), inflMod('elder')).err === 'inflFractured', 'fraturado não tem influência');
check(!addWithRules(R([frac]), eldS).err, 'fraturado pode ter eldritch');
check(setSourceWithRules(R([{ t: 'f', k: 'p', src: 'normal' }]), 0, 'fractured', ['shaper']).err === 'fracturedInfl', 'item com influência não vira fraturado');
const enchMod = (t: string) => ({ t, k: 'i' as const, src: 'enchant' as const });
const en2 = addWithRules(R([enchMod('a')]), enchMod('b'));
check(en2.replaced === true && en2.st.mods.length === 1 && en2.st.mods[0].t === 'b', '1 enchant: o novo substitui');
const veil = (t: string) => ({ t, k: 's' as const, src: 'veiled' as const });
check(addWithRules(R([veil('a')]), veil('b')).st.mods.filter((m) => m.src === 'veiled').length === 1, '1 mod veiled');
const cr = (t: string, k: 'p' | 's' = 'p') => ({ t, k, src: 'crafted' as const });
const swap = addWithRules(R([cr('a')]), cr('b'));
check(!swap.err && swap.replaced === true && swap.st.mods.map((m) => m.t).join() === 'b', 'sem o meta-craft, o craftado novo substitui o antigo');
const multi = addWithRules(R([]), cr(MULTI_CRAFT, 's')).st;
const three = addWithRules(addWithRules(multi, cr('a')).st, cr('b')).st;
check(three.mods.length === 3 && addWithRules(three, cr('c')).err === 'craftedMax', 'até 3 craftados com o meta-craft (contando ele)');
const mana = find('bench', '+(55-64) to maximum Mana');
check(applyMethod({ r: 'Rare', mods: [cr('x', 's')] }, 'bench', mana, 'Warstaff')?.mods.map((m) => m.t).join() === mana.n, 'bancada troca o craftado antigo');
check(!!applyMethod({ r: 'Rare', mods: [cr('x', 's')] }, 'bench', meta, 'Warstaff'), 'meta-craft entra com 1 craftado');

check(addWithRules({ r: 'Normal', mods: [] }, enchMod('z')).st.r === 'Normal', 'enchant não muda a raridade');
check(addWithRules({ r: 'Normal', mods: [] }, cr('z')).st.r === 'Magic', 'mod da bancada deixa o item normal mágico');

const nm = (t: string, k: 'p' | 's') => ({ t, k, src: 'normal' as const });
const full = R([nm('p1', 'p'), nm('p2', 'p'), nm('p3', 'p'), nm('s1', 's')]);
check(addWithRules(full, nm('p4', 'p')).err === 'prefixMax' && !addWithRules(full, nm('s2', 's')).err, 'máximo de 3 prefixos');
check(addWithRules(full, cr('cp', 'p')).err === 'prefixMax', 'craftado também conta no limite de prefixos');
check(addWithRules({ r: 'Magic', mods: [nm('p1', 'p')] }, nm('p2', 'p')).st.r === 'Rare', 'mágico com 2 prefixos vira raro');
const fullS = R([nm('s1', 's'), nm('s2', 's'), cr('s3', 's')]);
const sw = addWithRules(fullS, cr('s4', 's'));
check(!sw.err && sw.st.mods.filter((m) => m.k === 's').map((m) => m.t).join() === 's1,s2,s4', 'trocar o sufixo craftado com 3 sufixos é permitido');
check(addWithRules(R([nm('s1', 's'), nm('s2', 's'), nm('s3', 's'), cr('cp', 'p')]), cr('cs', 's')).err === 'suffixMax', 'craftado de sufixo não entra com 3 sufixos (mesmo trocando um prefixo craftado)');

if (fails) process.exit(1);
console.log('ok: item do guia (meta-craft da bancada, essência, origem implicit, veiled, eldritch, influência, enchants, implícito da base, regras de influência/eldritch/fraturado/enchant/veiled/bancada)');
