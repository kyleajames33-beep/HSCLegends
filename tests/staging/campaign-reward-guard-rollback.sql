-- Staging only, never the live project. The last statement always raises, so
-- everything rolls back. Success reads: REHEARSAL PASSED, ROLLING BACK.
-- The 20 December run used the same checks with shorter stand-ins for the old functions.
begin;
do $t$ begin if to_regclass('public.user_campaign') is not null or to_regclass('public.user_stats') is not null or to_regclass('public.card_catalog') is not null or to_regnamespace('private') is not null or exists(select 1 from auth.users where id in ('aaaaaaaa-0000-4000-8000-00000000000a','bbbbbbbb-0000-4000-8000-00000000000b')) then raise exception 'FAIL staging already has campaign objects'; end if; end $t$;
insert into auth.users(id,email) values ('aaaaaaaa-0000-4000-8000-00000000000a','rehearsal-a@example.invalid'),('bbbbbbbb-0000-4000-8000-00000000000b','rehearsal-b@example.invalid');
create table public.user_stats(user_id uuid primary key references auth.users(id), total_xp int, coins bigint, updated_at timestamptz);
create table public.coin_ledger(id bigint generated always as identity, user_id uuid, amount int, reason text, meta jsonb);
create table public.card_catalog(id text primary key,name text,subject text,rarity text,art_kind text,art_ref text,flavor text,sort int,source text default 'pack');
insert into public.card_catalog(id,name,rarity) values ('c1','Card','common');
create table public.user_cards(user_id uuid,card_id text,count int default 1,primary key(user_id,card_id));
create function public._card_dupe_value(text) returns int language sql as $$ select 5 $$;
create function public.credit_coins(p_amount integer,p_reason text,p_meta jsonb default null) returns bigint language plpgsql security definer set search_path to 'public' as $f$
declare uid uuid := auth.uid(); newbal bigint; begin
 if uid is null then raise exception 'not authenticated'; end if;
 insert into user_stats(user_id,total_xp,coins) values(uid,0,0) on conflict(user_id) do nothing;
 update user_stats set coins=coalesce(coins,0)+p_amount where user_id=uid returning coins into newbal;
 insert into coin_ledger(user_id,amount,reason,meta) values(uid,p_amount,p_reason,p_meta); return newbal; end $f$;
revoke execute on function public.credit_coins(integer,text,jsonb) from public,anon,authenticated;
-- Solo Boss Campaign — single-player progression mode.
-- One boss per subject; answer questions to chip its HP; defeat it to bank
-- Sparks, advance a stage, and face a tougher (more HP) version next time.

create table if not exists public.user_campaign (
  user_id        uuid not null references auth.users(id) on delete cascade,
  subject        text not null,
  stage          int  not null default 1,
  hp             int  not null default 100,
  max_hp         int  not null default 100,
  defeated_count int  not null default 0,
  updated_at     timestamptz default now(),
  primary key (user_id, subject)
);

alter table public.user_campaign enable row level security;

-- Read-own only. All writes go through SECURITY DEFINER functions below.
do $$ begin
  if not exists (select 1 from pg_policies where tablename='user_campaign' and policyname='user_campaign_read_own')
    then create policy user_campaign_read_own on public.user_campaign
      for select to authenticated using (user_id = auth.uid()); end if;
end $$;

-- ---------------------------------------------------------------------------
-- get_campaign — ensure a row exists for each of the 6 subjects for the
-- caller, then return all 6. Null caller → empty.
-- ---------------------------------------------------------------------------
create or replace function public.get_campaign()
returns table(subject text, stage int, hp int, max_hp int, defeated_count int)
language plpgsql security definer set search_path = public as $$
#variable_conflict use_column
declare
  v_uid uuid := auth.uid();
begin
  if v_uid is null then return; end if;

  insert into public.user_campaign (user_id, subject)
  select v_uid, s
  from unnest(array[
    'biology','chemistry','physics',
    'maths-standard','maths-advanced','maths-ext1'
  ]) as s
  on conflict (user_id, subject) do nothing;

  return query
    select c.subject, c.stage, c.hp, c.max_hp, c.defeated_count
    from public.user_campaign c
    where c.user_id = v_uid
    order by array_position(array[
      'biology','chemistry','physics',
      'maths-standard','maths-advanced','maths-ext1'
    ], c.subject);
end $$;

-- ---------------------------------------------------------------------------
-- campaign_attack — apply one answer to the subject's boss.
-- Correct → damage = 8 + max(0, difficulty)*4. HP floored at 0; reaching 0
-- defeats the boss: bank Sparks (50 + stage*25), bump stage & defeated_count,
-- and respawn a tougher boss (max_hp = 100 * new_stage, full HP).
-- ---------------------------------------------------------------------------
create or replace function public.campaign_attack(
  p_subject    text,
  p_correct    boolean,
  p_difficulty int default 1
)
returns table(hp int, max_hp int, stage int, defeated boolean, reward int)
language plpgsql security definer set search_path = public as $$
#variable_conflict use_column
declare
  v_uid      uuid := auth.uid();
  v_dmg      int;
  v_new_hp   int;
  v_stage    int;
  v_max_hp   int;
  v_defeated boolean := false;
  v_reward   int := 0;
begin
  if v_uid is null then raise exception 'Not signed in'; end if;

  -- Make sure the caller has a row for this subject.
  insert into public.user_campaign (user_id, subject)
  values (v_uid, p_subject)
  on conflict (user_id, subject) do nothing;

  select c.hp, c.stage, c.max_hp
    into v_new_hp, v_stage, v_max_hp
  from public.user_campaign c
  where c.user_id = v_uid and c.subject = p_subject
  for update;

  if not p_correct then
    return query select v_new_hp, v_max_hp, v_stage, false, 0;
    return;
  end if;

  v_dmg := 8 + greatest(0, coalesce(p_difficulty, 1)) * 4;
  v_new_hp := greatest(0, v_new_hp - v_dmg);

  if v_new_hp <= 0 then
    v_defeated := true;
    v_reward   := 50 + v_stage * 25;
    perform public.credit_coins(v_reward, 'campaign',
      jsonb_build_object('subject', p_subject));

    v_stage  := v_stage + 1;
    v_max_hp := 100 * v_stage;
    v_new_hp := v_max_hp;

    update public.user_campaign c
      set stage = v_stage,
          max_hp = v_max_hp,
          hp = v_new_hp,
          defeated_count = c.defeated_count + 1,
          updated_at = now()
    where c.user_id = v_uid and c.subject = p_subject;
  else
    update public.user_campaign c
      set hp = v_new_hp,
          updated_at = now()
    where c.user_id = v_uid and c.subject = p_subject;
  end if;

  return query select v_new_hp, v_max_hp, v_stage, v_defeated, v_reward;
end $$;

grant execute on function public.get_campaign() to anon, authenticated;
grant execute on function public.campaign_attack(text, boolean, int) to anon, authenticated;

-- Battle v3: the fight is client-side (HP resets each game, doesn't persist).
-- Only the UNLOCK persists. This advances the stage + awards the reward on a
-- client-confirmed defeat, mirroring campaign_attack's defeat branch.
CREATE OR REPLACE FUNCTION public.campaign_defeat(p_subject text)
RETURNS TABLE(stage integer, max_hp integer, reward integer)
LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $function$
#variable_conflict use_column
declare v_uid uuid := auth.uid(); v_stage int; v_reward int;
begin
  if v_uid is null then raise exception 'Not signed in'; end if;
  insert into public.user_campaign (user_id, subject) values (v_uid, p_subject)
    on conflict (user_id, subject) do nothing;
  select c.stage into v_stage from public.user_campaign c
    where c.user_id = v_uid and c.subject = p_subject for update;
  v_reward := 50 + v_stage * 25;
  perform public.credit_coins(v_reward, 'campaign', jsonb_build_object('subject', p_subject));
  v_stage := v_stage + 1;
  update public.user_campaign c
    set stage = v_stage, max_hp = 100 * v_stage, hp = 100 * v_stage,
        defeated_count = c.defeated_count + 1, updated_at = now()
    where c.user_id = v_uid and c.subject = p_subject;
  return query select v_stage, 100 * v_stage, v_reward;
end $function$;

GRANT EXECUTE ON FUNCTION public.campaign_defeat(text) TO authenticated;
-- Free Legend-card drop on a campaign boss defeat (mirrors open_pack's gacha,
-- no Sparks cost, with better boss-reward odds).
CREATE OR REPLACE FUNCTION public.campaign_loot()
RETURNS TABLE(card_id text, name text, rarity text, art_kind text, art_ref text, flavor text, is_dupe boolean, refund integer)
LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $function$
#variable_conflict use_column
declare
  v_uid uuid := auth.uid(); v_roll int; v_rarity text;
  v_card public.card_catalog; v_dupe boolean := false; v_refund int := 0;
begin
  if v_uid is null then raise exception 'auth required'; end if;
  v_roll := floor(random() * 100)::int;
  v_rarity := case
    when v_roll < 40 then 'common' when v_roll < 72 then 'rare'
    when v_roll < 90 then 'epic' when v_roll < 98 then 'legendary' else 'mythic' end;
  select * into v_card from public.card_catalog where card_catalog.rarity = v_rarity order by random() limit 1;
  if not found then select * into v_card from public.card_catalog order by random() limit 1; end if;
  if not found then raise exception 'no cards available'; end if;
  if exists (select 1 from public.user_cards uc where uc.user_id = v_uid and uc.card_id = v_card.id) then
    update public.user_cards uc set count = uc.count + 1 where uc.user_id = v_uid and uc.card_id = v_card.id;
    v_dupe := true; v_refund := public._card_dupe_value(v_card.rarity);
    perform public.credit_coins(v_refund, 'dupe_refund', jsonb_build_object('card_id', v_card.id, 'rarity', v_card.rarity));
  else
    insert into public.user_cards(user_id, card_id) values (v_uid, v_card.id);
  end if;
  return query select v_card.id, v_card.name, v_card.rarity, v_card.art_kind,
                      v_card.art_ref, v_card.flavor, v_dupe, v_refund;
end $function$;

GRANT EXECUTE ON FUNCTION public.campaign_loot() TO authenticated;
revoke execute on function public.campaign_defeat(text) from public, anon, authenticated;
reset role; select set_config('request.jwt.claims','{"sub":"aaaaaaaa-0000-4000-8000-00000000000a","role":"authenticated"}',true), set_config('request.jwt.claim.sub','aaaaaaaa-0000-4000-8000-00000000000a',true); set local role authenticated;
do $t$ begin begin perform public.campaign_defeat('biology'); exception when others then if sqlerrm ~ 'permission denied' then return; end if; raise exception 'FAIL live state reproduces: %', sqlerrm; end; raise exception 'FAIL live state reproduces: allowed'; end $t$;
reset role;
-- PROPOSAL ONLY. Not a migration: do not move into supabase/migrations or run on
-- a live project without Kyle's approval and a rehearsal on staging.
--
-- Interim guard for the campaign reward RPCs. It limits how fast rewards can be
-- forged. It does NOT prove a battle was won: that needs the issued-attempt
-- design on work/legends-reconcile-20261218-5875c106 (campaign_defeat_v2).
--
--   campaign_defeat : at least 30 seconds between wins and 30 wins per 24 hours,
--                     counted per learner across all subjects.
--   campaign_loot   : one card per recorded win, claimed within 10 minutes.
--   campaign_attack : no longer callable. No page uses it.


create schema if not exists private;
create table if not exists private.campaign_reward_log (
  id         bigint generated always as identity primary key,
  user_id    uuid not null references auth.users(id) on delete cascade,
  subject    text not null,
  won_at     timestamptz not null default clock_timestamp(),
  loot_at    timestamptz
);
create index if not exists campaign_reward_log_user_idx
  on private.campaign_reward_log (user_id, won_at desc);
alter table private.campaign_reward_log enable row level security;
revoke all on private.campaign_reward_log from public, anon, authenticated;

create or replace function public.campaign_defeat(p_subject text)
returns table(stage integer, max_hp integer, reward integer)
language plpgsql security definer set search_path = pg_catalog, pg_temp as $$
#variable_conflict use_column
declare
  v_uid uuid := auth.uid();
  v_stage int;
  v_reward int;
begin
  if v_uid is null then raise exception 'Not signed in'; end if;
  if p_subject is null or p_subject not in
     ('biology','chemistry','physics','maths-standard','maths-advanced','maths-ext1') then
    raise exception 'Unknown campaign subject';
  end if;
  -- One learner's claims run one at a time, so parallel calls cannot pass together.
  perform pg_advisory_xact_lock(hashtextextended('campaign_reward:' || v_uid::text, 0));
  if exists (select 1 from private.campaign_reward_log l
             where l.user_id = v_uid and l.won_at > clock_timestamp() - interval '30 seconds') then
    raise exception 'Campaign win already recorded. Please wait before the next one.';
  end if;
  if (select count(*) from private.campaign_reward_log l
      where l.user_id = v_uid and l.won_at > clock_timestamp() - interval '24 hours') >= 30 then
    raise exception 'Daily campaign reward limit reached. Battles still count as practice.';
  end if;

  insert into public.user_campaign (user_id, subject) values (v_uid, p_subject)
    on conflict (user_id, subject) do nothing;
  select c.stage into v_stage from public.user_campaign c
    where c.user_id = v_uid and c.subject = p_subject for update;
  v_reward := 50 + v_stage * 25;
  perform public.credit_coins(v_reward, 'campaign', jsonb_build_object('subject', p_subject));
  v_stage := v_stage + 1;
  update public.user_campaign c
    set stage = v_stage, max_hp = 100 * v_stage, hp = 100 * v_stage,
        defeated_count = c.defeated_count + 1, updated_at = now()
    where c.user_id = v_uid and c.subject = p_subject;
  insert into private.campaign_reward_log (user_id, subject) values (v_uid, p_subject);
  return query select v_stage, 100 * v_stage, v_reward;
end $$;
revoke all on function public.campaign_defeat(text) from public, anon;
grant execute on function public.campaign_defeat(text) to authenticated;

-- Keep the published card odds exactly as they are by moving the current
-- function out of reach and calling it only for an unclaimed win.
do $$ begin
  if to_regprocedure('private.campaign_loot_draw()') is null then
    alter function public.campaign_loot() set schema private;
    alter function private.campaign_loot() rename to campaign_loot_draw;
  end if;
end $$;
revoke all on function private.campaign_loot_draw() from public, anon, authenticated;

create or replace function public.campaign_loot()
returns table(card_id text, name text, rarity text, art_kind text, art_ref text,
              flavor text, is_dupe boolean, refund integer)
language plpgsql security definer set search_path = pg_catalog, pg_temp as $$
#variable_conflict use_column
declare
  v_uid uuid := auth.uid();
  v_win bigint;
begin
  if v_uid is null then raise exception 'auth required'; end if;
  select l.id into v_win from private.campaign_reward_log l
    where l.user_id = v_uid and l.loot_at is null
      and l.won_at > clock_timestamp() - interval '10 minutes'
    order by l.won_at desc limit 1 for update;
  if not found then raise exception 'No campaign win to claim a card for'; end if;
  update private.campaign_reward_log l set loot_at = clock_timestamp()
    where l.id = v_win and l.loot_at is null;
  if not found then raise exception 'No campaign win to claim a card for'; end if;
  return query select * from private.campaign_loot_draw();
end $$;
revoke all on function public.campaign_loot() from public, anon;
grant execute on function public.campaign_loot() to authenticated;

revoke all on function public.campaign_attack(text, boolean, int) from public, anon, authenticated;



reset role; select set_config('request.jwt.claims','{"sub":"aaaaaaaa-0000-4000-8000-00000000000a","role":"authenticated"}',true), set_config('request.jwt.claim.sub','aaaaaaaa-0000-4000-8000-00000000000a',true); set local role authenticated;
do $t$ begin begin perform public.campaign_loot(); exception when others then if sqlerrm ~ 'No campaign win' then return; end if; raise exception 'FAIL card without win: %', sqlerrm; end; raise exception 'FAIL card without win: allowed'; end $t$;
do $t$ declare r record; begin select * into r from public.campaign_defeat('biology'); if r.stage<>2 or r.reward<>75 then raise exception 'FAIL win %',r; end if; end $t$;
do $t$ declare r record; begin select * into r from public.campaign_loot(); if r.card_id<>'c1' then raise exception 'FAIL card'; end if; end $t$;
do $t$ begin begin perform public.campaign_loot(); exception when others then if sqlerrm ~ 'No campaign win' then return; end if; raise exception 'FAIL second card: %', sqlerrm; end; raise exception 'FAIL second card: allowed'; end $t$;
do $t$ begin begin perform public.campaign_defeat('biology'); exception when others then if sqlerrm ~ 'already recorded' then return; end if; raise exception 'FAIL instant repeat: %', sqlerrm; end; raise exception 'FAIL instant repeat: allowed'; end $t$;
do $t$ begin begin perform public.campaign_defeat('physics'); exception when others then if sqlerrm ~ 'already recorded' then return; end if; raise exception 'FAIL repeat other subject: %', sqlerrm; end; raise exception 'FAIL repeat other subject: allowed'; end $t$;
do $t$ begin begin perform public.campaign_attack('biology',true,1000000); exception when others then if sqlerrm ~ 'permission denied' then return; end if; raise exception 'FAIL attack: %', sqlerrm; end; raise exception 'FAIL attack: allowed'; end $t$;
do $t$ begin begin perform private.campaign_loot_draw(); exception when others then if sqlerrm ~ 'permission denied' then return; end if; raise exception 'FAIL hidden draw: %', sqlerrm; end; raise exception 'FAIL hidden draw: allowed'; end $t$;
do $t$ begin begin perform count(*) from private.campaign_reward_log; exception when others then if sqlerrm ~ 'permission denied' then return; end if; raise exception 'FAIL log read: %', sqlerrm; end; raise exception 'FAIL log read: allowed'; end $t$;
do $t$ begin begin perform public.credit_coins(999,'x',null); exception when others then if sqlerrm ~ 'permission denied' then return; end if; raise exception 'FAIL direct credit: %', sqlerrm; end; raise exception 'FAIL direct credit: allowed'; end $t$;
reset role; select set_config('request.jwt.claims','{"sub":"bbbbbbbb-0000-4000-8000-00000000000b","role":"authenticated"}',true), set_config('request.jwt.claim.sub','bbbbbbbb-0000-4000-8000-00000000000b',true); set local role authenticated;
do $t$ begin begin perform public.campaign_loot(); exception when others then if sqlerrm ~ 'No campaign win' then return; end if; raise exception 'FAIL other learner card: %', sqlerrm; end; raise exception 'FAIL other learner card: allowed'; end $t$;
do $t$ declare r record; begin select * into r from public.campaign_defeat('biology'); if r.reward<>75 then raise exception 'FAIL learner B'; end if; end $t$;
reset role; select set_config('request.jwt.claims','{}',true), set_config('request.jwt.claim.sub','',true); set local role anon;
do $t$ begin begin perform public.campaign_defeat('biology'); exception when others then if sqlerrm ~ 'permission denied' then return; end if; raise exception 'FAIL signed-out win: %', sqlerrm; end; raise exception 'FAIL signed-out win: allowed'; end $t$;
do $t$ begin begin perform public.campaign_loot(); exception when others then if sqlerrm ~ 'permission denied' then return; end if; raise exception 'FAIL signed-out card: %', sqlerrm; end; raise exception 'FAIL signed-out card: allowed'; end $t$;
reset role;
update private.campaign_reward_log set won_at=won_at-interval '31 seconds';
reset role; select set_config('request.jwt.claims','{"sub":"aaaaaaaa-0000-4000-8000-00000000000a","role":"authenticated"}',true), set_config('request.jwt.claim.sub','aaaaaaaa-0000-4000-8000-00000000000a',true); set local role authenticated;
do $t$ declare r record; begin select * into r from public.campaign_defeat('biology'); if r.stage<>3 or r.reward<>100 then raise exception 'FAIL next win %',r; end if; end $t$;
reset role;
insert into private.campaign_reward_log(user_id,subject,won_at) select 'aaaaaaaa-0000-4000-8000-00000000000a','biology',clock_timestamp()-interval '1 hour' from generate_series(1,28);
update private.campaign_reward_log set won_at=won_at-interval '31 seconds';
reset role; select set_config('request.jwt.claims','{"sub":"aaaaaaaa-0000-4000-8000-00000000000a","role":"authenticated"}',true), set_config('request.jwt.claim.sub','aaaaaaaa-0000-4000-8000-00000000000a',true); set local role authenticated;
do $t$ begin begin perform public.campaign_defeat('biology'); exception when others then if sqlerrm ~ 'Daily campaign reward limit' then return; end if; raise exception 'FAIL daily limit: %', sqlerrm; end; raise exception 'FAIL daily limit: allowed'; end $t$;
reset role;
do $t$ begin if not ((select coins from public.user_stats where user_id='aaaaaaaa-0000-4000-8000-00000000000a')=175 and (select coins from public.user_stats where user_id='bbbbbbbb-0000-4000-8000-00000000000b')=75) then raise exception 'FAIL balances'; end if; end $t$;
do $t$ begin raise exception 'REHEARSAL PASSED, ROLLING BACK'; end $t$;
