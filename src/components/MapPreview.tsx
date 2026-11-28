import React, { useEffect, useRef } from 'react';
import { MapDef } from '../types/pokemon';
import { MAP_COLS, MAP_ROWS, renderStaticMapToCanvas } from '../utils/mapRenderer';

interface MapPreviewProps {
  map: MapDef;
  tileSize?: number;
  className?: string;
}

export const MapPreview: React.FC<MapPreviewProps> = ({
  map,
  tileSize = 18,
  className = '',
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    renderStaticMapToCanvas(ctx, map, tileSize);
  }, [map, tileSize]);

  return (
    <canvas
      ref={canvasRef}
      width={MAP_COLS * tileSize}
      height={MAP_ROWS * tileSize}
      className={`w-full h-auto block pixelated border-2 border-slate-950 ${className}`}
    />
  );
};
