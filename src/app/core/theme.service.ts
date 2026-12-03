import { Injectable, computed, effect, signal } from '@angular/core';

/**
 * Aparências do app. Uma aparência é só um conjunto de valores para as variáveis CSS (cores, fontes,
 * cantos), em versão escura e clara. As embutidas estão aqui; as dos jogadores são importadas de um
 * arquivo .json (formato em docs/aparencias/GUIA_APARENCIA.md) e guardadas no app.
 */

/** Cores que toda aparência define (viram --bg, --accent... no CSS). */
export const COLOR_KEYS = [
  'bg',
  'bg-2',
  'panel',
  'panel-2',
  'line',
  'line-2',
  'accent',
  'accent-2',
  'accent-dim',
  'text',
  'text-2',
  'muted',
  'title',
  'ok',
  'danger',
  'mod',
] as const;
export type ColorKey = (typeof COLOR_KEYS)[number];
export type Palette = Record<ColorKey, string>;

export type Mode = 'dark' | 'light' | 'system';

export interface ThemeDef {
  id: string;
  /** Nome mostrado (as embutidas usam chave de tradução em `nameKey`). */
  name: string;
  nameKey?: string;
  descKey?: string;
  description?: string;
  author?: string;
  builtIn: boolean;
  fonts: { title: string; body: string };
  /** Cantos: cartões (radius) e botões/campos (radiusSm). */
  radius: string;
  radiusSm: string;
  dark: Palette;
  /** Sem versão clara: o modo claro usa a escura. */
  light?: Palette;
}

const GARAMOND = "'EB Garamond', Garamond, Georgia, serif";
const CINZEL = "'Cinzel', 'Trajan Pro', Georgia, serif";
/** Fonte padrão do app (embutida via @fontsource): Source Sans 3. */
const SANS = "'Source Sans 3', 'Segoe UI', system-ui, -apple-system, Roboto, sans-serif";

export const BUILT_IN_THEMES: ThemeDef[] = [
  {
    // Padrão do app: cores do ícone (azul sobre fundo azul-marinho).
    // Base: primary #3B82F6, background #0B1B2B, accent #60A5FA, text #F8FAFC, muted #94A3B8,
    // filtro #22C55E, trade #EF4444, regex #A855F7.
    id: 'toolbox',
    name: 'Toolbox',
    nameKey: 'theme.toolbox',
    descKey: 'theme.toolbox.desc',
    builtIn: true,
    fonts: { title: SANS, body: SANS },
    radius: '10px',
    radiusSm: '8px',
    dark: {
      bg: '#0b1b2b',
      'bg-2': '#091725',
      panel: '#0f2336',
      'panel-2': '#152d45',
      line: '#1c3650',
      'line-2': '#284a6b',
      accent: '#3b82f6',
      'accent-2': '#60a5fa',
      'accent-dim': '#1d4ed8',
      text: '#f8fafc',
      'text-2': '#cbd5e1',
      muted: '#94a3b8',
      title: '#f8fafc',
      ok: '#22c55e',
      danger: '#ef4444',
      mod: '#a5b4fc',
    },
    light: {
      bg: '#f1f5f9',
      'bg-2': '#e8eef5',
      panel: '#ffffff',
      'panel-2': '#e0ecfd',
      line: '#d5dfeb',
      'line-2': '#b6c5d8',
      accent: '#3b82f6',
      'accent-2': '#1d4ed8',
      'accent-dim': '#dbeafe',
      text: '#0b1b2b',
      'text-2': '#1e3a52',
      muted: '#5b6b80',
      title: '#0b1b2b',
      ok: '#16a34a',
      danger: '#dc2626',
      mod: '#4f46e5',
    },
  },
  {
    // Paleta adaptada do Guia do Exilado (https://github.com/zahduk/guia-do-exilado), MIT, Copyright (c) 2026 Guia do Exilado contributors. Ver THIRD_PARTY_LICENSES.md.
    id: 'exilado',
    name: 'Exilado',
    nameKey: 'theme.exilado',
    descKey: 'theme.exilado.desc',
    builtIn: true,
    fonts: { title: CINZEL, body: GARAMOND },
    radius: '10px',
    radiusSm: '8px',
    dark: {
      bg: '#0c0b0a',
      'bg-2': '#110f0d',
      panel: '#15120f',
      'panel-2': '#1b1713',
      line: '#2b241d',
      'line-2': '#3a2f25',
      accent: '#c27a43',
      'accent-2': '#e39a5b',
      'accent-dim': '#7d4e2c',
      text: '#efe5d5',
      'text-2': '#d6c8b2',
      muted: '#a99b87',
      title: '#f1e6d6',
      ok: '#7fd18b',
      danger: '#ec6a5a',
      mod: '#9cc0f0',
    },
    light: {
      bg: '#f3ecdf',
      'bg-2': '#efe6d5',
      panel: '#faf5ec',
      'panel-2': '#efe3cf',
      line: '#dccdb4',
      'line-2': '#c9b593',
      accent: '#a35a24',
      'accent-2': '#8f4a17',
      'accent-dim': '#e9cfae',
      text: '#2b2118',
      'text-2': '#45372a',
      muted: '#76664f',
      title: '#1e150d',
      ok: '#2e7d3a',
      danger: '#b83224',
      mod: '#2a56a0',
    },
  },
  {
    id: 'minimal',
    name: 'Minimal',
    nameKey: 'theme.minimal',
    descKey: 'theme.minimal.desc',
    builtIn: true,
    fonts: { title: SANS, body: SANS },
    radius: '6px',
    radiusSm: '5px',
    dark: {
      bg: '#111214',
      'bg-2': '#16171a',
      panel: '#1c1d21',
      'panel-2': '#23252a',
      line: '#2a2c31',
      'line-2': '#373a41',
      accent: '#7aa2f7',
      'accent-2': '#9ab8ff',
      'accent-dim': '#2b3a5a',
      text: '#e6e7ea',
      'text-2': '#c7c9ce',
      muted: '#8b8f98',
      title: '#f5f6f8',
      ok: '#6cc983',
      danger: '#e06c75',
      mod: '#8fb4ff',
    },
    light: {
      bg: '#f6f7f9',
      'bg-2': '#ffffff',
      panel: '#ffffff',
      'panel-2': '#eef0f4',
      line: '#e3e5ea',
      'line-2': '#d0d4db',
      accent: '#3b6fd8',
      'accent-2': '#2b5cc0',
      'accent-dim': '#dce6fb',
      text: '#1d1f23',
      'text-2': '#3a3d44',
      muted: '#6b707a',
      title: '#111216',
      ok: '#1f8f4e',
      danger: '#c93c3c',
      mod: '#2b5cc0',
    },
  },
  {
    id: 'atlas',
    name: 'Atlas',
    nameKey: 'theme.atlas',
    descKey: 'theme.atlas.desc',
    builtIn: true,
    fonts: { title: "Bahnschrift, 'Source Sans 3', 'Segoe UI', system-ui, sans-serif", body: SANS },
    radius: '2px',
    radiusSm: '2px',
    dark: {
      bg: '#070b16',
      'bg-2': '#0b1222',
      panel: '#101a2f',
      'panel-2': '#16223c',
      line: '#1d2b4a',
      'line-2': '#2a3e66',
      accent: '#2fd3c4',
      'accent-2': '#72f2e5',
      'accent-dim': '#0f5458',
      text: '#dde7ff',
      'text-2': '#b6c4e6',
      muted: '#8394b8',
      title: '#f1f6ff',
      ok: '#7ee29b',
      danger: '#ff6b8a',
      mod: '#b0a8ff',
    },
    light: {
      bg: '#edf2fa',
      'bg-2': '#e5ecf7',
      panel: '#f8fbff',
      'panel-2': '#dfe8f6',
      line: '#cbd7ea',
      'line-2': '#b3c3dd',
      accent: '#0c8c83',
      'accent-2': '#087269',
      'accent-dim': '#c1ebe6',
      text: '#14213d',
      'text-2': '#2b3b5e',
      muted: '#5b6a8a',
      title: '#0a1530',
      ok: '#1d8a4a',
      danger: '#cc2f57',
      mod: '#4a3fbf',
    },
  },
];

const THEME_KEY = 'ec.theme';
/** Marca da troca do padrão (Exilado → Toolbox): feita uma vez só, depois a escolha do jogador vale. */
const DEFAULT_V2_KEY = 'ec.themeDefaultV2';
export const DEFAULT_THEME = 'toolbox';

/** Aparência salva. Até a v0.1.0 o app gravava "exilado" mesmo sem o jogador escolher: migra uma vez. */
function initialTheme(): string {
  const saved = localStorage.getItem(THEME_KEY);
  if (!localStorage.getItem(DEFAULT_V2_KEY)) {
    localStorage.setItem(DEFAULT_V2_KEY, '1');
    if (!saved || saved === 'exilado') return DEFAULT_THEME;
  }
  return saved || DEFAULT_THEME;
}
const MODE_KEY = 'ec.themeMode';
const CUSTOM_KEY = 'ec.customThemes';

@Injectable({ providedIn: 'root' })
export class ThemeService {
  readonly custom = signal<ThemeDef[]>(this.restoreCustom());
  readonly themes = computed(() => [...BUILT_IN_THEMES, ...this.custom()]);
  readonly themeId = signal(initialTheme());
  readonly mode = signal<Mode>((localStorage.getItem(MODE_KEY) as Mode) || 'dark');

  /** O sistema está no escuro? (para o modo "Sistema") */
  private readonly systemDark = signal(true);

  readonly theme = computed(() => this.themes().find((t) => t.id === this.themeId()) ?? BUILT_IN_THEMES[0]);
  /** Modo que está valendo de fato (resolve "Sistema"). */
  readonly effectiveMode = computed<'dark' | 'light'>(() => {
    const m = this.mode();
    return m === 'system' ? (this.systemDark() ? 'dark' : 'light') : m;
  });

  constructor() {
    const mq = window.matchMedia?.('(prefers-color-scheme: dark)');
    if (mq) {
      this.systemDark.set(mq.matches);
      mq.addEventListener('change', (e) => this.systemDark.set(e.matches));
    }
    effect(() => this.apply(this.theme(), this.effectiveMode()));
    effect(() => localStorage.setItem(THEME_KEY, this.themeId()));
    effect(() => localStorage.setItem(MODE_KEY, this.mode()));
    effect(() => localStorage.setItem(CUSTOM_KEY, JSON.stringify(this.custom())));
  }

  /** Cores de uma aparência no modo pedido (claro sem versão própria → escuro). */
  palette(t: ThemeDef, mode: 'dark' | 'light'): Palette {
    return mode === 'light' && t.light ? t.light : t.dark;
  }

  private apply(t: ThemeDef, mode: 'dark' | 'light'): void {
    const root = document.documentElement;
    const p = this.palette(t, mode);
    for (const k of COLOR_KEYS) root.style.setProperty(`--${k}`, p[k]);
    root.style.setProperty('--font-title', t.fonts.title);
    root.style.setProperty('--font-body', t.fonts.body);
    root.style.setProperty('--radius', t.radius);
    root.style.setProperty('--radius-sm', t.radiusSm);
    root.style.colorScheme = mode === 'light' && t.light ? 'light' : 'dark';
    root.dataset['theme'] = t.id;
    root.dataset['mode'] = mode;
  }

  /**
   * Importa uma aparência (texto do arquivo .json). Devolve a aparência criada ou a chave do erro.
   * Só valores de CSS simples são aceitos (cores, nomes de fonte, medidas): nada de url(), ; ou { }.
   */
  importTheme(json: string): { theme?: ThemeDef; error?: string; detail?: string } {
    let raw: Record<string, unknown>;
    try {
      raw = JSON.parse(json);
    } catch {
      return { error: 'theme.err.json' };
    }
    if (!raw || typeof raw !== 'object') return { error: 'theme.err.json' };
    const name = str(raw['name'], 40);
    if (!name) return { error: 'theme.err.name' };

    const palette = (v: unknown, label: string): Palette | string => {
      if (!v || typeof v !== 'object') return label;
      const out = {} as Palette;
      for (const k of COLOR_KEYS) {
        const c = (v as Record<string, unknown>)[k];
        if (typeof c !== 'string' || !safeColor(c)) return `${label}.${k}`;
        out[k] = c.trim();
      }
      return out;
    };
    const dark = palette(raw['dark'], 'dark');
    if (typeof dark === 'string') return { error: 'theme.err.color', detail: dark };
    let light: Palette | undefined;
    if (raw['light'] !== undefined) {
      const l = palette(raw['light'], 'light');
      if (typeof l === 'string') return { error: 'theme.err.color', detail: l };
      light = l;
    }
    const fonts = (raw['fonts'] ?? {}) as Record<string, unknown>;
    const title = fonts['title'] === undefined ? SANS : str(fonts['title'], 120);
    const body = fonts['body'] === undefined ? SANS : str(fonts['body'], 120);
    if (!title || !body || !safeFont(title) || !safeFont(body)) return { error: 'theme.err.font' };
    const radius = raw['radius'] === undefined ? '8px' : str(raw['radius'], 10);
    const radiusSm = raw['radiusSmall'] === undefined ? radius : str(raw['radiusSmall'], 10);
    if (!radius || !radiusSm || !safeSize(radius) || !safeSize(radiusSm)) return { error: 'theme.err.radius' };

    const theme: ThemeDef = {
      id: `custom-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`,
      name,
      description: str(raw['description'], 140) || undefined,
      author: str(raw['author'], 40) || undefined,
      builtIn: false,
      fonts: { title, body },
      radius,
      radiusSm,
      dark,
      light,
    };
    this.custom.update((l) => [...l, theme]);
    return { theme };
  }

  removeCustom(id: string): void {
    this.custom.update((l) => l.filter((t) => t.id !== id));
    if (this.themeId() === id) this.themeId.set(DEFAULT_THEME);
  }

  /** JSON de uma aparência, no formato de importação (serve de modelo para criar outra). */
  exportJson(t: ThemeDef): string {
    return JSON.stringify(
      {
        name: t.builtIn ? `${t.name} (copy)` : t.name,
        author: t.author ?? '',
        description: t.description ?? '',
        fonts: t.fonts,
        radius: t.radius,
        radiusSmall: t.radiusSm,
        dark: t.dark,
        ...(t.light ? { light: t.light } : {}),
      },
      null,
      2,
    );
  }

  private restoreCustom(): ThemeDef[] {
    try {
      const raw = JSON.parse(localStorage.getItem(CUSTOM_KEY) ?? '[]');
      return Array.isArray(raw) ? raw.filter((t) => t && typeof t.id === 'string' && t.dark && !t.builtIn) : [];
    } catch {
      return [];
    }
  }
}

const str = (v: unknown, max: number): string => (typeof v === 'string' ? v.trim().slice(0, max) : '');

/** Cor CSS simples: #hex, rgb()/rgba()/hsl()/hsla() ou nome (red, white...). */
function safeColor(c: string): boolean {
  const v = c.trim();
  return (
    v.length <= 40 &&
    (/^#([0-9a-f]{3}|[0-9a-f]{4}|[0-9a-f]{6}|[0-9a-f]{8})$/i.test(v) || /^(rgb|rgba|hsl|hsla)\([0-9.,%\s/deg-]+\)$/i.test(v) || /^[a-z]{3,20}$/i.test(v))
  );
}

/** Lista de fontes: nomes, aspas, vírgulas e espaços. */
function safeFont(f: string): boolean {
  return /^[\w\s'",-]+$/.test(f) && !/url|expression|import/i.test(f);
}

function safeSize(s: string): boolean {
  return /^\d{1,2}(\.\d+)?(px|rem|em)$|^0$/.test(s.trim());
}
