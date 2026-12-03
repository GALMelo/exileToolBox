import { NgTemplateOutlet } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { GameName } from '../core/game-name';
import { GameText } from '../core/game-text.service';
import { I18n } from '../i18n/i18n.service';
import { CraftDataService, CraftItem } from './craft-data.service';

/** Ordem dos grupos no menu da esquerda. */
const GROUP_ORDER = ['currency', 'influence', 'essence', 'fossil', 'catalyst', 'eldritch', 'tainted', 'omen', 'grafts', 'recombinators', 'bench', 'harvest', 'beast'];

/** Grupos mostrados em lista (texto longo) em vez de grade de cartões. */
const LIST_GROUPS = new Set(['bench', 'harvest', 'beast']);

/**
 * Catálogo dos métodos de craft do jogo (subaba da aba Craft): consulta e fonte dos métodos dos guias.
 * Nomes e descrições são o texto do jogo: em inglês, ou em português (oficial) quando a interface está em PT.
 */
@Component({
  selector: 'app-craft-catalog',
  imports: [NgTemplateOutlet, GameName],
  templateUrl: './craft-catalog.html',
  styleUrl: './craft-catalog.scss',
})
export class CraftCatalog {
  protected readonly i18n = inject(I18n);
  protected readonly data = inject(CraftDataService);
  protected readonly gt = inject(GameText);
  protected readonly benchKinds = ['', 'p', 's', 'e', 'k', 'o'] as const;
  protected readonly essenceTiers = [1, 2, 3, 4, 5, 6, 7];
  protected readonly group = signal('currency');
  protected readonly query = signal('');
  /** Bancada: filtro por classe de item e por tipo. */
  protected readonly benchClass = signal('');
  protected readonly benchKind = signal<'' | 'p' | 's' | 'e' | 'k' | 'o'>('');
  /** Cartão aberto (essências: escolher tier e ver os mods). */
  protected readonly open = signal<string | null>(null);
  protected readonly essenceTier = signal(7);
  protected readonly essenceClass = signal('Body Armour');

  protected readonly groups = computed(() => {
    const byId = new Map(this.data.groups().map((g) => [g.id, g]));
    return GROUP_ORDER.filter((id) => byId.has(id)).map((id) => byId.get(id)!);
  });

  protected readonly isList = computed(() => LIST_GROUPS.has(this.group()));

  /** Itens do grupo escolhido, ou de todos os grupos quando há busca. */
  protected readonly rows = computed(() => {
    const q = this.query().trim().toLowerCase();
    const groups = this.groups();
    const pick = q ? groups : groups.filter((g) => g.id === this.group());
    const out: { group: string; item: CraftItem }[] = [];
    for (const g of pick) {
      for (const it of g.items) {
        if (g.id === 'bench' && !q) {
          if (this.benchClass() && !it.c?.includes(this.benchClass())) continue;
          if (this.benchKind() && it.k !== this.benchKind()) continue;
        }
        if (q && !this.matches(it, q)) continue;
        out.push({ group: g.id, item: it });
      }
    }
    return out;
  });

  /** Classes de item que aparecem na bancada (para o filtro). */
  protected readonly benchClasses = computed(() => {
    const g = this.data.groups().find((x) => x.id === 'bench');
    return [...new Set(g?.items.flatMap((i) => i.c ?? []) ?? [])].sort((a, b) => this.gt.cls(a).localeCompare(this.gt.cls(b)));
  });

  /** Classes de item das essências (para escolher o mod mostrado). */
  protected readonly essenceClasses = computed(() => {
    const g = this.data.groups().find((x) => x.id === 'essence');
    return [...new Set(g?.items.flatMap((e) => e.tiers?.flatMap((t) => Object.keys(t.mods)) ?? []) ?? [])].sort((a, b) =>
      this.gt.cls(a).localeCompare(this.gt.cls(b)),
    );
  });

  protected groupLabel(id: string): string {
    return this.i18n.t(`craft.g.${id}` as never);
  }

  protected subLabel(group: string, sub?: string): string {
    return sub ? this.i18n.t(`craft.sub.${group}.${sub}` as never) : '';
  }

  protected kindLabel(k?: string): string {
    return k ? this.i18n.t(`craft.kind.${k}` as never) : '';
  }

  protected pick(id: string): void {
    this.group.set(id);
    this.query.set('');
    this.open.set(null);
  }

  protected toggle(key: string): void {
    this.open.set(this.open() === key ? null : key);
  }

  /** Mod da essência no tier e classe escolhidos (o tier mais próximo que existir). */
  protected essenceMod(e: CraftItem): { tier: string; mod: string } | null {
    const tiers = e.tiers ?? [];
    if (!tiers.length) return null;
    const want = this.essenceTier();
    const t = [...tiers].reverse().find((x) => x.t <= want) ?? tiers[0];
    return { tier: t.n, mod: t.mods[this.essenceClass()] ?? '' };
  }

  protected clsList(c: string[]): string {
    return c.map((x) => this.gt.cls(x)).join(', ');
  }

  protected classesShort(c?: string[]): string {
    if (!c?.length) return '';
    c = c.map((x) => this.gt.cls(x));
    return c.length > 4 ? this.i18n.t('craft.classesMany', { first: c.slice(0, 3).join(', '), n: c.length - 3 }) : c.join(', ');
  }

  private matches(it: CraftItem, q: string): boolean {
    if (it.n.toLowerCase().includes(q) || it.d?.toLowerCase().includes(q)) return true;
    // Com a interface em português, busca também nos textos em PT.
    if (this.gt.pt()) {
      const pt = [this.gt.name(it.n), this.gt.text(it.n), it.d && this.gt.text(it.d), ...(it.fx ?? []).map((f) => this.gt.text(f))];
      if (pt.some((t) => t?.toLowerCase().includes(q))) return true;
      if (it.tiers?.some((t) => this.gt.name(t.n)?.toLowerCase().includes(q))) return true;
    }
    if (it.fx?.some((f) => f.toLowerCase().includes(q))) return true;
    if (it.beasts?.some((b) => b.toLowerCase().includes(q))) return true;
    return !!it.tiers?.some((t) => t.n.toLowerCase().includes(q));
  }
}
