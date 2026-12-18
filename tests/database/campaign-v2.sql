-- Disposable database prototype only. Never run as an automatic migration.
-- A trusted verifier must record one stable attempt ID after adjudicating a win.
-- This consumer does not verify battle events or disable older reward paths.
create schema if not exists private;
create table private.campaign_wins (
  attempt_id uuid primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  subject text not null check (subject in (
    'biology', 'chemistry', 'physics', 'maths-standard', 'maths-advanced', 'maths-ext1'
  )),
  expected_stage integer not null check (expected_stage between 1 and 21474835),
  awarded_stage integer,
  awarded_hp integer,
  awarded_sparks integer,
  check (
    num_nonnulls(awarded_stage, awarded_hp, awarded_sparks) = 0
    or (num_nonnulls(awarded_stage, awarded_hp, awarded_sparks) = 3
        and awarded_stage = expected_stage + 1 and awarded_hp > 0 and awarded_sparks > 0)
  )
);

alter table private.campaign_wins enable row level security;
revoke all on private.campaign_wins from public, anon, authenticated, service_role;
grant usage on schema private to service_role;
grant insert (attempt_id, user_id, subject, expected_stage) on private.campaign_wins to service_role;
create policy campaign_verified_insert on private.campaign_wins
  for insert to service_role with check (awarded_stage is null);

create function public.campaign_defeat_v2(p_attempt uuid)
returns table(stage integer, max_hp integer, reward integer, replayed boolean)
language plpgsql security definer set search_path = pg_catalog, pg_temp as $$
declare
  learner uuid := auth.uid();
  win private.campaign_wins%rowtype;
  balance bigint;
begin
  if learner is null then raise exception 'Not signed in'; end if;
  -- A repeated request waits for the original transaction and reads its receipt.
  select w.* into win from private.campaign_wins w
    where w.attempt_id = p_attempt and w.user_id = learner for update;
  if not found then raise exception 'Verified campaign win unavailable'; end if;
  if win.awarded_stage is not null then
    return query select win.awarded_stage, win.awarded_hp, win.awarded_sparks, true;
    return;
  end if;

  insert into public.user_campaign (user_id, subject) values (learner, win.subject)
    on conflict (user_id, subject) do nothing;
  -- Different attempts at the same stage compete for one conditional update.
  update public.user_campaign c
    set stage = c.stage + 1, max_hp = 100 * (c.stage + 1), hp = 100 * (c.stage + 1),
        defeated_count = c.defeated_count + 1, updated_at = now()
    where c.user_id = learner and c.subject = win.subject and c.stage = win.expected_stage
    returning c.stage, c.max_hp into win.awarded_stage, win.awarded_hp;
  if not found then raise exception 'Campaign stage changed'; end if;

  win.awarded_sparks := 50 + win.expected_stage * 25;
  balance := public.credit_coins(win.awarded_sparks, 'campaign',
      jsonb_build_object('subject', win.subject, 'attempt', p_attempt));
  if balance is null then raise exception 'Campaign credit unconfirmed'; end if;
  update private.campaign_wins
    set awarded_stage = win.awarded_stage, awarded_hp = win.awarded_hp,
        awarded_sparks = win.awarded_sparks
    where attempt_id = p_attempt and user_id = learner;
  if not found then raise exception 'Campaign receipt was not stored'; end if;
  return query select win.awarded_stage, win.awarded_hp, win.awarded_sparks, false;
end $$;
revoke all on function public.campaign_defeat_v2(uuid) from public, anon, authenticated, service_role;
grant execute on function public.campaign_defeat_v2(uuid) to authenticated;
