import test from 'node:test';
import assert from 'node:assert/strict';
import { loadSourceModule } from '../support/source-harness.mjs';

const { practiceDeck, specialMove, strikeDamage } = loadSourceModule('lib/campaign-practice.ts');

test('practice encounter is self-contained with four distinct options per question', () => {
  assert.equal(practiceDeck.length, 8);
  assert.equal(new Set(practiceDeck.map(q => q.stem)).size, practiceDeck.length);
  for (const q of practiceDeck) {
    assert.equal(new Set(q.options).size, 4);
    assert.ok(q.options[q.correct_index] && q.explanation);
    assert.equal(q.id, undefined);
  }
});

test('interrupt costs a special and only triggers during a charge at a streak of two or more', () => {
  for (const charging of [true, false]) {
    for (const combo of [0, 1, 2, 3, 5]) {
      const move = specialMove(charging, combo);
      const empowered = charging && combo >= 2;
      assert.equal(move.interrupt, empowered);
      assert.equal(move.damage, empowered ? 60 : 45);
    }
  }
});

test('strike damage follows both streak thresholds', () => {
  assert.deepEqual([0, 2, 3, 4, 5, 10].map(strikeDamage), [14, 14, 21, 21, 28, 28]);
});
