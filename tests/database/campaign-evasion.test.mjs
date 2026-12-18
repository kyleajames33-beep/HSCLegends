import test from 'node:test';
import assert from 'node:assert/strict';
import { verifyWin } from './campaign-verifier.mjs';

const owner = '00000000-0000-0000-0000-000000000001';
const attempt = {
  user_id: owner, attempt_id: '00000000-0000-0000-0000-000000000002',
  subject: 'biology', expected_stage: 1,
  deck: Array.from({length: 6}, (_, i) => ({ id: 'q' + i, options: ['A', 'B'], correct_index: i % 2 })),
};
const answers = attempt.deck.map(card => ({ id: card.id, choice: card.correct_index }));
const volley = { skill: 'volley', target: 'core', answers: [] };
const charge = start => ({ ...volley, answers: answers.slice(start, start + 2) });
const guard = { ...volley, skill: 'guard' };
const fight = moves => verifyWin(attempt, owner, moves);
const perfect = { ...volley, steps: [2, 2] };

test('Bubble jet perfect grants next-turn Pierce by default, partial skips and misses do not', () => {
  // Three volleys deal 99 before a perfect defence grants +6 to the next strike.
  for (const opening of [perfect, { ...perfect, bonus: 'pierce' }]) {
    assert.equal(fight([opening, charge(0), charge(2)]).attempt_id, attempt.attempt_id);
  }
  for (const steps of [[], [2], [1, 1], [2, 3]]) {
    assert.throws(() => fight([{ ...volley, steps }, charge(0), charge(2)]), /No victory/);
    assert.throws(() => fight([{ ...volley, steps, bonus: 'pierce' }]), /Invalid move/);
  }
});

test('Ward protects a close finish and Drain changes the incoming pattern only after half health', () => {
  const finish = (opening, tactic, count) => fight([opening, { ...charge(0), tactic },
    ...Array(count).fill(guard), charge(2), charge(4)]);
  const ward = { ...perfect, bonus: 'ward' };
  assert.equal(finish(ward, 'breach', 8).user_id, owner);
  assert.throws(() => finish({ ...volley, steps: [2] }, 'breach', 8), /after battle ended/);
  assert.throws(() => finish(ward, 'breach', 9), /after battle ended/);
  assert.equal(finish(ward, 'drain', 9).user_id, owner);
  // Reef shell gains a third echo under Drain. Breach has only two lanes to resolve.
  const echo = { ...charge(2), steps: [1, 2, 3] };
  assert.equal(fight([volley, { ...charge(0), tactic: 'drain' }, echo, charge(4)]).user_id, owner);
  assert.throws(() => fight([volley, { ...charge(0), tactic: 'breach' }, echo]), /Invalid move/);
});

test('reject forged benefits, impossible paths, off-phase choices and defence after the final hit', () => {
  for (const delta of [{ steps: [0] }, { steps: [2, 4] }, { steps: [2, 2, 2] }, { steps: [2.1] },
    { steps: '22' }, { steps: null }, { perfect: true }, { bonus: 'ward' }, { tactic: 'drain' },
    { steps: [2, 2], bonus: 'extra' }, { steps: [2, 2], received: 0 }]) {
    assert.throws(() => fight([{ ...volley, ...delta }]), /Invalid move/);
  }
  assert.throws(() => fight([volley, { ...charge(0), tactic: 'extra' }]), /Invalid move/);
  assert.throws(() => fight([volley, charge(0), { ...charge(2), tactic: 'drain' }]), /Invalid move/);
  assert.throws(() => fight([perfect, charge(0), { ...charge(2), steps: [2] }]), /Invalid move/);
  assert.throws(() => fight([volley, { ...guard, steps: [2, 1, 0], bonus: 'ward' }]), /Invalid move/);
});
