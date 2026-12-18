-- Disposable fixture. The trusted dealer supplies the real deck and authenticated
-- actor, never a browser-selected key, owner, stage or answer key.
create table private.campaign_attempts (
  attempt_id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users on delete cascade,
  subject text not null,
  expected_stage integer not null check (expected_stage > 0),
  deck jsonb not null check (jsonb_typeof(deck) = 'array' and jsonb_array_length(deck) between 2 and 48)
);
create table private.campaign_moves (
  attempt_id uuid references private.campaign_attempts on delete cascade,
  ordinal integer check (ordinal between 1 and 64),
  action jsonb not null check (jsonb_typeof(action) = 'object'),
  primary key (attempt_id, ordinal)
);
revoke all on private.campaign_attempts, private.campaign_moves
  from public, anon, authenticated, service_role;
grant select on private.campaign_attempts, private.campaign_moves to service_role;
grant insert (user_id, subject, expected_stage, deck) on private.campaign_attempts to service_role;
grant insert (attempt_id, ordinal, action) on private.campaign_moves to service_role;
