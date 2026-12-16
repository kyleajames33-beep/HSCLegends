import test from 'node:test';
import assert from 'node:assert/strict';
import { loadSourceModule } from '../support/source-harness.mjs';

const { begin, missions, mix, reserveHint, unchanged, label } = loadSourceModule('lib/glacier.ts');
const add = (run, pours) => pours.reduce((r,source) => mix(r,{type:'pour',source}), run);
const testMix = run => mix(run,{type:'test'});
const next = run => mix(run,{type:'next'});

// Independent enumeration by stock quantities and displayed molarity.
function recipes(stock, target) {
  const answer = [];
  const [ml, concentration] = label(target).split(' · ').map(parseFloat);
  for (let a=0; a<=stock[0]; a++)
    for (let b=0; b<=stock[1]; b++)
      for (let c=0; c<=stock[2]; c++)
        for (let d=0; d<=stock[3]; d++) {
          if ((a+b+c+d)*50 !== ml) continue;
          if (Math.abs((b*.2+c*.4+d*.8)*50/ml - concentration) > 1e-9) continue;
          const counts = [a,b,c,d];
          answer.push({
            pours: counts.flatMap((n,i) => Array(n).fill(i)),
            stock: counts.map((n,i) => stock[i]-n),
          });
        }
  return answer;
}

function possible(stock, [current,...rest]) {
  return !current || recipes(stock,current).some(r => possible(r.stock,rest));
}

missions.forEach((mission, i) => {
  test(mission.name + ' accepts every viable route and flags every stock conflict without penalty', () => {
    let conflicts = 0;
    function explore(state) {
      const [target,...rest] = mission.targets.slice(state.sealed.length);
      let wins = 0;
      for (const { pours,stock } of recipes(state.stock,target)) {
        const result = testMix(add(state,pours));
        assert.equal(result.misses,0);
        assert.equal(testMix(result),result);
        if (!possible(stock,rest)) {
          assert.equal(result.phase,'reserve');
          assert.ok(reserveHint(result).includes('less'));
          assert.equal(result.stock,state.stock);
          assert.equal(unchanged(next(result)),true);
          conflicts++;
          continue;
        }
        assert.deepEqual([...result.stock],stock);
        if (!rest.length) {
          assert.equal(result.phase,'won');
          assert.equal(next(result),result);
          assert.equal(result.checks,3);
          wins++;
        } else {
          assert.equal(result.phase,'sealed');
          wins+=explore(next(result));
        }
      }
      return wins;
    }
    assert.equal(explore(begin(mission)),[5,6,6][i]);
    assert.ok(conflicts>0);
  });
});

test('wrong concentrations lose one life each and repeated recipes cannot spend the second', () => {
  const initial = begin(missions[0]);
  const miss = testMix(add(initial,[0,0,0,1]));
  assert.equal(miss.phase,'miss');
  assert.equal(miss.misses,1);
  assert.equal(miss.stock,initial.stock);
  const edit = next(miss);
  assert.equal(testMix(edit),edit);
  const reordered = add(mix(edit,{type:'clear'}),[1,0,0,0]);
  assert.equal(testMix(reordered),reordered);
  const out = testMix(add(mix(edit,{type:'undo'}),[2]));
  assert.equal(out.phase,'out');
  assert.equal(next(out),out);
  assert.equal(out.checks,2);
  assert.equal(out.sealed.length,0);
  const recovered = testMix(add(mix(edit,{type:'clear'}),[1,1,2,2]));
  assert.equal(recovered.phase,'sealed');
  assert.equal(recovered.misses,1);
});

test('volume, stock and input limits apply before grading', () => {
  const start = begin(missions[0]);
  assert.equal(testMix(start), start);
  for (const source of [4,-1,0.2,NaN]) assert.equal(add(start,[source]),start);
  const noWater = add(start,[0,0,0]);
  assert.equal(add(noWater,[0]),noWater);
  const full = add(noWater,[2]);
  assert.equal(add(full,[1]),full);
  assert.equal(mix(full,{type:'undo'}).pours.length,3);
  assert.deepEqual([...start.stock],[3,4,3,3]);
});
