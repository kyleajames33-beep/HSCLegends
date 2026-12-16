import test from 'node:test';
import assert from 'node:assert/strict';
import { loadSourceModule } from '../support/source-harness.mjs';

const { survey, species, itinerary, allocations, inspect, findings, assess, spread, parseEstimate } =
  loadSourceModule('lib/reef-census.ts');

function sample(reef,plan) {
  return itinerary(plan).map(({zone,plot}) => ({
    zone,plot,selected:reef.zones[zone].plots[plot].flatMap((kind,i) => kind===reef.target ? [i] : []),
  }));
}

test('All four species and six plans give distinct plots with exact, area-weighted estimates', () => {
  assert.equal(species.length,4);
  assert.equal(new Set(allocations.map(p => p.join())).size,6);
  for (const bad of [[1,1,1],[0,3,2],[3,3,1],[1,4],[1,1.5,2.5]]) assert.equal(itinerary(bad).length,0);
  for (let target=0;target<4;target++) {
    const reef = survey(target,()=>.37);
    for (const zone of reef.zones) {
      assert.equal(zone.plots.length,zone.area);
      for (const cells of zone.plots) {
        assert.equal(cells.length,12);
        assert.ok(cells.includes(target) && cells.some(v => v!==target));
        assert.ok(cells.every(v => species[v]));
      }
    }
    for (const plan of allocations) {
      const log = sample(reef,plan);
      assert.equal(new Set(log.map(e => e.zone+'-'+e.plot)).size,5);
      const values = reef.zones.map((z,i) => z.area/plan[i] * log.filter(e => e.zone===i).reduce((n,e)=>n+e.selected.length,0));
      const total = values.reduce((a,b) => a+b);
      assert.ok(Number.isInteger(total));
      for (let i=0;i<3;i++) {
        assert.equal(assess(reef,log,total,i).won,values[i]===Math.max(...values));
        assert.equal(assess(reef,log,total+1,i).won,false);
      }
    }
  }
});

test('A wrong animal with the same tally counts as a miss but never corrupts verified counts', () => {
  const reef = survey(0,()=>.99);
  const log = sample(reef,[1,3,1]);
  const rows = findings(reef,log);
  const total = rows.reduce((sum,row) => sum+row.estimate,0);
  const leader = rows.findIndex(row => row.estimate===Math.max(...rows.map(v=>v.estimate)));
  for (let i=0;i<2;i++) {
    const e = log[i];
    e.selected[0] = reef.zones[e.zone].plots[e.plot].findIndex(k=>k!==reef.target);
    assert.equal(inspect(reef,e).missed,1);
    assert.equal(inspect(reef,e).extra,1);
    assert.deepEqual(findings(reef,log),rows);
    const result = assess(reef,log,total,leader);
    assert.equal(result.hits,4-i);
    assert.equal(result.won,i===0);
  }
  assert.equal(assess(reef,log.slice(0,4),total,leader).won,false);
});

test('Equally large habitat estimates accept any tied leader, even if the true population differs', () => {
  const reef = survey(0,()=>.99);
  // 6 animals × 6 m², 2 × 18 m² and 3 × 12 m².
  for (const [i,n] of [6,2,3].entries()) {
    for (let j=0;j<3;j++) reef.zones[i].plots[j]=Array.from({length:12},(_,k)=>Number(k>=n));
  }
  const log = sample(reef,[2,2,1]);
  for (const choice of [0,1,2]) {
    const outcome = assess(reef,log,108,choice);
    assert.notEqual(outcome.actual,108);
    assert.equal(outcome.won,true);
    assert.equal(assess(reef,log,outcome.actual,choice).won,false);
  }
});

test('Reported spread agrees with exhaustive sampling without replacement in each habitat', () => {
  const reef = survey(2,()=>.41);
  const variances = reef.zones.map(({area,plots}) => {
    const counts = plots.map(p => p.filter(id=>id===2).length);
    const actual = counts.reduce((a,b)=>a+b);
    return [1,2,3].map(n => {
      const errors = [];
      function draw(first,left,sum) {
        if (!left) { errors.push((area*sum/n-actual)**2); return; }
        for (let i=first;i<area;i++) draw(i+1,left-1,sum+counts[i]);
      }
      draw(0,n,0);
      return errors.reduce((a,b)=>a+b)/errors.length;
    });
  });
  for (const plan of allocations) {
    const exact = Math.sqrt(plan.reduce((sum,n,i) => sum+variances[i][n-1],0));
    assert.ok(Math.abs(spread(reef,plan)-exact)<1e-9);
  }
});

test('Population predictions reject malformed or truncated input', () => {
  for (const input of ['','01','1000','17.5','1e2',' 13','-1','12x']) assert.equal(parseEstimate(input),null);
  for (const input of ['0','92','144','271']) assert.equal(parseEstimate(input),Number(input));
});
