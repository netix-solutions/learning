-- Friends: shared token wallet, paid once, three at a time, isolation. Everything rolls back.
begin;
insert into auth.users(id,email,raw_user_meta_data) values
('00000000-0000-4000-8000-000000006001','friend-test@example.invalid','{"role":"student","grade":"K","display_name":"Friend Test","avatar":"fox"}'),
('00000000-0000-4000-8000-000000006002','friend-other@example.invalid','{"role":"student","grade":"5","display_name":"Other Child"}');
-- Enough lessons for a wallet, whatever one right answer is worth.
insert into attempts(student_id,question_id,subject_id,selected_index,is_correct,xp_earned)
select '00000000-0000-4000-8000-000000006001',q.id,q.subject_id,0,true,0 from (select * from questions where grade='K' limit 1) q cross join generate_series(1,40);
insert into shop_items(id,kind,slug,name,image_url,price,token_price) values
('00000000-0000-4000-8000-000000006011','friend','test-f1','F1','/images/avatars/fox.webp',1000000,10),
('00000000-0000-4000-8000-000000006012','friend','friend-test-f2','F2','/images/avatars/f2.webp',1000000,10),
('00000000-0000-4000-8000-000000006013','avatar','test-f3','F3','/shop/test-f3.png',100,10),
('00000000-0000-4000-8000-000000006014','avatar','test-f4','F4','/shop/test-f4.png',100,10),
('00000000-0000-4000-8000-000000006015','friend','test-f5','F5','/images/avatars/f5.webp',1000000,10);
set local role authenticated;
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-000000006001',true);
do $$declare s jsonb; a uuid:='00000000-0000-4000-8000-000000006011'; b uuid:='00000000-0000-4000-8000-000000006012'; c uuid:='00000000-0000-4000-8000-000000006013'; d uuid:='00000000-0000-4000-8000-000000006014'; e uuid:='00000000-0000-4000-8000-000000006015';begin
 s:=get_my_friends();
 if (s->>'balance')::int<>40 or s->'along'<>'[]' then raise exception 'Starting state wrong: %',s->'along';end if;
 s:=invite_friend(a);
 if (s->>'balance')::int<>30 or s->'along'<>jsonb_build_array(a) or not s->'catalog'@>jsonb_build_array(jsonb_build_object('id',a,'owned',true)) then raise exception 'Adding a friend failed';end if;
 s:=invite_friend(a);
 if (s->>'balance')::int<>30 or jsonb_array_length(s->'along')<>1 then raise exception 'Retry charged twice';end if;
 if (get_my_train()->>'balance')::int<>30 or get_my_train()->>'originalAvatar'<>'fox' or get_my_train()->'characterCatalog'@>jsonb_build_array(jsonb_build_object('id',a)) then raise exception 'A friend leaked into the toy shop';end if;
 -- A toy bought to play as comes along for free, and the other way around.
 perform buy_character(c);
 s:=invite_friend(c);
 if (s->>'balance')::int<>20 or s->'along'<>jsonb_build_array(a,c) then raise exception 'An owned toy was charged again';end if;
 s:=invite_friend(d);
 perform buy_character(d);
 if (get_my_friends()->>'balance')::int<>10 then raise exception 'A friend from the shop was charged again';end if;
 s:=invite_friend(b);
 if (s->>'balance')::int<>0 or s->'along'<>jsonb_build_array(c,d,b) then raise exception 'The fourth friend should send the first one home: %',s->'along';end if;
 begin perform invite_friend(e);raise exception 'TEST FAIL: overspend';exception when raise_exception then if SQLERRM like 'TEST FAIL:%' then raise;end if;end;
 s:=rest_friend(d);
 if s->'along'<>jsonb_build_array(c,b) or not s->'catalog'@>jsonb_build_array(jsonb_build_object('id',d,'owned',true)) then raise exception 'Resting lost a friend';end if;
 s:=invite_friend(d);
 if (s->>'balance')::int<>0 or s->'along'<>jsonb_build_array(c,b,d) then raise exception 'Coming back was charged';end if;
 begin perform invite_friend(null);raise exception 'TEST FAIL: null friend';exception when raise_exception then if SQLERRM like 'TEST FAIL:%' then raise;end if;end;
 begin perform buy_character(b);raise exception 'TEST FAIL: became a friend item';exception when raise_exception then if SQLERRM like 'TEST FAIL:%' then raise;end if;end;
 -- Being a toy: free once owned, kept by its short id when it is one of the old free ones.
 s:=become_toy(c);
 if (s->>'balance')::int<>0 or (select avatar from profiles where id=auth.uid())<>'/shop/test-f3.png' or get_my_train()->>'originalAvatar'<>'fox' then raise exception 'Becoming an owned toy failed';end if;
 perform become_toy(b);
 if (select avatar from profiles where id=auth.uid())<>'test-f2' or get_my_train()->>'originalAvatar'<>'test-f2' then raise exception 'Short id not kept';end if;
 begin perform become_toy(e);raise exception 'TEST FAIL: became an unpaid toy';exception when raise_exception then if SQLERRM like 'TEST FAIL:%' then raise;end if;end;
 begin perform own_toy(auth.uid(),e);raise exception 'TEST FAIL: internal function open';exception when insufficient_privilege then null;end;
 begin insert into friends_along values(auth.uid(),e);raise exception 'TEST FAIL: browser wrote friends';exception when insufficient_privilege then null;end;
 if (select count(*) from friends_along)<>3 then raise exception 'Own friends not readable';end if;
end $$;
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-000000006002',true);
do $$begin
 if (select count(*) from friends_along)<>0 or get_my_friends()->'along'<>'[]' then raise exception 'Friends of another child are visible';end if;
end $$;
reset role;
set local role anon;
do $$begin perform get_my_friends();raise exception 'TEST FAIL: signed out';exception when insufficient_privilege then null;end $$;
rollback;
