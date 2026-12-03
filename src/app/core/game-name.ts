import { Component, computed, inject, input } from '@angular/core';
import { GameText } from './game-text.service';

/**
 * Nome do jogo para a tela: com a interface em português, o nome oficial em PT e o inglês menor embaixo
 * (o jogador reconhece pelos dois); em inglês, só o nome do jogo.
 */
@Component({
  selector: 'app-gname',
  template: `
    @if (pt(); as p) {
      <span class="pt">{{ p }}</span>
      <small class="en">{{ en() }}</small>
    } @else {
      {{ en() }}
    }
  `,
  styles: `
    :host {
      display: inline-flex;
      flex-direction: column;
      line-height: 1.15;
      min-width: 0;
    }
    :host(.inline) {
      flex-direction: row;
      align-items: baseline;
      flex-wrap: wrap;
      gap: 0 0.4rem;
    }
    .en {
      font-size: var(--fs-xs);
      font-weight: 400;
      color: var(--muted);
    }
  `,
})
export class GameName {
  private readonly gt = inject(GameText);
  readonly en = input.required<string>();
  protected readonly pt = computed(() => {
    const p = this.gt.name(this.en());
    return p && p !== this.en() ? p : null;
  });
}
