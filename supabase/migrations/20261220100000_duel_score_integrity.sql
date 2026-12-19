-- NOT YET APPLIED to the live project.
--
-- 1. Only the server functions may write duels, answers and ratings. A signed-in
--    student could previously edit their own score, rating or the winner directly.
-- 2. A duel is decided only when both players have answered every question. Before,
--    a player who was still going was counted as finished with a score of zero.
-- 3. Answers outside the duel's questions, or after it is decided, are refused.
--
-- Legends uses only the functions, so it needs no app change. The older Duel page
-- on hscscience.com.au writes these tables itself and will no longer be able to.
-- It already cannot find an opponent, because students can read only their own profile.
drop policy if exists duel_answers_insert on public.duel_answers;
drop policy if exists duel_answers_update on public.duel_answers;
drop policy if exists duel_challenges_insert on public.duel_challenges;
drop policy if exists duel_challenges_delete on public.duel_challenges;
drop policy if exists duel_challenges_update_complete on public.duel_challenges;
drop policy if exists duel_challenges_update_opponent on public.duel_challenges;
drop policy if exists duel_elo_insert on public.duel_elo;
drop policy if exists duel_elo_update on public.duel_elo;
revoke insert, update, delete, truncate on public.duel_answers, public.duel_challenges, public.duel_elo
  from public, anon, authenticated;

-- A finished set has one entry for every question in the duel.
create or replace function public._duel_final_score(p_duel uuid, p_uid uuid)
returns int language sql stable security definer set search_path = pg_catalog, pg_temp as $$
  select da.score::int from public.duel_answers da join public.duel_challenges dc on dc.id = da.duel_id
   where da.duel_id = p_duel and da.user_id = p_uid
     and jsonb_array_length(da.answers) >= jsonb_array_length(dc.question_ids);
$$;
revoke all on function public._duel_final_score(uuid, uuid) from public, anon, authenticated;

create or replace function public._duel_try_resolve(p_duel uuid)
returns void language plpgsql security definer set search_path to 'public' as $function$
declare v_dc public.duel_challenges; a_s int; b_s int; ea numeric; eb numeric; expa numeric; ra numeric; rb numeric; da int; db int;
begin
  select * into v_dc from public.duel_challenges where id = p_duel for update;
  if v_dc.status = 'complete' or v_dc.opponent_id is null then return; end if;
  a_s := public._duel_final_score(p_duel, v_dc.challenger_id);
  b_s := public._duel_final_score(p_duel, v_dc.opponent_id);
  if a_s is null or b_s is null then return; end if;

  ra := case when a_s > b_s then 1 when a_s < b_s then 0 else 0.5 end;
  rb := 1 - ra;
  if v_dc.ranked then
    ea := coalesce((select elo from public.duel_elo where user_id=v_dc.challenger_id and subject=v_dc.subject and year_group=v_dc.year_group), 1200);
    eb := coalesce((select elo from public.duel_elo where user_id=v_dc.opponent_id and subject=v_dc.subject and year_group=v_dc.year_group), 1200);
    expa := 1.0 / (1.0 + power(10, (eb - ea) / 400.0));
    da := round(24 * (ra - expa)); db := round(24 * (rb - (1 - expa)));
    insert into public.duel_elo(user_id, subject, year_group, elo, wins, losses)
      values (v_dc.challenger_id, v_dc.subject, v_dc.year_group, ea + da, (ra=1)::int, (ra=0)::int)
      on conflict (user_id, subject, year_group) do update
        set elo = public.duel_elo.elo + da, wins = public.duel_elo.wins + (ra=1)::int, losses = public.duel_elo.losses + (ra=0)::int, updated_at = now();
    insert into public.duel_elo(user_id, subject, year_group, elo, wins, losses)
      values (v_dc.opponent_id, v_dc.subject, v_dc.year_group, eb + db, (rb=1)::int, (rb=0)::int)
      on conflict (user_id, subject, year_group) do update
        set elo = public.duel_elo.elo + db, wins = public.duel_elo.wins + (rb=1)::int, losses = public.duel_elo.losses + (rb=0)::int, updated_at = now();
  else da := 0; db := 0; end if;

  update public.duel_challenges
    set status = 'complete', chal_delta = da, opp_delta = db,
        winner_id = case when a_s > b_s then v_dc.challenger_id when b_s > a_s then v_dc.opponent_id else null end
    where id = p_duel;
end $function$;
revoke all on function public._duel_try_resolve(uuid) from public, anon, authenticated;

create or replace function public.duel_answer(p_duel uuid, p_index integer, p_choice smallint)
returns table(correct boolean, correct_index smallint)
language plpgsql security definer set search_path to 'public' as $function$
declare v_uid uuid := auth.uid(); v_dc public.duel_challenges; v_ci smallint; v_ok boolean; v_ans jsonb;
begin
  -- Locking the duel makes the two players' last answers take turns, so one of
  -- them always sees both sets finished.
  select * into v_dc from public.duel_challenges where id = p_duel for update;
  if v_uid is null or v_dc.id is null
     or v_uid not in (v_dc.challenger_id, coalesce(v_dc.opponent_id, v_dc.challenger_id)) then
    raise exception 'Not your duel'; end if;
  if v_dc.status not in ('pending', 'active') then raise exception 'This duel is finished'; end if;
  if p_index is null or p_index < 0 or p_index >= jsonb_array_length(v_dc.question_ids) then
    raise exception 'Unknown question'; end if;
  select q.correct_index into v_ci from public.questions q where q.id = v_dc.question_ids ->> p_index;
  v_ok := coalesce(p_choice = v_ci, false);

  insert into public.duel_answers(duel_id, user_id, answers, score)
  values (p_duel, v_uid, jsonb_build_array(jsonb_build_object('i', p_index, 'ok', v_ok)), 0)
  on conflict (duel_id, user_id) do update
    set answers = case when public.duel_answers.answers @> jsonb_build_array(jsonb_build_object('i', p_index))
                       then public.duel_answers.answers
                       else public.duel_answers.answers || jsonb_build_object('i', p_index, 'ok', v_ok) end
  returning answers into v_ans;

  if jsonb_array_length(v_ans) >= jsonb_array_length(v_dc.question_ids) then
    update public.duel_answers
      set score = (select count(*) from jsonb_array_elements(v_ans) e where (e->>'ok')::boolean), completed_at = now()
      where duel_id = p_duel and user_id = v_uid;
    perform public._duel_try_resolve(p_duel);
  end if;
  -- A repeat reports the first answer's mark, never a corrected one.
  select (e->>'ok')::boolean into v_ok from jsonb_array_elements(v_ans) e where (e->>'i')::int = p_index limit 1;
  return query select v_ok, v_ci;
end $function$;
revoke all on function public.duel_answer(uuid, integer, smallint) from public, anon;
grant execute on function public.duel_answer(uuid, integer, smallint) to authenticated;

create or replace function public.duel_result(p_duel uuid)
returns table(status text, my_score integer, opp_score integer, outcome text, my_elo integer, my_delta integer, opp_name text)
language plpgsql stable security definer set search_path to 'public' as $function$
declare v_uid uuid := auth.uid(); v_dc public.duel_challenges; v_opp uuid; v_my int; v_os int; v_am_chal boolean;
begin
  select * into v_dc from public.duel_challenges where id = p_duel;
  if v_uid is null or v_dc.id is null
     or v_uid not in (v_dc.challenger_id, coalesce(v_dc.opponent_id, v_dc.challenger_id)) then
    raise exception 'Not your duel'; end if;
  v_am_chal := (v_dc.challenger_id = v_uid);
  v_opp := case when v_am_chal then v_dc.opponent_id else v_dc.challenger_id end;
  select score into v_my from public.duel_answers where duel_id = p_duel and user_id = v_uid;
  v_os := public._duel_final_score(p_duel, v_opp);
  return query select
    v_dc.status,
    coalesce(v_my, 0),
    v_os,
    case when v_dc.status <> 'complete' then 'pending'
         when v_dc.winner_id is null then 'draw'
         when v_dc.winner_id = v_uid then 'win' else 'loss' end,
    coalesce((select elo from public.duel_elo where user_id=v_uid and subject=v_dc.subject and year_group=v_dc.year_group), 1200),
    case when v_am_chal then v_dc.chal_delta else v_dc.opp_delta end,
    (select coalesce(nullif(display_name,''), codename||'#'||lpad(handle_tag::text,4,'0'), nullif(name,''), 'Player')
     from public.user_profiles where user_id = v_opp);
end $function$;
revoke all on function public.duel_result(uuid) from public, anon;
grant execute on function public.duel_result(uuid) to authenticated;
