begin;

alter table legends_private.monster_arena_rooms
  add column question_set text not null default 'reproduction' check (question_set in ('reproduction', 'equilibrium')),
  add column arena_map text not null default 'microscope' check (arena_map in ('microscope', 'thermal')),
  add column run_length text not null default 'full' check (run_length in ('quick', 'full'));

create or replace function public.monster_class_host(p_action text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  v_user uuid := auth.uid();
  v_room legends_private.monster_arena_rooms;
  v_players jsonb;
begin
  if v_user is null then raise exception 'auth required'; end if;
  if p_action is null or p_action not in ('read', 'create', 'start', 'close') then
    raise exception 'invalid host action';
  end if;

  -- Serialise host mutations, including two simultaneous room creates.
  if p_action <> 'read' then
    perform pg_advisory_xact_lock(hashtextextended(v_user::text, 57248));
  end if;
  select * into v_room from legends_private.monster_arena_rooms
    where host_id = v_user and closed_at is null and expires_at > now()
    order by created_at desc limit 1;
  if p_action = 'create' and v_room.id is null then
    delete from legends_private.monster_arena_rooms where expires_at < now() - interval '7 days';
    insert into legends_private.monster_arena_rooms(host_id) values (v_user) returning * into v_room;
  elsif v_room.id is not null and p_action = 'start' then
    update legends_private.monster_arena_rooms set started_at = coalesce(started_at, now())
      where id = v_room.id returning * into v_room;
  elsif v_room.id is not null and p_action = 'close' then
    update legends_private.monster_arena_rooms set closed_at = now() where id = v_room.id;
    return null;
  end if;
  if v_room.id is null then return null; end if;
  select coalesce(jsonb_agg(jsonb_build_object(
    'alias', p.alias, 'cleared', p.cleared, 'wave', p.wave,
    'defeated', p.defeated, 'seconds', p.seconds
  ) order by p.cleared desc nulls last, p.defeated desc nulls last,
             p.seconds asc nulls last, p.alias), '[]'::jsonb)
  into v_players from legends_private.monster_arena_players p where p.room_id = v_room.id;
  return jsonb_build_object('code', v_room.code, 'started', v_room.started_at is not null, 'players', v_players,
    'settings', jsonb_build_object('questionSet', v_room.question_set, 'map', v_room.arena_map, 'length', v_room.run_length));
end $$;

create or replace function public.monster_class_status(p_ticket uuid)
returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('alias', p.alias, 'code', r.code,
    'settings', jsonb_build_object('questionSet', r.question_set, 'map', r.arena_map, 'length', r.run_length),
    'phase', case when r.closed_at is not null or r.expires_at <= now() then 'closed'
      when p.finished_at is not null then 'finished' when r.started_at is not null then 'playing' else 'lobby' end,
    'result', case when p.finished_at is null then null else
      jsonb_build_object('won', p.cleared, 'wave', p.wave, 'defeated', p.defeated, 'seconds', p.seconds) end)
  from legends_private.monster_arena_players p join legends_private.monster_arena_rooms r on r.id = p.room_id
  where p.ticket = p_ticket
$$;

create function public.monster_class_setup(p_code text, p_question_set text, p_map text, p_length text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  v_user uuid := auth.uid();
  v_room legends_private.monster_arena_rooms;
begin
  if v_user is null then raise exception 'auth required'; end if;
  if p_question_set is null or p_question_set not in ('reproduction', 'equilibrium') or
    p_map is null or p_map not in ('microscope', 'thermal') or
    p_length is null or p_length not in ('quick', 'full') then
    raise exception 'invalid room settings';
  end if;

  perform pg_advisory_xact_lock(hashtextextended(v_user::text, 57248));
  select * into v_room from legends_private.monster_arena_rooms
    where host_id = v_user and closed_at is null and expires_at > now()
    order by created_at desc limit 1 for update;

  if p_code is null then
    -- A retried create returns the existing room and its original settings.
    if v_room.id is null then
      delete from legends_private.monster_arena_rooms where expires_at < now() - interval '7 days';
      insert into legends_private.monster_arena_rooms(host_id, question_set, arena_map, run_length)
        values (v_user, p_question_set, p_map, p_length);
    end if;
  else
    if v_room.id is null or v_room.code <> p_code then raise exception 'classroom room unavailable'; end if;
    if v_room.started_at is not null then raise exception 'settings lock when the round starts'; end if;
    update legends_private.monster_arena_rooms
      set question_set = p_question_set, arena_map = p_map, run_length = p_length
      where id = v_room.id;
  end if;
  return public.monster_class_host('read');
end $$;

create or replace function public.monster_class_finish(p_ticket uuid, p_won boolean, p_wave int, p_defeated int, p_seconds int)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  v_player legends_private.monster_arena_players;
  v_room legends_private.monster_arena_rooms;
  v_room_id uuid;
  v_total int;
  v_limit int;
begin
  select room_id into v_room_id from legends_private.monster_arena_players where ticket = p_ticket;
  if not found then raise exception 'player ticket unavailable'; end if;
  select * into strict v_room from legends_private.monster_arena_rooms where id = v_room_id for share;
  select * into strict v_player from legends_private.monster_arena_players where ticket = p_ticket for update;
  if v_player.finished_at is not null then return public.monster_class_status(p_ticket); end if;
  if v_room.started_at is null or v_room.closed_at is not null or v_room.expires_at <= now() then
    raise exception 'classroom round unavailable';
  end if;
  v_total := case v_room.run_length when 'quick' then 34 else 84 end;
  v_limit := case v_room.run_length when 'quick' then 180 else 330 end;
  if p_won is null or p_wave is null or p_wave not between 1 and 4 or (p_won and p_wave <> 4)
    or p_defeated is null or p_defeated not between 0 and v_total or (p_won and p_defeated <> v_total)
    or p_seconds is null or p_seconds not between 0 and v_limit then raise exception 'invalid run result';
  end if;
  update legends_private.monster_arena_players set
    cleared = p_won, wave = p_wave, defeated = p_defeated, seconds = p_seconds, finished_at = now()
    where ticket = p_ticket;
  return public.monster_class_status(p_ticket);
end $$;

revoke all on function public.monster_class_setup(text, text, text, text) from public, anon;
grant execute on function public.monster_class_setup(text, text, text, text) to authenticated;

commit;
