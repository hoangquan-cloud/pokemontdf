import React, { useState } from 'react';
import { getPokemonSpriteUrl } from '../utils/sprite';

interface PokemonSpriteProps {
  spriteId: number;
  alt: string;
  size?: number;
  silhouette?: boolean;
  className?: string;
}

export const PokemonSprite: React.FC<PokemonSpriteProps> = ({
  spriteId,
  alt,
  size = 64,
  silhouette = false,
  className = '',
}) => {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        style={{ width: size, height: size }}
        className={`flex items-center justify-center bg-slate-800 border border-slate-600 ${className}`}
        title={alt}
      >
        <svg viewBox="0 0 24 24" className="w-2/3 h-2/3 text-slate-400">
          <circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" strokeWidth="2" />
          <path d="M3 12h18" stroke="currentColor" strokeWidth="2" />
          <circle cx="12" cy="12" r="3" fill="#0f172a" stroke="currentColor" strokeWidth="2" />
        </svg>
      </div>
    );
  }

  return (
    <img
      src={getPokemonSpriteUrl(spriteId)}
      alt={alt}
      referrerPolicy="no-referrer"
      width={size}
      height={size}
      onError={() => setFailed(true)}
      style={{
        width: size,
        height: size,
        filter: silhouette ? 'brightness(0) contrast(1.2) opacity(0.65)' : undefined,
      }}
      className={`pixelated object-contain select-none pointer-events-none ${className}`}
    />
  );
};
