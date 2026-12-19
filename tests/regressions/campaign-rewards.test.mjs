import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { PGlite } from '@electric-sql/pglite';

// Battle rewards are banked by two SECURITY DEFINER RPCs that the browser calls
// directly. These assertions load the real migrations into an in-memory
// Postgres and check what a signed-in student can bank without winning a
// battle. They were red until 20261219222523_campaign_reward_guard.sql.
const migrations = new URL('../../supabase/migrations/', import.meta.url);
const user = '00000000-0000-0000-0000-000000000001';

async function campaignDb() {
  const db = new PGlite();
  await db.exec(`
    create role anon; create role authenticated;
    create schema auth;
    create table auth.users(id uuid primary key);
    insert into auth.users values ('${user}');
    create function auth.uid() returns uuid language sql as $$
      select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
    grant usage on schema auth to anon, authenticated;
    create table public.card_catalog(id text, name text, rarity text, art_kind text, art_ref text, flavor text);
    create table public.user_cards(user_id uuid, card_id text, count int);
    create function public._card_dupe_value(text) returns int language sql as $$ select 5 $$;
    create table public.coin_ledger(amount int, reason text, meta jsonb);
    create function public.credit_coins(p_amount int, p_reason text, p_meta jsonb) returns void
      language sql as $$ insert into public.coin_ledger values (p_amount, p_reason, p_meta) $$;
  `);
  for (const name of ['20260614_campaign.sql', '20260616062519_campaign_defeat_unlock.sql',
    '20260616085738_campaign_loot_card.sql', '20261219222523_campaign_reward_guard.sql']) {
    await db.exec(fs.readFileSync(new URL(name, migrations), 'utf8'));
  }
  await db.exec(`select set_config('request.jwt.claim.sub','${user}',false); set role authenticated;`);
  return db;
}

async function banked(db) {
  await db.exec('reset role;');
  const { rows } = await db.query('select coalesce(sum(amount),0)::int as total from public.coin_ledger');
  await db.exec('set role authenticated;');
  return rows[0].total;
}

test('FIXED: campaign_defeat must not bank Sparks without a won battle', async () => {
  const db = await campaignDb();
  try {
    // Ten calls in a row, no questions answered, no battle played.
    await db.query("select * from campaign_defeat('biology')");
    for (let i = 0; i < 9; i++)
      await assert.rejects(db.query("select * from campaign_defeat('biology')"), /already recorded/);
    const total = await banked(db);
    // One genuine win at stage 1 is worth 75 Sparks.
    assert.ok(total <= 75, `ten instant campaign_defeat calls banked ${total} Sparks with no battle played`);
  } finally { await db.close(); }
});

test('FIXED: campaign_attack must not let the client choose its own damage', async () => {
  const db = await campaignDb();
  try {
    await assert.rejects(db.query("select * from campaign_attack('chemistry', true, 1000000)"), /permission denied/);
    assert.equal(await banked(db), 0);
  } finally { await db.close(); }
});
