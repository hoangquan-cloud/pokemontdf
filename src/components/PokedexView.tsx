import React, { useState } from 'react';
import { Lock } from 'lucide-react';
import { ALL_POKEDEX_ENTRIES, PokedexEntry } from '../data/pokemonRoster';
import { PlayerSaveData } from '../types/pokemon';
import { PokemonSprite } from './PokemonSprite';
import { StatChart } from './StatChart';
import { TypeBadge } from './TypeBadge';

interface PokedexViewProps {
  save: PlayerSaveData;
}

export const PokedexView: React.FC<PokedexViewProps> = ({ save }) => {
  const [regionFilter, setRegionFilter] = useState<'all' | 'kanto' | 'hoenn'>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'owned' | 'unowned'>('all');
  const [selectedEntry, setSelectedEntry] = useState<PokedexEntry | null>(null);

  const unlockedSet = new Set(save.unlockedPokedexIds);

  const filtered = ALL_POKEDEX_ENTRIES.filter((entry) => {
    if (regionFilter !== 'all' && entry.region !== regionFilter) return false;
    const isOwned = unlockedSet.has(entry.id);
    if (statusFilter === 'owned' && !isOwned) return false;
    if (statusFilter === 'unowned' && isOwned) return false;
    return true;
  });

  const ownedCount = ALL_POKEDEX_ENTRIES.filter((e) => unlockedSet.has(e.id)).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <h2 className="font-pixel text-2xl font-bold text-slate-100">
            Kanto &amp; Hoenn Pokédex ({ownedCount}/{ALL_POKEDEX_ENTRIES.length})
          </h2>
          <p className="text-sm text-slate-400">
            Owned or evolved Pokémon are revealed. Unowned species remain hidden silhouettes!
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex bg-slate-900 p-1 border border-slate-700 gap-1">
            {(['all', 'kanto', 'hoenn'] as const).map((r) => (
              <button
                key={r}
                onClick={() => setRegionFilter(r)}
                className={`px-3 py-1.5 text-xs font-bold whitespace-nowrap shrink-0 ${
                  regionFilter === r ? 'bg-amber-400 text-slate-950' : 'text-slate-300 hover:bg-slate-800'
                }`}
              >
                {r === 'all' ? 'All' : r === 'kanto' ? 'Kanto' : 'Hoenn'}
              </button>
            ))}
          </div>

          <div className="flex bg-slate-900 p-1 border border-slate-700 gap-1">
            {(['all', 'owned', 'unowned'] as const).map((st) => (
              <button
                key={st}
                onClick={() => setStatusFilter(st)}
                className={`px-3 py-1.5 text-xs font-bold whitespace-nowrap shrink-0 ${
                  statusFilter === st ? 'bg-sky-400 text-slate-950' : 'text-slate-300 hover:bg-slate-800'
                }`}
              >
                {st === 'all' ? 'Show All' : st === 'owned' ? 'Owned' : 'Hidden'}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 max-h-[560px] overflow-y-auto pr-1">
          {filtered.map((entry) => {
            const isOwned = unlockedSet.has(entry.id);
            const isSelected = selectedEntry?.id === entry.id;

            return (
              <button
                key={entry.id}
                onClick={() => setSelectedEntry(entry)}
                className={`border-2 p-3 text-left flex flex-col items-center gap-1.5 transition-colors ${
                  isSelected
                    ? 'border-amber-400 bg-slate-800'
                    : isOwned
                    ? 'border-slate-700 bg-slate-900 hover:border-slate-500'
                    : 'border-slate-800/80 bg-slate-950/80 hover:border-slate-700'
                }`}
              >
                <div className="w-full flex items-center justify-between text-[10px] font-mono-num text-slate-400">
                  <span>#{String(entry.id).padStart(3, '0')}</span>
                  <span>{entry.region === 'kanto' ? 'Kanto' : 'Hoenn'}</span>
                </div>

                <PokemonSprite
                  spriteId={entry.spriteId}
                  alt={isOwned ? entry.name : 'Unowned'}
                  size={60}
                  silhouette={!isOwned}
                />

                <div className="text-xs font-bold text-center text-slate-100 truncate max-w-full">
                  {isOwned ? entry.name : '???'}
                </div>

                {isOwned ? (
                  <div className="flex gap-1">
                    {entry.types.map((t) => (
                      <TypeBadge key={t} type={t} compact />
                    ))}
                  </div>
                ) : (
                  <span className="inline-flex items-center gap-1 text-[10px] text-slate-500">
                    <Lock className="w-3 h-3" /> Locked
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Detail Panel */}
        <div className="pixel-panel bg-slate-900 p-5 h-fit">
          {!selectedEntry ? (
            <div className="text-sm text-slate-400 text-center py-10">
              Select a Pokédex entry to view details.
            </div>
          ) : !unlockedSet.has(selectedEntry.id) ? (
            <div className="flex flex-col items-center text-center py-8 space-y-3">
              <PokemonSprite
                spriteId={selectedEntry.spriteId}
                alt="Hidden"
                size={96}
                silhouette
              />
              <div className="font-pixel text-xl font-bold text-slate-400">
                #{String(selectedEntry.id).padStart(3, '0')} · ???
              </div>
              <p className="text-xs text-slate-500 max-w-xs">
                This Pokémon’s data is hidden. Summon it from Gacha or evolve its base form at Lv 7 / Lv 16 in battle to unlock!
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center gap-4 border-b border-slate-800 pb-4">
                <div className="bg-slate-950 border border-slate-700 p-2">
                  <PokemonSprite
                    spriteId={selectedEntry.spriteId}
                    alt={selectedEntry.name}
                    size={76}
                  />
                </div>
                <div>
                  <div className="text-xs text-slate-400 font-mono-num">
                    #{String(selectedEntry.id).padStart(3, '0')} · {selectedEntry.stageLabel}
                  </div>
                  <h3 className="font-pixel text-2xl font-bold text-white">
                    {selectedEntry.name}
                  </h3>
                  <div className="flex gap-1 mt-1.5">
                    {selectedEntry.types.map((t) => (
                      <TypeBadge key={t} type={t} />
                    ))}
                  </div>
                </div>
              </div>

              <StatChart
                stats={selectedEntry.stats}
                title="Base Stats"
                isBaseStats
              />

              <div className="space-y-2 text-xs">
                <div className="bg-slate-950 border border-slate-800 p-3">
                  <div className="font-bold text-amber-300">Passive Skill</div>
                  <div className="text-slate-300 mt-1">{selectedEntry.passiveDesc}</div>
                </div>
                {selectedEntry.activeDesc ? (
                  <div className="bg-slate-950 border border-slate-800 p-3">
                    <div className="font-bold text-sky-300">Active Skill (Legendary)</div>
                    <div className="text-slate-300 mt-1">{selectedEntry.activeDesc}</div>
                  </div>
                ) : (
                  <div className="bg-slate-950 border border-slate-800 p-3 text-slate-400">
                    <div className="font-bold text-slate-300">Active Skill</div>
                    <div className="mt-1">Legendary Pokémon only — excels via Passive &amp; 4-Move Combo.</div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
