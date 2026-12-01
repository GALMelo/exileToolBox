import { Injectable, computed, signal } from '@angular/core';
import { EN } from './en';
import { PT, type I18nKey } from './pt-BR';

export type Lang = 'pt-BR' | 'en';
const STORE_KEY = 'ec.lang';

/** Idioma da interface (pt-BR ou inglês). O idioma do jogo é outra configuração. */
@Injectable({ providedIn: 'root' })
export class I18n {
  readonly lang = signal<Lang>(this.initial());
  private readonly dict = computed<Record<I18nKey, string>>(() => (this.lang() === 'en' ? EN : PT));

  /** Texto traduzido; `{nome}` é trocado pelos valores de `vars`. */
  t(key: I18nKey, vars?: Record<string, string | number>): string {
    let s = this.dict()[key] ?? key;
    if (vars) for (const [k, v] of Object.entries(vars)) s = s.replaceAll(`{${k}}`, String(v));
    return s;
  }

  toggle(): void {
    this.set(this.lang() === 'en' ? 'pt-BR' : 'en');
  }

  set(lang: Lang): void {
    this.lang.set(lang);
    localStorage.setItem(STORE_KEY, lang);
    document.documentElement.lang = lang;
  }

  private initial(): Lang {
    const saved = localStorage.getItem(STORE_KEY);
    const lang: Lang = saved === 'en' || saved === 'pt-BR' ? saved : 'pt-BR'; // padrão: português
    document.documentElement.lang = lang;
    return lang;
  }
}
