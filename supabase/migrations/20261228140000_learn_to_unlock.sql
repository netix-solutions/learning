-- Chests, lands and tokens now take real learning. One stop on the trail used to be one
-- right answer. Now it is a stretch of them, right on the first try counts double, and a
-- new land also waits until most of the child's latest answers are right.
--
-- A stop is 24 points. A right answer on the child's own gives 12 (Pre-K and K), 8 (grades
-- 1 and 2) or 6 (grades 3 to 5): two, three or four answers to a stop. A right answer with
-- help, or a miss that was worked out, gives half. In Pre-K any try gives half, because the
-- right picture is always shown and explained. A lesson or a book gives one stop, once.
--
-- The gate: a new land opens when 8 of the last 10 answers were right on the first try
-- without help. After 30 answers at one gate it opens anyway, so nobody is stuck. Pre-K has
-- no gate. The trail keeps its shape: a chest every 3 stops, a land every 12 (src/lib/journey.ts).

-- What a child reached and earned under the old rules is kept, and the new ones start from there.
alter table public.journeys add column kept_steps integer not null default 0 check (kept_steps >= 0);
insert into public.journeys(student_id, started_at, kept_steps)
 select id, now(), journey_steps(id) from public.profiles where role='student'
 on conflict (student_id) do update set kept_steps=excluded.kept_steps, started_at=excluded.started_at;

-- Internal: walks through the child's saved work in order. Nothing is stored, so the trail
-- can't fall out of step with the work. More work never moves a child back.
create function public.journey_progress(p_student uuid) returns jsonb language plpgsql stable security definer set search_path=public as $$
declare
 stop constant integer:=24; land constant integer:=24*12;
 began timestamptz; points integer; goal integer; latest text:=''; waited integer:=0; e record;
begin
 select started_at,kept_steps*stop into began,points from journeys where student_id=p_student;
 began:=coalesce(began,'-infinity'); points:=coalesce(points,0);
 goal:=(points/land+1)*land;
 for e in
  select a.created_at at,a.id,'answer' kind,q.grade,(a.is_correct and a.support_used is not true) own,(a.is_correct or a.fixed_at is not null) solved
   from attempts a join questions q on q.id=a.question_id where a.student_id=p_student and a.created_at>=began
  union all
  select min(r.completed_at),null,'lesson',min(r.grade),false,true from learning_runs r
   where r.student_id=p_student and r.completed_at is not null group by r.lesson_id having min(r.completed_at)>=began
  union all
  select b.completed_at,null,'book',null,false,true from reading_progress b where b.student_id=p_student and b.completed_at>=began
  order by 1,2
 loop
  if e.kind='answer' then
   if points=goal then waited:=waited+1; end if;
   if e.grade<>'PK' then latest:=right(latest||case when e.own then '1' else '0' end,10); end if;
   points:=points+case when e.own then 2 when e.solved or e.grade='PK' then 1 else 0 end
    *case when e.grade in ('PK','K') then 6 when e.grade in ('1','2') then 4 else 3 end;
  else points:=points+stop; end if;
  if points>=goal then
   points:=goal;
   if e.grade='PK' or length(replace(latest,'0',''))>=8 or waited>=30 then goal:=goal+land; waited:=0; end if;
  end if;
 end loop;
 if points=goal then
  return jsonb_build_object('steps',points/stop-1,'part',stop,'gate',jsonb_build_object('right',length(replace(latest,'0','')),'need',8));
 end if;
 return jsonb_build_object('steps',points/stop,'part',points%stop,'gate',null);
end $$;
revoke all on function public.journey_progress(uuid) from public, anon, authenticated;

create or replace function public.journey_steps(p_student uuid) returns bigint language sql stable security definer set search_path=public as $$
 select (journey_progress(p_student)->>'steps')::bigint;
$$;

-- "each" is what one right answer gives at the child's grade, so the app can say how many are left.
create or replace function public.get_my_journey() returns jsonb language plpgsql stable security definer set search_path=public as $$
declare u uuid:=auth.uid(); g text;
begin
 select grade into g from profiles where id=u and role='student';
 if not found then raise exception 'Student sign-in required'; end if;
 return journey_progress(u)||jsonb_build_object('each',case when g in ('PK','K') then 12 when g in ('1','2') then 8 else 6 end);
end $$;

-- Internal: tokens a child has earned. Under the old rules every answer gave one and every
-- lesson five. Now an answer gives one when it is right or worked out (in Pre-K, tried), and
-- a lesson gives five the first time it is finished.
create function public.tokens_earned(p_student uuid) returns bigint language sql stable security definer set search_path=public as $$
 with since as (select coalesce((select started_at from journeys where student_id=p_student),'-infinity'::timestamptz) as at),
 trail as (select journey_steps(p_student) steps)
 select greatest(0,
   (select count(*) from attempts a join questions q on q.id=a.question_id, since
     where a.student_id=p_student and (a.created_at<since.at or a.is_correct or a.fixed_at is not null or q.grade='PK'))
   +5*(select count(*) from learning_runs r, since where r.student_id=p_student and r.completed_at<since.at)
   +5*(select count(*) from (select 1 from learning_runs r where r.student_id=p_student and r.completed_at is not null
      group by r.lesson_id having min(r.completed_at)>=(select at from since)) firsts)
   -coalesce((select attempts+5*lessons from reward_reset_baselines where student_id=p_student),0))
  -- Every chest after the first trip through all seven lands holds three tokens.
  +(select 3*greatest(0,(steps/3-steps/12)-21) from trail);
$$;
revoke all on function public.tokens_earned(uuid) from public, anon, authenticated;

-- Shop characters take about twice the learning. What a child already owns stays theirs.
update public.shop_items set token_price=token_price*2 where kind='avatar' and token_price is not null;

create or replace function public.get_my_train() returns jsonb language plpgsql security definer set search_path=public as $$
declare u uuid:=auth.uid(); earned bigint; spent bigint; worn text; original text;
begin
 select avatar,original_avatar into worn,original from profiles where id=u and role='student';
 if not found then raise exception 'Student sign-in required'; end if;
 earned:=tokens_earned(u);
 select (select coalesce(sum(price_paid-refunded_tokens),0) from train_purchases where student_id=u)+(select coalesce(sum(price_paid-refunded_tokens),0) from dinosaur_purchases where student_id=u) +(select coalesce(sum(price_paid-refunded_tokens),0) from bakery_purchases where student_id=u) +(select coalesce(sum(price_paid-refunded_tokens),0) from train_engine_purchases where student_id=u) +(select coalesce(sum(tokens_paid),0) from item_purchases where student_id=u) into spent;
 return jsonb_build_object('theme',coalesce((select theme from reward_preferences where student_id=u),'garden'),
 'earned',earned,'spent',spent,'balance',greatest(0,earned-spent),
 'activeEngine',coalesce((select engine_id from train_engine_selections where student_id=u),'engine'),
 'engineCatalog',(select jsonb_agg(to_jsonb(e) order by e.sort) from train_engines e),
 'engines',coalesce((select jsonb_agg(engine_id order by created_at,id) from train_engine_purchases where student_id=u and sold_at is null),'[]'::jsonb),
 'enginePurchases',coalesce((select jsonb_agg(jsonb_build_object('id',id,'engineId',engine_id,'pricePaid',price_paid) order by created_at,id) from train_engine_purchases where student_id=u and sold_at is null),'[]'::jsonb),
 'bakeryCatalog',(select jsonb_agg(to_jsonb(b) order by b.sort) from bakery_treats b),
 'treats',coalesce((select jsonb_agg(jsonb_build_object('id',p.id,'treatId',p.treat_id,'pricePaid',p.price_paid) order by p.position,p.created_at,p.id) from bakery_purchases p where p.student_id=u and p.sold_at is null),'[]'::jsonb),
 'dinosaurCatalog',(select jsonb_agg(to_jsonb(d) order by d.sort) from dinosaurs d),
 'dinosaurs',coalesce((select jsonb_agg(jsonb_build_object('id',p.id,'dinosaurId',p.dinosaur_id,'pricePaid',p.price_paid) order by p.position,p.created_at,p.id) from dinosaur_purchases p where p.student_id=u and p.sold_at is null),'[]'::jsonb),
 'catalog',(select jsonb_agg(to_jsonb(c) order by c.sort) from train_cars c),
 'cars',coalesce((select jsonb_agg(jsonb_build_object('id',p.id,'carId',p.car_id,'position',p.position,'pricePaid',p.price_paid) order by p.position,p.created_at,p.id) from train_purchases p where p.student_id=u and p.sold_at is null),'[]'::jsonb),
 -- Retired characters stay visible to the children who own them.
 'characterCatalog',coalesce((select jsonb_agg(jsonb_build_object('id',i.id,'name',i.name,'image',i.image_url,'price',i.token_price) order by i.token_price,i.sort,i.name) from shop_items i
   where i.kind='avatar' and ((i.active and (i.available_until is null or i.available_until>now())) or exists(select 1 from item_purchases p where p.item_id=i.id and p.student_id=u))),'[]'::jsonb),
 'characters',coalesce((select jsonb_agg(p.item_id order by p.created_at,p.item_id) from item_purchases p join shop_items i on i.id=p.item_id where p.student_id=u and i.kind='avatar'),'[]'::jsonb),
 'wearing',(select i.id from shop_items i join item_purchases p on p.item_id=i.id and p.student_id=u where i.image_url=worn limit 1),
 'originalAvatar',case when exists(select 1 from shop_items i where i.image_url=worn) then coalesce(original,'fox') else worn end);
end $$;
