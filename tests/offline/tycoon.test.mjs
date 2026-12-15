import test from 'node:test';
import assert from 'node:assert/strict';
import { loadSourceModule } from '../support/source-harness.mjs';

const { newExpedition, expedition, contracts, GOAL, hits, price } = loadSourceModule('lib/tycoon-expedition.ts');
const { clockAt } = loadSourceModule('lib/tycoon-clock.ts');
const questions = Array.from({length:12},(_,i) => ({
  id:String(i), stem:'Prompt '+i, options:['Answer','Other'], correct_index:0,
}));
const start = () => newExpedition(questions);
const move = (s,type,index) => expedition(s,{type,index});

test('expeditions require 12 distinct gradable IDs and never mutate bank rows', () => {
  assert.throws(() => newExpedition([...questions.slice(1),questions[1]]),/12 different/);
  for (const invalid of [{correct_index:2},{options:['a','a ']},{stem:''}]) {
    assert.throws(() => newExpedition([{...questions[0], ...invalid}, ...questions.slice(1)]));
  }
  assert.equal(start().deck[0],questions[0]);
});

test('purchases are affordable, reversible until commit, and locked during a dive', () => {
  const s = start();
  for (let i=0;i<3;i++) {
    const paid = move(s,'buy',i);
    assert.equal(paid.funds,18-price(s,i));
    assert.equal(price(paid,i),2*price(s,i));
    assert.equal(move(paid,'buy',i),paid);
    assert.deepEqual(move(paid,'undo'),s);
    const live = move(paid,'accept',1);
    assert.equal(move(live,'undo'),live);
    assert.equal(move(live,'buy',i),live);
    assert.equal(move(live,'accept',2),live);
    assert.equal(move(live,'answer',3),live);
  }
});

test('every four-answer pattern earns exactly one settlement per eligible contract', () => {
  for (let mask=0;mask<16;mask++) for (let job=0;job<3;job++) {
    let s = move(start(),'accept',job);
    let count=0;
    for (let i=0;i<4;i++) {
      const correct = (mask>>i)&1;
      count+=correct;
      s = move(s,'answer',1-correct);
      const bonus = i===3 && count>=contracts[job].quota ? contracts[job].prize : 0;
      assert.equal(s.funds,18+4*count+bonus);
      assert.equal(move(s,'answer',0),s);
      s=move(s,'next');
      assert.equal(move(s,'next'),s);
    }
    assert.equal(s.phase,'plan');
    assert.equal(hits(s.log),count);
  }
});

test('three equipment paths can meet the goal. Wrong answers break array streaks', () => {
  for(let i=0;i<3;i++) {
    let s=move(start(),'buy',i);
    for(let j=0;j<3;j++) {
      s=move(s,'accept',2);
      assert.equal(s.streak,0);
      for(let n=0;n<4;n++) s=move(move(s,'answer',0),'next');
    }
    assert.equal(s.phase,'done');
    assert.equal(s.funds,[219,222,246][i]);
    assert.ok(s.funds>=GOAL);
    assert.equal(move(s,'accept',0),s);
    assert.equal(move(s,'answer',0),s);
  }
  let s=move(move(start(),'buy',1),'accept',1);
  for(const choice of [0,0,1,0]) s=move(move(s,'answer',choice),'next');
  assert.deepEqual(Array.from(s.log,e=>e.pay),[4,6,0,4]);
  assert.equal(move(s,'undo'),s);
});

test('countdown and whole-second Auto-Lab income are bounded by the deadline across skipped ticks', () => {
  const sample = now => clockAt(1000,[1500,5900],now);
  assert.equal(sample(1000).seconds,120);
  assert.equal(sample(2499).earned,0);
  assert.equal(sample(2500).earned,1);
  assert.equal(sample(6900).earned,6);
  assert.equal(sample(120999).seconds,1);
  assert.equal(sample(121000).seconds,0);
  assert.equal(sample(121000).earned,234);
  assert.deepEqual(sample(121000),sample(9999999));
});
