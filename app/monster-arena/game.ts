export const WIDTH = 840;
export const HEIGHT = 600;
export const MAX_HEALTH = 100;
export const WAVE_COUNT = 3;
export const BURST_RADIUS = 102;
export const SWEEP_HALF_WIDTH = 55;
export const SKITTER_WINDUP = 0.55;
export const SKITTER_DASH_SECONDS = 0.42;
export const SKITTER_DASH_SPEED = 345;
export const CAPSULE_WINDUP = 1.05;
export const CAPSULE_PULSE_RADIUS = 64;
export const COMPANION_PULSE_RADIUS = 148;
export const COMPANION_PULSE_COOLDOWN = 10;
export const COMPANION_PULSE_ANIMATION = 0.34;

export type Point = { x: number; y: number };
export type Phase = 'ready' | 'playing' | 'paused' | 'research' | 'won' | 'lost';
export type Companion = 'spore' | 'shell' | 'bastion';
export type Upgrade = 'spread' | 'quicken' | 'recover';

export const COMPANIONS: Record<Companion, { name: string; description: string; colour: string }> = {
  spore: { name: 'Sporeling', description: 'Long-range spores slow enemies on hit.', colour: '#b4eeaa' },
  shell: { name: 'Shellback', description: 'Close-range shots build a shield that absorbs one hit.', colour: '#90dffa' },
  bastion: { name: 'Bastion', description: 'Shield impacts send out a ring that damages nearby enemies.', colour: '#ffd78a' },
};

export const UPGRADES: Record<Upgrade, { name: string; description: string }> = {
  spread: { name: 'Forked shot', description: 'Fire two extra shots at an angle.' },
  quicken: { name: 'Rapid cycle', description: 'Fire 30% more often.' },
  recover: { name: 'Field repair', description: 'Restore up to 30 health.' },
};
type EnemyKind = 'drifter' | 'skitter' | 'capsule' | 'colony';
type EnemyAttack =
  | { kind: 'charge' | 'dash'; heading: Point; time: number }
  | { kind: 'pulse'; target: Point; time: number };

export type Enemy = Point & {
  kind: EnemyKind;
  health: number;
  hit: number;
  attack?: EnemyAttack;
  cooldown?: number;
};

export type Hazard = Point & {
  shape: 'burst' | 'row' | 'column';
  windup: number;
  time: number;
};

const PLAYER_RADIUS = 20;
const WAVE_RECIPES: EnemyKind[][][] = [
  [
    ['drifter', 'drifter'], ['drifter', 'drifter', 'drifter'], ['drifter', 'skitter', 'drifter'],
    ['drifter', 'drifter', 'skitter'], ['drifter', 'skitter', 'skitter'],
    ['skitter', 'drifter'], ['drifter', 'drifter', 'drifter'], ['drifter', 'skitter', 'drifter'],
  ],
  [
    ['drifter', 'skitter', 'drifter'], ['capsule', 'drifter', 'skitter'], ['skitter', 'skitter', 'drifter'],
    ['capsule', 'skitter', 'drifter'], ['capsule', 'skitter', 'skitter'], ['drifter', 'skitter', 'drifter'],
    ['capsule', 'drifter', 'drifter'], ['skitter', 'skitter', 'skitter'], ['capsule', 'drifter', 'skitter'],
  ],
  [
    ['capsule', 'drifter', 'skitter'], ['capsule', 'skitter', 'skitter'], ['drifter', 'capsule', 'drifter'],
    ['capsule', 'skitter', 'skitter', 'drifter'], ['capsule', 'capsule', 'skitter'],
    ['drifter', 'skitter', 'skitter', 'drifter'], ['capsule', 'capsule', 'skitter', 'skitter'],
    ['capsule', 'skitter', 'drifter'], ['skitter', 'skitter', 'drifter'], ['capsule', 'capsule', 'skitter', 'skitter'],
  ],
];
const OPENING_GROUP_TIMES = [0.8, 5, 11, 17, 24, 32, 40, 48];
const MAX_ACTIVE_SECONDS = 330;
export const TOTAL_ENEMIES = WAVE_RECIPES.flat(2).length + 1;
export const ENEMIES = {
  drifter: { radius: 19, health: 2, speed: 58, damage: 12, colour: '#99e6a3' },
  skitter: { radius: 15, health: 1, speed: 100, damage: 12, colour: '#ffd27c' },
  capsule: { radius: 25, health: 4, speed: 42, damage: 16, colour: '#bd9cfb' },
  colony: { radius: 43, health: 71, speed: 38, damage: 20, colour: '#78f3d6' },
};

type Spore = Point & { velocity: Point; life: number };
type Impact = Point & { age: number; colour: string };

export type Arena = {
  phase: Phase;
  companion: Companion;
  upgrades: Upgrade[];
  shield: boolean;
  shieldCharge: number;
  shockwave: number;
  pulseCooldown: number;
  pulseEffect: (Point & { remaining: number }) | null;
  pulseUsed: boolean;
  player: Point;
  facing: number;
  health: number;
  protection: number;
  elapsed: number;
  wave: number;
  defeated: number;
  waveTime: number;
  spawned: number;
  nextSpawn: number;
  attackTime: number;
  bossAttackTime: number;
  bossPattern: number;
  enemies: Enemy[];
  spores: Spore[];
  impacts: Impact[];
  hazard: Hazard | null;
};

export function newArena(phase: Phase = 'ready', companion: Companion = 'spore'): Arena {
  return {
    phase, companion, upgrades: [], shield: false, shieldCharge: 0, shockwave: 0,
    pulseCooldown: 0, pulseEffect: null, pulseUsed: false,
    player: { x: WIDTH / 2, y: HEIGHT * 0.62 }, facing: 1,
    health: MAX_HEALTH, protection: 0, elapsed: 0, wave: 1, defeated: 0,
    waveTime: 0, spawned: 0, nextSpawn: OPENING_GROUP_TIMES[0], attackTime: 0, bossAttackTime: 0,
    bossPattern: 0, enemies: [], spores: [], impacts: [], hazard: null,
  };
}

export function companionPosition({ player, facing }: Arena): Point {
  return { x: player.x - facing * 31, y: player.y + 13 };
}

export function direction(from: Point, to: Point): Point {
  const x = to.x - from.x;
  const y = to.y - from.y;
  const length = Math.hypot(x, y);
  return length === 0 ? { x: 0, y: 0 } : { x: x / length, y: y / length };
}

function distance(a: Point, b: Point) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

function spawn(arena: Arena, kind: EnemyKind, index: number): Enemy {
  const angle = (arena.spawned * 2.4 + arena.wave + index * 1.91) % (2 * Math.PI);
  const radius = ENEMIES[kind].radius;
  if (arena.wave === 1 && arena.spawned === 0) {
    return { x: WIDTH / 2 + (index === 0 ? -128 : 128), y: HEIGHT * 0.62 - 94,
      kind, health: ENEMIES[kind].health, hit: 0 };
  }
  return {
    x: WIDTH / 2 + (WIDTH / 2 - radius) * Math.cos(angle),
    y: HEIGHT / 2 + (HEIGHT / 2 - radius) * Math.sin(angle),
    kind, health: ENEMIES[kind].health, hit: 0, cooldown: index * 0.4,
  };
}

function hurt(arena: Arena, damage: number) {
  if (arena.protection > 0) return;
  arena.protection = 0.75;
  if (arena.shield) {
    arena.shield = false;
    arena.shieldCharge = 0;
    if (arena.companion === 'bastion') {
      arena.shockwave = 0.35;
      for (const enemy of arena.enemies) {
        if (distance(enemy, arena.player) <= 133) {
          enemy.health -= 3;
          enemy.hit = 0.2;
        }
      }
    }
    return;
  }
  arena.health = Math.max(0, arena.health - damage);
  if (arena.health === 0) arena.phase = 'lost';
}

function moveEnemy(arena: Arena, enemy: Enemy, dt: number) {
  const { player } = arena;
  const gap = distance(enemy, player);
  const { speed, radius } = ENEMIES[enemy.kind];
  const slow = enemy.hit > 0 && enemy.kind !== 'colony' ? 0.62 : 1;
  enemy.hit = Math.max(0, enemy.hit - dt);
  enemy.cooldown = Math.max(0, (enemy.cooldown ?? 0) - dt);

  const attack = enemy.attack;
  if (attack) {
    const before = attack.time;
    attack.time += dt;
    if (attack.kind === 'charge' && attack.time >= SKITTER_WINDUP) {
      enemy.attack = { kind: 'dash', heading: attack.heading, time: 0 };
    } else if (attack.kind === 'dash') {
      const travel = SKITTER_DASH_SPEED * Math.min(dt, SKITTER_DASH_SECONDS - before);
      enemy.x = Math.max(radius, Math.min(WIDTH - radius, enemy.x + attack.heading.x * travel));
      enemy.y = Math.max(radius, Math.min(HEIGHT - radius, enemy.y + attack.heading.y * travel));
      if (attack.time >= SKITTER_DASH_SECONDS) {
        enemy.attack = undefined;
        enemy.cooldown = 2.1;
      }
    } else if (attack.kind === 'pulse') {
      if (before < CAPSULE_WINDUP && attack.time >= CAPSULE_WINDUP && distance(player, attack.target) <= CAPSULE_PULSE_RADIUS + PLAYER_RADIUS) {
        hurt(arena, 14);
      }
      if (attack.time >= CAPSULE_WINDUP + 0.2) {
        enemy.attack = undefined;
        enemy.cooldown = 4.8;
      }
    }
    return;
  }

  const toward = direction(enemy, player);
  if (!enemy.cooldown && gap > radius + PLAYER_RADIUS) {
    if (enemy.kind === 'skitter' && gap <= 175) {
      enemy.attack = { kind: 'charge', heading: toward, time: 0 };
      return;
    }
    if (enemy.kind === 'capsule' && gap <= 195) {
      enemy.attack = { kind: 'pulse', target: { ...player }, time: 0 };
      return;
    }
  }

  const travel = Math.min(speed * slow * dt, Math.max(0, gap - radius - PLAYER_RADIUS + 2));
  enemy.x += toward.x * travel;
  enemy.y += toward.y * travel;
}

function updateBoss(arena: Arena, dt: number) {
  if (arena.hazard) {
    const hazard = arena.hazard;
    const oldTime = hazard.time;
    hazard.time += dt;
    if (oldTime < hazard.windup && hazard.time >= hazard.windup) {
      const hit = hazard.shape === 'burst'
        ? distance(arena.player, hazard) <= BURST_RADIUS + PLAYER_RADIUS
        : Math.abs(arena.player[hazard.shape === 'row' ? 'y' : 'x'] - hazard[hazard.shape === 'row' ? 'y' : 'x']) <= SWEEP_HALF_WIDTH + PLAYER_RADIUS;
      if (hit) hurt(arena, hazard.shape === 'burst' ? 24 : 30);
    }
    if (hazard.time >= hazard.windup + 0.24) arena.hazard = null;
  }

  arena.bossAttackTime -= dt;
  if (arena.bossAttackTime > 0 || arena.hazard) return;
  const boss = arena.enemies[0];
  if (!boss || boss.health <= 0) return;
  const shape = (['burst', 'row', 'burst', 'column'] as const)[arena.bossPattern % 4];
  const enraged = boss.health <= ENEMIES.colony.health / 2;
  arena.hazard = { ...arena.player, shape, time: 0, windup: enraged ? 0.92 : 1.2 };
  arena.bossAttackTime = enraged ? 2.6 : 3.5;
  arena.bossPattern++;
}

function fireAtNearest(arena: Arena, dt: number) {
  arena.attackTime = Math.max(0, arena.attackTime - dt);
  if (arena.attackTime > 0) return;
  const origin = companionPosition(arena);
  let range = arena.companion === 'spore' ? 310 : 190;
  let target: Enemy | undefined;
  for (const enemy of arena.enemies) {
    const gap = distance(origin, enemy);
    if (enemy.health > 0 && gap < range) {
      range = gap;
      target = enemy;
    }
  }
  if (!target) return;
  const aim = direction(origin, target);
  const spread = arena.upgrades.filter((upgrade) => upgrade === 'spread').length;
  for (let offset = -spread; offset <= spread; offset++) {
    const angle = Math.atan2(aim.y, aim.x) + offset * 0.23;
    arena.spores.push({ ...origin, velocity: { x: Math.cos(angle), y: Math.sin(angle) }, life: arena.companion === 'spore' ? 0.7 : 0.36 });
  }
  const rapid = arena.upgrades.filter((upgrade) => upgrade === 'quicken').length;
  arena.attackTime = (arena.companion === 'spore' ? 0.48 : 0.37) / (1 + 0.3 * rapid);
}

function advanceSpores(arena: Arena, dt: number) {
  arena.spores = arena.spores.filter((spore) => {
    spore.life -= dt;
    if (spore.life <= 0) return false;
    spore.x += spore.velocity.x * 610 * dt;
    spore.y += spore.velocity.y * 610 * dt;
    const enemy = arena.enemies.find((candidate) =>
      candidate.health > 0 && distance(candidate, spore) <= ENEMIES[candidate.kind].radius + 6);
    if (!enemy) return true;
    enemy.health--;
    enemy.hit = arena.companion === 'spore' ? 0.35 : 0.12;
    if (arena.companion !== 'spore' && !arena.shield && distance(enemy, arena.player) <= 155) {
      arena.shieldCharge++;
      if (arena.shieldCharge >= 5) arena.shield = true;
    }
    arena.impacts.push({
      x: enemy.x, y: enemy.y, age: 0, colour: ENEMIES[enemy.kind].colour,
    });
    return false;
  });
}

export function activatePulse(arena: Arena): boolean {
  if (arena.phase !== 'playing' || arena.pulseCooldown > 0) return false;

  arena.pulseCooldown = COMPANION_PULSE_COOLDOWN;
  arena.pulseUsed = true;
  arena.pulseEffect = { ...arena.player, remaining: COMPANION_PULSE_ANIMATION };
  for (const enemy of arena.enemies) {
    if (enemy.health <= 0 || distance(enemy, arena.player) > COMPANION_PULSE_RADIUS) continue;

    enemy.health -= enemy.kind === 'colony' ? 1 : 2;
    enemy.hit = 0.35;
    if (enemy.kind !== 'colony' && enemy.attack) {
      enemy.attack = undefined;
      enemy.cooldown = 2;
    }
    arena.impacts.push({ x: enemy.x, y: enemy.y, age: 0, colour: COMPANIONS[arena.companion].colour });
  }
  return true;
}

export function stepArena(arena: Arena, dt: number, movement: Point) {
  if (arena.phase !== 'playing') return;
  arena.elapsed += dt;
  if (arena.elapsed >= MAX_ACTIVE_SECONDS) {
    arena.phase = 'lost';
    return;
  }
  arena.waveTime += dt;
  arena.shockwave = Math.max(0, arena.shockwave - dt);
  arena.pulseCooldown = Math.max(0, arena.pulseCooldown - dt);
  if (arena.pulseEffect) {
    arena.pulseEffect.remaining -= dt;
    if (arena.pulseEffect.remaining <= 0) arena.pulseEffect = null;
  }
  arena.protection = Math.max(0, arena.protection - dt);
  const player = arena.player;
  player.x = Math.max(PLAYER_RADIUS, Math.min(WIDTH - PLAYER_RADIUS, player.x + movement.x * 210 * dt));
  player.y = Math.max(PLAYER_RADIUS, Math.min(HEIGHT - PLAYER_RADIUS, player.y + movement.y * 210 * dt));
  if (movement.x) arena.facing = Math.sign(movement.x);

  const recipe = WAVE_RECIPES[arena.wave - 1];
  if (recipe && arena.spawned < recipe.length && arena.waveTime >= arena.nextSpawn) {
    const group = recipe[arena.spawned];
    arena.enemies.push(...group.map((kind, index) => spawn(arena, kind, index)));
    arena.spawned++;
    arena.nextSpawn = (arena.wave === 1 ? OPENING_GROUP_TIMES[arena.spawned] : undefined) ?? arena.nextSpawn + 8;
  }
  if (!recipe && arena.spawned === 0 && arena.waveTime >= 1.5) {
    arena.enemies.push({ x: WIDTH / 2, y: 104, kind: 'colony', health: ENEMIES.colony.health, hit: 0 });
    arena.bossAttackTime = 2;
    arena.spawned = 1;
  }

  for (const enemy of arena.enemies) {
    if (enemy.health <= 0) continue;
    moveEnemy(arena, enemy, dt);
    if (enemy.health <= 0) continue;
    const { radius, damage } = ENEMIES[enemy.kind];
    if (distance(enemy, player) < radius + PLAYER_RADIUS) hurt(arena, damage);
  }
  if (!recipe && arena.spawned > 0) updateBoss(arena, dt);
  if (arena.health === 0) return;

  fireAtNearest(arena, dt);
  advanceSpores(arena, dt);
  const alive = arena.enemies.filter((enemy) => enemy.health > 0);
  arena.defeated += arena.enemies.length - alive.length;
  arena.enemies = alive;
  arena.impacts = arena.impacts.filter((impact) => {
    impact.age += dt;
    return impact.age < 0.26;
  });

  if (arena.enemies.length || arena.spawned < (recipe?.length ?? 1)) return;
  if (recipe) {
    if (arena.wave < WAVE_COUNT) {
      arena.phase = 'research';
      arena.spores = [];
    } else {
      advanceWave(arena);
    }
  } else {
    arena.hazard = null;
    arena.phase = 'won';
  }
}

function advanceWave(arena: Arena) {
  arena.wave++;
  arena.waveTime = 0;
  arena.spawned = 0;
  arena.nextSpawn = 1.5;
  arena.spores = [];
  arena.health = Math.min(MAX_HEALTH, arena.health + 20);
}

export function completeResearch(arena: Arena, upgrade: Upgrade): boolean {
  if (arena.phase !== 'research') return false;
  advanceWave(arena);
  if (upgrade === 'recover') arena.health = Math.min(MAX_HEALTH, arena.health + 30);
  else arena.upgrades.push(upgrade);
  arena.phase = 'playing';
  return true;
}
