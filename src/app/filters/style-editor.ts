import { Component, computed, inject, model } from '@angular/core';
import { EFFECT_COLORS, FilterStyle, ICON_SHAPES, Rgba, SOUND_IDS } from '../core/filter.service';
import { I18n } from '../i18n/i18n.service';

type ColorKey = 'textColor' | 'borderColor' | 'backgroundColor';

const DEFAULTS: Record<ColorKey, Rgba> = {
  textColor: [255, 255, 255, 255],
  borderColor: [255, 255, 255, 255],
  backgroundColor: [0, 0, 0, 240],
};

const hex = (c: Rgba) => '#' + c.slice(0, 3).map((n) => n.toString(16).padStart(2, '0')).join('');

/** Editor do visual de uma regra: cores, tamanho, som, feixe e ícone do minimapa. */
@Component({
  selector: 'app-style-editor',
  templateUrl: './style-editor.html',
  styleUrl: './style-editor.scss',
})
export class StyleEditor {
  protected readonly i18n = inject(I18n);
  readonly style = model.required<FilterStyle>();

  protected readonly effectColors = EFFECT_COLORS;
  protected readonly shapes = ICON_SHAPES;
  protected readonly colorRows: { key: ColorKey; label: 'flt.text' | 'flt.border' | 'flt.background' }[] = [
    { key: 'textColor', label: 'flt.text' },
    { key: 'borderColor', label: 'flt.border' },
    { key: 'backgroundColor', label: 'flt.background' },
  ];
  /** Sons numerados + o som atual, se for um som com nome. */
  protected readonly soundIds = computed(() => {
    const cur = this.style().sound?.id;
    return cur && !SOUND_IDS.includes(cur) ? [...SOUND_IDS, cur] : SOUND_IDS;
  });

  protected hex = hex;

  private patch(p: Partial<FilterStyle>): void {
    this.style.set({ ...this.style(), ...p });
  }

  // ---- tamanho
  protected toggleSize(on: boolean): void {
    this.patch({ fontSize: on ? 40 : null });
  }
  protected setSize(v: string): void {
    const n = Math.max(1, Math.min(45, Math.round(Number(v) || 32)));
    this.patch({ fontSize: n });
  }

  // ---- cores
  protected toggleColor(key: ColorKey, on: boolean): void {
    this.patch({ [key]: on ? [...DEFAULTS[key]] : null });
  }
  protected setColor(key: ColorKey, value: string): void {
    const c = this.style()[key] ?? DEFAULTS[key];
    const n = parseInt(value.slice(1), 16);
    this.patch({ [key]: [(n >> 16) & 255, (n >> 8) & 255, n & 255, c[3]] as Rgba });
  }
  protected setAlpha(key: ColorKey, value: string): void {
    const c = this.style()[key] ?? DEFAULTS[key];
    this.patch({ [key]: [c[0], c[1], c[2], Number(value)] as Rgba });
  }

  // ---- som
  protected toggleSound(on: boolean): void {
    this.patch({ sound: on ? { id: '1', volume: 300, positional: false } : null });
  }
  protected setSound(p: Partial<NonNullable<FilterStyle['sound']>>): void {
    const s = this.style().sound;
    if (s) this.patch({ sound: { ...s, ...p } });
  }

  // ---- feixe
  protected toggleEffect(on: boolean): void {
    this.patch({ effect: on ? { color: 'Red', temp: false } : null });
  }
  protected setEffect(p: Partial<NonNullable<FilterStyle['effect']>>): void {
    const e = this.style().effect;
    if (e) this.patch({ effect: { ...e, ...p } });
  }

  // ---- ícone do minimapa
  protected toggleIcon(on: boolean): void {
    this.patch({ icon: on ? { size: 1, color: 'Red', shape: 'Star' } : null });
  }
  protected setIcon(p: Partial<NonNullable<FilterStyle['icon']>>): void {
    const i = this.style().icon;
    if (i) this.patch({ icon: { ...i, ...p } });
  }
}
