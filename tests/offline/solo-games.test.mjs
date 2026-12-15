import test from 'node:test';
import assert from 'node:assert/strict';
import { loadSourceModule } from '../support/source-harness.mjs';

const { matchPairs } = loadSourceModule('lib/match-pairs.ts');
const { isCloseEnough } = loadSourceModule('lib/fuzzy.ts');

test('Match rejects repeated prompts and identical answer cards without mutating the pool', () => {
  const pool = [['One','ATP'],['Two',' atp '],['One','DNA'],['Four',' '],['Five','RNA']]
    .map(([stem, answer]) => ({ stem, correct_index: 1, options: ['Other', answer] }));
  const before = JSON.stringify(pool);
  const pairs = matchPairs(pool, 5);
  assert.equal(pairs.length, 2);
  assert.equal(pairs[0], pool[0]);
  assert.equal(pairs[1], pool[4]);
  assert.equal(matchPairs(pool, 1).length, 1);
  assert.equal(JSON.stringify(pool), before);
});

test('Type it rejects different values, signs, short terms and formulae', () => {
  for (const [typed, answer] of [['2','3'],['42','-42'],['10 m','10 M'],['Na','Na+'],['RNA','DNA'],['CO2','CO'],['','A']]) {
    assert.equal(isCloseEnough(typed, answer), false, answer);
  }
});

test('Type it accepts ordinary spelling slips, articles and unicode minus', () => {
  assert.ok(isCloseEnough('the nucleus.', 'Nucleus'));
  assert.ok(isCloseEnough('photosynthisis', 'photosynthesis'));
  assert.ok(isCloseEnough('−2', '-2'));
});

test('Recall rejects known distractors even when they look like a typo', () => {
  const { gradeRecall } = loadSourceModule('lib/fuzzy.ts');
  assert.equal(gradeRecall('The anion.', ['cation', 'anion'], 0), false);
  assert.equal(gradeRecall('the neuron', ['neuron', 'neutron'], 0), true);
  assert.equal(gradeRecall('neutron', ['neuron', 'neutron'], 0), false);
  assert.equal(gradeRecall('Co', ['CO', 'Co'], 0), false);
  assert.equal(gradeRecall('CO', ['CO', 'Co'], 0), true);
});
