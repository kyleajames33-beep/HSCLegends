import test from 'node:test';
import assert from 'node:assert/strict';
import { loadSourceModule } from '../support/source-harness.mjs';

const { launch, missions, plan, balance, diagnosis, accepts, transmit, stats, subscript } = loadSourceModule('lib/ion-drive.ts');
const { gradeRecall } = loadSourceModule('lib/fuzzy.ts');

test('ion ratios are neutral and minimal, including repeated polyatomic groups', () => {
  for (const {metals,orders} of missions) {
    for (const m of metals) for (const ion of orders) {
      const { formula, cations, anions, points } = balance(m,ion);
      assert.equal(cations*m.charge,points);
      assert.equal(anions*ion.charge,-points);
      for (let n=1; n<cations; n++) assert.notEqual((n*m.charge)%ion.charge,0);
      assert.equal(accepts(subscript(formula),formula),true);
    }
  }
  const { metals,orders } = missions[1];
  assert.equal(balance(metals[2],orders[1]).formula,'Al2(SO4)3');
  assert.equal(balance(metals[2],orders[3]).formula,'AlPO4');
  assert.equal(balance(metals[1],orders[3]).formula,'Mg3(PO4)2');
  assert.equal(balance(metals[1],orders[2]).formula,'Mg(OH)2');
  assert.equal(balance(metals[0],orders[0]).formula,'KNO3');
});

test('formula grading rejects wrong case, superscripts, charges and alternate ratios', () => {
  for (const wrong of ['CA(NO3)2','CaNO32','Ca(NO3)²','Ca(NO3)2+','Ca2(NO3)4','Ca(NO3)']) {
    assert.equal(accepts(wrong,'Ca(NO3)2'),false,wrong);
  }
  assert.equal(accepts(' Ca(NO₃)₂ ','Ca(NO3)2'),true);
});

test('each mission has an achievable optimum matching all 90 possible allocations', () => {
  for (const [id,{ metals }] of missions.entries()) {
    let run = launch(id,()=>0.37);
    // Independent LCM table for 1+, 2+ and 3+ with 1−, 2− and 3−.
    const charges = [[1,2,3],[2,2,6],[3,6,3]];
    const scores = [];
    function visit(stock, round, score) {
      if (round===6) { scores.push(score); return; }
      for (let i=0;i<3;i++) if (stock[i]) {
        visit(stock.map((n,j)=>n-Number(i===j)),round+1,score+charges[i][-run.queue[round].charge-1]);
      }
    }
    visit([2,2,2],0,0);
    assert.equal(scores.length,90);
    assert.equal(run.target,Math.max(...scores));
    assert.ok(Math.min(...scores)<run.target);
    const { path } = plan(metals,run.queue,run.stock);
    for (const [i,m] of path.entries()) {
      const formula = balance(metals[m],run.queue[i]).formula;
      run = transmit(run,i,m,formula,false);
      assert.equal(transmit(run,i,m,formula,false),run);
    }
    assert.equal(stats(run).stars,3);
    assert.equal(stats(run).score,run.target);
    assert.equal(transmit(run,6,0,'',false),run);
  }
});

test('assistance costs one, misses spend stock, and exhausted metals cannot score', () => {
  const run = launch(0,()=>0.37);
  const missed = transmit(run,0,0,'',false);
  assert.equal(stats(missed).score,0);
  assert.equal(run.stock[0],2);
  const helped = transmit(missed,1,0,'NaCl',true);
  assert.equal(stats(helped).score,0);
  assert.equal(stats(helped).correct,1);
  assert.equal(stats(helped).potential,3);
  assert.equal(transmit(helped,2,0,'Na2S',false),helped);
});

test('standard recall distinguishes scientific terms even without a matching distractor', () => {
  for (const [wrong,right] of [['CO','Co'],['NaCL','NaCl'],['nitrite','nitrate'],['photon','proton'],['ethene','ethane'],['sodium sulfite','sodium sulfate']]) {
    assert.equal(gradeRecall(wrong,[right,'Other'],0,true),false,wrong);
  }
  assert.equal(gradeRecall('Al2(SO4)3',['Al₂(SO₄)₃'],0,true),true);
  assert.equal(gradeRecall('photosynthisis',['photosynthesis'],0),true);
  assert.equal(gradeRecall('',[''],0),false);
});

test('formula feedback points to case, grouping, charge and ratio errors separately', () => {
  assert.match(diagnosis('nacl','NaCl'),/capital/);
  assert.match(diagnosis('MgOH2','Mg(OH)2'),/brackets/);
  assert.match(diagnosis('NaCl−','NaCl'),/charge/);
  assert.match(diagnosis('Mg2O2','MgO'),/ratio/);
  assert.equal(diagnosis('Ca₃(PO₄)₂','Ca3(PO4)2'),'');
});
