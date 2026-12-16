import test from 'node:test';
import assert from 'node:assert/strict';
import { loadSourceModule } from '../support/source-harness.mjs';

const { capacity, current, emptyCoast, sheltered, transmit } = loadSourceModule('lib/night-watch.ts');

test('currents rotate independently of answers and default to shelter', () => {
  for (let turn = 0; turn < 10; turn++) {
    assert.deepEqual([0,1,2].map(j => current(turn,j).gain).sort(), [1,2,3]);
    const choice = sheltered(emptyCoast, turn);
    assert.equal(current(turn, choice).surge, false);
    assert.equal(current(turn, choice).gain, 2);
  }
  assert.equal(sheltered([5,2,1], 0), 2);
  assert.equal(sheltered([5,2,5], 0), 1);
});

test('misses only drain exposed charge and lit towers are locked', () => {
  const coast = [3,1,5];
  assert.deepEqual([...transmit(coast,0,1,false)], [2,0,5]);
  assert.deepEqual([...transmit(coast,0,0,false)], coast);
  assert.deepEqual([...transmit(coast,2,2,false)], coast);
  assert.deepEqual([...transmit([3,4,5],0,1,true)], [3,5,5]);
  assert.deepEqual([...transmit([0,0,5],0,1,false)], [0,0,5]);
  assert.deepEqual(coast,[3,1,5]);
});

test('three well timed bursts and three sheltered answers finish early', () => {
  let power = emptyCoast;
  for (const [turn,j] of [1,0,2,0,2,1].entries()) {
    power = transmit(power,turn,j,true);
  }
  assert.deepEqual([...power], [capacity,capacity,capacity]);
  assert.deepEqual([...emptyCoast],[0,0,0]);
  assert.equal(sheltered(power,6), -1);
  assert.equal(transmit(power,6,-1,false),power);
});

test('every route keeps charge bounded, locks lit beacons and has a valid default', () => {
  for (let a = 0; a <= capacity; a++) for (let b = 0; b <= capacity; b++) for (let c = 0; c <= capacity; c++) {
    const power = [a,b,c];
    for (let turn = 0; turn < 3; turn++) {
      const choice = sheltered(power, turn);
      assert.equal(choice === -1, power.every(n => n === capacity));
      if (choice !== -1) assert.ok(power[choice] < capacity);
      for (const station of [0,1,2]) for (const correct of [true,false]) {
        const next = transmit(power, turn, station, correct);
        next.forEach((n, j) => {
          assert.ok(n >= 0 && n <= capacity);
          if (power[j] === capacity) assert.equal(n, capacity);
          if (correct && station !== j) assert.equal(n, power[j]);
          if (!correct) assert.ok(n <= power[j]);
        });
      }
    }
  }
});
