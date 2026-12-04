import { Injectable, computed, signal } from '@angular/core';
import { Family, Influence, ItemData, RawMod, buildFamilies } from '../regex/item-mods';

/** Enchant de Tempering Orb (arma), Tailoring Orb (armadura de corpo) ou Harvest (tipo de qualidade). */
export interface EnchantMod {
  s: 'tempering' | 'tailoring' | 'harvest';
  n: string;
  l: number;
  t: string;
  /** Tag que a base precisa ter: weapon, body_armour, armour. */
  tag: string;
}

/**
 * Mods que só a mod pool dos guias usa (public/data/craft-mods.json, gerado por `npm run data:items`).
 * eldritch: k = "p" para o Searing Exarch e "s" para o Eater of Worlds; n = tier (Lesser...Perfect).
 */
export interface CraftMods {
  generated: string;
  veiled: RawMod[];
  eldritch: RawMod[];
  enchant: EnchantMod[];
}

/** Grupo especial da mod pool: uma influência, veiled ou implícitos eldritch. */
export type SpecialPool = Influence | 'veiled' | 'eldritch';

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
  /** Implícitos da base (texto do jogo, ex.: "+25% Chance to Block Attack Damage"). */
  im?: string[];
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
  /** Mods especiais (veiled, eldritch, enchants), carregados só quando a mod pool abre essas abas. */
  readonly craftMods = signal<CraftMods | null>(null);
  private craftModsLoading: Promise<void> | null = null;
  // Os mesmos dados do regex com outra lista de mods (para usar buildFamilies). Um objeto por lista: o
  // buildFamilies guarda cache por objeto.
  private readonly veiledData = computed(() => this.withMods((c) => c.veiled));
  private readonly eldritchData = computed(() => this.withMods((c) => c.eldritch));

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

  /** Carrega public/data/craft-mods.json uma vez. */
  loadCraftMods(): Promise<void> {
    this.craftModsLoading ??= fetch('data/craft-mods.json')
      .then((r) => (r.ok ? r.json() : null))
      .then((d: CraftMods | null) => this.craftMods.set(d))
      .catch(() => this.craftMods.set(null));
    return this.craftModsLoading;
  }

  private withMods(pick: (c: CraftMods) => RawMod[]): ItemData | null {
    const data = this.modData();
    const c = this.craftMods();
    return data && c ? { ...data, mods: pick(c) } : null;
  }

  /**
   * Famílias especiais da base: só os mods de uma influência (Orbes Exaltados de influência), veiled (Aisling e
   * Veiled Orbs) ou implícitos eldritch (p = Searing Exarch, s = Eater of Worlds).
   */
  specialFamilies(baseName: string, pool: SpecialPool): Family[] {
    const src = pool === 'veiled' ? this.veiledData() : pool === 'eldritch' ? this.eldritchData() : this.modData();
    if (!src) return [];
    const key = baseName + '|' + pool;
    let f = this.familyCache.get(key);
    if (!f) {
      const base = src.bases.find((b) => b.n === baseName);
      if (!base) f = [];
      else if (pool === 'veiled' || pool === 'eldritch') f = buildFamilies(src, base, []);
      else f = buildFamilies(src, base, [pool]).filter((x) => x.influence === pool);
      this.familyCache.set(key, f);
    }
    return f;
  }

  /** Enchants que a base aceita (Tempering, Tailoring, Harvest), pela tag da base. */
  enchants(baseName: string): EnchantMod[] {
    const base = this.modData()?.bases.find((b) => b.n === baseName);
    const list = this.craftMods()?.enchant ?? [];
    return base ? list.filter((e) => base.t.includes(e.tag)) : [];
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
