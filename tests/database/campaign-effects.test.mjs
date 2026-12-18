import { test, before, beforeEach, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { PGlite } from '@electric-sql/pglite';
import { recordMove } from './campaign-verifier.mjs';

const db = new PGlite();
const sql = name => fs.readFileSync(new URL(name, import.meta.url), 'utf8');
const migration = name => sql('../../supabase/migrations/' + name + '.sql');
const id = n => '00000000-0000-0000-0000-' + String(n).padStart(12, '0');
const owner = id(1), other = id(2), first = id(3), next = id(4);

before(async () => {
  // Roles and wallets are local doubles. Use the repository's card picker,
  // duplicate valuations, clear writer and leaderboard query unchanged.
  await db.exec(`
    create role authenticated; create role anon; create role service_role;
    create schema auth;
    create table auth.users(id uuid primary key);
    insert into auth.users values ('${owner}'), ('${other}');
    create function auth.uid() returns uuid language sql as $$
      select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid
    $$;
    grant usage on schema auth to anon, authenticated;
    create table public.user_profiles(user_id uuid, display_name text, codename text, handle_tag int,
      name text, avatar_style text, avatar_seed text, leaderboard_opt_in boolean);
    insert into user_profiles(user_id, name, leaderboard_opt_in) values ('${owner}', 'Fixture', true);
    create table user_campaign (user_id uuid, subject text, stage int default 1, hp int default 100,
      max_hp int default 100, defeated_count int default 0, updated_at timestamptz, primary key(user_id,subject));
    create table card_catalog(id text primary key, name text, subject text, rarity text,
      art_kind text, art_ref text, flavor text, sort int);
    insert into card_catalog(id, name, rarity, art_kind) values ('base', 'Test', 'common', 'emoji');
    create table user_cards(user_id uuid, card_id text, count int default 1, primary key(user_id,card_id));
    create table ledger(user_id uuid, amount int, reason text);
    create function credit_coins(int,text,jsonb) returns bigint language plpgsql as $$
    begin
      insert into public.ledger values(auth.uid(), $1, $2);
      return (select sum(amount) from public.ledger where user_id=auth.uid());
    end $$;
  `);
  const cards = migration('20260613_legend_cards');
  const start = cards.indexOf('create or replace function public._card_dupe_value(');
  assert.ok(start >= 0);
  await db.exec(cards.slice(start, cards.indexOf('$$;', start) + 3));
  await db.exec(migration('20261012_specimen_cards'));
  await db.exec(migration('20260616093300_campaign_speed_leaderboard'));
  await db.exec(sql('campaign-v2.sql'));
  await db.exec(sql('campaign-log.sql'));
  await db.exec(sql('campaign-effects.sql'));
  await db.exec(`
    create function fail_clear() returns trigger language plpgsql as $$
    begin
      if current_setting('fixture.fail',true)='on' then raise exception 'Clear interrupted'; end if;
      return new;
    end $$;
    create trigger interrupt after insert on campaign_clears for each row execute function fail_clear();
  `);
});
after(() => db.close());

async function approve(key, stage, ms) {
  await db.exec('reset role; set role service_role');
  await db.query(`insert into private.campaign_wins(attempt_id,user_id,subject,expected_stage,verified_clear_ms)
    values ($1,$2,'biology',$3,$4)`, [key,owner,stage,ms]);
}
async function claim(key, user = owner) {
  await db.exec('reset role');
  await db.query("select set_config('request.jwt.claim.sub',$1,false)", [user]);
  await db.exec('set role authenticated');
  return (await db.query('select * from campaign_reward_v2($1)', [key])).rows[0];
}
beforeEach(async () => {
  await db.exec(`reset role; set fixture.fail='off';
    truncate private.campaign_wins, ledger, user_campaign, user_cards, campaign_clears`);
  await approve(first, 1, 30000);
});
async function totals() {
  await db.exec('reset role');
  return (await db.query(`select
    (select count(*)::int from private.campaign_wins where awarded_loot is not null) receipts,
    (select count(*)::int from campaign_clears) clears,
    (select coalesce(sum(count),0)::int from user_cards) cards,
    (select coalesce(sum(amount),0)::int from ledger) sparks,
    (select coalesce(sum(defeated_count),0)::int from user_campaign) wins`)).rows[0];
}

test('the final move records database time and one complete award despite lost replies', async () => {
  const deck = Array.from({length:5}, (_,i) => ({ id:'q'+i, options:['A','B'], correct_index:i%2 }));
  const answers = deck.map(card => ({id:card.id, choice:card.correct_index}));
  const moves = [[],answers.slice(0,2),answers.slice(2,4),answers.slice(4)].map((a,i) => ({
    skill:i === 3 ? 'slash' : 'volley', target:'core', answers:a
  }));
  await assert.rejects(db.query(`insert into private.campaign_attempts(user_id,subject,expected_stage,deck,started_at)
    values ($1,'biology',1,$2,now())`, [owner,JSON.stringify(deck)]), {code:'42501'});
  const { rows:[{attempt_id:key}] } = await db.query(`insert into private.campaign_attempts(user_id,subject,expected_stage,deck)
    values ($1,'biology',1,$2) returning attempt_id`, [owner,JSON.stringify(deck)]);
  for (const [i,move] of moves.entries()) await recordMove(db,owner,key,i+1,move);
  const award = await claim(key);
  assert.ok(award.clear_ms > 0);
  await db.exec('reset role; set role service_role');
  assert.equal(await recordMove(db,owner,key,4,moves[3]), 'verified');
  assert.deepEqual(await claim(key), {...award,replayed:true});
  assert.deepEqual((await db.query("select clear_ms from campaign_leaderboard('biology')")).rows,
    [{clear_ms:award.clear_ms}]);
  assert.deepEqual(await totals(), {receipts:1, clears:1, cards:1, sparks:75, wins:1});
});

test('lost responses and late retries preserve the same card, refund and clear', async () => {
  const initial = await claim(first);
  assert.equal(initial.loot.card_id, 'base');
  assert.equal(initial.loot.is_dupe, false);
  assert.deepEqual(await claim(first), {...initial, replayed:true});
  assert.deepEqual(await totals(), {receipts:1, clears:1, cards:1, sparks:75, wins:1});
  await approve(next, 2, 25000);
  const duplicate = await claim(next);
  assert.equal(duplicate.loot.refund, 5);
  assert.equal(duplicate.loot.is_dupe, true);
  assert.deepEqual(await claim(next), {...duplicate, replayed:true});
  assert.deepEqual(await claim(first), {...initial, replayed:true});
  assert.deepEqual((await db.query("select clear_ms,stage from campaign_leaderboard('biology')")).rows,
    [{clear_ms:25000,stage:2}]);
  assert.deepEqual(await totals(), {receipts:2, clears:2, cards:2, sparks:180, wins:2});
});

test('failure after card and clear writes rolls back inventory, refund, stage and receipt', async () => {
  await claim(first);
  await approve(next, 2, 22000);
  await db.exec("set fixture.fail='on'");
  await assert.rejects(claim(next), /Clear interrupted/);
  assert.deepEqual(await totals(), {receipts:1, clears:1, cards:1, sparks:75, wins:1});
  await db.exec("set fixture.fail='off'");
  assert.equal((await claim(next)).replayed, false);
  assert.deepEqual(await totals(), {receipts:2, clears:2, cards:2, sparks:180, wins:2});
});

test('a foreign player receives no card and a missing or invalid trusted time cannot qualify', async () => {
  await assert.rejects(claim(first, other), /Verified campaign win unavailable/);
  await assert.rejects(approve(next, 2, null), {code:'23502'});
  await assert.rejects(approve(next, 2, 0), {code:'23514'});
  assert.deepEqual(await totals(), {receipts:0, clears:0, cards:0, sparks:0, wins:0});
});
