import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadSourceModule } from '../support/source-harness.mjs';

const {cellMask,rematch,orders,lines,cross,chance,validPair,price,harvest,blanks,forecast,summary,totals,shuffle,due,result,target,expansion}=loadSourceModule('lib/seedbank.ts');

test('Seedbank orders accept either orientation and exactly one unordered parent pair each',()=>{
  const solutions=['PP×pp','Pp×pp','Pp×Pp','PP×Pp'];
  const odds=[100,50,25,50];
  for(const [i,order] of orders.entries()){
    const found=[];
    for(const a of lines)for(const b of lines){
      assert.equal(validPair([a,b],order),validPair([b,a],order));
      if(a<=b&&validPair([a,b],order))found.push(a+'×'+b);
    }
    assert.deepEqual(found,[solutions[i]]);
    assert.equal(forecast(order).answers[0],odds[i]+'%');
    for(const q of [forecast(order),order.reasoning,order.repair,...order.exam]){
      assert.equal(new Set(q.answers).size,q.answers.length);
      assert.ok(q.why.length>30);
      const original=q.answers.join();
      const positions=new Set();
      for(let seed=0;seed<80;seed++){
        const deck=shuffle(q.answers,seed*83201);
        positions.add(deck.indexOf(q.answers[0]));
        assert.equal(deck.slice().sort().join(),q.answers.slice().sort().join());
      }
      assert.ok(positions.size>1);
      assert.equal(q.answers.join(),original);
    }
  }
  assert.equal(cross(['Pp','Pp']).join(),'PP,Pp,Pp,pp');
  assert.equal(chance(['Pp','Pp'],'purple'),75);
});

test('No investment or auction luck required for a clean season, plant yields follow sampled crosses',()=>{
  let guaranteed=0;
  for(const order of orders){
    let n=0;
    const auction=harvest(order,12,true,()=>n++%4/4);
    assert.equal(auction.sold,12*chance(order.parents,order.buyer)/100);
    assert.equal(auction.income,12);
    guaranteed+=harvest(order,8,false,()=>0).income+6;
  }
  assert.ok(guaranteed>=target);
  const reserve=orders[2];
  assert.equal(price(reserve),4);
  assert.equal(harvest(reserve,12,true,()=>0).income,0);
  assert.equal(harvest(reserve,12,true,()=>.99).income,48);
  assert.ok(expansion>0&&expansion<12);
});

test('Follow-ups are delayed, flushed at the final dock and never erase a first attempt',()=>{
  const rows=blanks();
  rows[0].prediction=false;
  rows[3].reasoning=false;
  assert.equal(due(rows,1),-1);
  assert.equal(due(rows,2),0);
  rows[0].retry=false;
  assert.equal(due(rows,2),-1);
  assert.equal(due(rows,4),3);
  rows[3].retry=true;
  assert.equal(due(rows,4),-1);
  assert.equal(result(rows,999).first,10);
});

test('A lucky harvest, corrections or missing transfer checks alone cannot secure the bank',()=>{
  const rows=blanks();
  assert.ok(!result(rows,999).passed);
  for(const row of rows){row.exam=true;row.pair=false;}
  assert.ok(result(rows,target).passed);
  assert.ok(!result(rows,target-1).passed);
  rows[0].prediction=false;
  assert.ok(!result(rows,999).passed);
  rows[0].prediction=true;
  rows[1].exam=false;
  assert.ok(result(rows,target).passed);
  rows[2].exam=false;
  assert.ok(!result(rows,999).passed);
});

test('Class slips encode only 16 first decisions. Repeated slips count and malformed entries are ignored',()=>{
  const rows=blanks();
  rows.forEach(r=>{r.exam=true;});
  assert.equal(summary(rows),'FFFF');
  rows[0].pair=false;rows[1].prediction=false;rows[2].reasoning=false;rows[3].exam=false;
  assert.equal(summary(rows),'7BDE');
  const table=totals(['7BDE','7bde','FFFF','bad','00000','nope']);
  for(let i=0;i<4;i++)for(let j=0;j<4;j++)assert.equal(table[i][j],i===j?1:3);
});

test('Marked cells follow parent orientation, including reversed lines and both seasons',()=>{
  for(const o of [...orders,...rematch]){
    for(const pair of [o.parents,[...o.parents].reverse()]){
      const mask=cellMask(pair,o.forecast);
      assert.equal(mask.toString(2).split('1').length-1,chance(pair,o.forecast)/25);
      assert.ok(mask>0);
    }
  }
  assert.equal(cellMask(['Pp','pp'],'Pp'),3);
  assert.equal(cellMask(['pp','Pp'],'Pp'),5);
  assert.equal(cellMask(['Pp','Pp'],'PP'),1);
  assert.equal(cellMask(['Pp','Pp'],'purple'),7);
});
