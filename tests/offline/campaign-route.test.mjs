import {test} from 'node:test';
import assert from 'node:assert/strict';
import {loadSourceModule} from '../support/source-harness.mjs';

const {lessonStops,routeFrom,routeProgress,reviewQueue}=loadSourceModule('lib/campaign-route.ts');
const practice=loadSourceModule('lib/campaign-practice.ts');
const {orderedDeck,stories,barrage,resolveTurn,evade,intent}=loadSourceModule('lib/campaign-turn.ts',{
  './campaign-gear':loadSourceModule('lib/campaign-gear.ts'),
  './campaign-practice':practice,
});

test('starting mid-chapter wraps once, keeping lesson order, identifiers, keys and first-pass outcomes',()=>{
  const rows=[10,2,3,2,7].map((lesson,i)=>({
    lesson_id:'bio-y12-m5-l'+lesson,id:'q'+i,topic:'Genes',year:12,
    difficulty:5-i,stem:'Question '+i,options:['A','B'],correct_index:i%2,
  }));
  const original=orderedDeck(rows,12);
  const stops=lessonStops(original);
  assert.equal(stops.length,4);
  assert.equal(stops[0].label,'Lesson 2 · Genes');
  const deck=routeFrom(original,stops[2].start);
  assert.equal(deck.map(q=>q.id).join(','),'q4,q0,q3,q1,q2');
  for(const q of deck)assert.equal(q,rows.find(r=>r.id===q.id));
  const answers=[true,false,true];
  const cards=routeProgress(stops,3,answers);
  assert.equal(cards.map(c=>c.seen).join(),'1,0,1,1');
  assert.equal(cards.map(c=>c.correct).join(),'1,0,1,0');
  assert.equal(reviewQueue(answers,deck.length).join(),'1,3,4');
  assert.equal(routeFrom(original,-1),original);
});

test('starter pairs and untagged topics remain distinct from numbered lessons',()=>{
  const stops=lessonStops(practice.practiceDeck);
  assert.equal(stops.length,4);
  assert.equal(stops[1].label,'Segregation');
  assert.equal(lessonStops([{id:'x',topic:'genetic-change',lesson_id:null}])[0].label,'genetic change');
  assert.equal(reviewQueue([true,true],2).length,0);
});

test('phase tactics preserve telegraphs, work on both mirror cycles and always offer a safe path',()=>{
  for(const subject of Object.keys(stories))for(let round=1;round<=6;round++){
    const base={subject,round,hp:100,enemy:50,energy:3,streak:1};
    const normal=intent({...base,enemy:51},100);
    for(const tactic of ['breach','drain']){
      const state={...base,tactic};
      const attack=intent(state,100);
      const turn=resolveTurn(state,100,'slash','core');
      assert.equal(attack.armour,tactic==='breach'?0:Math.max(10,normal.armour));
      assert.equal(turn.received,normal.damage+(tactic==='breach'?6:0));
      assert.equal(turn.after.tactic,tactic);
      const waves=barrage(round,subject,tactic);
      assert.equal(waves.length,tactic==='breach'?2:barrage(round,subject).length+1);
      let paths=[[]];
      for(const row of waves){
        paths=paths.flatMap(path=>[0,1,2,3,4].filter(i=>row[i]==='.'&&Math.abs((path.at(-1)??2)-i)<=1).map(i=>[...path,i]));
      }
      assert.ok(paths.length,subject+' '+tactic+' '+round);
      const clean=evade(turn,subject,paths[0]);
      assert.equal(clean.perfect,true);
      assert.equal(clean.after.energy,2);
      assert.equal(clean.after.tactic,tactic);
      assert.equal(clean.received,Math.ceil(turn.received/4));
      if(tactic==='drain')assert.ok(paths.every(path=>path.at(-1)!==path.at(-2)));
    }
  }
});
