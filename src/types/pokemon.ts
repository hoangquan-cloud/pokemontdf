export type PokemonType =
  | 'normal'
  | 'fire'
  | 'water'
  | 'grass'
  | 'electric'
  | 'ice'
  | 'fighting'
  | 'poison'
  | 'ground'
  | 'flying'
  | 'psychic'
  | 'bug'
  | 'rock'
  | 'ghost'
  | 'dragon'
  | 'dark'
  | 'steel'
  | 'fairy';

export type Region = 'kanto' | 'hoenn' | 'special';

export type Rarity = 'common' | 'rare' | 'epic' | 'legendary';

export type DamageCategory = 'physical' | 'special';

export type WeatherType =
  | 'clear'
  | 'sun'
  | 'rain'
  | 'sandstorm'
  | 'hail'
  | 'wind';

export type GameMode = 'normal' | 'endless' | 'trial';

export type TargetPriority = 'first' | 'strongest' | 'closest';

export interface BaseStats {
  hp: number;
  atk: number;
  def: number;
  spAtk: number;
  spDef: number;
  spd: number;
}

export interface PassiveSkill {
  id: string;
  name: string;
  description: string;
  effectType:
    | 'weather_boost'
    | 'crit_aura'
    | 'speed_aura'
    | 'burn_hit'
    | 'poison_hit'
    | 'slow_aura'
    | 'armor_shred'
    | 'execute'
    | 'chain_hit'
    | 'type_mastery'
    | 'dragon_fury';
  value: number;
}

export interface ActiveSkill {
  id: string;
  name: string;
  description: string;
  cooldown: number; // in seconds
  powerMultiplier: number;
  aoeRadius: number; // in grid tiles (0 = single target)
  statusEffect?: 'burn' | 'stun' | 'slow' | 'poison' | 'armor_break';
  statusDuration?: number;
  pierceCount?: number;
}

export type MoveDeliveryType =
  | 'projectile'
  | 'melee'
  | 'dash'
  | 'beam'
  | 'nova'
  | 'sky'
  | 'bolt';

export interface PokemonMove {
  id: string;
  name: string;
  type: PokemonType;
  category: DamageCategory;
  powerMultiplier: number;
  cooldown: number; // seconds before this move can fire again
  delivery: MoveDeliveryType;
  aoeRadius: number; // 0 = single target
  critBonus?: number;
  armorPierce?: number; // extra defense ignore ratio
  hitCount?: number; // multi-hit moves (e.g. Double Kick)
  statusEffect?: 'burn' | 'stun' | 'slow' | 'poison' | 'armor_break';
  statusDuration?: number;
  statusChance?: number;
  description: string;
}

export interface LearnableMove {
  learnLevel: number;
  move: PokemonMove;
}

export interface EvolutionStage {
  speciesId: number;
  name: string;
  spriteId: number;
  types: PokemonType[];
  stats: BaseStats;
  evolveLevel?: number; // 7 or 16
  nextFormId?: number;
}

export interface MegaForm {
  name: string;
  spriteId: number;
  megaStoneId: string;
  types: PokemonType[];
  category?: DamageCategory;
  stats: BaseStats;
  passive: PassiveSkill;
  active?: ActiveSkill;
}

export interface PokemonSpecies {
  id: number; // National Pokedex ID
  spriteId: number; // PokeAPI sprite ID
  name: string;
  region: Region;
  rarity: Rarity;
  types: PokemonType[];
  category: DamageCategory;
  stats: BaseStats;
  range: number; // in grid cells
  deployCost: number; // Battle cash
  passive: PassiveSkill;
  active?: ActiveSkill;
  learnset: LearnableMove[];
  // Evolution line info (base species evolves at lv 7 and lv 16)
  evolvesAt7?: {
    id: number;
    spriteId: number;
    name: string;
    types: PokemonType[];
    stats: BaseStats;
  };
  evolvesAt16?: {
    id: number;
    spriteId: number;
    name: string;
    types: PokemonType[];
    stats: BaseStats;
    passive?: PassiveSkill;
    active?: ActiveSkill;
  };
  megaForm?: MegaForm;
  megaForms?: MegaForm[];
  // Castform or special weather shift
  weatherTransform?: boolean;
  isGachaPool?: boolean;
}

export interface NatureDef {
  id: string;
  name: string;
  vnName: string;
  plusStat?: keyof BaseStats;
  minusStat?: keyof BaseStats;
  description: string;
}

export type ItemCategory = 'held' | 'consumable' | 'mega_stone';

export interface GameItem {
  id: string;
  name: string;
  category: ItemCategory;
  description: string;
  goldPrice: number;
  iconColor: string;
  spriteItemSlug?: string; // PokeAPI item sprite slug
  statBoosts?: Partial<BaseStats>;
  statMultipliers?: Partial<Record<keyof BaseStats, number>>;
  attackSpeedBonus?: number;
  skillHaste?: number;
  rangeBonus?: number;
  damageBonus?: number;
  critBonus?: number;
  superEffectiveBonus?: number;
  slowOnHit?: number;
  typeBoost?: { type: PokemonType; multiplier: number };
  megaTargetSpeciesId?: number;
}

export interface OwnedPokemon {
  uid: string;
  speciesId: number;
  stars: number; // duplicate upgrades
  equippedItemId: string | null;
  equippedMegaStoneId: string | null;
}

export interface GridPoint {
  x: number; // column 0..15
  y: number; // row 0..9
}

export interface MapDef {
  id: string;
  name: string;
  region: 'kanto' | 'hoenn';
  description: string;
  weather: WeatherType;
  difficulty: number; // 1..6
  unlockOrder: number;
  legendaryBossId: number;
  legendaryBossName: string;
  minibossId: number;
  minibossName: string;
  theme: {
    groundA: string;
    groundB: string;
    pathColor: string;
    pathBorder: string;
    accent: string;
  };
  // Waypoints in grid coordinates (cols: 16, rows: 10)
  waypoints: GridPoint[];
  rewardGold: number; // First Clear reward
  rewardDiamonds: number; // First Clear reward
  repeatRewardGold: number;
  repeatRewardDiamonds: number;
}

export interface MegaTrialDef {
  id: string;
  name: string;
  region: 'kanto' | 'hoenn';
  megaStoneId: string;
  targetSpeciesId: number;
  bossName: string;
  bossSpriteId: number;
  bossTypes: PokemonType[];
  weather: WeatherType;
  mapId: string;
  recommendedPower: string;
}

export interface PlayerSaveData {
  gold: number; // Persistent Gold for Shop
  diamonds: number; // Persistent Diamonds for Gacha
  hasMegaRing: boolean; // Unlocked at Endless Wave 100
  ownedPokemon: OwnedPokemon[];
  teamUids: string[]; // Up to 6 deployed squad slots
  unlockedPokedexIds: number[]; // All species IDs seen/owned (including evolved forms)
  inventoryItems: Record<string, number>; // itemId -> count
  ownedMegaStones: string[];
  clearedMapIds: string[];
  clearedTrialIds: string[];
  highestEndlessWave: number;
  gachaPity: number;
  muted: boolean;
}
