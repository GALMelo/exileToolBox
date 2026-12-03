import { Component, OnDestroy, inject, signal } from '@angular/core';
import { GameText } from '../core/game-text.service';
import { DEFAULT_HOTKEY, HotkeyService } from '../core/hotkey.service';
import { TabId, TabsService } from '../core/tabs.service';
import { Mode, ThemeDef, ThemeService } from '../core/theme.service';
import { I18n, Lang } from '../i18n/i18n.service';

/** Configurações: aparência (tema e escuro/claro), ordem das abas, idioma da interface e do cliente do jogo. */
@Component({
  selector: 'app-settings',
  templateUrl: './settings.html',
  styleUrl: './settings.scss',
})
export class Settings implements OnDestroy {
  protected readonly i18n = inject(I18n);
  protected readonly tabs = inject(TabsService);
  protected readonly theme = inject(ThemeService);
  protected readonly hotkey = inject(HotkeyService);
  protected readonly gt = inject(GameText);
  protected readonly langs: Lang[] = ['pt-BR', 'en'];
  protected readonly modes: Mode[] = ['dark', 'light', 'system'];
  /** Linha de mod do jogo na miniatura (texto do jogo, fica em inglês). */
  protected readonly sampleMod = '+85 to maximum Life';

  protected readonly pasteOpen = signal(false);
  protected readonly pasteText = signal('');
  protected readonly themeMsg = signal('');
  protected readonly themeError = signal('');
  /** Aparência esperando confirmação de exclusão. */
  protected readonly confirmTheme = signal<string | null>(null);

  // ---------------------------------------------------------------- atalho

  protected readonly defaultHotkey = DEFAULT_HOTKEY;
  protected readonly recording = signal(false);
  /** Mostra a regra quando o jogador aperta uma combinação que não vale. */
  protected readonly recordHint = signal(false);
  private readonly onKey = (e: KeyboardEvent) => this.recordKey(e);

  /** "Control+Shift+KeyA" → ["Ctrl", "Shift", "A"] (Espaço no idioma da interface). */
  protected keyLabels(accel: string): string[] {
    return accel.split('+').map((p) => {
      if (p === 'Control') return 'Ctrl';
      if (p === 'Space') return this.i18n.t('hotkey.space');
      if (p.startsWith('Key')) return p.slice(3);
      if (p.startsWith('Digit')) return p.slice(5);
      if (p.startsWith('Arrow')) return { ArrowUp: '↑', ArrowDown: '↓', ArrowLeft: '←', ArrowRight: '→' }[p] ?? p;
      if (p.startsWith('Numpad')) return 'Num ' + p.slice(6);
      return p;
    });
  }

  protected async startRecording(): Promise<void> {
    this.recordHint.set(false);
    await this.hotkey.pause();
    this.recording.set(true);
    window.addEventListener('keydown', this.onKey, true);
  }

  protected async stopRecording(): Promise<void> {
    window.removeEventListener('keydown', this.onKey, true);
    this.recording.set(false);
    await this.hotkey.resume();
  }

  private async recordKey(e: KeyboardEvent): Promise<void> {
    e.preventDefault();
    e.stopPropagation();
    if (e.code === 'Escape') return this.stopRecording();
    const accel = HotkeyService.fromEvent(e);
    if (accel === null) return; // só modificador até agora
    if (accel === '') {
      this.recordHint.set(true);
      return;
    }
    window.removeEventListener('keydown', this.onKey, true);
    this.recording.set(false);
    this.recordHint.set(false);
    await this.hotkey.change(accel);
  }

  protected resetHotkey(): Promise<boolean> {
    return this.hotkey.change(DEFAULT_HOTKEY);
  }

  ngOnDestroy(): void {
    if (this.recording()) void this.stopRecording();
  }

  protected label(id: TabId): string {
    return this.i18n.t(({ economy: 'nav.economy', regex: 'nav.regex', filters: 'nav.filters', trade: 'nav.trade', craft: 'nav.craft' } as const)[id]);
  }

  protected desc(id: TabId): string {
    return this.i18n.t(({ economy: 'set.desc.economy', regex: 'set.desc.regex', filters: 'set.desc.filters', trade: 'set.desc.trade', craft: 'set.desc.craft' } as const)[id]);
  }

  /** A última aba ligada não pode ser desligada. */
  protected locked(id: TabId): boolean {
    return this.tabs.isEnabled(id) && this.tabs.enabled().length <= 1;
  }

  // ---------------------------------------------------------------- aparência

  protected themeName(t: ThemeDef): string {
    return t.nameKey ? this.i18n.t(t.nameKey as never) : t.name;
  }

  protected themeDesc(t: ThemeDef): string {
    if (t.descKey) return this.i18n.t(t.descKey as never);
    return [t.description, t.author ? this.i18n.t('theme.by', { name: t.author }) : ''].filter(Boolean).join(' · ');
  }

  /** Cores da miniatura: a aparência no modo que está valendo agora. */
  protected preview(t: ThemeDef): Record<string, string> {
    const p = this.theme.palette(t, this.theme.effectiveMode());
    return {
      '--pv-bg': p.bg,
      '--pv-panel': p.panel,
      '--pv-line': p['line-2'],
      '--pv-accent': p.accent,
      '--pv-accent-2': p['accent-2'],
      '--pv-dim': p['accent-dim'],
      '--pv-text': p.text,
      '--pv-muted': p.muted,
      '--pv-title': p.title,
      '--pv-mod': p.mod,
      '--pv-font-title': t.fonts.title,
      '--pv-font-body': t.fonts.body,
      '--pv-radius': t.radiusSm,
    };
  }

  protected async onFile(ev: Event): Promise<void> {
    const input = ev.target as HTMLInputElement;
    const file = input.files?.[0];
    input.value = '';
    if (!file) return;
    if (file.size > 64 * 1024) {
      this.showError('theme.err.size');
      return;
    }
    this.importText(await file.text());
  }

  protected importPasted(): void {
    if (this.importText(this.pasteText())) {
      this.pasteText.set('');
      this.pasteOpen.set(false);
    }
  }

  private importText(text: string): boolean {
    const r = this.theme.importTheme(text);
    if (!r.theme) {
      this.showError(r.error ?? 'theme.err.json', r.detail);
      return false;
    }
    this.theme.themeId.set(r.theme.id);
    this.themeError.set('');
    this.flash(this.i18n.t('theme.imported', { name: r.theme.name }));
    return true;
  }

  protected async copyJson(t: ThemeDef): Promise<void> {
    const json = this.theme.exportJson(t);
    try {
      await navigator.clipboard.writeText(json);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = json;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
    }
    this.flash(this.i18n.t('theme.copied', { name: this.themeName(t) }));
  }

  protected remove(t: ThemeDef): void {
    this.theme.removeCustom(t.id);
    this.confirmTheme.set(null);
    this.flash(this.i18n.t('theme.removed', { name: t.name }));
  }

  private showError(key: string, detail?: string): void {
    this.themeMsg.set('');
    this.themeError.set(this.i18n.t(key as never) + (detail ? ` (${detail})` : ''));
  }

  private flash(m: string): void {
    this.themeError.set('');
    this.themeMsg.set(m);
    setTimeout(() => this.themeMsg() === m && this.themeMsg.set(''), 3000);
  }
}
