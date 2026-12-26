-- Character shop: shared token wallet, single ownership, wearing, isolation. Everything rolls back.
begin;
insert into auth.users(id,email,raw_user_meta_data) values
('00000000-0000-4000-8000-000000005001','character-test@example.invalid','{"role":"student","grade":"K","display_name":"Character Test","avatar":"owl"}'),
('00000000-0000-4000-8000-000000005002','character-other@example.invalid','{"role":"student","grade":"5","display_name":"Other Child"}');
insert into attempts(student_id,question_id,subject_id,selected_index,is_correct,xp_earned)
select '00000000-0000-4000-8000-000000005001',q.id,q.subject_id,0,false,0 from (select * from questions where grade='K' limit 1) q cross join generate_series(1,18);
-- Two test characters, so the numbers below never depend on the real catalogue.
insert into shop_items(id,kind,slug,name,image_url,price,token_price) values
('00000000-0000-4000-8000-000000005011','avatar','test-a','Test A','/shop/test-a.png',100,5),
('00000000-0000-4000-8000-000000005012','avatar','test-b','Test B','/shop/test-b.png',100,8),
('00000000-0000-4000-8000-000000005013','avatar','test-c','Test C','/shop/test-c.png',100,5);
set local role authenticated;
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-000000005001',true);
do $$declare s jsonb; a uuid:='00000000-0000-4000-8000-000000005011'; b uuid:='00000000-0000-4000-8000-000000005012'; c uuid:='00000000-0000-4000-8000-000000005013';begin
 s:=set_reward_theme('characters');
 if s->>'theme'<>'characters' or (s->>'balance')::int<>18 or s->>'originalAvatar'<>'owl' or s->>'wearing' is not null then raise exception 'Starting state wrong: %',s;end if;
 begin perform wear_character(a);raise exception 'TEST FAIL: wore an unowned character';exception when raise_exception then if SQLERRM like 'TEST FAIL:%' then raise;end if;end;
 s:=buy_character(a);
 if (s->>'balance')::int<>13 or s->>'wearing'<>a::text or (select avatar from profiles where id=auth.uid())<>'/shop/test-a.png' then raise exception 'Purchase wrong';end if;
 s:=buy_character(a);
 if (s->>'balance')::int<>13 or jsonb_array_length(s->'characters')<>1 then raise exception 'Retry charged twice';end if;
 s:=buy_dinosaur('triceratops','00000000-0000-4000-8000-000000005021');
 s:=buy_character(b);
 if (s->>'balance')::int<>0 or s->>'wearing'<>b::text then raise exception 'Shared wallet wrong';end if;
 begin perform buy_character(c);raise exception 'TEST FAIL: overspend';exception when raise_exception then if SQLERRM like 'TEST FAIL:%' then raise;end if;end;
 begin perform buy_dinosaur('triceratops','00000000-0000-4000-8000-000000005022');raise exception 'TEST FAIL: dinosaur overspend';exception when raise_exception then if SQLERRM like 'TEST FAIL:%' then raise;end if;end;
 s:=wear_character(a);
 if s->>'wearing'<>a::text or s->>'originalAvatar'<>'owl' then raise exception 'Switching wrong';end if;
 s:=wear_character(null);
 if s->>'wearing' is not null or (select avatar from profiles where id=auth.uid())<>'owl' or jsonb_array_length(s->'characters')<>2 or (s->>'balance')::int<>0 then raise exception 'Going back to the first picture failed';end if;
 begin perform buy_character(null);raise exception 'TEST FAIL: null character';exception when raise_exception then if SQLERRM like 'TEST FAIL:%' then raise;end if;end;
 begin update item_purchases set tokens_paid=0;exception when insufficient_privilege then null;end;
 if (get_my_train()->>'balance')::int<>0 then raise exception 'Browser changed the wallet';end if;
end $$;
reset role;
-- Retired characters stay with their owners and leave the shop for everyone else.
update shop_items set active=false where slug='test-a';
set local role authenticated;
do $$begin if not (get_my_train()->'characterCatalog') @> '[{"name":"Test A"}]' then raise exception 'Retired character lost by its owner';end if;end $$;
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-000000005002',true);
do $$declare s jsonb;begin
 s:=get_my_train();
 if (s->>'balance')::int<>0 or jsonb_array_length(s->'characters')<>0 or s->'characterCatalog' @> '[{"name":"Test A"}]' then raise exception 'Other child sees the wrong shop';end if;
 if exists(select 1 from item_purchases where student_id<>auth.uid()) then raise exception 'Purchases leak';end if;
 begin perform wear_character('00000000-0000-4000-8000-000000005012');raise exception 'TEST FAIL: wore another child''s character';exception when raise_exception then if SQLERRM like 'TEST FAIL:%' then raise;end if;end;
end $$;
reset role;
do $$begin if has_function_privilege('anon','public.buy_character(uuid)','execute') or has_function_privilege('anon','public.wear_character(uuid)','execute') then raise exception 'Signed-out visitors can call the shop';end if;end $$;
rollback;
