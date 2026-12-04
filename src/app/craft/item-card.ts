import { Component, computed, inject, input } from '@angular/core';
import { GameText } from '../core/game-text.service';
import { I18n } from '../i18n/i18n.service';
import { CraftDataService } from './craft-data.service';
import { INFLUENCES } from '../regex/item-mods';
import { ParsedItem, parseItemText } from './item-text';

/**
 * Cartão de item no estilo da dica do jogo: a partir do texto copiado (Ctrl+C / "Copy item" do trade)
 * ou, sem texto, só a base escolhida. As cores de raridade e de mod imitam o jogo de propósito
 * (como a prévia dos filtros), por isso usam variáveis locais com valores fixos.
 */
@Component({
  selector: 'app-item-card',
  template: `
    @let it = item();
    <div class="card" [class]="'card ' + rarityClass()">
      <div class="top">
        @if (icon()) {
          <img [src]="icon()" alt="" loading="lazy" />
        }
        <div class="names">
          @if (it?.name) {
            <span class="name">{{ it!.name }}</span>
          }
          <span class="type">{{ gt.label(it?.typeLine || baseName()) }}</span>
          @if (it?.base && it!.base !== it!.typeLine) {
            <span class="base-hint">{{ gt.label(it!.base) }}</span>
          }
        </div>
      </div>
      @if (it) {
        @if (it.props.length || it.quality) {
          <div class="sec props">
            @if (it.quality) {
              <span>{{ i18n.t('cg.quality') }}: <b class="aug">+{{ it.quality }}%</b></span>
            }
            @for (p of it.props; track $index) {
              <span>{{ p }}</span>
            }
          </div>
        }
        @if (it.sockets || it.itemLevel) {
          <div class="sec props">
            @if (it.sockets) {
              <span>{{ i18n.t('cg.sockets') }}: {{ it.sockets }}</span>
            }
            @if (it.itemLevel) {
              <span>{{ i18n.t('cg.itemLevel') }}: {{ it.itemLevel }}</span>
            }
          </div>
        }
        @if (implicits().length) {
          <div class="sec mods">
            @for (m of implicits(); track $index) {
              @let tag = m.tag ?? '';
              <span [class]="'mod ' + m.kind + (m.isNew ? ' new' : '')" [title]="gt.pt() ? m.text : ''">{{ gt.text(m.text) }}@if (tag) {<em class="tag">{{ tag }}</em>}</span>
            }
          </div>
        }
        @if (explicits().length) {
          <div class="sec mods">
            @for (m of explicits(); track $index) {
              @let tag = m.tag ?? (m.kind !== 'explicit' ? m.kind : '');
              <span [class]="'mod ' + m.kind + (m.isNew ? ' new' : '')" [title]="gt.pt() ? m.text : ''">{{ gt.text(m.text) }}@if (tag) {<em class="tag">{{ tag }}</em>}</span>
            }
          </div>
        }
        @if (it.flags.length || it.influences?.length) {
          <div class="sec flags">
            @for (f of influenceNames(); track f) {
              <span class="infl">{{ f }}</span>
            }
            @for (f of it.flags; track f) {
              <span>{{ f }}</span>
            }
          </div>
        }
      }
    </div>
  `,
  styles: `
    :host {
      display: block;
      /* cores do jogo (fixas de propósito, como a prévia do filtro) */
      --rar-normal: #c8c8c8;
      --rar-magic: #8888ff;
      --rar-rare: #ffff77;
      --rar-unique: #af6025;
      --mod-blue: #8888ff;
      --mod-fractured: #a29162;
      --mod-crafted: #b4b4ff;
      --mod-enchant: #b4b4ff;
    }
    .card {
      display: flex;
      flex-direction: column;
      border: 1px solid var(--line-2);
      border-radius: var(--radius-sm);
      background: #0c0c0c;
      color: #c8c8c8;
      font-size: var(--fs-sm);
      max-width: 30rem;
      overflow: hidden;
    }
    .top {
      display: flex;
      align-items: center;
      gap: 0.6rem;
      padding: 0.5rem 0.7rem;
      border-bottom: 1px solid #2a2a2a;
    }
    img {
      width: 3rem;
      height: 3rem;
      object-fit: contain;
      flex: none;
    }
    .names {
      display: flex;
      flex-direction: column;
      text-align: center;
      flex: 1;
    }
    .name,
    .type {
      font-size: var(--fs-md);
      font-weight: 600;
    }
    .base-hint {
      color: #7f7f7f;
      font-size: var(--fs-xs);
    }
    .normal .names { color: var(--rar-normal); }
    .magic .names { color: var(--rar-magic); }
    .rare .names { color: var(--rar-rare); }
    .unique .names { color: var(--rar-unique); }
    .sec {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 0.1rem;
      padding: 0.4rem 0.7rem;
      text-align: center;
    }
    .sec + .sec {
      border-top: 1px solid #2a2a2a;
    }
    .props {
      color: #7f7f7f;
    }
    .mod {
      color: var(--mod-blue);
      /* mods de duas linhas (ex.: dano físico + precisão) ficam em duas linhas, como no jogo */
      white-space: pre-line;
    }
    .mod em {
      font-style: normal;
      font-size: var(--fs-xs);
      opacity: 0.75;
    }
    .mod .tag {
      margin-left: 0.35rem;
      padding: 0 0.3rem;
      border: 1px solid currentColor;
      border-radius: 999px;
    }
    .mod.new {
      background: rgba(255, 255, 255, 0.07);
      border-radius: 4px;
      padding: 0 0.3rem;
    }
    .mod.fractured { color: var(--mod-fractured); }
    .mod.crafted { color: var(--mod-crafted); }
    .mod.enchant { color: var(--mod-enchant); }
    .mod.implicit { color: var(--mod-blue); }
    .flags {
      color: #d20000;
    }
    .flags .infl,
    .props .aug {
      color: var(--mod-blue);
      font-weight: inherit;
    }
  `,
})
export class ItemCard {
  protected readonly i18n = inject(I18n);
  protected readonly gt = inject(GameText);
  private readonly data = inject(CraftDataService);

  /** Texto copiado do jogo/trade (opcional). */
  readonly text = input('');
  /** Base, quando não há texto. */
  readonly baseName = input('');
  /** Item já montado (estado do guia); tem prioridade sobre o texto. */
  readonly parsed = input<ParsedItem | null>(null);

  protected readonly item = computed<ParsedItem | null>(
    () => this.parsed() ?? (this.text().trim() ? parseItemText(this.text(), this.data.baseNames()) : null),
  );

  protected readonly icon = computed(() => {
    const b = this.data.base(this.item()?.base || this.baseName());
    return b ? this.data.icon(b.i) : '';
  });

  /** Influências escolhidas no guia, como o jogo escreve ("Shaper Item" / "Item do Criador"). */
  protected readonly influenceNames = computed(() =>
    (this.item()?.influences ?? []).map((k) => {
      const x = INFLUENCES.find((i) => i.key === k);
      return !x ? k : this.gt.pt() ? `Item do ${x.pt}` : `${x.label} Item`;
    }),
  );

  protected readonly rarityClass = computed(() => (this.item()?.rarity || 'Normal').toLowerCase());

  /** Implícitos e encantamentos ficam numa seção própria, em cima (como no jogo). */
  protected readonly implicits = computed(() => this.item()?.mods.filter((m) => m.kind === 'implicit' || m.kind === 'enchant') ?? []);
  protected readonly explicits = computed(() => this.item()?.mods.filter((m) => m.kind !== 'implicit' && m.kind !== 'enchant') ?? []);
}
