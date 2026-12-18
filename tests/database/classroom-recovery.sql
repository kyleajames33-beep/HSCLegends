-- Disposable model only. No changes to join_game, live_rejoin or submit_answer.
-- The real join transaction must authenticate even guests (anonymous Auth),
-- authorise admission and bind a fresh player to auth.uid() before any answers.
-- Never infer ownership from a room code, alias or previously stored player ID.
create schema classroom_fixture;
revoke all on schema classroom_fixture from public, anon, authenticated;

create table classroom_fixture.rooms (
  session_id uuid primary key,
  status text not null check (status in ('lobby','active','complete')),
  current_index integer not null check (current_index between 0 and 999)
);
create table classroom_fixture.players (
  session_id uuid references classroom_fixture.rooms on delete cascade,
  player_id uuid default gen_random_uuid(),
  owner_id uuid not null references auth.users on delete cascade,
  primary key (session_id, player_id),
  unique (session_id, owner_id)
);
-- Only the trusted grader writes the accepted result in the scoring transaction.
-- No entry exists for unanswered questions. Store no general answer key here.
create table classroom_fixture.receipts (
  session_id uuid,
  player_id uuid,
  question_index integer check (question_index between 0 and 999),
  is_correct boolean not null,
  correct_index integer not null check (correct_index between 0 and 99),
  points integer not null check (points between 0 and 1000000),
  primary key (session_id, player_id, question_index),
  foreign key (session_id, player_id)
    references classroom_fixture.players on delete cascade
);
alter table classroom_fixture.rooms enable row level security;
alter table classroom_fixture.players enable row level security;
alter table classroom_fixture.receipts enable row level security;
revoke all on all tables in schema classroom_fixture from public, anon, authenticated;

-- Stand-in for the last step of an already authorised initial join. Private
-- to the fixture owner, never a client-callable route to claim an existing ID.
create function classroom_fixture.initial_join(p_session_id uuid)
returns uuid language sql security invoker set search_path = pg_catalog, pg_temp as $$
  insert into classroom_fixture.players(session_id, owner_id)
  select r.session_id, auth.uid() from classroom_fixture.rooms r
  where r.session_id = p_session_id and r.status = 'lobby' and auth.uid() is not null
  returning player_id
$$;
revoke all on function classroom_fixture.initial_join(uuid) from public, anon, authenticated;

-- Match lib/live.ts submitAnswer. A missing result is not proof that the
-- student never answered. The UI must not submit another answer to find out.
create function public.classroom_receipt_v2(p_session_id uuid, p_player_id uuid, p_index integer)
returns table(is_correct boolean, correct_index integer, points integer)
language sql stable security definer set search_path = pg_catalog, pg_temp as $$
  select a.is_correct, a.correct_index, a.points
  from classroom_fixture.rooms r
  join classroom_fixture.players p on p.session_id = r.session_id
  join classroom_fixture.receipts a on a.session_id = p.session_id
    and a.player_id = p.player_id and a.question_index = r.current_index
  where p.owner_id = auth.uid() and r.status = 'active'
    and r.session_id = p_session_id and p.player_id = p_player_id
    and r.current_index = p_index
$$;
revoke all on function public.classroom_receipt_v2(uuid,uuid,integer) from public, anon;
grant execute on function public.classroom_receipt_v2(uuid,uuid,integer) to authenticated;
