-- PROPOSAL ONLY. Not a migration: do not move into supabase/migrations or run on
-- a live project without Kyle's approval. Rehearsed on staging 20 December 2026.
--
-- Interim guard for the campaign reward RPCs. It limits how fast rewards can be
-- forged. It does NOT prove a battle was won: that needs the issued-attempt
-- design on work/legends-reconcile-20261218-5875c106 (campaign_defeat_v2).
--
--   campaign_defeat : at least 30 seconds between wins and 30 wins per 24 hours,
--                     counted per learner across all subjects.
--   campaign_loot   : one card per recorded win, claimed within 10 minutes.
--   campaign_attack : no longer callable. No page uses it.
begin;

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

commit;
