import React, { useState } from 'react';
import { CloudRain, Flame, Lock, Shield, Snowflake, Sparkles, Sun, Swords, Trophy, Wind } from 'lucide-react';
import { MAPS, MEGA_TRIALS, WEATHER_META } from '../data/maps';
import { getItemById } from '../data/items';
import { GameMode, MapDef, MegaTrialDef, PlayerSaveData, WeatherType } from '../types/pokemon';
import { MapPreview } from './MapPreview';
import { PokemonSprite } from './PokemonSprite';
import { TypeBadge } from './TypeBadge';

interface MapSelectViewProps {
  save: PlayerSaveData;
  onStartBattle: (mode: GameMode, map: MapDef, trial?: MegaTrialDef) => void;
}

function WeatherIcon({ weather }: { weather: WeatherType }) {
  switch (weather) {
    case 'sun':
      return <Sun className="w-4 h-4 text-orange-400 shrink-0" />;
    case 'rain':
      return <CloudRain className="w-4 h-4 text-blue-400 shrink-0" />;
    case 'hail':
      return <Snowflake className="w-4 h-4 text-cyan-300 shrink-0" />;
    case 'sandstorm':
      return <Flame className="w-4 h-4 text-amber-400 shrink-0" />;
    case 'wind':
      return <Wind className="w-4 h-4 text-emerald-400 shrink-0" />;
    default:
      return <Sparkles className="w-4 h-4 text-slate-300 shrink-0" />;
  }
}

export const MapSelectView: React.FC<MapSelectViewProps> = ({ save, onStartBattle }) => {
  const [subTab, setSubTab] = useState<'normal' | 'endless' | 'trial'>('normal');
  const [trialRegion, setTrialRegion] = useState<'all' | 'kanto' | 'hoenn'>('all');
  const [endlessMapId, setEndlessMapId] = useState<string>(MAPS[0].id);

  const isMapUnlocked = (map: MapDef) => {
    if (map.unlockOrder === 1) return true;
    const prev = MAPS.find((m) => m.unlockOrder === map.unlockOrder - 1);
    return prev ? save.clearedMapIds.includes(prev.id) : true;
  };

  const selectedEndlessMap = MAPS.find((m) => m.id === endlessMapId) || MAPS[0];

  return (
    <div className="space-y-6">
      {/* Mode Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <h2 className="font-pixel text-2xl font-bold text-slate-100">
            Select Battlefield
          </h2>
          <p className="text-sm text-slate-400">
            Clear Normal Mode (25 Waves), push Endless (Wave 100 unlocks Mega Ring), or conquer Mega Trials for Mega Stones.
          </p>
        </div>
        <div className="flex items-center gap-2 bg-slate-900 p-1.5 border-2 border-slate-700">
          <button
            onClick={() => setSubTab('normal')}
            className={`px-4 py-2 text-sm font-bold whitespace-nowrap shrink-0 transition-colors ${
              subTab === 'normal'
                ? 'bg-amber-400 text-slate-950'
                : 'text-slate-300 hover:bg-slate-800'
            }`}
          >
            Normal Mode (25 Waves)
          </button>
          <button
            onClick={() => setSubTab('endless')}
            className={`px-4 py-2 text-sm font-bold whitespace-nowrap shrink-0 transition-colors ${
              subTab === 'endless'
                ? 'bg-rose-500 text-white'
                : 'text-slate-300 hover:bg-slate-800'
            }`}
          >
            Endless Mode
          </button>
          <button
            onClick={() => setSubTab('trial')}
            className={`px-4 py-2 text-sm font-bold whitespace-nowrap shrink-0 transition-colors ${
              subTab === 'trial'
                ? 'bg-emerald-500 text-slate-950'
                : 'text-slate-300 hover:bg-slate-800'
            }`}
          >
            Mega Trials
          </button>
        </div>
      </div>

      {/* Normal Mode Grid */}
      {subTab === 'normal' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {MAPS.map((map) => {
            const unlocked = isMapUnlocked(map);
            const cleared = save.clearedMapIds.includes(map.id);
            const weather = WEATHER_META[map.weather];

            return (
              <div
                key={map.id}
                className={`pixel-panel bg-slate-900 p-4 flex flex-col justify-between gap-4 ${
                  !unlocked ? 'opacity-65' : ''
                }`}
              >
                <div className="space-y-3">
                  <div className="relative">
                    <MapPreview map={map} tileSize={18} />
                    <span className="absolute top-1.5 left-1.5 bg-slate-950/90 border border-slate-700 px-2 py-0.5 text-[10px] font-bold text-slate-200">
                      {map.region === 'kanto' ? 'Kanto' : 'Hoenn'} · Lv.{map.difficulty}/6
                    </span>
                    {cleared && (
                      <span className="absolute top-1.5 right-1.5 bg-emerald-500 text-slate-950 border border-slate-950 px-2 py-0.5 text-[10px] font-bold">
                        Cleared
                      </span>
                    )}
                  </div>

                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="font-pixel text-lg font-bold text-slate-100">
                        {map.name}
                      </h3>
                      <p className="text-xs text-slate-300 leading-relaxed mt-1">
                        {map.description}
                      </p>
                    </div>
                    <div className="bg-slate-950 border border-slate-700 p-1 shrink-0">
                      <PokemonSprite
                        spriteId={map.legendaryBossId}
                        alt={map.legendaryBossName}
                        size={52}
                      />
                    </div>
                  </div>

                  {/* Weather & Boss Info */}
                  <div className="bg-slate-950/70 border border-slate-800 p-2.5 space-y-1.5 text-xs">
                    <div className="flex items-center gap-2 font-semibold text-slate-200">
                      <WeatherIcon weather={map.weather} />
                      <span>Weather: {weather.vnName}</span>
                    </div>
                    <div className="text-slate-400">{weather.shortEffect}</div>
                    <div className="pt-1 border-t border-slate-800 flex items-center justify-between text-slate-300">
                      <span>Wave 10: {map.minibossName}</span>
                      <span className="text-amber-300 font-semibold">
                        Wave 25: {map.legendaryBossName}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-800 flex items-center justify-between gap-3">
                  <div className="text-xs font-mono-num text-slate-300 space-y-0.5">
                    {!cleared ? (
                      <>
                        <div>
                          <span className="text-emerald-300 font-bold">First Clear:</span>{' '}
                          <span className="text-amber-300 font-bold">{map.rewardGold} Gold</span> ·{' '}
                          <span className="text-sky-300 font-bold">{map.rewardDiamonds} 💎</span>
                        </div>
                        <div className="text-[11px] text-slate-500">
                          Repeat: {map.repeatRewardGold} Gold · {map.repeatRewardDiamonds} 💎
                        </div>
                      </>
                    ) : (
                      <>
                        <div>
                          <span className="text-slate-400 font-bold">Repeat Clear:</span>{' '}
                          <span className="text-amber-300 font-bold">{map.repeatRewardGold} Gold</span> ·{' '}
                          <span className="text-sky-300 font-bold">{map.repeatRewardDiamonds} 💎</span>
                        </div>
                        <div className="text-[11px] text-emerald-400/80">
                          First Clear Claimed ({map.rewardGold}G · {map.rewardDiamonds}💎)
                        </div>
                      </>
                    )}
                  </div>
                  {unlocked ? (
                    <button
                      onClick={() => onStartBattle('normal', map)}
                      className="pixel-btn bg-amber-400 text-slate-950 px-4 py-2 text-xs font-bold whitespace-nowrap shrink-0"
                    >
                      Deploy
                    </button>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 text-xs text-slate-400 font-semibold px-3 py-2 bg-slate-800 border border-slate-700">
                      <Lock className="w-3.5 h-3.5" /> Locked
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Endless Mode */}
      {subTab === 'endless' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 pixel-panel bg-slate-900 p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <div className="text-xs text-rose-400 font-semibold">
                  Endless Mode · Best Record: Wave {save.highestEndlessWave}
                </div>
                <h3 className="font-pixel text-2xl font-bold text-white mt-1">
                  Kanto &amp; Hoenn Endless Arena
                </h3>
              </div>
              <div className="flex items-center gap-3 bg-slate-950 border border-slate-700 px-3 py-2">
                <PokemonSprite spriteId={890} alt="Eternatus" size={56} />
                <div className="text-xs">
                  <div className="font-bold text-purple-300">Fixed Wave 100 Boss</div>
                  <div className="text-slate-200 font-semibold">Eternatus (Poison / Dragon)</div>
                  <div className="text-emerald-300 mt-0.5">
                    {save.hasMegaRing ? 'Mega Ring Unlocked' : 'Reward: Mega Ring'}
                  </div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div className="bg-slate-950 border border-slate-800 p-3 space-y-1">
                <div className="font-bold text-amber-300">Every 25 Waves</div>
                <p className="text-slate-300">
                  Face a random Legendary Boss (Mewtwo, Kyogre, Groudon, Rayquaza, Legendary Birds, or Regis).
                </p>
              </div>
              <div className="bg-slate-950 border border-slate-800 p-3 space-y-1">
                <div className="font-bold text-purple-300">Fixed Wave 100</div>
                <p className="text-slate-300">
                  Defeat Eternatus on Wave 100 to permanently unlock the Mega Ring!
                </p>
              </div>
              <div className="bg-slate-950 border border-slate-800 p-3 space-y-1">
                <div className="font-bold text-sky-300">Boss Bounties</div>
                <p className="text-slate-300">
                  Every Legendary Boss defeated in Endless Mode grants instant Gold &amp; Diamonds.
                </p>
              </div>
            </div>

            <div className="space-y-2">
              <div className="text-xs font-semibold text-slate-300">
                Choose terrain &amp; weather for your Endless run:
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {MAPS.map((m) => (
                  <button
                    key={m.id}
                    onClick={() => setEndlessMapId(m.id)}
                    className={`p-2 text-left border-2 transition-colors space-y-1.5 ${
                      endlessMapId === m.id
                        ? 'border-rose-400 bg-rose-950/40'
                        : 'border-slate-700 bg-slate-950 hover:border-slate-500'
                    }`}
                  >
                    <MapPreview map={m} tileSize={10} />
                    <div className="text-xs font-bold text-slate-100 truncate">{m.name}</div>
                    <div className="text-[11px] text-slate-400 flex items-center gap-1">
                      <WeatherIcon weather={m.weather} />
                      <span>{WEATHER_META[m.weather].vnName}</span>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <div className="pt-2 flex justify-end">
              <button
                onClick={() => onStartBattle('endless', selectedEndlessMap)}
                className="pixel-btn bg-rose-500 text-white px-6 py-3 text-sm font-bold flex items-center gap-2 whitespace-nowrap shrink-0"
              >
                <Swords className="w-4 h-4" />
                Start Endless
              </button>
            </div>
          </div>

          <div className="pixel-panel bg-slate-900 p-5 space-y-4">
            <div className="flex items-center gap-2 text-amber-300 font-pixel text-lg font-bold">
              <Trophy className="w-5 h-5" />
              <span>Mega Ring Status</span>
            </div>
            <div className="bg-slate-950 border border-slate-800 p-4 space-y-2 text-xs">
              <div className="font-bold text-sm text-slate-100">
                {save.hasMegaRing ? 'Mega Ring Activated' : 'Mega Ring Locked'}
              </div>
              <p className="text-slate-400 leading-relaxed">
                {save.hasMegaRing
                  ? 'You can Mega Evolve eligible Pokémon mid-battle once they reach Lv 16 and hold their matching Mega Stone!'
                  : 'Clear Wave 100 in Endless Mode (defeat Eternatus) to unlock the Mega Ring.'}
              </p>
            </div>
            <div className="text-xs text-slate-400 space-y-1">
              <div>Mega Stones owned: {save.ownedMegaStones.length} / {MEGA_TRIALS.length}</div>
              <div>Tip: Equip Held Items and upgrade your squad before tackling Wave 100!</div>
            </div>
          </div>
        </div>
      )}

      {/* Mega Trials */}
      {subTab === 'trial' && (() => {
        const kantoTrials = MEGA_TRIALS.filter((t) => t.region === 'kanto');
        const hoennTrials = MEGA_TRIALS.filter((t) => t.region === 'hoenn');
        const kantoOwned = kantoTrials.filter((t) => save.ownedMegaStones.includes(t.megaStoneId)).length;
        const hoennOwned = hoennTrials.filter((t) => save.ownedMegaStones.includes(t.megaStoneId)).length;

        const renderTrialGrid = (trials: MegaTrialDef[]) => (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {trials.map((trial) => {
              const ownedStone = save.ownedMegaStones.includes(trial.megaStoneId);
              const stone = getItemById(trial.megaStoneId);
              const map = MAPS.find((m) => m.id === trial.mapId) || MAPS[0];

              return (
                <div
                  key={trial.id}
                  className="pixel-panel bg-slate-900 p-4 flex flex-col justify-between gap-3"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="text-[11px] text-slate-400">
                        {trial.region === 'kanto' ? 'Kanto' : 'Hoenn'} · {WEATHER_META[trial.weather].vnName} · {trial.recommendedPower}
                      </div>
                      <h3 className="font-pixel text-base font-bold text-slate-100 mt-0.5">
                        {trial.name}
                      </h3>
                      <div className="flex items-center gap-1 mt-1.5">
                        {trial.bossTypes.map((t) => (
                          <TypeBadge key={t} type={t} compact />
                        ))}
                      </div>
                    </div>
                    <div className="bg-slate-950 border border-slate-700 p-1 shrink-0">
                      <PokemonSprite spriteId={trial.bossSpriteId} alt={trial.bossName} size={56} />
                    </div>
                  </div>

                  <div className="text-xs text-slate-300 bg-slate-950/70 border border-slate-800 p-2.5">
                    Stone / Orb Reward: <strong className="text-emerald-300">{stone?.name}</strong>
                  </div>

                  <div className="flex items-center justify-between pt-1">
                    <span className="text-xs font-semibold">
                      {ownedStone ? (
                        <span className="text-emerald-400 inline-flex items-center gap-1">
                          <Shield className="w-3.5 h-3.5" /> Owned
                        </span>
                      ) : (
                        <span className="text-slate-400">Not Owned</span>
                      )}
                    </span>
                    <button
                      onClick={() => onStartBattle('trial', map, trial)}
                      className="pixel-btn bg-emerald-500 text-slate-950 px-4 py-2 text-xs font-bold whitespace-nowrap shrink-0"
                    >
                      {ownedStone ? 'Rematch' : 'Challenge'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        );

        return (
          <div className="space-y-6">
            <div className="bg-slate-900 border border-slate-700 p-3.5 text-xs text-slate-300 flex flex-wrap items-center justify-between gap-3">
              <span>
                Each Trial consists of <strong>10 intense waves</strong> ending in a Mega / Primal Boss. Defeat it to claim its Mega Stone or Primal Orb!
              </span>
              <span className={save.hasMegaRing ? 'text-emerald-400 font-bold' : 'text-amber-300 font-bold'}>
                {save.hasMegaRing
                  ? 'Mega Ring: Unlocked'
                  : 'Note: Mega Ring (Endless Wave 100) is required to activate Mega Stones in battle'}
              </span>
            </div>

            {/* Region Filter Tabs */}
            <div className="flex flex-wrap items-center gap-2 bg-slate-900 p-1.5 border-2 border-slate-700 w-fit">
              <button
                onClick={() => setTrialRegion('all')}
                className={`px-3.5 py-1.5 text-xs font-bold whitespace-nowrap shrink-0 ${
                  trialRegion === 'all'
                    ? 'bg-emerald-500 text-slate-950'
                    : 'text-slate-300 hover:bg-slate-800'
                }`}
              >
                All Regions ({MEGA_TRIALS.length})
              </button>
              <button
                onClick={() => setTrialRegion('kanto')}
                className={`px-3.5 py-1.5 text-xs font-bold whitespace-nowrap shrink-0 ${
                  trialRegion === 'kanto'
                    ? 'bg-rose-500 text-white'
                    : 'text-slate-300 hover:bg-slate-800'
                }`}
              >
                Kanto ({kantoOwned}/{kantoTrials.length})
              </button>
              <button
                onClick={() => setTrialRegion('hoenn')}
                className={`px-3.5 py-1.5 text-xs font-bold whitespace-nowrap shrink-0 ${
                  trialRegion === 'hoenn'
                    ? 'bg-sky-400 text-slate-950'
                    : 'text-slate-300 hover:bg-slate-800'
                }`}
              >
                Hoenn ({hoennOwned}/{hoennTrials.length})
              </button>
            </div>

            {(trialRegion === 'all' || trialRegion === 'kanto') && (
              <div className="space-y-3">
                <div className="flex items-center justify-between border-b border-rose-500/40 pb-2">
                  <h3 className="font-pixel text-xl font-bold text-rose-300">
                    Kanto Region — Mega Trials
                  </h3>
                  <span className="text-xs font-mono-num text-slate-400">
                    Collected: {kantoOwned}/{kantoTrials.length}
                  </span>
                </div>
                {renderTrialGrid(kantoTrials)}
              </div>
            )}

            {(trialRegion === 'all' || trialRegion === 'hoenn') && (
              <div className="space-y-3">
                <div className="flex items-center justify-between border-b border-sky-400/40 pb-2">
                  <h3 className="font-pixel text-xl font-bold text-sky-300">
                    Hoenn Region — Mega &amp; Primal Trials
                  </h3>
                  <span className="text-xs font-mono-num text-slate-400">
                    Collected: {hoennOwned}/{hoennTrials.length}
                  </span>
                </div>
                {renderTrialGrid(hoennTrials)}
              </div>
            )}
          </div>
        );
      })()}
    </div>
  );
};
