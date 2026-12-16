import test from 'node:test';
import assert from 'node:assert/strict';
import { loadSourceModule } from '../support/source-harness.mjs';

const {
  passes, schedule, quote, parseGuess, deliver, optimum, score, distribution, sampleTrips,
} = loadSourceModule('lib/summit-pact.ts');

test('Summit Pact: all 12 days have achievable targets and correct odds for all 960 plans', () => {
  const seen = new Set();
  for (let site=0; site<passes.length; site++) {
    for (let day=0; day<4; day++) {
      const route = schedule(site,day);
      seen.add(JSON.stringify(route));
      const best = optimum(route);
      let maximum = 0;
      for (let moves=0; moves<16; moves++) {
        // -1 saves the double, 0 through 3 spend it on the corresponding leg.
        for (let boost=-1; boost<4; boost++) {
          let history = [];
          let expected = 0;
          let shares = 0;
          const branches = [];
          for (const [i,leg] of route.entries()) {
            const steal = Boolean(moves & (1<<i));
            const penalty = i===0 ? 0 : moves & (1<<(i-1)) ? -30 : 20;
            const odds = leg.base + penalty;
            assert.ok(odds>=0 && odds<=100);
            const payout = leg.load*(i===boost ? 2 : 1)/(steal ? 1 : 2);
            const ev = payout*odds/100;
            assert.ok(Number.isInteger(ev));
            const choice = { move:steal?'Steal':'Share', double:i===boost };
            history = deliver(route,history,i,choice,String(ev),()=>0.5);
            assert.equal(history[i].odds,odds);
            assert.equal(history[i].payout,payout);
            branches.push({odds,payout});
            expected+=ev;
            if (!steal) shares++;
          }
          if (shares>=2) maximum = Math.max(maximum,expected);
          const result = score(best,history);
          assert.equal(result.expected,expected);
          assert.equal(result.won,shares>=2 && expected>=result.target);

          // Enumerate every rival sequence, including zero-probability paths.
          const weights = new Map();
          for (let rival=0; rival<16; rival++) {
            let total = 0;
            let weight = 1;
            for (const [i,b] of branches.entries()) {
              if (rival & (1<<i)) { total+=b.payout; weight*=b.odds; }
              else weight*=100-b.odds;
            }
            if (weight) weights.set(total,(weights.get(total)??0)+weight);
          }
          const bars = distribution(history);
          assert.equal(bars.length,weights.size);
          for (const bar of bars) assert.equal(bar.percent,weights.get(bar.total)/1e6);
          assert.ok(Math.abs(bars.reduce((n,b)=>n+b.percent*b.total/100,0)-expected)<1e-9);
        }
      }
      assert.ok(maximum>0);
      assert.equal(score(best,[]).maximum,maximum);
      assert.ok(best.filter(b=>b.move==='Share').length>=2);
      assert.ok(best.filter(b=>b.double).length<=1);
      assert.equal(score(best,[]).target,Math.floor(maximum*9/50)*5);
    }
  }
  assert.equal(seen.size,12);
});

test('Summit Pact: score depends on forecasts and strategy, never a random win or loss', () => {
  const route = schedule(0,0);
  const best = optimum(route);
  function play(misses,roll) {
    let log = [];
    for (const [i,f] of best.entries()) {
      const choice = {move:f.move,double:f.double};
      log = deliver(route,log,i,choice,String(f.expected+Number(i<misses)),()=>roll);
      if (i<3) assert.equal(score(best,log).won,false);
    }
    return score(best,log);
  }
  assert.equal(play(1,.999).earned,0);
  assert.equal(play(1,.999).won,true);
  assert.ok(play(2,0).earned>324);
  assert.equal(play(2,0).won,false);
});

test('Summit Pact: require a forecast and reject stale submissions and double reuse before rolling', () => {
  const route = schedule(1,0);
  const choice = {move:'Steal',double:true};
  const noRoll = ()=>assert.fail('invalid submission rolled');
  const log = [];
  for (const text of ['',' ','-1','01','0.3','1e2','1000','10x',' 9']) {
    assert.equal(parseGuess(text),null);
    assert.equal(deliver(route,log,0,choice,text,noRoll),log);
  }
  assert.equal(parseGuess('0'),0);
  assert.equal(parseGuess('999'),999);
  const sent = deliver(route,log,0,choice,'196',()=>.7);
  assert.equal(sent[0].shared,false);
  assert.equal(quote(route,sent,choice),null);
  assert.equal(deliver(route,sent,0,{...choice,double:false},'0',noRoll),sent);
  assert.equal(deliver(route,sent,1,choice,'0',noRoll),sent);
  assert.equal(quote(route,Array(4).fill(choice),{...choice,double:false}),null);
});

test('Summit Pact: resampling respects certain and impossible outcomes without changing the plan', () => {
  const route = schedule(1,0);
  const plan = [];
  for (const move of ['Share','Steal','Share','Steal']) {
    plan.push(quote(route,plan,{move,double:false}));
  }
  assert.equal(plan[2].odds,0);
  assert.equal(plan[3].odds,100);
  const before = JSON.stringify(plan);
  const low = sampleTrips(plan,()=>.9999);
  const high = sampleTrips(plan,()=>0);
  assert.equal(low.length,100);
  assert.ok(low.every(t=>t===80));
  assert.ok(high.every(t=>t===210));
  assert.equal(JSON.stringify(plan),before);
});
