-- Disposable dealer fixture only. Install after campaign-effects.sql.
-- Curated test data is loaded by the fixture owner, never the caller.
create table private.campaign_decks (
  subject text not null, module_code text not null check (btrim(module_code) <> ''),
  stage integer not null check (stage > 0), deck jsonb not null,
  start_offset integer not null default 0 check (start_offset >= 0 and start_offset < jsonb_array_length(deck)),
  primary key (subject, module_code, stage)
);
alter table private.campaign_attempts
  add column request_id uuid,
  add column fighter text,
  add column module_code text check (btrim(module_code) <> ''),
  add check ((request_id is null) = (module_code is null)),
  add check ((request_id is null) = (fighter is null)),
  add unique (user_id, request_id);
grant insert (request_id, fighter, module_code) on private.campaign_attempts to service_role;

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

-- Feedback is only returned after the choice commits. The immutable attempt
-- and its turn/slot identify one answer even if a response is lost.
create table private.campaign_answers (
  attempt_id uuid references private.campaign_attempts on delete cascade,
  turn integer check (turn between 1 and 64),
  slot integer check (slot between 1 and 2),
  card_id text not null,
  choice integer not null check (choice >= 0),
  correct boolean not null,
  primary key (attempt_id, turn, slot)
);
revoke all on private.campaign_answers from public, anon, authenticated, service_role;
grant select, insert on private.campaign_answers to service_role;
