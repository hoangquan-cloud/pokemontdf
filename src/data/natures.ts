import { NatureDef } from '../types/pokemon';

export const NATURES: NatureDef[] = [
  {
    id: 'adamant',
    name: 'Adamant',
    vnName: 'Adamant',
    plusStat: 'atk',
    minusStat: 'spAtk',
    description: '+15% ATK, -10% SP.ATK',
  },
  {
    id: 'modest',
    name: 'Modest',
    vnName: 'Modest',
    plusStat: 'spAtk',
    minusStat: 'atk',
    description: '+15% SP.ATK, -10% ATK',
  },
  {
    id: 'jolly',
    name: 'Jolly',
    vnName: 'Jolly',
    plusStat: 'spd',
    minusStat: 'spAtk',
    description: '+15% SPD, -10% SP.ATK',
  },
  {
    id: 'timid',
    name: 'Timid',
    vnName: 'Timid',
    plusStat: 'spd',
    minusStat: 'atk',
    description: '+15% SPD, -10% ATK',
  },
  {
    id: 'brave',
    name: 'Brave',
    vnName: 'Brave',
    plusStat: 'atk',
    minusStat: 'spd',
    description: '+15% ATK, -10% SPD',
  },
  {
    id: 'quiet',
    name: 'Quiet',
    vnName: 'Quiet',
    plusStat: 'spAtk',
    minusStat: 'spd',
    description: '+15% SP.ATK, -10% SPD',
  },
  {
    id: 'lonely',
    name: 'Lonely',
    vnName: 'Lonely',
    plusStat: 'atk',
    minusStat: 'def',
    description: '+15% ATK, -10% DEF',
  },
  {
    id: 'mild',
    name: 'Mild',
    vnName: 'Mild',
    plusStat: 'spAtk',
    minusStat: 'def',
    description: '+15% SP.ATK, -10% DEF',
  },
  {
    id: 'hasty',
    name: 'Hasty',
    vnName: 'Hasty',
    plusStat: 'spd',
    minusStat: 'def',
    description: '+15% SPD, -10% DEF',
  },
  {
    id: 'impish',
    name: 'Impish',
    vnName: 'Impish',
    plusStat: 'def',
    minusStat: 'spAtk',
    description: '+15% DEF, -10% SP.ATK',
  },
  {
    id: 'bold',
    name: 'Bold',
    vnName: 'Bold',
    plusStat: 'def',
    minusStat: 'atk',
    description: '+15% DEF, -10% ATK',
  },
  {
    id: 'hardy',
    name: 'Hardy',
    vnName: 'Hardy',
    description: 'Balanced stats (Neutral)',
  },
  {
    id: 'serious',
    name: 'Serious',
    vnName: 'Serious',
    description: 'Balanced stats (Neutral)',
  },
];

export function rollRandomNature(): NatureDef {
  return NATURES[Math.floor(Math.random() * NATURES.length)];
}

export function getNatureMultiplier(
  nature: NatureDef,
  stat: 'hp' | 'atk' | 'def' | 'spAtk' | 'spDef' | 'spd'
): number {
  if (nature.plusStat === stat) return 1.15;
  if (nature.minusStat === stat) return 0.9;
  return 1.0;
}
