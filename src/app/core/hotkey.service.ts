import { Injectable, signal } from '@angular/core';
import { invoke } from '@tauri-apps/api/core';

const KEY = 'ec.hotkey';
const ON_KEY = 'ec.hotkeyOn';
/** Padrão: Ctrl + Espaço. Formato do plugin de atalhos (código da tecla do navegador: Space, KeyA, F1...). */
export const DEFAULT_HOTKEY = 'Control+Space';

/** Teclas que só servem de modificador (não fecham uma combinação). */
const MODIFIER_CODES = new Set(['ControlLeft', 'ControlRight', 'ShiftLeft', 'ShiftRight', 'AltLeft', 'AltRight', 'MetaLeft', 'MetaRight']);

/**
 * Atalho para abrir/esconder a janela. O Rust só deixa o atalho ativo com o PoE1 (ou o app) em primeiro
 * plano; fora disso a combinação continua livre para os outros programas. Só no Windows.
 */
@Injectable({ providedIn: 'root' })
export class HotkeyService {
  readonly accel = signal(localStorage.getItem(KEY) || DEFAULT_HOTKEY);
  readonly enabled = signal(localStorage.getItem(ON_KEY) !== '0');
  /** false no Linux (o Rust responde "unsupported"). */
  readonly supported = signal(true);
  /** Chave do erro da última troca ("hotkey.err.invalid", "hotkey.err.in_use"...) ou vazio. */
  readonly error = signal('');

  /** Envia o atalho salvo ao Rust (chamado ao abrir o app). */
  async init(): Promise<void> {
    await this.apply(this.enabled() ? this.accel() : null);
  }

  async setEnabled(on: boolean): Promise<void> {
    if (await this.apply(on ? this.accel() : null)) {
      this.enabled.set(on);
      localStorage.setItem(ON_KEY, on ? '1' : '0');
    }
  }

  /** Troca a combinação. Devolve false (e deixa a antiga) se o Rust recusar. */
  async change(accel: string): Promise<boolean> {
    const ok = await this.apply(accel);
    if (ok) {
      this.accel.set(accel);
      this.enabled.set(true);
      localStorage.setItem(KEY, accel);
      localStorage.setItem(ON_KEY, '1');
    } else {
      await this.apply(this.enabled() ? this.accel() : null);
    }
    return ok;
  }

  /** Desliga o atalho enquanto o jogador grava outro (senão ele dispararia no meio da gravação). */
  pause(): Promise<boolean> {
    return this.apply(null);
  }

  resume(): Promise<boolean> {
    return this.apply(this.enabled() ? this.accel() : null);
  }

  private async apply(accel: string | null): Promise<boolean> {
    try {
      await invoke('hotkey_set', { accel });
      this.error.set('');
      return true;
    } catch (e) {
      const code = String(e);
      if (code === 'unsupported') this.supported.set(false);
      else this.error.set(code === 'in_use' ? 'hotkey.err.inUse' : 'hotkey.err.invalid');
      return false;
    }
  }

  /** Converte uma tecla apertada em combinação. null = ainda falta a tecla principal; '' = combinação inválida. */
  static fromEvent(e: KeyboardEvent): string | null {
    if (MODIFIER_CODES.has(e.code)) return null;
    const mods: string[] = [];
    if (e.ctrlKey) mods.push('Control');
    if (e.altKey) mods.push('Alt');
    if (e.shiftKey) mods.push('Shift');
    const fKey = /^F([1-9]|1[0-9]|2[0-4])$/.test(e.code);
    // Sem modificador só vale tecla F (F1–F24): letra ou espaço sozinho atrapalharia a digitação no jogo.
    if (!mods.length && !fKey) return '';
    if (!/^(Key[A-Z]|Digit\d|F\d{1,2}|Space|Numpad\d|Backquote|Minus|Equal|BracketLeft|BracketRight|Backslash|Semicolon|Quote|Comma|Period|Slash|Insert|Delete|Home|End|PageUp|PageDown|Arrow(Up|Down|Left|Right))$/.test(e.code)) {
      return '';
    }
    return [...mods, e.code].join('+');
  }
}
