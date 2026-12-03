import { Injectable, computed, effect, signal } from '@angular/core';

export type TabId = 'economy' | 'regex' | 'filters' | 'trade' | 'craft';

export interface TabConfig {
  id: TabId;
  enabled: boolean;
}

/** Ordem padrão das abas do menu de cima. */
export const DEFAULT_TABS: TabConfig[] = [
  { id: 'economy', enabled: true },
  { id: 'regex', enabled: true },
  { id: 'filters', enabled: true },
  { id: 'trade', enabled: true },
  { id: 'craft', enabled: true },
];

const STORE_KEY = 'ec.tabs';

/** Ordem e ligar/desligar das abas (definidos pelo jogador em Configurações). */
@Injectable({ providedIn: 'root' })
export class TabsService {
  readonly tabs = signal<TabConfig[]>(this.restore());
  readonly enabled = computed(() => this.tabs().filter((t) => t.enabled).map((t) => t.id));

  constructor() {
    effect(() => localStorage.setItem(STORE_KEY, JSON.stringify(this.tabs())));
  }

  isEnabled(id: TabId): boolean {
    return this.enabled().includes(id);
  }

  /** Liga/desliga; pelo menos uma aba fica sempre ligada. */
  setEnabled(id: TabId, on: boolean): void {
    if (!on && this.enabled().length <= 1 && this.isEnabled(id)) return;
    this.tabs.update((l) => l.map((t) => (t.id === id ? { ...t, enabled: on } : t)));
  }

  move(id: TabId, delta: -1 | 1): void {
    this.tabs.update((l) => {
      const i = l.findIndex((t) => t.id === id);
      const j = i + delta;
      if (i < 0 || j < 0 || j >= l.length) return l;
      const next = [...l];
      [next[i], next[j]] = [next[j], next[i]];
      return next;
    });
  }

  reset(): void {
    this.tabs.set(DEFAULT_TABS.map((t) => ({ ...t })));
  }

  /** Lê o que foi salvo; abas novas entram no fim, ids desconhecidos saem. */
  private restore(): TabConfig[] {
    try {
      const raw = JSON.parse(localStorage.getItem(STORE_KEY) ?? 'null');
      if (!Array.isArray(raw)) return DEFAULT_TABS.map((t) => ({ ...t }));
      const known = new Set(DEFAULT_TABS.map((t) => t.id));
      const list: TabConfig[] = raw
        .filter((t) => t && known.has(t.id))
        .map((t) => ({ id: t.id as TabId, enabled: t.enabled !== false }));
      for (const d of DEFAULT_TABS) if (!list.some((t) => t.id === d.id)) list.push({ ...d });
      if (!list.some((t) => t.enabled)) list[0].enabled = true;
      return list;
    } catch {
      return DEFAULT_TABS.map((t) => ({ ...t }));
    }
  }
}
