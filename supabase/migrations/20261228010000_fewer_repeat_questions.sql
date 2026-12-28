-- Children were meeting the same questions again while plenty were still unseen.
-- The picker put "exactly the right level" ahead of "not seen yet", so a level with a
-- dozen questions went round and round. It also asked one question at a time and always
-- put a skill that needs help first, so that skill could fill the rest of a round.
--
-- Same name, arguments and result as before, so pages that are already open keep working.
-- It only reads: no question, answer or progress is changed.
--
-- Within a skill, best first:
--   0 never seen, right level        1 never seen, one level easier
--   2 never seen, one level harder   3 right level, not seen for three weeks
--     (2 and 3 swap for a child who is finding the skill hard)
--   4 any other unseen               5 any other, not seen for three weeks
--   6 seen lately, longest ago first
-- Between skills: not one of the last two practiced, then unseen, then who needs it most.
create or replace function public.get_progressive_questions(p_subject text,p_grade text,p_count integer default 6,p_exclude uuid[] default '{}',p_skill text default null)
returns table(id uuid,subject_id text,grade text,prompt text,choices jsonb,standard text,skill text,xp integer,
 focus text,kind text,payload jsonb,difficulty integer,target_difficulty integer)
language plpgsql stable security definer set search_path=public
as $$
declare v_uid uuid := (select auth.uid());
begin
 if v_uid is null then raise exception 'not authenticated'; end if;
 if not exists(select 1 from public.profiles p where p.id=v_uid and p.role='student' and p.grade=p_grade) then raise exception 'student grade mismatch'; end if;
 return query
 with evidence as (select * from public.get_skill_progress(v_uid,p_subject,p_grade)),
 levels as (select q.skill,min(q.difficulty) low from public.questions q where q.subject_id=p_subject and q.grade=p_grade group by q.skill),
 bank as materialized (
  -- "same" joins copies of one question: equal words, picture and right answer, even if
  -- the wrong choices differ. "shape" joins questions that differ only in their numbers.
  select q.id,q.skill,q.difficulty,
   md5(concat_ws('|',lower(btrim(q.prompt)),coalesce(q.choices->>q.answer_index,q.answer::text),q.payload::text)) same,
   md5(regexp_replace(lower(q.prompt),'[0-9]+','#','g')) shape
  from public.questions q where q.subject_id=p_subject and q.grade=p_grade
 ),
 history as materialized (
  select b.same,b.shape,b.skill,a.created_at,row_number() over(order by a.created_at desc,a.id desc) back
  from public.attempts a join bank b on b.id=a.question_id where a.student_id=v_uid
 ),
 seen as (select h.same,max(h.created_at) last_seen from history h group by h.same),
 used as (select distinct b.same from bank b where b.id=any(coalesce(p_exclude,'{}'))),
 lately as (select h.shape,count(*) times from history h where h.back<=10 group by h.shape),
 just_done as (select distinct h.skill from history h where h.back<=2 and h.created_at>now()-interval '30 minutes'),
 fitted as (
  select b.*,coalesce(e.target_difficulty,b.difficulty) target,s.last_seen,coalesce(l.times,0) alike,
   case when e.state='support' then 'review' when e.attempts=0 then 'new' when e.target_difficulty>v.low then 'stretch' else 'practice' end selected_focus,
   case when e.state='support' then 0 when e.attempts=0 then 1 when e.state='secure' then 3 else 2 end priority,
   case when s.last_seen is null then 0 when s.last_seen<now()-interval '21 days' then 1 else 2 end staleness,
   b.difficulty-coalesce(e.target_difficulty,b.difficulty) gap,coalesce(e.state='support',false) struggling,
   row_number() over(partition by b.same order by random()) copy
  from bank b left join evidence e on e.skill=b.skill left join levels v on v.skill=b.skill
   left join seen s on s.same=b.same left join lately l on l.shape=b.shape
  where (p_skill is null or b.skill=p_skill) and not exists(select 1 from used u where u.same=b.same)
 ),
 ranked as (
  select f.*,row_number() over(partition by f.skill order by
    case when f.staleness=2 then 6
     when f.staleness=0 and f.gap=0 then 0
     when f.staleness=0 and f.gap=-1 then 1
     when f.staleness=0 and f.gap=1 then case when f.struggling then 3 else 2 end
     when f.staleness=1 and f.gap=0 then case when f.struggling then 2 else 3 end
     when f.staleness=0 then 4 else 5 end,
    case when f.staleness=2 then f.last_seen end,f.alike,abs(f.gap),random()) skill_rank
  from fitted f where f.copy=1
 )
 select q.id,q.subject_id,q.grade,q.prompt,coalesce(q.choices,'[]'::jsonb),q.standard,q.skill,q.xp,r.selected_focus,q.kind,q.payload,q.difficulty,r.target
 from ranked r join public.questions q on q.id=r.id
 order by (r.skill_rank-1)/2,(r.skill in (select j.skill from just_done j)) nulls first,r.staleness,r.priority,abs(r.gap),r.skill_rank,random()
 limit greatest(1,least(coalesce(p_count,6),20));
end $$;

revoke all on function public.get_progressive_questions(text,text,integer,uuid[],text) from public,anon;
grant execute on function public.get_progressive_questions(text,text,integer,uuid[],text) to authenticated;
