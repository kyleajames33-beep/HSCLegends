import test from 'node:test';
import assert from 'node:assert/strict';
import { loadSourceModule } from '../support/source-harness.mjs';
import { SPECIMEN_SETS } from '../../lib/specimens.mjs';

const { cases, exhibits, startTrail, investigate } = loadSourceModule('lib/specimen-evidence.ts');
const pin = (s,image) => investigate(s,{type:'pin',image});
const act = (s,type) => investigate(s,{type});
const reason = (s,index) => investigate(s,{type:'reason',index});
const known = new Set(SPECIMEN_SETS.flatMap(set=>set.questions.map(q=>q.image)));

test('each mixed trail is balanced and every exhibit has a distinct accessible label and art', () => {
  assert.equal(new Set(cases.map(c=>c.id)).size,8);
  for (const c of cases) {
    const images = [...c.pair,...c.others];
    assert.equal(new Set(images.map(i=>exhibits[i])).size,4);
    assert.ok(images.every(i=>known.has(i) && exhibits[i]));
    assert.equal(new Set([c.reason,...c.traps]).size,3);
    assert.ok(c.prompt && c.hint && c.why);
  }
  for (const fixed of [0,.25,.49,.75,.999]) {
    const {boards} = startTrail('Mixed',undefined,()=>fixed);
    assert.equal(new Set(boards.map(b=>b.puzzle.id)).size,4);
    assert.equal(boards.filter(b=>b.puzzle.subject==='Chemistry').length,2);
  }
});

test('every ordered pair and explanation across all eight cases is graded independently and once', () => {
  for (const track of ['Biology','Chemistry']) {
    const run = startTrail(track);
    assert.equal(run.boards.length,4);
    for (const board of run.boards) {
      const base = {...run,boards:[board]};
      let solved=0;
      for (const a of board.images) for (const b of board.images) {
        if (a===b) continue;
        const selected = pin(pin(base,a),b);
        const ready = act(selected,'compare');
        assert.equal(ready.phase,'explain');
        assert.deepEqual(act(ready,'back'),selected);
        assert.equal(reason(ready,99),ready);
        for (let i=0;i<3;i++) {
          const feedback = reason(ready,i);
          const e=feedback.entries[0];
          assert.equal(e.pairOK, [a,b].every(v=>board.puzzle.pair.includes(v)));
          assert.equal(e.reasonOK,board.explanations[i]===board.puzzle.reason);
          if (e.pairOK && e.reasonOK) solved++;
          assert.equal(reason(feedback,i),feedback);
          assert.equal(act(feedback,'next').phase,'results');
        }
      }
      assert.equal(solved,2);
    }
  }
});

test('unpin, hints, selection limits, end state and missed-only retry preserve case identity', () => {
  let run=startTrail('Mixed');
  assert.equal(pin(run,'missing'),run);
  assert.equal(act(run,'compare'),run);
  const first=run.boards[0].images[0];
  assert.deepEqual(pin(pin(run,first),first),run);
  for (const [i,b] of run.boards.entries()) {
    if(i===1) run=act(run,'hint');
    const [a,c] = i===2 ? b.puzzle.others : b.puzzle.pair;
    run=pin(pin(run,a),c);
    const other=b.images.find(v=>v!==a&&v!==c);
    assert.equal(pin(run,other),run);
    const choice=i===1 ? b.puzzle.traps[0] : b.puzzle.reason;
    run=act(reason(act(run,'compare'),b.explanations.indexOf(choice)),'next');
    assert.equal(run.hint,false);
  }
  assert.equal(run.phase,'results');
  assert.equal(act(run,'next'),run);
  assert.ok(run.entries[1].hint);
  const retry=startTrail('Mixed',run);
  assert.deepEqual(new Set(retry.boards.map(b=>b.puzzle.id)),new Set(run.entries.slice(1,3).map(e=>e.puzzle.id)));
  assert.equal(retry.entries.length,0);
  assert.equal(run.entries.length,4);
});
