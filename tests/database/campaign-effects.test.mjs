import { test, before, beforeEach, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { PGlite } from '@electric-sql/pglite';
import { createClient } from '@supabase/supabase-js';
import { elements, loadSourceModule, pageHarness, textContent } from '../support/source-harness.mjs';
import { mountRecharge } from '../support/recharge-harness.mjs';
import { encounter } from '../support/battle-harness.mjs';
import { issueDeal } from './campaign-dealer.mjs';
import { recordAnswer, recordMove } from './campaign-verifier.mjs';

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
    insert into card_catalog(id, name, rarity, art_kind, art_ref, flavor)
      values ('base', 'Test', 'common', 'emoji', '⭐', '');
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
  await db.exec(sql('campaign-dealer.sql'));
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
async function claim(key, user = owner, subject = 'biology', stage = 1) {
  await db.exec('reset role');
  await db.query("select set_config('request.jwt.claim.sub',$1,false)", [user]);
  await db.exec('set role authenticated');
  return (await db.query('select * from campaign_reward_v2($1,$2,$3)', [key,subject,stage])).rows[0];
}
beforeEach(async () => {
  await db.exec(`reset role; set fixture.fail='off';
    truncate private.campaign_answers, private.campaign_decks, private.campaign_moves, private.campaign_attempts,
      private.campaign_wins, ledger, user_campaign, user_cards, campaign_clears`);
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

async function playVerifiedBattle() {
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
  return { key, moves };
}

test('the final move records database time and one complete award despite lost replies', async () => {
  const { key, moves } = await playVerifiedBattle();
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
  const duplicate = await claim(next, owner, 'biology', 2);
  assert.equal(duplicate.loot.refund, 5);
  assert.equal(duplicate.loot.is_dupe, true);
  assert.deepEqual(await claim(next, owner, 'biology', 2), {...duplicate, replayed:true});
  assert.deepEqual(await claim(first), {...initial, replayed:true});
  assert.deepEqual((await db.query("select clear_ms,stage from campaign_leaderboard('biology')")).rows,
    [{clear_ms:25000,stage:2}]);
  assert.deepEqual(await totals(), {receipts:2, clears:2, cards:2, sparks:180, wins:2});
});

test('failure after card and clear writes rolls back inventory, refund, stage and receipt', async () => {
  await claim(first);
  await approve(next, 2, 22000);
  await db.exec("set fixture.fail='on'");
  await assert.rejects(claim(next, owner, 'biology', 2), /Clear interrupted/);
  assert.deepEqual(await totals(), {receipts:1, clears:1, cards:1, sparks:75, wins:1});
  await db.exec("set fixture.fail='off'");
  assert.equal((await claim(next, owner, 'biology', 2)).replayed, false);
  assert.deepEqual(await totals(), {receipts:2, clears:2, cards:2, sparks:180, wins:2});
});

test('a foreign player receives no card and a missing or invalid trusted time cannot qualify', async () => {
  await assert.rejects(claim(first, other), /Verified campaign win unavailable/);
  await assert.rejects(approve(next, 2, null), {code:'23502'});
  await assert.rejects(approve(next, 2, 0), {code:'23514'});
  assert.deepEqual(await totals(), {receipts:0, clears:0, cards:0, sparks:0, wins:0});
});

const { redeemCampaignReward } = loadSourceModule('lib/campaign-reward.ts');
const attempt = { id: first, stage: 1, subject: 'biology' };

test('a mismatched map cannot spend a win or bypass the combined receipt', async () => {
  for (const [key, user, subject, stage] of [
    [first, owner, 'physics', 1], [first, owner, 'biology', 2],
    [next, owner, 'biology', 1], [first, '', 'biology', 1]
  ]) {
    await assert.rejects(claim(key, user, subject, stage), /Verified campaign win unavailable/);
  }
  await assert.rejects(db.query('select * from campaign_defeat_v2($1)', [first]), { code: '42501' });
  assert.deepEqual(await totals(), {receipts:0, clears:0, cards:0, sparks:0, wins:0});
});

test('Supabase caller retries the same attempt after a lost reply without a second award', async () => {
  // Real RPC serialization, local transport and synthetic identities only.
  const { key } = await playVerifiedBattle();
  const issued = { ...attempt, id: key };
  const requests = [];
  let actor = owner;
  const client = createClient('https://fixture.invalid', 'fixture', {
    auth: { persistSession:false, autoRefreshToken:false, detectSessionInUrl:false },
    global: { fetch: async (url, init) => {
      const body = JSON.parse(init.body);
      requests.push([new URL(url).pathname, init.method, body]);
      try {
        const row = await claim(body.p_attempt, actor, body.p_subject, body.p_expected_stage);
        if (requests.length === 1) return Response.json({message:'Lost response'}, {status:504});
        return Response.json([row]);
      } catch (error) {
        return Response.json({message:error.message}, {status:400});
      }
    } },
  });
  await assert.rejects(redeemCampaignReward(client, issued), /Lost response/);
  actor = other;
  await assert.rejects(redeemCampaignReward(client, issued), /Verified campaign win unavailable/);
  actor = owner;
  const receipt = await redeemCampaignReward(client, issued);
  assert.equal(receipt.attempt_id, key);
  assert.equal(receipt.replayed, true);
  assert.equal(receipt.loot.card_id, 'base');
  assert.equal(receipt.reward, 75);
  assert.deepEqual(requests, Array(3).fill(['/rest/v1/rpc/campaign_reward_v2', 'POST',
    { p_attempt:key, p_subject:'biology', p_expected_stage:1 }]));
  assert.deepEqual(await totals(), {receipts:1, clears:1, cards:1, sparks:75, wins:1});
});

test('stale, incomplete and ambiguous responses cannot confirm a win', async () => {
  const row = await claim(first);
  const read = data => redeemCampaignReward({ rpc: async () => ({ data }) }, attempt);
  assert.deepEqual(await read([row]), row);
  await assert.rejects(redeemCampaignReward({}, { ...attempt, id: 'bad' }), /Invalid campaign attempt/);
  await assert.rejects(redeemCampaignReward({}, { ...attempt, stage: 0 }), /Invalid campaign attempt/);
  for (const data of [[], [row,row], null, ...[
    {attempt_id:next}, {subject:'physics'}, {stage:3}, {clear_ms:0},
    {loot:null}, {loot:{...row.loot,refund:10}}, {loot:{...row.loot,rarity:'constructor'}},
    {loot:{...row.loot,name:''}}, {loot:{...row.loot,art_ref:null}}, {loot:{...row.loot,art_kind:'unknown'}}, {replayed:'false'}, {reward:-1}
  ].map(delta => [{ ...row, ...delta }])]) {
    await assert.rejects(read(data), /Unconfirmed campaign receipt/);
  }
});

const choice = { request:id(10), subject:'biology', moduleCode:'module-5', fighter:'robot', weapon:'bow', path:'balance', talent:null };
const issue = (changes = {}, user = owner) => issueDeal(db, user, { ...choice, ...changes });
const dealer = () => db.exec('reset role; set role service_role');
const cards = Array.from({length:5}, (_,i) => ({
  id:'q'+i, stem:'Question '+i, options:['A','B'], correct_index:i%2, explanation:'private',
}));
async function stock(deck = cards) {
  await db.exec('reset role');
  await db.query(`insert into private.campaign_decks values
    ('biology','module-5',1,$1),('biology','module-5',2,$1),('chemistry','module-5',1,$1)`, [JSON.stringify(deck)]);
  await dealer();
}

test('deal retries preserve one snapshot without disclosing keys or taking client state', async () => {
  await stock();
  const deals = await Promise.all(Array.from({length:8}, () => issue()));
  const [deal] = deals;
  for (const copy of deals) assert.deepEqual(copy, deal);
  assert.deepEqual(deal.deck, cards.map(({id, stem, options}) => ({id, stem, options})));
  assert.equal(deal.loadout.mastered, false);
  assert.equal((await db.query('select count(*)::int as n from private.campaign_attempts')).rows[0].n, 1);
  for (const delta of [{fighter:'zombie'}, {subject:'chemistry'}, {weapon:'hammer'},
    {path:'fury'}, {talent:'flare'}]) await assert.rejects(issue(delta), /Deal changed/);
  for (const delta of [{stage:2}, {deck:cards}, {startOffset:1}, {start_offset:1}, {mastered:true}, {practice:true}, {user_id:other},
    {talent:'constructor'}, {path:['balance']}, {fighter:'unknown'}]) {
    await assert.rejects(issue(delta), /Invalid deal/);
  }
  await assert.rejects(issue({}, ''), /Invalid deal/);
  assert.notEqual((await issue({}, other)).id, deal.id);
  await assert.rejects(db.exec('delete from private.campaign_decks'), {code:'42501'});
  for (const role of ['anon','authenticated']) {
    await db.exec('reset role; set role ' + role);
    for (const table of ['campaign_answers','campaign_decks','campaign_unlocks','campaign_stages','campaign_attempts']) {
      await assert.rejects(db.exec('select * from private.' + table), {code:'42501'});
    }
  }
});

test('two modules at the same stage cannot share a deal or change a retry', async () => {
  await stock();
  const otherCards = cards.map((q,i) => ({ ...q, id:'genetics'+i, stem:'Genetics '+i }));
  await db.exec('reset role');
  await db.query(`insert into private.campaign_decks values
    ('biology','module-6',1,$1)`, [JSON.stringify(otherCards)]);
  await dealer();
  const original = await issue();
  assert.equal(original.moduleCode, 'module-5');
  await assert.rejects(issue({moduleCode:'module-6'}), /Deal changed/);
  const genetics = await issue({request:id(11), moduleCode:'module-6'});
  assert.notEqual(genetics.id, original.id);
  assert.equal(genetics.moduleCode, 'module-6');
  assert.deepEqual(genetics.deck, otherCards.map(({id, stem, options}) => ({id, stem, options})));
  assert.deepEqual(await issue(), original);
  await assert.rejects(issue({request:id(12), moduleCode:'module-7'}), /Deal unavailable/);
  await assert.rejects(issue({request:id(12), moduleCode:'module-6', subject:'chemistry'}), /Deal unavailable/);
  for (const moduleCode of [undefined, '', '  ', ['module-5']]) {
    await assert.rejects(issue({moduleCode}), /Invalid deal/);
  }
  assert.equal((await db.query('select count(*)::int as n from private.campaign_attempts')).rows[0].n, 2);
});

const scope = {subject:choice.subject, moduleCode:choice.moduleCode};
const submit = (key, turn, slot, card, pick) => recordAnswer(db, owner, key,
  { ...scope, turn, slot, id:card.id, choice:pick });
const fire = (key, turn, answerCount, skill = 'guard') => recordMove(db, owner, key, turn,
  { ...scope, skill, target:'core', answerCount });

test('only a trusted start can rotate the display and answer keys, once per deal', async () => {
  await stock();
  const setStart = offset => db.query(`update private.campaign_decks set start_offset=$1
    where subject='biology' and module_code='module-5' and stage=1`, [offset]);
  await assert.rejects(setStart(1), {code:'42501'});
  await db.exec('reset role');
  for (const offset of [-1, cards.length]) await assert.rejects(setStart(offset), {code:'23514'});
  await assert.rejects(setStart(null), {code:'23502'});
  await setStart(cards.length - 1);
  await dealer();
  const deal = await issue();
  const expected = [cards[4], ...cards.slice(0,4)];
  assert.deepEqual(deal.deck, expected.map(({id,stem,options}) => ({id,stem,options})));
  assert.deepEqual((await db.query('select deck from private.campaign_attempts where attempt_id=$1',
    [deal.id])).rows[0].deck, expected);
  await db.exec('reset role');
  await setStart(1);
  await dealer();
  assert.deepEqual(await issue(), deal);
  assert.equal((await issue({request:id(11)})).deck[0].id, 'q1');
  await assert.rejects(submit(deal.id,1,1,cards[0],0), /Invalid recharge/);
  assert.deepEqual(await submit(deal.id,1,1,cards[4],0), {correct:true});
  assert.deepEqual(await submit(deal.id,1,2,cards[0],1), {correct:false});
  assert.equal(await fire(deal.id,1,2,'nova'), 'no victory');
  assert.deepEqual(await submit(deal.id,2,1,cards[1],1), {correct:true});
});

test('Battle submits the rotated deal across a turn boundary without local progress', async () => {
  await stock(cards.map(card => ({...card, options:['Alpha','Beta']})));
  await db.exec(`reset role; update private.campaign_decks set start_offset=4`);
  await dealer();
  const deal = await issue();
  const {render, button, attack, storage} = encounter({
    chapter:'Biology', exit:()=>{}, issued:{...deal, submit:(key,input)=>recordAnswer(db,owner,key,input)},
  });
  button('Recharge')();
  assert.match(textContent(render()), /Question 4/);
  const tap = button('Beta');
  await Promise.all([tap(),tap()]);
  assert.match(textContent(render()), /Miss/);
  button('Continue')();
  assert.match(textContent(render()), /Question 0/);
  await button('Alpha')();
  button('Return to game')();
  assert.equal(elements(render()).find(x=>x.type==='Energy').props.value, 3);
  button('Supernova')();
  attack();
  // The transport for moves is still manual. Replay exactly the visible action.
  assert.equal(await fire(deal.id,1,2,'nova'), 'no victory');
  button('Next turn')();
  button('Recharge')();
  assert.match(textContent(render()), /Question 1/);
  await button('Beta')();
  assert.match(textContent(render()), /Correct/);
  assert.deepEqual((await db.query(`select turn,slot,card_id,correct from private.campaign_answers
    where attempt_id=$1 order by turn,slot`,[deal.id])).rows, [
    {turn:1,slot:1,card_id:'q4',correct:false},
    {turn:1,slot:2,card_id:'q0',correct:true},
    {turn:2,slot:1,card_id:'q1',correct:true},
  ]);
  assert.deepEqual(storage, []);
});

async function playTurn(key, turn, answers, skill) {
  for (const [i,answer] of answers.entries()) {
    assert.deepEqual(await submit(key, turn, i+1, answer, answer.choice), {correct:true});
  }
  return fire(key, turn, answers.length, skill);
}

test('feedback is private, immutable and recoverable across a lost reply and a later move', async () => {
  await stock();
  const deal = await issue();
  const pick = { ...scope, turn:1, slot:1, id:deal.deck[0].id, choice:1 };
  const send = changes => recordAnswer(db, owner, deal.id, { ...pick, ...changes });
  await assert.rejects(recordAnswer(db, other, deal.id, pick), /Unknown battle/);
  await assert.rejects(send({moduleCode:'module-6'}), /Unknown battle/);
  await assert.rejects(send({subject:'chemistry'}), /Unknown battle/);
  await assert.rejects(send({correct:true}), /Invalid answer/);
  await assert.rejects(send({id:deal.deck[1].id}), /Invalid recharge/);
  await assert.rejects(send({choice:2}), /Invalid recharge/);
  await assert.rejects(send({turn:2}), /Unexpected answer/);
  await assert.rejects(send({slot:2}), /Unexpected answer/);
  const results = await Promise.all(Array.from({length:8}, () => send()));
  for (const result of results) assert.deepEqual(result, {correct:false});
  await assert.rejects(send({choice:0}), /Answer already recorded/);
  await assert.rejects(fire(deal.id,1,0), /Answer count changed/);
  await assert.rejects(recordMove(db, owner, deal.id, 1,
    {...scope, answers:[{id:pick.id,choice:0}], answerCount:1, skill:'guard', target:'core'}), /Invalid issued move/);
  assert.deepEqual(await send({slot:2,id:deal.deck[1].id}), {correct:true});
  await assert.rejects(send({slot:3}), /Invalid answer/);
  assert.equal(await fire(deal.id,1,2), 'no victory');
  assert.deepEqual(await send(), {correct:false});
  const log = await db.query('select action from private.campaign_moves where attempt_id=$1', [deal.id]);
  assert.deepEqual(log.rows[0].action.answers, [{id:'q0',choice:1},{id:'q1',choice:1}]);
  assert.equal((await db.query('select count(*)::int n from private.campaign_answers')).rows[0].n, 2);
  await assert.rejects(db.exec('delete from private.campaign_answers'), {code:'42501'});
});

test('the server enforces the energy cap, then resumes the wrapped deck after an attack', async () => {
  await stock(cards.slice(0,2));
  const { id:key, deck } = await issue();
  const correct = (turn, slot, i) => submit(key, turn, slot, deck[i], i);
  await correct(1,1,0);
  await correct(1,2,1);
  await fire(key,1,2);
  assert.deepEqual(await correct(2,1,0), {correct:true});
  await assert.rejects(correct(2,2,1), /Invalid recharge/);
  assert.equal(await fire(key,2,1,'volley'), 'no victory');
  await assert.rejects(correct(2,2,1), /Unexpected answer/);
  assert.deepEqual(await correct(3,1,1), {correct:true});
});

test('awarded combination unlocks paths by weapon and skills by fighter, within one learner and subject', async () => {
  await stock();
  const { id:key } = await issue();
  const advanced = { request:id(11), path:'fury', talent:'flare' };
  const block = async () => {
    await assert.rejects(issue({...advanced, talent:null}), /Deal unavailable/);
    await assert.rejects(issue({...advanced, path:'balance'}), /Deal unavailable/);
  };
  await block();
  const answers = cards.map(q => ({id:q.id, choice:q.correct_index}));
  const moves = [[],answers.slice(0,2),answers.slice(2,4),answers.slice(4)];
  for (const [i,a] of moves.entries()) {
    const skill = i===0 || i===3 ? 'slash' : 'volley';
    assert.equal(await playTurn(key,i+1,a,skill), i===3 ? 'verified' : 'no victory');
  }
  await assert.rejects(submit(key, 5, 1, cards[0], 0), /Battle complete/);
  assert.deepEqual(await submit(key, 4, 1, cards[4], 0), {correct:true});
  await block(); // approval alone is insufficient
  await db.exec("set fixture.fail='on'");
  await assert.rejects(claim(key), /Clear interrupted/);
  await dealer();
  await block();
  await db.exec("set fixture.fail='off'");
  assert.equal((await claim(key)).replayed, false);
  assert.equal((await claim(key)).replayed, true);
  await dealer();
  assert.equal((await issue()).id, key);
  const second = await issue(advanced);
  assert.equal(second.stage, 2);
  assert.deepEqual(second.loadout, {weapon:'bow', path:'fury', mastered:true, talent:'flare'});
  assert.equal((await issue({request:id(12), fighter:'zombie', path:'shelter'})).loadout.mastered, true);
  assert.equal((await issue({request:id(13), weapon:'hammer', talent:'flare'})).loadout.mastered, false);
  for (const delta of [{weapon:'sabre'}, {fighter:'zombie'}, {subject:'chemistry'},
    {talent:'tide'}, {talent:'eclipse'}]) {
    await assert.rejects(issue({...advanced, ...delta, request:id(14)}), /Deal unavailable/);
  }
  await assert.rejects(issue(advanced, other), /Deal unavailable/);
  assert.deepEqual(await totals(), {receipts:1, clears:1, cards:1, sparks:75, wins:1});
});

test('invalid source cards roll back issuance and an absent deck cannot start a battle', async () => {
  await stock([cards[0], cards[0]]);
  await assert.rejects(issue(), /Invalid deck/);
  await assert.rejects(issue({subject:'physics'}), /Deal unavailable/);
  assert.deepEqual((await db.query('select * from private.campaign_attempts')).rows, []);
});

test('isolated campaign page renders a recovered deal once without any legacy reward writes', async () => {
  await stock();
  const deal = await issue({weapon:'sabre', fighter:'male-adventurer'});
  const answers = cards.map(q => ({id:q.id, choice:q.correct_index}));
  const turns = [[],answers.slice(0,2),answers.slice(2,4),answers.slice(4)];
  for (const [i,a] of turns.entries()) {
    await playTurn(deal.id, i+1, a, i===3?'slash':'volley');
  }
  await claim(deal.id); // commit succeeded but the original reply was lost
  const calls = [];
  const sb = { rpc: async (name, body) => {
    calls.push(name);
    if (name === 'get_campaign') return {data:[{subject:deal.subject, stage:1, max_hp:100, defeated_count:0}]};
    if (name === 'get_module_questions') {
      assert.equal(body.p_subject, deal.subject);
      assert.equal(body.p_module, deal.moduleCode);
      return {data:deal.deck};
    }
    if (name === 'campaign_reward_v2') {
      return {data:[await claim(body.p_attempt, owner, body.p_subject, body.p_expected_stage)]};
    }
    throw new Error('Unexpected RPC ' + name);
  } };
  // Inject read-only adapters at the existing page boundaries. Never attach
  // the candidate to the shipping campaignLoot / recordCampaignClear writes.
  const campaign = loadSourceModule('lib/campaign.ts');
  const { RARITY } = loadSourceModule('lib/cards.ts', { '@/lib/specimens.mjs': {} });
  let receipt;
  const modules = [{code:'module-5',year:12,name:'Heredity'}, {code:'module-6',year:12,name:'Genetics'}];
  const page = pageHarness('app/campaign/page.tsx', sb, undefined, { user:{id:owner}, loading:false }, {
    dependencies: {
      'react/jsx-runtime': {
        jsx: (type, props) => type.name === 'Campaign' ? type(props) : {type,props},
        jsxs: (type, props) => ({type,props}),
      },
      'next/dynamic': {default:() => 'Eclipse'},
      '@/lib/syllabus': {subjectModules:() => modules},
      './battle': {default:'Battle'},
      '@/lib/campaign-turn': {orderedDeck:rows => rows},
      '@/lib/campaign-practice': {},
      '@/components/campaign-landscape': {default:'Landscape'},
      './arena.module.css': {default:{}},
      '@/components/boss-art': {default:'Boss'},
      '@/components/player-fighter': {FIGHTERS:[]},
      '@/components/count-up': {default:'CountUp'},
      '@/lib/confetti': {celebrate() {}},
      '@/components/card-art': {default:'CardArt'},
      '@/lib/boss-lore': {bossLore:() => ({name:'Boss'})},
      '@/lib/campaign': {
        getCampaign:campaign.getCampaign,
        campaignDefeat:async (client, subject) => {
          assert.equal(subject, deal.subject);
          receipt = await redeemCampaignReward(client, deal);
          return receipt;
        },
        recordCampaignClear:async () => receipt.clear_ms,
        campaignLeaderboard:async () => [],
      },
      '@/lib/cards': {RARITY, campaignLoot:async () => receipt.loot},
    },
  });
  for (const label of ['Stage 1', 'Heredity']) {
    await page.render();
    const button = elements(await page.render()).find(x => x.type === 'button' && textContent(x).includes(label));
    await button.props.onClick();
  }
  const fight = await page.render();
  assert.equal(fight.type, 'Battle');
  await Promise.all([fight.props.win(30), fight.props.win(30)]);
  assert.equal(receipt.replayed, true);
  const report = (await page.render()).props;
  assert.match(textContent(report.rewards), /Stage 2 unlocked/);
  assert.match(textContent(report.rewards), /COMMON CARDTest/);
  assert.ok(elements(report.rewards).some(x => x.type === 'CountUp' && x.props.to === 75));
  report.exit();
  const map = textContent(await page.render());
  assert.match(map, /Stage 2/);
  assert.match(map, /1 cleared/);
  await fight.props.win(30);
  assert.deepEqual(calls, ['get_campaign','get_module_questions','campaign_reward_v2']);
  assert.deepEqual(await totals(), {receipts:1, clears:1, cards:1, sparks:75, wins:1});
  page.unmount();
});

test('wrapped correct answers recharge but cannot retroactively earn first-pass mastery', async () => {
  await stock(cards.slice(0,2));
  const {id:key, deck} = await issue();
  await fire(key,1,0,'slash');
  assert.deepEqual(await submit(key,2,1,deck[0],1), {correct:false});
  assert.deepEqual(await submit(key,2,2,deck[1],1), {correct:true});
  await fire(key,2,2,'volley');
  await submit(key,3,1,deck[0],0);
  await submit(key,3,2,deck[1],1);
  await fire(key,3,2,'volley');
  await submit(key,4,1,deck[0],0);
  assert.equal(await fire(key,4,1,'slash'), 'verified');
  await claim(key);
  await dealer();
  assert.deepEqual((await db.query('select earned_weapon, earned_talent from private.campaign_unlocks')).rows,
    [{earned_weapon:null, earned_talent:null}]);
});

test('issued module determines the attack pattern and cannot be replaced on a move', async () => {
  await stock();
  const {id:key} = await issue();
  const guard = {...scope, skill:'guard', target:'core', answerCount:0, steps:[1]};
  await assert.rejects(recordMove(db,owner,key,1,{...guard,moduleCode:'module-1'}), /Invalid issued move/);
  // Module 5 Claw deals 16, leaving 2 damage to dodge after Brace.
  // The old fixed chapter 1 Bubble jet deals 12 and disallows evasion here.
  assert.equal(await recordMove(db,owner,key,1,guard), 'no victory');
});

test('Recharge recovers a committed miss and then awards only the second correct pick', async () => {
  await stock();
  const deal = await issue();
  const attempts = [], results = [], exits = [];
  const props = {
    cards:deal.deck, index:0, title:'Heredity', gain:1, last:false, second:false,
    onAnswer:(right, picked) => results.push([right,picked]),
    onClose:(answered, more) => exits.push([answered,more]),
    issued:{
      attemptId:deal.id, subject:deal.subject, moduleCode:deal.moduleCode, turn:1,
      onLeave:() => assert.fail('unexpected exit'),
      submit:async (key, input) => {
        attempts.push([key,input]);
        const result = await recordAnswer(db,owner,key,input);
        if (attempts.length === 1) throw new Error('lost after commit');
        return result;
      },
    },
  };
  const sheet = mountRecharge(props);
  const click = label => elements(sheet.render()).find(x =>
    x.type === 'button' && textContent(x).includes(label)).props.onClick();
  assert.doesNotMatch(JSON.stringify(deal.deck), /correct_index|explanation/);
  await click('Option B');
  assert.match(textContent(sheet.render()), /Retry answer/);
  assert.deepEqual(results, []);
  await click('Retry answer');
  assert.deepEqual(attempts[0], attempts[1]);
  assert.match(textContent(sheet.render()), /Miss · No energy/);
  assert.doesNotMatch(textContent(sheet.render()), /Answer ·|private/);
  await click('Continue');
  sheet.render({...props,index:1,second:true,last:true});
  await click('Option B');
  assert.match(textContent(sheet.render()), /Correct · \+1 energy/);
  await click('Return to game');
  assert.deepEqual(results, [[false,1],[true,1]]);
  assert.deepEqual(exits, [[true,true],[true,false]]);
  assert.deepEqual((await db.query(
    'select slot,correct from private.campaign_answers where attempt_id=$1 order by slot', [deal.id]
  )).rows, [{slot:1,correct:false},{slot:2,correct:true}]);
  // Initial energy 2 plus exactly one correct answer powers a 3-cost nova.
  assert.equal(await fire(deal.id,1,2,'nova'), 'no victory');
  sheet.unmount();
});
