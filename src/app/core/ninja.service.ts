import { Injectable } from '@angular/core';
import { invoke } from '@tauri-apps/api/core';

/** Categorias do câmbio do poe.ninja (a mesma lista fechada do lado em Rust, src-tauri/src/ninja.rs). */
export const CATEGORIES = ['Currency', 'Fragment', 'DivinationCard', 'Essence', 'Fossil', 'Oil', 'DeliriumOrb', 'Omen', 'Tattoo'] as const;
export type Category = (typeof CATEGORIES)[number];

export interface League {
  name: string;
  displayName: string;
}

export interface Leagues {
  list: League[];
  suggested: string;
}

export interface PriceLine {
  id: string;
  name: string;
  image: string;
  chaos: number;
  change: number | null;
  volume: number | null;
  spark: number[];
}

export interface Overview {
  league: string;
  category: Category;
  divineChaos: number | null;
  lines: PriceLine[];
  fetchedAt: number;
}

/** Fala com o poe.ninja através do processo em Rust (a interface não acessa a rede). */
@Injectable({ providedIn: 'root' })
export class NinjaService {
  leagues(): Promise<Leagues> {
    return invoke<Leagues>('ninja_leagues');
  }

  overview(league: string, category: Category, force = false): Promise<Overview> {
    return invoke<Overview>('ninja_overview', { league, category, force });
  }
}
