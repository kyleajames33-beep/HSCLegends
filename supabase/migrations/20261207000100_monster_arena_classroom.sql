begin;

create table legends_private.monster_arena_rooms (
  id uuid primary key default gen_random_uuid(),
  host_id uuid not null references auth.users(id) on delete cascade,
  code text not null unique default upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 8)),
  created_at timestamptz not null default now(),
  expires_at timestamptz not null default now() + interval '2 hours',
  started_at timestamptz,
  closed_at timestamptz
);
create index monster_arena_rooms_host_idx on legends_private.monster_arena_rooms(host_id, created_at desc);

create table legends_private.monster_arena_players (
  ticket uuid primary key,
  room_id uuid not null references legends_private.monster_arena_rooms(id) on delete cascade,
  alias text not null,
  cleared boolean,
  wave int,
  defeated int,
  seconds int,
  finished_at timestamptz
);
create index monster_arena_players_room_idx on legends_private.monster_arena_players(room_id);

alter table legends_private.monster_arena_rooms enable row level security;
alter table legends_private.monster_arena_players enable row level security;
revoke all on legends_private.monster_arena_rooms, legends_private.monster_arena_players from public, anon, authenticated;

create function public.monster_class_host(p_action text)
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
  return jsonb_build_object('code', v_room.code, 'started', v_room.started_at is not null, 'players', v_players);
end $$;

create function public.monster_class_status(p_ticket uuid)
returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('alias', p.alias, 'code', r.code,
    'phase', case when r.closed_at is not null or r.expires_at <= now() then 'closed'
      when p.finished_at is not null then 'finished' when r.started_at is not null then 'playing' else 'lobby' end,
    'result', case when p.finished_at is null then null else
      jsonb_build_object('won', p.cleared, 'wave', p.wave, 'defeated', p.defeated, 'seconds', p.seconds) end)
  from legends_private.monster_arena_players p join legends_private.monster_arena_rooms r on r.id = p.room_id
  where p.ticket = p_ticket
$$;

create function public.monster_class_join(p_code text, p_alias text, p_ticket uuid)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  v_room legends_private.monster_arena_rooms;
  v_alias text := btrim(p_alias);
  v_existing jsonb;
begin
  if p_ticket is null or v_alias is null or v_alias !~ '^[[:alnum:] _-]{2,24}$' then
    raise exception 'use a 2 to 24 character nickname';
  end if;
  select * into v_room from legends_private.monster_arena_rooms
    where code = upper(btrim(p_code)) and expires_at > now() and closed_at is null for update;
  if not found then raise exception 'classroom room unavailable'; end if;
  v_existing := public.monster_class_status(p_ticket);
  if v_existing is not null then
    if v_existing->>'code' <> v_room.code or v_existing->>'alias' <> v_alias then
      raise exception 'player ticket already in use';
    end if;
    return v_existing;
  end if;
  if v_room.started_at is not null then raise exception 'the round has started'; end if;
  if (select count(*) from legends_private.monster_arena_players where room_id = v_room.id) >= 100 then
    raise exception 'classroom room is full';
  end if;
  if exists (select 1 from legends_private.monster_arena_players
      where room_id = v_room.id and lower(alias) = lower(v_alias)) then
    raise exception 'nickname is already in use';
  end if;
  insert into legends_private.monster_arena_players(ticket, room_id, alias) values (p_ticket, v_room.id, v_alias);
  return public.monster_class_status(p_ticket);
end $$;

-- The classroom results are self-reported by each local game. These values
-- are for the host display and are never used as progression or award evidence.
create function public.monster_class_finish(p_ticket uuid, p_won boolean, p_wave int, p_defeated int, p_seconds int)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  v_player legends_private.monster_arena_players;
  v_room legends_private.monster_arena_rooms;
  v_room_id uuid;
begin
  select room_id into v_room_id from legends_private.monster_arena_players where ticket = p_ticket;
  if not found then raise exception 'player ticket unavailable'; end if;
  select * into strict v_room from legends_private.monster_arena_rooms where id = v_room_id for share;
  select * into strict v_player from legends_private.monster_arena_players where ticket = p_ticket for update;
  if v_player.finished_at is not null then return public.monster_class_status(p_ticket); end if;
  if v_room.started_at is null or v_room.closed_at is not null or v_room.expires_at <= now() then
    raise exception 'classroom round unavailable';
  end if;
  if p_won is null or p_wave is null or p_wave not between 1 and 4 or (p_won and p_wave <> 4)
    or p_defeated is null or p_defeated not between 0 and 84 or (p_won and p_defeated <> 84)
    or p_seconds is null or p_seconds not between 0 and 330 then raise exception 'invalid run result';
  end if;
  update legends_private.monster_arena_players set
    cleared = p_won, wave = p_wave, defeated = p_defeated, seconds = p_seconds, finished_at = now()
    where ticket = p_ticket;
  return public.monster_class_status(p_ticket);
end $$;

revoke all on function public.monster_class_host(text), public.monster_class_status(uuid),
  public.monster_class_join(text,text,uuid), public.monster_class_finish(uuid,boolean,int,int,int)
  from public, anon, authenticated;
grant execute on function public.monster_class_host(text) to authenticated;
grant execute on function public.monster_class_status(uuid), public.monster_class_join(text,text,uuid),
  public.monster_class_finish(uuid,boolean,int,int,int) to anon, authenticated;
commit;
