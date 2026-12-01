import { Injectable, effect, signal } from '@angular/core';

/** De onde veio o regex: um dos geradores (dá para reabrir e ajustar) ou digitado à mão. */
export type FavKind = 'maps' | 'items' | 'custom';

export interface Favorite {
  id: string;
  name: string;
  kind: FavKind;
  /** A busca pronta para colar no jogo. */
  text: string;
  /** Escolhas do gerador (para reabrir e editar). Vazio em "custom". */
  state: unknown;
  created: number;
  updated: number;
}

const STORE_KEY = 'ec.regexFavorites';

/**
 * Regex favoritos, guardados no app (armazenamento local do Exile Toolbox, não vai para lugar nenhum).
 * Também guarda qual favorito está sendo editado num gerador.
 */
@Injectable({ providedIn: 'root' })
export class FavoritesService {
  readonly list = signal<Favorite[]>(this.restore());
  /** Favorito aberto num gerador: "Salvar alterações" atualiza ele. */
  readonly editing = signal<{ id: string; kind: FavKind } | null>(null);
  /** Favorito que um gerador deve carregar ao abrir. */
  private pending: Favorite | null = null;

  constructor() {
    effect(() => localStorage.setItem(STORE_KEY, JSON.stringify(this.list())));
  }

  get(id: string): Favorite | undefined {
    return this.list().find((f) => f.id === id);
  }

  add(name: string, kind: FavKind, text: string, state: unknown): Favorite {
    const now = Date.now();
    const fav: Favorite = { id: `${now.toString(36)}${Math.random().toString(36).slice(2, 7)}`, name: name.trim(), kind, text, state: clone(state), created: now, updated: now };
    this.list.update((l) => [fav, ...l]);
    return fav;
  }

  update(id: string, patch: Partial<Pick<Favorite, 'name' | 'text' | 'state'>>): void {
    this.list.update((l) => l.map((f) => (f.id === id ? { ...f, ...patch, ...(patch.state !== undefined ? { state: clone(patch.state) } : {}), updated: Date.now() } : f)));
  }

  remove(id: string): void {
    this.list.update((l) => l.filter((f) => f.id !== id));
    if (this.editing()?.id === id) this.editing.set(null);
  }

  /** Pede para o gerador do tipo do favorito carregar as escolhas dele. */
  openInGenerator(fav: Favorite): void {
    this.pending = fav;
    this.editing.set({ id: fav.id, kind: fav.kind });
  }

  /** O gerador chama ao abrir: devolve as escolhas a carregar, se forem do tipo dele. */
  takePending(kind: FavKind): unknown | null {
    const p = this.pending;
    if (!p || p.kind !== kind) return null;
    this.pending = null;
    return clone(p.state);
  }

  stopEditing(): void {
    this.editing.set(null);
  }

  private restore(): Favorite[] {
    try {
      const raw = JSON.parse(localStorage.getItem(STORE_KEY) ?? '[]');
      return Array.isArray(raw) ? raw.filter((f) => f && typeof f.id === 'string' && typeof f.text === 'string') : [];
    } catch {
      return [];
    }
  }
}

const clone = <T>(v: T): T => (v === undefined || v === null ? v : JSON.parse(JSON.stringify(v)));
