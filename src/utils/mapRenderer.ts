import { getPathCells } from '../data/maps';
import { MapDef } from '../types/pokemon';

export const MAP_COLS = 16;
export const MAP_ROWS = 10;
export const MAP_TILE = 48;

// Deterministic pseudo-random hash for tile decorations
function tileHash(x: number, y: number, salt = 0): number {
  const n = Math.sin(x * 127.1 + y * 311.7 + salt * 74.7) * 43758.5453123;
  return n - Math.floor(n);
}

function getBiomePalette(map: MapDef) {
  switch (map.id) {
    case 'kanto_viridian':
      return {
        groundA: '#224734',
        groundB: '#28523d',
        detailDark: '#173324',
        detailLight: '#3b7352',
        speckA: '#facc15',
        speckB: '#86efac',
        pathFill: '#8b6f4e',
        pathAlt: '#7d6243',
        pathEdge: '#4a3824',
        pathTrim: '#b08d63',
        shadow: 'rgba(10, 22, 16, 0.38)',
      };
    case 'kanto_seafoam':
      return {
        groundA: '#163554',
        groundB: '#1b4064',
        detailDark: '#0f243b',
        detailLight: '#386fa4',
        speckA: '#bae6fd',
        speckB: '#e0f2fe',
        pathFill: '#6cbcd8',
        pathAlt: '#5eaec9',
        pathEdge: '#275c7a',
        pathTrim: '#a5e1f5',
        shadow: 'rgba(8, 20, 36, 0.42)',
      };
    case 'kanto_cinnabar':
      return {
        groundA: '#2d181a',
        groundB: '#381e21',
        detailDark: '#1c0e10',
        detailLight: '#592c2a',
        speckA: '#f97316',
        speckB: '#fbbf24',
        pathFill: '#6b3629',
        pathAlt: '#5c2c21',
        pathEdge: '#240f0c',
        pathTrim: '#ea580c',
        shadow: 'rgba(15, 4, 4, 0.48)',
      };
    case 'hoenn_sootopolis':
      return {
        groundA: '#0f2c47',
        groundB: '#143757',
        detailDark: '#091c2e',
        detailLight: '#1e527a',
        speckA: '#60a5fa',
        speckB: '#67e8f9',
        pathFill: '#3b6ea5',
        pathAlt: '#336194',
        pathEdge: '#1a385c',
        pathTrim: '#93c5fd',
        shadow: 'rgba(6, 17, 31, 0.44)',
      };
    case 'hoenn_chimney':
      return {
        groundA: '#452a19',
        groundB: '#52331f',
        detailDark: '#2b180d',
        detailLight: '#734729',
        speckA: '#f59e0b',
        speckB: '#fdba74',
        pathFill: '#a86428',
        pathAlt: '#965720',
        pathEdge: '#4f2a0d',
        pathTrim: '#d97706',
        shadow: 'rgba(24, 12, 5, 0.44)',
      };
    case 'hoenn_skypillar':
    default:
      return {
        groundA: '#142c30',
        groundB: '#1a383d',
        detailDark: '#0c1c1f',
        detailLight: '#28565c',
        speckA: '#34d399',
        speckB: '#6ee7b7',
        pathFill: '#475569',
        pathAlt: '#3f4c5e',
        pathEdge: '#1e293b',
        pathTrim: '#10b981',
        shadow: 'rgba(7, 17, 20, 0.46)',
      };
  }
}

export function renderStaticMapToCanvas(
  ctx: CanvasRenderingContext2D,
  map: MapDef,
  tileSize = MAP_TILE
) {
  const pathCells = getPathCells(map.waypoints);
  const pal = getBiomePalette(map);
  ctx.imageSmoothingEnabled = false;

  // 1. Ground Tiles + Biome Pixel Textures
  for (let y = 0; y < MAP_ROWS; y++) {
    for (let x = 0; x < MAP_COLS; x++) {
      const px = x * tileSize;
      const py = y * tileSize;
      const isPath = pathCells.has(`${x},${y}`);

      if (!isPath) {
        ctx.fillStyle = (x + y) % 2 === 0 ? pal.groundA : pal.groundB;
        ctx.fillRect(px, py, tileSize, tileSize);

        // Subtle pixel bevel & grid seam
        ctx.fillStyle = pal.detailLight;
        ctx.globalAlpha = 0.14;
        ctx.fillRect(px, py, tileSize, 2);
        ctx.fillRect(px, py, 2, tileSize);
        ctx.fillStyle = pal.detailDark;
        ctx.globalAlpha = 0.22;
        ctx.fillRect(px, py + tileSize - 2, tileSize, 2);
        ctx.fillRect(px + tileSize - 2, py, 2, tileSize);
        ctx.globalAlpha = 1;

        // Deterministic pixel flora / pebbles / runes / cracks
        const h1 = tileHash(x, y, 1);
        const h2 = tileHash(x, y, 2);
        const h3 = tileHash(x, y, 3);
        const unit = Math.max(2, Math.round(tileSize / 16));

        if (map.id === 'kanto_viridian') {
          // Grass tufts & tiny wildflowers
          if (h1 > 0.35) {
            const gx = px + Math.floor(h2 * (tileSize - unit * 4)) + unit;
            const gy = py + Math.floor(h3 * (tileSize - unit * 4)) + unit;
            ctx.fillStyle = pal.detailLight;
            ctx.fillRect(gx, gy, unit, unit * 2);
            ctx.fillRect(gx + unit * 2, gy + unit, unit, unit);
            if (h1 > 0.82) {
              ctx.fillStyle = pal.speckA;
              ctx.fillRect(gx + unit, gy - unit, unit, unit);
            }
          }
        } else if (map.id === 'kanto_seafoam') {
          // Ice facets & snow flecks
          if (h1 > 0.4) {
            const ix = px + Math.floor(h2 * (tileSize - unit * 5)) + unit * 2;
            const iy = py + Math.floor(h3 * (tileSize - unit * 5)) + unit * 2;
            ctx.fillStyle = pal.speckA;
            ctx.globalAlpha = 0.4;
            ctx.fillRect(ix, iy, unit * 2, unit);
            ctx.fillRect(ix + unit, iy - unit, unit, unit * 3);
            ctx.globalAlpha = 1;
          }
        } else if (map.id === 'kanto_cinnabar') {
          // Basalt fractures & glowing magma embers
          if (h1 > 0.45) {
            const cx = px + Math.floor(h2 * (tileSize - unit * 5)) + unit;
            const cy = py + Math.floor(h3 * (tileSize - unit * 5)) + unit;
            ctx.fillStyle = pal.detailDark;
            ctx.fillRect(cx, cy, unit * 3, unit);
            ctx.fillRect(cx + unit * 2, cy + unit, unit * 2, unit);
            if (h1 > 0.78) {
              ctx.fillStyle = pal.speckA;
              ctx.fillRect(cx + unit, cy, unit, unit);
            }
          }
        } else if (map.id === 'hoenn_sootopolis') {
          // Coral mosaic & reef dots
          if (h1 > 0.4) {
            const rx = px + Math.floor(h2 * (tileSize - unit * 5)) + unit;
            const ry = py + Math.floor(h3 * (tileSize - unit * 5)) + unit;
            ctx.fillStyle = pal.detailLight;
            ctx.fillRect(rx, ry, unit * 2, unit * 2);
            if (h1 > 0.8) {
              ctx.fillStyle = pal.speckB;
              ctx.fillRect(rx + unit, ry, unit, unit);
            }
          }
        } else if (map.id === 'hoenn_chimney') {
          // Stratified canyon stones & desert pebbles
          if (h1 > 0.38) {
            const sx = px + Math.floor(h2 * (tileSize - unit * 5)) + unit;
            const sy = py + Math.floor(h3 * (tileSize - unit * 5)) + unit;
            ctx.fillStyle = pal.detailDark;
            ctx.fillRect(sx, sy + unit, unit * 3, unit);
            ctx.fillStyle = pal.detailLight;
            ctx.fillRect(sx, sy, unit * 3, unit);
          }
        } else {
          // Sky Pillar ancient carved stone squares & emerald moss
          if (h1 > 0.42) {
            const ax = px + unit * 3;
            const ay = py + unit * 3;
            ctx.strokeStyle = pal.detailLight;
            ctx.lineWidth = Math.max(1, Math.floor(unit / 2));
            ctx.strokeRect(ax, ay, tileSize - unit * 6, tileSize - unit * 6);
            if (h1 > 0.78) {
              ctx.fillStyle = pal.speckA;
              ctx.globalAlpha = 0.55;
              ctx.fillRect(px + tileSize / 2 - unit / 2, py + tileSize / 2 - unit / 2, unit, unit);
              ctx.globalAlpha = 1;
            }
          }
        }
      }
    }
  }

  // 2. Drop shadow underneath connected path tiles
  const shadowOffset = Math.max(2, Math.round(tileSize * 0.08));
  ctx.fillStyle = pal.shadow;
  for (let y = 0; y < MAP_ROWS; y++) {
    for (let x = 0; x < MAP_COLS; x++) {
      if (!pathCells.has(`${x},${y}`)) continue;
      if (!pathCells.has(`${x},${y + 1}`)) {
        ctx.fillRect(x * tileSize, (y + 1) * tileSize, tileSize, shadowOffset);
      }
      if (!pathCells.has(`${x + 1},${y}`)) {
        ctx.fillRect((x + 1) * tileSize, y * tileSize + shadowOffset, shadowOffset, tileSize);
      }
    }
  }

  // 3. Auto-tiled Path Surface + Connected Outer Curbs
  const curb = Math.max(2, Math.round(tileSize * 0.1));
  const unit = Math.max(2, Math.round(tileSize / 16));

  for (let y = 0; y < MAP_ROWS; y++) {
    for (let x = 0; x < MAP_COLS; x++) {
      if (!pathCells.has(`${x},${y}`)) continue;
      const px = x * tileSize;
      const py = y * tileSize;

      const hasUp = pathCells.has(`${x},${y - 1}`);
      const hasDown = pathCells.has(`${x},${y + 1}`);
      const hasLeft = pathCells.has(`${x - 1},${y}`);
      const hasRight = pathCells.has(`${x + 1},${y}`);

      ctx.fillStyle = (x + y) % 2 === 0 ? pal.pathFill : pal.pathAlt;
      ctx.fillRect(px, py, tileSize, tileSize);

      // Subtle cobblestone / brick / ice plank pattern on road
      const ph = tileHash(x, y, 9);
      ctx.fillStyle = pal.pathTrim;
      ctx.globalAlpha = 0.25;
      if (ph > 0.35) {
        ctx.fillRect(px + unit * 3, py + unit * 4, unit * 4, unit * 2);
      }
      if (ph < 0.7) {
        ctx.fillRect(px + unit * 9, py + unit * 10, unit * 4, unit * 2);
      }
      ctx.globalAlpha = 1;

      // Draw outer borders ONLY where path meets non-path terrain
      ctx.fillStyle = pal.pathEdge;
      if (!hasUp) ctx.fillRect(px, py, tileSize, curb);
      if (!hasDown) ctx.fillRect(px, py + tileSize - curb, tileSize, curb);
      if (!hasLeft) ctx.fillRect(px, py, curb, tileSize);
      if (!hasRight) ctx.fillRect(px + tileSize - curb, py, curb, tileSize);

      // Inner highlight rim on top/left outer edges
      ctx.fillStyle = pal.pathTrim;
      ctx.globalAlpha = 0.7;
      if (!hasUp) ctx.fillRect(px + (hasLeft ? 0 : curb), py + curb, tileSize - (hasLeft ? 0 : curb) - (hasRight ? 0 : curb), Math.max(1, Math.floor(curb / 2)));
      if (!hasLeft) ctx.fillRect(px + curb, py + (hasUp ? 0 : curb), Math.max(1, Math.floor(curb / 2)), tileSize - (hasUp ? 0 : curb) - (hasDown ? 0 : curb));
      ctx.globalAlpha = 1;
    }
  }

  // 4. Directional Path Chevrons along segments
  ctx.fillStyle = pal.pathTrim;
  ctx.globalAlpha = 0.48;
  for (let i = 0; i < map.waypoints.length - 1; i++) {
    const a = map.waypoints[i];
    const b = map.waypoints[i + 1];
    const dx = Math.sign(b.x - a.x);
    const dy = Math.sign(b.y - a.y);
    let cx = a.x;
    let cy = a.y;
    let step = 0;
    while (cx !== b.x || cy !== b.y) {
      if (step > 0 && step % 2 === 0) {
        const midX = (cx + 0.5) * tileSize;
        const midY = (cy + 0.5) * tileSize;
        const sz = Math.max(2, Math.round(tileSize * 0.14));
        ctx.beginPath();
        if (dx > 0) {
          ctx.moveTo(midX - sz, midY - sz);
          ctx.lineTo(midX + sz, midY);
          ctx.lineTo(midX - sz, midY + sz);
        } else if (dx < 0) {
          ctx.moveTo(midX + sz, midY - sz);
          ctx.lineTo(midX - sz, midY);
          ctx.lineTo(midX + sz, midY + sz);
        } else if (dy > 0) {
          ctx.moveTo(midX - sz, midY - sz);
          ctx.lineTo(midX, midY + sz);
          ctx.lineTo(midX + sz, midY - sz);
        } else {
          ctx.moveTo(midX - sz, midY + sz);
          ctx.lineTo(midX, midY - sz);
          ctx.lineTo(midX + sz, midY + sz);
        }
        ctx.closePath();
        ctx.fill();
      }
      cx += dx;
      cy += dy;
      step++;
    }
  }
  ctx.globalAlpha = 1;

  // 5. Spawn Gate & Goal Shrine Markers
  const startWp = map.waypoints[0];
  const endWp = map.waypoints[map.waypoints.length - 1];
  const pad = Math.max(3, Math.round(tileSize * 0.14));

  // Spawn Portal
  ctx.fillStyle = '#064e3b';
  ctx.fillRect(startWp.x * tileSize + pad, startWp.y * tileSize + pad, tileSize - pad * 2, tileSize - pad * 2);
  ctx.strokeStyle = '#34d399';
  ctx.lineWidth = Math.max(1.5, Math.round(tileSize * 0.06));
  ctx.strokeRect(startWp.x * tileSize + pad, startWp.y * tileSize + pad, tileSize - pad * 2, tileSize - pad * 2);

  // Goal Crystal / Shrine
  ctx.fillStyle = '#7f1d1d';
  ctx.fillRect(endWp.x * tileSize + pad, endWp.y * tileSize + pad, tileSize - pad * 2, tileSize - pad * 2);
  ctx.strokeStyle = '#fb7185';
  ctx.lineWidth = Math.max(1.5, Math.round(tileSize * 0.06));
  ctx.strokeRect(endWp.x * tileSize + pad, endWp.y * tileSize + pad, tileSize - pad * 2, tileSize - pad * 2);

  if (tileSize >= 32) {
    ctx.font = `bold ${Math.round(tileSize * 0.22)}px monospace`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#6ee7b7';
    ctx.fillText('IN', (startWp.x + 0.5) * tileSize, (startWp.y + 0.5) * tileSize);
    ctx.fillStyle = '#fda4af';
    ctx.fillText('GOAL', (endWp.x + 0.5) * tileSize, (endWp.y + 0.5) * tileSize);
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
  }
}

export function renderMapAmbientEffects(
  ctx: CanvasRenderingContext2D,
  map: MapDef,
  timeMs: number
) {
  const pathCells = getPathCells(map.waypoints);
  const pulse = 0.5 + 0.5 * Math.sin(timeMs * 0.004);

  for (let y = 0; y < MAP_ROWS; y++) {
    for (let x = 0; x < MAP_COLS; x++) {
      const h = tileHash(x, y, 21);
      if (h < 0.86) continue;
      const px = x * MAP_TILE;
      const py = y * MAP_TILE;
      const isPath = pathCells.has(`${x},${y}`);
      const shimmer = 0.2 + 0.45 * (0.5 + 0.5 * Math.sin(timeMs * 0.003 + x * 1.7 + y * 2.3));

      if (map.id === 'kanto_cinnabar' && !isPath) {
        ctx.fillStyle = `rgba(251, 146, 60, ${shimmer})`;
        ctx.fillRect(px + 14, py + 22, 6, 4);
      } else if (map.id === 'kanto_seafoam') {
        ctx.fillStyle = `rgba(224, 242, 254, ${shimmer})`;
        ctx.fillRect(px + 20, py + 12, 4, 4);
      } else if (map.id === 'hoenn_sootopolis' && isPath) {
        ctx.fillStyle = `rgba(191, 219, 254, ${shimmer * 0.8})`;
        ctx.fillRect(px + 10, py + 24, 14, 3);
      } else if (map.id === 'hoenn_skypillar' && !isPath) {
        ctx.fillStyle = `rgba(52, 211, 153, ${shimmer})`;
        ctx.fillRect(px + 22, py + 22, 4, 4);
      } else if (map.id === 'kanto_viridian' && !isPath) {
        ctx.fillStyle = `rgba(250, 204, 21, ${shimmer * 0.65})`;
        ctx.fillRect(px + 18, py + 18, 3, 3);
      }
    }
  }

  // Animated beacon pulse on Spawn & Goal tiles
  const startWp = map.waypoints[0];
  const endWp = map.waypoints[map.waypoints.length - 1];
  ctx.strokeStyle = `rgba(52, 211, 153, ${0.25 + pulse * 0.45})`;
  ctx.lineWidth = 2;
  ctx.strokeRect(startWp.x * MAP_TILE + 3, startWp.y * MAP_TILE + 3, MAP_TILE - 6, MAP_TILE - 6);

  ctx.strokeStyle = `rgba(251, 113, 133, ${0.25 + pulse * 0.45})`;
  ctx.strokeRect(endWp.x * MAP_TILE + 3, endWp.y * MAP_TILE + 3, MAP_TILE - 6, MAP_TILE - 6);
}
