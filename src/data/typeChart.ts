import { PokemonType } from '../types/pokemon';

export const TYPE_META: Record<
  PokemonType,
  { vnName: string; color: string; bgHex: string; textHex: string }
> = {
  normal: { vnName: 'Normal', color: '#A8A77A', bgHex: '#64748b', textHex: '#f8fafc' },
  fire: { vnName: 'Fire', color: '#EE8130', bgHex: '#dc2626', textHex: '#fff7ed' },
  water: { vnName: 'Water', color: '#6390F0', bgHex: '#2563eb', textHex: '#eff6ff' },
  grass: { vnName: 'Grass', color: '#7AC74C', bgHex: '#16a34a', textHex: '#f0fdf4' },
  electric: { vnName: 'Electric', color: '#F7D02C', bgHex: '#eab308', textHex: '#0f172a' },
  ice: { vnName: 'Ice', color: '#96D9D6', bgHex: '#0891b2', textHex: '#ecfeff' },
  fighting: { vnName: 'Fighting', color: '#C22E28', bgHex: '#991b1b', textHex: '#fef2f2' },
  poison: { vnName: 'Poison', color: '#A33EA1', bgHex: '#9333ea', textHex: '#faf5ff' },
  ground: { vnName: 'Ground', color: '#E2BF65', bgHex: '#b45309', textHex: '#fffbeb' },
  flying: { vnName: 'Flying', color: '#A98FF3', bgHex: '#4f46e5', textHex: '#eef2ff' },
  psychic: { vnName: 'Psychic', color: '#F95587', bgHex: '#db2777', textHex: '#fdf2f8' },
  bug: { vnName: 'Bug', color: '#A6B91A', bgHex: '#65a30d', textHex: '#f7fee7' },
  rock: { vnName: 'Rock', color: '#B6A136', bgHex: '#854d0e', textHex: '#fefce8' },
  ghost: { vnName: 'Ghost', color: '#735797', bgHex: '#581c87', textHex: '#faf5ff' },
  dragon: { vnName: 'Dragon', color: '#6F35FC', bgHex: '#4338ca', textHex: '#eef2ff' },
  dark: { vnName: 'Dark', color: '#705746', bgHex: '#334155', textHex: '#f1f5f9' },
  steel: { vnName: 'Steel', color: '#B7B7CE', bgHex: '#475569', textHex: '#f8fafc' },
  fairy: { vnName: 'Fairy', color: '#D685AD', bgHex: '#ec4899', textHex: '#fdf2f8' },
};

// Traditional Pokemon Type Effectiveness Chart
const CHART: Partial<Record<PokemonType, Partial<Record<PokemonType, number>>>> = {
  normal: { rock: 0.5, ghost: 0.1, steel: 0.5 },
  fire: { fire: 0.5, water: 0.5, grass: 2, ice: 2, bug: 2, rock: 0.5, dragon: 0.5, steel: 2 },
  water: { fire: 2, water: 0.5, grass: 0.5, ground: 2, rock: 2, dragon: 0.5 },
  grass: { fire: 0.5, water: 2, grass: 0.5, poison: 0.5, ground: 2, flying: 0.5, bug: 0.5, rock: 2, dragon: 0.5, steel: 0.5 },
  electric: { water: 2, grass: 0.5, electric: 0.5, ground: 0.1, flying: 2, dragon: 0.5 },
  ice: { fire: 0.5, water: 0.5, grass: 2, ice: 0.5, ground: 2, flying: 2, dragon: 2, steel: 0.5 },
  fighting: { normal: 2, ice: 2, poison: 0.5, flying: 0.5, psychic: 0.5, bug: 0.5, rock: 2, ghost: 0.1, dark: 2, steel: 2, fairy: 0.5 },
  poison: { grass: 2, poison: 0.5, ground: 0.5, rock: 0.5, ghost: 0.5, steel: 0.1, fairy: 2 },
  ground: { fire: 2, grass: 0.5, electric: 2, poison: 2, flying: 0.1, bug: 0.5, rock: 2, steel: 2 },
  flying: { grass: 2, electric: 0.5, fighting: 2, bug: 2, rock: 0.5, steel: 0.5 },
  psychic: { fighting: 2, poison: 2, psychic: 0.5, dark: 0.1, steel: 0.5 },
  bug: { fire: 0.5, grass: 2, fighting: 0.5, poison: 0.5, flying: 0.5, psychic: 2, ghost: 0.5, dark: 2, steel: 0.5, fairy: 0.5 },
  rock: { fire: 2, ice: 2, fighting: 0.5, ground: 0.5, flying: 2, bug: 2, steel: 0.5 },
  ghost: { normal: 0.1, psychic: 2, ghost: 2, dark: 0.5 },
  dragon: { dragon: 2, steel: 0.5, fairy: 0.1 },
  dark: { fighting: 0.5, psychic: 2, ghost: 2, dark: 0.5, fairy: 0.5 },
  steel: { fire: 0.5, water: 0.5, electric: 0.5, ice: 2, rock: 2, steel: 0.5, fairy: 2 },
  fairy: { fire: 0.5, fighting: 2, poison: 0.5, dragon: 2, dark: 2, steel: 0.5 },
};

export function getTypeEffectiveness(
  attackType: PokemonType,
  defenderTypes: PokemonType[]
): number {
  let mult = 1;
  const row = CHART[attackType];
  if (!row) return 1;
  for (const defType of defenderTypes) {
    const val = row[defType];
    if (val !== undefined) {
      mult *= val;
    }
  }
  return mult;
}
