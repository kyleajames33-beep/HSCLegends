// Disposable integration only. This injects the proposed receipt transport into
// the real page harness. Production still needs authenticated admission, an
// approved schema and an atomic grader. No hosted reads or writes.
import { after, before, beforeEach, test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { PGlite } from '@electric-sql/pglite';
import { elements, loadSourceModule, memoryStorage, pageHarness, textContent } from '../support/source-harness.mjs';
import { liveClientDouble } from '../support/live-client-double.mjs';

const db = new PGlite();
const cache = loadSourceModule('lib/live-session-cache.ts');
const owner = '00000000-0000-0000-0000-000000000001';
const other = '00000000-0000-0000-0000-000000000002';
const room = '00000000-0000-0000-0000-000000000003';
let player;

before(async () => {
  await db.exec(`
    create role authenticated;
    create role anon;
    create schema auth;
    create table auth.users(id uuid primary key);
    insert into auth.users values ('${owner}'), ('${other}');
    create function auth.uid() returns uuid language sql as $$
      select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid
    $$;
  `);
  await db.exec(readFileSync(new URL('./classroom-recovery.sql', import.meta.url), 'utf8'));
});
after(() => db.close());

beforeEach(async () => {
  await db.exec(`
    reset role;
    truncate classroom_fixture.rooms cascade;
    insert into classroom_fixture.rooms values ('${room}','lobby',0);
    insert into classroom_fixture.questions values
      ('${room}',0,4,0,250,clock_timestamp()+interval '10 minutes');
    set request.jwt.claim.sub='${owner}';
  `);
  player = (await db.query('select classroom_fixture.initial_join($1) as id', [room])).rows[0].id;
  await db.exec("update classroom_fixture.rooms set status='active'");
});

async function asLearner(uid, sql, args) {
  return db.transaction(async tx => {
    await tx.query("select set_config('request.jwt.claim.sub',$1,true)", [uid]);
    await tx.exec('set local role authenticated');
    return (await tx.query(sql, args)).rows;
  });
}

function student(t, uid, hold = async () => {}) {
  const auth = {user: {id: uid}, loading: false};
  const storage = memoryStorage();
  // Even a copied room + player with an edited local owner hint cannot grant feedback.
  storage.setItem('legends_arena_live', JSON.stringify({
    room, player, alias:'Test Finch', code:'LAB001', ownerId:uid, ts:Date.now(),
  }));
  const sb = liveClientDouble({status:'active'});
  const rpc = sb.rpc;
  let calls = 0, reads = 0, generation = 0;
  sb.rpc = async (name, args) => {
    const identity = auth.user.id;
    if (name === 'submit_answer') {
      calls++;
      await asLearner(identity, 'select * from classroom_submit_v2($1,$2,$3,$4)',
        [room, args.p_player_id, args.p_index, args.p_choice]);
      throw new Error('Reply lost after commit');
    }
    const version = name === 'get_live_question' ? ++generation : generation;
    const response = await rpc(name, args);
    if (name === 'live_rejoin') {
      response.data[0] = {session_id:room, player_id:player, status:'active'};
    }
    if (name === 'get_live_question') {
      const index = response.data[0].index;
      const binding = {sessionId:args.p_session_id, playerId:player, index, ownerId:identity};
      if (cache.readAcknowledgedAnswer(binding, storage).receipt) return response;
      reads++;
      const rows = await asLearner(identity, 'select * from classroom_receipt_v2($1,$2,$3)',
        [binding.sessionId, binding.playerId, index]);
      await hold();
      if (version === generation && auth.user.id === identity && rows.length === 1) {
        assert.equal(cache.writeAcknowledgedAnswer({version:1, ...binding, result:rows[0]}, storage), null);
      }
    }
    return response;
  };
  const page = pageHarness('app/join/page.tsx', sb, storage, auth);
  let closed = false;
  function close() {
    if (closed) return;
    closed = true;
    generation++;
    page.unmount();
  }
  t.after(close);
  async function rejoin() {
    const button = elements(await page.render()).find(e => e.type === 'button' && /Rejoin game/.test(textContent(e)));
    await button.props.onClick();
    return page.render();
  }
  return {page, auth, storage, rejoin, close, counts:() => [calls, reads]};
}

test('lost submission reply: a fresh page reopens the accepted result without resubmitting', async t => {
  const first = student(t, owner);
  const initial = await first.rejoin();
  const tile = elements(initial).find(e => e.type === 'AnswerTile' && e.props.index === 0);
  await tile.props.onClick();
  assert.match(textContent(await first.page.render()), /Reply lost after commit/);
  assert.equal(first.storage.getItem(cache.ANSWER_RECEIPT_KEY), null);
  assert.deepEqual(first.counts(), [1, 1]);
  first.close();

  const resumed = student(t, owner);
  assert.equal(resumed.storage.getItem(cache.ANSWER_RECEIPT_KEY), null);
  const tree = await resumed.rejoin();
  assert.match(textContent(tree), /Correct!.*\+250/);
  assert.ok(!elements(tree).some(e => e.type === 'AnswerTile'));
  await elements(tree).find(e => e.type === 'button' && textContent(e) === 'Refresh game state').props.onClick();
  assert.deepEqual(resumed.counts(), [0, 1]);
  assert.deepEqual((await db.query('select score from classroom_fixture.players')).rows, [{score:250}]);
});

test('a copied player binding cannot expose the other learner’s receipt', async t => {
  await asLearner(owner, 'select * from classroom_submit_v2($1,$2,0,0)', [room, player]);
  const foreign = student(t, other);
  assert.doesNotMatch(textContent(await foreign.rejoin()), /Correct!|Not quite|250|acknowledged/);
  assert.deepEqual(foreign.counts(), [0, 1]);
  assert.equal(foreign.storage.getItem(cache.ANSWER_RECEIPT_KEY), null);
});

test('a delayed receipt after account replacement cannot populate storage or reopen the previous result', async t => {
  await asLearner(owner, 'select * from classroom_submit_v2($1,$2,0,0)', [room, player]);
  let started, release;
  const pending = new Promise(resolve => { started = resolve; });
  const held = new Promise(resolve => { release = resolve; });
  const active = student(t, owner, async () => { started(); await held; });
  const request = active.rejoin();
  await Promise.race([pending, request.then(() => assert.fail('receipt read never started'))]);
  active.auth.user = {id:other};
  await active.page.render();
  release();
  assert.doesNotMatch(textContent(await request), /Correct!|250|Test Finch|LAB001/);
  assert.equal(active.storage.getItem(cache.ANSWER_RECEIPT_KEY), null);
  assert.deepEqual(active.counts(), [0, 1]);
});
