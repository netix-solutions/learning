-- My World's clock: charging, reloading, rounds, the most a child can save, isolation. Everything rolls back.
begin;
insert into auth.users(id,email,raw_user_meta_data) values
('00000000-0000-4000-8000-000000007001','world-time-test@example.invalid','{"role":"student","grade":"K","display_name":"Time Test","avatar":"fox"}'),
('00000000-0000-4000-8000-000000007002','world-time-prek@example.invalid','{"role":"student","grade":"PK","display_name":"Small Child"}'),
('00000000-0000-4000-8000-000000007003','world-time-parent@example.invalid','{"role":"parent","display_name":"Parent"}');
-- Saves one answer for each letter: r right, w missed, f missed and then worked out.
create function pg_temp.answers(p_child uuid, p_pattern text) returns void language sql as $$
 insert into attempts(student_id,question_id,subject_id,selected_index,is_correct,xp_earned,created_at,fixed_at)
 select p_child,q.id,q.subject_id,0,c='r',0,clock_timestamp()+n*interval '1 microsecond',case when c='f' then now() end
 from (select id,subject_id from questions limit 1) q, regexp_split_to_table(p_pattern,'') with ordinality t(c,n);
$$;
-- As if the last report had been this many seconds ago.
create function pg_temp.ago(p_seconds integer) returns void language sql as $$ update world_time set playing_at=clock_timestamp()-make_interval(secs=>p_seconds) where student_id=auth.uid(); $$;
create function pg_temp.expect(p_step text, p_left integer, p_need integer, p_what text) returns void language plpgsql as $$
declare t jsonb:=world_time(p_step); begin
 if (t->>'left')::int<>p_left or (t->>'need')::int<>p_need then raise exception '%: %',p_what,t; end if;
end $$;
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-000000007001',true);
do $$declare c uuid:=auth.uid(); begin
 perform pg_temp.expect(null,600,5,'A new child has one round of time');
 perform pg_temp.expect('start',600,5,'Starting costs nothing');
 perform pg_temp.ago(10); perform pg_temp.expect(null,600,5,'Looking costs nothing');
 perform pg_temp.expect('play',590,5,'Ten seconds of play');
 perform pg_temp.ago(9); perform pg_temp.expect('start',581,5,'Reloading saves nothing');
 perform pg_temp.ago(4000); perform pg_temp.expect('start',581,5,'Being away is free');
 perform pg_temp.ago(4000); perform pg_temp.expect('play',551,5,'A long gap costs 30 seconds at most');
 perform pg_temp.ago(6); perform pg_temp.expect('stop',545,5,'Stopping charges the rest');
 perform pg_temp.expect('play',545,5,'After a stop nothing is owed');
 update world_time set seconds_left=8 where student_id=c;
 perform pg_temp.ago(5); perform pg_temp.expect('play',0,5,'The last moments round down');
 perform pg_temp.expect('start',0,5,'Out of time stays out of time');
 perform pg_temp.answers(c,'rrwf'); perform pg_temp.expect(null,0,1,'Most of a round');
 perform pg_temp.answers(c,'r'); perform pg_temp.expect(null,600,5,'A round gives time');
 perform pg_temp.expect(null,600,5,'A round is paid once');
 -- Tapping anything: ten answers with two right are not a round.
 perform pg_temp.answers(c,'wwwrwwwwrw'); perform pg_temp.expect(null,600,1,'Guessing');
 perform pg_temp.answers(c,'r'); perform pg_temp.expect(null,1200,5,'Getting them right');
 perform pg_temp.answers(c,repeat('r',12)); perform pg_temp.expect(null,1800,3,'The most to save, with two answers kept');
 begin perform world_time('more');raise exception 'TEST FAIL: unknown step';exception when raise_exception then if SQLERRM like 'TEST FAIL:%' then raise;end if;end;
end $$;
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-000000007002',true);
do $$begin
 perform pg_temp.expect(null,600,4,'Another child has their own clock');
 perform pg_temp.answers(auth.uid(),'wwww'); perform pg_temp.expect(null,1200,4,'In Pre-K every try counts');
end $$;
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-000000007003',true);
do $$begin perform world_time();raise exception 'TEST FAIL: parent';exception when raise_exception then if SQLERRM like 'TEST FAIL:%' then raise;end if;end $$;
set local role authenticated;
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-000000007001',true);
do $$begin
 if (world_time()->>'left')::int<>1800 then raise exception 'A signed-in child can not read the clock';end if;
 begin update world_time set seconds_left=9999;raise exception 'TEST FAIL: browser wrote time';exception when insufficient_privilege then null;end;
end $$;
reset role;
set local role anon;
do $$begin perform world_time();raise exception 'TEST FAIL: signed out';exception when insufficient_privilege then null;end $$;
rollback;
