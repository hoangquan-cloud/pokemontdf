import {
  DamageCategory,
  LearnableMove,
  MoveDeliveryType,
  PokemonMove,
  PokemonType,
} from '../types/pokemon';

function m(
  id: string,
  name: string,
  type: PokemonType,
  category: DamageCategory,
  powerMultiplier: number,
  description: string,
  opts?: {
    cooldown?: number;
    delivery?: MoveDeliveryType;
    aoeRadius?: number;
    critBonus?: number;
    armorPierce?: number;
    hitCount?: number;
    statusEffect?: PokemonMove['statusEffect'];
    statusDuration?: number;
    statusChance?: number;
  }
): PokemonMove {
  const defaultCd =
    powerMultiplier >= 1.8
      ? 9.5
      : powerMultiplier >= 1.45
      ? 6.2
      : powerMultiplier >= 1.15
      ? 3.8
      : 2.1;
  return {
    id,
    name,
    type,
    category,
    powerMultiplier,
    cooldown: opts?.cooldown ?? defaultCd,
    delivery: opts?.delivery ?? (category === 'physical' ? 'melee' : 'projectile'),
    aoeRadius: opts?.aoeRadius ?? 0,
    critBonus: opts?.critBonus,
    armorPierce: opts?.armorPierce,
    hitCount: opts?.hitCount,
    statusEffect: opts?.statusEffect,
    statusDuration: opts?.statusDuration,
    statusChance: opts?.statusChance,
    description,
  };
}

export const MOVES = {
  // Normal
  tackle: m('tackle', 'Tackle', 'normal', 'physical', 0.9, 'Basic physical charge.', {
    cooldown: 1.9,
    delivery: 'melee',
  }),
  scratch: m('scratch', 'Scratch', 'normal', 'physical', 0.9, 'Quick claw slash.', {
    cooldown: 1.8,
    delivery: 'melee',
  }),
  pound: m('pound', 'Pound', 'normal', 'physical', 0.9, 'Solid tail or limb strike.', {
    cooldown: 1.9,
    delivery: 'melee',
  }),
  quick_attack: m('quick_attack', 'Quick Attack', 'normal', 'physical', 1.0, 'High-speed physical dash.', {
    cooldown: 1.6,
    delivery: 'dash',
  }),
  headbutt: m('headbutt', 'Headbutt', 'normal', 'physical', 1.2, 'Heavy impact with 25% Stun chance.', {
    cooldown: 3.6,
    delivery: 'melee',
    statusEffect: 'stun',
    statusDuration: 0.9,
    statusChance: 0.25,
  }),
  body_slam: m('body_slam', 'Body Slam', 'normal', 'physical', 1.35, 'Crushing slam with AoE Slow.', {
    cooldown: 4.5,
    delivery: 'nova',
    aoeRadius: 1.0,
    statusEffect: 'slow',
    statusDuration: 2,
    statusChance: 0.5,
  }),
  slash: m('slash', 'Slash', 'normal', 'physical', 1.25, 'High-crit sharp claw slash.', {
    cooldown: 3.6,
    delivery: 'melee',
    critBonus: 0.18,
  }),
  take_down: m('take_down', 'Take Down', 'normal', 'physical', 1.15, 'Reckless full-body charge.', {
    cooldown: 2.2,
    delivery: 'dash',
  }),
  swift: m('swift', 'Swift', 'normal', 'special', 1.15, 'Star-shaped rays hitting small AoE.', {
    cooldown: 3.4,
    delivery: 'projectile',
    aoeRadius: 0.85,
  }),
  extreme_speed: m('extreme_speed', 'Extreme Speed', 'normal', 'physical', 1.5, 'Blindingly fast physical dash.', {
    cooldown: 4.8,
    delivery: 'dash',
  }),
  hyper_beam: m('hyper_beam', 'Hyper Beam', 'normal', 'special', 1.95, 'Massive Normal-type AoE beam.', {
    cooldown: 10.0,
    delivery: 'beam',
    aoeRadius: 1.4,
  }),
  flail: m('flail', 'Flail', 'normal', 'physical', 0.95, 'Erratic splash strike.', {
    cooldown: 2.2,
    delivery: 'melee',
  }),
  wrap: m('wrap', 'Wrap', 'normal', 'physical', 0.9, 'Squeezes target, slowing movement.', {
    cooldown: 2.0,
    delivery: 'melee',
    statusEffect: 'slow',
    statusDuration: 1.5,
    statusChance: 0.6,
  }),
  rage: m('rage', 'Rage', 'normal', 'physical', 0.95, 'Furious headlong attack.', {
    cooldown: 1.9,
    delivery: 'melee',
  }),

  // Grass
  vine_whip: m('vine_whip', 'Vine Whip', 'grass', 'physical', 1.1, 'Strikes with slender vines.', {
    cooldown: 2.4,
    delivery: 'melee',
  }),
  absorb: m('absorb', 'Absorb', 'grass', 'special', 1.05, 'Drains energy and slows target.', {
    cooldown: 2.4,
    delivery: 'projectile',
    statusEffect: 'slow',
    statusDuration: 1.5,
    statusChance: 0.4,
  }),
  leech_seed: m('leech_seed', 'Leech Seed', 'grass', 'special', 1.15, 'Plants seeds inflicting Poison.', {
    cooldown: 3.8,
    delivery: 'projectile',
    statusEffect: 'poison',
    statusDuration: 3,
    statusChance: 0.8,
  }),
  razor_leaf: m('razor_leaf', 'Razor Leaf', 'grass', 'physical', 1.3, 'High-crit sharp leaves in small AoE.', {
    cooldown: 4.0,
    delivery: 'projectile',
    aoeRadius: 0.9,
    critBonus: 0.15,
  }),
  mega_drain: m('mega_drain', 'Mega Drain', 'grass', 'special', 1.3, 'Strong Grass drain with Slow.', {
    cooldown: 4.0,
    delivery: 'projectile',
    statusEffect: 'slow',
    statusDuration: 2,
    statusChance: 0.5,
  }),
  seed_bomb: m('seed_bomb', 'Seed Bomb', 'grass', 'physical', 1.5, 'Explosive seed barrage in AoE.', {
    cooldown: 5.8,
    delivery: 'projectile',
    aoeRadius: 1.15,
  }),
  leaf_blade: m('leaf_blade', 'Leaf Blade', 'grass', 'physical', 1.6, 'High-crit slashing leaf blade.', {
    cooldown: 5.8,
    delivery: 'melee',
    critBonus: 0.2,
  }),
  frenzy_plant: m('frenzy_plant', 'Frenzy Plant', 'grass', 'special', 1.95, 'Massive thorny AoE eruption.', {
    cooldown: 9.8,
    delivery: 'nova',
    aoeRadius: 1.45,
    statusEffect: 'slow',
    statusDuration: 2.5,
    statusChance: 0.7,
  }),
  solar_beam: m('solar_beam', 'Solar Beam', 'grass', 'special', 1.9, 'Concentrated solar laser in AoE.', {
    cooldown: 9.5,
    delivery: 'beam',
    aoeRadius: 1.3,
  }),

  // Fire
  ember: m('ember', 'Ember', 'fire', 'special', 1.1, 'Small flames with 35% Burn chance.', {
    cooldown: 2.4,
    delivery: 'projectile',
    statusEffect: 'burn',
    statusDuration: 2.5,
    statusChance: 0.35,
  }),
  fire_fang: m('fire_fang', 'Fire Fang', 'fire', 'physical', 1.3, 'Fiery bite with Burn chance.', {
    cooldown: 3.8,
    delivery: 'melee',
    statusEffect: 'burn',
    statusDuration: 3,
    statusChance: 0.45,
  }),
  flame_charge: m('flame_charge', 'Flame Charge', 'fire', 'physical', 1.25, 'Cloaks in flame and dashes.', {
    cooldown: 3.6,
    delivery: 'dash',
    statusEffect: 'burn',
    statusDuration: 2.5,
    statusChance: 0.4,
  }),
  lava_plume: m('lava_plume', 'Lava Plume', 'fire', 'special', 1.4, 'Scarlet flames scorching an AoE.', {
    cooldown: 4.8,
    delivery: 'nova',
    aoeRadius: 1.2,
    statusEffect: 'burn',
    statusDuration: 3,
    statusChance: 0.6,
  }),
  flamethrower: m('flamethrower', 'Flamethrower', 'fire', 'special', 1.55, 'Intense flame beam + Burn.', {
    cooldown: 6.2,
    delivery: 'beam',
    aoeRadius: 1.0,
    statusEffect: 'burn',
    statusDuration: 3.5,
    statusChance: 0.6,
  }),
  heat_wave: m('heat_wave', 'Heat Wave', 'fire', 'special', 1.6, 'Hot wind scorching a wide AoE.', {
    cooldown: 6.8,
    delivery: 'nova',
    aoeRadius: 1.4,
    statusEffect: 'burn',
    statusDuration: 3,
    statusChance: 0.5,
  }),
  flare_blitz: m('flare_blitz', 'Flare Blitz', 'fire', 'physical', 1.95, 'Devastating fire dash in AoE.', {
    cooldown: 9.2,
    delivery: 'dash',
    aoeRadius: 1.3,
    statusEffect: 'burn',
    statusDuration: 4,
    statusChance: 0.75,
  }),
  eruption: m('eruption', 'Eruption', 'fire', 'special', 2.0, 'Volcanic AoE blast with Burn.', {
    cooldown: 10.5,
    delivery: 'nova',
    aoeRadius: 1.65,
    statusEffect: 'burn',
    statusDuration: 4,
    statusChance: 0.8,
  }),

  // Water
  water_gun: m('water_gun', 'Water Gun', 'water', 'special', 1.1, 'Pressurized water jet.', {
    cooldown: 2.3,
    delivery: 'projectile',
  }),
  water_pulse: m('water_pulse', 'Water Pulse', 'water', 'special', 1.3, 'Water rings with Slow chance.', {
    cooldown: 3.8,
    delivery: 'projectile',
    aoeRadius: 0.9,
    statusEffect: 'slow',
    statusDuration: 2,
    statusChance: 0.45,
  }),
  aqua_tail: m('aqua_tail', 'Aqua Tail', 'water', 'physical', 1.4, 'Swings a crashing water tail.', {
    cooldown: 4.2,
    delivery: 'melee',
  }),
  waterfall: m('waterfall', 'Waterfall', 'water', 'physical', 1.55, 'Charging waterfall dash + Stun.', {
    cooldown: 5.8,
    delivery: 'dash',
    statusEffect: 'stun',
    statusDuration: 0.9,
    statusChance: 0.35,
  }),
  muddy_water: m('muddy_water', 'Muddy Water', 'water', 'special', 1.55, 'Muddy surge slowing enemies in AoE.', {
    cooldown: 6.4,
    delivery: 'nova',
    aoeRadius: 1.3,
    statusEffect: 'slow',
    statusDuration: 2.5,
    statusChance: 0.7,
  }),
  hydro_pump: m('hydro_pump', 'Hydro Pump', 'water', 'special', 1.85, 'Torrential blast in AoE.', {
    cooldown: 8.8,
    delivery: 'beam',
    aoeRadius: 1.25,
    statusEffect: 'slow',
    statusDuration: 2.5,
    statusChance: 0.5,
  }),
  origin_pulse: m('origin_pulse', 'Origin Pulse', 'water', 'special', 1.95, 'Primordial shockwave across wide AoE.', {
    cooldown: 9.2,
    delivery: 'nova',
    aoeRadius: 1.6,
    statusEffect: 'slow',
    statusDuration: 3,
    statusChance: 0.6,
  }),
  water_spout: m('water_spout', 'Water Spout', 'water', 'special', 2.05, 'Colossal water eruption in AoE.', {
    cooldown: 10.5,
    delivery: 'nova',
    aoeRadius: 1.8,
  }),

  // Electric
  thunder_shock: m('thunder_shock', 'Thunder Shock', 'electric', 'special', 1.1, 'Electric jolt with 25% Stun.', {
    cooldown: 2.4,
    delivery: 'bolt',
    statusEffect: 'stun',
    statusDuration: 0.8,
    statusChance: 0.25,
  }),
  electro_ball: m('electro_ball', 'Electro Ball', 'electric', 'special', 1.25, 'Hurls a charged electric orb.', {
    cooldown: 3.5,
    delivery: 'projectile',
  }),
  spark: m('spark', 'Spark', 'electric', 'physical', 1.35, 'Electrified dash with Stun chance.', {
    cooldown: 3.8,
    delivery: 'dash',
    statusEffect: 'stun',
    statusDuration: 1.0,
    statusChance: 0.3,
  }),
  shock_wave: m('shock_wave', 'Shock Wave', 'electric', 'special', 1.3, 'Unerring electric wave in AoE.', {
    cooldown: 4.0,
    delivery: 'nova',
    aoeRadius: 0.95,
  }),
  discharge: m('discharge', 'Discharge', 'electric', 'special', 1.5, 'Wide AoE electric burst + Stun.', {
    cooldown: 6.2,
    delivery: 'nova',
    aoeRadius: 1.4,
    statusEffect: 'stun',
    statusDuration: 1.1,
    statusChance: 0.4,
  }),
  thunderbolt: m('thunderbolt', 'Thunderbolt', 'electric', 'special', 1.6, 'Sky bolt strike with 35% Stun.', {
    cooldown: 6.2,
    delivery: 'bolt',
    aoeRadius: 0.85,
    statusEffect: 'stun',
    statusDuration: 1.2,
    statusChance: 0.35,
  }),
  thunder: m('thunder', 'Thunder', 'electric', 'special', 1.9, 'Massive sky lightning + Stun.', {
    cooldown: 9.5,
    delivery: 'bolt',
    aoeRadius: 1.35,
    statusEffect: 'stun',
    statusDuration: 1.5,
    statusChance: 0.45,
  }),
  volt_tackle: m('volt_tackle', 'Volt Tackle', 'electric', 'physical', 1.85, 'Electrified reckless dash + Stun.', {
    cooldown: 8.8,
    delivery: 'dash',
    aoeRadius: 1.15,
    statusEffect: 'stun',
    statusDuration: 1.4,
    statusChance: 0.5,
  }),
  zap_cannon: m('zap_cannon', 'Zap Cannon', 'electric', 'special', 1.95, 'Heavy electric cannon + guaranteed Stun.', {
    cooldown: 10.0,
    delivery: 'beam',
    aoeRadius: 1.2,
    statusEffect: 'stun',
    statusDuration: 1.5,
    statusChance: 0.8,
  }),

  // Ice
  powder_snow: m('powder_snow', 'Powder Snow', 'ice', 'special', 1.1, 'Chilling snow slowing targets.', {
    cooldown: 2.8,
    delivery: 'nova',
    aoeRadius: 0.95,
    statusEffect: 'slow',
    statusDuration: 2,
    statusChance: 0.6,
  }),
  ice_shard: m('ice_shard', 'Ice Shard', 'ice', 'physical', 1.2, 'Fast-flying razor ice shard.', {
    cooldown: 2.6,
    delivery: 'projectile',
  }),
  freeze_dry: m('freeze_dry', 'Freeze-Dry', 'ice', 'special', 1.4, 'Rapidly cools targets + Slow.', {
    cooldown: 4.5,
    delivery: 'nova',
    aoeRadius: 1.05,
    statusEffect: 'slow',
    statusDuration: 2.5,
    statusChance: 0.7,
  }),
  ice_beam: m('ice_beam', 'Ice Beam', 'ice', 'special', 1.6, 'Freezing beam with strong Slow.', {
    cooldown: 6.0,
    delivery: 'beam',
    aoeRadius: 0.75,
    statusEffect: 'slow',
    statusDuration: 3,
    statusChance: 0.75,
  }),
  blizzard: m('blizzard', 'Blizzard', 'ice', 'special', 1.9, 'Howling ice storm in wide AoE.', {
    cooldown: 9.5,
    delivery: 'nova',
    aoeRadius: 1.6,
    statusEffect: 'slow',
    statusDuration: 3.5,
    statusChance: 0.85,
  }),
  sheer_cold: m('sheer_cold', 'Sheer Cold', 'ice', 'special', 2.0, 'Absolute zero blast + Stun.', {
    cooldown: 10.8,
    delivery: 'nova',
    aoeRadius: 1.2,
    statusEffect: 'stun',
    statusDuration: 1.6,
    statusChance: 0.6,
  }),

  // Psychic / Ghost / Fairy / Poison / Dark
  confusion: m('confusion', 'Confusion', 'psychic', 'special', 1.1, 'Telekinetic wave with Armor Break.', {
    cooldown: 2.4,
    delivery: 'projectile',
    statusEffect: 'armor_break',
    statusDuration: 2,
    statusChance: 0.3,
  }),
  psybeam: m('psybeam', 'Psybeam', 'psychic', 'special', 1.3, 'Peculiar psychic beam.', {
    cooldown: 3.8,
    delivery: 'beam',
  }),
  psycho_cut: m('psycho_cut', 'Psycho Cut', 'psychic', 'physical', 1.4, 'High-crit blades of psychic energy.', {
    cooldown: 4.2,
    delivery: 'melee',
    critBonus: 0.18,
  }),
  zen_headbutt: m('zen_headbutt', 'Zen Headbutt', 'psychic', 'physical', 1.45, 'Focused headbutt + Stun chance.', {
    cooldown: 4.6,
    delivery: 'dash',
    statusEffect: 'stun',
    statusDuration: 1.0,
    statusChance: 0.35,
  }),
  psychic: m('psychic', 'Psychic', 'psychic', 'special', 1.65, 'Strong telekinesis + Armor Break.', {
    cooldown: 6.4,
    delivery: 'nova',
    aoeRadius: 1.1,
    statusEffect: 'armor_break',
    statusDuration: 3,
    statusChance: 0.6,
  }),
  future_sight: m('future_sight', 'Future Sight', 'psychic', 'special', 1.9, 'Sky-fall psychic blast in AoE.', {
    cooldown: 9.5,
    delivery: 'sky',
    aoeRadius: 1.4,
    statusEffect: 'armor_break',
    statusDuration: 3.5,
    statusChance: 0.7,
  }),
  dream_eater: m('dream_eater', 'Dream Eater', 'psychic', 'special', 1.85, 'Psychic nightmare burst in AoE.', {
    cooldown: 8.8,
    delivery: 'nova',
    aoeRadius: 1.25,
  }),
  psystrike: m('psystrike', 'Psystrike', 'psychic', 'special', 1.95, 'Materialized shockwave piercing DEF.', {
    cooldown: 8.5,
    delivery: 'nova',
    aoeRadius: 1.5,
    armorPierce: 0.2,
    statusEffect: 'armor_break',
    statusDuration: 3.5,
    statusChance: 0.75,
  }),
  lick: m('lick', 'Lick', 'ghost', 'physical', 0.95, 'Ghostly lick with Stun chance.', {
    cooldown: 2.0,
    delivery: 'melee',
    statusEffect: 'stun',
    statusDuration: 0.8,
    statusChance: 0.3,
  }),
  night_shade: m('night_shade', 'Night Shade', 'ghost', 'special', 1.15, 'Mirage attack piercing 25% Defense.', {
    cooldown: 3.4,
    delivery: 'projectile',
    armorPierce: 0.25,
    statusEffect: 'armor_break',
    statusDuration: 2.5,
    statusChance: 0.4,
  }),
  hex: m('hex', 'Hex', 'ghost', 'special', 1.35, 'Relentless ghostly curse.', {
    cooldown: 4.0,
    delivery: 'projectile',
  }),
  shadow_ball: m('shadow_ball', 'Shadow Ball', 'ghost', 'special', 1.6, 'Shadowy orb + Armor Break.', {
    cooldown: 6.0,
    delivery: 'projectile',
    aoeRadius: 1.0,
    statusEffect: 'armor_break',
    statusDuration: 3,
    statusChance: 0.45,
  }),
  sludge_bomb: m('sludge_bomb', 'Sludge Bomb', 'poison', 'special', 1.6, 'Toxic sludge AoE + Poison.', {
    cooldown: 6.2,
    delivery: 'projectile',
    aoeRadius: 1.2,
    statusEffect: 'poison',
    statusDuration: 3.5,
    statusChance: 0.8,
  }),
  sludge_wave: m('sludge_wave', 'Sludge Wave', 'poison', 'special', 1.5, 'Poison wave in wide AoE.', {
    cooldown: 5.8,
    delivery: 'nova',
    aoeRadius: 1.4,
    statusEffect: 'poison',
    statusDuration: 3.5,
    statusChance: 0.75,
  }),
  disarming_voice: m('disarming_voice', 'Disarming Voice', 'fairy', 'special', 1.15, 'Charming soundwave in AoE.', {
    cooldown: 3.2,
    delivery: 'nova',
    aoeRadius: 1.0,
  }),
  draining_kiss: m('draining_kiss', 'Draining Kiss', 'fairy', 'special', 1.35, 'Fairy strike slowing target.', {
    cooldown: 4.0,
    delivery: 'projectile',
    statusEffect: 'slow',
    statusDuration: 2,
    statusChance: 0.5,
  }),
  dazzling_gleam: m('dazzling_gleam', 'Dazzling Gleam', 'fairy', 'special', 1.7, 'Powerful flash hitting wide AoE.', {
    cooldown: 7.4,
    delivery: 'nova',
    aoeRadius: 1.5,
  }),
  moonblast: m('moonblast', 'Moonblast', 'fairy', 'special', 1.85, 'Lunar orb + Armor Break.', {
    cooldown: 8.2,
    delivery: 'projectile',
    aoeRadius: 1.2,
    statusEffect: 'armor_break',
    statusDuration: 3,
    statusChance: 0.5,
  }),
  bite: m('bite', 'Bite', 'dark', 'physical', 1.2, 'Vicious bite with Armor Break.', {
    cooldown: 3.2,
    delivery: 'melee',
    statusEffect: 'armor_break',
    statusDuration: 2,
    statusChance: 0.35,
  }),
  crunch: m('crunch', 'Crunch', 'dark', 'physical', 1.5, 'Crushing fangs + Armor Break.', {
    cooldown: 5.4,
    delivery: 'melee',
    statusEffect: 'armor_break',
    statusDuration: 3,
    statusChance: 0.6,
  }),
  night_slash: m('night_slash', 'Night Slash', 'dark', 'physical', 1.45, 'High-crit shadow slash.', {
    cooldown: 4.8,
    delivery: 'melee',
    critBonus: 0.2,
  }),
  sucker_punch: m('sucker_punch', 'Sucker Punch', 'dark', 'physical', 1.55, 'Instant high-crit ambush strike.', {
    cooldown: 5.2,
    delivery: 'dash',
    critBonus: 0.12,
  }),
  dark_pulse: m('dark_pulse', 'Dark Pulse', 'dark', 'special', 1.7, 'Shockwave of dark energy in AoE.', {
    cooldown: 7.0,
    delivery: 'nova',
    aoeRadius: 1.2,
    statusEffect: 'stun',
    statusDuration: 0.9,
    statusChance: 0.35,
  }),

  // Fighting / Flying / Rock / Ground / Steel / Dragon
  double_kick: m('double_kick', 'Double Kick', 'fighting', 'physical', 0.72, 'Two rapid martial kicks (2 hits).', {
    cooldown: 3.6,
    delivery: 'melee',
    hitCount: 2,
  }),
  aura_sphere: m('aura_sphere', 'Aura Sphere', 'fighting', 'special', 1.6, 'Unerring aura blast piercing 15% DEF.', {
    cooldown: 6.0,
    delivery: 'projectile',
    aoeRadius: 1.1,
    armorPierce: 0.15,
  }),
  sky_uppercut: m('sky_uppercut', 'Sky Uppercut', 'fighting', 'physical', 1.6, 'Rising uppercut with Stun.', {
    cooldown: 6.0,
    delivery: 'melee',
    statusEffect: 'stun',
    statusDuration: 1.1,
    statusChance: 0.4,
  }),
  hammer_arm: m('hammer_arm', 'Hammer Arm', 'fighting', 'physical', 1.7, 'Heavy fist slam + Armor Break.', {
    cooldown: 6.8,
    delivery: 'nova',
    aoeRadius: 1.0,
    statusEffect: 'armor_break',
    statusDuration: 3,
    statusChance: 0.6,
  }),
  gust: m('gust', 'Gust', 'flying', 'special', 1.1, 'Whips up a gust of wind.', {
    cooldown: 2.2,
    delivery: 'projectile',
  }),
  peck: m('peck', 'Peck', 'flying', 'physical', 1.05, 'Sharp beak jab.', {
    cooldown: 2.0,
    delivery: 'melee',
  }),
  wing_attack: m('wing_attack', 'Wing Attack', 'flying', 'physical', 1.15, 'Strikes with wide-spread wings.', {
    cooldown: 2.5,
    delivery: 'melee',
  }),
  drill_peck: m('drill_peck', 'Drill Peck', 'flying', 'physical', 1.4, 'High-crit corkscrewing beak strike.', {
    cooldown: 4.2,
    delivery: 'dash',
    critBonus: 0.15,
  }),
  air_slash: m('air_slash', 'Air Slash', 'flying', 'special', 1.5, 'Blade of air with Stun & Crit.', {
    cooldown: 5.5,
    delivery: 'projectile',
    aoeRadius: 1.0,
    critBonus: 0.12,
    statusEffect: 'stun',
    statusDuration: 1.0,
    statusChance: 0.35,
  }),
  fly: m('fly', 'Fly', 'flying', 'physical', 1.6, 'High-altitude dive strike.', {
    cooldown: 6.2,
    delivery: 'dash',
  }),
  brave_bird: m('brave_bird', 'Brave Bird', 'flying', 'physical', 1.8, 'Daring aerial dash in AoE.', {
    cooldown: 8.2,
    delivery: 'dash',
    aoeRadius: 1.2,
  }),
  hurricane: m('hurricane', 'Hurricane', 'flying', 'special', 1.85, 'Fierce tempest in wide AoE + Stun.', {
    cooldown: 9.0,
    delivery: 'nova',
    aoeRadius: 1.5,
    statusEffect: 'stun',
    statusDuration: 1.2,
    statusChance: 0.45,
  }),
  sky_attack: m('sky_attack', 'Sky Attack', 'flying', 'physical', 1.95, 'Blazing sky dive in AoE.', {
    cooldown: 9.6,
    delivery: 'sky',
    aoeRadius: 1.4,
    statusEffect: 'stun',
    statusDuration: 1.3,
    statusChance: 0.5,
  }),
  dragon_ascent: m('dragon_ascent', 'Dragon Ascent', 'flying', 'physical', 2.0, 'Soaring sky impact in wide AoE.', {
    cooldown: 9.5,
    delivery: 'sky',
    aoeRadius: 1.6,
    statusEffect: 'stun',
    statusDuration: 1.4,
    statusChance: 0.55,
  }),
  ancient_power: m('ancient_power', 'Ancient Power', 'rock', 'special', 1.3, 'Hurls prehistoric stones.', {
    cooldown: 3.8,
    delivery: 'projectile',
  }),
  rock_slide: m('rock_slide', 'Rock Slide', 'rock', 'physical', 1.45, 'Boulders crash from above + Stun.', {
    cooldown: 5.4,
    delivery: 'sky',
    aoeRadius: 1.2,
    statusEffect: 'stun',
    statusDuration: 1.0,
    statusChance: 0.35,
  }),
  rock_throw: m('rock_throw', 'Rock Throw', 'rock', 'physical', 1.1, 'Hurls jagged stones.', {
    cooldown: 2.5,
    delivery: 'projectile',
  }),
  stone_edge: m('stone_edge', 'Stone Edge', 'rock', 'physical', 1.8, 'High-crit sharp stone pillars.', {
    cooldown: 7.4,
    delivery: 'sky',
    critBonus: 0.25,
  }),
  mud_shot: m('mud_shot', 'Mud Shot', 'ground', 'special', 1.2, 'Hurls mud to slow targets.', {
    cooldown: 3.0,
    delivery: 'projectile',
    statusEffect: 'slow',
    statusDuration: 2.2,
    statusChance: 0.7,
  }),
  earthquake: m('earthquake', 'Earthquake', 'ground', 'physical', 1.8, 'Massive ground tremor in wide AoE.', {
    cooldown: 8.5,
    delivery: 'nova',
    aoeRadius: 1.6,
    statusEffect: 'armor_break',
    statusDuration: 3,
    statusChance: 0.5,
  }),
  precipice_blades: m('precipice_blades', 'Precipice Blades', 'ground', 'physical', 1.95, 'Tectonic blades in wide AoE.', {
    cooldown: 9.2,
    delivery: 'nova',
    aoeRadius: 1.7,
    statusEffect: 'armor_break',
    statusDuration: 3.5,
    statusChance: 0.65,
  }),
  metal_claw: m('metal_claw', 'Metal Claw', 'steel', 'physical', 1.15, 'Slashes with hardened steel claws.', {
    cooldown: 2.5,
    delivery: 'melee',
  }),
  iron_head: m('iron_head', 'Iron Head', 'steel', 'physical', 1.5, 'Steel ramming impact + Stun.', {
    cooldown: 5.2,
    delivery: 'dash',
    statusEffect: 'stun',
    statusDuration: 1.0,
    statusChance: 0.35,
  }),
  iron_tail: m('iron_tail', 'Iron Tail', 'steel', 'physical', 1.55, 'Heavy steel tail + Armor Break.', {
    cooldown: 5.6,
    delivery: 'melee',
    statusEffect: 'armor_break',
    statusDuration: 3,
    statusChance: 0.5,
  }),
  heavy_slam: m('heavy_slam', 'Heavy Slam', 'steel', 'physical', 1.85, 'Colossal steel slam in AoE.', {
    cooldown: 8.6,
    delivery: 'nova',
    aoeRadius: 1.4,
    statusEffect: 'armor_break',
    statusDuration: 3.5,
    statusChance: 0.6,
  }),
  meteor_mash: m('meteor_mash', 'Meteor Mash', 'steel', 'physical', 1.7, 'Comet-like steel punch in AoE.', {
    cooldown: 7.2,
    delivery: 'sky',
    aoeRadius: 1.2,
    statusEffect: 'armor_break',
    statusDuration: 3,
    statusChance: 0.55,
  }),
  flash_cannon: m('flash_cannon', 'Flash Cannon', 'steel', 'special', 1.75, 'Steel light beam piercing 15% DEF.', {
    cooldown: 7.4,
    delivery: 'beam',
    aoeRadius: 1.2,
    armorPierce: 0.15,
    statusEffect: 'armor_break',
    statusDuration: 3,
    statusChance: 0.5,
  }),
  twister: m('twister', 'Twister', 'dragon', 'special', 1.15, 'Whips up a dragon cyclone in AoE.', {
    cooldown: 2.8,
    delivery: 'nova',
    aoeRadius: 1.0,
  }),
  dragon_breath: m('dragon_breath', 'Dragon Breath', 'dragon', 'special', 1.3, 'Exhales draconic stream + Stun.', {
    cooldown: 3.8,
    delivery: 'beam',
    statusEffect: 'stun',
    statusDuration: 0.9,
    statusChance: 0.35,
  }),
  dragon_tail: m('dragon_tail', 'Dragon Tail', 'dragon', 'physical', 1.4, 'Heavy tail slam slowing enemy.', {
    cooldown: 4.2,
    delivery: 'melee',
    statusEffect: 'slow',
    statusDuration: 2,
    statusChance: 0.5,
  }),
  dragon_claw: m('dragon_claw', 'Dragon Claw', 'dragon', 'physical', 1.5, 'Sharp draconic claw slash.', {
    cooldown: 5.0,
    delivery: 'melee',
  }),
  dragon_pulse: m('dragon_pulse', 'Dragon Pulse', 'dragon', 'special', 1.6, 'Shockwave of draconic energy.', {
    cooldown: 6.0,
    delivery: 'projectile',
    aoeRadius: 1.1,
  }),
  dragon_rush: m('dragon_rush', 'Dragon Rush', 'dragon', 'physical', 1.7, 'Overwhelming dragon dash + Stun.', {
    cooldown: 7.2,
    delivery: 'dash',
    aoeRadius: 1.2,
    statusEffect: 'stun',
    statusDuration: 1.2,
    statusChance: 0.45,
  }),
  outrage: m('outrage', 'Outrage', 'dragon', 'physical', 1.9, 'Rampaging dragon fury in AoE.', {
    cooldown: 9.2,
    delivery: 'dash',
    aoeRadius: 1.3,
  }),
  draco_meteor: m('draco_meteor', 'Draco Meteor', 'dragon', 'special', 2.0, 'Comets rain down in wide AoE.', {
    cooldown: 10.5,
    delivery: 'sky',
    aoeRadius: 1.6,
  }),
  weather_ball: m('weather_ball', 'Weather Ball', 'normal', 'special', 1.6, 'Weather-powered blast (+25% in weather).', {
    cooldown: 5.4,
    delivery: 'projectile',
    aoeRadius: 1.2,
  }),
  luster_purge: m('luster_purge', 'Luster Purge', 'psychic', 'special', 1.85, 'Dazzling light beam + Armor Break.', {
    cooldown: 8.0,
    delivery: 'beam',
    aoeRadius: 1.4,
    statusEffect: 'armor_break',
    statusDuration: 3.5,
    statusChance: 0.65,
  }),
};

export const SPECIES_LEARNSETS: Record<number, LearnableMove[]> = {
  // Bulbasaur
  1: [
    { learnLevel: 1, move: MOVES.tackle },
    { learnLevel: 5, move: MOVES.vine_whip },
    { learnLevel: 8, move: MOVES.leech_seed },
    { learnLevel: 12, move: MOVES.razor_leaf },
    { learnLevel: 16, move: MOVES.seed_bomb },
    { learnLevel: 18, move: MOVES.sludge_bomb },
    { learnLevel: 20, move: MOVES.solar_beam },
  ],
  // Charmander
  4: [
    { learnLevel: 1, move: MOVES.tackle },
    { learnLevel: 5, move: MOVES.ember },
    { learnLevel: 8, move: MOVES.dragon_breath },
    { learnLevel: 12, move: MOVES.fire_fang },
    { learnLevel: 16, move: MOVES.flamethrower },
    { learnLevel: 18, move: MOVES.air_slash },
    { learnLevel: 20, move: MOVES.flare_blitz },
  ],
  // Squirtle
  7: [
    { learnLevel: 1, move: MOVES.tackle },
    { learnLevel: 5, move: MOVES.water_gun },
    { learnLevel: 8, move: MOVES.bite },
    { learnLevel: 12, move: MOVES.water_pulse },
    { learnLevel: 16, move: MOVES.flash_cannon },
    { learnLevel: 18, move: MOVES.ice_beam },
    { learnLevel: 20, move: MOVES.hydro_pump },
  ],
  // Pikachu
  172: [
    { learnLevel: 1, move: MOVES.quick_attack },
    { learnLevel: 5, move: MOVES.thunder_shock },
    { learnLevel: 8, move: MOVES.electro_ball },
    { learnLevel: 12, move: MOVES.spark },
    { learnLevel: 16, move: MOVES.thunderbolt },
    { learnLevel: 18, move: MOVES.iron_tail },
    { learnLevel: 20, move: MOVES.volt_tackle },
  ],
  // Abra
  63: [
    { learnLevel: 1, move: MOVES.confusion },
    { learnLevel: 5, move: MOVES.psybeam },
    { learnLevel: 8, move: MOVES.shadow_ball },
    { learnLevel: 12, move: MOVES.shock_wave },
    { learnLevel: 16, move: MOVES.psychic },
    { learnLevel: 18, move: MOVES.dazzling_gleam },
    { learnLevel: 20, move: MOVES.future_sight },
  ],
  // Gastly
  92: [
    { learnLevel: 1, move: MOVES.lick },
    { learnLevel: 5, move: MOVES.night_shade },
    { learnLevel: 8, move: MOVES.hex },
    { learnLevel: 12, move: MOVES.sludge_wave },
    { learnLevel: 16, move: MOVES.shadow_ball },
    { learnLevel: 18, move: MOVES.thunderbolt },
    { learnLevel: 20, move: MOVES.dream_eater },
  ],
  // Magikarp
  129: [
    { learnLevel: 1, move: MOVES.tackle },
    { learnLevel: 5, move: MOVES.flail },
    { learnLevel: 7, move: MOVES.bite },
    { learnLevel: 11, move: MOVES.aqua_tail },
    { learnLevel: 16, move: MOVES.waterfall },
    { learnLevel: 18, move: MOVES.crunch },
    { learnLevel: 20, move: MOVES.hurricane },
  ],
  // Dratini
  147: [
    { learnLevel: 1, move: MOVES.wrap },
    { learnLevel: 5, move: MOVES.twister },
    { learnLevel: 8, move: MOVES.dragon_tail },
    { learnLevel: 12, move: MOVES.aqua_tail },
    { learnLevel: 16, move: MOVES.dragon_rush },
    { learnLevel: 18, move: MOVES.extreme_speed },
    { learnLevel: 20, move: MOVES.outrage },
  ],
  // Articuno
  144: [
    { learnLevel: 1, move: MOVES.gust },
    { learnLevel: 5, move: MOVES.powder_snow },
    { learnLevel: 8, move: MOVES.ice_shard },
    { learnLevel: 12, move: MOVES.freeze_dry },
    { learnLevel: 16, move: MOVES.ice_beam },
    { learnLevel: 18, move: MOVES.hurricane },
    { learnLevel: 20, move: MOVES.sheer_cold },
  ],
  // Zapdos
  145: [
    { learnLevel: 1, move: MOVES.peck },
    { learnLevel: 5, move: MOVES.thunder_shock },
    { learnLevel: 8, move: MOVES.ancient_power },
    { learnLevel: 12, move: MOVES.drill_peck },
    { learnLevel: 16, move: MOVES.discharge },
    { learnLevel: 18, move: MOVES.heat_wave },
    { learnLevel: 20, move: MOVES.zap_cannon },
  ],
  // Moltres
  146: [
    { learnLevel: 1, move: MOVES.wing_attack },
    { learnLevel: 5, move: MOVES.ember },
    { learnLevel: 8, move: MOVES.ancient_power },
    { learnLevel: 12, move: MOVES.air_slash },
    { learnLevel: 16, move: MOVES.flamethrower },
    { learnLevel: 18, move: MOVES.solar_beam },
    { learnLevel: 20, move: MOVES.sky_attack },
  ],
  // Mewtwo
  150: [
    { learnLevel: 1, move: MOVES.confusion },
    { learnLevel: 5, move: MOVES.swift },
    { learnLevel: 8, move: MOVES.psycho_cut },
    { learnLevel: 12, move: MOVES.aura_sphere },
    { learnLevel: 16, move: MOVES.psystrike },
    { learnLevel: 18, move: MOVES.shadow_ball },
    { learnLevel: 20, move: MOVES.hyper_beam },
  ],
  // Treecko
  252: [
    { learnLevel: 1, move: MOVES.pound },
    { learnLevel: 5, move: MOVES.absorb },
    { learnLevel: 8, move: MOVES.quick_attack },
    { learnLevel: 12, move: MOVES.mega_drain },
    { learnLevel: 16, move: MOVES.leaf_blade },
    { learnLevel: 18, move: MOVES.dragon_pulse },
    { learnLevel: 20, move: MOVES.frenzy_plant },
  ],
  // Torchic
  255: [
    { learnLevel: 1, move: MOVES.scratch },
    { learnLevel: 5, move: MOVES.ember },
    { learnLevel: 8, move: MOVES.double_kick },
    { learnLevel: 12, move: MOVES.flame_charge },
    { learnLevel: 16, move: MOVES.sky_uppercut },
    { learnLevel: 18, move: MOVES.brave_bird },
    { learnLevel: 20, move: MOVES.flare_blitz },
  ],
  // Mudkip
  258: [
    { learnLevel: 1, move: MOVES.tackle },
    { learnLevel: 5, move: MOVES.water_gun },
    { learnLevel: 8, move: MOVES.mud_shot },
    { learnLevel: 12, move: MOVES.rock_slide },
    { learnLevel: 16, move: MOVES.muddy_water },
    { learnLevel: 18, move: MOVES.earthquake },
    { learnLevel: 20, move: MOVES.hydro_pump },
  ],
  // Ralts
  280: [
    { learnLevel: 1, move: MOVES.confusion },
    { learnLevel: 5, move: MOVES.disarming_voice },
    { learnLevel: 8, move: MOVES.psybeam },
    { learnLevel: 12, move: MOVES.draining_kiss },
    { learnLevel: 16, move: MOVES.psychic },
    { learnLevel: 18, move: MOVES.moonblast },
    { learnLevel: 20, move: MOVES.dazzling_gleam },
  ],
  // Castform
  351: [
    { learnLevel: 1, move: MOVES.tackle },
    { learnLevel: 5, move: MOVES.ember },
    { learnLevel: 8, move: MOVES.water_pulse },
    { learnLevel: 12, move: MOVES.powder_snow },
    { learnLevel: 16, move: MOVES.weather_ball },
    { learnLevel: 18, move: MOVES.hurricane },
    { learnLevel: 20, move: MOVES.blizzard },
  ],
  // Bagon
  371: [
    { learnLevel: 1, move: MOVES.rage },
    { learnLevel: 5, move: MOVES.ember },
    { learnLevel: 8, move: MOVES.headbutt },
    { learnLevel: 12, move: MOVES.dragon_claw },
    { learnLevel: 16, move: MOVES.fly },
    { learnLevel: 18, move: MOVES.crunch },
    { learnLevel: 20, move: MOVES.draco_meteor },
  ],
  // Beldum
  374: [
    { learnLevel: 1, move: MOVES.take_down },
    { learnLevel: 5, move: MOVES.metal_claw },
    { learnLevel: 8, move: MOVES.confusion },
    { learnLevel: 12, move: MOVES.zen_headbutt },
    { learnLevel: 16, move: MOVES.meteor_mash },
    { learnLevel: 18, move: MOVES.hammer_arm },
    { learnLevel: 20, move: MOVES.flash_cannon },
  ],
  // Kyogre
  382: [
    { learnLevel: 1, move: MOVES.water_pulse },
    { learnLevel: 5, move: MOVES.ice_beam },
    { learnLevel: 8, move: MOVES.body_slam },
    { learnLevel: 12, move: MOVES.ancient_power },
    { learnLevel: 16, move: MOVES.origin_pulse },
    { learnLevel: 18, move: MOVES.thunder },
    { learnLevel: 20, move: MOVES.water_spout },
  ],
  // Groudon
  383: [
    { learnLevel: 1, move: MOVES.mud_shot },
    { learnLevel: 5, move: MOVES.lava_plume },
    { learnLevel: 8, move: MOVES.slash },
    { learnLevel: 12, move: MOVES.rock_slide },
    { learnLevel: 16, move: MOVES.precipice_blades },
    { learnLevel: 18, move: MOVES.solar_beam },
    { learnLevel: 20, move: MOVES.eruption },
  ],
  // Rayquaza
  384: [
    { learnLevel: 1, move: MOVES.twister },
    { learnLevel: 5, move: MOVES.air_slash },
    { learnLevel: 8, move: MOVES.crunch },
    { learnLevel: 12, move: MOVES.extreme_speed },
    { learnLevel: 16, move: MOVES.dragon_ascent },
    { learnLevel: 18, move: MOVES.outrage },
    { learnLevel: 20, move: MOVES.hyper_beam },
  ],
  // Aerodactyl
  142: [
    { learnLevel: 1, move: MOVES.wing_attack },
    { learnLevel: 5, move: MOVES.rock_throw },
    { learnLevel: 8, move: MOVES.bite },
    { learnLevel: 12, move: MOVES.crunch },
    { learnLevel: 16, move: MOVES.rock_slide },
    { learnLevel: 18, move: MOVES.iron_head },
    { learnLevel: 20, move: MOVES.stone_edge },
  ],
  // Aron
  304: [
    { learnLevel: 1, move: MOVES.tackle },
    { learnLevel: 5, move: MOVES.metal_claw },
    { learnLevel: 8, move: MOVES.rock_throw },
    { learnLevel: 12, move: MOVES.iron_head },
    { learnLevel: 16, move: MOVES.rock_slide },
    { learnLevel: 18, move: MOVES.iron_tail },
    { learnLevel: 20, move: MOVES.heavy_slam },
  ],
  // Absol
  359: [
    { learnLevel: 1, move: MOVES.quick_attack },
    { learnLevel: 5, move: MOVES.bite },
    { learnLevel: 8, move: MOVES.slash },
    { learnLevel: 12, move: MOVES.night_slash },
    { learnLevel: 16, move: MOVES.psycho_cut },
    { learnLevel: 18, move: MOVES.sucker_punch },
    { learnLevel: 20, move: MOVES.dark_pulse },
  ],
  // Latios
  381: [
    { learnLevel: 1, move: MOVES.confusion },
    { learnLevel: 5, move: MOVES.dragon_breath },
    { learnLevel: 8, move: MOVES.psybeam },
    { learnLevel: 12, move: MOVES.dragon_pulse },
    { learnLevel: 16, move: MOVES.luster_purge },
    { learnLevel: 18, move: MOVES.aura_sphere },
    { learnLevel: 20, move: MOVES.draco_meteor },
  ],
};
