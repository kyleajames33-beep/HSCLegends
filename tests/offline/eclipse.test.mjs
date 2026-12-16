import test from 'node:test';
import assert from 'node:assert/strict';
import { loadSourceModule } from '../support/source-harness.mjs';

const { arenas, start, resolve, outcome, retry, costs } = loadSourceModule('lib/eclipse.ts');

test('Eclipse uses 18 original practice cards with four unique options and explanations', () => {
  const cards = arenas.flatMap(a => a.cards);
  assert.equal(new Set(cards.map(q => q.stem)).size,18);
  for (const q of cards) {
    assert.equal(new Set(q.options).size,4);
    assert.ok(q.options[q.key] && q.why);
    assert.equal(q.id,undefined);
  }
});

test('All arenas can be won, but none on fewer than the required correct answers', () => {
  for (const [i,arena] of arenas.entries()) {
    const results = new Set();
    let minimum = Infinity;
    const seen = new Set();
    function explore(state, correct) {
      const key = JSON.stringify([state,correct]);
      if (seen.has(key)) return;
      seen.add(key);
      const end = outcome(arena,state);
      if (end) {
        results.add(end);
        assert.equal(resolve(arena,state,0,'Hold'),null);
        if (end === 'Guardian defeated') minimum = Math.min(minimum,correct);
        return;
      }
      const answer = arena.cards[state.turn].key;
      for (const move of Object.keys(costs)) {
        for (const pick of [answer,(answer+1)%4]) {
          const turn = resolve(arena,state,pick,move);
          const bank = Math.min(5,state.energy + (pick===answer ? 2 : 0));
          const wave = arena.wave[state.turn];
          if (bank < costs[move] || (move==='Mirror' && !wave)) {
            assert.equal(turn,null);
            continue;
          }
          assert.equal(turn.next.energy,bank-costs[move]);
          assert.equal(turn.next.turn,state.turn+1);
          assert.ok(turn.next.hull >= 0 && turn.next.core >= 0);
          if (move==='Mirror' || turn.next.core===0) assert.equal(turn.next.hull,state.hull);
          explore(turn.next,correct+Number(turn.correct));
        }
      }
    }
    explore(start(arena),0);
    assert.equal(minimum,[3,4,4][i]);
    assert.deepEqual(results,new Set(['Guardian defeated','Ship down','Eclipse ended']));
  }
});

test('A finishing Nova cancels lethal damage and Mirror returns the wave even on a miss with saved energy', () => {
  const arena = arenas[0];
  const state = { hull:1, core:5, energy:3, turn:3 };
  const nova = resolve(arena,state,0,'Nova');
  assert.equal(nova.damage,5);
  assert.equal(nova.next.hull,1);
  assert.equal(outcome(arena,nova.next),'Guardian defeated');
  const mirror = resolve(arena,state,0,'Mirror');
  assert.equal(mirror.correct,false);
  assert.equal(mirror.next.energy,1);
  assert.equal(mirror.next.core,1);
  assert.equal(mirror.hit,0);
  assert.equal(resolve(arena,state,-1,'Hold'),null);
  assert.equal(resolve(arena,state,4,'Hold'),null);
});

test('Retry prioritises errors and unseen questions without changing the prior review or carrying energy', () => {
  const arena = arenas[0];
  const original = [...arena.cards];
  const first = resolve(arena,start(arena),1,'Hold');
  const second = resolve(arena,first.next,0,'Mirror');
  const again = retry(arena,[first,second]);
  assert.deepEqual([...again.cards],[...original.slice(1),original[0]]);
  assert.deepEqual([...arena.cards],original);
  assert.equal(start(again).energy,0);
  assert.equal(again.wave,arena.wave);
});
