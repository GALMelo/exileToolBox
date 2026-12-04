import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { I18n } from '../i18n/i18n.service';
import { CATEGORIES, CATEGORY_GROUPS, Category, League, NinjaService, Overview, PriceLine } from '../core/ninja.service';
import { GameName } from '../core/game-name';
import { GameText } from '../core/game-text.service';

const LEAGUE_KEY = 'ec.league';
const CATEGORY_KEY = 'ec.ecoCategory';
/** Linhas mostradas de uma vez (Base Types e gemas têm milhares): o resto aparece com a busca. */
const MAX_ROWS = 300;
/** Itens do stash com menos anúncios que isso ficam escondidos (preço pouco confiável), como no poe.ninja. */
const LOW_CONFIDENCE = 5;

@Component({
  selector: 'app-economy',
  imports: [GameName],
  templateUrl: './economy.html',
  styleUrl: './economy.scss',
})
export class Economy implements OnInit {
  protected readonly i18n = inject(I18n);
  private readonly ninja = inject(NinjaService);
  private readonly gt = inject(GameText);

  protected readonly groups = CATEGORY_GROUPS;
  /** Grupos da lateral fechados pelo jogador. */
  protected readonly closed = signal<Set<string>>(new Set());
  protected readonly leagues = signal<League[]>([]);
  protected readonly league = signal('');
  protected readonly category = signal<Category>(this.savedCategory());
  /** Mostrar também os itens com poucos anúncios. */
  protected readonly showLow = signal(false);
  protected readonly data = signal<Overview | null>(null);
  protected readonly loading = signal(false);
  protected readonly error = signal('');
  protected readonly query = signal('');
  /** Preço da Divine e ícones de Chaos/Divine (vêm sempre da categoria Moedas). */
  protected readonly divineChaos = signal<number | null>(null);
  protected readonly chaosIcon = signal('');
  protected readonly divineIcon = signal('');

  protected readonly isStash = computed(() => this.data()?.kind === 'stash');

  /** Linhas que passam na busca e no filtro de pouca confiança (todas, antes do limite). */
  private readonly matching = computed<PriceLine[]>(() => {
    const q = this.query().trim().toLowerCase();
    let lines = this.data()?.lines ?? [];
    if (this.isStash() && !this.showLow()) lines = lines.filter((l) => (l.listings ?? 0) >= LOW_CONFIDENCE);
    if (!q) return lines;
    // Busca no nome em inglês e no português (quando a interface está em português), na variante e na base.
    return lines.filter(
      (l) =>
        l.name.toLowerCase().includes(q) ||
        !!this.gt.name(l.name)?.toLowerCase().includes(q) ||
        !!l.variant?.toLowerCase().includes(q) ||
        !!l.baseType?.toLowerCase().includes(q),
    );
  });
  protected readonly rows = computed(() => this.matching().slice(0, MAX_ROWS));
  protected readonly total = computed(() => this.matching().length);
  /** Quantos itens com poucos anúncios estão escondidos. */
  protected readonly hiddenLow = computed(() =>
    this.isStash() && !this.showLow() ? (this.data()?.lines ?? []).filter((l) => (l.listings ?? 0) < LOW_CONFIDENCE).length : 0,
  );

  protected readonly updated = computed(() => {
    const d = this.data();
    if (!d) return '';
    const time = new Date(d.fetchedAt).toLocaleTimeString(this.i18n.lang(), { hour: '2-digit', minute: '2-digit' });
    return this.i18n.t('eco.updated', { time });
  });

  async ngOnInit(): Promise<void> {
    try {
      const l = await this.ninja.leagues();
      this.leagues.set(l.list);
      const saved = localStorage.getItem(LEAGUE_KEY);
      this.league.set(saved && l.list.some((x) => x.name === saved) ? saved : l.suggested);
      await this.load();
    } catch (e) {
      this.error.set(this.describe(e));
    }
  }

  protected async setLeague(name: string): Promise<void> {
    this.league.set(name);
    localStorage.setItem(LEAGUE_KEY, name);
    this.divineChaos.set(null);
    await this.load();
  }

  protected async setCategory(c: Category): Promise<void> {
    if (c === this.category()) return;
    this.category.set(c);
    localStorage.setItem(CATEGORY_KEY, c);
    this.query.set('');
    this.data.set(null);
    await this.load();
  }

  protected toggleGroup(key: string): void {
    const s = new Set(this.closed());
    if (s.has(key)) s.delete(key);
    else s.add(key);
    this.closed.set(s);
  }

  /** O grupo da categoria aberta fica marcado mesmo fechado. */
  protected hasCurrent(items: readonly string[]): boolean {
    return items.includes(this.category());
  }

  private savedCategory(): Category {
    const c = localStorage.getItem(CATEGORY_KEY) as Category | null;
    return c && CATEGORIES.includes(c) ? c : 'Currency';
  }

  /**
   * Detalhes do item do stash numa linha curta: gema (nível, qualidade), variante ("6L", "Shaper", "8 passives"),
   * links, nível do item (bases), base do único, família da fera e corrompido.
   */
  protected detail(l: PriceLine): string {
    const parts: string[] = [];
    const cat = this.category();
    if (l.gemLevel != null) {
      parts.push(this.i18n.t('eco.gemLevel', { n: l.gemLevel }));
      if (l.gemQuality) parts.push(`${l.gemQuality}%`);
    } else if (l.variant) {
      parts.push(l.variant);
    }
    if (l.links && !l.variant?.includes(`${l.links}L`)) parts.push(`${l.links}L`);
    if (cat === 'BaseType' && l.level) parts.push(this.i18n.t('eco.ilvl', { n: l.level }));
    if (cat === 'Beast' && l.baseType) parts.push(l.baseType.split('|').join(' · '));
    else if (l.baseType && l.baseType !== l.name && cat !== 'ClusterJewel') parts.push(this.gt.label(l.baseType));
    if (cat === 'ClusterJewel' && l.baseType) parts.push(this.gt.label(l.baseType));
    if (l.corrupted) parts.push(this.i18n.t('eco.corrupted'));
    return parts.join(' · ');
  }

  protected async load(force = false): Promise<void> {
    const league = this.league();
    if (!league) return;
    this.loading.set(true);
    this.error.set('');
    try {
      const cat = this.category();
      const d = await this.ninja.overview(league, cat, force);
      if (league !== this.league() || cat !== this.category()) return; // o jogador já trocou de aba
      this.data.set(d);
      // Moedas trazem a Divine e os ícones; nas outras categorias, busca uma vez (fica em cache no Rust).
      const cur = cat === 'Currency' ? d : await this.ninja.overview(league, 'Currency').catch(() => null);
      if (cur) {
        this.divineChaos.set(cur.divineChaos);
        this.chaosIcon.set(cur.lines.find((l) => l.id === 'chaos')?.image ?? '');
        this.divineIcon.set(cur.lines.find((l) => l.id === 'divine')?.image ?? '');
      }
    } catch (e) {
      this.error.set(this.describe(e));
    } finally {
      this.loading.set(false);
    }
  }

  /** Valor em divine quando o item vale pelo menos 1 Divine; senão, null. */
  protected inDivine(chaos: number): number | null {
    const d = this.divineChaos();
    return d && chaos >= d ? chaos / d : null;
  }

  protected num(v: number, digits = 2): string {
    const max = v >= 100 ? 0 : v >= 10 ? 1 : digits;
    return v.toLocaleString(this.i18n.lang(), { maximumFractionDigits: max });
  }

  protected compact(v: number | null): string {
    if (v == null) return '—';
    return v.toLocaleString(this.i18n.lang(), { notation: 'compact', maximumFractionDigits: 1 });
  }

  protected change(v: number | null): string {
    if (v == null) return '—';
    const s = v.toLocaleString(this.i18n.lang(), { maximumFractionDigits: 1 });
    return `${v > 0 ? '+' : ''}${s}%`;
  }

  private describe(e: unknown): string {
    const msg = String(e ?? '');
    if (msg.startsWith('net:')) return this.i18n.t('eco.err.net');
    if (msg.startsWith('http:')) return this.i18n.t('eco.err.http', { detail: msg.slice(5) });
    return this.i18n.t('eco.err.other', { detail: msg });
  }
}
