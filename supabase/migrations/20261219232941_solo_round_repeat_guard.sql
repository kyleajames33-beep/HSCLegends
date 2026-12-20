-- Applied to the live project on 20 December 2026. Follows the review of #13.
-- Replaces record_solo_round from 20261219231142 with two changes: repeated
-- all-wrong rounds stop paying, and a question with no exclusion flag is accepted.
-- p_answers, in the order answered:
--   quick, daily, tycoon  [{"q": id, "c": option index, "x": true if Double Sparks}]
--   match, type           [{"q": id, "ok": right first time}]
create or replace function public.record_solo_round(
  p_round uuid, p_mode text, p_subject text, p_year smallint, p_answers jsonb, p_mistakes int default 0)
returns table(counted boolean, correct int, xp_awarded int, sparks_awarded int,
              total_xp bigint, streak int, streak_event text)
language plpgsql security definer set search_path = pg_catalog, pg_temp as $$
#variable_conflict use_column
declare
  v_uid uuid := auth.uid();
  v_day date := (now() at time zone 'Australia/Sydney')::date;
  v_max int; v_n int; v_found int; v_correct int; v_fresh int; v_run int := 0; v_bonus int := 0; v_doubles int := 0;
  v_xp int := 0; v_sparks int := 0; v_xp_today int; v_sparks_today int; v_last timestamptz;
  v_counted boolean := true; v_streak int := 0; v_event text := 'already'; v_total bigint; v_json jsonb; v_marks jsonb; v_paid text[]; r record;
begin
  if v_uid is null then raise exception 'Sign in to save your progress'; end if;
  if p_round is null then raise exception 'Missing round'; end if;
  if p_subject is null or p_subject not in
     ('biology','chemistry','physics','maths-standard','maths-advanced','maths-ext1')
     or p_year is null or p_year not in (11, 12) then raise exception 'Unknown course'; end if;
  v_max := case p_mode when 'quick' then 10 when 'daily' then 10 when 'match' then 5
                       when 'type' then 8 when 'tycoon' then 200 end;
  if v_max is null then raise exception 'Unknown game'; end if;
  if p_answers is null or jsonb_typeof(p_answers) <> 'array' then raise exception 'Missing answers'; end if;
  v_n := jsonb_array_length(p_answers);
  if v_n < 1 or v_n > v_max then raise exception 'Unexpected number of answers'; end if;

  -- One learner's rounds are handled one at a time. A repeat returns its first result.
  perform pg_advisory_xact_lock(hashtextextended('solo_round:' || v_uid::text, 0));
  select s.result into v_json from private.solo_rounds s where s.user_id = v_uid and s.round_id = p_round;
  if found then
    return query select (v_json->>'counted')::boolean, (v_json->>'correct')::int, (v_json->>'xp')::int,
      (v_json->>'sparks')::int, (v_json->>'total_xp')::bigint, (v_json->>'streak')::int, v_json->>'event';
    return;
  end if;
  select max(s.created_at) into v_last from private.solo_rounds s where s.user_id = v_uid;
  if v_last > clock_timestamp() - make_interval(secs => least(60, greatest(8, v_n))) then
    raise exception 'That round finished too quickly to save. Please wait a moment and try again.';
  end if;

  -- One mark per question, at its first appearance.
  select jsonb_agg(to_jsonb(d) order by d.pos), count(*)::int, count(*) filter (where d.ok)::int
    into v_marks, v_found, v_correct
    from (select distinct on (qs.id) a.pos, qs.id as q, a.v->'x' is not distinct from 'true'::jsonb as dbl,
                 case when p_mode in ('match', 'type') then a.v->'ok' is not distinct from 'true'::jsonb
                      else coalesce(a.v->>'c' = qs.correct_index::text, false) end as ok
            from jsonb_array_elements(p_answers) with ordinality a(v, pos)
            join public.questions qs on qs.id = a.v->>'q' and qs.subject = p_subject and qs.excluded is not true
           order by qs.id, a.pos) d;
  if v_found = 0 or (p_mode <> 'tycoon' and v_found <> v_n) then raise exception 'Unknown or repeated question'; end if;

  if p_mode = 'daily' then
    insert into public.daily_quiz_results(user_id, subject, year, day, week_key, correct, total, score)
    values (v_uid, p_subject, p_year, v_day, to_char(v_day, 'IYYY-IW'), v_correct, v_n, v_correct * 100)
    on conflict (user_id, subject, year, day) do nothing;
    v_counted := found;
  end if;

  if v_counted then
    with paid as (
      insert into private.solo_paid_questions(user_id, day, question_id)
      select v_uid, v_day, m->>'q' from jsonb_array_elements(v_marks) m where (m->>'ok')::boolean
      on conflict do nothing returning question_id)
    select coalesce(array_agg(question_id), '{}') into v_paid from paid;
    v_fresh := cardinality(v_paid);

    for r in select (m->>'ok')::boolean ok, (m->>'dbl')::boolean dbl, m->>'q' = any(v_paid) fresh
               from jsonb_array_elements(v_marks) with ordinality x(m, n) order by x.n loop
      v_run := case when r.ok then v_run + 1 else 0 end;
      if r.fresh and v_run >= 3 then v_bonus := v_bonus + 1; end if;
      if r.fresh and r.dbl then v_doubles := v_doubles + 1; end if;
    end loop;

    if p_mode in ('quick', 'daily') then
      v_xp := v_fresh * 10;
      v_sparks := v_fresh * 2 + 5 + v_bonus + 2 * least(v_doubles, v_n / 3);
    elsif p_mode = 'type' then v_sparks := v_fresh * 3 + 5;
    elsif p_mode = 'match' then
      v_sparks := greatest(5, 20 - greatest(coalesce(p_mistakes, 0), v_n - v_correct, 0));
    elsif v_fresh > 0 then v_sparks := v_fresh * 2 + 5; end if;
    -- Replaying questions already paid today earns nothing.
    if v_fresh = 0 and v_correct > 0 then v_sparks := 0; end if;
    -- An all-wrong round earns its small base reward once a day, not every time.
    if v_correct = 0 and exists (select 1 from private.solo_rounds s where s.user_id = v_uid
        and s.day = v_day and s.sparks > 0 and (s.result->>'correct')::int = 0) then v_sparks := 0; end if;

    select coalesce(sum(s.xp), 0)::int, coalesce(sum(s.sparks), 0)::int into v_xp_today, v_sparks_today
      from private.solo_rounds s where s.user_id = v_uid and s.day = v_day;
    v_xp := greatest(0, least(v_xp, 500 - v_xp_today));
    v_sparks := greatest(0, least(v_sparks, 250 - v_sparks_today));

    insert into public.user_stats(user_id, total_xp, coins) values (v_uid, 0, 0) on conflict (user_id) do nothing;
    if v_xp > 0 then
      insert into public.xp_events(user_id, reason_key, amount, kind, subject)
      values (v_uid, case p_mode when 'daily' then 'daily_quiz:' else 'quick_game:' end || p_round, v_xp, 'xp', p_subject);
      update public.user_stats s set total_xp = s.total_xp + v_xp, updated_at = now() where s.user_id = v_uid;
    end if;
    if v_sparks > 0 then
      perform public.credit_coins(v_sparks,
        case p_mode when 'quick' then 'quick_game' when 'daily' then 'quick_game' when 'type' then 'type_game' else p_mode end,
        jsonb_build_object('round', p_round));
    end if;
    if p_mode in ('quick', 'daily') then
      select a.o_streak, a.o_event into v_streak, v_event from public._advance_streak(v_uid) a;
      perform public.apply_boss_damage(v_uid, p_subject, v_fresh);
    end if;
    if p_mode = 'daily' then perform private.bump_quest(v_uid, 'daily_quiz'); end if;
  end if;

  if p_mode not in ('quick', 'daily') or not v_counted then
    select s.current into v_streak from public.streaks s where s.user_id = v_uid;
    v_event := 'already';
  end if;
  select s.total_xp into v_total from public.user_stats s where s.user_id = v_uid;
  v_json := jsonb_build_object('counted', v_counted, 'correct', v_correct, 'xp', v_xp, 'sparks', v_sparks,
    'total_xp', coalesce(v_total, 0), 'streak', coalesce(v_streak, 0), 'event', v_event);
  insert into private.solo_rounds(user_id, round_id, mode, day, xp, sparks, result)
  values (v_uid, p_round, p_mode, v_day, v_xp, v_sparks, v_json);
  return query select v_counted, v_correct, v_xp, v_sparks, coalesce(v_total, 0), coalesce(v_streak, 0), v_event;
end $$;
revoke all on function public.record_solo_round(uuid, text, text, smallint, jsonb, int) from public, anon;
grant execute on function public.record_solo_round(uuid, text, text, smallint, jsonb, int) to authenticated;
