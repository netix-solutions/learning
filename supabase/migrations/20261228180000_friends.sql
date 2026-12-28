-- Friends: toy characters a child invites with tokens to walk along in the 3D world.
-- The characters that used to be free are now shop items too, so get_my_train already
-- counts what they cost. A toy is paid for once: a child can be it, or bring it along.
alter table public.shop_items drop constraint shop_items_kind_check;
alter table public.shop_items add constraint shop_items_kind_check
  check (kind in ('avatar','background','sticker','friend'));

-- The characters that were free. Four of them still are, to play as (FREE_AVATARS in
-- Avatar.tsx); as friends they cost the same as the others. The old points price only has to be out of reach.
-- Their picture is a path, so it never matches the short id kept in profiles.avatar.
insert into public.shop_items(kind,slug,name,image_url,price,token_price,sort)
select 'friend','friend-'||v.id,v.name,'/images/avatars/'||v.id||'.webp',1000000,v.tokens,v.sort from (values
 ('bunny','Bunny',30,1),('fox','Fox',30,2),('panda','Panda',30,3),('dog','Puppy',30,4),('cat','Kitty',30,5),
 ('penguin','Penguin',30,6),('koala','Koala',30,7),('bear','Bear',30,8),('lion','Lion',30,9),('tiger','Tiger',30,10),
 ('monkey','Monkey',30,11),('frog','Frog',30,12),('turtle','Turtle',30,13),('owl','Owl',30,14),('pig','Piggy',30,15),
 ('bee','Bee',30,16),('whale','Whale',30,17),('octopus','Octopus',30,18),('dino','Dino',30,19),('unicorn','Unicorn',30,20),
 ('robot','Robot',40,21),('astronaut','Astronaut',40,22),('superhero','Superhero',40,23),('starhero','Star Hero',40,24),
 ('wizard','Wizard',40,25),('knight','Knight',40,26),('pirate','Pirate',40,27),('ninja','Ninja',40,28),('alien','Alien',40,29),
 ('firefighter','Firefighter',40,30),('doctor','Doctor',40,31),('scientist','Scientist',40,32),('police','Police Officer',40,33),
 ('chef','Chef',40,34),('artist','Artist',40,35)) as v(id,name,tokens,sort);

-- Nothing is taken away: whoever already uses one of them keeps it.
insert into public.item_purchases(student_id,item_id,price_paid,tokens_paid)
select p.id,i.id,0,0 from public.profiles p join public.shop_items i on i.kind='friend' and i.slug in ('friend-'||p.avatar,'friend-'||p.original_avatar)
 where p.role='student' and i.slug not in ('friend-fox','friend-dog','friend-cat','friend-bunny') on conflict do nothing;

-- Who is walking along right now, longest first.
create table public.friends_along (
  student_id uuid not null references public.profiles(id) on delete cascade,
  item_id    uuid not null references public.shop_items(id) on delete cascade,
  since      timestamptz not null default clock_timestamp(),
  primary key (student_id, item_id)
);
alter table public.friends_along enable row level security;
revoke all on public.friends_along from anon, authenticated;
grant select on public.friends_along to authenticated;
grant all on public.friends_along to service_role;
create policy "read own friends" on public.friends_along for select using (student_id=(select auth.uid()));

create function public.get_my_friends() returns jsonb language plpgsql security definer set search_path=public as $$
declare u uuid:=auth.uid();
begin
 perform 1 from profiles where id=u and role='student';
 if not found then raise exception 'Student sign-in required'; end if;
 return jsonb_build_object('balance',(get_my_train()->>'balance')::bigint,
 'catalog',coalesce((select jsonb_agg(jsonb_build_object('id',i.id,'name',i.name,'image',i.image_url,'price',i.token_price,'owned',p.item_id is not null) order by i.token_price,i.kind desc,i.sort,i.name)
   from shop_items i left join item_purchases p on p.item_id=i.id and p.student_id=u
   where i.kind in ('avatar','friend') and (p.item_id is not null or (i.active and (i.available_until is null or i.available_until>now())))),'[]'::jsonb),
 'along',coalesce((select jsonb_agg(f.item_id order by f.since,f.item_id) from friends_along f where f.student_id=u),'[]'::jsonb));
end $$;

-- Internal: pays for a toy with tokens unless the child has it already. The caller holds
-- the lock on the child's profile, so two quick taps never pay twice.
create function public.own_toy(p_student uuid,p_toy uuid) returns void language plpgsql security definer set search_path=public as $$
declare item shop_items%rowtype;
begin
 if not exists(select 1 from item_purchases p join shop_items i on i.id=p.item_id where p.student_id=p_student and p.item_id=p_toy and i.kind in ('avatar','friend')) then
  select * into item from shop_items where id=p_toy and kind in ('avatar','friend') and active and (available_until is null or available_until>now());
  if not found then raise exception 'Choose a toy'; end if;
  if (get_my_train()->>'balance')::bigint<item.token_price then raise exception 'Keep practicing to earn more tokens'; end if;
  insert into item_purchases(student_id,item_id,price_paid,tokens_paid) values(p_student,item.id,0,item.token_price);
 end if;
end $$;
revoke all on function public.own_toy(uuid,uuid) from public,anon,authenticated;

-- Brings a friend along, paying first when it is a new one. A friend is only ever paid
-- for once, so a retry never charges twice. Three fit; a fourth sends home whoever has
-- walked along the longest.
create function public.invite_friend(p_friend uuid) returns jsonb language plpgsql security definer set search_path=public as $$
declare u uuid:=auth.uid();
begin
 perform 1 from profiles where id=u and role='student' for update;
 if not found then raise exception 'Student sign-in required'; end if;
 perform own_toy(u,p_friend);
 insert into friends_along(student_id,item_id) values(u,p_friend) on conflict do nothing;
 delete from friends_along where student_id=u and item_id not in
  (select item_id from friends_along where student_id=u order by since desc,item_id desc limit 3);
 return get_my_friends();
end $$;

-- The friend stays home. It still belongs to the child.
create function public.rest_friend(p_friend uuid) returns jsonb language plpgsql security definer set search_path=public as $$
declare u uuid:=auth.uid();
begin
 perform 1 from profiles where id=u and role='student' for update;
 if not found then raise exception 'Student sign-in required'; end if;
 delete from friends_along where student_id=u and item_id=p_friend;
 return get_my_friends();
end $$;
-- Become a toy, paying first when it is a new one. A character that used to be free is
-- kept by its short id, and is then the picture to go back to (see wear_character).
create function public.become_toy(p_toy uuid) returns jsonb language plpgsql security definer set search_path=public as $$
declare u uuid:=auth.uid(); current_avatar text; original text; item shop_items%rowtype;
begin
 select avatar,original_avatar into current_avatar,original from profiles where id=u and role='student' for update;
 if not found then raise exception 'Student sign-in required'; end if;
 perform own_toy(u,p_toy);
 select * into item from shop_items where id=p_toy;
 if item.kind='friend' then
  current_avatar:=substr(item.slug,8);
  original:=current_avatar;
 else
  if not exists(select 1 from shop_items where image_url=current_avatar) then original:=current_avatar; end if;
  current_avatar:=item.image_url;
 end if;
 update profiles set avatar=current_avatar,original_avatar=original where id=u;
 return get_my_friends();
end $$;
revoke all on function public.get_my_friends(),public.invite_friend(uuid),public.rest_friend(uuid),public.become_toy(uuid) from public,anon;
grant execute on function public.get_my_friends(),public.invite_friend(uuid),public.rest_friend(uuid),public.become_toy(uuid) to authenticated;
