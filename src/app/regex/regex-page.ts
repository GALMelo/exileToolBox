import { Component, inject, signal } from '@angular/core';
import { I18n } from '../i18n/i18n.service';
import { RegexFavorites } from './favorites';
import { FavKind, FavoritesService } from './favorites.service';
import { ItemRegex } from './item-regex';
import { MapRegex } from './map-regex';

type RegexView = 'favorites' | 'maps' | 'items';

/** Aba Regex: começa nos favoritos; geradores de mapas e itens nas outras abas. */
@Component({
  selector: 'app-regex-page',
  imports: [RegexFavorites, MapRegex, ItemRegex],
  template: `
    <section class="page">
      <header class="head">
        <div>
          <h1>{{ i18n.t('rx.title') }}</h1>
          <p class="sub">{{ i18n.t('rx.subtitle') }}</p>
        </div>
        <nav class="subtabs">
          <button [class.on]="view() === 'favorites'" (click)="go('favorites')">
            ★ {{ i18n.t('fav.tab') }} <span class="n">{{ favs.list().length }}</span>
          </button>
          <button [class.on]="view() === 'maps'" (click)="go('maps')">{{ i18n.t('rx.tab.maps') }}</button>
          <button [class.on]="view() === 'items'" (click)="go('items')">{{ i18n.t('rx.tab.items') }}</button>
        </nav>
      </header>
      @switch (view()) {
        @case ('favorites') {
          <app-regex-favorites (openGenerator)="openFrom($event)" />
        }
        @case ('maps') {
          <app-map-regex />
        }
        @case ('items') {
          <app-item-regex />
        }
      }
    </section>
  `,
  styles: `
    :host {
      display: block;
      height: 100%;
    }
    .page {
      display: flex;
      flex-direction: column;
      height: 100%;
      padding: 1.2rem var(--page-x) 0.8rem;
      gap: 0.8rem;
    }
    .head {
      display: flex;
      flex-wrap: wrap;
      align-items: flex-end;
      justify-content: space-between;
      gap: 1rem;
    }
    h1 {
      font-family: var(--font-title);
      font-size: var(--fs-2xl);
      color: var(--title);
    }
    .sub {
      margin: 0.2rem 0 0;
      color: var(--muted);
      font-size: var(--fs-sm);
    }
    .subtabs {
      display: flex;
      gap: 0.5rem;
    }
    .subtabs button {
      min-width: 8.5rem;
      background: var(--bg-2);
      border: 1px solid var(--line-2);
      border-radius: 10px;
      padding: 0.6rem 1.4rem;
      color: var(--text-2);
      font-family: var(--font-title);
      font-size: var(--fs-md);
      letter-spacing: 0.04em;
    }
    .subtabs button:hover {
      border-color: var(--accent-dim);
      color: var(--title);
    }
    .subtabs button.on {
      border-color: var(--accent);
      background: var(--panel-2);
      color: var(--accent-2);
    }
    .n {
      margin-left: 0.3rem;
      color: var(--muted);
      font-family: var(--font-body);
      font-size: var(--fs-sm);
    }
    app-regex-favorites,
    app-map-regex,
    app-item-regex {
      flex: 1;
      min-height: 0;
    }
  `,
})
export class RegexPage {
  protected readonly i18n = inject(I18n);
  protected readonly favs = inject(FavoritesService);
  /** Sempre começa nos favoritos. */
  protected readonly view = signal<RegexView>('favorites');

  /** Trocar de aba pelos botões encerra a edição de um favorito (evita salvar por cima sem querer). */
  protected go(v: RegexView): void {
    if (v !== this.view()) this.favs.stopEditing();
    this.view.set(v);
  }

  /** "Abrir no gerador" a partir de um favorito. */
  protected openFrom(kind: FavKind): void {
    if (kind === 'maps' || kind === 'items') this.view.set(kind);
  }
}
