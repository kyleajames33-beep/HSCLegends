-- Disposable extension of campaign-v2.sql and campaign-log.sql. Install before issuing attempts.
-- The verifier must measure elapsed time on the server before recording the win.
alter table private.campaign_wins
  alter column verified_clear_ms set not null,
  add column awarded_loot jsonb,
  add check ((awarded_stage is null) = (awarded_loot is null));

-- The original win row stays locked until credit, inventory, leaderboard and
-- receipt all commit. Any failure rolls back the whole transaction.
create function private.finish_campaign_win() returns trigger
language plpgsql security invoker set search_path = pg_catalog, pg_temp as $$
begin
  if auth.uid() is distinct from new.user_id then raise exception 'Wrong learner'; end if;
  select to_jsonb(card) into strict new.awarded_loot from public.campaign_loot() card;
  if new.awarded_loot->>'card_id' is null then raise exception 'Loot not confirmed'; end if;
  perform public.campaign_record_clear(new.subject, new.expected_stage, new.verified_clear_ms);
  return new;
end $$;
revoke all on function private.finish_campaign_win() from public, anon, authenticated, service_role;
create trigger finish_campaign_win before update of awarded_stage on private.campaign_wins
  for each row when (old.awarded_stage is null and new.awarded_stage is not null)
  execute function private.finish_campaign_win();

-- A lost reply returns the same card, including any duplicate refund, without
-- rolling for new loot. The client supplies no stage, subject, card or time.
create function public.campaign_reward_v2(p_attempt uuid)
returns table(stage integer, max_hp integer, reward integer, replayed boolean, loot jsonb, clear_ms integer)
language plpgsql security definer set search_path = pg_catalog, pg_temp as $$
declare outcome record;
begin
  select * into strict outcome from public.campaign_defeat_v2(p_attempt);
  return query select outcome.stage, outcome.max_hp, outcome.reward, outcome.replayed,
      w.awarded_loot, w.verified_clear_ms
    from private.campaign_wins w where w.attempt_id=p_attempt and w.user_id=auth.uid();
end $$;
revoke all on function public.campaign_reward_v2(uuid) from public, anon, authenticated, service_role;
grant execute on function public.campaign_reward_v2(uuid) to authenticated;
