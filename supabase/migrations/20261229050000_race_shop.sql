-- Fewer race car parts are free: two colors and the first car. The other six colors are now
-- bought, and the rest costs more. What a child has bought stays theirs. Names and prices are
-- repeated in src/lib/race/parts.ts.
insert into public.shop_items(kind,slug,name,image_url,price,token_price,sort)
select 'race','race-paint-'||v.id,v.name,'/images/race/paint-'||v.id||'.webp',1000000,10,0 from (values
 ('yellow','Yellow'),('green','Green'),('pink','Pink'),('purple','Purple'),('orange','Orange'),('white','White')) as v(id,name);
update public.shop_items i set token_price=v.tokens from (values
 ('paint-black',20),('paint-silver',30),('paint-gold',40),
 ('stripe-lines',15),('stripe-star',20),('stripe-bolt',20),('stripe-flames',25),
 ('wheels-red',10),('wheels-gold',20),('wheels-glow',30),('wing-small',15),('wing-big',25),
 ('body-formula',60),('body-rocket',90),
 ('engine-1',15),('engine-2',30),('engine-3',45),('tires-1',15),('tires-2',30),('tires-3',45),
 ('turbo-1',15),('turbo-2',30),('turbo-3',45)) as v(id,tokens) where i.kind='race' and i.slug='race-'||v.id;

create or replace function public.set_race_look(p_look jsonb) returns jsonb language plpgsql security definer set search_path=public as $$
declare u uuid:=auth.uid(); slot text; part text; next jsonb:='{}'::jsonb;
begin
 perform 1 from profiles where id=u and role='student' for update;
 if not found then raise exception 'Student sign-in required'; end if;
 foreach slot in array array['body','paint','stripe','wheels','wing'] loop
  part:=slot||'-'||coalesce(p_look->>slot,'');
  if part<>all(array['body-roadster','paint-red','paint-blue','stripe-none','wheels-steel','wing-none'])
   and not exists(select 1 from item_purchases p join shop_items i on i.id=p.item_id where p.student_id=u and i.kind='race' and i.slug='race-'||part) then raise exception 'That part is not in your garage'; end if;
  next:=next||jsonb_build_object(slot,p_look->>slot);
 end loop;
 insert into race_cars(student_id,look) values(u,next) on conflict(student_id) do update set look=excluded.look;
 return get_my_race_car();
end $$;

-- A car in a color that is no longer free goes back to red, or its look could not be saved again.
update public.race_cars set look=look||'{"paint":"red"}'::jsonb
 where look->>'paint' in ('yellow','green','pink','purple','orange','white');
