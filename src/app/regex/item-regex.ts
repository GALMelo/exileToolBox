import { Component, computed, effect, inject, OnInit, signal } from '@angular/core';
import { GameName } from '../core/game-name';
import { GameText } from '../core/game-text.service';
import { I18n } from '../i18n/i18n.service';
import { FavBar } from './fav-bar';
import { FavoritesService } from './favorites.service';
import { SEARCH_LIMIT } from './map-mods';
import {
  buildFamilies,
  buildMagicSearch,
  buildMagicSearchLoose,
  buildRareSearch,
  ClientText,
  Family,
  Influence,
  INFLUENCES,
  ItemBase,
  ItemData,
  MagicMode,
  RareMode,
} from './item-mods';

const STORE_KEY = 'ec.itemRegex';

type Rarity = 'rare' | 'magic';

interface SavedState {
  base: string;
  similar: boolean;
  rarity: Rarity;
  influences: Influence[];
  rareMode: RareMode;
  magicMode: MagicMode;
  /** Família → valor mínimo (raro). */
  mins: Record<string, number>;
  /** Família → nomes dos tiers (mágico). */
  tiers: Record<string, string[]>;
}

const EMPTY: SavedState = {
  base: '',
  similar: true,
  rarity: 'rare',
  influences: [],
  rareMode: 'all',
  magicMode: 'both',
  mins: {},
  tiers: {},
};

/** Dados carregados uma vez (arquivo grande: só baixa quando a tela de itens abre). */
let dataPromise: Promise<ItemData> | null = null;
const loadData = () => (dataPromise ??= fetch('data/item-mods.json').then((r) => (r.ok ? r.json() : Promise.reject(r.status))));

/** Regex de itens para craft (estilo poe.re/items): valores mínimos (raro) ou nomes de afixo (mágico). */
@Component({
  selector: 'app-item-regex',
  imports: [FavBar, GameName],
  templateUrl: './item-regex.html',
  styleUrl: './item-regex.scss',
})
export class ItemRegex implements OnInit {
  protected readonly i18n = inject(I18n);
  private readonly favs = inject(FavoritesService);
  protected readonly gt = inject(GameText);
  protected readonly limit = SEARCH_LIMIT;
  /** Cliente do jogo em português: o regex usa o texto oficial em PT (experimental). */
  protected readonly ptClient = computed(() => this.gt.client() === 'pt');
  private readonly clientText = computed<ClientText | undefined>(() =>
    this.ptClient() && this.gt.ready() ? { id: 'pt', line: (l) => this.gt.ptLine(l) ?? l } : undefined,
  );
  protected readonly influenceList = INFLUENCES;
  protected readonly rareModes: RareMode[] = ['all', 'any', 'prefixSuffix'];
  protected readonly magicModes: MagicMode[] = ['both', 'any', 'strict', 'open'];

  protected readonly data = signal<ItemData | null>(null);
  protected readonly loadError = signal(false);
  protected readonly state = signal<SavedState>(this.restore());
  protected readonly baseQuery = signal('');
  protected readonly modQuery = signal('');
  protected readonly open = signal<Set<string>>(new Set());
  protected readonly toast = signal('');

  constructor() {
    effect(() => localStorage.setItem(STORE_KEY, JSON.stringify(this.state())));
  }

  async ngOnInit(): Promise<void> {
    // Aberto a partir de um favorito: carrega as escolhas dele.
    const fav = this.favs.takePending('items');
    if (fav) this.state.set(this.restore(fav));
    try {
      this.data.set(await loadData());
    } catch {
      dataPromise = null;
      this.loadError.set(true);
    }
  }

  // ---------------------------------------------------------------- derivados

  protected readonly base = computed<ItemBase | null>(() => this.data()?.bases.find((b) => b.n === this.state().base) ?? null);

  protected readonly baseSuggestions = computed(() => {
    const q = this.baseQuery().trim().toLowerCase();
    const d = this.data();
    if (!d || q.length < 2) return [];
    const pt = (b: ItemBase) => this.gt.pt() && ((this.gt.name(b.n) ?? '').toLowerCase().includes(q) || this.gt.cls(b.c).toLowerCase().includes(q));
    return d.bases.filter((b) => b.n.toLowerCase().includes(q) || b.c.toLowerCase().includes(q) || pt(b)).slice(0, 12);
  });

  protected readonly families = computed<Family[]>(() => {
    const d = this.data();
    const b = this.base();
    return d && b ? buildFamilies(d, b, this.state().influences, this.clientText()) : [];
  });

  protected readonly visible = computed(() => {
    const q = this.modQuery().trim().toLowerCase();
    const has = (en: string) => en.toLowerCase().includes(q) || (this.gt.pt() && this.gt.text(en).toLowerCase().includes(q));
    const list = q ? this.families().filter((f) => has(f.label) || f.tiers.some((t) => t.name.toLowerCase().includes(q) || this.affixName(t.name).toLowerCase().includes(q))) : this.families();
    return { prefixes: list.filter((f) => f.kind === 'p'), suffixes: list.filter((f) => f.kind === 's') };
  });

  protected readonly columns = computed(() => [
    { t: 'ir.prefixes' as const, l: this.visible().prefixes },
    { t: 'ir.suffixes' as const, l: this.visible().suffixes },
  ]);

  protected readonly search = computed(() => {
    const s = this.state();
    const b = this.base();
    const fams = this.families();
    if (!b) return { text: '', cut: [] as string[] };
    return s.rarity === 'rare'
      ? buildRareSearch({ mins: s.mins, mode: s.rareMode }, fams)
      : this.ptClient()
        ? buildMagicSearchLoose({ tiers: s.tiers, mode: s.magicMode, base: b, similar: s.similar }, fams, (n) => this.gt.affixPt(n))
        : buildMagicSearch({ tiers: s.tiers, mode: s.magicMode, base: b, similar: s.similar }, fams);
  });

  protected readonly cutNames = computed(() => {
    const byId = new Map(this.families().map((f) => [f.id, this.gt.text(f.label).split('\n')[0]]));
    return this.search().cut.map((id) => byId.get(id) ?? id);
  });

  protected readonly selectedCount = computed(() => {
    const s = this.state();
    const ids = new Set(this.families().map((f) => f.id));
    return s.rarity === 'rare'
      ? Object.entries(s.mins).filter(([id, v]) => v > 0 && ids.has(id)).length
      : Object.entries(s.tiers).filter(([id, t]) => t.length && ids.has(id)).length;
  });

  // ---------------------------------------------------------------- ações

  private patch(p: Partial<SavedState>): void {
    this.state.update((s) => ({ ...s, ...p }));
  }

  protected pickBase(b: ItemBase): void {
    this.patch({ base: b.n });
    this.baseQuery.set('');
    this.open.set(new Set());
  }

  protected setRarity(r: Rarity): void {
    this.patch({ rarity: r });
  }

  protected setRareMode(m: RareMode): void {
    this.patch({ rareMode: m });
  }

  protected setMagicMode(m: MagicMode): void {
    this.patch({ magicMode: m });
  }

  protected setSimilar(v: boolean): void {
    this.patch({ similar: v });
  }

  /** Até 2 influências (o jogo não deixa mais). */
  protected toggleInfluence(i: Influence): void {
    const cur = this.state().influences;
    const next = cur.includes(i) ? cur.filter((x) => x !== i) : cur.length >= 2 ? [cur[1], i] : [...cur, i];
    this.patch({ influences: next });
  }

  protected setMin(f: Family, v: string): void {
    const n = Math.max(0, Math.floor(Number(v) || 0));
    const mins = { ...this.state().mins };
    if (n > 0) mins[f.id] = n;
    else delete mins[f.id];
    this.patch({ mins });
  }

  /** Famílias sem número: marcar = "tem o mod". */
  protected togglePresence(f: Family): void {
    this.setMin(f, (this.state().mins[f.id] ?? 0) > 0 ? '0' : '1');
  }

  protected toggleOpen(f: Family): void {
    const s = new Set(this.open());
    if (s.has(f.id)) s.delete(f.id);
    else s.add(f.id);
    this.open.set(s);
  }

  protected tierOn(f: Family, name: string): boolean {
    return (this.state().tiers[f.id] ?? []).includes(name);
  }

  protected toggleTier(f: Family, name: string): void {
    const cur = this.state().tiers[f.id] ?? [];
    const next = cur.includes(name) ? cur.filter((n) => n !== name) : [...cur, name];
    const tiers = { ...this.state().tiers };
    if (next.length) tiers[f.id] = next;
    else delete tiers[f.id];
    this.patch({ tiers });
  }

  /** Atalho: este tier e os melhores (tiers estão do melhor para o pior). */
  protected tierAndBetter(f: Family, index: number): void {
    const tiers = { ...this.state().tiers, [f.id]: f.tiers.slice(0, index + 1).map((t) => t.name) };
    this.patch({ tiers });
  }

  protected tierCount(f: Family): number {
    return (this.state().tiers[f.id] ?? []).length;
  }

  protected reset(): void {
    const s = this.state();
    this.state.set({ ...EMPTY, base: s.base, similar: s.similar, rarity: s.rarity, influences: s.influences });
  }

  protected async copy(): Promise<void> {
    const text = this.search().text;
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
    }
    this.toast.set(this.i18n.t('rx.copied'));
    setTimeout(() => this.toast.set(''), 2200);
  }

  /** Nome sugerido ao favoritar: base e raridade. */
  protected favName(): string {
    const b = this.base();
    return b ? `${b.n} (${this.i18n.t(this.state().rarity === 'rare' ? 'ir.rare' : 'ir.magic')})` : '';
  }

  /** Nome do afixo: em PT o jogo muda o nome pelo gênero da base ("Viril/Viris"). */
  protected affixName(en: string): string {
    const pt = this.gt.pt() ? this.gt.affixPt(en) : [];
    return pt.length ? `${pt.join('/')} (${en})` : en;
  }

  protected rangeText(f: Family): string {
    return f.range ? `${f.range[0]}-${f.range[1]}` : '';
  }

  protected tierRange(t: Family['tiers'][number]): string {
    return t.range ? (t.range[0] === t.range[1] ? `${t.range[0]}` : `${t.range[0]}-${t.range[1]}`) : '';
  }

  protected influenceLabel(i: Influence | null): string {
    const inf = INFLUENCES.find((x) => x.key === i);
    return inf ? (this.gt.pt() ? inf.pt : inf.label) : '';
  }

  private restore(from?: unknown): SavedState {
    try {
      const raw = (from ?? JSON.parse(localStorage.getItem(STORE_KEY) ?? 'null')) as Partial<SavedState> | null;
      return raw ? { ...EMPTY, ...raw } : { ...EMPTY };
    } catch {
      return { ...EMPTY };
    }
  }
}
