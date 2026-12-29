-- Wizard World: tokens, paid once, looks, books and chests, isolation. Everything rolls back.
begin;
insert into auth.users(id,email,raw_user_meta_data) values
('00000000-0000-4000-8000-000000007101','wizard-test@example.invalid','{"role":"student","grade":"K","display_name":"Wizard Test","avatar":"fox"}'),
('00000000-0000-4000-8000-000000007102','wizard-other@example.invalid','{"role":"student","grade":"5","display_name":"Other Child"}');
insert into attempts(student_id,question_id,subject_id,selected_index,is_correct,xp_earned)
select '00000000-0000-4000-8000-000000007101',q.id,q.subject_id,0,true,0 from (select * from questions where grade='K' limit 1) q cross join generate_series(1,45);
set local role authenticated;
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-000000007101',true);
do $$declare s jsonb; start int; plain jsonb:='{"robe":"red","hat":"none","wand":"twig","broom":"straw"}';begin
 s:=get_my_wizard(); start:=(s->>'balance')::int;
 if start<>45 or s->'owned'<>'[]' or s->'opened'<>'[]' or s->'look'<>'null' then raise exception 'Starting state wrong: %',s;end if;
 s:=buy_magic('spell-frost'); s:=buy_magic('spell-frost');
 if (s->>'balance')::int<>start-25 or s->'owned'<>'["spell-frost"]' then raise exception 'Spell wrong or charged twice: %',s;end if;
 begin perform buy_magic('spell-dragon');raise exception 'TEST FAIL: overspend';exception when raise_exception then if SQLERRM like 'TEST FAIL:%' then raise;end if;end;
 begin perform buy_magic('spell-moon');raise exception 'TEST FAIL: bought a secret spell';exception when raise_exception then if SQLERRM like 'TEST FAIL:%' then raise;end if;end;
 begin perform buy_magic(null);raise exception 'TEST FAIL: null thing';exception when raise_exception then if SQLERRM like 'TEST FAIL:%' then raise;end if;end;
 s:=set_wizard_look(plain);
 if s->'look'<>plain then raise exception 'Free look not kept: %',s;end if;
 begin perform set_wizard_look(plain||'{"hat":"star"}');raise exception 'TEST FAIL: wore an unpaid hat';exception when raise_exception then if SQLERRM like 'TEST FAIL:%' then raise;end if;end;
 begin perform set_wizard_look('{"robe":"red"}');raise exception 'TEST FAIL: half a look';exception when raise_exception then if SQLERRM like 'TEST FAIL:%' then raise;end if;end;
 begin perform set_wizard_look(null);raise exception 'TEST FAIL: null look';exception when raise_exception then if SQLERRM like 'TEST FAIL:%' then raise;end if;end;
 s:=buy_magic('hat-star'); s:=set_wizard_look(plain||'{"hat":"star","extra":"x"}');
 if s->'look'<>plain||'{"hat":"star"}' or (s->>'balance')::int<>5 then raise exception 'Bought hat not worn: %',s;end if;
 perform open_wizard_treasure('book-moon'); perform open_wizard_treasure('chest-maze'); s:=open_wizard_treasure('book-moon');
 if s->'opened'<>'["book-moon","chest-maze"]' or (s->>'balance')::int<>5 or s->'look'->>'hat'<>'star' then raise exception 'Treasures wrong: %',s;end if;
 begin perform open_wizard_treasure('chest-nowhere');raise exception 'TEST FAIL: no such chest';exception when raise_exception then if SQLERRM like 'TEST FAIL:%' then raise;end if;end;
 begin perform open_wizard_treasure(null);raise exception 'TEST FAIL: null chest';exception when raise_exception then if SQLERRM like 'TEST FAIL:%' then raise;end if;end;
 -- The shared wallet and the other shops.
 if (get_my_train()->>'balance')::int<>5 or get_my_race_car()->'owned'<>'[]' or get_my_friends()::text like '%magic-%' or get_my_friends()::text like '%Frost spell%' or get_my_train()::text like '%Frost spell%' then raise exception 'Magic leaked into another shop';end if;
 begin update wizards set opened='{}';raise exception 'TEST FAIL: browser wrote a wizard';exception when insufficient_privilege then null;end;
 if (select count(*) from wizards)<>1 then raise exception 'Own wizard not readable';end if;
end $$;
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-000000007102',true);
do $$begin
 if (select count(*) from wizards)<>0 or get_my_wizard()->'owned'<>'[]' or get_my_wizard()->'opened'<>'[]' then raise exception 'Wizard of another child is visible';end if;
end $$;
reset role;
set local role anon;
do $$begin perform get_my_wizard();raise exception 'TEST FAIL: signed out';exception when insufficient_privilege then null;end $$;
rollback;
