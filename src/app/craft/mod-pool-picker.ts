import { Component, computed, effect, inject, input, output, signal } from '@angular/core';
import { I18n } from '../i18n/i18n.service';
import { Family } from '../regex/item-mods';
import { CraftDataService } from './craft-data.service';
import { MOD_SOURCES, ModSource, StateMod } from './item-state';

/** Mod pool da base (os mesmos dados do regex de itens): escolher prefixo/sufixo e o tier. */
@Component({
  selector: 'app-mod-pool-picker',
  template: `
    <div class="pool">
      <div class="bar">
        <div class="seg">
          <button type="button" [class.on]="kind() === 'p'" (click)="kind.set('p')">{{ i18n.t('craft.kind.p') }}</button>
          <button type="button" [class.on]="kind() === 's'" (click)="kind.set('s')">{{ i18n.t('craft.kind.s') }}</button>
        </div>
        <input type="search" [value]="query()" (input)="query.set($any($event.target).value)" [placeholder]="i18n.t('cg.modSearch')" [attr.aria-label]="i18n.t('cg.modSearch')" />
        <label class="src">
          {{ i18n.t('cg.modSource') }}
          <select [value]="source()" (change)="source.set($any($event.target).value)">
            @for (s of sources; track s) {
              <option [value]="s" [selected]="source() === s">{{ i18n.t($any('cg.src.' + s)) }}</option>
            }
          </select>
        </label>
      </div>
      @if (!data.modData()) {
        <p class="hint">{{ i18n.t('craft.loading') }}</p>
      } @else {
        <ul class="fams">
          @for (f of list(); track f.id) {
            <li>
              <button type="button" class="fam" [class.open]="open() === f.id" (click)="open.set(open() === f.id ? null : f.id)">{{ f.label }}</button>
              @if (open() === f.id) {
                <div class="tiers">
                  @for (t of f.tiers; track t.name + t.level; let i = $index) {
                    <button type="button" class="tier" (click)="pick(f, i)">
                      <span class="tn">T{{ i + 1 }} · {{ t.name }} · {{ i18n.t('cg.ilvl', { n: t.level }) }}</span>
                      <span class="tt">{{ t.text }}</span>
                    </button>
                  }
                </div>
              }
            </li>
          } @empty {
            <li class="hint">{{ i18n.t('craft.none') }}</li>
          }
        </ul>
      }
    </div>
  `,
  styles: `
    .pool {
      display: flex;
      flex-direction: column;
      gap: 0.4rem;
      padding: 0.5rem;
      border: 1px solid var(--line-2);
      border-radius: var(--radius-sm);
      background: var(--panel);
    }
    .bar {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 0.5rem;
    }
    .seg {
      display: inline-flex;
      border: 1px solid var(--line-2);
      border-radius: var(--radius-sm);
      overflow: hidden;
    }
    .seg button {
      background: transparent;
      border: 0;
      padding: 0.3rem 0.8rem;
      color: var(--text-2);
      font-size: var(--fs-sm);
    }
    .seg button.on {
      background: var(--accent-dim);
      color: var(--title);
    }
    input,
    select {
      background: var(--bg-2);
      border: 1px solid var(--line-2);
      border-radius: var(--radius-sm);
      padding: 0.3rem 0.5rem;
      color: var(--text);
      font-size: var(--fs-sm);
      outline: none;
    }
    input {
      flex: 1;
      min-width: 12rem;
    }
    .src {
      display: flex;
      align-items: center;
      gap: 0.3rem;
      color: var(--muted);
      font-size: var(--fs-xs);
    }
    .fams {
      list-style: none;
      margin: 0;
      padding: 0;
      max-height: 18rem;
      overflow: auto;
    }
    .fam {
      width: 100%;
      background: transparent;
      border: 0;
      border-radius: var(--radius-sm);
      padding: 0.3rem 0.4rem;
      color: var(--mod);
      text-align: left;
      font-size: var(--fs-sm);
    }
    .fam:hover,
    .fam.open {
      background: var(--panel-2);
    }
    .tiers {
      display: flex;
      flex-direction: column;
      gap: 0.15rem;
      margin: 0.15rem 0 0.4rem 0.8rem;
    }
    .tier {
      display: flex;
      flex-direction: column;
      background: var(--bg-2);
      border: 1px solid var(--line);
      border-radius: var(--radius-sm);
      padding: 0.25rem 0.5rem;
      text-align: left;
    }
    .tier:hover {
      border-color: var(--accent);
    }
    .tn {
      color: var(--muted);
      font-size: var(--fs-xs);
    }
    .tt {
      color: var(--mod);
      font-size: var(--fs-sm);
      white-space: pre-line;
    }
    .hint {
      margin: 0;
      color: var(--muted);
      font-size: var(--fs-sm);
    }
  `,
})
export class ModPoolPicker {
  protected readonly i18n = inject(I18n);
  protected readonly data = inject(CraftDataService);
  readonly baseName = input.required<string>();
  readonly picked = output<StateMod>();

  protected readonly sources = MOD_SOURCES;
  protected readonly kind = signal<'p' | 's'>('p');
  protected readonly query = signal('');
  protected readonly source = signal<ModSource>('normal');
  protected readonly open = signal<string | null>(null);

  protected readonly list = computed(() => {
    const q = this.query().trim().toLowerCase();
    return this.data
      .families(this.baseName())
      .filter((f) => f.kind === this.kind() && (!q || f.label.toLowerCase().includes(q) || f.tiers.some((t) => t.name.toLowerCase().includes(q))));
  });

  constructor() {
    effect(() => {
      if (this.baseName()) void this.data.loadMods();
    });
  }

  protected pick(f: Family, i: number): void {
    const t = f.tiers[i];
    this.picked.emit({ t: t.text, k: f.kind, src: this.source(), n: t.name });
  }
}
