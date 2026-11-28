import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Gem,
  Plus,
  Search,
  ShieldPlus,
  Swords,
  X,
} from 'lucide-react';
import { getItemById } from '../data/items';
import { getSpeciesById } from '../data/pokemonRoster';
import { getSpeciesMegaForms } from '../engine/battleEngine';
import { PlayerSaveData, PokemonType, Rarity } from '../types/pokemon';
import { getItemSpriteUrl } from '../utils/sprite';
import { PokemonSprite } from './PokemonSprite';
import { StatChart } from './StatChart';
import { TypeBadge } from './TypeBadge';

interface TeamViewProps {
  save: PlayerSaveData;
  onUpdateTeam: (newTeamUids: string[]) => void;
  onEquipItem: (pokemonUid: string, itemId: string | null) => void;
  onEquipMegaStone: (pokemonUid: string, stoneId: string | null) => void;
}

const TYPE_STAGE_CLASS: Record<PokemonType, string> = {
  normal: 'bg-slate-800/70',
  fire: 'bg-red-950/60',
  water: 'bg-blue-950/60',
  grass: 'bg-emerald-950/60',
  electric: 'bg-amber-950/55',
  ice: 'bg-cyan-950/60',
  fighting: 'bg-rose-950/60',
  poison: 'bg-purple-950/60',
  ground: 'bg-amber-950/60',
  flying: 'bg-indigo-950/60',
  psychic: 'bg-pink-950/60',
  bug: 'bg-lime-950/55',
  rock: 'bg-yellow-950/55',
  ghost: 'bg-violet-950/60',
  dragon: 'bg-indigo-950/70',
  dark: 'bg-slate-900/80',
  steel: 'bg-slate-800/75',
  fairy: 'bg-pink-950/55',
};

const RARITY_ORDER: Record<Rarity, number> = {
  legendary: 4,
  epic: 3,
  rare: 2,
  common: 1,
};

const RARITY_TEXT_CLASS: Record<Rarity, string> = {
  legendary: 'text-amber-300',
  epic: 'text-purple-300',
  rare: 'text-sky-300',
  common: 'text-slate-400',
};

const MiniItemIcon: React.FC<{ slug?: string; alt: string; size?: number }> = ({
  slug,
  alt,
  size = 18,
}) => {
  const [err, setErr] = useState(false);
  if (!slug || err) {
    return (
      <span
        title={alt}
        className="inline-flex items-center justify-center bg-slate-800 border border-slate-700 text-[9px] font-bold text-slate-300 px-1 shrink-0"
      >
        {alt.slice(0, 2).toUpperCase()}
      </span>
    );
  }
  return (
    <img
      src={getItemSpriteUrl(slug)}
      alt={alt}
      title={alt}
      width={size}
      height={size}
      referrerPolicy="no-referrer"
      onError={() => setErr(true)}
      className="pixelated object-contain shrink-0"
    />
  );
};

export const TeamView: React.FC<TeamViewProps> = ({
  save,
  onUpdateTeam,
  onEquipItem,
  onEquipMegaStone,
}) => {
  const [selectedUid, setSelectedUid] = useState<string>(
    save.teamUids[0] || save.ownedPokemon[0]?.uid || ''
  );
  const [inspectorTab, setInspectorTab] = useState<'stats' | 'gear'>('stats');
  const [searchQuery, setSearchQuery] = useState('');
  const [regionFilter, setRegionFilter] = useState<'all' | 'kanto' | 'hoenn'>('all');
  const [rarityFilter, setRarityFilter] = useState<'all' | Rarity>('all');
  const [sortBy, setSortBy] = useState<'rarity' | 'stars' | 'pokedex' | 'cost'>('rarity');

  const selectedPoke = save.ownedPokemon.find((p) => p.uid === selectedUid);
  const selectedSpecies = selectedPoke ? getSpeciesById(selectedPoke.speciesId) : undefined;

  const toggleTeamMember = (uid: string) => {
    if (save.teamUids.includes(uid)) {
      if (save.teamUids.length <= 1) return;
      onUpdateTeam(save.teamUids.filter((id) => id !== uid));
    } else {
      if (save.teamUids.length >= 6) return;
      onUpdateTeam([...save.teamUids, uid]);
    }
  };

  const moveSlot = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= save.teamUids.length) return;
    const next = [...save.teamUids];
    [next[index], next[target]] = [next[target], next[index]];
    onUpdateTeam(next);
  };

  const getAvailableItemCount = (itemId: string) => {
    const total = save.inventoryItems[itemId] || 0;
    const used = save.ownedPokemon.filter((p) => p.equippedItemId === itemId).length;
    return Math.max(0, total - used);
  };

  const squadSummary = useMemo(() => {
    let totalCost = 0;
    const typeSet = new Set<PokemonType>();
    for (const uid of save.teamUids) {
      const poke = save.ownedPokemon.find((p) => p.uid === uid);
      const sp = poke ? getSpeciesById(poke.speciesId) : undefined;
      if (sp) {
        totalCost += sp.deployCost;
        sp.types.forEach((t) => typeSet.add(t));
      }
    }
    return { totalCost, typeCount: typeSet.size };
  }, [save.teamUids, save.ownedPokemon]);

  const filteredRoster = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return save.ownedPokemon
      .map((poke) => ({ poke, sp: getSpeciesById(poke.speciesId) }))
      .filter((entry): entry is { poke: typeof entry.poke; sp: NonNullable<typeof entry.sp> } => {
        if (!entry.sp) return false;
        if (regionFilter !== 'all' && entry.sp.region !== regionFilter) return false;
        if (rarityFilter !== 'all' && entry.sp.rarity !== rarityFilter) return false;
        if (q && !entry.sp.name.toLowerCase().includes(q)) return false;
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'rarity') {
          const diff = RARITY_ORDER[b.sp.rarity] - RARITY_ORDER[a.sp.rarity];
          if (diff !== 0) return diff;
          return b.poke.stars - a.poke.stars || a.sp.id - b.sp.id;
        }
        if (sortBy === 'stars') {
          return b.poke.stars - a.poke.stars || RARITY_ORDER[b.sp.rarity] - RARITY_ORDER[a.sp.rarity];
        }
        if (sortBy === 'cost') {
          return a.sp.deployCost - b.sp.deployCost || a.sp.id - b.sp.id;
        }
        return a.sp.id - b.sp.id;
      });
  }, [save.ownedPokemon, searchQuery, regionFilter, rarityFilter, sortBy]);

  const selectedInTeam = selectedPoke ? save.teamUids.includes(selectedPoke.uid) : false;

  return (
    <div className="space-y-6">
      {/* Header & Squad Summary */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <h2 className="font-pixel text-2xl font-bold text-slate-100">
            Squad Builder
          </h2>
          <p className="text-sm text-slate-400">
            Assemble up to 6 Pokémon for battle, reorder deployment slots, and equip Held Items or Mega Stones.
          </p>
        </div>
        <div className="flex items-center gap-3 text-xs font-mono-num text-slate-300">
          <span>
            Slots: <strong className="text-amber-300">{save.teamUids.length}/6</strong>
          </span>
          <span aria-hidden="true" className="text-slate-600">·</span>
          <span>
            Type Coverage: <strong className="text-emerald-300">{squadSummary.typeCount}</strong>
          </span>
          <span aria-hidden="true" className="text-slate-600">·</span>
          <span>
            Full Deploy: <strong className="text-sky-300">{squadSummary.totalCost}₽</strong>
          </span>
        </div>
      </div>

      {/* Active 6-Slot Party Deck */}
      <div className="pixel-panel bg-slate-900 p-4 space-y-3">
        <div className="flex items-center justify-between text-xs text-slate-400">
          <span className="font-pixel text-sm font-bold text-slate-200">
            Active Battle Lineup
          </span>
          <span>Click any slot to inspect or adjust order</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {Array.from({ length: 6 }).map((_, idx) => {
            const uid = save.teamUids[idx];
            const poke = save.ownedPokemon.find((p) => p.uid === uid);
            const sp = poke ? getSpeciesById(poke.speciesId) : undefined;
            const item = poke ? getItemById(poke.equippedItemId) : undefined;
            const stone = poke ? getItemById(poke.equippedMegaStoneId) : undefined;

            if (!poke || !sp) {
              return (
                <div
                  key={idx}
                  className="border-2 border-dashed border-slate-800 bg-slate-950/60 p-3 flex flex-col items-center justify-center min-h-[168px] text-center gap-2"
                >
                  <svg
                    viewBox="0 0 24 24"
                    className="w-8 h-8 text-slate-700"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.75"
                  >
                    <circle cx="12" cy="12" r="9" />
                    <path d="M3 12h6m6 0h6" />
                    <circle cx="12" cy="12" r="2.5" />
                  </svg>
                  <div className="text-xs font-mono-num text-slate-500">
                    Slot 0{idx + 1} · Empty
                  </div>
                </div>
              );
            }

            const isSelected = selectedUid === poke.uid;
            const stageBg = TYPE_STAGE_CLASS[sp.types[0]];

            return (
              <div
                key={poke.uid}
                onClick={() => setSelectedUid(poke.uid)}
                className={`group border-2 p-2.5 flex flex-col justify-between gap-2 cursor-pointer transition-colors min-h-[168px] ${
                  isSelected
                    ? 'border-amber-400 bg-slate-800/90'
                    : 'border-slate-700 bg-slate-950 hover:border-slate-500'
                }`}
              >
                {/* Top Slot Controls */}
                <div className="flex items-center justify-between gap-1">
                  <span className="text-[11px] font-mono-num font-bold text-slate-400">
                    0{idx + 1}
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        moveSlot(idx, -1);
                      }}
                      disabled={idx === 0}
                      title="Move Left"
                      className="w-5 h-5 bg-slate-900 border border-slate-700 text-slate-300 hover:text-white disabled:opacity-30 flex items-center justify-center"
                    >
                      <ArrowLeft className="w-3 h-3" />
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        moveSlot(idx, 1);
                      }}
                      disabled={idx >= save.teamUids.length - 1}
                      title="Move Right"
                      className="w-5 h-5 bg-slate-900 border border-slate-700 text-slate-300 hover:text-white disabled:opacity-30 flex items-center justify-center"
                    >
                      <ArrowRight className="w-3 h-3" />
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleTeamMember(poke.uid);
                      }}
                      disabled={save.teamUids.length <= 1}
                      title="Remove from squad"
                      className="w-5 h-5 bg-slate-900 border border-slate-700 text-slate-400 hover:text-rose-400 disabled:opacity-30 flex items-center justify-center"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                </div>

                {/* Sprite Stage */}
                <div
                  className={`${stageBg} border border-slate-800 py-1.5 flex flex-col items-center justify-center relative`}
                >
                  <div className="transition-transform duration-150 group-hover:-translate-y-0.5">
                    <PokemonSprite spriteId={sp.spriteId} alt={sp.name} size={56} />
                  </div>
                </div>

                {/* Identity & Gear */}
                <div className="space-y-1 text-center">
                  <div className="text-xs font-bold text-white truncate">{sp.name}</div>
                  <div className="flex items-center justify-center gap-1">
                    {sp.types.map((t) => (
                      <TypeBadge key={t} type={t} compact />
                    ))}
                  </div>
                  <div className="text-[11px] font-mono-num text-amber-300">
                    ★{poke.stars} <span className="text-slate-600">·</span>{' '}
                    <span className="text-emerald-300">{sp.deployCost}₽</span>
                  </div>
                </div>

                {/* Gear Footer */}
                <div className="pt-1.5 border-t border-slate-800/90 flex items-center justify-center gap-2 min-h-[24px] text-[10px] text-slate-400">
                  {item || stone ? (
                    <>
                      {item && (
                        <div className="flex items-center gap-1 min-w-0" title={item.name}>
                          <MiniItemIcon slug={item.spriteItemSlug} alt={item.name} size={16} />
                          <span className="truncate text-slate-200 max-w-[68px]">{item.name}</span>
                        </div>
                      )}
                      {stone && (
                        <div className="flex items-center gap-1 min-w-0" title={stone.name}>
                          <MiniItemIcon slug={stone.spriteItemSlug} alt={stone.name} size={16} />
                          <span className="truncate text-emerald-300 max-w-[60px]">Mega</span>
                        </div>
                      )}
                    </>
                  ) : (
                    <span className="text-slate-500">No Gear Equipped</span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Main Split: Roster Browser + Inspector */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* Left 2 Columns: Owned Pokémon Roster */}
        <div className="lg:col-span-2 pixel-panel bg-slate-900 p-4 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="font-pixel text-lg font-bold text-slate-100">
              Pokémon Box ({filteredRoster.length}/{save.ownedPokemon.length})
            </h3>

            {/* Search & Sort Controls */}
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-500 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search Pokémon..."
                  className="bg-slate-950 border border-slate-700 text-xs text-slate-100 pl-8 pr-2.5 py-1.5 w-40 focus:outline-none focus:border-amber-400"
                />
              </div>

              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
                className="bg-slate-950 border border-slate-700 text-xs text-slate-200 px-2.5 py-1.5 focus:outline-none focus:border-amber-400"
              >
                <option value="rarity">Sort: Rarity</option>
                <option value="stars">Sort: Stars ★</option>
                <option value="pokedex">Sort: Pokédex #</option>
                <option value="cost">Sort: Deploy Cost</option>
              </select>
            </div>
          </div>

          {/* Filter Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-800">
            <div className="flex items-center gap-1 bg-slate-950 p-1 border border-slate-800">
              {(['all', 'kanto', 'hoenn'] as const).map((reg) => (
                <button
                  key={reg}
                  onClick={() => setRegionFilter(reg)}
                  className={`px-2.5 py-1 text-xs font-bold whitespace-nowrap shrink-0 transition-colors ${
                    regionFilter === reg
                      ? 'bg-amber-400 text-slate-950'
                      : 'text-slate-400 hover:text-slate-100'
                  }`}
                >
                  {reg === 'all' ? 'All Regions' : reg === 'kanto' ? 'Kanto' : 'Hoenn'}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-1 bg-slate-950 p-1 border border-slate-800">
              {(['all', 'legendary', 'epic', 'rare', 'common'] as const).map((rar) => (
                <button
                  key={rar}
                  onClick={() => setRarityFilter(rar)}
                  className={`px-2.5 py-1 text-xs font-bold capitalize whitespace-nowrap shrink-0 transition-colors ${
                    rarityFilter === rar
                      ? 'bg-slate-700 text-white'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {rar === 'all' ? 'All Tiers' : rar}
                </button>
              ))}
            </div>
          </div>

          {/* Roster Grid */}
          {filteredRoster.length === 0 ? (
            <div className="bg-slate-950 border border-slate-800 p-8 text-center text-sm text-slate-400">
              No Pokémon match your current filters.
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-3 max-h-[540px] overflow-y-auto pr-1">
              {filteredRoster.map(({ poke, sp }) => {
                const inTeam = save.teamUids.includes(poke.uid);
                const isSelected = selectedUid === poke.uid;
                const item = getItemById(poke.equippedItemId);
                const stone = getItemById(poke.equippedMegaStoneId);
                const stageBg = TYPE_STAGE_CLASS[sp.types[0]];

                return (
                  <div
                    key={poke.uid}
                    onClick={() => setSelectedUid(poke.uid)}
                    className={`group border-2 p-2.5 cursor-pointer flex flex-col justify-between gap-2 transition-colors ${
                      isSelected
                        ? 'border-amber-400 bg-slate-800/80'
                        : inTeam
                        ? 'border-emerald-600/80 bg-slate-950'
                        : 'border-slate-800 bg-slate-950 hover:border-slate-600'
                    }`}
                  >
                    {/* Top Clean Unboxed Metadata */}
                    <div className="flex items-center justify-between text-[10px] font-mono-num">
                      <span className="font-bold text-amber-300">★{poke.stars}</span>
                      <span className={`font-bold capitalize ${RARITY_TEXT_CLASS[sp.rarity]}`}>
                        {sp.rarity}
                      </span>
                    </div>

                    {/* Sprite Stage */}
                    <div
                      className={`${stageBg} border border-slate-800/90 py-2 flex flex-col items-center relative`}
                    >
                      <div className="transition-transform duration-150 group-hover:-translate-y-0.5">
                        <PokemonSprite spriteId={sp.spriteId} alt={sp.name} size={54} />
                      </div>
                      {(item || stone) && (
                        <div className="absolute bottom-1 right-1 flex items-center gap-0.5 bg-slate-950/90 border border-slate-700 px-1 py-0.5">
                          {item && <MiniItemIcon slug={item.spriteItemSlug} alt={item.name} size={14} />}
                          {stone && <MiniItemIcon slug={stone.spriteItemSlug} alt={stone.name} size={14} />}
                        </div>
                      )}
                    </div>

                    {/* Name & Types */}
                    <div className="space-y-1 text-center">
                      <div className="text-xs font-bold text-slate-100 truncate">{sp.name}</div>
                      <div className="flex items-center justify-center gap-1">
                        {sp.types.map((t) => (
                          <TypeBadge key={t} type={t} compact />
                        ))}
                      </div>
                      <div className="text-[10px] font-mono-num text-slate-400">
                        {sp.deployCost}₽ <span className="text-slate-600">·</span>{' '}
                        {sp.region === 'kanto' ? 'Kanto' : 'Hoenn'}
                      </div>
                    </div>

                    {/* Action CTA */}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleTeamMember(poke.uid);
                      }}
                      disabled={
                        (inTeam && save.teamUids.length <= 1) ||
                        (!inTeam && save.teamUids.length >= 6)
                      }
                      className={`w-full py-1.5 text-[11px] font-bold border border-slate-950 whitespace-nowrap transition-colors ${
                        inTeam
                          ? 'bg-emerald-500 text-slate-950 hover:bg-emerald-400'
                          : save.teamUids.length >= 6
                          ? 'bg-slate-800 text-slate-500 cursor-not-allowed'
                          : 'bg-slate-800 text-slate-100 hover:bg-amber-400 hover:text-slate-950'
                      }`}
                    >
                      {inTeam
                        ? 'In Squad'
                        : save.teamUids.length >= 6
                        ? 'Squad Full'
                        : 'Add to Squad'}
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Right Column: Selected Pokémon Inspector & Loadout */}
        <div className="pixel-panel bg-slate-900 p-4 space-y-4">
          {selectedPoke && selectedSpecies ? (
            <>
              {/* Spotlight Header */}
              <div className="flex items-start gap-3 pb-3 border-b border-slate-800">
                <div
                  className={`${TYPE_STAGE_CLASS[selectedSpecies.types[0]]} border border-slate-700 p-2 shrink-0`}
                >
                  <PokemonSprite
                    spriteId={selectedSpecies.spriteId}
                    alt={selectedSpecies.name}
                    size={68}
                  />
                </div>
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="text-[11px] font-mono-num text-slate-400">
                    #{String(selectedSpecies.id).padStart(3, '0')} ·{' '}
                    <span className="text-amber-300 font-bold">★{selectedPoke.stars}</span> ·{' '}
                    <span className={`capitalize font-semibold ${RARITY_TEXT_CLASS[selectedSpecies.rarity]}`}>
                      {selectedSpecies.rarity}
                    </span>
                  </div>
                  <h3 className="font-pixel text-xl font-bold text-white truncate">
                    {selectedSpecies.name}
                  </h3>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {selectedSpecies.types.map((t) => (
                      <TypeBadge key={t} type={t} compact />
                    ))}
                  </div>
                  <div className="text-[11px] font-mono-num text-slate-300 pt-0.5">
                    Cost: <strong className="text-emerald-300">{selectedSpecies.deployCost}₽</strong> ·
                    Range: <strong className="text-sky-300">{selectedSpecies.range}</strong> ·{' '}
                    {selectedSpecies.category === 'physical' ? 'Physical' : 'Special'}
                  </div>
                </div>
              </div>

              {/* Squad Action + Inspector Tabs */}
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => toggleTeamMember(selectedPoke.uid)}
                  disabled={
                    (selectedInTeam && save.teamUids.length <= 1) ||
                    (!selectedInTeam && save.teamUids.length >= 6)
                  }
                  className={`flex-1 pixel-btn py-2 px-3 text-xs font-bold flex items-center justify-center gap-1.5 whitespace-nowrap ${
                    selectedInTeam
                      ? 'bg-rose-600 text-white'
                      : 'bg-emerald-500 text-slate-950'
                  }`}
                >
                  {selectedInTeam ? (
                    <>
                      <X className="w-3.5 h-3.5" />
                      Remove from Squad
                    </>
                  ) : (
                    <>
                      <Plus className="w-3.5 h-3.5" />
                      Add to Squad
                    </>
                  )}
                </button>
              </div>

              <div className="grid grid-cols-2 gap-1 bg-slate-950 p-1 border border-slate-800">
                <button
                  type="button"
                  onClick={() => setInspectorTab('stats')}
                  className={`py-1.5 px-2 text-xs font-bold flex items-center justify-center gap-1.5 whitespace-nowrap transition-colors ${
                    inspectorTab === 'stats'
                      ? 'bg-amber-400 text-slate-950'
                      : 'text-slate-400 hover:text-slate-100'
                  }`}
                >
                  <Swords className="w-3.5 h-3.5" />
                  Stats &amp; Moves
                </button>
                <button
                  type="button"
                  onClick={() => setInspectorTab('gear')}
                  className={`py-1.5 px-2 text-xs font-bold flex items-center justify-center gap-1.5 whitespace-nowrap transition-colors ${
                    inspectorTab === 'gear'
                      ? 'bg-amber-400 text-slate-950'
                      : 'text-slate-400 hover:text-slate-100'
                  }`}
                >
                  <ShieldPlus className="w-3.5 h-3.5" />
                  Gear &amp; Mega
                </button>
              </div>

              {/* Tab 1: Stats, Skills, Evolutions & Moves */}
              {inspectorTab === 'stats' && (
                <div className="space-y-3">
                  <StatChart
                    stats={selectedSpecies.stats}
                    title="Base Stats"
                    compact
                    isBaseStats
                  />

                  <div className="space-y-2 text-xs bg-slate-950 border border-slate-800 p-3">
                    <div>
                      <div className="font-bold text-amber-300">
                        Passive: {selectedSpecies.passive.name}
                      </div>
                      <div className="text-slate-300 mt-0.5 leading-relaxed">
                        {selectedSpecies.passive.description}
                      </div>
                    </div>
                    {selectedSpecies.active ? (
                      <div className="pt-2 border-t border-slate-800">
                        <div className="font-bold text-sky-300">
                          Active: {selectedSpecies.active.name} ({selectedSpecies.active.cooldown}s CD)
                        </div>
                        <div className="text-slate-300 mt-0.5 leading-relaxed">
                          {selectedSpecies.active.description}
                        </div>
                      </div>
                    ) : (
                      <div className="pt-2 border-t border-slate-800 text-[11px] text-slate-400">
                        <span className="font-semibold text-slate-300">Active Skill:</span>{' '}
                        Legendary exclusive (relies on Passive + 4-Move Combo).
                      </div>
                    )}
                    {(selectedSpecies.evolvesAt7 || selectedSpecies.evolvesAt16) && (
                      <div className="pt-2 border-t border-slate-800 text-emerald-300">
                        Evolution:{' '}
                        {selectedSpecies.evolvesAt7 ? `Lv 7 → ${selectedSpecies.evolvesAt7.name}` : ''}
                        {selectedSpecies.evolvesAt16 ? ` · Lv 16 → ${selectedSpecies.evolvesAt16.name}` : ''}
                      </div>
                    )}
                  </div>

                  {selectedSpecies.learnset.length > 0 && (
                    <div className="bg-slate-950 border border-slate-800 p-3 space-y-2">
                      <div className="text-xs font-bold text-emerald-300">
                        4-Slot Move Combo Pool
                      </div>
                      <div className="grid grid-cols-1 gap-1.5 max-h-44 overflow-y-auto pr-1">
                        {selectedSpecies.learnset.map((entry) => {
                          const mv = entry.move;
                          const deliveryTag =
                            mv.delivery === 'beam'
                              ? 'Beam'
                              : mv.delivery === 'dash'
                              ? 'Dash'
                              : mv.delivery === 'melee'
                              ? 'Melee'
                              : mv.delivery === 'bolt'
                              ? 'Bolt'
                              : mv.delivery === 'sky'
                              ? 'Sky'
                              : mv.delivery === 'nova'
                              ? 'Nova'
                              : 'Shot';
                          return (
                            <div
                              key={mv.id}
                              title={mv.description}
                              className="flex items-center justify-between gap-2 text-[11px] border-b border-slate-900 pb-1 last:border-b-0"
                            >
                              <div className="flex items-center gap-1.5 min-w-0">
                                <span className="font-mono-num text-amber-300 shrink-0 w-9">
                                  Lv.{entry.learnLevel}
                                </span>
                                <TypeBadge type={mv.type} compact />
                                <span className="text-slate-200 font-semibold truncate">
                                  {mv.name}
                                </span>
                              </div>
                              <div className="flex items-center gap-2 font-mono-num shrink-0 text-[10px]">
                                <span className="text-slate-500 uppercase">{deliveryTag}</span>
                                <span className="text-sky-300">{mv.cooldown.toFixed(1)}s</span>
                                <span className="text-slate-300">{mv.powerMultiplier.toFixed(2)}x</span>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Tab 2: Equipment & Mega Stones */}
              {inspectorTab === 'gear' && (
                <div className="space-y-4">
                  {/* Held Item Section */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs font-bold text-slate-200">
                      <span className="inline-flex items-center gap-1.5">
                        <ShieldPlus className="w-4 h-4 text-amber-400" />
                        Held Item
                      </span>
                      {selectedPoke.equippedItemId && (
                        <button
                          type="button"
                          onClick={() => onEquipItem(selectedPoke.uid, null)}
                          className="text-rose-400 hover:underline"
                        >
                          Unequip
                        </button>
                      )}
                    </div>

                    {selectedPoke.equippedItemId && (() => {
                      const eq = getItemById(selectedPoke.equippedItemId);
                      if (!eq) return null;
                      return (
                        <div className="bg-amber-950/25 border border-amber-400/70 p-2.5 flex items-center gap-2.5">
                          <div className="bg-slate-950 border border-slate-800 p-1 shrink-0">
                            <MiniItemIcon slug={eq.spriteItemSlug} alt={eq.name} size={26} />
                          </div>
                          <div className="min-w-0">
                            <div className="text-xs font-bold text-amber-300 truncate">
                              Equipped: {eq.name}
                            </div>
                            <div className="text-[11px] text-slate-300 leading-snug">
                              {eq.description}
                            </div>
                          </div>
                        </div>
                      );
                    })()}

                    <div className="space-y-1.5 max-h-52 overflow-y-auto pr-1">
                      {Object.entries(save.inventoryItems).filter(([, count]) => count > 0).length ===
                      0 ? (
                        <div className="bg-slate-950 border border-slate-800 p-3 text-xs text-slate-400">
                          No Held Items in Inventory yet. Visit the Shop to buy gear!
                        </div>
                      ) : (
                        Object.entries(save.inventoryItems)
                          .filter(([, count]) => count > 0)
                          .map(([itemId]) => {
                            const item = getItemById(itemId);
                            if (!item) return null;
                            const isEquippedHere = selectedPoke.equippedItemId === itemId;
                            const avail = getAvailableItemCount(itemId);
                            return (
                              <button
                                key={itemId}
                                type="button"
                                disabled={!isEquippedHere && avail <= 0}
                                onClick={() =>
                                  onEquipItem(selectedPoke.uid, isEquippedHere ? null : itemId)
                                }
                                className={`w-full text-left p-2 text-xs border flex items-center justify-between gap-2 transition-colors ${
                                  isEquippedHere
                                    ? 'border-amber-400 bg-amber-950/30 text-amber-200'
                                    : 'border-slate-800 bg-slate-950 hover:border-slate-600 text-slate-200 disabled:opacity-45'
                                }`}
                              >
                                <div className="flex items-center gap-2 min-w-0">
                                  <MiniItemIcon
                                    slug={item.spriteItemSlug}
                                    alt={item.name}
                                    size={22}
                                  />
                                  <div className="min-w-0">
                                    <div className="font-bold truncate">{item.name}</div>
                                    <div className="text-[10px] text-slate-400 truncate">
                                      {item.description}
                                    </div>
                                  </div>
                                </div>
                                <span className="shrink-0 font-mono-num text-[11px]">
                                  {isEquippedHere ? (
                                    <Check className="w-4 h-4 text-amber-400" />
                                  ) : (
                                    `${avail} free`
                                  )}
                                </span>
                              </button>
                            );
                          })
                      )}
                    </div>
                  </div>

                  {/* Mega Stones / Primal Orbs Section */}
                  {(() => {
                    const megaForms = getSpeciesMegaForms(selectedSpecies);
                    if (megaForms.length === 0) return null;
                    return (
                      <div className="space-y-2 pt-3 border-t border-slate-800">
                        <div className="text-xs font-bold text-emerald-300 flex items-center gap-1.5">
                          <Gem className="w-4 h-4" />
                          Mega Stones &amp; Orbs ({megaForms.length})
                        </div>
                        <div className="space-y-2">
                          {megaForms.map((mf) => {
                            const stoneItem = getItemById(mf.megaStoneId);
                            const stoneName = stoneItem?.name || mf.megaStoneId;
                            const isOwned = save.ownedMegaStones.includes(mf.megaStoneId);
                            const isEquipped = selectedPoke.equippedMegaStoneId === mf.megaStoneId;

                            return isOwned ? (
                              <button
                                key={mf.megaStoneId}
                                type="button"
                                onClick={() =>
                                  onEquipMegaStone(
                                    selectedPoke.uid,
                                    isEquipped ? null : mf.megaStoneId
                                  )
                                }
                                className={`w-full p-2 text-xs font-bold border-2 flex items-center justify-between gap-2 transition-colors ${
                                  isEquipped
                                    ? 'bg-emerald-500 text-slate-950 border-slate-950'
                                    : 'bg-slate-950 text-emerald-300 border-emerald-600/80 hover:bg-emerald-950/40'
                                }`}
                              >
                                <div className="flex items-center gap-2 min-w-0">
                                  <MiniItemIcon
                                    slug={stoneItem?.spriteItemSlug}
                                    alt={stoneName}
                                    size={22}
                                  />
                                  <div className="text-left min-w-0">
                                    <div className="truncate">
                                      {isEquipped ? `Equipped: ${stoneName}` : `Equip ${stoneName}`}
                                    </div>
                                    <div
                                      className={`text-[10px] font-normal truncate ${
                                        isEquipped ? 'text-slate-900' : 'text-slate-400'
                                      }`}
                                    >
                                      {mf.name}
                                    </div>
                                  </div>
                                </div>
                                <PokemonSprite spriteId={mf.spriteId} alt={mf.name} size={32} />
                              </button>
                            ) : (
                              <div
                                key={mf.megaStoneId}
                                className="text-xs text-slate-400 bg-slate-950 border border-slate-800 p-2 flex items-center justify-between gap-2"
                              >
                                <div className="flex items-center gap-2 min-w-0">
                                  <MiniItemIcon
                                    slug={stoneItem?.spriteItemSlug}
                                    alt={stoneName}
                                    size={20}
                                  />
                                  <span className="truncate">
                                    {stoneName} ({mf.name})
                                  </span>
                                </div>
                                <span className="text-[10px] text-amber-300 shrink-0 font-semibold">
                                  Trial Unlock
                                </span>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })()}
                </div>
              )}
            </>
          ) : (
            <div className="text-sm text-slate-400">Select a Pokémon to view details.</div>
          )}
        </div>
      </div>
    </div>
  );
};
