import { Component, computed, effect, inject, signal } from '@angular/core';
import { invoke } from '@tauri-apps/api/core';
import { HotkeyService } from './core/hotkey.service';
import { TabId, TabsService } from './core/tabs.service';
import { ThemeService } from './core/theme.service';
import { Economy } from './economy/economy';
import { Filters } from './filters/filters';
import { I18n } from './i18n/i18n.service';
import { RegexPage } from './regex/regex-page';
import { Settings } from './settings/settings';
import { Craft } from './craft/craft';
import { Trade } from './trade/trade';

type Page = TabId | 'settings';
const PAGE_KEY = 'ec.page';

@Component({
  selector: 'app-root',
  imports: [Craft, Economy, Filters, RegexPage, Settings, Trade],
  styleUrl: './app.scss',
  templateUrl: './app.html',
})
export class App {
  protected readonly i18n = inject(I18n);
  protected readonly tabs = inject(TabsService);
  /** Criado já na abertura para aplicar a aparência escolhida. */
  private readonly theme = inject(ThemeService);
  /** Atalho para abrir/esconder a janela (enviado ao Rust na abertura). */
  private readonly hotkey = inject(HotkeyService);

  /** Abas ligadas, na ordem escolhida em Configurações. */
  protected readonly navTabs = computed(() => this.tabs.tabs().filter((t) => t.enabled));

  protected readonly page = signal<Page>((localStorage.getItem(PAGE_KEY) as Page) || 'economy');

  constructor() {
    void this.hotkey.init();
    // Se a aba aberta foi desligada (ou não existe), vai para a primeira ligada.
    effect(() => {
      const p = this.page();
      const on = this.tabs.enabled();
      if (p !== 'settings' && !on.includes(p)) this.page.set(on[0] ?? 'settings');
    });
    // Menu da bandeja no idioma da interface (ao abrir e quando o idioma muda).
    effect(() => {
      const open = this.i18n.t('tray.open');
      const quit = this.i18n.t('tray.quit');
      const tooltip = this.i18n.t('tray.tooltip');
      invoke('tray_labels', { open, quit, tooltip }).catch(() => {});
    });
  }

  protected label(id: TabId): string {
    return this.i18n.t(({ economy: 'nav.economy', regex: 'nav.regex', filters: 'nav.filters', trade: 'nav.trade', craft: 'nav.craft' } as const)[id]);
  }

  protected go(p: Page): void {
    this.page.set(p);
    localStorage.setItem(PAGE_KEY, p);
  }
}
