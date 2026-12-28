-- Rollback-only: checks that practice prefers unseen questions and mixes skills.
-- Needs the question bank and the fewer_repeat_questions migration. No real learner is used.
begin;
insert into auth.users(id,email,raw_user_meta_data) values
 ('00000000-0000-4000-8000-000000003501','repeat-test@example.invalid','{"role":"student","display_name":"Repeat Test","grade":"2"}');
insert into public.subjects(id,name,emoji,color,sort) values('repeat-test','Repeat Test','test','blue',998);
-- Two skills. "2.thin" has four questions at level 1 and four at level 2; "2.other" has eight.
insert into public.questions(id,subject_id,grade,difficulty,skill,prompt,choices,answer_index,xp)
select ('00000000-0000-4000-9100-'||lpad(n::text,12,'0'))::uuid,'repeat-test','2',case when n<=4 then 1 when n<=8 then 2 else 1 end,
 case when n<=8 then '2.thin' else '2.other' end,'Repeat question '||chr(64+n),'["yes","no"]',0,10 from generate_series(1,16)n;
-- A copy of question 5 whose wrong choice differs.
insert into public.questions(id,subject_id,grade,difficulty,skill,prompt,choices,answer_index,xp)
values('00000000-0000-4000-9100-000000000099','repeat-test','2',2,'2.thin','Repeat question E','["yes","maybe"]',0,10);
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-000000003501',true);
create function pg_temp.answered(n int,ok boolean,ago interval) returns void language sql as $$
 insert into public.attempts(student_id,question_id,subject_id,selected_index,is_correct,xp_earned,support_used,created_at)
 values('00000000-0000-4000-8000-000000003501',('00000000-0000-4000-9100-'||lpad(n::text,12,'0'))::uuid,'repeat-test',0,ok,0,false,now()-ago) $$;

-- All of level 1 was answered yesterday, with misses, so the level stays at 1.
select pg_temp.answered(n,n<3,interval '1 day'-n*interval '1 minute') from generate_series(1,4)n;
do $$ declare q record;begin
 if (select target_difficulty from public.get_skill_progress('00000000-0000-4000-8000-000000003501','repeat-test','2') where skill='2.thin')<>1 then raise exception 'Test setup: level should be 1';end if;
 for i in 1..20 loop
  select * into q from public.get_progressive_questions('repeat-test','2',1,'{}','2.thin');
  if q.difficulty<>2 then raise exception 'Repeated a question while others were unseen';end if;
 end loop;
 -- A skill that needs help still comes first when it was not just practiced.
 select * into q from public.get_progressive_questions('repeat-test','2',1);
 if q.skill<>'2.thin' then raise exception 'Skill that needs help did not come first';end if;
end $$;

-- Two of that skill just now: the next question is a different skill.
select pg_temp.answered(5,false,interval '2 minutes'),pg_temp.answered(6,false,interval '1 minute');
do $$ declare q record;begin
 for i in 1..20 loop
  select * into q from public.get_progressive_questions('repeat-test','2',1);
  if q.skill<>'2.other' then raise exception 'Same skill again straight away';end if;
  -- Asking for the skill by name (the number line game, or a second look) still works,
  -- and a copy of an answered question counts as answered.
  select * into q from public.get_progressive_questions('repeat-test','2',1,'{}','2.thin');
  if q.id not in ('00000000-0000-4000-9100-000000000007','00000000-0000-4000-9100-000000000008') then raise exception 'Copy of an answered question came back: %',q.prompt;end if;
 end loop;
end $$;

-- Everything in the skill seen: it still answers, with the one seen longest ago.
select pg_temp.answered(7,true,interval '50 seconds'),pg_temp.answered(8,true,interval '40 seconds');
do $$ declare q record;begin
 select * into q from public.get_progressive_questions('repeat-test','2',1,'{}','2.thin');
 if q.id is distinct from '00000000-0000-4000-9100-000000000001'::uuid then raise exception 'Expected the question seen longest ago, got %',q.prompt;end if;
 if (select count(distinct x.prompt) from public.get_progressive_questions('repeat-test','2',20) x)<>16 then raise exception 'A batch lost or repeated questions';end if;
 if exists(select 1 from public.get_progressive_questions('repeat-test','2',20,array['00000000-0000-4000-9100-000000000099'::uuid]) x where x.prompt='Repeat question E') then raise exception 'Copy of an excluded question returned';end if;
end $$;
rollback;
