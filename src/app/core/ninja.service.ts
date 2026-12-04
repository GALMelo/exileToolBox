import { Injectable } from '@angular/core';
import { invoke } from '@tauri-apps/api/core';

/**
 * Categorias do poe.ninja, em grupos como na lateral do site (a mesma lista fechada do lado em Rust,
 * src-tauri/src/ninja.rs). As de "câmbio" vêm com volume; as de itens do stash, com a quantidade de anúncios.
 */
export const CATEGORY_GROUPS = [
  {
    key: 'general',
    items: [
      'Currency',
      'Fragment',
      'Wombgift',
      'Runegraft',
      'AllflameEmber',
      'Corpse',
      'Viscera',
      'Tattoo',
      'Omen',
      'Ducat',
      'EnshroudingCrystal',
      'DivinationCard',
      'Artifact',
      'Oil',
    ],
  },
  {
    key: 'equipment',
    items: [
      'UniqueWeapon',
      'UniqueArmour',
      'UniqueAccessory',
      'UniqueFlask',
      'UniqueJewel',
      'ForbiddenJewel',
      'ShrineBelt',
      'UniqueTincture',
      'UniqueRelic',
      'SkillGem',
      'ImbuedGem',
      'ClusterJewel',
    ],
  },
  {
    key: 'crafting',
    items: ['BaseType', 'Flask', 'Fossil', 'Resonator', 'Beast', 'Essence', 'DeliriumOrb'],
  },
] as const;

export type Category = (typeof CATEGORY_GROUPS)[number]['items'][number];
export const CATEGORIES: readonly Category[] = CATEGORY_GROUPS.flatMap((g) => g.items);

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
  /** Itens do stash: anúncios, variante ("6L", "Shaper", "1/20"...), base, gema, corrompido, links, nível. */
  listings?: number;
  variant?: string;
  baseType?: string;
  gemLevel?: number;
  gemQuality?: number;
  corrupted?: boolean;
  links?: number;
  level?: number;
}

export interface Overview {
  league: string;
  category: Category;
  kind: 'exchange' | 'stash';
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
