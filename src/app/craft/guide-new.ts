import { Component, computed, inject, output, signal } from '@angular/core';
import { GameText } from '../core/game-text.service';
import { GameName } from '../core/game-name';
import { I18n } from '../i18n/i18n.service';
import { CraftBase, CraftDataService } from './craft-data.service';
import { ATTR_CLASSES, ATTRS, ITEM_TYPES } from './craft-types';
import { CraftGuide, GuidesService, emptyStep, newId } from './guides.service';
import { ItemCard } from './item-card';
import { parseItemText } from './item-text';

type Stage = 'type' | 'class' | 'attr' | 'base' | 'import';

/** Assistente de guia novo: tipo → classe → atributo → base, ou item colado do jogo/trade. */
@Component({
  selector: 'app-guide-new',
  imports: [ItemCard, GameName],
  templateUrl: './guide-new.html',
  styleUrl: './guide.scss',
})
export class GuideNew {
  protected readonly i18n = inject(I18n);
  protected readonly gt = inject(GameText);
  protected readonly data = inject(CraftDataService);
  private readonly guides = inject(GuidesService);
  readonly created = output<string>();
  readonly cancel = output<void>();

  protected readonly types = ITEM_TYPES;
  protected readonly stage = signal<Stage>('type');
  protected readonly type = signal('');
  protected readonly cls = signal('');
  protected readonly attr = signal('');
  protected readonly query = signal('');
  protected readonly pasted = signal('');

  protected readonly classes = computed(() => ITEM_TYPES.find((t) => t.id === this.type())?.classes ?? []);

  /** Atributos que existem nas bases da classe escolhida. */
  protected readonly attrs = computed(() => {
    const have = new Set(this.data.bases().filter((b) => b.c === this.cls()).map((b) => b.a));
    return ATTRS.filter((a) => have.has(a));
  });

  protected readonly baseList = computed(() => {
    const q = this.query().trim().toLowerCase();
    return this.data
      .bases()
      .filter((b) => b.c === this.cls() && (!ATTR_CLASSES.has(this.cls()) || b.a === this.attr()))
      .filter((b) => !q || b.n.toLowerCase().includes(q))
      .sort((a, b) => b.l - a.l || a.n.localeCompare(b.n));
  });

  /** Item colado, já lido. */
  protected readonly parsed = computed(() => (this.pasted().trim() ? parseItemText(this.pasted(), this.data.baseNames()) : null));

  protected pickType(id: string): void {
    this.type.set(id);
    const cls = ITEM_TYPES.find((t) => t.id === id)?.classes ?? [];
    if (cls.length === 1) this.pickClass(cls[0]);
    else this.stage.set('class');
  }

  protected pickClass(c: string): void {
    this.cls.set(c);
    this.query.set('');
    this.stage.set(ATTR_CLASSES.has(c) ? 'attr' : 'base');
  }

  protected pickAttr(a: string): void {
    this.attr.set(a);
    this.stage.set('base');
  }

  protected attrLabel(a: string): string {
    return this.i18n.t(`cg.attr.${a}` as never);
  }

  protected typeLabel(id: string): string {
    return this.i18n.t(`cg.type.${id}` as never);
  }

  protected back(): void {
    const s = this.stage();
    if (s === 'base') this.stage.set(ATTR_CLASSES.has(this.cls()) ? 'attr' : this.classes().length > 1 ? 'class' : 'type');
    else if (s === 'attr') this.stage.set(this.classes().length > 1 ? 'class' : 'type');
    else this.stage.set('type');
  }

  protected pickBase(b: CraftBase): void {
    this.create({ cls: b.c, name: b.n, attr: b.a, item: '' }, b.n);
  }

  protected useImported(): void {
    const p = this.parsed();
    if (!p || !p.base) return;
    const b = this.data.base(p.base);
    this.create({ cls: b?.c ?? p.itemClass, name: p.base, attr: b?.a ?? '', item: this.pasted() }, p.name || p.base);
  }

  private create(base: CraftGuide['base'], title: string): void {
    const now = Date.now();
    const g: CraftGuide = { v: 1, id: newId(), title, notes: '', base, steps: [emptyStep()], created: now, updated: now };
    this.guides.save(g);
    this.created.emit(g.id);
  }
}
