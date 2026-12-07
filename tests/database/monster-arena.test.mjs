import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { PGlite } from '@electric-sql/pglite';
import { SPECIMEN_SETS } from '../../lib/specimens.mjs';
import { loadSourceModule } from '../support/source-harness.mjs';

const { QUICK_TOTAL_ENEMIES, TOTAL_ENEMIES } = loadSourceModule('app/monster-arena/game.ts');
const migrations = new URL('../../supabase/migrations/', import.meta.url);
const host = '00000000-0000-0000-0000-000000000001';
const stranger = '00000000-0000-0000-0000-000000000002';
const ticket = '00000000-0000-4000-8000-000000000010';
const secondTicket = '00000000-0000-4000-8000-000000000011';

const settingsMigration = new URL('20261208000000_monster_arena_room_settings.sql', migrations);

async function fixture(includeSettings = true) {
  const db = new PGlite();
  await db.exec(`
    create role anon; create role authenticated;
    create schema auth;
    create table auth.users(id uuid primary key);
    insert into auth.users values ('${host}'), ('${stranger}');
    create function auth.uid() returns uuid language sql as $$ select
      nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
    grant usage on schema auth to anon, authenticated;
    create schema legends_private;
    revoke all on schema legends_private from public, anon, authenticated;
    create table legends_private.specimen_questions (
      id text primary key, correct_index int not null, option_count int not null
    );
  `);
  for (const q of SPECIMEN_SETS.flatMap((set) => set.questions)) {
    await db.query('insert into legends_private.specimen_questions values ($1,$2,$3)',
      [q.id, q.correctIndex, q.options.length]);
  }
  for (const file of ['20261207000000_monster_arena_roster.sql', '20261207000100_monster_arena_classroom.sql']) {
    await db.exec(readFileSync(new URL(file, migrations), 'utf8'));
  }
  if (includeSettings) await db.exec(readFileSync(settingsMigration, 'utf8'));
  return db;
}

async function as(db, uid) {
  await db.exec(`reset role; select set_config('request.jwt.claim.sub','${uid ?? ''}',false);
    set role ${uid ? 'authenticated' : 'anon'};`);
}

async function call(db, expression, args = []) {
  return (await db.query(`select ${expression} as response`, args)).rows[0].response;
}

test('the server grades capture and distinct training answers and keeps the roster per account', async () => {
  const db = await fixture();
  try {
    const submit = (id, answer) => call(db, 'monster_arena_submit_answer($1,$2)', [id, answer]);
    const read = () => call(db, 'monster_arena_roster()');
    await as(db, null);
    await assert.rejects(submit('spec-rhizopus', 1), /permission denied/);
    await as(db, host);
    await assert.rejects(submit('spec-fresh-bread', 0), /capture Shellback/);
    await assert.rejects(submit('spec-soda-open', 0), /unknown arena question/);
    await assert.rejects(submit('spec-rhizopus', 80), /invalid answer index/);
    await assert.rejects(db.query('select * from legends_private.monster_arena_answers'), /permission denied/);
    assert.deepEqual(await submit('spec-rhizopus', 0), { correct: false, captured: false, mastered: [], evolved: false });
    assert.deepEqual(await submit('spec-rhizopus', 1), { correct: true, captured: true, mastered: [], evolved: false });
    const first = await submit('spec-fresh-bread', 0);
    assert.deepEqual(await submit('spec-fresh-bread', 0), first);
    assert.equal(first.evolved, false);
    await submit('spec-strawberry-runner', 1);
    assert.equal((await submit('spec-warming-field', 0)).evolved, false);
    assert.equal((await submit('spec-warming-field', 2)).evolved, true);
    assert.equal((await read()).mastered.length, 3);
    await as(db, stranger);
    assert.deepEqual(await read(), { captured: false, mastered: [], evolved: false });
  } finally { await db.close(); }
});

test('a host starts a shared room and guests submit one result each using private tickets', async () => {
  const db = await fixture();
  try {
    const hostAction = (action) => call(db, 'monster_class_host($1)', [action]);
    const status = (id) => call(db, 'monster_class_status($1)', [id]);
    const join = (code, alias, id) => call(db, 'monster_class_join($1,$2,$3)', [code, alias, id]);
    const finish = (id, won, wave, count, seconds) =>
      call(db, 'monster_class_finish($1,$2,$3,$4,$5)', [id, won, wave, count, seconds]);

    await as(db, null);
    await assert.rejects(hostAction('create'), /permission denied/);
    await as(db, host);
    const opened = await hostAction('create');
    assert.match(opened.code, /^[0-9A-F]{8}$/);
    assert.equal((await hostAction('create')).code, opened.code);
    assert.equal(opened.started, false);
    await as(db, stranger);
    assert.equal(await hostAction('start'), null);
    await as(db, null);
    const joined = await join(opened.code, 'Lab Guest', ticket);
    assert.equal(joined.phase, 'lobby');
    assert.deepEqual(await join(opened.code, 'Lab Guest', ticket), joined);
    await assert.rejects(join(opened.code, 'Lab Guest', secondTicket), /nickname is already in use/);
    await assert.rejects(finish(ticket, false, 1, 0, 15), /round unavailable/);
    assert.equal(await status(secondTicket), null);

    await as(db, host);
    const started = await hostAction('start');
    assert.equal(started.started, true);
    assert.equal(started.players.length, 1);
    assert.equal(started.players[0].cleared, null);
    assert.ok(!JSON.stringify(started).includes(ticket));
    await as(db, null);
    assert.equal((await status(ticket)).phase, 'playing');
    await assert.rejects(join(opened.code, 'Another Guest', secondTicket), /round has started/);
    await assert.rejects(finish(secondTicket, false, 1, 0, 15), /ticket unavailable/);
    await assert.rejects(finish(ticket, true, 4, TOTAL_ENEMIES - 1, 220), /invalid run result/);
    const finished = await finish(ticket, true, 4, TOTAL_ENEMIES, 225);
    assert.deepEqual(finished.result, { won: true, wave: 4, defeated: TOTAL_ENEMIES, seconds: 225 });
    assert.deepEqual(await finish(ticket, false, 1, 0, 1), finished);
    await as(db, host);
    const scores = (await hostAction('read')).players;
    assert.deepEqual(scores, [{ alias: 'Lab Guest', cleared: true, wave: 4, defeated: TOTAL_ENEMIES, seconds: 225 }]);
    await hostAction('close');
    await as(db, null);
    assert.equal((await status(ticket)).phase, 'closed');
  } finally { await db.close(); }
});

test('room settings preserve an existing lobby and lock the selected format at start', async () => {
  const db = await fixture(false);
  try {
    const room = (action) => call(db, 'monster_class_host($1)', [action]);
    const setup = (code, set, map, length) =>
      call(db, 'monster_class_setup($1,$2,$3,$4)', [code, set, map, length]);
    const read = () => call(db, 'monster_class_status($1)', [ticket]);
    const finish = (count, seconds) =>
      call(db, 'monster_class_finish($1,true,4,$2,$3)', [ticket, count, seconds]);

    await as(db, host);
    const legacy = await room('create');
    await as(db, null);
    await call(db, 'monster_class_join($1,$2,$3)', [legacy.code, 'Quick Guest', ticket]);
    await db.exec('reset role;');
    await db.exec(readFileSync(settingsMigration, 'utf8'));
    await as(db, null);
    assert.deepEqual((await read()).settings, { questionSet: 'reproduction', map: 'microscope', length: 'full' });
    await assert.rejects(setup(legacy.code, 'equilibrium', 'thermal', 'quick'), /permission denied/);

    await as(db, stranger);
    await assert.rejects(setup(legacy.code, 'equilibrium', 'thermal', 'quick'), /room unavailable/);
    await as(db, host);
    await assert.rejects(setup(legacy.code, 'invalid', 'thermal', 'quick'), /invalid room settings/);
    const changed = await setup(legacy.code, 'equilibrium', 'thermal', 'quick');
    const expected = { questionSet: 'equilibrium', map: 'thermal', length: 'quick' };
    assert.deepEqual(changed.settings, expected);
    assert.equal(changed.players.length, 1);
    assert.deepEqual((await setup(null, 'reproduction', 'microscope', 'full')).settings, expected);
    await as(db, null);
    assert.deepEqual((await read()).settings, expected);
    await as(db, host);
    assert.deepEqual((await room('start')).settings, expected);
    await assert.rejects(setup(legacy.code, 'reproduction', 'microscope', 'full'), /settings lock/);

    await as(db, null);
    assert.equal((await read()).phase, 'playing');
    await assert.rejects(finish(TOTAL_ENEMIES, 80), /invalid run result/);
    await assert.rejects(finish(QUICK_TOTAL_ENEMIES, 181), /invalid run result/);
    const result = await finish(QUICK_TOTAL_ENEMIES, 89);
    assert.deepEqual(result.result, { won: true, wave: 4, defeated: QUICK_TOTAL_ENEMIES, seconds: 89 });
    assert.deepEqual(await finish(QUICK_TOTAL_ENEMIES, 88), result);
  } finally { await db.close(); }
});
