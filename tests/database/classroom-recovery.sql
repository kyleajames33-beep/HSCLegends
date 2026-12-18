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
  score integer not null default 0 check (score >= 0),
  primary key (session_id, player_id),
  unique (session_id, owner_id)
);
-- Only trusted room setup can populate these snapshots. Synthetic points
-- represent the grader's award, not a replacement for live timing/scoring.
create table classroom_fixture.questions (
  session_id uuid references classroom_fixture.rooms on delete cascade,
  question_index integer check (question_index between 0 and 999),
  option_count integer not null check (option_count between 2 and 100),
  correct_index integer not null check (correct_index >= 0 and correct_index < option_count),
  award integer not null check (award between 1 and 1000000),
  closes_at timestamptz not null,
  primary key (session_id, question_index)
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
alter table classroom_fixture.questions enable row level security;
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

-- The adapter sends player, index and choice. Include the session too for
-- this prototype. Neither the score nor the answer key comes from a client.
-- A duplicate is submission confirmation only, matching the existing UI.
-- Use the separate, owner-bound read to recover the original feedback.
create function public.classroom_submit_v2(p_session_id uuid, p_player_id uuid, p_index integer, p_choice integer)
returns table(is_correct boolean, correct_index integer, points integer)
language plpgsql security definer set search_path = pg_catalog, pg_temp as $$
declare
  question classroom_fixture.questions%rowtype;
begin
  -- Hold the active question stable while saving, without serialising all
  -- students on one room. Only this player's score row needs an update lock.
  select q.* into question
    from classroom_fixture.rooms r
    join classroom_fixture.players p using (session_id)
    join classroom_fixture.questions q on q.session_id=r.session_id and q.question_index=r.current_index
    where r.session_id=p_session_id and p.player_id=p_player_id and p.owner_id=auth.uid()
      and r.status='active' and r.current_index=p_index
    for share of r,q for update of p;
  if not found or p_choice is null or p_choice < 0 or p_choice >= question.option_count
     or question.closes_at <= clock_timestamp() then
    raise exception 'Answer unavailable';
  end if;
  is_correct := p_choice = question.correct_index;
  correct_index := question.correct_index;
  points := case when is_correct then question.award else 0 end;
  insert into classroom_fixture.receipts(session_id,player_id,question_index,is_correct,correct_index,points)
    values (p_session_id,p_player_id,p_index,is_correct,correct_index,points)
    on conflict (session_id,player_id,question_index) do nothing;
  if not found then raise exception 'Already answered'; end if;
  update classroom_fixture.players p set score=p.score+points
    where p.session_id=p_session_id and p.player_id=p_player_id and p.owner_id=auth.uid();
  if not found then raise exception 'Answer unavailable'; end if;
  return next;
end $$;
revoke all on function public.classroom_submit_v2(uuid,uuid,integer,integer) from public, anon;
grant execute on function public.classroom_submit_v2(uuid,uuid,integer,integer) to authenticated;
