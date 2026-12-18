// Run with node --test campaign-v2.test.mjs and @electric-sql/pglite installed.
// Synthetic users and credit transport only. No network, live data or migrations.
import { after, before, beforeEach, test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { PGlite } from '@electric-sql/pglite';

const db = new PGlite();
const id = n => '00000000-0000-0000-0000-' + String(n).padStart(12, '0');
const owner = id(1), other = id(2), first = id(3), next = id(4);
const approve = (attempt, stage) => db.query(`
  insert into private.campaign_wins(attempt_id,user_id,subject,expected_stage)
  values ($1,$2,'biology',$3)`, [attempt, owner, stage]);

async function login(user) {
  await db.exec('reset role');
  await db.query("select set_config('request.jwt.claim.sub',$1,false)", [user]);
  await db.exec('set role authenticated');
}

async function redeem(attempt) {
  return (await db.query('select * from public.campaign_defeat_v2($1)', [attempt])).rows;
}

async function checkProgress(expectedStage, amounts) {
  await db.exec('reset role');
  // Check all learners and subjects. No hidden grant or extra progression.
  const progress = await db.query('select user_id,subject,stage,hp,max_hp,defeated_count from public.user_campaign');
  assert.deepEqual(progress.rows, [{
    user_id: owner, subject: 'biology', stage: expectedStage, hp: 100 * expectedStage,
    max_hp: 100 * expectedStage, defeated_count: expectedStage - 1,
  }]);
  const credits = await db.query('select user_id,amount,reason from public.coin_ledger order by amount');
  assert.deepEqual(credits.rows, amounts.map(amount => ({ user_id: owner, amount, reason: 'campaign' })));
}

before(async () => {
  await db.exec(`
    create role anon;
    create role authenticated;
    create role service_role;
    create schema auth;
    create table auth.users(id uuid primary key);
    insert into auth.users values ('${owner}'), ('${other}');
    create function auth.uid() returns uuid language sql as $$
      select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid
    $$;
    grant usage on schema auth to anon,authenticated;
    create table public.user_campaign (
      user_id uuid not null references auth.users(id), subject text not null,
      stage int not null default 1, hp int not null default 100, max_hp int not null default 100,
      defeated_count int not null default 0, updated_at timestamptz default now(),
      primary key(user_id,subject)
    );
    alter table public.user_campaign enable row level security;
    create table public.coin_ledger (
      user_id uuid references auth.users(id), amount integer not null, reason text not null, meta jsonb
    );
    create function public.credit_coins(p_amount integer,p_reason text,p_meta jsonb default null)
      returns bigint language plpgsql security definer set search_path=public as $$
    begin
      insert into public.coin_ledger values(auth.uid(),p_amount,p_reason,p_meta);
      if current_setting('fixture.interrupt',true) = 'on' then
        raise exception 'Simulated failure after credit';
      end if;
      if current_setting('fixture.interrupt',true) = 'missing' then return null; end if;
      return (select sum(amount) from public.coin_ledger where user_id=auth.uid());
    end $$;
    revoke execute on function public.credit_coins(integer,text,jsonb) from public;
  `);
  await db.exec(readFileSync(new URL('./campaign-v2.sql', import.meta.url), 'utf8'));
});
after(async () => { await db.close(); });

beforeEach(async () => {
  await db.exec(`
    reset role;
    set fixture.interrupt='off';
    truncate private.campaign_wins, public.user_campaign, public.coin_ledger;
    insert into public.user_campaign(user_id,subject) values ('${owner}','biology');
    set role service_role;
  `);
  await approve(first, 1);
  await db.exec('reset role');
});

test('the verifier can approve a stable ID once and cannot write receipt fields', async () => {
  await db.exec('set role service_role');
  await assert.rejects(approve(first, 1), { code: '23505' });
  await assert.rejects(db.exec(`
    insert into private.campaign_wins(attempt_id,user_id,subject,expected_stage,awarded_stage,awarded_hp,awarded_sparks)
    values ('${next}','${owner}','biology',1,2,200,75)
  `), { code: '42501' });
  await checkProgress(1, []);
});

test('anonymous callers cannot redeem and learners cannot mint or edit approvals', async () => {
  await db.exec('set role anon');
  await assert.rejects(redeem(first), { code: '42501' });
  await login(owner);
  await assert.rejects(approve(next, 2), { code: '42501' });
  await assert.rejects(db.exec('update private.campaign_wins set expected_stage=2'), { code: '42501' });
  await assert.rejects(db.exec('select * from private.campaign_wins'), { code: '42501' });
  await checkProgress(1, []);
});

const receipt = { stage: 2, max_hp: 200, reward: 75, replayed: false };
const unavailable = { code: 'P0001', message: 'Verified campaign win unavailable' };

test('unknown, unsigned and foreign attempts do not expose or consume a win', async () => {
  await login('');
  await assert.rejects(redeem(first), /Not signed in/);
  await login(other);
  await assert.rejects(redeem(first), unavailable);
  await assert.rejects(redeem(next), unavailable);
  await checkProgress(1, []);
  await login(owner);
  assert.deepEqual(await redeem(first), [receipt]);
  await login(other);
  await assert.rejects(redeem(first), unavailable);
  await checkProgress(2, [75]);
});

test('lost reply and late retry return the original receipt with no second award', async () => {
  await login(owner);
  assert.deepEqual(await redeem(first), [receipt]);
  assert.deepEqual(await redeem(first), [{ ...receipt, replayed: true }]);
  await checkProgress(2, [75]);
  await approve(next, 2);
  await login(owner);
  assert.deepEqual(await redeem(next), [{ stage: 3, max_hp: 300, reward: 100, replayed: false }]);
  assert.deepEqual(await redeem(first), [{ ...receipt, replayed: true }]);
  await checkProgress(3, [75, 100]);
});

test('a second approved attempt for the same stage cannot advance the next stage', async () => {
  await approve(next, 1);
  await login(owner);
  await redeem(first);
  await assert.rejects(redeem(next), /Campaign stage changed/);
  await checkProgress(2, [75]);
});

test('unconfirmed credit rolls back all writes even for a new campaign', async () => {
  await db.exec("truncate public.user_campaign; set fixture.interrupt='missing'");
  await login(owner);
  await assert.rejects(redeem(first), /Campaign credit unconfirmed/);
  await db.exec('reset role');
  assert.deepEqual((await db.query('select * from public.user_campaign')).rows, []);
  assert.deepEqual((await db.query('select * from public.coin_ledger')).rows, []);
  await db.exec("set fixture.interrupt='off'");
  await login(owner);
  assert.deepEqual(await redeem(first), [receipt]);
  await checkProgress(2, [75]);
});

test('credit interruption rolls back the ledger, stage and receipt, leaving a retryable attempt', async () => {
  await db.exec("set fixture.interrupt='on'");
  await login(owner);
  await assert.rejects(redeem(first), /Simulated failure after credit/);
  await checkProgress(1, []);
  await db.exec("set fixture.interrupt='off'");
  await login(owner);
  assert.deepEqual(await redeem(first), [receipt]);
  assert.deepEqual(await redeem(first), [{ ...receipt, replayed: true }]);
  await checkProgress(2, [75]);
});
