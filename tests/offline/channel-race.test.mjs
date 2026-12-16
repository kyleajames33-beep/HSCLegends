import test from 'node:test';
import assert from 'node:assert/strict';
import { loadSourceModule } from '../support/source-harness.mjs';

const { chartCount, exits, makeChart, fleet, voyage, position, result } = loadSourceModule('lib/channel-race.ts');

const paths = ['ABEG','ABDEG','ABDFG','ABDG','ACFG','ACDEG','ACDFG','ACDG','ADEG','ADFG','ADG'];

test('Channel Race offers every legal route, with no shortcuts or off-route boosts', () => {
  function walk(path) {
    if (path.endsWith('G')) return [path];
    assert.ok(path.length < 5);
    return Array.from(exits(path.at(-1))).flatMap(edge => walk(path + edge[1]));
  }
  assert.deepEqual(walk('A').sort(), paths.slice().sort());
  assert.equal(exits('G').length, 0);
  const bay = makeChart(2,0);
  for (const [path,boost] of [['AG',''], ['BDG',''], ['ADBG',''], ['ABEG','FG'], ['ABEG','ABEG']]) {
    assert.throws(() => voyage(bay,{path,boost}), /Invalid/);
  }
  assert.throws(() => voyage(makeChart(0,0),{path:'ADG',boost:'AD'}), /Invalid/);
});

test('All 24 charts give the rival a beatable legal time under the same rules', () => {
  assert.equal(chartCount,8);
  for (const site of [0,1,2]) {
    const seen = new Set();
    const winners = new Set();
    for (let i=0;i<chartCount;i++) {
      const chart = makeChart(site,i);
      seen.add(Object.keys(chart.times).sort().map(k => chart.times[k]).join(','));
      const times = new Set();
      for (const path of paths) {
        const edges = Array.from(path.slice(1),(_,j) => path.slice(j,j+2));
        for (const boost of site === 2 ? edges : ['']) {
          let minute = 0;
          for (const edge of edges) {
            if (site === 1 && edge.startsWith('D')) minute = Math.max(minute,13);
            const cost = chart.times[edge] / (edge === boost ? 2 : 1);
            assert.ok(cost > 0 && Number.isInteger(cost));
            minute += cost;
          }
          assert.equal(voyage(chart,{path,boost}).total,minute);
          times.add(minute);
        }
      }
      const [first,second] = [...times].sort((a,b) => a-b);
      const { best,rival } = fleet(chart);
      assert.equal(best.total,first);
      assert.equal(rival.total,second);
      assert.ok(paths.includes(rival.path));
      assert.equal(voyage(chart,rival).total,second);
      winners.add(best.path);
    }
    assert.equal(seen.size,chartCount);
    assert.ok(winners.size >= 3);
  }
});

test('Replay stops at D until the tide turns and sails at the adjusted speed', () => {
  const gate = voyage(makeChart(1,0),{path:'ADG',boost:''});
  assert.equal(gate.total,18);
  assert.equal(gate.legs[1].wait,7);
  assert.equal(position(gate,6).waiting,true);
  assert.equal(position(gate,12.99).fraction,0);
  assert.equal(position(gate,13).waiting,false);
  assert.equal(position(gate,15.5).fraction,.5);
  assert.equal(position(gate,18).edge,'GG');
  const boosted = voyage(makeChart(2,0),{path:'ADFG',boost:'AD'});
  assert.equal(position(boosted,2.5).fraction,.5);
  assert.equal(position(boosted,5).edge,'DF');
  assert.equal(boosted.total,13);
});

test('Winning requires both a faster crossing and an exact prediction', () => {
  const chart = makeChart(0,0);
  const { best, rival } = fleet(chart);
  const slow = voyage(chart,{path:'ACFG',boost:''});
  assert.equal(result(best,rival,12),'Check your time');
  assert.equal(result(best,rival,13),'Race won');
  assert.equal(result(rival,rival,16),'Dead heat');
  assert.equal(result(slow,rival,17),'Rival wins');
});
