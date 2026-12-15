import { HEIST_BOARD as board } from './heist';

export type Point = { x: number; y: number };

// Same wall clock on both boards. Stay in board units until the SVG renders.
export function beamsAt(t: number) {
  const top = -t * 1.6;
  const dx = 15 * Math.cos(top), dy = 15 * Math.sin(top);
  return {
    sweep: 50 + 33 * Math.sin(t * .9),
    middle: { x: 50 + 20 * Math.cos(t * 1.1), y: 50 + 20 * Math.sin(t * 1.1) },
    top: { x: 50 + dx, y: 20 + dy },
    opposite: { x: 50 - dx, y: 20 - dy },
  };
}

function distance(x: number, y: number, startY: number, end: Point) {
  const dx = end.x - 50, dy = end.y - startY;
  const fraction = ((x - 50) * dx + (y - startY) * dy) / (dx * dx + dy * dy);
  const f = Math.max(0, Math.min(1, fraction));
  return Math.hypot(x - 50 - f * dx, y - startY - f * dy);
}

export function laserHit(x: number, y: number, t: number) {
  const beams = beamsAt(t);
  if (y > 63 && y < board.entryY) return Math.abs(x - beams.sweep) < board.playerR;
  if (y > 39 && y < 61) return distance(x, y, 50, beams.middle) < board.playerR;
  return y < 37 && Math.min(distance(x, y, 20, beams.top), distance(x, y, 20, beams.opposite)) < board.playerR;
}

function hitsWall(x: number, y: number) {
  const r = board.playerR;
  if (x < r || x > 100 - r || y < r || y > 100 - r) return true;
  return board.walls.some(w => {
    const cx = Math.max(w.x, Math.min(w.x + w.w, x));
    const cy = Math.max(w.y, Math.min(w.y + w.h, y));
    return Math.hypot(x - cx, y - cy) < r;
  });
}

// Keyboard and touch use identical speed limits and sliding collision.
export function moveRaider(pos: Point, direction: Point, rooms: number, dt: number, target?: Point | null) {
  const dx = target ? target.x - pos.x : direction.x;
  const dy = target ? target.y - pos.y : direction.y;
  const length = Math.hypot(dx, dy);
  if (!length) return pos;
  const step = (25 - 2.5 * rooms) * Math.min(.05, dt);
  const scale = Math.min(target ? 1 : Infinity, step / length);
  const nx = pos.x + dx * scale, ny = pos.y + dy * scale;
  const x = hitsWall(nx, pos.y) ? pos.x : nx;
  return { x, y: hitsWall(x, ny) ? pos.y : ny };
}

// heist_raid_end pays by number of opened pads, regardless of route.
export function lootEstimate(gold: number, count: number) {
  const pct = [0, 10, 25, 45][count] ?? 0;
  return Math.min(gold, Math.max(5 * count, Math.floor(gold * pct / 100)));
}

export function exitDelay(elapsed: number, rooms: number) {
  return rooms ? Math.max(0, Math.ceil(3 + 2 * rooms - elapsed)) : 0;
}

export const briefing = [
  {
    stem: 'A wave travels at 12 m/s with a frequency of 3 Hz. What is its wavelength?',
    options: ['4 m', '9 m', '36 m', '0.25 m'], answer: 0,
    why: 'Divide speed by frequency. 12 m/s ÷ 3 Hz gives 4 m.',
  },
  {
    stem: 'A light ray hits a mirror at 25° to the surface. What is the angle of reflection measured from the normal?',
    options: ['25°', '50°', '65°', '90°'], answer: 2,
    why: 'The normal is perpendicular to the mirror. The incidence and reflection angles are both 90° − 25° = 65°.',
  },
  {
    stem: 'A lamp draws 2 A from a 6 V supply. How much energy does it use in 10 seconds?',
    options: ['12 J', '120 J', '30 J', '60 J'], answer: 1,
    why: 'Power is voltage times current, or 12 W. Over 10 seconds that transfers 120 J.',
  },
];
