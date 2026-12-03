import { Component, HostListener, computed, inject, input, output, signal } from '@angular/core';
import { I18n } from '../i18n/i18n.service';
import { CraftDataService, CraftItem } from './craft-data.service';
import { GuidesService, MethodRef } from './guides.service';
import { ItemCard } from './item-card';
import { newMods, stateToParsed, stepStates } from './item-state';

/** Guia passo a passo: página 0 = introdução e item inicial; depois um passo por página, com setas. */
@Component({
  selector: 'app-guide-viewer',
  imports: [ItemCard],
  templateUrl: './guide-viewer.html',
  styleUrl: './guide.scss',
})
export class GuideViewer {
  protected readonly i18n = inject(I18n);
  protected readonly data = inject(CraftDataService);
  private readonly guides = inject(GuidesService);

  readonly guideId = input.required<string>();
  readonly edit = output<string>();
  readonly close = output<void>();

  protected readonly guide = computed(() => this.guides.get(this.guideId()));
  protected readonly page = signal(0);
  protected readonly total = computed(() => (this.guide()?.steps.length ?? 0) + 1);
  protected readonly pages = computed(() => Array.from({ length: this.total() }, (_, i) => i));
  protected readonly step = computed(() => (this.page() > 0 ? this.guide()?.steps[this.page() - 1] : undefined));

  /** Item em cada página: [0] = inicial, [i] = depois do passo i. */
  private readonly states = computed(() => {
    const g = this.guide();
    return g ? stepStates(g, this.data.baseNames()) : [];
  });

  /** Item da página atual, com o que mudou neste passo destacado. */
  protected readonly currentItem = computed(() => {
    const g = this.guide();
    const st = this.states()[this.page()];
    if (!g || !st) return null;
    const fresh = this.page() > 0 ? newMods(this.states()[this.page() - 1], st) : new Set<string>();
    return stateToParsed(st, g.base.name, g.base.cls, fresh);
  });

  /** O passo atual mudou o item? */
  protected readonly changed = computed(() => {
    const p = this.page();
    return p > 0 && (this.currentItem()?.mods.some((m) => m.isNew) ?? false);
  });

  /** O item inicial veio colado do jogo (aí mostra o texto completo, com propriedades e sockets). */
  protected readonly startIsPasted = computed(() => !!this.guide()?.base.item.trim());

  protected method(m: MethodRef): CraftItem | undefined {
    return this.data.method(m.g, m.n);
  }

  protected go(delta: number): void {
    this.page.set(Math.max(0, Math.min(this.total() - 1, this.page() + delta)));
  }

  @HostListener('window:keydown', ['$event'])
  protected onKey(e: KeyboardEvent): void {
    const t = e.target as HTMLElement | null;
    if (t && /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)) return;
    if (e.key === 'ArrowRight') this.go(1);
    if (e.key === 'ArrowLeft') this.go(-1);
  }
}
