import { Injectable, effect, signal } from '@angular/core';
import { INFLUENCES } from '../regex/item-mods';
import { ItemState, MOD_SOURCES, ModSource, StateRarity } from './item-state';

/** Método de craft escolhido num passo (aponta para o catálogo: grupo + nome). */
export interface MethodRef {
  g: string;
  n: string;
}

export interface GuideStep {
  id: string;
  title: string;
  methods: MethodRef[];
  notes: string;
  /** Item depois deste passo: texto copiado do jogo/trade (opcional, modo antigo). */
  item: string;
  /** Estado do item depois deste passo (montado no editor). Sem ele, o passo herda o item do anterior. */
  st?: ItemState;
}

export interface GuideBase {
  /** Classe do item (ex.: "Two Hand Axe"). */
  cls: string;
  /** Base (ex.: "Vaal Axe"). */
  name: string;
  /** Atributo da armadura (str, dex, int, str_dex...), se tiver. */
  attr: string;
  /** Item inicial importado do jogo/trade (texto), se o guia começou assim. */
  item: string;
  /** Escolhidos no assistente: qualidade (0-30), nível do item (1-100) e até 2 influências (chaves de INFLUENCES). */
  q?: number;
  il?: number;
  inf?: string[];
  /** Item inicial montado a partir da base (implícitos). Vale quando não há item colado. */
  st?: ItemState;
}

export interface CraftGuide {
  v: 1;
  id: string;
  title: string;
  /** Introdução: objetivo, custo aproximado, dicas. */
  notes: string;
  base: GuideBase;
  steps: GuideStep[];
  /** O autor clicou em "Finalizar guia": o guia mostra a página do item final. */
  done?: boolean;
  created: number;
  updated: number;
}

const STORE_KEY = 'ec.craftGuides';
const CODE_PREFIX = 'ETG1.';
const MAX_TEXT = 20_000;
const MAX_STEPS = 100;

export const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

export function emptyStep(): GuideStep {
  return { id: newId(), title: '', methods: [], notes: '', item: '' };
}

/**
 * Guias de craft passo a passo, guardados no app (localStorage). Compartilhar = um código de texto
 * (JSON comprimido em base64) ou um arquivo .json; importar aceita os dois.
 */
@Injectable({ providedIn: 'root' })
export class GuidesService {
  readonly guides = signal<CraftGuide[]>(restore());

  constructor() {
    effect(() => localStorage.setItem(STORE_KEY, JSON.stringify(this.guides())));
  }

  get(id: string): CraftGuide | undefined {
    return this.guides().find((g) => g.id === id);
  }

  /** Cria ou atualiza. */
  save(g: CraftGuide): void {
    const clean = sanitize({ ...g, updated: Date.now() });
    if (!clean) return;
    this.guides.update((l) => (l.some((x) => x.id === clean.id) ? l.map((x) => (x.id === clean.id ? clean : x)) : [clean, ...l]));
  }

  remove(id: string): void {
    this.guides.update((l) => l.filter((g) => g.id !== id));
  }

  /** Código para compartilhar (cabe numa mensagem do Discord, por exemplo). */
  async exportCode(g: CraftGuide): Promise<string> {
    const bytes = new TextEncoder().encode(JSON.stringify(g));
    const zipped = await pipe(bytes, new CompressionStream('deflate-raw'));
    return CODE_PREFIX + toBase64Url(zipped);
  }

  exportJson(g: CraftGuide): string {
    return JSON.stringify(g, null, 2);
  }

  /**
   * Importa um código (ETG1....) ou um JSON. O guia importado ganha um id novo (não substitui o seu).
   * Devolve o guia salvo ou null se o texto não for um guia válido.
   */
  async importText(text: string): Promise<CraftGuide | null> {
    const t = text.trim();
    let raw: unknown;
    try {
      if (t.startsWith(CODE_PREFIX)) {
        const bytes = await pipe(fromBase64Url(t.slice(CODE_PREFIX.length)), new DecompressionStream('deflate-raw'));
        raw = JSON.parse(new TextDecoder().decode(bytes));
      } else {
        raw = JSON.parse(t);
      }
    } catch {
      return null;
    }
    const g = sanitize(raw);
    if (!g) return null;
    const imported = { ...g, id: newId(), created: Date.now(), updated: Date.now() };
    this.guides.update((l) => [imported, ...l]);
    return imported;
  }
}

function restore(): CraftGuide[] {
  try {
    const raw = JSON.parse(localStorage.getItem(STORE_KEY) ?? '[]');
    return Array.isArray(raw) ? (raw.map(sanitize).filter(Boolean) as CraftGuide[]) : [];
  } catch {
    return [];
  }
}

const str = (v: unknown, max = 200) => (typeof v === 'string' ? v.slice(0, max) : '');

/** Confere e limpa um guia vindo de fora (arquivo, código, localStorage). */
function sanitize(raw: unknown): CraftGuide | null {
  if (!raw || typeof raw !== 'object') return null;
  const r = raw as Record<string, unknown>;
  const b = (r['base'] ?? {}) as Record<string, unknown>;
  if (!str(b['name']) || !Array.isArray(r['steps'])) return null;
  const steps = (r['steps'] as unknown[]).slice(0, MAX_STEPS).map((s) => {
    const x = (s ?? {}) as Record<string, unknown>;
    const methods = Array.isArray(x['methods'])
      ? (x['methods'] as unknown[]).slice(0, 10).map((m) => {
          const y = (m ?? {}) as Record<string, unknown>;
          return { g: str(y['g'], 40), n: str(y['n'], 300) };
        }).filter((m) => m.g && m.n)
      : [];
    const st = sanitizeState(x['st']);
    return { id: str(x['id'], 40) || newId(), title: str(x['title'], 120), methods, notes: str(x['notes'], MAX_TEXT), item: str(x['item'], MAX_TEXT), ...(st ? { st } : {}) };
  });
  return {
    v: 1,
    id: str(r['id'], 40) || newId(),
    title: str(r['title'], 120),
    notes: str(r['notes'], MAX_TEXT),
    base: sanitizeBase(b),
    steps,
    ...(r['done'] === true ? { done: true } : {}),
    created: Number(r['created']) || Date.now(),
    updated: Number(r['updated']) || Date.now(),
  };
}

const INFL_KEYS = new Set<string>(INFLUENCES.map((x) => x.key));
const clampInt = (v: unknown, min: number, max: number) =>
  typeof v === 'number' && Number.isFinite(v) ? Math.min(max, Math.max(min, Math.round(v))) : undefined;

function sanitizeBase(b: Record<string, unknown>): GuideBase {
  const out: GuideBase = { cls: str(b['cls'], 60), name: str(b['name'], 120), attr: str(b['attr'], 20), item: str(b['item'], MAX_TEXT) };
  const q = clampInt(b['q'], 0, 30);
  const il = clampInt(b['il'], 1, 100);
  const inf = Array.isArray(b['inf']) ? [...new Set((b['inf'] as unknown[]).filter((x): x is string => typeof x === 'string' && INFL_KEYS.has(x)))].slice(0, 2) : [];
  const st = sanitizeState(b['st']);
  if (q) out.q = q;
  if (il) out.il = il;
  if (inf.length) out.inf = inf;
  if (st) out.st = st;
  return out;
}

const RARITIES: StateRarity[] = ['Normal', 'Magic', 'Rare'];

function sanitizeState(raw: unknown): ItemState | null {
  if (!raw || typeof raw !== 'object') return null;
  const r = raw as Record<string, unknown>;
  const mods = Array.isArray(r['mods'])
    ? (r['mods'] as unknown[]).slice(0, 40).map((m) => {
        const y = (m ?? {}) as Record<string, unknown>;
        const k = ['p', 's', 'i', 'x'].includes(y['k'] as string) ? (y['k'] as 'p' | 's' | 'i' | 'x') : 'x';
        const src = (MOD_SOURCES as readonly string[]).includes(y['src'] as string) ? (y['src'] as ModSource) : 'normal';
        const n = str(y['n'], 60);
        const pk = ['p', 's', 'x'].includes(y['pk'] as string) ? (y['pk'] as 'p' | 's' | 'x') : undefined;
        const inf = typeof y['inf'] === 'string' && INFL_KEYS.has(y['inf']) ? y['inf'] : undefined;
        const side = y['side'] === 'p' || y['side'] === 's' ? (y['side'] as 'p' | 's') : undefined;
        return { t: str(y['t'], 300), k, src, ...(n ? { n } : {}), ...(pk ? { pk } : {}), ...(inf ? { inf } : {}), ...(side ? { side } : {}) };
      }).filter((m) => m.t)
    : [];
  return { r: RARITIES.includes(r['r'] as StateRarity) ? (r['r'] as StateRarity) : 'Normal', mods };
}

async function pipe(bytes: Uint8Array, stream: CompressionStream | DecompressionStream): Promise<Uint8Array> {
  const out = new Blob([bytes as BlobPart]).stream().pipeThrough(stream);
  return new Uint8Array(await new Response(out).arrayBuffer());
}

function toBase64Url(bytes: Uint8Array): string {
  let s = '';
  for (const b of bytes) s += String.fromCharCode(b);
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromBase64Url(s: string): Uint8Array {
  const b = atob(s.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((s.length + 3) % 4));
  return Uint8Array.from(b, (c) => c.charCodeAt(0));
}
