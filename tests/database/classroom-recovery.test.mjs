import { after, before, beforeEach, test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { PGlite } from '@electric-sql/pglite';

const db = new PGlite();
const id = n => '00000000-0000-0000-0000-' + String(n).padStart(12, '0');
const learner = id(1), guest = id(2), room = id(3), secondRoom = id(4);
const result = { is_correct: false, correct_index: 2, points: 0 };
const forbidden = { code: '42501' };
let player, secondPlayer, guestPlayer;

// Synthetic Auth subjects only. Anonymous Auth has an authenticated role
// and its own UID. A bare anon client must never see an answer.
async function identify(uid) {
  await db.exec('reset role');
  await db.query("select set_config('request.jwt.claim.sub',$1,false)", [uid]);
}
async function join(uid, session) {
  await identify(uid);
  return (await db.query('select classroom_fixture.initial_join($1) as player', [session])).rows[0].player;
}
async function read(uid, session = room, pid = player, index = 0) {
  await identify(uid);
  await db.exec('set role authenticated');
  return (await db.query('select * from public.classroom_receipt_v2($1,$2,$3)', [session, pid, index])).rows;
}
async function submit(uid, pid, choice, index = 0, session = room) {
  await identify(uid);
  await db.exec('set role authenticated');
  return (await db.query('select * from public.classroom_submit_v2($1,$2,$3,$4)',
    [session, pid, index, choice])).rows;
}
async function balances() {
  await db.exec('reset role');
  return (await db.query(`select score, count(a.player_id)::int as receipts
    from classroom_fixture.players p left join classroom_fixture.receipts a using(session_id, player_id)
    where p.session_id=$1 group by p.owner_id,p.score order by p.owner_id`, [room])).rows;
}
async function accept(pid, index = 0, correct = false) {
  await db.exec('reset role');
  await db.query('insert into classroom_fixture.receipts values ($1,$2,$3,$4,2,$5)',
    [room, pid, index, correct, correct ? 250 : 0]);
}
before(async () => {
  await db.exec(`
    create role anon; create role authenticated;
    create schema auth;
    create table auth.users(id uuid primary key, is_anonymous boolean);
    insert into auth.users values ('${learner}', false), ('${guest}', true);
    create function auth.uid() returns uuid language sql as $$
      select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid
    $$;
  `);
  await db.exec(readFileSync(new URL('./classroom-recovery.sql', import.meta.url), 'utf8'));
});
after(async () => { await db.close(); });
beforeEach(async () => {
  await db.exec(`
    reset role;
    truncate classroom_fixture.rooms cascade;
    insert into classroom_fixture.rooms values ('${room}','lobby',0), ('${secondRoom}','lobby',0);
  `);
  assert.equal(await join('', room), null);
  player = await join(learner, room);
  guestPlayer = await join(guest, room);
  secondPlayer = await join(learner, secondRoom);
  await db.query(`insert into classroom_fixture.questions values
    ($1,0,4,2,250,clock_timestamp()+interval '10 minutes'),
    ($1,1,3,1,500,clock_timestamp()+interval '10 minutes')`, [room]);
  await db.exec("update classroom_fixture.rooms set status='active'");
});

test('lost acknowledgement recovers across identities, with one score per player and question', async () => {
  await submit(learner, player, 2); // Commit, then discard the acknowledgement.
  assert.deepEqual(await read(guest, room, player), []);
  assert.deepEqual(await submit(guest, guestPlayer, 0), [result]);
  for (const [actor, pid, choice] of [[learner, player, 2], [learner, player, 1], [guest, guestPlayer, 2]]) {
    await assert.rejects(submit(actor, pid, choice), { message: 'Already answered' });
  }
  assert.deepEqual(await read(guest, room, guestPlayer), [result]);
  assert.deepEqual(await read(learner), [{ is_correct: true, correct_index: 2, points: 250 }]);
  assert.deepEqual(await balances(), [{ score: 250, receipts: 1 }, { score: 0, receipts: 1 }]);
  await db.exec('update classroom_fixture.rooms set current_index=1');
  assert.deepEqual(await read(learner), []);
  await assert.rejects(submit(learner, player, 2), /Answer unavailable/);
  await submit(guest, guestPlayer, 1, 1);
  await submit(learner, player, 1, 1);
  assert.deepEqual(await balances(), [{ score: 750, receipts: 2 }, { score: 500, receipts: 2 }]);
});

test('no grading through a foreign, expired, inactive or invalid request', async () => {
  await db.exec('set role anon');
  await assert.rejects(db.query('select * from public.classroom_submit_v2($1,$2,0,2)', [room, player]), forbidden);
  await db.exec('reset role; set role authenticated');
  await assert.rejects(db.exec('select * from classroom_fixture.questions'), forbidden);
  await assert.rejects(db.exec('update classroom_fixture.players set score=1'), forbidden);
  for (const args of [[guest, player, 2], [learner, guestPlayer, 2], ['', player, 2],
    [learner, player, null], [learner, player, -1], [learner, player, 4],
    [learner, player, 2, 1], [learner, secondPlayer, 2], [learner, player, 2, 0, secondRoom]]) {
    await assert.rejects(submit(...args), { message: 'Answer unavailable' });
  }
  for (const status of ['lobby', 'complete']) {
    await db.exec('reset role');
    await db.query('update classroom_fixture.rooms set status=$1', [status]);
    await assert.rejects(submit(learner, player, 2), /Answer unavailable/);
  }
  await db.exec(`reset role; update classroom_fixture.rooms set status='active';
    update classroom_fixture.questions set closes_at=clock_timestamp() - interval '1 second'`);
  await assert.rejects(submit(learner, player, 2), /Answer unavailable/);
  assert.deepEqual(await balances(), [{ score: 0, receipts: 0 }, { score: 0, receipts: 0 }]);
});

test('failed score update rolls back the receipt, allowing one clean retry', async () => {
  await db.exec('alter table classroom_fixture.players add constraint interrupted check (score=0)');
  try {
    await assert.rejects(submit(learner, player, 2), { code: '23514' });
    assert.deepEqual(await read(learner), []);
    assert.deepEqual(await balances(), [{ score: 0, receipts: 0 }, { score: 0, receipts: 0 }]);
  } finally {
    await db.exec('reset role; alter table classroom_fixture.players drop constraint interrupted');
  }
  await submit(learner, player, 2);
  assert.deepEqual(await read(learner), [{ is_correct: true, correct_index: 2, points: 250 }]);
  assert.deepEqual(await balances(), [{ score: 250, receipts: 1 }, { score: 0, receipts: 0 }]);
});

test('uncached retry returns the original outcome without duplicating or changing the accepted answer', async () => {
  assert.deepEqual(await read(learner), []);
  await accept(player);
  assert.deepEqual(await read(learner), [result]);
  await assert.rejects(accept(player, 0, true), { code: '23505' });
  assert.deepEqual(await read(learner), [result]);
});

test('anonymous Auth and permanent accounts recover only their own submissions', async () => {
  await accept(player);
  assert.deepEqual(await read(guest, room, guestPlayer), []);
  await accept(guestPlayer, 0, true);
  assert.deepEqual(await read(guest, room, guestPlayer), [{ is_correct: true, correct_index: 2, points: 250 }]);
  assert.deepEqual(await read(learner, room, guestPlayer), []);
  assert.deepEqual(await read(guest), []);
  assert.deepEqual(await read(''), []);
  assert.deepEqual(await read(learner), [result]);
});

test('wrong session, wrong player and unknown bindings all give the same empty response', async () => {
  await accept(player);
  for (const [session, pid] of [[secondRoom, player], [room, secondPlayer], [room, id(99)], [null, player], [room, null]]) {
    assert.deepEqual(await read(learner, session, pid), []);
  }
  assert.equal(await join(learner, room), null);
});

test('only the current active question is recoverable, even if a different receipt exists', async () => {
  await accept(player);
  await accept(player, 1, true);
  for (const index of [1, -1, null]) assert.deepEqual(await read(learner, room, player, index), []);
  await db.exec("reset role; update classroom_fixture.rooms set current_index=1");
  assert.deepEqual(await read(learner), []);
  assert.deepEqual(await read(learner, room, player, 1), [{ is_correct: true, correct_index: 2, points: 250 }]);
  for (const status of ['complete', 'lobby']) {
    await db.exec('reset role');
    await db.query('update classroom_fixture.rooms set status=$1', [status]);
    assert.deepEqual(await read(learner, room, player, 1), []);
  }
});

test('no public read and no client access to trusted join, ownership or grading tables', async () => {
  await accept(player);
  await identify(learner);
  await db.exec('set role anon');
  await assert.rejects(db.query('select * from public.classroom_receipt_v2($1,$2,0)', [room, player]), forbidden);
  await db.exec('reset role; set role authenticated');
  for (const sql of [
    'select * from classroom_fixture.receipts',
    'select * from classroom_fixture.players',
    'select classroom_fixture.initial_join(null)',
    'update classroom_fixture.players set owner_id=null',
    'update classroom_fixture.receipts set points=500',
    'update classroom_fixture.rooms set current_index=0',
  ]) await assert.rejects(db.exec(sql), forbidden);
  assert.deepEqual(await read(learner), [result]);
});

test('interrupted grading leaves no result and removing a player invalidates the old binding', async () => {
  await db.exec('begin');
  await accept(player);
  await db.exec('rollback');
  assert.deepEqual(await read(learner), []);
  await accept(player);
  await db.query('delete from classroom_fixture.players where player_id=$1', [player]);
  assert.deepEqual(await read(learner), []);
});
