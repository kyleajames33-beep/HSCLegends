begin;

create table legends_private.monster_arena_answers (
  user_id uuid not null references auth.users(id) on delete cascade,
  question_id text not null references legends_private.specimen_questions(id),
  primary key (user_id, question_id)
);
alter table legends_private.monster_arena_answers enable row level security;
revoke all on legends_private.monster_arena_answers from public, anon, authenticated;

create function public.monster_arena_roster()
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  v_uid uuid := auth.uid();
  v_captured boolean;
  v_mastered text[];
begin
  if v_uid is null then raise exception 'auth required'; end if;
  select count(*) filter (where question_id = 'spec-rhizopus') > 0,
         coalesce(array_agg(question_id order by question_id)
           filter (where question_id <> 'spec-rhizopus'), '{}'::text[])
  into v_captured, v_mastered
  from legends_private.monster_arena_answers
  where user_id = v_uid;
  return jsonb_build_object('captured', v_captured, 'mastered', v_mastered,
                            'evolved', v_captured and cardinality(v_mastered) = 3);
end $$;

-- Combat runs locally. The durable reward is for the verified learning answer.
create function public.monster_arena_submit_answer(p_question_id text, p_answer_index int)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  v_uid uuid := auth.uid();
  v_question legends_private.specimen_questions;
  v_correct boolean;
begin
  if v_uid is null then raise exception 'auth required'; end if;
  if p_question_id is null or p_question_id not in (
    'spec-rhizopus', 'spec-fresh-bread', 'spec-strawberry-runner', 'spec-warming-field'
  ) then raise exception 'unknown arena question'; end if;
  select * into strict v_question from legends_private.specimen_questions where id = p_question_id;
  if p_answer_index is null or p_answer_index < 0 or p_answer_index >= v_question.option_count then
    raise exception 'invalid answer index';
  end if;
  if p_question_id <> 'spec-rhizopus' and not exists (
    select 1 from legends_private.monster_arena_answers
    where user_id = v_uid and question_id = 'spec-rhizopus'
  ) then raise exception 'capture Shellback before training'; end if;
  v_correct := p_answer_index = v_question.correct_index;
  if v_correct then
    insert into legends_private.monster_arena_answers values (v_uid, p_question_id) on conflict do nothing;
  end if;
  return public.monster_arena_roster() || jsonb_build_object('correct', v_correct);
end $$;

revoke all on function public.monster_arena_roster(), public.monster_arena_submit_answer(text, int) from public, anon;
grant execute on function public.monster_arena_roster(), public.monster_arena_submit_answer(text, int) to authenticated;
commit;
