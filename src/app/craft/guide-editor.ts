import { Component, computed, inject, input, output, signal } from '@angular/core';
import { I18n } from '../i18n/i18n.service';
import { CraftDataService } from './craft-data.service';
import { CraftGuide, GuideStep, GuidesService, MethodRef, emptyStep } from './guides.service';
import { ItemCard } from './item-card';
import { MethodPicker } from './method-picker';

/** Editor do guia: título, introdução, item inicial e os passos. Salva sozinho a cada mudança. */
@Component({
  selector: 'app-guide-editor',
  imports: [ItemCard, MethodPicker],
  templateUrl: './guide-editor.html',
  styleUrl: './guide.scss',
})
export class GuideEditor {
  protected readonly i18n = inject(I18n);
  protected readonly data = inject(CraftDataService);
  private readonly guides = inject(GuidesService);

  readonly guideId = input.required<string>();
  readonly view = output<string>();
  readonly close = output<void>();

  protected readonly guide = computed(() => this.guides.get(this.guideId()));
  /** Passos com a caixa "item depois do passo" aberta. */
  protected readonly itemOpen = signal<Set<string>>(new Set());
  protected readonly startItemOpen = signal(false);
  protected readonly confirmStep = signal<string | null>(null);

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
  }

  protected removeMethod(id: string, i: number): void {
    this.patchStep(id, (s) => ({ ...s, methods: s.methods.filter((_, k) => k !== i) }));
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
