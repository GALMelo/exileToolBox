import { Injectable, effect, signal } from '@angular/core';
import { invoke } from '@tauri-apps/api/core';

export interface TradeLink {
  id: string;
  name: string;
  url: string;
}

export interface TradeGroup {
  id: string;
  name: string;
  links: TradeLink[];
  /** Aberto (mostrando os links) ou recolhido. */
  open: boolean;
}

const STORE_KEY = 'ec.tradeGroups';
const MAX_NAME = 60;

const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

/**
 * Grupos de links do trade oficial (ex.: "Build X" com o link da arma e o do amuleto), guardados no app.
 * O Rust só abre links do trade do PoE1 (https em pathofexile.com, caminho /trade/); a mesma regra é
 * conferida aqui para avisar o jogador na hora de salvar.
 */
@Injectable({ providedIn: 'root' })
export class TradeLinksService {
  readonly groups = signal<TradeGroup[]>(this.restore());

  constructor() {
    effect(() => localStorage.setItem(STORE_KEY, JSON.stringify(this.groups())));
  }

  /** Link colado → endereço completo (aceita sem "https://"), ou null se não for do trade do PoE1. */
  static normalize(raw: string): string | null {
    let s = raw.trim();
    if (!s) return null;
    if (!/^[a-z]+:\/\//i.test(s)) s = 'https://' + s;
    let u: URL;
    try {
      u = new URL(s);
    } catch {
      return null;
    }
    const host = u.hostname.toLowerCase();
    const hostOk = host === 'pathofexile.com' || host.endsWith('.pathofexile.com');
    if (u.protocol !== 'https:' || !hostOk || !u.pathname.startsWith('/trade/') || u.username || u.port) return null;
    return u.toString();
  }

  /** Liga e tipo do link, para mostrar na lista ("Covens", "search"/"exchange"). */
  static describe(url: string): { league: string; kind: string } {
    try {
      const parts = new URL(url).pathname.split('/').filter(Boolean); // trade, search, <liga>, <id>
      return { kind: parts[1] ?? '', league: decodeURIComponent(parts[2] ?? '') };
    } catch {
      return { kind: '', league: '' };
    }
  }

  // ---------------------------------------------------------------- grupos

  addGroup(name: string): TradeGroup {
    const g: TradeGroup = { id: newId(), name: name.trim().slice(0, MAX_NAME), links: [], open: true };
    this.groups.update((l) => [...l, g]);
    return g;
  }

  renameGroup(id: string, name: string): void {
    this.patchGroup(id, (g) => ({ ...g, name: name.trim().slice(0, MAX_NAME) || g.name }));
  }

  toggleGroup(id: string): void {
    this.patchGroup(id, (g) => ({ ...g, open: !g.open }));
  }

  removeGroup(id: string): void {
    this.groups.update((l) => l.filter((g) => g.id !== id));
  }

  moveGroup(id: string, delta: -1 | 1): void {
    this.groups.update((l) => swap(l, l.findIndex((g) => g.id === id), delta));
  }

  // ---------------------------------------------------------------- links

  /** Adiciona um link; devolve false se o endereço não for do trade do PoE1. */
  addLink(groupId: string, name: string, url: string): boolean {
    const u = TradeLinksService.normalize(url);
    if (!u) return false;
    this.patchGroup(groupId, (g) => ({
      ...g,
      links: [...g.links, { id: newId(), name: name.trim().slice(0, MAX_NAME) || `Link ${g.links.length + 1}`, url: u }],
    }));
    return true;
  }

  updateLink(groupId: string, linkId: string, name: string, url: string): boolean {
    const u = TradeLinksService.normalize(url);
    if (!u) return false;
    this.patchGroup(groupId, (g) => ({
      ...g,
      links: g.links.map((k) => (k.id === linkId ? { ...k, name: name.trim().slice(0, MAX_NAME) || k.name, url: u } : k)),
    }));
    return true;
  }

  removeLink(groupId: string, linkId: string): void {
    this.patchGroup(groupId, (g) => ({ ...g, links: g.links.filter((k) => k.id !== linkId) }));
  }

  moveLink(groupId: string, linkId: string, delta: -1 | 1): void {
    this.patchGroup(groupId, (g) => ({ ...g, links: swap(g.links, g.links.findIndex((k) => k.id === linkId), delta) }));
  }

  /** Abre no navegador (o Rust confere de novo se é o trade oficial). */
  open(url: string): Promise<void> {
    return invoke('trade_open_link', { url });
  }

  private patchGroup(id: string, fn: (g: TradeGroup) => TradeGroup): void {
    this.groups.update((l) => l.map((g) => (g.id === id ? fn(g) : g)));
  }

  private restore(): TradeGroup[] {
    try {
      const raw = JSON.parse(localStorage.getItem(STORE_KEY) ?? '[]');
      if (!Array.isArray(raw)) return [];
      return raw
        .filter((g) => g && typeof g.id === 'string' && typeof g.name === 'string' && Array.isArray(g.links))
        .map((g) => ({
          id: g.id,
          name: g.name,
          open: g.open !== false,
          links: g.links
            .filter((k: TradeLink) => k && typeof k.url === 'string' && TradeLinksService.normalize(k.url))
            .map((k: TradeLink) => ({ id: String(k.id), name: String(k.name ?? ''), url: k.url })),
        }));
    } catch {
      return [];
    }
  }
}

function swap<T>(list: T[], i: number, delta: number): T[] {
  const j = i + delta;
  if (i < 0 || j < 0 || j >= list.length) return list;
  const next = [...list];
  [next[i], next[j]] = [next[j], next[i]];
  return next;
}
