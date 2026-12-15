import test from 'node:test';
import assert from 'node:assert/strict';
import { loadSourceModule } from '../support/source-harness.mjs';

const { startRace, rivals, sail, total } = loadSourceModule('lib/duel-regatta.ts');
const trim = (s, mode) => sail(s, {type:'trim',trim:mode});
const answer = (s, choice = s.course[s.log.length].key) => sail(s, {type:'answer', choice});
const next = s => sail(s, {type:'next'});

test('five different questions per race with worked answers and no duplicate rounded options', () => {
  let seed = 721;
  const random = () => (seed = seed*16807 % 2147483647) / 2147483647;
  const topics = new Set();
  for (let i = 0; i < 2000; i++) {
    const {course} = startRace(rivals[0],random);
    assert.equal(new Set(course.map(q => q.topic)).size,5);
    for (const q of course) {
      topics.add(q.topic);
      assert.equal(new Set(q.options).size,4,q.stem);
      assert.ok(q.options[q.key] && q.why);
    }
  }
  assert.equal(topics.size,7);
  const keys = n => Array.from(startRace(rivals[0], () => n).course, q => q.options[q.key]);
  assert.deepEqual(keys(0), ['3','12.9 m','$2163.20','0.30','0.80 km']);
  assert.deepEqual(keys(.75), ['24','5','10.4 m','$240.00','$5832.00']);
});

test('a missed fly consumes a sail, a missed reef earns none, feedback locks answers', () => {
  const s = startRace(rivals[1],()=>0);
  const a = answer(trim(s,'fly'), 0);
  assert.equal(a.sails,0);
  assert.equal(a.log[0].gain,0);
  assert.equal(answer(a,3),a);
  assert.equal(trim(a,'reef'),a);
  const b = next(a);
  assert.equal(trim(b,'fly'),b);
  assert.equal(next(b),b);
  assert.equal(answer(b,-1),b);
  assert.equal(answer(trim(b,'reef'),0).sails,0);
  const c = next(answer(trim(s,'reef')));
  assert.equal(c.sails,2);
  assert.equal(trim(c,'reef'),c);
  assert.equal(c.trim,'cruise');
});

test('every wind forecast lets accurate players beat Tempest with tactical sails', () => {
  const s = startRace(rivals[2],()=>0);
  const forecasts = new Set();
  function best(race) {
    if (race.phase === 'result') {
      assert.equal(next(race),race);
      assert.equal(answer(race,0),race);
      return total(race.log.map(a=>a.gain));
    }
    return Math.max(...['reef','cruise','fly'].map(mode => {
      const step = trim(race,mode);
      if (step.trim !== mode) return 0;
      return best(next(answer(step)));
    }));
  }
  function permute(used,left) {
    if (left.length) {
      for (const n of new Set(left)) {
        const rest = [...left];
        rest.splice(rest.indexOf(n),1);
        permute([...used,n],rest);
      }
      return;
    }
    forecasts.add(used.join(''));
    const result = best({...s, course:s.course.map((q,i)=>({...q,wind:used[i]}))});
    assert.ok(result > total(s.rival.pace) && result <= 16, used.join(''));
  }
  permute([],s.course.map(q=>q.wind));
  assert.equal(forecasts.size,30);
});
