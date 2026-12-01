import { Component, computed, input } from '@angular/core';
import { FilterStyle, Rgba } from '../core/filter.service';

/** Cores aproximadas do feixe e do ícone do minimapa no jogo. */
export const GAME_COLORS: Record<string, string> = {
  Red: '#e2483c',
  Green: '#4fc75a',
  Blue: '#4a8cff',
  Brown: '#a8653a',
  White: '#f2f2f2',
  Yellow: '#ece24a',
  Cyan: '#45dfe3',
  Grey: '#9a9a9a',
  Orange: '#f59a35',
  Pink: '#f36cc4',
  Purple: '#a35af0',
};

export const ICON_GLYPHS: Record<string, string> = {
  Circle: '●',
  Diamond: '◆',
  Hexagon: '⬢',
  Square: '■',
  Star: '★',
  Triangle: '▲',
  Cross: '✚',
  Moon: '☾',
  Raindrop: '⬮',
  Kite: '⬥',
  Pentagon: '⬟',
  UpsideDownHouse: '⯆',
};

const rgba = (c: Rgba | null): string | null => (c ? `rgba(${c[0]}, ${c[1]}, ${c[2]}, ${(c[3] / 255).toFixed(3)})` : null);

/** Prévia de como o nome do item aparece no chão. */
@Component({
  selector: 'app-item-preview',
  template: `
    <span
      class="label"
      [class.hidden]="hidden()"
      [style.color]="text()"
      [style.background-color]="bg()"
      [style.border-color]="border()"
      [style.font-size]="fontSize()"
    >
      @if (beam(); as b) {
        <span class="beam" [style.background]="b" [class.temp]="style().effect?.temp"></span>
      }
      <span class="name">{{ name() }}</span>
      @if (icon(); as i) {
        <span class="map-icon" [style.color]="i.color" [style.font-size]="i.size">{{ i.glyph }}</span>
      }
    </span>
  `,
  styles: `
    :host {
      display: inline-flex;
      max-width: 100%;
    }
    .label {
      display: inline-flex;
      align-items: center;
      gap: 0.4em;
      max-width: 100%;
      padding: 0.12em 0.55em;
      border: 2px solid transparent;
      font-family: var(--font-title);
      line-height: 1.25;
      white-space: nowrap;
    }
    .name {
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .hidden {
      opacity: 0.4;
      text-decoration: line-through;
    }
    .beam {
      width: 3px;
      align-self: stretch;
      border-radius: 2px;
      box-shadow: 0 0 6px currentColor;
    }
    .beam.temp {
      opacity: 0.55;
    }
    .map-icon {
      line-height: 1;
    }
  `,
})
export class ItemPreview {
  readonly style = input.required<FilterStyle>();
  readonly name = input('');
  readonly hidden = input(false);
  /** Prévia menor (botões de estilo pronto). */
  readonly small = input(false);

  protected readonly text = computed(() => rgba(this.style().textColor) ?? '#c8c8c8');
  protected readonly bg = computed(() => rgba(this.style().backgroundColor) ?? 'rgba(0, 0, 0, 0.8)');
  protected readonly border = computed(() => rgba(this.style().borderColor) ?? 'transparent');
  /** Tamanho do jogo (1–45, padrão 32) relativo ao token de corpo de texto. */
  protected readonly fontSize = computed(() => `calc(var(${this.small() ? '--fs-xs' : '--fs-md'}) * ${(this.style().fontSize ?? 32) / 32})`);
  protected readonly beam = computed(() => {
    const e = this.style().effect;
    return e && e.color !== 'None' ? (GAME_COLORS[e.color] ?? null) : null;
  });
  protected readonly icon = computed(() => {
    const i = this.style().icon;
    if (!i || i.size < 0) return null;
    return { glyph: ICON_GLYPHS[i.shape] ?? '●', color: GAME_COLORS[i.color] ?? '#fff', size: ['1.15em', '0.95em', '0.75em'][i.size] ?? '1em' };
  });
}
