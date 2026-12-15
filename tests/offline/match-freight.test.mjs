import test from 'node:test';
import assert from 'node:assert/strict';
import { loadSourceModule } from '../support/source-harness.mjs';

const { createRun, lines, position, dispatch, totals } = loadSourceModule('lib/match-freight.ts');

function seeded(seed) {
  let state = seed;
  return () => {
    state = (Math.imul(1664525, state) + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

// Independently solve from the visible quantities, including unit conversions.
function solve(prompt) {
  const [a,b,c] = prompt.match(/\d+(?:\.\d+)?/g).map(Number);
  if (prompt.includes('in parallel')) return b*b/(a/2);
  if (prompt.includes('winch')) return a*b*10/c;
  if (prompt.includes('Mechanical output')) return a*b*c/100;
  if (prompt.includes('model train')) return a/3.6*b;
  if (prompt.includes('Average motor')) return 0.5*a*b*b/c;
  if (prompt.includes('covers') || prompt.includes('passes a point') || prompt.includes('motor draws')) return a/b;
  if (prompt.includes('uniformly at') && prompt.includes('slows')) return a-b*c;
  if (prompt.includes('km/h')) return a/3.6;
  if (prompt.includes('series')) return c/(a+b);
  if (prompt.includes('resistor')) return b/a;
  if (prompt.includes('junction')) return a-b;
  if (prompt.includes('Kinetic')) return a*b*b/2;
  if (prompt.includes('rises')) return a*b*c;
  if (prompt.includes('efficiency')) return a*b/100;
  if (/force|wave|accelerates|lamp/.test(prompt)) return a*b;
  throw Error(prompt);
}

test('all 20 physics templates produce uniquely matchable answers from visible data', () => {
  for (let line=0; line<lines.length; line++) {
    for (let seed=1; seed<=150; seed++) {
      const { jobs, options } = createRun(line,seeded(seed));
      assert.equal(new Set(options).size,7);
      assert.equal(new Set(jobs.map(j=>j.value)).size,5);
      for (const j of jobs) {
        assert.ok(options.includes(j.value));
        assert.ok(Math.abs(solve(j.prompt)-j.value)<1e-9, j.prompt);
        assert.ok(j.working.endsWith(' = '+j.value+' '+lines[line].unit));
        assert.ok(j.hint.length>10);
      }
    }
  }
});

test('every layout has a complete zero-empty route and two spares remain on the last delivery', () => {
  for (let seed=1; seed<=100; seed++) {
    let run = createRun(seed%lines.length,seeded(seed));
    assert.equal(new Set(run.path).size,4);
    assert.equal(totals(run).stars,0);
    for (const stop of run.path.slice(1)) {
      const index = run.jobs.findIndex(j=>j.from===position(run) && j.to===stop);
      const old = run;
      run = dispatch(run,index,run.jobs[index].value);
      assert.equal(position(run),stop);
      assert.equal(old.options.length,run.options.length+1);
      assert.equal(dispatch(run,index,run.jobs[index].value),run);
    }
    assert.equal(run.options.length,2);
    assert.equal(totals(run).stars,3);
    assert.equal(totals(run).empty,0);
  }
});

test('a wrong pick only excludes it on this job, switching jobs retains history and unsupported actions do nothing', () => {
  const start = createRun(0,seeded(16));
  const wrong = start.jobs[1].value;
  const missed = dispatch(start,0,wrong);
  assert.equal(position(missed),position(start));
  assert.equal(start.misses[0].length,0);
  assert.equal(dispatch(missed,0,wrong),missed);
  assert.equal(dispatch(missed,7,wrong),missed);
  assert.equal(dispatch(missed,0,99),missed);
  const delivered = dispatch(missed,1,wrong);
  assert.equal(delivered.log.length,1);
  assert.equal(delivered.misses[0][0],wrong);
  assert.equal(dispatch(delivered,1,'hint'),delivered);
  assert.equal(dispatch(delivered,0,wrong),delivered);
});

test('assistance and empty distance affect separate stars without blocking completion', () => {
  let run = createRun(1,seeded(42));
  run = dispatch(run,0,'hint');
  assert.equal(dispatch(run,0,'hint'),run);
  let empty = 0;
  for (const stop of run.path.slice(0,-1).reverse()) {
    const index = run.jobs.findIndex((j,i)=>j.from===stop && !run.log.some(r=>r.job===i));
    empty += Math.abs(position(run)-stop);
    run = dispatch(run,index,run.jobs[index].value);
  }
  assert.ok(empty>0);
  assert.equal(totals(run).empty,empty);
  assert.equal(totals(run).clean,4);
  assert.equal(totals(run).stars,1);
  assert.equal(totals({...run,hints:[]}).stars,2);
});
