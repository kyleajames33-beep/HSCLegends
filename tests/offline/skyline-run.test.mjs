import test from 'node:test';
import assert from 'node:assert/strict';
import { loadSourceModule } from '../support/source-harness.mjs';

const { launch, districts, land, flightProblem, stopLabel } = loadSourceModule('lib/skyline-run.ts');

// Solve the displayed prompt independently, including both signs of wind.
function solve(stem) {
  const [a,b,c] = stem.match(/[0-9]+/g).map(Number);
  if (stem.startsWith('Fly')) return [a/b + (stem.includes('headwind') ? c : -c), 'm/s'];
  if (stem.startsWith('Airspeed')) return [(a + (stem.includes('tailwind') ? b : -b))*c, 'm'];
  if (stem.startsWith('Speed')) return [(b-a)/c, 'm/s²'];
  if (stem.includes('final speed')) return [a+b*c, 'm/s'];
  return [a*c + b*c*c/2, 'm'];
}

for (const [id, district] of Object.entries(districts)) {
  test(id + ' · all seeds, lanes and flight prompts have one correct answer and stable positions', () => {
    const counts = [0,0,0,0];
    for (let seed=0; seed<90; seed++) for (let leg=0; leg<7; leg++) for (const lane of [0,1]) {
      const q = flightProblem(id,leg,lane,seed);
      const expected = solve(q.stem).join(' ');
      assert.equal(q.options.length,4);
      assert.equal(new Set(q.options).size,4);
      assert.equal(q.options[q.index],expected);
      assert.ok(q.why.includes(expected));
      assert.deepEqual(flightProblem(id,leg,lane,seed),q);
      counts[q.index]++;
    }
    assert.ok(counts.every(n => n > 250 && n < 380));
  });

  test(id + ' · multiple routes can win and route selection matters even at full marks', () => {
    let wins=0, misses=0;
    for (let path=0; path<128; path++) {
      let f=launch;
      for (let i=0; i<7; i++) {
        const lane=(path>>i)&1;
        if (lane>f.cells) break;
        f=land(id,f,lane,false,true);
        assert.ok(f.cells>=0 && f.cells<=3);
      }
      if (f.leg!==7) continue;
      assert.equal(f.correct,7);
      assert.equal(f.bag,0);
      assert.equal(land(id,f,0,false,true),f);
      if (f.bank>=district.target) wins++;
      else misses++;
    }
    assert.ok(wins>=3 && misses>0);
  });
}

test('shields spend a cell and protect loose gold without earning a pickup or question credit', () => {
  const f=land('harbour',launch,1,false,true);
  assert.equal(f.bag,3);
  assert.equal(f.cells,1);
  assert.equal(land('harbour',f,1,true,true),f);
  assert.deepEqual({...land('harbour',f,0,true,false)}, {bag:3,bank:0,correct:1,leg:2,cells:0});
  assert.equal(land('harbour',f,0,false,false).bag,0);
  assert.equal(launch.cells,2);
});

test('recharge preview honours the cap and dock deposits survive misses', () => {
  assert.equal(stopLabel('charge',2),'+1 cell');
  assert.equal(stopLabel('charge',3),'Full');
  const charged=land('summit',launch,0,false,true);
  assert.equal(charged.cells,3);
  const docked=land('harbour',{...launch,leg:2,bag:6},0,false,true);
  assert.equal(docked.bank,6);
  assert.equal(docked.bag,0);
  const full={...docked,leg:6,bag:4};
  assert.equal(land('harbour',full,0,false,false).bank,6);
  assert.equal(land('harbour',full,0,true,false).bank,10);
  assert.equal(land('harbour',full,1,false,true).bank,15);
});
