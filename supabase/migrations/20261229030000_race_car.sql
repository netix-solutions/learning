-- Sunny Speedway: the race car a child builds in My World. Its parts are shop items, so
-- get_my_train already counts what they cost. Names and prices are repeated in
-- src/lib/race/parts.ts. The points price only has to be out of reach.
alter table public.shop_items drop constraint shop_items_kind_check;
alter table public.shop_items add constraint shop_items_kind_check
  check (kind in ('avatar','background','sticker','friend','race'));
insert into public.shop_items(kind,slug,name,image_url,price,token_price,sort)
select 'race','race-'||v.id,v.name,'/images/race/'||v.id||'.webp',1000000,v.tokens,v.sort from (values
 ('paint-black','Midnight',10,1),('paint-silver','Silver',20,2),('paint-gold','Gold',25,3),
 ('stripe-lines','Racing stripes',5,4),('stripe-star','Stars',10,5),('stripe-bolt','Lightning',10,6),('stripe-flames','Flames',15,7),
 ('wheels-red','Red wheels',5,8),('wheels-gold','Gold wheels',10,9),('wheels-glow','Glow wheels',15,10),
 ('wing-small','Small wing',10,11),('wing-big','Big wing',15,12),
 ('body-formula','Formula car',30,13),('body-rocket','Rocket car',40,14),
 ('engine-1','Engine 1',10,15),('engine-2','Engine 2',20,16),('engine-3','Engine 3',30,17),
 ('tires-1','Tires 1',10,18),('tires-2','Tires 2',20,19),('tires-3','Tires 3',30,20),
 ('turbo-1','Turbo 1',10,21),('turbo-2','Turbo 2',20,22),('turbo-3','Turbo 3',30,23)) as v(id,name,tokens,sort);

-- How each child's car looks, and the best cup won: 0 to 3.
create table public.race_cars (
  student_id uuid primary key references public.profiles(id) on delete cascade,
  look       jsonb not null default '{"body":"roadster","paint":"red","stripe":"none","wheels":"steel","wing":"none"}'::jsonb,
  cup        smallint not null default 0 check (cup between 0 and 3)
);
alter table public.race_cars enable row level security;
revoke all on public.race_cars from anon, authenticated;
grant select on public.race_cars to authenticated;
grant all on public.race_cars to service_role;
create policy "read own race car" on public.race_cars for select using (student_id=(select auth.uid()));

create function public.get_my_race_car() returns jsonb language plpgsql security definer set search_path=public as $$
declare u uuid:=auth.uid(); car race_cars%rowtype;
begin
 perform 1 from profiles where id=u and role='student';
 if not found then raise exception 'Student sign-in required'; end if;
 select * into car from race_cars where student_id=u;
 return jsonb_build_object('balance',(get_my_train()->>'balance')::bigint,'look',car.look,'cup',coalesce(car.cup,0),
 'owned',coalesce((select jsonb_agg(substr(i.slug,6) order by i.sort) from item_purchases p join shop_items i on i.id=p.item_id where p.student_id=u and i.kind='race'),'[]'::jsonb));
end $$;

-- Pays for a part with tokens. The lock on the profile and the check for an earlier
-- purchase mean two quick taps never pay twice. Engine, tires and turbo go one step at a time.
create function public.buy_race_part(p_part text) returns jsonb language plpgsql security definer set search_path=public as $$
declare u uuid:=auth.uid(); item shop_items%rowtype; step int;
begin
 perform 1 from profiles where id=u and role='student' for update;
 if not found then raise exception 'Student sign-in required'; end if;
 select * into item from shop_items where kind='race' and slug='race-'||p_part and active and (available_until is null or available_until>now());
 if not found then raise exception 'Choose a part'; end if;
 if not exists(select 1 from item_purchases where student_id=u and item_id=item.id) then
  if p_part ~ '^(engine|tires|turbo)-[23]$' then
   step:=right(p_part,1)::int-1;
   if not exists(select 1 from item_purchases p join shop_items i on i.id=p.item_id where p.student_id=u and i.slug='race-'||split_part(p_part,'-',1)||'-'||step) then raise exception 'Get the step before this one first'; end if;
  end if;
  if (get_my_train()->>'balance')::bigint<item.token_price then raise exception 'Keep practicing to earn more tokens'; end if;
  insert into item_purchases(student_id,item_id,price_paid,tokens_paid) values(u,item.id,0,item.token_price);
 end if;
 return get_my_race_car();
end $$;

-- Keeps how the car looks. Every part is a free one or one the child has bought.
create function public.set_race_look(p_look jsonb) returns jsonb language plpgsql security definer set search_path=public as $$
declare u uuid:=auth.uid(); slot text; part text; next jsonb:='{}'::jsonb;
begin
 perform 1 from profiles where id=u and role='student' for update;
 if not found then raise exception 'Student sign-in required'; end if;
 foreach slot in array array['body','paint','stripe','wheels','wing'] loop
  part:=slot||'-'||coalesce(p_look->>slot,'');
  if part<>all(array['body-roadster','paint-red','paint-blue','paint-yellow','paint-green','paint-pink','paint-purple','paint-orange','paint-white','stripe-none','wheels-steel','wing-none'])
   and not exists(select 1 from item_purchases p join shop_items i on i.id=p.item_id where p.student_id=u and i.kind='race' and i.slug='race-'||part) then raise exception 'That part is not in your garage'; end if;
  next:=next||jsonb_build_object(slot,p_look->>slot);
 end loop;
 insert into race_cars(student_id,look) values(u,next) on conflict(student_id) do update set look=excluded.look;
 return get_my_race_car();
end $$;

-- A cup was won. Cups come one after the other and are never lost. They give no tokens.
create function public.win_race_cup(p_cup int) returns jsonb language plpgsql security definer set search_path=public as $$
declare u uuid:=auth.uid(); won int;
begin
 perform 1 from profiles where id=u and role='student' for update;
 if not found then raise exception 'Student sign-in required'; end if;
 select cup into won from race_cars where student_id=u;
 if p_cup is null or p_cup<1 or p_cup>3 or p_cup>coalesce(won,0)+1 then raise exception 'Win the cup before this one first'; end if;
 insert into race_cars(student_id,cup) values(u,p_cup) on conflict(student_id) do update set cup=greatest(race_cars.cup,excluded.cup);
 return get_my_race_car();
end $$;
revoke all on function public.get_my_race_car(),public.buy_race_part(text),public.set_race_look(jsonb),public.win_race_cup(int) from public,anon;
grant execute on function public.get_my_race_car(),public.buy_race_part(text),public.set_race_look(jsonb),public.win_race_cup(int) to authenticated;
