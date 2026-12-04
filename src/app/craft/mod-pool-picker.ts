import { Component, computed, effect, inject, input, linkedSignal, output, signal } from '@angular/core';
import { GameText } from '../core/game-text.service';
import { I18n } from '../i18n/i18n.service';
import { Family, INFLUENCES, Influence } from '../regex/item-mods';
import { CraftDataService } from './craft-data.service';
import { MOD_SOURCES, ModSource, StateMod } from './item-state';

type PoolTab = 'p' | 's' | 'bench' | 'essence' | 'infl' | 'veiled' | 'eldritch' | 'enchant';
const TABS: { id: PoolTab; label: string }[] = [
  { id: 'p', label: 'craft.kind.p' },
  { id: 's', label: 'craft.kind.s' },
  { id: 'bench', label: 'cg.poolBench' },
  { id: 'essence', label: 'cg.poolEssence' },
  { id: 'infl', label: 'cg.poolInfl' },
  { id: 'veiled', label: 'cg.poolVeiled' },
  { id: 'eldritch', label: 'cg.poolEldritch' },
  { id: 'enchant', label: 'cg.poolEnchant' },
];

/**
 * Mod pool da base (os mesmos dados do regex de itens): prefixos/sufixos, bancada, essências, mods de influência,
 * veiled, implícitos eldritch (Searing Exarch / Eater of Worlds) e enchants (Tempering, Tailoring, Harvest, bancada).
 */
@Component({
  selector: 'app-mod-pool-picker',
  template: `
    <div class="pool">
      <div class="bar">
        <div class="seg">
          @for (t of tabs; track t.id) {
            <button type="button" [class.on]="kind() === t.id" (click)="setKind(t.id)">{{ i18n.t($any(t.label)) }}</button>
          }
        </div>
        @if (kind() === 'infl') {
          <select [value]="infl()" (change)="infl.set($any($event.target).value)" [attr.aria-label]="i18n.t('cg.poolInfl')">
            @for (x of influenceList(); track x.key) {
              <option [value]="x.key" [selected]="infl() === x.key">{{ gt.pt() ? x.pt + ' (' + x.label + ')' : x.label }}</option>
            }
          </select>
        }
        @if (kind() === 'eldritch') {
          <div class="seg">
            <button type="button" [class.on]="side() === 'p'" (click)="side.set('p')">Searing Exarch</button>
            <button type="button" [class.on]="side() === 's'" (click)="side.set('s')">Eater of Worlds</button>
          </div>
        }
        @if (kind() === 'bench') {
          <!-- A bancada tem muitos mods: prefixos e sufixos em listas separadas -->
          <div class="seg">
            <button type="button" [class.on]="benchSide() === 'p'" (click)="benchSide.set('p')">{{ i18n.t('craft.kind.p') }} ({{ benchCount().p }})</button>
            <button type="button" [class.on]="benchSide() === 's'" (click)="benchSide.set('s')">{{ i18n.t('craft.kind.s') }} ({{ benchCount().s }})</button>
          </div>
        }
        <input type="search" [value]="query()" (input)="query.set($any($event.target).value)" [placeholder]="i18n.t('cg.modSearch')" [attr.aria-label]="i18n.t('cg.modSearch')" />
        @if (kind() === 'p' || kind() === 's') {
        <label class="src">
          {{ i18n.t('cg.modSource') }}
          <select [value]="source()" (change)="source.set($any($event.target).value)">
            @for (s of sources; track s) {
              <option [value]="s" [selected]="source() === s">{{ i18n.t($any('cg.src.' + s)) }}</option>
            }
          </select>
        </label>
        }
      </div>
      @if (kind() === 'bench') {
        <!-- Mods da bancada que valem para a classe do item: entram como "crafted" -->
        <ul class="fams">
          @for (b of benchList(); track $index) {
            <li>
              <button type="button" class="tier" (click)="pickBench(b.n, b.k)">
                <span class="tn">{{ i18n.t($any('craft.kind.' + b.k)) }} · {{ costText(b) }}</span>
                <span class="tt">{{ gt.text(b.n) }}</span>
              </button>
            </li>
          } @empty {
            <li class="hint">{{ i18n.t('craft.none') }}</li>
          }
        </ul>
      } @else if (kind() === 'essence') {
        <!-- Mod de cada essência na classe do item, por tier: entra como "essence" -->
        <ul class="fams">
          @for (e of essenceList(); track e.name) {
            <li>
              <button type="button" class="fam" [class.open]="open() === e.name" (click)="open.set(open() === e.name ? null : e.name)">{{ gt.label(e.name) }}</button>
              @if (open() === e.name) {
                <div class="tiers">
                  @for (t of e.tiers; track t.n) {
                    <button type="button" class="tier" (click)="pickEssence(t.n, t.text, t.k)">
                      <span class="tn">{{ gt.label(t.n) }} · {{ i18n.t($any('craft.kind.' + t.k)) }}</span>
                      <span class="tt">{{ gt.text(t.text) }}</span>
                    </button>
                  }
                </div>
              }
            </li>
          } @empty {
            <li class="hint">{{ i18n.t('craft.none') }}</li>
          }
        </ul>
      } @else if (!data.modData() || (needsCraftMods() && !data.craftMods())) {
        <p class="hint">{{ i18n.t('craft.loading') }}</p>
      } @else if (kind() === 'enchant') {
        <!-- Enchants da base: entram como "enchant" (acima dos implícitos) -->
        <ul class="fams">
          @for (e of enchantList(); track $index) {
            <li>
              <button type="button" class="tier" (click)="pickEnchant(e.t)">
                <span class="tn">{{ i18n.t($any('cg.ench.' + e.s)) }}{{ e.n ? ' · ' + e.n : '' }}</span>
                <span class="tt">{{ gt.text(e.t) }}</span>
              </button>
            </li>
          } @empty {
            <li class="hint">{{ i18n.t('craft.none') }}</li>
          }
        </ul>
      } @else {
        <ul class="fams">
          @for (f of list(); track f.id) {
            <li>
              <button type="button" class="fam" [class.open]="open() === f.id" (click)="open.set(open() === f.id ? null : f.id)">
                @if (kind() === 'infl' || kind() === 'veiled') {
                  <span class="kt">{{ i18n.t($any('craft.kind.' + f.kind)) }}</span>
                }
                {{ gt.text(f.label) }}
              </button>
              @if (open() === f.id) {
                <div class="tiers">
                  @for (t of f.tiers; track t.name + t.level; let i = $index) {
                    <button type="button" class="tier" (click)="pick(f, i)">
                      @if (kind() === 'eldritch') {
                        <span class="tn">{{ t.name }}</span>
                      } @else {
                        <span class="tn">T{{ i + 1 }} · {{ affixName(t.name) }} · {{ i18n.t('cg.ilvl', { n: t.level }) }}</span>
                      }
                      <span class="tt">{{ gt.text(t.text) }}</span>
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
    .kt {
      margin-right: 0.3rem;
      color: var(--muted);
      font-size: var(--fs-xs);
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
  protected readonly gt = inject(GameText);
  readonly baseName = input.required<string>();
  /** Classe do item (para filtrar bancada e essências). */
  readonly cls = input.required<string>();
  /** Influências do item no passo (as do começo do guia + as dos mods): a aba Influência abre na primeira. */
  readonly inf = input<readonly string[]>([]);
  readonly picked = output<StateMod>();

  protected readonly sources = MOD_SOURCES;
  protected readonly tabs = TABS;
  /** Com 2 influências no item, a aba Influência só mostra as duas (o item não pode ganhar outra). */
  /**
   * Influências do item como texto ("shaper,eyrie"): o editor manda um array novo a cada atualização da tela, e sem
   * isso a aba Influência voltaria para a primeira sempre que a tela atualiza (não dava para escolher outra).
   */
  private readonly infKey = computed(() => this.inf().join(','));
  protected readonly influenceList = computed(() => {
    const have = this.infKey() ? this.infKey().split(',') : [];
    return have.length >= 2 ? INFLUENCES.filter((x) => have.includes(x.key)) : INFLUENCES;
  });
  protected readonly kind = signal<PoolTab>('p');
  /** Aba Influência: qual influência. */
  protected readonly infl = linkedSignal<Influence>(() => (this.infKey().split(',')[0] as Influence) || 'shaper');
  /** Aba Eldritch: p = Searing Exarch, s = Eater of Worlds. */
  protected readonly side = signal<'p' | 's'>('p');
  protected readonly needsCraftMods = computed(() => ['veiled', 'eldritch', 'enchant'].includes(this.kind()));
  protected readonly query = signal('');
  protected readonly source = signal<ModSource>('normal');
  protected readonly open = signal<string | null>(null);

  /** Mods da bancada (prefixo/sufixo) que valem para a classe. */
  /** Aba Bancada: prefixos ou sufixos. */
  protected readonly benchSide = signal<'p' | 's'>('p');

  /** Mods da bancada da classe que batem com a busca (prefixos e sufixos). */
  private readonly benchAll = computed(() => {
    const q = this.query().trim().toLowerCase();
    const g = this.data.groups().find((x) => x.id === 'bench');
    return (g?.items ?? []).filter(
      (b) => (b.k === 'p' || b.k === 's') && (!b.c?.length || b.c.includes(this.cls())) && (!q || this.has(b.n, q)),
    ) as { n: string; k: 'p' | 's'; cost?: [string, number, string][] }[];
  });

  protected readonly benchList = computed(() => this.benchAll().filter((b) => b.k === this.benchSide()));
  protected readonly benchCount = computed(() => ({
    p: this.benchAll().filter((b) => b.k === 'p').length,
    s: this.benchAll().filter((b) => b.k === 's').length,
  }));

  /** Essências com mod para a classe, cada tier com o texto e se é prefixo/sufixo. */
  protected readonly essenceList = computed(() => {
    const q = this.query().trim().toLowerCase();
    const g = this.data.groups().find((x) => x.id === 'essence');
    const cls = this.cls();
    return (g?.items ?? [])
      .map((e) => ({
        name: e.n,
        tiers: [...(e.tiers ?? [])]
          .reverse()
          .filter((t) => t.mods[cls])
          .map((t) => ({ n: t.n, text: t.mods[cls], k: (t.k?.[cls] ?? 'p') as 'p' | 's' })),
      }))
      .filter((e) => e.tiers.length && (!q || this.has(e.name, q) || e.tiers.some((t) => this.has(t.text, q))));
  });

  protected costText(b: { cost?: [string, number, string][] }): string {
    return (b.cost ?? []).map(([n, q]) => `${q}× ${this.gt.label(n)}`).join(' + ');
  }

  protected pickBench(t: string, k: 'p' | 's'): void {
    this.picked.emit({ t, k, src: 'crafted' });
  }

  protected pickEssence(n: string, t: string, k: 'p' | 's'): void {
    this.picked.emit({ t, k, src: 'essence', n });
  }

  protected pickEnchant(t: string): void {
    this.picked.emit({ t, k: 'i', src: 'enchant' });
  }

  protected setKind(k: PoolTab): void {
    this.kind.set(k);
    this.open.set(null);
    if (['veiled', 'eldritch', 'enchant'].includes(k)) void this.data.loadCraftMods();
  }

  /** Enchants da base (Tempering, Tailoring, Harvest) + enchants da bancada da classe. */
  protected readonly enchantList = computed(() => {
    const q = this.query().trim().toLowerCase();
    const bench = (this.data.groups().find((x) => x.id === 'bench')?.items ?? [])
      .filter((b) => b.k === 'e' && (!b.c?.length || b.c.includes(this.cls())))
      .map((b) => ({ s: 'bench', n: '', t: b.n }));
    const all: { s: string; n: string; t: string }[] = [...this.data.enchants(this.baseName()), ...bench];
    return all.filter((e) => !q || this.has(e.t, q) || e.n.toLowerCase().includes(q));
  });

  protected readonly list = computed(() => {
    const q = this.query().trim().toLowerCase();
    const kind = this.kind();
    const base = this.baseName();
    let fams: Family[];
    if (kind === 'p' || kind === 's') fams = this.data.families(base).filter((f) => f.kind === kind);
    else if (kind === 'infl') fams = this.data.specialFamilies(base, this.infl());
    else if (kind === 'veiled') fams = this.data.specialFamilies(base, 'veiled');
    else if (kind === 'eldritch') fams = this.data.specialFamilies(base, 'eldritch').filter((f) => f.kind === this.side());
    else return [];
    // Prefixos sempre antes dos sufixos.
    return [...fams].sort((a, b) => (a.kind === b.kind ? 0 : a.kind === 'p' ? -1 : 1)).filter(
      (f) => !q || this.has(f.label, q) || f.tiers.some((t) => t.name.toLowerCase().includes(q) || this.affixName(t.name).toLowerCase().includes(q)),
    );
  });

  /** Busca no texto em inglês e, com a interface em português, no texto em PT. */
  private has(en: string, q: string): boolean {
    return en.toLowerCase().includes(q) || (this.gt.pt() && this.gt.text(en).toLowerCase().includes(q));
  }

  /** Nome do afixo: em PT o jogo muda o nome pelo gênero da base ("Viril/Viris"). */
  protected affixName(en: string): string {
    const pt = this.gt.pt() ? this.gt.affixPt(en) : [];
    return pt.length ? `${pt.join('/')} (${en})` : en;
  }

  constructor() {
    effect(() => {
      if (this.baseName()) void this.data.loadMods();
    });
  }

  protected pick(f: Family, i: number): void {
    const t = f.tiers[i];
    const kind = this.kind();
    if (kind === 'eldritch') this.picked.emit({ t: t.text, k: 'i', src: 'eldritch', side: f.kind === 's' ? 's' : 'p' });
    else if (kind === 'infl') this.picked.emit({ t: t.text, k: f.kind, src: 'influence', n: t.name, inf: this.infl() });
    else if (kind === 'veiled') this.picked.emit({ t: t.text, k: f.kind, src: 'veiled', n: t.name });
    else this.picked.emit({ t: t.text, k: f.kind, src: this.source(), n: t.name });
  }
}
