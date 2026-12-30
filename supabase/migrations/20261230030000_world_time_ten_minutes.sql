-- Ten minutes in My World for each round of practice, instead of five. Three rounds can still be saved up.
create or replace function public.world_time_rules(out per_round integer, out most integer) language sql immutable as $$ select 10*60, 30*60; $$;
