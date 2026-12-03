import { Component, computed, inject, input, output, signal } from '@angular/core';
import { GameText } from '../core/game-text.service';
import { I18n } from '../i18n/i18n.service';
import { CraftDataService } from './craft-data.service';
import { CraftGuide, GuideStep, GuidesService, MethodRef, emptyStep } from './guides.service';
import { ItemCard } from './item-card';
import { ItemState, MOD_SOURCES, ModSource, StateMod, StateRarity, applyMethod, newMods, stateFromText, stateToParsed, slotClassifier, sortMods, stepStates, withSource } from './item-state';
import { MethodPicker } from './method-picker';
import { ModPoolPicker } from './mod-pool-picker';

/** Editor do guia: título, introdução, item inicial e os passos. Salva sozinho a cada mudança. */
@Component({
  selector: 'app-guide-editor',
  imports: [ItemCard, MethodPicker, ModPoolPicker],
  templateUrl: './guide-editor.html',
  styleUrl: './guide.scss',
})
export class GuideEditor {
  protected readonly i18n = inject(I18n);
  protected readonly gt = inject(GameText);
  protected readonly data = inject(CraftDataService);
  private readonly guides = inject(GuidesService);

  readonly guideId = input.required<string>();
  readonly view = output<string>();
  readonly close = output<void>();

  protected readonly guide = computed(() => this.guides.get(this.guideId()));

  constructor() {
    void this.data.loadMods();
  }
  /** Passos com a caixa "item depois do passo" aberta. */
  protected readonly itemOpen = signal<Set<string>>(new Set());
  protected readonly startItemOpen = signal(false);
  protected readonly confirmStep = signal<string | null>(null);
  /** Passos com a mod pool aberta. */
  protected readonly poolOpen = signal<Set<string>>(new Set());
  protected readonly rarities: StateRarity[] = ['Normal', 'Magic', 'Rare'];
  protected readonly sources = MOD_SOURCES;
  /** Aviso rápido (ex.: "mod da essência adicionado"). */
  protected readonly note = signal<{ step: string; text: string } | null>(null);

  /** Item em cada ponto: [0] = inicial, [i + 1] = depois do passo i. */
  protected readonly states = computed(() => {
    const g = this.guide();
    return g ? stepStates(g, this.data.baseNames(), slotClassifier(this.data.families(g.base.name))) : [];
  });

  /** Item depois do passo i, no formato do cartão (com o que entrou no passo destacado). */
  protected parsedAfter(i: number) {
    const g = this.guide();
    const after = this.states()[i + 1];
    if (!g || !after) return null;
    return stateToParsed(after, g.base.name, g.base.cls, newMods(this.states()[i], after));
  }

  protected stateAfter(i: number): ItemState | undefined {
    return this.states()[i + 1];
  }

  /** Muda o item do passo (a partir do que ele mostra agora) e guarda como estado próprio. */
  private editState(id: string, i: number, fn: (st: ItemState) => ItemState): void {
    const cur = this.states()[i + 1];
    if (!cur) return;
    this.patchStep(id, (s) => ({ ...s, item: '', st: sortMods(fn({ r: cur.r, mods: cur.mods.map((m) => ({ ...m })) })) }));
  }

  protected setRarity(id: string, i: number, r: StateRarity): void {
    this.editState(id, i, (st) => ({ ...st, r }));
  }

  protected addMod(id: string, i: number, m: StateMod): void {
    this.editState(id, i, (st) => (st.mods.some((x) => x.t === m.t) ? st : { r: st.r === 'Normal' ? 'Magic' : st.r, mods: [...st.mods, m] }));
  }

  protected removeMod(id: string, i: number, k: number): void {
    this.editState(id, i, (st) => ({ ...st, mods: st.mods.filter((_, j) => j !== k) }));
  }

  protected setSource(id: string, i: number, k: number, src: ModSource): void {
    this.editState(id, i, (st) => ({ ...st, mods: st.mods.map((m, j) => (j === k ? withSource(m, src) : m)) }));
  }

  /** Volta a herdar o item do passo anterior. */
  protected resetItem(id: string): void {
    this.patchStep(id, (s) => {
      const { st: _drop, ...rest } = s;
      return { ...rest, item: '' };
    });
  }

  /** Colar o item do jogo/trade neste passo. */
  protected pasteItem(id: string, text: string): void {
    const st = stateFromText(text, this.data.baseNames());
    if (st) this.patchStep(id, (s) => ({ ...s, item: '', st }));
  }

  protected togglePool(id: string): void {
    const s = new Set(this.poolOpen());
    if (s.has(id)) s.delete(id);
    else s.add(id);
    this.poolOpen.set(s);
  }

  protected slotLabel(k: string): string {
    return this.i18n.t(`cg.slot.${k}` as never);
  }

  private patch(fn: (g: CraftGuide) => CraftGuide): void {
    const g = this.guide();
    if (g) this.guides.save(fn(g));
  }

  protected setTitle(v: string): void {
    this.patch((g) => ({ ...g, title: v }));
  }

  protected setNotes(v: string): void {
    this.patch((g) => ({ ...g, notes: v }));
  }

  protected setStartItem(v: string): void {
    this.patch((g) => ({ ...g, base: { ...g.base, item: v } }));
  }

  private patchStep(id: string, fn: (s: GuideStep) => GuideStep): void {
    this.patch((g) => ({ ...g, steps: g.steps.map((s) => (s.id === id ? fn(s) : s)) }));
  }

  protected setStep(id: string, field: 'title' | 'notes' | 'item', v: string): void {
    this.patchStep(id, (s) => ({ ...s, [field]: v }));
  }

  protected addMethod(id: string, m: MethodRef): void {
    this.patchStep(id, (s) => (s.methods.some((x) => x.g === m.g && x.n === m.n) ? s : { ...s, methods: [...s.methods, m] }));
    this.applyToItem(id, m);
  }

  /** Método que mexe no item de forma conhecida (essência, bancada): dá para (re)aplicar no item do passo. */
  protected canApply(m: MethodRef): boolean {
    return m.g === 'essence' || (m.g === 'bench' && ['p', 's'].includes(this.data.method(m.g, m.n)?.k ?? ''));
  }

  /** Essência e bancada: o mod entra no item deste passo. */
  protected applyToItem(id: string, m: MethodRef): void {
    const g = this.guide();
    const i = g?.steps.findIndex((s) => s.id === id) ?? -1;
    const method = this.data.method(m.g, m.n);
    const cur = this.states()[i + 1];
    if (!g || i < 0 || !method || !cur || !this.canApply(m)) return;
    const next = applyMethod(cur, m.g, method, g.base.cls);
    if (next) this.patchStep(id, (s) => ({ ...s, item: '', st: next }));
    // Sem mudança: o mod já está no item ou o método não vale para esta classe.
    const text = this.i18n.t(next ? 'cg.modApplied' : 'cg.modNotApplied');
    this.note.set({ step: id, text });
    setTimeout(() => this.note()?.text === text && this.note.set(null), 3000);
  }

  protected removeMethod(id: string, i: number): void {
    this.patchStep(id, (s) => ({ ...s, methods: s.methods.filter((_, k) => k !== i) }));
  }

  /** Marca o guia como finalizado e abre ele (com a página do item final). */
  protected finish(): void {
    const g = this.guide();
    if (!g) return;
    this.patch((x) => ({ ...x, done: true }));
    this.view.emit(g.id);
  }

  protected addStep(): void {
    this.patch((g) => ({ ...g, steps: [...g.steps, emptyStep()] }));
  }

  protected moveStep(id: string, delta: -1 | 1): void {
    this.patch((g) => {
      const i = g.steps.findIndex((s) => s.id === id);
      const j = i + delta;
      if (i < 0 || j < 0 || j >= g.steps.length) return g;
      const steps = [...g.steps];
      [steps[i], steps[j]] = [steps[j], steps[i]];
      return { ...g, steps };
    });
  }

  protected removeStep(id: string): void {
    this.patch((g) => ({ ...g, steps: g.steps.filter((s) => s.id !== id) }));
    this.confirmStep.set(null);
  }

  protected toggleItem(id: string): void {
    const s = new Set(this.itemOpen());
    if (s.has(id)) s.delete(id);
    else s.add(id);
    this.itemOpen.set(s);
  }

  protected icon(m: MethodRef): string {
    const it = this.data.method(m.g, m.n);
    return it?.i ? this.data.icon(it.i) : '';
  }
}
