import test from 'node:test';
import assert from 'node:assert/strict';
import { loadSourceModule } from '../support/source-harness.mjs';

const { signalDeck, newRun, settle, intent, totals, readDeal, stake } = loadSourceModule('lib/gamble-relay.ts');
const { gambleGetResult } = loadSourceModule('lib/gamble.ts');

test('probability puzzles have unique numeric choices and correct keys across parameter ranges', () => {
  const value = x => {
    if (x.includes('/')) {
      const [a,b] = x.split('/').map(Number);
      return a/b;
    }
    return parseInt(x,10);
  };
  for (let i=0; i<120; i++) {
    const u = i/120;
    const deck = signalDeck(() => u);
    const a = Math.floor(4*u), b = Math.floor(3*u);
    const expected = [40-10*a,(3+a)*(6+b),(4+a)/(6+a),(2+b)*(1+b)/90,100-(2+b)**2,6*(3+a)];
    assert.equal(deck.length,6);
    deck.forEach(({options, correct, why}, j) => {
      assert.equal(new Set(options.map(value)).size,4);
      assert.equal(value(options[correct]),expected[j]);
      assert.ok(why.length>40);
    });
  }
});

const next = (run, move, bank=false, miss=false) => {
  const round = run.log.length;
  return settle(run, round, (run.deck[round].correct+Number(miss))%4, bank, move);
};

test('each rival is beatable with a different plan, and stale or extra plays cannot pay twice', () => {
  for (const [i, plan] of ['ssssst','ssssss','sststt'].entries()) {
    let run = newRun(i);
    for (const move of plan) {
      run = next(run,move==='s'?'share':'steal');
      assert.equal(settle(run,run.log.length-1,0,true,'steal'),run);
    }
    assert.equal(totals(run).won,true);
    assert.equal(settle(run,6,0,true,'steal'),run);
  }
});

test('banking removes 30 before a split or theft, requires a correct answer and is limited to two', () => {
  let run = next(newRun(2),'share',true);
  assert.equal(totals(run).score,65);
  run=next(run,'share',true,true);
  assert.equal(totals(run).banks,1);
  assert.equal(intent(2,run.log),'steal');
  run=next(run,'steal',true);
  assert.equal(run.log.at(-1).earned,0);
  assert.equal(totals(run).score,125);
  assert.equal(totals(run).banks,0);
  assert.equal(stake(run,run.deck[3].correct,true).pot,100);
  assert.equal(totals(run).correct,2);
});

test('Echo mirrors once and Ember retaliates for two rounds, regardless of the current move', () => {
  const log = [{mine:'steal'}, {mine:'share'}];
  assert.equal(intent(0,log),'share');
  assert.equal(intent(1,log),'steal');
  assert.equal(intent(1,[...log,{mine:'share'}]),'share');
  assert.equal(intent(0,log.slice(0,1)),'steal');
});

test('points alone cannot bypass learning and cooperation targets', () => {
  let run = newRun(2);
  for (let i=0;i<6;i++) run=next(run,'steal',false,true);
  assert.equal(totals(run).score,360);
  assert.equal(totals(run).won,false);
  run = newRun(2);
  for (let i=0;i<6;i++) run=next(run,i%2?'steal':'share',false,i<4);
  assert.ok(totals(run).score>=300 && totals(run).splits>=2);
  assert.equal(totals(run).won,false);
});

test('a missed reveal in a multi-pair room selects the right result and perspective', async () => {
  const row = { room_id:'room',round:2,player_a_id:'a',player_b_id:'b',
    points_a:0,points_b:77,choice_a:'share',choice_b:'steal' };
  const stub = {from(){return this;},select(){return this;},eq(){return this;},
    data:[{...row,player_a_id:'x',player_b_id:'y'},row]};
  assert.equal(await gambleGetResult(stub,'room',2,'b'),row);
  assert.equal(await gambleGetResult(stub,'room',2,'z'),null);
  const b = readDeal(row,'room',2,'b');
  assert.equal(b.earned,77);
  assert.equal(b.partner,'a');
  assert.equal(b.mine,'steal');
  assert.equal(readDeal(row,'room',2,'a').other,77);
  assert.equal(readDeal(row,'room',1,'a'),null);
  assert.equal(readDeal(row,'other',2,'b'),null);
  assert.equal(readDeal(row,'room',2,'z'),null);
});
