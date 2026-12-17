import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadSourceModule } from '../support/source-harness.mjs';

const {orderedDeck,resolveTurn}=loadSourceModule('lib/campaign-turn.ts',{
  './campaign-practice':loadSourceModule('lib/campaign-practice.ts'),
});
const {adjacent,cluster,lift,labStart,produce,pilot,sail,laser,jewels,walls}=loadSourceModule('lib/blackout.ts');

test('lesson decks retain the key and remove duplicates, malformed items and other years',()=>{
  const row={id:'a',year:12,stem:'Test',options:['A','B'],correct_index:1,lesson_id:'l10'};
  const cards=orderedDeck([row,row,{...row,id:'b',lesson_id:'l2'},{...row,id:'c',year:11},{...row,id:'d',correct_index:2}],12);
  assert.equal(cards.map(q=>q.id).join(''),'ba');
  assert.equal(cards[0].correct_index,1);
});

test('can’t overspend, attack after defeat or farm a counter after a finishing blow',()=>{
  const start={energy:2,round:1,enemy:100,hp:100,streak:0};
  assert.equal(resolveTurn(start,100,'nova','core'),null);
  const a=resolveTurn(start,100,'volley','core');
  assert.equal(a.after.energy,0);
  const b=resolveTurn({...a.after,energy:2},100,'volley','core');
  assert.equal(b.dealt,33);
  const c=resolveTurn({...b.after,energy:3,streak:2},100,'nova','core');
  assert.equal(c.after.enemy,0);
  assert.equal(c.received,0);
  assert.equal(resolveTurn(c.after,100,'guard','core'),null);
  const charge={...start,round:3,energy:4,streak:2};
  const arm=resolveTurn(charge,100,'slash','arm');
  assert.ok(arm.dealt<14&&arm.received<10);
  assert.equal(resolveTurn(charge,100,'nova','core').received,0);
  assert.equal(resolveTurn({...charge,streak:1},100,'nova','core').received,34);
});

test('walls do not wrap, lasers move, reef clusters are orthogonal and gravity preserves survivors',()=>{
  assert.equal(adjacent(4,5),false);
  assert.equal(laser(15,0),true);
  assert.equal(laser(15,1),false);
  const board=Array.from({length:25},(_,i)=>i%4);
  board[5]=0;
  assert.equal(cluster(board,0).join(','),'0,5');
  const moved=lift(board,[20],1);
  assert.equal(moved[20],board[15]);
  assert.equal(moved[24],board[24]);
  assert.equal(board[20],0);
});

test('lab and regatta require decisions and support victories',()=>{
  let lab=labStart;
  for(const move of [1,0,2,0,0,0,0,0,0]){
    if(lab.tanks>=32) break;
    lab=produce(lab,move);
    assert.ok(lab);
  }
  assert.ok(lab.tanks>=32);
  assert.equal(produce(lab,0),null);
  let boost=0, distance=0;
  [0,1,2,0,1,0,2].forEach((move,i)=>{
    const step=sail(i,boost)[move];
    boost=step.boost; distance+=step.gain;
    assert.ok(boost>=0);
  });
  assert.ok(distance>=40 && distance>pilot.slice(0,7).reduce((a,b)=>a+b));
});

test('precision improves damage but costs the same, and cannot be applied to Brace',()=>{
  const state={energy:2,round:1,enemy:100,hp:100,streak:0};
  const normal=resolveTurn(state,100,'volley','core');
  const precision=resolveTurn(state,100,'volley','core',true);
  assert.equal(precision.dealt,41);
  assert.equal(precision.after.energy,normal.after.energy);
  assert.equal(resolveTurn(state,100,'guard','core',true).critical,false);
});

test('free-turn Eclipse never awards credit for a move or spends past zero',()=>{
  const {arenas,start,fireMove}=loadSourceModule('lib/eclipse.ts');
  const first=arenas[0];
  const state={...start(first),energy:1};
  assert.equal(fireMove(first,state,'Nova'),null);
  assert.equal(fireMove(first,state,'Mirror'),null);
  const shot=fireMove(first,state,'Pulse');
  assert.equal(shot.next.energy,0);
  assert.equal(shot.next.core,first.hp-2);
  assert.equal(shot.correct,undefined);
  assert.equal(fireMove(first,shot.next,'Pulse'),null);
});

test('every vault sweep offset allows a no-alarm route through all three crystals to the exit',()=>{
  for(let start=0;start<10;start++){
    const seen=new Set();
    const queue=[{tile:20,t:start,mask:0}];
    let escaped=false;
    for (const {tile,t,mask} of queue) {
      const key=[tile,t%10,mask].join();
      if(seen.has(key)) continue;
      seen.add(key);
      if(tile===4 && mask===7) {escaped=true; break;}
      for(const i of [tile,tile-5,tile+5,tile-1,tile+1]){
        if(i<0||i>=25||walls.includes(i)||laser(i,t)||(tile!==i&&!adjacent(tile,i))) continue;
        queue.push({tile:i,t:t+1,mask:jewels.includes(i) ? mask | (1<<jewels.indexOf(i)) : mask});
      }
    }
    assert.ok(escaped,'unwinnable laser pattern '+start);
  }
});
