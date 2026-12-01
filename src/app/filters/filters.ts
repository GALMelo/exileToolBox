import { Component, computed, inject, OnInit, signal } from '@angular/core';
import {
  BlockEdit,
  cloneStyle,
  FilterBlock,
  FilterDoc,
  FilterFile,
  FilterService,
  FilterStyle,
  Highlight,
} from '../core/filter.service';
import { PricesService } from '../core/prices.service';
import { I18n } from '../i18n/i18n.service';
import { ItemPreview } from './item-preview';
import { StyleEditor } from './style-editor';

const DIR_KEY = 'ec.filterDir';
const OPEN_KEY = 'ec.filterOpenCats';
/** Seção aberta por padrão: moedas gerais do NeverSink. */
const DEFAULT_SECTION = 'c9.currency.single';

interface NavCategory {
  /** Categoria como está no filtro ("" = sem categoria). */
  key: string;
  name: string;
  /** Aberta no menu (ou aberta à força pela busca). */
  open: boolean;
  /** Contém a seção selecionada. */
  active: boolean;
  total: number;
  sections: { index: number; title: string; count: number }[];
}

type Preset = 'max' | 'high' | 'medium';

const PRESETS: Record<Preset, FilterStyle> = {
  max: {
    fontSize: 45,
    textColor: [255, 0, 0, 255],
    borderColor: [255, 0, 0, 255],
    backgroundColor: [255, 255, 255, 255],
    sound: { id: '6', volume: 300, positional: false },
    effect: { color: 'Red', temp: false },
    icon: { size: 0, color: 'Red', shape: 'Star' },
  },
  high: {
    fontSize: 45,
    textColor: [255, 255, 255, 255],
    borderColor: [255, 255, 255, 255],
    backgroundColor: [240, 90, 35, 255],
    sound: { id: '1', volume: 300, positional: false },
    effect: { color: 'Red', temp: false },
    icon: { size: 0, color: 'Red', shape: 'Circle' },
  },
  medium: {
    fontSize: 42,
    textColor: [0, 0, 0, 255],
    borderColor: [0, 0, 0, 255],
    backgroundColor: [249, 150, 25, 255],
    sound: { id: '2', volume: 300, positional: false },
    effect: { color: 'Yellow', temp: false },
    icon: { size: 1, color: 'Yellow', shape: 'Circle' },
  },
};

const sig = (b: Pick<FilterBlock, 'visibility' | 'enabled' | 'style'>) => JSON.stringify([b.visibility, b.enabled, b.style]);

@Component({
  selector: 'app-filters',
  imports: [ItemPreview, StyleEditor],
  templateUrl: './filters.html',
  styleUrl: './filters.scss',
})
export class Filters implements OnInit {
  protected readonly i18n = inject(I18n);
  private readonly api = inject(FilterService);
  protected readonly prices = inject(PricesService);

  protected readonly dir = signal('');
  protected readonly files = signal<FilterFile[]>([]);
  protected readonly doc = signal<FilterDoc | null>(null);
  /** Cópia de trabalho dos blocos (o que o jogador está editando). */
  protected readonly blocks = signal<FilterBlock[]>([]);
  protected readonly highlights = signal<Highlight[]>([]);
  protected readonly loading = signal(false);
  /** Filtro sendo aberto (o cartão mostra "abrindo…"). */
  protected readonly loadingPath = signal('');
  protected readonly refreshing = signal(false);

  /** Lista: suas cópias primeiro, depois os originais. */
  protected readonly copies = computed(() => this.files().filter((f) => f.isCopy));
  protected readonly originals = computed(() => this.files().filter((f) => !f.isCopy));
  protected readonly groups = computed(() => [
    { t: 'flt.yourCopies' as const, l: this.copies() },
    { t: 'flt.originals' as const, l: this.originals() },
  ]);
  protected readonly saving = signal(false);
  protected readonly error = signal('');
  protected readonly notice = signal('');

  /** -1 = área de destaques. */
  protected readonly section = signal(-1);
  protected readonly expanded = signal<Set<number>>(new Set());
  protected readonly query = signal('');
  /** Categorias abertas no menu (guardadas entre aberturas do app). Fechadas por padrão. */
  protected readonly openCats = signal<Set<string>>(new Set(JSON.parse(localStorage.getItem(OPEN_KEY) ?? '[]')));

  // ---- destaque novo
  protected readonly hlName = signal('');
  protected readonly hlPreset = signal<Preset>('max');
  protected readonly presets: Preset[] = ['max', 'high', 'medium'];
  protected readonly presetStyles = PRESETS;

  // ---------------------------------------------------------------- derivados

  private readonly original = computed(() => new Map((this.doc()?.blocks ?? []).map((b) => [b.id, sig(b)])));

  protected readonly edits = computed<BlockEdit[]>(() => {
    const orig = this.original();
    return this.blocks()
      .filter((b) => orig.get(b.id) !== sig(b))
      .map((b) => ({ id: b.id, visibility: b.visibility, enabled: b.enabled, style: b.style }));
  });

  protected readonly highlightsDirty = computed(() => JSON.stringify(this.highlights()) !== JSON.stringify(this.doc()?.highlights ?? []));
  protected readonly dirty = computed(() => this.edits().length > 0 || this.highlightsDirty());
  protected readonly changeCount = computed(() => this.edits().length + (this.highlightsDirty() ? 1 : 0));

  // ---- "Salvar como cópia": campo do nome
  protected readonly copyMode = signal(false);
  protected readonly copyName = signal('');

  /** Todos os nomes de item do filtro (para a busca dos destaques). */
  protected readonly allNames = computed(() => {
    const set = new Set<string>();
    for (const b of this.doc()?.blocks ?? []) for (const n of b.baseTypes) set.add(n);
    return [...set].sort((a, b) => a.localeCompare(b));
  });

  protected readonly suggestions = computed(() => {
    const q = this.hlName().trim().toLowerCase();
    if (q.length < 2) return [];
    const taken = new Set(this.highlights().map((h) => h.baseType.toLowerCase()));
    return this.allNames()
      .filter((n) => n.toLowerCase().includes(q) && !taken.has(n.toLowerCase()))
      .slice(0, 8);
  });

  protected readonly nav = computed<NavCategory[]>(() => {
    const d = this.doc();
    if (!d) return [];
    const q = this.query().trim().toLowerCase();
    const counts = new Map<number, number>();
    const hits = new Set<number>();
    for (const b of this.blocks()) {
      counts.set(b.section, (counts.get(b.section) ?? 0) + 1);
      if (q.length >= 2 && b.baseTypes.some((n) => n.toLowerCase().includes(q))) hits.add(b.section);
    }
    const searching = q.length >= 2;
    const open = this.openCats();
    const selected = this.section();
    const cats = new Map<string, NavCategory>();
    d.sections.forEach((s, index) => {
      const count = counts.get(index) ?? 0;
      if (!count) return;
      const title = s.title || this.i18n.t('flt.general');
      if (searching && !hits.has(index) && !title.toLowerCase().includes(q)) return;
      const key = s.category;
      let c = cats.get(key);
      if (!c) {
        // Durante a busca, as categorias com resultado abrem sozinhas.
        c = { key, name: key || this.i18n.t('flt.otherCat'), open: searching || open.has(key), active: false, total: 0, sections: [] };
        cats.set(key, c);
      }
      c.sections.push({ index, title, count });
      c.total += count;
      if (index === selected) c.active = true;
    });
    return [...cats.values()].sort((a, b) => a.name.localeCompare(b.name));
  });

  protected toggleCat(key: string): void {
    const s = new Set(this.openCats());
    if (s.has(key)) s.delete(key);
    else s.add(key);
    this.openCats.set(s);
    localStorage.setItem(OPEN_KEY, JSON.stringify([...s]));
  }

  protected readonly sectionBlocks = computed(() => {
    const s = this.section();
    const q = this.query().trim().toLowerCase();
    const list = this.blocks().filter((b) => b.section === s);
    if (q.length < 2) return list;
    const title = (this.doc()?.sections[s]?.title ?? '').toLowerCase();
    if (title.includes(q)) return list;
    return list.filter((b) => b.baseTypes.some((n) => n.toLowerCase().includes(q)));
  });

  protected readonly sectionTitle = computed(() => {
    const s = this.doc()?.sections[this.section()];
    return s ? s.title || this.i18n.t('flt.general') : '';
  });

  // ---------------------------------------------------------------- carga

  /** A tela começa na lista de filtros; "Customizar" abre o editor. */
  async ngOnInit(): Promise<void> {
    void this.prices.ensure();
    try {
      this.dir.set(localStorage.getItem(DIR_KEY) || (await this.api.defaultDir()));
      await this.refreshFiles();
    } catch (e) {
      this.error.set(this.describe(e));
    }
  }

  protected async changeDir(value: string): Promise<void> {
    const d = value.trim();
    if (!d || this.dirty()) return;
    this.dir.set(d);
    localStorage.setItem(DIR_KEY, d);
    await this.refresh();
  }

  /** Relê a pasta (filtros novos baixados com o app aberto). */
  protected async refresh(): Promise<void> {
    this.refreshing.set(true);
    try {
      await this.refreshFiles();
    } catch (e) {
      this.files.set([]);
      this.error.set(this.describe(e));
    } finally {
      this.refreshing.set(false);
    }
  }

  private async refreshFiles(): Promise<void> {
    this.error.set('');
    this.files.set(await this.api.list(this.dir()));
  }

  /** Volta para a lista (só sem alterações pendentes). */
  protected async back(): Promise<void> {
    if (this.dirty()) return;
    this.doc.set(null);
    this.blocks.set([]);
    this.highlights.set([]);
    this.copyMode.set(false);
    this.notice.set('');
    await this.refresh();
  }

  protected async open(path: string): Promise<void> {
    if (this.dirty()) return;
    this.loading.set(true);
    this.loadingPath.set(path);
    this.error.set('');
    this.notice.set('');
    try {
      const d = await this.api.load(path);
      this.doc.set(d);
      this.blocks.set(d.blocks.map((b) => ({ ...b, style: cloneStyle(b.style) })));
      this.highlights.set(d.highlights.map((h) => ({ ...h, style: cloneStyle(h.style) })));
      const cur = this.section();
      if (cur < 0 || cur >= d.sections.length) {
        const i = d.sections.findIndex((s) => s.id === DEFAULT_SECTION);
        this.section.set(i >= 0 ? i : -1);
      }
      this.expanded.set(new Set());
    } catch (e) {
      this.error.set(this.describe(e));
    } finally {
      this.loading.set(false);
      this.loadingPath.set('');
    }
  }

  protected discard(): void {
    const d = this.doc();
    if (!d) return;
    this.blocks.set(d.blocks.map((b) => ({ ...b, style: cloneStyle(b.style) })));
    this.highlights.set(d.highlights.map((h) => ({ ...h, style: cloneStyle(h.style) })));
    this.notice.set('');
  }

  /** Abre o campo do nome da cópia, já com uma sugestão. */
  protected startCopy(): void {
    const d = this.doc();
    if (!d) return;
    this.copyName.set(this.i18n.t('flt.copyDefault', { name: d.copyOf ?? d.name }));
    this.copyMode.set(true);
    this.error.set('');
  }

  protected cancelCopy(): void {
    this.copyMode.set(false);
  }

  protected saveCopy(): void {
    const name = this.copyName().trim();
    if (name) void this.save(name);
  }

  /** Sem nome: salva por cima da cópia aberta. Com nome: cria uma cópia nova (o original nunca muda). */
  protected async save(newName?: string): Promise<void> {
    const d = this.doc();
    if (!d) return;
    if (!newName && (!d.isCopy || !this.dirty())) return;
    this.saving.set(true);
    this.error.set('');
    try {
      const r = await this.api.save(d.path, d.hash, this.edits(), this.highlights(), newName);
      this.copyMode.set(false);
      // Daqui em diante edita o arquivo salvo.
      const keepSection = this.section();
      this.doc.set(null);
      this.blocks.set([]);
      this.highlights.set([]);
      await this.refreshFiles();
      await this.open(r.path);
      this.section.set(keepSection);
      const name = (r.path.split(/[\\/]/).pop() ?? r.path).replace(/\.filter$/i, '');
      this.notice.set(this.i18n.t('flt.saved', { name }));
    } catch (e) {
      this.error.set(this.describe(e));
    } finally {
      this.saving.set(false);
    }
  }

  // ---------------------------------------------------------------- edição de blocos

  protected toggleExpanded(id: number): void {
    const s = new Set(this.expanded());
    if (s.has(id)) s.delete(id);
    else s.add(id);
    this.expanded.set(s);
  }

  protected updateBlock(id: number, patch: Partial<FilterBlock>): void {
    this.blocks.update((list) => list.map((b) => (b.id === id ? { ...b, ...patch } : b)));
  }

  protected resetBlock(id: number): void {
    const o = this.doc()?.blocks.find((b) => b.id === id);
    if (o) this.updateBlock(id, { visibility: o.visibility, enabled: o.enabled, style: cloneStyle(o.style) });
  }

  protected isEdited(b: FilterBlock): boolean {
    return this.original().get(b.id) !== sig(b);
  }

  protected blockLabel(b: FilterBlock): string {
    return b.tierTag || b.comment || `#${b.id}`;
  }

  protected sampleName(b: FilterBlock): string {
    return b.baseTypes[0] ?? b.classes[0] ?? this.sectionTitle();
  }

  protected matches(name: string): boolean {
    const q = this.query().trim().toLowerCase();
    return q.length >= 2 && name.toLowerCase().includes(q);
  }

  // ---------------------------------------------------------------- destaques

  protected addHighlight(name = this.hlName()): void {
    const n = name.trim().replace(/"/g, '');
    if (!n || this.highlights().some((h) => h.baseType.toLowerCase() === n.toLowerCase())) return;
    this.highlights.update((l) => [...l, { baseType: n, style: cloneStyle(PRESETS[this.hlPreset()]) }]);
    this.hlName.set('');
  }

  protected updateHighlight(i: number, style: FilterStyle): void {
    this.highlights.update((l) => l.map((h, j) => (j === i ? { ...h, style } : h)));
  }

  protected removeHighlight(i: number): void {
    this.highlights.update((l) => l.filter((_, j) => j !== i));
  }

  // ---------------------------------------------------------------- formatação

  protected price(name: string): string {
    const p = this.prices.get(name);
    if (!p) return '';
    const d = this.prices.divineChaos();
    const lang = this.i18n.lang();
    if (d && p.chaos >= d) return `${(p.chaos / d).toLocaleString(lang, { maximumFractionDigits: 1 })} div`;
    return `${p.chaos.toLocaleString(lang, { maximumFractionDigits: p.chaos >= 10 ? 0 : 1 })} c`;
  }

  protected date(ms: number): string {
    return ms ? new Date(ms).toLocaleString(this.i18n.lang(), { dateStyle: 'short', timeStyle: 'short' }) : '—';
  }

  protected size(bytes: number): string {
    return `${(bytes / 1024).toLocaleString(this.i18n.lang(), { maximumFractionDigits: 0 })} KB`;
  }

  protected icon(name: string): string {
    return this.prices.get(name)?.image ?? '';
  }

  private describe(e: unknown): string {
    const msg = String(e ?? '');
    if (msg === 'changed') return this.i18n.t('flt.err.changed');
    if (msg === 'encoding') return this.i18n.t('flt.err.encoding');
    if (msg === 'exists') return this.i18n.t('flt.err.exists');
    if (msg === 'name') return this.i18n.t('flt.err.name');
    if (msg === 'original') return this.i18n.t('flt.err.original');
    if (msg.startsWith('dir:')) return this.i18n.t('flt.err.dir');
    return this.i18n.t('flt.err.other', { detail: msg });
  }
}
