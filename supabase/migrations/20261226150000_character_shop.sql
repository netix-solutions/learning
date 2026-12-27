-- The character shop returns as a fifth reward world. Characters are bought with
-- the same tokens as every other world, kept for good, and worn as the child's
-- picture. The old points prices and any characters already owned stay as they are.
alter table public.shop_items add column token_price integer not null default 10 check (token_price > 0);
update public.shop_items set token_price = case
  when price >= 400 then 25 when price >= 300 then 15 when price >= 250 then 12 when price >= 200 then 8 else 5 end;
-- The summer characters are no longer limited to July.
update public.shop_items set available_until = null
  where slug in ('popsicle-yeti','sandy-crab','snorkel-puppy');

alter table public.item_purchases add column tokens_paid integer not null default 0 check (tokens_paid >= 0);

-- The picture a child had before wearing a character, so they can go back to it.
alter table public.profiles add column original_avatar text;
update public.profiles p set original_avatar = coalesce(
    (select u.raw_user_meta_data->>'avatar' from auth.users u where u.id = p.id), 'fox')
  where exists (select 1 from public.shop_items i where i.image_url = p.avatar);

alter table public.reward_preferences drop constraint reward_preferences_theme_check;
alter table public.reward_preferences add constraint reward_preferences_theme_check
  check (theme in ('garden','train','dinosaurs','bakery','characters'));

create or replace function public.set_reward_theme(p_theme text) returns jsonb language plpgsql security definer set search_path=public as $$
declare u uuid:=auth.uid();
begin
 if p_theme not in ('garden','train','dinosaurs','bakery','characters') or p_theme is null then raise exception 'Choose a reward theme'; end if;
 perform 1 from profiles where id=u and role='student' for update;
 if not found then raise exception 'Student sign-in required'; end if;
 insert into reward_preferences values(u,p_theme) on conflict(student_id) do update set theme=excluded.theme;
 return get_my_train();
end $$;

create or replace function public.get_my_train() returns jsonb language plpgsql security definer set search_path=public as $$
declare u uuid:=auth.uid(); earned bigint; spent bigint; worn text; original text;
begin
 select avatar,original_avatar into worn,original from profiles where id=u and role='student';
 if not found then raise exception 'Student sign-in required'; end if;
 select (select count(*) from attempts where student_id=u)+5*(select count(*) from learning_runs where student_id=u and completed_at is not null) -(select coalesce((select attempts+5*lessons from reward_reset_baselines where student_id=u),0)) into earned;
 earned:=greatest(0,earned);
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

-- Wear a character the child owns, or their first picture when p_character is null.
create function public.wear_character(p_character uuid) returns jsonb language plpgsql security definer set search_path=public as $$
declare u uuid:=auth.uid(); current_avatar text; original text; image text;
begin
 select avatar,original_avatar into current_avatar,original from profiles where id=u and role='student' for update;
 if not found then raise exception 'Student sign-in required'; end if;
 if not exists(select 1 from shop_items where image_url=current_avatar) then original:=current_avatar; end if;
 if p_character is null then image:=coalesce(original,'fox');
 else
  select i.image_url into image from shop_items i join item_purchases p on p.item_id=i.id where p.student_id=u and i.id=p_character and i.kind='avatar';
  if not found then raise exception 'Collect this character first'; end if;
 end if;
 update profiles set avatar=image,original_avatar=original where id=u;
 return get_my_train();
end $$;

-- A character can only be owned once, so a retry never charges twice.
create function public.buy_character(p_character uuid) returns jsonb language plpgsql security definer set search_path=public as $$
declare u uuid:=auth.uid(); item shop_items%rowtype;
begin
 perform 1 from profiles where id=u and role='student' for update;
 if not found then raise exception 'Student sign-in required'; end if;
 if not exists(select 1 from item_purchases where student_id=u and item_id=p_character) then
  select * into item from shop_items where id=p_character and kind='avatar' and active and (available_until is null or available_until>now());
  if not found then raise exception 'Choose a character'; end if;
  if (get_my_train()->>'balance')::bigint<item.token_price then raise exception 'Keep practicing to earn more tokens'; end if;
  insert into item_purchases(student_id,item_id,price_paid,tokens_paid) values(u,item.id,0,item.token_price);
 end if;
 return wear_character(p_character);
end $$;
revoke all on function public.wear_character(uuid),public.buy_character(uuid) from public,anon;
grant execute on function public.wear_character(uuid),public.buy_character(uuid) to authenticated;
