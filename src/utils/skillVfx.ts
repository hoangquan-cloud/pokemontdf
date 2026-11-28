import { TYPE_META } from '../data/typeChart';
import { PokemonType } from '../types/pokemon';

export interface SkillCinematic {
  id: string;
  casterX: number;
  casterY: number;
  targetX: number;
  targetY: number;
  radius: number;
  attackType: PokemonType;
  skillName: string;
  isMega: boolean;
  life: number;
  maxLife: number;
  seed: number;
}

export interface SkillParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  life: number;
  maxLife: number;
  gravity: number;
}

function seededRand(seed: number): number {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

function getTypePalette(type: PokemonType): [string, string, string] {
  const base = TYPE_META[type]?.bgHex || '#38bdf8';
  switch (type) {
    case 'fire':
      return ['#f97316', '#fde047', '#ffffff'];
    case 'dragon':
      return ['#6366f1', '#c084fc', '#f8fafc'];
    case 'electric':
      return ['#eab308', '#fef08a', '#ffffff'];
    case 'water':
      return ['#2563eb', '#67e8f9', '#ffffff'];
    case 'ice':
      return ['#06b6d4', '#bae6fd', '#ffffff'];
    case 'grass':
      return ['#16a34a', '#bef264', '#fef9c3'];
    case 'poison':
      return ['#9333ea', '#e879f9', '#fae8ff'];
    case 'psychic':
    case 'fairy':
      return ['#ec4899', '#f9a8d4', '#ffffff'];
    case 'ghost':
    case 'dark':
      return ['#6d28d9', '#a855f7', '#e9d5ff'];
    case 'rock':
    case 'ground':
      return ['#d97706', '#fcd34d', '#fef3c7'];
    case 'steel':
    case 'flying':
      return ['#38bdf8', '#cbd5e1', '#ffffff'];
    default:
      return [base, '#facc15', '#ffffff'];
  }
}

export function spawnSkillBurstParticles(
  x: number,
  y: number,
  attackType: PokemonType,
  radius: number,
  isMega: boolean
): SkillParticle[] {
  const palette = getTypePalette(attackType);
  const count = isMega ? 28 : 20;
  const particles: SkillParticle[] = [];
  for (let i = 0; i < count; i++) {
    const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
    const speed = (1.4 + Math.random() * 2.8) * Math.max(1, radius * 0.75);
    const maxLife = 0.4 + Math.random() * 0.45;
    particles.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 0.6,
      size: 3 + Math.floor(Math.random() * 4),
      color: palette[i % palette.length],
      life: maxLife,
      maxLife,
      gravity: attackType === 'rock' || attackType === 'ground' ? 3.5 : 0.8,
    });
  }
  return particles;
}

function drawJaggedBolt(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  segments: number,
  jitter: number,
  seed: number
) {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  for (let i = 1; i < segments; i++) {
    const t = i / segments;
    const bx = x1 + (x2 - x1) * t;
    const by = y1 + (y2 - y1) * t;
    const ox = (seededRand(seed + i * 7.3) - 0.5) * 2 * jitter;
    const oy = (seededRand(seed + i * 13.7) - 0.5) * 2 * jitter;
    ctx.lineTo(bx + ox, by + oy);
  }
  ctx.lineTo(x2, y2);
  ctx.stroke();
}

export function renderSkillCinematics(
  ctx: CanvasRenderingContext2D,
  cinematics: SkillCinematic[],
  particles: SkillParticle[],
  tile: number,
  width: number,
  height: number
) {
  if (cinematics.length === 0 && particles.length === 0) return;

  // 1. Subtle dramatic spotlight dim during skill peak
  let maxDim = 0;
  for (const fx of cinematics) {
    const p = 1 - fx.life / fx.maxLife;
    const env = p < 0.25 ? p / 0.25 : Math.max(0, 1 - (p - 0.25) / 0.75);
    maxDim = Math.max(maxDim, env * (fx.isMega ? 0.26 : 0.16));
  }
  if (maxDim > 0.01) {
    ctx.save();
    ctx.fillStyle = `rgba(2, 6, 23, ${maxDim.toFixed(3)})`;
    ctx.fillRect(0, 0, width, height);
    ctx.restore();
  }

  // 2. Render each elemental cinematic effect
  for (const fx of cinematics) {
    const p = Math.min(1, Math.max(0, 1 - fx.life / fx.maxLife));
    const sx = fx.casterX * tile;
    const sy = fx.casterY * tile;
    const tx = fx.targetX * tile;
    const ty = fx.targetY * tile;
    const radPx = fx.radius * tile;
    const [cPrimary, cMid, cCore] = getTypePalette(fx.attackType);

    ctx.save();

    // Stage A: Caster aura ring + upward beam pillar (0..0.45)
    if (p < 0.45) {
      const cp = p / 0.45;
      const alpha = Math.sin(cp * Math.PI);
      ctx.globalAlpha = alpha * 0.85;
      ctx.strokeStyle = cMid;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(sx, sy, tile * (0.28 + cp * 0.45), 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = cPrimary;
      ctx.globalAlpha = alpha * 0.35;
      ctx.fillRect(sx - 6, sy - tile * 1.4 * cp, 12, tile * 1.4 * cp);
      ctx.fillStyle = cCore;
      ctx.globalAlpha = alpha * 0.7;
      ctx.fillRect(sx - 2, sy - tile * 1.4 * cp, 4, tile * 1.4 * cp);
    }

    // Stage B: Type-specific cinematic signature
    const impactAlpha = p < 0.15 ? p / 0.15 : Math.max(0, 1 - (p - 0.15) / 0.85);
    const waveR = radPx * (0.35 + p * 0.85);

    if (fx.attackType === 'fire' || fx.attackType === 'dragon') {
      // Descending meteors + scorching shockwave rings
      const meteorCount = fx.isMega ? 4 : 3;
      for (let m = 0; m < meteorCount; m++) {
        const delay = m * 0.12;
        const mp = Math.min(1, Math.max(0, (p - delay) / 0.45));
        if (mp > 0 && mp < 1) {
          const ox = (seededRand(fx.seed + m * 31) - 0.5) * radPx * 0.9;
          const oy = (seededRand(fx.seed + m * 57) - 0.5) * radPx * 0.6;
          const endX = tx + ox;
          const endY = ty + oy;
          const startX = endX - tile * 2.2;
          const startY = endY - tile * 3.4;
          const curX = startX + (endX - startX) * mp;
          const curY = startY + (endY - startY) * mp;

          ctx.globalAlpha = 0.9;
          ctx.strokeStyle = cPrimary;
          ctx.lineWidth = 8;
          ctx.beginPath();
          ctx.moveTo(curX - 24, curY - 36);
          ctx.lineTo(curX, curY);
          ctx.stroke();

          ctx.strokeStyle = cCore;
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(curX - 16, curY - 24);
          ctx.lineTo(curX, curY);
          ctx.stroke();

          ctx.fillStyle = cMid;
          ctx.fillRect(curX - 6, curY - 6, 12, 12);
          ctx.fillStyle = cCore;
          ctx.fillRect(curX - 3, curY - 3, 6, 6);
        }
      }

      // Twin expanding inferno rings + flame spikes
      ctx.globalAlpha = impactAlpha * 0.42;
      ctx.fillStyle = cPrimary;
      ctx.beginPath();
      ctx.arc(tx, ty, waveR, 0, Math.PI * 2);
      ctx.fill();

      ctx.globalAlpha = impactAlpha;
      ctx.strokeStyle = cMid;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(tx, ty, waveR, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = cCore;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(tx, ty, waveR * 0.62, 0, Math.PI * 2);
      ctx.stroke();
    } else if (fx.attackType === 'electric') {
      // Sky thunderbolt + caster arc lightning
      const boltFade = Math.max(0, 1 - p * 1.4);
      if (boltFade > 0) {
        ctx.globalAlpha = boltFade;
        // Sky strike outer glow
        ctx.strokeStyle = cPrimary;
        ctx.lineWidth = 9;
        drawJaggedBolt(ctx, tx + 10, 0, tx, ty, 8, 16, fx.seed + Math.floor(p * 10));
        // Sky strike white core
        ctx.strokeStyle = cCore;
        ctx.lineWidth = 3;
        drawJaggedBolt(ctx, tx + 10, 0, tx, ty, 8, 12, fx.seed + Math.floor(p * 10));

        // Caster chain arc
        ctx.strokeStyle = cMid;
        ctx.lineWidth = 4;
        drawJaggedBolt(ctx, sx, sy, tx, ty, 6, 10, fx.seed + 99);
      }

      // Expanding electric plasma ring
      ctx.globalAlpha = impactAlpha * 0.35;
      ctx.fillStyle = cMid;
      ctx.beginPath();
      ctx.arc(tx, ty, waveR, 0, Math.PI * 2);
      ctx.fill();

      ctx.globalAlpha = impactAlpha;
      ctx.strokeStyle = cPrimary;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.arc(tx, ty, waveR, 0, Math.PI * 2);
      ctx.stroke();
    } else if (fx.attackType === 'water' || fx.attackType === 'ice') {
      // Rotating 8-point glacial/tidal star + double surge waves
      ctx.globalAlpha = impactAlpha * 0.36;
      ctx.fillStyle = cPrimary;
      ctx.beginPath();
      ctx.arc(tx, ty, waveR, 0, Math.PI * 2);
      ctx.fill();

      ctx.globalAlpha = impactAlpha;
      ctx.strokeStyle = cMid;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(tx, ty, waveR, 0, Math.PI * 2);
      ctx.stroke();

      const spikes = 8;
      const rot = p * Math.PI * 0.85;
      for (let i = 0; i < spikes; i++) {
        const a = rot + (Math.PI * 2 * i) / spikes;
        const innerR = waveR * 0.22;
        const outerR = waveR * 1.08;
        ctx.strokeStyle = i % 2 === 0 ? cCore : cMid;
        ctx.lineWidth = i % 2 === 0 ? 3 : 2;
        ctx.beginPath();
        ctx.moveTo(tx + Math.cos(a) * innerR, ty + Math.sin(a) * innerR);
        ctx.lineTo(tx + Math.cos(a) * outerR, ty + Math.sin(a) * outerR);
        ctx.stroke();
      }
    } else if (fx.attackType === 'grass' || fx.attackType === 'poison' || fx.attackType === 'bug') {
      // Luminous Solar / Venom Beam from caster to target + blooming nova ring
      if (p < 0.65) {
        const bp = 1 - p / 0.65;
        ctx.globalAlpha = bp * 0.9;
        ctx.strokeStyle = cPrimary;
        ctx.lineWidth = 18 * bp + 4;
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.lineTo(tx, ty);
        ctx.stroke();

        ctx.strokeStyle = cCore;
        ctx.lineWidth = 6 * bp + 1.5;
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.lineTo(tx, ty);
        ctx.stroke();
      }

      ctx.globalAlpha = impactAlpha * 0.35;
      ctx.fillStyle = cPrimary;
      ctx.beginPath();
      ctx.arc(tx, ty, waveR, 0, Math.PI * 2);
      ctx.fill();

      ctx.globalAlpha = impactAlpha;
      ctx.strokeStyle = cMid;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.arc(tx, ty, waveR, 0, Math.PI * 2);
      ctx.stroke();

      // Orbiting spore/leaf nodes
      for (let i = 0; i < 6; i++) {
        const a = p * 4 + (Math.PI * 2 * i) / 6;
        const nx = tx + Math.cos(a) * waveR * 0.85;
        const ny = ty + Math.sin(a) * waveR * 0.85;
        ctx.fillStyle = cCore;
        ctx.fillRect(nx - 3, ny - 3, 6, 6);
      }
    } else if (
      fx.attackType === 'psychic' ||
      fx.attackType === 'ghost' ||
      fx.attackType === 'fairy' ||
      fx.attackType === 'dark'
    ) {
      // Rotating dual sacred triangles + dimensional rift rings
      ctx.globalAlpha = impactAlpha * 0.38;
      ctx.fillStyle = cPrimary;
      ctx.beginPath();
      ctx.arc(tx, ty, waveR, 0, Math.PI * 2);
      ctx.fill();

      ctx.globalAlpha = impactAlpha;
      for (let tri = 0; tri < 2; tri++) {
        const baseRot = (tri === 0 ? 1 : -1) * p * 2.6 + (tri * Math.PI) / 3;
        ctx.strokeStyle = tri === 0 ? cMid : cCore;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        for (let v = 0; v <= 3; v++) {
          const a = baseRot + (Math.PI * 2 * v) / 3;
          const vx = tx + Math.cos(a) * waveR * 0.92;
          const vy = ty + Math.sin(a) * waveR * 0.92;
          if (v === 0) ctx.moveTo(vx, vy);
          else ctx.lineTo(vx, vy);
        }
        ctx.stroke();
      }

      ctx.strokeStyle = cPrimary;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(tx, ty, waveR, 0, Math.PI * 2);
      ctx.stroke();
    } else {
      // Heavy Cross-Cut Anime Slashes + Radial Tectonic Shockwave
      const slashProg = Math.min(1, p * 2.4);
      const slashLen = radPx * 1.15;
      ctx.globalAlpha = impactAlpha;

      // Cross Slash 1
      ctx.strokeStyle = cPrimary;
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.moveTo(tx - slashLen, ty - slashLen * 0.75);
      ctx.lineTo(
        tx - slashLen + slashLen * 2 * slashProg,
        ty - slashLen * 0.75 + slashLen * 1.5 * slashProg
      );
      ctx.stroke();

      ctx.strokeStyle = cCore;
      ctx.lineWidth = 2.5;
      ctx.stroke();

      // Cross Slash 2
      if (p > 0.08) {
        const s2 = Math.min(1, (p - 0.08) * 2.4);
        ctx.strokeStyle = cMid;
        ctx.lineWidth = 7;
        ctx.beginPath();
        ctx.moveTo(tx + slashLen, ty - slashLen * 0.75);
        ctx.lineTo(
          tx + slashLen - slashLen * 2 * s2,
          ty - slashLen * 0.75 + slashLen * 1.5 * s2
        );
        ctx.stroke();
        ctx.strokeStyle = cCore;
        ctx.lineWidth = 2.5;
        ctx.stroke();
      }

      // Impact ring
      ctx.globalAlpha = impactAlpha * 0.32;
      ctx.fillStyle = cPrimary;
      ctx.beginPath();
      ctx.arc(tx, ty, waveR, 0, Math.PI * 2);
      ctx.fill();

      ctx.globalAlpha = impactAlpha;
      ctx.strokeStyle = cMid;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.arc(tx, ty, waveR, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.restore();
  }

  // 3. Render pixel debris particles
  for (const pt of particles) {
    const alpha = Math.max(0, pt.life / pt.maxLife);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = pt.color;
    ctx.fillRect(
      Math.round(pt.x * tile - pt.size / 2),
      Math.round(pt.y * tile - pt.size / 2),
      pt.size,
      pt.size
    );
    ctx.restore();
  }
}

export interface AttackImpactVfx {
  kind:
    | 'slash'
    | 'burst'
    | 'muzzle'
    | 'chain'
    | 'beam'
    | 'dash'
    | 'sky_bolt'
    | 'sky_drop'
    | 'nova';
  x: number;
  y: number;
  x2?: number;
  y2?: number;
  radius?: number;
  angle: number;
  attackType: PokemonType;
  isCrit?: boolean;
  life: number;
  maxLife: number;
  seed: number;
}

export function spawnAttackImpactParticles(
  x: number,
  y: number,
  attackType: PokemonType,
  isCrit: boolean
): SkillParticle[] {
  const palette = getTypePalette(attackType);
  const count = isCrit ? 9 : 5;
  const particles: SkillParticle[] = [];
  for (let i = 0; i < count; i++) {
    const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.7;
    const speed = (1.1 + Math.random() * 1.9) * (isCrit ? 1.35 : 1);
    const maxLife = 0.22 + Math.random() * 0.18;
    particles.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 0.3,
      size: isCrit ? 3 + Math.floor(Math.random() * 3) : 2 + Math.floor(Math.random() * 2),
      color: isCrit && i % 3 === 0 ? '#fef08a' : palette[i % palette.length],
      life: maxLife,
      maxLife,
      gravity: attackType === 'rock' || attackType === 'ground' ? 3.2 : 0.6,
    });
  }
  return particles;
}

export function renderAttackProjectile(
  ctx: CanvasRenderingContext2D,
  proj: {
    x: number;
    y: number;
    angle: number;
    age: number;
    attackType: PokemonType;
    category: 'physical' | 'special';
    trail: Array<{ x: number; y: number }>;
  },
  tile: number
) {
  const [cPrimary, cMid, cCore] = getTypePalette(proj.attackType);
  const px = proj.x * tile;
  const py = proj.y * tile;

  ctx.save();

  // Motion trail
  for (let i = 0; i < proj.trail.length; i++) {
    const pt = proj.trail[i];
    const ratio = (i + 1) / (proj.trail.length + 1);
    ctx.globalAlpha = ratio * 0.55;
    ctx.fillStyle = i % 2 === 0 ? cPrimary : cMid;
    const sz = Math.max(2, Math.round(ratio * 6));
    ctx.fillRect(Math.round(pt.x * tile - sz / 2), Math.round(pt.y * tile - sz / 2), sz, sz);
  }

  ctx.globalAlpha = 1;
  ctx.translate(px, py);

  const t = proj.attackType;

  if (t === 'fire') {
    ctx.rotate(proj.angle);
    ctx.fillStyle = cPrimary;
    ctx.fillRect(-7, -5, 13, 10);
    ctx.fillStyle = cMid;
    ctx.fillRect(-3, -4, 9, 8);
    ctx.fillStyle = cCore;
    ctx.fillRect(0, -2, 5, 4);
  } else if (t === 'electric') {
    ctx.rotate(proj.angle);
    ctx.strokeStyle = cPrimary;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-10, -2);
    ctx.lineTo(-3, 3);
    ctx.lineTo(3, -3);
    ctx.lineTo(9, 1);
    ctx.stroke();
    ctx.strokeStyle = cCore;
    ctx.lineWidth = 2;
    ctx.stroke();
  } else if (t === 'water') {
    ctx.rotate(proj.angle);
    ctx.fillStyle = cPrimary;
    ctx.beginPath();
    ctx.moveTo(8, 0);
    ctx.lineTo(-5, -5);
    ctx.lineTo(-3, 0);
    ctx.lineTo(-5, 5);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = cCore;
    ctx.fillRect(-1, -2, 5, 4);
  } else if (t === 'ice') {
    ctx.rotate(proj.age * 10);
    ctx.fillStyle = cPrimary;
    ctx.fillRect(-5, -5, 10, 10);
    ctx.fillStyle = cMid;
    ctx.fillRect(-7, -2, 14, 4);
    ctx.fillRect(-2, -7, 4, 14);
    ctx.fillStyle = cCore;
    ctx.fillRect(-2, -2, 4, 4);
  } else if (t === 'grass' || t === 'bug') {
    ctx.rotate(proj.angle + Math.sin(proj.age * 24) * 0.35);
    ctx.fillStyle = cPrimary;
    ctx.beginPath();
    ctx.moveTo(9, 0);
    ctx.lineTo(0, -5);
    ctx.lineTo(-8, 0);
    ctx.lineTo(0, 5);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = cCore;
    ctx.fillRect(-4, -1, 9, 2);
  } else if (t === 'psychic' || t === 'fairy') {
    ctx.rotate(proj.age * 8);
    ctx.fillStyle = cPrimary;
    ctx.beginPath();
    ctx.arc(0, 0, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = cCore;
    ctx.fillRect(-7, -1, 14, 2);
    ctx.fillRect(-1, -7, 2, 14);
  } else if (t === 'ghost' || t === 'poison' || t === 'dark') {
    ctx.fillStyle = cPrimary;
    ctx.beginPath();
    ctx.arc(0, 0, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = cMid;
    ctx.fillRect(-3, -3, 6, 6);
    const orbit = proj.age * 12;
    ctx.fillStyle = cCore;
    ctx.fillRect(Math.cos(orbit) * 6 - 1.5, Math.sin(orbit) * 6 - 1.5, 3, 3);
  } else if (t === 'dragon') {
    ctx.rotate(proj.angle);
    ctx.fillStyle = cPrimary;
    ctx.beginPath();
    ctx.moveTo(10, 0);
    ctx.lineTo(-6, -6);
    ctx.lineTo(-2, 0);
    ctx.lineTo(-6, 6);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = cMid;
    ctx.fillRect(-3, -2, 8, 4);
    ctx.fillStyle = cCore;
    ctx.fillRect(1, -1, 5, 2);
  } else if (t === 'rock' || t === 'ground') {
    ctx.rotate(proj.age * 9);
    ctx.fillStyle = cPrimary;
    ctx.fillRect(-6, -5, 12, 10);
    ctx.fillStyle = cMid;
    ctx.fillRect(-4, -6, 7, 7);
    ctx.fillStyle = cCore;
    ctx.fillRect(-2, -3, 3, 3);
  } else if (proj.category === 'physical') {
    // Sharp directional crescent/blade dart for physical strikes
    ctx.rotate(proj.angle);
    ctx.strokeStyle = cPrimary;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(0, 0, 7, -Math.PI * 0.48, Math.PI * 0.48);
    ctx.stroke();
    ctx.strokeStyle = cCore;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(1, 0, 6, -Math.PI * 0.42, Math.PI * 0.42);
    ctx.stroke();
  } else {
    ctx.rotate(proj.angle);
    ctx.fillStyle = cPrimary;
    ctx.fillRect(-5, -5, 10, 10);
    ctx.fillStyle = cCore;
    ctx.fillRect(-2, -2, 4, 4);
  }

  ctx.restore();
}

export function renderAttackImpacts(
  ctx: CanvasRenderingContext2D,
  impacts: AttackImpactVfx[],
  tile: number
) {
  for (const fx of impacts) {
    const p = Math.min(1, Math.max(0, 1 - fx.life / fx.maxLife));
    const alpha = Math.max(0, 1 - p);
    const [cPrimary, cMid, cCore] = getTypePalette(fx.attackType);
    const px = fx.x * tile;
    const py = fx.y * tile;

    ctx.save();

    if (fx.kind === 'muzzle') {
      ctx.globalAlpha = alpha * 0.85;
      ctx.translate(px, py);
      ctx.rotate(fx.angle);
      ctx.fillStyle = cMid;
      ctx.beginPath();
      ctx.arc(0, 0, 4 + p * 7, -Math.PI * 0.55, Math.PI * 0.55);
      ctx.fill();
      ctx.fillStyle = cCore;
      ctx.fillRect(-2, -2, 5, 4);
    } else if (fx.kind === 'chain' && fx.x2 !== undefined && fx.y2 !== undefined) {
      const tx = fx.x2 * tile;
      const ty = fx.y2 * tile;
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = cPrimary;
      ctx.lineWidth = 4.5;
      drawJaggedBolt(ctx, px, py, tx, ty, 5, 9, fx.seed);
      ctx.strokeStyle = cCore;
      ctx.lineWidth = 2;
      drawJaggedBolt(ctx, px, py, tx, ty, 5, 7, fx.seed);
    } else if (fx.kind === 'slash') {
      const len = (fx.isCrit ? 22 : 16) * (0.65 + p * 0.45);
      const drawOneSlash = (ang: number) => {
        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(ang);
        ctx.globalAlpha = alpha;
        ctx.strokeStyle = fx.isCrit ? '#fbbf24' : cPrimary;
        ctx.lineWidth = fx.isCrit ? 5 : 4;
        ctx.beginPath();
        ctx.moveTo(-len, 0);
        ctx.lineTo(len, 0);
        ctx.stroke();

        ctx.strokeStyle = cCore;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(-len * 0.8, 0);
        ctx.lineTo(len * 0.8, 0);
        ctx.stroke();
        ctx.restore();
      };
      drawOneSlash(fx.angle + 0.65);
      if (fx.isCrit) {
        drawOneSlash(fx.angle - 0.65);
      }
    } else if (fx.kind === 'beam' && fx.x2 !== undefined && fx.y2 !== undefined) {
      const tx = fx.x2 * tile;
      const ty = fx.y2 * tile;
      ctx.globalAlpha = alpha * 0.88;
      ctx.strokeStyle = cPrimary;
      ctx.lineWidth = 10 * alpha + 3;
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(tx, ty);
      ctx.stroke();

      ctx.strokeStyle = cMid;
      ctx.lineWidth = 5 * alpha + 2;
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(tx, ty);
      ctx.stroke();

      ctx.strokeStyle = cCore;
      ctx.lineWidth = 2.5 * alpha + 1;
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(tx, ty);
      ctx.stroke();

      ctx.globalAlpha = alpha * 0.7;
      ctx.strokeStyle = cMid;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(tx, ty, 8 + p * 12, 0, Math.PI * 2);
      ctx.stroke();
    } else if (fx.kind === 'dash' && fx.x2 !== undefined && fx.y2 !== undefined) {
      const tx = fx.x2 * tile;
      const ty = fx.y2 * tile;
      const dx = tx - px;
      const dy = ty - py;
      const dist = Math.max(1, Math.hypot(dx, dy));
      const nx = -dy / dist;
      const ny = dx / dist;

      // Speed streak lines from caster to target
      for (let s = -1; s <= 1; s++) {
        const offset = s * 6;
        ctx.globalAlpha = alpha * (s === 0 ? 0.9 : 0.55);
        ctx.strokeStyle = s === 0 ? cCore : cPrimary;
        ctx.lineWidth = s === 0 ? 3.5 : 2;
        ctx.beginPath();
        ctx.moveTo(px + nx * offset, py + ny * offset);
        ctx.lineTo(tx + nx * offset * 0.35, ty + ny * offset * 0.35);
        ctx.stroke();
      }

      // Impact slash at target
      const len = (fx.isCrit ? 20 : 15) * (0.7 + p * 0.4);
      ctx.save();
      ctx.translate(tx, ty);
      ctx.rotate(fx.angle + 0.45);
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = fx.isCrit ? '#fbbf24' : cMid;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(-len, 0);
      ctx.lineTo(len, 0);
      ctx.stroke();
      ctx.strokeStyle = cCore;
      ctx.lineWidth = 1.8;
      ctx.stroke();
      ctx.restore();
    } else if (fx.kind === 'sky_bolt') {
      const startX = px + (seededRand(fx.seed) - 0.5) * tile * 0.7;
      const startY = Math.max(0, py - tile * 3.1);
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = cPrimary;
      ctx.lineWidth = 6.5 * alpha + 2;
      drawJaggedBolt(ctx, startX, startY, px, py, 7, 11, fx.seed);
      ctx.strokeStyle = cCore;
      ctx.lineWidth = 2.5;
      drawJaggedBolt(ctx, startX, startY, px, py, 7, 8, fx.seed);

      ctx.globalAlpha = alpha * 0.6;
      ctx.strokeStyle = cMid;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(px, py, 6 + p * 16, 0, Math.PI * 2);
      ctx.stroke();
    } else if (fx.kind === 'sky_drop') {
      const dropP = Math.min(1, p / 0.45);
      const startX = px - tile * 1.1;
      const startY = py - tile * 2.5;
      const curX = startX + (px - startX) * dropP;
      const curY = startY + (py - startY) * dropP;

      if (p < 0.6) {
        ctx.globalAlpha = Math.max(0, 1 - p / 0.6) * 0.9;
        ctx.strokeStyle = cPrimary;
        ctx.lineWidth = 7;
        ctx.beginPath();
        ctx.moveTo(curX - 16, curY - 26);
        ctx.lineTo(curX, curY);
        ctx.stroke();
        ctx.fillStyle = cMid;
        ctx.fillRect(curX - 6, curY - 6, 12, 12);
        ctx.fillStyle = cCore;
        ctx.fillRect(curX - 3, curY - 3, 6, 6);
      }

      if (p >= 0.3) {
        const ringP = (p - 0.3) / 0.7;
        const rad = ((fx.radius || 0.9) * tile) * (0.3 + ringP * 0.85);
        ctx.globalAlpha = Math.max(0, 1 - ringP) * 0.8;
        ctx.strokeStyle = cPrimary;
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.arc(px, py, rad, 0, Math.PI * 2);
        ctx.stroke();
      }
    } else if (fx.kind === 'nova') {
      const baseR = Math.max(0.85, fx.radius || 1.1) * tile;
      const rad = baseR * (0.28 + p * 0.85);
      ctx.globalAlpha = alpha * 0.28;
      ctx.fillStyle = cPrimary;
      ctx.beginPath();
      ctx.arc(px, py, rad, 0, Math.PI * 2);
      ctx.fill();

      ctx.globalAlpha = alpha * 0.9;
      ctx.strokeStyle = cMid;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.arc(px, py, rad, 0, Math.PI * 2);
      ctx.stroke();

      ctx.globalAlpha = alpha * 0.75;
      ctx.strokeStyle = cCore;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(px, py, rad * 0.65, 0, Math.PI * 2);
      ctx.stroke();
    } else {
      // 'burst' elemental hit flash + 4-point star
      const rad = (fx.isCrit ? 20 : 14) * (0.4 + p * 0.85);
      ctx.globalAlpha = alpha * 0.55;
      ctx.strokeStyle = fx.isCrit ? '#fde047' : cPrimary;
      ctx.lineWidth = fx.isCrit ? 3.5 : 2.5;
      ctx.beginPath();
      ctx.arc(px, py, rad, 0, Math.PI * 2);
      ctx.stroke();

      ctx.globalAlpha = alpha * 0.9;
      ctx.fillStyle = fx.isCrit ? '#fef08a' : cCore;
      const star = rad * 0.85;
      ctx.fillRect(px - star, py - 1.5, star * 2, 3);
      ctx.fillRect(px - 1.5, py - star, 3, star * 2);
    }

    ctx.restore();
  }
}

