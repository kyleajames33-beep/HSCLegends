import {test} from 'node:test';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {loadSourceModule} from '../support/source-harness.mjs';

const {levels,biology,trace,rotate,source,hint}=loadSourceModule('lib/campaign-relay.ts');
const {resolveTurn,evade}=loadSourceModule('lib/campaign-turn.ts',{
  './campaign-gear':loadSourceModule('lib/campaign-gear.ts'),
  './campaign-practice':loadSourceModule('lib/campaign-practice.ts'),
});

test('both relay destinations are reachable by legal moves in every chapter, including coupled mirrors',()=>{
  assert.equal(levels.length,10);
  for(const level of levels){
    const {start,mirrors,linked}=level;
    const states=new Set([start]);
    const outcomes=new Set();
    assert.equal(trace(level,start).circuit,undefined);
    assert.equal(rotate(level,start,source),start);
    if(linked.length)assert.equal(rotate(level,start,linked[0]),rotate(level,start,linked[1]));
    for(const state of states){
      const {path,circuit}=trace(level,state);
      assert.equal(path[0],source);
      if(circuit){
        outcomes.add(circuit);
        assert.equal(path.at(-1),level[circuit]);
      }
      for(const [i,cell] of path.entries()){
        if(i){
          const previous=path[i-1];
          assert.equal(Math.abs(cell%5-previous%5)+Math.abs(Math.floor(cell/5)-Math.floor(previous/5)),1);
        }
      }
      for(const cell of mirrors){
        const next=rotate(level,state,cell);
        if(state===start)assert.equal(trace(level,next).circuit,undefined);
        assert.equal(rotate(level,next,cell),state);
        states.add(next);
      }
    }
    assert.ok(outcomes.has('sun')&&outcomes.has('moon'));
  }
});

test('each Biology chapter has a separate local scene and two distinct outcomes',()=>{
  assert.equal(new Set(biology.map(item=>item.scene)).size,8);
  for(const episode of biology){
    assert.ok(existsSync('public/art/'+episode.scene+'.webp'));
    assert.notEqual(episode.sun,episode.moon);
  }
});

test('power is target-specific, persists through dodges and never grants energy or triggers a finishing counter',()=>{
  const initial={round:1,hp:100,enemy:100,energy:2,streak:0,subject:'biology'};
  for(const circuit of ['sun','moon'])for(const prism of [false,true]){
    const hero={...initial,circuit,prism};
    const core=resolveTurn(hero,100,'slash','core');
    const arm=resolveTurn(hero,100,'slash','arm');
    assert.equal(core.dealt,prism||circuit==='sun'?23:14);
    assert.equal(core.received,prism||circuit==='sun'?21:16);
    assert.equal(arm.dealt,prism||circuit==='moon'?14:8);
    assert.equal(arm.received,prism||circuit==='moon'?0:4);
    assert.equal(arm.after.energy,1);
    assert.equal(evade(core,'biology',[1,2]).after.circuit,circuit);
    const guard=resolveTurn(hero,100,'guard','core');
    assert.equal(guard.received,2);
    assert.equal(guard.after.energy,2);
    assert.equal(guard.dealt,0);
    assert.equal(resolveTurn({...hero,enemy:3},100,'slash','core').received,0);
    assert.equal(resolveTurn({...hero,energy:3,round:3,streak:2},100,'nova','core').received,0);
  }
});

test('optional single-step hints guide either exit from every reachable configuration',()=>{
  for(const level of levels){
    const states=new Set([level.start]);
    for(const state of states){
      for(const cell of level.mirrors)states.add(rotate(level,state,cell));
      for(const goal of ['sun','moon']){
        let mask=state;
        for(let step=0;step<level.mirrors.length;step++){
          const cell=hint(level,mask,goal);
          if(cell===undefined)break;
          mask=rotate(level,mask,cell);
        }
        assert.equal(trace(level,mask).circuit,goal);
      }
    }
  }
});

test('all eight Monarch cycles telegraph their actual attacks and support perfect routes in both directions and phases',()=>{
  const {intent,barrage}=loadSourceModule('lib/campaign-turn.ts',{
    './campaign-gear':loadSourceModule('lib/campaign-gear.ts'),
    './campaign-practice':loadSourceModule('lib/campaign-practice.ts'),
  });
  const openers=new Set();
  for(let chapter=1;chapter<=8;chapter++){
    const initial={chapter,subject:'biology',hp:100,enemy:100,energy:4,streak:2};
    openers.add(intent({...initial,round:1},100).name);
    for(let round=1;round<=6;round++)for(const tactic of [undefined,'drain','breach']){
      const state={...initial,round,tactic,enemy:tactic?50:100};
      const attack=intent(state,100);
      const hit=resolveTurn(state,100,'volley','core');
      assert.equal(hit.attack.name,attack.name);
      assert.equal(hit.received,attack.damage);
      assert.equal(hit.after.chapter,chapter);
      assert.equal(resolveTurn(state,100,'nova','core').interrupt,attack.charge);
      const rows=barrage(round,'biology',tactic,chapter);
      let paths=[[]];
      for(const row of rows){
        paths=paths.flatMap(path=>[0,1,2,3,4].filter(i=>row[i]==='.'&&Math.abs((path.at(-1)??2)-i)<=1).map(i=>[...path,i]));
      }
      assert.ok(paths.length,attack.name+' '+round+' '+tactic);
      assert.equal(evade(hit,'biology',paths[0]).perfect,true);
    }
  }
  assert.equal(openers.size,8);
});
