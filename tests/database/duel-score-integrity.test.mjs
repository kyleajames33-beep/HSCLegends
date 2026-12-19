import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { PGlite } from '@electric-sql/pglite';

// Tables and policies copy the live project as read on 20 December 2026.
const A = '00000000-0000-0000-0000-00000000000a', B = '00000000-0000-0000-0000-00000000000b', C = '00000000-0000-0000-0000-00000000000c';
const D = '20000000-0000-4000-8000-000000000001';
const sql = fs.readFileSync(new URL('../../supabase/migrations/20261220100000_duel_score_integrity.sql', import.meta.url), 'utf8');
async function setup({ fix = true, status = 'active', ranked = true } = {}) {
  const db = new PGlite();
  await db.exec(`
    create role anon; create role authenticated; create schema auth;
    create function auth.uid() returns uuid language sql as $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
    grant usage on schema auth to anon, authenticated;
    create table questions(id text primary key, correct_index smallint); insert into questions select 'q' || n, n % 4 from generate_series(0, 4) n;
    create table user_profiles(user_id uuid primary key, display_name text, codename text, handle_tag int, name text);
    insert into user_profiles(user_id, display_name) values ('${A}', 'Ann'), ('${B}', 'Ben'), ('${C}', 'Cal');
    create table duel_challenges(id uuid primary key, challenger_id uuid, opponent_id uuid, subject text, year_group smallint, status text, question_ids jsonb, ranked boolean, chal_delta int, opp_delta int, winner_id uuid);
    create table duel_answers(id uuid primary key default gen_random_uuid(), duel_id uuid, user_id uuid, answers jsonb not null default '[]', score smallint not null check (score between 0 and 5), completed_at timestamptz not null default now(), unique(duel_id, user_id));
    create table duel_elo(user_id uuid, subject text, year_group smallint, elo int default 1200, wins int default 0, losses int default 0, updated_at timestamptz default now(), primary key(user_id, subject, year_group));
    alter table duel_challenges enable row level security; alter table duel_answers enable row level security; alter table duel_elo enable row level security;
    create policy duel_answers_insert on duel_answers for insert with check (auth.uid() = user_id);
    create policy duel_answers_update on duel_answers for update using (auth.uid() = user_id);
    create policy duel_answers_read on duel_answers for select using (auth.uid() = user_id);
    create policy duel_challenges_insert on duel_challenges for insert with check (auth.uid() = challenger_id);
    create policy duel_challenges_delete on duel_challenges for delete using (auth.uid() in (challenger_id, opponent_id));
    create policy duel_challenges_read on duel_challenges for select using (auth.uid() in (challenger_id, opponent_id));
    create policy duel_challenges_update_complete on duel_challenges for update to authenticated using (auth.uid() in (challenger_id, opponent_id)) with check (status = 'complete');
    create policy duel_challenges_update_opponent on duel_challenges for update to authenticated using (auth.uid() = opponent_id) with check (status = 'active');
    create policy duel_elo_insert on duel_elo for insert with check (auth.uid() = user_id);
    create policy duel_elo_update on duel_elo for update using (auth.uid() = user_id) with check (elo between 100 and 3500);
    create policy duel_elo_read on duel_elo for select using (true);
    grant select, insert, update, delete on duel_challenges, duel_answers, duel_elo to authenticated;
    insert into duel_challenges values ('${D}', '${A}', ${status === 'pending' ? 'null' : `'${B}'`}, 'biology', 12, '${status}', '["q0","q1","q2","q3","q4"]', ${ranked});`);
  if (fix) { await db.exec(sql); await db.exec(sql); }
  const as = (u, role = 'authenticated') => db.exec(`reset role; select set_config('request.jwt.claim.sub', '${u ?? ''}', false); set role ${role};`);
  const admin = async (q) => { await db.exec('reset role'); const r = await db.query(q); await db.exec('set role authenticated'); return r.rows; };
  const answer = async (i, c) => (await db.query('select * from duel_answer($1,$2,$3)', [D, i, c])).rows[0];
  const play = async (u, right, upTo = 5) => { await as(u); for (let i = 0; i < upTo; i++) await answer(i, i < right ? i % 4 : (i + 1) % 4); };
  const result = async (u) => { await as(u); return (await db.query('select * from duel_result($1)', [D])).rows[0]; };
  await as(A);
  return { db, as, admin, answer, play, result };
}
const forgeries = [
  `insert into duel_answers(duel_id, user_id, answers, score) values ('${D}', '${A}', '[]', 5)`,
  `update duel_challenges set status = 'complete', winner_id = '${A}' where id = '${D}'`,
  `delete from duel_challenges where id = '${D}'`,
  `insert into duel_elo(user_id, subject, year_group, elo, wins) values ('${A}', 'biology', 12, 3500, 99)`,
];

test('control: before the fix a student could write a score, a win and a rating', async () => {
  const { db } = await setup({ fix: false });
  for (const q of [forgeries[0], forgeries[3], forgeries[1]]) await db.query(q);
  assert.equal((await db.query('select elo from duel_elo')).rows[0].elo, 3500);
  await db.close();
});
test('direct writes to duels, answers and ratings are refused, reading still works', async () => {
  const { db, play } = await setup();
  await play(A, 5);
  for (const q of [...forgeries, `update duel_answers set score = 5, answers = '[]' where user_id = '${A}'`, `update duel_elo set elo = 3500`])
    await assert.rejects(db.query(q), /permission denied/, q);
  assert.equal((await db.query('select score from duel_answers')).rows[0].score, 5);
  await db.close();
});
test('a normal ranked duel decides a winner and moves both ratings once', async () => {
  const { db, admin, play, result } = await setup();
  await play(A, 4); await play(B, 2);
  const a = await result(A), b = await result(B);
  assert.deepEqual([a.status, a.my_score, a.opp_score, a.outcome, a.my_elo, a.my_delta, a.opp_name], ['complete', 4, 2, 'win', 1212, 12, 'Ben']);
  assert.deepEqual([b.outcome, b.my_elo, b.my_delta], ['loss', 1188, -12]);
  assert.deepEqual((await admin('select wins, losses from duel_elo order by elo')), [{ wins: 0, losses: 1 }, { wins: 1, losses: 0 }]);
  await db.close();
});
test('a duel waits for a player who is still answering', async () => {
  const { db, play, result } = await setup();
  await play(B, 5, 2); await play(A, 3);
  const r = await result(A);
  assert.deepEqual([r.status, r.outcome, r.opp_score], ['active', 'pending', null]);
  await play(B, 5);
  assert.deepEqual([(await result(B)).outcome, (await result(A)).outcome], ['win', 'loss']);
  await db.close();
});
test('a first answer is final, and later or invented answers are refused', async () => {
  const { db, as, answer, play } = await setup();
  assert.equal((await answer(0, 3)).correct, false);
  assert.equal((await answer(0, 0)).correct, false);
  for (const i of [-1, 5, 99, null]) await assert.rejects(answer(i, 0), /Unknown question/);
  assert.equal((await answer(1, null)).correct, false);
  await as(C); await assert.rejects(answer(0, 0), /Not your duel/);
  await assert.rejects(db.query('select * from duel_result($1)', [D]), /Not your duel/);
  await play(A, 5); await play(B, 5);
  await assert.rejects(answer(0, 0), /finished/);
  await db.close();
});
test('a challenger can still play before anyone joins', async () => {
  const { db, admin, play, result } = await setup({ status: 'pending' });
  await play(A, 3);
  assert.equal((await result(A)).outcome, 'pending');
  await admin(`update duel_challenges set opponent_id = '${B}', status = 'active'`);
  await play(B, 3);
  assert.equal((await result(B)).outcome, 'draw');
  await db.close();
});
test('signed-out visitors and students cannot call the internal functions', async () => {
  const { db, as, answer } = await setup();
  await assert.rejects(db.query(`select _duel_try_resolve('${D}')`), /permission denied/);
  await assert.rejects(db.query(`select _duel_final_score('${D}', '${B}')`), /permission denied/);
  await as(null, 'anon'); await assert.rejects(answer(0, 0), /permission denied/);
  await db.close();
});
