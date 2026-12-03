/**
 * Textos do jogo em português (public/data/pt-br.json, gerado por `npm run data:pt`): funções puras, sem Angular
 * (testadas em scripts/test-pt-text.ts). O GameText usa esta classe para a tela.
 */

export interface PtData {
  generated: string;
  /** Nome em inglês → português (itens, moedas, bases, cartas, mapas...). */
  names: Record<string, string>;
  /** Classe de item (id do jogo) → português. */
  classes: Record<string, string>;
  /** Descrição em inglês → português. */
  desc: Record<string, string>;
  /** Nome do afixo em inglês → nomes em português (mudam com o gênero da base). */
  affix: Record<string, string[]>;
  /** [linha em inglês com "#", linha em português com "#0", "#1"... (qual número do inglês vai em cada lugar)] */
  tpl: [string, string][];
  /** Tradução nossa (Harvest, Beastcraft, rótulos da bancada). */
  manual: Record<string, string>;
}

/** Números e faixas de um mod ("+(10-24)", "-5", "1.5"), como o normLine do regex de itens. */
const NUM = /[+-]?\(?-?\d+(?:\.\d+)?(?:-\d+(?:\.\d+)?)?\)?/g;
const key = (s: string) => s.toLowerCase().replace(NUM, '#').replace(/\s+/g, ' ').trim();
const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export class PtText {
  private readonly lines = new Map<string, [string, string]>();
  private readonly reverse = new Map<string, { en: string; re: RegExp; idx: number[] }[]>();
  private readonly namesLower = new Map<string, string>();
  private readonly namesBack = new Map<string, string>();

  constructor(readonly data: PtData) {
    for (const t of data.tpl) {
      const k = key(t[0]);
      if (!this.lines.has(k)) this.lines.set(k, t);
      // Volta do português: a linha em PT vira um regex com um grupo para cada número do inglês.
      const idx: number[] = [];
      const src = t[1]
        .split(/(#\d+)/)
        .map((part) => {
          const ph = /^#(\d+)$/.exec(part);
          if (!ph) return esc(part);
          idx.push(Number(ph[1]));
          return `(${NUM.source})`;
        })
        .join('');
      const pk = key(t[1].replace(/#\d+/g, '0'));
      const list = this.reverse.get(pk) ?? [];
      list.push({ en: t[0], re: new RegExp(`^${src}$`, 'i'), idx });
      this.reverse.set(pk, list);
    }
    for (const [en, pt] of Object.entries(data.names)) {
      this.namesLower.set(en.toLowerCase(), pt);
      if (!this.namesBack.has(pt.toLowerCase())) this.namesBack.set(pt.toLowerCase(), en);
    }
  }

  /* ---------------- inglês → português ---------------- */

  name(en: string): string | null {
    return this.data.names[en] ?? null;
  }

  /** Como name, sem diferenciar maiúsculas (os nomes dos mapas do regex estão em minúsculas). */
  nameCI(en: string): string | null {
    return this.namesLower.get(en.toLowerCase()) ?? null;
  }

  cls(id: string): string | null {
    return this.data.classes[id] ?? null;
  }

  affix(en: string): string[] {
    return this.data.affix[en] ?? [];
  }

  /** Uma linha de mod em português, com os números do inglês; null se não houver tradução. */
  line(en: string): string | null {
    const t = this.lines.get(key(en));
    if (!t) return null;
    const vals = en.match(NUM) ?? [];
    return t[1].replace(/#(\d+)/g, (_, i: string) => vals[Number(i)] ?? '#');
  }

  /** Texto (várias linhas) em português; o que não tiver tradução fica em inglês. */
  text(en: string): string {
    if (!en) return en;
    const d = this.data;
    const whole = d.manual[en] ?? d.desc[en] ?? d.names[en];
    if (whole) return whole;
    return en
      .split('\n')
      .map((l) => d.manual[l] ?? d.desc[l] ?? this.line(l) ?? l)
      .join('\n');
  }

  /* ---------------- português → inglês (item copiado do cliente em PT) ---------------- */

  nameToEn(pt: string): string | null {
    return this.namesBack.get(pt.trim().toLowerCase()) ?? null;
  }

  lineToEn(pt: string): string | null {
    const s = pt.trim();
    for (const r of this.reverse.get(key(s)) ?? []) {
      const m = r.re.exec(s);
      if (!m) continue;
      const vals: string[] = [];
      r.idx.forEach((enIdx, i) => (vals[enIdx] = m[i + 1]));
      let n = 0;
      return r.en.replace(/#/g, () => vals[n++] ?? '#');
    }
    return null;
  }
}
