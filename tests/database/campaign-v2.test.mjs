// Run with node --test campaign-v2.test.mjs and @electric-sql/pglite installed.
// Synthetic users and credit transport only. No network, live data or migrations.
import { after, before, beforeEach, test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { PGlite } from '@electric-sql/pglite';
import { loadSourceModule } from '../support/source-harness.mjs';
import { verifyWin, recordMove } from './campaign-verifier.mjs';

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
  await db.exec(readFileSync(new URL('./campaign-log.sql', import.meta.url), 'utf8'));
  await db.exec('grant select on public.user_campaign to service_role');
  await db.exec('create policy dealer on public.user_campaign for select to service_role using (true)');
});
after(async () => { await db.close(); });

beforeEach(async () => {
  await db.exec(`
    reset role;
    set fixture.interrupt='off';
    truncate private.campaign_moves, private.campaign_attempts, private.campaign_wins, public.user_campaign, public.coin_ledger;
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

// Use "next", which the shared setup has not approved. Each row stands for an
// action previously appended to the server log, not a client-declared result.
const attempt = { attempt_id: next, user_id: owner, subject: 'biology', expected_stage: 1,
  deck: Array.from({ length: 5 }, (_, i) => ({ id: 'q' + i, options: ['A', 'B'], correct_index: i % 2 })) };
const answers = attempt.deck.map(card => ({ id: card.id, choice: card.correct_index }));
const volley = { skill: 'volley', target: 'core', answers: [] };
const victory = [volley, { ...volley, answers: answers.slice(0, 2) },
  { ...volley, answers: answers.slice(2, 4) }, { ...volley, skill: 'slash', answers: answers.slice(4) }];

const starter = { weapon: 'sabre', path: 'balance', mastered: false, talent: null };
const guard = { ...volley, skill: 'guard' };
const slash = { ...volley, skill: 'slash' };
const use = move => ({ ...move, useTalent: true });
const fight = (loadout, moves) => verifyWin({ ...attempt, loadout }, owner, moves);

test('dealer equipment requires mastery for advanced paths and a real setup before a combo', () => {
  const hammer = { ...starter, weapon: 'hammer', mastered: true, path: 'fury' };
  // Brace into Fault line and two volleys deal 104 with Fury but only 98 on Balance.
  const finish = [guard, slash, victory[1], victory[2]];
  assert.equal(fight(hammer, finish).attempt_id, next);
  assert.throws(() => fight({ ...hammer, path: 'balance' }, finish), /No victory/);
  assert.throws(() => fight(hammer, finish.slice(1)), /No victory/);
  assert.throws(() => fight({ ...hammer, weapon: 'bow' }, finish), /No victory/);
  for (const delta of [{ mastered: false }, { mastered: 1 }, { weapon: 'constructor' },
    { path: 'toString' }, { primed: true }, { talent: 'constructor' }, { talent: ['flare'] }]) {
    assert.throws(() => fight({ ...hammer, ...delta }, finish), /Invalid loadout/);
  }
});

test('Shelter reduces exposure on a primed sabre strike enough to survive', () => {
  const sabre = { ...starter, mastered: true, path: 'shelter' };
  const moves = [{ ...slash, target: 'arm' }, slash, ...Array(3).fill(guard),
    victory[1], ...Array(4).fill(guard), victory[2], victory[3]];
  assert.equal(fight(sabre, moves).attempt_id, next);
  for (const path of ['balance', 'fury']) {
    assert.throws(() => fight({ ...sabre, path }, moves), /after battle ended/);
  }
});

test('one equipped talent per battle, only Tide on Brace, no move-supplied benefits', () => {
  const close = victory.slice(0, 3); // 99 damage
  for (const talent of ['flare', 'eclipse']) {
    const selected = { ...starter, talent };
    assert.equal(fight(selected, [use(volley), ...close.slice(1)]).attempt_id, next);
    assert.throws(() => fight(selected, close), /No victory/);
    assert.throws(() => fight(selected, [use(volley), use(victory[1])]), /Invalid move/);
    assert.throws(() => fight(selected, [use(guard)]), /Invalid move/);
  }
  const tide = { ...starter, talent: 'tide' };
  const survive = [...victory.slice(0, 2), guard, guard, use(guard), ...Array(4).fill(guard), ...victory.slice(2)];
  assert.equal(fight(tide, survive).attempt_id, next);
  assert.throws(() => fight(tide, survive.with(4, guard)), /after battle ended/);
  assert.throws(() => fight(starter, [use(volley)]), /Invalid move/);
  for (const delta of [{ talent: 'flare' }, { useTalent: 'tide' }, { gear: starter },
    { loadout: starter }, { mastered: true }, { primed: true }, { exposure: 0 }]) {
    assert.throws(() => fight(tide, [{ ...volley, ...delta }]), /Invalid move/);
  }
});

async function deal() {
  await db.exec('set role service_role');
  return (await db.query(`insert into private.campaign_attempts(user_id,subject,expected_stage,deck)
    select user_id,subject,stage,$2 from public.user_campaign
    where user_id=$1 and subject='biology' returning attempt_id`, [owner, JSON.stringify(attempt.deck)])).rows[0].attempt_id;
}

test('a fixed bow and Eclipse deal survives retries with one 100-damage win and one award', async () => {
  // Slash primes Thunderhead. Both the +12 combo and +8 talent are needed.
  const bow = { ...starter, weapon: 'bow', talent: 'eclipse' };
  const moves = [slash, use(victory[1]), victory[2]];
  assert.throws(() => fight({ ...starter, talent: 'eclipse' }, moves), /No victory/);
  assert.throws(() => fight(bow, [slash, ...victory.slice(1, 3)]), /No victory/);
  await db.exec('set role service_role');
  const { rows: [{ attempt_id: key }] } = await db.query(`
    insert into private.campaign_attempts(user_id,subject,expected_stage,deck,loadout)
    select user_id,subject,stage,$2,$3 from public.user_campaign
    where user_id=$1 and subject='biology' returning attempt_id`,
    [owner, JSON.stringify(attempt.deck), JSON.stringify(bow)]);
  const replace = () => db.query('update private.campaign_attempts set loadout=$1 where attempt_id=$2',
    [JSON.stringify(starter), key]);
  await assert.rejects(replace(), { code: '42501' });
  for (const [i, move] of moves.entries()) {
    for (let retry = 0; retry < 2; retry++) {
      assert.equal(await recordMove(db, owner, key, i + 1, move), i === 2 ? 'verified' : 'no victory');
    }
  }
  await login(owner);
  await assert.rejects(replace(), { code: '42501' });
  assert.deepEqual(await redeem(key), [receipt]);
  assert.deepEqual(await redeem(key), [{ ...receipt, replayed: true }]);
  await checkProgress(2, [75]);
});

test('server-issued attempt, immutable move sequence and redemption share one identity', async () => {
  const key = await deal();
  await assert.rejects(recordMove(db, other, key, 1, volley), /Unknown attempt/);
  await assert.rejects(recordMove(db, owner, key, 2, volley), /Unexpected move/);
  for (const [i, move] of victory.entries()) {
    assert.equal(await recordMove(db, owner, key, i + 1, move), i === 3 ? 'verified' : 'no victory');
    assert.equal(await recordMove(db, owner, key, i + 1, move), i === 3 ? 'verified' : 'no victory');
    await assert.rejects(recordMove(db, owner, key, i + 1, { ...move, target: 'arm' }), /Move already recorded/);
  }
  await assert.rejects(recordMove(db, owner, key, 5, volley), /Battle complete/);
  await assert.rejects(db.exec('delete from private.campaign_moves'), { code: '42501' });
  await login(owner);
  await assert.rejects(db.exec('select deck from private.campaign_attempts'), { code: '42501' });
  assert.deepEqual(await redeem(key), [receipt]);
  assert.deepEqual(await redeem(key), [{ ...receipt, replayed: true }]);
  await checkProgress(2, [75]);
});

test('a rejected attack cannot be rewritten to try the same questions again', async () => {
  const key = await deal();
  await recordMove(db, owner, key, 1, volley);
  const wrong = structuredClone(victory[1]);
  wrong.answers[0].choice = 1;
  assert.equal(await recordMove(db, owner, key, 2, wrong), 'invalid');
  assert.equal(await recordMove(db, owner, key, 2, wrong), 'invalid');
  await assert.rejects(recordMove(db, owner, key, 2, victory[1]), /Move already recorded/);
  await login(owner);
  await assert.rejects(redeem(key), unavailable);
  await checkProgress(1, []);
});

test('lost final confirmation, delayed earlier reply and retry after redemption keep one award', async () => {
  const key = await deal();
  for (const [i, move] of victory.entries()) await recordMove(db, owner, key, i + 1, move);
  await assert.rejects(recordMove(db, other, key, 4, victory[3]), /Unknown attempt/);
  const { skill, target, answers } = victory[3];
  assert.equal(await recordMove(db, owner, key, 4, { answers, target, skill }), 'verified');
  assert.equal(await recordMove(db, owner, key, 1, volley), 'no victory');
  await login(owner);
  assert.deepEqual(await redeem(key), [receipt]);
  await db.exec('reset role; set role service_role');
  assert.equal(await recordMove(db, owner, key, 4, victory[3]), 'verified');
  const rows = await db.query('select ordinal from private.campaign_moves where attempt_id=$1 order by ordinal', [key]);
  assert.deepEqual(rows.rows.map(r => r.ordinal), [1, 2, 3, 4]);
  await login(owner);
  assert.deepEqual(await redeem(key), [{ ...receipt, replayed: true }]);
  await checkProgress(2, [75]);
});

test('an interrupted final approval rolls back its move so an identical retry can finish', async () => {
  const key = await deal();
  for (const [i, move] of victory.slice(0, 3).entries()) await recordMove(db, owner, key, i + 1, move);
  const interrupted = { transaction: fn => db.transaction(async tx => {
    assert.equal(await fn(tx), 'verified');
    throw new Error('lost before commit');
  }) };
  await assert.rejects(recordMove(interrupted, owner, key, 4, victory[3]), /lost before commit/);
  await login(owner);
  await assert.rejects(redeem(key), unavailable);
  await db.exec('reset role; set role service_role');
  assert.equal(await recordMove(db, owner, key, 4, victory[3]), 'verified');
  await login(owner);
  assert.deepEqual(await redeem(key), [receipt]);
  await checkProgress(2, [75]);
});

test('replaying the standard encounter authorises one owner-bound award with the original attempt ID', async () => {
  const win = verifyWin(attempt, owner, victory);
  assert.deepEqual(win, { attempt_id: next, user_id: owner, subject: 'biology', expected_stage: 1 });
  await db.exec('set role service_role');
  await db.query(`insert into private.campaign_wins(attempt_id,user_id,subject,expected_stage)
    values ($1,$2,$3,$4)`, [win.attempt_id, win.user_id, win.subject, win.expected_stage]);
  await login(owner);
  assert.deepEqual(await redeem(next), [receipt]);
  assert.deepEqual(await redeem(next), [{ ...receipt, replayed: true }]);
  await checkProgress(2, [75]);
});

test('unfinished, losing, or edited fights produce no approval', async () => {
  assert.throws(() => verifyWin(attempt, other, victory), /Invalid attempt/);
  assert.throws(() => verifyWin(attempt, owner, victory.slice(0, 3)), /No victory/);
  assert.throws(() => verifyWin(attempt, owner, [...victory, volley]), /after battle ended/);
  const guards = Array(30).fill({ ...volley, skill: 'guard' });
  assert.throws(() => verifyWin(attempt, owner, guards), /after battle ended/);
  assert.throws(() => verifyWin(attempt, owner, [volley, volley]), /Illegal attack/);
  const wrong = structuredClone(victory);
  wrong[1].answers[0].choice = 1;
  assert.throws(() => verifyWin(attempt, owner, wrong), /Illegal attack/);
  await login(owner);
  await assert.rejects(redeem(next), unavailable);
  await checkProgress(1, []);
});

test('the verifier refuses untrusted combat fields, forged answers and out-of-order recharges', () => {
  for (const delta of [{ reward: 75 }, { enemy: 0 }, { critical: true }, { skill: 'toString' },
    { target: 'head' }, { answers: answers.slice(0, 3) }, { answers: [answers[1]] },
    { answers: [answers[0], answers[0]] }, { answers: [{ ...answers[0], correct: true }] },
    { answers: [{ ...answers[0], choice: -1 }] }]) {
    assert.throws(() => verifyWin(attempt, owner, [{ ...volley, ...delta }]), /Invalid (move|recharge)/);
  }
  for (const delta of [{ expected_stage: 0 }, { subject: 'constructor' },
    { deck: [attempt.deck[0], attempt.deck[0]] }]) {
    assert.throws(() => verifyWin({ ...attempt, ...delta }, owner, victory), /Invalid (deck|attempt)/);
  }
});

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

// Test-only bridge. The shipping caller supplies a subject, not a verified
// attempt ID. Bind this transport to a single previously approved attempt.
// Do not expose a replay as a new victory to the legacy loot/clear chain.
test('campaign caller loses auth before redemption, then recovers one verified win as the original learner', async () => {
  const { campaignDefeat } = loadSourceModule('lib/campaign.ts');
  const requests = [];
  const sb = { async rpc(name, args) {
    requests.push([name, args.p_subject]);
    if (name !== 'campaign_defeat' || args.p_subject !== 'biology') throw new Error('Unexpected RPC');
    const data = await redeem(first).catch(error => ({ error }));
    if (data.error) return data;
    if (data[0]?.replayed) return { error: { message: 'Already credited. Refresh the map.' } };
    return { data };
  } };
  await login('');
  await assert.rejects(campaignDefeat(sb, 'biology'), /Not signed in/);
  await login(other);
  await assert.rejects(campaignDefeat(sb, 'biology'), /Verified campaign win unavailable/);
  await checkProgress(1, []);
  await login(owner);
  assert.deepEqual(await campaignDefeat(sb, 'biology'), receipt);
  await assert.rejects(campaignDefeat(sb, 'biology'), /Already credited/);
  await login(other);
  await assert.rejects(campaignDefeat(sb, 'biology'), /Verified campaign win unavailable/);
  assert.deepEqual(requests, Array(5).fill(['campaign_defeat', 'biology']));
  await checkProgress(2, [75]);
});
