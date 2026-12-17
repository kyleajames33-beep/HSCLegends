import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadSourceModule } from '../support/source-harness.mjs';

const {orderedDeck,resolveTurn,barrage,evade,stories}=loadSourceModule('lib/campaign-turn.ts',{
  './campaign-gear':loadSourceModule('lib/campaign-gear.ts'),
  './campaign-practice':loadSourceModule('lib/campaign-practice.ts'),
});
const {adjacent,cluster,lift,labStart,produce,pilot,sail,laser,jewels,walls,drone,shiftTiles,ridge,currents,chaser,trade}=loadSourceModule('lib/blackout.ts');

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
  for(const night of [true,false]) for(let start=0;start<10;start++){
    const seen=new Set();
    const queue=[{tile:20,t:start,mask:0}];
    let escaped=false;
    for (const {tile,t,mask} of queue) {
      const key=[tile,t%(night?80:10),mask].join();
      if(seen.has(key)) continue;
      seen.add(key);
      if(tile===4 && mask===7) {escaped=true; break;}
      for(const i of [tile,tile-5,tile+5,tile-1,tile+1]){
        if(i<0||i>=25||walls.includes(i)||laser(i,t)||(night&&drone(t)===i)||(tile!==i&&!adjacent(tile,i))) continue;
        queue.push({tile:i,t:t+1,mask:jewels.includes(i) ? mask | (1<<jewels.indexOf(i)) : mask});
      }
    }
    assert.ok(escaped,'unwinnable laser pattern '+start);
  }
});

test('every boss volley is escapable, including mirrored patterns, without manufacturing energy or hits',()=>{
  for(const subject of Object.keys(stories)) for(let round=1;round<=6;round++){
    const state={hp:100,enemy:100,energy:2,streak:1,round};
    const exchange=resolveTurn(state,100,'slash','core');
    const waves=barrage(round,subject);
    let paths=[[]];
    for(const row of waves){
      paths=paths.flatMap(path=>[0,1,2,3,4].filter(lane=>row[lane]==='.'&&Math.abs((path.at(-1)??2)-lane)<=1).map(i=>[...path,i]));
    }
    assert.ok(paths.length);
    assert.equal(evade(exchange,subject,[0]),null);
    assert.equal(evade(exchange,subject,[2,2,2,2,2]),null);
    const result=evade(exchange,subject,paths[0]);
    assert.equal(result.received,Math.ceil(exchange.received/4));
    assert.equal(result.after.energy,exchange.after.energy);
    assert.equal(result.after.enemy,exchange.after.enemy);
    assert.equal(result.after.streak,exchange.after.streak);
    assert.equal(evade(exchange,subject,[]).received,exchange.received);
  }
});

test('night missions allow a clean route through each camp and storm',()=>{
  for(const [course,chosen] of [[ridge,'1011210121110121'],[currents,'0112122101210110']]){
    let pos=1,score=0,ropes=2;
    for(const [i,row] of course.entries()){
      const lane=Number(chosen[i]);
      assert.ok(Math.abs(pos-lane)<=1);
      const cell=row[lane];
      if(cell==='X')assert.ok(course===ridge&&--ropes>=0);
      score+=Number(cell==='*');
      pos=lane+(cell==='>'?1:cell==='<'?-1:0);
      if(course===ridge&&i%4===3)assert.ok(score>=(i+1)/2);
    }
    assert.ok(score>=8);
  }
});

test('night trade, oxygen delivery and regatta can meet their stricter objectives',()=>{
  let trust=true,me=0,partner=0;
  for(const [turn,choice] of [0,0,0,0,2,1].entries()){
    const {earned,given}=trade(turn,trust,choice,true);
    trust=choice!==1; me+=earned; partner+=given;
  }
  assert.ok(me>=16&&partner>=13);
  let lab=labStart;
  for(const i of [0,0,0,2,0,0,0,0,0]){
    lab=produce(lab,i,true);
    if(lab.day===4)assert.ok(lab.tanks>=14);
    if(lab.tanks>=40)break;
  }
  assert.ok(lab.tanks>=40);
  let boost=0,distance=0,rival=0;
  for(const [i,move] of [2,0,1,2,0,1,0].entries()){
    const step=sail(i,boost,true)[move];
    boost=step.boost;
    assert.ok(boost>=0);
    distance+=step.gain; rival+=chaser[i];
  }
  assert.ok(distance>=40&&distance>rival);
  assert.equal(shiftTiles(['a','b','a','c','d'],['a']).join(''),'adabc');
});

test('flight stays inside the playfield and has the same rescue targets in real time and untimed play',()=>{
  const {fly,advance,base,routeBeacons}=loadSourceModule('lib/rescue.ts');
  let log=base;
  for(const target of routeBeacons){
    let y=log.height,v=0;
    for(let i=0;i<40;i++){
      const state=fly(y,v,target.alt,1/24);
      y=state.height;v=state.velocity;
      assert.ok(y>=10&&y<=90);
    }
    log=advance(log,y);
  }
  assert.equal(log.collected,12);
  assert.equal(log.hull,3);
  assert.equal(advance(base,routeBeacons[0].storm).hull,2);
  assert.equal(fly(50,0,90,400).dt,.05);
});

test('school is a separate shorter course and the instructor never steers into a mine',()=>{
  const {base,schoolBeacons,schoolCues,advance}=loadSourceModule('lib/rescue.ts');
  let log=base;
  assert.equal(schoolCues.length,6);
  for(const gate of schoolBeacons){
    assert.equal(advance(log,gate.storm,true).hull,2);
    log=advance(log,gate.alt,true);
  }
  assert.equal(log.leg,6);
  assert.equal(log.collected,6);
  assert.equal(log.hull,3);
});

test('bosses have distinct routes and attacks that match the preview through both phases',()=>{
  const layouts=new Set(),names=new Set();
  for(const subject of Object.keys(stories)){
    for(let round=1;round<=3;round++){
      const state={subject,hp:100,enemy:100,energy:3,streak:2,round};
      const attack=resolveTurn(state,100,'slash','core').attack;
      names.add(attack.name);
      const rage=resolveTurn({...state,enemy:50},100,'slash','core');
      assert.equal(rage.after.subject,subject);
      assert.equal(rage.attack.damage,attack.damage+6);
      assert.equal(resolveTurn(state,100,'nova','core').interrupt,attack.charge);
    }
    layouts.add([1,2,3].map(i=>barrage(i,subject).join()).join('|'));
  }
  assert.equal(layouts.size,6);
  assert.equal(names.size,18);
});

test('perfect dodge earns one turn of choice, skipping or bracing cannot earn it',()=>{
  const start={hp:100,enemy:100,energy:2,streak:0,round:1};
  const turn=resolveTurn(start,100,'slash','core');
  const clean=evade(turn,'biology',[1,0]);
  assert.equal(clean.perfect,true);
  assert.equal(evade(turn,'biology',[1]).perfect,false);
  assert.equal(evade(turn,'biology',[2,2]).perfect,false);
  assert.equal(evade(resolveTurn(start,100,'guard','core'),'biology',[1,0]).perfect,false);
  const pierce=resolveTurn({...clean.after,bonus:'pierce'},100,'slash','core');
  const ward=resolveTurn({...clean.after,bonus:'ward'},100,'slash','core');
  assert.equal(pierce.dealt,20);
  assert.equal(ward.dealt,2);
  assert.equal(ward.received,4);
  for(const result of [ward,pierce]){
    assert.equal(result.after.bonus,undefined);
    assert.equal(result.after.energy,0);
    assert.equal(result.after.streak,0);
  }
});
