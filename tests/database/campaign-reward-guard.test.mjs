import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { PGlite } from '@electric-sql/pglite';

// Covers docs/proposals/campaign-reward-guard.sql against the real campaign
// migrations. The proposal is not deployed, so tests/regressions stays red.
const read = (p) => fs.readFileSync(new URL(`../../${p}`, import.meta.url), 'utf8');
const A = '00000000-0000-0000-0000-000000000001';
const B = '00000000-0000-0000-0000-000000000002';

async function setup({ guard = true, twice = false } = {}) {
  const db = new PGlite();
  await db.exec(`
    create role anon; create role authenticated;
    create schema auth; create table auth.users(id uuid primary key);
    insert into auth.users values ('${A}'), ('${B}');
    create function auth.uid() returns uuid language sql as $$
      select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
    grant usage on schema auth to anon, authenticated;
    create table public.coin_ledger(user_id uuid default auth.uid(), amount int, reason text);
    create function public.credit_coins(p_amount int, p_reason text, p_meta jsonb) returns void
      language sql as $$ insert into public.coin_ledger(amount, reason) values (p_amount, p_reason) $$;
    create table public.card_catalog(id text primary key, name text, subject text, rarity text,
      art_kind text, art_ref text, flavor text, sort int, source text default 'pack');
    insert into public.card_catalog(id, name, rarity) values ('c1', 'Card', 'common');
    create table public.user_cards(user_id uuid, card_id text, count int default 1, primary key(user_id, card_id));
    create function public._card_dupe_value(text) returns int language sql as $$ select 5 $$;
  `);
  for (const f of ['20260614_campaign', '20260616062519_campaign_defeat_unlock', '20260616085738_campaign_loot_card'])
    await db.exec(read(`supabase/migrations/${f}.sql`));
  const sql = read('docs/proposals/campaign-reward-guard.sql');
  if (guard) await db.exec(sql);
  if (twice) await db.exec(sql);
  const as = (u, role = 'authenticated') =>
    db.exec(`reset role; select set_config('request.jwt.claim.sub','${u ?? ''}',false); set role ${role};`);
  const admin = async (q) => { await db.exec('reset role;'); const r = await db.query(q); await db.exec('set role authenticated;'); return r.rows; };
  await as(A);
  return { db, as, admin };
}
const defeat = (db, s = 'biology') => db.query('select * from campaign_defeat($1)', [s]);
const loot = (db) => db.query('select * from campaign_loot()');
const age = (admin, gap) => admin(`update private.campaign_reward_log set won_at = won_at - interval '${gap}'`);

test('control: without the guard, repeated calls forge Sparks and cards', async () => {
  const { db, admin } = await setup({ guard: false });
  for (let i = 0; i < 10; i++) { await defeat(db); await loot(db); }
  assert.ok((await admin('select sum(amount)::int t from coin_ledger'))[0].t > 1000);
  await db.close();
});

test('a win pays the same reward and gives one card', async () => {
  const { db } = await setup();
  assert.deepEqual((await defeat(db)).rows, [{ stage: 2, max_hp: 200, reward: 75 }]);
  assert.equal((await loot(db)).rows[0].card_id, 'c1');
  await assert.rejects(loot(db), /No campaign win/);
  await db.close();
});

test('rapid repeats are refused across every subject and change nothing', async () => {
  const { db, admin } = await setup();
  await defeat(db);
  for (const s of ['biology', 'chemistry', 'physics']) await assert.rejects(defeat(db, s), /already recorded/);
  assert.equal((await admin('select sum(amount)::int t from coin_ledger'))[0].t, 75);
  assert.equal((await admin('select sum(defeated_count)::int t from user_campaign'))[0].t, 1);
  await db.close();
});

test('the next genuine win works after the gap, and another learner is unaffected', async () => {
  const { db, as, admin } = await setup();
  await defeat(db);
  await as(B); assert.equal((await defeat(db)).rows[0].reward, 75);
  await as(A); await age(admin, '31 seconds');
  assert.equal((await defeat(db)).rows[0].stage, 3);
  await db.close();
});

test('thirty wins in a day is the ceiling', async () => {
  const { db, admin } = await setup();
  for (let i = 0; i < 30; i++) { await defeat(db); await age(admin, '31 seconds'); }
  await assert.rejects(defeat(db), /Daily campaign reward limit/);
  await age(admin, '24 hours');
  await defeat(db);
  await db.close();
});

test('cards need a recent win of your own', async () => {
  const { db, as, admin } = await setup();
  await assert.rejects(loot(db), /No campaign win/);
  await defeat(db);
  await as(B); await assert.rejects(loot(db), /No campaign win/);
  await as(A); await age(admin, '11 minutes');
  await assert.rejects(loot(db), /No campaign win/);
  await db.close();
});

test('back doors are closed and unknown subjects are refused', async () => {
  const { db, as } = await setup({ twice: true }); // also proves it can be re-applied
  await assert.rejects(db.query("select * from campaign_attack('biology', true, 1000000)"), /permission denied/);
  await assert.rejects(db.query('select * from private.campaign_loot_draw()'), /permission denied/);
  await assert.rejects(db.query('delete from private.campaign_reward_log'), /permission denied/);
  await assert.rejects(defeat(db, 'anything'), /Unknown campaign subject/);
  await as(null, 'anon');
  await assert.rejects(defeat(db), /permission denied/);
  await as(A); await defeat(db); await loot(db);
  await db.close();
});
