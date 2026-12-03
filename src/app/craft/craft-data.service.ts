import { Injectable, computed, signal } from '@angular/core';
import { Family, ItemData, buildFamilies } from '../regex/item-mods';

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
  tiers?: { n: string; t: number; ilvl: number; mods: Record<string, string>; k?: Record<string, 'p' | 's'> }[];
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

/** Base de item (para escolher o item do guia). a = atributo (str, dex, int, str_dex... ward). */
export interface CraftBase {
  n: string;
  c: string;
  a: string;
  i: string;
  l: number;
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
  readonly bases = signal<CraftBase[]>([]);
  readonly baseNames = computed(() => this.bases().map((b) => b.n));
  private readonly baseIndex = computed(() => new Map(this.bases().map((b) => [b.n, b])));
  private readonly methodIndex = computed(() => {
    const m = new Map<string, CraftItem>();
    for (const g of this.groups()) for (const it of g.items) m.set(g.id + '|' + it.n, it);
    return m;
  });
  readonly loading = signal(false);
  readonly error = signal(false);
  readonly generated = signal('');
  /** Mods de item (o mesmo arquivo do regex de itens), para a mod pool dos guias. */
  readonly modData = signal<ItemData | null>(null);
  private modsLoading: Promise<void> | null = null;
  private readonly familyCache = new Map<string, Family[]>();

  icon(path: string): string {
    return path ? ICON_BASE + path : '';
  }

  base(name: string): CraftBase | undefined {
    return this.baseIndex().get(name);
  }

  /** Método do catálogo pelo grupo e nome (como está salvo nos passos do guia). */
  method(group: string, name: string): CraftItem | undefined {
    return this.methodIndex().get(group + '|' + name);
  }

  /** Carrega public/data/item-mods.json uma vez (só quando o editor do item precisa). */
  loadMods(): Promise<void> {
    this.modsLoading ??= fetch('data/item-mods.json')
      .then((r) => (r.ok ? r.json() : null))
      .then((d: ItemData | null) => this.modData.set(d))
      .catch(() => this.modData.set(null));
    return this.modsLoading;
  }

  /** Famílias de mods que podem rolar na base (regra de peso do jogo, sem influência). */
  families(baseName: string): Family[] {
    const data = this.modData();
    if (!data) return [];
    let f = this.familyCache.get(baseName);
    if (!f) {
      const base = data.bases.find((b) => b.n === baseName);
      f = base ? buildFamilies(data, base, []) : [];
      this.familyCache.set(baseName, f);
    }
    return f;
  }

  async load(): Promise<void> {
    if (this.groups().length || this.loading()) return;
    this.loading.set(true);
    this.error.set(false);
    try {
      const r = await fetch('data/craft-methods.json');
      if (!r.ok) throw new Error(String(r.status));
      const d = (await r.json()) as { generated: string; groups: CraftGroup[]; bases: CraftBase[] };
      this.groups.set(d.groups);
      this.bases.set(d.bases ?? []);
      this.generated.set(d.generated);
    } catch {
      this.error.set(true);
    } finally {
      this.loading.set(false);
    }
  }
}
