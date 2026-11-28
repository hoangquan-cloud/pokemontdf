import { OwnedPokemon, PlayerSaveData } from '../types/pokemon';

const SAVE_KEY = 'pokedefense_kanto_hoenn_v1';

export function createStarterSave(): PlayerSaveData {
  const starters: OwnedPokemon[] = [
    { uid: 'starter-bulba', speciesId: 1, stars: 1, equippedItemId: null, equippedMegaStoneId: null },
    { uid: 'starter-char', speciesId: 4, stars: 1, equippedItemId: null, equippedMegaStoneId: null },
    { uid: 'starter-mudkip', speciesId: 258, stars: 1, equippedItemId: null, equippedMegaStoneId: null },
    { uid: 'starter-pika', speciesId: 172, stars: 1, equippedItemId: null, equippedMegaStoneId: null },
  ];

  return {
    gold: 1200,
    diamonds: 1000,
    hasMegaRing: false,
    ownedPokemon: starters,
    teamUids: starters.map((s) => s.uid),
    unlockedPokedexIds: [1, 4, 258, 172, 25],
    inventoryItems: {
      charcoal: 1,
    },
    ownedMegaStones: [],
    clearedMapIds: [],
    clearedTrialIds: [],
    highestEndlessWave: 0,
    gachaPity: 0,
    muted: false,
  };
}

export function loadSaveData(): PlayerSaveData {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return createStarterSave();
    const parsed = JSON.parse(raw) as Partial<PlayerSaveData>;
    const fallback = createStarterSave();
    return {
      ...fallback,
      ...parsed,
      ownedPokemon: Array.isArray(parsed.ownedPokemon) && parsed.ownedPokemon.length > 0
        ? parsed.ownedPokemon
        : fallback.ownedPokemon,
      teamUids: Array.isArray(parsed.teamUids) && parsed.teamUids.length > 0
        ? parsed.teamUids
        : fallback.teamUids,
      unlockedPokedexIds: Array.isArray(parsed.unlockedPokedexIds)
        ? parsed.unlockedPokedexIds
        : fallback.unlockedPokedexIds,
      inventoryItems: parsed.inventoryItems || fallback.inventoryItems,
      ownedMegaStones: Array.isArray(parsed.ownedMegaStones) ? parsed.ownedMegaStones : [],
      clearedMapIds: Array.isArray(parsed.clearedMapIds) ? parsed.clearedMapIds : [],
      clearedTrialIds: Array.isArray(parsed.clearedTrialIds) ? parsed.clearedTrialIds : [],
    };
  } catch {
    return createStarterSave();
  }
}

export function persistSaveData(data: PlayerSaveData): void {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(data));
  } catch {
    // ignore storage quota errors
  }
}
