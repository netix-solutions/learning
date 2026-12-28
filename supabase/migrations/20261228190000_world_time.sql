-- Time in My World runs out, and a round of practice gives more. The database keeps the
-- clock, so closing the app or picking up another device gives no extra time.

-- The numbers to change: how long one round gives, and the most a child can save up.
create function public.world_time_rules(out per_round integer, out most integer) language sql immutable as $$ select 5*60, 15*60; $$;

create table public.world_time (
  student_id uuid primary key references public.profiles(id) on delete cascade,
  seconds_left integer not null check (seconds_left >= 0),
  -- Answers up to here have been turned into time already.
  counted_to timestamptz not null default now(),
  -- When playing was last charged for. Null while nobody is in the world.
  playing_at timestamptz
);
alter table public.world_time enable row level security;
revoke all on public.world_time from anon, authenticated;
grant all on public.world_time to service_role;

-- Reads the signed-in child's clock and moves it. The app sends 'start' when play begins,
-- 'play' every few seconds, 'stop' when it ends, and nothing to only look.
--
-- A round is as many answers as the grade's practice round (roundSize in
-- src/lib/grade-experience.ts). An answer counts when it is right or was worked out. Misses
-- count too, but never more of them than right ones, so tapping anything takes far longer.
-- In Pre-K every try counts.
create function public.world_time(p_step text default null) returns jsonb language plpgsql security definer set search_path=public as $$
declare
 u uuid:=auth.uid(); g text; size integer; rules record; w world_time%rowtype; e record;
 -- The longest gap that still counts as playing. The app reports every 10 seconds.
 gap constant integer:=30;
 good integer:=0; missed integer:=0; need integer:=0; passed integer; at timestamptz:=clock_timestamp();
begin
 select grade into g from profiles where id=u and role='student';
 if not found then raise exception 'Student sign-in required'; end if;
 if p_step not in ('start','play','stop') then raise exception 'Unknown step'; end if;
 select * into rules from world_time_rules();
 size:=case g when 'PK' then 4 when 'K' then 5 when '1' then 6 when '2' then 7 when '3' then 8 when '4' then 10 else 12 end;
 -- Everyone starts with one round's worth.
 insert into world_time(student_id,seconds_left) values(u,rules.per_round) on conflict do nothing;
 select * into w from world_time where student_id=u for update;

 if p_step is not null then
  passed:=greatest(0,round(extract(epoch from at-w.playing_at)))::integer;
  -- Coming back after a while is not playing. Coming straight back is, so reloading saves nothing.
  if p_step='start' and passed>gap then passed:=0; end if;
  w.seconds_left:=greatest(0,w.seconds_left-coalesce(least(passed,gap),0));
  -- The last moments are not worth opening the world for.
  if w.seconds_left<5 then w.seconds_left:=0; end if;
  w.playing_at:=case when p_step='stop' then null else at end;
 end if;

 for e in select a.created_at,(a.is_correct or a.fixed_at is not null or g='PK') solved from attempts a
   where a.student_id=u and a.created_at>w.counted_to order by a.created_at,a.id
 loop
  if e.solved then good:=good+1; else missed:=missed+1; end if;
  if good+least(good,missed)>=size then
   w.seconds_left:=greatest(w.seconds_left,least(w.seconds_left+rules.per_round,rules.most));
   w.counted_to:=e.created_at; good:=0; missed:=0;
  end if;
 end loop;
 update world_time set seconds_left=w.seconds_left,counted_to=w.counted_to,playing_at=w.playing_at where student_id=u;

 -- Right answers still to go before the next time is given.
 while good+need+least(good+need,missed)<size loop need:=need+1; end loop;
 return jsonb_build_object('left',w.seconds_left,'perRound',rules.per_round,'need',need,'round',size);
end $$;
revoke all on function public.world_time_rules(), public.world_time(text) from public, anon, authenticated;
grant execute on function public.world_time(text) to authenticated;
