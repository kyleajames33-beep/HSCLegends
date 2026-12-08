import { ENEMIES, HEIGHT, MAX_HEALTH, UPGRADES, WIDTH, type Arena, type ArenaOptions } from './game';

type SavedSpore = Omit<Arena['spores'][number], 'pierced'> & { piercedIndex?: number };
type Checkpoint = {
  version: 1;
  arena: Omit<Arena, 'spores'> & { spores: SavedSpore[] };
};

function key(ticket: string) {
  return `monster_arena_run_v1:${ticket}`;
}

export function encodeCheckpoint(arena: Arena): string {
  const spores = arena.spores.map(({ pierced, ...spore }) => pierced === undefined
    ? spore : { ...spore, piercedIndex: pierced === null ? -1 : arena.enemies.indexOf(pierced) });
  return JSON.stringify({ version: 1, arena: { ...arena, spores } } satisfies Checkpoint);
}

function bounded(value: number, low: number, high: number) {
  return Number.isFinite(value) && value >= low && value <= high;
}

export function decodeCheckpoint(raw: string, options: ArenaOptions): Arena | null {
  try {
    const checkpoint = JSON.parse(raw) as Checkpoint;
    const saved = checkpoint.arena;
    if (checkpoint.version !== 1 || saved.options.map !== options.map || saved.options.length !== options.length ||
      saved.companion !== 'spore' || !['playing', 'paused', 'research', 'won', 'lost'].includes(saved.phase) ||
      !bounded(saved.player.x, 0, WIDTH) || !bounded(saved.player.y, 0, HEIGHT) ||
      !bounded(saved.health, 0, MAX_HEALTH) || !bounded(saved.elapsed, 0, 331) ||
      !Number.isInteger(saved.wave) || saved.wave < 1 || saved.wave > 4 ||
      !Array.isArray(saved.enemies) || saved.enemies.some((enemy) => !Object.hasOwn(ENEMIES, enemy.kind)) ||
      !Array.isArray(saved.spores) || !Array.isArray(saved.impacts) ||
      !Array.isArray(saved.upgrades) || saved.upgrades.some((upgrade) => !Object.hasOwn(UPGRADES, upgrade)) ||
      !(saved.researchAnswer === null || (Number.isInteger(saved.researchAnswer) && bounded(saved.researchAnswer, 0, 3)))) {
      return null;
    }
    const spores = saved.spores.map(({ piercedIndex, ...spore }) => piercedIndex === undefined
      ? spore : { ...spore, pierced: saved.enemies[piercedIndex] ?? null });
    return { ...saved, options, spores, phase: saved.phase === 'playing' ? 'paused' : saved.phase };
  } catch {
    return null;
  }
}

export function loadCheckpoint(ticket: string, options: ArenaOptions) {
  try {
    const raw = sessionStorage.getItem(key(ticket));
    return raw ? decodeCheckpoint(raw, options) : null;
  } catch {
    return null;
  }
}

export function saveCheckpoint(ticket: string, arena: Arena) {
  try {
    if (arena.phase !== 'ready') sessionStorage.setItem(key(ticket), encodeCheckpoint(arena));
  } catch { /* Continue in memory if this tab cannot persist storage. */ }
}

export function clearCheckpoint(ticket: string) {
  try {
    sessionStorage.removeItem(key(ticket));
  } catch { /* Storage may be disabled. */ }
}
