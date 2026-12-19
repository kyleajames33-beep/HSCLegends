import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { PGlite } from '@electric-sql/pglite';

// Streak and boss functions are stand-ins. Everything under test is the real migration.
const A = '00000000-0000-0000-0000-00000000000a', B = '00000000-0000-0000-0000-00000000000b';
const rid = (n) => `10000000-0000-4000-8000-${String(n).padStart(12, '0')}`;
const migration = fs.readFileSync(new URL('../../supabase/migrations/20261219231142_server_checked_rewards.sql', import.meta.url), 'utf8');
const repeatGuard = fs.readFileSync(new URL('../../supabase/migrations/20261220101000_solo_round_repeat_guard.sql', import.meta.url), 'utf8');

async function setup({ guard = true } = {}) {
  const db = new PGlite();
  await db.exec(`
    create role anon; create role authenticated;
    create schema auth; create table auth.users(id uuid primary key); insert into auth.users values ('${A}'), ('${B}');
    create function auth.uid() returns uuid language sql as $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
    grant usage on schema auth to anon, authenticated;
    create table questions(id text primary key, subject text, correct_index smallint, excluded boolean default false);
    insert into questions select 'b' || n, 'biology', n % 4 from generate_series(1, 400) n;
    insert into questions values ('c1', 'chemistry', 0, false), ('hidden', 'biology', 0, true);
    create table user_stats(user_id uuid primary key, total_xp bigint default 0, coins bigint default 0, updated_at timestamptz);
    create table coin_ledger(user_id uuid, amount int, reason text, meta jsonb);
    create table xp_events(user_id uuid, reason_key text, amount int, kind text, subject text, unique(user_id, reason_key));
    create table daily_quiz_results(user_id uuid, subject text, year smallint, day date, week_key text, correct int, total int, score int, primary key(user_id, subject, year, day));
    create table streaks(user_id uuid primary key, current smallint);
    create table boss_hits(user_id uuid, damage int);
    create table quests(id text primary key, scope text, metric text, target int, active boolean default true);
    insert into quests values ('answer_10','daily','answer',10), ('correct_5','daily','correct',5), ('daily_quiz_done','daily','daily_quiz',1), ('play_arena','daily','arena_game',1), ('win_3_duels','weekly','duel_win',3);
    create table user_quests(user_id uuid, quest_id text, period_key text, progress int default 0, claimed boolean default false, updated_at timestamptz, primary key(user_id, quest_id, period_key));
    create function _quest_period_key(text) returns text language sql as $$ select $1 $$;
    create function credit_coins(p_amount int, p_reason text, p_meta jsonb) returns bigint language plpgsql security definer set search_path = public as $$
      declare b bigint; begin if p_amount <= 0 then raise exception 'amount must be positive'; end if;
      update user_stats set coins = coins + p_amount where user_id = auth.uid() returning coins into b;
      insert into coin_ledger values (auth.uid(), p_amount, p_reason, p_meta); return b; end $$;
    revoke all on function credit_coins(int, text, jsonb) from public;
    create function _advance_streak(p_uid uuid) returns table(o_streak int, o_event text) language plpgsql security definer set search_path = public as $$
      begin insert into streaks values (p_uid, 1) on conflict do nothing; return query select 1, 'started'::text; end $$;
    create function apply_boss_damage(uuid, text, int) returns void language sql security definer set search_path = public as $$ insert into boss_hits select $1, $3 where $3 > 0 $$;
    create table question_attempts(id uuid primary key default gen_random_uuid(), user_id uuid, question_id text, correct boolean, created_at timestamptz default now());
    create function attempt(q text, ok boolean) returns void language sql security definer set search_path = public as $$ insert into question_attempts(user_id, question_id, correct) values (auth.uid(), q, ok) $$;
    create schema legends_private; create table legends_private.specimen_correct_answers(user_id uuid, question_id text);
    create table ko_players(user_id uuid); create table heist_players(user_id uuid);
    create table duel_answers(duel_id int, user_id uuid); create table duel_challenges(id int, status text, winner_id uuid);
    grant insert on question_attempts to authenticated; grant select, update on duel_challenges to authenticated;
  `);
  await db.exec(migration); await db.exec(migration); // also proves it can be re-applied
  if (guard) await db.exec(repeatGuard);
  const as = (u) => db.exec(`reset role; select set_config('request.jwt.claim.sub', '${u}', false); set role authenticated;`);
  const admin = async (q) => { await db.exec('reset role'); const r = await db.query(q); await db.exec('set role authenticated'); return r.rows; };
  await as(A);
  let n = 0;
  const play = async (mode, answers, o = {}) => (await db.query('select * from record_solo_round($1,$2,$3,$4,$5,$6)',
    [o.round ?? rid(++n), mode, o.subject ?? 'biology', o.year ?? 12, JSON.stringify(answers), o.mistakes ?? 0])).rows[0];
  const wait = () => admin(`update private.solo_rounds set created_at = created_at - interval '61 seconds'`);
  const quest = async (id, u = A) => (await admin(`select progress from user_quests where quest_id='${id}' and user_id='${u}'`))[0]?.progress ?? 0;
  return { db, as, admin, play, wait, quest };
}
const mc = (from, count, wrong = []) => Array.from({ length: count }, (_, i) => ({ q: `b${from + i}`, c: (from + i + (wrong.includes(i) ? 1 : 0)) % 4 }));

test('a quick game is marked on the server and pays the usual amounts', async () => {
  const { db, admin, play } = await setup();
  const r = await play('quick', mc(1, 10));
  // 10 x 2 + 5, plus one for each answer from the third in a row.
  assert.deepEqual([r.counted, r.correct, r.xp_awarded, r.sparks_awarded, Number(r.total_xp), r.streak], [true, 10, 100, 33, 100, 1]);
  assert.equal(Number((await admin('select coins from user_stats'))[0].coins), 33);
  assert.equal((await admin('select damage from boss_hits'))[0].damage, 10);
  await db.close();
});

test('wrong choices earn nothing even if the browser claims they were right', async () => {
  const { db, play } = await setup();
  const r = await play('quick', mc(1, 10, [0,1,2,3,4,5,6,7,8,9]).map(a => ({ ...a, ok: true })));
  assert.deepEqual([r.correct, r.xp_awarded, r.sparks_awarded], [0, 0, 5]);
  await db.close();
});

test('Double Sparks pays extra but only a few times a round', async () => {
  const { db, play } = await setup();
  assert.equal((await play('quick', mc(1, 10).map(a => ({ ...a, x: true })))).sparks_awarded, 39);
  await db.close();
});

test('resending a round returns the first result and pays once', async () => {
  const { db, admin, play } = await setup();
  const first = await play('quick', mc(1, 10), { round: rid(99) });
  assert.deepEqual(await play('quick', mc(20, 10), { round: rid(99) }), first);
  assert.equal((await admin('select count(*)::int n from coin_ledger'))[0].n, 1);
  await db.close();
});

test('rapid rounds are refused, and repeated questions do not pay twice in a day', async () => {
  const { db, play, wait } = await setup();
  await play('quick', mc(1, 10));
  await assert.rejects(play('quick', mc(11, 10)), /too quickly/);
  await wait();
  const again = await play('quick', mc(1, 10));
  assert.deepEqual([again.correct, again.xp_awarded, again.sparks_awarded], [10, 0, 0]);
  await db.close();
});

test('an all-wrong round pays its base once a day', async () => {
  const wrong = (from) => mc(from, 10, [0,1,2,3,4,5,6,7,8,9]);
  for (const [guard, expected] of [[false, [5, 5]], [true, [5, 0]]]) {
    const { db, play, wait } = await setup({ guard });
    const first = await play('quick', wrong(1)); await wait();
    const second = await play('quick', wrong(1));
    assert.deepEqual([first.sparks_awarded, second.sparks_awarded], expected);
    await wait();
    assert.equal((await play('quick', mc(21, 10))).sparks_awarded, 33); // a real round still pays
    await db.close();
  }
});

test('a question with no exclusion flag is accepted', async () => {
  const { db, admin, play } = await setup();
  await admin(`update questions set excluded = null where id = 'b1'`);
  assert.equal((await play('quick', mc(1, 10))).correct, 10);
  await db.close();
});

test('daily caps hold', async () => {
  const { db, play, wait } = await setup();
  let xp = 0, sparks = 0;
  for (let i = 0; i < 12; i++) { const r = await play('quick', mc(1 + i * 10, 10)); xp += r.xp_awarded; sparks += r.sparks_awarded; await wait(); }
  assert.deepEqual([xp, sparks], [500, 250]);
  await db.close();
});

test('the daily quiz counts once a day for each course and moves its quest', async () => {
  const { db, admin, play, wait, quest } = await setup();
  assert.equal((await play('daily', mc(1, 10))).counted, true);
  await wait();
  const r = await play('daily', mc(11, 10));
  assert.deepEqual([r.counted, r.xp_awarded, r.sparks_awarded, r.streak_event], [false, 0, 0, 'already']);
  assert.equal((await admin('select correct from daily_quiz_results'))[0].correct, 10);
  assert.equal(await quest('daily_quiz_done'), 1);
  await db.close();
});

test('Match, Type and Tycoon pay Sparks only', async () => {
  const { db, play, wait } = await setup();
  const own = (from, n) => Array.from({ length: n }, (_, i) => ({ q: `b${from + i}`, ok: i > 0 }));
  assert.deepEqual(await play('match', own(1, 5), { mistakes: 3 }).then(r => [r.xp_awarded, r.sparks_awarded]), [0, 17]);
  await wait();
  assert.deepEqual(await play('type', own(11, 8)).then(r => [r.xp_awarded, r.sparks_awarded]), [0, 26]);
  await wait();
  // Tycoon can repeat a question between batches. It is marked once.
  assert.deepEqual(await play('tycoon', [...mc(31, 20), ...mc(31, 5)]).then(r => [r.correct, r.xp_awarded, r.sparks_awarded]), [20, 0, 45]);
  await db.close();
});

test('malformed and cross-course rounds are refused without saving', async () => {
  const { db, admin, play, as } = await setup();
  for (const [mode, answers, o] of [
    ['quick', [], {}], ['quick', mc(1, 11), {}], ['boss', mc(1, 2), {}], ['quick', [{ q: 'nope', c: 0 }], {}],
    ['quick', [{ q: 'c1', c: 0 }], {}], ['quick', [{ q: 'hidden', c: 0 }], {}], ['quick', [...mc(1, 1), ...mc(1, 1)], {}],
    ['quick', mc(1, 2), { subject: 'art' }], ['quick', mc(1, 2), { year: 9 }], ['quick', { q: 'b1' }, {}],
  ]) await assert.rejects(play(mode, answers, o), undefined, JSON.stringify([mode, answers, o]));
  assert.equal((await play('quick', [{ q: 'b1', c: 'x' }, { q: 'b2', c: null }, { q: 'b3' }])).correct, 0);
  await as('');
  await assert.rejects(play('quick', mc(1, 2)), /Sign in/);
  assert.equal((await admin('select count(*)::int n from private.solo_rounds'))[0].n, 1);
  await db.close();
});

test('students cannot reach the tables, the quest counter or the old coin function', async () => {
  const { db } = await setup();
  for (const q of ['select * from private.solo_rounds', 'delete from private.solo_paid_questions',
    `select private.bump_quest('${A}', 'answer')`, `select credit_coins(99, 'x', null)`]) await assert.rejects(db.query(q), /permission denied/);
  await db.exec('reset role; set role anon');
  await assert.rejects(db.query(`select * from record_solo_round('${rid(1)}','quick','biology',12::smallint,'[]'::jsonb)`), /permission denied/);
  await db.close();
});

test('quests follow stored answers, arena joins and duel wins', async () => {
  const { db, admin, quest } = await setup();
  await db.query(`select attempt('b1', true)`); await db.query(`select attempt('b1', true)`);
  await db.query(`select attempt('b2', false)`); await db.query(`select attempt('made-up', true)`);
  assert.deepEqual([await quest('answer_10'), await quest('correct_5')], [2, 1]);
  await admin(`insert into legends_private.specimen_correct_answers values ('${A}', 's1')`);
  assert.deepEqual([await quest('answer_10'), await quest('correct_5')], [3, 2]);
  await admin(`insert into ko_players values ('${A}'), (null)`); await admin(`insert into heist_players values ('${B}')`);
  assert.deepEqual([await quest('play_arena'), await quest('play_arena', B)], [1, 1]);
  await admin(`insert into duel_challenges values (1, 'active', null)`);
  await admin(`update duel_challenges set status = 'complete', winner_id = '${B}' where id = 1`);
  await admin(`update duel_challenges set winner_id = '${B}' where id = 1`);
  assert.equal(await quest('win_3_duels', B), 1);
  await db.close();
});

test('rows a browser writes directly do not move quests', async () => {
  const { db, admin, quest } = await setup();
  await db.query(`insert into question_attempts(user_id, question_id, correct) values ('${A}', 'b1', true)`);
  await admin(`insert into duel_challenges values (2, 'active', null)`);
  await db.query(`update duel_challenges set status = 'complete', winner_id = '${A}' where id = 2`);
  assert.deepEqual([await quest('answer_10'), await quest('win_3_duels')], [0, 0]);
  await db.close();
});

test('a quest fault never blocks the answer being saved', async () => {
  const { db, admin } = await setup();
  await admin('drop table user_quests');
  await db.query(`select attempt('b1', true)`);
  assert.equal((await admin('select count(*)::int n from question_attempts'))[0].n, 1);
  await db.close();
});
