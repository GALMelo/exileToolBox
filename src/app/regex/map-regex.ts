import { Component, computed, effect, inject, OnInit, signal } from '@angular/core';
import { invoke } from '@tauri-apps/api/core';
import { League, NinjaService } from '../core/ninja.service';
import { I18n } from '../i18n/i18n.service';
import { FavBar } from './fav-bar';
import { FavoritesService } from './favorites.service';
import { MAP_MODS } from './map-mods.data';
import { buildMapSearch, buildMapTokens, buildTradeQuery, MAP_PROPS, MAP_TYPES, MapModDef, MapType, PropKey, SEARCH_LIMIT, TriState, WantMode } from './map-mods';

const STORE_KEY = 'ec.mapRegex';

type Mark = 'avoid' | 'want';
type ListFilter = 'all' | 'avoid' | 'want' | 'prefix' | 'suffix';

interface SavedState {
  avoid: string[];
  want: string[];
  wantMode: WantMode;
  mins: Partial<Record<PropKey, number>>;
  corrupted: TriState;
  unidentified: TriState;
  tierMin: number | null;
  tierMax: number | null;
  nightmare: boolean;
  mapTypes: Partial<Record<MapType, TriState>>;
  onlyEightMods: boolean;
  excludeValdo: boolean;
}

const EMPTY: SavedState = {
  avoid: [],
  want: [],
  wantMode: 'any',
  mins: {},
  corrupted: 'any',
  unidentified: 'any',
  tierMin: null,
  tierMax: null,
  nightmare: true,
  mapTypes: {},
  onlyEightMods: false,
  excludeValdo: true,
};

/** Regex de mapas (estilo poe.re/maps): evitar/querer mods, mínimos, copiar e abrir no trade. */
@Component({
  selector: 'app-map-regex',
  imports: [FavBar],
  templateUrl: './map-regex.html',
  styleUrl: './map-regex.scss',
})
export class MapRegex implements OnInit {
  protected readonly i18n = inject(I18n);
  private readonly favs = inject(FavoritesService);
  private readonly ninja = inject(NinjaService);

  protected readonly props = MAP_PROPS;
  protected readonly triRows: ('corrupted' | 'unidentified')[] = ['corrupted', 'unidentified'];
  protected readonly triOptions: TriState[] = ['any', 'only', 'exclude'];
  protected readonly mapTypes = MAP_TYPES;
  protected readonly limit = SEARCH_LIMIT;
  private readonly defs = new Map(MAP_MODS.map((m) => [m.id, m]));
  private readonly tokens = buildMapTokens(MAP_MODS);

  protected readonly state = signal<SavedState>(this.restore());
  protected readonly query = signal('');
  protected readonly listFilter = signal<ListFilter>('all');
  protected readonly toast = signal('');
  protected readonly leagues = signal<League[]>([]);
  protected readonly league = signal('');
  protected readonly tradeError = signal('');

  constructor() {
    effect(() => localStorage.setItem(STORE_KEY, JSON.stringify(this.state())));
  }

  async ngOnInit(): Promise<void> {
    // Aberto a partir de um favorito: carrega as escolhas dele.
    const fav = this.favs.takePending('maps');
    if (fav) this.state.set(this.restore(fav));
    try {
      const l = await this.ninja.leagues();
      this.leagues.set(l.list);
      const saved = localStorage.getItem('ec.league');
      this.league.set(saved && l.list.some((x) => x.name === saved) ? saved : l.suggested);
    } catch {
      this.league.set('Standard');
    }
  }

  // ---------------------------------------------------------------- derivados

  protected readonly search = computed(() => {
    const s = this.state();
    return buildMapSearch(
      { avoid: s.avoid, want: s.want, wantMode: s.wantMode, mins: s.mins, corrupted: s.corrupted, unidentified: s.unidentified, mapTypes: s.mapTypes },
      this.tokens,
    );
  });

  protected readonly cutNames = computed(() => this.search().cut.map((id) => this.defs.get(id)?.text.split('\n')[0] ?? id));

  /** Mods marcados que não têm id no trade (ficam fora do link). */
  protected readonly noTrade = computed(() => {
    const s = this.state();
    return [...s.avoid, ...s.want].filter((id) => !this.defs.get(id)?.trade).length;
  });

  protected readonly rows = computed(() => {
    const s = this.state();
    const q = this.query().trim().toLowerCase();
    const f = this.listFilter();
    const avoid = new Set(s.avoid);
    const want = new Set(s.want);
    return MAP_MODS.filter((m) => {
      if (!s.nightmare && m.nightmare && !avoid.has(m.id) && !want.has(m.id)) return false;
      if (f === 'avoid' && !avoid.has(m.id)) return false;
      if (f === 'want' && !want.has(m.id)) return false;
      if ((f === 'prefix' || f === 'suffix') && m.type !== f) return false;
      return !q || m.text.toLowerCase().includes(q);
    }).map((m) => ({ ...m, lines: m.text.split('\n'), mark: (avoid.has(m.id) ? 'avoid' : want.has(m.id) ? 'want' : null) as Mark | null, token: this.tokens.get(m.id) ?? '' }));
  });

  protected readonly counts = computed(() => ({ avoid: this.state().avoid.length, want: this.state().want.length }));

  // ---------------------------------------------------------------- ações

  private patch(p: Partial<SavedState>): void {
    this.state.update((s) => ({ ...s, ...p }));
  }

  protected mark(m: MapModDef, kind: Mark): void {
    const s = this.state();
    const avoid = s.avoid.filter((x) => x !== m.id);
    const want = s.want.filter((x) => x !== m.id);
    const was = s.avoid.includes(m.id) ? 'avoid' : s.want.includes(m.id) ? 'want' : null;
    if (was !== kind) (kind === 'avoid' ? avoid : want).push(m.id);
    this.patch({ avoid, want });
  }

  protected setMin(key: PropKey, v: string): void {
    const n = Math.max(0, Math.min(299, Math.floor(Number(v) || 0)));
    this.patch({ mins: { ...this.state().mins, [key]: n || undefined } });
  }

  protected setTier(which: 'tierMin' | 'tierMax', v: string): void {
    const n = Math.floor(Number(v) || 0);
    this.patch({ [which]: n >= 1 && n <= 17 ? n : null });
  }

  protected setTri(which: 'corrupted' | 'unidentified', v: TriState): void {
    this.patch({ [which]: v });
  }

  protected setMapType(t: MapType, v: TriState): void {
    this.patch({ mapTypes: { ...this.state().mapTypes, [t]: v } });
  }

  protected setFlag(which: 'onlyEightMods' | 'excludeValdo', v: boolean): void {
    this.patch({ [which]: v });
  }

  protected setWantMode(v: WantMode): void {
    this.patch({ wantMode: v });
  }

  protected setNightmare(v: boolean): void {
    this.patch({ nightmare: v });
  }

  protected reset(): void {
    this.state.set({ ...EMPTY, nightmare: this.state().nightmare });
  }

  protected async copy(): Promise<void> {
    const text = this.search().text;
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Sem permissão da área de transferência: usa o jeito antigo.
      const ta = document.createElement('textarea');
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
    }
    this.flash(this.i18n.t('rx.copied'));
  }

  protected async openTrade(): Promise<void> {
    const s = this.state();
    this.tradeError.set('');
    const { query } = buildTradeQuery(
      {
        avoid: s.avoid,
        want: s.want,
        wantMode: s.wantMode,
        mins: s.mins,
        corrupted: s.corrupted,
        unidentified: s.unidentified,
        mapTypes: s.mapTypes,
        tierMin: s.tierMin,
        tierMax: s.tierMax,
        onlyEightMods: s.onlyEightMods,
        excludeValdo: s.excludeValdo,
      },
      this.defs,
    );
    try {
      await invoke('trade_open', { league: this.league(), query });
      this.flash(this.i18n.t('rx.tradeOpened'));
    } catch (e) {
      this.tradeError.set(this.i18n.t('rx.err.trade', { detail: String(e) }));
    }
  }

  protected setLeague(name: string): void {
    this.league.set(name);
  }

  private flash(msg: string): void {
    this.toast.set(msg);
    setTimeout(() => this.toast() === msg && this.toast.set(''), 2200);
  }

  private restore(from?: unknown): SavedState {
    try {
      const raw = (from ?? JSON.parse(localStorage.getItem(STORE_KEY) ?? 'null')) as Partial<SavedState> | null;
      if (!raw) return { ...EMPTY };
      const known = (ids: unknown) => (Array.isArray(ids) ? ids.filter((id): id is string => typeof id === 'string' && MAP_MODS.some((m) => m.id === id)) : []);
      return { ...EMPTY, ...raw, mapTypes: { ...(raw.mapTypes ?? {}) }, avoid: known(raw.avoid), want: known(raw.want) };
    } catch {
      return { ...EMPTY };
    }
  }
}
