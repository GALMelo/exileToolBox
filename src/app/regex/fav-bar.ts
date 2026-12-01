import { Component, computed, inject, input, signal } from '@angular/core';
import { I18n } from '../i18n/i18n.service';
import { FavKind, FavoritesService } from './favorites.service';

/**
 * Barra de favoritos dos geradores: "★ Favoritar" (pede um nome) e, quando o gerador abriu um favorito,
 * "Salvar alterações" / "Salvar como novo" / "Parar de editar".
 */
@Component({
  selector: 'app-fav-bar',
  template: `
    @if (naming()) {
      <span class="naming">
        <input
          #nameInput
          [value]="name()"
          (input)="name.set($any($event.target).value)"
          (keydown.enter)="confirm()"
          (keydown.escape)="naming.set(false)"
          [placeholder]="i18n.t('fav.namePh')"
          maxlength="60"
          spellcheck="false"
        />
        <button class="btn" (click)="confirm()" [disabled]="!name().trim()">{{ i18n.t('fav.save') }}</button>
        <button class="btn ghost" (click)="naming.set(false)">{{ i18n.t('flt.cancel') }}</button>
      </span>
    } @else if (editingFav(); as f) {
      <span class="editing">
        <span class="label">{{ i18n.t('fav.editing', { name: f.name }) }}</span>
        <button class="btn" (click)="saveChanges()" [disabled]="!text() || unchanged()">{{ i18n.t('fav.saveChanges') }}</button>
        <button class="btn ghost" (click)="startNaming()" [disabled]="!text()">{{ i18n.t('fav.saveAsNew') }}</button>
        <button class="btn ghost" (click)="favs.stopEditing()">{{ i18n.t('fav.stopEditing') }}</button>
      </span>
    } @else {
      <button class="btn ghost star" (click)="startNaming()" [disabled]="!text()">★ {{ i18n.t('fav.add') }}</button>
    }
    @if (msg()) {
      <span class="msg">{{ msg() }}</span>
    }
  `,
  styles: `
    :host {
      display: contents;
    }
    .naming,
    .editing {
      display: inline-flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 0.4rem;
    }
    .label {
      color: var(--accent-2);
      font-size: var(--fs-sm);
    }
    input {
      width: 14rem;
      background: var(--bg-2);
      border: 1px solid var(--accent);
      border-radius: var(--radius-sm);
      padding: 0.35rem 0.55rem;
      outline: none;
    }
    .btn {
      background: var(--accent-dim);
      border: 1px solid var(--accent);
      border-radius: var(--radius-sm);
      padding: 0.42rem 1rem;
      color: var(--title);
      white-space: nowrap;
    }
    .btn:hover:not(:disabled) {
      background: var(--accent);
    }
    .btn:disabled {
      opacity: 0.45;
      cursor: default;
    }
    .btn.ghost {
      background: transparent;
      border-color: var(--line-2);
      color: var(--text-2);
    }
    .btn.ghost:hover:not(:disabled) {
      border-color: var(--accent);
    }
    .star:not(:disabled) {
      color: var(--accent-2);
    }
    .msg {
      color: var(--ok);
      font-size: var(--fs-sm);
    }
  `,
})
export class FavBar {
  protected readonly i18n = inject(I18n);
  protected readonly favs = inject(FavoritesService);

  readonly kind = input.required<FavKind>();
  readonly text = input('');
  readonly state = input<unknown>(null);
  /** Nome sugerido ao favoritar. */
  readonly suggestion = input('');

  protected readonly naming = signal(false);
  protected readonly name = signal('');
  protected readonly msg = signal('');

  protected readonly editingFav = computed(() => {
    const e = this.favs.editing();
    return e && e.kind === this.kind() ? (this.favs.list().find((f) => f.id === e.id) ?? null) : null;
  });

  protected readonly unchanged = computed(() => {
    const f = this.editingFav();
    return !!f && f.text === this.text() && JSON.stringify(f.state) === JSON.stringify(this.state());
  });

  protected startNaming(): void {
    this.name.set(this.suggestion());
    this.naming.set(true);
    setTimeout(() => document.querySelector<HTMLInputElement>('app-fav-bar input')?.select());
  }

  protected confirm(): void {
    const n = this.name().trim();
    if (!n || !this.text()) return;
    const fav = this.favs.add(n, this.kind(), this.text(), this.state());
    this.favs.editing.set({ id: fav.id, kind: fav.kind });
    this.naming.set(false);
    this.flash(this.i18n.t('fav.saved', { name: n }));
  }

  protected saveChanges(): void {
    const f = this.editingFav();
    if (!f) return;
    this.favs.update(f.id, { text: this.text(), state: this.state() });
    this.flash(this.i18n.t('fav.updated', { name: f.name }));
  }

  private flash(m: string): void {
    this.msg.set(m);
    setTimeout(() => this.msg() === m && this.msg.set(''), 2500);
  }
}
