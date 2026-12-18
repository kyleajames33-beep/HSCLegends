-- Disposable dealer fixture only. Install after campaign-effects.sql.
-- Curated test data is loaded by the fixture owner, never the caller.
create table private.campaign_decks (
  subject text not null, stage integer not null check (stage > 0), deck jsonb not null,
  primary key (subject, stage)
);
alter table private.campaign_attempts
  add column request_id uuid,
  add column fighter text,
  add check ((request_id is null) = (fighter is null)),
  add unique (user_id, request_id);
grant insert (request_id, fighter) on private.campaign_attempts to service_role;

create view private.campaign_stages as
  select user_id, subject, stage from public.user_campaign;
create view private.campaign_unlocks as
  select a.user_id, a.subject, a.fighter, w.earned_weapon, w.earned_talent
  from private.campaign_attempts a join private.campaign_wins w
    using (attempt_id, user_id, subject, expected_stage)
  where a.request_id is not null and w.awarded_loot is not null;

revoke all on private.campaign_decks, private.campaign_stages, private.campaign_unlocks
  from public, anon, authenticated, service_role;
grant select on private.campaign_decks, private.campaign_stages, private.campaign_unlocks
  to service_role;
