import assert from 'node:assert/strict';
import test from 'node:test';
import { loadSourceModule } from '../support/source-harness.mjs';

const { completeResearch, direction, HEIGHT, MAX_HEALTH, newArena, stepArena, TOTAL_ENEMIES, WAVE_COUNT, WIDTH } =
  loadSourceModule('app/monster-arena/game.ts');
const tick = 1 / 60;
const still = { x: 0, y: 0 };

test('an arena run progresses through every wave and can defeat the colony', () => {
  const arena = newArena('playing');
  const waves = new Set();
  const attacks = new Set();
  let breaks = 0;
  for (let time = 0; time < 330 && (arena.phase === 'playing' || arena.phase === 'research'); time += tick) {
    if (arena.phase === 'research') {
      breaks++;
      const before = JSON.stringify(arena);
      stepArena(arena, tick, { x: 1, y: 0 });
      assert.equal(JSON.stringify(arena), before, 'the question pauses the fight');
      assert.equal(completeResearch(arena, 'quicken'), true);
      assert.equal(completeResearch(arena, 'spread'), false, 'each break upgrades once');
    }
    waves.add(arena.wave);
    if (arena.hazard) attacks.add(arena.hazard.shape);
    const target = {
      x: WIDTH / 2 + 215 * Math.cos(time),
      y: HEIGHT / 2 + 165 * Math.sin(time),
    };
    stepArena(arena, tick, direction(arena.player, target));
  }
  assert.deepEqual([...waves], [1, 2, 3, WAVE_COUNT + 1]);
  assert.equal(breaks, 2);
  assert.equal(arena.defeated, TOTAL_ENEMIES);
  assert.ok(arena.elapsed >= 210 && arena.elapsed <= 280, 'combat leaves room for two questions in a six-minute round');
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
  for (let i = 0; i < 20000 && (arena.phase === 'playing' || arena.phase === 'research'); i++) {
    if (arena.phase === 'research') completeResearch(arena, 'recover');
    stepArena(arena, tick, still);
  }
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

test('the basic upgrade heals and Forked Shot changes the projectile pattern', () => {
  const arena = newArena('research');
  arena.health = 28;
  assert.equal(completeResearch(arena, 'recover'), true);
  assert.equal(arena.health, 78);
  assert.equal(arena.upgrades.length, 0);
  arena.phase = 'research';
  assert.equal(completeResearch(arena, 'spread'), true);
  arena.enemies.push({ x: arena.player.x + 110, y: arena.player.y, kind: 'capsule', health: 4, hit: 0 });
  stepArena(arena, tick, still);
  assert.equal(arena.spores.length, 3);
});

test('Shellback blocks one hit and Bastion adds a damaging shockwave', () => {
  for (const companion of ['shell', 'bastion']) {
    const arena = newArena('playing', companion);
    arena.enemies.push({ x: arena.player.x + 118, y: arena.player.y, kind: 'colony', health: 99, hit: 0 });
    for (let i = 0; i < 210 && !arena.shield; i++) stepArena(arena, tick, still);
    assert.equal(arena.shield, true);
    arena.enemies[0].x = arena.player.x + 60;
    arena.protection = 0;
    arena.spores = [];
    arena.enemies[0].y = arena.player.y;
    const before = arena.enemies[0].health;
    const health = arena.health;
    stepArena(arena, tick, still);
    assert.equal(arena.health, health);
    assert.equal(arena.shield, false);
    assert.equal(arena.enemies[0].health, before - (companion === 'bastion' ? 3 : 0));
  }
});
