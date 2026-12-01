import { Injectable } from '@angular/core';
import { invoke } from '@tauri-apps/api/core';

/** Tipos espelhados de src-tauri/src/filter.rs. */
export type Rgba = [number, number, number, number];

export interface Sound {
  id: string;
  volume: number | null;
  positional: boolean;
}

export interface Effect {
  color: string;
  temp: boolean;
}

export interface MinimapIcon {
  size: number;
  color: string;
  shape: string;
}

export interface FilterStyle {
  fontSize: number | null;
  textColor: Rgba | null;
  borderColor: Rgba | null;
  backgroundColor: Rgba | null;
  sound: Sound | null;
  effect: Effect | null;
  icon: MinimapIcon | null;
}

export interface FilterSection {
  id: string;
  title: string;
  category: string;
}

export interface FilterBlock {
  id: number;
  section: number;
  visibility: 'Show' | 'Hide' | 'Minimal';
  enabled: boolean;
  typeTag: string;
  tierTag: string;
  comment: string;
  classes: string[];
  baseTypes: string[];
  conditions: string[];
  style: FilterStyle;
}

export interface Highlight {
  baseType: string;
  style: FilterStyle;
}

export interface FilterDoc {
  path: string;
  name: string;
  /** Cópia criada pelo app (pode ser salva por cima). */
  isCopy: boolean;
  /** Filtro de origem, quando é cópia. */
  copyOf: string | null;
  hash: string;
  sections: FilterSection[];
  blocks: FilterBlock[];
  highlights: Highlight[];
}

export interface FilterFile {
  name: string;
  path: string;
  size: number;
  modified: number;
  isCopy: boolean;
  copyOf: string | null;
}

export interface BlockEdit {
  id: number;
  visibility: string;
  enabled: boolean;
  style: FilterStyle;
}

export interface SaveResult {
  path: string;
  backup: string | null;
}

/** Valores aceitos pelo jogo. */
export const EFFECT_COLORS = ['Red', 'Green', 'Blue', 'Brown', 'White', 'Yellow', 'Cyan', 'Grey', 'Orange', 'Pink', 'Purple'] as const;
export const ICON_SHAPES = ['Circle', 'Diamond', 'Hexagon', 'Square', 'Star', 'Triangle', 'Cross', 'Moon', 'Raindrop', 'Kite', 'Pentagon', 'UpsideDownHouse'] as const;
export const SOUND_IDS = Array.from({ length: 16 }, (_, i) => String(i + 1));

export const emptyStyle = (): FilterStyle => ({
  fontSize: null,
  textColor: null,
  borderColor: null,
  backgroundColor: null,
  sound: null,
  effect: null,
  icon: null,
});

export const cloneStyle = (s: FilterStyle): FilterStyle => JSON.parse(JSON.stringify(s));

/** Lê e grava filtros pelo processo em Rust (a interface não acessa o disco). */
@Injectable({ providedIn: 'root' })
export class FilterService {
  defaultDir(): Promise<string> {
    return invoke<string>('filter_default_dir');
  }

  list(dir: string): Promise<FilterFile[]> {
    return invoke<FilterFile[]>('filter_list', { dir });
  }

  load(path: string): Promise<FilterDoc> {
    return invoke<FilterDoc>('filter_load', { path });
  }

  /** Sem `newName`: salva por cima (só cópias do app). Com `newName`: cria uma cópia nova com esse nome. */
  save(path: string, hash: string, edits: BlockEdit[], highlights: Highlight[], newName?: string): Promise<SaveResult> {
    return invoke<SaveResult>('filter_save', { req: { path, hash, edits, highlights, newName: newName ?? null } });
  }
}
