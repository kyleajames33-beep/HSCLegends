import assert from 'node:assert/strict';
import test from 'node:test';
import { loadSourceModule } from '../support/source-harness.mjs';

const game = loadSourceModule('app/monster-arena/game.ts');
const { decodeCheckpoint, encodeCheckpoint } = loadSourceModule('app/monster-arena/checkpoint.ts', { './game': game });

const {
  activeVent, activatePulse, bossMaxHealth, COMPANION_PULSE_COOLDOWN, COMPANION_PULSE_RADIUS, completeResearch,
  direction, HEIGHT, MAX_HEALTH, newArena, researchUpgrades, stepArena, THERMAL_VENTS, TOTAL_ENEMIES, WAVE_COUNT, WIDTH,
} = game;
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

test('Quick runs use the same two research breaks and a shorter boss fight on either map', () => {
  for (const map of ['microscope', 'thermal']) {
    const arena = newArena('playing', 'spore', { map, length: 'quick' });
    const full = newArena('playing', 'spore', { map, length: 'full' });
    assert.ok(bossMaxHealth(arena) < bossMaxHealth(full));

    const bosses = new Set();
    const hazards = new Set();
    let breaks = 0;
    for (let frame = 0; frame < 120 * 60 && (arena.phase === 'playing' || arena.phase === 'research'); frame++) {
      if (arena.phase === 'research') {
        breaks++;
        assert.ok(completeResearch(arena, breaks === 1 ? 'spread' : 'pierce'));
      }
      const angle = frame * tick * 1.1;
      const target = { x: WIDTH / 2 + 215 * Math.cos(angle), y: HEIGHT / 2 + 165 * Math.sin(angle) };
      if (arena.hazard) {
        hazards.add(arena.hazard.shape);
        if (arena.hazard.shape === 'gates') {
          const { axis, lane } = arena.hazard;
          target[axis] = (lane + 0.5) / 3 * (axis === 'x' ? WIDTH : HEIGHT);
        }
      }
      if (arena.pulseCooldown === 0 && arena.enemies.filter((enemy) =>
        Math.hypot(enemy.x - arena.player.x, enemy.y - arena.player.y) < 145).length >= 2) {
        activatePulse(arena);
      }
      if (arena.wave === WAVE_COUNT + 1 && arena.enemies[0]) bosses.add(arena.enemies[0].kind);
      stepArena(arena, tick, direction(arena.player, target));
    }
    assert.equal(breaks, 2);
    assert.equal(arena.phase, 'won');
    assert.ok(arena.elapsed >= 50 && arena.elapsed <= 120);
    assert.ok(arena.defeated < TOTAL_ENEMIES);
    assert.deepEqual([...bosses], [map === 'thermal' ? 'kiln' : 'colony']);
    assert.ok(hazards.has(map === 'thermal' ? 'gates' : 'burst'));
  }
});

test('thermal vents warn before firing and deal damage only once in a cycle', () => {
  const arena = newArena('playing', 'spore', { map: 'thermal', length: 'full' });
  const vent = THERMAL_VENTS[0];
  arena.player = { x: vent.x + vent.width / 2, y: vent.y + vent.height / 2 };
  arena.nextSpawn = 40;
  arena.elapsed = 4.1;
  stepArena(arena, tick, still);
  assert.equal(activeVent(arena).firing, false);
  assert.equal(arena.health, MAX_HEALTH);

  arena.elapsed = 5.4;
  stepArena(arena, tick, still);
  assert.equal(activeVent(arena).firing, true);
  assert.equal(arena.health, MAX_HEALTH - 10);
  arena.protection = 0;
  for (let i = 0; i < 60; i++) stepArena(arena, tick, still);
  assert.equal(arena.health, MAX_HEALTH - 10);
});

test('a Kiln sweep leaves a safe lane on either axis', () => {
  for (const axis of ['x', 'y']) for (const safe of [false, true]) {
    const arena = newArena('playing', 'spore', { map: 'thermal', length: 'full' });
    arena.wave = WAVE_COUNT + 1;
    arena.spawned = 1;
    arena.bossAttackTime = 20;
    arena.enemies.push({ x: 80, y: 80, kind: 'kiln', health: 65, hit: 0 });
    arena.player[axis] = (safe ? 0.5 : 0.8) * (axis === 'x' ? WIDTH : HEIGHT);
    arena.hazard = { shape: 'gates', axis, lane: 1, time: 0.94, windup: 1 };
    stepArena(arena, tick, still);
    assert.equal(arena.health, MAX_HEALTH, 'the lane warning does not deal damage');
    for (let i = 0; i < 6; i++) stepArena(arena, tick, still);
    assert.equal(arena.health, MAX_HEALTH - (safe ? 0 : 30));
  }
});

test('the first upgrade opens only its own specialisation', () => {
  for (const [first, branch] of [['spread', 'pierce'], ['quicken', 'feedback'], ['wide-pulse', 'pulse-guard']]) {
    const arena = newArena('research');
    assert.equal(researchUpgrades(arena.upgrades, true).includes(branch), false);
    assert.equal(completeResearch(arena, branch), false);
    assert.equal(completeResearch(arena, first), true);
    arena.phase = 'research';
    assert.equal(researchUpgrades(arena.upgrades, true)[0], branch);
    assert.equal(researchUpgrades(arena.upgrades, false).join(), 'recover');
    assert.equal(completeResearch(arena, branch), true);
    assert.equal(arena.upgrades.join(), `${first},${branch}`);
  }
});

test('piercing shots hit two different targets, and feedback recharges Pulse', () => {
  for (const upgrade of ['pierce', 'feedback']) {
    const arena = newArena('playing');
    arena.upgrades = [upgrade];
    arena.attackTime = 30;
    arena.nextSpawn = 30;
    arena.pulseCooldown = 4;
    const first = { x: 587, y: 370, kind: 'capsule', health: 4, hit: 0, cooldown: 30 };
    const second = { x: 652, y: 370, kind: 'capsule', health: 4, hit: 0, cooldown: 30 };
    arena.enemies.push(first, second);
    arena.spores.push({ x: 540, y: 370, velocity: { x: 1, y: 0 }, life: 0.3 });
    for (let i = 0; i < 20; i++) stepArena(arena, tick, still);
    assert.equal(first.health, 3);
    assert.equal(second.health, upgrade === 'pierce' ? 3 : 4);
    const feedback = upgrade === 'feedback' ? 0.4 : 0;
    assert.ok(Math.abs(arena.pulseCooldown - (4 - tick * 20 - feedback)) < 0.001);
  }
});

test('wide Pulse covers more ground and guard absorbs at most one hit', () => {
  const arena = newArena('playing');
  arena.upgrades = ['wide-pulse', 'pulse-guard'];
  arena.nextSpawn = 30;
  arena.attackTime = 30;
  const inWiderRange = { x: arena.player.x + 180, y: arena.player.y, kind: 'capsule', health: 4, hit: 0 };
  arena.enemies.push(inWiderRange);
  assert.equal(activatePulse(arena), true);
  assert.equal(inWiderRange.health, 2);

  const contact = { x: arena.player.x + 28, y: arena.player.y, kind: 'drifter', health: 2, hit: 0 };
  arena.enemies = [contact];
  stepArena(arena, tick, still);
  assert.equal(arena.health, MAX_HEALTH);
  assert.equal(arena.pulseGuard, 0);
  for (let i = 0; i < 47; i++) stepArena(arena, tick, still);
  assert.equal(arena.health, MAX_HEALTH - 12);
});

test('a classroom checkpoint resumes paused with its run state and piercing bookkeeping', () => {
  const options = { map: 'thermal', length: 'quick' };
  const arena = newArena('playing', 'spore', options);
  arena.elapsed = 34.5;
  arena.health = 78;
  arena.wave = 2;
  arena.pulseCooldown = 8;
  const enemy = { x: 600, y: 400, kind: 'capsule', health: 3, hit: 0 };
  arena.enemies.push(enemy);
  arena.spores.push(
    { x: 593, y: 395, velocity: { x: 1, y: 0 }, life: 0.2, pierced: enemy },
    { x: 250, y: 260, velocity: { x: -1, y: 0 }, life: 0.3, pierced: { ...enemy } },
  );
  const encoded = encodeCheckpoint(arena);
  const restored = decodeCheckpoint(encoded, options);
  assert.equal(restored.phase, 'paused');
  assert.equal(restored.elapsed, arena.elapsed);
  assert.equal(restored.health, 78);
  assert.equal(restored.wave, 2);
  assert.equal(restored.pulseCooldown, 8);
  assert.equal(restored.spores[0].pierced, restored.enemies[0]);
  assert.equal(restored.spores[1].pierced, null);
  assert.equal(decodeCheckpoint(encoded, { ...options, length: 'full' }), null);
  assert.equal(decodeCheckpoint('{"version":1}', options), null);

  arena.phase = 'research';
  arena.researchAnswer = 2;
  const research = decodeCheckpoint(encodeCheckpoint(arena), options);
  assert.equal(research.phase, 'research');
  assert.equal(research.researchAnswer, 2);
  assert.ok(completeResearch(research, 'recover'));
  assert.equal(research.researchAnswer, null);
});

test('the scatter fans out while the lance punches harder and the coil chains', () => {
  const choices = { spread: 'scatter', damage: 'lance', chain: 'arc' };
  for (const [effect, weapon] of Object.entries(choices)) {
    const arena = newArena('playing', 'spore', { map: 'microscope', length: 'quick', weapon });
    arena.nextSpawn = 30;
    const primary = { x: 505, y: 380, kind: 'capsule', health: 4, hit: 0, cooldown: 50 };
    const middle = { x: 540, y: 440, kind: 'capsule', health: 4, hit: 0, cooldown: 50 };
    const end = { x: 589, y: 448, kind: 'capsule', health: 4, hit: 0, cooldown: 50 };
    arena.enemies.push(primary, middle, end);
    stepArena(arena, tick, still);
    assert.equal(arena.spores.length, effect === 'spread' ? 3 : 1);
    if (effect === 'spread') continue;

    for (let frame = 0; frame < 15; frame++) stepArena(arena, tick, still);
    assert.equal(primary.health, effect === 'damage' ? 2 : 3);
    assert.equal(middle.health, effect === 'chain' ? 3 : 4);
    assert.equal(end.health, effect === 'chain' ? 3 : 4);
  }
});

test('Sentry holds its aimed lane and can be dodged or interrupted', () => {
  for (const reaction of ['stand', 'dodge', 'interrupt']) {
    const arena = newArena('playing');
    arena.nextSpawn = 30;
    arena.attackTime = 30;
    const sentry = { x: arena.player.x - (reaction === 'interrupt' ? 136 : 228), y: arena.player.y, kind: 'sentry', health: 3, hit: 0 };
    arena.enemies.push(sentry);
    stepArena(arena, tick, still);
    assert.equal(sentry.attack.kind, 'beam');
    assert.equal(arena.health, MAX_HEALTH);
    if (reaction === 'interrupt') {
      assert.equal(activatePulse(arena), true);
      assert.equal(sentry.attack, undefined);
    }
    for (let i = 0; i < 80; i++) stepArena(arena, tick, reaction === 'dodge' ? { x: 0, y: 1 } : still);
    assert.equal(arena.health, MAX_HEALTH - (reaction === 'stand' ? 20 : 0));
  }
});

test('Bulwark stops a frontal shot but takes damage from behind', () => {
  const arena = newArena('playing');
  arena.nextSpawn = 30;
  arena.attackTime = 30;
  const tank = { x: 540, y: 372, kind: 'bulwark', health: 5, hit: 0 };
  arena.enemies.push(tank);
  stepArena(arena, tick, still);
  assert.equal(tank.attack.kind, 'brace');

  arena.spores.push({ x: 501, y: 372, velocity: { x: 1, y: 0 }, life: 0.4 });
  stepArena(arena, tick, still);
  assert.equal(tank.health, 5);
  assert.equal(arena.spores.length, 0);

  arena.spores.push({ x: 579, y: 372, velocity: { x: -1, y: 0 }, life: 0.4 });
  stepArena(arena, tick, still);
  assert.equal(tank.health, 4);
});

test('difficulty scales incoming hits while preserving the class default', () => {
  for (const [difficulty, damage] of [['explorer', 8], ['standard', 12], ['expert', 16]]) {
    const arena = newArena('playing', 'spore', { map: 'microscope', length: 'full', difficulty });
    arena.attackTime = 30;
    arena.enemies.push({ x: arena.player.x + 25, y: arena.player.y, kind: 'drifter', health: 1, hit: 0 });
    stepArena(arena, tick, still);
    assert.equal(arena.health, MAX_HEALTH - damage);
  }
});

test('the Cryo Mortar waits for impact, hits a cluster and slows the survivors', () => {
  const arena = newArena('playing', 'spore', { map: 'microscope', length: 'quick', weapon: 'cryo' });
  arena.nextSpawn = 30;
  const target = { x: 570, y: 390, kind: 'capsule', health: 4, hit: 0, cooldown: 30 };
  const nearby = { x: 595, y: 415, kind: 'capsule', health: 4, hit: 0, cooldown: 30 };
  const far = { x: 728, y: 450, kind: 'capsule', health: 4, hit: 0, cooldown: 30 };
  arena.enemies.push(target, nearby, far);
  for (let frame = 0; frame < 20; frame++) stepArena(arena, tick, still);
  assert.equal(target.health, 4);
  assert.equal(arena.devices[0].kind, 'cryo');
  for (let frame = 0; frame < 12; frame++) stepArena(arena, tick, still);
  assert.equal(target.health, 2);
  assert.equal(nearby.health, 2);
  assert.equal(far.health, 4);
  assert.ok(target.hit > 1);
});

test('the Gyro Disc can hit an enemy once on each leg before returning', () => {
  const arena = newArena('playing', 'spore', { map: 'microscope', length: 'quick', weapon: 'disc' });
  arena.nextSpawn = 30;
  const target = { x: 538, y: 378, kind: 'capsule', health: 4, hit: 0, cooldown: 30 };
  arena.enemies.push(target);
  stepArena(arena, tick, still);
  arena.attackTime = 30;
  for (let frame = 0; frame < 35; frame++) stepArena(arena, tick, still);
  assert.equal(target.health, 3);
  for (let frame = 0; frame < 70; frame++) stepArena(arena, tick, still);
  assert.equal(target.health, 2);
  assert.equal(arena.spores.length, 0);
});

test('Proximity Mines wait to arm and burst only when a target enters range', () => {
  const arena = newArena('playing', 'spore', { map: 'microscope', length: 'quick', weapon: 'mine' });
  arena.nextSpawn = 30;
  const target = { x: 590, y: 378, kind: 'capsule', health: 4, hit: 0, cooldown: 30 };
  arena.enemies.push(target);
  stepArena(arena, tick, still);
  const mine = arena.devices[0];
  assert.equal(mine.kind, 'mine');
  target.x = mine.x + 40;
  target.y = mine.y;
  for (let frame = 0; frame < 15; frame++) stepArena(arena, tick, still);
  assert.equal(target.health, 4, 'mine is arming');
  for (let frame = 0; frame < 12; frame++) stepArena(arena, tick, still);
  assert.equal(target.health, 1);
  assert.equal(arena.devices.length, 0);
});

test('Needler fires a fan after its tell and Medic restores a nearby ally', () => {
  const arena = newArena('playing');
  arena.nextSpawn = 30;
  arena.attackTime = 30;
  const needler = { x: 190, y: 355, kind: 'needler', health: 2, hit: 0 };
  const medic = { x: 270, y: 370, kind: 'medic', health: 3, hit: 0 };
  const patient = { x: 281, y: 329, kind: 'capsule', health: 1, hit: 0, cooldown: 30 };
  arena.enemies.push(needler, medic, patient);
  stepArena(arena, tick, still);
  assert.equal(needler.attack.kind, 'fan');
  assert.equal(medic.attack.kind, 'mend');
  for (let frame = 0; frame < 55; frame++) stepArena(arena, tick, still);
  assert.equal(arena.enemyShots.length, 3);
  assert.equal(patient.health, 1);
  assert.equal(arena.health, MAX_HEALTH);
  for (let frame = 0; frame < 8; frame++) stepArena(arena, tick, still);
  assert.equal(patient.health, 3);
});

test('a Ram marks a fixed landing and a Dash can get the player clear', () => {
  for (const dodge of [false, true]) {
    const arena = newArena('playing', 'spore', { map: 'microscope', length: 'quick', weapon: 'spore' });
    arena.nextSpawn = 30;
    arena.attackTime = 30;
    arena.upgrades = ['lightstep', 'slipstream'];
    const ram = { x: 255, y: 372, kind: 'ram', health: 4, hit: 0 };
    arena.enemies.push(ram);
    stepArena(arena, tick, still);
    assert.equal(ram.attack.kind, 'leap');
    for (let frame = 0; frame < 59; frame++) stepArena(arena, tick, still);
    if (dodge) {
      assert.ok(game.activateDash(arena, { x: 0, y: -1 }));
      assert.equal(arena.dashCooldown, 4);
      assert.equal(game.activateDash(arena, still), false);
    }
    for (let frame = 0; frame < 18; frame++) stepArena(arena, tick, still);
    assert.equal(arena.health, MAX_HEALTH - (dodge ? 0 : 24));
    if (dodge) assert.ok(arena.player.y < 250);
  }
});

test('field cells and new research paths reward collecting and interrupting attacks', () => {
  const arena = newArena('research', 'spore', { map: 'microscope', length: 'quick', weapon: 'spore' });
  assert.ok(researchUpgrades([], true, true).includes('field-magnet'));
  assert.equal(researchUpgrades([], true).includes('field-magnet'), false);
  assert.ok(completeResearch(arena, 'field-magnet'));
  arena.phase = 'research';
  assert.ok(completeResearch(arena, 'salvage-shield'));
  arena.nextSpawn = 30;
  arena.attackTime = 30;
  arena.health = 65;
  arena.defeated = 3;
  arena.enemies.push({ ...arena.player, x: arena.player.x + 60, kind: 'drifter', health: 0, hit: 0 });
  stepArena(arena, tick, still);
  assert.equal(arena.cells[0].kind, 'repair');
  stepArena(arena, tick, still);
  assert.equal(arena.health, 77);
  assert.equal(arena.pulseGuard, 3);

  arena.upgrades = ['capacitor', 'emergency-pulse'];
  arena.enemies.push({ x: arena.player.x + 92, y: arena.player.y, kind: 'needler', health: 3,
    hit: 0, attack: { kind: 'fan', heading: { x: -1, y: 0 }, time: 0.3 } });
  assert.ok(activatePulse(arena));
  assert.equal(arena.health, 85);
  assert.equal(arena.pulseCooldown, 8);
  assert.equal(arena.enemies[0].attack, undefined);
  assert.equal(game.activateDash(newArena('playing'), still), false);
});

test('Tidal currents switch direction and Dash crosses without drift', () => {
  const arena = newArena('playing', 'spore', { map: 'tidal', length: 'quick', weapon: 'spore' });
  arena.player.y = game.TIDAL_CHANNELS[0];
  const start = arena.player.x;
  stepArena(arena, 0.1, still);
  assert.ok(arena.player.x > start);
  arena.elapsed = 6;
  stepArena(arena, 0.1, still);
  assert.equal(arena.player.x, start);
  assert.ok(game.activateDash(arena, { x: 0, y: 1 }));
  stepArena(arena, 0.1, still);
  assert.equal(arena.player.x, start);
  assert.equal(arena.player.y, game.TIDAL_CHANNELS[0] + 64);
});

test('Tideback alternates surges and pools, with real gaps in the moving fronts', () => {
  for (const dodge of [true, false]) {
    const arena = newArena('playing', 'spore', { map: 'tidal', length: 'quick', weapon: 'prism' });
    arena.wave = WAVE_COUNT + 1;
    arena.spawned = 1;
    arena.attackTime = 20;
    arena.player = { x: 120, y: 270 };
    arena.enemies = [{ x: 820, y: 570, kind: 'tideback', health: bossMaxHealth(arena), hit: 0 }];
    stepArena(arena, tick, still);
    assert.equal(arena.hazard.shape, 'surge');
    assert.equal(arena.hazard.axis, 'y');
    if (dodge) arena.player.x = arena.hazard.gap;

    for (let frame = 0; frame < 200; frame++) stepArena(arena, tick, still);
    assert.equal(arena.health, dodge ? 100 : 75, 'the front intersects each unprotected scout at most once');
    while (arena.bossPattern === 1) stepArena(arena, tick, still);
    assert.equal(arena.hazard.shape, 'pools');
    assert.equal(arena.hazard.centres.length, 3);
    assert.equal(arena.hazard.time, 0);
    arena.player = { x: arena.player.x, y: arena.player.y - 130 };
    while (arena.bossPattern === 2) stepArena(arena, tick, still);
    assert.equal(arena.hazard.shape, 'surge');
    assert.equal(arena.hazard.axis, 'x');
  }
});

test('a Skimmer ripple damages a player only as the moving ring reaches them', () => {
  const arena = newArena('playing', 'spore', { map: 'tidal', length: 'quick', weapon: 'spore' });
  arena.attackTime = 10;
  arena.nextSpawn = 20;
  const skimmer = { x: 300, y: arena.player.y, kind: 'skimmer', health: 4, hit: 0 };
  arena.enemies.push(skimmer);
  stepArena(arena, tick, still);
  assert.equal(skimmer.attack.kind, 'ripple');
  for (let frame = 0; frame < 60; frame++) stepArena(arena, tick, still);
  assert.equal(arena.health, MAX_HEALTH);
  for (let frame = 0; frame < 60; frame++) stepArena(arena, tick, still);
  assert.equal(arena.health, MAX_HEALTH - 15);
});

test('Prism winds up and hits aligned enemies once across a forked volley', () => {
  const arena = newArena('playing', 'spore', { map: 'microscope', length: 'quick', weapon: 'prism' });
  arena.nextSpawn = 20;
  arena.upgrades.push('spread', 'pierce');
  const origin = game.companionPosition(arena);
  const enemies = [[91, 0], [167, 0], [289, -129]].map(([x, y]) =>
    ({ x: origin.x + x, y: origin.y + y, kind: 'drifter', health: 8, hit: 0 }));
  arena.enemies.push(...enemies);
  stepArena(arena, tick, still);
  assert.equal(arena.prism.headings.length, 3);
  assert.equal(enemies[0].health, 8);
  for (let i = 0; i < 28; i++) stepArena(arena, tick, still);
  assert.deepEqual(enemies.map((enemy) => enemy.health), [6, 6, 8]);
  assert.equal(arena.prism, undefined);
});

test('Foam slows enemies within the patch and deals damage in separate ticks', () => {
  const arena = newArena('playing', 'spore', { map: 'microscope', length: 'quick', weapon: 'foam' });
  arena.nextSpawn = 20;
  const enemy = { x: 470, y: 372, kind: 'capsule', health: 7, hit: 0 };
  arena.enemies.push(enemy);
  stepArena(arena, tick, still);
  assert.equal(arena.devices[0].kind, 'foam');
  arena.attackTime = 20;
  for (let i = 0; i < 18; i++) stepArena(arena, tick, still);
  assert.equal(enemy.health, 6);
  assert.ok(enemy.hit > 0);
  for (let i = 0; i < 90; i++) stepArena(arena, tick, still);
  assert.equal(enemy.health, 4);
  assert.equal(arena.devices.length, 0);
});

test('Sample sweep starts in wave 2 and rewards both pads once', () => {
  const arena = newArena('research', 'spore', { map: 'tidal', length: 'quick', weapon: 'foam', trial: 'sample' });
  assert.equal(completeResearch(arena, 'quicken'), true);
  arena.health = 53;
  arena.pulseCooldown = 8;
  arena.dashCooldown = 6;

  arena.player = { ...game.SAMPLE_PADS[1] };
  stepArena(arena, tick, still);
  assert.equal(arena.trial.progress, 0);
  for (const pad of game.SAMPLE_PADS) {
    arena.player = { ...pad };
    stepArena(arena, tick, still);
  }
  assert.equal(arena.trial.outcome, 'cleared');
  assert.equal(arena.health, 71);
  assert.equal(arena.pulseCooldown, 0);
  assert.equal(arena.dashCooldown, 0);
  stepArena(arena, tick, still);
  assert.equal(arena.health, 71);
});

test('Hold position counts only time inside the circle and can expire', () => {
  for (const complete of [true, false]) {
    const arena = newArena('research', 'spore', { map: 'microscope', length: 'quick', weapon: 'foam', trial: 'hold' });
    completeResearch(arena, 'quicken');
    arena.nextSpawn = 30;
    arena.player = { ...game.SURVEY_ZONE };
    for (let i = 0; i < 180; i++) stepArena(arena, tick, still);
    assert.equal(Math.round(arena.trial.progress), 3);
    arena.player = { x: 20, y: 20 };
    for (let i = 0; i < 180; i++) stepArena(arena, tick, still);
    assert.equal(Math.round(arena.trial.progress), 3);
    if (complete) arena.player = { ...game.SURVEY_ZONE };
    for (let i = 0; i < 13 * 60; i++) stepArena(arena, tick, still);
    assert.equal(arena.trial.outcome, complete ? 'cleared' : 'missed');
    assert.equal(arena.phase, 'playing');
  }
});

test('a weapon upgrade is exclusive to its second solo research break', () => {
  for (const weapon of Object.keys(game.WEAPONS)) {
    const arena = newArena('research', 'spore', { map: 'microscope', length: 'quick', weapon });
    const tuning = game.tuningFor(weapon);
    assert.equal(researchUpgrades([], true, true).includes(tuning), false);
    assert.equal(completeResearch(arena, tuning), false);
    assert.equal(completeResearch(arena, 'quicken'), true);
    arena.phase = 'research';
    assert.equal(researchUpgrades(arena.upgrades, true, true, weapon)[0], tuning);
    assert.equal(researchUpgrades(arena.upgrades, false, true, weapon).join(), 'recover');
    assert.equal(completeResearch(arena, 'tune-does-not-exist'), false);
    assert.equal(completeResearch(arena, tuning), true);
    assert.deepEqual(Array.from(arena.upgrades), ['quicken', tuning]);
  }
  assert.deepEqual(Array.from(researchUpgrades([], true, false, 'arc')), ['spread', 'quicken', 'wide-pulse', 'recover']);
});

function weaponTestArena(weapon) {
  const arena = newArena('playing', 'spore', { map: 'microscope', length: 'quick', weapon });
  arena.player = { x: 500, y: 300 };
  arena.nextSpawn = 30;
  arena.attackTime = 30;
  arena.upgrades.push(game.tuningFor(weapon));
  return arena;
}

test('tuned spores bloom, Scatter reaches farther and the phase bolt pierces shields', () => {
  const spore = weaponTestArena('spore');
  spore.enemies.push(
    { x: 227, y: 300, kind: 'drifter', health: 3, hit: 0 },
    { x: 268, y: 300, kind: 'drifter', health: 3, hit: 0 },
    { x: 227, y: 390, kind: 'drifter', health: 3, hit: 0 },
  );
  spore.spores.push({ x: 205, y: 300, velocity: { x: 1, y: 0 }, life: 1 });
  stepArena(spore, tick, still);
  assert.deepEqual(Array.from(spore.enemies, (enemy) => enemy.health), [2, 2, 3]);

  const scatter = weaponTestArena('scatter');
  scatter.attackTime = 0;
  const from = game.companionPosition(scatter);
  scatter.enemies.push({ x: from.x - 185, y: from.y, kind: 'drifter', health: 4, hit: 0 });
  stepArena(scatter, tick, still);
  assert.equal(scatter.spores.length, 3);
  assert.ok(Math.abs(scatter.spores[0].velocity.y) < 0.15);

  const lance = weaponTestArena('lance');
  lance.enemies.push(
    { x: 227, y: 300, kind: 'bulwark', health: 5, hit: 0, attack: { kind: 'brace', heading: { x: -1, y: 0 }, time: 0 } },
    { x: 292, y: 300, kind: 'drifter', health: 3, hit: 0 },
  );
  lance.spores.push({ x: 190, y: 300, velocity: { x: 1, y: 0 }, life: 1 });
  for (let frame = 0; frame < 9; frame++) stepArena(lance, tick, still);
  assert.deepEqual(Array.from(lance.enemies, (enemy) => enemy.health), [3, 1]);
  assert.equal(lance.spores.length, 0);
});

test('Storm coil takes four jumps and Recall edge deals extra damage once per enemy', () => {
  const storm = weaponTestArena('arc');
  storm.enemies = [150, 220, 300, 370, 453, 540].map((x) =>
    ({ x, y: 300, kind: 'drifter', health: 4, hit: 0 }));
  storm.spores.push({ x: 124, y: 300, velocity: { x: 1, y: 0 }, life: 1 });
  stepArena(storm, tick, still);
  assert.equal(storm.arcs.length, 4);
  assert.deepEqual(storm.enemies.map((enemy) => enemy.health), [3, 3, 3, 3, 3, 4]);

  const disc = weaponTestArena('disc');
  const enemy = { x: 155, y: 300, kind: 'drifter', health: 8, hit: 0 };
  disc.enemies.push(enemy);
  disc.spores.push({ x: 119, y: 300, velocity: { x: 1, y: 0 }, life: 1, disc: { returning: true, turnAt: 1, hit: [] } });
  for (let frame = 0; frame < 8; frame++) stepArena(disc, tick, still);
  assert.equal(enemy.health, 5);
});

test('Deep freeze slows only regular enemies and Adhesive foam gives an extra second', () => {
  const cryo = weaponTestArena('cryo');
  cryo.enemies.push(
    { x: 227, y: 300, kind: 'drifter', health: 8, hit: 0 },
    { x: 245, y: 300, kind: 'colony', health: 40, hit: 0 },
  );
  cryo.devices = [{ x: 227, y: 300, kind: 'cryo', time: tick * 0.5, damage: 2, radius: 79 }];
  stepArena(cryo, tick, still);
  assert.equal(cryo.enemies[0].frost, cryo.elapsed + 3);
  assert.equal(cryo.enemies[1].frost, undefined);
  const before = cryo.enemies[0].x;
  stepArena(cryo, tick, still);
  assert.ok(Math.abs(cryo.enemies[0].x - before - game.ENEMIES.drifter.speed * 0.4 * tick) < 0.0001);

  const foam = weaponTestArena('foam');
  foam.attackTime = 0;
  foam.enemies.push({ x: 280, y: 300, kind: 'capsule', health: 7, hit: 0 });
  stepArena(foam, tick, still);
  assert.ok(foam.devices[0].time > 2.6);
  foam.attackTime = 20;
  for (let i = 0; i < 10; i++) stepArena(foam, tick, still);
  assert.ok(foam.enemies[0].hit > 0.9);
});

test('Relay mines detonate the connected armed chain but leave unarmed and distant mines', () => {
  const arena = weaponTestArena('mine');
  arena.enemies.push({ x: 109, y: 300, kind: 'drifter', health: 8, hit: 0 });
  arena.devices = [90, 218, 347, 475, 680].map((x, index) =>
    ({ x, y: 300, kind: 'mine', time: index === 3 ? 5.45 : 3, damage: 3, radius: 85 }));
  stepArena(arena, tick, still);
  assert.deepEqual(Array.from(arena.devices, (mine) => mine.x), [475, 680]);
  assert.equal(arena.enemies[0].health, 5);
});

test('Prism echo repeats exactly once at the original line', () => {
  const arena = weaponTestArena('prism');
  arena.enemies.push(
    { x: 287, y: 300, kind: 'drifter', health: 8, hit: 0 },
    { x: 287, y: 410, kind: 'drifter', health: 8, hit: 0 },
  );
  arena.prism = { origin: { x: 200, y: 300 }, headings: [ { x: 1, y: 0 } ],
    time: 0, range: 270, radius: 10, damage: 2, echo: true };
  for (let frame = 0; frame < 20; frame++) stepArena(arena, tick, still);
  assert.equal(arena.enemies[0].health, 6);
  for (let frame = 0; frame < 30; frame++) stepArena(arena, tick, still);
  assert.deepEqual(Array.from(arena.enemies, (enemy) => enemy.health), [5, 8]);
  assert.equal(arena.prism, undefined);
});

test('a wave-three elite takes one spawn slot and depends on the solo arena', () => {
  for (const [map, kind] of [['microscope', 'lineweaver'], ['thermal', 'bristleback'], ['tidal', 'mirrorwing']]) {
    const arena = newArena('playing', 'spore', { map, length: 'quick', weapon: 'prism' });
    arena.wave = 3;
    arena.spawned = 2;
    arena.nextSpawn = 0;
    stepArena(arena, tick, still);
    assert.equal(arena.enemies.length, 3);
    assert.equal(arena.enemies[2].kind, kind);
  }
  const classroom = newArena('playing');
  classroom.wave = 3;
  classroom.spawned = 2;
  classroom.nextSpawn = 0;
  stepArena(classroom, tick, still);
  assert.equal(classroom.enemies[2].kind, 'drifter');
});

test('a Lineweaver web slows movement after its tell and Dash ignores the snare', () => {
  const arena = weaponTestArena('spore');
  arena.enemies.push({ x: 300, y: 300, kind: 'lineweaver', health: 5, hit: 0 });
  arena.player = { x: 425, y: 300 };
  stepArena(arena, tick, still);
  assert.equal(arena.enemies[0].attack.kind, 'snare');
  assert.equal(arena.zones, undefined);
  for (let frame = 0; frame < 60; frame++) stepArena(arena, tick, still);
  assert.equal(arena.zones[0].kind, 'snare');
  const before = arena.player.x;
  stepArena(arena, tick, { x: 1, y: 0 });
  assert.ok(Math.abs(arena.player.x - before - 210 * 0.55 * tick) < 0.0001);
  assert.equal(game.activateDash(arena, { x: 1, y: 0 }), true);
  const dashOrigin = arena.player.x;
  stepArena(arena, tick, still);
  assert.ok(Math.abs(arena.player.x - dashOrigin - 640 * tick) < 0.0001);
});

test('a defeated Bristleback gives a visible warning before a single volley', () => {
  const arena = weaponTestArena('foam');
  arena.wave = 3;
  arena.spawned = 4;
  arena.enemies.push({ x: 495, y: 300, kind: 'bristleback', health: 0, hit: 0 });
  stepArena(arena, tick, still);
  assert.equal(arena.defeated, 1);
  assert.equal(arena.wave, 3);
  assert.equal(arena.health, MAX_HEALTH);
  assert.equal(arena.zones[0].kind, 'bristle');
  for (let frame = 0; frame < 64; frame++) stepArena(arena, tick, still);
  assert.equal(arena.health, MAX_HEALTH - 24);
  assert.equal(arena.wave, 3);
  for (let frame = 0; frame < 21; frame++) stepArena(arena, tick, still);
  assert.equal(arena.health, MAX_HEALTH - 4);
  assert.equal(arena.wave, 4);
});

test('Mirrorwing reflects one frontal projectile per stance and exposes its rear', () => {
  const arena = weaponTestArena('scatter');
  const enemy = { x: 285, y: 300, kind: 'mirrorwing', health: 6, hit: 0,
    attack: { kind: 'reflect', time: game.REFLECT_WINDUP, heading: { x: -1, y: 0 } } };
  arena.enemies.push(enemy);
  for (let i = 0; i < 2; i++) arena.spores.push({ x: 253, y: 300, velocity: { x: 1, y: 0 }, life: 1 });
  arena.spores.push({ x: 317, y: 300, velocity: { x: -1, y: 0 }, life: 1 });
  stepArena(arena, tick, still);
  assert.equal(arena.enemyShots.length, 1);
  assert.equal(arena.enemyShots[0].reflected, true);
  assert.equal(arena.enemyShots[0].velocity.x, -1);
  assert.equal(enemy.health, 5);
});

test('support weapons are first-break picks and matching loadouts can unlock combos at break two', () => {
  for (const [weapon, support, combo, upgraded] of [
    ['arc', 'arc-beacon', 'crossfeed', 'live-wire'],
    ['cryo', 'gravity-well', 'cold-trap', 'singularity'],
    ['foam', 'gravity-well', 'cold-trap', 'singularity'],
    ['lance', 'shiver-darts', 'brittle-shot', 'rime-fan'],
    ['scatter', 'shiver-darts', 'brittle-shot', 'rime-fan'],
  ]) {
    const arena = newArena('research', 'spore', { map: 'microscope', length: 'quick', weapon });
    assert.equal(completeResearch(arena, combo), false);
    assert.equal(completeResearch(arena, support), true);
    assert.equal(game.equippedSupport(arena.upgrades), support);
    arena.phase = 'research';
    const options = researchUpgrades(arena.upgrades, true, true, weapon);
    assert.ok(options.includes(combo) && options.includes(upgraded));
    assert.ok(options.includes(game.tuningFor(weapon)));
    assert.equal(completeResearch(arena, support), false);
    assert.equal(completeResearch(arena, combo), true);
  }
  assert.equal(game.comboFor('mine', 'arc-beacon'), undefined);
  const classroom = newArena('research');
  assert.equal(completeResearch(classroom, 'arc-beacon'), false);
});

function supportTestArena(weapon, ...upgrades) {
  const arena = newArena('playing', 'spore', { map: 'microscope', length: 'quick', weapon });
  arena.player = { x: 200, y: 300 };
  arena.nextSpawn = 30;
  arena.attackTime = 30;
  arena.upgrades.push(...upgrades);
  return arena;
}

test('an Arc Beacon stays planted, can chain, and freezes on pause', () => {
  const arena = supportTestArena('arc', 'arc-beacon', 'live-wire');
  arena.enemies = [349, 420, 490, 560, 630].map(x => ({ x, y: 300, kind: 'drifter', health: 12, hit: 0 }));
  assert.ok(activatePulse(arena));
  arena.player = { x: 200, y: 125 };
  stepArena(arena, 0.25, still);
  assert.equal(arena.support.discharges, 1);
  assert.equal(arena.support.y, 300);
  assert.deepEqual(Array.from(arena.enemies, enemy => enemy.health), [11, 11, 11, 11, 12]);
  arena.phase = 'paused';
  stepArena(arena, 1, still);
  assert.equal(arena.support.age, 0.25);
});

test('Crossfeed spends its bonus only on a primary hit within beacon range and cooldown', () => {
  const arena = supportTestArena('arc', 'arc-beacon', 'crossfeed');
  const target = { x: 349, y: 300, kind: 'drifter', health: 10, hit: 0 };
  arena.enemies = [target];
  activatePulse(arena);
  for (let shot = 0; shot < 2; shot++) {
    arena.spores.push({ x: 322, y: 300, velocity: { x: 1, y: 0 }, life: 1 });
  }
  stepArena(arena, tick, still);
  assert.equal(target.health, 7);
  assert.ok(arena.support.nextCrossfeed > 0.5);
});

test('Gravity Well groups surface enemies and boosts Foam in Cold Trap builds', () => {
  const arena = supportTestArena('foam', 'gravity-well', 'cold-trap');
  const enemy = { x: 390, y: 300, kind: 'drifter', health: 10, hit: 0 };
  arena.enemies = [enemy];
  assert.equal(activatePulse(arena, { x: 1, y: 0 }), true);
  assert.equal(arena.support.x, 310);
  arena.player = { x: 390, y: 440 };
  arena.devices = [{ kind: 'foam', time: 1.51, radius: 76, damage: 1, x: 390, y: 300 }];
  stepArena(arena, tick, still);
  assert.equal(enemy.health, 8);
  assert.ok(enemy.x < 389, 'pull applies even while the scout is directly below the enemy');
  arena.support.age = game.WELL_DURATION - tick / 2;
  stepArena(arena, tick, still);
  assert.equal(enemy.health, 7);
});

test('Shiver Darts aim with movement and Brittle Shot marks only the first primary hit', () => {
  const arena = supportTestArena('lance', 'shiver-darts', 'brittle-shot');
  const target = { x: 390, y: 300, kind: 'drifter', health: 12, hit: 0 };
  const outside = { x: 390, y: 440, kind: 'drifter', health: 12, hit: 0 };
  arena.enemies = [target, outside];
  activatePulse(arena, { x: 1, y: 0 });
  assert.equal(target.health, 10);
  assert.equal(outside.health, 12);
  assert.ok(target.brittleUntil > 0);
  for (let shot = 0; shot < 2; shot++) {
    arena.spores.push({ x: 365, y: 300, velocity: { x: 1, y: 0 }, life: 1 });
  }
  stepArena(arena, tick, still);
  assert.equal(target.health, 4);
  assert.equal(target.brittleUntil, undefined);
});

test('each solo map gets a different specialist before the wave-three elite', () => {
  for (const [map, kind] of [['microscope', 'burrower'], ['thermal', 'cinderwing'], ['tidal', 'tetherjaw']]) {
    for (const [wave, spawned] of [[2, 3], [3, 0]]) {
      const arena = newArena('playing', 'spore', { map, length: 'quick', weapon: 'prism' });
      Object.assign(arena, { wave, spawned, nextSpawn: 0 });
      stepArena(arena, tick, still);
      assert.equal(arena.enemies.length, 3);
      assert.equal(arena.enemies[0].kind, kind);
    }
  }
});

test('Burrower locks its landing point and ignores damage while underground', () => {
  const arena = supportTestArena('spore');
  const enemy = { x: 345, y: 300, kind: 'burrower', health: 4, hit: 0 };
  arena.enemies = [enemy];
  stepArena(arena, tick, still);
  assert.equal(enemy.attack.kind, 'burrow');
  assert.deepEqual([enemy.attack.target.x, enemy.attack.target.y], [200, 300]);
  for (let frame = 0; frame < 45; frame++) stepArena(arena, tick, still);
  assert.equal(game.isUnderground(enemy), true);
  assert.ok(activatePulse(arena));
  assert.equal(enemy.health, 4);
  for (let frame = 0; frame < 45; frame++) stepArena(arena, tick, still);
  assert.equal(game.isUnderground(enemy), false);
  assert.equal(arena.health, MAX_HEALTH - 21);
});

test('Cinderwing locks a trail and strikes each ring in sequence', () => {
  const arena = supportTestArena('prism');
  arena.player = { x: 250, y: 300 };
  arena.heading = { x: 1, y: 0 };
  const enemy = { x: 100, y: 300, kind: 'cinderwing', health: 4, hit: 0 };
  arena.enemies = [enemy];
  stepArena(arena, tick, still);
  assert.equal(enemy.attack.kind, 'cinders');
  const points = enemy.attack.points;
  assert.deepEqual(Array.from(points, point => point.x), [250, 356, 462]);
  arena.player = { ...points[1] };
  for (let frame = 0; frame < 62; frame++) stepArena(arena, tick, still);
  assert.equal(arena.health, MAX_HEALTH);
  for (let frame = 0; frame < 20; frame++) stepArena(arena, tick, still);
  assert.equal(arena.health, MAX_HEALTH - 17);
});

test('Tetherjaw pulls down its fixed lane and a later sidestep makes it miss', () => {
  for (const evade of [false, true]) {
    const arena = supportTestArena('foam');
    arena.player = { x: 390, y: 300 };
    const enemy = { x: 200, y: 300, kind: 'tetherjaw', health: 4, hit: 0 };
    arena.enemies = [enemy];
    stepArena(arena, tick, still);
    assert.equal(enemy.attack.kind, 'tether');
    if (evade) arena.player.y += 75;
    for (let frame = 0; frame < 58; frame++) stepArena(arena, tick, still);
    assert.equal(arena.player.x, evade ? 390 : 290);
    assert.equal(arena.health, evade ? MAX_HEALTH : MAX_HEALTH - 13);
  }
});
