import assert from 'node:assert/strict';
import test from 'node:test';
import { loadSourceModule } from '../support/source-harness.mjs';

const {
  activatePulse, COMPANION_PULSE_COOLDOWN, COMPANION_PULSE_RADIUS, completeResearch,
  direction, HEIGHT, MAX_HEALTH, newArena, stepArena, TOTAL_ENEMIES, WAVE_COUNT, WIDTH,
} =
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

test('a Skitter marks a fixed line before dashing, so a sidestep works', () => {
  const arena = newArena('playing');
  arena.attackTime = 10;
  arena.nextSpawn = 10;
  const skitter = { x: arena.player.x - 120, y: arena.player.y, kind: 'skitter', health: 1, hit: 0 };
  arena.enemies.push(skitter);
  stepArena(arena, tick, still);
  assert.equal(skitter.attack.kind, 'charge');

  const y = skitter.y;
  const x = skitter.x;
  for (let i = 0; i < 24; i++) stepArena(arena, tick, { x: 0, y: 1 });
  assert.equal(skitter.x, x, 'the wind-up holds the Skitter in place');
  for (let i = 0; i < 48 && skitter.attack; i++) stepArena(arena, tick, still);
  assert.equal(skitter.attack, undefined);
  assert.ok(skitter.x > x + 100);
  assert.ok(Math.abs(skitter.y - y) < 3, 'the dash sticks to the marked line');
  assert.equal(arena.health, MAX_HEALTH);
});

test('a Capsule marks the ground, then deals damage once unless the player leaves', () => {
  for (const dodge of [false, true]) {
    const arena = newArena('playing');
    arena.attackTime = 10;
    arena.nextSpawn = 10;
    const capsule = { x: arena.player.x - 165, y: arena.player.y, kind: 'capsule', health: 4, hit: 0 };
    arena.enemies.push(capsule);
    stepArena(arena, tick, still);
    assert.equal(capsule.attack.kind, 'pulse');
    const marker = capsule.attack.target;
    for (let i = 0; i < 57; i++) stepArena(arena, tick, dodge ? { x: 0, y: -1 } : still);
    assert.equal(arena.health, MAX_HEALTH, 'the ring gives the player time to move');
    assert.equal(capsule.attack.target, marker, 'the marked spot stays fixed');
    for (let i = 0; i < 23; i++) stepArena(arena, tick, still);
    assert.equal(arena.health, MAX_HEALTH - (dodge ? 0 : 14));
    assert.equal(capsule.attack, undefined);
    assert.ok(capsule.cooldown > 0);
  }
});

test('the opening brings two drifters into pulse range before the first Skitter', () => {
  const arena = newArena('playing');
  arena.attackTime = 30;
  for (let frame = 0; frame < 110; frame++) stepArena(arena, tick, still);
  assert.equal(arena.enemies.length, 2);
  assert.ok(arena.enemies.every((enemy) => enemy.kind === 'drifter' &&
    Math.hypot(enemy.x - arena.player.x, enemy.y - arena.player.y) < COMPANION_PULSE_RADIUS));
  assert.equal(activatePulse(arena), true);
  stepArena(arena, tick, still);
  assert.equal(arena.defeated, 2);
  assert.equal(arena.health, MAX_HEALTH);
});

test('the pulse clears close enemies and disrupts attacks while its cooldown only runs in combat', () => {
  const arena = newArena('ready');
  assert.equal(activatePulse(arena), false);
  arena.phase = 'playing';
  arena.attackTime = 30;
  arena.waveTime = 1;
  arena.nextSpawn = 30;
  const near = {
    x: arena.player.x + 95, y: arena.player.y, kind: 'capsule', health: 4, hit: 0,
    attack: { kind: 'pulse', target: { ...arena.player }, time: 0.8 },
  };
  const far = { x: arena.player.x + 220, y: arena.player.y, kind: 'drifter', health: 2, hit: 0 };
  arena.enemies.push(near, far);
  assert.equal(activatePulse(arena), true);
  assert.equal(near.health, 2);
  assert.equal(near.attack, undefined);
  assert.equal(far.health, 2);
  assert.equal(arena.pulseCooldown, COMPANION_PULSE_COOLDOWN);
  assert.equal(activatePulse(arena), false);
  arena.phase = 'paused';
  for (let frame = 0; frame < 90; frame++) stepArena(arena, tick, still);
  assert.equal(arena.pulseCooldown, COMPANION_PULSE_COOLDOWN);
  arena.phase = 'playing';
  arena.enemies = [];
  for (let frame = 0; frame <= COMPANION_PULSE_COOLDOWN * 60; frame++) stepArena(arena, tick, still);
  assert.equal(arena.pulseCooldown, 0);
  assert.equal(activatePulse(arena), true);
});
