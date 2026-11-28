import React, { useState } from 'react';
import { Check, Crown, Sparkles } from 'lucide-react';
import { POKEMON_ROSTER } from '../data/pokemonRoster';
import { PlayerSaveData, PokemonSpecies } from '../types/pokemon';
import { PokemonSprite } from './PokemonSprite';
import { TypeBadge } from './TypeBadge';

export type GachaBannerType = 'kanto' | 'hoenn' | 'select_legendary';

interface GachaPullResult {
  species: PokemonSpecies;
  isDuplicate: boolean;
  bonusGold: number;
}

interface GachaViewProps {
  save: PlayerSaveData;
  onPull: (
    count: 1 | 10,
    banner: GachaBannerType,
    selectedLegendaryId?: number
  ) => GachaPullResult[];
}

export const GachaView: React.FC<GachaViewProps> = ({ save, onPull }) => {
  const gachaPool = POKEMON_ROSTER.filter((p) => p.isGachaPool);
  const allLegendaries = gachaPool.filter((p) => p.rarity === 'legendary');

  const [banner, setBanner] = useState<GachaBannerType>('kanto');
  const [selectedLegendaryId, setSelectedLegendaryId] = useState<number>(
    allLegendaries[0]?.id || 150
  );
  const [results, setResults] = useState<GachaPullResult[]>([]);
  const [animating, setAnimating] = useState(false);

  const kantoPool = gachaPool.filter((p) => p.region === 'kanto');
  const hoennPool = gachaPool.filter((p) => p.region === 'hoenn');
  const kantoLegendaries = kantoPool.filter((p) => p.rarity === 'legendary');
  const hoennLegendaries = hoennPool.filter((p) => p.rarity === 'legendary');
  const selectedLegendary =
    allLegendaries.find((l) => l.id === selectedLegendaryId) || allLegendaries[0];

  const handleSummon = (count: 1 | 10) => {
    const cost = count === 1 ? 100 : 900;
    if (save.diamonds < cost || animating) return;
    if (banner === 'select_legendary' && !selectedLegendary) return;
    setAnimating(true);
    setResults([]);
    setTimeout(() => {
      const pulled = onPull(
        count,
        banner,
        banner === 'select_legendary' ? selectedLegendary?.id : undefined
      );
      setResults(pulled);
      setAnimating(false);
    }, 320);
  };

  const featuredList =
    banner === 'kanto'
      ? kantoLegendaries
      : banner === 'hoenn'
      ? hoennLegendaries
      : allLegendaries;

  const activePool =
    banner === 'kanto' ? kantoPool : banner === 'hoenn' ? hoennPool : gachaPool;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <h2 className="font-pixel text-2xl font-bold text-slate-100">
            Pokémon Summon (Gacha)
          </h2>
          <p className="text-sm text-slate-400">
            Choose a Kanto, Hoenn, or Target Legendary banner. Duplicates grant +1★ power-up and bonus Gold!
          </p>
        </div>
        <div className="text-xs font-mono-num bg-slate-900 border border-slate-700 px-3 py-2 text-slate-300">
          Shared Pity Counter: <strong className="text-amber-300">{save.gachaPity}/50</strong>
        </div>
      </div>

      {/* Banner Selector Tabs */}
      <div className="flex flex-wrap items-center gap-2 bg-slate-900 p-1.5 border-2 border-slate-700 w-fit">
        <button
          onClick={() => setBanner('kanto')}
          className={`px-4 py-2 text-xs sm:text-sm font-bold whitespace-nowrap shrink-0 transition-colors ${
            banner === 'kanto'
              ? 'bg-rose-500 text-slate-950'
              : 'text-slate-300 hover:bg-slate-800'
          }`}
        >
          Kanto Banner ({kantoPool.length})
        </button>
        <button
          onClick={() => setBanner('hoenn')}
          className={`px-4 py-2 text-xs sm:text-sm font-bold whitespace-nowrap shrink-0 transition-colors ${
            banner === 'hoenn'
              ? 'bg-sky-400 text-slate-950'
              : 'text-slate-300 hover:bg-slate-800'
          }`}
        >
          Hoenn Banner ({hoennPool.length})
        </button>
        <button
          onClick={() => setBanner('select_legendary')}
          className={`px-4 py-2 text-xs sm:text-sm font-bold flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors ${
            banner === 'select_legendary'
              ? 'bg-amber-400 text-slate-950'
              : 'text-slate-300 hover:bg-slate-800'
          }`}
        >
          <Crown className="w-4 h-4" />
          Target Legendary
        </button>
      </div>

      {/* Banner Card */}
      <div className="pixel-panel bg-slate-900 p-6 grid grid-cols-1 lg:grid-cols-3 gap-6 items-center">
        <div className="lg:col-span-2 space-y-4">
          <div
            className={`text-xs font-semibold ${
              banner === 'kanto'
                ? 'text-rose-300'
                : banner === 'hoenn'
                ? 'text-sky-300'
                : 'text-amber-300'
            }`}
          >
            {banner === 'kanto'
              ? 'Kanto Region Summon Portal'
              : banner === 'hoenn'
              ? 'Hoenn Region Summon Portal'
              : '100% Rate-Up Legendary Selection Banner'}
          </div>
          <h3 className="font-pixel text-3xl font-bold text-white">
            {banner === 'kanto'
              ? 'Kanto Legends & Starters'
              : banner === 'hoenn'
              ? 'Hoenn Legends & Titans'
              : `Target: ${selectedLegendary?.name || 'Select a Legendary'}`}
          </h3>
          <p className="text-sm text-slate-300 max-w-2xl leading-relaxed">
            {banner === 'select_legendary' ? (
              <>
                Every <span className="text-amber-300 font-bold">Legendary (4% / 50 Pity)</span> drop on
                this banner is <span className="text-emerald-300 font-bold">100% guaranteed</span> to be{' '}
                <strong className="text-white">{selectedLegendary?.name}</strong>! Other drops pull from
                both Kanto &amp; Hoenn ({activePool.length} Pokémon).
              </>
            ) : (
              <>
                Exclusively summons{' '}
                <strong className="text-white">
                  {banner === 'kanto' ? 'Kanto' : 'Hoenn'}
                </strong>{' '}
                Pokémon ({activePool.length} total). Drop Rates:{' '}
                <span className="text-amber-300 font-bold">Legendary 4%</span> ·{' '}
                <span className="text-purple-300 font-bold">Epic 16%</span> ·{' '}
                <span className="text-sky-300 font-bold">Rare 35%</span> ·{' '}
                <span className="text-slate-200 font-bold">Common 45%</span>.
              </>
            )}
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              onClick={() => handleSummon(1)}
              disabled={save.diamonds < 100 || animating}
              className="pixel-btn bg-sky-400 text-slate-950 px-5 py-3 text-sm font-bold flex items-center gap-2 whitespace-nowrap shrink-0"
            >
              <Sparkles className="w-4 h-4" />
              Summon x1 (100 💎)
            </button>
            <button
              onClick={() => handleSummon(10)}
              disabled={save.diamonds < 900 || animating}
              className="pixel-btn bg-amber-400 text-slate-950 px-6 py-3 text-sm font-bold flex items-center gap-2 whitespace-nowrap shrink-0"
            >
              <Sparkles className="w-4 h-4" />
              Summon x10 (900 💎 · 10% Off)
            </button>
          </div>
        </div>

        {/* Right Side: Regional Featured Legendaries OR Selected Target Spotlight */}
        {banner === 'select_legendary' && selectedLegendary ? (
          <div className="bg-slate-950 border-2 border-amber-400/70 p-4 flex flex-col items-center text-center gap-2">
            <div className="text-[11px] font-bold uppercase tracking-wider text-amber-300">
              Selected Legendary Target
            </div>
            <PokemonSprite
              spriteId={selectedLegendary.spriteId}
              alt={selectedLegendary.name}
              size={84}
            />
            <div className="font-pixel text-xl font-bold text-white">
              {selectedLegendary.name}
            </div>
            <div className="flex gap-1">
              {selectedLegendary.types.map((t) => (
                <TypeBadge key={t} type={t} compact />
              ))}
            </div>
            <div className="text-[11px] text-emerald-300 font-semibold mt-1">
              {(() => {
                const owned = save.ownedPokemon.find(
                  (p) => p.speciesId === selectedLegendary.id
                );
                return owned ? `Owned (★${owned.stars})` : 'Not Owned Yet';
              })()}
            </div>
          </div>
        ) : (
          <div className="bg-slate-950 border-2 border-slate-800 p-4 space-y-3">
            <div className="text-xs font-bold text-amber-300">
              {banner === 'kanto' ? 'Kanto' : 'Hoenn'} Legendaries ({featuredList.length})
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-2 gap-2">
              {featuredList.map((leg) => (
                <div
                  key={leg.id}
                  className="bg-slate-900 border border-slate-800 p-1.5 flex flex-col items-center"
                  title={leg.name}
                >
                  <PokemonSprite spriteId={leg.spriteId} alt={leg.name} size={48} />
                  <span className="text-[11px] font-semibold text-slate-200 truncate max-w-full">
                    {leg.name}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Legendary Selector Grid when Target Legendary banner is active */}
      {banner === 'select_legendary' && (
        <div className="pixel-panel bg-slate-900 p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-pixel text-base font-bold text-amber-300">
              Choose Your Guaranteed Legendary Target
            </h3>
            <span className="text-xs text-slate-400">
              Pick 1 of {allLegendaries.length} Kanto &amp; Hoenn Legendaries
            </span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2.5">
            {allLegendaries.map((leg) => {
              const isSelected = leg.id === selectedLegendary?.id;
              const owned = save.ownedPokemon.find((p) => p.speciesId === leg.id);
              return (
                <button
                  key={leg.id}
                  onClick={() => setSelectedLegendaryId(leg.id)}
                  className={`border-2 p-2 flex flex-col items-center text-center gap-1 relative transition-colors ${
                    isSelected
                      ? 'border-amber-400 bg-amber-950/35'
                      : 'border-slate-800 bg-slate-950 hover:border-slate-600'
                  }`}
                >
                  {isSelected && (
                    <span className="absolute top-1 right-1 w-4 h-4 bg-amber-400 text-slate-950 flex items-center justify-center">
                      <Check className="w-3 h-3" />
                    </span>
                  )}
                  <span className="text-[9px] uppercase font-bold text-slate-400">
                    {leg.region}
                  </span>
                  <PokemonSprite spriteId={leg.spriteId} alt={leg.name} size={48} />
                  <span className="text-xs font-bold text-white truncate max-w-full">
                    {leg.name}
                  </span>
                  <span
                    className={`text-[10px] font-mono-num ${
                      owned ? 'text-emerald-400' : 'text-slate-500'
                    }`}
                  >
                    {owned ? `★${owned.stars}` : 'New'}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Results Area */}
      {animating && (
        <div className="pixel-panel bg-slate-900 p-10 flex flex-col items-center justify-center gap-3">
          <div className="w-12 h-12 rounded-full border-4 border-amber-400 border-t-transparent animate-spin" />
          <div className="font-pixel text-lg text-amber-300">Opening Pokéballs...</div>
        </div>
      )}

      {!animating && results.length > 0 && (
        <div className="pixel-panel bg-slate-900 p-5 space-y-4">
          <h3 className="font-pixel text-xl font-bold text-white">
            Summon Results ({results.length})
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
            {results.map((res, idx) => {
              const borderClass =
                res.species.rarity === 'legendary'
                  ? 'border-amber-400 bg-amber-950/30'
                  : res.species.rarity === 'epic'
                  ? 'border-purple-400 bg-purple-950/30'
                  : res.species.rarity === 'rare'
                  ? 'border-sky-400 bg-sky-950/20'
                  : 'border-slate-700 bg-slate-950';

              return (
                <div
                  key={idx}
                  className={`border-2 p-3 flex flex-col items-center text-center gap-1.5 ${borderClass}`}
                >
                  <div className="text-[10px] font-bold uppercase tracking-wider text-slate-300">
                    {res.species.rarity} · {res.species.region}
                  </div>
                  <PokemonSprite spriteId={res.species.spriteId} alt={res.species.name} size={64} />
                  <div className="text-sm font-bold text-white">{res.species.name}</div>
                  <div className="flex gap-1">
                    {res.species.types.map((t) => (
                      <TypeBadge key={t} type={t} compact />
                    ))}
                  </div>
                  <div className="text-[11px] font-semibold mt-1">
                    {res.isDuplicate ? (
                      <span className="text-amber-300">Dup: +1★ &amp; +{res.bonusGold} Gold</span>
                    ) : (
                      <span className="text-emerald-400">New! Registered</span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
