import { Injectable, inject, signal } from '@angular/core';
import { CATEGORIES, NinjaService } from './ninja.service';

export interface ItemPrice {
  chaos: number;
  image: string;
}

/** Preço e ícone por nome de item (todas as categorias do poe.ninja), para os filtros. */
@Injectable({ providedIn: 'root' })
export class PricesService {
  private readonly ninja = inject(NinjaService);
  readonly byName = signal<Map<string, ItemPrice>>(new Map());
  readonly divineChaos = signal<number | null>(null);
  private loading: Promise<void> | null = null;

  /** Carrega uma vez (o Rust guarda em cache). Falhas só deixam os preços de fora. */
  ensure(): Promise<void> {
    this.loading ??= this.load();
    return this.loading;
  }

  get(name: string): ItemPrice | undefined {
    return this.byName().get(name.toLowerCase());
  }

  private async load(): Promise<void> {
    try {
      const l = await this.ninja.leagues();
      const saved = localStorage.getItem('ec.league');
      const league = saved && l.list.some((x) => x.name === saved) ? saved : l.suggested;
      const all = await Promise.allSettled(CATEGORIES.map((c) => this.ninja.overview(league, c)));
      const map = new Map<string, ItemPrice>();
      for (const r of all) {
        if (r.status !== 'fulfilled') continue;
        if (r.value.category === 'Currency') this.divineChaos.set(r.value.divineChaos);
        for (const line of r.value.lines) map.set(line.name.toLowerCase(), { chaos: line.chaos, image: line.image });
      }
      this.byName.set(map);
    } catch {
      this.loading = null; // tenta de novo na próxima vez
    }
  }
}
