import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadSourceModule } from '../support/source-harness.mjs';

const {step,depart,trail,gate}=loadSourceModule('lib/campaign-trail.ts');

test('no diagonal jumps, collapsed stones, crossing red waves or bypassing the rescue',()=>{
  const map=trail('biology');
  const start=depart();
  assert.equal(step(map,start,16),null);
  assert.equal(step(map,start,21).time,1);
  assert.equal(step(map,step(map,start,21),22),null);
  assert.equal(step(map,step(map,start,22),21),null);
  assert.equal(step(map,{...start,path:[3]},gate),null);
  assert.equal(step(map,{...start,path:[4]},5),null);
  assert.equal(step(map,{...start,path:[gate],crew:['ward']},3),null);
});

test('every trail allows rescuing either ally alone and both together',()=>{
  for(const subject of ['biology','chemistry','physics','maths-standard','maths-advanced','maths-ext1']){
    for(const rift of [false,true]){
      const map=trail(subject,rift);
      const outcomes=new Set(),seen=new Set();
      function explore(state){
        if(outcomes.size===3)return;
        const current=state.path.at(-1);
        const key=[current,state.time%5,...[...state.path].sort()].join();
        if(seen.has(key))return;
        seen.add(key);
        if(current===gate){
          outcomes.add(state.crew.length===2?'both':state.crew[0]);
          return;
        }
        for(const delta of [-5,-1,1,5,0]){
          const next=step(map,state,current+delta);
          if(next)explore(next);
        }
      }
      explore(depart());
      assert.deepEqual([...outcomes].sort(),['both','pierce','ward'],subject+' '+rift);
    }
  }
});
