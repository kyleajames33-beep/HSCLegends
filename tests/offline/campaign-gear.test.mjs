import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadSourceModule, memoryStorage } from '../support/source-harness.mjs';

const store=memoryStorage();
const gear=loadSourceModule('lib/campaign-gear.ts',{},{localStorage:store});
const {resolveTurn,evade}=loadSourceModule('lib/campaign-turn.ts',{
  './campaign-gear':gear,
  './campaign-practice':loadSourceModule('lib/campaign-practice.ts'),
});
const initial=(weapon,path='balance')=>({
  round:1,hp:100,enemy:100,energy:4,streak:0,
  gear:{weapon,path,primed:false,landed:false},
});

test('all three combos require setup and expire on a committed turn',()=>{
  for(const [weapon,opening,target,follow,power,damage] of [
    ['sabre','slash','arm','slash',22,12],
    ['bow','slash','core','volley',45,16],
    ['hammer','guard','core','slash',32,12],
  ]){
    const before=initial(weapon);
    const setup=resolveTurn(before,100,opening,target);
    assert.equal(setup.combo.triggered,false);
    assert.equal(setup.after.gear.primed,true);
    const result=resolveTurn(setup.after,100,follow,'core');
    assert.equal(result.dealt,power);
    assert.equal(result.received,damage);
    assert.equal(result.combo.triggered,true);
    assert.equal(result.after.gear.primed,false);
    assert.equal(result.after.gear.landed,true);
    assert.equal(resolveTurn({...setup.after,energy:0},100,follow,'core'),null);
    const other=resolveTurn(setup.after,100,'nova','core');
    assert.equal(other.combo.triggered,false);
    assert.equal(other.after.gear.primed,false);
    assert.equal(before.gear.primed,false);
    assert.equal(resolveTurn(setup.after,100,follow,'arm').combo.triggered,false);
  }
});

test('specialisation changes risk before evasion and cannot cause a counter on a finisher',()=>{
  for(const [path,power,reply] of [['fury',51,22],['shelter',41,8]]){
    const first=resolveTurn(initial('bow',path),100,'slash','core');
    const second=resolveTurn(first.after,100,'volley','core');
    assert.equal(second.dealt,power);
    assert.equal(second.received,reply);
    const safe=evade(second,'biology',[1,1,0]);
    assert.equal(safe.received,Math.ceil(reply/4));
    assert.equal(safe.after.energy,1);
    assert.equal(safe.after.streak,0);
    const kill=resolveTurn({...first.after,enemy:10},100,'volley','core');
    assert.equal(kill.received,0);
  }
});

test('mastery requires a completed combo, two first-pass answers and a victory',()=>{
  const {after}=resolveTurn(initial('hammer'),100,'guard','core');
  assert.equal(gear.earned(after.gear,2,true),false);
  const hit=resolveTurn(after,100,'slash','core');
  assert.equal(gear.earned(hit.after.gear,1,true),false);
  assert.equal(gear.earned(hit.after.gear,2,false),false);
  assert.equal(gear.earned(hit.after.gear,2,true),true);
});

test('practice, stage and subject gear are separate and invalid paths never activate',()=>{
  const key=gear.armouryKey('biology',true);
  store.setItem(key,JSON.stringify({weapon:'bow',path:'fury'}));
  assert.equal(gear.readGear(key).choice.path,'balance');
  store.setItem(key+'.bow','1');
  assert.equal(gear.readGear(key).choice.path,'fury');
  assert.equal(gear.readGear(gear.armouryKey('biology',false)).mastered.length,0);
  assert.equal(gear.readGear(gear.armouryKey('physics',true)).mastered.length,0);
  store.setItem(key,'{');
  assert.equal(gear.readGear(key).choice.weapon,'sabre');
  store.setItem(key,JSON.stringify({weapon:'bow',path:'constructor'}));
  assert.equal(gear.readGear(key).choice.path,'balance');
});
