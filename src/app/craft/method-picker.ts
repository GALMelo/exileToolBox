import { Component, computed, inject, output, signal } from '@angular/core';
import { GameName } from '../core/game-name';
import { GameText } from '../core/game-text.service';
import { I18n } from '../i18n/i18n.service';
import { CraftDataService, CraftItem } from './craft-data.service';
import { MethodRef } from './guides.service';

/** Busca no catálogo de craft para escolher o método de um passo do guia. */
@Component({
  selector: 'app-method-picker',
  imports: [GameName],
  template: `
    <div class="picker">
      <input
        type="search"
        [value]="query()"
        (input)="query.set($any($event.target).value)"
        [placeholder]="i18n.t('cg.methodSearch')"
        [attr.aria-label]="i18n.t('cg.methodSearch')"
      />
      @if (query().trim().length >= 2) {
        <ul class="results">
          @for (r of results(); track r.g + r.it.n) {
            <li>
              <button type="button" (click)="choose(r.g, r.it)">
                @if (r.it.i) {
                  <img [src]="data.icon(r.it.i)" alt="" loading="lazy" />
                }
                @if (r.g === 'bench' || r.g === 'harvest' || r.g === 'beast') {
                  <span class="n">{{ gt.text(r.it.n) }}</span>
                } @else {
                  <app-gname class="n" [en]="r.it.n" />
                }
                <span class="g">{{ i18n.t($any('craft.g.' + r.g)) }}</span>
              </button>
            </li>
          } @empty {
            <li class="none">{{ i18n.t('craft.none') }}</li>
          }
        </ul>
      }
    </div>
  `,
  styles: `
    .picker {
      display: flex;
      flex-direction: column;
      gap: 0.3rem;
    }
    input {
      background: var(--bg-2);
      border: 1px solid var(--line-2);
      border-radius: var(--radius-sm);
      padding: 0.35rem 0.55rem;
      color: var(--text);
      outline: none;
    }
    input:focus {
      border-color: var(--accent);
    }
    .results {
      list-style: none;
      margin: 0;
      padding: 0.2rem;
      max-height: 16rem;
      overflow: auto;
      border: 1px solid var(--line-2);
      border-radius: var(--radius-sm);
      background: var(--panel);
    }
    button {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      width: 100%;
      background: transparent;
      border: 0;
      border-radius: var(--radius-sm);
      padding: 0.3rem 0.4rem;
      color: var(--text);
      text-align: left;
      font-size: var(--fs-sm);
    }
    button:hover {
      background: var(--panel-2);
    }
    img {
      width: 1.6rem;
      height: 1.6rem;
      object-fit: contain;
      flex: none;
    }
    .n {
      flex: 1;
      min-width: 0;
    }
    .g,
    .none {
      color: var(--muted);
      font-size: var(--fs-xs);
    }
    .none {
      padding: 0.3rem;
    }
  `,
})
export class MethodPicker {
  protected readonly i18n = inject(I18n);
  protected readonly data = inject(CraftDataService);
  protected readonly gt = inject(GameText);
  readonly picked = output<MethodRef>();

  protected readonly query = signal('');

  protected readonly results = computed(() => {
    const q = this.query().trim().toLowerCase();
    if (q.length < 2) return [];
    const out: { g: string; it: CraftItem }[] = [];
    for (const g of this.data.groups()) {
      for (const it of g.items) {
        const pt = this.gt.pt() ? [this.gt.name(it.n), this.gt.text(it.n), it.d && this.gt.text(it.d)] : [];
        if ([it.n, it.d, ...pt].some((t) => t?.toLowerCase().includes(q))) out.push({ g: g.id, it });
        if (out.length >= 40) return out;
      }
    }
    return out;
  });

  protected choose(g: string, it: CraftItem): void {
    this.picked.emit({ g, n: it.n });
    this.query.set('');
  }
}
