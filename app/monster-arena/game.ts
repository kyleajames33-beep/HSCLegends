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
export const SENTRY_BEAM_REACH = 390;
export const SENTRY_BEAM_WIDTH = 22;
export const SENTRY_WINDUP = 1.15;
export const COMPANION_PULSE_RADIUS = 148;
export const COMPANION_PULSE_COOLDOWN = 10;
export const COMPANION_PULSE_ANIMATION = 0.34;
export const DASH_TIME = 0.23;
export const NEEDLER_WINDUP = 0.85;
export const MEDIC_WINDUP = 0.95;
export const MEDIC_RANGE = 148;
export const RAM_WINDUP = 0.95;
export const RAM_AIR_TIME = 0.25;
export const RAM_RADIUS = 70;
export const SKIMMER_WINDUP = 0.8;
export const SKIMMER_SWEEP_TIME = 0.86;
export const SKIMMER_REACH = 181;
export const PRISM_WINDUP = 0.24;
export const SURGE_DURATION = 2.1;
export const POOL_RADIUS = 64;
export const SNARE_WINDUP = 0.95;
export const SNARE_RADIUS = 74;
export const BRISTLE_DELAY = 1;
export const BRISTLE_RADIUS = 85;
export const REFLECT_WINDUP = 0.65;
export const MINE_ARMED_TIME = 5.15;
export const RELAY_RANGE = 133;
export const PRISM_ECHO_DELAY = 0.29;
export const BURROW_WINDUP = 0.65;
export const BURROW_TRAVEL = 0.8;
export const BURROW_RADIUS = 66;
export const CINDER_WINDUP = 0.9;
export const CINDER_INTERVAL = 0.42;
export const CINDER_RADIUS = 48;
export const TETHER_WINDUP = 0.9;
export const TETHER_REACH = 320;
export const TETHER_HALF_WIDTH = 15;
export const WELL_DURATION = 1.65;
export const DART_FAN = 0.38;
export const BEACON_INTERVAL = 0.72;
export const TIDAL_CHANNELS = [188, 405] as const;
export const CHANNEL_HALF_WIDTH = 20;
const SURGE_GAP = 85;
const SURGE_HALF_WIDTH = 21;

export type Point = { x: number; y: number };
export type Phase = 'ready' | 'playing' | 'paused' | 'research' | 'won' | 'lost';
export type Companion = 'spore' | 'shell' | 'bastion';
export type Upgrade = 'spread' | 'quicken' | 'wide-pulse' | 'pierce' | 'feedback' | 'pulse-guard' | 'recover'
  | 'capacitor' | 'emergency-pulse' | 'lightstep' | 'slipstream' | 'field-magnet' | 'salvage-shield' | WeaponTuning | SupportWeapon | 'live-wire' | 'singularity' | 'rime-fan' | ComboUpgrade;
type ComboUpgrade = 'crossfeed' | 'cold-trap' | 'brittle-shot';
type WeaponTuning = `tune-${Weapon}`;
export type ClassroomMap = 'microscope' | 'thermal';
export type ArenaMap = ClassroomMap | 'tidal';
export type RunLength = 'full' | 'quick';
export type Weapon = 'spore' | 'scatter' | 'lance' | 'arc' | 'cryo' | 'disc' | 'mine' | 'prism' | 'foam';
export type Difficulty = 'explorer' | 'standard' | 'expert';
export type FieldTrial = 'sample' | 'hold';
export type ArenaOptions = Readonly<{
  map: ArenaMap; length: RunLength; weapon?: Weapon; difficulty?: Difficulty; trial?: FieldTrial;
}>;

export const WEAPONS = {
  spore: { name: 'Spore launcher', description: 'Quick, steady shots for moving fights.', colour: '#b7efaa',
    range: 310, gap: 0.48, speed: 610, damage: 1, spread: 0, radius: 6 },
  scatter: { name: 'Scatter blaster', description: 'A close-range fan for catching crowds.', colour: '#ffd48a',
    range: 156, gap: 0.66, speed: 680, damage: 1, spread: 1, radius: 7 },
  lance: { name: 'Ion lance', description: 'Hard, long-range hits with a slower cycle.', colour: '#83e7fe',
    range: 425, gap: 1.03, speed: 990, damage: 2, spread: 0, radius: 5 },
  arc: { name: 'Arc coil', description: 'Shots jump across nearby enemies.', colour: '#dcb3ff',
    range: 245, gap: 0.62, speed: 740, damage: 1, spread: 0, radius: 8 },
  cryo: { name: 'Cryo mortar', description: 'Lobs a delayed freeze burst into crowds.', colour: '#aceeff',
    range: 342, gap: 0.94, speed: 385, damage: 2, spread: 0, radius: 79 },
  disc: { name: 'Gyro disc', description: 'Hits going out and again on its return to you.', colour: '#ffe2a6',
    range: 262, gap: 0.81, speed: 490, damage: 1, spread: 0, radius: 12 },
  mine: { name: 'Proximity mines', description: 'Place traps between you and pursuers. Lead them over the mines.', colour: '#ffb47e',
    range: 295, gap: 1.03, speed: 320, damage: 3, spread: 0, radius: 85 },
  prism: { name: 'Prism beam', description: 'Charge a beam that cuts through enemies in a line.', colour: '#f8bcff',
    range: 375, gap: 0.96, speed: 0, damage: 2, spread: 0, radius: 10 },
  foam: { name: 'Foam sprayer', description: 'Coat the floor with lingering foam that slows and damages enemies.', colour: '#d8fda6',
    range: 275, gap: 1.14, speed: 0, damage: 1, spread: 0, radius: 76 },
} as const;

export const FIELD_TRIALS = {
  sample: { name: 'Sample sweep', description: 'Visit both sample pads in 16 seconds in wave 2.' },
  hold: { name: 'Hold position', description: 'Spend 6 seconds inside the survey zone within 18 seconds in wave 2.' },
} as const;

export const DIFFICULTIES = {
  explorer: { name: 'Explorer', description: 'Slower enemies and lighter hits.', speed: 0.84, damage: 0.65 },
  standard: { name: 'Standard', description: 'The classroom challenge.', speed: 1, damage: 1 },
  expert: { name: 'Expert', description: 'Heavier hits, faster enemies and mixed Sentry–Bulwark groups.', speed: 1.15, damage: 1.35 },
} as const;
export const DEFAULT_ARENA_OPTIONS: ArenaOptions = { map: 'microscope', length: 'full' };

type BossKind = 'colony' | 'kiln' | 'tideback';
export const ARENA_MAPS: Record<ArenaMap, {
  name: string; description: string; boss: BossKind; bossName: string;
}> = {
  microscope: {
    name: 'Microscope Lab', description: 'Open floor with room to kite enemy waves.',
    boss: 'colony', bossName: 'Colony',
  },
  thermal: {
    name: 'Thermal Lab', description: 'Dodge hot vents and find the Kiln Warden’s safe lane.',
    boss: 'kiln', bossName: 'Kiln Warden',
  },
  tidal: {
    name: 'Tidal Greenhouse', description: 'Cross shifting currents and dodge Tideback’s surges.',
    boss: 'tideback', bossName: 'Tideback',
  },
};

export const COMPANIONS: Record<Companion, { name: string; description: string; colour: string }> = {
  spore: { name: 'Sporeling', description: 'Long-range spores slow enemies on hit.', colour: '#b4eeaa' },
  shell: { name: 'Shellback', description: 'Close-range shots build a shield that absorbs one hit.', colour: '#90dffa' },
  bastion: { name: 'Bastion', description: 'Shield impacts send out a ring that damages nearby enemies.', colour: '#ffd78a' },
};

const WEAPON_TUNING: Record<WeaponTuning, { name: string; description: string }> = {
  'tune-spore': { name: 'Spore bloom', description: 'Each shot bursts on its first hit, damaging other enemies within 52.' },
  'tune-scatter': { name: 'Tight choke', description: 'A narrower fan reaches 30% farther.' },
  'tune-lance': { name: 'Phase lance', description: 'Pass through the first enemy and punch through shields.' },
  'tune-arc': { name: 'Storm coil', description: 'Chain to up to four additional enemies, with longer jumps.' },
  'tune-cryo': { name: 'Deep freeze', description: 'Each blast slows regular enemies for 3 seconds.' },
  'tune-disc': { name: 'Recall edge', description: 'The returning disc deals 3 damage per hit.' },
  'tune-mine': { name: 'Relay mines', description: 'A blast triggers nearby armed mines, even outside enemy range.' },
  'tune-prism': { name: 'Prism echo', description: 'The same lane fires a second time for 1 damage.' },
  'tune-foam': { name: 'Adhesive foam', description: 'Patches last a second longer and their slow clings for a second after each hit.' },
};

export function tuningFor(weapon: Weapon): WeaponTuning {
  return `tune-${weapon}`;
}

export const SUPPORT_WEAPONS = ['arc-beacon', 'gravity-well', 'shiver-darts'] as const;
type SupportWeapon = (typeof SUPPORT_WEAPONS)[number];
const SUPPORT_BRANCHES = { 'arc-beacon': 'live-wire', 'gravity-well': 'singularity', 'shiver-darts': 'rime-fan' } as const;

export function equippedSupport(upgrades: readonly Upgrade[]) {
  return SUPPORT_WEAPONS.find((weapon) => upgrades.includes(weapon));
}

const COMBO_UPGRADES: Partial<Record<SupportWeapon, Partial<Record<Weapon, ComboUpgrade>>>> = {
  'arc-beacon': { arc: 'crossfeed' },
  'gravity-well': { cryo: 'cold-trap', foam: 'cold-trap' },
  'shiver-darts': { scatter: 'brittle-shot', lance: 'brittle-shot' },
};

export function comboFor(weapon: Weapon, support?: SupportWeapon) {
  return support ? COMBO_UPGRADES[support]?.[weapon] : undefined;
}

export const UPGRADES: Record<Upgrade, { name: string; description: string }> = {
  ...WEAPON_TUNING,
  spread: { name: 'Forked shot', description: 'Fire two extra shots at an angle.' },
  quicken: { name: 'Rapid cycle', description: 'Fire 30% more often.' },
  'wide-pulse': { name: 'Wide pulse', description: 'Increase pulse radius by 40%.' },
  pierce: { name: 'Piercing spores', description: 'Each shot can hit two different enemies.' },
  feedback: { name: 'Feedback loop', description: 'Each hit recharges Pulse by 0.4 seconds.' },
  'pulse-guard': { name: 'Pulse guard', description: 'Pulse blocks one hit for the next four seconds.' },
  recover: { name: 'Field repair', description: 'Restore up to 30 health.' },
  capacitor: { name: 'Capacitor', description: 'Pulse recharges two seconds sooner.' },
  'emergency-pulse': { name: 'Emergency pulse', description: 'Recover 8 health when Pulse interrupts an attack.' },
  lightstep: { name: 'Lightstep', description: 'Move 15% faster.' },
  slipstream: { name: 'Slipstream', description: 'Dash recharges in four seconds.' },
  'field-magnet': { name: 'Field magnet', description: 'Collect cells from farther away.' },
  'salvage-shield': { name: 'Salvage shield', description: 'Collect a cell to block one hit in the next three seconds.' },
  'arc-beacon': { name: 'Arc Beacon', description: 'Pulse plants a beacon. It fires three chaining shocks after you deploy it.' },
  'gravity-well': { name: 'Gravity Well', description: 'Pulse pulls enemies towards a point ahead of you, then the well bursts.' },
  'shiver-darts': { name: 'Shiver Darts', description: 'Pulse also sends a long fan of slowing darts in your direction of movement.' },
  'live-wire': { name: 'Live Wire', description: 'The beacon sends out a fourth shock and each shock can reach four enemies.' },
  singularity: { name: 'Singularity', description: 'The well pulls harder in a wider area and deals 3 damage when it collapses.' },
  'rime-fan': { name: 'Rime Fan', description: 'The fan reaches farther and slows enemies for 2 seconds.' },
  crossfeed: { name: 'Crossfeed', description: 'Arc Coil hits inside your beacon’s range trigger a bonus shock at most once every half second.' },
  'cold-trap': { name: 'Cold Trap', description: 'Cryo Mortar and Foam Sprayer do 1 extra damage per hit to enemies caught in your active well.' },
  'brittle-shot': { name: 'Brittle Shot', description: 'Shiver Darts mark enemies. The first Scatter or Lance hit within 2 seconds deals 2 extra damage.' },
};
const SOLO_UPGRADES = ['capacitor', 'lightstep', 'field-magnet'] as const;
const BASE_UPGRADES = ['spread', 'quicken', 'wide-pulse', 'recover'] as const;
const SPECIALISATIONS: Partial<Record<Upgrade, Upgrade>> = {
  ...SUPPORT_BRANCHES,
  spread: 'pierce', quicken: 'feedback', 'wide-pulse': 'pulse-guard',
  capacitor: 'emergency-pulse', lightstep: 'slipstream', 'field-magnet': 'salvage-shield',
};

export function specialisationFor(upgrade: Upgrade): Upgrade | undefined {
  return SPECIALISATIONS[upgrade];
}

export function upgradeDescription(upgrade: Upgrade, weapon?: Weapon) {
  if (weapon === 'cryo' || weapon === 'mine') {
    if (upgrade === 'spread') return weapon === 'cryo' ? 'Lob two weaker shells to either side.' : 'Place two weaker mines to either side.';
    if (upgrade === 'pierce') return 'Increase each blast radius by 19.';
  }
  if (weapon === 'prism') {
    if (upgrade === 'spread') return 'Split the beam into three lanes. Each enemy takes one hit per volley.';
    if (upgrade === 'pierce') return 'Widen each beam by 28.';
  }
  if (weapon === 'foam') {
    if (upgrade === 'spread') return 'Coat a wider area with two extra patches of foam.';
    if (upgrade === 'pierce') return 'Increase the radius of each patch by 19.';
  }
  if (weapon === 'disc' && upgrade === 'pierce') return 'The disc can hit one more enemy on each leg.';
  return UPGRADES[upgrade].description;
}
const ELITE_BY_MAP = { microscope: 'lineweaver', thermal: 'bristleback', tidal: 'mirrorwing' } as const;
type Elite = (typeof ELITE_BY_MAP)[ArenaMap];
const SPECIALIST_BY_MAP = { microscope: 'burrower', thermal: 'cinderwing', tidal: 'tetherjaw' } as const;
type Specialist = (typeof SPECIALIST_BY_MAP)[ArenaMap];
type EnemyKind = 'drifter' | 'skitter' | 'capsule' | 'sentry' | 'bulwark' | 'needler' | 'medic' | 'ram' | 'skimmer' | Elite | Specialist | BossKind;
export function isBoss(kind: EnemyKind): kind is BossKind {
  return kind === 'colony' || kind === 'kiln' || kind === 'tideback';
}
type EnemyAttack =
  | { kind: 'charge' | 'dash' | 'beam' | 'brace' | 'fan'; heading: Point; time: number }
  | { kind: 'pulse' | 'snare'; target: Point; time: number }
  | { kind: 'reflect'; heading: Point; time: number; reflected?: boolean }
  | { kind: 'mend'; time: number }
  | { kind: 'ripple'; time: number; hit?: boolean }
  | { kind: 'leap' | 'burrow'; origin: Point; target: Point; time: number }
  | { kind: 'cinders'; points: Point[]; time: number }
  | { kind: 'tether'; heading: Point; time: number; caught?: Point };

export type Enemy = Point & {
  kind: EnemyKind;
  health: number;
  hit: number;
  attack?: EnemyAttack;
  cooldown?: number;
  frost?: number;
  brittleUntil?: number;
};

type Telegraph = { windup: number; time: number };
type SafeLane = { shape: 'gates'; axis: 'x' | 'y'; lane: number } & Telegraph;
type Surge = { shape: 'surge'; axis: 'x' | 'y'; gap: number; hit?: boolean } & Telegraph;
type Pools = { shape: 'pools'; centres: Point[] } & Telegraph;
export type Hazard = (Point & { shape: 'burst' | 'row' | 'column' } & Telegraph) | SafeLane | Surge | Pools;
export type ArenaRect = Point & { width: number; height: number };

export const THERMAL_VENTS: readonly ArenaRect[] = [
  { x: 110, y: 128, width: 158, height: 96 },
  { x: 526, y: 152, width: 182, height: 86 },
  { x: 314, y: 403, width: 190, height: 105 },
];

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
const QUICK_GROUP_COUNTS = [3, 4, 4];
const QUICK_RECIPE = WAVE_RECIPES.map((wave, index) => wave.slice(0, QUICK_GROUP_COUNTS[index]));
const MAX_ACTIVE_SECONDS: Record<RunLength, number> = { full: 330, quick: 180 };
export const TOTAL_ENEMIES = WAVE_RECIPES.flat(2).length + 1;
export const QUICK_TOTAL_ENEMIES = QUICK_RECIPE.flat(2).length + 1;
export const ENEMIES = {
  drifter: { radius: 19, health: 2, speed: 58, damage: 12, colour: '#99e6a3' },
  skitter: { radius: 15, health: 1, speed: 100, damage: 12, colour: '#ffd27c' },
  capsule: { radius: 25, health: 4, speed: 42, damage: 16, colour: '#bd9cfb' },
  sentry: { radius: 25, health: 3, speed: 53, damage: 12, colour: '#9bdcfb' },
  bulwark: { radius: 27, health: 5, speed: 46, damage: 18, colour: '#efb59f' },
  needler: { radius: 19, health: 2, speed: 67, damage: 11, colour: '#ffa3da' },
  medic: { radius: 20, health: 3, speed: 62, damage: 8, colour: '#a6ffdd' },
  ram: { radius: 26, health: 4, speed: 55, damage: 16, colour: '#ffd298' },
  skimmer: { radius: 21, health: 3, speed: 79, damage: 12, colour: '#b5c6ff' },
  lineweaver: { radius: 24, health: 5, speed: 70, damage: 12, colour: '#bbd6a4' },
  bristleback: { radius: 28, health: 7, speed: 61, damage: 17, colour: '#ff9061' },
  mirrorwing: { radius: 26, health: 6, speed: 76, damage: 13, colour: '#dfb8ff' },
  burrower: { radius: 24, health: 4, speed: 82, damage: 14, colour: '#d8c098' },
  cinderwing: { radius: 21, health: 4, speed: 77, damage: 11, colour: '#ff9c76' },
  tetherjaw: { radius: 23, health: 4, speed: 73, damage: 11, colour: '#8ce3e4' },
  tideback: { radius: 45, health: 68, speed: 40, damage: 18, colour: '#86e5ff' },
  colony: { radius: 43, health: 71, speed: 38, damage: 20, colour: '#78f3d6' },
  kiln: { radius: 43, health: 66, speed: 45, damage: 18, colour: '#ffab73' },
};

type Spore = Point & {
  velocity: Point; life: number; pierced?: Enemy | null;
  disc?: { turnAt: number; returning: boolean; hit: Enemy[] };
};
type Device = Point & { kind: 'cryo' | 'mine' | 'foam'; time: number; damage: number; radius: number };
type Prism = {
  origin: Point; headings: Point[]; time: number; range: number; radius: number; damage: number; echo?: boolean;
};
type TrialState = {
  kind: FieldTrial; time: number; progress: number; outcome: 'active' | 'cleared' | 'missed';
};
type EnemyShot = Point & { velocity: Point; life: number; reflected?: boolean };
type GroundZone = Point & { kind: 'snare' | 'bristle'; age: number };
type Cell = Point & { kind: 'repair' | 'charge'; life: number };
type Arc = { from: Point; to: Point; time: number };
type Impact = Point & { age: number; colour: string; radius?: number };
type SupportField = Point & { age: number; enhanced: boolean; radius: number } & (
  { kind: 'arc-beacon'; discharges: number; nextCrossfeed?: number } | { kind: 'gravity-well' } | { kind: 'shiver-darts'; heading: Point }
);

export type Arena = {
  phase: Phase;
  options: ArenaOptions;
  companion: Companion;
  upgrades: Upgrade[];
  shield: boolean;
  shieldCharge: number;
  shockwave: number;
  pulseCooldown: number;
  pulseEffect: (Point & { remaining: number; radius: number }) | null;
  pulseUsed: boolean;
  pulseGuard: number;
  ventHitCycle: number;
  researchAnswer: number | null;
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
  arcs?: Arc[];
  moving?: boolean;
  hazard: Hazard | null;
  devices?: Device[];
  prism?: Prism;
  trial?: TrialState;
  enemyShots?: EnemyShot[];
  zones?: GroundZone[];
  support?: SupportField;
  cells?: Cell[];
  dashCooldown?: number;
  dash?: Point & { remaining: number };
  heading?: Point;
};

export function newArena(
  phase: Phase = 'ready', companion: Companion = 'spore', options = DEFAULT_ARENA_OPTIONS,
): Arena {
  return {
    phase, options, companion, upgrades: [], shield: false, shieldCharge: 0, shockwave: 0,
    pulseCooldown: 0, pulseEffect: null, pulseUsed: false, pulseGuard: 0, ventHitCycle: -1, researchAnswer: null,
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

function fieldPoint(x: number, y: number, padding: number): Point {
  return { x: Math.max(padding, Math.min(WIDTH - padding, x)), y: Math.max(padding, Math.min(HEIGHT - padding, y)) };
}

export function isUnderground(enemy: Enemy) {
  return enemy.attack?.kind === 'burrow' && enemy.attack.time >= BURROW_WINDUP &&
    enemy.attack.time < BURROW_WINDUP + BURROW_TRAVEL;
}

function targetable(enemy: Enemy) {
  return enemy.health > 0 && !isUnderground(enemy);
}

function spawn(arena: Arena, kind: EnemyKind, index: number): Enemy {
  const thermal = arena.options.map === 'thermal';
  const angle = (arena.spawned * 2.4 + arena.wave + index * 1.91 + (thermal ? Math.PI / 2 : 0)) % (2 * Math.PI);
  if (arena.options.weapon !== undefined && arena.wave > 1 && index === 0) {
    if (arena.spawned % 4 === 1) kind = 'sentry';
    if (arena.wave === 3 && arena.spawned % 4 === 2) kind = 'bulwark';
  }
  if (arena.options.weapon !== undefined && arena.wave > 1 && index === 1) {
    if (arena.spawned % 4 === 2 && arena.wave === 2) kind = 'needler';
    if (arena.spawned % 4 === 3) kind = 'medic';
    if (arena.wave === 3 && arena.spawned % 4 === 1) kind = 'ram';
  }
  if (arena.options.difficulty === 'expert' && arena.wave === 3 && arena.spawned % 4 === 2 && index === 1) {
    kind = 'sentry';
  }
  if (thermal && arena.wave > 1 && index === 0 && kind === 'drifter' && arena.spawned % 2 === 0) {
    kind = 'capsule';
  }
  if (arena.options.map === 'tidal' && arena.wave > 1 && index === 2 && arena.spawned % 2 === 0) {
    kind = 'skimmer';
  }
  if (arena.options.weapon !== undefined && arena.wave === 3 && index === 2 &&
    (arena.spawned === 2 || arena.spawned === 7)) {
    kind = ELITE_BY_MAP[arena.options.map];
  }
  if (arena.options.weapon !== undefined && index === 0 &&
    ((arena.wave === 2 && arena.spawned === 3) || (arena.wave === 3 && (arena.spawned === 0 || arena.spawned === 5)))) {
    kind = SPECIALIST_BY_MAP[arena.options.map];
  }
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
  if (arena.protection > 0 || arena.dash) return;
  arena.protection = 0.75;
  if (arena.pulseGuard > 0) {
    arena.pulseGuard = 0;
    return;
  }
  if (arena.shield) {
    arena.shield = false;
    arena.shieldCharge = 0;
    if (arena.companion === 'bastion') {
      arena.shockwave = 0.35;
      for (const enemy of arena.enemies) {
        if (targetable(enemy) && distance(enemy, arena.player) <= 133) {
          enemy.health -= 3;
          enemy.hit = 0.2;
        }
      }
    }
    return;
  }
  arena.health = Math.max(0, arena.health - Math.round(damage * DIFFICULTIES[arena.options.difficulty ?? 'standard'].damage));
  if (arena.health === 0) arena.phase = 'lost';
}

function moveEnemy(arena: Arena, enemy: Enemy, dt: number) {
  const { player } = arena;
  const gap = distance(enemy, player);
  const { speed, radius } = ENEMIES[enemy.kind];
  const slow = (enemy.frost ?? 0) > arena.elapsed ? 0.4 : enemy.hit > 0 && !isBoss(enemy.kind) ? 0.62 : 1;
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
    } else if (attack.kind === 'beam') {
      if (before < SENTRY_WINDUP && attack.time >= SENTRY_WINDUP) {
        const x = player.x - enemy.x;
        const y = player.y - enemy.y;
        const forward = x * attack.heading.x + y * attack.heading.y;
        const across = Math.abs(y * attack.heading.x - x * attack.heading.y);
        if (forward >= 0 && forward <= SENTRY_BEAM_REACH && across <= SENTRY_BEAM_WIDTH + PLAYER_RADIUS) {
          hurt(arena, 20);
        }
      }
      if (attack.time >= SENTRY_WINDUP + 0.2) {
        enemy.attack = undefined;
        enemy.cooldown = 3.25;
      }
    } else if (attack.kind === 'fan') {
      if (before < NEEDLER_WINDUP && attack.time >= NEEDLER_WINDUP) {
        const angle = Math.atan2(attack.heading.y, attack.heading.x);
        arena.enemyShots ??= [];
        for (let offset = -1; offset <= 1; offset++) {
          const aim = angle + offset * 0.27;
          arena.enemyShots.push({ x: enemy.x, y: enemy.y, velocity: { x: Math.cos(aim), y: Math.sin(aim) }, life: 2.5 });
        }
      }
      if (attack.time >= NEEDLER_WINDUP + 0.17) {
        enemy.attack = undefined;
        enemy.cooldown = 3.5;
      }
    } else if (attack.kind === 'mend') {
      if (before < MEDIC_WINDUP && attack.time >= MEDIC_WINDUP) {
        for (const ally of arena.enemies) {
          if (ally.kind === 'medic' || ally.health <= 0 || distance(ally, enemy) > MEDIC_RANGE) continue;
          ally.health = Math.min(ENEMIES[ally.kind].health, ally.health + 2);
        }
      }
      if (attack.time >= MEDIC_WINDUP + 0.25) {
        enemy.attack = undefined;
        enemy.cooldown = 4.1;
      }
    } else if (attack.kind === 'leap') {
      const land = RAM_WINDUP + RAM_AIR_TIME;
      if (attack.time >= RAM_WINDUP) {
        const progress = Math.min(1, (attack.time - RAM_WINDUP) / RAM_AIR_TIME);
        enemy.x = attack.origin.x + (attack.target.x - attack.origin.x) * progress;
        enemy.y = attack.origin.y + (attack.target.y - attack.origin.y) * progress;
      }
      if (before < land && attack.time >= land && distance(player, attack.target) <= RAM_RADIUS + PLAYER_RADIUS) {
        hurt(arena, 24);
      }
      if (attack.time >= land + 0.2) {
        enemy.attack = undefined;
        enemy.cooldown = 4.2;
      }
    } else if (attack.kind === 'ripple') {
      if (attack.time >= SKIMMER_WINDUP && !attack.hit &&
        gap + PLAYER_RADIUS >= skimmerRippleRadius(before) && gap - PLAYER_RADIUS <= skimmerRippleRadius(attack.time)) {
        attack.hit = true;
        hurt(arena, 15);
      }
      if (attack.time >= SKIMMER_WINDUP + SKIMMER_SWEEP_TIME) {
        enemy.attack = undefined;
        enemy.cooldown = 3.7;
      }
    } else if (attack.kind === 'burrow') {
      const emerge = BURROW_WINDUP + BURROW_TRAVEL;
      const progress = Math.min(1, Math.max(0, (attack.time - BURROW_WINDUP) / BURROW_TRAVEL));
      enemy.x = attack.origin.x + (attack.target.x - attack.origin.x) * progress;
      enemy.y = attack.origin.y + (attack.target.y - attack.origin.y) * progress;
      if (before < emerge && attack.time >= emerge && distance(player, attack.target) <= BURROW_RADIUS + PLAYER_RADIUS) {
        hurt(arena, 21);
      }
      if (attack.time >= emerge + 0.25) {
        enemy.attack = undefined;
        enemy.cooldown = 3.7;
      }
    } else if (attack.kind === 'cinders') {
      for (const [index, point] of attack.points.entries()) {
        const strike = CINDER_WINDUP + index * CINDER_INTERVAL;
        if (before < strike && attack.time >= strike && distance(player, point) <= CINDER_RADIUS + PLAYER_RADIUS) {
          hurt(arena, 17);
        }
      }
      if (attack.time >= CINDER_WINDUP + (attack.points.length - 1) * CINDER_INTERVAL + 0.27) {
        enemy.attack = undefined;
        enemy.cooldown = 3.9;
      }
    } else if (attack.kind === 'tether') {
      if (before < TETHER_WINDUP && attack.time >= TETHER_WINDUP) {
        const x = player.x - enemy.x;
        const y = player.y - enemy.y;
        const along = x * attack.heading.x + y * attack.heading.y;
        const across = Math.abs(y * attack.heading.x - x * attack.heading.y);
        if (along >= 0 && along <= TETHER_REACH && across <= TETHER_HALF_WIDTH + PLAYER_RADIUS) {
          const canPull = !arena.dash && arena.protection <= 0 && !arena.shield && arena.pulseGuard <= 0;
          hurt(arena, 13);
          if (canPull && arena.health > 0) {
            const vector = direction(player, enemy);
            const travel = Math.max(0, Math.min(100, gap - radius - PLAYER_RADIUS - 6));
            Object.assign(player, fieldPoint(player.x + vector.x * travel, player.y + vector.y * travel, PLAYER_RADIUS));
            attack.caught = { ...player };
          }
        }
      }
      if (attack.time >= TETHER_WINDUP + 0.28) {
        enemy.attack = undefined;
        enemy.cooldown = 4.6;
      }
    } else if (attack.kind === 'snare' && attack.time >= SNARE_WINDUP) {
      arena.zones ??= [];
      arena.zones.push({ ...attack.target, kind: 'snare', age: 0 });
      enemy.attack = undefined;
      enemy.cooldown = 4.25;
    } else if (attack.kind === 'reflect' && attack.time >= REFLECT_WINDUP + 1.25) {
      enemy.attack = undefined;
      enemy.cooldown = 3.6;
    } else if (attack.kind === 'brace' && attack.time >= 1.15) {
      enemy.attack = undefined;
      enemy.cooldown = 2.6;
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
    if (enemy.kind === 'sentry' && gap <= 295) {
      enemy.attack = { kind: 'beam', heading: toward, time: 0 };
      return;
    }
    if (enemy.kind === 'needler' && gap <= 255) {
      enemy.attack = { kind: 'fan', heading: toward, time: 0 };
      return;
    }
    if (enemy.kind === 'medic' && arena.enemies.some((ally) => ally.kind !== 'medic' &&
      ally.health > 0 && ally.health < ENEMIES[ally.kind].health && distance(ally, enemy) <= MEDIC_RANGE)) {
      enemy.attack = { kind: 'mend', time: 0 };
      return;
    }
    if (enemy.kind === 'ram' && gap <= 250) {
      enemy.attack = { kind: 'leap', origin: { x: enemy.x, y: enemy.y }, target: { ...player }, time: 0 };
      return;
    }
    if (enemy.kind === 'skimmer' && gap <= 154) {
      enemy.attack = { kind: 'ripple', time: 0 };
      return;
    }
    if (enemy.kind === 'burrower' && gap <= 235) {
      enemy.attack = { kind: 'burrow', origin: { x: enemy.x, y: enemy.y },
        target: fieldPoint(player.x, player.y, radius), time: 0 };
      return;
    }
    if (enemy.kind === 'cinderwing' && gap <= 275) {
      const travel = arena.heading ?? toward;
      const next = fieldPoint(player.x + travel.x * 220, player.y + travel.y * 220, 25);
      const across = distance(player, next) >= 160 ? travel : { x: -travel.x, y: -travel.y };
      enemy.attack = { kind: 'cinders', points: [0, 106, 212].map((offset) =>
        fieldPoint(player.x + across.x * offset, player.y + across.y * offset, 25)), time: 0 };
      return;
    }
    if (enemy.kind === 'tetherjaw' && gap <= 280) {
      enemy.attack = { kind: 'tether', heading: toward, time: 0 };
      return;
    }
    if (enemy.kind === 'lineweaver' && gap <= 250) {
      enemy.attack = { kind: 'snare', target: { ...player }, time: 0 };
      return;
    }
    if (enemy.kind === 'mirrorwing' && gap <= 245) {
      enemy.attack = { kind: 'reflect', heading: toward, time: 0 };
      return;
    }
    if (enemy.kind === 'bulwark' && gap <= 220) {
      enemy.attack = { kind: 'brace', heading: toward, time: 0 };
      return;
    }
  }

  const speedScale = DIFFICULTIES[arena.options.difficulty ?? 'standard'].speed;
  const stop = enemy.kind === 'sentry' ? 205 : enemy.kind === 'needler' ? 145 :
    enemy.kind === 'medic' ? 110 : enemy.kind === 'lineweaver' ? 150 :
      enemy.kind === 'cinderwing' ? 176 : enemy.kind === 'tetherjaw' ? 154 : radius + PLAYER_RADIUS - 2;
  const travel = Math.min(speed * speedScale * slow * dt, Math.max(0, gap - stop));
  enemy.x += toward.x * travel;
  enemy.y += toward.y * travel;
}

export function skimmerRippleRadius(time: number) {
  return SKIMMER_REACH * Math.max(0, Math.min(1, (time - SKIMMER_WINDUP) / SKIMMER_SWEEP_TIME));
}

export function currentDirection(elapsed: number, channel: number) {
  return (Math.floor(elapsed / 6) + channel) % 2 === 0 ? 1 : -1;
}

export function activeVent(arena: Arena) {
  if (arena.options.map !== 'thermal' || arena.elapsed < 4) return null;
  const cycle = Math.floor((arena.elapsed - 4) / 7);
  const time = (arena.elapsed - 4) % 7;
  if (time >= 2.55) return null;
  return { cycle, index: cycle % THERMAL_VENTS.length, firing: time >= 1.35, progress: Math.min(1, time / 1.35) };
}

export function bossMaxHealth(arena: Arena) {
  const health = ENEMIES[ARENA_MAPS[arena.options.map].boss].health;
  return arena.options.length === 'quick' ? Math.round(health * 0.76) : health;
}

export function heatGateRegions(hazard: SafeLane): ArenaRect[] {
  const width = hazard.axis === 'x' ? WIDTH : HEIGHT;
  return [0, 1, 2].filter((lane) => lane !== hazard.lane).map((lane) => hazard.axis === 'x'
    ? { x: lane * width / 3, y: 0, width: width / 3, height: HEIGHT }
    : { x: 0, y: lane * width / 3, width: WIDTH, height: width / 3 });
}

export function surgeRegions(hazard: Surge, previousTime = hazard.time): ArenaRect[] {
  const horizontal = hazard.axis === 'y';
  const travel = horizontal ? HEIGHT : WIDTH;
  const cross = horizontal ? WIDTH : HEIGHT;
  const front = (time: number) =>
    Math.min(1, Math.max(0, (time - hazard.windup) / SURGE_DURATION)) * travel;
  const start = front(previousTime) - SURGE_HALF_WIDTH;
  const end = front(hazard.time) + SURGE_HALF_WIDTH;
  return [[0, hazard.gap - SURGE_GAP], [hazard.gap + SURGE_GAP, cross]]
    .map(([from, to]) => horizontal
      ? { x: from, y: start, width: to - from, height: end - start }
      : { x: start, y: from, width: end - start, height: to - from });
}

function covers(point: Point, region: ArenaRect) {
  return point.x >= region.x && point.x < region.x + region.width &&
    point.y >= region.y && point.y < region.y + region.height;
}

function updateBoss(arena: Arena, dt: number) {
  if (arena.hazard) {
    const hazard = arena.hazard;
    const oldTime = hazard.time;
    hazard.time += dt;
    if (hazard.shape === 'surge') {
      if (hazard.time >= hazard.windup && !hazard.hit &&
        surgeRegions(hazard, oldTime).some((region) => covers(arena.player, region))) {
        hazard.hit = true;
        hurt(arena, 25);
      }
      if (hazard.time >= hazard.windup + SURGE_DURATION) arena.hazard = null;
    } else if (hazard.shape === 'pools') {
      if (oldTime < hazard.windup && hazard.time >= hazard.windup &&
        hazard.centres.some((centre) => distance(arena.player, centre) <= POOL_RADIUS + PLAYER_RADIUS)) {
        hurt(arena, 22);
      }
      if (hazard.time >= hazard.windup + 0.24) arena.hazard = null;
    } else {
      if (oldTime < hazard.windup && hazard.time >= hazard.windup) {
        const hit = hazard.shape === 'gates'
          ? heatGateRegions(hazard).some((region) => covers(arena.player, region))
          : hazard.shape === 'burst'
            ? distance(arena.player, hazard) <= BURST_RADIUS + PLAYER_RADIUS
            : hazard.shape === 'row'
              ? Math.abs(arena.player.y - hazard.y) <= SWEEP_HALF_WIDTH + PLAYER_RADIUS
              : Math.abs(arena.player.x - hazard.x) <= SWEEP_HALF_WIDTH + PLAYER_RADIUS;
        if (hit) hurt(arena, hazard.shape === 'burst' ? 24 : 30);
      }
      if (hazard.time >= hazard.windup + 0.24) arena.hazard = null;
    }
  }

  arena.bossAttackTime -= dt;
  if (arena.bossAttackTime > 0 || arena.hazard) return;
  const boss = arena.enemies[0];
  if (!boss || boss.health <= 0 || !isBoss(boss.kind)) return;
  const enraged = boss.health <= bossMaxHealth(arena) / 2;
  if (boss.kind === 'tideback') {
    if (arena.bossPattern % 2 === 0) {
      const axis = arena.bossPattern % 4 === 0 ? 'y' : 'x';
      const cross = axis === 'y' ? WIDTH : HEIGHT;
      const position = axis === 'y' ? arena.player.x : arena.player.y;
      const gap = cross * (position > cross / 2 ? 0.39 : 0.61);
      arena.hazard = { shape: 'surge', axis, gap, time: 0, windup: enraged ? 1.1 : 1.45 };
      arena.bossAttackTime = enraged ? 4.25 : 4.8;
    } else {
      const x = Math.max(75, Math.min(WIDTH - 75, arena.player.x));
      const y = Math.max(75, Math.min(HEIGHT - 75, arena.player.y));
      const side = x > WIDTH / 2 ? -1 : 1;
      const vertical = y > HEIGHT / 2 ? -1 : 1;
      const centres = [{ x, y }, { x: x + side * 172, y }, { x, y: y + vertical * 172 }];
      arena.hazard = { shape: 'pools', centres, time: 0, windup: enraged ? 0.86 : 1.13 };
      arena.bossAttackTime = enraged ? 3 : 3.75;
    }
  } else if (boss.kind === 'kiln') {
    // Alternate gate sweeps on both axes, with an adjacent escape lane.
    // Leave time to read the cue even from the far edge of the current lane.
    const axis = arena.bossPattern % 2 === 0 ? 'x' : 'y';
    const lane = Math.floor(arena.player[axis] * 3 / (axis === 'x' ? WIDTH : HEIGHT));
    const safe = lane === 1 ? (arena.bossPattern % 4 < 2 ? 0 : 2) : 1;
    arena.hazard = { shape: 'gates', axis, lane: safe, time: 0, windup: enraged ? 1.65 : 1.95 };
    arena.bossAttackTime = enraged ? 3.6 : 4.5;
  } else {
    const shape = (['burst', 'row', 'burst', 'column'] as const)[arena.bossPattern % 4];
    arena.hazard = { ...arena.player, shape, time: 0, windup: enraged ? 0.92 : 1.2 };
    arena.bossAttackTime = enraged ? 2.6 : 3.5;
  }
  arena.bossPattern++;
}

function fireAtNearest(arena: Arena, dt: number) {
  arena.attackTime = Math.max(0, arena.attackTime - dt);
  if (arena.attackTime > 0 || arena.prism) return;
  const origin = companionPosition(arena);
  const weaponId = arena.options.weapon;
  const weapon = WEAPONS[weaponId ?? 'spore'];
  const sporeling = arena.companion === 'spore';
  const choke = arena.upgrades.includes('tune-scatter');
  const reach = weapon.range * (sporeling ? 1 : 0.61) * (choke ? 1.3 : 1);
  let range = reach;
  let target: Enemy | undefined;
  for (const enemy of arena.enemies) {
    const gap = distance(origin, enemy);
    if (targetable(enemy) && gap < range) {
      range = gap;
      target = enemy;
    }
  }
  if (!target) return;
  const aim = direction(origin, target);
  const spread = weapon.spread + arena.upgrades.filter((upgrade) => upgrade === 'spread').length;
  const angle = Math.atan2(aim.y, aim.x);
  const piercing = arena.upgrades.includes('pierce');
  if (weaponId === 'prism') {
    arena.prism = {
      origin, headings: [], time: 0, range: reach, echo: arena.upgrades.includes('tune-prism'),
      radius: weapon.radius + (piercing ? 14 : 0), damage: weapon.damage,
    };
  }
  for (let offset = -spread; offset <= spread; offset++) {
    const directionAngle = angle + offset * (choke ? 0.14 : 0.23);
    const velocity = { x: Math.cos(directionAngle), y: Math.sin(directionAngle) };
    if (arena.prism && weaponId === 'prism') {
      arena.prism.headings.push(velocity);
    } else if (weaponId === 'cryo' || weaponId === 'mine' || weaponId === 'foam') {
      const kind = weaponId;
      const separation = kind === 'cryo' ? 118 : kind === 'foam' ? 96 : 60;
      const dropDistance = Math.min(76, distance(arena.player, target) * 0.42);
      const centre = kind !== 'mine' ? target : {
        x: arena.player.x + aim.x * dropDistance, y: arena.player.y + aim.y * dropDistance,
      };
      const x = Math.max(12, Math.min(WIDTH - 12, centre.x + (-aim.y * separation * offset)));
      const y = Math.max(12, Math.min(HEIGHT - 12, centre.y + (aim.x * separation * offset)));
      arena.devices ??= [];
      if (arena.devices.length >= 9) arena.devices.shift();
      arena.devices.push({
        x, y, kind, time: kind === 'cryo' ? 0.46 : kind === 'mine' ? 5.5 : arena.upgrades.includes('tune-foam') ? 2.65 : 1.65,
        damage: offset ? 1 : weapon.damage, radius: weapon.radius + (piercing ? 19 : 0),
      });
    } else {
      const life = arena.options.weapon === undefined
        ? (sporeling ? 0.7 : 0.36)
        : (reach + 34) / weapon.speed;
      if (arena.options.weapon === 'disc') {
        arena.spores.push({ ...origin, velocity, life: 2.15, disc: { turnAt: 2.15 - life, returning: false, hit: [] } });
      } else arena.spores.push({ ...origin, velocity, life });
    }
  }
  const rapid = arena.upgrades.filter((upgrade) => upgrade === 'quicken').length;
  arena.attackTime = weapon.gap * (sporeling ? 1 : 0.37 / 0.48) / (1 + 0.3 * rapid);
}

function hitByShot(arena: Arena, enemy: Enemy, damage: number) {
  enemy.health -= damage;
  if (arena.upgrades.includes('feedback')) arena.pulseCooldown = Math.max(0, arena.pulseCooldown - 0.4);
  enemy.hit = Math.max(enemy.hit, arena.companion === 'spore' ? 0.35 : 0.12);
  if (arena.companion !== 'spore' && !arena.shield && distance(enemy, arena.player) <= 155) {
    arena.shieldCharge++;
    if (arena.shieldCharge >= 5) arena.shield = true;
  }
  arena.impacts.push({ x: enemy.x, y: enemy.y, age: 0, colour: ENEMIES[enemy.kind].colour });
}

function blocksShot(enemy: Enemy, from: Point) {
  const attack = enemy.attack;
  if (attack?.kind !== 'brace' && !(attack?.kind === 'reflect' && attack.time >= REFLECT_WINDUP)) return false;
  const incoming = direction(enemy, from);
  return incoming.x * attack.heading.x + incoming.y * attack.heading.y > 0.32;
}

function chainArc(arena: Arena, first: Enemy, jumps: number, reach: number) {
  let previous = first;
  const hit = new Set([first]);
  for (let jump = 0; jump < jumps; jump++) {
    let next: Enemy | undefined;
    let gap = reach;
    for (const enemy of arena.enemies) {
      if (!targetable(enemy) || hit.has(enemy) || blocksShot(enemy, previous)) continue;
      const distanceFromPrevious = distance(enemy, previous);
      if (distanceFromPrevious < gap) {
        gap = distanceFromPrevious;
        next = enemy;
      }
    }
    if (!next) return;
    arena.arcs ??= [];
    arena.arcs.push({ from: { x: previous.x, y: previous.y }, to: { x: next.x, y: next.y }, time: 0.15 });
    hitByShot(arena, next, 1);
    hit.add(next);
    previous = next;
  }
}

function advanceSpores(arena: Arena, dt: number) {
  const weapon = WEAPONS[arena.options.weapon ?? 'spore'];
  const phaseLance = arena.upgrades.includes('tune-lance');
  const canPierce = phaseLance || arena.upgrades.includes('pierce');
  arena.spores = arena.spores.filter((spore) => {
    spore.life -= dt;
    if (spore.life <= 0) return false;
    const from = { x: spore.x, y: spore.y };
    const disc = spore.disc;
    if (disc) {
      if (!disc.returning && spore.life <= disc.turnAt) {
        disc.returning = true;
        disc.hit = [];
      }
      if (disc.returning) {
        if (distance(spore, arena.player) <= 19) return false;
        spore.velocity = direction(spore, arena.player);
      }
    }
    spore.x += spore.velocity.x * weapon.speed * dt;
    spore.y += spore.velocity.y * weapon.speed * dt;
    if (disc && disc.hit.length >= (arena.upgrades.includes('pierce') ? 3 : 2)) return true;
    const enemy = arena.enemies.find((candidate) =>
      candidate !== spore.pierced && !disc?.hit.includes(candidate) && targetable(candidate) &&
      distance(candidate, spore) <= ENEMIES[candidate.kind].radius + weapon.radius);
    if (!enemy) return true;
    if (!phaseLance && blocksShot(enemy, from)) {
      const attack = enemy.attack;
      if (attack?.kind === 'reflect' && !attack.reflected) {
        attack.reflected = true;
        const dot = attack.heading.x * spore.velocity.x + attack.heading.y * spore.velocity.y;
        const velocity = { x: spore.velocity.x - 2 * dot * attack.heading.x,
          y: spore.velocity.y - 2 * dot * attack.heading.y };
        arena.enemyShots ??= [];
        arena.enemyShots.push({ x: spore.x, y: spore.y, velocity, life: 2, reflected: true });
      }
      arena.impacts.push({ x: spore.x, y: spore.y, age: 0, colour: '#efb59f' });
      if (disc) { disc.hit.push(enemy); return true; }
      return false;
    }
    const damage = disc?.returning && arena.upgrades.includes('tune-disc') ? 3 : weapon.damage;
    const brittle = (enemy.brittleUntil ?? 0) > arena.elapsed;
    if (brittle) enemy.brittleUntil = undefined;
    hitByShot(arena, enemy, damage + (brittle ? 2 : 0));
    if (disc) { disc.hit.push(enemy); return true; }
    if (arena.options.weapon === 'arc' && spore.pierced === undefined) {
      const storm = arena.upgrades.includes('tune-arc');
      chainArc(arena, enemy, storm ? 4 : 2, storm ? 128 : 104);
      const beacon = arena.support;
      if (beacon?.kind === 'arc-beacon' && arena.upgrades.includes('crossfeed') &&
        beacon.age >= (beacon.nextCrossfeed ?? 0) && distance(beacon, enemy) <= beacon.radius) {
        beacon.nextCrossfeed = beacon.age + 0.5;
        fireBeaconAt(arena, beacon, enemy, 1);
      }
    }
    if (spore.pierced === undefined && arena.upgrades.includes('tune-spore')) {
      arena.impacts.push({ x: enemy.x, y: enemy.y, age: 0, colour: weapon.colour, radius: 52 });
      for (const neighbour of arena.enemies) {
        if (neighbour !== enemy && targetable(neighbour) && distance(enemy, neighbour) <= 52) hitByShot(arena, neighbour, 1);
      }
    }
    if (spore.pierced === undefined && canPierce) {
      spore.pierced = enemy;
      return true;
    }
    return false;
  });
}

function advancePrism(arena: Arena, dt: number) {
  const beam = arena.prism;
  if (!beam) return;
  const before = beam.time;
  beam.time += dt;
  const first = before < PRISM_WINDUP && beam.time >= PRISM_WINDUP;
  const repeatAt = PRISM_WINDUP + PRISM_ECHO_DELAY;
  const repeat = beam.echo && before < repeatAt && beam.time >= repeatAt;
  if (first || repeat) {
    for (const enemy of arena.enemies) {
      if (!targetable(enemy) || blocksShot(enemy, beam.origin)) continue;
      const x = enemy.x - beam.origin.x;
      const y = enemy.y - beam.origin.y;
      const radius = ENEMIES[enemy.kind].radius;
      if (beam.headings.some((heading) => {
        const forward = x * heading.x + y * heading.y;
        return forward >= 0 && forward <= beam.range + radius &&
          Math.abs(y * heading.x - x * heading.y) <= beam.radius + radius;
      })) hitByShot(arena, enemy, (first ? beam.damage : 0) + (repeat ? 1 : 0));
    }
  }
  if (beam.time >= (beam.echo ? repeatAt : PRISM_WINDUP) + 0.17) arena.prism = undefined;
}

function relayChain(arena: Arena, devices: Device[], dt: number) {
  const armed = devices.filter((device) => device.kind === 'mine' && device.time - dt > 0 &&
    device.time - dt <= MINE_ARMED_TIME);
  const triggered = new Set(armed.filter((mine) =>
    arena.enemies.some((enemy) => targetable(enemy) && distance(enemy, mine) <= mine.radius)));
  // Newly triggered mines relay in the same frame, including later links in the chain.
  for (const mine of triggered) {
    for (const neighbour of armed) {
      if (distance(mine, neighbour) <= RELAY_RANGE) triggered.add(neighbour);
    }
  }
  return triggered;
}

function coldTrapBonus(arena: Arena, enemy: Enemy) {
  const well = arena.support;
  return well?.kind === 'gravity-well' && well.age < WELL_DURATION &&
    arena.upgrades.includes('cold-trap') && distance(well, enemy) <= well.radius ? 1 : 0;
}

function advanceDevices(arena: Arena, dt: number) {
  if (!arena.devices) return;
  const relay = arena.upgrades.includes('tune-mine') ? relayChain(arena, arena.devices, dt) : undefined;
  const freeze = arena.upgrades.includes('tune-cryo');
  const adhesive = arena.upgrades.includes('tune-foam');
  arena.devices = arena.devices.filter((device) => {
    const before = device.time;
    device.time -= dt;
    if (device.kind === 'foam') {
      if (device.time <= 0) return false;
      if (Math.floor(device.time * 2) < Math.floor(before * 2)) {
        for (const enemy of arena.enemies) {
          if (!targetable(enemy) || distance(enemy, device) > device.radius) continue;
          hitByShot(arena, enemy, device.damage + coldTrapBonus(arena, enemy));
          if (!isBoss(enemy.kind)) enemy.hit = Math.max(enemy.hit, adhesive ? 1 : 0.5);
        }
      }
      return true;
    }
    if (device.kind === 'cryo' && device.time > 0) return true;
    if (device.kind === 'mine') {
      if (device.time <= 0) return false;
      if (device.time > MINE_ARMED_TIME || !(relay ? relay.has(device) : arena.enemies.some((enemy) =>
        targetable(enemy) && distance(enemy, device) <= device.radius))) return true;
    }
    const cryo = device.kind === 'cryo';
    arena.impacts.push({ x: device.x, y: device.y, age: 0, colour: WEAPONS[device.kind].colour,
      radius: device.radius });
    for (const enemy of arena.enemies) {
      if (!targetable(enemy) || distance(enemy, device) > device.radius) continue;
      hitByShot(arena, enemy, device.damage + (cryo ? coldTrapBonus(arena, enemy) : 0));
      if (cryo && !isBoss(enemy.kind)) {
        enemy.hit = Math.max(enemy.hit, 1.6);
        if (freeze) enemy.frost = arena.elapsed + 3;
      }
    }
    return false;
  });
}

function advanceEnemyShots(arena: Arena, dt: number) {
  if (!arena.enemyShots) return;
  arena.enemyShots = arena.enemyShots.filter((shot) => {
    shot.life -= dt;
    if (shot.life <= 0) return false;
    shot.x += shot.velocity.x * 238 * dt;
    shot.y += shot.velocity.y * 238 * dt;
    if (distance(shot, arena.player) <= PLAYER_RADIUS + 5) {
      hurt(arena, shot.reflected ? 15 : 12);
      return false;
    }
    return shot.x >= 0 && shot.x <= WIDTH && shot.y >= 0 && shot.y <= HEIGHT;
  });
}

function advanceZones(arena: Arena, dt: number) {
  if (!arena.zones) return;
  arena.zones = arena.zones.filter((zone) => {
    const before = zone.age;
    zone.age += dt;
    if (zone.kind === 'snare') return zone.age < 3;
    if (before < BRISTLE_DELAY && zone.age >= BRISTLE_DELAY && distance(arena.player, zone) <= BRISTLE_RADIUS + PLAYER_RADIUS) {
      hurt(arena, 24);
    }
    return zone.age < BRISTLE_DELAY + 0.28;
  });
}

function advanceCells(arena: Arena, dt: number) {
  if (!arena.cells) return;
  const range = arena.upgrades.includes('field-magnet') ? 72 : 34;
  arena.cells = arena.cells.filter((cell) => {
    cell.life -= dt;
    if (cell.life <= 0) return false;
    if (distance(cell, arena.player) > range) return true;
    if (cell.kind === 'repair') arena.health = Math.min(MAX_HEALTH, arena.health + 12);
    else {
      arena.pulseCooldown = Math.max(0, arena.pulseCooldown - 4);
      arena.dashCooldown = Math.max(0, (arena.dashCooldown ?? 0) - 2);
    }
    if (arena.upgrades.includes('salvage-shield')) arena.pulseGuard = Math.max(arena.pulseGuard, 3);
    return false;
  });
}

export function activateDash(arena: Arena, movement: Point): boolean {
  if (arena.phase !== 'playing' || arena.options.weapon === undefined || (arena.dashCooldown ?? 0) > 0) return false;
  const vector = movement.x || movement.y ? direction({ x: 0, y: 0 }, movement) : arena.heading ?? { x: arena.facing, y: 0 };
  arena.dash = { ...vector, remaining: DASH_TIME };
  arena.dashCooldown = arena.upgrades.includes('slipstream') ? 4 : 7;
  return true;
}

export function pulseRadius(arena: Arena) {
  return COMPANION_PULSE_RADIUS * (arena.upgrades.includes('wide-pulse') ? 1.4 : 1);
}

function deploySupport(arena: Arena, movement?: Point) {
  const kind = equippedSupport(arena.upgrades);
  if (!kind) return;
  const heading = movement?.x || movement?.y ? direction({ x: 0, y: 0 }, movement)
    : arena.heading ?? { x: arena.facing, y: 0 };
  const enhanced = arena.upgrades.includes(SUPPORT_BRANCHES[kind]);
  if (kind === 'arc-beacon') {
    arena.support = { ...arena.player, kind, enhanced, radius: 170, age: 0, discharges: 0 };
  } else if (kind === 'gravity-well') {
    const point = fieldPoint(arena.player.x + heading.x * 110, arena.player.y + heading.y * 110, 28);
    arena.support = { ...point, kind, enhanced, radius: enhanced ? 163 : 132, age: 0 };
  } else {
    const radius = enhanced ? 372 : 286;
    arena.support = { ...arena.player, kind, enhanced, radius, age: 0, heading };
    for (const enemy of arena.enemies) {
      if (!targetable(enemy) || blocksShot(enemy, arena.player)) continue;
      const x = enemy.x - arena.player.x;
      const y = enemy.y - arena.player.y;
      const reach = x * heading.x + y * heading.y;
      const spread = Math.abs(y * heading.x - x * heading.y);
      const margin = ENEMIES[enemy.kind].radius;
      if (reach < 0 || reach > radius + margin || spread > reach * DART_FAN + margin) continue;
      hitByShot(arena, enemy, enhanced ? 3 : 2);
      if (arena.upgrades.includes('brittle-shot')) enemy.brittleUntil = arena.elapsed + 2;
      if (!isBoss(enemy.kind)) {
        enemy.hit = Math.max(enemy.hit, 0.95);
        if (enhanced) enemy.frost = Math.max(enemy.frost ?? 0, arena.elapsed + 2);
      }
    }
  }
}

function fireBeaconAt(arena: Arena, beacon: Point, target: Enemy, jumps: number) {
  arena.arcs ??= [];
  arena.arcs.push({ from: { x: beacon.x, y: beacon.y }, to: { x: target.x, y: target.y }, time: 0.15 });
  if (target.health > 0) hitByShot(arena, target, 1);
  chainArc(arena, target, jumps, 100);
}

function advanceSupport(arena: Arena, dt: number) {
  const field = arena.support;
  if (!field) return;
  const before = field.age;
  field.age += dt;
  if (field.kind === 'shiver-darts') {
    if (field.age >= 0.28) arena.support = undefined;
    return;
  }
  if (field.kind === 'arc-beacon') {
    const discharges = field.enhanced ? 4 : 3;
    const next = 0.24 + field.discharges * BEACON_INTERVAL;
    if (field.discharges < discharges && field.age >= next) {
      field.discharges++;
      let target: Enemy | undefined;
      let reach = field.radius;
      for (const enemy of arena.enemies) {
        const gap = distance(enemy, field);
        if (targetable(enemy) && gap <= reach && !blocksShot(enemy, field)) {
          reach = gap;
          target = enemy;
        }
      }
      if (target) fireBeaconAt(arena, field, target, field.enhanced ? 3 : 1);
    }
    if (field.discharges === discharges && field.age >= 0.6 + (discharges - 1) * BEACON_INTERVAL) arena.support = undefined;
    return;
  }
  for (const enemy of arena.enemies) {
    const gap = distance(enemy, field);
    if (!targetable(enemy) || gap > field.radius) continue;
    if (before < WELL_DURATION && field.age >= WELL_DURATION) hitByShot(arena, enemy, field.enhanced ? 3 : 1);
    if (before >= WELL_DURATION || isBoss(enemy.kind) || enemy.attack || gap <= 9) continue;
    const toward = direction(enemy, field);
    const speed = field.enhanced ? 142 : 98;
    const travel = Math.min(gap, speed * Math.min(dt, WELL_DURATION - before));
    Object.assign(enemy, fieldPoint(enemy.x + toward.x * travel, enemy.y + toward.y * travel, ENEMIES[enemy.kind].radius));
  }
  if (field.age >= WELL_DURATION + 0.29) arena.support = undefined;
}

export function activatePulse(arena: Arena, movement?: Point): boolean {
  if (arena.phase !== 'playing' || arena.pulseCooldown > 0) return false;

  arena.pulseCooldown = COMPANION_PULSE_COOLDOWN - (arena.upgrades.includes('capacitor') ? 2 : 0);
  arena.pulseUsed = true;
  const radius = pulseRadius(arena);
  arena.pulseEffect = { ...arena.player, remaining: COMPANION_PULSE_ANIMATION, radius };
  if (arena.upgrades.includes('pulse-guard')) arena.pulseGuard = 4;
  let interrupted = false;
  for (const enemy of arena.enemies) {
    if (!targetable(enemy) || distance(enemy, arena.player) > radius) continue;

    enemy.health -= isBoss(enemy.kind) ? 1 : 2;
    enemy.hit = Math.max(enemy.hit, 0.35);
    if (!isBoss(enemy.kind) && enemy.attack) {
      interrupted = true;
      enemy.attack = undefined;
      enemy.cooldown = 2;
    }
    arena.impacts.push({ x: enemy.x, y: enemy.y, age: 0, colour: COMPANIONS[arena.companion].colour });
  }
  deploySupport(arena, movement);
  if (interrupted && arena.upgrades.includes('emergency-pulse')) arena.health = Math.min(MAX_HEALTH, arena.health + 8);
  return true;
}

export const SAMPLE_PADS: readonly Point[] = [{ x: 195, y: 203 }, { x: 645, y: 410 }];
export const SURVEY_ZONE: Point = { x: 420, y: 283 };
export const SAMPLE_RADIUS = 32;
export const SURVEY_RADIUS = 80;
export const SURVEY_SECONDS = 6;

function advanceTrial(arena: Arena, dt: number) {
  const trial = arena.trial;
  if (!trial || trial.outcome !== 'active') return;
  trial.time = Math.max(0, trial.time - dt);
  if (trial.kind === 'sample') {
    if (distance(SAMPLE_PADS[trial.progress], arena.player) <= SAMPLE_RADIUS) trial.progress++;
  } else if (distance(SURVEY_ZONE, arena.player) <= SURVEY_RADIUS) {
    trial.progress = Math.min(SURVEY_SECONDS, trial.progress + dt);
  }
  if (trial.progress >= (trial.kind === 'sample' ? SAMPLE_PADS.length : SURVEY_SECONDS)) {
    trial.outcome = 'cleared';
    arena.health = Math.min(MAX_HEALTH, arena.health + 18);
    arena.pulseCooldown = 0;
    arena.dashCooldown = 0;
  } else if (trial.time === 0) trial.outcome = 'missed';
}

export function stepArena(arena: Arena, dt: number, movement: Point) {
  if (arena.phase !== 'playing') return;
  arena.elapsed += dt;
  if (arena.elapsed >= MAX_ACTIVE_SECONDS[arena.options.length]) {
    arena.phase = 'lost';
    return;
  }
  arena.waveTime += dt;
  arena.shockwave = Math.max(0, arena.shockwave - dt);
  arena.pulseCooldown = Math.max(0, arena.pulseCooldown - dt);
  arena.pulseGuard = Math.max(0, arena.pulseGuard - dt);
  if (arena.pulseEffect) {
    arena.pulseEffect.remaining -= dt;
    if (arena.pulseEffect.remaining <= 0) arena.pulseEffect = null;
  }
  arena.protection = Math.max(0, arena.protection - dt);
  const player = arena.player;
  const dash = arena.dash;
  if (arena.dashCooldown) arena.dashCooldown = Math.max(0, arena.dashCooldown - dt);
  const vector = dash ?? movement;
  const snared = !dash && arena.zones?.some((zone) => zone.kind === 'snare' && distance(player, zone) <= SNARE_RADIUS);
  const speed = dash ? 640 : (arena.upgrades.includes('lightstep') ? 242 : 210) * (snared ? 0.55 : 1);
  const moveTime = dash ? Math.min(dt, dash.remaining) : dt;
  const channel = !dash && arena.options.map === 'tidal'
    ? TIDAL_CHANNELS.findIndex((y) => Math.abs(player.y - y) <= CHANNEL_HALF_WIDTH) : -1;
  const current = channel < 0 ? 0 : 65 * currentDirection(arena.elapsed, channel);
  player.x = Math.max(PLAYER_RADIUS, Math.min(WIDTH - PLAYER_RADIUS, player.x + (vector.x * speed + current) * moveTime));
  player.y = Math.max(PLAYER_RADIUS, Math.min(HEIGHT - PLAYER_RADIUS, player.y + vector.y * speed * moveTime));
  arena.moving = vector.x !== 0 || vector.y !== 0;
  if (arena.moving && !dash) arena.heading = vector;
  if (arena.arcs) arena.arcs = arena.arcs.filter((arc) => (arc.time -= dt) > 0);
  if (vector.x) arena.facing = Math.sign(vector.x);
  advanceTrial(arena, dt);
  advanceCells(arena, dt);
  advanceEnemyShots(arena, dt);
  advanceZones(arena, dt);

  const vent = activeVent(arena);
  if (vent?.firing && vent.cycle !== arena.ventHitCycle && covers(player, THERMAL_VENTS[vent.index])) {
    arena.ventHitCycle = vent.cycle;
    hurt(arena, 10);
  }
  if (arena.health === 0) return;

  const quick = arena.options.length === 'quick';
  const recipe = (quick ? QUICK_RECIPE : WAVE_RECIPES)[arena.wave - 1];
  if (recipe && arena.spawned < recipe.length && arena.waveTime >= arena.nextSpawn) {
    const group = recipe[arena.spawned];
    arena.enemies.push(...group.map((kind, index) => spawn(arena, kind, index)));
    arena.spawned++;
    const openingTime = arena.wave === 1 ? OPENING_GROUP_TIMES[arena.spawned] : undefined;
    arena.nextSpawn = openingTime ?? arena.nextSpawn + (quick ? 5 : 8);
  }
  if (!recipe && arena.spawned === 0 && arena.waveTime >= 1.5) {
    const kind = ARENA_MAPS[arena.options.map].boss;
    arena.enemies.push({ x: WIDTH / 2, y: 104, kind, health: bossMaxHealth(arena), hit: 0 });
    arena.bossAttackTime = 2;
    arena.spawned = 1;
  }

  for (const enemy of arena.enemies) {
    if (arena.phase !== 'playing') return;
    if (enemy.health <= 0) continue;
    moveEnemy(arena, enemy, dt);
    if (enemy.health <= 0) continue;
    const { radius, damage } = ENEMIES[enemy.kind];
    if (enemy.attack?.kind !== 'leap' && enemy.attack?.kind !== 'burrow' && distance(enemy, player) < radius + PLAYER_RADIUS) hurt(arena, damage);
  }
  if (arena.health === 0) return;
  if (!recipe && arena.spawned > 0) updateBoss(arena, dt);
  if (arena.health === 0) return;
  if (dash) {
    dash.remaining -= dt;
    if (dash.remaining <= 0) arena.dash = undefined;
  }

  advanceSupport(arena, dt);
  fireAtNearest(arena, dt);
  advanceSpores(arena, dt);
  advancePrism(arena, dt);
  advanceDevices(arena, dt);
  arena.enemies = arena.enemies.filter((enemy) => {
    if (enemy.health > 0) return true;
    arena.defeated++;
    if (enemy.kind === 'bristleback') {
      arena.zones ??= [];
      arena.zones.push({ x: enemy.x, y: enemy.y, kind: 'bristle', age: 0 });
    }
    if (arena.options.weapon !== undefined && arena.defeated % 4 === 0 && !isBoss(enemy.kind)) {
      arena.cells ??= [];
      arena.cells.push({ x: enemy.x, y: enemy.y, kind: arena.defeated % 8 === 0 ? 'charge' : 'repair', life: 12 });
    }
    return false;
  });
  arena.impacts = arena.impacts.filter((impact) => {
    impact.age += dt;
    return impact.age < 0.26;
  });

  if (arena.enemies.length || arena.spawned < (recipe?.length ?? 1) || arena.zones?.some((zone) => zone.kind === 'bristle')) return;
  arena.enemyShots = undefined;
  arena.zones = undefined;
  arena.support = undefined;
  arena.devices = undefined;
  arena.prism = undefined;
  if (arena.trial?.outcome === 'active') arena.trial.outcome = 'missed';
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
  const trial = arena.options.trial;
  if (arena.wave === 2 && trial) {
    arena.trial = { kind: trial, time: trial === 'sample' ? 16 : 18, progress: 0, outcome: 'active' };
  }
  arena.researchAnswer = null;
  arena.waveTime = 0;
  arena.spawned = 0;
  arena.nextSpawn = 1.5;
  arena.spores = [];
  arena.health = Math.min(MAX_HEALTH, arena.health + 20);
}

export function researchUpgrades(
  upgrades: readonly Upgrade[], correct: boolean, solo = false, tuning?: Weapon,
): readonly Upgrade[] {
  if (!correct) return ['recover'];
  const first = upgrades[0];
  const specialisation = specialisationFor(first);
  const choices = solo ? [...BASE_UPGRADES, ...SOLO_UPGRADES] : BASE_UPGRADES;
  const available: Upgrade[] = solo && tuning ? [tuningFor(tuning)] : [];
  const combo = solo && tuning ? comboFor(tuning, equippedSupport(upgrades)) : undefined;
  if (combo) available.push(combo);
  if (specialisation) available.push(specialisation);
  if (solo && !tuning) available.push(...SUPPORT_WEAPONS);
  available.push(...choices.filter((upgrade) =>
    !specialisation || upgrade !== first || first === 'spread' || first === 'quicken'));
  return available;
}

export function completeResearch(arena: Arena, upgrade: Upgrade): boolean {
  const weapon = arena.options.weapon;
  if (arena.phase !== 'research' ||
    !researchUpgrades(arena.upgrades, true, weapon !== undefined, arena.wave === 2 ? weapon : undefined).includes(upgrade)) return false;
  advanceWave(arena);
  if (upgrade === 'recover') arena.health = Math.min(MAX_HEALTH, arena.health + 30);
  else arena.upgrades = [...arena.upgrades, upgrade];
  arena.phase = 'playing';
  return true;
}
