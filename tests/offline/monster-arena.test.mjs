import assert from 'node:assert/strict';
import test from 'node:test';
import { loadSourceModule } from '../support/source-harness.mjs';

const { direction, HEIGHT, MAX_HEALTH, newArena, stepArena, WAVE_COUNT, WIDTH } =
  loadSourceModule('app/monster-arena/game.ts');
const tick = 1 / 60;
const still = { x: 0, y: 0 };

test('an arena run progresses through every wave and can defeat the colony', () => {
  const arena = newArena('playing');
  const waves = new Set();
  const attacks = new Set();
  for (let time = 0; time < 100 && arena.phase === 'playing'; time += tick) {
    waves.add(arena.wave);
    if (arena.hazard) attacks.add(arena.hazard.shape);
    const target = {
      x: WIDTH / 2 + 215 * Math.cos(time * 0.7),
      y: HEIGHT / 2 + 165 * Math.sin(time * 0.7),
    };
    stepArena(arena, tick, direction(arena.player, target));
  }
  assert.deepEqual([...waves], [1, 2, 3, WAVE_COUNT + 1]);
  assert.ok(attacks.has('burst') && (attacks.has('row') || attacks.has('column')));
  assert.equal(arena.phase, 'won');
  assert.ok(arena.health > 0);
  assert.equal(arena.enemies.length, 0);
  assert.equal(arena.hazard, null);
});

test('boss attacks land once after the wind-up, and can be dodged', () => {
  for (const shape of ['burst', 'row', 'column']) {
    const arena = newArena('playing');
    arena.wave = WAVE_COUNT + 1;
    arena.spawned = 1;
    arena.bossAttackTime = 20;
    arena.enemies.push({ x: 80, y: 80, kind: 'colony', health: 44, hit: 0 });
    arena.hazard = { ...arena.player, shape, time: 0.94, windup: 1 };

    stepArena(arena, tick, still);
    assert.equal(arena.health, MAX_HEALTH, 'wind-up is safe');
    for (let i = 0; i < 20; i++) stepArena(arena, tick, still);
    assert.equal(arena.health, MAX_HEALTH - (shape === 'burst' ? 24 : 30));
    assert.equal(arena.hazard, null);

    arena.protection = 0;
    arena.hazard = { ...arena.player, shape, time: 0.99, windup: 1 };
    arena.player[shape === 'row' ? 'y' : 'x'] += 140;
    const health = arena.health;
    stepArena(arena, tick, still);
    assert.equal(arena.health, health, 'leaving the marked area avoids damage');
  }
});

test('a paused or finished arena stays frozen and a restart gets fresh state', () => {
  const arena = newArena('playing');
  for (let i = 0; i < 6000 && arena.phase === 'playing'; i++) stepArena(arena, tick, still);
  assert.equal(arena.phase, 'lost');
  assert.equal(arena.health, 0);

  for (const phase of ['lost', 'paused']) {
    arena.phase = phase;
    const before = JSON.stringify(arena);
    stepArena(arena, tick, { x: 1, y: 0 });
    assert.equal(JSON.stringify(arena), before);
  }
  const restart = newArena('playing');
  assert.equal(restart.wave, 1);
  assert.equal(restart.elapsed, 0);
  assert.equal(restart.defeated, 0);
  assert.equal(restart.health, MAX_HEALTH);
});
