import React, { useState } from 'react';
import { Backpack, Coins, Gem, ShoppingBag } from 'lucide-react';
import { MEGA_STONES, SHOP_ITEMS, getItemById } from '../data/items';
import { getSpeciesById } from '../data/pokemonRoster';
import { PlayerSaveData } from '../types/pokemon';
import { getItemSpriteUrl } from '../utils/sprite';

interface ShopInventoryViewProps {
  save: PlayerSaveData;
  onBuyItem: (itemId: string) => void;
}

const ItemIcon: React.FC<{ slug?: string; color: string; name: string }> = ({
  slug,
  color,
  name,
}) => {
  const [err, setErr] = useState(false);
  if (!slug || err) {
    return (
      <div
        style={{ backgroundColor: color }}
        className="w-10 h-10 border-2 border-slate-950 flex items-center justify-center text-white font-bold text-sm shrink-0"
      >
        {name.slice(0, 2).toUpperCase()}
      </div>
    );
  }
  return (
    <img
      src={getItemSpriteUrl(slug)}
      alt={name}
      referrerPolicy="no-referrer"
      onError={() => setErr(true)}
      className="w-10 h-10 pixelated object-contain bg-slate-950 border border-slate-700 p-1 shrink-0"
    />
  );
};

export const ShopInventoryView: React.FC<ShopInventoryViewProps> = ({ save, onBuyItem }) => {
  const [tab, setTab] = useState<'shop' | 'inventory'>('shop');

  const ownedEntries = Object.entries(save.inventoryItems).filter(([, count]) => count > 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <h2 className="font-pixel text-2xl font-bold text-slate-100">
            Equipment Shop &amp; Inventory
          </h2>
          <p className="text-sm text-slate-400">
            Spend Gold on Held Items for your Pokémon, or inspect your Mega Stones &amp; Mega Ring in Inventory.
          </p>
        </div>

        <div className="flex items-center gap-2 bg-slate-900 p-1.5 border-2 border-slate-700">
          <button
            onClick={() => setTab('shop')}
            className={`px-4 py-2 text-sm font-bold flex items-center gap-2 whitespace-nowrap shrink-0 ${
              tab === 'shop' ? 'bg-amber-400 text-slate-950' : 'text-slate-300 hover:bg-slate-800'
            }`}
          >
            <ShoppingBag className="w-4 h-4" />
            Shop (Gold)
          </button>
          <button
            onClick={() => setTab('inventory')}
            className={`px-4 py-2 text-sm font-bold flex items-center gap-2 whitespace-nowrap shrink-0 ${
              tab === 'inventory' ? 'bg-emerald-400 text-slate-950' : 'text-slate-300 hover:bg-slate-800'
            }`}
          >
            <Backpack className="w-4 h-4" />
            Inventory
          </button>
        </div>
      </div>

      {tab === 'shop' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {SHOP_ITEMS.map((item) => {
            const ownedCount = save.inventoryItems[item.id] || 0;
            const canAfford = save.gold >= item.goldPrice;
            const statTags: string[] = [];
            if (item.statMultipliers?.atk) statTags.push(`+${Math.round(item.statMultipliers.atk * 100)}% ATK`);
            if (item.statMultipliers?.spAtk) statTags.push(`+${Math.round(item.statMultipliers.spAtk * 100)}% SP.ATK`);
            if (item.statMultipliers?.spd) statTags.push(`+${Math.round(item.statMultipliers.spd * 100)}% SPD`);
            if (item.statBoosts?.atk) statTags.push(`+${item.statBoosts.atk} Flat ATK`);
            if (item.statBoosts?.spAtk) statTags.push(`+${item.statBoosts.spAtk} Flat SP.ATK`);
            if (item.attackSpeedBonus) statTags.push(`+${Math.round(item.attackSpeedBonus * 100)}% ATK SPD`);
            if (item.skillHaste) statTags.push(`-${Math.round(item.skillHaste * 100)}% Skill CD`);
            if (item.rangeBonus) statTags.push(`+${item.rangeBonus} Range`);
            if (item.damageBonus) statTags.push(`+${Math.round(item.damageBonus * 100)}% All DMG`);
            if (item.critBonus) statTags.push(`+${Math.round(item.critBonus * 100)}% Crit`);
            if (item.superEffectiveBonus) statTags.push(`+${Math.round(item.superEffectiveBonus * 100)}% Super Eff.`);
            if (item.slowOnHit) statTags.push(`${Math.round(item.slowOnHit * 100)}% Slow`);
            if (item.typeBoost) {
              statTags.push(
                `+${Math.round((item.typeBoost.multiplier - 1) * 100)}% ${item.typeBoost.type.toUpperCase()}`
              );
            }

            return (
              <div
                key={item.id}
                className="pixel-panel bg-slate-900 p-4 flex flex-col justify-between gap-3"
              >
                <div className="space-y-2.5">
                  <div className="flex items-start gap-3">
                    <ItemIcon slug={item.spriteItemSlug} color={item.iconColor} name={item.name} />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="font-pixel text-base font-bold text-white truncate">
                          {item.name}
                        </h3>
                        <span className="text-[11px] font-mono-num text-slate-400 shrink-0">
                          Owned: {ownedCount}
                        </span>
                      </div>
                      <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                        {item.description}
                      </p>
                    </div>
                  </div>
                  {statTags.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {statTags.map((tag) => (
                        <span
                          key={tag}
                          className="text-[10px] font-mono-num font-bold px-1.5 py-0.5 bg-slate-950 border border-slate-700 text-amber-200 whitespace-nowrap"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="pt-2 border-t border-slate-800 flex items-center justify-between">
                  <div className="text-sm font-mono-num font-bold text-amber-300 flex items-center gap-1.5">
                    <Coins className="w-4 h-4" />
                    {item.goldPrice} Gold
                  </div>
                  <button
                    onClick={() => onBuyItem(item.id)}
                    disabled={!canAfford}
                    className="pixel-btn bg-amber-400 text-slate-950 px-4 py-1.5 text-xs font-bold whitespace-nowrap shrink-0"
                  >
                    Buy
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {tab === 'inventory' && (
        <div className="space-y-6">
          {/* Key Items: Mega Ring */}
          <div className="pixel-panel bg-slate-900 p-4 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-slate-950 border-2 border-emerald-500 flex items-center justify-center">
                <Gem className="w-6 h-6 text-emerald-400" />
              </div>
              <div>
                <h3 className="font-pixel text-lg font-bold text-white">
                  Mega Ring
                </h3>
                <p className="text-xs text-slate-400">
                  {save.hasMegaRing
                    ? 'Activated! Allows Pokémon holding a Mega Stone to Mega Evolve mid-battle.'
                    : 'Not owned yet. Clear Wave 100 in Endless Mode (defeat Eternatus) to obtain it.'}
                </p>
              </div>
            </div>
            <span
              className={`px-3 py-1 text-xs font-bold border ${
                save.hasMegaRing
                  ? 'border-emerald-500 text-emerald-300 bg-emerald-950/40'
                  : 'border-slate-700 text-slate-400 bg-slate-950'
              }`}
            >
              {save.hasMegaRing ? 'Owned' : 'Locked'}
            </span>
          </div>

          {/* Held Equipment */}
          <div className="space-y-3">
            <h3 className="font-pixel text-lg font-bold text-slate-200">
              Held Equipment ({ownedEntries.reduce((acc, [, c]) => acc + c, 0)})
            </h3>
            {ownedEntries.length === 0 ? (
              <div className="bg-slate-900 border border-slate-800 p-6 text-sm text-slate-400">
                Your inventory is empty. Visit the Shop to buy equipment with Gold!
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {ownedEntries.map(([itemId, count]) => {
                  const item = getItemById(itemId);
                  if (!item) return null;
                  const equippedCount = save.ownedPokemon.filter(
                    (p) => p.equippedItemId === itemId
                  ).length;

                  return (
                    <div
                      key={itemId}
                      className="border-2 border-slate-700 bg-slate-900 p-3 flex items-start gap-3"
                    >
                      <ItemIcon slug={item.spriteItemSlug} color={item.iconColor} name={item.name} />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between">
                          <div className="font-bold text-sm text-white truncate">{item.name}</div>
                          <span className="text-xs font-mono-num text-amber-300 font-bold">
                            x{count}
                          </span>
                        </div>
                        <p className="text-xs text-slate-400 mt-0.5">{item.description}</p>
                        <div className="text-[11px] text-emerald-300 mt-1">
                          Equipped: {equippedCount}/{count} (Equip in Squad tab)
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Mega Stones & Primal Orbs divided by Region */}
          {(() => {
            const kantoStones = MEGA_STONES.filter(
              (s) => s.megaTargetSpeciesId && getSpeciesById(s.megaTargetSpeciesId)?.region === 'kanto'
            );
            const hoennStones = MEGA_STONES.filter(
              (s) => s.megaTargetSpeciesId && getSpeciesById(s.megaTargetSpeciesId)?.region === 'hoenn'
            );

            const renderStoneGrid = (stones: typeof MEGA_STONES) => (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {stones.map((stone) => {
                  const owned = save.ownedMegaStones.includes(stone.id);
                  const target = stone.megaTargetSpeciesId
                    ? getSpeciesById(stone.megaTargetSpeciesId)
                    : undefined;

                  return (
                    <div
                      key={stone.id}
                      className={`border-2 p-3 flex items-start gap-3 ${
                        owned
                          ? 'border-emerald-600/80 bg-slate-900'
                          : 'border-slate-800 bg-slate-950/60 opacity-60'
                      }`}
                    >
                      <ItemIcon slug={stone.spriteItemSlug} color={stone.iconColor} name={stone.name} />
                      <div className="min-w-0">
                        <div className="font-bold text-sm text-white">{stone.name}</div>
                        <p className="text-xs text-slate-400 mt-0.5">{stone.description}</p>
                        <div className="text-[11px] mt-1 font-semibold">
                          {owned ? (
                            <span className="text-emerald-400">
                              Owned · For {target?.name}
                            </span>
                          ) : (
                            <span className="text-slate-500">Reward from Mega Trials</span>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            );

            return (
              <div className="space-y-5">
                <div className="flex items-center justify-between">
                  <h3 className="font-pixel text-lg font-bold text-slate-200">
                    Mega Stones &amp; Primal Orbs ({save.ownedMegaStones.length}/{MEGA_STONES.length})
                  </h3>
                </div>

                <div className="space-y-2.5">
                  <div className="text-xs font-bold uppercase tracking-wider text-rose-300 border-b border-rose-500/30 pb-1">
                    Kanto Region ({kantoStones.filter((s) => save.ownedMegaStones.includes(s.id)).length}/{kantoStones.length})
                  </div>
                  {renderStoneGrid(kantoStones)}
                </div>

                <div className="space-y-2.5">
                  <div className="text-xs font-bold uppercase tracking-wider text-sky-300 border-b border-sky-400/30 pb-1">
                    Hoenn Region ({hoennStones.filter((s) => save.ownedMegaStones.includes(s.id)).length}/{hoennStones.length})
                  </div>
                  {renderStoneGrid(hoennStones)}
                </div>
              </div>
            );
          })()}
        </div>
      )}
    </div>
  );
};
