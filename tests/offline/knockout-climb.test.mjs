import test from 'node:test';
import assert from 'node:assert/strict';
import { loadSourceModule } from '../support/source-harness.mjs';

const { stages, newClimb, climb } = loadSourceModule('lib/knockout-climb.ts');
const start = (s, route = 'ridge') => climb(s, {type:'start', route, now:1000});
const answer = (s, choice, now = 2000) => climb(s, {type:'answer', choice, now});
const next = s => climb(s, {type:'next'});
const arm = (s, now = 1500) => climb(s, {type:'shield', now});

test('both chemistry routes have distinct choices, feedback and the intended answer keys', () => {
  const expected = {
    ridge: ['0.50 mol', '0.20 mol/L', 'Negative', 'Forward and reverse rates', '3', 'Hydroxyl'],
    summit: ['0.50 mol', '0.10 mol/L', '105 kJ/mol', 'K/4', '0.020 mol/L', 'Propan-1-ol and ethanoic acid'],
  };
  for (const [route, keys] of Object.entries(expected)) {
    assert.deepEqual(Array.from(stages, stage => stage[route].options[stage[route].answer]), keys);
    for (const stage of stages) {
      const q = stage[route];
      assert.equal(new Set(q.options).size,4);
      assert.ok(q.why && q.stem);
    }
  }
});

test('every route combination can reach the peak with the correct score and no double submissions', () => {
  for (let path = 0; path < 64; path++) {
    let state = newClimb();
    let score = 0;
    stages.forEach((stage, i) => {
      const route = path & (1 << i) ? 'summit' : 'ridge';
      score += route === 'summit' ? 175 : 100;
      state = start(state, route);
      assert.equal(start(state), state);
      assert.equal(answer(state, -1), state);
      state = answer(state, stage[route].answer);
      assert.equal(answer(state, 0), state);
      assert.equal(arm(state), state);
      state = next(state);
    });
    assert.equal(state.phase, 'result');
    assert.equal(state.history.reduce((n,a) => n + a.points, 0), score);
    assert.equal(start(state), state);
  }
});

test('shield saves one miss for zero points, is consumed on a correct answer and can be disarmed', () => {
  const first = start(newClimb());
  const protectedRound = arm(first);
  assert.equal(arm(protectedRound).shield, 'ready');
  assert.equal(answer(protectedRound, 0).shield, 'spent');
  const saved = answer(protectedRound, 1);
  assert.equal(saved.history[0].saved, true);
  assert.equal(saved.history[0].points, 0);
  const second = start(next(saved));
  assert.equal(arm(second), second);
  assert.equal(next(answer(second, 1)).phase, 'result');
  assert.equal(next(answer(arm(protectedRound), 1)).phase, 'result');
});

test('deadline resolves exactly once, including clicks before a delayed timer tick', () => {
  const timed = start(newClimb(true));
  assert.equal(timed.deadline, 26000);
  assert.equal(start(newClimb(true),'summit').deadline, 36000);
  assert.equal(climb(timed, {type:'expire',now:25999}),timed);
  assert.equal(answer(timed,0,25999).history[0].points,100);
  const expired = answer(timed,0,26000);
  assert.equal(expired.history[0].choice,null);
  assert.equal(next(expired).phase,'result');
  assert.equal(next(arm(timed,26000)).phase,'result');
  assert.equal(arm(arm(timed),26000).history[0].saved,true);
  const saved = climb(arm(timed), {type:'expire',now:27000});
  assert.equal(saved.history[0].saved,true);
  assert.equal(climb(saved,{type:'expire',now:28000}),saved);
  const again = climb(saved, {type:'restart'});
  assert.equal(again.timed,true);
  assert.equal(again.history.length,0);
  assert.equal(again.shield,'ready');
  const relaxed = start(newClimb());
  assert.equal(climb(relaxed,{type:'expire',now:999999}),relaxed);
});
