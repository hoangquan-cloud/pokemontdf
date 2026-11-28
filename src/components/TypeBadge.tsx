import React from 'react';
import { TYPE_META } from '../data/typeChart';
import { PokemonType } from '../types/pokemon';

export const TypeBadge: React.FC<{ type: PokemonType; compact?: boolean }> = ({
  type,
  compact = false,
}) => {
  const meta = TYPE_META[type];
  return (
    <span
      style={{ backgroundColor: meta.bgHex, color: meta.textHex }}
      className={`inline-block font-bold tracking-tight border border-slate-950 whitespace-nowrap shrink-0 ${
        compact ? 'px-1.5 py-0.5 text-[10px]' : 'px-2 py-0.5 text-xs'
      }`}
    >
      {meta.vnName}
    </span>
  );
};
