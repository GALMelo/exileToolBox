import { NgTemplateOutlet } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { I18n } from '../i18n/i18n.service';
import { TradeGroup, TradeLink, TradeLinksService } from './trade-links.service';

/** O que está esperando confirmação de exclusão. */
type Pending = { kind: 'group'; id: string } | { kind: 'link'; group: string; id: string } | null;

/** Aba Trade: grupos (ex.: uma build) com links salvos do trade oficial, para abrir com um clique. */
@Component({
  selector: 'app-trade',
  imports: [NgTemplateOutlet],
  templateUrl: './trade.html',
  styleUrl: './trade.scss',
})
export class Trade {
  protected readonly i18n = inject(I18n);
  protected readonly store = inject(TradeLinksService);

  protected readonly newGroup = signal('');
  protected readonly toast = signal('');
  protected readonly confirm = signal<Pending>(null);

  /** Grupo com o nome em edição. */
  protected readonly renaming = signal<string | null>(null);
  protected readonly renameText = signal('');

  /** Formulário de link: em qual grupo, e qual link está sendo editado (null = link novo). */
  protected readonly formGroup = signal<string | null>(null);
  protected readonly formLink = signal<string | null>(null);
  protected readonly formName = signal('');
  protected readonly formUrl = signal('');
  protected readonly formError = signal(false);

  protected info(l: TradeLink): { league: string; kind: string } {
    return TradeLinksService.describe(l.url);
  }

  protected kindLabel(kind: string): string {
    return kind === 'exchange' ? this.i18n.t('trd.kind.exchange') : this.i18n.t('trd.kind.search');
  }

  // ---------------------------------------------------------------- grupos

  protected createGroup(): void {
    const name = this.newGroup().trim();
    if (!name) return;
    const g = this.store.addGroup(name);
    this.newGroup.set('');
    this.startAdd(g.id);
  }

  protected startRename(g: TradeGroup): void {
    this.renaming.set(g.id);
    this.renameText.set(g.name);
  }

  protected saveRename(): void {
    const id = this.renaming();
    if (id) this.store.renameGroup(id, this.renameText());
    this.renaming.set(null);
  }

  protected async openAll(g: TradeGroup): Promise<void> {
    for (const l of g.links) {
      await this.open(l, false);
      await new Promise((r) => setTimeout(r, 350)); // dá tempo do navegador abrir cada aba
    }
  }

  // ---------------------------------------------------------------- links

  protected startAdd(groupId: string): void {
    this.formGroup.set(groupId);
    this.formLink.set(null);
    this.formName.set('');
    this.formUrl.set('');
    this.formError.set(false);
  }

  protected startEdit(groupId: string, l: TradeLink): void {
    this.formGroup.set(groupId);
    this.formLink.set(l.id);
    this.formName.set(l.name);
    this.formUrl.set(l.url);
    this.formError.set(false);
  }

  protected cancelForm(): void {
    this.formGroup.set(null);
    this.formLink.set(null);
  }

  protected saveForm(): void {
    const g = this.formGroup();
    if (!g) return;
    const id = this.formLink();
    const ok = id
      ? this.store.updateLink(g, id, this.formName(), this.formUrl())
      : this.store.addLink(g, this.formName(), this.formUrl());
    if (!ok) {
      this.formError.set(true);
      return;
    }
    this.cancelForm();
  }

  protected async open(l: TradeLink, flash = true): Promise<void> {
    try {
      await this.store.open(l.url);
      if (flash) this.flash(this.i18n.t('trd.opened', { name: l.name }));
    } catch {
      this.flash(this.i18n.t('trd.openError'));
    }
  }

  protected async copy(l: TradeLink): Promise<void> {
    try {
      await navigator.clipboard.writeText(l.url);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = l.url;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
    }
    this.flash(this.i18n.t('trd.copied', { name: l.name }));
  }

  // ---------------------------------------------------------------- excluir

  protected isPending(kind: 'group' | 'link', id: string): boolean {
    const p = this.confirm();
    return !!p && p.kind === kind && p.id === id;
  }

  protected doDelete(): void {
    const p = this.confirm();
    if (p?.kind === 'group') this.store.removeGroup(p.id);
    if (p?.kind === 'link') this.store.removeLink(p.group, p.id);
    this.confirm.set(null);
  }

  private flash(m: string): void {
    this.toast.set(m);
    setTimeout(() => this.toast() === m && this.toast.set(''), 2500);
  }
}
