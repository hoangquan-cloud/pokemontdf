import { useEffect, useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { BattleArena } from './components/BattleArena';
import { GachaView } from './components/GachaView';
import { MapSelectView } from './components/MapSelectView';
import { PokedexView } from './components/PokedexView';
import { ShopInventoryView } from './components/ShopInventoryView';
import { TeamView } from './components/TeamView';
import { getItemById } from './data/items';
import { POKEMON_ROSTER } from './data/pokemonRoster';
import { GameMode, MapDef, MegaTrialDef, PlayerSaveData, PokemonSpecies } from './types/pokemon';
import { soundFX } from './utils/sound';
import { loadSaveData, persistSaveData } from './utils/storage';

type HubTab = 'maps' | 'team' | 'gacha' | 'pokedex' | 'shop';

export default function App() {
  const [save, setSave] = useState<PlayerSaveData>(() => {
    const loaded = loadSaveData();
    soundFX.muted = loaded.muted;
    return loaded;
  });

  const [activeTab, setActiveTab] = useState<HubTab>('maps');
  const [battleSession, setBattleSession] = useState<{
    mode: GameMode;
    map: MapDef;
    trial?: MegaTrialDef;
  } | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  useEffect(() => {
    persistSaveData(save);
  }, [save]);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => {
      setToastMsg((prev) => (prev === msg ? null : prev));
    }, 3000);
  };

  const toggleMute = () => {
    setSave((prev) => {
      const nextMuted = !prev.muted;
      soundFX.muted = nextMuted;
      return { ...prev, muted: nextMuted };
    });
  };

  const handleUpdateTeam = (newTeamUids: string[]) => {
    soundFX.click();
    setSave((prev) => ({ ...prev, teamUids: newTeamUids }));
  };

  const handleEquipItem = (pokemonUid: string, itemId: string | null) => {
    soundFX.click();
    setSave((prev) => ({
      ...prev,
      ownedPokemon: prev.ownedPokemon.map((p) =>
        p.uid === pokemonUid ? { ...p, equippedItemId: itemId } : p
      ),
    }));
  };

  const handleEquipMegaStone = (pokemonUid: string, stoneId: string | null) => {
    soundFX.click();
    setSave((prev) => ({
      ...prev,
      ownedPokemon: prev.ownedPokemon.map((p) =>
        p.uid === pokemonUid ? { ...p, equippedMegaStoneId: stoneId } : p
      ),
    }));
  };

  const handleBuyItem = (itemId: string) => {
    const item = getItemById(itemId);
    if (!item || save.gold < item.goldPrice) return;
    soundFX.click();
    setSave((prev) => ({
      ...prev,
      gold: prev.gold - item.goldPrice,
      inventoryItems: {
        ...prev.inventoryItems,
        [itemId]: (prev.inventoryItems[itemId] || 0) + 1,
      },
    }));
    showToast(`Purchased ${item.name}!`);
  };

  const handleGachaPull = (
    count: 1 | 10,
    banner: 'kanto' | 'hoenn' | 'select_legendary' = 'kanto',
    selectedLegendaryId?: number
  ) => {
    const cost = count === 1 ? 100 : 900;
    if (save.diamonds < cost) return [];

    const fullPool = POKEMON_ROSTER.filter((p) => p.isGachaPool);
    const regionalPool =
      banner === 'kanto'
        ? fullPool.filter((p) => p.region === 'kanto')
        : banner === 'hoenn'
        ? fullPool.filter((p) => p.region === 'hoenn')
        : fullPool;

    const byRarity = {
      legendary: regionalPool.filter((p) => p.rarity === 'legendary'),
      epic: regionalPool.filter((p) => p.rarity === 'epic'),
      rare: regionalPool.filter((p) => p.rarity === 'rare'),
      common: regionalPool.filter((p) => p.rarity === 'common'),
    };

    const targetLegendary =
      banner === 'select_legendary' && selectedLegendaryId
        ? fullPool.find((p) => p.id === selectedLegendaryId && p.rarity === 'legendary')
        : undefined;

    let currentPity = save.gachaPity;
    let nextOwned = [...save.ownedPokemon];
    let nextPokedex = new Set(save.unlockedPokedexIds);
    let bonusGoldTotal = 0;

    const pullResults: { species: PokemonSpecies; isDuplicate: boolean; bonusGold: number }[] = [];

    for (let i = 0; i < count; i++) {
      currentPity += 1;
      const roll = Math.random();
      let tier: 'legendary' | 'epic' | 'rare' | 'common' = 'common';
      if (currentPity >= 50 || roll < 0.04) {
        tier = 'legendary';
        currentPity = 0;
      } else if (roll < 0.20 || (count === 10 && i === 9 && !pullResults.some((r) => r.species.rarity !== 'common'))) {
        tier = 'epic';
      } else if (roll < 0.55) {
        tier = 'rare';
      }

      const candidates = byRarity[tier].length > 0 ? byRarity[tier] : regionalPool;
      const chosen =
        tier === 'legendary' && targetLegendary
          ? targetLegendary
          : candidates[Math.floor(Math.random() * candidates.length)];

      const existingIdx = nextOwned.findIndex((o) => o.speciesId === chosen.id);
      if (existingIdx !== -1) {
        const refund = tier === 'legendary' ? 400 : tier === 'epic' ? 180 : tier === 'rare' ? 90 : 45;
        bonusGoldTotal += refund;
        nextOwned[existingIdx] = {
          ...nextOwned[existingIdx],
          stars: Math.min(10, nextOwned[existingIdx].stars + 1),
        };
        pullResults.push({ species: chosen, isDuplicate: true, bonusGold: refund });
      } else {
        nextOwned.push({
          uid: `poke-${chosen.id}-${Date.now()}-${i}`,
          speciesId: chosen.id,
          stars: 1,
          equippedItemId: null,
          equippedMegaStoneId: null,
        });
        nextPokedex.add(chosen.id);
        pullResults.push({ species: chosen, isDuplicate: false, bonusGold: 0 });
      }
    }

    const gotLegendary = pullResults.some((r) => r.species.rarity === 'legendary');
    soundFX.gachaReveal(gotLegendary);

    setSave((prev) => ({
      ...prev,
      diamonds: prev.diamonds - cost,
      gold: prev.gold + bonusGoldTotal,
      gachaPity: currentPity,
      ownedPokemon: nextOwned,
      unlockedPokedexIds: Array.from(nextPokedex),
    }));

    return pullResults;
  };

  const handleUnlockPokedex = (speciesIds: number[]) => {
    setSave((prev) => {
      const merged = new Set([...prev.unlockedPokedexIds, ...speciesIds]);
      if (merged.size === prev.unlockedPokedexIds.length) return prev;
      return { ...prev, unlockedPokedexIds: Array.from(merged) };
    });
  };

  const handleGrantRewards = (payload: {
    gold: number;
    diamonds: number;
    clearedMapId?: string;
    clearedTrialId?: string;
    megaStoneId?: string;
    unlockMegaRing?: boolean;
    endlessWave?: number;
  }) => {
    setSave((prev) => {
      const clearedMapIds =
        payload.clearedMapId && !prev.clearedMapIds.includes(payload.clearedMapId)
          ? [...prev.clearedMapIds, payload.clearedMapId]
          : prev.clearedMapIds;

      const clearedTrialIds =
        payload.clearedTrialId && !prev.clearedTrialIds.includes(payload.clearedTrialId)
          ? [...prev.clearedTrialIds, payload.clearedTrialId]
          : prev.clearedTrialIds;

      const ownedMegaStones =
        payload.megaStoneId && !prev.ownedMegaStones.includes(payload.megaStoneId)
          ? [...prev.ownedMegaStones, payload.megaStoneId]
          : prev.ownedMegaStones;

      return {
        ...prev,
        gold: prev.gold + payload.gold,
        diamonds: prev.diamonds + payload.diamonds,
        hasMegaRing: prev.hasMegaRing || !!payload.unlockMegaRing,
        clearedMapIds,
        clearedTrialIds,
        ownedMegaStones,
        highestEndlessWave: payload.endlessWave
          ? Math.max(prev.highestEndlessWave, payload.endlessWave)
          : prev.highestEndlessWave,
      };
    });
  };

  return (
    <div className="min-h-screen bg-[#0b1120] text-slate-100 flex flex-col">
      {/* Clean 3-Zone Top Bar */}
      <header className="border-b-2 border-slate-800 bg-slate-950/95 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between gap-6">
          {/* Zone 1: Brand Title */}
          <button
            onClick={() => {
              if (!battleSession) setActiveTab('maps');
            }}
            className="font-pixel text-xl font-bold tracking-tight text-amber-400 whitespace-nowrap shrink-0"
          >
            PokéDefense Pixel
          </button>

          {/* Zone 2: Navigation Tabs (when in Hub) */}
          {!battleSession ? (
            <nav className="hidden md:flex items-center gap-6 text-sm font-semibold">
              {(
                [
                  { id: 'maps', label: 'Maps' },
                  { id: 'team', label: 'Squad' },
                  { id: 'gacha', label: 'Gacha' },
                  { id: 'pokedex', label: 'Pokédex' },
                  { id: 'shop', label: 'Shop & Bag' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => {
                    soundFX.click();
                    setActiveTab(tab.id);
                  }}
                  className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                    activeTab === tab.id
                      ? 'border-amber-400 text-amber-300'
                      : 'border-transparent text-slate-400 hover:text-slate-100'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </nav>
          ) : (
            <div className="hidden md:block text-sm font-semibold text-slate-300 whitespace-nowrap shrink-0">
              In Battle · {battleSession.map.name}
            </div>
          )}

          {/* Zone 3: Currencies & Audio Control */}
          <div className="flex items-center gap-3 font-mono-num text-xs shrink-0">
            <span className="text-amber-300 font-bold whitespace-nowrap">
              {save.gold.toLocaleString()} Gold
            </span>
            <span className="text-slate-600" aria-hidden="true">
              /
            </span>
            <span className="text-sky-300 font-bold whitespace-nowrap">
              {save.diamonds.toLocaleString()} 💎
            </span>
            <button
              onClick={toggleMute}
              title={save.muted ? 'Unmute Sound' : 'Mute Sound'}
              className="p-2 bg-slate-900 border border-slate-700 text-slate-300 hover:text-white"
            >
              {save.muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Mobile Nav Row */}
        {!battleSession && (
          <div className="flex md:hidden items-center justify-around border-t border-slate-800 bg-slate-950 px-2 py-2 text-xs font-bold">
            {(
              [
                { id: 'maps', label: 'Maps' },
                { id: 'team', label: 'Squad' },
                { id: 'gacha', label: 'Gacha' },
                { id: 'pokedex', label: 'Pokédex' },
                { id: 'shop', label: 'Shop' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                onClick={() => {
                  soundFX.click();
                  setActiveTab(tab.id);
                }}
                className={`px-2 py-1 whitespace-nowrap ${
                  activeTab === tab.id ? 'text-amber-300' : 'text-slate-400'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        )}
      </header>

      {/* Toast Notification */}
      {toastMsg && (
        <div className="fixed bottom-5 right-5 z-50 pixel-panel bg-emerald-500 text-slate-950 px-4 py-2.5 text-xs font-bold">
          {toastMsg}
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6">
        {battleSession ? (
          <BattleArena
            mode={battleSession.mode}
            map={battleSession.map}
            trial={battleSession.trial}
            save={save}
            onExit={() => setBattleSession(null)}
            onUnlockPokedex={handleUnlockPokedex}
            onGrantRewards={handleGrantRewards}
          />
        ) : (
          <>
            {activeTab === 'maps' && (
              <MapSelectView
                save={save}
                onStartBattle={(mode, map, trial) => {
                  soundFX.click();
                  setBattleSession({ mode, map, trial });
                }}
              />
            )}
            {activeTab === 'team' && (
              <TeamView
                save={save}
                onUpdateTeam={handleUpdateTeam}
                onEquipItem={handleEquipItem}
                onEquipMegaStone={handleEquipMegaStone}
              />
            )}
            {activeTab === 'gacha' && (
              <GachaView save={save} onPull={handleGachaPull} />
            )}
            {activeTab === 'pokedex' && <PokedexView save={save} />}
            {activeTab === 'shop' && (
              <ShopInventoryView save={save} onBuyItem={handleBuyItem} />
            )}
          </>
        )}
      </main>
    </div>
  );
}
