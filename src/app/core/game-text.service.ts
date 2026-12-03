import { Injectable, computed, effect, inject, signal } from '@angular/core';
import { I18n } from '../i18n/i18n.service';
import { setClientTranslator } from './client-text';
import { PtData, PtText } from './pt-text';

/** Idioma do cliente do jogo: muda o texto do regex (busca do stash) e a leitura do item copiado (Ctrl+C). */
export type ClientLang = 'en' | 'pt';
const CLIENT_KEY = 'ec.gameLang';

/**
 * Textos do jogo em português (oficiais, dos arquivos do jogo e do site de trade; Harvest/Beastcraft com tradução
 * nossa). O app guarda tudo em inglês (guias, favoritos, regex); este serviço só troca o que aparece na tela.
 * O arquivo só é baixado quando a interface está em português ou o cliente do jogo é português.
 */
@Injectable({ providedIn: 'root' })
export class GameText {
  private readonly i18n = inject(I18n);
  readonly client = signal<ClientLang>(localStorage.getItem(CLIENT_KEY) === 'pt' ? 'pt' : 'en');
  private readonly data = signal<PtText | null>(null);
  private loading: Promise<void> | null = null;

  /** Mostrar os textos do jogo em português (interface em PT e arquivo carregado). */
  readonly pt = computed(() => this.i18n.lang() === 'pt-BR' && !!this.data());
  /** Arquivo carregado (para o regex no cliente em português). */
  readonly ready = computed(() => !!this.data());

  constructor() {
    effect(() => {
      if (this.i18n.lang() === 'pt-BR' || this.client() === 'pt') void this.load();
    });
    // Leitura do Ctrl+C: o texto do cliente em português volta para o inglês (o app guarda tudo em inglês).
    setClientTranslator({
      name: (pt) => this.data()?.nameToEn(pt) ?? null,
      line: (pt) => this.data()?.lineToEn(pt) ?? null,
      ptOf: (en) => this.data()?.name(en) ?? null,
    });
  }

  setClient(l: ClientLang): void {
    this.client.set(l);
    localStorage.setItem(CLIENT_KEY, l);
  }

  load(): Promise<void> {
    this.loading ??= fetch('data/pt-br.json')
      .then((r) => (r.ok ? r.json() : null))
      .then((d: PtData | null) => this.data.set(d ? new PtText(d) : null))
      .catch(() => this.data.set(null));
    return this.loading;
  }

  /* ---------------- sem olhar a interface (regex do cliente em PT) ---------------- */

  ptName(en: string): string | null {
    return this.data()?.name(en) ?? null;
  }

  ptNameCI(en: string): string | null {
    return this.data()?.nameCI(en) ?? null;
  }

  /** Uma linha de mod em português, com os números do inglês; null se não houver tradução. */
  ptLine(line: string): string | null {
    return this.data()?.line(line) ?? null;
  }

  /** Nomes do afixo em português (o nome muda com o gênero da base). */
  affixPt(en: string): string[] {
    return this.data()?.affix(en) ?? [];
  }

  /* ---------------- para a tela (português só com a interface em português) ---------------- */

  /** Nome em PT quando a interface está em português; senão null. */
  name(en: string): string | null {
    return this.pt() ? this.ptName(en) : null;
  }

  /** Nome para a tela: PT quando a interface está em português, senão o inglês. */
  label(en: string): string {
    return this.name(en) ?? en;
  }

  /** Texto do jogo (mod, descrição, Harvest...) em PT quando a interface está em português. */
  text(en: string): string {
    const d = this.data();
    return this.pt() && d ? d.text(en) : en;
  }

  /** Classe de item (id do jogo: "Body Armour") para a tela. */
  cls(id: string): string {
    return (this.pt() && this.data()?.cls(id)) || id;
  }
}
