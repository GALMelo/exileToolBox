import { Component, computed, inject, output, signal } from '@angular/core';
import { I18n } from '../i18n/i18n.service';
import { SEARCH_LIMIT } from './map-mods';
import { Favorite, FavKind, FavoritesService } from './favorites.service';

/** Tela inicial da aba Regex: os regex favoritos (copiar, editar, abrir no gerador, excluir). */
@Component({
  selector: 'app-regex-favorites',
  templateUrl: './favorites.html',
  styleUrl: './favorites.scss',
})
export class RegexFavorites {
  protected readonly i18n = inject(I18n);
  protected readonly favs = inject(FavoritesService);
  protected readonly limit = SEARCH_LIMIT;

  /** Pede para a aba Regex trocar para o gerador (o favorito já foi preparado no serviço). */
  readonly openGenerator = output<FavKind>();

  protected readonly query = signal('');
  protected readonly filter = signal<'all' | FavKind>('all');
  protected readonly filters: ('all' | FavKind)[] = ['all', 'maps', 'items', 'custom'];
  /** Favorito em edição na própria lista (nome e texto). */
  protected readonly editId = signal<string | null>(null);
  protected readonly editName = signal('');
  protected readonly editText = signal('');
  /** Favorito esperando confirmação de exclusão. */
  protected readonly confirmId = signal<string | null>(null);
  /** Novo regex digitado à mão. */
  protected readonly adding = signal(false);
  protected readonly toast = signal('');

  protected readonly rows = computed(() => {
    const q = this.query().trim().toLowerCase();
    const f = this.filter();
    return this.favs
      .list()
      .filter((x) => (f === 'all' || x.kind === f) && (!q || x.name.toLowerCase().includes(q) || x.text.toLowerCase().includes(q)));
  });

  protected count(k: 'all' | FavKind): number {
    const l = this.favs.list();
    return k === 'all' ? l.length : l.filter((x) => x.kind === k).length;
  }

  protected async copy(f: Favorite): Promise<void> {
    try {
      await navigator.clipboard.writeText(f.text);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = f.text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
    }
    this.flash(this.i18n.t('fav.copied', { name: f.name }));
  }

  protected startEdit(f: Favorite): void {
    this.adding.set(false);
    this.confirmId.set(null);
    this.editId.set(f.id);
    this.editName.set(f.name);
    this.editText.set(f.text);
  }

  protected startAdd(): void {
    this.editId.set(null);
    this.confirmId.set(null);
    this.editName.set('');
    this.editText.set('');
    this.adding.set(true);
  }

  protected cancelEdit(): void {
    this.editId.set(null);
    this.adding.set(false);
  }

  protected saveEdit(): void {
    const name = this.editName().trim();
    const text = this.editText().trim();
    if (!name || !text) return;
    if (this.adding()) {
      this.favs.add(name, 'custom', text, null);
      this.flash(this.i18n.t('fav.saved', { name }));
    } else if (this.editId()) {
      this.favs.update(this.editId()!, { name, text });
      this.flash(this.i18n.t('fav.updated', { name }));
    }
    this.cancelEdit();
  }

  protected open(f: Favorite): void {
    this.favs.openInGenerator(f);
    this.openGenerator.emit(f.kind);
  }

  protected remove(f: Favorite): void {
    this.favs.remove(f.id);
    this.confirmId.set(null);
    this.flash(this.i18n.t('fav.removed', { name: f.name }));
  }

  protected kindLabel(k: FavKind): string {
    return this.i18n.t(k === 'maps' ? 'rx.tab.maps' : k === 'items' ? 'rx.tab.items' : 'fav.kind.custom');
  }

  protected filterLabel(k: 'all' | FavKind): string {
    return k === 'all' ? this.i18n.t('rx.f.all') : this.kindLabel(k);
  }

  protected date(ms: number): string {
    return new Date(ms).toLocaleString(this.i18n.lang(), { dateStyle: 'short', timeStyle: 'short' });
  }

  private flash(m: string): void {
    this.toast.set(m);
    setTimeout(() => this.toast() === m && this.toast.set(''), 2500);
  }
}
