import test from 'node:test';
import assert from 'node:assert/strict';
import { loadSourceModule } from '../support/source-harness.mjs';

const heist = loadSourceModule('lib/heist.ts');
const { moveRaider, exitDelay, lootEstimate, laserHit, beamsAt, briefing } =
  loadSourceModule('lib/heist-run.ts', { './heist': heist });

const up = { x: 0, y: -1 };

test('touch and keyboard share wall collision, doorway clearance and movement speed', () => {
  for (const [x, y, through] of [[50,66,false], [68,66,true], [32,42,true], [50,42,false]]) {
    let key = {x,y}, touch = {x,y};
    for (let i=0; i<10; i++) {
      key = moveRaider(key, up, 0, .05);
      touch = moveRaider(touch, up, 0, .05, {x, y:0});
      assert.equal(key.y,touch.y);
    }
    assert.equal(key.y < y - 6, through);
  }
});

test('touch stops on the destination, heavy bags slow movement, long frames cannot tunnel', () => {
  const start = {x:50, y:93};
  assert.equal(moveRaider(start, up, 0, .05, {x:50,y:92.8}).y, 92.8);
  assert.equal(moveRaider(start, up, 0, 2).y, 91.75);
  assert.equal(moveRaider(start, up, 2, .05).y, 92);
  const diag = moveRaider(start, {x:1,y:1}, 0, .04);
  assert.ok(Math.abs(Math.hypot(diag.x-50, diag.y-93)-1) < 1e-9);
});

test('rendered beams agree with collisions including the safe strip and clipped middle room', () => {
  for (const t of [0, 1.53, 1797333600]) {
    const {sweep, middle, top, opposite} = beamsAt(t);
    assert.equal(laserHit(sweep,74,t), true);
    assert.equal(laserHit(sweep,86,t), false);
    assert.equal(laserHit((50+middle.x)/2,(50+middle.y)/2,t), true);
    assert.equal(laserHit(top.x,top.y,t), true);
    assert.equal(laserHit(opposite.x,opposite.y,t), true);
  }
  assert.equal(laserHit(50,62,Math.PI/2/1.1),false);
});

test('displayed loot and minimum exit times follow the server contract for any pad order', () => {
  assert.deepEqual([0,1,2,3].map(n => lootEstimate(1000,n)),[0,100,250,450]);
  assert.deepEqual([0,1,2,3].map(n => exitDelay(0,n)),[0,5,7,9]);
  assert.equal(exitDelay(4.99,1),1);
  assert.equal(exitDelay(5,1),0);
  assert.equal(lootEstimate(3,2),3);
  assert.equal(lootEstimate(20,1),5);
  assert.equal(lootEstimate(129,2),32);
});

test('physics briefing keys and feedback match the prompts', () => {
  assert.deepEqual(Array.from(briefing, q => q.options[q.answer]), ['4 m','65°','120 J']);
  for (const q of briefing) {
    assert.equal(new Set(q.options).size,4);
    assert.ok(q.why.trim());
  }
});
