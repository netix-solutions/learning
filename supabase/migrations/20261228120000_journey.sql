-- The adventure: every right answer, and every miss a child works out, is one step
-- along a trail through seven lands. The steps are counted from the saved work, so
-- there is no second record that could fall out of step with it.
alter table public.attempts add column fixed_at timestamptz;

-- Children who were here before the adventure start it now, at the first land.
-- A child without a row has been on the trail since their first answer.
create table public.journeys (
  student_id uuid primary key references public.profiles(id) on delete cascade,
  started_at timestamptz not null default now()
);
alter table public.journeys enable row level security;
revoke all on public.journeys from anon, authenticated;
grant all on public.journeys to service_role;
insert into public.journeys(student_id) select id from public.profiles where role='student';

-- Internal: a lesson is worth three steps and a finished book two. In Pre-K every
-- question tried counts, because there are no scores.
create function public.journey_steps(p_student uuid) returns bigint language sql stable security definer set search_path=public as $$
  with since as (select coalesce((select started_at from journeys where student_id=p_student),'-infinity'::timestamptz) as at)
  select (select count(*) from attempts a join questions q on q.id=a.question_id, since
            where a.student_id=p_student and a.created_at>=since.at and (a.is_correct or a.fixed_at is not null or q.grade='PK'))
    + 3*(select count(*) from learning_runs r, since where r.student_id=p_student and r.completed_at>=since.at)
    + 2*(select count(*) from reading_progress b, since where b.student_id=p_student and b.completed_at>=since.at);
$$;
revoke all on function public.journey_steps(uuid) from public, anon, authenticated;

create function public.get_my_journey() returns jsonb language plpgsql stable security definer set search_path=public as $$
declare u uuid:=auth.uid();
begin
 perform 1 from profiles where id=u and role='student';
 if not found then raise exception 'Student sign-in required'; end if;
 return jsonb_build_object('steps',journey_steps(u));
end $$;

-- The child worked out a question they had missed. The first answer stays as it was
-- saved; only a matching right answer marks it, and marking it twice changes nothing.
create function public.fix_practice_attempt(p_request_id uuid, p_answer jsonb) returns jsonb language plpgsql security definer set search_path=public as $$
declare u uuid:=auth.uid(); a attempts%rowtype;
begin
 select * into a from attempts where student_id=u and request_id=p_request_id for update;
 if not found then raise exception 'Answer not found'; end if;
 if not a.is_correct and a.fixed_at is null and p_answer is not null and p_answer = a.grading_result->'correct' then
  update attempts set fixed_at=now() where id=a.id;
 end if;
 return get_my_journey();
end $$;
revoke all on function public.get_my_journey(), public.fix_practice_attempt(uuid,jsonb) from public, anon;
grant execute on function public.get_my_journey(), public.fix_practice_attempt(uuid,jsonb) to authenticated;

create or replace function public.get_my_train() returns jsonb language plpgsql security definer set search_path=public as $$
declare u uuid:=auth.uid(); earned bigint; spent bigint; worn text; original text; steps bigint;
begin
 select avatar,original_avatar into worn,original from profiles where id=u and role='student';
 if not found then raise exception 'Student sign-in required'; end if;
 select (select count(*) from attempts where student_id=u)+5*(select count(*) from learning_runs where student_id=u and completed_at is not null) -(select coalesce((select attempts+5*lessons from reward_reset_baselines where student_id=u),0)) into earned;
 steps:=journey_steps(u);
 -- Every chest after the first trip through all seven lands holds three tokens.
 earned:=greatest(0,earned)+3*greatest(0,(steps/3-steps/12)-21);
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
