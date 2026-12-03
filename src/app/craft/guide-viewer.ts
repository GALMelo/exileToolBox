import { Component, HostListener, computed, inject, input, output, signal } from '@angular/core';
import { I18n } from '../i18n/i18n.service';
import { CraftDataService, CraftItem } from './craft-data.service';
import { GuidesService, MethodRef } from './guides.service';
import { ItemCard } from './item-card';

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

  /** Item mais recente até o passo atual (o último passo que colou um item, ou o item inicial). */
  protected readonly currentItem = computed(() => {
    const g = this.guide();
    if (!g) return '';
    for (let i = this.page() - 1; i >= 0; i--) if (g.steps[i]?.item.trim()) return g.steps[i].item;
    return g.base.item;
  });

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
