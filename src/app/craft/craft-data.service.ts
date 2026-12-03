import { Injectable, signal } from '@angular/core';

/** Custo: [nome do item, quantidade, ícone]. */
export type Cost = [string, number, string];

export interface CraftItem {
  /** Nome (texto do jogo, em inglês). */
  n: string;
  /** Ícone: caminho em web.poecdn.com/image/. */
  i: string;
  /** Descrição do jogo. */
  d?: string;
  legacy?: boolean;
  /** Essência: tiers (Whispering → Deafening) com o mod por classe de item. */
  tiers?: { n: string; t: number; ilvl: number; mods: Record<string, string> }[];
  /** Fóssil: efeitos ("More Fire modifiers"). */
  fx?: string[];
  /** Bancada: p = prefixo, s = sufixo, e = encantamento, k = sockets, o = outros. */
  k?: 'p' | 's' | 'e' | 'k' | 'o';
  /** Bancada: classes de item. */
  c?: string[];
  cost?: Cost[];
  /** Harvest/Beastcraft: subgrupo. */
  g?: string;
  note?: string;
  beasts?: string[];
}

export interface CraftGroup {
  id: string;
  items: CraftItem[];
}

const ICON_BASE = 'https://web.poecdn.com/image/';

/**
 * Catálogo dos métodos de craft (public/data/craft-methods.json, gerado por `npm run data:craft`).
 * Baixado só quando a aba Craft abre.
 */
@Injectable({ providedIn: 'root' })
export class CraftDataService {
  readonly groups = signal<CraftGroup[]>([]);
  readonly loading = signal(false);
  readonly error = signal(false);
  readonly generated = signal('');

  icon(path: string): string {
    return path ? ICON_BASE + path : '';
  }

  async load(): Promise<void> {
    if (this.groups().length || this.loading()) return;
    this.loading.set(true);
    this.error.set(false);
    try {
      const r = await fetch('data/craft-methods.json');
      if (!r.ok) throw new Error(String(r.status));
      const d = (await r.json()) as { generated: string; groups: CraftGroup[] };
      this.groups.set(d.groups);
      this.generated.set(d.generated);
    } catch {
      this.error.set(true);
    } finally {
      this.loading.set(false);
    }
  }
}
