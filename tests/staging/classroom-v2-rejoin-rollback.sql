-- Manual rehearsal for HSC Legends Staging ONLY. Never apply as a migration.
-- Run the entire file as one transaction on the isolated Classroom V2 staging database.
-- Identities are synthetic JWT subject claims. No active accounts are used.
-- This checks RPC and SQL behaviour only. It does not check the legacy app or Auth.
begin;
do $proof$
declare
 host_ uuid:=gen_random_uuid(); a_ uuid:=gen_random_uuid(); b_ uuid:=gen_random_uuid();
 create_ record; code_ text; one_ record; two_ record; again_ record;
 before_ jsonb; after_ jsonb; other_ jsonb; q_ uuid; award_ record; retry_ record;
 payload_ jsonb:='[{"stem":"Synthetic staging check","options":["A","B"],"correct_index":1,"content_revision":"desk-20261218"}]';
begin
 if to_regclass('public.game_sessions') is not null
    or to_regclass('public.game_players') is not null
    or to_regclass('public.game_answers') is not null then
   raise exception 'Refusing to run on a legacy classroom database';
 end if;
 insert into classroom_v2_private.hosts(actor) values(host_);
 set local role authenticated;
 perform set_config('request.jwt.claim.sub',a_::text,true);
 begin
   perform public.classroom_v2_create(gen_random_uuid(),payload_,30::smallint);
   raise exception 'non-host created room';
 exception when insufficient_privilege then if sqlerrm <> 'FORBIDDEN' then raise; end if;
 end;
 perform set_config('request.jwt.claim.sub',host_::text,true);
 select * into strict create_ from public.classroom_v2_create(gen_random_uuid(),payload_,30::smallint);
 reset role;
 select short_code into strict code_ from classroom_v2_private.rooms where id=create_.room_id;
 set local role authenticated;
 perform set_config('request.jwt.claim.sub',a_::text,true);
 select * into strict one_ from public.classroom_v2_game_join(code_,'Sample One');
 perform set_config('request.jwt.claim.sub',b_::text,true);
 select * into strict two_ from public.classroom_v2_game_join(code_,'Sample Two');
 perform set_config('request.jwt.claim.sub',host_::text,true);
 if public.classroom_v2_start(create_.room_id,create_.room_version) is not true then raise exception 'start failed'; end if;
 perform set_config('request.jwt.claim.sub',a_::text,true);
 before_:=public.classroom_v2_game_player(create_.room_id,one_.player_id);
 q_:=(before_#>>'{question,id}')::uuid;
 if q_ is null or before_->>'receipt' is not null or before_::text like '%correct_index%' then raise exception 'invalid before state'; end if;
 select * into strict award_ from public.classroom_v2_answer(create_.room_id,one_.player_id,q_,1::smallint);
 select * into strict retry_ from public.classroom_v2_answer(create_.room_id,one_.player_id,q_,0::smallint);
 if retry_.receipt_id is distinct from award_.receipt_id or retry_.accepted_choice is distinct from 1 or retry_.score is distinct from award_.score or award_.score is null or award_.score<500 then raise exception 'replay mismatch'; end if;
 perform set_config('request.jwt.claim.sub',b_::text,true);
 other_:=public.classroom_v2_game_player(create_.room_id,two_.player_id);
 if other_->>'receipt' is not null or other_::text like '%correct_index%' then raise exception 'other state mismatch'; end if;
 begin
   perform public.classroom_v2_game_player(create_.room_id,one_.player_id);
   raise exception 'unexpected foreign receipt';
 exception when insufficient_privilege then if sqlerrm <> 'FORBIDDEN' then raise; end if;
 end;
 perform set_config('request.jwt.claim.sub',a_::text,true);
 select * into strict again_ from public.classroom_v2_game_join(code_,'Sample One');
 after_:=public.classroom_v2_game_player(create_.room_id,again_.player_id);
 if one_.player_id is distinct from again_.player_id or after_#>>'{receipt,choice}' is distinct from '1' or after_#>>'{receipt,correct}' is distinct from 'true' or (after_->>'score')::int is distinct from award_.score then raise exception 'recovery mismatch'; end if;
 reset role;
 if (select count(*) from classroom_v2_private.receipts where room_id=create_.room_id)<>1 then raise exception 'receipt count'; end if;
 if (select count(*) from classroom_v2_private.players where room_id=create_.room_id)<>2 then raise exception 'participant count'; end if;
 perform set_config('desk.proof','PASS teacher admission, join, answer, changed retry, privacy, rejoin, one score and one receipt',true);
end $proof$;
select current_setting('desk.proof') as evidence;
rollback;
