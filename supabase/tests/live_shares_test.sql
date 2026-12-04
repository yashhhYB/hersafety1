\set ON_ERROR_STOP on
create schema if not exists extensions;
create role anon nologin; create role authenticated nologin;
grant usage on schema public to anon, authenticated;
\i supabase/migrations/20261203000000_live_shares.sql
set role anon;
-- direct table access must fail
do $$ begin perform * from public.live_shares; raise exception 'LEAK: anon can read table'; exception when insufficient_privilege then raise notice 'OK table hidden from anon'; end $$;
create temp table t as select * from public.start_live_share('safewalk', 18.52, 73.85, 15);
select 'started', length(token) as token_len, length(secret) as secret_len from t;
select 'wrong secret ->', public.update_live_share((select token from t), 'nope', 1, 1);
select 'right secret ->', public.update_live_share((select token from t), (select secret from t), 18.53, 73.86, 12);
select 'read', kind, lat, lon, accuracy_m, active, eta_at is not null as has_eta from public.get_live_share((select token from t));
select 'stop ->', public.stop_live_share((select token from t), (select secret from t));
select 'after stop active=', active from public.get_live_share((select token from t));
select 'update after stop ->', public.update_live_share((select token from t), (select secret from t), 1, 1);
select 'unknown token rows=', count(*) from public.get_live_share('doesnotexist');
do $$ begin perform public.start_live_share('x', 1, 1); raise exception 'bad kind accepted'; exception when check_violation then raise notice 'OK bad kind rejected'; end $$;
do $$ begin perform public.start_live_share('sos', 999, 1); raise exception 'bad lat accepted'; exception when check_violation then raise notice 'OK bad lat rejected'; end $$;
