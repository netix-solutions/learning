-- Wizard World: the spells, robes, hats, wands and brooms a child gets for tokens, and the spell
-- books and chests that were opened. What is bought is a shop item, so get_my_train already counts
-- what it cost. Names, prices and ids are repeated in src/lib/wizard/spells.ts. The points price
-- only has to be out of reach.
alter table public.shop_items drop constraint shop_items_kind_check;
alter table public.shop_items add constraint shop_items_kind_check
  check (kind in ('avatar','background','sticker','friend','race','magic'));
insert into public.shop_items(kind,slug,name,image_url,price,token_price,sort)
select 'magic','magic-'||v.id,v.name,'/images/wizard/'||v.picture||'.webp',1000000,v.tokens,v.sort from (values
 ('spell-bubbles','Bubbles spell','castle',10,1),('spell-paint','Paint spell','castle',15,2),('spell-float','Float spell','castle',15,3),
 ('spell-bloom','Bloom spell','castle',20,4),('spell-dance','Dance spell','castle',20,5),('spell-frost','Frost spell','castle',25,6),
 ('spell-frog','Frog spell','castle',30,7),('spell-giant','Giant spell','castle',35,8),('spell-fireworks','Fireworks spell','castle',45,9),
 ('spell-dragon','Star dragon spell','castle',80,10),('robe-green','Forest robe','robe-green',10,11),('robe-purple','Violet robe','robe-purple',10,12),
 ('robe-orange','Sunset robe','robe-orange',10,13),('robe-teal','Lagoon robe','robe-teal',10,14),('robe-pink','Blossom robe','robe-pink',10,15),
 ('robe-stars','Starry night robe','robe-stars',30,16),('robe-gold','Golden robe','robe-gold',40,17),('hat-star','Star hat','hat-star',15,18),
 ('hat-flower','Flower hat','hat-flower',15,19),('hat-moon','Moon hat','hat-moon',20,20),('hat-crown','Crown','hat-crown',30,21),
 ('wand-star','Star wand','wand-star',15,22),('wand-vine','Vine wand','wand-vine',20,23),('wand-crystal','Crystal wand','wand-crystal',25,24),
 ('wand-moon','Moon wand','wand-moon',30,25),('wand-sun','Sun wand','wand-sun',45,26),('broom-swift','Swift broom','broom-swift',40,27),
 ('broom-star','Star broom','broom-star',75,28)) as v(id,name,picture,tokens,sort);

-- What each young wizard wears, and which books and chests are open.
create table public.wizards (
  student_id uuid primary key references public.profiles(id) on delete cascade,
  look       jsonb,
  opened     text[] not null default '{}'
);
alter table public.wizards enable row level security;
revoke all on public.wizards from anon, authenticated;
grant select on public.wizards to authenticated;
grant all on public.wizards to service_role;
create policy "read own wizard" on public.wizards for select using (student_id=(select auth.uid()));

create function public.get_my_wizard() returns jsonb language plpgsql security definer set search_path=public as $$
declare u uuid:=auth.uid(); w wizards%rowtype;
begin
 perform 1 from profiles where id=u and role='student';
 if not found then raise exception 'Student sign-in required'; end if;
 select * into w from wizards where student_id=u;
 return jsonb_build_object('balance',(get_my_train()->>'balance')::bigint,'look',w.look,'opened',to_jsonb(coalesce(w.opened,'{}'::text[])),
 'owned',coalesce((select jsonb_agg(substr(i.slug,7) order by i.sort) from item_purchases p join shop_items i on i.id=p.item_id where p.student_id=u and i.kind='magic'),'[]'::jsonb));
end $$;

-- Pays with tokens. The lock on the profile and the check for an earlier purchase mean two quick
-- taps never pay twice.
create function public.buy_magic(p_thing text) returns jsonb language plpgsql security definer set search_path=public as $$
declare u uuid:=auth.uid(); item shop_items%rowtype;
begin
 perform 1 from profiles where id=u and role='student' for update;
 if not found then raise exception 'Student sign-in required'; end if;
 select * into item from shop_items where kind='magic' and slug='magic-'||p_thing and active and (available_until is null or available_until>now());
 if not found then raise exception 'Choose something from the shop'; end if;
 if not exists(select 1 from item_purchases where student_id=u and item_id=item.id) then
  if (get_my_train()->>'balance')::bigint<item.token_price then raise exception 'Keep practicing to earn more tokens'; end if;
  insert into item_purchases(student_id,item_id,price_paid,tokens_paid) values(u,item.id,0,item.token_price);
 end if;
 return get_my_wizard();
end $$;

-- Keeps what the child wears. Everything is free or bought.
create function public.set_wizard_look(p_look jsonb) returns jsonb language plpgsql security definer set search_path=public as $$
declare u uuid:=auth.uid(); slot text; thing text; next jsonb:='{}'::jsonb;
begin
 perform 1 from profiles where id=u and role='student' for update;
 if not found then raise exception 'Student sign-in required'; end if;
 foreach slot in array array['robe','hat','wand','broom'] loop
  thing:=slot||'-'||coalesce(p_look->>slot,'');
  if thing<>all(array['robe-blue','robe-red','hat-none','hat-point','wand-twig','broom-straw'])
   and not exists(select 1 from item_purchases p join shop_items i on i.id=p.item_id where p.student_id=u and i.kind='magic' and i.slug='magic-'||thing) then raise exception 'That is not in your trunk'; end if;
  next:=next||jsonb_build_object(slot,p_look->>slot);
 end loop;
 insert into wizards(student_id,look) values(u,next) on conflict(student_id) do update set look=excluded.look;
 return get_my_wizard();
end $$;

-- The puzzle was solved. A book or chest is opened once and stays open. It gives no tokens.
create function public.open_wizard_treasure(p_treasure text) returns jsonb language plpgsql security definer set search_path=public as $$
declare u uuid:=auth.uid();
begin
 perform 1 from profiles where id=u and role='student' for update;
 if not found then raise exception 'Student sign-in required'; end if;
 if p_treasure is null or p_treasure<>all(array['book-leap','book-butterflies','book-tiny','book-moon','chest-village','chest-meadow','chest-yard','chest-maze','chest-mushroom','chest-stream','chest-dragon','chest-hill']) then raise exception 'There is no such chest'; end if;
 insert into wizards(student_id,opened) values(u,array[p_treasure]) on conflict(student_id) do update
  set opened=case when p_treasure=any(wizards.opened) then wizards.opened else wizards.opened||p_treasure end;
 return get_my_wizard();
end $$;
revoke all on function public.get_my_wizard(),public.buy_magic(text),public.set_wizard_look(jsonb),public.open_wizard_treasure(text) from public,anon;
grant execute on function public.get_my_wizard(),public.buy_magic(text),public.set_wizard_look(jsonb),public.open_wizard_treasure(text) to authenticated;
