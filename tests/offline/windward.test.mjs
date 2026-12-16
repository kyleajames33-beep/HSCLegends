import test from 'node:test';
import assert from 'node:assert/strict';
import { loadSourceModule } from '../support/source-harness.mjs';

const { islands, forecast, bestPlan, dispatch, readBalance, summary, opportunity } = loadSourceModule('lib/windward.ts');

test('All 972 schedules conserve energy and the reported best income and decision costs agree', () => {
  for (const [site,island] of islands.entries()) {
    const schedules = new Set();
    for (let offset=0;offset<4;offset++) {
      const grid = forecast(site,offset);
      assert.deepEqual(Array.from(grid.shifts,s => s.name),['Dawn','Noon','Dusk','Night']);
      const best = bestPlan(grid);
      schedules.add(best.route.map(r => r.job).join());
      let max = 0;
      for (let route=0;route<81;route++) {
        let bank = island.initial;
        let pay = 0;
        let cancelled = 0;
        let lost = 0;
        const log = [];
        for (let i=0;i<4;i++) {
          const job = Math.floor(route/3**i)%3;
          const { wind,hours,pay:rates } = grid.shifts[i];
          const expected = bank + hours*(wind-[0,2,4][job]);
          const e = dispatch(grid,i,bank,job);
          assert.equal(e.balance,expected);
          if (expected<0) cancelled++;
          else pay += rates[job];
          bank = expected<0 ? bank+wind*hours : expected;
          assert.equal(e.after + e.spill,bank);
          bank = Math.min(bank,grid.capacity);
          assert.equal(e.after,bank);
          log.push({...e,prediction:expected});
          const gap = opportunity(grid,e).cost;
          assert.ok(gap>=0);
          lost += gap;
        }
        const result = summary(grid,log);
        assert.equal(result.cash,pay);
        assert.equal(result.faults,cancelled);
        assert.equal(result.won,pay>=grid.target && !cancelled);
        if (!cancelled) max = Math.max(pay,max);
        assert.equal(pay+lost,best.cash);
      }
      assert.equal(best.cash,max);
      assert.ok(max>=grid.target);
      assert.equal(best.route.length,4);
      assert.ok(best.route.every(r => !r.failed));
    }
    assert.ok(schedules.size>=3);
  }
});

test('A correct prediction of a shortfall still cancels the job and saves generation', () => {
  const e = dispatch(islands[2],0,4,2);
  assert.equal(e.balance,-2);
  assert.equal(e.after,6);
  assert.equal(e.revenue,0);
  assert.equal(e.failed,true);
  const overflow = dispatch(islands[0],0,2,0);
  assert.equal(overflow.balance,10);
  assert.equal(overflow.spill,2);
  assert.equal(overflow.after,8);
});

test('Income cannot substitute for the required three calculations', () => {
  for (const island of islands) {
    const plan = bestPlan(island);
    const log = plan.route.map(e => ({ ...e,prediction:e.balance }));
    assert.equal(summary(island,log.slice(0,3)).won,false);
    log[0].prediction++;
    assert.equal(summary(island,log).won,true);
    log[1].prediction++;
    assert.equal(summary(island,log).won,false);
  }
});

test('Only complete signed integers are accepted and invalid loads cannot run', () => {
  for (const s of ['','-','2.5','1e1','12kWh','-0','001','100',' 2','2 ']) assert.equal(readBalance(s),null);
  for (const s of ['0','10','-2','-12']) assert.equal(readBalance(s),Number(s));
  for (const job of [-1,1.5,3]) assert.throws(() => dispatch(islands[0],0,2,job),/Invalid/);
});
