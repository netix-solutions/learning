-- Race car: tokens, steps in order, paid once, looks, cups, isolation. Everything rolls back.
begin;
insert into auth.users(id,email,raw_user_meta_data) values
('00000000-0000-4000-8000-000000007001','race-test@example.invalid','{"role":"student","grade":"K","display_name":"Race Test","avatar":"fox"}'),
('00000000-0000-4000-8000-000000007002','race-other@example.invalid','{"role":"student","grade":"5","display_name":"Other Child"}');
insert into attempts(student_id,question_id,subject_id,selected_index,is_correct,xp_earned)
select '00000000-0000-4000-8000-000000007001',q.id,q.subject_id,0,true,0 from (select * from questions where grade='K' limit 1) q cross join generate_series(1,65);
set local role authenticated;
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-000000007001',true);
do $$declare s jsonb; start int; plain jsonb:='{"body":"roadster","paint":"blue","stripe":"none","wheels":"steel","wing":"none"}';begin
 s:=get_my_race_car(); start:=(s->>'balance')::int;
 if start<>65 or s->'owned'<>'[]' or s->>'cup'<>'0' or s->'look'<>'null' then raise exception 'Starting state wrong: %',s;end if;
 begin perform buy_race_part('engine-2');raise exception 'TEST FAIL: skipped a step';exception when raise_exception then if SQLERRM like 'TEST FAIL:%' then raise;end if;end;
 s:=buy_race_part('engine-1'); s:=buy_race_part('engine-1');
 if (s->>'balance')::int<>start-15 or s->'owned'<>'["engine-1"]' then raise exception 'Engine wrong or charged twice: %',s;end if;
 s:=buy_race_part('engine-2');
 if (s->>'balance')::int<>start-45 then raise exception 'Second step wrong: %',s;end if;
 begin perform buy_race_part('engine-3');raise exception 'TEST FAIL: overspend';exception when raise_exception then if SQLERRM like 'TEST FAIL:%' then raise;end if;end;
 begin perform buy_race_part('nothing');raise exception 'TEST FAIL: no such part';exception when raise_exception then if SQLERRM like 'TEST FAIL:%' then raise;end if;end;
 begin perform buy_race_part(null);raise exception 'TEST FAIL: null part';exception when raise_exception then if SQLERRM like 'TEST FAIL:%' then raise;end if;end;
 s:=set_race_look(plain);
 if s->'look'<>plain then raise exception 'Free look not kept: %',s;end if;
 begin perform set_race_look(plain||'{"stripe":"star"}');raise exception 'TEST FAIL: wore an unpaid part';exception when raise_exception then if SQLERRM like 'TEST FAIL:%' then raise;end if;end;
 begin perform set_race_look('{"paint":"blue"}');raise exception 'TEST FAIL: half a car';exception when raise_exception then if SQLERRM like 'TEST FAIL:%' then raise;end if;end;
 begin perform set_race_look(null);raise exception 'TEST FAIL: null look';exception when raise_exception then if SQLERRM like 'TEST FAIL:%' then raise;end if;end;
 begin perform set_race_look(plain||'{"paint":"green"}');raise exception 'TEST FAIL: wore an unpaid color';exception when raise_exception then if SQLERRM like 'TEST FAIL:%' then raise;end if;end;
 s:=buy_race_part('stripe-star'); s:=set_race_look(plain||'{"stripe":"star","extra":"x"}');
 if s->'look'<>plain||'{"stripe":"star"}' or (s->>'balance')::int<>0 then raise exception 'Bought part not worn: %',s;end if;
 begin perform win_race_cup(2);raise exception 'TEST FAIL: skipped a cup';exception when raise_exception then if SQLERRM like 'TEST FAIL:%' then raise;end if;end;
 perform win_race_cup(1); perform win_race_cup(2); s:=win_race_cup(1);
 if s->>'cup'<>'2' or (s->>'balance')::int<>0 then raise exception 'Cups wrong: %',s;end if;
 -- The shared wallet and the toy shop.
 if (get_my_train()->>'balance')::int<>0 or get_my_friends()::text like '%race-%' or get_my_friends()::text like '%Rocket car%' or get_my_train()::text like '%Rocket car%' then raise exception 'Race parts leaked into another shop';end if;
 begin update race_cars set cup=3;raise exception 'TEST FAIL: browser wrote a car';exception when insufficient_privilege then null;end;
 if (select count(*) from race_cars)<>1 then raise exception 'Own car not readable';end if;
end $$;
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-000000007002',true);
do $$begin
 if (select count(*) from race_cars)<>0 or get_my_race_car()->'owned'<>'[]' then raise exception 'Car of another child is visible';end if;
end $$;
reset role;
set local role anon;
do $$begin perform get_my_race_car();raise exception 'TEST FAIL: signed out';exception when insufficient_privilege then null;end $$;
rollback;
