import { Component, effect, inject, input, signal } from '@angular/core';
import { GameText } from '../core/game-text.service';
import { I18n } from '../i18n/i18n.service';
import { CraftCatalog } from './craft-catalog';
import { CraftDataService } from './craft-data.service';
import { GuideEditor } from './guide-editor';
import { GuideNew } from './guide-new';
import { GuideViewer } from './guide-viewer';
import { CraftGuide, GuidesService } from './guides.service';
import { ItemCard } from './item-card';

type View = 'home' | 'new' | 'edit' | 'view' | 'catalog';

/**
 * Aba Craft: guias de craft passo a passo (criar, importar, editar, seguir) e o catálogo dos métodos.
 * Tela inicial = meus guias + "Novo guia" + "Importar guia".
 */
@Component({
  selector: 'app-craft',
  imports: [CraftCatalog, GuideEditor, GuideNew, GuideViewer],
  templateUrl: './craft.html',
  styleUrl: './craft.scss',
})
export class Craft {
  protected readonly i18n = inject(I18n);
  protected readonly gt = inject(GameText);
  protected readonly data = inject(CraftDataService);
  protected readonly guides = inject(GuidesService);
  /** A aba está na tela (só então o catálogo é baixado). */
  readonly active = input(false);

  protected readonly view = signal<View>('home');
  protected readonly guideId = signal('');
  protected readonly importOpen = signal(false);
  protected readonly importText = signal('');
  protected readonly msg = signal('');
  protected readonly err = signal('');
  protected readonly confirmDelete = signal<string | null>(null);

  constructor() {
    effect(() => {
      if (this.active()) void this.data.load();
    });
  }

  protected open(v: View, id = ''): void {
    this.guideId.set(id);
    this.view.set(v);
    this.err.set('');
  }

  protected async doImport(text: string): Promise<void> {
    const g = await this.guides.importText(text);
    if (!g) {
      this.err.set(this.i18n.t('cg.importError'));
      return;
    }
    this.importText.set('');
    this.importOpen.set(false);
    this.flash(this.i18n.t('cg.imported', { name: g.title || g.base.name }));
  }

  protected async onFile(ev: Event): Promise<void> {
    const input = ev.target as HTMLInputElement;
    const file = input.files?.[0];
    input.value = '';
    if (!file) return;
    if (file.size > 512 * 1024) {
      this.err.set(this.i18n.t('cg.importError'));
      return;
    }
    await this.doImport(await file.text());
  }

  protected async share(g: CraftGuide): Promise<void> {
    const code = await this.guides.exportCode(g);
    await copy(code);
    this.flash(this.i18n.t('cg.codeCopied', { name: g.title || g.base.name }));
  }

  protected download(g: CraftGuide): void {
    const blob = new Blob([this.guides.exportJson(g)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = (g.title || g.base.name).replace(/[\\/:*?"<>|]+/g, '_') + '.json';
    a.click();
    URL.revokeObjectURL(a.href);
  }

  protected remove(id: string): void {
    this.guides.remove(id);
    this.confirmDelete.set(null);
  }

  protected date(ms: number): string {
    return new Date(ms).toLocaleDateString(this.i18n.lang());
  }

  private flash(m: string): void {
    this.err.set('');
    this.msg.set(m);
    setTimeout(() => this.msg() === m && this.msg.set(''), 3000);
  }
}

async function copy(text: string): Promise<void> {
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    const ta = document.createElement('textarea');
    ta.value = text;
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    ta.remove();
  }
}
