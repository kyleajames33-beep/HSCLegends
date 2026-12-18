-- Disposable fixture. The trusted dealer supplies the real deck and authenticated
-- actor, never a browser-selected key, owner, stage or answer key.
alter table private.campaign_wins add column verified_clear_ms integer check (verified_clear_ms > 0);
-- Only a committed award can turn these verifier results into eligibility.
alter table private.campaign_wins
  add column earned_weapon text check (earned_weapon in ('sabre','bow','hammer')),
  add column earned_talent text check (earned_talent in ('flare','tide'));
grant insert (verified_clear_ms, earned_weapon, earned_talent) on private.campaign_wins to service_role;
create table private.campaign_attempts (
  attempt_id uuid primary key default gen_random_uuid(),
  started_at timestamptz not null default clock_timestamp(),
  user_id uuid not null references auth.users on delete cascade,
  subject text not null,
  expected_stage integer not null check (expected_stage > 0),
  -- The dealer snapshots eligible equipment and the selected unlocked talent.
  -- Never copy device storage or trust a move to provide either.
  loadout jsonb not null default '{"weapon":"sabre","path":"balance","mastered":false,"talent":null}'
    check (jsonb_typeof(loadout) = 'object'),
  deck jsonb not null check (jsonb_typeof(deck) = 'array' and jsonb_array_length(deck) between 2 and 48)
);
create table private.campaign_moves (
  attempt_id uuid references private.campaign_attempts on delete cascade,
  ordinal integer check (ordinal between 1 and 64),
  action jsonb not null check (jsonb_typeof(action) = 'object'),
  outcome text not null check (outcome in ('verified', 'no victory', 'invalid')),
  primary key (attempt_id, ordinal)
);
revoke all on private.campaign_attempts, private.campaign_moves
  from public, anon, authenticated, service_role;
grant select on private.campaign_attempts, private.campaign_moves to service_role;
grant insert (user_id, subject, expected_stage, deck, loadout) on private.campaign_attempts to service_role;
grant insert (attempt_id, ordinal, action, outcome) on private.campaign_moves to service_role;
